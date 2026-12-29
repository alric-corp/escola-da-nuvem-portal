import { comparisonPath, getComparison, selectedParticipants } from "../aws-comparisons/index.js";
import { awsIconTile } from "../aws-library-icons.js";
import {
  cardsForMistakes, classifyFlashPresentation, day, defaultFlashcardPace, defaultSessionSize, flashCardKey, flashReviewDelay, flashReviewStage, flashForecast, flashStateBreakdown, flashStats, flashcardModes, flashcardPaces, flashcardTypes,
  flashcardsForTopics, flashReentryLimit, flashSessionPlan, flashSessionSchema, flashSessionSummary, matchingFlashcards, minute, recallLabels,
  recordFlashcardOutcome, selectFlashcards, sessionSizes,
} from "../aws-flashcards.js";
import { cleanFlashcardHref, flashcardRoute, resolveFlashcardFilter } from "../aws-flashcards-navigation.js";
import { resolveAwsLibraryRoute } from "../aws-library-navigation.js";
import { createFlashStorage, flashReviewImports, hasUnconfirmedFlashReview, sameFlashRevision } from "../aws-flashcards-storage.js";
import { learningSession } from "../learning-sync.js";
import { createStudyJourneyStorage, studyJourneyStorageKey } from "../study-journey-storage.js";
import { demo, e, icon, plural } from "../ui.js";
import { libraryBreadcrumbs, officialLink, routeAttrs } from "./aws-library.js";
import { flashcardReferences } from "./flashcard-links.js";

const response = await fetch(new URL("../data/aws-flashcards/deck.json", import.meta.url));
if (!response.ok) throw new Error("Baralho indisponível.");
const { cards, categories, domains } = await response.json();
const byKey = new Map(cards.map((card) => [flashCardKey(card), card]));
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const shortDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });
const recallGuidance = {
  missed: "Não consegui lembrar a informação principal de memória.",
  hard: "Lembrei parte do conceito ou precisei de bastante esforço e ainda tenho lacunas.",
  recalled: "Recuperei os critérios centrais de memória, antes de revelar.",
};
// Decisão do Owner (#118): única exceção de hifenização de apresentação nos títulos das respostas.
const hyphenatedTitles = new Map([["recall-pilar-consumo-recursos", "Sustentabilidade"]]);
const answerTitle = (card) => {
  const term = hyphenatedTitles.get(card.id);
  return term && card.answer.startsWith(term) ? `<span class="flashcard-hyphenate">${e(term)}</span>${e(card.answer.slice(term.length))}` : e(card.answer);
};
const localTimeNote = "(horário deste dispositivo)";
const flashcardQuestion = "[data-flashcard-question]";
const flashcardResponse = "#flashcard-response";
const flashcardSummary = "#flashcard-session-summary";
const replayWindowMs = 400;
const replayDistancePx = 16;
const studyPointers = new WeakMap();
const freeLabel = `${flashcardModes.free[0]} · ${flashcardPaces.free.name}`;
const modeTitle = (mode) => mode === "free" ? freeLabel : flashcardModes[mode][0];
const paceOptions = Object.entries(flashcardPaces).map(([id, { name }]) => ({ id, name }));

// O evento delegado do portal chama flashcardAction com o botão. Capture aqui a posição
// da ativação real, antes que revelar ou avaliar possa substituir os controles.
document.addEventListener("click", (event) => {
  const button = event.target.closest?.("#flashcard-reveal, button[data-flashcard-rating]");
  if (button && event.isTrusted && event.detail > 0) {
    studyPointers.set(button, { x: event.clientX, y: event.clientY });
  }
}, { capture: true });
const practiceRatingMessage = "Prática registrada nesta sessão. A agenda permanece igual.";
const invalidRatingMessage = "A avaliação não foi registrada. Confira a data e a hora deste navegador.";
const localAgendaUnread = "A agenda deste navegador está indisponível.";
let current;
let announcer;

const time = (value) => `<time datetime="${new Date(value).toISOString()}">${e(dateTime.format(value))}</time>`;
const flashClock = (sync) => sync?.now() ?? Date.now();
// Apresentação "review" pode alterar a agenda; "practice" nunca envia comando. Prática anunciada permanece prática.
function presentation(ui, card, now = flashClock(ui.sync)) {
  const key = flashCardKey(card);
  if (ui.session?.practice?.includes(key)) return "practice";
  const { sync } = ui;
  const record = ui.store.review(card);
  return classifyFlashPresentation({
    record, now, sourceKnown: sync ? sync.hasLoaded("flashcard") : ui.store.localReviewKnown(card),
    blocked: Boolean(sync?.pending("flashcard", key).length),
  });
}

function markPractice(ui, key) {
  if (ui.session.practice?.includes(key)) return;
  ui.session.practice = [...(ui.session.practice ?? []), key];
}

const routeKey = (segments) => segments.join("/");
const button = (action, label, kind = "secondary", attrs = "") =>
  `<button type="button" class="button ${kind}" data-flashcard-action="${e(action)}" ${attrs}>${label}</button>`;

function storage(name) {
  try { return window[name]; } catch { return null; }
}

function viewFor(me, certificationId, segments) {
  const owner = me.userId || me.email;
  const sync = !demo && certificationId === "clf-c02" && me.userId ? learningSession(me.userId) : null;
  if (!current || current.owner !== owner || current.certificationId !== certificationId || current.sync !== sync) {
    const store = createFlashStorage({
      ownerId: me.userId || "local", certificationId, local: storage("localStorage"), session: storage("sessionStorage"),
      locks: navigator.locks, memoryOnly: demo || !me.userId, sync,
    });
    current = { owner, certificationId, store, sync, tutorialPersist: !demo && Boolean(me.userId), screen: "home", size: defaultSessionSize,
      pace: defaultFlashcardPace,
      session: store.loadSession(byKey), message: "", busy: false, revealed: false, clock: flashClock(sync) };
  }
  const route = routeKey(segments);
  if (current.route !== route) {
    const selection = resolveFlashcardFilter(segments);
    Object.assign(current, {
      route, screen: "home", mode: selection?.mode || "daily", refs: selection?.refs || [],
      invalid: !selection || selection.refs.some((ref) => !flashcardReferences[ref]?.count),
      category: "", domain: "", query: "", message: "", revealed: false, missed: null, clock: flashClock(sync), tutorial: null,
    });
    if (current.invalid) Object.assign(current, { mode: "daily", refs: [] });
  }
  return current;
}

export function flashcardFocus(me, certificationId, segments) {
  const ui = viewFor(me, certificationId, segments);
  return ui.screen === "study" && ui.session?.focus;
}

function modeSettings(ui, getMissedQuestions) {
  const available = cards.filter((card) => card.certification === ui.certificationId);
  const progress = ui.store.progress(available);
  if (ui.mode === "mistakes" && !ui.missed) {
    const history = getMissedQuestions();
    if (history) ui.missed = cardsForMistakes(available, history);
  }
  const misses = ui.missed || new Map();
  const pool = (ui.mode === "category" && !ui.category) || (ui.mode === "domain" && !ui.domain)
    ? [] : matchingFlashcards(available, ui, misses);
  const selected = selectFlashcards(pool, ui.mode, progress, ui.clock, ui.size, misses, ui.pace);
  const stats = flashStats(available, progress, ui.clock);
  const agenda = ui.store.confirmedAgenda(available);
  const schedule = agenda ? flashStats(available, agenda.progress, ui.clock) : stats;
  const midnight = new Date(ui.clock);
  midnight.setHours(24, 0, 0, 0);
  ui.refreshAt = Math.min(stats.upcoming[0] ?? Infinity, schedule.upcoming[0] ?? Infinity, midnight.getTime());
  const agendaReady = agenda ? !agenda.loading : ui.store.hasLocalProgress(available);
  return { available, pool, selected, progress, stats, agenda, schedule, agendaReady };
}

function storageNotice(ui) {
  const warning = ui.store.warning();
  if (demo) return '<p class="flashcards-note">Na demonstração, o progresso dura enquanto esta página estiver aberta.</p>';
  if (ui.sync) return warning.session
    ? '<p class="flashcards-note" role="status">A sessão atual se encerra ao recarregar. O agendamento depende da confirmação da sincronização.</p>'
    : '<p class="flashcards-note">O agendamento é confirmado pela sincronização. A fila da sessão fica nesta aba.</p>';
  if (warning.progress) return '<p class="flashcards-note" role="status">O progresso ficará nesta aba. O armazenamento seguro entre abas está indisponível.</p>';
  if (warning.session) return '<p class="flashcards-note" role="status">As avaliações são salvas neste navegador. Esta sessão será descartada ao recarregar.</p>';
  return '<p class="flashcards-note">Seu progresso fica neste navegador. Limpar os dados do site remove as avaliações.</p>';
}

function flashBreadcrumbs(certification, tail) {
  return libraryBreadcrumbs(certification, tail ? [["Flashcards", `${certification.id}/flashcards`], [tail]] : [["Flashcards"]]);
}

