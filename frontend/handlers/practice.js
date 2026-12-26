import { state } from "../state.js";
import { demo } from "../ui.js";
import { learningSession } from "../learning-sync.js";
import { hasActiveChallengeExam, isActiveChallengeExam } from "../aws-challenges-navigation.js";
import { checkPracticeAnswer, parsePractice, expirePractice, finishPractice, formatRemaining, freshPractice, practiceKey, practiceSelectionKey,
  ownedPracticePrefix, practiceResult, practiceTimeLimits, questionById, remainingSeconds, restorePractice, restorePracticeAttempt, selectPracticeAnswer, startPractice } from "../practice.js";
import { practiceExamsFor, practiceLevels } from "../practice-content.js";
import { resolvePracticeRoute } from "../practice-navigation.js";
import { pendingMistakes, pickTrainingBank, pickTrainingQuestions, practicePlan, trainingBanks } from "../practice-shortcuts.js";
import { questionContent } from "../practice-exams/localization.js";
import { attemptFromRecord, buildSyncedPractice, compatiblePracticePatch, createPracticeData, diffPractice,
  importablePracticeAttempts, importPracticeData } from "../practice-sync.js";

let render = () => {};
const certificationId = "clf-c02";
const modeScreens = ["quick", "review", "certification", "guide"];
const email = (me = state.me) => me?.email?.trim().toLowerCase() || "";
const owner = () => state.me?.userId || email();
const accountSync = () => state.me?.userId ? learningSession(state.me.userId) : null;
const allowed = () => !!owner() && !!(email() || accountSync()) && !state.studentView && !state.classReport;
const freshSetup = (examId, questionIds = null) => ({ mode: questionIds ? "study" : "exam", extended: false,
  time: String(practiceTimeLimits(examId)[1]), shuffle: true, timerVisible: true, questionIds });
const bindingKey = (me) => `avanca.practice-owner.v1.${encodeURIComponent(email(me))}`;
const accountNow = (attempt) => attempt?.syncVersion ? accountSync()?.now() ?? Date.now() : Date.now();
const syncPrefix = (examId, me = state.me) => ownedPracticePrefix(me?.userId || "", examId);
const protectedKey = (sub, suffix) => `avanca.practice-sub.v1.${encodeURIComponent(sub)}.${suffix}`;

function usesLegacyKey(me, onUnreadable) {
  if (!email(me)) return false;
  try {
    const binding = localStorage.getItem(bindingKey(me));
    return !binding || binding === me.userId;
  } catch { onUnreadable?.(); return false; }
}

function localKey(ui, examId) {
  if (ui.legacyKey) return practiceKey(email(), examId);
  if (state.me?.userId) return protectedKey(state.me.userId, examId);
  return null;
}

function ensure() {
  if (!allowed()) return null;
  const sync = accountSync();
  const previous = state.practice;
  const legacyKey = !sync && usesLegacyKey(state.me);
  if (previous?.owner !== owner() || previous.sync !== sync || previous.legacyKey !== legacyKey) {
    state.practice = { owner: owner(), sync, legacyKey, examId: "", model: null, models: new Map(),
      selected: new Map(), localModels: new Map(), route: resolvePracticeRoute(), screen: "catalog",
      reviewId: "", filter: "wrong", confirm: "", storageError: false, setup: null, showHint: false };
    if (previous?.owner === owner() && previous.sync === sync && previous.legacyKey !== legacyKey)
      return navigate(previous.route.path);
  }
  return state.practice;
}

// A gravação de outro banco não confirma o rascunho deste modelo.
const unsavedModels = new WeakSet();

function save(model = state.practice?.model) {
  const ui = state.practice;
  if (!model || !allowed() || ui?.owner !== owner() || demo || ui.sync) return;
  unsavedModels.add(model);
  if (ui.legacyKey !== usesLegacyKey(state.me)) return;
  const key = localKey(ui, model.bank);
  if (!key) {
    ui.storageError = true;
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(model));
    unsavedModels.delete(model);
    if (ui.model === model) {
      const selection = ui.legacyKey ? practiceSelectionKey(email()) : protectedKey(owner(), "selected");
      localStorage.setItem(selection, model.bank);
    }
    ui.storageError = false;
  } catch { ui.storageError = true; }
}

function localAttempts(ui, examId, onUnreadable) {
  const prefix = syncPrefix(examId);
  const attempts = new Map();
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      try {
        const raw = localStorage.getItem(key);
        if (raw == null) continue;
        const item = restorePracticeAttempt(JSON.parse(raw), examId);
        if (item && key === prefix + item.id) attempts.set(item.id, item);
        else onUnreadable?.();
      } catch { onUnreadable?.(); }
    }
  } catch { onUnreadable?.(); }
  for (const [key, draft] of ui?.localModels || []) {
    if (!key.startsWith(prefix)) continue;
    if (onUnreadable && draft && attempts.get(draft.id)?.completedAt) continue;
    if (draft) attempts.set(draft.id, draft);
    else attempts.delete(key.slice(prefix.length));
  }
  return [...attempts.values()];
}

function saveLocalAttempt(ui, attempt, action) {
  const key = syncPrefix(attempt.examId) + attempt.id;
  try {
    if (action === "discard") localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(attempt));
    ui.localModels.delete(key);
    ui.storageError = false;
  } catch {
    ui.localModels.set(key, action === "discard" ? null : attempt);
    ui.storageError = true;
  }
  if (attempt.completedAt) void ui.sync.importRecord("attempt", attempt.id, importPracticeData(attempt));
}

