import assert from "node:assert/strict";
import { test } from "node:test";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { nextFlashReview } from "../frontend/aws-flashcards.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { practiceCertificationById, practiceExamsFor, practiceLevels } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, practiceResult, startPractice } from "../frontend/practice.js";
import { buildStudyJourney } from "../frontend/study-journey.js";
import { createStudyJourneyStorage, studyJourneyStorageKey } from "../frontend/study-journey-storage.js";
import { buildLearningIndex } from "../scripts/build-learning-index.mjs";

const certification = practiceCertificationById("clf-c02");
const exams = practiceExamsFor(certification.id);
const easy = exams.find(({ difficultyId }) => difficultyId === "easy");
const intermediate = exams.find(({ difficultyId }) => difficultyId === "intermediate");
const now = new Date(2026, 11, 10, 15).getTime();
const ago = (days) => new Date(2026, 11, 10 - days, 12).getTime();
const cloud = { title: "O que é computação em nuvem", path: "clf-c02/fundamentos/beneficios-da-nuvem" };
const sqs = { title: "Amazon SQS", path: "clf-c02/sqs" };
const compute = { title: "Comparação de computação", path: "clf-c02/comparador/computacao-elastica" };
const content = new Map([["f:beneficios-da-nuvem", cloud], ["s:sqs", sqs], ["c:computacao-elastica", compute]]);

function setup(options = {}) {
  return buildStudyJourney({ certification, levels: practiceLevels, exams, models: new Map(), content, now, ...options });
}

function addAttempt(model, { mode = "study", questionIds, completedAt = null, startedAt = completedAt - 60_000,
  timeLimitMinutes = null, answers = {} }) {
  assert.equal(startPractice(model, { mode, questionIds, timeLimitMinutes, shuffle: false }, startedAt, () => .25), true);
  model.current.answers = answers;
  if (completedAt !== null) assert.equal(finishPractice(model, completedAt), true);
  return model.current;
}

const correct = (question) => [question.id, question.correct];
const wrong = (question) => [question.id,
  [...question.correct.slice(1), question.options.find(({ id }) => !question.correct.includes(id)).id]];

test("primeira visita recomenda a primeira leitura e preserva o estado sem métricas", () => {
  const journey = setup();
  assert.equal(journey.exams.completed, 0);
  assert.equal(journey.exams.distinct, 0);
  assert.equal(journey.exams.byMode.study.latest, null);
  assert.equal(journey.history.byMode.exam.totals.percent, null);
  assert.equal(journey.flashcards, null);
  assert.deepEqual(journey.library.studied, { s: 0, f: 0, c: 0 });
  assert.deepEqual(journey.library.totals, { s: 1, f: 1, c: 1 });
  const firstReadingPath = "clf-c02/percurso-inicial/fundamentos/beneficios-da-nuvem";
  assert.deepEqual(journey.recommendations.map(({ key, path, entry }) => [key, path, entry]), [
    ["f:beneficios-da-nuvem", firstReadingPath, undefined],
  ]);
  const guided = resolveAwsLibraryRoute(firstReadingPath);
  const canonical = resolveAwsLibraryRoute(cloud.path);
  assert.equal(guided.startPathReading, true);
  assert.equal(canonical.startPathReading, undefined);
  assert.equal(guided.foundation, "beneficios-da-nuvem");
  assert.equal(canonical.foundation, guided.foundation);
});

