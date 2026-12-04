import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildLearningIndex, coverageMatrix } from "../scripts/build-learning-index.mjs";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { practiceExamsFor, practiceContentCount } from "../frontend/practice-content.js";
import { practiceResult, questionById } from "../frontend/practice.js";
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
  assert.deepEqual(practiceContentCount(exams), { exams: 20, questions: 1300 });
  assert.equal(Object.values(index.questions).reduce((count, bank) => count + Object.keys(bank).length, 0), 1300);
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
