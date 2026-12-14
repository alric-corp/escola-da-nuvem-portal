import assert from "node:assert/strict";
import { test } from "node:test";
import { practiceModePath } from "../frontend/practice-navigation.js";
import {
  deriveStudyConfirmation, studyConfirmationPolicyD2, withStudyConfirmation,
} from "../frontend/study-confirmation.js";

const scope = { ownerId: "conta-fixture-a", certificationId: "clf-c02" };
const topicRef = "s:sqs";
const version = "reading-v1";
const zero = Date.parse("2026-12-01T00:00:00.000Z");
const hour = (offset) => zero + offset * 3_600_000;
const bank = { examId: "sim-a", bankId: "bank-a", bankVersion: "bank-a-v1" };
const bankB = { examId: "sim-b", bankId: "bank-b", bankVersion: "bank-b-v1" };
const question = (questionId, outcome, extra = {}) => ({
  ...bank, questionId, group: "q" + questionId, primaryRefs: [topicRef], outcome, ...extra,
});
const stock = (count, source = bank, start = 1) =>
  Array.from({ length: count }, (_, i) => question(start + i, undefined, source));
const attempt = (id, start, end, outcomes, extra = {}) => ({
  ...scope, ...bank, id, mode: "exam", status: "completed", confirmed: true, startedAt: hour(start), completedAt: hour(end),
  items: outcomes.map((outcome, i) => question(10 + i, outcome)), ...extra,
});
const initialError = attempt("original", -1, 0, ["error"]);
const newAttempt = (outcomes, extra = {}) => attempt("follow-up", 26, 27, outcomes, extra);
const reading = (at = 2, extra = {}) => ({ ref: topicRef, studiedAt: hour(at), studiedVersion: version, confirmed: true, ...extra });
const read = (record = reading(), extra = {}) => ({ ...scope, status: "ready", record, ...extra });
const seen = (groups = [], extra = {}) => ({ status: "ready", classify: ({ group }) => groups.includes(group) ? "observed" : "no-evidence", ...extra });
const evaluate = ({ observed = 26, attempts = [], readings = read(), history = {}, ...params } = {}, policy = studyConfirmationPolicyD2) =>
  deriveStudyConfirmation({ ...scope, topicRef, contentVersion: version, now: hour(observed), readings,
    history: { ...scope, status: "ready", attempts: [initialError, ...attempts], ...history },
    exposureAt: () => seen(), candidates: stock(5), practiceAvailable: true, ...params }, policy);

test("O4 começa só com erro avaliável e estudo datado, confirmado e da versão atual", () => {
  assert.equal(evaluate({ history: { attempts: [] } }).reason, "no-error");
  assert.equal(evaluate({ history: { attempts: [attempt("empty", -1, 0, ["omitted"])] } }).state, null);
  for (const record of [null, reading(-1), reading(0), reading(2, { studiedAt: null }),
    reading(2, { studiedVersion: "old-version" }), reading(2, { confirmed: false })]) {
    assert.equal(evaluate({ readings: read(record), observed: 40 }).state, "erro-recente");
  }
  assert.equal(evaluate({ readings: read(reading(), { status: "loading" }) }).reason, "reading-unavailable");
});

test("O4 aplica o intervalo no relógio e no começo efetivo da tentativa", () => {
  const boundary = hour(26);
  assert.equal(evaluate({ now: boundary - 1 }).reason, "spacing");
  const eligible = evaluate({ now: boundary, candidates: stock(3) });
  assert.equal(eligible.eligibleAt, boundary);
  assert.equal(eligible.state, "elegivel");
  assert.deepEqual(eligible.action.questionIds, [1, 2, 3]);
  const grades = ["correct", "correct", "correct"];
  const premature = newAttempt(grades, { startedAt: boundary - 1 });
  assert.equal(evaluate({ attempts: [premature], observed: 27 }).result, null);
  assert.equal(evaluate({ attempts: [newAttempt(grades, { startedAt: boundary })], observed: 27 }).result.passed, true);
  assert.equal(evaluate({ attempts: [{ ...premature, startedAt: null }], observed: 27 }).result, null);
  assert.equal(evaluate({ attempts: [newAttempt(Array(5).fill("correct"), { status: "expired" })], observed: 27 }).result, null);
  assert.equal(evaluate({ attempts: [newAttempt(Array(5).fill("correct"), { confirmed: false })], observed: 27 }).result, null);
  const crossBank = newAttempt([], { items: [question(11, "correct"), question(12, "correct"), question(13, "correct", bankB)] });
  assert.equal(evaluate({ attempts: [crossBank], observed: 27 }).result, null);
});