test("prática e exame preservam gabarito e domínios com denominador por questão e incompletas separadas", () => {
  const model = freshPractice(easy.id);
  const [short, ...rest] = easy.questions;
  const multiple = rest.find(({ correct }) => correct.length > 1);
  const others = rest.filter((question) => question !== multiple).slice(0, 2);
  const first = addAttempt(model, { questionIds: [short.id], completedAt: ago(2), answers: Object.fromEntries([correct(short)]) });
  const second = addAttempt(model, { questionIds: [...others.map(({ id }) => id), multiple.id], completedAt: ago(1),
    answers: Object.fromEntries([wrong(others[0]), [multiple.id, multiple.correct.slice(0, 1)]]) });
  const exam = addAttempt(model, { mode: "exam", questionIds: [short.id], completedAt: ago(0),
    answers: Object.fromEntries([wrong(short)]) });
  const before = JSON.stringify(model);
  const journey = setup({ models: new Map([[easy.id, model]]) });
  const { study, exam: mock } = journey.history.byMode;
  assert.deepEqual(study.totals, { total: 4, correct: 1, wrong: 1, incomplete: 2, percent: 25 });
  assert.deepEqual(mock.totals, { total: 1, correct: 0, wrong: 1, incomplete: 0, percent: 0 });
  for (const row of journey.history.rows) {
    const original = model.history.find(({ id }) => row.id === id);
    const native = practiceResult(original);
    assert.equal(row.percent, native.percent);
    assert.equal(row.incomplete, native.unanswered);
    assert.equal(row.wrong + row.incomplete, native.incorrect);
  }
  for (const row of certification.domains) {
    const found = study.domains.find(({ id }) => id === row.id);
    const parts = [first, second].map((attempt) => practiceResult(attempt).domains.find(({ id }) => id === row.id));
    assert.equal(found.total, parts.reduce((sum, part) => sum + part.total, 0));
    assert.equal(found.correct, parts.reduce((sum, part) => sum + part.correct, 0));
  }
  assert.equal(journey.exams.distinct, 0);
  assert.equal(journey.exams.completed, 3);
  assert.equal(journey.exams.trainings, 3);
  assert.equal(journey.exams.byMode.study.latest, null);
  assert.equal(journey.exams.byMode.exam.latest, null);
  assert.equal(journey.history.byMode.study.recent[0].id, second.id);
  assert.equal(journey.history.byMode.exam.recent[0].id, exam.id);
  assert.equal(JSON.stringify(model), before);
});

test("filtros de histórico preservam o resumo geral e mostram ausência separada de 0%", () => {
  const model = freshPractice(easy.id);
  const mock = freshPractice(intermediate.id);
  const [question] = easy.questions, [mockQuestion] = intermediate.questions;
  addAttempt(model, { questionIds: [question.id], completedAt: ago(35), answers: Object.fromEntries([wrong(question)]) });
  addAttempt(model, { questionIds: [question.id], completedAt: ago(7), answers: Object.fromEntries([correct(question)]) });
  const recent = addAttempt(model, { questionIds: [question.id], completedAt: ago(6), answers: Object.fromEntries([wrong(question)]) });
  addAttempt(mock, { mode: "exam", questionIds: [mockQuestion.id], completedAt: ago(1), answers: Object.fromEntries([correct(mockQuestion)]) });
  const journey = setup({ models: new Map([[easy.id, model], [intermediate.id, mock]]),
    filters: { mode: "study", difficulty: "easy", days: "7" } });
  assert.equal(journey.exams.completed, 4);
  assert.equal(journey.exams.distinct, 0);
  assert.equal(journey.history.count, 1);
  assert.equal(journey.history.rows[0].id, recent.id);
  assert.equal(journey.history.byMode.study.totals.percent, 0);
  assert.equal(journey.history.byMode.exam.totals.percent, null);
  assert.equal(journey.history.byMode.study.difficulties.find(({ id }) => id === "easy").count, 1);
});

