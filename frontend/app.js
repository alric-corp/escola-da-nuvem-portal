import { callback, login, logout, parseSession, rememberAppearanceOwner, sameSession, session, sessionKey, sessionSubject } from "./auth.js";
import * as api from "./api.js";
import { createLearningSync, learningSession, setLearningSession } from "./learning-sync.js";
import {
  acceptLearningConflict, keepLearningSyncPanel, learningSyncStatusMarkup, paintLearningSyncStatus, restoreLearningSyncFocus,
} from "./learning-sync-view.js";
import { flashReviewImports, mirrorConfirmedFlashReviews } from "./aws-flashcards-storage.js";
import { captureFlashcardSource, focusFlashcardSource, markJourneyFlashcards, resolveFlashcardFilter } from "./aws-flashcards-navigation.js";
import { currentReturnPoint, dropReturnPoints, focusedControl, holdFocusedControl, keepFocusInView, keepReturnPoint, restoreReturnPoint, returnContentArrived } from "./aws-library-return.js";
import * as accessHandlers from "./handlers/access.js";
import * as importHandlers from "./handlers/import.js";
import * as adminFeedbackHandlers from "./handlers/admin-feedback.js";
import * as feedbackHandlers from "./handlers/feedback.js";
import * as remindersHandlers from "./handlers/reminders.js";
import * as signupConfirmationHandlers from "./handlers/signup-confirmation.js";
import * as practiceHandlers from "./handlers/practice.js";
import * as studyJourney from "./handlers/study-journey.js";
import { closePracticeNavigation, mountPracticeNavigation, openPracticeNavigation } from "./practice-focus.js";
import { practiceExamPath, practiceHref, practicePath, resolvePracticeRoute } from "./practice-navigation.js";
import { studyJourneyCertification, studyJourneyHref, studyJourneyPath } from "./study-journey-navigation.js";
import { awsLibraryHome, awsLibraryLegacyHome, awsLibraryHref, awsLibraryPath, resolveAwsLibraryRoute } from "./aws-library-navigation.js";
import { challengeCatalogPath, challengeForReference, hasActiveChallengeExam } from "./aws-challenges-navigation.js";
import { challengeCertification, challengeSummary } from "./data/aws-challenges/catalog.js";
import { $, admin, appearanceControl, demo, e, errorPanel, heading, icon, nav, notice, pageLabel, plural, positionNotice, roleLabel, sessionContext, studentViewBanner, teacher, watchTableRegions } from "./ui.js";
import { state } from "./state.js";
import { isWithdrawn } from "./participation.js";
import { landing } from "./pages/landing.js";
import { signupConfirmationEntry, signupConfirmationPage } from "./pages/signup-confirmation.js";
import { renderClassReport } from "./pages/class-report.js";
import { activitiesPage, studentActivitiesState, studentHomeState, studentLoading, studentPage } from "./pages/student.js";
import { filteredStudents, studentsCsv, teacherHomeState, teacherPage, teacherStudentResults } from "./pages/teacher.js";
import { activityOverviewPage } from "./pages/activities-overview.js";
import { batchPage, pendingPage, senderPage } from "./pages/reminders.js";
import { historyPage, restoreQuestion, studentHistoryState, teacherPublicationsState } from "./pages/history.js";
import { importPage } from "./pages/import.js";
import { accessPage } from "./pages/access.js";
import { DESCRIPTION_MAX, TITLE_MAX, feedbackPage, feedbackProblems } from "./pages/feedback.js";
import { adminFeedbackPage } from "./pages/admin-feedback.js";
import { courseGuidePage } from "./pages/course-guide.js";
import { practicePage, updatePracticeContent, updatePracticeSetup } from "./pages/practice.js";
import { updateQuickPractice, updateReviewLimit } from "./pages/practice-modes.js";
import { awsLibraryPage } from "./pages/aws-library.js";

accessHandlers.configure({ render });
importHandlers.configure({ render });
adminFeedbackHandlers.configure({ render });
feedbackHandlers.configure({ render, syncContext: syncReadContext });
remindersHandlers.configure({ render, syncContext: syncReadContext });
signupConfirmationHandlers.configure({ render });
practiceHandlers.configure({ render });

let demoRole = "student",
  config = {};
let reportRequest = 0;
let bootRequest = 0;
let classReportRequest = 0;
let readContext = [];

// Ownership das leituras por contexto. Invalidar antes de desenhar evita exibir dados do
// contexto anterior e impede A → B → A de ressuscitar respostas ainda em trânsito.
function syncReadContext() {
  const next = [state.me, state.code, state.view, state.studentView, state.pendingStudentId];
  if (next.every((value, index) => value === readContext[index])) return;
  readContext = next;
  reportRequest++;
  remindersHandlers.invalidateReads();
  feedbackHandlers.invalidateReads();
}
let renderedView = "";
let lastFocusSelector = "";
// Confirmação de cadastro: a etapa desenhada por último (o foco vai ao título só quando ela muda) e o timer que
// redesenha quando o intervalo de reenvio acaba.
let shownSignupStep = "";
let resendTimer = 0;
// "Visualizar como aluno" vale só para esta aba: registro em sessionStorage e a marca
// ?modo=visualizar-aluno na URL. Os dois precisam existir para retomar ao recarregar; uma aba
// nova abre como admin normal. O aluno visualizado nunca vai para a URL nem para avanca.context.
const STUDENT_VIEW_KEY = "avanca.student-view";
const STUDENT_VIEW_MARK = "visualizar-aluno";
const learningViews = ["practice", "aws-library", "study-journey"];
const studentViews = ["overview", "activities", "history", "course-guide"];
const guideTabs = ["rules", "support", "requests"];
const independentViews = ["course-guide", "practice", "aws-library", "study-journey"];
const libraryDefaults = { foundationQuery: "", domain: "", comparisonQuery: "", comparisonCategory: "" };
let libraryFilters = { ...libraryDefaults };
const libraryCatalogKey = () => awsLibraryPath(location.search) || awsLibraryLegacyHome;
// Fragmento ainda não aplicado na Biblioteca (ver revealLibraryFragment).
let pendingLibraryFragment = location.hash;
let libraryFragmentTarget = null;
const libraryVisuals = { load: () => import("./pages/aws-library-diagrams.js") };
const libraryAnimations = { load: () => import("./pages/aws-animations.js") };
const libraryStudy = { load: () => import("./pages/aws-fundamentals.js") };
const libraryComparator = { load: () => import("./pages/aws-comparisons.js") };
const libraryDiscovery = { load: () => import("./pages/aws-library-discovery.js") };
const challengeModule = { load: () => import("./pages/aws-challenges.js") };
const learningModule = { load: () => import("./pages/aws-learning.js") };
const flashcardModule = { load: () => import("./pages/aws-flashcards.js") };
const flashcardLinks = { load: () => import("./pages/flashcard-links.js") };
const libraryLoading = () => [libraryVisuals, libraryStudy, libraryComparator, libraryDiscovery, challengeModule, learningModule,
  flashcardModule, flashcardLinks].some(({ loading }) => loading);
const adaptiveLearningEnabled = () => config.adaptiveLearning === true && config.learningSync === true;
studyJourney.configure({
  render, cachedFlashcards: cachedJourneyFlashcards, learningForJourney, refreshLibrary: refreshLibraryProgress,
  adaptiveEnabled: adaptiveLearningEnabled,
});

function cachedJourneyFlashcards(me, certification) {
  return flashcardModule.module?.studyFlashcardSnapshot(me, certification);
}

function learningForJourney() {
  if (!learningModule.module && !learningModule.error) loadLibraryModule(learningModule);
  return learningModule.module?.studyLearning ?? (learningModule.error ? null : undefined);
}

function learningLocal() {
  try { return window.localStorage; } catch { return null; }
}

function paintLearningStatus(previous, retryNames = false) {
  const sync = learningSession(state.me?.userId);
  if (!sync) return;
  const slot = keepLearningSyncPanel($("#learning-sync-status"), previous, sync);
  paintLearningSyncStatus(slot, sync, navigator.onLine, retryNames);
}

function startLearningSync() {
  const me = state.me;
  if (config.learningSync !== true || demo || state.studentView || !me?.userId || sessionSubject() !== me.userId) {
    setLearningSession(null);
    return;
  }
  if (learningSession(me.userId)) return;
  const local = learningLocal();
  const stillAuthenticated = () => state.me?.userId === me.userId && !state.studentView && sessionSubject() === me.userId;
  let flashcardAgendaStatus = null;
  const sync = createLearningSync({
    subject: me.userId, api: api.learning, local, locks: navigator.locks, stillAuthenticated,
    onChange(kinds) {
      if (learningSession(me.userId) !== sync) return;
      if (kinds.includes("flashcard")) {
        void mirrorConfirmedFlashReviews(sync, { local, locks: navigator.locks, certificationId: sync.certification });
      }
      // #119: antes da primeira leitura da agenda dos Flashcards, uma falha ou a retomada só mudam o estado, sem tipo
      // alterado. O painel e o resumo dos Flashcards (não a sessão) são redesenhados para trocar o carregamento pelo
      // aviso de indisponibilidade, sem esperar a próxima leitura.
      const agendaStatus = sync.hasLoaded("flashcard") ? null : sync.status();
      const agendaStatusChanged = agendaStatus !== flashcardAgendaStatus;
      flashcardAgendaStatus = agendaStatus;
      // A meta diária do painel de Flashcards vem do tipo journey (#115).
      if ((kinds.includes("flashcard") || kinds.includes("journey")) && activeFlashcardRoute() && flashcardModule.module) {
        flashcardModule.module.refreshFlashcardDashboard();
        render();
      } else if (agendaStatus && agendaStatusChanged && activeFlashcardRoute() &&
        flashcardModule.module?.refreshFlashcardDashboard()) render();
      if (kinds.includes("attempt")) practiceHandlers.syncChanged();
      else practiceHandlers.historyStatusChanged();
      if (kinds.length) studyJourney.syncChanged();
      else studyJourney.readingStatusChanged();
      paintLearningStatus();
    },
  });
  setLearningSession(sync);
  sync.start(async () => {
    const { migrateStudyJourney } = await import("./study-journey-storage.js");
    await Promise.all([
      migrateStudyJourney(sync),
      practiceHandlers.migratePractice(sync, me),
      ...flashReviewImports({ ownerId: me.userId, certificationId: sync.certification, local })
        .map(({ kind, id, data }) => sync.importRecord(kind, id, data)),
    ]);
  });
}

function saveContext() {
  if (!state.me || demo || state.studentView) return;
  try {
    localStorage.setItem("avanca.context", JSON.stringify({ owner: state.me.email, code: state.code,
      view: ["student-pending", "reminders-batch"].includes(state.view) ? "overview" : state.view,
      guideTab: state.guideTab, filter: state.filter, search: state.search, sort: state.sort, canvasActivityFilter: state.canvasActivityFilter, activityKind: state.activityKind, activityModule: state.activityModule }));
  } catch { /* A navegação continua disponível na aba. */ }
}
function persistStudentView() {
  try {
    sessionStorage.setItem(STUDENT_VIEW_KEY, JSON.stringify({ owner: state.me.email, code: state.studentView.code,
      studentId: state.studentView.studentId, view: studentViews.includes(state.view) ? state.view : "overview",
      returnTo: state.studentView.returnTo || null }));
  } catch { /* Sem sessionStorage a visualização apenas não sobrevive ao recarregar. */ }
}
function storedStudentView() {
  if (new URLSearchParams(location.search).get("modo") !== STUDENT_VIEW_MARK) return null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(STUDENT_VIEW_KEY) || "null");
    if (saved?.owner === state.me.email && typeof saved.code === "string" && /^\d{1,32}$/.test(saved.studentId)) return saved;
  } catch { /* Registro danificado: abre como admin normal. */ }
  return null;
}
function forgetStudentView() {
  state.studentView = null;
  try { sessionStorage.removeItem(STUDENT_VIEW_KEY); } catch { /* Nada a limpar. */ }
  if (new URLSearchParams(location.search).get("modo") === STUDENT_VIEW_MARK) history.replaceState({}, "", location.pathname);
}
function resetStudentFilters() {
  Object.assign(state, { search: "", filter: "all", activityKind: "all", activityModule: "all" });
}
// returnTo: para onde "Sair da visualização" volta; sem ele, Turmas e acessos.
const validReturn = (r) => (r?.view === "admin-feedback" && /^[\w-]{1,40}$/.test(r.feedbackId || "") ? { view: r.view, feedbackId: r.feedbackId } : null);
async function enterStudentView(studentId, returnTo = null) {
  if (!admin() || demo || !state.code || !/^\d{1,32}$/.test(studentId)) return;
  state.studentView = { code: state.code, studentId, name: "", returnTo: validReturn(returnTo) };
  setLearningSession(null);
  state.view = "overview";
  resetStudentFilters();
  history.replaceState({}, "", `${location.pathname}?modo=${STUDENT_VIEW_MARK}`);
  persistStudentView();
  window.scrollTo(0, 0);
  await loadReport();
}
async function exitStudentView(message = "") {
  const back = state.studentView?.returnTo;
  forgetStudentView();
  reportRequest++; // descarta uma resposta de visualização ainda em andamento
  state.report = null;
  state.reportError = "";
  state.view = back ? back.view : "access";
  startLearningSync();
  resetStudentFilters();
  if (message) notice(message, true);
  if (back) {
    state.adminFeedback.selectedId = back.feedbackId;
    await adminFeedbackHandlers.load(true);
  } else await accessHandlers.loadAccess();
}
// Na visualização como aluno só navegação e leitura: nenhuma ação é executada em nome do aluno.
function allowedWhileViewing(button) {
  return studentViews.includes(button.dataset.view) || (state.view === "course-guide" && guideTabs.includes(button.dataset.guideTab)) || !!button.dataset.filter ||
    ["exit-student-view", "refresh-report", "clear-filters", "retry-boot", "logout"].includes(button.dataset.action);
}
window.addEventListener("beforeunload", (event) => {
  if (importHandlers.hasUnpublishedCsv()) {
    event.preventDefault();
    event.returnValue = "";
  }
});

// Casca (docs/design-visual.md, seção 29 do CSS), medida no layout real depois de cada render e quando muda de
// tamanho (janela, zoom, texto ampliado, rótulo que quebra linha). Só lê medidas e escreve na raiz (variável e
// atributos); não toca em estado, foco nem conteúdo, e não muda a ordem do DOM.
// - Celular: a barra inferior fica fixa até oito destinos e ~22% da altura da janela; acima disso vai para o fluxo,
//   entre a turma e a conta, como no DOM. Entre 20% e 22% mantém o modo atual, para não
//   alternar no limite; a medida usa só as linhas da barra (sem os recuos), igual nos dois modos.
// - Celular: se logo, turma e Sair não cabem numa linha, o Sair vai à direita na linha seguinte (3.4) e, se nem a turma
//   cabe ao lado do logo, ela ganha linha própria.
// - Desktop: a barra lateral só fica fixa quando cabe inteira na janela.
// - O espaço no fim da página e o recuo de rolagem acompanham a altura real da barra fixa (zero quando no fluxo).
const shellObserver = typeof ResizeObserver === "function" ? new ResizeObserver(() => syncShell()) : null;
function syncShell() {
  const sidebar = $(".sidebar"), nav = sidebar?.querySelector("nav"), bottom = sidebar?.querySelector(".sidebar-bottom");
  if (!nav || !bottom) return;
  const root = document.documentElement, mobile = matchMedia("(max-width: 760px)").matches;
  if (!mobile) {
    $("#student-class-sheet")?.close();
    // QA-164-01: a gaveta fecha ao passar para o desktop, onde o botão que a abre some. O foco que estava nela vai ao
    // mesmo item na barra lateral (ou à área ativa), e não ao corpo da página.
    const drawer = $("#library-navigation");
    if (drawer?.open) {
      // Se o navegador já tirou o foco da gaveta (elemento deixou de ser exibido na nova largura), vale o último foco nela.
      drawerResizeFocus = drawer.contains(document.activeElement) ? drawerFocus(drawer, document.activeElement) : drawerLastFocus;
      drawer.close("resize");
    }
  }
  if ($(".layout.practice-focus")) {
    root.dataset.bottomNav = "fluxo"; root.dataset.sidebar = "rola"; root.dataset.header = "linha";
    root.style.setProperty("--bottom-nav-height", "0px");
    return;
  }
  // Quem já passou do cabeçalho não deve ver o conteúdo saltar quando o menu entra ou sai do fluxo acima dele.
  const main = $("#main-content"), readingTop = main?.getBoundingClientRect().top ?? 0;
  const navStyle = getComputedStyle(nav), rows = nav.getBoundingClientRect().height - parseFloat(navStyle.paddingTop) - parseFloat(navStyle.paddingBottom);
  const share = rows / innerHeight, flow = mobile && (nav.children.length > 8 || share > 0.22 || (root.dataset.bottomNav === "fluxo" && share >= 0.2));
  root.dataset.bottomNav = flow ? "fluxo" : "fixa";
  const fixedBar = getComputedStyle(nav).position === "fixed";
  root.style.setProperty("--bottom-nav-height", `${fixedBar ? Math.ceil(nav.getBoundingClientRect().height) : 0}px`);
  if (mobile) {
    // Mede na disposição natural (uma linha, se couber) e só então decide.
    root.dataset.header = "linha";
    const center = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    const logo = center(sidebar.querySelector(".brand")), select = center(sidebar.querySelector("#cohort")), out = center(bottom);
    const turma = Math.abs(select - logo) < 8, sair = Math.abs(out - logo) < 8;
    root.dataset.header = turma && (flow || sair) ? "linha" : turma ? "sair-abaixo" : "quebrado";
  }
  // Altura natural: do topo da barra lateral ao fim do menu, mais o bloco da conta; independe de estar fixa ou não.
  const top = sidebar.getBoundingClientRect().top, natural = nav.getBoundingClientRect().bottom - top + bottom.getBoundingClientRect().height + parseFloat(getComputedStyle(sidebar).paddingBottom);
  root.dataset.sidebar = !mobile && natural <= innerHeight - 1 ? "fixa" : "rola";
  // Se o navegador já compensou (ancoragem de rolagem), a diferença é zero.
  const shift = main ? main.getBoundingClientRect().top - readingTop : 0;
  if (readingTop < 0 && Math.abs(shift) >= 1) scrollBy(0, shift);
  revealDrawerFocus();
}
window.addEventListener("resize", syncShell);
document.addEventListener("focusin", positionNotice);
window.addEventListener("resize", positionNotice);

