import assert from "node:assert/strict";
import { test } from "node:test";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { buildLearningAnalytics, readLearningAnalyticsHistory } from "../frontend/learning-analytics.js";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceResult, startPractice } from "../frontend/practice.js";
import { importPracticeData } from "../frontend/practice-sync.js";

const now = new Date(2026, 11, 10, 12).getTime();
const day = (daysAgo) => new Date(2026, 11, 10 - daysAgo).getTime();
const sec = "f:seguranca";
const storage = "f:armazenamento";
const other = "s:complementar";
const indexContent = Object.fromEntries([sec, storage, other].map((key) => [key, [key, key, "clf-c02/" + key.slice(2)]]));

function bank(id, bankId, difficultyId = "hard") {
  return { id, bankId, difficultyId, available: true, minutes: 90,
    questions: Array.from({ length: 8 }, (_, index) => ({
      id: index + 1, correct: index === 2 ? ["a", "b"] : ["a"],
      options: ["a", "b", "c"].map((id) => ({ id })),
    })) };
}

const a = bank("mock-a", "mock-a");
const b = bank("mock-b", "mock-b-v1", "easy");
const a2 = bank(a.id, "mock-a-v2");
const exams = [a, b, a2];
const learning = createLearningIndex({ content: indexContent, questions: {
  [a.bankId]: { 1: [[sec], [other]], 2: [[sec], []], 3: [[sec], []], 4: [[sec], []],
    6: [[], [other]], 7: [[sec, storage, sec], []] },
  [b.bankId]: { 1: [[sec], []], 2: [[sec], []] },
  [a2.bankId]: { 1: [[sec], []], 2: [[sec], []] },
} }, exams);
const item = (id, exam, completedAt, answers, options = {}) => ({
  id, examId: exam.id, bankVersion: exam.bankId, mode: "study",
  questionIds: Object.keys(answers).map(Number), answers, status: "completed", completedAt, ...options,
});
const analyze = (attempts, options = {}) => buildLearningAnalytics({
  now, exams, learning, history: { source: "confirmed", status: "ready", attempts }, ...options,
});
const find = (result, key = sec) => result.topics.find((topic) => topic.key === key);
const sample = ({ answered, errors, errorRate, errorAttempts, distinctQuestions, recurring, rank }) =>
  ({ answered, errors, errorRate, errorAttempts, distinctQuestions, recurring, rank });

test("analytics separa completas, parciais, omitidas e respostas sem vínculo principal", () => {
  const attempt = item("attempt-a", a, day(1), {
    1: ["a"], 2: ["b"], 3: ["b"], 4: [], 5: ["b"], 6: ["b"], 7: ["b"],
  }, { questionIds: [1, 2, 3, 4, 5, 6, 7, 7],
    remoteResult: { total: 7, incorrect: 6, wrongIds: [2, 3, 4, 5, 6, 7] } });
  const frozen = JSON.stringify(attempt);
  const result = analyze([attempt]);
  assert.deepEqual(result.totals, {
    attempts: 1, expiredAttempts: 0, unscorableAttempts: 0, conflictingAttempts: 0,
    correct: 1, errors: 4, partial: 1, omitted: 1, unscorable: 0,
    unmapped: 2, unmappedErrors: 2, answered: 5, incomplete: 2, mapped: 3, mappedErrors: 2,
  });
  assert.deepEqual(sample(find(result)), { answered: 3, errors: 2, errorRate: 2 / 3,
    errorAttempts: 1, distinctQuestions: 3, recurring: false, rank: 1 });
  assert.equal(find(result, storage).errors, 1);
  assert.equal(find(result, storage).status, "insufficient-sample");
  assert.equal(find(result, storage).rank, null);
  assert.equal(find(result, other), undefined);
  assert.equal(JSON.stringify(attempt), frozen);
});