test("U16: a Jornada só conta simulados completos distintos na meta semanal e filtra os treinos", () => {
  const model = freshPractice(easy.id);
  const security = easy.questions.filter(({ domain }) => domain === "2").slice(0, 10);
  const quick = addAttempt(model, { questionIds: security.map(({ id }) => id), completedAt: now - 4000,
    answers: Object.fromEntries(security.map(correct)) });
  addAttempt(model, { mode: "exam", questionIds: [security[0].id], completedAt: now - 3000 });
  const full = addAttempt(model, { mode: "exam", questionIds: easy.questions.map(({ id }) => id),
    timeLimitMinutes: 90, completedAt: now - 1000, answers: Object.fromEntries(security.slice(0, 5).map(correct)) });
  const options = { practiceModes: true, models: new Map([[easy.id, model]]), progress: { goals: { examsPerWeek: 3 } } };
  const journey = setup(options);
  assert.equal(journey.exams.trainings, 2);
  assert.equal(journey.exams.distinct, 1);
  assert.equal(journey.goalProgress.examsPerWeek, 1);
  assert.equal(journey.goals.examsPerWeek, 3);
  assert.equal(journey.exams.reviewAvailable, true);
  assert.equal(journey.exams.byMode.study.latest, null);
  assert.equal(journey.exams.byMode.exam.latest.profile, "Simulado completo · Modo de exame · 90 min (padrão) · Condições de prova");
  assert.equal(journey.exams.byMode.exam.latest.percent, practiceResult(full).percent);
  assert.equal(journey.history.byMode.exam.totals.total, 66);
  const filters = setup({ ...options, filters: { type: "training" } });
  assert.equal(filters.history.count, 2);
  assert.equal(filters.history.byMode.study.recent[0].profile, "Treino · Segurança e conformidade · 10 de 65 questões · Modo de prática · Sem limite de tempo");
  assert.equal(filters.history.byMode.study.recent[0].percent, practiceResult(quick).percent);
});

test("tentativa ativa é retomável e a expirada fica separada sem concluir por conta própria", () => {
  const active = freshPractice(easy.id);
  const expired = freshPractice(intermediate.id);
  const question = easy.questions[0];
  const exam = addAttempt(active, { mode: "exam", questionIds: [question.id], startedAt: now - 60_000,
    answers: Object.fromEntries([wrong(question)]) });
  const activeBefore = JSON.stringify(active);
  addAttempt(expired, { questionIds: [intermediate.questions[0].id], startedAt: now - intermediate.minutes * 60_000,
    timeLimitMinutes: intermediate.minutes });
  const expiredBefore = JSON.stringify(expired);
  const journey = setup({ models: new Map([[easy.id, active], [intermediate.id, expired]]),
    learning: { reviewPlan() { throw new Error("Tentativa ativa não é avaliada pela jornada."); } } });
  assert.deepEqual(journey.exams.active.map(({ id }) => id), [exam.id]);
  assert.equal(journey.exams.expired[0].deadline, now);
  assert.equal(journey.exams.completed, 0);
  assert.equal(journey.exams.active[0].correct, undefined);
  assert.equal(journey.recommendations[0].entry, "resume");
  assert.equal(JSON.stringify(active), activeBefore);
  assert.equal(JSON.stringify(expired), expiredBefore);
});

test("ordena retomada, cartões devidos, erro real sem duplicação e conteúdo novo", () => {
  const index = buildLearningIndex();
  const learning = createLearningIndex(index);
  const question = intermediate.questions.find(({ id }) => id === 43);
  const model = freshPractice(intermediate.id);
  for (const day of [3, 2]) {
    addAttempt(model, { questionIds: [question.id], completedAt: ago(day), answers: Object.fromEntries([wrong(question)]) });
  }
  addAttempt(model, { questionIds: [question.id], completedAt: ago(1) });
  addAttempt(model, { questionIds: [question.id], startedAt: now - 60_000 });
  const active = model.current;
  const recommendations = learning.reviewPlan(model.history[1]).items;
  const first = recommendations[0];
  const contents = new Map([...content, ...recommendations.map((item) => [item.key, item])]);
  const flashcards = { cards: [{ id: "due" }, { id: "new" }], progress: new Map([
    ["due", nextFlashReview(null, "missed", now - 900_000)],
  ]), session: null };
  const journey = setup({ flashcards, learning, content: contents, models: new Map([[intermediate.id, model]]),
    progress: { lastViewed: { key: first.key, at: now - 300_000 } } });
  assert.equal(journey.exams.active[0].id, active.id);
  assert.deepEqual(journey.recommendations.slice(0, 3).map(({ key }) => key),
    [`exam:${intermediate.id}`, "flashcards", first.key]);
  assert.match(journey.recommendations[2].reason, /2 erros/);
  assert.equal(journey.recommendations.filter(({ key }) => key === first.key).length, 1);
  assert.equal(journey.history.mistakes.find(({ key }) => key === first.key).refCount, 2);
  assert.equal(journey.flashcards.due, 1);
  assert.equal(journey.flashcards.mistakes, true);
  const refreshed = setup({ flashcards, learning, content: contents, models: new Map([[intermediate.id, model]]),
    progress: { contents: { [first.key]: { studiedAt: now - 60_000 } } } });
  assert.equal(refreshed.recommendations.some(({ key }) => key === first.key), false);
});

