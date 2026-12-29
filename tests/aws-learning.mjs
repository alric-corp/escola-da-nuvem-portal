import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildLearningIndex, coverageMatrix } from "../scripts/build-learning-index.mjs";
import { createLearningIndex, questionTraining } from "../frontend/aws-learning.js";
import { practiceExamsFor, practiceContentCount, practiceMetadata } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceResult, questionById, startPractice } from "../frontend/practice.js";
import { resolvePracticeRoute } from "../frontend/practice-navigation.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";

const index = buildLearningIndex();
const learning = createLearningIndex(index);
const exams = practiceExamsFor("clf-c02");
const examId = "clf-c02-65-v1";
const wrong = (id) => {
  const { options, correct } = questionById(id, examId);
  return [...correct.slice(1), options.find((option) => !correct.includes(option.id)).id];
};

test("os bancos ativos têm vínculos por versão e a matriz confere com a fonte", () => {
  assert.deepEqual(practiceContentCount(exams), { exams: 24, questions: 1560 });
  assert.equal(Object.values(index.questions).reduce((count, bank) => count + Object.keys(bank).length, 0), 1560);
  assert.equal(readFileSync(new URL("../docs/matriz-aprendizagem-clf-c02.tsv", import.meta.url), "utf8"), coverageMatrix(index));
  for (const exam of exams) {
    for (const { id } of exam.questions) {
      const refs = index.questions[exam.bankId][id].flat();
      for (const ref of refs) {
        assert.equal(resolveAwsLibraryRoute(index.content[ref][2]).unknown, false);
        assert.ok(learning.relatedExams(ref).some((row) => row.exam.id === exam.id));
      }
    }
  }
  for (const ref of Object.keys(index.content)) {
    for (const { exam, count } of learning.relatedExams(ref)) {
      assert.equal(exam.questions.filter(({ id }) => index.questions[exam.bankId][id].flat().includes(ref)).length, count);
    }
  }
});

test("o build rejeita versões, questões, cobertura e referências inválidas", () => {
  const exam = { ...exams[0], questions: [exams[0].questions[0]] };
  const { bankId } = exam;
  assert.throws(() => buildLearningIndex([{ "v0-inexistente": {} }], [exam]), /Versão/);
  assert.throws(() => buildLearningIndex([{ [bankId]: { 2: [["s:s3"], []] } }], [exam]), /Questão/);
  assert.throws(() => buildLearningIndex([{ [bankId]: { 1: [["s:ficha-inexistente"], []] } }], [exam]), /canônico/);
  assert.throws(() => buildLearningIndex([{ [bankId]: { 1: [["s:s3"], ["s:s3"]] } }], [exam]), /repetido/);
  assert.throws(() => buildLearningIndex([], [exam]), /sem associação/);
});

test("a recomendação reconhece a questão versionada e prioriza a diferença pertinente", () => {
  assert.deepEqual(learning.recommendations(examId, 43).map(({ key, relevance }) => [key, relevance]), [
    ["s:sqs", "Principal"], ["f:integracao-e-eventos", "Principal"], ["c:mensageria-e-eventos", "Complementar"],
  ]);
  assert.deepEqual(learning.recommendations("clf-c02-02-v1", 43).map(({ key }) => key),
    ["s:s3", "c:armazenamento-aws", "f:tipos-de-armazenamento"]);
  assert.deepEqual(learning.recommendations("clf-c02-65-v0", 43), []);
});

