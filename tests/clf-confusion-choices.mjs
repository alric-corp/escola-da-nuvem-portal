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
  assert.equal(clfConfusionChoiceReview.length, 70);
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
  assert.equal(rows.size, 65);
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

test("O3 · outros 20 bancos: só os pares comprovados das quatro famílias, com a identidade completa", () => {
  // Expansão da Claude Code OP 2 (16/12/2026), empilhada sobre os Intermediários 3 a 6 da Codex OP 5.
  const expectedByExam = {
    "clf-c02-02-v1": {
      27: { B: "s:cloudwatch", C: "s:cloudtrail" },
      55: { C: "s:cloudwatch", D: "s:config" },
    },
    "clf-c02-easy-01-v1": {
      8: { C: "s:macie", D: "s:guardduty" },
      10: { B: "s:cloudtrail", C: "s:cloudwatch" },
      24: { A: "s:s3", B: "s:ebs", C: "s:efs" },
    },
    "clf-c02-easy-02-v1": {
      44: { A: "s:inspector", B: "s:macie" },
      63: { B: "s:cloudwatch", C: "s:cloudtrail" },
    },
    "clf-c02-easy-03-v1": {
      13: { B: "s:sqs", C: "s:sns" },
      14: { A: "s:cloudwatch", B: "s:config", C: "s:cloudtrail" },
      25: { A: "s:efs", B: "s:ebs", D: "s:s3" },
      33: { B: "s:macie", D: "s:guardduty" },
      62: { B: "s:cloudwatch", D: "s:cloudtrail" },
    },
    "clf-c02-easy-04-v1": {
      6: { A: "s:cloudtrail", C: "s:cloudwatch" },
      29: { A: "s:ebs", B: "s:s3", D: "s:efs" },
      50: { B: "s:cloudwatch", C: "s:cloudtrail" },
    },
    "clf-c02-easy-05-v1": {
      43: { B: "s:efs", C: "s:ebs", D: "s:s3" },
    },
    "clf-c02-easy-06-v1": {
      38: { B: "s:guardduty", C: "s:macie", D: "s:inspector" },
    },
    "clf-c02-hard-02-v1": {
      61: { A: "s:ebs", B: "s:s3", D: "s:efs" },
    },
    "clf-c02-hard-03-v1": {
      64: { B: "s:config", D: "s:cloudtrail" },
    },
    "clf-c02-hard-04-v1": {
      18: { A: "s:cloudwatch", C: "s:cloudtrail" },
      33: { B: "s:s3", C: "s:ebs" },
      38: { B: "s:efs", D: "s:s3" },
      48: { A: "s:s3", B: "s:efs", C: "s:ebs" },
    },
    "clf-c02-hard-05-v1": {
      7: { B: "s:sns", C: "s:sqs" },
    },
    "clf-c02-hard-06-v1": {
      13: { A: "s:x-ray", B: "s:cloudtrail" },
    },
    "clf-c02-very-hard-01-v1": {
      3: { B: "s:cloudtrail", D: "s:x-ray" },
      44: { A: "s:macie", B: "s:guardduty" },
      57: { A: "s:guardduty", C: "s:macie" },
    },
    "clf-c02-very-hard-02-v1": {
      16: { B: "s:config", D: "s:cloudwatch" },
      50: { A: "s:cloudwatch", B: "s:cloudtrail" },
      65: { A: "s:s3", D: "s:efs" },
    },
    "clf-c02-very-hard-03-v1": {
      24: { A: "s:config", C: "s:cloudwatch" },
      54: { A: "s:efs", C: "s:s3", D: "s:ebs" },
    },
    "clf-c02-very-hard-05-v1": {
      44: { A: "s:sqs", D: "s:sns" },
    },
    "clf-c02-very-hard-06-v1": {
      61: { A: "s:cloudwatch", B: "s:cloudtrail", C: "s:config" },
    },
  };
  const intermediate = new Set(["clf-c02-03-v1", "clf-c02-04-v1", "clf-c02-05-v1", "clf-c02-06-v1"]);
  const families = new Set(["s:sns", "s:sqs", "s:eventbridge", "s:cloudwatch", "s:cloudtrail", "s:config", "s:x-ray", "s:guardduty",
    "s:inspector", "s:macie", "s:security-hub", "s:s3", "s:ebs", "s:efs"]);
  let added = 0;
  for (const [examId, expected] of Object.entries(expectedByExam)) {
    assert.ok(!intermediate.has(examId), examId);
    for (const [questionId, options] of Object.entries(expected)) {
      const row = rows.get(identity(examId, examId, Number(questionId)));
      assert.deepEqual(row?.options, options, `${examId} ${questionId}`);
      assert.ok(Object.values(options).every((ref) => families.has(ref)), `${examId} ${questionId}`);
      added++;
    }
  }
  assert.equal(added, 35);
  // Os 16 pares publicados pela #191 e os 35 desta expansão são os únicos fora dos Intermediários 3 a 6.
  assert.equal(clfConfusionChoiceMap.rows.filter(({ examId }) => !intermediate.has(examId)).length, 51);
});