test("metas contam cartões distintos revisados hoje, leituras explícitas e simulados distintos na semana", () => {
  const progress = {
    contents: {
      "s:sqs": { favorite: true, studiedAt: ago(1) },
      "f:beneficios-da-nuvem": { favorite: true, studiedAt: ago(9) },
      "c:computacao-elastica": { favorite: false, studiedAt: null },
      "s:removido": { favorite: true, studiedAt: now },
    },
    lastViewed: { key: "c:computacao-elastica", at: now },
    goals: { flashcardsPerDay: 5, contentsPerWeek: 3, examsPerWeek: 2, examDate: "2027-01-10" },
  };
  const first = freshPractice(easy.id), second = freshPractice(intermediate.id);
  for (const day of [2, 1]) addAttempt(first, { questionIds: [easy.questions[0].id], completedAt: ago(day) });
  addAttempt(second, { questionIds: [intermediate.questions[0].id], completedAt: ago(9) });
  const cards = [{ id: "today" }, { id: "scheduled" }, { id: "new" }];
  const reviews = new Map([
    ["today", { ...nextFlashReview(null, "missed", now - 900_000), count: 3 }],
    ["scheduled", nextFlashReview(null, "recalled", now - 800_000)],
  ]);
  const journey = setup({ models: new Map([[easy.id, first], [intermediate.id, second]]),
    flashcards: { cards, progress: reviews, session: { finished: false } }, progress });
  assert.deepEqual(journey.goalProgress, { flashcardsPerDay: 2, contentsPerWeek: 1, examsPerWeek: 0 });
  assert.equal(journey.goals.examDate, "2027-01-10");
  assert.deepEqual(journey.library.studied, { s: 1, f: 1, c: 0 });
  assert.deepEqual(journey.library.favorites.map(({ key }) => key), ["s:sqs", "f:beneficios-da-nuvem"]);
  assert.equal(journey.library.lastViewed.key, "c:computacao-elastica");
  assert.deepEqual(journey.flashcards.recall, { missed: 1, hard: 0, recalled: 1 });
  assert.equal(journey.flashcards.next, reviews.get("scheduled").dueAt);
  assert.equal(journey.flashcards.newCards, 1);
  assert.equal(journey.flashcards.session, true);
  assert.equal(journey.flashcards.mistakes, false);
  assert.deepEqual(journey.recommendations.filter(({ key }) => key === "flashcards").map(({ title }) => title),
    ["Retomar sessão de Flashcards"]);
  assert.ok(journey.recommendations.every(({ key }) => key !== "c:computacao-elastica"));
});

