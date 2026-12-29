import { learning } from "../api.js";
import { sessionSubject } from "../auth.js";
import { state } from "../state.js";
import { $, demo, heading } from "../ui.js";
import { learningSession } from "../learning-sync.js";
import { hasActiveChallengeExam } from "../aws-challenges-navigation.js";
import { flashcardsForTopics } from "../aws-flashcards.js";
import { flashStoragePrefix } from "../aws-flashcards-storage.js";
import { practiceCertificationById, practiceExamsFor, practiceLevels } from "../practice-content.js";
import { studyJourneyCertification as certificationId } from "../study-journey-navigation.js";
import { isStudyPracticeStorageKey, practiceGuidance, studyPracticeModels } from "./practice.js";

const defaults = { mode: "all", type: "all", difficulty: "all", days: 0 };
// #165: a fonte da trilha é opcional. Se o módulo ou o contrato faltarem, a Jornada abre sem a trilha.
const reader = { load: async () => {
  const [page, storage, source, contract] = await Promise.all([import("../pages/study-journey.js"), import("../study-journey-storage.js"),
    import("../recovery-source.js").catch(() => null), import("../recovery-contract.js").catch(() => null)]);
  return { ...page, ...storage, source, contract };
} };
let recovery;
const panel = { load: async () => {
  const [data, resources] = await Promise.all([import("../study-journey.js"), import("../study-journey-resources.js")]);
  return { ...data, ...resources };
} };
const analytics = { load: () => import("../learning-analytics.js") };
const domainTrends = { load: () => import("../study-domain-trends.js") };
// #191 (O3): mapa editorial por alternativa, carregado à parte. Falha vira "indisponível" na seção; nada é gravado.
const confusionMap = { load: () => import("../data/clf-confusion-choices.js") };
function confusionMapFor(certification) {
  const map = confusionMap.module?.clfConfusionChoiceMap;
  if (map) return map.certificationId === certification ? map : undefined;
  return confusionMap.error ? null : { status: "loading" };
}
// #192 (O4): adaptador da confirmação espaçada, carregado à parte. Sem ele, a Jornada segue sem a O4.
const confirmation = { load: () => import("../study-confirmation-journey.js") };
// O fixture continua disponível só em loopback. A conexão HTTP exige opt-in da release.
const adaptive = { load: async () => {
  const [controller, transport] = await Promise.all([import("../adaptive-learning-v2.js"), import("../adaptive-ui-adapter.js")]);
  return { ...controller, ...transport };
} };
let adaptiveConnection;
let adaptiveEnabled;
const adaptiveFixture = (() => {
  const where = globalThis.location;
  if (!where || !["localhost", "127.0.0.1", "[::1]"].includes(where.hostname)) return null;
  const query = new URLSearchParams(where.search);
  const scenario = query.get("adaptiveFixture");
  return scenario ? { scenario, sync: query.get("adaptiveSync") || "confirmed", examMs: Number(query.get("adaptiveExamMs")) || undefined } : null;
})();
let account;
let flashcardSummary;
let render, cachedFlashcards, learningForJourney, refreshLibrary;

export function configure(options) {
  render = options.render;
  cachedFlashcards = options.cachedFlashcards;
  learningForJourney = options.learningForJourney;
  refreshLibrary = options.refreshLibrary;
  adaptiveEnabled = options.adaptiveEnabled;
}

const allowed = () => !!state.me && !state.studentView && !state.classReport;
const browserStorage = (key) => {
  try { return window[key]; } catch { return null; }
};

function localHistoryAvailable() {
  try { return demo || window.localStorage.length >= 0; } catch { return false; }
}

function context() {
  if (!allowed() || !reader.module) return null;
  const owner = state.me.userId || state.me.email;
  const sync = demo || !state.me.userId ? null : learningSession(state.me.userId);
  if (!account || account.owner !== owner) {
    account = { owner, versions: new Map(), filters: { ...defaults }, feedback: "", visit: "", draft: null,
      refreshAt: Infinity, now: 0 };
  }
  if (!account.store || account.sync !== sync) {
    account.sync = sync;
    account.store = reader.module.createStudyJourneyStorage({
      ownerId: owner, certificationId, local: browserStorage("localStorage"), locks: navigator.locks,
      memoryOnly: demo || !state.me.userId, contentVersions: account.versions, sync,
      clock: () => sync?.now() ?? Date.now(),
    });
  }
  return account;
}

