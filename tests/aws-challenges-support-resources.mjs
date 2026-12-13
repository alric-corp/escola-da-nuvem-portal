import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { supportResources } from "../frontend/data/aws-challenges/modules/support-resources.js";

// Entrada do catálogo proposta para o integrador (catalog.js). Até o registro, o teste a injeta no lugar de challengeSummary().
const summary = {
  id: "clf-suporte-recursos",
  version: 1,
  title: "Suporte e recursos de ajuda",
  task: "4.3",
  secondaryTasks: [],
  domainId: "cobranca-suporte",
  domain: "Cobrança, preços e suporte",
  description: "Escolha o recurso de ajuda ou a opção de suporte da AWS para cada pedido de uma empresa de logística.",
  icon: ["services", "aws-support"],
  related: ["s:aws-support", "s:trusted-advisor", "s:health-dashboard", "s:marketplace", "f:suporte-aws"],
};
const definition = { ...summary, ...supportResources };
const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};
const ids = ["support-center", "health-dashboard", "trusted-advisor", "documentation", "repost", "knowledge-center", "partner-network",
  "marketplace", "basic-support", "business-support-plus", "enterprise-support", "unified-operations"];
const correct = { cobranca: "support-center", documentacao: "documentation", urgente: "support-center", evento: "health-dashboard",
  otimizacao: "trusted-advisor", especialistas: "partner-network", compra: "marketplace", acompanhamento: "enterprise-support" };
const answer = (map) => validateChallenge(definition, new Map(Object.entries(map)));
const slot = (id) => definition.slots.find((item) => item.id === id);
const option = (id) => definition.options.find((item) => item.id === id);

test("o resumo proposto e a definição são válidos pelo contrato", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(definition.options.map(({ id }) => id), ids);
  assert.equal(definition.layout.paletteOrder.length, ids.length);
});

test("matriz requisito × escolha", () => {
  const matrix = challengeMatrix(definition);
  const others = (failure, valid) => ids.map((id) => valid.includes(id) ? "" : failure);
  assert.deepEqual(matrix, {
    cobranca: others("billing", ["support-center"]),
    documentacao: ids.map((id) => ["documentation", "repost", "knowledge-center"].includes(id) ? "" :
      ["health-dashboard", "trusted-advisor"].includes(id) ? "published" : "noCase published"),
    urgente: others("technical severity", ["support-center"]),
    evento: others("accountEvents scheduled", ["health-dashboard"]),
    otimizacao: others("practices inspects", ["trusted-advisor"]),
    especialistas: others("expert", ["partner-network", "marketplace"]),
    compra: others("marketplaceBill", ["marketplace"]),
    acompanhamento: others("tam", ["enterprise-support", "unified-operations"]),
  });
});

test("soluções válidas: múltiplas só onde o cenário não diferencia", () => {
  assert.deepEqual(challengeSolutions(definition), {
    cobranca: ["support-center"],
    documentacao: ["documentation", "repost", "knowledge-center"],
    urgente: ["support-center"],
    evento: ["health-dashboard"],
    otimizacao: ["trusted-advisor"],
    especialistas: ["partner-network", "marketplace"],
    compra: ["marketplace"],
    acompanhamento: ["enterprise-support", "unified-operations"],
  });
});

test("resposta correta e respostas equivalentes válidas são aceitas", () => {
  assert.equal(answer(correct).complete, true);
  for (const documentacao of ["repost", "knowledge-center"]) assert.equal(answer({ ...correct, documentacao }).complete, true, documentacao);
  assert.equal(answer({ ...correct, especialistas: "marketplace" }).complete, true);
  assert.equal(answer({ ...correct, acompanhamento: "unified-operations" }).complete, true);
});

test("solicitação que cabe em dois recursos: o mesmo recurso atende posições diferentes e o motor lista todos", () => {
  const result = answer(correct);
  assert.deepEqual(result.slots.find(({ slot: { id } }) => id === "especialistas").validOptions.map(({ id }) => id), ["partner-network", "marketplace"]);
  // O Marketplace atende "especialistas" e "compra"; o Support Center atende "cobranca" e "urgente".
  assert.equal(answer({ ...correct, especialistas: "marketplace", compra: "marketplace" }).complete, true);
  assert.equal(answer({ ...correct, cobranca: "support-center", urgente: "support-center" }).complete, true);
  // A rede de parceiros não atende a compra pela fatura AWS.
  assert.deepEqual(evaluateChallengeChoice(definition, slot("compra"), option("partner-network")).failures, ["marketplaceBill"]);
});

test("os papéis não se confundem: atendimento, saúde dos serviços, boas práticas e autoatendimento", () => {
  const wrong = [
    ["evento", "trusted-advisor"], ["evento", "support-center"], ["otimizacao", "health-dashboard"], ["otimizacao", "documentation"],
    ["urgente", "health-dashboard"], ["urgente", "repost"], ["urgente", "business-support-plus"], ["cobranca", "trusted-advisor"],
    ["documentacao", "support-center"], ["documentacao", "partner-network"], ["compra", "knowledge-center"],
  ];
  for (const [id, choice] of wrong) assert.equal(answer({ ...correct, [id]: choice }).complete, false, `${id}/${choice}`);
  assert.deepEqual(evaluateChallengeChoice(definition, slot("otimizacao"), option("documentation")).failures, ["practices", "inspects"]);
  assert.deepEqual(evaluateChallengeChoice(definition, slot("evento"), option("trusted-advisor")).failures, ["accountEvents", "scheduled"]);
});