test("a agenda da Jornada conta vencidas, amanhã e o limite de sete dias a partir dos prazos confirmados", () => {
  const tomorrow = new Date(2026, 11, 11).getTime();
  const dayAfter = new Date(2026, 11, 12).getTime();
  const weekLimit = new Date(2026, 11, 17, 15).getTime();
  const confirmed = new Map([now, tomorrow, dayAfter - 1, dayAfter, weekLimit, weekLimit + 1]
    .map((dueAt, index) => [String(index), nextFlashReview(null, "missed", dueAt - 600_000)]));
  const provisional = nextFlashReview(null, "missed", now);
  const journey = setup({ flashcards: {
    cards: [...confirmed.keys(), "pendente"].map((id) => ({ id })),
    progress: new Map([["pendente", provisional]]),
    agenda: { progress: confirmed, loading: false, pending: 1, conflicts: 0 },
  } });
  assert.equal(journey.flashcards.due, 1);
  assert.equal(journey.flashcards.next, tomorrow);
  assert.equal(journey.flashcards.tomorrow, 2);
  assert.equal(journey.flashcards.nextSeven, 4);
  assert.equal(journey.goalProgress.flashcardsPerDay, 1, "a meta de atividade mantém o progresso do estudo");
});

test("a dificuldade recente exige conclusão explícita da versão vigente", async () => {
  const learning = createLearningIndex(buildLearningIndex());
  const question = intermediate.questions.find(({ id }) => id === 43);
  const model = freshPractice(intermediate.id);
  const attempt = addAttempt(model, { questionIds: [question.id], completedAt: ago(1), answers: Object.fromEntries([wrong(question)]) });
  const item = learning.reviewPlan(attempt).items[0];
  const items = new Map([[item.key, { ...item, studyVersion: "r2", domains: [question.domain] }]]);
  const ownerId = "journey-revisions-fixture";
  const key = studyJourneyStorageKey(ownerId, "clf-c02");
  const memory = new Map([[key, JSON.stringify({ schema: 1, contents: {
    [item.key]: { favorite: true, studiedAt: now - 1000, studiedVersion: "r1" },
  }, lastViewed: { key: item.key, at: now - 500 }, goalsRevision: 0 })]]);
  const store = createStudyJourneyStorage({ ownerId, certificationId: "clf-c02", clock: () => now,
    local: { getItem: (id) => memory.get(id), setItem: (id, value) => memory.set(id, value) },
    locks: { request: async (_, action) => action() }, contentVersions: new Map([[item.key, "r2"]]) });
  const journey = () => setup({ learning, content: items, models: new Map([[intermediate.id, model]]), progress: store.read() });
  assert.equal(journey().recommendations[0].kind, "difficulty");
  assert.equal(journey().library.favorites[0].key, item.key);
  assert.equal(journey().evidence.find(({ id }) => id === question.domain).reading.completed, 0);
  assert.equal((await store.setStudied(item.key, true)).status, "saved");
  assert.ok(journey().recommendations.every(({ kind }) => kind !== "difficulty"));
  assert.equal(journey().evidence.find(({ id }) => id === question.domain).reading.completed, 1);
});

test("evidências por domínio usam o período e só incluem a última avaliação conhecida por cartão", () => {
  const bank = freshPractice(easy.id);
  const sample = easy.questions[0];
  const another = easy.questions.find(({ domain, id }) => domain === sample.domain && id !== sample.id);
  addAttempt(bank, { mode: "exam", questionIds: [sample.id, another.id], completedAt: ago(1), answers: Object.fromEntries([correct(sample)]) });
  const flashcards = { cards: [{ id: "a", domain: sample.domain }, { id: "b", domain: sample.domain }], progress: new Map([
    ["a", { ...nextFlashReview(null, "recalled", ago(2)), count: 8 }],
    ["b", { ...nextFlashReview(null, "missed", ago(9)), count: 3 }],
  ]) };
  const data = setup({ models: new Map([[easy.id, bank]]), flashcards, filters: { days: 7 } });
  const details = data.evidence.find(({ id }) => id === sample.domain);
  assert.equal(details.exam.total, 2);
  assert.equal(details.exam.percent, 50);
  assert.equal(details.exam.incomplete, 1);
  assert.equal(details.exam.count, 1);
  assert.deepEqual(details.recall, { missed: 0, hard: 0, recalled: 1 });
});