test("O4 orienta treino comum quando falta estoque no banco ou certeza sobre exposição", () => {
  const scenarios = [
    { candidates: stock(2), expected: "insufficient-stock" },
    { candidates: [...stock(2), ...stock(2, bankB, 10)], expected: "insufficient-stock" },
    { candidates: stock(3), exposureAt: () => seen(["q2"]), expected: "insufficient-stock" },
    { candidates: stock(3), exposureAt: () => seen([], { classify: ({ group }) => group === "q1" ? "possible" : "no-evidence" }),
      expected: "insufficient-stock" },
    { exposureAt: () => seen([], { status: "loading" }), expected: "exposure-unavailable" },
    { exposureAt: () => seen([], { limited: true }), expected: "exposure-unavailable" },
    { exposureAt: () => seen([], { unresolved: 1 }), expected: "exposure-unavailable" },
  ];
  for (const { expected, ...input } of scenarios) {
    const outcome = evaluate(input);
    assert.deepEqual([outcome.state, outcome.reason, outcome.studiedAt, outcome.result, outcome.action.path],
      ["estudado", expected, hour(2), null, "clf-c02/treino-rapido"]);
    assert.equal(outcome.action.kind, "study-confirmation-practice");
  }
  assert.equal(evaluate({ candidates: stock(2), practiceAvailable: false }).action, null);
  assert.equal(evaluate({ candidates: stock(2) }, { ...studyConfirmationPolicyD2, practiceFallback: false }).action, null);
});

test("O4 oferece treino comum após estudo por prática se a leitura da conta estiver indisponível", () => {
  const study = attempt("study", 1, 2, ["correct"], { mode: "study" });
  const unavailable = read(null, { status: "unavailable" });
  const input = { observed: 27, attempts: [study], readings: unavailable, candidates: [],
    exposureAt: () => assert.fail("A leitura indisponível impede avaliar a exposição para confirmação") };
  const outcome = evaluate(input);
  assert.deepEqual([outcome.state, outcome.reason, outcome.studiedAt, outcome.eligibleAt, outcome.result],
    ["estudado", "reading-unavailable", hour(2), hour(26), null]);
  assert.deepEqual([outcome.action?.kind, outcome.action?.path],
    ["study-confirmation-practice", practiceModePath(scope.certificationId, "quick")]);
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome] }), [outcome.action]);
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome], activeExam: true }), []);
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome],
    prescription: { status: "ready", topicRefs: [topicRef] } }), []);

  for (const overrides of [{ now: hour(26) - 1 }, { practiceAvailable: false }, { attempts: [] },
    { readings: { ...unavailable, status: "loading" } }, { readings: { ...unavailable, ownerId: "other-account" } },
    { readings: { ...unavailable, certificationId: "other-cert" } }]) {
    assert.equal(evaluate({ ...input, ...overrides }).action, null, JSON.stringify(overrides));
  }
  assert.equal(evaluate(input, { ...studyConfirmationPolicyD2, practiceFallback: false }).action, null);
  const followUp = newAttempt(["correct", "correct", "correct"]);
  const stillUnverified = evaluate({ ...input, attempts: [study, followUp] });
  assert.equal(stillUnverified.result, null);
  assert.deepEqual(stillUnverified.action, outcome.action);
});

test("D2 conserva a leitura confirmada e oferece treino comum quando o histórico está indisponível", () => {
  const input = { observed: 27, history: { status: "unavailable" },
    exposureAt: () => assert.fail("Histórico indisponível não permite inferir exposição") };
  const outcome = evaluate(input);
  assert.deepEqual([outcome.state, outcome.reason, outcome.errorAt, outcome.studiedAt, outcome.eligibleAt, outcome.result],
    [null, "history-unavailable", null, hour(2), null, null]);
  assert.equal(outcome.action?.kind, "study-confirmation-practice");
  assert.equal(outcome.action.path, practiceModePath(scope.certificationId, "quick"));
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome], prescription: { status: "loading" } }), []);
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome],
    prescription: { status: "ready", topicRefs: [topicRef] } }), []);
  assert.deepEqual(withStudyConfirmation({ recommendations: [], topics: [outcome], activeExam: true }), []);
  assert.equal(evaluate({ ...input, practiceAvailable: false }).action, null);
  assert.equal(evaluate({ ...input, readings: read(reading(2, { confirmed: false })) }).studiedAt, null);
  const noReading = evaluate({ ...input, readings: read(null, { status: "unavailable" }) });
  assert.deepEqual([noReading.state, noReading.studiedAt, noReading.result, noReading.action], [null, null, null, outcome.action]);
  for (const history of [{ status: "loading" }, { status: "unavailable", ownerId: "other-account" },
    { status: "unavailable", certificationId: "other-cert" }]) {
    const pending = evaluate({ ...input, history });
    assert.deepEqual([pending.studiedAt, pending.action], [null, null]);
  }
});