test("revisões duplicadas cedem à confirmação mais nova; repetição legítima não vira novo item", () => {
  const old = item("imported", a, day(3), { 1: ["a"] }, { syncVersion: 1 });
  const confirmed = item(old.id, a, day(3), { 1: ["b"] }, { syncVersion: 3 });
  const repeated = item("new-attempt", a, day(2), { 1: ["b"] });
  const later = item("other-answer", a, day(1), { 2: ["a"] });
  const attempts = [old, confirmed, structuredClone(confirmed), repeated, later];
  const result = analyze(attempts);
  assert.deepEqual(result, analyze([...attempts].reverse()));
  assert.equal(result.totals.attempts, 3);
  assert.deepEqual(sample(find(result)), { answered: 3, errors: 2, errorRate: 2 / 3,
    errorAttempts: 2, distinctQuestions: 2, recurring: false, rank: 1 });
  assert.equal(find(result).improvement.otherQuestion, 1);
  assert.equal(find(result).open.errors, 2);

  const tombstone = { ...confirmed, status: "discarded", completedAt: null, syncVersion: 4 };
  assert.equal(analyze([...attempts, tombstone]).totals.attempts, 2);
  const contradictory = { ...confirmed, answers: { 1: ["a"] } };
  const conflicting = analyze([...attempts, contradictory]);
  assert.equal(conflicting.totals.attempts, 2);
  assert.equal(conflicting.totals.conflictingAttempts, 1);
  assert.deepEqual(conflicting, analyze([contradictory, ...attempts].reverse()));

  const repeatedId = { ...confirmed, questionIds: [1, 1] };
  const options = { filters: { type: "training" } };
  const training = analyze([confirmed, repeatedId], options);
  assert.equal(training.totals.answered, 1);
  assert.deepEqual(analyze([repeatedId, confirmed], options), training);
});

test("melhora exige ordem temporal e o novo erro reabre o item sem apagar a melhora", () => {
  const rows = [
    item("first-error", a, day(6), { 1: ["b"] }),
    item("second-error", a, day(4), { 1: ["b"] }),
    item("different-item", a, day(3), { 2: ["a"] }),
  ];
  const equalTime = item("a-tie", a, day(4), { 1: ["a"] });
  assert.equal(find(analyze([...rows, equalTime])).open.errors, 1);
  const corrected = item("corrected", a, day(2), { 1: ["a"] });
  const improved = find(analyze([...rows, corrected]));
  assert.equal(improved.errorRate, 0.5);
  assert.equal(improved.status, "improvement-observed");
  assert.equal(improved.rank, null);
  assert.equal(improved.improvement.sameQuestion, 1);
  assert.equal(improved.improvement.resolved, 1);
  const reopened = find(analyze([...rows, corrected, item("reopened", a, day(1), { 1: ["b"] })]));
  assert.equal(reopened.errorRate, 0.6);
  assert.deepEqual(reopened.open, { questions: 1, errors: 1, attempts: 1, latestErrorAt: day(1), recurring: false });
  assert.deepEqual(reopened.improvement, { sameQuestion: 1, resolved: 0, otherQuestion: 1 });
});