test("consulta nativa respeita a conta e retoma o estado mais recente sem regravar a tentativa", async (t) => {
  const { state } = await import("../frontend/state.js");
  const previousState = { me: state.me, view: state.view, practice: state.practice, studentView: state.studentView };
  const previousLocation = globalThis.location;
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    Object.assign(state, previousState);
    globalThis.location = previousLocation;
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  });
  globalThis.location = { hostname: "portal.test", search: "" };
  const attempts = await import("../frontend/handlers/practice.js");
  const persisted = new Map();
  const writes = [];
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key) => persisted.get(key) ?? null,
    setItem: (key, value) => writes.push([key, value]),
  } });

  state.me = { email: "aluno-a@invalid.example" };
  state.view = "practice";
  state.studentView = null;
  state.practice = null;
  const path = `clf-c02/easy/${easy.id}`;
  const key = practiceKey(state.me.email, easy.id);
  const model = freshPractice(easy.id);
  const question = easy.questions[0];
  addAttempt(model, { questionIds: [question.id, easy.questions[1].id], startedAt: Date.now() - 300_000 });
  persisted.set(key, JSON.stringify(model));
  assert.equal(attempts.navigate(path).model.current.index, 0);

  model.current.index = 1;
  model.current.flagged = [question.id];
  model.current.answers = Object.fromEntries([correct(question)]);
  persisted.set(key, JSON.stringify(model));
  const snapshot = attempts.studyPracticeModels("clf-c02");
  assert.deepEqual(snapshot.get(easy.id).current, model.current);
  assert.equal(attempts.isStudyPracticeStorageKey(key, "clf-c02"), true);
  assert.equal(attempts.isStudyPracticeStorageKey(key, "aif-c01"), false);
  assert.equal(attempts.navigate(path).model.current.index, 1);
  assert.equal(attempts.action("resume"), "question");
  assert.deepEqual(state.practice.model.current, model.current);
  assert.deepEqual(writes, []);

  state.me = { email: "aluno-b@invalid.example" };
  assert.equal(attempts.studyPracticeModels("clf-c02").get(easy.id).current, null);
  assert.equal(attempts.isStudyPracticeStorageKey(key, "clf-c02"), false);
  state.me = null;
  assert.equal(attempts.studyPracticeModels("clf-c02").size, 0);
});

// N5 (#65): uma próxima ação por vez. Portas (D-1 e G-1 opção A), deduplicação por tema e destino, #165 e estados.
globalThis.location ??= new URL("http://localhost/");
const { journeyNextActions, studyJourneyPage } = await import("../frontend/pages/study-journey.js");
const plainText = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const planSection = (html) => html.slice(html.indexOf('<section class="study-journey-plan"'), html.indexOf("</section>", html.indexOf('<section class="study-journey-plan"')));
const item = (key, kind, area = "library", path = key, extra = {}) => ({ key, kind, area, path, title: `Título ${key}`, reason: `Motivo ${key}.`, ...extra });

test("N5 · portas: exame em andamento mostra só a retomada; histórico não confirmado suspende a fila (G-1, opção A)", () => {
  const plan = [item("flashcards", "review", "library", "clf-c02/flashcards"), item("s:sqs", "difficulty")];
  const resume = item("exam:x", "resume", "practice", "p", { entry: "resume" });
  assert.deepEqual(journeyNextActions(plan, { examResume: resume }), { state: "exam", actions: [resume] });
  assert.deepEqual(journeyNextActions(plan, { examResume: resume, attemptHistoryReady: false }), { state: "exam", actions: [resume] },
    "exame local conhecido continua retomável com o histórico ainda não confirmado");
  assert.deepEqual(journeyNextActions(plan, { attemptHistoryReady: false }), { state: "history-loading", actions: [] });
  assert.deepEqual(journeyNextActions(plan, { attemptHistoryReady: false, attemptHistoryUnavailable: true }),
    { state: "history-unavailable", actions: [] });
  assert.deepEqual(journeyNextActions([], {}), { state: "empty", actions: [] });
});

