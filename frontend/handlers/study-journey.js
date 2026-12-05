import { state } from "../state.js";
import { $, demo, heading } from "../ui.js";
import { flashStoragePrefix } from "../aws-flashcards-storage.js";
import { practiceCertificationById, practiceExamsFor, practiceLevels } from "../practice-content.js";
import { studyJourneyCertification as certificationId } from "../study-journey-navigation.js";
import { isStudyPracticeStorageKey, studyPracticeModels } from "./practice.js";

const defaults = { mode: "all", difficulty: "all", days: 0 };
const reader = { load: async () => {
  const [page, storage] = await Promise.all([import("../pages/study-journey.js"), import("../study-journey-storage.js")]);
  return { ...page, ...storage };
} };
const panel = { load: async () => {
  const [data, resources] = await Promise.all([import("../study-journey.js"), import("../study-journey-resources.js")]);
  return { ...data, ...resources };
} };
let account;
let render, cachedFlashcards, learningForJourney;

export function configure(options) {
  render = options.render;
  cachedFlashcards = options.cachedFlashcards;
  learningForJourney = options.learningForJourney;
}

const allowed = () => !!state.me && !state.studentView && !state.classReport;
const browserStorage = (key) => {
  try { return window[key]; } catch { return null; }
};

function context() {
  if (!allowed() || !reader.module) return null;
  const owner = state.me.userId || state.me.email;
  if (!account || account.owner !== owner) {
    const store = reader.module.createStudyJourneyStorage({
      ownerId: owner, certificationId, local: browserStorage("localStorage"), locks: navigator.locks,
      memoryOnly: demo || !state.me.userId,
    });
    account = { owner, store, filters: { ...defaults }, feedback: "", visit: "", draft: null, refreshAt: Infinity, now: 0 };
  }
  return account;
}

export function reset() { account = null; }

async function load(entry) {
  if (entry.module || entry.loading) return;
  entry.loading = true;
  entry.error = false;
  try { entry.module = await entry.load(); }
  catch { entry.error = true; }
  finally {
    entry.loading = false;
    if (active()) refresh();
    else if (entry === reader) syncDom();
  }
}

export function loadPanel() {
  load(reader);
  load(panel);
}

const active = () => allowed() && state.view === "study-journey";

export function content() {
  const current = context();
  if (!current || !panel.module) return `<div class="study-journey">
    ${heading("CLF-C02", "Minha jornada de estudos", "")}
    ${reader.error || panel.error ?
      '<p role="alert">A jornada está indisponível. Tente carregar novamente.</p><button type="button" class="button secondary" data-study-retry>Tentar novamente</button>' :
      '<p role="status">Carregando seu progresso…</p>'}
  </div>`;
  const now = Date.now();
  const progress = current.store.read();
  const models = studyPracticeModels(certificationId);
  const flashcards = cachedFlashcards(state.me, certificationId) ?? panel.module.storedFlashcardSnapshot({
    me: state.me, certificationId, local: browserStorage("localStorage"), session: browserStorage("sessionStorage"),
    locks: navigator.locks, memoryOnly: demo || !state.me.userId,
  });
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  current.now = now;
  current.refreshAt = Math.min(tomorrow.getTime(), ...[...models.values()].flatMap(({ current }) =>
    current && !current.completedAt && current.deadline > now ? [current.deadline] : []),
  ...[...flashcards.progress.values()].flatMap(({ dueAt }) => dueAt > now ? [dueAt] : []));
  const hasHistory = [...models.values()].some(({ history }) => history.length);
  const model = panel.module.buildStudyJourney({
    certification: practiceCertificationById(certificationId),
    exams: practiceExamsFor(certificationId), levels: practiceLevels, models,
    content: panel.module.journeyContent, learning: hasHistory ? learningForJourney() : null,
    flashcards, progress, filters: current.filters, now,
  });
  return reader.module.studyJourneyPage(model, {
    filters: current.filters, status: current.feedback, storageWarning: current.store.warning(), goalsRevision: progress.goalsRevision,
  });
}

function readingSlot() {
  return allowed() && state.view === "aws-library" ? $(".aws-library-page [data-study-content]") : null;
}

function paintReading(slot, current, status = "") {
  const ref = slot.dataset.studyContent;
  const item = current.store.read().contents[ref];
  const focused = slot.contains(document.activeElement) ? document.activeElement.id : "";
  slot.innerHTML = reader.module.readingActions({ ref, studied: !!item?.studiedAt, favorite: !!item?.favorite,
    available: true, storageWarning: current.store.warning(), status });
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
}

export function syncDom() {
  if (active() && account?.draft) {
    const form = $("#study-journey-goals");
    if (form) for (const [name, value] of Object.entries(account.draft)) {
      if (form.elements.namedItem(name)) form.elements.namedItem(name).value = value;
    }
  }
  const slot = readingSlot();
  if (!slot) {
    if (account) account.visit = "";
    return;
  }
  if (!reader.module) return void load(reader);
  const current = context();
  paintReading(slot, current);
  const ref = slot.dataset.studyContent;
  if (current.visit !== ref) {
    current.visit = ref;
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
  await (favorite ? current.store.setFavorite(ref, value) : current.store.setStudied(ref, value));
  const visible = readingSlot();
  if (context() !== current || visible?.dataset.studyContent !== ref) return;
  const status = favorite ? (value ? "Adicionado aos favoritos." : "Removido dos favoritos.") :
    (value ? "Conteúdo marcado como estudado." : "Marcação de estudo removida.");
  paintReading(visible, current, status);
  document.getElementById(button.id)?.focus({ preventScroll: true });
}

export function setFilter(target) {
  if (!active() || !context()) return;
  const { studyFilter } = target.dataset;
  const { value } = target;
  if (studyFilter === "mode" && ["all", "study", "exam"].includes(value)) account.filters.mode = value;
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
  const { status } = await current.store.saveGoals(goals, Number(values.goalsRevision));
  if (context() !== current || !active()) return;
  current.draft = null;
  current.feedback = status === "saved" ? "Metas atualizadas." :
    status === "stale" ? "As metas mudaram em outra aba. Confira os valores atualizados." : "Não foi possível salvar as metas.";
  render();
}

export function refresh() {
  if (active()) render();
}

export function onStorage(key) {
  if (!allowed()) return;
  const current = context();
  if (active() && (key === null || key === current?.store.storageKey ||
      isStudyPracticeStorageKey(key, certificationId) ||
      (state.me.userId && key.startsWith(`${flashStoragePrefix(state.me.userId, certificationId)}.`)))) refresh();
  else if (current && (key === null || key === current.store.storageKey)) {
    const slot = readingSlot();
    if (slot) paintReading(slot, current);
  }
}

export function tick() {
  const now = Date.now();
  if (active() && account && (now >= account.refreshAt || now < account.now)) refresh();
}
