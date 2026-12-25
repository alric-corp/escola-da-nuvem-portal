import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLearningAnalytics, readLearningAnalyticsHistory } from "../frontend/learning-analytics.js";
import { practiceCertificationById, practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceResult, startPractice } from "../frontend/practice.js";
import { buildStudyDomainTrends } from "../frontend/study-domain-trends.js";
globalThis.location ??= new URL("http://localhost/");
const { studyDomainTrends } = await import("../frontend/pages/study-domain-trends.js");

const certification = practiceCertificationById("clf-c02");
const bank = practiceExamById("clf-c02-65-v1");
const otherBank = practiceExamById("clf-c02-02-v1");
const ownerId = "estudante-n2-sintetico";
const now = new Date(2026, 10, 18, 18).getTime();
const hour = 3_600_000;
const domain = certification.domains.find(({ id }) => bank.questions.filter((q) => q.domain === id).length >= 9);
const questions = bank.questions.filter((q) => q.domain === domain.id);
const snapshot = (attempts, overrides = {}) => ({
  ownerId, certificationId: certification.id, source: "confirmed", status: "ready", attempts, ...overrides,
});
const analyticsPeriod = (days) => buildLearningAnalytics({
  history: { status: "loading", attempts: [] }, exams: [bank, otherBank], filters: { days }, now,
}).period;
const weeks = analyticsPeriod(7);

function terminal(id, {
  finished = now - hour, began = finished - hour, count = 8, correct = 6,
  mode = "exam", exam = bank, items = questions.slice(0, count), omissions = false,
} = {}) {
  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { questionIds: items.map((q) => q.id), mode, shuffle: false }, began));
  items.forEach((q, i) => {
    if (i < correct) model.current.answers[q.id] = [...q.correct];
    else if (!omissions) model.current.answers[q.id] = q.options.filter((option) => !q.correct.includes(option.id))
      .slice(0, q.correct.length).map((option) => option.id);
  });
  assert.ok(finishPractice(model, finished));
  const attempt = { ...model.history[0], id, bankVersion: exam.bankId, syncVersion: 1, status: "completed" };
  return { ...attempt, remoteResult: practiceResult(attempt) };
}

function compare(attempts, { days = 7, history = snapshot(attempts), filters = {}, examList = [bank, otherBank], account = ownerId } = {}) {
  return buildStudyDomainTrends({ ownerId: account, certification, exams: examList, history, period: analyticsPeriod(days),
    now, filters: { days, mode: "all", difficulty: "all", type: "all", ...filters } });
}

const domainMode = (model, mode = "exam", id = domain.id) => model.domains.find((row) => row.id === id)
  .modes.find((row) => row.mode === mode);

test("N2: 7, 30 e 90 dias usam a mesma fronteira de calendário da análise e nunca sobrepõem janelas", () => {
  for (const days of [7, 30, 90]) {
    const { from } = analyticsPeriod(days);
    const preceding = new Date(from);
    preceding.setDate(preceding.getDate() - days);
    const result = compare([
      terminal("início atual", { finished: from }),
      terminal("fim anterior", { finished: from - 1, correct: 4 }),
      terminal("início anterior", { finished: +preceding, correct: 2 }),
      terminal("fora da janela", { finished: +preceding - 1 }),
      terminal("leitura", { finished: now, correct: 2 }),
    ], { days });
    assert.equal(result.status, "ready");
    assert.deepEqual(result.periods, { current: { from, until: now + 1 }, previous: { from: +preceding, until: from } });
    const row = domainMode(result);
    assert.equal(row.current.attempts, 2);
    assert.equal(row.current.total, 16);
    assert.equal(row.current.correct, 8);
    assert.equal(row.previous.attempts, 2);
    assert.equal(row.previous.correct, 6);
    assert.equal(row.difference, 12.5);
  }
  assert.equal(compare([], { days: 0 }), null);
});