function isBound(me, onUnreadable) {
  if (!me?.userId || !email(me)) return false;
  try { return localStorage.getItem(bindingKey(me)) === me.userId; }
  catch { onUnreadable?.(); return false; }
}

function savedPracticeSource(key, examId, onUnreadable) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return [];
    const attempts = importablePracticeAttempts(raw, examId);
    if (onUnreadable) {
      // A guarda precisa conhecer o estado local mesmo quando a importação pode aproveitar apenas parte do registro.
      const model = parsePractice(raw, examId);
      if (!model || (model.current && !model.current.completedAt && !attempts.some(({ id }) => id === model.current.id)))
        onUnreadable();
    }
    return attempts;
  } catch { onUnreadable?.(); return []; }
}

function savedLegacy(me, examId, onUnreadable) {
  return email(me) ? savedPracticeSource(practiceKey(email(me), examId), examId, onUnreadable) : [];
}

function legacyAvailable(me) {
  if (!me?.userId || !email(me)) return false;
  try {
    return !localStorage.getItem(bindingKey(me)) && practiceExamsFor(certificationId)
      .some(({ id }) => savedLegacy(me, id).length > 0);
  } catch { return false; }
}

export async function migratePractice(sync, me) {
  if (accountSync() !== sync || !allowed() || demo || me?.userId !== state.me?.userId) return;
  const bound = isBound(me);
  for (const { id } of practiceExamsFor(certificationId)) {
    const own = localAttempts(state.practice, id).filter(({ completedAt }) => completedAt);
    const protectedLocal = savedPracticeSource(protectedKey(me.userId, id), id);
    const legacy = bound ? savedLegacy(me, id) : [];
    // Uma tentativa iniciada explicitamente sem sincronização pode continuar no aparelho
    // com seu relógio original. Seu resultado entra na fila ao concluir.
    const candidates = new Map([...legacy, ...protectedLocal, ...own].map((attempt) => [attempt.id, attempt]));
    for (const attempt of candidates.values()) {
      if (accountSync() !== sync || !allowed()) return;
      await sync.importRecord("attempt", attempt.id, importPracticeData(attempt));
    }
  }
}

async function confirmLegacy(ui) {
  const me = state.me;
  if (!legacyAvailable(me) || !navigator.locks?.request) {
    ui.syncMessage = "O navegador não pôde confirmar a origem deste histórico.";
    ui.confirm = "";
    return render();
  }
  let bound = false;
  try {
    await navigator.locks.request(bindingKey(me), () => {
      if (accountSync() !== ui.sync || !allowed() || state.me.userId !== me.userId || !legacyAvailable(me)) return;
      localStorage.setItem(bindingKey(me), me.userId);
      bound = true;
    });
  } catch { /* Sem vínculo persistido, a importação permanece pausada. */ }
  if (ensure() !== ui) return;
  ui.confirm = "";
  ui.syncMessage = bound ? "Histórico local incluído na sincronização." : "O navegador não pôde confirmar a origem deste histórico.";
  if (bound) void migratePractice(ui.sync, me);
  syncChanged();
  render();
}

function readSyncedModel(ui, examId, records = ui.sync.records("attempt"), onUnreadable) {
  const owned = localAttempts(ui, examId, onUnreadable).map((attempt) => {
    const promoting = !attempt.completedAt && ui.sync.pending("attempt", attempt.id)
      .some(({ command, status }) => command.action === "import" && status !== "conflict");
    return { ...attempt, localOnly: true, ...(promoting ? { transitionPending: "import" } : {}) };
  });
  const protectedLocal = savedPracticeSource(protectedKey(state.me.userId, examId), examId, onUnreadable);
  const localLegacy = isBound(state.me, onUnreadable) ? savedLegacy(state.me, examId, onUnreadable) : [];
  const legacy = [...localLegacy, ...protectedLocal].map((attempt) => ({ ...attempt, legacy: true }));
  const model = buildSyncedPractice(examId, owned, legacy, records,
    (id) => ui.sync.pending("attempt", id), ui.selected.get(examId));
  if (model.current?.legacy && !model.current.completedAt) model.current = { ...model.current, transitionPending: "import" };
  return model;
}

function readSavedModel(key, examId, onUnreadable) {
  if (!key) return freshPractice(examId);
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return freshPractice(examId);
    const model = parsePractice(raw, examId);
    if (!model) onUnreadable?.();
    return model;
  } catch (error) {
    if (!onUnreadable) throw error;
    onUnreadable();
    return null;
  }
}

function hasCompletedAttempt(model, id) {
  return Boolean(model && ((model.current?.id === id && model.current.completedAt) ||
    model.history.some((attempt) => attempt.id === id)));
}

function readModel(examId, ui, onUnreadable) {
  const legacyKey = usesLegacyKey(state.me, onUnreadable);
  const inMemory = ui?.models.get(examId);
  const cached = ui?.legacyKey === legacyKey ? inMemory : null;
  if (demo) return cached ?? freshPractice(examId);

  const stored = readSavedModel(localKey({ legacyKey }, examId), examId, onUnreadable);
  const now = Date.now();
  const preferMemory = unsavedModels.has(cached) && !hasCompletedAttempt(stored, cached.current?.id) &&
    (!isActiveChallengeExam(stored?.current, now) || isActiveChallengeExam(cached.current, now));
  const model = preferMemory ? cached : stored ?? cached ?? freshPractice(examId);
  if (!onUnreadable) return model;

  // A guarda também vê a chave protegida da conta se o vínculo voltou a apontar para o legado.
  // A leitura comum continua usando a fonte canônica para retomar e salvar.
  const protectedModel = legacyKey && state.me?.userId
    ? readSavedModel(protectedKey(state.me.userId, examId), examId, onUnreadable) : null;
  const pending = unsavedModels.has(inMemory) ? inMemory.current : null;
  const active = new Map();
  for (const attempt of [model.current, stored?.current, protectedModel?.current, pending]) {
    if (attempt && !attempt.completedAt && !active.has(attempt.id) &&
        !hasCompletedAttempt(stored, attempt.id) && !hasCompletedAttempt(protectedModel, attempt.id))
      active.set(attempt.id, attempt);
  }
  return { ...model, activeAttempts: [...active.values()] };
}