export function reset() {
  recovery?.reset();
  errorNote = null;
  account = null;
  flashcardSummary = null;
  restoredOrigin = null;
  disconnectAdaptive();
}

async function load(entry) {
  if (entry.module || entry.loading) return;
  entry.loading = true;
  entry.error = false;
  try { entry.module = await entry.load(); }
  catch { entry.error = true; }
  finally {
    entry.loading = false;
    if (active()) refresh();
    else if (entry === analytics) refreshFlashcardSummary();
    else if (entry !== confusionMap && entry !== domainTrends) {
      if (entry === reader) syncDom();
      refreshLibrary?.();
    }
  }
}

export function loadPanel() {
  load(reader);
  load(panel);
  load(analytics);
  load(confusionMap);
  load(confirmation);
  if (adaptiveFixture || adaptiveSubject()) load(adaptive);
}

const active = () => allowed() && state.view === "study-journey";

function adaptiveSubject() {
  const subject = state.me?.userId;
  return adaptiveEnabled?.() && !demo && allowed() && subject && sessionSubject() === subject ? subject : null;
}

// A prova adaptativa recolhe as recomendações, mas mantém a própria conexão de retomada.
function canMountAdaptive(current) {
  return current && !current.traditionalExamActive &&
    (adaptiveFixture || (adaptiveSubject() === current.owner && current.sync?.hasLoaded("attempt")));
}

function disconnectAdaptive() {
  adaptiveConnection?.controller.abort();
  adaptiveConnection = null;
  adaptive.module?.reset({ clearRegistration: true });
}

function mountAdaptive() {
  const slot = $("[data-adaptive-slot]");
  const current = active() && slot ? context() : null;
  if (!adaptive.module || !canMountAdaptive(current)) {
    if (adaptiveConnection) disconnectAdaptive();
    return;
  }
  const options = { owner: current.owner, certificationId, fixture: adaptiveFixture, now: () => current.sync?.now() ?? Date.now() };
  if (adaptiveFixture) return void adaptive.module.mount(slot, options);
  if (adaptiveConnection?.account !== current || adaptiveConnection.sync !== current.sync) {
    if (adaptiveConnection) disconnectAdaptive();
    const controller = new AbortController();
    const connection = { account: current, sync: current.sync, controller };
    adaptiveConnection = connection;
    connection.isCurrent = () => adaptiveConnection === connection && account === current && active() &&
      canMountAdaptive(current) && current.sync === connection.sync && learningSession(current.owner) === connection.sync;
    const selectionInput = async () => {
      const catalog = await adaptive.module.loadPreviewCatalog(controller.signal);
      if (!connection.isCurrent()) throw new DOMException("Sessão alterada", "AbortError");
      return { model: current.adaptiveModel, catalog };
    };
    const adapter = adaptive.module.createHttpAdapter({
      learning, selectionInput, ownerId: current.owner, subject: current.owner, certificationId,
      current: connection.isCurrent, signal: controller.signal, now: options.now,
    });
    adaptive.module.registerAdapter(adapter, options);
  }
  void adaptive.module.mount(slot, { ...options, isCurrent: adaptiveConnection.isCurrent, onExamChange: refresh });
}

function readContentProgress(current) {
  for (const [key, { studyVersion }] of panel.module.journeyContent) {
    if (studyVersion) current.versions.set(key, studyVersion);
  }
  return current.store.read();
}

function readingAvailability(current) {
  const readingLoaded = !current.sync || current.sync.hasLoaded("reading");
  const readingStatus = readingLoaded ? "" : current.sync.status();
  current.readingStatus = readingStatus;
  return { readingLoaded, readingStatus };
}

export function libraryProgress() {
  const current = context();
  if (!current || !panel.module) return null;
  const { contents } = readContentProgress(current);
  const { readingLoaded, readingStatus } = readingAvailability(current);
  return {
    contents, readingLoaded, readingStatus,
    readingKnown: readingLoaded || Object.values(contents).some((item) => item.studied || item.studiedAt),
    favoritesKnown: !current.sync || current.sync.hasLoaded("favorite") ||
      Object.values(contents).some((item) => item.favorite),
  };
}