test("planos: só Enterprise e Unified Operations atendem ao gerente técnico; Basic e Business Support+ não", () => {
  for (const choice of ["basic-support", "business-support-plus", "support-center", "trusted-advisor"]) {
    assert.equal(answer({ ...correct, acompanhamento: choice }).complete, false, choice);
  }
  // Um plano não é o canal do caso nem o recurso de saúde: não substitui o Support Center.
  assert.equal(answer({ ...correct, urgente: "enterprise-support" }).complete, false);
});

test("trocar a escolha depois de validar muda o resultado sem estado residual", () => {
  const first = new Map(Object.entries({ ...correct, evento: "trusted-advisor" }));
  assert.equal(validateChallenge(definition, first).complete, false);
  const swapped = placeChallengeOption(first, "evento", { option: "health-dashboard" });
  assert.equal(validateChallenge(definition, swapped).complete, true);
  assert.equal(first.get("evento"), "trusted-advisor");
  // Trocar duas posições movendo um item pela lista também recalcula as duas.
  const crossed = placeChallengeOption(new Map(Object.entries(correct)), "evento", { from: "otimizacao", option: "trusted-advisor" });
  const result = validateChallenge(definition, crossed);
  assert.deepEqual(result.slots.filter(({ ok }) => !ok).map(({ slot: { id } }) => id).sort(), ["evento", "otimizacao"]);
  assert.equal(answer({}).complete, false);
});

test("cada requisito tem feedback por escolha, com a explicação de acerto ou o motivo do erro", () => {
  for (const item of definition.slots) for (const choice of definition.options) {
    const { rows } = evaluateChallengeChoice(definition, item, choice);
    assert.equal(rows.length, item.requirements.length);
    for (const { ok, detail } of rows) assert.equal(typeof detail === "string" && detail.length > 20, true, `${item.id}/${choice.id}/${ok}`);
  }
});

test("o texto não afirma preços, prazos, condições contratuais nem dados reais, e cita só planos vigentes", () => {
  const body = JSON.stringify(definition, (key, value) => typeof value === "function" ? undefined : value);
  assert.doesNotMatch(body, /US\$|R\$|\$\s?\d|\d+\s*(minutos?|horas?|min|h)\b|\d{12}|garant(e|ia|ido)\b|\d+\s*%/i);
  assert.doesNotMatch(body, /\bgrátis\b|\bgratuit/i);
  // Planos com encerramento anunciado só aparecem na premissa que explica que ficam fora das escolhas.
  const retired = /Developer Support|Business Support(?!\+)|On-Ramp/;
  assert.equal(definition.options.some(({ name }) => retired.test(name)), false);
  const mentions = JSON.stringify([definition.scenario, definition.hints, definition.explanations, definition.slots]);
  assert.doesNotMatch(mentions, retired);
  assert.match(definition.assumptions.map(([, text]) => text).join(" "), /1º de janeiro de 2027/);
  assert.match(definition.assumptions.map(([, text]) => text).join(" "), /Sem plano pago, o Basic Support não permite casos técnicos/);
});

test("não há chamado real nem contratação: nenhuma opção ou texto manda abrir caso ou assinar plano", () => {
  const body = JSON.stringify(definition, (key, value) => typeof value === "function" ? undefined : value);
  assert.match(definition.assumptions[0][1], /Ninguém abre chamado real nem contrata plano/);
  assert.doesNotMatch(body, /assine agora|contrate agora|abra um chamado real/i);
});

