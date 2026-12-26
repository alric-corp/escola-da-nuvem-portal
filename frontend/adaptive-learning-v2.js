// #106 Product UI: controlador do treino personalizado na Jornada (Adaptive Learning V2).
// Estado em memória por conta, eventos delegados no documento e HTML vindo de adaptive-ui-view.js. Seleção, correção, prazo e
// sincronização são do adapter (adaptive-ui-adapter.js). Sem adapter registrado e sem fixture de desenvolvimento, nada é exibido.
import { adaptivePanel } from "./adaptive-ui-view.js";
import { isAdapter } from "./adaptive-ui-adapter.js";
import { clock, defaultForm, remaining, timeLimitFor, unanswered, validForm } from "./adaptive-ui-model.js";
import { e } from "./ui.js";

const stageTitle = "adaptive-v2-stage-title";
const messages = {
  suspended: "Novos treinos personalizados foram pausados. Nada foi iniciado. Você pode usar o treino existente.",
  "catalog-conflict": "O conteúdo mudou desde a prévia. Nada foi iniciado. Monte uma nova prévia.",
  offline: "Sem conexão. Nada foi iniciado. Confirme de novo quando a conexão voltar.",
  unavailable: "Não foi possível iniciar agora. Nada foi iniciado. Tente novamente.",
  unconfirmed: "O início ainda não foi confirmado pela sua conta. Procure o treino em “Retomar” antes de começar outro.",
  preview: "Não foi possível montar a prévia agora. Isso não indica desempenho. Tente novamente.",
  read: "Não foi possível abrir este treino agora. Tente novamente.",
  finish: "Não foi possível concluir agora. Suas respostas confirmadas foram mantidas. Tente novamente.",
  unconfirmed_changes: "Há respostas desta aba ainda não confirmadas ou em conflito. Nada foi concluído. Reabra o treino para ver o estado confirmado.",
  changed: "As respostas confirmadas mudaram em outra aba. Confira a questão antes de continuar.",
  expired: "O tempo do exame terminou. Estas são as respostas confirmadas até o prazo.",
};

