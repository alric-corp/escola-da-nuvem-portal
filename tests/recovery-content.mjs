import assert from "node:assert/strict";
import test from "node:test";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { challengeCatalog } from "../frontend/data/aws-challenges/catalog.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { resolveFlashcardFilter } from "../frontend/aws-flashcards-navigation.js";
import { resolvePracticeRoute } from "../frontend/practice-navigation.js";
import { challengeFor, coverage, resolveRef, resolveStep, stepQuery, validatePlan } from "../frontend/recovery-content.js";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const deck = buildFlashcards(); // mesmo gerador do build; nada é escrito em disco
const stepsOf = (plan) => plan.topics.flatMap((topic) => topic.steps);
const clone = (value) => structuredClone(value);

test("o mapa resolve exatamente os dois desafios V1 e os nove da primeira onda", () => {
  const expected = [
    "clf-armazenamento-custos", "clf-integracao-aplicacoes", "clf-responsabilidade-compartilhada",
    "clf-identidades-menor-privilegio", "clf-central-seguranca", "clf-infraestrutura-global",
    "clf-escolha-computacao", "clf-escolha-bancos-de-dados", "clf-redes-conectividade",
    "clf-modelos-de-preco", "clf-gerenciamento-financeiro",
  ];
  assert.deepEqual(challengeCatalog.map(({ id }) => id), expected);
  for (const ref of expected) {
    const hit = resolveStep({ kind: "challenge", ref });
    assert.equal(resolveAwsLibraryRoute(hit.path).challenge, ref);
  }
  assert.equal(resolveStep({ kind: "challenge", ref: "clf-inventado" }), null);
  assert.ok(resolveRef("s:cloudwatch"));
  assert.equal(challengeFor("s:cloudwatch"), null);
  assert.equal(challengeFor("s:ec2").id, "clf-escolha-computacao");
  assert.equal(challengeFor("s:s3").id, "clf-armazenamento-custos");
});

test("referências s:/f:/c: usadas pelos planos existem no índice gerado e resolvem para rotas válidas", () => {
  const refs = new Set(syntheticPlans.flatMap(stepsOf).filter(({ kind, ref }) => ref && kind !== "challenge" && kind !== "training").map(({ ref }) => ref));
  assert.ok(refs.size > 20);
  for (const ref of refs) {
    assert.ok(deck.references[ref], `ref fora do índice gerado: ${ref}`);
    const hit = resolveRef(ref);
    assert.ok(hit, ref);
    assert.equal(hit.path, deck.references[ref].path, `rota diverge do índice: ${ref}`);
    assert.equal(resolveAwsLibraryRoute(hit.path).unknown === true, false, ref);
  }
  assert.equal(resolveRef("s:inexistente"), null);
  assert.equal(resolveRef("x:ec2"), null);
});

test("passos de flashcards, desafio e treino apontam para rotas existentes e com cartões", () => {
  for (const step of syntheticPlans.flatMap(stepsOf)) {
    if (step.ref === null) continue;
    const hit = resolveStep(step);
    assert.ok(hit, JSON.stringify(step));
    if (step.kind === "flashcards") {
      assert.ok(deck.references[step.ref].count > 0, `sem cartões: ${step.ref}`);
      const [, , filter] = hit.path.split("/");
      assert.equal(hit.path.split("/")[1], "flashcards");
      assert.deepEqual(resolveFlashcardFilter(hit.path.split("/").slice(2)), { mode: "related", refs: [step.ref] }, filter);
    }
    if (step.kind === "challenge") assert.equal(resolveAwsLibraryRoute(hit.path).challenge, step.ref);
    if (step.kind === "training") {
      assert.equal(resolvePracticeRoute(hit.path).screen, "quick");
      assert.equal(hit.path, step.ref);
      assert.match(stepQuery(hit), /^\?simulados=/);
    } else assert.match(stepQuery(hit), /^\?biblioteca=/);
  }
});