function requestAttemptTransition(ui, attempt, action) {
  if (!attempt.syncVersion || attempt.transitionPending) return false;
  if (action === "expire" && ui.expireRetry?.id === attempt.id && Date.now() < ui.expireRetry.at) return false;
  const already = ui.sync.pending("attempt", attempt.id);
  if (already.some(({ command, status }) => status !== "conflict" && ["expire", "discard", "finalize"].includes(command.action))) return false;
  const command = { kind: "attempt", id: attempt.id, action, data: {}, expectedVersion: attempt.syncVersion };
  const options = { optimistic: { base: attempt } };
  const previousExpiry = action === "expire" && already.find(({ command, status }) => command.action === "expire" && status === "conflict");
  if (previousExpiry && !canRetryExpiry(ui, attempt, previousExpiry)) return false;
  const operation = previousExpiry
    ? ui.sync.replaceConflict(previousExpiry.command.operationId, command, options)
    : ui.sync.enqueue(command, options);
  if (!operation) {
    ui.syncMessage = "Não foi possível guardar a alteração para sincronização.";
    if (action === "expire") ui.expireRetry = { id: attempt.id, at: Date.now() + 15_000 };
    return false;
  }
  attempt.transitionPending = action;
  return true;
}

function canRetryExpiry(ui, attempt, previous) {
  const remote = ui.sync.record("attempt", attempt.id);
  const deadline = remote?.data?.deadline;
  if (remote?.data?.status !== "active" || remote.version !== attempt.syncVersion ||
      !Number.isSafeInteger(deadline) || ui.sync.now() < deadline) return false;
  // O encerramento usa as respostas confirmadas. A resposta rejeitada continua em conflito.
  if (previous.reason === "dependency_conflict") return true;
  if (previous.reason === "version_conflict") return previous.command.expectedVersion < remote.version;
  // A leitura após a rejeição atualiza o relógio. A margem limita novas tentativas
  // se o servidor ainda estiver alguns instantes atrás da estimativa do navegador.
  return previous.reason === "attempt_not_expired" && Date.now() >= previous.queuedAt + 15_000;
}

function expireModel(ui, model) {
  const before = model.current, now = accountNow(before);
  if (!before?.deadline || before.completedAt || now < before.deadline) return false;
  if (ui.sync) {
    if (before.syncVersion) return requestAttemptTransition(ui, before, "expire");
    if (!before.localOnly || before.transitionPending || !expirePractice({ current: before, history: [] }, now)) return false;
    saveLocalAttempt(ui, before, "finish");
    model.history = [before, ...model.history.filter(({ id }) => id !== before.id)];
  } else {
    // Outra aba pode ter avançado desde que esta abriu a página do simulado.
    if (ui.legacyKey !== usesLegacyKey(state.me)) return false;
    const key = localKey(ui, model.bank);
    if (!demo && !ui.storageError && !unsavedModels.has(model) && key) {
      try {
        const serialized = localStorage.getItem(key);
        if (serialized) {
          const latest = restorePractice(serialized, model.bank);
          if (latest.current || JSON.parse(serialized)?.current === null) Object.assign(model, latest);
        }
      } catch { /* O estado em memória mantém o comportamento com armazenamento indisponível. */ }
    }
    const expired = expirePractice(model, now);
    if (expired) save(model);
    if (!expired && model.current === before) return false;
  }
  if (ui.model === model && ui.screen === "attempt") {
    if (model.current?.completedAt) {
      Object.assign(ui, { screen: "result", reviewId: model.current.id, confirm: "", filter: "wrong", showHint: false });
    } else if (model.current?.id !== before.id) {
      Object.assign(ui, { screen: "exam", reviewId: "", confirm: "", showHint: false });
    }
  }
  return true;
}

function modelFor(ui, examId, refresh = false) {
  if (refresh || !ui.models.has(examId)) {
    try { ui.models.set(examId, ui.sync ? readSyncedModel(ui, examId) : readModel(examId, ui)); }
    catch {
      ui.storageError = true;
      if (!ui.models.has(examId)) ui.models.set(examId, freshPractice(examId));
    }
  }
  const model = ui.models.get(examId);
  expireModel(ui, model);
  return model;
}

function examOf({ command, optimistic }, sync) {
  return command.data.examId || optimistic?.base?.examId || sync.record("attempt", command.id)?.data.examId;
}

function earlyExpiry({ command, status, reason }) {
  return command.action === "expire" && status === "conflict" && reason === "attempt_not_expired";
}

function attemptsForScreen(ui) {
  if (!ui.sync) return;
  const pending = ui.sync.pending("attempt");
  const forExam = (item) => !ui.examId || examOf(item, ui.sync) === ui.examId;
  ui.canImportLegacy = legacyAvailable(state.me);
  ui.conflicts = pending.filter((item) => forExam(item) && item.status === "conflict" && !earlyExpiry(item));
  ui.waitingStart = pending.filter((item) => forExam(item) && item.status !== "conflict" && item.command.action === "create");
}