test("N5 · deduplicação: um tema e um destino uma vez só; o tema da trilha individual (#165) fica com a trilha", () => {
  const confirmation = item("study-confirmation:s:sqs", "study-confirmation", "practice", "exam-a", { topicRef: "s:sqs", questionIds: [1, 2, 3] });
  const plan = [item("flashcards", "review", "library", "clf-c02/flashcards"), item("s:sqs", "difficulty", "library", "clf-c02/sqs"),
    confirmation, item("f:outro", "reading", "library", "clf-c02/sqs"), item("quick", "quick", "practice", "quick")];
  const { state, actions } = journeyNextActions(plan, {});
  assert.equal(state, "ready");
  assert.deepEqual(actions.map(({ key }) => key), ["flashcards", "s:sqs", "quick"],
    "a O4 do mesmo tema e a leitura com o mesmo destino não se repetem; a ordem é a recebida");
  const prescribed = journeyNextActions(plan, { prescribed: new Set(["s:sqs"]) }).actions.map(({ key }) => key);
  assert.deepEqual(prescribed, ["flashcards", "f:outro", "quick"]);
  // Determinismo: a mesma entrada dá a mesma saída, sem pontuação.
  assert.deepEqual(journeyNextActions(plan, {}), journeyNextActions(structuredClone(plan), {}));
});

test("N5 · página: uma ação principal com o motivo; o resto e o progresso ficam sob demanda", () => {
  const model = setup();
  const html = planSection(studyJourneyPage(model, { contentEntry: () => null }));
  assert.equal((html.match(/button primary/g) ?? []).length, 1);
  assert.match(plainText(html), /Por que esta ação: Leitura 1 de \d+ em “Comece por aqui”\./);
  assert.match(html, /<details id="study-journey-pending" class="study-journey-disclosure study-journey-pending">/);
  assert.match(plainText(html), /0 de \d+ leituras concluídas no percurso inicial/);
  assert.match(studyJourneyPage(model, { contentEntry: () => null, pendingExpanded: true }), /id="study-journey-pending"[^>]* open>/);
  assert.match(html, /data-study-journey-queue="ready"/);
});

test("N5 · página: estados de histórico não confirmado, exame e falta de evidência", () => {
  const loading = planSection(studyJourneyPage(setup(), { syncing: true, attemptHistoryReady: false, contentEntry: () => null }));
  assert.match(loading, /data-study-journey-queue="history-loading"/);
  assert.match(plainText(loading), /Confirmando seu histórico de simulados\./);
  assert.doesNotMatch(loading, /button primary|study-journey-pending|data-study-recommendation/, "sem CTA substituto nem pendências");
  const offline = planSection(studyJourneyPage(setup(), { syncing: true, attemptHistoryReady: false, attemptHistoryUnavailable: true,
    contentEntry: () => null }));
  assert.match(plainText(offline), /Não foi possível confirmar seu histórico de simulados agora\./);
  assert.match(offline, /role="status" data-study-journey-wait/);

  const model = freshPractice(intermediate.id);
  addAttempt(model, { mode: "exam", questionIds: [1, 2], startedAt: now - 60_000 });
  const examJourney = setup({ models: new Map([[intermediate.id, model]]) });
  const exam = planSection(studyJourneyPage(examJourney, { syncing: true, attemptHistoryReady: false, contentEntry: () => null }));
  assert.match(exam, /data-study-journey-queue="exam"/);
  assert.equal((exam.match(/button primary/g) ?? []).length, 1);
  assert.match(exam, /Retomar simulado/);
  assert.doesNotMatch(exam, /study-journey-pending|Ler conteúdo|Revisar cartões/);

  const done = { ...setup(), recommendations: [], nextReading: null };
  const empty = plainText(planSection(studyJourneyPage(done, { contentEntry: () => null })));
  assert.match(empty, /Ainda não há tentativas concluídas para indicar um tema\./);
  assert.match(empty, /Explorar a Biblioteca AWS/);
});