test("lacunas do fixture coincidem com a realidade da base (sem lacuna falsa nem link inventado)", () => {
  // Uma referência em comum não garante que o desafio exercite o contraste do tópico.
  const partial = new Map([
    ["rotas-vpc", "c:gateway-interface-endpoint"],
    ["identidade", "c:iam-cognito-identity-center"],
    ["armazenamento", "c:armazenamento-aws"],
    ["sg-nacl-waf", "s:waf"],
    ["multi-az-replicas", "c:disponibilidade-e-replicas-rds"],
  ]);
  const covered = new Map([
    ["responsabilidade", "clf-responsabilidade-compartilhada"],
    ["protecao-deteccao", "clf-central-seguranca"],
    ["entrega-global", "clf-infraestrutura-global"],
    ["infra-global", "clf-infraestrutura-global"],
    ["modelos-compra", "clf-modelos-de-preco"],
    ["ferramentas-custos", "clf-gerenciamento-financeiro"],
    ["computacao-conteineres", "clf-escolha-computacao"],
    ["elb-autoscaling", "clf-escolha-computacao"],
    ["classes-s3", "clf-armazenamento-custos"],
    ["mensageria", "clf-integracao-aplicacoes"],
  ]);
  const seen = new Set();
  for (const plan of syntheticPlans) for (const topic of plan.topics) {
    const [read, compare, flash, challenge, training] = topic.steps;
    seen.add(topic.topicId);
    const refs = [read.ref, compare.ref, flash.ref].filter(Boolean);
    assert.equal(challenge.ref, covered.get(topic.topicId) ?? null, topic.topicId);
    if (partial.has(topic.topicId)) {
      assert.equal(flash.ref, partial.get(topic.topicId));
      assert.ok(refs.some(challengeFor), topic.topicId);
      assert.equal(challenge.ref, null);
    } else {
      assert.equal(challenge.ref === null, !refs.some(challengeFor), `desafio ${topic.topicId}`);
    }
    if (challenge.ref) assert.equal(challengeFor(read.ref)?.id ?? challengeFor(flash.ref)?.id ?? challengeFor(compare.ref)?.id, challenge.ref);
    else assert.deepEqual(challenge.gap, { code: "no-challenge" });
    assert.deepEqual(compare.gap, compare.ref === null ? { code: "no-reference" } : null);
    assert.deepEqual(training.gap, { code: "no-theme-filter" }, "não existe treino por tema");
  }
  for (const id of [...partial.keys(), ...covered.keys()]) assert.ok(seen.has(id), id);
});

test("os oito planos são válidos, com tópicos e ordens realmente distintos", () => {
  assert.equal(syntheticPlans.length, 8);
  assert.equal(new Set(syntheticPlans.map(({ planId }) => planId)).size, 8);
  const sequences = syntheticPlans.map((plan) => plan.topics.map(({ topicId }) => topicId));
  assert.equal(new Set(sequences.map((s) => s.join(">"))).size, 8);
  assert.equal(new Set(sequences.map((s) => [...s].sort().join(">"))).size, 8, "conjuntos de tópicos devem diferir");
  for (const plan of syntheticPlans) assert.deepEqual(validatePlan(plan), { valid: true, errors: [] }, plan.planId);
  sequences.forEach((sequence, index) => {
    const others = sequences.filter((_, i) => i !== index).flat();
    const exclusive = sequence.filter((id) => !others.includes(id));
    assert.ok(exclusive.length >= 2, `trilha ${index + 1} com ${exclusive.length} tópico(s) exclusivo(s)`);
  });
  for (const plan of syntheticPlans) {
    assert.equal(new Set(plan.topics.map(({ reason }) => reason)).size, plan.topics.length);
    assert.ok(plan.topics.every(({ reason }) => reason.length > 40));
  }
});

test("fixtures não contêm dados pessoais, notas nem histórico", () => {
  const text = JSON.stringify(syntheticPlans);
  assert.doesNotMatch(text, /@|https?:|\d{5,}/);
  assert.doesNotMatch(text, /\b(notas?|gabaritos?|alunos?|e-mail)\b/i);
  const keys = new Set();
  JSON.stringify(syntheticPlans, (key, value) => { if (key && Number.isNaN(+key)) keys.add(key); return value; });
  for (const key of keys) assert.ok(["schemaVersion", "certification", "planId", "revision", "topics", "topicId", "title", "reason", "estimateMinutes", "steps", "kind", "ref", "gap", "code"].includes(key), key);
});

test("validatePlan recusa contrato inválido sem devolver valores do plano", () => {
  const bad = (mutate) => { const plan = clone(syntheticPlans[0]); mutate(plan); return validatePlan(plan); };
  const secret = "SEGREDO-CONTEUDO-XYZ";
  const cases = [
    bad((p) => { p.topics[0].steps[0].ref = "s:nao-existe"; }),
    bad((p) => { p.topics[0].steps[0].gap = { code: "no-reference" }; }),
    bad((p) => { p.topics[0].steps[1].gap = null; p.topics[0].steps[1].ref = null; }),
    bad((p) => { p.topics[0].steps[3].ref = "clf-inventado"; }),
    bad((p) => { p.topics[0].reason = "contato aluno@exemplo.com"; }),
    bad((p) => { p.topics[0].reason = secret + " <b>"; }),
    bad((p) => { p.studentName = secret; }),
    bad((p) => { p.topics[1].topicId = p.topics[0].topicId; }),
    bad((p) => { p.planId = "Joao"; }),
    bad((p) => { p.topics = []; }),
    bad((p) => { p.topics[0].steps[4].ref = "tema-x"; }),
  ];
  for (const result of cases) {
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
    assert.doesNotMatch(result.errors.join("|"), /SEGREDO|aluno@|nao-existe|inventado/);
  }
  assert.equal(validatePlan(null).valid, false);
});

test("cobertura e lacunas do conjunto sintético", () => {
  const total = coverage(syntheticPlans);
  assert.equal(total.steps, 8 * 5 * 5);
  assert.equal(total.resolved + total.gaps["no-reference"] + total.gaps["no-challenge"], total.steps);
  assert.equal(total.gaps["no-theme-filter"], 8 * 5);
  assert.ok(total.gaps["no-challenge"] > 0 && total.gaps["no-reference"] > 0);
});