function reconcilePractice(sync) {
  for (const { command, status, optimistic } of sync.pending("attempt")) {
    if (status !== "conflict" || command.action !== "patch" || sync.pending("attempt", command.id).length !== 1) continue;
    const latest = attemptFromRecord(sync.record("attempt", command.id));
    const patch = compatiblePracticePatch(optimistic?.base, latest, command.data, sync.now());
    if (patch) sync.replaceConflict?.(command.operationId, { ...command, data: patch, expectedVersion: latest.syncVersion },
      { optimistic: { base: latest } });
  }
}

export function syncChanged() {
  const sync = accountSync();
  if (!sync || !allowed()) return;
  reconcilePractice(sync);
  const ui = state.practice;
  if (!ui || ui.owner !== owner()) return;
  // A sessão pode ter sido iniciada após /me e após uma navegação síncrona.
  if (ui.sync !== sync) {
    const path = ui.route.path;
    navigate(path);
    if (state.view === "practice") render();
    return;
  }
  const before = JSON.stringify([ui.screen, [...ui.models], ui.conflicts, ui.waitingStart, ui.canImportLegacy]);
  for (const id of ui.models.keys()) {
    const model = modelFor(ui, id, true);
    if (id === ui.examId) ui.model = model;
  }
  attemptsForScreen(ui);
  if (ui.waitingId) {
    const ready = ui.model?.activeAttempts?.find(({ id }) => id === ui.waitingId);
    if (ready) {
      ui.selected.set(ui.examId, ready.id);
      ui.model.current = ready;
      ui.waitingId = "";
      ui.screen = "attempt";
    } else if (ui.conflicts.some(({ command }) => command.id === ui.waitingId)) {
      ui.waitingId = "";
      ui.screen = "exam";
    }
  }
  if (ui.screen === "attempt") {
    if (ui.selected.get(ui.examId) !== ui.model?.current?.id) ui.screen = "exam";
    else if (ui.model?.current?.completedAt)
      Object.assign(ui, { screen: "result", reviewId: ui.model.current.id, confirm: "", filter: "wrong", showHint: false });
  }
  if (state.view === "practice" && (ui.screen === "setup" || modeScreens.includes(ui.screen) ||
      reviewGuidanceChanged(ui) ||
      before !== JSON.stringify([ui.screen, [...ui.models], ui.conflicts, ui.waitingStart, ui.canImportLegacy])))
    refreshPracticeView(ui);
}

export function navigate(path) {
  const ui = ensure();
  if (!ui) return null;
  const route = resolvePracticeRoute(path);
  Object.assign(ui, { route, screen: route.screen, examId: route.exam?.id || "", model: null,
    reviewId: "", filter: "wrong", confirm: "", setup: null, showHint: false, waitingId: "", syncMessage: "",
    modeSettings: { domain: route.quickDomainId || "all", difficulty: "intermediate", limit: 10, bank: "", mode: "study", reviewLimits: new Map() } });
  if (route.exam) ui.model = modelFor(ui, route.exam.id, true);
  else if (route.screen === "level") for (const exam of route.exams) modelFor(ui, exam.id);
  attemptsForScreen(ui);
  return ui;
}

function studyPracticeSnapshot(certification, { confirmLocal = false } = {}) {
  if (!allowed()) return { models: new Map(), localReadFailed: false };
  const sync = accountSync();
  const ui = state.practice?.owner === owner() && state.practice.sync === sync ? state.practice : null;
  // A Jornada pode ser aberta sem ter visitado Simulados.
  const syncContext = sync && (ui || { sync, localModels: new Map(), selected: new Map() });
  const records = sync?.records("attempt");
  let localReadFailed = false;
  const onUnreadable = confirmLocal ? () => { localReadFailed = true; } : undefined;
  const models = new Map(practiceExamsFor(certification).map(({ id }) => {
    try {
      const model = syncContext ? readSyncedModel(syncContext, id, records, onUnreadable) : readModel(id, ui, onUnreadable);
      if (model) return [id, model];
    } catch { /* Mantém o modelo da mesma conta se a leitura falhar. */ }
    onUnreadable?.();
    const sameSource = sync || ui?.legacyKey === usesLegacyKey(state.me);
    return [id, (sameSource && ui?.models.get(id)) || freshPractice(id)];
  }));
  return { models, localReadFailed };
}

export function studyPracticeModels(certification) {
  return studyPracticeSnapshot(certification).models;
}

export function completedPracticeAttempts(certification) {
  return [...studyPracticeModels(certification).values()].flatMap(({ history }) => history);
}

function practiceModeHistory(certification, models) {
  const sync = accountSync();
  const active = [...models.values()].flatMap(({ activeAttempts, current }) =>
    activeAttempts ?? (current && !current.completedAt ? [current] : []))
    .sort((a, b) => b.startedAt - a.startedAt || a.id.localeCompare(b.id));
  const busy = new Set(active.map(({ examId }) => examId));
  const localHistory = [...models.values()].flatMap(({ history }) => history);
  if (!sync) {
    let known = true;
    try { if (!demo) localStorage.getItem(bindingKey(state.me)); } catch { known = false; }
    return { attempts: localHistory, active, busy, known, unavailable: !known, synced: false };
  }
  const exams = new Map(practiceExamsFor(certification).map((exam) => [exam.id, exam]));
  const records = sync.records("attempt");
  const pending = sync.pending("attempt");
  for (const { status, command } of pending)
    if (status !== "conflict" && command.action === "create") busy.add(command.data.examId);
  const known = sync.hasLoaded("attempt");
  const unavailable = !known && ["offline", "unavailable"].includes(sync.status());
  return {
    attempts: records.map(attemptFromRecord).filter((attempt) => exams.has(attempt?.examId)), active, busy,
    known, unavailable, synced: true,
    pending: pending.filter(({ status }) => status !== "conflict").length,
    conflicts: pending.filter(({ status }) => status === "conflict").length,
    local: localHistory.filter((attempt) => !attempt.syncVersion).length,
    missingVersions: records.filter(({ data }) => ["completed", "expired"].includes(data?.status) &&
      data.bankVersion !== exams.get(data.examId)?.bankId).length,
  };
}

