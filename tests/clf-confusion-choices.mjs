import assert from "node:assert/strict";
import { test } from "node:test";

import { clfConfusionChoiceMap, clfConfusionChoiceReview } from "../frontend/data/clf-confusion-choices.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { practiceExams } from "../frontend/practice-content.js";
import { buildLearningIndex } from "../scripts/build-learning-index.mjs";

const content = buildLearningIndex().content;
const exams = new Map(practiceExams.map((exam) => [JSON.stringify([exam.id, exam.bankId]), exam]));
const identity = (examId, bankVersion, questionId) => JSON.stringify([examId, bankVersion, questionId]);
const rows = new Map(clfConfusionChoiceMap.rows.map((row) => [identity(row.examId, row.bankVersion, row.questionId), row]));
const exclusions = new Set(["fora-da-fatia", "composta", "contextual"]);

test("O3 · a fatia por alternativa usa o banco versionado e tem uma decisão por opção", () => {
  assert.equal(clfConfusionChoiceMap.certificationId, "clf-c02");
  assert.equal(clfConfusionChoiceMap.version, 1);
  assert.equal(clfConfusionChoiceReview.length, 18);
  const visited = new Set();
  for (const [examId, bankVersion, questionId, decisions] of clfConfusionChoiceReview) {
    const exam = exams.get(JSON.stringify([examId, bankVersion]));
    assert.equal(exam?.certificationId, clfConfusionChoiceMap.certificationId);
    const question = exam.questions.find(({ id }) => id === questionId);
    assert.equal(question?.correct.length, 1, identity(examId, bankVersion, questionId));
    const key = identity(examId, bankVersion, questionId);
    assert.ok(!visited.has(key), key);
    visited.add(key);
    assert.deepEqual(Object.keys(decisions).sort(), question.options.map(({ id }) => id).sort(), key);
    for (const [decision, reason] of Object.values(decisions)) {
      assert.ok(reason.trim(), key);
      assert.ok(exclusions.has(decision) || Object.hasOwn(content, decision), key);
    }
  }
  assert.equal(rows.size, clfConfusionChoiceMap.rows.length);
  assert.equal(rows.size, 16);
});

test("O3 · só chega ao motor o conceito explícito de opções com um par comparável", () => {
  for (const [examId, bankVersion, questionId, decisions] of clfConfusionChoiceReview) {
    const row = rows.get(identity(examId, bankVersion, questionId));
    const retained = Object.entries(decisions).filter(([, [decision]]) => !exclusions.has(decision));
    if (!retained.length) {
      assert.equal(row, undefined, "um item composto ou de classes de S3 não deve produzir pares");
      continue;
    }
    assert.deepEqual(Object.keys(row.options), retained.map(([id]) => id));
    const refs = retained.map(([, [ref]]) => ref);
    assert.ok(refs.length >= 2 && new Set(refs).size === refs.length);
    const question = exams.get(JSON.stringify([examId, bankVersion])).questions.find(({ id }) => id === questionId);
    assert.ok(Object.hasOwn(row.options, question.correct[0]));
    for (const [id, [ref]] of retained) {
      assert.equal(row.options[id], ref);
      assert.match(ref, /^[sf]:/);
      assert.ok(content[ref][2].startsWith("clf-c02/"));
    }
  }
  const queue = rows.get(identity("clf-c02-02-v1", "clf-c02-02-v1", 5));
  assert.deepEqual(queue.options, { B: "s:sqs", D: "s:sns" });
  assert.equal(rows.has(identity("clf-c02-02-v1", "clf-c02-02-v2", 5)), false);
});

test("O3 · destinos de contraste são canônicos, sem duplicar o par inverso", () => {
  const seen = new Set();
  for (const { chosenRef, correctRef, contrastRef } of clfConfusionChoiceMap.contrasts) {
    const key = [chosenRef, correctRef].sort().join("|");
    assert.notEqual(chosenRef, correctRef);
    assert.ok(!seen.has(key), key);
    seen.add(key);
    assert.match(content[contrastRef]?.[2], /^clf-c02\/comparador\//);
    const comparison = getComparison(contrastRef.slice(2));
    const participantPaths = new Set(comparison.participants.map(({ ref }) => comparisonReference(ref).path));
    assert.ok(participantPaths.has(content[chosenRef][2]) && participantPaths.has(content[correctRef][2]), key);
    assert.ok(clfConfusionChoiceMap.rows.some(({ options }) => {
      const refs = Object.values(options);
      return refs.includes(chosenRef) && refs.includes(correctRef);
    }), key);
  }
  assert.equal(seen.size, 12);
});
