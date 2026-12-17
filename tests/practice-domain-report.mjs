import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultPracticeExamId, practiceCertificationForExam, practiceExamsFor } from "../frontend/practice-content.js";
import { practiceResult } from "../frontend/practice.js";
import { DOMAIN_MEETS_PERCENT, DOMAIN_MIN_EVALUATED, domainReport } from "../frontend/practice-domain-report.js";

const exam = practiceExamsFor("clf-c02")[0];
const examId = exam.id;
const certification = practiceCertificationForExam(examId);
const rule = { meetsPercent: 70, minEvaluated: 5 };
const byDomain = (id) => exam.questions.filter((question) => question.domain === id);
const attemptOf = (questions, pick) => ({ examId, completedAt: 1, questionIds: questions.map(({ id }) => id),
  answers: Object.fromEntries(questions.flatMap((question) => { const given = pick(question); return given ? [[question.id, given]] : []; })) });
const right = (question) => question.correct;
const wrong = (question) => [question.options.find(({ id }) => !question.correct.includes(id)).id];
const none = () => null;
const report = (attempt, options) => domainReport(practiceResult(attempt), certification, attempt, options);
const mixed = [...byDomain("1").slice(0, 6), ...byDomain("2").slice(0, 3), ...byDomain("3").slice(0, 10)];

test("o critério aprovado usa 75% e oito questões avaliáveis com as quatro fronteiras no mesmo relatório", () => {
  assert.equal(DOMAIN_MEETS_PERCENT, 75);
  assert.equal(DOMAIN_MIN_EVALUATED, 8);
  const samples = [["1", 8, 6], ["2", 8, 5], ["3", 7, 5]];
  const groups = samples.map(([id, total, correct]) => ({ questions: byDomain(id).slice(0, total), correct }));
  const hits = new Set(groups.flatMap(({ questions, correct }) => questions.slice(0, correct)));
  const result = report(attemptOf(groups.flatMap(({ questions }) => questions), (question) => hits.has(question) ? right(question) : wrong(question)));
  assert.deepEqual(result.criteria, { meetsPercent: 75, minEvaluated: 8, classified: true });
  assert.equal(result.classification, "ready");
  assert.deepEqual(result.domains.map(({ correct, total, state }) => [correct, total, state]), [
    [6, 8, "meets"], [5, 8, "needs_improvement"], [5, 7, "insufficient_evidence"], [0, 0, "not_evaluated"],
  ]);
  const one = report(attemptOf(byDomain("1").slice(0, 1), right));
  assert.equal(one.domains[0].state, "insufficient_evidence");
});

test("a classificação usa a proporção exata mesmo se a exibição arredonda para o limiar", () => {
  const seven = byDomain("1").slice(0, 7);
  const three = (question) => seven.indexOf(question) < 3 ? right(question) : wrong(question);
  const result = report(attemptOf(seven, three), { meetsPercent: 43, minEvaluated: 1 });
  assert.deepEqual([result.domains[0].percent, result.domains[0].state], [43, "needs_improvement"]);
});

test("tentativa aberta ou conclusão local aguardando servidor mantém o relatório neutro", () => {
  const closed = attemptOf(byDomain("1").slice(0, 8), right);
  const transitional = { ...closed, transitionPending: "finalize" };
  for (const result of [report({ ...closed, completedAt: null }), report(closed, { confirmed: false }), report(transitional)]) {
    assert.equal(result.classification, "unconfirmed");
    assert.deepEqual(result.domains.map(({ state }) => state), Array(4).fill("measured"));
    assert.equal(result.overall.correct, 8);
  }
});

test("uma associação incorreta por domínio deixa a classificação indisponível e preserva o resultado do servidor", () => {
  const one = byDomain("1").slice(0, 8);
  const two = byDomain("2").slice(0, 8);
  const attempt = attemptOf([...one, ...two], (question) => one.includes(question) ? right(question) : wrong(question));
  const valid = practiceResult(attempt);
  const inconsistent = structuredClone(valid);
  [inconsistent.domains[0].correct, inconsistent.domains[1].correct] = [0, 8];
  [inconsistent.domains[0].percent, inconsistent.domains[1].percent] = [0, 100];
  const untrusted = report({ ...attempt, remoteResult: inconsistent });
  assert.equal(untrusted.classification, "unavailable");
  assert.deepEqual(untrusted.domains.map(({ correct, state }) => [correct, state]), [[0, "measured"], [8, "measured"], [0, "measured"], [0, "measured"]]);
  assert.equal(untrusted.overall.correct, valid.correct);
  assert.equal(report({ ...attempt, bankVersion: "outra-versao" }).classification, "unavailable");
  const malformed = structuredClone(valid);
  malformed.domains[0].percent = "100";
  assert.equal(report({ ...attempt, remoteResult: malformed }).classification, "unavailable");
  const confirmed = report({ ...attempt, answers: {}, remoteResult: valid });
  assert.equal(confirmed.classification, "ready");
  assert.deepEqual(confirmed.domains.map(({ state }) => state), ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);
});