// Avisos adicionais à leitura da agenda, que o painel do catálogo informa separadamente.
function agendaStates(ui, agenda) {
  return [
    ui.sync?.status() === "offline" && "Sem conexão. Novas avaliações ficam pendentes e são confirmadas quando a conexão voltar.",
    agenda?.conflicts && `${plural(agenda.conflicts, "avaliação em conflito", "avaliações em conflito")}. Confira o painel de sincronização.`,
    agenda?.pending && `${plural(agenda.pending, "avaliação pendente", "avaliações pendentes")} de sincronização.`,
    agenda?.localOnly && `${plural(agenda.localOnly, "avaliação salva", "avaliações salvas")} neste navegador, sem sincronização.`,
  ].filter(Boolean);
}

// A disponibilidade total aparece no catálogo. Aqui ficam os próximos horários e os avisos de sincronização.
function upcoming(ui, agenda, schedule, agendaReady) {
  const dueTimes = agendaReady ? [...new Set(schedule.upcoming)].slice(0, 3) : [];
  const states = agendaStates(ui, agenda);
  if (!dueTimes.length && !states.length) return "";
  const title = agenda?.loading ? "Sincronização dos Flashcards" : agenda ? "Agenda confirmada" : "Próximas revisões";
  return `<section class="flashcards-next" aria-labelledby="flashcards-next-heading">
    <h2 id="flashcards-next-heading">${title}</h2>
    ${dueTimes.length ? `<p>Próxima a partir de ${time(dueTimes[0])} ${localTimeNote}.</p>` : ""}
    ${dueTimes.length > 1 ? `<ul aria-label="Horários seguintes">${dueTimes.slice(1).map((value) => `<li>${time(value)}</li>`).join("")}</ul>` : ""}
    ${states.length ? `<div class="flashcards-states" role="status">${states.map((message) => `<p>${e(message)}</p>`).join("")}</div>` : ""}
  </section>`;
}

// Blocos recolhidos do painel: uma atualização automática (horário de revisão, outra aba, sincronização) renderiza de
// novo a página; o estado aberto é lido do DOM ainda presente, antes da troca, para não fechar o que o aluno abriu.
const disclosure = (name) =>
  `data-flashcard-disclosure="${name}"${globalThis.document?.querySelector(`details[data-flashcard-disclosure="${name}"]`)?.open ? " open" : ""}`;

// #119 · Uma agenda confirmada ainda não lida não tem estado nenhum: nem zero. Uma primeira leitura que falhou ou ficou
// sem conexão não continua parecendo carregamento. Mesmo critério da previsão, logo abaixo.
const agendaUnread = (ui) => ["offline", "unavailable"].includes(ui.sync?.status())
  ? "A agenda confirmada está indisponível agora. Os números aparecem quando ela for carregada."
  : "Carregando a agenda confirmada…";

// #119 · Atrasados são parte dos disponíveis (venceram antes da meia-noite local de hoje): nunca uma parcela a somar.
function overdueText(due, overdue) {
  if (!overdue) return "";
  if (due === 1) return "O único cartão disponível está atrasado: a revisão venceu antes de hoje.";
  if (overdue === due) return `Os ${due} disponíveis estão atrasados: as revisões venceram antes de hoje.`;
  return overdue === 1 ? `Dos ${due} disponíveis, 1 está atrasado: a revisão venceu antes de hoje.`
    : `Dos ${due} disponíveis, ${overdue} estão atrasados: as revisões venceram antes de hoje.`;
}
// O número fica na mesma linha da palavra que ele conta, também a 320 px com texto a 200%.
const count = (n, one, many) => plural(n, one, many).replace(" ", "\u00a0");
const stateLine = ({ newCards, due, overdue, scheduled }) => [
  count(newCards, "novo", "novos"),
  `${count(due, "disponível", "disponíveis")}${!overdue ? "" : overdue === due ? (due === 1 ? ", atrasado" : ", todos atrasados") : `, dos quais ${count(overdue, "atrasado", "atrasados")}`}`,
  count(scheduled, "agendado", "agendados"),
].join(" · ");

// O cabeçalho e o detalhamento por domínio partem da mesma leitura.
// #119 · Estados da agenda de revisão por domínio do exame (o campo do próprio cartão, nunca inferido do assunto). Com
// sincronização, só a agenda confirmada; pendências e conflitos entram depois de confirmados. Novos, disponíveis e
// agendados somam os cartões do baralho; práticas e reapresentações não mudam a agenda e não aparecem aqui.
// "Revisados hoje" segue a mesma fonte: com sincronização, `schedule` vem da agenda confirmada (sem número antes da
// leitura, e a avaliação pendente só conta depois de confirmada); sem ela, da agenda deste navegador.
function metrics(ui, available, progress, schedule, agenda, agendaReady) {
  const unread = !agendaReady;
  const { total, domains: byDomain } = unread ? {} :
    flashStateBreakdown(available, agenda?.progress ?? progress, ui.clock, domains);
  const items = [["Cartões no catálogo", available.length],
    ...(unread ? [] : [[agenda ? "Sem avaliação confirmada" : "Nunca avaliados", total.newCards], ["Revisões disponíveis", total.due],
      ["Revisões futuras", total.scheduled]])];
  const late = unread ? "" : overdueText(total.due, total.overdue);
  const overview = `<section class="flashcards-overview" aria-labelledby="flashcards-overview-title">
    <h2 id="flashcards-overview-title" class="sr-only">Seu catálogo</h2>
    <dl>${items.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${value}</dd></div>`).join("")}</dl>
    ${unread ? `<p role="status" data-flashcard-states-unread>${agenda ? e(agendaUnread(ui)) :
      `${localAgendaUnread} A sessão usa o progresso desta aba.`}</p>` :
      total.overdue ? `<p>${e(plural(total.overdue, "revisão atrasada", "revisões atrasadas"))} entre as disponíveis.</p>` : ""}
    ${agenda && !unread && (agenda.pending || agenda.conflicts) ? "<p>Os totais usam a agenda confirmada.</p>" : ""}
  </section>`;
  const breakdown = `<details class="flashcards-metrics" ${disclosure("metrics")}>
    <summary id="flashcard-metrics-toggle">Progresso no baralho</summary>
    <p data-flashcard-states-note>Estados da agenda de revisão de cada cartão: não medem o quanto você sabe do conteúdo. ${
      agenda ? "Fonte: agenda confirmada." : "Fonte: agenda neste navegador."}</p>
    ${unread ? "" : `<dl><div><dt>Revisados hoje</dt><dd>${schedule.today}</dd></div></dl>`}
    ${unread ? "" : `<p data-flashcard-states-due>O prazo das revisões disponíveis já chegou.${late ? ` ${e(late)}` : ""}</p>
    ${agenda && (agenda.pending || agenda.conflicts) ? "<p data-flashcard-states-pending>Avaliações pendentes ou em conflito entram nestes números depois de confirmadas.</p>" : ""}
    <h3 id="flashcard-domains-title">Por domínio</h3>
    <ul class="flashcards-metrics-domains" role="list" aria-labelledby="flashcard-domains-title">${byDomain.map((domain) =>
      `<li data-flashcard-domain="${e(domain.id)}"><span>${e(domain.name)}</span>
        <small>${e(plural(domain.newCards + domain.due + domain.scheduled, "cartão", "cartões"))}</small>
        <span>${e(stateLine(domain))}</span></li>`).join("")}</ul>`}
  </details>`;
  return { overview, breakdown };
}

function selectField(id, label, values, selected, option, description) {
  return `<div class="aws-library-field">
    <label for="flashcard-${e(id)}">${e(label)}</label>
    <select id="flashcard-${e(id)}" data-flashcard-setting="${e(id)}"${description ? ` aria-describedby="${e(description)}"` : ""}>${option ? `<option value="">${e(option)}</option>` : ""}
      ${values.map(({ id, name }) => `<option value="${e(id)}"${String(id) === String(selected) ? " selected" : ""}>${e(name)}</option>`).join("")}
    </select></div>`;
}

// Composição da próxima fila, a partir da mesma seleção que "Começar revisão" usa. Sem sessão anterior na conta, como
// no início real: novos são revisões programadas sem registro; vencidos têm registro; prática não altera a agenda.
// O total vem de flashSessionPlan sobre a fila inicial, sem reapresentações de reaprendizagem.
export function flashSessionPreview(ui, selected) {
  const fresh = { ...ui, session: null };
  let newCards = 0, due = 0, practice = 0;
  for (const card of selected) {
    if (presentation(fresh, card, ui.clock) === "practice") practice++;
    else if (ui.store.review(card)) due++;
    else newCards++;
  }
  const { remaining } = flashSessionPlan({ queue: selected.map(flashCardKey), outcomes: [], reentries: [] });
  return { total: remaining, newCards, due, practice };
}

// Assinatura da oferta exibida: cartões, ordem e composição. "Começar revisão" só inicia a fila que o aluno viu (QA-115-01).
const offerSignature = (ui, selected, preview = flashSessionPreview(ui, selected)) => {
  const { newCards, due, practice } = preview;
  return `${selected.map(flashCardKey).join("|")}#${newCards}/${due}/${practice}`;
};