test("fontes oficiais, datadas e sem repetição; resumo aponta para a Biblioteca", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-13");
  assert.equal(definition.references.every(([, url]) => /^https:\/\/(docs\.)?aws\.amazon\.com\//.test(url)), true);
  assert.equal(new Set(definition.references.map(([, url]) => url)).size, definition.references.length);
  for (const name of ["support-plans-eos", "aws-support-plans", "case-management", "trusted-advisor", "health", "marketplace", "partners", "troubleshooting", "cloud-practitioner-02-domain4"]) {
    assert.equal(definition.references.some(([, url]) => url.includes(name)), true, name);
  }
});

test("a definição cobre os conceitos obrigatórios do desafio", () => {
  const names = definition.options.map(({ name }) => name).join("|");
  for (const concept of ["AWS Support Center", "AWS Health Dashboard", "AWS Trusted Advisor", "AWS re:Post", "Documentação da AWS", "Knowledge Center", "AWS Partner Network", "AWS Marketplace"]) {
    assert.match(names, new RegExp(concept));
  }
  assert.equal(definition.layout.kind, "cards");
  assert.equal(definition.task, "4.3");
});

// QA-157-01 (Codex OP 1): a referência direta ao Knowledge Center redireciona para repost.aws e terminou em HTTP 403.
test("nenhuma referência aponta para o Knowledge Center ou o re:Post diretamente; a página oficial de solução de problemas o descreve", () => {
  assert.equal(definition.references.some(([, url]) => /knowledge-center|repost\.aws/.test(url)), false);
  assert.equal(definition.references.some(([, url]) => url === "https://docs.aws.amazon.com/awssupport/latest/user/troubleshooting.html"), true);
});

// QA-157-02 (Codex OP 1): o aviso de encerramento precisa do recorte comercial da própria fonte.
test("o aviso de encerramento dos planos registra a exceção do GovCloud (US) e mantém os quatro planos atuais", () => {
  const plans = definition.assumptions.find(([title]) => title === "Planos vigentes")[1];
  assert.match(plans, /1º de janeiro de 2027/);
  assert.match(plans, /GovCloud \(US\)/);
  assert.match(plans, /continuam disponíveis/);
  assert.match(plans, /fora das escolhas/);
  assert.deepEqual(definition.options.filter(({ id }) => /support|operations/.test(id)).map(({ id }) => id),
    ["support-center", "basic-support", "business-support-plus", "enterprise-support", "unified-operations"]);
});

// Parecer pedagógico da Codex OP 5: antes da escolha, as premissas só trazem fatos neutros.
test("as premissas não associam recursos a papéis nem listam as respostas aceitas antes da escolha", () => {
  const before = JSON.stringify([definition.scenario, definition.assumptions, definition.hints]);
  assert.doesNotMatch(before, /Health Dashboard informa|Trusted Advisor recomenda|Support Center registra|se complementam/);
  assert.doesNotMatch(before, /as três são aceitas|aceita ambos|qualquer uma das três/);
  assert.deepEqual(definition.assumptions.map(([title]) => title),
    ["Exercício conceitual", "Plano da empresa", "Planos vigentes", "Tipos de pedido", "Condições de consulta", "Condições e disponibilidade"]);
  // Os nomes associados e as equivalências aparecem só no retorno depois da validação.
  const after = definition.explanations.map(([, text]) => text).join(" ");
  assert.match(after, /Health Dashboard informa/);
  assert.match(after, /Trusted Advisor inspeciona/);
  assert.match(after, /Support Center registra/);
  assert.match(after, /qualquer uma atende/);
  assert.match(after, /aceita ambos/);
});

// Revisão factual da Claude Code OP 2 (#157/7667597630).
test("P1: o requisito de cobrança mira o caso aberto no Support Center, e o retorno do Basic Support não o contradiz", () => {
  const billing = definition.requirements.billing;
  assert.match(billing.text, /Abrir e acompanhar, no console de suporte, um caso individual/);
  assert.doesNotMatch(billing.text, /sem depender de um plano pago/);
  const basic = evaluateChallengeChoice(definition, slot("cobranca"), option("basic-support"));
  assert.deepEqual(basic.failures, ["billing"]);
  // O retorno exibido reconhece o direito do plano e explica por que ele não é o console do caso.
  const detail = basic.rows[0].detail;
  assert.match(detail, /respostas individuais sobre conta e cobrança/);
  assert.match(detail, /é o plano, não o console em que o caso é aberto/);
  assert.equal(answer({ ...correct, cobranca: "basic-support" }).complete, false);
  assert.deepEqual(challengeSolutions(definition).cobranca, ["support-center"]);
});

test("P2: o texto do Trusted Advisor não diz que todas as verificações exigem plano pago", () => {
  const ta = option("trusted-advisor").facts.what;
  assert.doesNotMatch(ta, /Todas as verificações exigem plano pago/);
  assert.match(ta, /O conjunto completo de verificações exige plano pago/);
  assert.match(ta, /no Basic, o console mostra as verificações de limites de serviço e algumas de segurança e tolerância a falhas/);
  // O Business Support+ continua com acesso a todas as verificações, e o Basic não aparece como plano sem verificações.
  assert.match(option("business-support-plus").facts.what, /todas as verificações do Trusted Advisor/);
});

test("P2: Health Dashboard e Trusted Advisor são consultados sem caso e só falham em 'resposta já publicada'", () => {
  for (const id of ["health-dashboard", "trusted-advisor"]) {
    const result = evaluateChallengeChoice(definition, slot("documentacao"), option(id));
    assert.deepEqual(result.failures, ["published"], id);
    assert.equal(result.rows.find(({ id: row }) => row === "noCase").ok, true, id);
    assert.doesNotMatch(result.rows.find(({ id: row }) => row === "published").detail, /Não abre casos/, id);
  }
  // O Support Center abre casos, então segue falhando nos dois requisitos; o gabarito não muda.
  assert.deepEqual(evaluateChallengeChoice(definition, slot("documentacao"), option("support-center")).failures, ["noCase", "published"]);
  assert.deepEqual(challengeSolutions(definition).documentacao, ["documentation", "repost", "knowledge-center"]);
  assert.equal(answer({ ...correct, documentacao: "health-dashboard" }).complete, false);
  assert.equal(answer({ ...correct, documentacao: "trusted-advisor" }).complete, false);
});
