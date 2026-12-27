import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengePath, createChallengeLookup } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog, challengeSummary, orderChallenges } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry } from "../frontend/data/aws-challenges/contract.js";
import {
  invoiceBreakdown,
  unexpectedInvoice as definition,
  unexpectedInvoiceSummary as summary,
} from "../frontend/data/aws-challenges/modules/unexpected-invoice.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-investigando-fatura-inesperada";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-27",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 8 opções:
// [0] computacao-ativa, [1] armazenamento-provisionado, [2] saida-internet, [3] trafego-az-regiao,
// [4] savings-plans-ri, [5] cobranca-consolidada, [6] compartilhamento-descontos, [7] tags-alocacao
const oracle = {
  "instancias-festival":            ["",   "R1", "R1", "R1", "R1", "R1", "R1", "R1"],
  "discos-instancia-parada":        ["R2", "",   "R2", "R2", "R2", "R2", "R2", "R2"],
  "downloads-ouvintes":             ["R3", "R3", "",   "R3", "R3", "R3", "R3", "R3"],
  "replicacao-entre-zonas-regioes": ["R4", "R4", "R4", "",   "R4", "R4", "R4", "R4"],
  "base-previsivel-anual":          ["R5", "R5", "R5", "R5", "",   "R5", "R5", "R5"],
  "boleto-unico-tres-contas":       ["R6", "R6", "R6", "R6", "R6", "",   "R6", "R6"],
  "compromisso-ocioso-outra-conta": ["R7", "R7", "R7", "R7", "R7", "R7", "",   "R7"],
  "linha-sem-projeto":              ["R8", "R8", "R8", "R8", "R8", "R8", "R8", ""],
};

const solution = new Map(Object.entries({
  "instancias-festival": "computacao-ativa",
  "discos-instancia-parada": "armazenamento-provisionado",
  "downloads-ouvintes": "saida-internet",
  "replicacao-entre-zonas-regioes": "trafego-az-regiao",
  "base-previsivel-anual": "savings-plans-ri",
  "boleto-unico-tres-contas": "cobranca-consolidada",
  "compromisso-ocioso-outra-conta": "compartilhamento-descontos",
  "linha-sem-projeto": "tags-alocacao",
}));

test("CH-V3-08 · contrato, tarefas 4.1 e 4.2 e soma exata do extrato fictício (+330 UF)", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "4.1");
  assert.deepEqual(definition.secondaryTasks, ["4.2"]);
  assert.equal(definition.domainId, "cobranca-suporte");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  const totalVariance = Object.values(invoiceBreakdown.variances).reduce((a, b) => a + b, 0);
  assert.equal(totalVariance, 330);
  assert.equal(invoiceBreakdown.expectedTotal + totalVariance, invoiceBreakdown.actualTotal);
});

test("CH-V3-08 · matriz 8 × 8 com 64 justificativas distintas cobrindo computação, armazenamento, rede e organização", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  assert.deepEqual(challengeSolutions(definition), Object.fromEntries([...solution].map(([k, v]) => [k, [v]])));
  const explanations = new Set();
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { ok, explanation } = evaluateChallengeChoice(definition, slot, option);
      assert.equal(ok, option.id === solution.get(slot.id), `${slot.id}/${option.id}`);
      assert.match(explanation, /^(Atende|Não atende):/, `${slot.id}/${option.id}`);
      explanations.add(explanation);
    }
  }
  assert.equal(explanations.size, 64);
});

test("CH-V3-08 · parcela sem classificação dentro do total e explicações vinculadas ao uso faturado", () => {
  const { actualTotal, untaggedAmount } = invoiceBreakdown;
  assert.ok(definition.scenario.includes(`${actualTotal} UF. Desse total, ${untaggedAmount} UF`));
  assert.ok(definition.factTable.rows.some(([, value]) => value === `${untaggedAmount} UF dentro do total`));
  assert.match(definition.requirements.R8.text, /nas próximas faturas/);

  const feedback = (slotId) => {
    const slot = definition.slots.find(({ id }) => id === slotId);
    return slot.assessments[solution.get(slotId)].explanation;
  };
  assert.match(feedback("instancias-festival"), /tempo medido.*em execução.*CPU ociosa/);
  assert.match(feedback("replicacao-entre-zonas-regioes"), /podem ter tarifa.*depende do serviço e do trajeto/);
  assert.match(feedback("compromisso-ocioso-outra-conta"), /primeiro o uso compatível da conta compradora.*ambas as contas estão habilitadas/);
  assert.match(feedback("linha-sem-projeto"), /retroativa só recupera etiquetas que já existiam na época do uso.*140 UF.*continuam sem projeto/);
});

test("CH-V3-08 · resolução completa, vínculos nos comparadores de custos e isolamento de participação", async () => {
  const result = validateChallenge(definition, solution);
  assert.equal(result.complete, true);
  assert.equal(result.metRequirements.length, 8);

  const missing = validateChallenge(definition, placeChallengeOption(solution, "linha-sem-projeto", null));
  assert.equal(missing.complete, false);

  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("4.1").id, "clf-modelos-de-preco");
  assert.equal(lookup.challengeForTask("4.2").id, "clf-gerenciamento-financeiro");
  assert.equal(lookup.challengeForReference("c:modelos-de-compra").id, id);
  assert.equal(lookup.challengeForReference("c:ferramentas-de-custos").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progress = createChallengeProgress({ ownerId: "mare-a", certification: "clf-c02", storage: disk });
  await progress.record(definition, result.metRequirements);
  assert.equal(progress.read(definition).metRequirements.length, 8);
});