test("os pesos oficiais vêm dos metadados e somam 100, separados da distribuição real", () => {
  const result = report(attemptOf(mixed, right));
  assert.deepEqual(result.domains.map(({ weight }) => weight), [24, 30, 34, 12]);
  assert.equal(result.domains.reduce((sum, { weight }) => sum + weight, 0), 100);
  assert.deepEqual(result.domains.map(({ share }) => share), [32, 16, 53, 0]);
  assert.deepEqual(result.domains.map(({ title }) => title), certification.domains.map(({ title }) => title));
});

test("invariantes: totais e acertos somam o geral e o percentual do domínio é o de practiceResult", () => {
  const attempt = attemptOf(mixed, (question) => question.id % 2 ? question.correct : null);
  const base = practiceResult(attempt), result = domainReport(base, certification, attempt);
  assert.equal(result.domains.reduce((sum, { total }) => sum + total, 0), result.overall.total);
  assert.equal(result.domains.reduce((sum, { correct }) => sum + correct, 0), result.overall.correct);
  assert.equal(result.domains.reduce((sum, { unanswered }) => sum + unanswered, 0), result.overall.unanswered);
  assert.equal(result.unassigned, 0);
  result.domains.forEach((domain, index) => { assert.equal(domain.percent, base.domains[index].percent); assert.equal(domain.incorrect, domain.total - domain.correct); });
  assert.deepEqual(result.overall, { total: base.total, correct: base.correct, incorrect: base.incorrect, answered: base.answered, unanswered: base.unanswered, percent: base.percent });
});

test("o relatório não altera o resultado nem expõe aprovação oficial ou probabilidade", () => {
  const attempt = attemptOf(mixed, right), base = practiceResult(attempt), before = JSON.stringify(base);
  const result = domainReport(base, certification, attempt, rule);
  assert.equal(JSON.stringify(base), before);
  const keys = new Set(JSON.stringify(result).match(/"[a-zA-Z]+":/g));
  for (const forbidden of ["approved", "pass", "passed", "probability", "approval"]) assert.ok(![...keys].some((key) => key.toLowerCase().includes(`"${forbidden}`)), forbidden);
});

test("domínio sem questões fica não avaliado, sem percentual, mesmo com critério definido", () => {
  const domain4 = report(attemptOf(mixed, right), rule).domains[3];
  assert.deepEqual([domain4.total, domain4.share, domain4.percent, domain4.unanswered, domain4.state], [0, 0, null, 0, "not_evaluated"]);
});

test("todas certas e todas erradas", () => {
  const all = byDomain("1").slice(0, 5).concat(byDomain("2").slice(0, 5));
  const good = report(attemptOf(all, right), rule), bad = report(attemptOf(all, wrong), rule);
  assert.deepEqual(good.domains.slice(0, 2).map(({ percent, state }) => [percent, state]), [[100, "meets"], [100, "meets"]]);
  assert.deepEqual(bad.domains.slice(0, 2).map(({ percent, state, correct, incorrect }) => [percent, state, correct, incorrect]), [[0, "needs_improvement", 0, 5], [0, "needs_improvement", 0, 5]]);
  assert.equal(good.overall.percent, 100);
  assert.equal(bad.overall.percent, 0);
});

test("simulado curto: abaixo da amostra mínima é evidência insuficiente; no limite é classificado", () => {
  const short = [...byDomain("1").slice(0, 4), ...byDomain("2").slice(0, 5)];
  const result = report(attemptOf(short, right), rule);
  assert.deepEqual(result.domains.map(({ state }) => state), ["insufficient_evidence", "meets", "not_evaluated", "not_evaluated"]);
  assert.equal(report(attemptOf(short, wrong), rule).domains[1].state, "needs_improvement");
});