test("N2: compara apenas a modalidade e o domínio com oito avaliáveis nos dois períodos", () => {
  const result = compare([
    terminal("exame anterior", { finished: weeks.from - hour, correct: 4 }),
    terminal("exame atual", { correct: 6 }),
    terminal("prática anterior", { mode: "study", finished: weeks.from - hour, count: 7, correct: 5 }),
    terminal("prática atual", { mode: "study", count: 9, correct: 7 }),
  ]);
  assert.deepEqual(domainMode(result).current, {
    attempts: 1, total: 8, correct: 6, percent: 75, exposure: { confirmed: 8, notIdentified: 0, uncertain: 0 },
  });
  assert.equal(domainMode(result).previous.percent, 50);
  assert.equal(domainMode(result).difference, 25);
  assert.equal(domainMode(result, "study").state, "insufficient");
  assert.equal(domainMode(result, "study").difference, null);
  assert.equal(domainMode(result, "study").previous.total, 7);
  const emptyDomain = certification.domains.find(({ id }) => id !== domain.id);
  assert.equal(domainMode(result, "exam", emptyDomain.id).state, "no-results");
});

test("N2: diferença usa razões exatas antes de formatar a UI e mantém o denominador da correção", () => {
  const result = compare([
    terminal("posterior", { count: 9, correct: 8, omissions: true }),
    terminal("anterior", { count: 8, correct: 6, finished: weeks.from - hour, omissions: true }),
  ]);
  const row = domainMode(result);
  assert.equal(row.state, "compared");
  assert.equal(row.current.total, 9);
  assert.ok(Math.abs(row.difference - (8 / 9 - 6 / 8) * 100) < 1e-10);
  assert.match(studyDomainTrends(result), /\+13,9 pontos percentuais/);
});

test("N2: reenvio, revisão anterior e ordem de propriedades mantêm uma tentativa por identidade", () => {
  const attempt = terminal("id replicado");
  const revision = { ...attempt, syncVersion: 3 };
  const unordered = { ...structuredClone(revision), remoteResult: {
    ...revision.remoteResult, domains: [...revision.remoteResult.domains].reverse(),
  } };
  const result = compare([revision, unordered, attempt, structuredClone(attempt)]);
  assert.equal(result.status, "ready");
  const row = domainMode(result);
  assert.equal(row.current.attempts, 1);
  assert.equal(row.current.total, 8);
  assert.equal(row.state, "one-period");
  const newerResult = { ...terminal(attempt.id, { correct: 2 }), syncVersion: 4 };
  assert.equal(domainMode(compare([revision, newerResult])).current.correct, 2);
});

test("N2: conflito na mesma revisão ou associação inconsistente retira o resultado suspeito", () => {
  const first = terminal("mesma revisão");
  const result = structuredClone(first);
  result.remoteResult.domains.find(({ id }) => id === domain.id).correct = 4;
  const current = terminal("confirmada");
  const previous = terminal("anterior", { finished: weeks.from - hour });
  const invalid = terminal("nota não confirmada");
  delete invalid.remoteResult;
  const ready = compare([first, result, current, previous, invalid]);
  const row = domainMode(ready);
  assert.equal(ready.status, "partial");
  assert.equal(row.current.attempts, 1);
  assert.equal(row.current.correct, 6);
  assert.equal(row.state, "partial");
  assert.equal(row.difference, null);
  assert.equal(domainMode(compare([current, result]), "exam").current.attempts, 1);
});

test("N2: a classificação respeita o resultado autoritativo quando a cópia da resposta mudou", () => {
  const attempt = terminal("servidor");
  const stored = structuredClone(attempt.remoteResult);
  attempt.answers = {};
  const row = domainMode(compare([attempt]));
  assert.equal(row.current.correct, stored.correct);
  assert.deepEqual(attempt.remoteResult, stored);
});

test("N2: conta, certificação, carga inicial e indisponibilidade não viram zeros", () => {
  const attempt = terminal("isolada");
  for (const history of [
    snapshot([attempt], { ownerId: "outra-conta" }),
    snapshot([attempt], { certificationId: "outra-certificação" }),
    snapshot([attempt], { source: "local" }),
    snapshot([attempt], { status: "unavailable" }),
  ]) {
    const result = compare([attempt], { history });
    assert.equal(result.status, "unavailable");
    assert.deepEqual(result.domains, []);
  }
  assert.equal(compare([], { history: snapshot([], { status: "loading" }) }).status, "loading");
  assert.equal(compare([]).status, "no-results");
  const mismatchedSession = { ownerId: "outra-conta", certification: certification.id };
  const denied = readLearningAnalyticsHistory({ ownerId, certificationId: certification.id, sync: mismatchedSession });
  assert.equal(compare([], { history: denied }).status, "unavailable");
});