function reviewedAttempt(ui) {
  if (ui.screen === "result") return ui.model?.history.find(({ id }) => id === ui.reviewId) ?? ui.model?.current;
  if (ui.screen === "attempt" && ui.model?.current?.completedAt) return ui.model.current;
  return null;
}

export function practiceGuidance(certification, sync = accountSync(), snapshot) {
  if (sync) {
    if (!sync.hasLoaded("attempt") || sync.pending("attempt").some(({ command, status }) =>
      command.action === "create" && command.data.mode === "exam" && status !== "conflict")) return "history";
  } else if (!demo) {
    try { localStorage.getItem(bindingKey(state.me)); }
    catch { return "history"; }
  }
  const { models, localReadFailed } = snapshot ?? studyPracticeSnapshot(certification, { confirmLocal: true });
  const now = Date.now();
  if (hasActiveChallengeExam(models, now, sync?.now() ?? now)) return "exam";
  return localReadFailed ? "history" : "ready";
}

// O laboratório só verifica a decisão quando todas as fontes aplicáveis confirmam a ausência de exame.
export function canVerifyStudyDecision(certification) {
  return practiceGuidance(certification) === "ready";
}

const reviewGuidance = (ui) => practiceGuidance(ui.route.certification.id, ui.sync);

function reviewGuidanceChanged(ui) {
  return Boolean(reviewedAttempt(ui)?.completedAt) && ui.reviewGuidance !== reviewGuidance(ui);
}

function reviewModel(ui, attempt) {
  const root = ui.renderedReviewId === attempt.id ? document.querySelector(".practice-review") : null;
  ui.renderedReviewId = attempt.id;
  ui.reviewGuidance = reviewGuidance(ui);
  return {
    guidance: ui.reviewGuidance,
    openQuestions: new Set([...(root?.querySelectorAll(":scope > details[open]") ?? [])].map((node) => Number(node.dataset.practiceItem))),
    openSupports: new Set([...(root?.querySelectorAll("[data-learning-recovery-supports][open]") ?? [])]
      .map((node) => Number(node.closest("[data-practice-item]").dataset.practiceItem))),
  };
}

export function modeModel() {
  if (!allowed() || state.view !== "practice") return null;
  const ui = ensure();
  const { route, modeSettings: settings, screen } = ui;
  const terminal = reviewedAttempt(ui);
  if (terminal?.completedAt) return { errorReview: reviewModel(ui, terminal) };
  if (screen !== "setup" && !modeScreens.includes(screen)) return null;
  const confirmLocal = screen === "quick" && Boolean(route.quickDomainId);
  const snapshot = studyPracticeSnapshot(route.certification.id, { confirmLocal });
  const history = practiceModeHistory(route.certification.id, snapshot.models);
  // O guia só precisa saber se há tentativa em andamento (guarda de avaliação ativa).
  if (screen === "setup" || screen === "guide") return { history };
  const exams = practiceExamsFor(route.certification.id);
  ui.modeHistoryStatus = ui.sync?.status();
  if (screen === "quick") {
    if (confirmLocal) {
      const guidance = practiceGuidance(route.certification.id, ui.sync, snapshot);
      const exam = guidance === "exam" && history.active.find((attempt) => isActiveChallengeExam(attempt, accountNow(attempt)));
      // Uma prova só visível na chave protegida bloqueia o treino, mas não muda a fonte da retomada.
      const activeExam = exam && (ui.sync || snapshot.models.get(exam.examId)?.current?.id === exam.id) ? exam : null;
      ui.quickGuidance = guidance;
      ui.quickExam = exam;
      if (guidance !== "ready") return {
        history: snapshot.localReadFailed || (guidance === "exam" && !activeExam)
          ? { ...history, known: false, unavailable: true } : history,
        quickGuard: { activeExam },
      };
    }
    const banks = trainingBanks(exams, settings, history.attempts, history.busy);
    const bank = pickTrainingBank(banks, settings.bank);
    const key = bank && JSON.stringify([bank.exam.bankId, settings.mode, settings.limit, bank.unseen, bank.older]);
    return { history, settings, banks, bank, key };
  }
  const { groups, resolved } = pendingMistakes(exams, history.attempts);
  if (screen === "certification") return { history, groups, resolved };
  return { history, resolved, groups: groups.map((group) => {
    const limit = settings.reviewLimits.get(group.exam.id) ?? 10;
    const plan = practicePlan(group.exam, "study", group.questionIds.slice(0, limit), null);
    return { ...group, plan, limit, blocked: !history.synced && history.busy.has(group.exam.id) };
  }) };
}

function refreshPracticeView(ui) {
  const origin = document.activeElement?.closest("[data-learning-recovery-panel]")?.closest("[data-practice-item]");
  render(ui.screen === "quick" ? { practiceSettings: true } : undefined);
  if (origin && ui.reviewGuidance !== "ready") document.getElementById(`practice-review-item-${origin.dataset.practiceItem}`)?.focus({ preventScroll: true });
}