test("D2 oferece treino comum se a tentativa posterior não tem início confiável", () => {
  const followUp = newAttempt(["correct", "correct", "correct"], { startedAt: null });
  const input = { observed: 100, attempts: [followUp] };
  const outcome = evaluate({ ...input, exposureAt: () => assert.fail("O início da tentativa posterior é desconhecido") });
  assert.deepEqual([outcome.state, outcome.reason, outcome.studiedAt, outcome.eligibleAt, outcome.result],
    ["estudado", "start-time-unavailable", hour(2), hour(26), null]);
  assert.equal(outcome.action?.kind, "study-confirmation-practice");
  assert.equal(outcome.action.path, practiceModePath(scope.certificationId, "quick"));
  assert.equal(evaluate({ ...input, practiceAvailable: false }).action, null);

  const earlier = { ...followUp, completedAt: hour(25) };
  const foreign = { ...followUp, ownerId: "other-account" };
  assert.equal(evaluate({ ...input, attempts: [earlier, foreign] }).state, "elegivel");
  const later = attempt("later-confirmation", 48, 49, [], {
    items: [question(21, "correct"), question(22, "correct"), question(23, "correct")],
  });
  const verified = evaluate({ ...input, attempts: [followUp, later], exposureAt: () => seen(["q10", "q11", "q12"]) });
  assert.deepEqual([verified.state, verified.result.correct, verified.result.total], ["resultado-posterior", 3, 3]);
});

test("O4 ordena um banco e preserva grupos, versões e IDs exclusivos", () => {
  const items = [...stock(5, bankB, 20), ...stock(6).reverse(),
    question(1, undefined, { group: "alias-do-mesmo-id" }),
    question(7, undefined, { group: "q2" }),
    question(8, undefined, { certificationId: "other-cert" }),
    question(1, undefined, { bankVersion: "bank-a-v2" })];
  const outcome = evaluate({ candidates: items });
  assert.deepEqual([outcome.action.examId, outcome.action.bankId, outcome.action.bankVersion, outcome.action.questionIds],
    ["sim-a", "bank-a", "bank-a-v1", [2, 3, 4, 5, 6]]);
  assert.deepEqual(evaluate({ candidates: items.slice().reverse() }), outcome);
  assert.equal(evaluate({ candidates: [question(1), question(1, undefined, { group: "duplicate" }), question(2)] }).reason,
    "insufficient-stock");
});

test("O4 aplica 3/3, 4/4 e 4/5 sem usar questões posteriores para corrigir a amostra", () => {
  for (const [grades, expected] of [
    [["correct", "correct", "correct"], [3, 3, true]],
    [["correct", "correct", "error"], [2, 3, false]],
    [["correct", "correct", "correct", "correct"], [4, 4, true]],
    [["correct", "correct", "correct", "error"], [3, 4, false]],
    [["error", "correct", "correct", "correct", "correct", "correct"], [4, 5, true]],
    [["error", "error", "correct", "correct", "correct", "correct"], [3, 5, false]],
  ]) {
    const outcome = evaluate({ attempts: [newAttempt(grades)], observed: 27 });
    assert.equal(outcome.state, "resultado-posterior");
    assert.deepEqual([outcome.result.correct, outcome.result.total, outcome.result.passed], expected);
  }
  for (const omission of ["omitted", "partial", "unscorable"]) {
    assert.equal(evaluate({ attempts: [newAttempt([omission, "correct", "correct", "correct", "correct", "correct"])],
      observed: 27 }).result, null);
  }
});

test("O4 consulta exposição de antes do começo e exclui a própria tentativa", () => {
  const requests = [];
  const result = evaluate({ observed: 27, attempts: [newAttempt(["correct", "correct", "correct", "correct"])],
    exposureAt: (query) => {
      requests.push(query);
      return seen(query.excludeAttempt ? ["q10"] : []);
    } });
  assert.deepEqual(requests, [{ before: hour(26), excludeAttempt: { id: "follow-up", examId: bank.examId } }]);
  assert.deepEqual([result.result.correct, result.result.total], [3, 3]);
});