const newId = () => globalThis.crypto?.randomUUID?.() ?? `op-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function createController({ adapter, certificationId, now = () => Date.now(), changed = () => {} }) {
  const ui = { certificationId, stage: "idle", readiness: null, form: { ...defaultForm }, expanded: false, preview: null, busy: null,
    notice: "", session: null, result: null, checks: {}, confirmFinish: false, changed: [], checking: null, finishBasis: null, focus: "", now: now(), operationId: "" };
  const set = (patch) => { Object.assign(ui, patch, { now: now() }); changed(); };
  let queue = Promise.resolve();
  let ending = false;

  const exams = new Map();
  // O GET de retomada carrega os enunciados antes de retornar; a lista pode confirmar o fim nesse intervalo.
  const closedExams = new Set();
  let readinessRequest = 0;
  const isConfirmedExam = (session) => session.mode === "exam" && session.sync?.status === "confirmed" && !session.terminal;
  function exam() {
    if (exams.has(ui.session?.id)) return ui.session.id;
    return [...exams.values()].sort((a, b) => a.deadline - b.deadline || a.id.localeCompare(b.id))[0]?.id;
  }
  function confirmExam(session) {
    if (!isConfirmedExam(session)) return;
    ++readinessRequest;
    exams.set(session.id, session);
  }
  function closeExam(id) {
    ++readinessRequest;
    exams.delete(id);
    closedExams.add(id);
    if (ui.readiness?.sessions) ui.readiness = { ...ui.readiness, sessions: ui.readiness.sessions.filter((session) => session.id !== id) };
  }

  async function load() {
    const request = ++readinessRequest;
    let readiness;
    try { readiness = await adapter.readiness(); }
    catch { readiness = { status: "unavailable", canStart: false, sessions: [] }; }
    if (request !== readinessRequest) return;
    // Só uma lista completa ou um resultado confirmado pode retirar um exame. Uma falha ou página parcial não o encerra.
    if (["ready", "start-closed"].includes(readiness.status)) exams.clear();
    for (const { id, mode } of readiness.completed ?? []) {
      if (mode !== "exam") continue;
      exams.delete(id);
      closedExams.add(id);
    }
    const sessions = (readiness.sessions ?? []).filter(({ id }) => !closedExams.has(id));
    for (const session of sessions) if (isConfirmedExam(session)) exams.set(session.id, session);
    set({ readiness: { ...readiness, sessions } });
  }

  async function showResult(result, notice = "") {
    closeExam(result.id);
    set({ stage: "result", result, session: null, notice, checks: {}, confirmFinish: false, focus: stageTitle, busy: null });
    ending = false;
  }

  async function expire(id) {
    if (ending) return;
    ending = true;
    try {
      const { result } = await adapter.expire(id);
      await showResult(result, messages.expired);
    } catch { ending = false; set({ busy: null, notice: messages.finish }); }
  }

  // ---- Sincronização -------------------------------------------------------------------------------------------------
  // Cada sessão separa o estado confirmado pelo servidor (`confirmed`, com a versão que o servidor aceitou) da intenção local
  // (`intent`: o que esta aba mudou e ainda não foi confirmado). A tela mostra confirmado + intenção. Uma gravação parte sempre
  // do confirmado, então nada que o servidor já confirmou regride, e uma resposta divergente no mesmo slot nunca é publicada
  // sem resolução (shortcut: sem tela de resolução; a aba mantém a resposta local pendente e a recarga adota a confirmada).
  const states = new WeakMap();
  const sorted = (list = []) => [...list].sort();
  const same = (a = [], b = []) => a.length === b.length && sorted(a).every((value, i) => value === sorted(b)[i]);
  const confirmedOf = (s) => ({ version: s.version, answers: structuredClone(s.answers ?? {}), flagged: [...(s.flagged ?? [])],
    checked: [...(s.checked ?? [])], index: s.index, lang: s.lang });

  function stateOf(session) {
    if (!states.has(session)) states.set(session, { confirmed: confirmedOf(session), intent: { answers: {}, seen: {}, flags: {}, checked: [] }, blocked: false });
    return states.get(session);
  }

  function project(session) {
    const { confirmed, intent } = stateOf(session);
    const flagged = new Set(confirmed.flagged);
    for (const [slot, on] of Object.entries(intent.flags)) (on ? flagged.add(Number(slot)) : flagged.delete(Number(slot)));
    Object.assign(session, {
      answers: { ...confirmed.answers, ...intent.answers }, flagged: [...flagged].sort((a, b) => a - b),
      checked: [...new Set([...confirmed.checked, ...intent.checked])], index: intent.index ?? confirmed.index, lang: intent.lang ?? confirmed.lang,
    });
  }

  // Divergência real: o slot mudou no servidor para um valor diferente do que esta aba viu ao editar (`seen`) e da intenção.
  // Uma troca ordinária da própria resposta (inclusive limpar ou trocar a alternativa) parte do confirmado visto e é publicada.
  const divergent = ({ confirmed, intent }) => Object.keys(intent.answers).filter((slot) => {
    const current = confirmed.answers[slot] ?? [];
    return !same(current, intent.answers[slot]) && !same(current, intent.seen[slot] ?? []);
  });

  // Adota o estado confirmado e descarta da intenção o que ele já contém.
  function adopt(st, remote) {
    const before = st.confirmed;
    // Uma resposta atrasada (GET de Verificar, leitura após 409) nunca substitui uma revisão confirmada mais nova.
    if (Number.isSafeInteger(remote?.version) && Number.isSafeInteger(before.version) && remote.version < before.version) return false;
    st.confirmed = confirmedOf(remote);
    prune(st);
    // Respostas ou marcações que outra sessão mudou fora da questão que fica aberta são identificadas até a pessoa abri-la.
    const open = ui.session?.slots[st.intent.index ?? st.confirmed.index]?.slot;
    for (const slot of changedSlots(before, st.confirmed)) if (slot !== open && !ui.changed.includes(slot)) ui.changed = [...ui.changed, slot].sort((a, b) => a - b);
  }

  // Slots cuja resposta ou marcação difere entre dois estados ({ answers, flagged }).
  function changedSlots(a, b) {
    const slots = new Set([...Object.keys(a.answers), ...Object.keys(b.answers)].map(Number));
    for (const slot of [...a.flagged, ...b.flagged]) slots.add(slot);
    return [...slots].filter((slot) => !same(a.answers[slot] ?? [], b.answers[slot] ?? []) ||
      a.flagged.includes(slot) !== b.flagged.includes(slot)).sort((x, y) => x - y);
  }

  // Descarta da intenção o que o estado confirmado já contém (inclusive uma escolha manual que passou a concordar com ele).
  function prune(st) {
    const { intent, confirmed } = st;
    for (const slot of Object.keys(intent.answers)) {
      // Questão já verificada pelo servidor (prática) não aceita outra resposta: a intenção é inviável e sai.
      if (same(confirmed.answers[slot] ?? [], intent.answers[slot]) || confirmed.checked.includes(Number(slot))) {
        delete intent.answers[slot]; delete intent.seen[slot];
      }
    }
    for (const [slot, on] of Object.entries(intent.flags)) if (confirmed.flagged.includes(Number(slot)) === on) delete intent.flags[slot];
    intent.checked = intent.checked.filter((slot) => !confirmed.checked.includes(slot));
    if (intent.index === confirmed.index) delete intent.index;
    if (intent.lang === confirmed.lang) delete intent.lang;
  }

  // Confirmado + intenção publicável (sem os slots divergentes), no formato completo que o adapter recebe.
  function outgoing(st) {
    const { confirmed, intent } = st;
    const skip = new Set(divergent(st));
    const answers = { ...confirmed.answers };
    for (const [slot, values] of Object.entries(intent.answers)) if (!skip.has(slot)) answers[slot] = values;
    const flagged = new Set(confirmed.flagged);
    for (const [slot, on] of Object.entries(intent.flags)) (on ? flagged.add(Number(slot)) : flagged.delete(Number(slot)));
    return { answers, flagged: [...flagged].sort((a, b) => a - b), checked: [...new Set([...confirmed.checked, ...intent.checked])],
      index: intent.index ?? confirmed.index, lang: intent.lang ?? confirmed.lang };
  }

  const confirmedProgress = ({ confirmed: { answers, flagged, checked, index, lang } }) => ({ answers, flagged, checked, index, lang });

  const pendingCount = (st) => Object.keys(st.intent.answers).length + Object.keys(st.intent.flags).length + st.intent.checked.length +
    Number("index" in st.intent) + Number("lang" in st.intent);

  function settle(session, st, status) {
    const conflicts = divergent(st).length;
    const pending = pendingCount(st);
    session.sync = status === "confirmed" && (conflicts || st.blocked) ? { status: "conflict", pending: Math.max(pending, 1) } : { status, pending };
    project(session);
    changed();
  }

  async function flush(session) {
    const st = stateOf(session);
    if (ui.session?.id !== session.id) return;
    // Sem a leitura canônica depois de um conflito não há versão confiável: nenhuma gravação até reabrir o treino.
    if (st.blocked) return settle(session, st, "conflict");
    prune(st);
    const held = new Set(divergent(st));
    const sent = outgoing(st);
    // Só a divergência ficou pendente: nada a publicar, e uma gravação vazia só avançaria a versão.
    if (JSON.stringify(sent) === JSON.stringify(confirmedProgress(st))) return settle(session, st, "confirmed");
    let reply;
    try { reply = await adapter.patch(session.id, sent, st.confirmed.version); }
    catch { return settle(session, st, "unavailable"); }
    if (ui.session?.id !== session.id) return;
    if (reply.status === "expired") return expire(session.id);
    if (reply.status === "conflict") {
      // remoteSession é a leitura do mesmo ID depois do 409; null é leitura que falhou. Adapters antigos devolvem `session`.
      const remote = "remoteSession" in reply ? reply.remoteSession : reply.session;
      if (!remote) { st.blocked = true; return settle(session, st, "conflict"); }
      if (remote.terminal) return open(session.id);
      // A intenção segue pendente sobre a versão confirmada; a próxima gravação parte dela (sem repetir sobre a versão antiga).
      adopt(st, remote);
      return settle(session, st, pendingCount(st) ? "conflict" : "confirmed");
    }
    if (reply.status === "saved") {
      const version = reply.session?.version ?? st.confirmed.version;
      const sentIntent = st.intent;
      st.confirmed = confirmedOf({ ...sent, version });
      // Só sai da intenção o que foi enviado; uma edição feita durante a gravação continua pendente.
      for (const slot of Object.keys(sentIntent.answers)) {
        if (same(sent.answers[slot] ?? [], sentIntent.answers[slot])) { delete sentIntent.answers[slot]; delete sentIntent.seen[slot]; }
        // Uma edição feita durante a gravação parte do valor que esta aba acabou de confirmar.
        else if (!held.has(slot)) sentIntent.seen[slot] = sent.answers[slot] ?? [];
      }
      for (const [slot, on] of Object.entries(sentIntent.flags)) if (sent.flagged.includes(Number(slot)) === on) delete sentIntent.flags[slot];
      sentIntent.checked = sentIntent.checked.filter((slot) => !sent.checked.includes(slot));
      if (sentIntent.index === sent.index) delete sentIntent.index;
      if (sentIntent.lang === sent.lang) delete sentIntent.lang;
      return settle(session, st, "confirmed");
    }
    settle(session, st, ["offline", "unavailable", "pending"].includes(reply.status) ? reply.status : "unavailable");
  }

  // Registra a intenção na hora e grava em fila: respostas feitas sem conexão seguem na próxima gravação que o servidor aceitar.
  function save() {
    const session = ui.session;
    const st = stateOf(session);
    session.sync = { status: "pending", pending: Math.max(pendingCount(st), 1) };
    project(session);
    changed();
    queue = queue.then(() => flush(session));
    return queue;
  }

  const intentOf = (session) => stateOf(session).intent;

  async function reopenResult(id) {
    set({ busy: "result", notice: "" });
    let reply;
    try { reply = await adapter.finalize(id, { readOnly: true }); }
    catch { /* O histórico continua utilizável se esta leitura falhar. */ }
    if (ui.busy !== "result") return;
    if (reply?.status === "completed" && reply.result) return showResult(reply.result);
    set({ busy: null, notice: messages.read });
  }

  async function open(id) {
    if (ui.busy === "resume") return;
    set({ busy: "resume", notice: "" });
    try {
      const session = await adapter.read(id);
      if (session?.terminal || closedExams.has(id)) {
        closeExam(id);
        return reopenResult(id);
      }
      if (!session) return set({ busy: null, notice: messages.read });
      confirmExam(session);
      const left = remaining(session, now());
      if (left !== null && left <= 0) return expire(id);
      set({ stage: "session", session, busy: null, checks: {}, confirmFinish: false, changed: [], checking: null, focus: "adaptive-v2-question-title" });
    } catch { set({ busy: null, notice: messages.read }); }
  }

  async function preview(count = ui.form.count) {
    ui.form.count = count;
    if (!validForm(ui.form)) return;
    set({ busy: "preview", notice: "" });
    try {
      const pv = await adapter.preview({ count, mode: ui.form.mode, timeLimitMinutes: timeLimitFor(ui.form) });
      set({ preview: pv, stage: "preview", busy: null, operationId: newId(), focus: stageTitle });
    } catch { set({ busy: null, notice: messages.preview, focus: "adaptive-v2-preview" }); }
  }

  async function start() {
    if (ui.busy || !ui.preview) return;
    set({ busy: "start", notice: "" });
    try {
      const reply = await adapter.confirm(ui.preview, { mode: ui.form.mode, timeLimitMinutes: timeLimitFor(ui.form), operationId: ui.operationId });
      if (reply.status !== "confirmed") {
        const retry = ["offline", "unavailable"].includes(reply.status);
        return set({ busy: null, notice: messages[reply.status] ?? messages.unavailable, stage: retry ? "preview" : "idle",
          expanded: reply.status === "catalog-conflict", focus: retry ? "adaptive-v2-start" : "adaptive-v2-title", ...(retry ? {} : { preview: null }) });
      }
      // Início confirmado exige a leitura do mesmo ID depois do recibo.
      const session = await adapter.read(reply.session.id);
      if (session?.terminal || closedExams.has(reply.session.id)) return reopenResult(reply.session.id);
      if (!session) return set({ busy: null, notice: messages.unconfirmed, stage: "idle", preview: null, focus: "adaptive-v2-title" });
      confirmExam(session);
      set({ stage: "session", session, preview: null, busy: null, checks: {}, confirmFinish: false, focus: "adaptive-v2-question-title" });
      await load();
    } catch { set({ busy: null, notice: messages.unavailable, focus: "adaptive-v2-start" }); }
  }

  // Envia a intenção compatível que ainda estiver pendente e informa se algo continua sem confirmação.
  async function confirmIntent(session) {
    await queue;
    const st = stateOf(session);
    if (!st.blocked && pendingCount(st)) { queue = queue.then(() => flush(session)); await queue; }
    return ui.session?.id === session.id && !st.blocked && !divergent(st).length && !pendingCount(st);
  }

  // O que a pessoa tem na tela: respostas, marcações e a questão aberta (capturada antes de qualquer cursor remoto).
  const displayed = (session) => ({ answers: Object.fromEntries(Object.entries(session.answers).filter(([, v]) => v?.length)),
    flagged: [...session.flagged], open: session.slots[session.index]?.slot });

  async function finish() {
    const session = ui.session;
    const id = session.id;
    set({ busy: "finish" });
    try {
      // A confirmação vale para as respostas exibidas quando a pessoa abriu a confirmação, na versão que as confirmou.
      const shown = ui.finishBasis ?? displayed(session);
      if (!(await confirmIntent(session))) return set({ busy: null, confirmFinish: false, notice: messages.unconfirmed_changes, focus: "adaptive-v2-finish" });
      // Conteúdo mudou depois de a pessoa abrir a confirmação: ela deixa de valer e a primeira questão alterada é aberta.
      const review = () => {
        const slots = changedSlots(shown, displayed(session));
        if (!slots.length) return false;
        // A questão aberta é a que estava na tela quando a confirmação foi aberta, não a do cursor adotado de outra sessão.
        const open = shown.open ?? session.slots[session.index].slot;
        // Mudança só na questão aberta e ela continua na tela (o cursor remoto não a tirou): a pessoa a vê, e a
        // confirmação reaberta pede uma nova decisão. Se o cursor saiu dela, a questão volta à tela pelo caminho abaixo.
        if (slots.every((slot) => slot === open) && session.slots[session.index].slot === open) {
          set({ busy: null, confirmFinish: true, finishBasis: displayed(session), notice: messages.changed, focus: "adaptive-v2-confirm-title" });
          return true;
        }
        const index = session.slots.findIndex(({ slot }) => slot === slots[0]);
        set({ busy: null, confirmFinish: false, finishBasis: null, notice: changedNotice(slots), focus: "adaptive-v2-question-title" });
        if (index !== session.index) go(index);
        ui.changed = ui.changed.filter((slot) => slot !== slots[0]).concat(slots.slice(1).filter((slot) => !ui.changed.includes(slot)));
        changed();
        return true;
      };
      if (review()) return;
      let reply = await adapter.finalize(id, { version: stateOf(session).confirmed.version });
      if (reply.status === "changed") {
        if (reply.session) adopt(stateOf(session), reply.session);
        project(session);
        if (review()) return;
        // Só mudou o que a conclusão não apresenta (posição, idioma): conclui a mesma apresentação na versão nova.
        reply = await adapter.finalize(id, { version: stateOf(session).confirmed.version });
        if (reply.status === "changed") return set({ busy: null, confirmFinish: false, notice: messages.unconfirmed_changes, focus: "adaptive-v2-finish" });
      }
      if (reply.status !== "completed") return set({ busy: null, confirmFinish: false, notice: messages.finish, focus: "adaptive-v2-finish" });
      await showResult(reply.result);
    } catch { set({ busy: null, confirmFinish: false, notice: messages.finish, focus: "adaptive-v2-finish" }); }
  }

  const changedNotice = (slots) => `${slots.length > 1 ? `As questões ${slots.join(", ")} foram alteradas` : `A questão ${slots[0]} foi alterada`} em outra sessão. ` +
    "A confirmação anterior não vale mais. Confira a resposta e conclua de novo.";

  const go = (index) => {
    const total = ui.session.total;
    if (index < 0 || index >= total || index === ui.session.index) return;
    intentOf(ui.session).index = index;
    const slot = ui.session.slots[index].slot;
    ui.changed = ui.changed.filter((n) => n !== slot);
    set({ focus: "adaptive-v2-question-title", confirmFinish: false });
    save();
  };

  async function dispatch(name, payload = {}) {
    const session = ui.session;
    switch (name) {
      case "toggle": return set({ expanded: !ui.expanded, focus: ui.expanded ? "adaptive-v2-open" : "" });
      case "field": {
        const { field, value } = payload;
        if (field === "count") ui.form.count = Number(value);
        else if (field === "mode") ui.form.mode = value === "exam" ? "exam" : "study";
        else if (field === "minutes") ui.form.minutes = Number(value);
        else if (field === "lang" && session) { intentOf(session).lang = value === "en" ? "en" : "pt"; save(); }
        else if (field === "answer" && session && !session.terminal && session.assetState !== "unavailable" &&
          ui.checking !== session.slots[session.index].slot &&
          !(session.mode === "study" && session.checked.includes(session.slots[session.index].slot))) {
          const { intent, confirmed } = stateOf(session);
          const slot = session.slots[session.index].slot;
          intent.seen[slot] ??= confirmed.answers[slot] ?? [];
          intent.answers[slot] = payload.values;
          save();
        }
        return set({});
      }
      case "preview": return preview();
      case "preview-10": return preview(10);
      case "edit": return set({ stage: "idle", expanded: true, preview: null, notice: "", focus: "adaptive-v2-preview" });
      case "start": return start();
      case "resume": return open(payload.id);
      case "result": return ui.stage === "idle" && !ui.busy ? reopenResult(payload.id) : undefined;
      case "close-result": set({ stage: "idle", result: null, notice: "", focus: "adaptive-v2-title" }); return load();
      case "retry": set({ readiness: null }); return load();
      case "goto": return go(Number(payload.index));
      case "prev": return go(session.index - 1);
      case "next": return go(session.index + 1);
      case "flag": {
        const slot = session.slots[session.index].slot;
        intentOf(session).flags[slot] = !session.flagged.includes(slot);
        set({ focus: "adaptive-v2-flag" });
        return save();
      }
      case "check": {
        const slot = session.slots[session.index].slot;
        if (ui.checking) return undefined;
        // Durante a verificação a questão fica fechada: o feedback e a resposta exibida vêm do mesmo estado do servidor.
        set({ checking: slot });
        try {
          // O feedback só vale para a resposta que a pessoa vê e que o servidor confirmou, na mesma versão.
          if (!(await confirmIntent(session)) || ui.session?.id !== session.id || !session.answers[slot]?.length) {
            return set({ notice: messages.unconfirmed_changes, focus: "adaptive-v2-check" });
          }
          const st = stateOf(session);
          const reply = await adapter.check(session.id, slot, { version: st.confirmed.version, answer: session.answers[slot] });
          if (reply.stale) {
            if (reply.session) adopt(st, reply.session);
            project(session);
            return set({ notice: messages.changed, focus: "adaptive-v2-check" });
          }
          if (reply.session) adopt(st, reply.session);
          else if (!session.checked.includes(slot)) st.intent.checked.push(slot);
          project(session);
          return set({ checks: { ...ui.checks, [slot]: reply }, focus: "adaptive-v2-check" });
        } catch { return set({ notice: messages.unavailable }); }
        finally { if (ui.checking === slot) set({ checking: null }); }
      }
      case "finish": return set({ confirmFinish: true, finishBasis: displayed(session), focus: "adaptive-v2-confirm-title" });
      case "finish-cancel": return set({ confirmFinish: false, focus: "adaptive-v2-finish" });
      case "finish-confirm": return finish();
      default: return undefined;
    }
  }

  function tick() {
    if (ui.stage !== "session" || !ui.session || ui.session.deadline == null) return null;
    const left = remaining(ui.session, now());
    if (left <= 0) { expire(ui.session.id); return null; }
    return clock(left);
  }

  return { ui, load, dispatch, tick, exam, html: () => adaptivePanel(ui), setChanged(fn) { changed = fn; } };
}

// ---- DOM -----------------------------------------------------------------------------------------------------------------

let registered = null;
let current = null;
let timer = 0;
let listening = false;
let pendingMount;
const slotElement = () => document.querySelector("[data-adaptive-slot]");

/** Ponto de integração: liga o adapter real (Selection Engine + backend). Sem isso, só o fixture de desenvolvimento aparece. */
const connectionKey = ({ owner, certificationId }) => `${owner}|${certificationId}`;

export function activeExam() {
  return current?.isCurrent?.() ? current.examId : undefined;
}

export function registerAdapter(adapter, context) {
  if (!isAdapter(adapter)) throw new TypeError("Adapter do treino personalizado incompleto.");
  reset();
  registered = { adapter, key: context ? connectionKey(context) : null };
}

export function reset({ clearRegistration = false } = {}) {
  if (clearRegistration) registered = null;
  pendingMount = null;
  clearInterval(timer);
  timer = 0;
  current = null;
}

// styles.css e a lista de arquivos do build ficam com o integrador; até lá o módulo carrega a própria folha.
function ensureStyles() {
  if (document.querySelector("link[data-adaptive-styles]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./adaptive-learning-v2.css", import.meta.url).href;
  link.dataset.adaptiveStyles = "";
  document.head.append(link);
}

function examResume(id, { busy, notice }) {
  return `<div class="adaptive-v2">
    ${notice ? `<p class="adaptive-v2-warning" role="status">${e(notice)}</p>` : ""}
    <button type="button" class="button primary" id="study-journey-next-action" data-adaptive-action="resume"
      data-adaptive-id="${e(id)}"${busy ? ' aria-disabled="true"' : ""}>Retomar treino personalizado de exame</button>
  </div>`;
}

function paint() {
  const slot = slotElement();
  if (!slot || !current) return;
  ensureStyles();
  const { controller, examId } = current;
  const { ui } = controller;
  const focusId = ui.focus || (slot.contains(document.activeElement) ? document.activeElement.id : "");
  ui.focus = "";
  const inExam = ui.stage === "session" && ui.session?.mode === "exam" && ui.session.id === examId;
  slot.innerHTML = examId && !inExam ? examResume(examId, ui) : controller.html();
  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: false });
  startTimer();
}

function startTimer() {
  const needed = current?.controller.ui.stage === "session" && current.controller.ui.session?.deadline != null;
  if (!needed) { clearInterval(timer); timer = 0; return; }
  if (timer) return;
  timer = setInterval(() => {
    const text = current?.controller.tick();
    const node = document.querySelector("[data-adaptive-timer]");
    if (node && text) node.textContent = text;
    if (!current || text === null) startTimer();
  }, 1000);
}

function values(root) {
  return [...root.querySelectorAll('input[data-adaptive-field="answer"]:checked')].map((input) => input.value);
}

function listen() {
  if (listening) return;
  listening = true;
  const reloadReadiness = () => {
    if (current?.isCurrent?.() && current.controller.ui.stage !== "session") void current.controller.load();
  };
  window.addEventListener("focus", reloadReadiness);
  window.addEventListener("online", reloadReadiness);
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-adaptive-action]");
    if (!button || !current || !button.closest("[data-adaptive-slot]") || button.disabled || button.getAttribute("aria-disabled") === "true") return;
    current.controller.dispatch(button.dataset.adaptiveAction, { id: button.dataset.adaptiveId, index: button.dataset.adaptiveSlotIndex });
  });
  document.addEventListener("change", (event) => {
    const field = event.target.closest?.("[data-adaptive-field]");
    if (!field || !current || !field.closest("[data-adaptive-slot]")) return;
    const name = field.dataset.adaptiveField;
    current.controller.dispatch("field", { field: name, value: field.value, values: name === "answer" ? values(field.closest("[data-adaptive-slot]")) : undefined });
  });
  document.addEventListener("submit", (event) => {
    if (!event.target.closest?.("[data-adaptive-slot]")) return;
    event.preventDefault();
    current?.controller.dispatch("preview");
  });
}

async function adapterFor(options) {
  if (registered && (!registered.key || registered.key === connectionKey(options))) return registered.adapter;
  if (!options.fixture) return null;
  const { createFixtureAdapter } = await import("./adaptive-ui-fixtures.js");
  const { fixture, owner } = options;
  return createFixtureAdapter(fixture.scenario, { owner, sync: fixture.sync, examMs: fixture.examMs, storage: globalThis.sessionStorage });
}

/**
 * Pinta a seção na Jornada. `options`: { owner, certificationId, fixture?: { scenario, sync?, examMs? } }.
 * A Jornada renderiza de novo a qualquer momento; o estado fica aqui e o HTML é refeito a partir dele.
 */
export async function mount(slot, options) {
  if (!slot) return;
  const key = connectionKey(options);
  if (current && current.key !== key) reset();
  if (!current) {
    const request = { slot, key };
    pendingMount = request;
    const adapter = await adapterFor(options);
    if (pendingMount !== request || !slot.isConnected || !adapter) return;
    pendingMount = null;
    const controller = createController({
      adapter, certificationId: options.certificationId, now: options.now,
      changed: () => {
        if (current?.controller !== controller || (options.isCurrent && !options.isCurrent())) return;
        const examId = options.onExamChange && controller.exam();
        if (examId !== current.examId) {
          const focusId = controller.ui.focus;
          current.examId = examId;
          options.onExamChange();
          // A Jornada pode restaurar o foco de uma ação com o mesmo ID ao repor a fila após a prova.
          const target = focusId && document.getElementById(focusId);
          if (target && target !== document.activeElement) target.focus();
        } else paint();
      },
    });
    current = { key, controller, isCurrent: options.isCurrent };
    listen();
    controller.ui.readiness = null;
    paint();
    await controller.load();
    return;
  }
  paint();
}
