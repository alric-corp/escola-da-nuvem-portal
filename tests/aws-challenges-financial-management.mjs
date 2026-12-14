import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { financialManagement } from "../frontend/data/aws-challenges/modules/financial-management.js";

// Entrada do catálogo proposta para o integrador (catalog.js). Até o registro, o teste a injeta no lugar de challengeSummary().
const summary = {
  id: "clf-gerenciamento-financeiro",
  version: 1,
  title: "Gerenciamento financeiro",
  task: "4.2",
  secondaryTasks: [],
  domainId: "cobranca-suporte",
  domain: "Cobrança, preços e suporte",
  description: "Escolha a ferramenta de custos para cada solicitação da área financeira de uma loja virtual.",
  icon: ["services", "cost-explorer"],
  related: ["s:budgets", "s:cost-explorer", "s:organizations", "s:cost-and-usage-reports", "f:cobranca-e-custos", "f:ferramentas-de-custos"],
};
const definition = { ...summary, ...financialManagement };
const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};
const ids = ["pricing-calculator", "budgets", "cost-explorer", "data-exports", "cost-allocation-tags", "organizations"];

test("o resumo proposto e a definição são válidos pelo contrato", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(definition.options.map(({ id }) => id), ids);
});

test("matriz requisito × escolha", () => {
  assert.deepEqual(challengeMatrix(definition), {
    estimativa: ["", "estimate", "estimate", "estimate", "estimate", "estimate"],
    historico: ["observed visual", "visual", "", "visual", "observed visual", "observed visual"],
    desvio: ["alert", "", "alert", "alert", "alert", "alert"],
    equipes: ["team", "team", "", "", "team", "team"],
    detalhe: ["lineItems s3", "lineItems s3", "lineItems s3", "", "lineItems s3", "lineItems s3"],
    contas: ["consolidate", "consolidate", "consolidate", "consolidate", "consolidate", ""],
  });
});

test("soluções válidas: múltiplas só onde o requisito admite", () => {
  assert.deepEqual(challengeSolutions(definition), {
    estimativa: ["pricing-calculator"],
    historico: ["cost-explorer"],
    desvio: ["budgets"],
    equipes: ["cost-explorer", "data-exports"],
    detalhe: ["data-exports"],
    contas: ["organizations"],
  });
});

test("o motor valida respostas completas e incompletas", () => {
  const answer = (map) => validateChallenge(definition, new Map(Object.entries(map)));
  const correct = { estimativa: "pricing-calculator", historico: "cost-explorer", desvio: "budgets", equipes: "cost-explorer", detalhe: "data-exports", contas: "organizations" };
  assert.equal(answer(correct).complete, true);
  assert.equal(answer({ ...correct, equipes: "data-exports" }).complete, true);
  // A tag fornece a dimensão, mas não analisa o custo (OP 5): sozinha, não completa a posição de equipes.
  assert.equal(answer({ ...correct, equipes: "cost-allocation-tags" }).complete, false);
  assert.equal(answer({ ...correct, desvio: "cost-explorer" }).complete, false);
  assert.equal(answer({ ...correct, contas: "cost-allocation-tags" }).complete, false);
  assert.equal(answer({}).complete, false);
});

test("o texto não trata orçamento como limite rígido, não promete economia e não usa dados reais", () => {
  assert.equal(definition.options.every(({ facts }) => facts.enforcesHardLimit === false), true);
  const body = JSON.stringify(definition, (key, value) => typeof value === "function" ? undefined : value);
  assert.match(body, /não bloqueia/);
  assert.doesNotMatch(body, /garant(e|ia|ido)\b(?! economia)|\d{12}|US\$|R\$|\bfatura real\b/i);
  assert.match(definition.assumptions.map(([, text]) => text).join(" "), /Nenhuma ferramenta garante economia/);
  // OP 5: a associação relatório–ferramenta saiu das premissas e foi para o retorno.
  assert.doesNotMatch(definition.assumptions.map(([, text]) => text).join(" "), /CUR 2\.0|Data Exports/);
  assert.match(definition.explanations.map(([, text]) => text).join(" "), /CUR 2\.0\) é criado no AWS Data Exports/);
});

test("fontes oficiais e data da conferência", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-11");
  assert.equal(definition.references.every(([, url]) => /^https:\/\/docs\.aws\.amazon\.com\//.test(url)), true);
  assert.equal(new Set(definition.references.map(([, url]) => url)).size, definition.references.length);
});

test("OP 5: a tag sozinha não conta como análise por equipe", () => {
  const slot = financialManagement.slots.find(({ id }) => id === "equipes");
  const tags = financialManagement.options.find(({ id }) => id === "cost-allocation-tags");
  assert.equal(evaluateChallengeChoice(definition, slot, tags).ok, false);
  assert.match(tags.facts.what, /não analisam o custo/);
});

test("OP 5: Cost Explorer e Data Exports passam em equipes com retornos próprios, e a análise posterior é premissa", () => {
  const slot = definition.slots.find(({ id }) => id === "equipes");
  const detail = (id) => evaluateChallengeChoice(definition, slot, definition.options.find((option) => option.id === id)).rows[0].detail;
  assert.notEqual(detail("cost-explorer"), detail("data-exports"));
  assert.match(detail("cost-explorer"), /direto no console/);
  assert.match(detail("data-exports"), /não agrega: a soma por equipe acontece numa consulta posterior/);
  assert.match(definition.assumptions.map(([, text]) => text).join(" "), /consulta posterior sobre dados exportados/);
});