test("O4 só abre novo ciclo depois de outro erro e pode reconhecer prática posterior como estudo", () => {
  const passed = newAttempt(["correct", "correct", "correct", "correct", "error"]);
  const later = attempt("later-error", 28, 30, ["error"]);
  const study = attempt("later-study", 30.5, 31, ["correct"], { mode: "study" });
  const repeated = evaluate({ attempts: [later, passed, structuredClone(passed)], observed: 30 });
  assert.deepEqual([repeated.state, repeated.studiedAt, repeated.errorAt, repeated.result.passed],
    ["erro-recente", null, hour(30), true]);
  const studied = evaluate({ attempts: [study, later, passed], observed: 55 });
  assert.deepEqual([studied.state, studied.studiedAt, studied.eligibleAt], ["elegivel", hour(31), hour(55)]);
  assert.equal(evaluate({ attempts: [study, later, passed], observed: 55 },
    { ...studyConfirmationPolicyD2, allowPracticeAsStudy: false }).state, "erro-recente");

  const failed = newAttempt(["correct", "correct", "error"]);
  const failure = evaluate({ attempts: [failed], observed: 27 });
  assert.deepEqual([failure.reason, failure.errorAt], ["reestudo", hour(27)]);
  const priorPractice = attempt("study-before-failed", 1, 2, ["correct"], { mode: "study" });
  const redo = evaluate({ attempts: [priorPractice, failed], readings: read(reading(29)), observed: 53 });
  assert.deepEqual([redo.state, redo.result.passed], ["elegivel", false]);
  const unprovable = evaluate({ attempts: [failed], readings: read(reading(29)), observed: 53 });
  assert.deepEqual([unprovable.state, unprovable.result], ["elegivel", null]);
});

test("D2 mantém a evidência de estudo entre resultado insuficiente, reestudo e confirmação", () => {
  const study = attempt("study", 1, 2, ["correct", "correct", "correct"], { mode: "study" });
  const fail = newAttempt(["error", "correct", "correct"]);
  const restudy = attempt("restudy", 28, 29, ["correct", "correct", "correct"], { mode: "study" });
  const confirm = attempt("confirm", 53, 54, ["correct", "correct", "correct", "correct", "error"]);
  const readings = read(null);
  assert.equal(evaluate({ readings, observed: 0 }).state, "erro-recente");
  const waiting = evaluate({ attempts: [study], readings, now: hour(26) - 1 });
  assert.deepEqual([waiting.state, waiting.studiedAt, waiting.result], ["estudado", hour(2), null]);
  assert.equal(evaluate({ attempts: [study], readings }).state, "elegivel");

  const failed = evaluate({ attempts: [study, fail], readings, observed: 27 });
  assert.deepEqual([failed.state, failed.reason, failed.errorAt, failed.result.studiedAt],
    ["resultado-posterior", "reestudo", hour(27), hour(2)]);
  const studiedAgain = evaluate({ attempts: [study, fail, restudy], readings, observed: 30 });
  assert.deepEqual([studiedAgain.state, studiedAgain.studiedAt, studiedAgain.eligibleAt], ["estudado", hour(29), hour(53)]);
  assert.deepEqual(studiedAgain.result, failed.result);

  const passed = evaluate({ attempts: [study, fail, restudy, confirm], readings, observed: 54 });
  assert.deepEqual([passed.state, passed.errorAt, passed.result.studiedAt, passed.result.correct, passed.result.total, passed.result.passed],
    ["resultado-posterior", hour(27), hour(29), 4, 5, true]);
});

test("O4 preserva isolamento, ausência de histórico e independência de autoavaliações", () => {
  assert.deepEqual([deriveStudyConfirmation({}).state, deriveStudyConfirmation({}).reason], [null, "history-unavailable"]);
  assert.equal(evaluate({ history: { ownerId: "other-account" } }).reason, "history-unavailable");
  assert.equal(evaluate({ history: { certificationId: "other-cert" } }).reason, "history-unavailable");
  assert.equal(evaluate({ history: { status: "loading" } }).reason, "history-loading");
  assert.equal(evaluate({ history: { attempts: [{ ...initialError, ownerId: "other-account" }] } }).reason, "no-error");
  assert.equal(evaluate({ readings: read(reading(), { ownerId: "other-account" }) }).state, "erro-recente");
  assert.equal(evaluate({ readings: read(null), flashcards: [{ reviewedAt: hour(2), rating: "remembered" }] }).state, "erro-recente");

  const otherTopic = attempt("other-topic", 26, 27, ["correct"], { items: [question(7, "correct", { primaryRefs: ["s:s3"] })] });
  assert.equal(evaluate({ attempts: [otherTopic], observed: 27 }).result, null);
});