// #105: foco dentro de "Temas que precisam de atenção" antes do render. Se o destino sumir ou ficar recolhido, o foco
// vai ao resumo do bloco que o continha ou ao seletor de período, em vez de cair no body.
let attentionFocus = null;
// QA-N5-01 (A2): o resumo e a ação principal da fila têm id estável e entram na guarda; assim um segundo render depois do
// fallback (exame ainda ativo) também devolve o foco à ação, e não ao body.
const guideId = "study-journey-guide";
const queueFocusIds = new Set(["study-journey-pending-toggle", "study-journey-next-action", guideId]);

function keepAttentionFocus() {
  const focused = document.activeElement;
  // QA-N5-01: o resumo de «Outras atividades e progresso» também é substituído pelo render (sincronização de outra sessão).
  attentionFocus = focused?.id && focused.closest(".study-journey-attention")
    ? { id: focused.id, toggle: focused.closest("details")?.querySelector(":scope > summary")?.id }
    : focused?.id && (queueFocusIds.has(focused.id) || focused.closest("[data-adaptive-slot]"))
      ? { id: focused.id, queue: true } : null;
}

function restoreAttentionFocus() {
  const kept = attentionFocus;
  attentionFocus = null;
  if (!kept || !active() || (document.activeElement && document.activeElement !== document.body)) return;
  const target = document.getElementById(kept.id);
  if (kept.queue) {
    // Se a guarda removeu a região (exame aberto em outra sessão), o foco vai à ação da fila; nunca a um link bloqueado.
    const next = [target, $(".study-journey-next a"), $(".study-journey-plan a"), $("h1[tabindex='-1']")]
      .find((node) => node?.checkVisibility());
    next?.focus({ preventScroll: true });
    scrollIntoWindow(next);
    return;
  }
  const toggle = kept.toggle && document.getElementById(kept.toggle);
  const next = target?.checkVisibility() ? target : toggle?.checkVisibility() ? toggle : $("#study-journey-filter-attention-days");
  next?.focus({ preventScroll: true });
  scrollIntoWindow(next);
}

function readQuestionAnalytics(ownerId, certification, models, sync) {
  return analytics.module?.readLearningAnalyticsHistory({
    ownerId, certificationId: certification, models, sync, localAvailable: Boolean(sync) || localHistoryAvailable(),
  });
}

function questionAnalytics(history, filters, exams, learning, now, map) {
  return history
    ? analytics.module.buildLearningAnalytics({ history, filters, exams, learning, now, confusionMap: map })
    : { status: analytics.error ? "unavailable" : "loading", period: null, filters: null, history: null, indexStatus: null,
      totals: null, topics: [] };
}

function flashcardSummaryAnalysis(me, certification, now) {
  if (!allowed() || state.me !== me || state.view !== "aws-library" || certification !== certificationId ||
      adaptiveFixture || adaptiveEnabled?.() || (!demo && sessionSubject() !== me.userId)) return null;
  const sync = demo || !me.userId ? null : learningSession(me.userId);
  if (sync && (!sync.hasLoaded("attempt") || ["offline", "unavailable"].includes(sync.status()) || sync.issues().access)) return null;
  const models = studyPracticeModels(certification);
  if (hasActiveChallengeExam(models, now) || sync?.records("attempt").some(({ data }) =>
    data.mode === "exam" && data.status === "active" && (!Number.isSafeInteger(data.deadline) || data.deadline > now))) return null;
  if (!analytics.module && !analytics.error) void load(analytics);
  const history = readQuestionAnalytics(me.userId || me.email, certification, models, sync);
  if (history?.status !== "ready") return null;
  const learning = history.attempts.length ? learningForJourney() : undefined;
  // #105 defaults to 30 days. The summary is independent of filters selected on the Journey.
  return questionAnalytics(history, defaults, practiceExamsFor(certification), learning, now);
}

export function flashcardSummaryRecommendations(me, certification, markup) {
  const projection = { me, certification, markup, html: "" };
  flashcardSummary = projection;
  projection.html = renderFlashcardSummary(projection);
  return projection.html;
}

function renderFlashcardSummary({ me, certification, markup }) {
  const now = learningSession(me.userId)?.now() ?? Date.now();
  return markup(flashcardSummaryAnalysis(me, certification, now), now);
}

