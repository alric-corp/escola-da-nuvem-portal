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
  assert.equal(clfConfusionChoiceReview.length, 33);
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
  assert.equal(rows.size, 30);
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
  assert.equal(seen.size, 16);
});

test("O3 · Intermediários 3 a 6 registram as opções comprovadas e excluem a consulta com premissa aberta", () => {
  const expectedByExam = {
    "clf-c02-03-v1": {
      2: { B: "s:inspector", D: "s:guardduty" },
      31: { A: "s:sns", D: "s:sqs" },
      41: { A: "s:cloudtrail", D: "s:x-ray" },
      58: { A: "s:macie", C: "s:guardduty" },
    },
    "clf-c02-04-v1": {
      16: { A: "s:ebs", B: "s:s3", C: "s:efs" },
      40: { A: "s:cloudtrail", C: "s:cloudwatch" },
      46: { C: "s:inspector", D: "s:guardduty" },
    },
    "clf-c02-05-v1": {
      14: { B: "s:config", D: "s:cloudtrail" },
      18: { B: "s:inspector", C: "s:macie", D: "s:guardduty" },
      42: { A: "s:sqs", D: "s:sns" },
    },
    "clf-c02-06-v1": {
      7: { A: "s:inspector", C: "s:macie" },
      22: { C: "s:cloudtrail", D: "s:cloudwatch" },
      54: { A: "s:macie", B: "s:security-hub", C: "s:guardduty", D: "s:inspector" },
      56: { A: "s:macie", B: "s:guardduty" },
    },
  };
  for (const [examId, expected] of Object.entries(expectedByExam)) {
    const actual = clfConfusionChoiceMap.rows.filter((row) => row.examId === examId);
    assert.ok(actual.every(({ bankVersion }) => bankVersion === examId), examId);
    assert.deepEqual(Object.fromEntries(actual.map(({ questionId, options }) => [questionId, options])), expected, examId);
  }
  const exclusion = clfConfusionChoiceReview.find(([examId, , questionId]) => examId === "clf-c02-05-v1" && questionId === 13);
  assert.ok(exclusion, "a avaliação editorial da questão 13 precisa ficar registrada");
  assert.deepEqual(Object.values(exclusion[3]).map(([decision]) => decision), ["contextual", "contextual", "fora-da-fatia", "contextual"]);
  assert.equal(rows.has(identity("clf-c02-03-v1", "clf-c02-03-v2", 31)), false);
});