test("O3 · outros 20 bancos: exclusões documentadas não chegam ao motor", () => {
  // O local do snapshot do EBS e a formulação genérica de governança não sustentam par inequívoco.
  for (const [examId, questionId] of [["clf-c02-hard-05-v1", 31], ["clf-c02-hard-01-v1", 62]]) {
    assert.equal(rows.has(identity(examId, examId, questionId)), false, `${examId} ${questionId}`);
    const [, , , decisions] = clfConfusionChoiceReview.find(([e, , q]) => e === examId && q === questionId);
    assert.ok(Object.values(decisions).every(([decision]) => exclusions.has(decision)), `${examId} ${questionId}`);
  }
  // Com o Transaction Search, segmentos do X-Ray também ficam em logs do CloudWatch: a opção C fica contextual.
  const [, , , tracing] = clfConfusionChoiceReview.find(([e, , q]) => e === "clf-c02-very-hard-01-v1" && q === 3);
  assert.equal(tracing.C[0], "contextual");
  // Orquestração continua fora desta fatia, como na curadoria publicada.
  assert.ok(clfConfusionChoiceMap.rows.every(({ options }) => !Object.values(options).includes("s:step-functions")));
});

test("O3 · outros 20 bancos: S3 × EFS só entra quando o caso afasta o S3 Files", () => {
  // O S3 Files monta buckets por NFS em EC2, Lambda, EKS e ECS. O par vale quando o caso veda bucket, pede sistema
  // independente ou monta em servidores locais.
  const cases = [
    ["clf-c02-hard-02-v1", 61, "B", /vedado pelo caso/],
    ["clf-c02-easy-04-v1", 29, "B", /S3 Files continuaria ligado a um bucket/],
    ["clf-c02-hard-04-v1", 48, "A", /S3 Files monta buckets por NFS só em EC2, Lambda, EKS e ECS, e não em servidores locais/],
    ["clf-c02-very-hard-02-v1", 65, "A", /S3 Files monta buckets por NFS só em EC2, Lambda, EKS e ECS, e não em servidores locais/],
  ];
  for (const [examId, questionId, optionId, reason] of cases) {
    const [, , , decisions] = clfConfusionChoiceReview.find(([e, , q]) => e === examId && q === questionId);
    assert.equal(decisions[optionId][0], "s:s3");
    assert.match(decisions[optionId][1], reason, `${examId} ${questionId}`);
  }
  // A AMI baseada no S3 não faz do S3 um volume raiz.
  const [, , , root] = clfConfusionChoiceReview.find(([e, , q]) => e === "clf-c02-easy-01-v1" && q === 24);
  assert.match(root.A[1], /volume raiz é de armazenamento de instância, e não do S3/);
});

test("O3 · CloudTrail × X-Ray é sustentado nos dois recortes", () => {
  const supporting = clfConfusionChoiceMap.rows.filter(({ options }) => Object.values(options).includes("s:cloudtrail") && Object.values(options).includes("s:x-ray"));
  assert.deepEqual(supporting.map(({ examId, questionId }) => `${examId}:${questionId}`),
    ["clf-c02-hard-06-v1:13", "clf-c02-very-hard-01-v1:3", "clf-c02-03-v1:41"]);
});