export function historyStatusChanged() {
  const ui = state.practice;
  if (state.view !== "practice" || !ui?.sync) return;
  if (reviewGuidanceChanged(ui)) return refreshPracticeView(ui);
  if (ui.screen === "quick" && ui.route.quickDomainId &&
      (ui.quickGuidance !== reviewGuidance(ui) || (ui.quickGuidance === "history" && ui.modeHistoryStatus !== ui.sync.status())))
    return refreshPracticeView(ui);
  if (!modeScreens.includes(ui.screen) || ui.sync.hasLoaded("attempt")) return;
  if (ui.modeHistoryStatus !== ui.sync.status()) refreshPracticeView(ui);
}

export function selectedModePlan(key) {
  const ui = ensure();
  const model = modeModel();
  if (model?.quickGuard) {
    render();
    return null;
  }
  if (ui?.screen === "quick" && model?.bank && model.key === key) {
    const { bank, settings } = model;
    return { ...practicePlan(bank.exam, settings.mode, pickTrainingQuestions(bank, settings.limit), null), requiresFreeBank: true };
  }
  if (ui?.screen === "review") {
    const group = model?.groups.find((item) => item.plan.key === key && !item.blocked);
    if (group) return group.plan;
  }
  if (model && ui) {
    ui.syncMessage = "As questões disponíveis mudaram. Confira a seleção atualizada.";
    render();
  }
  return null;
}

export function startModePlan(plan) {
  const ui = ensure();
  if (!ui || ui.route.exam !== plan.exam) return;
  const active = ui.model.activeAttempts ?? (ui.model.current && !ui.model.current.completedAt ? [ui.model.current] : []);
  if (((!ui.sync || plan.requiresFreeBank) && active.length) || ui.waitingStart?.length) {
    ui.syncMessage = "Este banco já tem uma tentativa em andamento. Continue a tentativa pelo banco.";
    return;
  }
  Object.assign(ui, {
    setup: { ...freshSetup(ui.examId, plan.questionIds), mode: plan.mode, preset: true, preserveQuestionOrder: true,
      extended: true, time: "none" },
    screen: "setup",
  });
  return action("start");
}

export function isStudyPracticeStorageKey(key, certification, { recheckLegacy = false } = {}) {
  if (!allowed()) return false;
  return key === null || key === bindingKey(state.me) || practiceExamsFor(certification)
    .some(({ id }) => (key === practiceKey(email(), id) && (recheckLegacy || usesLegacyKey(state.me))) || key.startsWith(syncPrefix(id)) ||
      (state.me?.userId && key === protectedKey(state.me.userId, id)));
}

export function onStorage(key) {
  if (!isStudyPracticeStorageKey(key, certificationId)) return;
  if (accountSync()) syncChanged();
  else if (state.view === "practice" && state.practice?.legacyKey !== usesLegacyKey(state.me)) {
    ensure();
    render();
  } else if (state.view === "practice" && state.practice &&
      (modeScreens.includes(state.practice.screen) || reviewGuidanceChanged(state.practice))) refreshPracticeView(state.practice);
}

function saveProgress(ui, attempt, previous) {
  if (!ui.sync) {
    save();
    return true;
  }
  if (attempt.localOnly) {
    saveLocalAttempt(ui, attempt, "patch");
    return true;
  }
  const data = diffPractice(previous, attempt);
  if (!Object.keys(data).length) return true;
  const operation = ui.sync.enqueue({ kind: "attempt", id: attempt.id, action: "patch", expectedVersion: previous.syncVersion, data },
    { optimistic: { base: previous } });
  if (operation) attempt.syncVersion += 1;
  else {
    const index = ui.model.activeAttempts.findIndex(({ id }) => id === previous.id);
    if (index >= 0) ui.model.activeAttempts[index] = previous;
    ui.model.current = previous;
    ui.syncMessage = "Não foi possível guardar a alteração para sincronização.";
  }
  return !!operation;
}