test("o plano agrupa erros por tema, contabiliza incompletas à parte e preserva a pontuação", () => {
  const attempt = {
    examId, questionIds: [1, 2, 11, 43, 44],
    answers: { 1: [questionById(1, examId).correct[0]], 2: wrong(2), 11: wrong(11), 43: wrong(43),
      44: questionById(44, examId).correct },
  };
  const snapshot = structuredClone(attempt);
  const result = practiceResult(attempt);
  const plan = learning.reviewPlan(attempt);
  assert.deepEqual([plan.incorrect, plan.incomplete, plan.unmatched], [3, 1, 0]);
  assert.deepEqual(plan.items.map(({ key, count, priority }) => [key, count, priority]), [
    ["f:modelos-de-compra", 2, "Alta"], ["f:integracao-e-eventos", 1, "Principal"],
  ]);
  assert.deepEqual(attempt, snapshot);
  assert.deepEqual(practiceResult(attempt), result);
  assert.equal(result.incorrect, 4);

  const perfect = { ...attempt, answers: Object.fromEntries(attempt.questionIds.map((id) => [id, questionById(id, examId).correct])) };
  assert.deepEqual(learning.reviewPlan(perfect), { incorrect: 0, incomplete: 0, unmatched: 0, items: [] });

  const withoutMapping = createLearningIndex({ content: index.content, questions: {} });
  assert.deepEqual(withoutMapping.reviewPlan(attempt), { incorrect: 3, incomplete: 1, unmatched: 3, items: [] });
  const wrongMulti = { ...attempt, questionIds: [1], answers: { 1: wrong(1) } };
  assert.equal(learning.reviewPlan(wrongMulti).incorrect, 1);
  assert.equal(learning.reviewPlan(wrongMulti).items[0].count, 1);
});

function reviewedAnswers(answers) {
  const model = freshPractice(examId);
  assert.ok(startPractice(model, { questionIds: Object.keys(answers).map(Number), shuffle: false }));
  model.current.answers = answers;
  assert.ok(finishPractice(model));
  return model.history[0];
}

test("treino por questão exige erro completo de tentativa encerrada e banco compatível", () => {
  const attempt = reviewedAnswers({ 35: ["A", "B"] });
  const target = questionTraining(attempt, 35);
  assert.equal(target.title, "Segurança e conformidade");
  assert.equal(resolvePracticeRoute(target.path).quickDomainId, "2");
  assert.equal(questionTraining(attempt, 999), null);
  assert.equal(questionTraining(attempt, 8), null);
  for (const answers of [[], ["A"], ["A", "C"], ["A", "A"], ["A", "Z"]])
    assert.equal(questionTraining(reviewedAnswers({ 35: answers }), 35), null);
  for (const patch of [
    { completedAt: null }, { status: "active" }, { status: "discarded" }, { transitionPending: "import" },
    { localOnly: true }, { legacy: true }, { syncVersion: 1 }, { remoteResult: false }, { examId: "inexistente" },
    { bankVersion: "clf-c02-65-v0" }, { questionIds: [35, 999] },
  ]) assert.equal(questionTraining({ ...attempt, ...patch }, 35), null, JSON.stringify(patch));
});

test("treino por questão rejeita domínio ausente, ambíguo ou convertido em treino genérico", () => {
  const attempt = reviewedAnswers({ 35: ["A", "B"] });
  const question = questionById(35, examId);
  const { domain } = question, { domains } = practiceMetadata;
  try {
    question.domain = "inexistente";
    assert.equal(questionTraining(attempt, 35), null);
    question.domain = domain;
    practiceMetadata.domains = [...domains, { id: domain, title: "Outra interpretação" }];
    assert.equal(questionTraining(attempt, 35), null);
    question.domain = "all";
    practiceMetadata.domains = [...domains, { id: "all", title: "Todos" }];
    assert.equal(questionTraining(attempt, 35), null);
  } finally {
    question.domain = domain;
    practiceMetadata.domains = domains;
  }
});

test("uma divergência no histórico impede o treino mesmo com totais iguais e erro comum", () => {
  const attempt = reviewedAnswers({ 4: wrong(4), 5: questionById(5, examId).correct, 35: ["A", "B"] });
  const saved = practiceResult(attempt);
  const synced = { ...attempt, status: "completed", syncVersion: 2, bankVersion: examId, remoteResult: saved };
  assert.ok(questionTraining(synced, 35));
  const snapshot = structuredClone(synced);
  for (const patch of [
    { wrongIds: [5, 35] }, { wrongIds: [35, 35] }, { answered: 0 }, { percent: 100 },
    { domains: saved.domains.map((row) => row.id === "2" ? { ...row, percent: 100 } : row) },
  ]) assert.equal(questionTraining({ ...synced, remoteResult: { ...saved, ...patch } }, 35), null);
  assert.deepEqual(synced, snapshot);
});