test("limiar: exatamente no limite atende, um ponto abaixo não atende", () => {
  const ten = byDomain("1").slice(0, 10);
  const seven = (question) => ten.indexOf(question) < 7 ? question.correct : wrong(question);
  const six = (question) => ten.indexOf(question) < 6 ? question.correct : wrong(question);
  assert.equal(report(attemptOf(ten, seven), rule).domains[0].state, "meets");
  assert.equal(report(attemptOf(ten, six), rule).domains[0].state, "needs_improvement");
});

test("critério parcial ou inválido mantém o estado neutro", () => {
  const attempt = attemptOf(mixed, right);
  for (const options of [{ meetsPercent: 70 }, { minEvaluated: 5 }, { meetsPercent: 120, minEvaluated: 5 }, { meetsPercent: 70, minEvaluated: 0 }, { meetsPercent: "70", minEvaluated: 5 }]) {
    const result = report(attempt, options);
    assert.equal(result.criteria.classified, false);
    assert.ok(result.domains.every(({ state }) => ["measured", "not_evaluated"].includes(state)));
  }
});

test("sem respostas: tudo sem resposta e erros contados como em practiceResult", () => {
  const result = report(attemptOf(mixed, none));
  assert.equal(result.overall.correct, 0);
  assert.equal(result.overall.unanswered, mixed.length);
  assert.deepEqual(result.domains.map(({ unanswered }) => unanswered), [6, 3, 10, 0]);
});

test("questão sem domínio nos metadados aparece em unassigned e não entra em nenhum domínio", () => {
  const attempt = attemptOf(mixed, right), base = practiceResult(attempt);
  const trimmed = { ...certification, domains: certification.domains.filter(({ id }) => id !== "3") };
  const result = domainReport(base, trimmed, attempt);
  assert.equal(result.domains.length, 3);
  assert.equal(result.unassigned, 10);
  assert.equal(result.overall.total, mixed.length);
  assert.equal(result.classification, "unavailable");
});

test("resultado confirmado pelo servidor é usado como está e unanswered por domínio vira null sem tentativa", () => {
  const base = practiceResult(attemptOf(mixed, right));
  const confirmed = { ...base, domains: base.domains.map((domain) => ({ ...domain, correct: 0, percent: domain.total ? 0 : null })), correct: 0, incorrect: base.total, percent: 0 };
  const result = domainReport(confirmed, certification, null);
  assert.deepEqual(result.domains.map(({ percent }) => percent), [0, 0, 0, null]);
  assert.ok(result.domains.every(({ unanswered }) => unanswered === null));
  assert.equal(domainReport(confirmed, certification, { examId, questionIds: [-1], answers: {} }).domains[0].unanswered, null);
});

test("entrada vazia ou malformada não lança e devolve zeros", () => {
  const result = domainReport(undefined, undefined, undefined);
  assert.deepEqual(result.domains, []);
  assert.deepEqual(result.overall, { total: 0, correct: 0, incorrect: 0, answered: 0, unanswered: 0, percent: null });
  const empty = domainReport({ total: 0, domains: [] }, certification, null);
  assert.equal(empty.classification, "unconfirmed");
  assert.ok(empty.domains.every(({ share, percent, state }) => share === null && percent === null && state === "measured"));
});

test("resposta parcial em questão de múltipla escolha conta como sem resposta", () => {
  const multi = exam.questions.find((question) => question.correct.length > 1);
  const attempt = { examId, questionIds: [multi.id], answers: { [multi.id]: [multi.correct[0]] } };
  const result = report(attempt);
  assert.equal(result.domains.find(({ id }) => id === multi.domain).unanswered, 1);
  assert.equal(result.overall.unanswered, 1);
});

test("dados inconsistentes: acertos limitados ao total e incorretos do geral copiados do resultado", () => {
  const odd = { total: 4, correct: 3, incorrect: 1, answered: 4, unanswered: 0, percent: 75,
    domains: [{ id: "1", total: 2, correct: 5, percent: 100 }] };
  const result = domainReport(odd, certification, null);
  assert.deepEqual([result.domains[0].correct, result.domains[0].incorrect], [2, 0]);
  assert.deepEqual([result.overall.incorrect, result.overall.unanswered, result.unassigned], [1, 0, 2]);
});

test("modo padrão da certificação existe e tem quatro domínios", () => {
  assert.ok(defaultPracticeExamId);
  assert.equal(certification.domains.length, 4);
});