export function view() { return ensure(); }
export function setting(name, value) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (ui.screen === "quick") {
    if (ui.route.quickDomainId && reviewGuidance(ui) !== "ready") return refreshPracticeView(ui);
    const settings = ui.modeSettings;
    const fields = {
      domain: ["all", ...ui.route.certification.domains.map(({ id }) => id)],
      difficulty: practiceLevels.map(({ id }) => id),
      limit: ["10", "20"],
      mode: ["study", "exam"],
      bank: ["", ...practiceExamsFor(ui.route.certification.id, settings.difficulty).map(({ id }) => id)],
    };
    if (!fields[name]?.includes(value)) return;
    if (name === "difficulty") settings.bank = "";
    settings[name] = name === "limit" ? Number(value) : value;
    ui.syncMessage = "";
    return refreshPracticeView(ui);
  }
  if (ui.screen === "review" && name.startsWith("review-limit:") && ["10", "20"].includes(value)) {
    const reviewBank = name.slice("review-limit:".length);
    ui.modeSettings.reviewLimits.set(reviewBank, Number(value));
    return render({ practiceSettings: true, reviewBank });
  }
  const attempt = ui.model?.current;
  if (name === "timerVisible" && typeof value === "boolean" && ui.screen === "attempt" && attempt?.deadline && editable(ui, attempt)) {
    const previous = structuredClone(attempt);
    attempt.timerVisible = value;
    if (!saveProgress(ui, attempt, previous)) {
      render();
      return false;
    }
    return true;
  }
  if (ui.screen !== "setup") return;
  const [, extended, doubled] = practiceTimeLimits(ui.examId);
  const valid = { mode: ["study", "exam"], time: [String(extended), String(doubled), "none"],
    extended: [true, false], shuffle: [true, false], setupTimer: [true, false] };
  if (!valid[name]?.includes(value)) return;
  ui.setup[name === "setupTimer" ? "timerVisible" : name] = value;
  render({ practiceSettings: true });
}
export function configure(options) {
  render = options.render;
}
export function tick() {
  if (!allowed() || state.practice?.owner !== owner()) return null;
  const ui = state.practice;
  if (state.view === "practice" && ui.screen === "quick" && ui.route.quickDomainId && ui.quickExam?.deadline &&
      !isActiveChallengeExam(ui.quickExam, accountNow(ui.quickExam))) refreshPracticeView(ui);
  const wasTaking = ui.screen === "attempt";
  let redraw = false;
  for (const model of ui.models.values()) {
    if (expireModel(ui, model) && (model === ui.model ||
        (ui.screen === "level" && ui.route.exams.some(({ id }) => id === model.bank)))) redraw = true;
  }
  if (redraw) return { expired: true, focusResult: wasTaking && ui.screen === "result" };
  const attempt = ui.model?.current;
  if (!attempt || attempt.completedAt || !attempt.deadline) return null;
  return { remaining: formatRemaining(remainingSeconds(attempt, accountNow(attempt))) };
}
function editable(ui, attempt) {
  return attempt && !attempt.completedAt && !attempt.transitionPending &&
    (!attempt.syncVersion || !attempt.deadline || accountNow(attempt) < attempt.deadline) &&
    (attempt.localOnly || !ui.sync || !ui.sync.pending("attempt", attempt.id).some((entry) => entry.status === "conflict" && !earlyExpiry(entry)));
}

export function answer(optionId) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  const attempt = ui.model?.current;
  if (ui.screen !== "attempt" || !editable(ui, attempt)) { render(); return; }
  const previous = structuredClone(attempt);
  if (selectPracticeAnswer(attempt, optionId, accountNow(attempt))) {
    saveProgress(ui, attempt, previous);
    render();
  }
}

export function changeContent(action) {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure(), { model } = ui;
  if (!model || !["attempt", "result"].includes(ui.screen)) return;
  const taking = ui.screen === "attempt";
  if (expireModel(ui, model) && taking) { render(); return { expired: true }; }
  const attempt = taking ? model.current : model.history.find(({ id }) => id === ui.reviewId) || model.current;
  if (!attempt || (taking && !editable(ui, attempt))) return;
  const question = taking ? questionById(attempt.questionIds[attempt.index], attempt.examId) : null;

  if (action === "hint") {
    if (!question || attempt.mode !== "study" || !questionContent(question, attempt.contentLanguage).highlights.length) return;
    ui.showHint = !ui.showHint;
  } else if (action === "language") {
    const toEnglish = attempt.contentLanguage !== "en";
    const available = question ? !!question.locales?.en :
      attempt.questionIds.some((id) => questionById(id, attempt.examId)?.locales?.en);
    if (toEnglish && !available) return;
    const previous = structuredClone(attempt);
    attempt.contentLanguage = toEnglish ? "en" : "pt-BR";
    if (model.current?.id === attempt.id) model.current.contentLanguage = attempt.contentLanguage;
    if (taking) saveProgress(ui, attempt, previous);
    else save();
  } else return;
  return { attempt: taking ? ui.model.current : attempt, question, showHint: taking && attempt.mode === "study" && ui.showHint, storageError: ui.storageError };
}

function startAttempt(ui, local = false) {
  const settings = ui.setup;
  const timeLimitMinutes = !settings.extended ? practiceTimeLimits(ui.examId)[0] : settings.time === "none" ? null : Number(settings.time);
  const model = ui.sync ? freshPractice(ui.examId) : ui.model;
  if (!startPractice(model, { ...settings, timeLimitMinutes })) return false;
  const attempt = model.current;
  if (ui.sync && !local) {
    const operation = ui.sync.enqueue({ kind: "attempt", id: attempt.id, action: "create", expectedVersion: 0,
      data: createPracticeData(attempt) });
    if (!operation) {
      ui.syncMessage = "Não foi possível guardar o início da tentativa. Você pode iniciar neste navegador.";
      return false;
    }
    ui.waitingId = attempt.id;
    ui.screen = "waiting";
    attemptsForScreen(ui);
    return true;
  }
  if (ui.sync) {
    attempt.localOnly = true;
    ui.selected.set(ui.examId, attempt.id);
    saveLocalAttempt(ui, attempt, "create");
    ui.model = modelFor(ui, ui.examId, true);
  }
  Object.assign(ui, { screen: "attempt", confirm: "", reviewId: "", showHint: false });
  return true;
}

function resumeAttempt(ui, id) {
  let attempt = ui.model.current;
  if (ui.sync) {
    const choices = ui.model.activeAttempts;
    if (!id && choices.length > 1) {
      ui.screen = "exam";
      return true;
    }
    attempt = id ? choices.find((item) => item.id === id) : choices[0] || attempt;
  }
  if (!attempt || (id && attempt.id !== id)) return false;
  if (ui.sync) ui.selected.set(ui.examId, attempt.id);
  ui.model.current = attempt;
  Object.assign(ui, {
    screen: attempt.completedAt ? "result" : "attempt", reviewId: attempt.completedAt ? attempt.id : "",
    confirm: "", showHint: false, filter: "wrong",
  });
  return true;
}