test("O4 data a evidência em Brasília e sinaliza resultado após o corte mensal", () => {
  const cut = hour(26.5);
  const result = evaluate({ attempts: [attempt("result", 26, 26.5, ["correct", "correct", "correct"])],
    observed: 27, periodUntil: cut }).result;
  assert.equal(result.date, "01/12/2026");
  assert.equal(result.afterPeriod, true);
  assert.equal(result.completedAt, cut);
  assert.equal(evaluate({ attempts: [newAttempt(["correct", "correct", "correct"])], observed: 27,
    periodUntil: hour(28) }).result.afterPeriod, false);
});

test("O4 respeita a prescrição, exame ativo e até uma ação em um plano de três", () => {
  const topic = evaluate(), fallback = evaluate({ candidates: stock(2), topicRef: "s:lex",
    history: { attempts: [attempt("lex-error", -1, 0, ["error"], { items: [question(1, "error", { primaryRefs: ["s:lex"] })] })] },
    readings: read(reading(2, { ref: "s:lex" })) });
  assert.equal(fallback.action.kind, "study-confirmation-practice");
  const resume = { key: "resume", kind: "resume" }, review = { key: "flashcards", kind: "review" };
  const quick = { key: "quick", kind: "quick" }, readingLink = { key: "reading", kind: "reading" };
  const recommendations = [resume, review, quick];
  const plan = (options = {}) => withStudyConfirmation({ recommendations, topics: [fallback, topic], ...options });
  assert.deepEqual(plan(), [resume, review, topic.action]);
  assert.deepEqual(plan({ activeExam: true }), recommendations);
  assert.deepEqual(plan({ prescription: { status: "loading" } }), recommendations);
  assert.deepEqual(plan({ prescription: { status: "ready", topicRefs: [topicRef] } }), [resume, review, fallback.action]);
  assert.deepEqual(plan({ prescription: { status: "ready", topicRefs: [topicRef, "s:lex"] } }), recommendations);
  assert.deepEqual(plan({ recommendations: [resume, review, readingLink, quick] }), [resume, review, readingLink]);
  assert.deepEqual(plan({ recommendations: [resume, topic.action], topics: [fallback, topic] }), [resume, topic.action]);
});

test("O4 preserva o Treino rápido quando o plano já oferece o mesmo destino", () => {
  const fallback = evaluate({ candidates: stock(2) });
  assert.equal(fallback.action.kind, "study-confirmation-practice");
  const quick = { key: "quick", kind: "quick", area: "practice", path: practiceModePath(scope.certificationId, "quick") };
  const resume = { key: "resume", kind: "resume" }, review = { key: "flashcards", kind: "review" };
  for (const recommendations of [[quick], [resume, review, quick]]) {
    assert.deepEqual(withStudyConfirmation({ recommendations, topics: [fallback] }), recommendations);
  }
  assert.deepEqual(withStudyConfirmation({ recommendations: [resume], topics: [fallback] }), [resume, fallback.action]);
  const eligible = evaluate();
  assert.deepEqual(withStudyConfirmation({ recommendations: [resume, review, quick], topics: [fallback, eligible] }),
    [resume, review, eligible.action]);
});

test("O4 exige que a política seja fornecida explicitamente", () => {
  const params = { ...scope, topicRef, now: hour(26), readings: read(), contentVersion: version,
    history: { ...scope, status: "ready", attempts: [initialError] }, candidates: stock(5), exposureAt: () => seen() };
  assert.deepEqual([deriveStudyConfirmation(params).reason, deriveStudyConfirmation(params).action],
    ["policy-unavailable", null]);
  assert.equal(deriveStudyConfirmation(params, { ...studyConfirmationPolicyD2, minQuestions: 6 }).state, null);
  const delayed = { ...studyConfirmationPolicyD2, intervalMs: 48 * 3_600_000 };
  assert.equal(deriveStudyConfirmation(params, delayed).reason, "spacing");
});