// Com agenda desconhecida, os cartões podem ser prática. O limite só explica a
// diferença se há, de fato, novos elegíveis fora da fila inicial da revisão diária.
function paceNote(ui, pool, selected, preview, agendaReady) {
  if (ui.mode === "free") return "No ritmo Livre, busque no catálogo e combine filtros. Só o tamanho da sessão limita a fila.";
  if (!agendaReady) return "A contagem de novos e revisões depende da leitura da agenda.";
  const { name, newLimit } = flashcardPaces[ui.pace];
  const fresh = { ...ui, session: null };
  const limited = preview.newCards === newLimit && preview.total < ui.size &&
    pool.some((card) => !selected.includes(card) && !ui.store.review(card) && presentation(fresh, card, ui.clock) === "review");
  return limited
    ? `Até ${ui.size} cartões. No ritmo ${name}, entram as revisões disponíveis e até ${newLimit} novos. Para mais, use Livre.`
    : `Revisões disponíveis primeiro. Até ${newLimit} novos por sessão.`;
}

function setup(ui, pool, selected, agendaReady) {
  const paused = ui.session && !ui.session.finished;
  const preview = flashSessionPreview(ui, selected);
  ui.offer = offerSignature(ui, selected, preview);
  const changed = ui.offerChanged;
  ui.offerChanged = false;
  // Uma fila só de prática não altera a agenda: a ação diz o que será iniciado (QA-115-04).
  const startLabel = preview.total && preview.practice === preview.total ? "Começar prática" : "Começar revisão";
  let status = plural(preview.total, "cartão nesta sessão", "cartões nesta sessão") + ".";
  if (!selected.length) status = {
    daily: agendaReady ? "Você está em dia com as revisões programadas. Sem cartões novos para esta sessão."
      : "A agenda ainda não está disponível.",
    category: ui.category ? "Nenhum cartão nesta categoria." : "Escolha uma categoria para ver seus cartões.",
    domain: ui.domain ? "Nenhum cartão neste domínio." : "Escolha um domínio para ver seus cartões.",
    mistakes: "Nenhuma dificuldade com cartões relacionados nas suas tentativas concluídas.",
    free: "Nenhum cartão encontrado com esses filtros.",
    related: "Nenhum cartão relacionado foi encontrado.",
  }[ui.mode];
  const parts = [
    preview.due && plural(preview.due, "revisão", "revisões"),
    preview.newCards && plural(preview.newCards, "novo", "novos"),
    preview.practice && plural(preview.practice, "em prática", "em prática"),
  ].filter(Boolean);
  const kinds = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}` : parts[0];
  const offer = `
    <p id="flashcard-available" class="flashcards-count">${changed ? "A sessão mudou desde a última atualização. " : ""}${e(status)}</p>
    ${selected.length ? `<p id="flashcard-kinds" data-flashcard-scheduled="${preview.due + preview.newCards}" data-flashcard-practice="${preview.practice}"
      data-flashcard-new="${preview.newCards}" data-flashcard-due="${preview.due}">${e(kinds)}${preview.practice ? ". Cartões em prática não alteram a agenda" : ""}.</p>` : ""}
    ${hasPacePicker(ui.mode) ? `<p id="flashcard-pace-note" class="flashcards-note">${e(paceNote(ui, pool, selected, preview, agendaReady))}</p>` : ""}`;
  const actions = `
    ${ui.mode === "mistakes" ? `<p>${e(plural(pool.length, "cartão associado", "cartões associados"))} aos erros de tentativas concluídas.</p>` : ""}
    ${ui.mode === "free" && pool.length ? `<details class="flashcards-explore" ${disclosure("questions")}><summary>Ver perguntas (${pool.length})</summary>
      <ul>${pool.map((card) => `<li>${e(card.question)}</li>`).join("")}</ul></details>` : ""}
    ${paused ? '<p>Retome ou encerre a sessão pausada para começar outra.</p>' :
      button("start", startLabel, "primary", selected.length ? "" : "disabled")}
    ${ui.mode === "free" ? "" : modeButton("free", freeLabel)}`;
  return { offer, actions };
}

// Meta diária de Minha jornada, só leitura: avaliações de hoje (cartões distintos), sem contar prática nem reapresentações.
function dailyGoal(ui, stats, agendaReady) {
  // Metas sincronizadas ainda a caminho: o painel diz que está carregando, em vez de afirmar que não há meta (QA-115-03).
  if (ui.sync && !ui.sync.hasLoaded("journey") && ui.sync.status() === "syncing")
    return '<p class="flashcards-goal" role="status">Carregando a meta de Minha jornada…</p>';
  let goal = null;
  try {
    goal = createStudyJourneyStorage({
      ownerId: ui.owner, certificationId: ui.certificationId, local: storage("localStorage"), locks: null,
      memoryOnly: demo, sync: ui.sync,
    }).read().goals.flashcardsPerDay;
  } catch { goal = null; }
  if (!goal) return `<p class="flashcards-goal">Sem meta diária de Flashcards. <button type="button" class="text-link" data-view="study-journey">Definir em Minha jornada</button></p>`;
  if (!agendaReady) return `<p class="flashcards-goal" data-flashcard-goal="${goal}">Meta de hoje em Minha jornada: ${e(plural(goal, "cartão", "cartões"))}. O total revisado depende da leitura da agenda.</p>`;
  return `<p class="flashcards-goal" data-flashcard-goal="${goal}" data-flashcard-today="${stats.today}">Meta de hoje em Minha jornada: ${e(`${stats.today} de ${plural(goal, "cartão", "cartões")}`)}${
    stats.today >= goal ? " · concluída" : ""}.</p>`;
}

const hasPacePicker = (mode) => mode === "daily" || mode === "free";
const sizeLabel = (size) => `Tamanho da sessão · ${size} cartões`;

function studyModeFields(ui) {
  if (ui.mode === "daily") return "";
  const fields = `
    ${ui.mode === "free" ? `<div class="aws-library-field"><label for="flashcard-query">Buscar cartões</label>
      <input id="flashcard-query" type="search" data-flashcard-setting="query" value="${e(ui.query)}" placeholder="Serviço, sigla ou conceito"></div>` : ""}
    ${["category", "free"].includes(ui.mode) ? selectField("category", "Categoria", categories, ui.category, ui.mode === "free" ? "Todas as categorias" : "Selecione uma categoria") : ""}
    ${["domain", "free"].includes(ui.mode) ? selectField("domain", "Domínio", domains, ui.domain, ui.mode === "free" ? "Todos os domínios" : "Selecione um domínio") : ""}`;
  return `<p>Cartões novos ou vencidos seguem a revisão programada. Cartões ainda não vencidos entram como prática e preservam o agendamento.</p>
    ${fields.trim() ? `<div class="flashcards-fields">${fields}</div>` : ""}`;
}

function modeButton(mode, label) {
  return `<button type="button" class="flashcards-mode" data-flashcard-action="mode" data-value="${e(mode)}" aria-controls="flashcard-setup">${e(label)}</button>`;
}

function otherStudyModes(ui) {
  return ["domain", "category", "mistakes", ...(ui.refs.length ? ["related"] : [])]
    .filter((mode) => mode !== ui.mode).map((mode) => `<li>${modeButton(mode, modeTitle(mode))}</li>`).join("");
}

const dailyReturn = (ui) => ui.mode === "daily" ? "" : modeButton("daily", "Voltar à revisão diária");

function libraryReturn(ui, source) {
  if (source?.root) return `<a class="text-link" data-flashcard-return data-challenge-hints data-study-guidance ${routeAttrs(source.path)}>Voltar ao desafio</a>`;
  const reference = ui.refs.length === 1 && flashcardReferences[ui.refs[0]];
  if (!reference) return "";
  let returnPath = source?.path ?? reference.path;
  const original = history.state?.flashOrigin;
  if (original?.owner === ui.owner &&
      typeof original.path === "string" && original.path.startsWith(`${reference.path}/`)) {
    const { comparison, participants } = resolveAwsLibraryRoute(original.path);
    const group = getComparison(comparison);
    if (group && reference.path === comparisonPath(group) && participants) {
      const selected = selectedParticipants(group, participants);
      if (selected.length === participants.length && selected.every(({ id }) => participants.includes(id))) {
        returnPath = original.path;
      }
    }
  }
  const marker = source?.path ? "data-flashcard-return" : returnPath !== reference.path ? "data-flashcard-participants" : "";
  return `<a class="text-link" ${marker} ${routeAttrs(returnPath)}>Voltar a ${e(reference.name)}</a>`;
}

function returnLinks(ui, source, journeyLabel) {
  const library = libraryReturn(ui, source);
  const journey = journeyLabel ? `<button type="button" class="button secondary" id="flashcard-journey-return" data-study-journey-return><span data-study-journey-return-label>${e(journeyLabel)}</span></button>` : "";
  return library || journey ? `<div class="flashcards-actions flashcards-return">${library}${journey}</div>` : "";
}

function home(certification, ui, getMissedQuestions, links) {
  const { available, pool, selected, progress, stats, agenda, schedule, agendaReady } = modeSettings(ui, getMissedQuestions);
  const { overview, breakdown } = metrics(ui, available, progress, schedule, agenda, agendaReady);
  const { offer, actions } = setup(ui, pool, selected, agendaReady);
  const paused = ui.session && !ui.session.finished;
  const invite = tutorialInvite(ui);
  const settings = `<section class="flashcards-panel flashcards-study" id="flashcard-setup" aria-labelledby="flashcard-setup-heading">
      <div class="flashcards-mode-heading">
        <h2 id="flashcard-setup-heading" tabindex="-1">${e(modeTitle(ui.mode))}</h2>
        <div id="flashcard-daily-return">${dailyReturn(ui)}</div>
      </div>
      <div class="flashcards-config">
        ${hasPacePicker(ui.mode) ? `<div class="flashcards-fields">${selectField("pace", "Ritmo de estudo", paceOptions, ui.mode === "free" ? "free" : ui.pace, "", "flashcard-pace-note")}</div>` : ""}
        <details class="flashcards-size" ${disclosure("size")}>
          <summary id="flashcard-size-toggle">${e(sizeLabel(ui.size))}</summary>
          <div class="flashcards-fields">${selectField("size", "Tamanho da sessão", sessionSizes.map((id) => ({ id, name: `${id} cartões` })), ui.size, "", "flashcard-offer")}</div>
          <p class="flashcards-note">Um cartão novo é um cartão sem avaliação anterior. Se você esquecer um cartão, ele pode voltar até duas vezes para reaprendizagem. Essas voltas são prática e ficam fora da meta diária.</p>
        </details>
      </div>
      <div id="flashcard-mode-fields" class="flashcards-mode-fields">${studyModeFields(ui)}</div>
      <div id="flashcard-selection" class="flashcards-selection">
        <div id="flashcard-offer" role="status" aria-atomic="true">${offer}</div>
        <div id="flashcard-next-actions">${actions}</div>
      </div>
      <details class="flashcards-modes" ${disclosure("modes")}>
        <summary id="flashcard-modes-toggle">Domínio, categoria e dificuldades${ui.refs.length ? " ou cartões relacionados" : ""}</summary>
        <ul id="flashcard-study-modes" role="list">${otherStudyModes(ui)}</ul>
      </details>
      ${dailyGoal(ui, stats, agendaReady)}
    </section>`;
  return `${flashBreadcrumbs(certification)}
    <header class="aws-library-hero flashcards-hero">
      <div class="aws-library-hero-copy">
        <span class="aws-library-exam-code">${e(certification.code)}</span><h1 tabindex="-1">Flashcards AWS</h1>
      </div>
      ${overview}
      ${ui.tutorial || invite ? "" : button("tutorial-open", "Como estudar com Flashcards")}
    </header>
    ${links}
    ${ui.tutorial ? tutorialPanel(ui) : ""}
    ${ui.invalid ? '<p role="status">O filtro do endereço não está disponível. A revisão diária foi selecionada.</p>' : ""}
    ${paused ? `<section class="flashcards-panel flashcards-resume" aria-labelledby="flashcard-resume-heading">
      <h2 id="flashcard-resume-heading" tabindex="-1">Sessão pausada</h2>
      <p>Fila inicial de ${e(plural(ui.session.queue.length, "cartão", "cartões"))} · <span>${e(plural(flashSessionPlan(ui.session).remaining, "cartão restante", "cartões restantes"))}.</span></p>
      <div class="flashcards-actions">${button("resume", "Retomar sessão", "primary")}${button("end", "Encerrar sessão")}</div>
      <p>Você vai retomar a mesma fila. Mudar o ritmo ou o tamanho só afeta a próxima sessão.</p>
    </section>
    <details class="flashcards-next-setup" ${disclosure("next")}>
      <summary id="flashcard-next-toggle">Configurar a próxima sessão</summary>${settings}
    </details>` : settings}
    ${upcoming(ui, agenda, schedule, agendaReady)}
    ${breakdown}
    ${invite}
    <p class="flashcards-note">Ao recarregar a página, a próxima sessão volta a ${e(flashcardPaces[defaultFlashcardPace].name)} e ${defaultSessionSize} cartões.</p>
    ${storageNotice(ui)}`;
}

function recordText(ui) {
  if (ui.message) return e(ui.message);
  if (ui.lastReview) {
    const { card, token } = ui.lastReview;
    const { status, record } = ui.store.confirmation(card, token);
    if (status === "conflict") return "O cartão tem uma avaliação diferente em outro dispositivo. Sua avaliação ficou guardada para conciliação.";
    if (status === "pending") return "Avaliação pendente. O horário da próxima revisão será confirmado na sincronização.";
    return `Próxima revisão confirmada para ${time(record.dueAt)} ${localTimeNote}.`;
  }
  return ui.nextAt ? `Próxima revisão programada para ${time(ui.nextAt)} ${localTimeNote}.` : "";
}

// previous: o aviso fala do cartão avaliado antes do atual e aparece depois dele (modo foco, #116).
function recordMessage(ui, previous = false) {
  const text = recordText(ui);
  trackReviewAnnouncement(ui, text, ".flashcards-notice");
  return text ? `<p class="flashcards-notice">${previous ? '<span class="flashcards-notice-context">Cartão anterior:</span> ' : ""}${text}</p>` : "";
}

function duration(ms) {
  if (ms < 60 * minute) return plural(Math.round(ms / minute), "minuto", "minutos");
  if (ms < day) return plural(ms / (60 * minute), "hora", "horas");
  const days = Math.floor(ms / day);
  const hours = (ms % day) / (60 * minute);
  return plural(days, "dia", "dias") + (hours ? ` e ${plural(hours, "hora", "horas")}` : "");
}

function study(certification, ui, recommendations, links) {
  const { session } = ui;
  const { next } = flashSessionPlan(session);
  if (!next) return summary(certification, ui, recommendations, links);
  const card = byKey.get(next.key);
  const total = session.queue.length;
  const practiceKeys = new Set(session.practice);
  const reviewed = session.outcomes.filter((outcome, index) => outcome && !practiceKeys.has(session.queue[index])).length;
  const practice = next.attempt > 0 || presentation(ui, card) === "practice";
  const position = next.attempt ? `Reaprendizagem ${next.attempt} de ${flashReentryLimit}` : `Cartão ${session.outcomes.length + 1} de ${total}`;
  const domain = domains.find(({ id }) => id === card.domain);
  const serviceId = ui.revealed && card.refs.find((ref) => ref.startsWith("s:"))?.slice(2);
  // Modo foco (#116): o aviso da avaliação anterior desce para depois do cartão, e a pergunta sobe na tela.
  // A avaliação recusada é do cartão atual: o aviso dela continua acima.
  const previous = session.focus && ui.message !== invalidRatingMessage;
  return `${session.focus ? "" : flashBreadcrumbs(certification, "Sessão")}
  <div class="flash-session${session.focus ? " flash-session-focus" : ""}">
    <header class="flash-session-header">
      <div class="flash-session-heading"><h1 tabindex="-1">Sessão de Flashcards</h1>${button("pause", "Pausar sessão")}</div>
      <div class="flash-session-progress"><strong>${e(position)}</strong>
        <span>${e(plural(reviewed, "revisado", "revisados"))}</span></div>
      <progress value="${session.outcomes.length}" max="${total}" aria-label="Progresso da primeira passagem pelos cartões"></progress>
    </header>
    ${previous ? "" : recordMessage(ui)}
    <p class="flashcard-kind" data-flashcard-kind="${practice ? "practice" : "review"}"${next.attempt ? ` data-flashcard-relearning="${next.attempt}"` : ""}>${next.attempt
      ? "Tente lembrar de novo antes de revelar. A agenda do cartão fica como está."
      : practice ? "Prática: não altera a agenda deste cartão." : `Revisão programada (${ui.store.review(card) ? "cartão vencido" : "cartão novo"}).`}</p>
    <article class="flashcard-surface">
      <p class="flashcard-topic">${e([domain?.name, flashcardTypes[card.type]].filter(Boolean).join(" · "))}</p>
      <h2 id="flashcard-question" data-flashcard-question tabindex="-1">${e(card.question)}</h2>
      ${ui.revealed ? `<div data-flashcard-answer class="flashcard-answer">
        <p class="flashcard-answer-label flashcard-answer-heading">
          ${serviceId ? awsIconTile("services", serviceId, { size: 32, eager: true }) : ""}Resposta
        </p>
        <h3 id="flashcard-response" tabindex="-1">${answerTitle(card)}</h3>
        <p>${e(card.explanation)}</p>
        <details class="flashcard-references"><summary>Conteúdos relacionados e fontes</summary>
          <ul class="aws-library-related-links">${card.refs.map((ref) => flashcardReferences[ref]).map(({ name, path }) =>
            `<li><a class="text-link" ${routeAttrs(path)}>${e(name)}</a></li>`).join("")}</ul>
          <ul class="aws-library-source-links">${card.sources.map((source) => `<li>${officialLink(source)}</li>`).join("")}</ul>
        </details>
      </div>
      <fieldset class="flashcard-ratings" ${ui.busy ? "disabled" : ""}><legend>O que você lembrou antes de revelar?</legend>
        ${practice ? "<p>Sua escolha vale só para esta sessão e não altera a agenda.</p>" : ""}
        <div>${Object.entries(recallLabels).map(([id, label], index) => {
          const delay = flashReviewDelay(flashReviewStage(ui.expected, id), id);
          return `<button type="button" id="flashcard-rate-${id}" class="button secondary flashcard-rate" data-flashcard-action="rate" data-flashcard-rating="${id}"
            aria-label="${e(label)}" aria-describedby="flashcard-guidance-${id} flashcard-delay-${index}" aria-keyshortcuts="${index + 1}">
            <span>${e(label)}</span><span id="flashcard-guidance-${id}" class="flashcard-rating-guidance">${e(recallGuidance[id])}</span>
            <small id="flashcard-delay-${index}">${practice ? "Prática: agenda inalterada" : `Em ${e(duration(delay))}`}</small></button>`;
        }).join("")}</div>
      </fieldset>` : `<div class="flashcard-reveal">
        ${button("reveal", "Revelar resposta", "primary", 'id="flashcard-reveal" aria-keyshortcuts="Space"')}
        <span class="flashcard-keyboard-hint" aria-hidden="true"><kbd>Espaço</kbd></span>
      </div>`}
    </article>
    ${previous ? recordMessage(ui, true) : ""}
    <div class="flashcards-actions">
      ${button("focus", "Modo foco", "secondary", `aria-pressed="${session.focus}"`)}
      ${button("end", "Encerrar sessão")}
    </div>
    ${storageNotice(ui)}
  </div>`;
}

function sessionReviewSchedule(ui) {
  const { session, store, sync } = ui;
  const now = flashClock(sync);
  const local = sync ? new Map(flashReviewImports({
    ownerId: ui.owner, certificationId: ui.certificationId, local: storage("localStorage"),
  }).map(({ id, data }) => [id, data])) : null;
  let nextAt = Infinity, available = 0, pending = 0, conflicts = 0, counted = 0;
  for (const [position, outcome] of session.outcomes.entries()) {
    const key = session.queue[position], card = byKey.get(key);
    if (session.practice?.includes(key)) continue;
    counted++;
    // Sem token, a consulta usa a agenda confirmada e ignora revisões provisórias.
    const record = sync ? store.confirmation(card, null).record : store.review(card);
    if (sync) {
      const operations = sync.pending("flashcard", key);
      const localReview = local.get(key) || ui.localRatings?.get(key);
      const localUnconfirmed = hasUnconfirmedFlashReview(localReview, record);
      if (operations.some(({ status }) => status === "conflict")) conflicts++;
      if (operations.some(({ status }) => status !== "conflict") || localUnconfirmed ||
          (outcome && !record && !operations.length)) pending++;
    }
    if (!record) continue;
    if (record.dueAt <= now) available++;
    else nextAt = Math.min(nextAt, record.dueAt);
  }
  ui.clock = now;
  ui.refreshAt = nextAt;
  return { nextAt, available, pending, conflicts, counted };
}

function summarySchedule(ui) {
  const { nextAt, available, pending, conflicts, counted } = sessionReviewSchedule(ui);
  if (!counted) return "";
  const label = ui.sync ? "Agenda confirmada" : "Agenda neste navegador";
  const schedule = available ? `${e(plural(available, "cartão disponível", "cartões disponíveis"))} agora.`
    : Number.isFinite(nextAt) ? `Próxima revisão em ${time(nextAt)} ${localTimeNote}.`
      : pending ? "Aguardando a confirmação de um horário." : "Nenhum horário disponível para estes cartões.";
  const pendingText = pending ? `${e(plural(pending, "cartão com avaliação pendente", "cartões com avaliações pendentes"))}.` : "";
  const conflictText = conflicts ? `${e(plural(conflicts, "cartão com avaliação em conflito", "cartões com avaliações em conflito"))}. Confira o painel de sincronização.` : "";
  trackReviewAnnouncement(ui, [schedule, pendingText, conflictText].join(" "), ".flashcards-agenda");
  return `<section class="flashcards-agenda" aria-labelledby="flashcard-agenda-title">
    <h2 id="flashcard-agenda-title">${label}</h2>
    <p data-flashcard-next-review>${schedule}</p>
    ${pendingText ? `<p>${pendingText}</p>` : ""}
    ${conflictText ? `<p>${conflictText}</p>` : ""}
  </section>`;
}

const forecastDay = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });

// #119 · Previsão dos próximos 14 dias, só leitura. Com sincronização, usa apenas a agenda confirmada pelo servidor;
// avaliações pendentes ou em conflito entram depois de confirmadas. Sem sincronização, a agenda deste navegador.
// Compacta (P2-271-1): uma linha por dia com revisão, entre os disponíveis agora e os de depois da janela (só quando
// existem), e os dias vazios resumidos numa linha. As linhas somam todos os cartões agendados, cada um uma vez.
// Um fato, um aviso: conexão e indisponibilidade já aparecem no painel de sincronização, e pendências, conflitos, fonte e
// horário na agenda da sessão logo acima. Aqui fica só o efeito na previsão; fonte e horário, quando a agenda não aparece.
function forecast(ui, agendaShown) {
  const available = cards.filter((card) => card.certification === ui.certificationId);
  const agenda = ui.store.confirmedAgenda(available);
  const heading = '<h2 id="flashcard-forecast-title">Próximos 14 dias</h2>';
  const scope = '<span data-flashcard-forecast-scope>Cartões novos ficam fora desta previsão.</span>';
  const wrap = (body) => `<section class="flashcards-forecast" aria-labelledby="flashcard-forecast-title">${heading}${body}</section>`;
  // `loading` aqui é "a agenda confirmada ainda não foi lida". Sem ela nada é contado (nem zero), e uma primeira leitura
  // que falhou ou ficou sem conexão não continua parecendo carregamento. A troca só de estado redesenha este resumo
  // pelo app.js (#119); com a agenda já lida, uma falha posterior mantém a agenda confirmada.
  if (agenda?.loading) return wrap(`<p role="status">${["offline", "unavailable"].includes(ui.sync?.status())
    ? "A agenda confirmada está indisponível agora. A previsão aparece quando ela for carregada."
    : "Carregando a agenda confirmada…"}</p><p>${scope}</p>`);
  const progress = agenda ? agenda.progress : ui.store.progress(available);
  if (!agenda && !ui.store.hasLocalProgress(available))
    return wrap(`<p role="status">${localAgendaUnread} A previsão aparece quando ela for carregada.</p><p>${scope}</p>`);
  const plan = flashForecast(available, progress, ui.clock);
  // #119 · Os atrasados ficam dentro de "Disponíveis agora", numa frase à parte: a linha do dia não muda e nada soma duas vezes.
  const late = overdueText(plan.due, flashStateBreakdown(available, progress, ui.clock, []).total.overdue);
  // A indisponibilidade com a agenda já carregada fica só no painel de sincronização: o fim dela não notifica os
  // Flashcards, e um aviso aqui ficaria velho depois da recuperação.
  const note = agenda && (agenda.pending || agenda.conflicts)
    ? "Avaliações pendentes ou em conflito entram na previsão depois de confirmadas." : "";
  const cardsText = (value) => e(plural(value, "cartão", "cartões"));
  const days = plan.days.filter(({ count }) => count);
  const empty = plan.days.length - days.length;
  const rows = [
    plan.due && `<li>${plan.due === 1 ? "Disponível agora" : "Disponíveis agora"}: ${cardsText(plan.due)}</li>`,
    ...days.map(({ start, count }) => `<li><time datetime="${new Date(start).toISOString()}">${e(forecastDay.format(start))}</time>: ${cardsText(count)}</li>`),
    plan.later && `<li>Depois dos 14 dias: ${cardsText(plan.later)}</li>`,
  ].filter(Boolean).join("");
  const rest = !days.length ? "Nenhuma revisão nos próximos 14 dias."
    : empty === 1 ? "Nenhuma revisão no dia restante." : `Nenhuma revisão nos outros ${empty} dias.`;
  const source = agendaShown ? "" : ` Fonte: ${agenda ? "agenda confirmada" : "agenda neste navegador"}, no horário deste dispositivo.`;
  return wrap(`${plan.scheduled ? `
    <ul class="flashcards-forecast-days" aria-label="Revisões por dia">${rows}</ul>
    ${late ? `<p data-flashcard-forecast-overdue>${e(late)}</p>` : ""}
    ${empty ? `<p class="flashcards-forecast-empty" data-flashcard-forecast-empty>${rest}</p>` : ""}
    <p data-flashcard-forecast-note>${scope} As avaliações podem mudar as datas.${source}</p>`
    : `<p>Ainda não há revisões agendadas. ${scope}</p>`}
    ${note ? `<div class="flashcards-states" role="status"><p>${e(note)}</p></div>` : ""}`);
}

function summaryRecommendations(ui, sessionSummary, analytics, now) {
  if (analytics?.status !== "ready") return "";
  // As chaves identificam o conteúdo da sessão. As prioridades vêm apenas das questões da #105.
  const refs = new Set([...sessionSummary.reviewedKeys, ...sessionSummary.practicedKeys]
    .flatMap((key) => byKey.get(key)?.refs ?? []));
  const topics = analytics.topics.filter(({ rank, key }) => rank !== null && refs.has(key));
  if (!topics.length) return "";
  const available = cards.filter((card) => card.certification === ui.certificationId);
  const agenda = ui.store.confirmedAgenda(available);
  const progress = agenda ? null : ui.store.progress(available);
  const projection = flashcardsForTopics({ ...analytics, topics }, {
    certificationId: ui.certificationId, cards: available, agenda, now, syncStatus: ui.sync?.status(),
    progress: !ui.store.warning().progress || demo ? progress : null,
  });
  if (!projection?.total.cards) return "";
  const { total, agendaStatus } = projection;
  const schedule = agendaStatus === "ready"
    ? `${plural(total.newCards, "novo", "novos")} · ${plural(total.due, "revisão disponível", "revisões disponíveis")}.`
    : agendaStatus === "loading" ? "Carregando a agenda dos cartões…" : "A agenda dos cartões está indisponível agora.";
  return `<section class="flashcards-agenda" aria-labelledby="flashcard-summary-topics-title">
    <h2 id="flashcard-summary-topics-title">Temas para reforçar</h2>
    <p>Com base nas questões dos últimos ${e(plural(analytics.period.days, "dia", "dias"))}, em todas as modalidades e dificuldades.</p>
    <p data-flashcard-summary-count>${e(plural(total.cards, "Flashcard distinto", "Flashcards distintos"))}. ${e(schedule)}</p>
    <ul>${topics.filter(({ key }) => projection.topics.get(key)?.cards).map(({ key, title }) => {
      const path = flashcardRoute(ui.certificationId, [key]);
      // O roteador mantém o resumo se só receber de novo a rota corrente.
      const destination = ui.route === `relacionados/${key}` ? `href="${e(cleanFlashcardHref(ui.certificationId, [key]))}"` : routeAttrs(path);
      return `<li><a class="text-link" ${destination}>${e(title)}</a></li>`;
    }).join("")}</ul>
  </section>`;
}

function summary(certification, ui, recommendations, links) {
  const { session } = ui;
  const result = flashSessionSummary(session);
  const { reviewed, practiced, remaining, exhausted, ratings, reentries, otherTab } = result;
  // A agenda da sessão vem antes: ela atualiza o relógio usado pela previsão.
  const schedule = summarySchedule(ui);
  return `${flashBreadcrumbs(certification, "Resumo")}
    <section class="flashcards-panel flash-session" aria-labelledby="flashcard-session-summary">
      <h1 id="flashcard-session-summary" tabindex="-1">${remaining ? "Sessão encerrada" : "Sessão concluída"}</h1>
      <p>${e(plural(reviewed + practiced, "cartão com primeira avaliação", "cartões com primeira avaliação"))} · ${e(plural(reviewed, "revisão programada", "revisões programadas"))} · ${e(plural(remaining, "restante", "restantes"))}.</p>
      ${practiced ? `<p data-flashcard-practice-summary>${e(plural(practiced, "cartão em prática", "cartões em prática"))}. A prática não altera a agenda, o progresso confirmado nem os horários de revisão.</p>` : ""}
      ${reentries ? `<p data-flashcard-relearning-summary>${e(plural(reentries, "reapresentação em prática", "reapresentações em prática"))}. Na reaprendizagem, o mesmo cartão volta sem contar como novo nem alterar a agenda.</p>` : ""}
      ${exhausted ? `<p>${e(plural(exhausted, "cartão chegou ao limite de retornos", "cartões chegaram ao limite de retornos"))}. Você pode voltar em outra sessão.</p>` : ""}
      ${reviewed ? `<h2 class="flashcards-rating-title">Lembrança nas revisões programadas</h2>
      <dl class="flashcards-summary">${Object.entries(recallLabels).map(([id, label]) =>
        `<div><dt>${e(label)}</dt><dd>${ratings[id]}</dd></div>`).join("")}</dl>` : ""}
      ${otherTab ? '<p>Cartões avaliados em outra aba ficaram com o registro mais recente.</p>' : ""}
      ${schedule}
      ${recommendations && reviewed + practiced ? `<div data-flashcard-summary-recommendations>${recommendations(
        (analytics, now) => summaryRecommendations(ui, result, analytics, now))}</div>` : ""}
      <div class="flashcards-actions">
        ${button("home", remaining ? "Voltar aos Flashcards" : "Continuar estudando", "primary", 'id="flashcard-summary-home"')}
      </div>
      ${links}
      <p class="flashcards-note">Você pode ajustar a próxima sessão antes de começar.</p>
      ${forecast(ui, Boolean(schedule))}
    </section>`;
}

// #117 · Tutorial interativo. O cartão de exemplo fica fora do baralho, e nada daqui grava avaliação, agenda,
// progresso ou sessão: só o "visto", no navegador, em chave própria (fora do prefixo das avaliações).
// shortcut: o "visto" não é sincronizado entre dispositivos; promover a campo de backend só se o produto pedir.
const tutorialExample = {
  question: "O que é o Amazon S3?",
  title: "Armazenamento de objetos",
  explanation: "O Amazon S3 guarda dados como objetos dentro de buckets, e as permissões controlam quem acessa cada um.",
};
const tutorialSteps = ["Tente responder de memória", "Revele e compare", "Avalie a sua lembrança"];
const tutorialSeenMemory = new Set();
const tutorialKey = (ui) => `avanca.flashcards-tutorial.v1.${encodeURIComponent(ui.owner)}.${encodeURIComponent(ui.certificationId)}`;
const tutorialPersisted = (ui) => ui.tutorialPersist;

function tutorialSeen(ui) {
  const key = tutorialKey(ui);
  if (tutorialSeenMemory.has(key)) return true;
  if (!tutorialPersisted(ui)) return false;
  try { return storage("localStorage")?.getItem(key) === "1"; } catch { return false; }
}

function markTutorialSeen(ui) {
  const key = tutorialKey(ui);
  tutorialSeenMemory.add(key);
  if (!tutorialPersisted(ui)) return;
  try { storage("localStorage")?.setItem(key, "1"); } catch { /* o aviso fica só na página */ }
}

function tutorialHeader(step) {
  return `<p class="flashcards-tutorial-step">Passo ${step} de ${tutorialSteps.length}</p>
    <h2 id="flashcard-tutorial-heading" tabindex="-1">${e(tutorialSteps[step - 1])}</h2>`;
}

function tutorialResult(rating) {
  const delay = duration(flashReviewDelay(flashReviewStage(null, rating), rating));
  const relearn = rating === "missed" ? ` Na sessão, ele voltaria até ${flashReentryLimit} vezes para reaprendizagem.` : "";
  return `Numa revisão de verdade, o cartão voltaria em ${e(delay)}.${relearn} Nada foi salvo: a agenda e o progresso continuam como estavam.`;
}

function tutorialPanel(ui) {
  const { step, rating } = ui.tutorial;
  const card = `<div class="flashcards-tutorial-card"><p class="flashcard-answer-label">Cartão de exemplo</p>
      <p class="flashcards-tutorial-question">${e(tutorialExample.question)}</p>
      ${step > 1 ? `<div class="flashcards-tutorial-answer"><p class="flashcard-answer-label">Resposta</p>
        <p class="flashcards-tutorial-title">${e(tutorialExample.title)}</p><p>${e(tutorialExample.explanation)}</p></div>` : ""}</div>`;
  let body;
  if (step === 1) body = `<p>Antes de revelar, tente lembrar a resposta sem olhar. Esse esforço é o que ajuda a fixar o conteúdo.</p>${card}
    <div class="flashcards-actions">${button("tutorial-reveal", "Revelar resposta")}${button("tutorial-exit", "Sair do tutorial")}</div>`;
  else if (step === 2) body = `<p>Compare a ideia central, não as palavras exatas.</p>${card}
    <div class="flashcards-actions">${button("tutorial-rate-step", "Continuar")}${button("tutorial-exit", "Sair do tutorial")}</div>`;
  else body = `<p>Pense no que você lembrou antes de revelar e escolha o botão que descreve isso. Cada botão também mostra o prazo de um cartão novo, calculado pela mesma regra da sessão.</p>${card}
    <fieldset class="flashcards-tutorial-choices"><legend>Como foi lembrar?</legend><div>
      ${Object.entries(recallLabels).map(([id, label]) => {
        const delay = duration(flashReviewDelay(flashReviewStage(null, id), id));
        // Como na sessão: o nome é o rótulo, e o critério (recallGuidance) e o prazo ficam visíveis e na descrição.
        return `<button type="button" class="button secondary flashcards-tutorial-choice" data-flashcard-action="tutorial-rate" data-value="${id}"
          aria-pressed="${rating === id}" aria-label="${e(label)}" aria-describedby="flashcard-tutorial-guidance-${id} flashcard-tutorial-delay-${id}">
          <span>${e(label)}</span><span id="flashcard-tutorial-guidance-${id}" class="flashcard-rating-guidance">${e(recallGuidance[id])}</span>
          <small id="flashcard-tutorial-delay-${id}">Em ${e(delay)}</small></button>`;
      }).join("")}</div></fieldset>
    <p>Na sessão, a revisão programada atualiza a agenda. A prática, de um cartão ainda não vencido, não atualiza. O prazo é uma orientação de estudo, não uma promessa de retenção.</p>
    ${rating ? `<p id="flashcard-tutorial-result" class="flashcards-tutorial-result" tabindex="-1">${tutorialResult(rating)}</p>` : ""}
    <div class="flashcards-actions">${rating ? button("tutorial-done", "Concluir tutorial") : ""}${button("tutorial-exit", "Sair do tutorial")}</div>`;
  return `<section class="flashcards-panel flashcards-tutorial" aria-labelledby="flashcard-tutorial-heading">${tutorialHeader(step)}${body}</section>`;
}

// O convite fica depois do painel de estudo: o início da revisão continua visível sem rolagem em 390 px.
function tutorialInvite(ui) {
  if (ui.tutorial || tutorialSeen(ui) || (ui.session && !ui.session.finished)) return "";
  return `<section class="flashcards-panel flashcards-tutorial-invite" aria-labelledby="flashcard-tutorial-invite-heading">
    <h2 id="flashcard-tutorial-invite-heading" tabindex="-1">Primeira vez nos Flashcards?</h2>
    <p>Tente responder de memória, revele a resposta e avalie o que lembrou. Pratique com um exemplo sem salvar avaliações.</p>
    <div class="flashcards-actions">${button("tutorial-start", "Começar tutorial")}${button("tutorial-skip", "Pular")}</div></section>`;
}

function tutorialAction(ui, action, target, render) {
  const value = target.dataset.value;
  if (action === "tutorial-start") ui.tutorial = { step: 1, rating: null };
  else if (action === "tutorial-open") { if (!ui.tutorial) ui.tutorial = { step: 1, rating: null }; }
  else if (!ui.tutorial && action !== "tutorial-skip") return;
  else if (action === "tutorial-reveal" && ui.tutorial.step === 1) ui.tutorial.step = 2;
  else if (action === "tutorial-rate-step" && ui.tutorial.step === 2) ui.tutorial.step = 3;
  else if (action === "tutorial-rate" && ui.tutorial.step === 3 && Object.hasOwn(recallLabels, value)) {
    ui.tutorial.rating = value;
    return render("#flashcard-tutorial-result");
  } else if (["tutorial-skip", "tutorial-exit", "tutorial-done"].includes(action)) {
    ui.tutorial = null;
    markTutorialSeen(ui);
    return render(ui.session ? "#flashcard-resume-heading" : "#flashcard-setup-heading");
  } else return;
  return render("#flashcard-tutorial-heading");
}

export function renderFlashcards(certification, segments, me, getMissedQuestions, getRecommendations, { source, fromJourney, journeyLabel } = {}) {
  const ui = viewFor(me, certification.id, segments);
  const recommendations = getRecommendations && ((markup) => getRecommendations(me, certification.id, markup));
  const showJourney = fromJourney || source?.journey || (ui.screen === "summary" && ui.refs.length);
  const links = returnLinks(ui, source, showJourney ? journeyLabel?.() : "");
  if (ui.screen === "study") return study(certification, ui, recommendations, links);
  if (ui.screen === "summary") return summary(certification, ui, recommendations, links);
  return home(certification, ui, getMissedQuestions, links);
}

export function flashcardSettings(target, getMissedQuestions) {
  const setting = target.dataset.flashcardSetting;
  if (current?.screen !== "home") return;
  if (setting === "pace" && hasPacePicker(current.mode) && Object.hasOwn(flashcardPaces, target.value)) {
    const previousMode = current.mode;
    current.mode = target.value === "free" ? "free" : "daily";
    if (current.mode === "daily") current.pace = target.value;
    else Object.assign(current, { category: "", domain: "", query: "" });
    if (current.mode !== previousMode) {
      document.getElementById("flashcard-setup-heading").textContent = modeTitle(current.mode);
      document.getElementById("flashcard-daily-return").innerHTML = dailyReturn(current);
      document.getElementById("flashcard-mode-fields").innerHTML = studyModeFields(current);
      document.getElementById("flashcard-study-modes").innerHTML = otherStudyModes(current);
    }
  }
  if (setting === "size" && sessionSizes.includes(Number(target.value))) {
    current.size = Number(target.value);
    document.getElementById("flashcard-size-toggle").textContent = sizeLabel(current.size);
  }
  if (setting === "category" && (!target.value || categories.some(({ id }) => id === target.value))) current.category = target.value;
  if (setting === "domain" && (!target.value || domains.some(({ id }) => id === target.value))) current.domain = target.value;
  if (setting === "query") current.query = target.value;
  const { pool, selected, agendaReady } = modeSettings(current, getMissedQuestions);
  const { offer, actions } = setup(current, pool, selected, agendaReady);
  document.getElementById("flashcard-offer").innerHTML = offer;
  document.getElementById("flashcard-next-actions").innerHTML = actions;
}

function finishSession(ui) {
  ui.session.finished = true;
  ui.store.saveSession(null);
  ui.screen = "summary";
}

function advanceSession(ui) {
  const { next } = flashSessionPlan(ui.session);
  ui.revealed = false;
  if (!next) finishSession(ui);
  else {
    if (!next.attempt && presentation(ui, byKey.get(next.key)) === "practice") markPractice(ui, next.key);
    ui.store.saveSession(ui.session);
    ui.screen = "study";
  }
}

function resumeSession(ui) {
  // O token da primeira passagem conserva a posição na fila original, inclusive em sessões legadas.
  while (ui.session.outcomes.length < ui.session.queue.length) {
    const position = ui.session.outcomes.length;
    const rating = ui.store.recoveredRating(byKey.get(ui.session.queue[position]), `${ui.session.id}-${position}`);
    if (!rating) break;
    ui.session.outcomes.push(rating);
  }
  advanceSession(ui);
}

function announcementRegion(ui) {
  if (announcer?.ui === ui) return announcer.node;
  announcer?.close();
  const node = document.createElement("span");
  node.className = "sr-only";
  node.dataset.flashcardAnnouncement = "";
  node.setAttribute("role", "status");
  node.setAttribute("aria-live", "polite");
  node.setAttribute("aria-atomic", "true");
  // Os eventos da fila podem reconstruir #app mais de uma vez por revisão.
  // A região é mantida até sair da sessão ou do resumo para que o anúncio termine.
  const observer = new MutationObserver(() => {
    if (current !== ui || !document.querySelector(".flash-session")) close();
  });
  const close = () => {
    observer.disconnect();
    node.remove();
    announcer = null;
  };
  observer.observe(document.getElementById("app"), { childList: true });
  document.body.append(node);
  announcer = { ui, node, close };
  return node;
}

function announceAfterRender(ui, announcementText) {
  const { session, route, screen } = ui;
  const status = announcementRegion(ui);
  const announcement = Symbol();
  ui.studyAnnouncement = announcement;
  // A região vazia precisa chegar à árvore acessível antes da primeira fala.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (ui.studyAnnouncement !== announcement) return;
    ui.studyAnnouncement = null;
    if (!status.isConnected || current !== ui || ui.session !== session || ui.route !== route || ui.screen !== screen) return;
    const surface = document.querySelector(".flash-session");
    const message = surface && announcementText(surface);
    if (message && status.textContent !== message) status.textContent = message;
  }));
}

function trackReviewAnnouncement(ui, text, selector) {
  if (!ui.sync) return;
  const { session, screen, reviewAnnouncement } = ui;
  ui.reviewAnnouncement = { session, screen, text };
  // Confirmação e conflito podem chegar depois da avaliação. Fala apenas a
  // mudança visível desta sessão, sem tomar o foco nem reler a pergunta.
  if (!text || reviewAnnouncement?.session !== session || reviewAnnouncement.screen !== screen ||
      reviewAnnouncement.text === text || ui.studyAnnouncement) return;
  announceAfterRender(ui, surface => surface.querySelector(selector)?.textContent.replace(/\s+/g, " ").trim());
}

function renderStudyTransition(ui, render, selector, announceReview = false) {
  render(selector);
  if (selector === flashcardQuestion || (selector === flashcardResponse && ui.message !== invalidRatingMessage)) {
    alignMobileCard();
  }
  announceAfterRender(ui, surface => {
    const heading = document.activeElement;
    if (!heading?.matches(selector) || !surface.contains(heading)) return "";
    const review = announceReview ? surface.querySelector(".flashcards-notice, [data-flashcard-next-review]") : null;
    const title = selector === flashcardResponse ? `Resposta: ${heading.textContent.trim()}` : heading.textContent.trim();
    return [review?.textContent.trim(), title].filter(Boolean).join(" ");
  });
}

function completeVisit(ui, visit, rating, pointer, render) {
  recordFlashcardOutcome(ui.session, visit, rating);
  advanceSession(ui);
  if (current !== ui) return;
  const selector = ui.screen === "study" ? flashcardQuestion : flashcardSummary;
  renderStudyTransition(ui, render, selector, true);
  guardRepeatedPointer(ui, pointer, selector);
}

function guardRepeatedPointer(ui, pointer, selector) {
  if (!pointer) return;
  // A próxima tela pode ter outro botão sob o mesmo ponto. A raiz do listener
  // precisa sobreviver às renderizações da confirmação da sincronização.
  const { session, revealed } = ui;
  const initialScroll = window.scrollY;
  const guard = new AbortController();
  const options = { capture: true, signal: guard.signal };
  const stop = () => guard.abort();
  const deadline = setTimeout(stop, replayWindowMs);
  let pressed = false;
  const ignoreRepeatedPointer = (event) => {
    if (!event.isTrusted || (event.type === "click" && event.detail === 0)) return;
    if (current !== ui || ui.session !== session || ui.revealed !== revealed || !document.querySelector(selector)) return stop();
    if (pressed && event.type === "pointerdown") return stop();
    if (!pressed) {
      const touch = event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents;
      if (!touch && event.detail < 2) return;
      // Após rolar até a avaliação, o mesmo ponto físico já é uma escolha intencional.
      if (Math.abs(window.scrollY - initialScroll) > replayDistancePx) return;
      if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > replayDistancePx) return;
      // Os 400 ms delimitam o início da segunda pressão. Se ela atravessar o
      // prazo, descarte também seu clique. Um cancelamento libera a próxima ação.
      pressed = true;
      clearTimeout(deadline);
      document.addEventListener("pointercancel", stop, options);
      // A soltura nem sempre produz um clique (por exemplo, fora do botão).
      document.addEventListener("pointerup", () => setTimeout(stop, replayWindowMs), { ...options, once: true });
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "click") stop();
  };
  document.addEventListener("pointerdown", ignoreRepeatedPointer, options);
  document.addEventListener("mousedown", ignoreRepeatedPointer, options);
  document.addEventListener("click", ignoreRepeatedPointer, options);
}

// Respeita a barra inferior fora do modo foco. Preserva na tela tanto contexto
// quanto couber, sem saltar o início de uma pergunta ou resposta longa.
function alignMobileCard() {
  if (!matchMedia("(max-width: 600px)").matches) return;
  const surface = document.activeElement.closest(".flashcard-surface");
  if (!surface) return;
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
  const bottom = surface.querySelector("#flashcard-reveal, .flashcard-ratings").getBoundingClientRect().bottom;
  const overflow = bottom + parseFloat(scrollPaddingBottom) - innerHeight;
  if (overflow <= 0) return;
  const offset = node => node.getBoundingClientRect().top - parseFloat(scrollPaddingTop);
  const anchors = [surface.closest(".flash-session"), surface, surface.querySelector(flashcardQuestion)];
  const top = anchors.map(offset).find(distance => distance >= overflow);
  const answer = surface.querySelector("[data-flashcard-answer]");
  if (top !== undefined) window.scrollBy({ top, behavior: "instant" });
  else if (answer) answer.scrollIntoView({ block: "start", behavior: "instant" });
}

export async function flashcardAction(target, getMissedQuestions, render) {
  const ui = current;
  if (!ui || ui.busy) return;
  const action = target.dataset.flashcardAction;
  if (ui.screen === "home" && action.startsWith("tutorial-")) return tutorialAction(ui, action, target, render);
  if (ui.screen === "home" && action === "mode" && Object.hasOwn(flashcardModes, target.dataset.value)) {
    ui.mode = target.dataset.value;
    if (ui.mode === "free") Object.assign(ui, { category: "", domain: "", query: "" });
    ui.clock = flashClock(ui.sync);
    return render("#flashcard-setup-heading");
  }
  if (ui.screen === "home" && action === "start" && (!ui.session || ui.session.finished)) {
    ui.clock = flashClock(ui.sync);
    const { selected } = modeSettings(ui, getMissedQuestions);
    if (!selected.length) return render("#flashcard-setup-heading");
    // A oferta mudou desde a última renderização (por exemplo, um cartão venceu): mostra a nova composição antes de iniciar.
    if (ui.offer !== offerSignature(ui, selected)) {
      ui.offerChanged = true;
      return render('[data-flashcard-action="start"]');
    }
    ui.session = { schema: flashSessionSchema, id: crypto.randomUUID(), focus: true, finished: false,
      queue: selected.map(flashCardKey), outcomes: [], practice: [], reentries: [] };
    ui.session.practice = selected.filter((card) => presentation(ui, card, ui.clock) === "practice").map(flashCardKey);
    ui.message = ""; ui.nextAt = null; ui.lastReview = null; ui.localRatings = new Map();
    resumeSession(ui);
    return renderStudyTransition(ui, render, flashcardQuestion);
  }
  if (ui.screen === "home" && action === "resume" && ui.session && !ui.session.finished) {
    resumeSession(ui);
    return renderStudyTransition(ui, render, ui.screen === "study" ? flashcardQuestion : flashcardSummary);
  }
  if (["home", "study"].includes(ui.screen) && action === "end" && ui.session && !ui.session.finished) {
    finishSession(ui);
    return renderStudyTransition(ui, render, flashcardSummary);
  }
  if (ui.screen === "summary" && action === "home") {
    ui.screen = "home"; ui.session = null; ui.clock = flashClock(ui.sync);
    return render(".aws-library-page h1");
  }
  if (ui.screen !== "study") return;
  if (action === "pause") {
    ui.screen = "home"; ui.revealed = false; ui.clock = flashClock(ui.sync);
    return render("#flashcard-resume-heading");
  }
  if (action === "focus") {
    ui.session.focus = !ui.session.focus;
    ui.store.saveSession(ui.session);
    return render('[data-flashcard-action="focus"]');
  }

  const { next } = flashSessionPlan(ui.session);
  if (!next) return;
  const card = byKey.get(next.key);
  const pointer = studyPointers.get(target);
  studyPointers.delete(target);
  if (action === "reveal" && !ui.revealed) {
    if (!next.attempt) {
      if (presentation(ui, card) === "practice") {
        markPractice(ui, next.key);
        ui.store.saveSession(ui.session);
      }
      ui.expected = ui.store.review(card);
    }
    ui.revealed = true;
    renderStudyTransition(ui, render, flashcardResponse);
    return guardRepeatedPointer(ui, pointer, flashcardResponse);
  }
  const rating = target.dataset.flashcardRating;
  if (action !== "rate" || !ui.revealed || !Object.hasOwn(recallLabels, rating)) return;
  // Uma reapresentação é local à sessão, mesmo que a revisão tenha vencido desde a primeira passagem.
  if (next.attempt) {
    ui.message = practiceRatingMessage;
    return completeVisit(ui, next, rating, pointer, render);
  }

  const locked = ui.session.practice?.includes(next.key);
  if (locked || (presentation(ui, card) === "practice" && sameFlashRevision(ui.store.review(card), ui.expected))) {
    markPractice(ui, next.key);
    ui.nextAt = null; ui.lastReview = null;
    ui.message = locked ? practiceRatingMessage : "A agenda deste cartão mudou. A avaliação ficou como prática e não alterou a agenda.";
    return completeVisit(ui, next, rating, pointer, render);
  }
  ui.busy = true;
  const token = `${ui.session.id}-${ui.session.outcomes.length}`;
  const result = await ui.store.rate(card, ui.expected, rating, token, () => flashClock(ui.sync));
  ui.busy = false;
  if (result.status === "practice" || result.status === "stale") {
    // Inclusive com uma revisão mais recente em outra aba, a lembrança desta sessão é prática.
    markPractice(ui, next.key);
    ui.nextAt = null; ui.lastReview = null;
    ui.message = result.status === "stale"
      ? "A agenda mais recente foi mantida. Sua resposta ficou como prática nesta sessão."
      : "A agenda deste cartão mudou. A avaliação ficou como prática e não alterou a agenda.";
    return completeVisit(ui, next, rating, pointer, render);
  }
  if (result.status === "invalid") {
    ui.message = invalidRatingMessage;
    if (current === ui) renderStudyTransition(ui, render, flashcardResponse, true);
    return;
  }
  ui.nextAt = result.record?.dueAt;
  ui.lastReview = result.status === "pending" ? { card, token } : null;
  if (result.status === "local") (ui.localRatings ??= new Map()).set(flashCardKey(card), result.record);
  ui.message = result.status === "local" ? "A avaliação ficou neste navegador e ainda precisa ser sincronizada." : "";
  return completeVisit(ui, next, result.rating ?? result.record.rating, pointer, render);
}

export function refreshFlashcardDashboard(deadlineOnly = false) {
  if (!["home", "summary"].includes(current?.screen)) return false;
  const now = flashClock(current.sync);
  if (deadlineOnly && now >= current.clock && now < current.refreshAt) return false;
  current.clock = now;
  if (!deadlineOnly) current.missed = null;
  return true;
}

export function isFlashcardStorageKey(key) {
  // A meta diária vem de Minha jornada: uma mudança em outra aba também atualiza o painel (QA-115-03).
  return !!current && (key === null || key.startsWith(`${current.store.prefix}.`) ||
    key === studyJourneyStorageKey(current.owner, current.certificationId));
}


export function studyFlashcardSnapshot(me, certificationId) {
  if (current?.owner !== (me.userId || me.email) || current.certificationId !== certificationId ||
      current.sync !== learningSession(me.userId)) return null;
  const available = cards.filter((card) => card.certification === certificationId);
  const progress = current.store.progress(available);
  return {
    cards: available,
    progress,
    localAgendaAvailable: !current.store.warning().progress,
    agenda: current.store.confirmedAgenda(available),
    session: current.session,
  };
}