async function syncLocalAttempt(ui, attempt) {
  attempt.transitionPending = "import";
  render();
  const original = { ...attempt };
  const queued = await ui.sync.importRecord("attempt", attempt.id, importPracticeData(original));
  if (ensure() !== ui) return;
  if (!queued) {
    delete attempt.transitionPending;
    ui.syncMessage = "Não foi possível preparar a sincronização. A tentativa continua neste navegador.";
    render();
  }
}

function finishAttempt(ui, attempt, action) {
  if (ui.sync && attempt.syncVersion) return requestAttemptTransition(ui, attempt, action);
  if (action === "discard") {
    if (ui.sync) {
      saveLocalAttempt(ui, attempt, "discard");
      ui.selected.delete(ui.examId);
      ui.model = modelFor(ui, ui.examId, true);
    } else ui.model.current = null;
    ui.screen = "exam";
  } else {
    if (ui.sync) {
      finishPractice({ current: attempt, history: [] });
      saveLocalAttempt(ui, attempt, "finish");
      ui.model = modelFor(ui, ui.examId, true);
    } else finishPractice(ui.model);
    Object.assign(ui, { screen: "result", reviewId: attempt.id, filter: "wrong" });
  }
  return true;
}

export function action(name, value = "") {
  if (!allowed() || state.view !== "practice") return;
  const ui = ensure();
  if (name === "request-legacy-import" && ui.canImportLegacy) {
    ui.confirm = "legacy";
    render();
    return "confirm";
  }
  if (name === "confirm-legacy-import" && ui.confirm === "legacy") return void confirmLegacy(ui);
  if (name === "dismiss-legacy-import" && ui.confirm === "legacy") {
    ui.confirm = "";
    return render();
  }
  if (name === "keep-remote-attempt" && ui.conflicts?.some(({ command }) => command.operationId === value)) {
    if (!globalThis.confirm("Usar a versão sincronizada e retirar esta alteração da fila?")) return;
    ui.sync.discardConflict(value);
    syncChanged();
    return render();
  }
  if (!ui.model) return;
  expireModel(ui, ui.model);
  const attempt = ui.model.current;
  let moveFocus = false;
  if (name === "sync-local-attempt" && attempt?.localOnly && editable(ui, attempt))
    return void syncLocalAttempt(ui, attempt);
  if (name === "home") {
    Object.assign(ui, { screen: "exam", confirm: "", showHint: false, waitingId: "" });
    moveFocus = true;
  } else if (name === "resume") {
    if (!resumeAttempt(ui, value)) return;
    moveFocus = true;
  } else if (name === "wait-for-attempt" && ui.waitingStart?.some(({ command }) => command.id === value)) {
    ui.waitingId = value;
    ui.screen = "waiting";
    moveFocus = true;
  } else if (name === "setup" && (!attempt || attempt.completedAt || ui.sync)) {
    ui.setup = freshSetup(ui.examId); ui.screen = "setup"; ui.confirm = ""; moveFocus = true;
  } else if (["start", "start-local"].includes(name) && ui.screen === "setup") {
    moveFocus = startAttempt(ui, name === "start-local");
  } else if (name === "open-result") {
    const result = ui.model.history.find(({ id }) => id === value);
    if (!result) return;
    ui.reviewId = result.id; ui.screen = "result"; ui.filter = "wrong"; moveFocus = true;
  } else if (name === "filter") ui.filter = value === "all" ? "all" : "wrong";
  else if (name === "retry-wrong") {
    const result = ui.model.history.find(({ id }) => id === ui.reviewId);
    if (!result) return;
    const wrong = practiceResult(result).wrongIds;
    if (!wrong.length || (attempt && !attempt.completedAt)) return;
    ui.setup = freshSetup(ui.examId, wrong); ui.screen = "setup"; ui.confirm = ""; moveFocus = true;
  } else if (name === "request-discard") {
    if (value && !resumeAttempt(ui, value)) return;
    if (!editable(ui, ui.model.current)) return;
    ui.confirm = "discard";
  }
  else if (name === "discard" && ui.confirm === "discard" && editable(ui, attempt)) {
    moveFocus = finishAttempt(ui, attempt, "discard"); ui.confirm = "";
  } else if (name === "cancel") ui.confirm = "";
  else if (ui.screen === "attempt" && editable(ui, attempt)) {
    const previous = structuredClone(attempt);
    if (name === "check") {
      if (!checkPracticeAnswer(attempt)) return;
      saveProgress(ui, attempt, previous);
      render();
      return "explanation";
    } else if (name === "jump") {
      const index = Number(value);
      if (!Number.isInteger(index) || index < 0 || index >= attempt.questionIds.length) return;
      if (index !== attempt.index) ui.showHint = false;
      attempt.index = index; ui.confirm = ""; moveFocus = true;
    } else if (name === "flag") {
      const id = attempt.questionIds[attempt.index];
      attempt.flagged = attempt.flagged.includes(id) ? attempt.flagged.filter((item) => item !== id) : [...attempt.flagged, id];
    } else if (name === "request-finish") ui.confirm = "finish";
    else if (name === "finish" && ui.confirm === "finish") {
      moveFocus = finishAttempt(ui, attempt, "finalize"); ui.confirm = "";
    }
    if (name === "jump" || name === "flag") saveProgress(ui, attempt, previous);
  } else if (attempt?.completedAt && ui.screen === "result") moveFocus = true;
  else return;
  // Retomar ou consultar um resultado troca apenas a tela.
  if (name !== "resume" && name !== "open-result" && name !== "jump" && name !== "flag") save();
  render();
  return moveFocus || name === "cancel" ? "question" : ui.confirm ? "confirm" : "";
}