test("N2: exposição confirma resposta anterior, separa atribuição e usa somente a versão exata", () => {
  const [seen, assigned, unknown, fresh] = questions;
  const earlier = terminal("já respondida", { finished: weeks.from - 9 * hour, items: [seen], correct: 1 });
  const active = {
    ...terminal("atribuída", { began: weeks.from - 8 * hour, items: [assigned], correct: 0, omissions: true }),
    startedAt: weeks.from - 8 * hour, completedAt: null, status: "active",
  };
  const unknownTime = terminal("sem data de início", { finished: weeks.from - hour, items: [unknown], correct: 1 });
  delete unknownTime.startedAt;
  const sameNumber = otherBank.questions.find(({ id }) => id === fresh.id);
  assert.ok(sameNumber);
  const elsewhere = terminal("outro banco", { exam: otherBank, finished: weeks.from - hour, items: [sameNumber], correct: 1 });
  const current = terminal("observada", { items: [seen, assigned, unknown, fresh] });
  const confirmedTail = compare([earlier, active, unknownTime, elsewhere, current]);
  assert.deepEqual(domainMode(confirmedTail).current.exposure, { confirmed: 1, notIdentified: 1, uncertain: 2 });

  const retired = { ...elsewhere, id: "versão antiga", examId: bank.id, bankVersion: "versão não publicada", unscorable: true };
  const partial = compare([earlier, current, retired]);
  assert.deepEqual(domainMode(partial).current.exposure, { confirmed: 1, notIdentified: 0, uncertain: 3 });
});

test("N2: exposição sem confirmação permanece incerta quando a leitura não está completa", () => {
  const one = terminal("única");
  for (const options of [{ pending: 1 }, { conflicts: 1 }, { unresolved: 1 }, { syncStatus: "offline" }]) {
    const result = compare([one], { history: snapshot([one], options) });
    assert.equal(result.status, "partial");
    const row = domainMode(result);
    assert.equal(row.current.attempts, 1);
    assert.deepEqual(row.current.exposure, { confirmed: 0, notIdentified: 0, uncertain: 8 });
    assert.equal(row.difference, null);
  }
});

test("N2: exposição de tentativa sobreposta só se confirma após um resultado anterior ao início", () => {
  const item = questions[0];
  const current = terminal("atual", { items: [item] });
  const overlapping = terminal("sobreposta", {
    items: [item], began: current.startedAt - hour, finished: current.startedAt + 1, correct: 1,
  });
  const result = compare([current, overlapping]);
  assert.equal(domainMode(result).current.exposure.confirmed, 0);
  assert.equal(domainMode(result).current.exposure.uncertain, 1);
});

test("N2: registro sem identidade inequívoca impede supor ausência de exposição", () => {
  const confirmed = terminal("confirmada");
  const missingId = { ...terminal("malformada"), id: 42 };
  const result = compare([confirmed, missingId]);
  assert.equal(result.status, "partial");
  assert.equal(domainMode(result).current.attempts, 1);
  assert.equal(domainMode(result).current.exposure.uncertain, 8);
});

test("N2: o filtro existente separa modalidades, dificuldade e tipo nos dois períodos", () => {
  const exam = terminal("exame", { count: 8 });
  const study = terminal("prática", { mode: "study", correct: 8 });
  const filtered = compare([exam, study], { filters: { mode: "study", difficulty: bank.difficultyId, type: "training" } });
  assert.equal(domainMode(filtered, "exam"), undefined);
  assert.equal(domainMode(filtered, "study").current.attempts, 1);
  assert.equal(compare([exam], { filters: { type: "complete" } }).status, "no-results");
});