async function loadClassReport(value) {
  const code = String(value || "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z0-9-]{3,32}$/.test(code))
    throw new Error("Informe um código de turma válido.");
  syncReadContext();
  const request = ++classReportRequest, context = readContext, owner = state.me, previous = state.classReport;
  const current = () => request === classReportRequest && readContext === context && state.me === owner && state.classReport === previous;
  let data;
  try { data = await api.cohorts.classReport(code); }
  catch (err) {
    // Expiração da sessão é um aviso global, inclusive quando o preflight não fornece status.
    if (current() || (!state.me && (err.status === 401 || err.message === "Sua sessão expirou. Entre novamente."))) throw err;
    return;
  }
  if (!current()) return;
  if (state.classReport?.cohort !== data.cohort) {
    state.classFilter = "all";
    state.classSearch = "";
  }
  state.classReport = data;
  history.replaceState({}, "", `?turma=${encodeURIComponent(code)}`);
  render();
}

// Busca/ordenação/filtros do painel não precisam reconstruir sessão, menu, foco ou agregados.
// Em qualquer outro contexto, mantém a composição completa e suas guardas existentes.
function renderTeacherStudents() {
  syncReadContext();
  const list = $("#teacher-student-results");
  if (!state.me || !teacher() || state.view !== "overview" || state.classReport || state.bootError || state.reportError || !state.report || list?.dataset.cohort !== state.code) {
    render();
    return;
  }
  // O botão do estado vazio some quando a lista volta. Mantém seu equivalente da barra focado,
  // sem mover o foco dos controles que permanecem no DOM.
  const restoreClearFocus = list.contains(document.activeElement) && document.activeElement.matches('[data-action="clear-filters"]');
  const rows = filteredStudents();
  list.innerHTML = teacherStudentResults(rows);
  for (const [id, value] of [["search", state.search], ["status-filter", state.filter], ["canvas-activity-filter", state.canvasActivityFilter || "all"], ["student-sort", state.sort]]) {
    const field = document.getElementById(id);
    if (field && field.value !== value) field.value = field.tagName === "SELECT" && ![...field.options].some((o) => o.value === value) ? "all" : value;
  }
  const csv = $('.teacher-home [data-action="export-csv"]');
  if (csv) { csv.disabled = !rows.length; csv.textContent = `Exportar CSV (${rows.length})`; }
  for (const button of document.querySelectorAll(".tp-filter[data-filter]")) button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
  if (restoreClearFocus) $('.tp-tools [data-action="clear-filters"]')?.focus({ preventScroll: true });
  saveContext();
}


// #230: conta de aluno ainda sem turma vinculada (a lista de turmas da conta veio vazia).
const withoutClass = () => studentOnly() && !state.studentView && !state.code;

function academicNavigation() {
  // #230: sem turma, Desempenho, Atividades e Histórico levavam todos ao mesmo painel. Fica uma entrada só, para o
  // bloco do acompanhamento acadêmico. Guia do curso e Feedback funcionam sem turma e continuam.
  const academic = withoutClass()
    ? [nav("overview", "Acompanhamento", "grid", "Turma", { accessibleLabel: "Acompanhamento acadêmico", active: ["overview", "activities", "history"].includes(state.view) })]
    : [
      nav("overview", "Meu desempenho", "grid", "Desempenho"),
      nav("activities", "Minhas atividades", "book", "Atividades"),
      nav("history", "Histórico", "clock", "Histórico", { accessibleLabel: "Meu histórico" }),
    ];
  return [...academic, nav("course-guide", "Guia do curso", "book", "Guia"), nav("feedback", "Feedback", "message")].join("");
}

function portalNavigation(compact, flashRoute) {
  if (!compact) return `<nav aria-label="Menu principal">${nav("overview", teacher() ? "Painel do instrutor" : "Meu desempenho", "grid", teacher() ? "Painel" : "Desempenho")}${!teacher() ? nav("activities", "Minhas atividades", "book", "Atividades") : ""}${nav("history", teacher() ? "Publicações da turma" : "Meu histórico", "clock", teacher() ? "Publicações" : "Histórico")}${teacher() ? nav("import", "Atualizar notas", "upload", "Notas") + nav("reminders", "Lembretes", "out") : ""}${studentOnly() && !state.studentView ? nav("feedback", "Feedback", "message") : ""}${admin() && !state.studentView ? nav("access", "Turmas e acessos", "users", "Acessos") + nav("admin-feedback", "Feedbacks", "inbox") : ""}${!state.studentView ? nav("practice", "Simulados AWS", "book", "Simulados") + nav("aws-library", "Biblioteca AWS", "library", "Biblioteca") + nav("study-journey", "Minha jornada de estudos", "flag", "Jornada") : ""}${nav("course-guide", "Guia do curso", "book", "Guia")}</nav>`;
  const academic = ["overview", "activities", "history", "course-guide", "feedback"].includes(state.view);
  return `<nav id="student-primary-nav" class="student-primary-nav" aria-label="Menu principal">
    <div class="student-preparation-nav" role="group" aria-labelledby="student-preparation-label">
      <p id="student-preparation-label" class="student-nav-label">Preparação CLF-C02</p>
      ${nav("study-journey", "Minha jornada de estudos", "flag", "Jornada")}
      ${nav("aws-library", "Biblioteca AWS", "library", "Biblioteca", { active: state.view === "aws-library" && !flashRoute })}
      ${nav("practice", "Simulados", "book", "Simulados", { accessibleLabel: "Simulados AWS" })}
      ${nav("flashcards", "Flashcards", "inbox", "Flashcards", { active: Boolean(flashRoute) })}
    </div>
    <div class="student-academic-nav" role="group" aria-labelledby="student-academic-label">
      <p id="student-academic-label" class="student-nav-label">Minha turma</p>
      ${academicNavigation()}
    </div>
    <button type="button" id="student-class-sheet-trigger" class="nav-item student-class-trigger${academic ? " active" : ""}"
      aria-label="Minha turma" aria-haspopup="dialog" aria-controls="student-class-sheet" aria-expanded="false"${academic ? ' aria-current="page"' : ""}
      data-student-class-open>${icon("users")}<span class="nav-short" aria-hidden="true">Turma</span></button>
  </nav>`;
}

// #164: dentro da Biblioteca AWS, a barra lateral troca o menu do portal pelas cinco áreas de estudo. O item ativo
// sai da rota (link direto, recarga, voltar/avançar); só o pedido explícito de "Menu principal" é estado da tela e vale
// até a próxima visita à Biblioteca. No celular, o mesmo menu abre numa gaveta (dialog nativo), pelo botão do topo.
const libraryNavIcon = (paths) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const libraryAreas = [
  { id: "services", label: "Serviços", path: (id) => `${id}/categorias`, symbol: icon("grid") },
  { id: "fundamentals", label: "Fundamentos", path: (id) => `${id}/fundamentos`, symbol: icon("bulb") },
  { id: "comparison", label: "Comparador", path: (id) => `${id}/comparador`,
    symbol: libraryNavIcon('<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>') },
  { id: "flashcards", label: "Flashcards", path: (id) => `${id}/flashcards`, symbol: icon("inbox") },
  { id: "challenges", label: "Desafios", path: () => challengeCatalogPath,
    symbol: libraryNavIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>') },
];
let libraryMainMenu = false, libraryDrawerPath = null, drawerResizeFocus = null, drawerRevealFocus = null, drawerLastFocus = null;
// Item focado depois do fechamento da gaveta por largura: rola só o necessário para aparecer inteiro.
function revealDrawerFocus() {
  const target = drawerRevealFocus;
  if (!target?.isConnected) return;
  // O item pode ainda não aceitar foco no instante do fechamento (a nova largura não foi aplicada): enquanto o foco
  // estiver no corpo da página, tenta de novo. Foco que o usuário levou a outro lugar não é tocado.
  if (document.activeElement !== target) {
    if (document.activeElement && document.activeElement !== document.body) return;
    target.focus({ preventScroll: true });
    if (document.activeElement !== target) return;
  }
  const rect = target.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight) target.scrollIntoView({ block: "nearest", inline: "nearest" });
}
const changedLibraryPath = () => awsLibraryPath(location.search) !== libraryDrawerPath;
// Foco dentro da gaveta aberta durante um redesenho (sincronização, carga): volta ao mesmo controle.
function drawerFocus(dialog, focused) {
  if (focused?.matches("[data-aws-library-path]") && dialog.contains(focused)) return `[data-aws-library-path="${CSS.escape(focused.dataset.awsLibraryPath)}"]`;
  return focused?.matches("[data-library-main-menu]") ? "[data-library-main-menu]" : "[data-library-menu-close]";
}

function libraryContext(focusMode) {
  if (focusMode || libraryMainMenu || !state.me || state.studentView || state.classReport || state.view !== "aws-library") return null;
  const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  const certification = route.home ? resolveAwsLibraryRoute(awsLibraryLegacyHome).certification : route.certification;
  const areas = libraryAreas.filter(({ id }) => id === "challenges" ? certification?.id === challengeCertification : certification?.areas.includes(id));
  if (!areas.length) return null;
  const area = route.home ? null : route.challenge !== undefined ? "challenges" : route.flashcards !== undefined ? "flashcards"
    : route.comparison !== undefined ? "comparison" : route.foundation !== undefined ? "fundamentals" : "services";
  return { certification, areas, area };
}

function libraryNavigation({ certification, areas, area }) {
  const links = areas.map(({ id, label, path, symbol }) => {
    const target = path(certification.id), active = id === area;
    return `<a class="nav-item${active ? " active" : ""}" href="${e(awsLibraryHref(target))}" data-aws-library-path="${e(target)}"${active ? ' aria-current="page"' : ""}>${symbol}<span class="nav-label">${label}</span></a>`;
  }).join("");
  const current = areas.find(({ id }) => id === area)?.label;
  // No celular, a barra inferior mostra só o botão da gaveta; os demais itens vão para a gaveta enquanto ela está aberta.
  return `<nav id="library-context-nav" class="library-context-nav${studentOnly() ? " student-library-nav" : ""}" aria-labelledby="library-context-title">
    <button type="button" class="library-menu-toggle" id="library-menu-toggle" data-library-menu-open aria-haspopup="dialog" aria-controls="library-navigation" aria-expanded="false">${icon("library", 22)}<span>Menu da Biblioteca</span>${current ? `<small>${current}</small>` : ""}</button>
    <div class="library-context-items" data-library-items>
      <button type="button" class="library-context-back" data-library-main-menu aria-label="Voltar ao menu principal">${icon("arrow", 18)}<span>Menu principal</span></button>
      <p class="library-context-heading"><strong id="library-context-title">Biblioteca AWS</strong><span>${e(certification.code)}</span></p>
      ${links}
    </div>
  </nav>`;
}

function libraryDrawer() {
  return `<dialog id="library-navigation" class="practice-navigation-dialog library-navigation-dialog" aria-labelledby="library-menu-title">
    <div class="practice-menu-heading"><h2 id="library-menu-title">Menu da Biblioteca</h2><button type="button" class="button secondary" data-library-menu-close>Fechar menu</button></div>
    <nav class="library-drawer-nav" aria-label="Biblioteca AWS"></nav>
  </dialog>`;
}

function openLibraryDrawer(focusTarget) {
  const dialog = $("#library-navigation"), trigger = $("#library-menu-toggle"), items = $(".sidebar [data-library-items]");
  if (!dialog || dialog.open || !items || !trigger?.getClientRects().length) return;
  dialog.querySelector(".library-drawer-nav").append(items);
  dialog.showModal();
  trigger.setAttribute("aria-expanded", "true");
  (focusTarget && dialog.querySelector(focusTarget) || dialog.querySelector("[data-library-menu-close]")).focus({ preventScroll: true });
}

// A gaveta fechou e não volta (desktop): o foco que estava nela vai ao mesmo item na barra lateral, ou à área ativa.
function focusSidebarFromDrawer(selector) {
  const items = $(".sidebar [data-library-items]");
  if (!selector || !items) return;
  const same = selector !== "[data-library-menu-close]" && items.querySelector(selector);
  const target = same || items.querySelector('[aria-current="page"]') || items.querySelector("[data-library-main-menu]");
  target?.focus({ preventScroll: true });
  // Com a página rolada, a barra lateral no fluxo (data-sidebar="rola") fica fora da área visível. O syncShell que a
  // devolve ao fluxo roda depois (os itens voltam e a barra cresce), então ele também revela o item.
  drawerRevealFocus = target ?? null;
  revealDrawerFocus();
  // Até dez quadros: cobre o syncShell que reposiciona a barra e a aplicação tardia da nova largura.
  let frames = 0;
  const settle = () => {
    if (drawerRevealFocus !== target) return;
    revealDrawerFocus();
    if (++frames < 10) requestAnimationFrame(settle);
    else drawerRevealFocus = null;
  };
  requestAnimationFrame(settle);
}

function mountLibraryDrawer() {
  const dialog = $("#library-navigation"), trigger = $("#library-menu-toggle");
  if (!dialog || !trigger) return;
  dialog.addEventListener("focusin", (event) => { drawerLastFocus = drawerFocus(dialog, event.target); });
  dialog.addEventListener("close", () => {
    const items = dialog.querySelector("[data-library-items]");
    if (items && trigger.isConnected) trigger.after(items);
    trigger.setAttribute("aria-expanded", "false");
    if (dialog.returnValue === "resize") {
      const selector = drawerResizeFocus;
      drawerResizeFocus = null;
      return focusSidebarFromDrawer(selector);
    }
    if (trigger.isConnected && dialog.returnValue !== "render" && trigger.getClientRects().length) trigger.focus({ preventScroll: true });
  });
  // O painel é modal: circular entre os controles evita que Tab leve o foco à barra do navegador.
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !dialog.open) return;
    const controls = [...dialog.querySelectorAll("a[href], button")].filter((element) => element.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
}

// Destinos do menu principal do perfil, mesmo quando a barra lateral mostra o menu contextual.
const portalViews = () => new Set([...portalNavigation(studentOnly() && !state.studentView).matchAll(/data-view="([^"]+)"/g)].map(([, view]) => view));

function studentClassSheet() {
  return `<dialog id="student-class-sheet" class="student-class-sheet" aria-labelledby="student-class-heading">
    <div class="student-class-heading"><h2 id="student-class-heading">Minha turma</h2>
      <button type="button" id="student-class-sheet-close" class="button secondary" data-student-class-close>Fechar</button></div>
    <nav aria-label="Destinos da turma" data-student-class-destinations></nav>
  </dialog>`;
}

function openStudentClassSheet(previousFocus) {
  const dialog = $("#student-class-sheet");
  if (!dialog || dialog.open || !matchMedia("(max-width: 760px)").matches) return;
  const nav = dialog.querySelector("[data-student-class-destinations]");
  nav.append(...$(".student-academic-nav").querySelectorAll("[data-view]"));
  const trigger = $("#student-class-sheet-trigger");
  trigger.focus({ preventScroll: true });
  dialog.showModal();
  trigger.setAttribute("aria-expanded", "true");
  const target = previousFocus === "student-class-sheet-close" ? $("#student-class-sheet-close") :
    [...nav.children].find((button) => button.dataset.view === previousFocus);
  (target || nav.firstElementChild).focus();
}

function mountStudentClassSheet() {
  const dialog = $("#student-class-sheet");
  if (!dialog) return;
  const trigger = $("#student-class-sheet-trigger");
  dialog.addEventListener("close", () => {
    if (!trigger.isConnected || dialog.open) return;
    $(".student-academic-nav").append(...dialog.querySelectorAll("[data-view]"));
    trigger.setAttribute("aria-expanded", "false");
    if (trigger.getClientRects().length) trigger.focus({ preventScroll: true });
    else $(".student-academic-nav .nav-item.active, .student-academic-nav .nav-item")?.focus({ preventScroll: true });
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const first = dialog.querySelector("[data-student-class-close]"), last = [...dialog.querySelectorAll("[data-view]")].at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
}

function refreshPracticeSettings(reviewBank) {
  const ui = practiceHandlers.view();
  const page = $(".practice-page");
  if (ui?.screen === "setup") return updatePracticeSetup(page, ui);
  if (ui?.screen === "quick") {
    const model = practiceHandlers.modeModel();
    return !!model && !model.quickGuard && updateQuickPractice(page, ui.route.certification, model);
  }
  if (ui?.screen === "review" && reviewBank) return updateReviewLimit(page, practiceHandlers.modeModel(), reviewBank);
  return false;
}

// #303 · Um render substitui o conteúdo de #app. Se isso acontece entre o mousedown e o mouseup (ou entre o keydown e o
// keyup de Espaço num botão ou resumo), o navegador não entrega o click e a pessoa precisa repetir a ação. Só os renders
// de fundo, sem opções (volta à janela, sincronização, módulo que chega, relógio), esperam a pressão terminar; rodam uma
// vez logo depois do click, e não rodam se outro render já aconteceu. Renders com opções seguem na hora. O toque e o
// Enter não perdem o click e não são segurados. Uma pressão sem fim conhecido (soltar fora da janela) espera até 1,5 s.
const press = { held: false, deferred: false, timer: 0 };
function holdPress(event) {
  const pointer = event.type === "pointerdown";
  if (pointer ? !event.isPrimary || event.button !== 0 || event.pointerType === "touch" :
    event.key !== " " || event.repeat || !event.target.closest?.("button, summary")) return;
  if (!event.target.closest?.("#app")) return;
  press.held = true;
  clearTimeout(press.timer);
  press.timer = setTimeout(releasePress, 1500);
}
function releasePress() {
  if (!press.held) return;
  press.held = false;
  clearTimeout(press.timer);
  if (press.deferred) setTimeout(() => { if (press.deferred) render(); });
}
document.addEventListener("pointerdown", holdPress, true);
document.addEventListener("keydown", holdPress, true);
for (const type of ["pointerup", "pointercancel", "keyup"]) document.addEventListener(type, releasePress, true);
window.addEventListener("blur", releasePress);

function render(options) {
  if (options === undefined && press.held) { press.deferred = true; return; }
  press.deferred = false;
  if (options?.practiceSettings && state.view === "practice" && refreshPracticeSettings(options.reviewBank)) return;
  syncReadContext();
  guideTabsObserver?.disconnect();
  if (!learningViews.includes(state.view) || (journeyReturnOrigin?.kind === "result" && state.view !== "practice"))
    journeyReturnOrigin = null;
  currentJourneyOrigin();
  if (flashSource && (state.view !== "aws-library" || flashSource.owner !== flashOwner() ||
      flashSource.generation !== sessionGeneration)) flashSource = null;
  dropReturnPoints(returnIdentity());
  if (!state.me) return publicPage();
  if (state.classReport) return renderClassReport();
  const practice = state.view === "practice" ? practiceHandlers.view() : null;
  const flashRoute = activeFlashcardRoute();
  const focusMode = (practice?.screen === "attempt" && practice.model.current && !practice.model.current.completedAt) ||
    (flashRoute && flashcardModule.module?.flashcardFocus(state.me, flashRoute.certification.id, flashRoute.flashcards));
  closePracticeNavigation();
  const focused = document.activeElement;
  const focusId = focused?.id;
  const restoreSheet = $("#student-class-sheet")?.open;
  const compactStudentNav = studentOnly() && !state.studentView && !focusMode;
  const studentLearning = studentOnly() && !state.studentView && learningViews.includes(state.view);
  if (state.view !== "aws-library") libraryMainMenu = false;
  const library = libraryContext(focusMode);
  const navigation = library ? libraryNavigation(library) : portalNavigation(compactStudentNav, flashRoute);
  const drawer = $("#library-navigation");
  // Foco que já saiu da gaveta (o navegador o tira de um item que deixou de ser exibido): vale o último item focado nela.
  const restoreDrawer = drawer?.open && !changedLibraryPath()
    ? drawer.contains(focused) ? drawerFocus(drawer, focused) : drawerLastFocus ?? drawerFocus(drawer, focused) : null;
  drawer?.close("render");
  const selection = focused?.selectionStart;
  const changedView = renderedView !== state.view;
  const previousLearningStatus = !changedView ? $("#learning-sync-status") : null;
  const learningFocus = previousLearningStatus?.contains(focused) ? focused : null;
  // O título focado ao entrar na view é recriado pelo render (ex.: quando a carga termina): o foco passa ao novo título.
  const titleFocused = !changedView && !!focused?.matches("main h1");
  if (changedView) lastFocusSelector = "";
  else if (learningFocus) lastFocusSelector = "";
  else if (focusId) lastFocusSelector = `#${CSS.escape(focusId)}`;
  else if (focused?.matches(".skip-link")) lastFocusSelector = ".skip-link";
  else if (focused?.matches("button")) {
    const attr = ["data-action", "data-view", "data-filter", "data-student-pending", "data-practice-action", "data-flashcard-action"].find((name) => focused.hasAttribute(name));
    if (attr) lastFocusSelector = `button[${attr}="${CSS.escape(focused.getAttribute(attr))}"]`;
    if (attr === "data-practice-action") lastFocusSelector += `[data-practice-value="${CSS.escape(focused.dataset.practiceValue || "")}"]`;
    // #213: o módulo de aprendizado chega depois do de Flashcards e redesenha a tela; Retomar sessão e os modos voltam a ter o foco.
    else if (attr === "data-flashcard-action" && focused.dataset.value) lastFocusSelector += `[data-value="${CSS.escape(focused.dataset.value)}"]`;
    else if (!attr && focused.hasAttribute("data-library-main-menu")) lastFocusSelector = "[data-library-items] [data-library-main-menu]";
  } else if (focused?.matches("[data-library-items] a[data-aws-library-path]"))
    // #164: um render no meio da navegação pelo teclado (a sincronização que responde, por exemplo) devolve o foco ao link.
    lastFocusSelector = `[data-library-items] a[data-aws-library-path="${CSS.escape(focused.dataset.awsLibraryPath)}"]`;
  renderedView = state.view;
  const name =
    state.report?.student?.name?.split(" ")[0] || state.me.email.split("@")[0];
  // A conta no menu é sempre de quem está autenticado, mesmo visualizando um aluno.
  const accountName = state.studentView ? state.me.email.split("@")[0] : name;
  const previousChallenge = $("[data-challenge-root]");
  $("#app").innerHTML =
    `${demo ? `<div class="demo-bar">Demonstração · dados fictícios <button data-action="demo-role">Ver como ${demoRole === "student" ? "instrutor" : "aluno"} ${icon("arrow", 14)}</button><a href="./">Sair da demonstração</a></div>` : ""}
  <a class="skip-link" href="#main-content">Pular para o conteúdo</a><div class="layout${focusMode ? " practice-focus" : ""}${studentLearning ? " student-learning-shell" : ""}${library ? " library-context" : ""}"><aside class="sidebar"><a href="./" class="brand"><img class="brand-logo" src="./logo.png" alt="Escola da Nuvem" width="112" height="112" /></a><div class="workspace-label">PORTAL AWS RE/START</div>
  <label class="cohort-label" for="cohort">${teacher() || admin() ? "Turma selecionada" : "Minha turma"}</label><select id="cohort">${state.cohorts.length ? state.cohorts.map((c) => `<option value="${e(c.code)}" ${c.code === state.code ? "selected" : ""}>${e(c.code)}</option>`).join("") : studentOnly() ? "<option>Sem turma</option>" : "<option>Nenhuma turma vinculada</option>"}</select>
  ${navigation}
  <div class="sidebar-bottom"><div class="support-card">${icon("network", 28)}<strong>Aprender abre caminhos.</strong><p>Cada atividade é mais um passo na sua jornada.</p></div><div class="account"><span class="avatar">${e(accountName.slice(0, 2).toUpperCase())}</span><div><strong>${e(accountName)}</strong><small>${roleLabel()}</small></div><button class="icon-button" data-action="logout" aria-label="Sair da conta">${icon("out")}</button></div></div></aside>
  ${focusMode ? `<dialog id="practice-navigation" class="practice-navigation-dialog" aria-modal="true" aria-labelledby="practice-menu-title"><div class="practice-menu-heading"><h2 id="practice-menu-title">Navegação do portal</h2><button type="button" class="button secondary" data-practice-menu-close>Fechar menu</button></div></dialog>` : ""}
  ${compactStudentNav && !library ? studentClassSheet() : ""}${library ? libraryDrawer() : ""}
  <main class="main" id="main-content" tabindex="-1"><header class="topline">${focusMode ? `<button type="button" class="button secondary" id="practice-menu-toggle" data-practice-menu-open aria-label="Abrir menu de navegação" aria-controls="practice-navigation" aria-expanded="false">${icon("grid", 18)} Menu</button>` : ""}<div class="location-context"><span>${state.view === "access" || state.view === "admin-feedback" ? "Administração do portal" : state.code ? `Turma ${e(state.code)}` : "Minha conta"}${demo ? " · Demonstração" : ""}</span><strong>${e(withoutClass() && ["overview", "activities", "history"].includes(state.view) ? "Acompanhamento acadêmico" : pageLabel())}</strong></div>${sessionContext()}</header>
  ${studentViewBanner()}${learningSession(state.me.userId) && learningViews.includes(state.view) ? learningSyncStatusMarkup() : ""}${content(name, options?.returnOrigin)}<footer class="main-footer"><span>Escola da Nuvem · AWS re/Start</span>${!studentOnly() && !state.studentView && state.view !== "feedback" ? '<button type="button" class="text-link footer-feedback" data-view="feedback">Enviar feedback</button>' : ""}${appearanceControl()}<span>Seu aprendizado, uma semana de cada vez.</span></footer></main></div>`;
  if (state.view === "study-journey") markJourneyFlashcards($("main"));
  studyJourney.syncDom();
  challengeModule.module?.mountChallengePage($("[data-challenge-root]"), options?.flashReturn?.root || options?.challenge || previousChallenge, state.me,
    studyJourneyReturnLabel, studyGuidanceVisible);
  if (state.view === "aws-library") refreshChallengeLinks();
  else refreshStudyJourneyReturnLabels();
  libraryAnimations.module?.unmountDisconnectedAnimations();
  paintLearningStatus(previousLearningStatus);
  fitFeedbackMessages();
  mountPracticeNavigation();
  mountStudentClassSheet();
  mountLibraryDrawer();
  watchTableRegions();
  // Foco que continua na página depois do render (fora de #app, como o aviso) é escolha do usuário: não muda.
  const lost = focused === document.body || !focused?.isConnected;
  if (changedView || titleFocused) {
    const title = $("main h1") || $("main");
    title?.setAttribute("tabindex", "-1");
    title?.focus({ preventScroll: true });
  } else if (learningFocus) {
    if (previousLearningStatus.isConnected) restoreLearningSyncFocus(previousLearningStatus, learningFocus);
  } else if (focusId && document.getElementById(focusId)) {
    const next = document.getElementById(focusId);
    next.focus({ preventScroll: true });
    if (selection != null && ["search", "text"].includes(next.type)) next.setSelectionRange(selection, selection);
  } else if (lastFocusSelector && lost) $(lastFocusSelector)?.focus({ preventScroll: true });
  if (restoreSheet && !changedView) openStudentClassSheet(focused?.dataset.view || focusId);
  if (restoreDrawer && !changedView) {
    openLibraryDrawer(restoreDrawer);
    // Um render durante a passagem ao desktop fecha a gaveta, que não volta sem o botão móvel: o foco segue como no
    // fechamento por largura (CI #349: a gaveta foi substituída pelo render e o foco ficou no corpo da página).
    if (!$("#library-navigation")?.open) focusSidebarFromDrawer(restoreDrawer);
  }
  libraryDrawerPath = library ? awsLibraryPath(location.search) : null;
  if (state.studentView) persistStudentView();
  saveContext();
  shellObserver?.disconnect();
  shellObserver?.observe($(".sidebar nav"));
  syncShell();
  // O título recém-focado continua inteiro visível: acima da barra inferior, quando fixa (UX-3), ou da janela, com o menu
  // no fluxo (o destino extra pode levar o menu ao fluxo com texto ampliado).
  if ((changedView || titleFocused) && matchMedia("(max-width: 760px)").matches) {
    const title = $("main h1"), bar = $(".sidebar nav");
    const limit = bar && getComputedStyle(bar).position === "fixed" ? bar.getBoundingClientRect().top : innerHeight;
    if (title && title.getBoundingClientRect().bottom > limit) title.scrollIntoView({ block: "nearest" });
  }
  messageObserver?.disconnect();
  const messages = $(".student-feedback #my-feedback-heading");
  if (messages) messageObserver?.observe(messages);
  const guide = $(".cg-tabs");
  if (guide) guideTabsObserver?.observe(guide);
  syncGuideTabs();
  revealLibraryFragment();
}

// Sem sessão: a landing, e nela a confirmação de cadastro. Fechada, o botão que abre o fluxo fica logo depois de
// "Primeiro acesso?" (só com região e cliente do Cognito na configuração); aberta, a etapa ocupa a coluna de texto, e
// cabeçalho, arte e rodapé continuam os da landing.
function publicPage() {
  syncReadContext();
  guideTabsObserver?.disconnect();
  libraryAnimations.module?.closeAllAnimations();
  const s = state.signupConfirmation;
  const focused = document.activeElement, focusId = focused?.id;
  const oldCodeField = $("#signup-code"), typed = oldCodeField?.value, caret = oldCodeField?.selectionStart;
  // Intervalo de reenvio: um único timer redesenha quando ele acaba; todo render o cancela e, se ainda falta, refaz.
  const wait = s.step === signupConfirmationHandlers.SIGNUP_STEPS.CODE ? Math.max(0, s.resendAvailableAt - Date.now()) : 0;
  clearTimeout(resendTimer);
  if (wait) resendTimer = setTimeout(render, wait);
  if (!s.step || !$(".welcome-grid > section")) {
    landing();
    watchTableRegions();
  }
  if (s.step) $(".welcome-grid > section").innerHTML = signupConfirmationPage(wait);
  else if (config.region && config.userPoolClientId) $(".first-access")?.insertAdjacentHTML("afterend", signupConfirmationEntry());
  // O código digitado e ainda não enviado continua no campo; o envio o limpa antes de confirmar.
  const field = $("#signup-code");
  if (field && typed) field.value = typed;
  // Etapa nova: foco no título (ao fechar, no botão que abre o fluxo). Mesma etapa: o foco volta ao mesmo controle ou,
  // se ele ficou desabilitado pelo envio, ao campo da etapa. Foco fora da coluna redesenhada não muda.
  const changedStep = s.step !== shownSignupStep;
  shownSignupStep = s.step;
  if (changedStep) (s.step ? $("#signup-title") : $('[data-action="signup-confirmation-start"]'))?.focus();
  else if (focusId && !focused.isConnected) {
    const next = document.getElementById(focusId);
    (next && !next.disabled ? next : $("#signup-code, #signup-email"))?.focus({ preventScroll: true });
    if (field && document.activeElement === field && caret != null) field.setSelectionRange(caret, caret);
  }
}

// Aluno: Feedback no menu. Instrutor e admin: link discreto no rodapé (o menu deles já é longo).
function studentOnly() {
  return !!state.me && !state.me.roles.some((r) => r === "admin" || r === "instructor");
}

// Feedback do aluno (Expansão 3 e consolidação): o que só a tela mostra fica aqui, fora do state.js, sempre preso ao
// rascunho ou à lista a que se refere. Um rascunho novo (outro usuário: resetForUser; envio concluído) ou uma lista nova
// (outro usuário, outra turma ou outra tela: invalidateReads, C7.4) começa sem nada, sem precisar apagar o anterior.
// - feedbackChecked: o rascunho conferido; os problemas de validação aparecem junto dos campos.
// - feedbackFailure: o envio que falhou ({ draft, message, unsure }), até a próxima tentativa ou a saída da tela.
// - feedbackPicked: o resultado da última escolha de imagens ({ owner, target, refused, attached }): os arquivos recusados
//   e, no feedback já enviado, se a imagem foi anexada; owner é o rascunho (formulário) ou a lista (feedback já enviado).
// - feedbackOpen: as mensagens abertas em "Meus feedbacks" (lista → ids). Pelo id, não pela posição: "Carregar mais" e a
//   recarga depois de um envio mantêm cada uma aberta no feedback certo.
// O problema de um campo some assim que ele fica válido, sem redesenhar a tela (foco e cursor ficam onde estão).
let feedbackChecked = null, feedbackFailure = null, feedbackPicked = null;
const feedbackOpen = new WeakMap();
function openMessages() {
  if (!feedbackOpen.has(state.myFeedback)) feedbackOpen.set(state.myFeedback, new Set());
  return feedbackOpen.get(state.myFeedback);
}
function feedbackView() {
  const draft = state.feedbackDraft, picked = feedbackPicked;
  return {
    showProblems: feedbackChecked === draft,
    failure: feedbackFailure?.draft === draft ? feedbackFailure : null,
    picked: picked && picked.owner === (picked.target === "form" ? draft : state.myFeedback) ? picked : null,
    open: openMessages(),
  };
}
function settleFeedbackProblem(key) {
  const id = `fb-${key}-error`, error = document.getElementById(id);
  if (!error || feedbackProblems(state.feedbackDraft)[key]) return;
  error.remove();
  for (const field of document.querySelectorAll(`[aria-describedby~="${id}"]`)) {
    field.removeAttribute("aria-invalid");
    field.setAttribute("aria-describedby", field.getAttribute("aria-describedby").replace(` ${id}`, ""));
  }
}

// Aluno: com problemas, nada é enviado; eles aparecem todos junto dos campos e o foco vai ao primeiro (o handler
// valida de novo antes de enviar). O resultado fica no formulário, sem aviso temporário: a confirmação (ou "já tinha sido
// enviado"), a falha parcial das imagens ou o motivo de um envio que falhou, que fica junto do botão até a próxima
// tentativa. O foco não se perde: vai a esse resultado (ou ao "Tentar novamente" das imagens). Instrutor e admin: como antes.
async function submitFeedback() {
  if (!studentOnly()) return feedbackHandlers.submit();
  const draft = state.feedbackDraft;
  const problems = Object.keys(feedbackProblems(draft));
  if (problems.length) {
    feedbackChecked = draft;
    render();
    return $(problems[0] === "type" ? '[name="fb-type"]' : `#fb-${problems[0]}`)?.focus();
  }
  // Arquivos recusados antes desta tentativa deixam de valer. O motivo de uma falha anterior some durante o envio e é
  // trocado pelo resultado: outra falha, ou um rascunho novo (envio concluído).
  if (feedbackPicked?.target === "form") feedbackPicked = null;
  ownFocus();
  try {
    await feedbackHandlers.submit(true);
  } catch (err) {
    // Sessão encerrada durante o envio (expirada antes de sair, ou 401): a tela já é a entrada pública, e o aviso do portal
    // diz o motivo (busy), como antes do piloto. Sem isso o erro ficava preso ao rascunho, fora da vista, e nada era dito.
    if (!state.me) throw err;
    // Preso ao rascunho que saiu: se outra pessoa entrou na aba durante o envio, o de B é outro e o erro de A não aparece.
    feedbackFailure = { draft, ...sendFailure(err) };
    render();
  } finally {
    showResult("#fb-sent", ".fb-partial .button", "#fb-send-error", '#feedback-form [type="submit"]');
  }
}
// Ações do aluno no Feedback que decidem o foco no fim (envio, imagens, mensagem): o foco que um render perder no caminho
// fica perdido até lá, em vez de voltar ao último controle com nome de um render anterior (um campo, outro botão), longe
// da ação. O foco que a pessoa levar a outro lugar continua sendo respeitado.
function ownFocus() {
  lastFocusSelector = "";
}
// O foco perdido pelo render vai ao resultado, que fica à vista (o recuo de rolagem da raiz desconta a barra inferior);
// foco que a pessoa levou a outro lugar fica onde está, sem rolar a tela.
function showResult(...selectors) {
  restoreFocus(...selectors);
  const active = document.activeElement;
  if (!active?.closest(".student-feedback") || !selectors.some((selector) => active.matches(selector))) return;
  // C3: "nearest" não rola quando o resultado já passa das duas bordas da área visível (texto ampliado, fonte mais larga) e
  // deixava o começo dele fora da tela; mais alto que a área, ele é alinhado pelo começo.
  const room = innerHeight - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0);
  active.scrollIntoView({ block: active.getBoundingClientRect().height > room ? "start" : "nearest" });
}
// Sem resposta (rede, tempo esgotado) ou com erro do servidor (5xx), o feedback pode ter entrado; com 4xx (409, 429, 403…)
// ou antes de sair (sessão expirada), não. A mensagem do servidor já diz o que fazer.
const sendFailure = (err) => err.network
  ? { message: "A conexão com o portal falhou.", unsure: true }
  : { message: err.message || "Não foi possível completar a solicitação.", unsure: err.status >= 500 };

// Aluno: arquivos recusados ficam junto de onde a pessoa os escolheu (formulário ou feedback já enviado) até a próxima
// escolha ou envio, e recebem o foco; sem recusa, o foco volta ao botão de adicionar (no formulário com 3 imagens, ao
// Remover da última; no feedback já enviado, ao botão, que aponta para "Imagem anexada"). O handler troca o registro do
// envio pelo item a cada tentativa e o deixa sem mensagem quando dá certo. Instrutor e admin seguem direto para o handler.
async function pickFeedbackImages(target, files) {
  const form = target === "form", owner = form ? state.feedbackDraft : state.myFeedback, before = state.feedbackCardUpload[target];
  feedbackPicked = null;
  ownFocus();
  const refused = await feedbackHandlers.addPickedImages(target, files, true);
  const card = form ? null : state.feedbackCardUpload[target];
  const attached = !!card && card !== before && !card.busy && !card.message;
  if (refused || attached) feedbackPicked = { owner, target, refused, attached };
  render();
  const button = `[data-fb-pick="${CSS.escape(target)}"]:not(:disabled)`;
  if (form) showResult("#fb-files-error", button, ".fb-files > li:last-child .fb-remove");
  else showResult(`#fb-card-error-${CSS.escape(target)}`, button, `#fb-card-progress-${CSS.escape(target)}`);
}

// Feedback do aluno: mensagem com mais de 4 linhas na largura atual fica com as 3 primeiras até a pessoa abrir; com até 4,
// aparece inteira e sem botão. Medido logo depois de cada render (antes de devolver o foco, que pode ser o próprio botão) e
// quando a coluna muda de largura ou o texto de tamanho: o título "Meus feedbacks" acompanha as duas coisas e não muda com
// as mensagens (observar a lista faria a medida disparar a si mesma). Só lê alturas e marca a classe e o hidden do botão.
const MESSAGE_LINES = 4;
const messageObserver = typeof ResizeObserver === "function" ? new ResizeObserver(() => fitFeedbackMessages()) : null;
function fitFeedbackMessages() {
  const texts = [...document.querySelectorAll(".student-feedback .fb-entry-text")];
  const long = texts.map((text) => text.scrollHeight > (MESSAGE_LINES + 0.5) * parseFloat(getComputedStyle(text).lineHeight));
  texts.forEach((text, index) => {
    text.classList.toggle("is-long", long[index]);
    const toggle = text.parentElement.querySelector(".fb-message-toggle");
    if (toggle) toggle.hidden = !long[index];
  });
}

function onboarding(name) {
  const prepares = studentOnly() && !state.studentView;
  const instructorRequest = state.me.instructorCandidate ? `<p>É instrutor? Solicite seu acesso e aguarde o vínculo com a turma.</p><button class="button secondary" data-action="request" ${state.me.request ? "disabled" : ""}>${state.me.request ? "Solicitação enviada ao administrador" : "Solicitar acesso de instrutor"}</button>` : "";
  // #230: sem turma vinculada, a conta de aluno começa pela preparação, que já está disponível. O acompanhamento
  // acadêmico vira um bloco secundário que explica o vínculo, sem o tom de erro da ausência de notas.
  if (prepares) return `${heading("PREPARAÇÃO CLF-C02", `Olá, ${e(name)}.`,
    "Sua preparação para o Cloud Practitioner já está disponível.",
    `<div class="study-onboarding-actions">
      <button type="button" class="button primary" data-view="study-journey">Começar minha preparação</button>
      <a class="button secondary" href="${e(awsLibraryHref(awsLibraryLegacyHome))}" data-aws-library-path="${e(awsLibraryLegacyHome)}">Explorar a Biblioteca AWS</a>
    </div>`)}
    <section class="panel onboarding onboarding-academic" aria-labelledby="onboarding-academic-title">
      <h2 id="onboarding-academic-title">Acompanhamento acadêmico</h2>
      <p>Notas, atividades e histórico aparecem aqui quando a conta está vinculada a uma turma da Escola da Nuvem.</p>
      <p>Você entrou com <strong>${e(state.me.email)}</strong>. Se você é aluno de uma turma, o vínculo usa o mesmo e-mail do Canvas e aparece depois da primeira publicação de notas pelo instrutor.</p>
      <div class="form-footer">
        <button class="button secondary" data-action="retry-boot">Verificar novamente</button>
        <button class="button secondary" data-action="switch-account">Entrar com outra conta</button>
      </div>
      ${instructorRequest}
    </section>`;
  return `${heading("PRIMEIRO ACESSO", `Olá, ${e(name)}.`, "Sua conta está confirmada. Vamos localizar sua turma.")}
    <section class="panel onboarding">
      <h2>Ainda não encontramos notas para esta conta</h2>
      <p>Você entrou com <strong>${e(state.me.email)}</strong>.</p>
      <ol><li>Confira se este é o mesmo e-mail cadastrado no Canvas.</li><li>Se estiver correto, peça ao instrutor para conferir sua matrícula e a primeira publicação de notas.</li><li>Uma conta confirmada não cria automaticamente uma matrícula.</li></ol>
      <div class="form-footer">
        <button class="button primary" data-action="retry-boot">Verificar novamente</button>
        <button class="button secondary" data-action="switch-account">Entrar com outra conta</button>
      </div>
      ${instructorRequest}
    </section>`;
}

function content(name, returnOrigin) {
  // Informação geral autenticada: não depende da matrícula, de notas ou de uma consulta acadêmica bem-sucedida.
  if (state.view === "course-guide") return courseGuidePage();
  if (state.view === "practice" && !state.studentView) {
    const ui = practiceHandlers.view();
    const attempt = pendingLearningAttempt(ui);
    if (attempt) loadLibraryModule(learningModule);
    const modes = practiceHandlers.modeModel();
    const blocked = modes?.errorReview?.guidance === "exam";
    if (blocked || (journeyReturnOrigin?.kind === "result" && !journeyOriginForResult(ui))) journeyReturnOrigin = null;
    const returnToJourney = !blocked && Boolean(journeyOriginForResult(ui) || journeyOriginForTrainingResult(ui));
    return practicePage(ui, learningModule.module, modes, returnToJourney);
  }
  if (state.view === "study-journey" && !state.studentView) return studyJourney.content(returnOrigin);
  if (state.view === "aws-library" && !state.studentView) {
    const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
    const discovery = libraryDiscoveryRoute(route);
    const flashcardPage = route.flashcards !== undefined ? flashcardModule.module?.renderFlashcards(
      route.certification, route.flashcards, state.me, () => flashcardMistakes(route.certification.id),
      studyJourney.flashcardSummaryRecommendations,
      { source: currentFlashSource(), fromJourney: Boolean(studyJourneyReturnOrigin()), journeyLabel: studyJourneyReturnLabel },
    ) : undefined;
    return awsLibraryPage({
      ...route, ...libraryFilters, flashcardPage, flashcardError: flashcardModule.error, flashcardLinks: flashcardLinks.module,
      study: libraryStudy.module, studyError: libraryStudy.error,
      comparator: libraryComparator.module, comparisonError: libraryComparator.error, learning: learningModule.module,
      visuals: libraryVisuals.module, visualsPending: !libraryVisuals.module && !libraryVisuals.error,
      discovery: discovery ? libraryDiscovery : null,
      catalogOptions: discovery ? libraryCatalogOptions(route) : null,
      challengeModule: challengeModule.module, challengeError: challengeModule.error, challengeAccount: state.me,
      challengeHintsVisible: route.challenge || route.foundation ? challengeGuidanceVisible(route.certification, route.foundation) : true,
      showChallengeLinks: showChallengeLinks(route),
    });
  }
  if (state.bootError) return errorPanel(state.bootError, "retry-boot");
  if (state.view === "feedback" && !state.studentView) return feedbackPage(feedbackView());
  if (state.view === "admin-feedback" && admin() && !state.studentView) return adminFeedbackPage(adminFeedbackView());
  if (state.view === "access" && admin() && !state.studentView) return accessPage(accessView());
  if (!state.code) return onboarding(name);
  if (state.view === "reminders" && teacher()) return senderPage(senderView());
  if (state.view === "import" && teacher()) return importPage(importView());
  if (state.view === "student-pending" && teacher()) return pendingPage();
  if (state.view === "reminders-batch" && teacher()) return batchPage(batchView());
  if (state.view === "activity-overview" && teacher()) return activityOverviewPage();
  // Telas do aluno no piloto visual (painel, Minhas atividades e Meu histórico): carregamento, erro e ausência de notas
  // usam a composição da própria tela (.student-home, .student-activities ou .student-history), com os mesmos textos e
  // papéis.
  const studentHome = state.view === "overview" && !teacher();
  const studentActivities = state.view === "activities" && !teacher();
  const studentHistory = state.view === "history" && !teacher();
  // Painel do instrutor (Expansão 4) e Publicações da turma (Expansão 5): carregamento e erro na composição da tela, o
  // erro com o título.
  const teacherHome = state.view === "overview" && teacher();
  const teacherPublications = state.view === "history" && teacher();
  const studentState = (html, titled) => (teacherPublications ? teacherPublicationsState(html, titled) : studentHome ? studentHomeState(html) : studentActivities ? studentActivitiesState(html, titled)
    : studentHistory ? studentHistoryState(html, titled) : teacherHome ? teacherHomeState(html, titled) : html);
  // No erro, Minhas atividades (3.3) e Meu histórico (Expansão 2) mantêm o título da tela; o painel e as outras telas
  // ficam como estavam.
  if (state.reportError) return studentState(errorPanel(state.reportError, "refresh-report"), true);
  if (!state.report)
    return studentHome ? studentLoading() : studentState('<section class="panel empty" role="status">Carregando sua turma…</section>');
  if (state.view === "history") return historyPage(publicationsView());
  if (teacher()) return teacherPage();
  if (!state.report.student) return studentState('<section class="panel empty">Ainda não há notas publicadas para sua conta.</section>');
  return state.view === "activities" ? activitiesPage() : studentPage(name);
}

// Sessão do portal (C1): a geração muda quando quem está na aba muda (outro userId no /me) ou quando a sessão expira (401).
// A restauração guarda a geração em que começou; a resposta que chega em outra — outra pessoa, ou a mesma pessoa
// numa sessão nova (A → B → A: o e-mail sozinho não distinguiria) — não aparece, não avisa, não dispara pedido e não desfaz
// o andamento de quem está na aba. O pedido pode ter sido concluído no servidor; quem está na aba vê a versão em vigor ao
// consultar. Sair navega para o logout: a página, com as respostas pendentes, acaba ali.
let sessionGeneration = 0;
let journeyReturnOrigin = null;
const personOf = (me) => (me ? String(me.userId || me.email || "") : "");

// Publicações da turma (Expansão 5): a restauração é a de antes — confirm(), o pedido com expectedCurrent (409 se a turma
// mudou) e boot() depois da resposta —, com a pergunta dizendo qual publicação e a consequência. O andamento fica preso à
// turma (todos os Restaurar dela parados, mesmo que a tela seja redesenhada: um segundo clique restaurava outra
// publicação); o erro e o resultado, ao relatório em que aconteceram, na própria tela e com o foco. O sucesso só aparece
// depois da resposta do servidor. Se a pessoa saiu da tela ou da turma, o resultado vai para o aviso do portal, como antes
// (com a turma, quando ela é outra).
// C1: o andamento, o erro e o resultado também ficam presos à sessão em que a restauração começou (D03); fora da tela, a
// dúvida (rede, 5xx) é dita como dúvida, com a turma de origem e a consulta segura, nunca como "não foi restaurada" (D04).
// C2: a dúvida (rede, 5xx, resposta perdida) fica guardada por turma, em memória e só para a sessão que restaurou, e aparece em
// Publicações da turma de origem — na publicação que se tentou restaurar, com o texto e a consulta da E5 — até a consulta
// feita ali trazer o relatório, outra restauração da turma começar ou a sessão mudar; navegar não a encerra. Longe dali, o
// aviso do portal é curto (a operação, a turma, a dúvida e onde ver) e já anuncia; por isso ela aparece em Publicações sem se
// anunciar de novo. Vista na hora (Publicações da turma, ou o mesmo relatório, como na E5), é um alerta, sem aviso.
// PR #3: o andamento e o resultado ficam guardados por turma. Numa variável só, a restauração de outra turma tomava o lugar
// da desta: a trava "Restaurando…" sumia e um segundo Restaurar saía. A recusa (nada mudou) não fica guardada como a
// dúvida: fora de Publicações (no Painel, mesmo da turma e do relatório) vai ao aviso do portal, como o sucesso.
const restoreOutcomes = new Map();
const restoreDoubts = new Map();
function publicationsView() {
  const o = restoreOutcomes.get(state.code);
  if (o && o.session === sessionGeneration) {
    if (o.kind === "restoring") return { restoring: o.publicationId };
    if (o.report === state.report) return { [o.kind]: o };
  }
  const doubt = restoreDoubts.get(state.code);
  return doubt?.session === sessionGeneration ? { error: doubt } : {};
}
async function restorePublication(publicationId) {
  const code = state.code, report = state.report, session = sessionGeneration;
  const running = restoreOutcomes.get(code);
  if (running?.kind === "restoring" && running.session === session) return;
  if (!confirm(restoreQuestion(publicationId))) return;
  restoreDoubts.delete(code);
  const mine = { code, publicationId, kind: "restoring", session };
  restoreOutcomes.set(code, mine);
  // Só a própria restauração troca ou apaga o que está guardado para a turma.
  const settle = (next) => {
    if (restoreOutcomes.get(code) !== mine) return;
    if (next) restoreOutcomes.set(code, next);
    else restoreOutcomes.delete(code);
  };
  ownFocus();
  render();
  restoreFocus("#tpub-restore-status");
  const gone = () => {
    if (session === sessionGeneration) return false;
    settle(null);
    return true;
  };
  try {
    await api.cohorts.restore(code, { publicationId, expectedCurrent: report.publication.id });
  } catch (err) {
    if (gone()) return;
    const sameReport = restoreOutcomes.get(code) === mine && state.code === code && state.report === report;
    const failure = restoreError(err);
    if (failure.unsure) {
      const watching = sameReport || (state.code === code && state.view === "history");
      settle(null);
      restoreDoubts.set(code, { session, publicationId, ...failure, quiet: !watching });
      if (state.me) render();
      if (!watching) throw new Error(unsureRestore(code));
      return;
    }
    const here = sameReport && state.view === "history";
    settle(here ? { code, report, publicationId, kind: "error", session, ...failure } : null);
    // O erro tem o mesmo id do andamento: o render devolve o foco a ele (foco que a pessoa levou a outro lugar fica).
    if (state.me) render();
    if (!here) throw new Error(`A publicação${state.code === code ? "" : ` da ${code}`} não foi restaurada. ${err.message || ""}`.trim());
    return;
  }
  if (gone()) return;
  await boot();
  if (gone()) return;
  const here = state.code === code && state.view === "history" && state.report?.publication?.id === publicationId;
  settle(here ? { code, report: state.report, publicationId, kind: "restored", session } : null);
  // O resultado também tem o id do andamento, que a recarga manteve com o foco na publicação restaurada.
  if (state.me) render();
  if (!here || restoreOutcomes.get(code)?.kind !== "restored") notice(state.code === code ? "Publicação restaurada." : `Publicação da ${code} restaurada.`);
}
// Sem resposta (rede) ou com erro do servidor (5xx), a restauração pode ter acontecido; com 4xx (409, 403, 404) ou antes de
// sair (sessão expirada), não. A mensagem do servidor é a de sempre.
const restoreError = (err) => err.network || err.status >= 500
  ? { unsure: true, message: err.network ? "A conexão com o portal falhou." : err.message || "Não foi possível concluir a operação." }
  : { message: err.message || "Não foi possível concluir a operação.", conflict: err.status === 409 };
const unsureRestore = (code) => `Não foi possível confirmar a restauração da turma ${code}. Ela pode ter sido concluída: veja Publicações.`;
// Atualizar notas (Expansão 6): conferir, trocar o arquivo e publicar são as operações do handler, com as mesmas chamadas e
// a mesma confirmação; a publicação leva ao painel e avisa, como antes. Durante a publicação, tudo da turma fica parado
// (arquivo, seleção, conferência, confirmação dos removidos e Publicar), mesmo que a tela seja redesenhada: antes, um arquivo
// escolhido nesse meio era descartado sem aviso e "Atualizar prévia" reabilitava Publicar com outro rascunho. Andamento e erro
// ficam na tela, junto da ação e com o foco. O erro fica na turma em que aconteceu até a pessoa trocar o arquivo, conferir de
// novo ou confirmar outra publicação (cancelar a pergunta não muda nada) e sai com os rascunhos quando outra pessoa entra na
// aba (boot). Fora da tela (outra tela ou outra turma), o aviso do portal, como antes, com a turma quando ela é outra; de outra
// pessoa que entrou na aba, nada. shownUnfilled: prévias com as atividades sem notas preenchidas à vista.
const publishing = new Set();
let importFailure = null;
const shownUnfilled = new WeakSet();
function importView() {
  const f = importFailure;
  return { publishing: publishing.has(state.code), showUnfilled: !!state.preview && shownUnfilled.has(state.preview),
    failure: f && f.code === state.code ? f : null };
}
// Sem resposta (rede) ou com erro do servidor (5xx), a publicação pode ter acontecido (unsure); com 4xx, não — o 409 (a turma
// mudou ou a prévia já foi publicada, inclusive por uma tentativa anterior cuja resposta se perdeu) não diz "não foi publicada".
// A mensagem é a do servidor ou a do handler, e a falha de rede ganha texto em português. Sessão encerrada: o aviso de sempre.
function importFailed(step, err, code, owner, detail = {}) {
  if (!state.me) throw err;
  if (state.me.email !== owner) return;
  const unsure = !!err.network || err.status >= 500;
  const message = err.network ? `A conexão com o portal falhou.${step === "check" ? " Tente de novo." : ""}` : err.message || "Não foi possível concluir a operação.";
  if (state.code !== code || state.view !== "import") {
    const where = state.code === code ? "" : ` da ${code}`;
    throw new Error(step === "check" ? `O arquivo${where} não foi conferido. ${message}`
      : unsure ? `Não foi possível confirmar a publicação${where}. ${message} Ela pode ter sido concluída: consulte as publicações da turma antes de publicar de novo.`
      : err.status === 409 ? `A prévia${where} não pode ser publicada. ${message}` : `A atualização${where} não foi publicada. ${message}`);
  }
  importFailure = { owner, code, report: state.report, step, unsure, conflict: err.status === 409, message, ...detail };
  render();
  restoreFocus(step === "publish" ? "#timp-publish-status" : "#timp-check-status");
}
async function pickCsv(file) {
  const code = state.code, owner = state.me?.email;
  if (importFailure?.code === code) importFailure = null;
  try {
    await importHandlers.selectCsv(file);
  } catch (err) {
    importFailed("check", err, code, owner, { kind: "file", file: file?.name || "" });
  }
}
// O andamento aparece já no render que o handler faz ao começar; o foco vai a ele e, no fim, à prévia (ou ao erro).
async function checkImport() {
  const code = state.code, owner = state.me?.email, shown = !!state.preview && shownUnfilled.has(state.preview);
  if (importFailure?.code === code) importFailure = null;
  ownFocus();
  const checking = importHandlers.previewImport();
  restoreFocus("#timp-check-status");
  try {
    await checking;
  } catch (err) {
    const kind = err.status === 400 || err.status === 413 ? "file" : err.status || err.network ? "other" : state.filename ? "empty" : "missing";
    return importFailed("check", err, code, owner, { kind, file: state.filename });
  }
  if (state.code !== code || state.view !== "import" || !state.preview) return;
  // A prévia nova continua com as atividades sem notas à vista, se estavam.
  if (shown && !shownUnfilled.has(state.preview)) {
    shownUnfilled.add(state.preview);
    render();
  }
  restoreFocus("#timp-review-title");
}
async function publishImport() {
  const code = state.code, owner = state.me?.email;
  if (publishing.has(code)) return;
  let published, failure;
  try {
    published = await importHandlers.publish(() => {
      if (importFailure?.code === code) importFailure = null;
      publishing.add(code);
      ownFocus();
      render();
      restoreFocus("#timp-publish-status");
    });
  } catch (err) {
    failure = err;
  }
  // Fim do andamento: a turma volta a ficar livre (com o erro, se houver, logo abaixo).
  if (publishing.delete(code) && !published && state.me && state.code === code && state.view === "import") render();
  if (failure) return importFailed("publish", failure, code, owner);
  if (!published) return;
  state.view = "overview";
  await boot();
  notice("Atualização publicada. Os alunos já podem consultar.");
}

// Lembretes (Expansão 7): consultar e verificar o remetente, consultar os destinatários e enviar o lote são as operações do
// handler, com as mesmas chamadas, a mesma confirmação e as mesmas guardas (C7.3 e C7.4); aqui fica só o que a pessoa vê. O
// andamento e o resultado ficam na própria tela, com o foco. O andamento da verificação fica preso à pessoa e à turma; o erro,
// à consulta do remetente que estava na tela. O envio fica preso à prévia do lote em que começou: durante ele, Enviar fica
// parado mesmo que a tela seja redesenhada, e uma prévia nova (consultar de novo, outro lote, outra turma ou outra pessoa)
// começa sem nada. A resposta que chega com outra prévia ou outra tela não redesenha nem avisa (o handler a descarta).
let senderVerifying = null;
let senderFailure = null;
const batchSending = new Set();
let batchFailure = null;
function senderView() {
  return { verifying: senderVerifying?.owner === state.me?.email && senderVerifying.code === state.code,
    failure: senderFailure?.sender === state.sender ? senderFailure : null };
}
function batchView() {
  const p = state.batchPreview;
  return { sending: batchSending.has(p), failure: batchFailure?.preview === p ? batchFailure : null };
}
// Fechamento da Expansão 7: o resultado da verificação e do envio recebe o foco que o render tirou do andamento (o foco vai ao
// <body> quando o andamento sai da tela, ou fica nele enquanto ele está à vista); se a pessoa levou o foco a outro lugar (um
// controle, ou o <main> num clique na página), ele fica lá, e só então o aviso temporário do handler anuncia a resposta. Com o
// foco no resultado, o aviso repetiria a tela.
const focusElsewhere = (progress) => () => document.activeElement !== document.body && !document.activeElement.matches(progress);
// A consulta começa redesenhando a tela (andamento): o foco vai a ele e, no fim, à situação (ou ao erro).
async function refreshReminderSender() {
  ownFocus();
  const loading = remindersHandlers.loadSender();
  restoreFocus("#trem-sender-loading");
  await loading;
  if (state.view === "reminders") restoreFocus("#trem-sender-status", ".teacher-reminders > .panel[role=alert] .button");
}
// Erros da verificação e do envio: sem resposta ou com 5xx, o pedido pode ter chegado (unsure); com 4xx, não. A mesma regra e
// as mesmas mensagens da restauração (restoreError).
async function verifyReminderSender() {
  const owner = state.me?.email, code = state.code, mine = { owner, code };
  senderVerifying = mine;
  ownFocus();
  render();
  restoreFocus("#trem-verify-status");
  let failure = null;
  try {
    await remindersHandlers.verifySender(focusElsewhere("#trem-verify-status"));
  } catch (err) {
    failure = err;
  }
  if (senderVerifying === mine) senderVerifying = null;
  // Outra pessoa (ou sessão encerrada), outra turma ou outra tela: nada muda (o handler já descarta a resposta).
  if (state.me?.email !== owner || state.code !== code || state.view !== "reminders") return;
  if (failure) senderFailure = { sender: state.sender, ...restoreError(failure) };
  // O erro tem o id do andamento (o render devolve o foco a ele); a situação nova recebe o foco perdido.
  render();
  restoreFocus("#trem-sender-status");
}
async function recheckReminderBatch() {
  ownFocus();
  const loading = remindersHandlers.loadBatchPreview();
  restoreFocus("#trem-batch-loading");
  await loading;
  if (state.view === "reminders-batch") restoreFocus("#trem-summary-title", ".teacher-reminders > .panel[role=alert] .button");
}
async function sendReminderBatch() {
  const preview = state.batchPreview;
  let started = false, failure = null;
  try {
    await remindersHandlers.sendBatch(() => {
      started = true;
      if (batchFailure?.preview === preview) batchFailure = null;
      batchSending.add(preview);
      ownFocus();
      render();
      restoreFocus("#trem-send-status");
    }, focusElsewhere("#trem-send-status"));
  } catch (err) {
    failure = err;
  }
  batchSending.delete(preview);
  // Sessão encerrada: o aviso de sempre.
  if (failure && !state.me) throw failure;
  if (!started || state.view !== "reminders-batch" || state.batchPreview !== preview) return;
  if (failure) batchFailure = { preview, ...restoreError(failure) };
  // O erro tem o id do andamento (o render devolve o foco a ele); o resultado recebe o foco perdido.
  render();
  if (!failure) restoreFocus("#trem-result-title");
}

async function loadReport() {
  syncReadContext();
  const code = state.code, owner = state.me;
  const request = ++reportRequest;
  const viewing = state.studentView;
  state.report = null;
  state.reportError = "";
  render();
  try {
    if (code) {
      // Visualização como aluno: o servidor confere admin, turma e matrícula a cada abertura.
      const report = viewing
        ? await api.cohorts.studentView(code, { studentId: viewing.studentId })
        : await api.cohorts.report(code);
      if (state.code !== code || request !== reportRequest || state.me !== owner || state.studentView !== viewing) return;
      if (viewing) viewing.name = report.viewAs?.name || "";
      state.report = report;
    }
  } catch (err) {
    if (state.code !== code || request !== reportRequest || state.me !== owner || state.studentView !== viewing) return;
    if (viewing && state.me) {
      await exitStudentView(`Não foi possível visualizar este aluno: ${err.message || "tente novamente."}`);
      return;
    }
    state.reportError = err.message || "Confira sua conexão e tente novamente.";
  }
  if (state.me && request === reportRequest) render();
}

// Participação na turma (C7.2.4), pelo detalhe do aluno. O estado esperado é o que a tela mostra (participationStatus da
// prévia; ausência = ativo) e o servidor recusa com 409 se outra pessoa mudou antes. Depois de mudar, ou de descobrir
// que mudou (409) ou que o aluno saiu da publicação (404), detalhe e relatório são recarregados: a tela segue o
// servidor, sem atualização otimista e sem nova tentativa automática.
async function setParticipation(status) {
  const code = state.code, p = state.pendingPreview;
  const expectedStatus = isWithdrawn(p) ? "WITHDRAWN" : "ACTIVE";
  if (!p || status === expectedStatus) return;
  const { id, name } = p.student;
  if (!confirm(status === "WITHDRAWN"
    ? `Marcar ${name} como desistente?\n\nO aluno deixará de participar das métricas e dos lembretes da turma. Os dados e notas do Canvas não serão removidos.`
    : `Reativar ${name}?\n\nO aluno voltará a participar das métricas e poderá receber lembretes. Nada é alterado no Canvas.`)) return;
  try {
    await api.cohorts.setParticipation(code, { canvasId: id, status, expectedStatus });
  } catch (err) {
    if (err.network) throw new Error("Não foi possível confirmar a alteração. Confira sua conexão e tente de novo.");
    if (err.status !== 409 && err.status !== 404) throw err;
    await reloadParticipation(code, id);
    throw err.status === 409 ? new Error("A participação deste aluno foi alterada por outra pessoa. Os dados foram atualizados.") : err;
  }
  await reloadParticipation(code, id);
  notice(status === "WITHDRAWN" ? "Aluno marcado como desistente." : "Aluno reativado.");
}

// Detalhe primeiro (some o botão antigo enquanto recarrega), depois o relatório; o foco vai para o título da participação.
// Um erro ao recarregar o detalhe aparece no próprio detalhe, com "Tentar novamente".
async function reloadParticipation(code, studentId) {
  if (state.code !== code) return;
  if (state.view === "student-pending" && state.pendingStudentId === studentId) {
    await remindersHandlers.loadPending(studentId).catch(() => {});
    $("#participation-heading")?.focus();
  }
  if (state.code === code) await loadReport();
}
// Seletor de imagens único, fora da área redesenhada pelo render(): enquanto a janela de arquivos
// está aberta, a tela pode ser redesenhada (ex.: a lista de feedbacks termina de carregar) e um
// <input type=file> dentro dela seria trocado, perdendo a seleção.
const imagePicker = Object.assign(document.createElement("input"), { type: "file", accept: feedbackHandlers.ATTACHMENT_TYPES.join(","), hidden: true });
imagePicker.id = "fb-image-picker";
document.body.append(imagePicker);
let pickerTarget = null;  // "form" ou o id do feedback que recebe a imagem
imagePicker.addEventListener("change", () => {
  const files = [...imagePicker.files];
  imagePicker.value = "";
  if (!files.length || !pickerTarget) return;
  if (studentOnly()) busy(null, () => pickFeedbackImages(pickerTarget, files));
  else busy(null, () => feedbackHandlers.addPickedImages(pickerTarget, files));
});

async function viewAsFromFeedback(id) {
  const item = state.adminFeedback.items.find((f) => f.id === id);
  if (!item?.canViewAsStudent) return;
  if (state.code !== item.cohort) {
    state.code = item.cohort;
    state.report = null;
  }
  await enterStudentView(item.canvasId, { view: "admin-feedback", feedbackId: item.id });
}

async function boot() {
  const request = ++bootRequest;
  const current = () => request === bootRequest;
  remindersHandlers.invalidateReads();
  feedbackHandlers.invalidateReads();
  render();
  state.bootError = "";
  try {
    const wasSignedIn = !!state.me;
    const person = personOf(state.me);
    const appearanceSession = globalThis.portalAppearance && session();
    const me = await api.me.get();
    if (!current()) return;
    if (learningSession()?.subject !== me.userId) setLearningSession(null);
    state.me = me;
    globalThis.portalAppearance?.account(me.email, demo);
    if (!demo && appearanceSession) void rememberAppearanceOwner(appearanceSession, me.email);
    if (person && personOf(state.me) !== person) sessionGeneration++;
    importHandlers.resetDraftsForUser(state.me.email);
    feedbackHandlers.resetForUser(state.me.email);
    adminFeedbackHandlers.resetForUser(state.me.email);
    if (importFailure?.owner !== state.me.email) importFailure = null;
    if (!wasSignedIn && !demo) {
      try {
        const context = JSON.parse(localStorage.getItem("avanca.context") || "null");
        if (context?.owner === state.me.email) {
          for (const key of ["code", "view", "guideTab", "filter", "search", "sort", "canvasActivityFilter", "activityKind", "activityModule"])
            if (typeof context[key] === "string") state[key] = context[key];
          if (!guideTabs.includes(state.guideTab)) state.guideTab = "rules";
        }
      } catch { /* Ignore a damaged navigation preference. */ }
    }
    const cohorts = await api.cohorts.list();
    if (!current() || state.me !== me) return;
    state.cohorts = cohorts.cohorts;
    if (!wasSignedIn && !demo) {
      const resume = admin() ? storedStudentView() : null;
      if (resume && state.cohorts.some((c) => c.code === resume.code)) {
        state.code = resume.code;
        state.view = studentViews.includes(resume.view) ? resume.view : "overview";
        state.studentView = { code: resume.code, studentId: resume.studentId, name: "", returnTo: validReturn(resume.returnTo) };
        resetStudentFilters();
      } else forgetStudentView();
    }
    startLearningSync();
    const requestedLibrary = awsLibraryPath(location.search);
    const requestedPractice = practicePath(location.search);
    const requestedJourney = studyJourneyPath(location.search);
    if (!wasSignedIn || personOf(me) !== person) libraryFilters = { ...libraryDefaults };
    if (!state.studentView && (requestedLibrary !== null || (requestedPractice === null && requestedJourney === null && state.view === "aws-library"))) {
      state.view = "aws-library";
      if (!requestedLibrary || requestedPractice !== null || requestedJourney !== null) {
        history.replaceState({}, "", awsLibraryHref(requestedLibrary ?? awsLibraryHome));
      }
      loadAwsLibraryStudy();
    } else if (!state.studentView && (requestedPractice !== null || (requestedJourney === null && state.view === "practice"))) {
      state.view = "practice";
      if (!wasSignedIn || personOf(me) !== person || !state.practice) {
        practiceHandlers.navigate(requestedPractice ?? "");
        if (requestedPractice === null || requestedJourney !== null) history.replaceState({}, "", practiceHref(requestedPractice ?? ""));
      }
    } else if (!state.studentView && (requestedJourney !== null || state.view === "study-journey")) {
      state.view = "study-journey";
      if (requestedJourney !== studyJourneyCertification) history.replaceState({}, "", studyJourneyHref(studyJourneyCertification));
      studyJourney.loadPanel();
    }
    if (!state.cohorts.some((c) => c.code === state.code)) {
      state.code = state.cohorts[0]?.code || "";
      if (!independentViews.includes(state.view)) state.view = "overview";
    }
    // A visualização como aluno continua sendo revalidada no servidor, inclusive ao retomar o guia.
    if (independentViews.includes(state.view) && !state.studentView) render();
    else await loadReport();
    if (!current() || state.me !== me) return;
    if (state.view === "reminders" && teacher()) await remindersHandlers.loadSender();
    if (state.view === "access" && admin()) await accessHandlers.loadAccess();
    if (state.view === "feedback" && !state.studentView) await feedbackHandlers.loadMine();
    if (state.view === "admin-feedback" && admin() && !state.studentView) await adminFeedbackHandlers.load(true);
  } catch (err) {
    // expireSession invalida o próprio boot; seu aviso global continua na entrada pública.
    const expired = !state.me && (err.status === 401 || err.message === "Sua sessão expirou. Entre novamente.");
    if (!current() && !expired) return;
    state.bootError = err.message || "Não foi possível consultar sua conta.";
    render();
  }
}
// Um render que recria o botão acionado deixa o foco no BODY: devolve-o ao controle equivalente, só se o foco
// realmente se perdeu (se a pessoa já foi para outro controle, ele fica onde está).
function restoreFocus(...selectors) {
  const active = document.activeElement;
  if (active && active !== document.body && active.isConnected) return;
  for (const selector of selectors) {
    const target = $(selector);
    if (target) return target.focus({ preventScroll: true });
  }
}
// #230: o último gesto durante a espera decide se a resposta pode mover a página.
async function awaitOnboardingGesture(task) {
  let gesture;
  const gestures = ["wheel", "touchmove", "pointerdown", "keydown"];
  const touched = (event) => { gesture = event.type; };
  for (const type of gestures) addEventListener(type, touched, { capture: true, passive: true });
  try { await task(); }
  finally { for (const type of gestures) removeEventListener(type, touched, { capture: true }); }
  return gesture;
}
const onboardingErrorRetry = 'main [role="alert"] :is([data-action="retry-boot"], [data-action="refresh-report"])';
function restoreOnboardingFocus(gesture, ...selectors) {
  if (!gesture) return restoreFocus(...selectors);
  const bottom = innerHeight - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0);
  const visible = selectors.filter((selector) => {
    const box = $(selector)?.getBoundingClientRect();
    return box && box.height > 0 && box.top >= 0 && box.bottom <= bottom;
  });
  // Se o teclado ficou sem controle, o atalho fica visível ao receber foco e não muda a rolagem.
  if (gesture === "keydown") visible.push(".skip-link");
  restoreFocus(...visible);
}
async function busy(element, fn) {
  if (element?.disabled) return;
  // Desativar o botão tira o foco dele; ao reativar, o foco volta se nada mais o tomou.
  const focused = element && document.activeElement === element;
  if (element) element.disabled = true;
  try {
    await fn();
  } catch (err) {
    notice(err.message || "Não foi possível concluir a operação.", true);
  } finally {
    if (element?.isConnected) element.disabled = false;
    if (focused && element.isConnected && (document.activeElement === document.body || !document.activeElement)) element.focus({ preventScroll: true });
  }
}

// Turmas e acessos (Expansão 8): as operações são as do handler (e, para criar turma e salvar configurações, as de antes no
// app.js), com as mesmas chamadas e confirmações; aqui fica só o que a pessoa vê. Durante uma operação, tudo que muda algo na
// tela fica parado e o andamento fica junto do alvo, com o foco. A recusa (4xx: nada mudou) e a dúvida (rede, 5xx: pode ter
// mudado) ficam junto do alvo, presas à pessoa e à lista em que aconteceram (uma recarga, outra turma ou outra pessoa começam
// sem elas); a dúvida e o conflito (404, 409) levam à consulta segura. Fora da tela (outra tela, ou outra turma nas operações
// da turma), o aviso do portal, como antes; de outra pessoa que entrou na aba, nada. O sucesso continua no aviso do portal,
// com a pessoa e a turma, e o foco vai à seção recarregada.
let accessBusy = null;
let accessFailure = null;
// A turma escolhida em cada pedido pendente (Vincular), da pessoa da sessão: o render refaz o seletor, e a escolha não volta
// sozinha à primeira turma — uma nova tentativa, depois de uma falha, iria para a turma errada. Expansão 8.1: sem escolha, o
// seletor fica em "Selecione uma turma" e Vincular, parado; outra pessoa na aba começa sem escolhas.
let approvePicks = { owner: null, picks: {} };
// A escolha do vínculo posterior pertence à sessão e à turma, não ao pedido pendente.
let instructorPick = { owner: null, code: "", userId: "" };
// Vincular só sai (Expansão 8.1) com a turma escolhida neste pedido (não um valor trocado sem escolher), pela pessoa da sessão,
// sem outra operação em andamento — o botão parado não é a única proteção. O handler confere o pedido pendente e a turma da
// lista atual e pergunta com esses mesmos identificadores, que vão no pedido.
const approvable = (userId, code) => !accessBusy && approvePicks.owner === state.me?.email && approvePicks.picks[userId] === code;
// Operações da turma selecionada (as outras valem para o portal inteiro): o andamento e o erro delas só aparecem na turma em que
// começaram — a mesma pessoa pode acompanhar as duas turmas, e a linha dela na outra turma não é o alvo.
const COHORT_OPS = ["revoke", "unlink", "rename", "settings", "link"];
const accessList = (kind) => ({ approve: state.requests, reject: state.requests, revoke: state.instructors, link: state.instructors, unlink: state.studentResults, rename: state.studentResults,
  settings: state.cohorts.find((c) => c.code === state.code), create: state.cohorts })[kind];
function accessView() {
  const mine = (op) => !!op && op.owner === state.me?.email && (op.kind !== "link" || (op.person === state.me && op.viewing === state.studentView)) && (!COHORT_OPS.includes(op.kind) || op.code === state.code);
  return { busy: mine(accessBusy) ? accessBusy : null, failure: mine(accessFailure) && accessFailure.list === accessList(accessFailure.kind) ? accessFailure : null,
    picks: approvePicks.owner === state.me?.email ? approvePicks.picks : {},
    instructorPick: instructorPick.owner === state.me && instructorPick.code === state.code ? instructorPick.userId : "" };
}
const accessError = (err) => ({ unsure: !!err.network || err.status >= 500, stale: err.status === 404 || err.status === 409,
  message: err.network ? "A conexão com o portal falhou." : err.message || "Não foi possível concluir a operação." });
async function accessOperation(op, run, focusTo) {
  const mine = { ...op, owner: state.me?.email, person: state.me, viewing: state.studentView, code: state.code };
  let started = false, failure = null;
  try {
    await run(() => { started = true; accessFailure = null; accessBusy = mine; ownFocus(); render(); restoreFocus("#aa-op-status"); });
  } catch (err) {
    failure = err;
  }
  if (accessBusy === mine) accessBusy = null;
  // Sessão encerrada, ou recusado antes do pedido (ex.: nome vazio): o aviso de sempre. Cancelado: nada.
  if (op.kind === "link" && state.studentView !== mine.viewing) return;
  if (failure && (!state.me || !started)) throw failure;
  if (!started || state.me?.email !== mine.owner || (op.kind === "link" && state.me !== mine.person)) return;
  const here = state.view === "access" && (!COHORT_OPS.includes(op.kind) || state.code === mine.code);
  if (failure && !here) throw failure;
  if (failure) accessFailure = { ...mine, list: accessList(op.kind), ...accessError(failure) };
  // O erro tem o id do andamento (o render devolve o foco a ele); no sucesso, o foco que se perdeu vai à seção recarregada (em
  // outra tela, ela não existe e nada muda).
  if (state.view === "access") render();
  if (!failure) restoreFocus(focusTo);
}
// Busca de alunos: o resultado (contagem ou erro) recebe o foco quando ele se perdeu ou ainda estava na busca.
async function searchAccessStudents(search) {
  ownFocus();
  await search();
  const active = document.activeElement;
  if (state.view === "access" && (active === document.body || !active?.isConnected || active.matches("#student-query, #student-search-form button")))
    $("#aa-students-count")?.focus();
}
// Consulta pedida na tela (Atualizar, Tentar novamente, Atualizar a lista, Consultar de novo): o foco que se perdeu (o botão do
// erro some na recarga) vai ao título da seção de onde a pessoa pediu; Atualizar, que continua na tela, fica com ele.
async function consultAccess(button, load) {
  const title = button?.closest(".aa-sub, .aa-section")?.querySelector("h2[id], h3[id]")?.id;
  await load();
  if (state.view === "access") restoreFocus(...(title ? [`#${title}`] : []), "#aa-requests-title");
}

// Feedbacks administrativos (Expansão 9): a mudança de status é a operação da tela, com a mesma chamada do handler (expectedStatus;
// no 409, a lista relida em silêncio, como na C7.5). Durante ela, o seletor e Salvar status ficam parados (em qualquer feedback
// aberto) e o andamento fica junto da ação, com o foco. A recusa (4xx: nada mudou) e a dúvida (rede, 5xx: pode ter mudado) ficam
// junto da ação, presas à pessoa e ao feedback como a lista o trouxe (a lista relida e outra pessoa começam sem elas); a dúvida, o
// 404 e o 409 levam à lista atualizada. Fora da tela (outra tela, ou o feedback que saiu da lista relida no 409), o aviso do
// portal, como antes; de outra pessoa que entrou na aba, nada. O sucesso continua no aviso do portal, e o foco volta ao seletor.
let feedbackStatusBusy = null;
let feedbackStatusFailure = null;
// O status escolhido em cada feedback (pelo item, como a lista o trouxe): o render refaz o seletor sem voltar ao status atual (o
// fim da carga das imagens, o andamento, o erro); a lista relida e outra pessoa começam sem escolhas.
const statusPicks = new WeakMap();
function adminFeedbackView() {
  const a = state.adminFeedback, selected = a.items.find((f) => f.id === a.selectedId);
  const mine = (op) => !!op && op.owner === state.me?.email;
  return { busy: mine(feedbackStatusBusy) ? feedbackStatusBusy : null, failure: mine(feedbackStatusFailure) && feedbackStatusFailure.item === selected ? feedbackStatusFailure : null,
    pick: selected && statusPicks.get(selected) };
}
// Uma mudança de cada vez: o botão parado não é a única proteção (clique duplo, clique forçado).
async function saveFeedbackStatus(id, status) {
  if (feedbackStatusBusy) return;
  const owner = state.me?.email, mine = { owner, id, status, title: state.adminFeedback.items.find((f) => f.id === id)?.title || "" };
  let started = false, failure = null;
  try {
    await adminFeedbackHandlers.saveStatus(id, status, () => { started = true; feedbackStatusFailure = null; feedbackStatusBusy = mine; ownFocus(); render(); restoreFocus("#afb-op-status"); });
  } catch (err) {
    failure = err;
  }
  if (feedbackStatusBusy === mine) feedbackStatusBusy = null;
  // Sessão encerrada, ou nada saiu: o aviso de sempre. Outra pessoa na aba: nada.
  if (failure && (!started || !state.me)) throw failure;
  if (!started || state.me?.email !== owner) return;
  const item = state.adminFeedback.items.find((f) => f.id === id);
  if (failure && !(state.view === "admin-feedback" && state.adminFeedback.selectedId === id && item)) throw failure;
  // O erro tem o id do andamento (o render devolve o foco a ele); a mesma regra de recusa e dúvida da Expansão 8.
  if (failure) feedbackStatusFailure = { ...mine, item, ...accessError(failure) };
  if (state.view === "admin-feedback") render();
}
// Atualizar a lista (depois da dúvida, do 404 ou do 409): de volta à lista, relida com os filtros dela; o foco vai à linha do
// feedback (ou ao título da página, se ele saiu da lista).
async function consultFeedback() {
  const id = state.adminFeedback.selectedId;
  state.adminFeedback.selectedId = null;
  ownFocus();
  await adminFeedbackHandlers.load(true);
  if (state.view !== "admin-feedback") return;
  $("main h1")?.setAttribute("tabindex", "-1");
  restoreFocus(`[data-fb-open="${CSS.escape(id || "")}"]`, "main h1");
}

// Ações dos botões com data-action. Cada uma recebe o botão clicado; erros lançados
// viram aviso para o usuário via busy().
const actions = {
  "retry-boot": async (button) => {
    if (!state.me) return start();
    if (button?.closest(".admin-access")) return consultAccess(button, boot);
    const failed = Boolean(state.bootError);
    const generation = sessionGeneration, view = state.view;
    const gesture = await awaitOnboardingGesture(boot);
    if (sessionGeneration !== generation || state.view !== view) return;
    // #230: quando a turma aparece, o título ou a nova tentativa do relatório recebe o foco perdido.
    const gone = !$('main [data-action="retry-boot"]');
    if (gone) {
      $("main h1")?.setAttribute("tabindex", "-1");
      restoreOnboardingFocus(gesture, "main h1", onboardingErrorRetry);
    }
    // O render devolve o foco sem rolar. Quando a tela mudou (erro, volta do erro ou turma), o focado fica à vista, como
    // no painel de erro a 320 px com texto a 200%. Quando nada mudou, ou a pessoa agiu durante a espera, a rolagem é dela.
    const active = document.activeElement;
    if (!gesture && (gone || failed || state.bootError) && active?.closest("main")) active.scrollIntoView({ block: "nearest" });
  },
  // C2: a consulta feita em Publicações mostra a versão em vigor: quando o relatório chega, a dúvida da restauração da turma acaba.
  "refresh-report": async () => {
    const code = state.code, doubt = state.view === "history" ? restoreDoubts.get(code) : undefined;
    await loadReport();
    if (doubt && restoreDoubts.get(code) === doubt && state.code === code && state.report && !state.reportError) {
      restoreDoubts.delete(code);
      render();
    }
  },
  "retry-pending": () => remindersHandlers.loadPending(state.pendingStudentId),
  "retry-batch-preview": () => recheckReminderBatch(),
  "reminders-batch": (button) => remindersHandlers.openBatch(button.dataset.ids),
  "send-reminders-batch": () => sendReminderBatch(),
  "clear-filters": () => {
    Object.assign(state, { search: "", filter: "all", activityKind: "all", activityModule: "all", sort: "name", canvasActivityFilter: "all" });
    renderTeacherStudents();
  },
  "export-csv": () => {
    const rows = filteredStudents();
    const url = URL.createObjectURL(new Blob([studentsCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), {
      href: url, download: `${state.code}-alunos-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notice(`CSV exportado com ${plural(rows.length, "aluno", "alunos")}.`);
  },
  "refresh-sender": () => refreshReminderSender(),
  "verify-sender": () => verifyReminderSender(),
  "withdraw-student": () => setParticipation("WITHDRAWN"),
  "reactivate-student": () => setParticipation("ACTIVE"),
  login: () => login(config),
  "signup-confirmation-start": () => signupConfirmationHandlers.start(),
  "signup-confirmation-reset": () => signupConfirmationHandlers.reset(),
  "signup-confirmation-resend": () => signupConfirmationHandlers.requestCode(),
  "signup-confirmation-use-other-email": () => signupConfirmationHandlers.start(),
  "class-refresh": () => loadClassReport(state.classReport.cohort),
  "class-exit": async () => {
    state.classReport = null;
    history.replaceState({}, "", location.pathname);
    state.view = "overview";
    if (state.me) await boot();
    else render();
  },
  logout: () => signOut(),
  "exit-student-view": () => exitStudentView(),
  "feedback-retry": () => feedbackHandlers.loadMine(),
  "feedback-more": () => feedbackHandlers.loadMine(true),
  "admin-feedback-retry": () => adminFeedbackHandlers.load(true),
  // Expansão 9: com a última página, Carregar mais some; o foco que se perdeu vai ao primeiro feedback que chegou.
  "admin-feedback-more": async () => {
    const before = state.adminFeedback.items.length;
    await adminFeedbackHandlers.load(false);
    if (state.view === "admin-feedback") restoreFocus(".fb-more", `.afb-row:nth-child(${before + 1}) .fb-open`);
  },
  "admin-feedback-consult": () => consultFeedback(),
  // Aluno: o resultado fica no formulário (sem aviso) e o foco vai a ele; ao descartar, ao botão de adicionar imagem.
  "feedback-retry-uploads": async () => {
    if (!studentOnly()) return feedbackHandlers.retryUploads();
    ownFocus();
    await feedbackHandlers.retryUploads(true);
    showResult("#fb-sent", ".fb-partial .button");
  },
  "feedback-discard-uploads": () => {
    if (!studentOnly()) return feedbackHandlers.discardUploads();
    ownFocus();
    feedbackHandlers.discardUploads();
    showResult('[data-fb-pick="form"]');
  },
  "switch-account": () => signOut(),
  "refresh-learning-sync": () => {
    if (!navigator.onLine) return;
    paintLearningStatus(null, true);
    learningSession(state.me?.userId)?.wake({ force: true });
  },
  "accept-learning-remote": (button) => {
    const sync = learningSession(state.me?.userId);
    if (sync) acceptLearningConflict($("#learning-sync-status"), sync, button, (message) => confirm(message));
  },
  "demo-role": async () => {
    demoRole = demoRole === "student" ? "instructor" : "student";
    api.setTransport((await import("./demo.js")).demoAPI(demoRole));
    if (awsLibraryPath(location.search) !== null) history.replaceState({}, "", awsLibraryHref(null));
    if (practicePath(location.search) !== null) history.replaceState({}, "", practiceHref(null));
    if (studyJourneyPath(location.search) !== null) history.replaceState({}, "", studyJourneyHref(null));
    libraryFilters = { ...libraryDefaults };
    state.view = "overview";
    state.filter = "all";
    state.search = "";
    await boot();
  },
  request: async () => {
    const generation = sessionGeneration, view = state.view;
    const gesture = await awaitOnboardingGesture(async () => {
      await api.access.requestInstructorAccess();
      await boot();
    });
    notice("Solicitação enviada ao administrador.");
    if (sessionGeneration !== generation || state.view !== view) return;
    // O botão volta desativado; o bloco do pedido ou a nova tentativa recebe o foco perdido.
    for (const title of ["#onboarding-academic-title", "main h1"]) $(title)?.setAttribute("tabindex", "-1");
    const destinations = ["#onboarding-academic-title", "main h1", onboardingErrorRetry];
    restoreOnboardingFocus(gesture, ...destinations);
    const active = document.activeElement;
    if (!gesture && active?.matches(destinations.join(", "))) active.scrollIntoView({ block: "nearest" });
  },
  "refresh-requests": (button) => consultAccess(button, accessHandlers.loadAccess),
  "repeat-student-search": () => searchAccessStudents(() => accessHandlers.searchStudents(state.studentQuery)),
  publish: () => publishImport(),
};

// A camada de rede confirma a expiração antes de voltar à entrada pública.
function expireSession() {
  bootRequest++;
  sessionGeneration++;
  saveContext();
  setLearningSession(null);
  globalThis.portalAppearance?.account(null);
  state.me = null;
  studyJourney.reset();
  state.classReport = null;
  state.report = null;
  publicPage();
}

function signOut() {
  if (importHandlers.hasUnpublishedCsv() && !confirm("Sair descarta os arquivos e prévias ainda não publicados. Deseja continuar?")) return;
  bootRequest++;
  reportRequest++;
  sessionGeneration++;
  remindersHandlers.invalidateReads();
  feedbackHandlers.invalidateReads();
  importHandlers.discardDrafts();
  feedbackHandlers.resetForUser("");
  adminFeedbackHandlers.resetForUser("");
  forgetStudentView();
  setLearningSession(null);
  studyJourney.reset();
  localStorage.removeItem("avanca.context");
  if (demo) location.assign("./");
  else return logout(config);
}

// Abas locais ao guia: não interferem nos parâmetros do callback OAuth nem criam uma nova rota.
function syncGuideTabs() {
  const tabs = $(".cg-tabs");
  if (tabs) tabs.setAttribute("aria-orientation", getComputedStyle(tabs).getPropertyValue("--guide-tabs-orientation").trim() || "horizontal");
}
// Só atualiza a semântica após reflow; não recria abas, seleção nem foco no redimensionamento.
const guideTabsObserver = typeof ResizeObserver === "function" ? new ResizeObserver(syncGuideTabs) : null;
window.addEventListener("resize", syncGuideTabs);
function selectGuideTab(tab) {
  if (!state.me || state.view !== "course-guide" || !guideTabs.includes(tab)) return;
  state.guideTab = tab;
  render();
  document.getElementById(`guide-tab-${tab}`)?.focus();
}
document.addEventListener("keydown", (event) => {
  const tab = event.target.closest("[data-guide-tab]");
  if (!tab || !state.me || state.view !== "course-guide" || !guideTabs.includes(tab.dataset.guideTab)) return;
  const index = guideTabs.indexOf(tab.dataset.guideTab);
  const vertical = tab.closest('[role="tablist"]').getAttribute("aria-orientation") === "vertical";
  const next = { [vertical ? "ArrowDown" : "ArrowRight"]: (index + 1) % guideTabs.length, [vertical ? "ArrowUp" : "ArrowLeft"]: (index + guideTabs.length - 1) % guideTabs.length,
    Home: 0, End: guideTabs.length - 1 }[event.key];
  if (next == null) return;
  event.preventDefault();
  selectGuideTab(guideTabs[next]);
});

function focusPractice(destination) {
  const selector = { explanation: "#practice-explanation", confirm: "#practice-confirm-title", heading: ".practice-page h1" }[destination];
  const target = destination === "question" ? $("#practice-question-title") || $("#practice-result-title") || $(".practice-page h1") : selector && $(selector);
  target?.setAttribute("tabindex", "-1");
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "nearest" });
  // Em enunciados longos, "nearest" pode alinhar o fim e ocultar as primeiras linhas.
  if (target?.id === "practice-question-title" && target.getBoundingClientRect().top < 0)
    target.scrollIntoView({ block: "start" });
}
function updatePracticeClock() {
  const tick = practiceHandlers.tick();
  if (state.view !== "practice" || !tick) return;
  if (tick.expired) {
    render();
    if (tick.focusResult) focusPractice("question");
  }
  else if ($("#practice-clock")) $("#practice-clock").textContent = tick.remaining;
}
setInterval(updatePracticeClock, 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) updatePracticeClock(); });
window.addEventListener("pageshow", updatePracticeClock);

const journeyEntryKey = () => window.navigation?.currentEntry?.key;

function currentJourneyOrigin() {
  const origin = journeyReturnOrigin;
  if (origin && (!state.me || state.studentView || state.classReport ||
      origin.generation !== sessionGeneration || origin.person !== personOf(state.me) ||
      (!demo && state.me.userId && sessionSubject() !== state.me.userId))) journeyReturnOrigin = null;
  return journeyReturnOrigin;
}

function startJourneyOrigin(origin) {
  journeyReturnOrigin = { ...origin, entryKey: journeyEntryKey(), generation: sessionGeneration, person: personOf(state.me) };
  if (origin.kind === "study") journeyReturnOrigin.routeEntries = new Map();
}

function currentStudyJourneyStep() {
  const origin = currentJourneyOrigin();
  return origin?.kind === "study" ? origin.routeEntries.get(journeyEntryKey()) : undefined;
}

function rememberStudyJourneyStep(kind) {
  const key = journeyEntryKey();
  const step = { kind };
  if (key && journeyReturnOrigin?.kind === "study") journeyReturnOrigin.routeEntries.set(key, step);
  return step;
}

function rememberJourneyTrainingAttempt(step, ui) {
  if (step?.kind !== "training" || step.attemptId || !ui?.setup?.preset) return;
  step.attemptId = ui.waitingId || (ui.screen === "attempt" ? ui.model.current?.id : null);
}

function journeyOriginForResult(ui = state.practice) {
  const origin = currentJourneyOrigin();
  return origin?.kind === "result" && state.view === "practice" && ui?.screen === "result" &&
    ui.route.path === origin.path && ui.reviewId === origin.id &&
    ui.model.history.some(({ id, completedAt }) => id === origin.id && completedAt) ? origin : null;
}

function studyJourneySourceEntry(origin) {
  return window.navigation?.entries().find((entry) => entry.key === origin.entryKey && entry.sameDocument);
}

function studyJourneyReturnOrigin() {
  const origin = currentJourneyOrigin();
  if (origin?.kind !== "study" || !origin.routeEntries.has(journeyEntryKey())) return null;
  if (!studyJourneySourceEntry(origin) || !studyJourney.canReturnToStudyOrigin(origin)) {
    journeyReturnOrigin = null;
    return null;
  }
  return origin;
}

function journeyOriginForTrainingResult(ui = state.practice) {
  const step = currentStudyJourneyStep();
  return step?.kind === "training" && step.attemptId && ui?.screen === "result" &&
    ui.reviewId === step.attemptId && ui.model.history.some(({ id, completedAt }) => id === step.attemptId && completedAt)
    ? studyJourneyReturnOrigin() : null;
}

function studyJourneyReturnLabel() {
  return studyJourneyReturnOrigin() ? "Voltar à Jornada" : "Abrir minha Jornada de estudos";
}

function refreshStudyJourneyReturnLabels() {
  const labels = document.querySelectorAll("button[data-study-journey-return] [data-study-journey-return-label]");
  if (!labels.length) return;
  const text = studyJourneyReturnLabel();
  for (const label of labels) if (label.textContent !== text) label.textContent = text;
}

function returnToStudyJourney(origin) {
  if (!origin) return visitStudyJourney(true);
  if (origin.returningByButton) return;
  origin.returningByButton = true;
  if (origin.kind === "result") return history.back();
  const navigation = window.navigation;
  const key = journeyEntryKey();
  const source = studyJourneySourceEntry(origin);
  if (!source || source.index >= navigation.currentEntry.index) return visitStudyJourney(true);
  const { committed, finished } = navigation.traverseTo(source.key);
  void Promise.all([committed, finished]).catch(() => {
    if (journeyReturnOrigin !== origin) return;
    origin.returningByButton = false;
    if (key === journeyEntryKey()) visitStudyJourney(true);
  });
}

function visitPractice(path, { push = false, entry, resultId, plan, journeyOrigin, journeyStep, link } = {}) {
  if (!state.me || state.studentView || state.classReport) return;
  const previous = practicePath(location.search);
  const follow = push && journeyStep && studyJourneyReturnOrigin();
  let step;
  if (push) {
    if (journeyOrigin && previous === null && path !== previous) startJourneyOrigin(journeyOrigin);
    else if (!follow) journeyReturnOrigin = null;
    if (path !== previous) {
      if (previous === null) history.replaceState({ portalView: state.view }, "", location.href);
      keepReturnPoint(link, returnIdentity());
      history.pushState({}, "", practiceHref(path));
      if (follow) step = rememberStudyJourneyStep(journeyStep);
    }
  }
  state.view = "practice";
  const ui = practiceHandlers.navigate(path);
  const destination = plan ? practiceHandlers.startModePlan(plan) : entry && practiceHandlers.action(entry, resultId);
  rememberJourneyTrainingAttempt(step, ui);
  if (!destination) render();
  const point = !push && currentReturnPoint(returnIdentity());
  if (point && restoreReturnPoint(point)) return;
  focusPractice(destination || "heading");
  if (!push && !point?.source) keepFocusInView(libraryLoading);
}

// #192 (O4): treino de confirmação aberto pela Jornada com as questões escolhidas pela máquina.
// Sem o módulo ou com plano inválido, abre o simulado sem plano, como o link faria numa nova aba.
async function visitConfirmationPlan(route, encoded) {
  let plan = null;
  try {
    const [examId, questionIds] = JSON.parse(encoded);
    const { confirmationPlan } = await import("./study-confirmation-journey.js");
    plan = Array.isArray(questionIds) ? confirmationPlan(examId, questionIds) : null;
  } catch { plan = null; }
  return visitPractice(route, { push: true, plan: plan ?? undefined });
}

function activeFlashcardRoute() {
  if (!state.me || state.studentView || state.classReport || state.view !== "aws-library") return null;
  const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  return route.flashcards === undefined ? null : route;
}

function flashcardMistakes(certificationId) {
  return learningModule.module?.flashcardMistakes(practiceHandlers.completedPracticeAttempts(certificationId));
}

function runFlashcardAction(target) {
  const route = activeFlashcardRoute();
  if (!route) return;
  const account = personOf(state.me);
  const path = awsLibraryPath(location.search);
  return flashcardModule.module?.flashcardAction(target, () => flashcardMistakes(route.certification.id), (selector) => {
    if (!activeFlashcardRoute() || personOf(state.me) !== account || path !== awsLibraryPath(location.search)) return;
    render();
    $(selector)?.focus();
    if (selector === "[data-flashcard-question]") $(".flash-session")?.scrollIntoView({ block: "start" });
  });
}

function updateFlashcardSetting(target) {
  const route = activeFlashcardRoute();
  if (route) flashcardModule.module?.flashcardSettings(target, () => flashcardMistakes(route.certification.id));
}

window.addEventListener("storage", (event) => {
  const sync = learningSession();
  if (state.me && event.storageArea === localStorage &&
      (event.key === null || (event.key === sessionKey && !sameSession(parseSession(event.oldValue), session())))) {
    setLearningSession(null);
    location.reload();
    return;
  }
  sync?.onStorage(event.key);
  practiceHandlers.onStorage(event.key);
  studyJourney.onStorage(event.key);
  // No laboratório, o evento é um sinal para reler a conta. Se o vínculo falhar,
  // a guarda precisa recolher a revisão que já estava aberta.
  if (state.view === "aws-library" && practiceHandlers.isStudyPracticeStorageKey(event.key, challengeCertification,
    { recheckLegacy: Boolean($("[data-wa-case]")) })) refreshChallengeLinks();
  if (activeFlashcardRoute() && flashcardModule.module?.isFlashcardStorageKey(event.key) &&
      flashcardModule.module.refreshFlashcardDashboard()) render();
});
window.addEventListener("focus", () => {
  learningSession()?.wake({ refresh: true });
  studyJourney.refresh();
  if (activeFlashcardRoute() && flashcardModule.module?.refreshFlashcardDashboard()) render();
});
window.addEventListener("online", () => {
  paintLearningStatus(null, true);
  learningSession()?.wake({ force: true });
  if (activeFlashcardRoute() && flashcardModule.module?.refreshFlashcardDashboard()) render();
});
window.addEventListener("offline", () => {
  practiceHandlers.historyStatusChanged();
  studyJourney.readingStatusChanged();
  paintLearningStatus();
  if (activeFlashcardRoute() && flashcardModule.module?.refreshFlashcardDashboard()) render();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) learningSession()?.wake({ refresh: true });
});
setInterval(() => {
  studyJourney.tick();
  if (activeFlashcardRoute() && flashcardModule.module?.refreshFlashcardDashboard(true)) render();
}, 15000);

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !event.target.closest?.(".flash-session") || event.target.closest("input, textarea, select, [contenteditable]")) return;
  const rating = { "1": "missed", "2": "hard", "3": "recalled" }[event.key];
  const button = rating ? $(`[data-flashcard-rating="${rating}"]`) :
    event.key === " " && event.target.matches("[data-flashcard-question]") ? $("#flashcard-reveal") : null;
  if (button && !button.disabled) {
    event.preventDefault();
    button.click();
  }
});

function pendingLearningAttempt(ui) {
  if (ui?.screen === "result")
    return ui.model?.history.find(({ id }) => id === ui.reviewId) || ui.model?.current;
  const attempt = ui?.model?.current;
  if (ui?.screen === "attempt" && attempt?.mode === "study" && attempt.checked.includes(attempt.questionIds[attempt.index]))
    return attempt;
}

async function loadLibraryModule(entry) {
  if (entry.module || entry.loading) return;
  entry.loading = true;
  entry.error = false;
  try {
    entry.module = await entry.load();
  } catch {
    entry.error = true;
  } finally {
    entry.loading = false;
    const control = focusedControl();
    refreshLibraryModule(entry);
    holdLibraryFragment();
    returnContentArrived(control);
  }
}

function refreshLibraryModule(entry) {
  if (!state.me || state.studentView || state.classReport) return;
  const flashRoute = activeFlashcardRoute();
  const discovery = state.view === "aws-library" && libraryDiscoveryRoute(resolveAwsLibraryRoute(awsLibraryPath(location.search)));
  if (entry === libraryDiscovery) {
    if (discovery) {
      const headingFocused = document.activeElement === $(".aws-library-page h1");
      render();
      if (headingFocused) $(".aws-library-page h1")?.focus({ preventScroll: true });
    }
    return;
  }
  if (entry === flashcardModule) {
    if (flashRoute) render();
    return;
  }
  if (entry === flashcardLinks) {
    if (state.view === "aws-library") entry.module?.hydrateFlashcardLink($(".aws-library-page"));
    return;
  }
  if (entry === learningModule) {
    if (state.view === "study-journey") studyJourney.refresh();
    else if (flashRoute && flashcardModule.module?.refreshFlashcardDashboard()) render();
    else if (discovery && entry.module) libraryDiscovery.module?.updateDiscoveryCounts($(".aws-library-page"), entry.module);
    else if (state.view === "aws-library") {
      entry.module?.hydrateLearning($(".aws-library-page"));
      refreshChallengeLinks();
    } else if (state.view === "practice") entry.module?.hydrateLearning($(".practice-page"), pendingLearningAttempt(practiceHandlers.view()));
    return;
  }
  if (state.view !== "aws-library") return;
  const { home, unknown, certification, comparison, foundation, flashcards, challenge } = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  if (challenge !== undefined) {
    if (entry === challengeModule) render();
    return;
  }
  if (entry === challengeModule) return;
  if (flashcards !== undefined || home || unknown || certification.status === "preparing") return;
  if (entry === libraryVisuals) {
    const page = $(".aws-library-page");
    entry.module?.hydrateServiceDiagram(page);
    // #103: o corpo da ficha, montado e hidratado oculto, aparece com o diagrama já no lugar (ou sem ele, se falhou).
    const pending = page?.querySelector("[data-aws-diagram-pending]");
    if (pending) {
      // #304: com o corpo oculto, o Tab passa pela ficha e chega ao rodapé; o corpo que aparece acima empurraria o
      // controle focado para fora da janela. Só acompanhe um controle que estava inteiro à vista antes, acima da barra
      // inferior fixa: quem rolou a ficha durante a carga fica onde está. O título e o <main> recebem foco por código
      // (tabindex="-1") e não contam, nem um foco fora da área principal ou dentro do corpo.
      const active = document.activeElement, bar = $(".sidebar nav"), { top, bottom } = active?.getBoundingClientRect() ?? {};
      const limit = bar && getComputedStyle(bar).position === "fixed" ? bar.getBoundingClientRect().top : innerHeight;
      const keepControl = top >= 0 && bottom <= limit && active.tabIndex >= 0 && active.closest(".main") && !active.closest(".aws-library-editorial");
      pending.remove();
      page.querySelector(".aws-library-editorial")?.removeAttribute("hidden");
      revealLibraryFragment();
      // Se o fragmento do endereço levou o foco ao destino dele, o controle anterior não conta mais.
      // "nearest" desconta a barra inferior fixa pelo scroll-padding e não muda o foco.
      if (keepControl && document.activeElement === active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    return;
  }
  if (entry === libraryComparator && comparison === undefined) {
    // Acrescenta os links à ficha corrente sem recriar o título nem mudar o foco.
    const slot = $(".aws-library-page [data-aws-comparison-ref]");
    if (slot && entry.module) {
      const { awsComparisonKind, awsComparisonRef } = slot.dataset;
      slot.innerHTML = entry.module.renderRelatedComparisons(awsComparisonKind, awsComparisonRef);
      revealLibraryFragment();
    }
    return;
  }
  if (entry === libraryStudy && foundation === undefined) {
    if (comparison !== undefined || !entry.module) return;
    for (const label of document.querySelectorAll(".aws-library-page [data-aws-start-fundamental]")) {
      const topic = entry.module.getFundamental(label.dataset.awsStartFundamental);
      if (topic) label.textContent = topic.title;
    }
    const related = $(".aws-library-page [data-aws-fundamentals-ref]");
    if (related) related.innerHTML = entry.module.renderRelatedFundamentals(certification, related.dataset.awsFundamentalsRef);
    revealLibraryFragment();
    return;
  }
  const headingFocused = document.activeElement === $(".aws-library-page h1");
  render();
  if (headingFocused) $(".aws-library-page h1")?.focus({ preventScroll: true });
}

function libraryDiscoveryRoute(route) {
  return !state.studentView && !route.home && !route.unknown &&
    route.certification?.id === "clf-c02" && !route.service &&
    route.foundation === undefined && route.comparison === undefined && route.flashcards === undefined && route.challenge === undefined;
}

function libraryCatalogOptions(route) {
  const personalized = studentOnly();
  const view = route.catalogView || "categories";
  return {
    query: "", essentials: false, favorites: false, unstudied: false, limit: null,
    ...libraryFilters.catalog?.get(libraryCatalogKey()),
    view, category: route.catalogCategory, personalized,
    showStart: route.startPathOverview || (view === "categories" && !route.catalogCategory),
    startPathOverview: route.startPathOverview,
    learning: learningModule.module,
    progress: personalized ? studyJourney.libraryProgress() : null,
    showChallengeLinks: showChallengeLinks(route),
  };
}

function showChallengeLinks({ certification, unknown, service, foundation, comparison, flashcards, challenge }) {
  if (certification?.id !== challengeCertification || unknown || flashcards !== undefined || challenge !== undefined) return undefined;
  const ref = service ? `s:${service.slug}` : foundation !== undefined ? `f:${foundation}` : comparison !== undefined ? `c:${comparison}` : "";
  if (ref && !challengeForReference(ref)) return undefined;
  return challengeGuidanceVisible(certification);
}

// Sem exame ativo na conta. Enquanto o histórico de tentativas não carrega, não há como afirmar que não há exame.
function challengeGuidanceVisible(certification, foundation) {
  if (foundation === "well-architected") return practiceHandlers.canVerifyStudyDecision(certification.id);
  const sync = state.me.userId ? learningSession(state.me.userId) : null;
  if (sync && !sync.hasLoaded("attempt")) return false;
  const now = Date.now();
  return !hasActiveChallengeExam(practiceHandlers.studyPracticeModels(certification.id), now, sync?.now() ?? now);
}

const studyGuidanceVisible = () => practiceHandlers.practiceGuidance(studyJourneyCertification) === "ready";

function refreshChallengeLinks(route = resolveAwsLibraryRoute(awsLibraryPath(location.search))) {
  if (!state.me) return;
  const allHints = [...document.querySelectorAll(".aws-library-page [data-challenge-hints]")];
  const studyHints = allHints.filter((node) => node.hasAttribute("data-study-guidance"));
  const showStudyHints = studyHints.length > 0 && studyGuidanceVisible();
  const focused = document.activeElement;
  let focusedTop = null;
  // Ao recuperar os convites, mantenha à vista a ação do pós-Desafio que já estava em foco.
  if (showStudyHints && studyHints.some((node) => node.hidden) &&
      focused?.matches("[data-challenge-result] > .aws-challenge-actions :is(a, button)")) {
    const { top, bottom } = focused.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
    if (top >= -1 && bottom <= innerHeight - padding + 1) focusedTop = top;
  }
  const hide = (nodes, visible) => {
    // #309: o caso e as pistas acima da opção podem deslocá-la nos dois sentidos.
    // Só acompanhe uma opção que estava à vista e só depois de ajustar todos os blocos.
    const active = document.activeElement;
    const blocks = [...nodes];
    const hidden = !visible;
    const node = hidden && blocks.find((block) => block.contains(active));
    const inView = () => {
      const { top, bottom } = active.getBoundingClientRect();
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
      return top >= 0 && bottom <= innerHeight - padding;
    };
    // #237: o aviso de sincronização pode crescer antes de o caso voltar e deixar o elemento só em parte na tela
    // (ou o Tab o encosta na margem, com fração de pixel). Para acompanhá-lo, basta que ainda apareça.
    const onScreen = () => {
      const { top, bottom } = active.getBoundingClientRect();
      return bottom > 0 && top < innerHeight;
    };
    // #237: o resumo de um cenário do S3 também acompanha o caso e as pistas que voltam acima dele.
    const keepOption = active?.matches(".aws-decisions input[type=radio], [data-wa-case] input[type=radio], .s3-case > details > summary") &&
      blocks.some((block) => block.hidden !== hidden && block.matches("[data-challenge-hints]")) && onScreen();
    for (const block of blocks) block.hidden = hidden;
    if (keepOption && !inView()) active.scrollIntoView({ block: "center", inline: "nearest" });
    if (node) {
      if (node.hasAttribute("data-study-guidance")) {
        const control = node.closest("[data-challenge-result]")?.querySelector('[data-challenge-action="review"]') ||
          node.closest(".learning-continue, .aws-service-practice")?.querySelector("[data-study-journey-return]");
        if (control) {
          control.focus({ preventScroll: true });
          control.scrollIntoView({ block: "nearest" });
          return;
        }
      }
      const validate = node.matches("[data-challenge-hints]")
        && node.closest(".aws-challenge-workspace")?.querySelector('[data-challenge-action="validate"]');
      // #309: na prática guiada, o foco fica na opção marcada do cenário (ou na primeira); do caso resolvido, nos cenários.
      const scenario = node.matches("[data-challenge-hints]")
        && (node.closest(".aws-decision, [data-wa-case]") || node.nextElementSibling?.closest(".aws-decisions"));
      // #237: no S3 os cenários recolhem, e uma opção em cenário fechado não recebe foco. Vale a marcada à vista; se a
      // escolha (ou a primeira opção) está num cenário fechado, o destino é o resumo dele, sem abri-lo.
      const radios = scenario ? [...scenario.querySelectorAll("input[type=radio]")] : [];
      const shown = (radio) => !radio.closest("details:not([open])");
      const option = radios.find((radio) => radio.checked && shown(radio)) || radios.find((radio) => radio.checked)
        || radios.find(shown) || radios[0];
      const choice = option?.closest("details:not([open])")?.querySelector(":scope > summary") || option;
      const target = validate || choice || $(".aws-library-page h1");
      target?.focus({ preventScroll: true });
      if (validate || choice) target.scrollIntoView({ block: "center", inline: "nearest" });
    }
  };
  const links = document.querySelectorAll(".aws-library-page [data-aws-challenge-suggestion]");
  if (links.length) hide(links, Boolean(showChallengeLinks(route)));
  // Dicas dos desafios novos: ocultas durante exame ativo, inclusive se o exame começa em outra aba.
  const hints = allHints.filter((node) => !node.hasAttribute("data-study-guidance"));
  if (hints.length) hide(hints, challengeGuidanceVisible(route.certification, route.foundation));
  if (studyHints.length) hide(studyHints, showStudyHints);
  refreshStudyJourneyReturnLabels();
  if (focusedTop !== null && document.activeElement === focused)
    window.scrollBy({ top: focused.getBoundingClientRect().top - focusedTop, behavior: "instant" });
}

function refreshLibraryProgress() {
  if (state.view !== "aws-library") return;
  const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  refreshChallengeLinks(route);
  if (libraryDiscovery.module && libraryDiscoveryRoute(route))
    libraryDiscovery.module.updateDiscoveryProgress($(".aws-library-page"), route.certification, libraryCatalogOptions(route));
  // O bloco de leitura concluída acabou de entrar na ficha.
  holdFocusedControl();
}

function loadAwsLibraryStudy() {
  const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  const { home, unknown, certification, comparison, foundation, service, flashcards, challenge } = route;
  if (home || unknown || certification.status === "preparing") return;
  if (challenge !== undefined) {
    loadLibraryModule(challengeModule);
    return;
  }
  if (libraryDiscoveryRoute(route)) {
    loadLibraryModule(libraryDiscovery);
    loadLibraryModule(learningModule);
    if (studentOnly()) studyJourney.loadPanel();
    return;
  }
  if (flashcards !== undefined) {
    loadLibraryModule(flashcardModule);
    loadLibraryModule(learningModule);
    return;
  }
  if (comparison === undefined) loadLibraryModule(libraryStudy);
  if (service) loadLibraryModule(libraryVisuals);
  if (comparison !== undefined || foundation || service) loadLibraryModule(libraryComparator);
  if (comparison || foundation || service) {
    loadLibraryModule(learningModule);
    loadLibraryModule(flashcardLinks);
  }
}

// Fragmento no endereço (#aws-library-…): abre o bloco recolhido que contém o alvo e leva o foco até ele. Vale para
// a abertura direta, a recarga e a troca de fragmento na mesma página (que chega por popstate e visitAwsLibrary). O
// alvo pode chegar depois (conteúdo carregado sob demanda), então a tentativa se repete a cada atualização da
// Biblioteca até encontrá-lo.
function revealLibraryFragment() {
  if (!pendingLibraryFragment || state.view !== "aws-library") return;
  let target = null;
  try { target = document.getElementById(decodeURIComponent(pendingLibraryFragment.slice(1))); } catch { pendingLibraryFragment = ""; }
  // No corpo ainda oculto à espera do diagrama, o fragmento continua pendente até ele aparecer.
  if (!target?.closest(".aws-library-page") || target.closest(".aws-library-editorial[hidden]")) return;
  pendingLibraryFragment = "";
  for (let details = target.parentElement?.closest("details"); details; details = details.parentElement?.closest("details")) details.open = true;
  if (!target.matches("summary, a[href], button, input, select, textarea")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
  libraryFragmentTarget = target;
}

// Conteúdo carregado depois (diagrama, fundamentos, prática) pode crescer acima do destino. Enquanto o foco continuar
// nele, o destino volta ao topo da janela a cada módulo que chega.
function holdLibraryFragment() {
  if (libraryFragmentTarget?.isConnected && document.activeElement === libraryFragmentTarget) libraryFragmentTarget.scrollIntoView({ block: "start" });
  else libraryFragmentTarget = null;
}

function libraryJourneyStep(path) {
  const { home, unknown, certification, challenge, flashcards } = resolveAwsLibraryRoute(path);
  if (home) return "library";
  if (unknown || certification?.id !== studyJourneyCertification) return null;
  if (flashcards !== undefined) return resolveFlashcardFilter(flashcards) ? "flashcards" : null;
  return challenge ? "challenge" : "library";
}

let flashSource = null;
function flashOwner() {
  const owner = state.me?.userId;
  return owner && !state.studentView && !state.classReport && (demo || sessionSubject() === owner) ? owner : null;
}

function currentFlashSource(back = false) {
  if (!flashSource || flashSource.owner !== flashOwner() || flashSource.generation !== sessionGeneration ||
      (flashSource.root && !studyGuidanceVisible())) return null;
  const key = journeyEntryKey();
  if (back) return key && key === flashSource.sourceEntry && flashSource.path === awsLibraryPath(location.search) ? flashSource : null;
  return key === flashSource.entry && flashSource.destination === awsLibraryPath(location.search) ? flashSource : null;
}

const returnIdentity = () => ({ owner: flashOwner(), generation: sessionGeneration });
// Mesma regra da volta pelos Flashcards: com exame em andamento ou histórico não confirmado, o desafio abre vazio.
const returnedChallenge = ({ challenge }) => studyGuidanceVisible() ? challenge : null;

function visitAwsLibrary(path, { push = false, journeyOrigin, followJourney = false, link } = {}) {
  if (!state.me || state.studentView || state.classReport) return;
  const previous = awsLibraryPath(location.search);
  const explicitReturn = link?.hasAttribute("data-flashcard-return");
  const returning = !push ? currentFlashSource(true) : explicitReturn && currentFlashSource();
  if (explicitReturn && returning?.path !== path) return render();
  if (link?.hasAttribute("data-flashcard-participants") && history.state?.flashOrigin?.owner !== flashOwner()) return;
  const step = push && libraryJourneyStep(path);
  const startsFromJourney = step && journeyOrigin && journeyEntryKey();
  const follow = startsFromJourney || (step && followJourney && studyJourneyReturnOrigin());
  if (startsFromJourney) startJourneyOrigin(journeyOrigin);
  else if (push && !follow) journeyReturnOrigin = null;
  if (push && previous !== path) {
    if (previous === null && !history.state?.guideReturn?.destination) history.replaceState({ portalView: state.view }, "", location.href);
    keepReturnPoint(link, returnIdentity());
    const source = resolveAwsLibraryRoute(previous);
    const { certification, flashcards } = resolveAwsLibraryRoute(path);
    const owner = flashOwner();
    // Uma única origem em memória. A entrada dos cartões permanece identificável
    // ao abrir uma ficha durante o estudo e voltar pelo histórico.
    if (step === "flashcards") flashSource = captureFlashcardSource(link, previous, {
      owner, generation: sessionGeneration, challengeRefs: source.challenge && challengeSummary(source.challenge)?.related,
    });
    else if (!journeyEntryKey()) flashSource = null;
    const flashOrigin = source.comparison && source.participants && owner &&
      certification?.id === source.certification?.id &&
      flashcards && resolveFlashcardFilter(flashcards)?.mode === "related" ? { owner, path: previous } : null;
    history.pushState(flashOrigin ? { flashOrigin } : {}, "", awsLibraryHref(path));
    if (step === "flashcards" && flashSource) flashSource.entry = journeyEntryKey();
    if (follow) rememberStudyJourneyStep(step);
  }
  state.view = "aws-library";
  libraryMainMenu = false;
  // A nova página só aplica o fragmento do próprio endereço; um fragmento antigo não fica pendente.
  pendingLibraryFragment = location.hash;
  loadAwsLibraryStudy();
  const point = !push && currentReturnPoint(returnIdentity());
  render(returning ? { flashReturn: returning } : point ? { challenge: returnedChallenge(point) } : undefined);
  if (point && restoreReturnPoint(point)) return;
  if (returning && focusFlashcardSource(returning)) return;
  const library = $(".aws-library-page");
  const title = library?.querySelector("h1");
  const fragment = location.hash;
  library?.scrollIntoView({ block: "start" });
  title?.focus({ preventScroll: true });
  title?.scrollIntoView({ block: "nearest" });
  // Com fragmento no endereço (voltar ou avançar no histórico), o destino tem prioridade sobre o título.
  if (fragment && !pendingLibraryFragment) {
    pendingLibraryFragment = fragment;
    revealLibraryFragment();
  }
  if (!push && !point?.source) keepFocusInView(libraryLoading);
}

function updateLibraryFilters(change) {
  const root = $(".aws-library-page");
  if (!root) return;
  const route = resolveAwsLibraryRoute(awsLibraryPath(location.search));
  if (libraryDiscoveryRoute(route)) {
    const key = libraryCatalogKey();
    const catalog = libraryFilters.catalog ??= new Map();
    catalog.set(key, { ...catalog.get(key), ...change });
    libraryDiscovery.module?.updateDiscoveryCatalog(root, route.certification, libraryCatalogOptions(route));
    return;
  }
  Object.assign(libraryFilters, change);
  const { certification, foundation, comparison } = route;
  if (comparison !== undefined) {
    libraryComparator.module?.updateComparisonResults(root, { query: libraryFilters.comparisonQuery, category: libraryFilters.comparisonCategory });
  } else if (foundation !== undefined) {
    libraryStudy.module?.updateFundamentalsResults(root, certification, { query: libraryFilters.foundationQuery, domain: libraryFilters.domain });
  }
}

function visitStudyJourney(push = false, returnOrigin) {
  if (!state.me || state.studentView || state.classReport) return;
  if (push) journeyReturnOrigin = null;
  const previous = studyJourneyPath(location.search);
  if (previous !== studyJourneyCertification) {
    if (push && previous === null && !history.state?.guideReturn?.destination) history.replaceState({ portalView: state.view }, "", location.href);
    const href = studyJourneyHref(studyJourneyCertification);
    if (push) {
      keepReturnPoint(null, returnIdentity());
      history.pushState({}, "", href);
    }
    else history.replaceState({}, "", href);
  }
  state.view = "study-journey";
  studyJourney.loadPanel();
  render(returnOrigin ? { returnOrigin } : undefined);
  if (returnOrigin) {
    if (studyJourney.focusReturnOrigin(returnOrigin)) return;
    if (journeyReturnOrigin === returnOrigin) journeyReturnOrigin = null;
  }
  // Sem a origem da Jornada (o Guia abre entradas próprias para cada seção), vale a da entrada do histórico.
  const point = !push && !returnOrigin && currentReturnPoint(returnIdentity());
  if (point && restoreReturnPoint(point)) return;
  $("main h1")?.scrollIntoView({ block: "start" });
}

function selectPortalView(view, button) {
  const previousView = state.view;
  if (view === "practice") return visitPractice("", { push: true });
  if (view === "aws-library") return visitAwsLibrary(awsLibraryHome, { push: true });
  if (view === "flashcards" && studentOnly()) return visitAwsLibrary(`${awsLibraryLegacyHome}/flashcards`, { push: true });
  if (view === "study-journey") return visitStudyJourney(true);
  journeyReturnOrigin = null;
  if (previousView === "practice" || previousView === "aws-library") keepReturnPoint(null, returnIdentity());
  if (previousView === "practice" && practicePath(location.search) !== null)
    history.pushState({ portalView: view }, "", practiceHref(null));
  if (previousView === "aws-library" && awsLibraryPath(location.search) !== null)
    history.pushState({ portalView: view }, "", awsLibraryHref(null));
  if (previousView === "study-journey" && studyJourneyPath(location.search) !== null)
    history.pushState({ portalView: view }, "", studyJourneyHref(null));
  const returning = ["student-pending", "reminders-batch", "activity-overview"].includes(previousView) && view === "overview";
  if (previousView === "overview" && view === "activity-overview")
    state.teacherFilters = { search: state.search, filter: state.filter, sort: state.sort, canvasActivityFilter: state.canvasActivityFilter };
  state.view = view;
  state.search = "";
  state.activityKind = "all";
  state.activityModule = "all";
  state.filter = button?.dataset.activityFilter || (button?.dataset.pending ? "pending" : "all");
  if (returning && state.teacherFilters) Object.assign(state, state.teacherFilters);
  if (view === "course-guide") {
    if (previousView !== "course-guide") state.guideTab = "rules";
    render();
    $("main h1")?.scrollIntoView({ block: "start" });
  } else if (view === "feedback") {
    // Página de origem: só a última tela antes do Feedback (valores aceitos pelo backend).
    if (previousView !== "feedback") state.feedbackOrigin = independentViews.includes(previousView) ? "" : state.code ? previousView : "onboarding";
    state.feedbackSent = false;
    feedbackChecked = feedbackFailure = feedbackPicked = null;
    busy(button, () => feedbackHandlers.loadMine());
  } else if (view === "admin-feedback") {
    state.adminFeedback.selectedId = null;
    busy(button, () => adminFeedbackHandlers.load(true));
  } else if (view === "access") busy(button, accessHandlers.loadAccess);
  else if (state.view === "reminders") busy(button, remindersHandlers.loadSender);
  else if (state.code && !state.report && view !== "import") busy(button, loadReport);
  else render();
}

window.addEventListener("popstate", () => {
  if (!state.me || state.studentView || state.classReport) return;
  const origin = currentJourneyOrigin();
  const key = journeyEntryKey();
  let returning;
  if (origin?.kind === "result") {
    if (journeyOriginForResult() && (origin.entryKey ? origin.entryKey === key : origin.returningByButton)) returning = origin;
    journeyReturnOrigin = null;
  } else if (origin?.kind === "study") {
    if (origin.entryKey === key && studyJourney.canReturnToStudyOrigin(origin)) {
      origin.returningByButton = false;
      returning = origin;
    } else if (!origin.routeEntries.has(key)) journeyReturnOrigin = null;
  }
  const libraryPath = awsLibraryPath(location.search);
  const path = practicePath(location.search);
  if (libraryPath !== null) visitAwsLibrary(libraryPath || awsLibraryLegacyHome);
  else if (path !== null) visitPractice(path);
  else if (studyJourneyPath(location.search) !== null) visitStudyJourney(false, returning);
  else if (["practice", "aws-library", "study-journey"].includes(state.view)) {
    const view = history.state?.portalView;
    const exists = portalViews().has(view);
    selectPortalView(exists && !["practice", "aws-library", "study-journey"].includes(view) ? view : "overview");
  }
});
document.addEventListener("click", (event) => {
  const libraryLink = event.target.closest("a[data-aws-library-path]");
  if (libraryLink && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
      && state.me && !state.studentView && !state.classReport) {
    event.preventDefault();
    if (libraryLink.closest("[data-study-guidance]") && !studyGuidanceVisible()) return refreshChallengeLinks();
    return visitAwsLibrary(libraryLink.dataset.awsLibraryPath, { push: true, link: libraryLink,
      journeyOrigin: studyJourney.captureStudyOrigin(libraryLink), followJourney: !!libraryLink.closest("main .aws-library-page"),
    });
  }
  const sectionLink = event.target.closest("a[data-aws-library-section], a[data-aws-compare-section], a[data-practice-review-section], a[data-practice-levels-link]");
  if (sectionLink && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    const target = document.getElementById(sectionLink.dataset.awsLibrarySection || sectionLink.dataset.awsCompareSection || sectionLink.hash.slice(1));
    if (target) {
      event.preventDefault();
      // Um alvo dentro de conteúdo recolhido abre antes o bloco (ou blocos) que o contém.
      for (let details = target.parentElement?.closest("details"); details; details = details.parentElement?.closest("details")) details.open = true;
      if (!target.matches("summary")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
      return;
    }
  }
  const practiceLink = event.target.closest("a[data-practice-route]");
  if (practiceLink && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey
      && state.me && !state.studentView && !state.classReport) {
    event.preventDefault();
    const { practiceRoute, practiceEntry, practiceResult, practicePlan } = practiceLink.dataset;
    if (practicePlan) return visitConfirmationPlan(practiceRoute, practicePlan);
    const quick = state.view === "aws-library" && practiceLink.closest(".aws-library-page") &&
      resolvePracticeRoute(practiceRoute).quickDomainId;
    if (quick && !studyGuidanceVisible()) return refreshChallengeLinks();
    const journeyOrigin = studyJourney.captureResultOrigin(practiceLink);
    return visitPractice(practiceRoute, { push: true, entry: practiceEntry, resultId: practiceResult,
      journeyOrigin, journeyStep: quick ? "quick" : undefined, link: practiceLink,
    });
  }
  const caseTitle = event.target.closest("details[data-wa-case]:not([open]) > summary");
  if (caseTitle && !event.defaultPrevented) {
    // A abertura nativa recolhe o caso anterior, inclusive a resposta. Preserve a posição do título acionado.
    const top = caseTitle.getBoundingClientRect().top;
    caseTitle.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (document.activeElement !== caseTitle || !caseTitle.parentElement.open) return;
      window.scrollBy({ top: caseTitle.getBoundingClientRect().top - top, behavior: "instant" });
      caseTitle.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    return;
  }
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-study-journey-return")) {
    button.focus({ preventScroll: true }); // o Safari não dá foco ao botão clicado, e a volta procura por ele
    return returnToStudyJourney(studyJourneyReturnOrigin());
  }
  if (button.dataset.studyReading) return studyJourney.markReading(button);
  if (button.hasAttribute("data-study-retry") && state.view === "study-journey") return studyJourney.loadPanel();
  if (button.hasAttribute("data-practice-menu-open")) return openPracticeNavigation();
  if (button.hasAttribute("data-library-menu-open")) return openLibraryDrawer();
  if (button.hasAttribute("data-library-menu-close")) return $("#library-navigation")?.close();
  if (button.hasAttribute("data-library-main-menu")) {
    // Troca só o menu: a rota, o histórico e o conteúdo da Biblioteca ficam como estão.
    libraryMainMenu = true;
    $("#library-navigation")?.close("render");
    render();
    return $('.sidebar nav [data-view="aws-library"]')?.focus({ preventScroll: true });
  }
  if (button.hasAttribute("data-practice-menu-close")) return closePracticeNavigation();
  if (button.hasAttribute("data-student-class-open")) return openStudentClassSheet();
  if (button.hasAttribute("data-student-class-close")) return $("#student-class-sheet")?.close();
  if (state.studentView && !allowedWhileViewing(button)) return;
  if (state.view === "aws-library") {
    if (button.dataset.flashcardAction) return runFlashcardAction(button);
    if (button.hasAttribute("data-aws-comparison-reset")) {
      updateLibraryFilters({ comparisonQuery: "", comparisonCategory: "" });
      $("#aws-compare-search")?.focus();
      return;
    }
    if (button.hasAttribute("data-aws-comparison-copy")) return libraryComparator.module?.copyComparisonLink($(".aws-library-page"));
    if (button.hasAttribute("data-aws-decision-check")) {
      // A leitura pode ter falhado depois da renderização e sem evento de outra aba.
      if (button.closest("[data-wa-case]")) refreshChallengeLinks();
      return libraryStudy.module?.checkDecision(button);
    }
    if (button.hasAttribute("data-aws-foundation-domain")) {
      const domain = button.dataset.awsFoundationDomain;
      updateLibraryFilters({ domain: domain === libraryFilters.domain ? "" : domain });
      $("#aws-foundations-results-title")?.focus();
      return;
    }
    if (button.hasAttribute("data-aws-foundations-reset")) {
      updateLibraryFilters({ foundationQuery: "", domain: "" });
      $("#aws-foundations-search")?.focus();
      return;
    }
    if (button.hasAttribute("data-aws-foundations-retry") || button.hasAttribute("data-aws-comparison-retry")) {
      loadAwsLibraryStudy();
      render();
      $(".aws-library-page h1")?.focus();
      return;
    }
    if (button.hasAttribute("data-aws-diagram-expand")) {
      const figure = button.closest(".aws-diagram");
      const canvas = figure.querySelector(".aws-diagram-scroll");
      const dialog = figure.querySelector("dialog");
      const frame = canvas.parentElement;
      // #67: a descrição textual da ficha (o mesmo nó, sem cópia) acompanha o desenho ampliado. Fora do modal a
      // ficha fica inerte; ao fechar, a descrição volta ao lugar marcado, com o estado aberto ou fechado.
      const description = figure.querySelector(".aws-diagram-description");
      const place = description && document.createComment("descrição do diagrama");
      description?.replaceWith(place);
      dialog.append(canvas);
      if (description) dialog.append(description);
      dialog.addEventListener("close", () => {
        frame.append(canvas);
        place?.replaceWith(description);
        button.focus();
      }, { once: true });
      dialog.showModal();
      return;
    }
    if (button.hasAttribute("data-aws-anim-open")) {
      libraryAnimations.loading ||= libraryAnimations.load().then((mod) => {
        libraryAnimations.module = mod;
        return mod;
      }).catch((error) => {
        libraryAnimations.loading = null;
        throw error;
      });
      void libraryAnimations.loading.then((mod) => mod.openInteractiveAnimation(button)).catch(() => {
        const slot = button.isConnected && button.closest("[data-aws-anim-slot]");
        if (!slot || slot.querySelector('[role="alert"]')) return;
        const alert = document.createElement("p");
        alert.className = "aws-anim-alert";
        alert.dataset.tone = "danger";
        alert.setAttribute("role", "alert");
        alert.textContent = "Não foi possível carregar a demonstração. Recarregue a página para tentar novamente.";
        slot.append(alert);
      });
      return;
    }
    if (button.hasAttribute("data-aws-library-more") && libraryDiscovery.module) {
      const pageSize = libraryDiscovery.module.libraryPageSize;
      const limit = libraryFilters.catalog?.get(libraryCatalogKey())?.limit ?? pageSize;
      updateLibraryFilters({ limit: limit + pageSize });
      $("#aws-discovery-page-list")?.querySelectorAll("[data-aws-discovery-ref]")[limit]?.focus();
      return;
    }
    if (button.hasAttribute("data-aws-discovery-retry")) {
      loadAwsLibraryStudy();
      render();
      return;
    }
    if (button.hasAttribute("data-aws-challenge-retry")) {
      loadLibraryModule(challengeModule);
      render();
      return;
    }
    if (button.hasAttribute("data-aws-library-reset")) {
      updateLibraryFilters({ query: "", essentials: false, favorites: false, unstudied: false, limit: null });
      $("#aws-library-search")?.focus();
      return;
    }
  }
  if (button.dataset.practiceDisplay) {
    const change = practiceHandlers.changeContent(button.dataset.practiceDisplay);
    if (change?.expired) focusPractice("question");
    else if (change) updatePracticeContent(button, change);
    return;
  }
  if (button.dataset.practiceAction) {
    if (button.dataset.practiceAction === "return-to-study-journey")
      return returnToStudyJourney(journeyOriginForResult() || journeyOriginForTrainingResult());
    if (button.dataset.practiceAction === "launch-mode") {
      const plan = practiceHandlers.selectedModePlan(button.dataset.practiceValue);
      if (plan) visitPractice(practiceExamPath(plan.exam), { push: true, plan,
        journeyStep: currentStudyJourneyStep()?.kind === "quick" ? "training" : undefined,
      });
      return;
    }
    const destination = practiceHandlers.action(button.dataset.practiceAction, button.dataset.practiceValue);
    if (["start", "start-local"].includes(button.dataset.practiceAction))
      rememberJourneyTrainingAttempt(currentStudyJourneyStep(), state.practice);
    if (destination) focusPractice(destination);
    return;
  }
  if (button.dataset.guideTab) return selectGuideTab(button.dataset.guideTab);
  const action = button.dataset.action;
  if (button.dataset.viewAsStudent)
    return busy(button, () => enterStudentView(button.dataset.viewAsStudent));
  if (button.dataset.fbOpen) {
    const opened = adminFeedbackHandlers.select(button.dataset.fbOpen);
    $("#fb-detail-title")?.focus();
    if (opened?.attachments) busy(null, () => feedbackHandlers.loadAttachments(opened.id));
    return;
  }
  if (button.dataset.fbPick) {
    pickerTarget = button.dataset.fbPick;
    imagePicker.multiple = pickerTarget === "form";
    imagePicker.click();
    return;
  }
  if (button.dataset.fbRemoveFile) {
    // Aluno: o botão some com a imagem; o foco vai ao botão de adicionar (ou ao Remover que sobrou, sem vaga).
    if (studentOnly()) ownFocus();
    feedbackHandlers.removeFile(button.dataset.fbRemoveFile);
    if (studentOnly()) showResult('[data-fb-pick="form"]', ".fb-files .fb-remove");
    return;
  }
  // Mensagem de "Meus feedbacks" (aluno): abrir e recolher. O foco volta ao botão; recolhida, a mensagem encolhe acima
  // dele, então ele é trazido de volta à vista.
  if (button.dataset.fbMessage) {
    const id = button.dataset.fbMessage, open = openMessages(), toggle = `[data-fb-message="${CSS.escape(id)}"]`;
    if (!open.delete(id)) open.add(id);
    ownFocus();
    render();
    restoreFocus(toggle);
    if (!open.has(id)) $(toggle)?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (button.dataset.fbToggleAttachments) {
    const id = button.dataset.fbToggleAttachments;
    const toggle = `[data-fb-toggle-attachments="${CSS.escape(id)}"]`;
    if (studentOnly()) ownFocus();
    if (state.feedbackAttachments[id]?.open) {
      feedbackHandlers.closeAttachments(id);
      restoreFocus(toggle);
    } else busy(button, () => feedbackHandlers.loadAttachments(id)).then(() => restoreFocus(toggle));
    return;
  }
  if (button.hasAttribute("data-fb-back")) {
    const opened = state.adminFeedback.selectedId;
    adminFeedbackHandlers.back();
    restoreFocus(`[data-fb-open="${CSS.escape(opened)}"]`, ".fb-open");
    return;
  }
  if (button.dataset.fbStatus !== undefined && state.view === "admin-feedback") {
    return busy(button, () => adminFeedbackHandlers.setFilter("status", button.dataset.fbStatus));
  }
  if (button.dataset.fbSave)
    return busy(button, () => {
      const status = $("#fb-status-select").value;
      return saveFeedbackStatus(button.dataset.fbSave, status);
    }).then(() => restoreFocus("#fb-status-select", ".fb-open"));
  if (button.dataset.fbViewAs) return busy(button, () => viewAsFromFeedback(button.dataset.fbViewAs));
  if (button.dataset.studentPending)
    return busy(button, () => remindersHandlers.loadPending(button.dataset.studentPending));
  if (button.dataset.view) {
    if (button.closest("#student-class-sheet")) $("#student-class-sheet").close();
    selectPortalView(button.dataset.view, button);
    return;
  }
  if (button.dataset.filter) {
    state.filter = button.dataset.filter;
    if (button.hasAttribute("data-teacher-shortcut")) {
      state.search = "";
      state.canvasActivityFilter = "all";
    }
    renderTeacherStudents();
    // Cartões do painel filtram a lista abaixo: leva a vista e o foco até ela (no celular a
    // lista fica fora da tela).
    const target = button.dataset.scrollTo && document.getElementById(button.dataset.scrollTo);
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
    }
    return;
  }
  if (button.dataset.revoke) {
    const userId = button.dataset.revoke;
    return busy(button, () => accessOperation({ kind: "revoke", target: userId }, (started) => accessHandlers.revokeInstructor(userId, started), "#aa-instructors-title"));
  }
  if (button.dataset.reject) {
    const userId = button.dataset.reject;
    return busy(button, () => accessOperation({ kind: "reject", target: userId }, (started) => accessHandlers.rejectRequest(userId, started), "#aa-requests-title"));
  }
  if (button.dataset.unlink) {
    const canvasId = button.dataset.unlink;
    return busy(button, () => accessOperation({ kind: "unlink", target: canvasId }, (started) => accessHandlers.unlinkStudent(canvasId, started), "#aa-students-count"));
  }
  if (button.dataset.startEditName) {
    accessHandlers.startEditName(button.dataset.startEditName);
    return;
  }
  if (button.hasAttribute("data-cancel-edit-name")) {
    accessHandlers.cancelEditName();
    return;
  }
  if (button.dataset.restore) return busy(button, () => restorePublication(button.dataset.restore));
  // Atualizar notas: mostrar ou ocultar as atividades sem notas preenchidas (o botão tem id: o foco continua nele).
  if (button.hasAttribute("data-import-unfilled")) {
    if (state.preview && !shownUnfilled.delete(state.preview)) shownUnfilled.add(state.preview);
    render();
    return;
  }
  if (action && actions[action]) busy(button, () => actions[action](button));
});
document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset?.studyFilter) return studyJourney.setFilter(target);
  if (target.dataset?.flashcardSetting && target.dataset.flashcardSetting !== "query") return updateFlashcardSetting(target);
  if (target.dataset?.awsCompareParticipant) {
    const { comparison, participants } = resolveAwsLibraryRoute(awsLibraryPath(location.search));
    return libraryComparator.module?.updateComparisonSelection($(".aws-library-page"), comparison, participants, target);
  }
  if (target.id === "aws-compare-category") return updateLibraryFilters({ comparisonCategory: target.value });
  if (target.id === "aws-foundations-domain") return updateLibraryFilters({ domain: target.value });
  if (target.dataset.awsDiscoveryFilter) return updateLibraryFilters({ [target.dataset.awsDiscoveryFilter]: target.checked, limit: null });
  if (target.dataset.practiceSetting === "timerVisible") {
    if (practiceHandlers.setting("timerVisible", target.checked)) {
      updatePracticeClock();
      if (!$("#practice-clock-region")) return;
      target.setAttribute("aria-checked", String(target.checked));
      $("#practice-clock-region").hidden = !target.checked;
      $("#practice-time-hidden").hidden = target.checked;
    } else { render(); focusPractice("question"); }
    return;
  }
  if (target.dataset.practiceSetting) return practiceHandlers.setting(target.dataset.practiceSetting, target.type === "checkbox" ? target.checked : target.value);
  if (target.dataset.practiceOption) {
    const destination = practiceHandlers.answer(target.dataset.practiceOption);
    if (destination) focusPractice(destination);
    return;
  }
  if (target.id === "cohort")
    busy(null, async () => {
      if (state.studentView) {
        forgetStudentView();
        state.view = "overview";
      }
      importHandlers.saveDraft();
      state.code = target.value;
      state.report = null;
      state.reportError = "";
      state.sender = null;
      state.senderLoading = false;
      state.senderError = "";
      importHandlers.restoreDraft();
      state.search = "";
      state.activityModule = "all";
      state.activityKind = "all";
      state.activityOverviewModule = "all";
      state.activityOverviewKind = "all";
      state.activityOverviewSort = "name";
      state.filter = "all";
      state.sort = "name";
      state.canvasActivityFilter = "all";
      state.studentQuery = "";
      state.studentResults = null;
      state.studentSearchError = "";
      state.studentSearchLoading = false;
      state.editingStudentId = null;
      if (independentViews.includes(state.view)) render();
      else if (state.view === "access" && admin()) await accessHandlers.loadAccess();
      else {
        state.view = "overview";
        await loadReport();
      }
    });
  if (target.id === "canvas-activity-filter") { state.canvasActivityFilter = target.value; renderTeacherStudents(); }
  if (target.id === "student-sort") { state.sort = target.value; renderTeacherStudents(); }
  if (["fb-filter-status", "fb-filter-type", "fb-filter-cohort"].includes(target.id)) {
    busy(null, () => adminFeedbackHandlers.setFilter(target.id.slice("fb-filter-".length), target.value));
  }
  // Expansão 9: a escolha fica no feedback aberto e o render liga Salvar status (ou o para, de volta ao status atual).
  if (target.id === "fb-status-select") {
    const item = state.adminFeedback.items.find((f) => f.id === state.adminFeedback.selectedId);
    if (item) statusPicks.set(item, target.value);
    render();
  }
  if (target.name === "fb-type") state.feedbackDraft.type = target.value;
  if (target.name === "fb-type") settleFeedbackProblem("type");
  if (target.id === "acknowledge-removed") importHandlers.setAcknowledgeRemoved(target.checked);
  if (target.id === "class-status-filter") {
    state.classFilter = target.value;
    render();
  }
  if (target.id === "requests-filter") {
    accessHandlers.setRequestsFilter(target.value);
  }
  if (target.id === "approved-instructor") {
    instructorPick = { owner: state.me, code: state.code, userId: target.value };
    render();
  }
  if (target.name === "cohort" && target.closest(".approve-form")) {
    if (approvePicks.owner !== state.me?.email) approvePicks = { owner: state.me?.email, picks: {} };
    // A escolha é deste pedido; "Selecione uma turma" a desfaz. O render libera ou para Vincular (o foco volta ao seletor).
    const user = target.closest(".approve-form").dataset.user;
    if (target.value) approvePicks.picks[user] = target.value;
    else delete approvePicks.picks[user];
    render();
  }
  if (target.id === "activity-overview-kind") { state.activityOverviewKind = target.value; render(); }
  if (target.id === "activity-overview-module") { state.activityOverviewModule = target.value; render(); }
  if (target.id === "activity-overview-sort") { state.activityOverviewSort = target.value; render(); }
  if (target.id === "activity-module") { state.activityModule = target.value; render(); }
  if (target.id === "activity-kind") {
    state.activityKind = target.value;
    render();
  }
  if (target.id === "status-filter") {
    state.filter = target.value;
    renderTeacherStudents();
  }
  if (target.dataset.activity) {
    // Marcada ou desmarcada entre as sem notas, a lista continua aberta (não some com o foco).
    if (state.preview && target.closest("#timp-unfilled")) shownUnfilled.add(state.preview);
    importHandlers.toggleActivity(target.dataset.activity, target.checked);
  }
  if (target.id === "csv-file") busy(null, () => pickCsv(target.files[0]));
});
document.addEventListener("input", (event) => {
  const goals = event.target.closest?.("[data-study-goals]");
  if (goals) return studyJourney.editGoals(goals);
  const id = event.target.id;
  if (id === "flashcard-query") return updateFlashcardSetting(event.target);
  if (id === "aws-compare-search") return updateLibraryFilters({ comparisonQuery: event.target.value });
  if (id === "aws-foundations-search") return updateLibraryFilters({ foundationQuery: event.target.value });
  if (id === "aws-library-search") return updateLibraryFilters({ query: event.target.value, limit: null });
  if (id === "fb-title" || id === "fb-description") {
    // Guarda o texto sem renderizar de novo (não tira o foco); só atualiza o contador.
    const key = id === "fb-title" ? "title" : "description";
    state.feedbackDraft[key] = event.target.value;
    const count = $(`#${id}-count`);
    if (count) count.textContent = `${event.target.value.length}/${key === "title" ? TITLE_MAX : DESCRIPTION_MAX}`;
    settleFeedbackProblem(key);
    return;
  }
  if (!["search", "class-search"].includes(id)) return;
  const value = event.target.value,
    position = event.target.selectionStart;
  if (id === "class-search") state.classSearch = value;
  else state.search = value;
  if (id === "search") renderTeacherStudents();
  else render();
  $(`#${id}`).focus();
  if (position != null)
    $(`#${id}`).setSelectionRange(position, position);
});
// Feedback do aluno: ao focar um campo de texto, o navegador só rola até o cursor; a descrição, mais alta, podia ficar com
// a borda de baixo atrás da barra inferior do celular. Quando o foco chega pelo Tab, o campo inteiro fica à vista (o recuo
// de rolagem da raiz desconta a barra). Só no Tab: clique e foco devolvido pelo render não rolam a tela.
document.addEventListener("keyup", (event) => {
  const field = event.target;
  if (event.key === "Tab" && field.id === "fb-description" && field.closest(".student-feedback")) field.scrollIntoView({ block: "nearest" });
});
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.matches('dialog form[method="dialog"]')) return;
  event.preventDefault();
  if (state.studentView) return;
  if (form.hasAttribute("data-study-goals")) return studyJourney.saveGoals(form);
  busy(
    form.querySelector('button[type="submit"], button:not([type])'),
    async () => {
      if (form.id === "feedback-form") {
        await submitFeedback();
      } else if (form.id === "import-form") {
        await checkImport();
      } else if (form.id === "cohort-form") {
        // Os campos são lidos antes do andamento (o render recria o formulário).
        const body = Object.fromEntries(new FormData(form)), code = String(body.code || "").trim().toUpperCase(), owner = state.me?.email;
        await accessOperation({ kind: "create", target: code }, async (started) => {
          started();
          await api.cohorts.create(body);
          await boot();
          if (state.me?.email === owner) notice(`Turma ${code} criada.`);
        }, "#aa-create-title");
      } else if (form.id === "cohort-settings-form") {
        const data = new FormData(form);
        const kc = Number(data.get("kc")), lab = Number(data.get("lab"));
        const canvasCourseId = data.get("canvasCourseId").trim() || null, autoSync = data.get("autoSync") === "on", code = state.code, owner = state.me?.email;
        await accessOperation({ kind: "settings", target: code }, async (started) => {
          started();
          await api.cohorts.saveSettings(code, { thresholds: { kc, lab }, canvasCourseId, autoSync });
          await boot();
          if (state.me?.email === owner) notice("Configurações da turma atualizadas.");
        }, "#aa-settings-title");
      } else if (form.id === "student-search-form") {
        await searchAccessStudents(() => accessHandlers.submitStudentSearch(form));
      } else if (form.dataset.editNameForm) {
        const canvasId = form.dataset.editNameForm;
        await accessOperation({ kind: "rename", target: canvasId }, (started) => accessHandlers.saveDisplayName(form, started), "#aa-students-count");
      } else if (form.id === "approved-instructor-form") {
        const userId = String(new FormData(form).get("userId") || ""), code = form.dataset.cohort;
        const pick = instructorPick;
        if (accessView().busy || pick.owner !== state.me || pick.code !== state.code || pick.code !== code || pick.userId !== userId) return;
        const request = state.requests.find((r) => r.userId === userId);
        await accessOperation({ kind: "link", target: userId, cohort: code, email: request?.email || "" }, async (started) => {
          const linked = await accessHandlers.linkApprovedInstructor(userId, code, started);
          if (linked && instructorPick === pick) instructorPick = { owner: null, code: "", userId: "" };
        }, "#aa-instructors-title");
      } else if (form.classList.contains("approve-form")) {
        const userId = form.dataset.user, cohort = String(new FormData(form).get("cohort") || "");
        if (!approvable(userId, cohort)) return;
        await accessOperation({ kind: "approve", target: userId, cohort }, (started) => accessHandlers.approveInstructor(userId, cohort, started), "#aa-requests-title");
      } else if (form.id === "signup-email-form") {
        // O foco fica no campo durante o envio e depois dele, com erro ou falha.
        form.elements.email.focus();
        await signupConfirmationHandlers.requestCode(form.elements.email.value);
      } else if (form.id === "signup-code-form") {
        // O código vai direto ao handler e sai do campo a cada tentativa, inclusive com erro.
        const input = form.elements.code, code = input.value;
        input.value = "";
        input.focus();
        await signupConfirmationHandlers.confirm(code);
      }
    },
  );
});

async function start() {
  try {
    // Relativa ao módulo: numa release em releases/<id>/ cada versão lê a própria config
    // (contrato em .github/scripts/frontend_release.py). No dist plano continua sendo /config.json.
    const loaded = await fetch(new URL("./config.json", import.meta.url), { cache: "no-store" })
      .then((r) => r.ok ? r.json() : null)
      .catch(() => null);
    const params = new URLSearchParams(location.search);
    if (!loaded || (!demo && (session() || params.has("code")) && !loaded.apiUrl)) {
      state.bootError = "Não foi possível carregar a configuração do portal.";
      render();
      return;
    }
    config = loaded;
    state.bootError = "";
    if (demo) {
      api.setTransport((await import("./demo.js")).demoAPI(demoRole));
      await boot();
      return;
    }
    const requestedCohort = params.get("turma");
    if (requestedCohort && /^[A-Z0-9-]{3,32}$/.test(requestedCohort)) {
      try { localStorage.setItem("avanca.pending-cohort", requestedCohort); } catch { /* Preferência de navegação. */ }
    }
    const studyAfterLogin = await callback(config);
    if (typeof studyAfterLogin === "string") history.replaceState({}, "", practiceHref(studyAfterLogin));
    if (studyAfterLogin?.libraryPath !== undefined) history.replaceState({}, "", awsLibraryHref(studyAfterLogin.libraryPath));
    if (studyAfterLogin?.journeyPath !== undefined) history.replaceState({}, "", studyJourneyHref(studyJourneyCertification));
    api.configure({ config, onSessionExpired: expireSession });
    if (session() && config.apiUrl) {
      await boot();
      const code = localStorage.getItem("avanca.pending-cohort");
      if (state.me && !state.bootError) {
        localStorage.removeItem("avanca.pending-cohort");
        if (code && teacher()) await loadClassReport(code);
      }
    } else {
      globalThis.portalAppearance?.account(null);
      publicPage();
    }
  } catch (err) {
    state.classReport = null;
    if (state.me) render();
    else publicPage();
    notice(err.message || "Não foi possível carregar o portal.", true);
  }
}
start();