test("banco e versão separam IDs numéricos iguais; ausências nunca usam índice ou gabarito da versão nova", () => {
  const attempts = [item("old", a, day(3), { 1: ["b"] }), item("new", a2, day(2), { 1: ["a"] }),
    item("different-exam", b, day(1), { 1: ["a"] })];
  const topic = find(analyze(attempts));
  assert.equal(topic.distinctQuestions, 3);
  assert.equal(topic.errorRate, 1 / 3);
  assert.equal(topic.open.questions, 1);
  assert.equal(topic.improvement.sameQuestion, 0);
  assert.equal(topic.improvement.otherQuestion, 2);
  assert.deepEqual(topic.questions.map(({ examId, bankVersion, questionId }) => [examId, bankVersion, questionId]),
    [[a.id, a2.bankId, 1], [a.id, a.bankId, 1], [b.id, b.bankId, 1]].sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
  const missingBank = analyze(attempts, { exams: [a2, b] });
  assert.equal(missingBank.totals.unscorableAttempts, 1);
  assert.equal(missingBank.totals.unscorable, 1);
  assert.equal(missingBank.totals.unmapped, 0);
  assert.equal(find(missingBank).status, "insufficient-sample");
  const legacy = analyze([{ ...attempts[0], bankVersion: undefined }], { exams: [a2] });
  assert.equal(legacy.totals.unscorableAttempts, 1, "o legado só admite a versão fixada pelo ID original");
  const retired = analyze([attempts[0]], { exams: [b] });
  assert.equal(retired.status, "no-evaluable-answers", "tentativa de banco fora do catálogo permanece na cobertura");
  assert.equal(retired.totals.unscorable, 1);
});

test("prioriza recorrência em aberto, depois razão exata, tentativas, recência, amostra e chave", () => {
  const refs = (names) => Object.fromEntries(names.map((name) => [name, [name, name, name]]));
  const names = ["f:a", "f:b", "f:amostra", "f:busca", "f:chave"];
  const sources = createLearningIndex({ content: refs(names), questions: {
    [a.bankId]: { 1: [["f:a"], []], 2: [["f:a"], []], 4: [["f:a"], []],
      5: [["f:b"], []], 6: [["f:b"], []], 7: [["f:b"], []], 8: [["f:b"], []] },
    [b.bankId]: { 1: [["f:amostra"], []], 2: [["f:amostra"], []],
      4: [["f:busca", "f:chave"], []], 5: [["f:busca", "f:chave"], []], 6: [["f:busca", "f:chave"], []] },
  } }, exams);
  // A teve recorrência histórica com 3/5, mas dois itens receberam acertos e só há um erro em aberto.
  const observations = [
    item("a1", a, day(7), { 1: ["b"] }), item("a2", a, day(6), { 2: ["b"] }),
    item("a3", a, day(2), { 1: ["a"], 2: ["a"], 4: ["b"] }),
    item("b1", a, day(7), { 5: ["b"], 7: ["a"] }), item("b2", a, day(6), { 6: ["b"] }),
    item("b3", a, day(5), { 8: ["a"] }), item("b4", a, day(4), { 8: ["a"] }),
  ];
  function ranking(records) { return analyze(records, { learning: sources }).topics.filter(({ rank }) => rank !== null); }
  const [first, second] = ranking(observations);
  assert.deepEqual([first.key, second.key], ["f:b", "f:a"]);
  assert.equal(first.open.recurring, true);
  assert.equal(second.recurring, true);
  assert.equal(second.open.recurring, false);
  assert.equal(second.errorRate, 3 / 5);
  assert.equal(first.errorRate, 2 / 5);

  function series(prefix, incorrect, correct, wrongId, rightId, date = day(4)) {
    const errors = Array.from({ length: incorrect }, (_, i) => item(prefix + "e" + i, b, date, { [wrongId]: ["b"] }));
    const acertos = Array.from({ length: correct }, (_, i) => item(prefix + "c" + i, b, day(3), { [rightId]: ["a"] }));
    return [...errors, ...acertos];
  }
  const nearTie = [...series("f01", 50, 50, 1, 2, day(2)), ...series("f02", 51, 50, 4, 5)];
  assert.deepEqual(ranking(nearTie).map(({ key }) => key), ["f:busca", "f:chave", "f:amostra"]);
  assert.deepEqual(ranking([...nearTie].reverse()), ranking(nearTie));
  const sameRate = [
    item("a", b, day(4), { 1: ["b"], 2: ["a"] }), item("a2", b, day(3), { 2: ["a"] }),
    item("b", b, day(4), { 4: ["b"], 5: ["a"] }), item("b2", b, day(3), { 5: ["a"] }),
  ];
  assert.deepEqual(ranking(sameRate).map(({ key }) => key), ["f:amostra", "f:busca", "f:chave"]);
  sameRate[2].completedAt = day(3);
  assert.deepEqual(ranking(sameRate).map(({ key }) => key), ["f:busca", "f:chave", "f:amostra"]);
  const tiedSample = [sameRate[0], sameRate[1],
    item("b3", b, day(4), { 4: ["b"], 5: ["a"], 6: ["b"] }), ...series("correct", 0, 3, 4, 5)];
  assert.deepEqual(ranking(tiedSample).map(({ key }) => key), ["f:busca", "f:chave", "f:amostra"]);
  const moreAttempts = [...series("a", 2, 2, 1, 2, day(5)),
    item("b3", b, day(4), { 4: ["b"], 5: ["a"], 6: ["b"] }), ...series("correct", 0, 1, 4, 5)];
  assert.deepEqual(ranking(moreAttempts).map(({ key }) => key), ["f:amostra", "f:busca", "f:chave"]);
});

test("janelas móveis usam a conclusão efetiva e expiração terminal; mês congela o estado no limite exclusivo", () => {
  const atBoundaries = [89, 29, 6, 0].map((previousDays, index) => item("boundary-" + index, a,
    index === 3 ? now : day(previousDays), { 1: [index === 2 ? "a" : "b"] },
    { startedAt: day(91), mode: index % 2 ? "exam" : "study" }));
  for (const [days, index, totals] of [[7, 2, [2, 1]], [30, 1, [3, 2]], [90, 0, [4, 3]]]) {
    const before = item("before", a, atBoundaries[index].completedAt - 1, { 1: ["b"] });
    const future = item("future", a, now + 1, { 1: ["b"] });
    const { period, totals: result } = analyze([...atBoundaries, before, future], { filters: { days } });
    assert.equal(period.from, atBoundaries[index].completedAt);
    assert.deepEqual([result.answered, result.errors], totals);
  }
  assert.equal(analyze(atBoundaries).period.days, 30);
  assert.equal(analyze(atBoundaries, { filters: { days: 90, mode: "exam", difficulty: "hard" } }).totals.errors, 2);
  assert.equal(analyze(atBoundaries, { filters: { days: 90, mode: "study", difficulty: "easy" } }).status, "no-history");
  assert.equal(analyze(atBoundaries, { filters: { days: 90, type: "training" } }).totals.attempts, 4);
  const full = item("all-questions", a, day(1), {}, { questionIds: a.questions.map(({ id }) => id) });
  assert.equal(analyze([...atBoundaries, full], { filters: { type: "complete" } }).totals.omitted, a.questions.length);
  const end = Date.parse("2026-12-01T03:00:00Z");
  const month = { from: Date.parse("2026-11-01T03:00:00Z"), until: end };
  const expired = item("expired", a, end - 1, { 1: ["b"], 2: [] }, { status: "expired" });
  const December = item("after-close", a, end, { 1: ["a"] });
  const pending = item("pending-expiry", a, end - 1, { 1: ["a"] }, { status: "active" });
  const november = analyze([expired, December, pending], { range: month });
  assert.deepEqual(november.period, { ...month, days: null });
  assert.equal(november.totals.expiredAttempts, 1);
  assert.equal(november.totals.omitted, 1);
  assert.equal(find(november).open.errors, 1);
  assert.equal(find(november).improvement.sameQuestion, 0);
  assert.throws(() => analyze([], { range: { from: end, until: end } }), RangeError);
});

test("histórico vazio, índice ausente, falta de vínculos, zero erros e amostra pequena têm estados distintos", () => {
  const correct = item("clean", a, day(3), { 1: ["a"], 2: ["a"], 3: ["b", "a"] });
  assert.equal(analyze([]).status, "no-history");
  assert.equal(analyze([correct]).status, "no-errors");
  assert.equal(find(analyze([correct])).errorRate, 0);
  assert.equal(analyze([item("single", a, day(3), { 1: ["b"] })]).status, "insufficient-sample");
  assert.equal(analyze([item("missing", a, day(3), { 6: ["b"] })]).status, "no-mapping");
  assert.equal(analyze([item("partial", a, day(3), { 3: ["a"] })]).status, "no-evaluable-answers");
  assert.equal(analyze([correct], { learning: undefined }).status, "index-loading");
  const unavailable = analyze([correct], { learning: null });
  assert.equal(unavailable.status, "index-unavailable");
  assert.equal(unavailable.totals.unmapped, null);
  assert.equal(unavailable.totals.answered, 3);
  const noHistory = analyze([], { history: { source: "confirmed", status: "unavailable", attempts: [] } });
  assert.equal(noHistory.status, "unavailable");
  assert.equal(noHistory.totals, null);
});

test("uma lista malformada nunca interrompe a análise ou a avaliação de réplicas", () => {
  const broken = item("malformed-cache", a, day(3), {}, { questionIds: 2, syncVersion: 1, unscorable: true });
  const good = item("good-cache", b, day(2), { 1: ["a"] }, { syncVersion: 1 });
  const result = analyze([broken, good]);
  assert.equal(result.totals.correct, 1);
  assert.equal(result.totals.unscorableAttempts, 1);
  assert.deepEqual(result, analyze([broken, good, structuredClone(broken)]));
  const incompatible = { ...broken, questionIds: [1], answers: { 1: ["a"] }, unscorable: false };
  const conflicting = analyze([broken, good, incompatible]);
  assert.equal(conflicting.totals.correct, 1);
  assert.equal(conflicting.totals.conflictingAttempts, 1);
  assert.deepEqual(conflicting, analyze([incompatible, good, broken]));
});

test("cópias da mesma revisão com resultados incompatíveis são independentes da ordem", () => {
  const graded = item("graded", a, day(3), { 1: ["a"] }, { syncVersion: 2,
    remoteResult: { total: 1, incorrect: 1, wrongIds: [1] } });
  const invalidGrade = { ...graded, remoteResult: { ...graded.remoteResult, total: 2 } };
  const result = analyze([graded, invalidGrade]);
  assert.equal(result.totals.conflictingAttempts, 1);
  assert.equal(result.totals.answered, 0);
  assert.deepEqual(result, analyze([invalidGrade, graded]));
});

test("adaptador usa somente resultados confirmados da conta e preserva lacunas de versão e paginação", () => {
  const exam = practiceExamsFor("clf-c02")[0];
  const model = freshPractice(exam.id);
  const [question] = exam.questions;
  assert.equal(startPractice(model, { questionIds: [question.id], timeLimitMinutes: null }, day(3), () => 0.5), true);
  model.current.answers[question.id] = question.correct;
  assert.equal(finishPractice(model, day(2)), true);
  const record = { kind: "attempt", id: model.current.id, version: 1,
    data: { ...importPracticeData(model.current), status: "completed", result: practiceResult(model.current) } };
  const unavailableBank = { ...record, id: "old-version", data: { ...record.data, bankVersion: "unknown-version" } };
  const malformed = { ...record, id: "broken-cache", data: { ...record.data, questionIds: 2 } };
  const settings = { ownerId: "fixture-a", certificationId: "clf-c02", models: new Map([[exam.id, model]]) };
  const sync = {
    ownerId: settings.ownerId, certification: settings.certificationId, status: () => "conflict", hasLoaded: () => true,
    pending: () => [{ status: "pending" }, { status: "conflict" }],
    records: () => [record, record, unavailableBank, malformed],
  };
  const scoped = readLearningAnalyticsHistory({ ...settings, sync });
  assert.equal(scoped.attempts.length, 4);
  assert.equal(scoped.pending, 1);
  assert.equal(scoped.conflicts, 1);
  assert.equal(scoped.attempts[0].syncVersion, 1);
  assert.equal(scoped.attempts[2].unscorable, true);
  const totals = analyze([], { history: scoped, exams: [exam] }).totals;
  assert.equal(totals.attempts, 3);
  assert.equal(totals.correct, 1);
  assert.equal(totals.unscorableAttempts, 2);
  assert.equal(totals.unscorable, 1);
  const loading = readLearningAnalyticsHistory({ ...settings, sync: { ...sync, hasLoaded: () => false } });
  assert.equal(loading.status, "loading");
  assert.deepEqual(loading.attempts, []);
  assert.equal(readLearningAnalyticsHistory({ ...settings, sync: { ...sync, hasLoaded: () => false, status: () => "offline" } }).status,
    "unavailable");
  assert.equal(readLearningAnalyticsHistory({ ...settings, sync: { ...sync, status: () => "offline" } }).status, "ready");
  assert.deepEqual(readLearningAnalyticsHistory({ ...settings, ownerId: "fixture-b", sync }).attempts, []);
  assert.deepEqual(readLearningAnalyticsHistory({ ...settings, certificationId: "other-cert", sync }).attempts, []);
  assert.equal(readLearningAnalyticsHistory(settings).source, "local");
  assert.equal(readLearningAnalyticsHistory({ ...settings, localAvailable: false }).status, "unavailable");
});

const sns = "s:sns", sqs = "s:sqs";
const certificationId = "clf-c02";
const confusionExams = exams.map((exam) => ({ ...exam, certificationId }));
const choiceRow = (exam, questionId, options) => ({ examId: exam.id, bankVersion: exam.bankId, questionId, options });
const confusionMapV1 = {
  certificationId, version: 1,
  rows: [
    choiceRow(a, 1, { a: sqs, b: sns }),
    choiceRow(a, 2, { a: sns, b: sqs }),
    choiceRow(a, 5, { a: sqs, b: sns }),
    choiceRow(b, 1, { a: sqs, c: sns }),
  ],
  contrasts: [{ chosenRef: sns, correctRef: sqs, contrastRef: "c:mensageria-e-eventos" }],
};
const confusionAnalysis = (attempts, options = {}) => analyze(attempts, {
  exams: confusionExams, confusionMap: confusionMapV1, ...options,
});

test("O3 une apenas erros canônicos na janela e conta a cópia sincronizada uma vez", () => {
  const from = day(10), until = day(1);
  const first = item("first", a, from, { 1: ["b"], 3: ["a", "c"], 4: ["b"] }, { syncVersion: 2 });
  const second = item("second", b, until - 1, { 1: ["c"] }, { status: "expired" });
  const attempts = [
    first, structuredClone(first), { ...first, syncVersion: 1, answers: { 1: ["a"] } }, second,
    item("inverse", a, day(4), { 2: ["b"] }),
    item("new-version-without-map", a2, day(3), { 1: ["b"] }),
    item("at-end", b, until, { 1: ["c"] }),
    item("in-progress", b, day(2), { 1: ["c"] }, { status: "active" }),
  ];
  const options = { range: { from, until } };
  const frozen = JSON.stringify(attempts);
  const { totals, confusions } = confusionAnalysis(attempts, options);
  assert.deepEqual([totals.attempts, totals.errors], [4, 6]);
  assert.deepEqual(confusions, {
    status: "ready",
    coverage: { eligibleErrors: 5, mappedErrors: 3 },
    items: [{ chosenRef: sns, correctRef: sqs, occurrences: 2, distinctAttempts: 2, distinctQuestions: 2,
      latestAt: until - 1, contrastRef: "c:mensageria-e-eventos" }],
  });
  assert.deepEqual(confusionAnalysis([...attempts].reverse(), { ...options,
    confusionMap: { ...confusionMapV1, rows: [...confusionMapV1.rows].reverse() } }).confusions, confusions);
  assert.deepEqual(confusionAnalysis(attempts, { ...options, filters: { difficulty: "easy" } }).confusions.items, []);
  assert.equal(JSON.stringify(attempts), frozen);
});

test("O3 exige duas tentativas e mostra quantas identidades produziram a recorrência", () => {
  const first = item("same-attempt", a, day(3), { 1: ["b"], 5: ["b"] }, { questionIds: [1, 5, 5] });
  const incompleteSample = confusionAnalysis([first]);
  assert.equal(incompleteSample.confusions.status, "insufficient-sample");
  assert.deepEqual(incompleteSample.confusions.coverage, { eligibleErrors: 2, mappedErrors: 2 });
  assert.deepEqual(incompleteSample.confusions.items, []);

  const repeated = confusionAnalysis([item("first", a, day(3), { 1: ["b"] }), item("again", a, day(2), { 1: ["b"] })]);
  assert.equal(repeated.status, "insufficient-sample", "a amostra de temas segue sua própria regra");
  assert.deepEqual(repeated.confusions.items.map(({ distinctAttempts, distinctQuestions }) =>
    [distinctAttempts, distinctQuestions]), [[2, 1]]);
});

test("O3 conserva a direção e aproveita a comparação validada para os dois pares", () => {
  const attempts = [item("a1", a, day(5), { 1: ["b"], 2: ["b"] }),
    item("a2", a, day(3), { 2: ["b"] }), item("b1", b, day(2), { 1: ["c"] })];
  assert.deepEqual(confusionAnalysis(attempts).confusions.items.map(({ chosenRef, correctRef, contrastRef }) =>
    [chosenRef, correctRef, contrastRef]), [[sns, sqs, "c:mensageria-e-eventos"], [sqs, sns, "c:mensageria-e-eventos"]]);
});

test("O3 aplica revisão confirmada mais nova e exclui conflito da mesma revisão", () => {
  const first = item("first", a, day(3), { 1: ["b"] }, { syncVersion: 2 });
  const second = item("second", b, day(2), { 1: ["c"] }, { syncVersion: 2 });
  const corrected = { ...second, syncVersion: 3, answers: { 1: ["a"] } };
  assert.equal(confusionAnalysis([first, second]).confusions.items.length, 1);
  assert.deepEqual(confusionAnalysis([first, second, corrected]).confusions.items, []);
  const conflict = { ...corrected, syncVersion: 2 };
  const conflicted = confusionAnalysis([first, second, conflict]);
  assert.equal(conflicted.totals.conflictingAttempts, 1);
  assert.deepEqual(conflicted.confusions.items, []);
});

test("O3 separa cobertura da eventual taxa, do mapa indisponível e de histórico em carga", () => {
  const attempts = [item("first", a, day(4), { 1: ["b"] }), item("second", b, day(2), { 1: ["c"] }),
    item("correct", a, day(3), { 1: ["a"] }), item("third-choice", a, day(1), { 1: ["c"] })];
  const result = confusionAnalysis(attempts).confusions;
  assert.equal(result.items[0].occurrences, 2);
  assert.deepEqual(result.coverage, { eligibleErrors: 3, mappedErrors: 2 });
  assert.deepEqual(Object.keys(result.items[0]).sort(),
    ["chosenRef", "correctRef", "occurrences", "distinctAttempts", "distinctQuestions", "latestAt", "contrastRef"].sort());
  for (const [confusionMap, status] of [[undefined, "no-map"], [null, "unavailable"], [{ status: "loading" }, "loading"]]) {
    assert.deepEqual(confusionAnalysis(attempts, { confusionMap }).confusions,
      { status, coverage: { eligibleErrors: 3, mappedErrors: null }, items: [] });
  }
  const loading = { source: "confirmed", status: "loading", attempts };
  assert.deepEqual(confusionAnalysis(attempts, { history: loading }).confusions,
    { status: "loading", coverage: null, items: [] });
});

test("O3 não reaproveita mapa de outra certificação, associação contextual, empate conceitual ou correção divergente", () => {
  const attempts = [item("first", a, day(3), { 1: ["b"] }), item("second", a, day(2), { 1: ["b"] })];
  const sameConcept = { ...confusionMapV1, rows: [choiceRow(a, 1, { a: sqs, b: sqs })] };
  for (const confusionMap of [sameConcept, { ...confusionMapV1, rows: [choiceRow(b, 1, { a: sqs, b: sns })] }]) {
    assert.deepEqual(confusionAnalysis(attempts, { confusionMap }).confusions,
      { status: "no-mapping", coverage: { eligibleErrors: 2, mappedErrors: 0 }, items: [] });
  }
  const foreignMap = { ...confusionMapV1, certificationId: "other-cert" };
  assert.deepEqual(confusionAnalysis(attempts, { confusionMap: foreignMap }).confusions.items, []);
  const outOfScope = readLearningAnalyticsHistory({ ownerId: "fixture-b", certificationId, models: new Map(),
    sync: { ownerId: "fixture-a", certification: certificationId } });
  assert.deepEqual(confusionAnalysis(attempts, { history: outOfScope }).confusions,
    { status: "unavailable", coverage: null, items: [] });
  const gradeMismatch = item("stale-grade", a, day(3), { 1: ["a"] },
    { remoteResult: { total: 1, incorrect: 1, wrongIds: [1] } });
  const result = confusionAnalysis([gradeMismatch]);
  assert.equal(result.totals.errors, 1, "preserva a contagem do motor original");
  assert.equal(result.confusions.coverage.eligibleErrors, 0);
});

test("O3 ordena por tentativas, ocorrência, recência e chave, devolvendo até três pares", () => {
  const pairs = [[sns, sqs, 1], ["s:cloudwatch", "s:cloudtrail", 2], ["s:s3", "s:efs", 4],
    ["s:rds", "s:dynamodb", 5], ["s:iam", "s:organizations", 6]];
  const rows = pairs.map(([chosen, correct, questionId]) => choiceRow(a, questionId, { a: correct, b: chosen }));
  rows.push(choiceRow(a, 7, { a: sqs, b: sns }), choiceRow(a, 8, { a: "s:cloudtrail", b: "s:cloudwatch" }));
  const attempts = [
    item("one", a, day(7), { 1: ["b"], 2: ["b"], 4: ["b"], 5: ["b"], 6: ["b"], 7: ["b"], 8: ["b"] }),
    item("two", a, day(6), { 1: ["b"], 2: ["b"], 5: ["b"] }),
    item("three", a, day(5), { 1: ["b"] }),
    item("four", a, day(4), { 4: ["b"], 6: ["b"] }),
  ];
  const map = { ...confusionMapV1, rows };
  assert.deepEqual(confusionAnalysis(attempts, { confusionMap: map }).confusions.items.map(({ chosenRef }) => chosenRef),
    [sns, "s:cloudwatch", "s:iam"]);
  const duplicate = { ...map, rows: [...rows, rows[0]] };
  assert.equal(confusionAnalysis(attempts, { confusionMap: duplicate }).confusions.status, "unavailable");
});
