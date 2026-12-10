import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

// Revisão editorial FC-7 (#118): respostas de cenário trazem serviço e critério decisivo.
const deck = buildFlashcards();
const words = (text) => text.trim().split(/\s+/).length;
const scenarios = deck.cards.filter(({ type }) => type === "cenario");

test("o catálogo preserva IDs e versões editoriais da baseline", () => {
  // SHA-256 de "id:versão" ordenado, calculado sobre a main d657132a. Nenhum cartão novo, removido ou com versão alterada.
  const fingerprint = createHash("sha256").update(deck.cards.map(({ id, version }) => `${id}:${version}`).sort().join("\n")).digest("hex");
  assert.equal(fingerprint, "d5bee92f7838f4d7d19abe96cee93e3369719f89d9e459e839dc8c80fe04f704");
  assert.equal(deck.cards.length, 231);
});

test("nenhum cenário responde apenas com o nome do serviço ou conceito", () => {
  assert.equal(scenarios.length, 107);
  for (const { id, answer } of scenarios) assert.ok(words(answer) >= 5, `${id}: resposta curta demais (${answer})`);
});

test("respostas de cenário ficam compactas e terminam como frase", () => {
  for (const { id, answer } of scenarios) {
    assert.ok(words(answer) <= 15, `${id}: ${words(answer)} palavras`);
    assert.match(answer, /[.)]$/u, id);
  }
  // Referência editorial de até 12 palavras: no máximo cinco exceções, todas com resposta já extensa na baseline.
  assert.ok(scenarios.filter(({ answer }) => words(answer) > 12).length <= 5);
});

test("respostas editadas nomeiam o serviço e o critério decisivo", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.match(byId.get("svc-cognito-login-dos-clientes").answer, /^Amazon Cognito: .*tokens/u);
  assert.match(byId.get("svc-macie-dados-sensiveis").answer, /^Amazon Macie: .*S3/u);
  assert.match(byId.get("svc-cloudhsm-hardware-dedicado").answer, /^AWS CloudHSM: .*dedicados/u);
  assert.match(byId.get("svc-shield-protecao-padrao").answer, /^AWS Shield Standard: .*incluída/u);
  assert.match(byId.get("concept-migration-retain").answer, /^Retain: /u);
});

test("perguntas revisadas não entregam o nome da resposta", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.doesNotMatch(byId.get("svc-cognito-login-dos-clientes").question, /user pool/iu);
  assert.doesNotMatch(byId.get("svc-sns-topico-com-assinantes").question, /tópico/iu);
  assert.doesNotMatch(byId.get("svc-kinesis-fluxo-continuo").question, /Kinesis/u);
  assert.doesNotMatch(byId.get("svc-quick-paineis-de-bi").question, /Quick/u);
});

test("cenários dos domínios 1 e 2 contrastam o serviço com um erro comum", () => {
  const contrast = ["svc-cognito-login-dos-clientes", "svc-detective-investigacao", "svc-macie-dados-sensiveis", "svc-artifact-relatorios-de-auditoria",
    "svc-cloudhsm-hardware-dedicado", "svc-iam-identity-center-acesso-da-equipe", "svc-cloudtrail-autor-da-acao", "svc-config-historico-de-configuracao",
    "svc-service-catalog-produtos-aprovados", "svc-well-architected-tool-revisao", "svc-ram-compartilhamento-entre-contas",
    "concept-cloud-on-demand", "concept-resilient-rollback"];
  for (const id of contrast) {
    const card = deck.cards.find((item) => item.id === id);
    assert.ok(card.explanation.split(/(?<=\.)\s/u).length >= 2, id);
  }
});

test("a cobertura por domínio documentada coincide com o baralho", () => {
  const doc = readFileSync(new URL("../docs/flashcards-clf-c02.md", import.meta.url), "utf8");
  const counts = Object.fromEntries(["1", "2", "3", "4"].map((domain) => [domain, deck.cards.filter((card) => card.domain === domain).length]));
  assert.deepEqual(counts, { 1: 27, 2: 50, 3: 130, 4: 24 });
  assert.match(doc, new RegExp(`\\*\\*${deck.cards.length} cartões\\*\\*`, "u"));
  for (const [name, domain] of [["Conceitos da nuvem", "1"], ["Segurança e conformidade", "2"], ["Tecnologia e serviços da nuvem", "3"], ["Cobrança, preços e suporte", "4"]])
    assert.match(doc, new RegExp(`\\| ${name} \\| ${counts[domain]} \\|`, "u"));
});

test("cada cartão mantém referências canônicas e fonte oficial datada", () => {
  for (const card of deck.cards) {
    assert.ok(card.refs.every((ref) => /^[sfc]:/u.test(ref)), card.id);
    assert.ok(card.sources.length && card.sources.every(({ url }) => new URL(url).protocol === "https:" && /aws\.amazon\.com$|^(?:repost|calculator)\.aws$/u.test(new URL(url).hostname)), card.id);
    assert.match(card.reviewedAt, /^\d{4}-\d{2}-\d{2}$/u, card.id);
  }
});

test("perguntas de cenário seguem únicas após a revisão", () => {
  const prompts = deck.cards.map(({ question }) => question.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase());
  assert.equal(new Set(prompts).size, prompts.length);
});
