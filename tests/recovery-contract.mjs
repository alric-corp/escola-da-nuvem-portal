import assert from "node:assert/strict";
import { test } from "node:test";
import { LIMITS, STEP_KINDS, isRecoveryPlan, validateRecoveryPlan } from "../frontend/recovery-contract.js";

// Somente IDs sintéticos. Nenhum nome, e-mail, nota ou identificador de aluno.
const plan = () => ({
  schemaVersion: 1,
  certification: "clf-c02",
  planId: "plan-synthetic-01",
  revision: 1,
  topics: [
    {
      topicId: "topic-a",
      title: "Tema sintético A",
      reason: "Reforçar a decisão entre dois serviços.",
      estimateMinutes: 30,
      steps: [
        { kind: "read", ref: "s:ec2", gap: null },
        { kind: "compare", ref: "c:ec2-lambda", gap: null },
        { kind: "flashcards", ref: "f:well-architected", gap: null },
        { kind: "challenge", ref: null, gap: { code: "no-challenge" } },
        { kind: "training", ref: "clf-c02/treino-rapido", gap: null },
      ],
    },
    {
      topicId: "topic-b",
      title: "Tema sintético B",
      reason: "Revisar custos.",
      estimateMinutes: 20,
      steps: [{ kind: "challenge", ref: "clf-armazenamento-custos", gap: null }, { kind: "training", ref: "clf-c02/basico/simulado-1", gap: null }],
    },
  ],
});
const errorsOf = (mutate) => { const value = plan(); mutate(value); return validateRecoveryPlan(value); };
const rejects = (mutate) => assert.equal(errorsOf(mutate).ok, false);

test("aceita plano sintético válido com todos os tipos de passo e lacuna explícita", () => {
  assert.deepEqual(validateRecoveryPlan(plan()), { ok: true, errors: [] });
  assert.deepEqual(new Set(plan().topics.flatMap(({ steps }) => steps.map(({ kind }) => kind))), new Set(STEP_KINDS));
  assert.equal(isRecoveryPlan(plan()), true);
});

test("rejeita campos proibidos no plano, no tópico e no passo", () => {
  for (const key of ["name", "email", "score", "answers", "sub", "classId", "note", "userId"]) {
    rejects((p) => { p[key] = "x"; });
    rejects((p) => { p.topics[0][key] = "x"; });
    rejects((p) => { p.topics[0].steps[0][key] = "x"; });
  }
});

test("a mensagem de erro não repete o valor recebido", () => {
  const secret = "valor-sensivel-sintetico";
  const result = errorsOf((p) => { p.topics[0].title = `${secret}@exemplo.test`; p.extra = secret; });
  assert.equal(result.ok, false);
  assert.ok(!JSON.stringify(result.errors).includes(secret));
});

test("rejeita cabeçalho inválido", () => {
  rejects((p) => { p.schemaVersion = 2; });
  rejects((p) => { p.certification = "saa-c03"; });
  for (const planId of ["synthetic-01", "plan-", "plan-UPPER", "plan-a@b", "", 7, null]) rejects((p) => { p.planId = planId; });
  for (const revision of [0, -1, 1.5, "1", null, 2 ** 31]) rejects((p) => { p.revision = revision; });
  rejects((p) => { p.topics = []; });
  rejects((p) => { p.topics = {}; });
  rejects((p) => { delete p.topics; });
  assert.equal(validateRecoveryPlan(null).ok, false);
  assert.equal(validateRecoveryPlan([]).ok, false);
  assert.equal(validateRecoveryPlan(Object.create({ planId: "plan-x" })).ok, false);
});

test("rejeita tópicos malformados, repetidos ou com texto livre", () => {
  rejects((p) => { p.topics[1].topicId = p.topics[0].topicId; });
  rejects((p) => { p.topics[0].topicId = "Topic A"; });
  rejects((p) => { p.topics[0].reason = "x".repeat(LIMITS.reason + 1); });
  rejects((p) => { p.topics[0].title = ""; });
  rejects((p) => { p.topics[0].title = "<b>html</b>"; });
  rejects((p) => { p.topics[0].reason = "contato: fulano@exemplo.test"; });
  rejects((p) => { p.topics[0].reason = "linha\noutra"; });
  for (const minutes of [0, -5, 2.5, "30", LIMITS.minutes + 1]) rejects((p) => { p.topics[0].estimateMinutes = minutes; });
  rejects((p) => { p.topics[0].steps = []; });
  rejects((p) => { p.topics[0].steps = Array.from({ length: LIMITS.steps + 1 }, () => ({ kind: "read", ref: "s:ec2", gap: null })); });
  rejects((p) => { p.topics = Array.from({ length: LIMITS.topics + 1 }, (_, i) => ({ ...plan().topics[0], topicId: `topic-${i}` })); });
});

test("rejeita refs malformadas por tipo de passo", () => {
  const bad = {
    read: ["ec2", "x:ec2", "s:", "s:EC2", "s:ec2/../x", "https://exemplo.test", "s:ec2 ", ""],
    compare: ["c:", "c:a b", "clf-c02/treino-rapido"],
    flashcards: ["f:", "f:ec2.v1", "javascript:alert(1)"],
    challenge: ["Desafio", "s:ec2", "a/b", "../x", ""],
    training: ["treino-rapido", "/clf-c02/treino-rapido", "clf-c02/", "clf-c02//x", "clf-c02/a/b/c", "http://x/y", "clf-c02/Treino"],
  };
  for (const [kind, refs] of Object.entries(bad)) {
    for (const ref of refs) rejects((p) => { p.topics[0].steps[0] = { kind, ref, gap: null }; });
  }
  rejects((p) => { p.topics[0].steps[0] = { kind: "read", ref: 5, gap: null }; });
  rejects((p) => { p.topics[0].steps[0] = { kind: "read", ref: null, gap: null }; });
  rejects((p) => { p.topics[0].steps[0] = { kind: "video", ref: "s:ec2", gap: null }; });
});

test("lacuna é explícita: código conhecido e ref nula", () => {
  rejects((p) => { p.topics[0].steps[3] = { kind: "challenge", ref: "clf-armazenamento-custos", gap: { code: "no-challenge" } }; });
  rejects((p) => { p.topics[0].steps[3].gap = { code: "outro" }; });
  rejects((p) => { p.topics[0].steps[3].gap = { code: "no-challenge", note: "texto" }; });
  rejects((p) => { p.topics[0].steps[3].gap = "no-challenge"; });
  rejects((p) => { delete p.topics[0].steps[3].gap; });
  for (const code of ["no-challenge", "no-reference"]) {
    assert.equal(errorsOf((p) => { p.topics[0].steps[3] = { kind: "challenge", ref: null, gap: { code } }; }).ok, true);
  }
});

test("no-theme-filter acompanha o treino geral: exige treino com rota, nunca outro tipo nem ref nula", () => {
  const training = (ref, kind = "training") => (p) => { p.topics[0].steps[3] = { kind, ref, gap: { code: "no-theme-filter" } }; };
  assert.equal(errorsOf(training("clf-c02/treino-rapido")).ok, true);
  rejects(training(null));
  rejects(training("clf-inventado!"));
  rejects(training("clf-c02/treino-rapido", "challenge"));
});
