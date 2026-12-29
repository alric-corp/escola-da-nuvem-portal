import assert from "node:assert/strict";
import test from "node:test";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog } from "../frontend/data/aws-challenges/catalog.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { resolveFlashcardFilter } from "../frontend/aws-flashcards-navigation.js";
import { resolvePracticeRoute } from "../frontend/practice-navigation.js";
import { challengeFor, coverage, resolveRef, resolveStep, stepQuery, validatePlan } from "../frontend/recovery-content.js";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const deck = buildFlashcards(); // mesmo gerador do build; nada é escrito em disco
const stepsOf = (plan) => plan.topics.flatMap((topic) => topic.steps);
const clone = (value) => structuredClone(value);

test("o mapa resolve exatamente os dois desafios V1, os nove da primeira onda, os quatro da segunda, os seis da terceira e a O6", () => {
  const expected = [
    "clf-armazenamento-custos", "clf-integracao-aplicacoes", "clf-responsabilidade-compartilhada",
    "clf-identidades-menor-privilegio", "clf-central-seguranca", "clf-infraestrutura-global",
    "clf-escolha-computacao", "clf-escolha-bancos-de-dados", "clf-redes-conectividade",
    "clf-modelos-de-preco", "clf-gerenciamento-financeiro",
    "clf-economia-da-nuvem", "clf-auditoria-governanca-conformidade", "clf-armazenamento-objetos-blocos-arquivos", "clf-suporte-recursos",
    "clf-pilares-well-architected", "clf-adocao-migracao", "clf-criptografia-chaves-segredos", "clf-implantacao-operacao",
    "clf-dados-analytics-ia", "clf-ferramentas-da-equipe", "clf-encontre-o-risco",
    "clf-arquiteto-por-um-dia", "clf-quem-pode-acessar", "clf-dia-da-auditoria", "clf-resposta-a-incidentes",
    "clf-grande-migracao-aws", "clf-responsavel-pelo-orcamento", "clf-protegendo-organizacao-aws", "clf-investigando-fatura-inesperada",
  ];
  assert.deepEqual(challengeCatalog.map(({ id }) => id), expected);
  for (const ref of expected) {
    const hit = resolveStep({ kind: "challenge", ref });
    assert.equal(resolveAwsLibraryRoute(hit.path).challenge, ref);
  }
  assert.equal(resolveStep({ kind: "challenge", ref: "clf-inventado" }), null);
  assert.ok(resolveRef("s:cloudwatch"));
  assert.equal(challengeFor("c:bancos-gerenciados").id, "clf-escolha-bancos-de-dados");
  assert.equal(challengeFor("c:backup-e-recuperacao"), null);
  // Terceira onda: s:kms deixou de ser lacuna.
  assert.equal(challengeFor("s:kms").id, "clf-criptografia-chaves-segredos");
  assert.equal(challengeFor("s:ec2").id, "clf-escolha-computacao");
  // Segunda onda: um desafio novo só é o primeiro onde a referência não tinha nenhum.
  assert.equal(challengeFor("s:cloudwatch").id, "clf-auditoria-governanca-conformidade");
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
    ["sg-nacl-waf", "s:waf"],
    ["multi-az-replicas", "c:disponibilidade-e-replicas-rds"],
  ]);
  const covered = new Map([
    ["responsabilidade", "clf-responsabilidade-compartilhada"],
    ["identidade", "clf-identidades-menor-privilegio"],
    ["protecao-deteccao", "clf-central-seguranca"],
    ["entrega-global", "clf-infraestrutura-global"],
    ["infra-global", "clf-infraestrutura-global"],
    ["modelos-compra", "clf-modelos-de-preco"],
    ["ferramentas-custos", "clf-gerenciamento-financeiro"],
    ["computacao-conteineres", "clf-escolha-computacao"],
    ["elb-autoscaling", "clf-escolha-computacao"],
    ["bancos-gerenciados", "clf-escolha-bancos-de-dados"],
    ["classes-s3", "clf-armazenamento-custos"],
    ["mensageria", "clf-integracao-aplicacoes"],
    ["observabilidade", "clf-auditoria-governanca-conformidade"],
    ["suporte", "clf-suporte-recursos"],
    ["criptografia", "clf-criptografia-chaves-segredos"],
    ["well-architected", "clf-pilares-well-architected"],
    ["migracao", "clf-adocao-migracao"],
    ["operacao-aws", "clf-implantacao-operacao"],
    ["modelos-nuvem", "clf-implantacao-operacao"],
  ]);
  const seen = new Set();
  for (const plan of syntheticPlans) for (const topic of plan.topics) {
    const [read, compare, flash, challenge, training] = topic.steps;
    seen.add(topic.topicId);
    const refs = [read.ref, compare.ref, flash.ref].filter(Boolean);
    // Exceção editorial da #177: o desafio de classes do S3 não é prática de "tipos de armazenamento" (ver vínculos abaixo).
    // Exceção editorial da segunda onda: o desafio de suporte só lista o AWS Marketplace como opção, não treina compras nele.
    const excluded = topic.topicId === "armazenamento" || topic.topicId === "marketplace";
    assert.equal(challenge.ref, covered.get(topic.topicId) ?? null, topic.topicId);
    if (partial.has(topic.topicId)) {
      assert.equal(flash.ref, partial.get(topic.topicId));
      assert.ok(refs.some(challengeFor), topic.topicId);
      assert.equal(challenge.ref, null);
    } else {
      assert.equal(challenge.ref === null, excluded || !refs.some(challengeFor), `desafio ${topic.topicId}`);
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

// Vínculos editoriais corrigidos na revisão pedagógica (#165, C1 e C2) e destino existente no build real.
const topicOf = (plan, id) => plan.topics.find(({ topicId }) => topicId === id);
const stepOfKind = (topic, kind) => topic.steps.find((step) => step.kind === kind);
const destinationExists = (step) => {
  if (step.ref === null) return true;
  if (step.kind === "challenge") return challengeCatalog.some(({ id }) => id === step.ref) && resolveStep(step) !== null;
  if (step.kind === "training") return resolveStep(step) !== null;
  return Boolean(deck.references[step.ref]) && resolveStep(step) !== null;
};

test("C1: armazenamento por tipo não usa o desafio de classes do S3, que fica só na etapa de classes", () => {
  const holders = syntheticPlans.flatMap((plan) => plan.topics.filter(({ steps }) => steps.some(({ kind, ref }) => kind === "challenge" && ref === "clf-armazenamento-custos")));
  assert.deepEqual([...new Set(holders.map(({ topicId }) => topicId))], ["classes-s3"]);
  const plan = syntheticPlans.find((candidate) => topicOf(candidate, "armazenamento"));
  const topic = topicOf(plan, "armazenamento");
  assert.equal(stepOfKind(topic, "read").ref, "f:tipos-de-armazenamento");
  assert.equal(stepOfKind(topic, "compare").ref, "c:armazenamento-aws");
  assert.equal(stepOfKind(topic, "flashcards").ref, "f:tipos-de-armazenamento");
  assert.deepEqual(stepOfKind(topic, "challenge"), { kind: "challenge", ref: null, gap: { code: "no-challenge" } });
  assert.doesNotMatch(topic.reason, /desafio existente aplica/);
  assert.ok(deck.references["f:tipos-de-armazenamento"].count > 0 && deck.references["c:armazenamento-aws"].count > 0);
  const classes = topicOf(plan, "classes-s3");
  assert.equal(stepOfKind(classes, "challenge").ref, "clf-armazenamento-custos");
});

test("C2: WAF liga só a prática ao filtro de WAF; leitura e comparação de rede continua em Security Group e Network ACL", () => {
  const plan = syntheticPlans.find((candidate) => topicOf(candidate, "sg-nacl-waf"));
  const topic = topicOf(plan, "sg-nacl-waf");
  assert.equal(stepOfKind(topic, "compare").ref, "c:security-groups-network-acls");
  assert.equal(stepOfKind(topic, "read").ref, "f:seguranca-de-redes"); // fundamento de Security Group e Network ACL fica no estudo
  const flashcards = stepOfKind(topic, "flashcards");
  assert.equal(flashcards.ref, "s:waf");
  const { path } = resolveStep(flashcards);
  assert.equal(path, "clf-c02/flashcards/relacionados/s:waf");
  const filter = resolveFlashcardFilter(path.split("/").slice(2));
  assert.deepEqual(filter, { mode: "related", refs: ["s:waf"] });
  assert.deepEqual(matchingFlashcards(deck.cards, filter).map(({ id }) => id), [
    "svc-waf-regras-da-aplicacao",
    "concept-protection-central-web-acls",
    "concept-compare-ddos-vs-http-rules",
    "recall-waf-padrao-http",
    "d2-shield-resposta-especializada",
    "d2-firewall-manager-revisar-politica",
  ]);
  assert.equal(deck.references["s:waf"].count, 6);
  assert.match(topic.reason, /HTTP/);
  assert.equal(topic.steps.filter(({ kind, ref }) => kind === "flashcards" && ref === "c:security-groups-network-acls").length, 0);
});

test("C3: todo destino dos oito planos existe no build real e um destino inexistente é detectado", () => {
  for (const step of syntheticPlans.flatMap(stepsOf)) assert.ok(destinationExists(step), JSON.stringify(step));
  for (const fake of [{ kind: "read", ref: "s:inexistente" }, { kind: "compare", ref: "c:inexistente" }, { kind: "flashcards", ref: "f:inexistente" },
    { kind: "challenge", ref: "clf-inventado" }, { kind: "training", ref: "clf-c02/inventado" }]) assert.equal(destinationExists(fake), false, fake.kind);
  const broken = clone(syntheticPlans[0]);
  broken.topics[1].steps[2].ref = "s:inexistente";
  assert.equal(validatePlan(broken).valid, false);
});