function refreshFlashcardSummary() {
  if (!flashcardSummary || state.view !== "aws-library") return;
  const slot = $("[data-flashcard-summary-recommendations]");
  if (!slot) {
    flashcardSummary = null;
    return;
  }
  const html = renderFlashcardSummary(flashcardSummary);
  if (html === flashcardSummary.html) return;
  // Uma atualização da contagem não deve interromper a ativação de um link.
  const count = slot.querySelector("[data-flashcard-summary-count]");
  if (count && html) {
    const next = document.createElement("template");
    next.innerHTML = html;
    const nextCount = next.content.querySelector("[data-flashcard-summary-count]");
    if (nextCount) {
      const text = nextCount.textContent;
      nextCount.textContent = count.textContent;
      if (next.innerHTML === slot.innerHTML) {
        count.textContent = text;
        flashcardSummary.html = html;
        return;
      }
    }
  }
  const activeElement = document.activeElement;
  const focused = slot.contains(activeElement) && activeElement;
  const adjacentControl = !focused && html && activeElement?.closest(".flash-session") === slot.parentElement
    ? activeElement : null;
  const isVisible = (element) => {
    const bounds = element.getBoundingClientRect();
    const hit = document.elementFromPoint((bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2);
    return bounds.top >= 0 && bounds.bottom <= innerHeight && element.contains(hit);
  };
  const keepVisible = adjacentControl && isVisible(adjacentControl);
  flashcardSummary.html = html;
  slot.innerHTML = html;
  if (focused) {
    const replacement = [...slot.querySelectorAll("a")].find((link) => link.href === focused.href);
    (replacement || $("#flashcard-session-summary"))?.focus();
  } else if (keepVisible && document.activeElement === adjacentControl && !isVisible(adjacentControl)) {
    adjacentControl.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  }
}

// QA-105-03: preventScroll evita saltos, mas o render pode encolher a página (outra aba apagou o histórico, texto
// ampliado) e deixar o destino fora da janela. Só nesse caso rola até ele; a folga vem do scroll-padding da raiz.
function scrollIntoWindow(node) {
  const box = node?.getBoundingClientRect();
  if (box && (box.top < 0 || box.bottom > innerHeight)) node.scrollIntoView({ block: "center" });
}

const openAttemptHistory = "#study-journey-evidence[open] #study-journey-attempt-history[open]";
const studyOriginPath = (link) => link.id === guideId ? link.dataset.practiceRoute : link.dataset.awsLibraryPath;
function returnLink(origin) {
  const link = document.getElementById(origin.anchor);
  if (origin.kind === "result") return link?.closest(openAttemptHistory) ? link : null;
  // Ao concluir uma leitura, a próxima ação pode ter outra rota. Só a fila pronta da mesma
  // conta e com os mesmos filtros pode devolver o foco a esse botão, sem acionar o destino.
  if (origin.kind === "study" && origin.anchor === "study-journey-next-action" &&
      link?.matches('.study-journey [data-study-journey-queue="ready"] a.button.primary') &&
      sameStudyOrigin(origin) && !origin.account.examActive) return link;
  return link?.matches(".study-journey [data-study-journey-origin]") && studyOriginPath(link) === origin.path ? link : null;
}
let returnPositionFrame = 0;
let restoredOrigin = null;

export function captureResultOrigin(link) {
  // O atalho do Guia usa a rota de Simulados, mas Voltar deve restaurar a origem de estudo.
  if (link?.id === guideId && window.navigation?.currentEntry?.key) return captureStudyOrigin(link);
  if (!active() || !link?.id || !link.closest(openAttemptHistory) || link.dataset.practiceEntry !== "open-result") return null;
  const current = context();
  if (!current || current.examActive) return null;
  return { kind: "result", account: current, id: link.dataset.practiceResult, path: link.dataset.practiceRoute,
    anchor: link.id, top: link.getBoundingClientRect().top };
}

export function captureStudyOrigin(link) {
  if (!active() || !link?.id || !link.matches(".study-journey [data-study-journey-origin]")) return null;
  const current = context();
  if (!current || current.examActive) return null;
  const disclosures = [...document.querySelectorAll(".study-journey details[id][open]")].map(({ id }) => id);
  return { kind: "study", account: current, path: studyOriginPath(link), anchor: link.id,
    top: link.getBoundingClientRect().top, filters: { ...current.filters }, disclosures };
}

function sameStudyOrigin(origin) {
  return origin.account === context() && Object.entries(origin.filters).every(([key, value]) => account.filters[key] === value);
}

export function canReturnToStudyOrigin(origin) {
  return sameStudyOrigin(origin) && !adaptive.module?.activeExam() && practiceGuidance(certificationId, account.sync) === "ready";
}

function restoreReturnPosition(origin, previousTop) {
  if (returnPositionFrame) return;
  // A posição automática do navegador é aplicada depois do popstate.
  returnPositionFrame = requestAnimationFrame(() => {
    returnPositionFrame = 0;
    const current = returnLink(origin);
    if (!current || restoredOrigin !== origin || !active() || account !== origin.account || current !== document.activeElement) return;
    const rect = current.getBoundingClientRect();
    const viewport = getComputedStyle(document.documentElement);
    const minimum = parseFloat(viewport.scrollPaddingTop) || 0;
    const maximum = innerHeight - (parseFloat(viewport.scrollPaddingBottom) || 0) - rect.height;
    const top = Math.max(minimum, Math.min(previousTop, maximum));
    window.scrollBy({ top: rect.top - top, behavior: "instant" });
  });
}

export function focusReturnOrigin(origin) {
  if (origin.kind === "study" && (!sameStudyOrigin(origin) || account.examActive)) return false;
  const target = returnLink(origin);
  if (!target) return false;
  if (origin.kind === "study") {
    const disclosures = origin.disclosures.map((id) => document.getElementById(id))
      .filter((node) => node?.matches(".study-journey details:not([open])"));
    for (const disclosure of disclosures) disclosure.open = true;
    if (!target.checkVisibility()) {
      for (const disclosure of disclosures) disclosure.open = false;
      return false;
    }
  }
  cancelAnimationFrame(returnPositionFrame);
  returnPositionFrame = 0;
  restoredOrigin = origin;
  target.focus({ preventScroll: true });
  restoreReturnPosition(origin, origin.top);
  return true;
}

export function content(returnOrigin) {
  keepAttentionFocus();
  // A trilha e a sincronização podem redesenhar a Jornada depois da volta. Acompanhe o link
  // de origem enquanto estiver focado e visível.
  if (restoredOrigin) {
    const target = returnLink(restoredOrigin);
    if (!target || target !== document.activeElement) restoredOrigin = null;
    else {
      const { top, bottom } = target.getBoundingClientRect();
      if (top >= 0 && bottom <= innerHeight) restoreReturnPosition(restoredOrigin, top);
    }
  }
  const current = context();
  if (!current || !panel.module) return `<div class="study-journey">
    ${heading("CLF-C02", "Minha jornada de estudos", "")}
    ${reader.error || panel.error ?
      '<p role="alert">A jornada está indisponível. Tente carregar novamente.</p><button type="button" class="button secondary" data-study-retry>Tentar novamente</button>' :
      '<p role="status">Carregando seu progresso…</p>'}
  </div>`;
  const now = current.sync?.now() ?? Date.now();
  const progress = readContentProgress(current);
  const models = studyPracticeModels(certificationId);
  const flashcards = cachedFlashcards(state.me, certificationId) ?? panel.module.storedFlashcardSnapshot({
    me: state.me, certificationId, local: browserStorage("localStorage"), session: browserStorage("sessionStorage"),
    locks: navigator.locks, memoryOnly: demo || !state.me.userId, sync: current.sync,
  });
  const scheduledReviews = flashcards.agenda?.progress ?? flashcards.progress;
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  current.now = now;
  current.refreshAt = Math.min(tomorrow.getTime(), ...[...models.values()].flatMap(({ current, activeAttempts }) =>
    (activeAttempts ?? [current]).flatMap((attempt) =>
      attempt && !attempt.completedAt && attempt.deadline > now ? [attempt.deadline] : [])),
  ...[...scheduledReviews.values()].flatMap(({ dueAt }) => dueAt > now ? [dueAt] : []));
  const hasHistory = [...models.values()].some(({ history }) => history.length);
  const attemptHistoryReady = !current.sync || current.sync.hasLoaded("attempt");
  const attemptsKnown = attemptHistoryReady ||
    [...models.values()].some(({ current, activeAttempts, history }) => current || activeAttempts?.length || history.length);
  const { readingLoaded, readingStatus } = readingAvailability(current);
  const readingKnown = !current.sync || Object.keys(progress.contents).length > 0 || Boolean(progress.lastViewed) ||
    (readingLoaded && current.sync.hasLoaded("favorite"));
  const analyticsHistory = readQuestionAnalytics(current.owner, certificationId, models, current.sync);
  current.attemptSyncStatus = analyticsHistory?.syncStatus;
  const learning = hasHistory || analyticsHistory?.attempts.some(({ completedAt }) => completedAt) ? learningForJourney() : undefined;
  const exams = practiceExamsFor(certificationId);
  const model = panel.module.buildStudyJourney({
    certification: practiceCertificationById(certificationId), exams, levels: practiceLevels, models,
    content: panel.module.journeyContent, learning,
    flashcards, progress, filters: current.filters, now, attemptsKnown, readingKnown, readingLoaded,
    practiceModes: true, synced: !!current.sync,
  });
  model.analytics = questionAnalytics(analyticsHistory, current.filters, exams, learning, now, confusionMapFor(certificationId));
  current.traditionalExamActive = Boolean(model.exams?.active?.some(({ mode }) => mode === "exam"));
  const adaptiveExam = !current.traditionalExamActive && Boolean(adaptive.module?.activeExam());
  if (adaptiveExam && !current.examActive && document.activeElement?.closest(".study-journey")) {
    attentionFocus = { id: "study-journey-next-action", queue: true };
  }
  current.examActive = current.traditionalExamActive || adaptiveExam;
  if (attemptHistoryReady && !current.examActive) {
    model.flashcardRecommendations = flashcardsForTopics(model.analytics, {
      certificationId, ...flashcards, now, syncStatus: current.sync?.status(),
      progress: flashcards.localAgendaAvailable || demo ? flashcards.progress : null,
    });
  }
  if (adaptiveSubject() === current.owner) {
    current.adaptiveModel = { ownerId: current.owner, certification: model.certification, analytics: model.analytics };
    if (!adaptive.error) void load(adaptive);
  }
  const busy = new Set([...(model.exams?.active ?? []), ...(model.exams?.expired ?? [])].map(({ examId }) => examId));
  const studyConfirmation = confirmation.module?.journeyStudyConfirmation({
    ownerId: current.owner, certificationId, now, history: analyticsHistory, learning, exams,
    contents: progress.contents, versions: current.versions, readingLoaded, readingStatus,
    pendingReading: (ref) => Boolean(current.sync?.pending("reading", ref).length),
    practiceAvailable: exams.some(({ id, difficultyId }) => difficultyId === "intermediate" && !busy.has(id)),
  }) ?? { status: confirmation.error ? "unavailable" : "loading", topics: [] };
  // Na aba aberta, reavalie a oferta no próximo ciclo após o prazo calculado pelo motor.
  if (attemptHistoryReady && !current.examActive) {
    for (const { eligibleAt } of studyConfirmation.topics) {
      if (eligibleAt > now) current.refreshAt = Math.min(current.refreshAt, eligibleAt);
    }
  }
  if (model.filters.days && !current.examActive) {
    if (!domainTrends.error) void load(domainTrends);
    model.domainTrends = domainTrends.module?.buildStudyDomainTrends({
      ownerId: current.owner, certification: model.certification, exams, filters: model.filters, now,
      history: analytics.error ? null : analyticsHistory, period: model.analytics.period,
    }) ?? { status: domainTrends.error ? "unavailable" : "loading", periods: null, domains: [] };
  }
  // Os filtros vivem na conta em memória. A linha ainda precisa existir no recorte atual.
  const restore = !current.examActive && returnOrigin?.kind === "result" && returnOrigin.account === current &&
    model.history.rows.some(({ id, path }) => id === returnOrigin.id && path === returnOrigin.path);
  const source = recoverySource();
  return reader.module.studyJourneyPage(model, {
    ...(source && reader.module.source.pageOptions(source.view(), { contents: progress.contents, versions: current.versions })),
    filters: current.filters, status: current.feedback, storageWarning: current.store.warning(),
    goalsRevision: progress.goalsRevision, syncing: Boolean(current.sync), attemptHistoryReady, readingStatus,
    attemptHistoryUnavailable: !attemptHistoryReady && ["offline", "unavailable"].includes(current.sync?.status()),
    goalsExpanded: $("#study-journey-edit-goals")?.open,
    evidenceExpanded: restore || $("#study-journey-evidence")?.open,
    historyExpanded: restore || $("#study-journey-attempt-history")?.open,
    attentionExpanded: $("#study-journey-attention-more")?.open,
    attentionImprovedExpanded: $("#study-journey-attention-improved")?.open,
    attentionMethodExpanded: $("#study-journey-attention-method")?.open,
    pendingExpanded: $("#study-journey-pending")?.open,
    flashcardCount: (key) => panel.module.journeyContent.get(key)?.count ?? 0,
    contentEntry: (key) => panel.module.journeyContent.get(key) ?? null,
    studyConfirmation, recoverySynced: Boolean(source && current.sync),
    adaptive: Boolean(adaptive.module && canMountAdaptive(current)), adaptiveExam,
  });
}

function recoverySource() {
  const { source, contract } = reader.module ?? {};
  if (!source || !contract) return null;
  recovery ??= source.createRecoverySource({ get: learning.get, validate: contract.validateRecoveryPlan, onChange: () => refresh() });
  return recovery;
}

// Uma leitura por montagem: só com a Jornada visível e conta com sincronização (a mesma que a Jornada já usa).
function syncRecovery() {
  const current = active() && context();
  const source = recoverySource();
  const ready = Boolean(current?.sync && state.me.userId);
  // Nenhum passo antes do histórico de tentativas confirmado: pendente mostra só o carregando, falha segue sem recomendações.
  const attempts = !current?.sync ? "pending" : current.sync.hasLoaded("attempt") ? "ready"
    : ["unavailable", "offline"].includes(current.sync.status()) ? "failed" : "pending";
  if (source) source.sync({ owner: ready ? state.me.userId : null, active: ready, examActive: current?.examActive, history: attempts });
  keepRecoveryErrorNote(current);
}

// A linha de erro é um role="status": se a página for redesenhada com o mesmo erro, reaproveita o nó já anunciado
// (um nó novo seria lido de novo). Some quando o estado deixa de ser erro.
let errorNote = null;
function keepRecoveryErrorNote(current) {
  const note = current && $("[data-recovery-error]");
  if (!note) { errorNote = null; return; }
  if (errorNote && errorNote !== note) note.replaceWith(errorNote);
  else errorNote = note;
}

function readingSlot() {
  return allowed() && state.view === "aws-library" ? $(".aws-library-page [data-study-content]") : null;
}

function localOnlyMessage(store) {
  return store.warning()
    ? "A alteração fica nesta aba até o fim da sessão. A fila de sincronização está indisponível."
    : "A alteração fica neste dispositivo. A fila de sincronização está indisponível.";
}

function paintReading(slot, current) {
  const ref = slot.dataset.studyContent;
  const status = current.readingFeedback?.ref === ref ? current.readingFeedback.message : "";
  if (slot.dataset.studyVersion) current.versions.set(ref, slot.dataset.studyVersion);
  const item = current.store.read().contents[ref];
  const focused = slot.contains(document.activeElement) ? document.activeElement.id : "";
  slot.innerHTML = reader.module.readingActions({ ref, studied: !!(item?.studied || item?.studiedAt), favorite: !!item?.favorite,
    available: true, storageWarning: current.store.warning(), status });
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
}

export function syncDom() {
  if (!active()) restoredOrigin = null;
  syncRecovery();
  mountAdaptive();
  restoreAttentionFocus();
  if (active() && account?.draft) {
    const form = $("#study-journey-goals");
    if (form) for (const [name, value] of Object.entries(account.draft)) {
      if (form.elements.namedItem(name)) form.elements.namedItem(name).value = value;
    }
  }
  const slot = readingSlot();
  if (!slot) {
    if (account) {
      account.visit = "";
      account.readingFeedback = null;
    }
    return;
  }
  if (!reader.module) return void load(reader);
  const current = context();
  paintReading(slot, current);
  const ref = slot.dataset.studyContent;
  if (current.visit !== ref) {
    current.visit = ref;
    current.readingFeedback = null;
    current.store.visit(ref);
  }
}

export async function markReading(button) {
  const slot = readingSlot();
  const current = context();
  if (!slot?.contains(button) || !current || button.dataset.studyRef !== slot.dataset.studyContent) return;
  const value = button.getAttribute("aria-pressed") !== "true";
  const ref = slot.dataset.studyContent;
  const favorite = button.dataset.studyReading === "favorite";
  button.disabled = true;
  const { status } = await (favorite ? current.store.setFavorite(ref, value) : current.store.setStudied(ref, value));
  const visible = readingSlot();
  if (context() !== current || visible?.dataset.studyContent !== ref) return;
  let message = "Não foi possível registrar a alteração.";
  if (status === "local-only") message = localOnlyMessage(current.store);
  else if (status === "saved") {
    if (current.sync) message = "Alteração registrada neste dispositivo.";
    else if (favorite) message = value ? "Adicionado aos favoritos." : "Removido dos favoritos.";
    else message = value ? "Leitura concluída." : "Marcação de conclusão removida.";
  }
  current.readingFeedback = { ref, message };
  paintReading(visible, current);
  document.getElementById(button.id)?.focus({ preventScroll: true });
}

export function setFilter(target) {
  if (!active() || !context()) return;
  restoredOrigin = null;
  const { studyFilter } = target.dataset;
  const { value } = target;
  if (studyFilter === "mode" && ["all", "study", "exam"].includes(value)) account.filters.mode = value;
  else if (studyFilter === "type" && ["all", "complete", "training"].includes(value)) account.filters.type = value;
  else if (studyFilter === "difficulty" && (value === "all" || practiceLevels.some(({ id }) => id === value))) account.filters.difficulty = value;
  else if (studyFilter === "days" && [0, 7, 30, 90].includes(Number(value))) account.filters.days = Number(value);
  render();
}

export function editGoals(form) {
  if (active() && context()) account.draft = Object.fromEntries(new FormData(form));
}

export async function saveGoals(form) {
  const current = active() && context();
  if (!current) return;
  const values = Object.fromEntries(new FormData(form));
  const goals = reader.module.parseStudyGoals(values);
  if (!goals) {
    current.feedback = "Confira os valores e a data da certificação.";
    return render();
  }
  const submit = form.querySelector('button[type="submit"]');
  if (submit) submit.disabled = true;
  const revision = current.sync ? values.goalsRevision : Number(values.goalsRevision);
  const { status } = await current.store.saveGoals(goals, revision);
  if (context() !== current || !active()) return;
  current.draft = null;
  if (status === "local-only") current.feedback = localOnlyMessage(current.store);
  else if (status === "saved") current.feedback = current.sync ? "Metas registradas neste dispositivo." : "Metas atualizadas.";
  else if (status === "stale") current.feedback = current.sync
    ? "As metas mudaram desde que você abriu o formulário. Confira os valores atualizados."
    : "As metas mudaram em outra aba. Confira os valores atualizados.";
  else current.feedback = "Não foi possível salvar as metas.";
  render();
}

export function refresh() {
  if (active()) render();
}

export function syncChanged() {
  if (active()) return refresh();
  const slot = readingSlot();
  const current = context();
  if (slot && current) paintReading(slot, current);
  refreshLibrary?.();
  refreshFlashcardSummary();
}

export function readingStatusChanged() {
  if (!active() && state.view !== "aws-library") return;
  refreshFlashcardSummary();
  const current = context();
  if (!current?.sync) return;
  const status = current.sync.status();
  if (active() && analytics.module && current.attemptSyncStatus !== status) return refresh();
  if (current.sync.hasLoaded("reading") || current.readingStatus === status) return;
  readingAvailability(current);
  if (active()) refresh();
  else refreshLibrary?.();
}

export function onStorage(key) {
  if (!allowed()) return;
  if (isStudyPracticeStorageKey(key, certificationId)) refreshFlashcardSummary();
  const current = context();
  if (active() && (key === null || key === current?.store.storageKey ||
      isStudyPracticeStorageKey(key, certificationId) ||
      (state.me.userId && key.startsWith(`${flashStoragePrefix(state.me.userId, certificationId)}.`)))) refresh();
  else if (current && (key === null || key === current.store.storageKey)) {
    const slot = readingSlot();
    if (slot) paintReading(slot, current);
    refreshLibrary?.();
  }
}

export function tick() {
  const now = account?.sync?.now() ?? Date.now();
  if (active() && account && (now >= account.refreshAt || now < account.now)) refresh();
}
