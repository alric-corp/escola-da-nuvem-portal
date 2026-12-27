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
  architectForADay as definition,
  architectForADaySummary as summary,
  architectNearPillars as near,
} from "../frontend/data/aws-challenges/modules/architect-for-a-day.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-arquiteto-por-um-dia";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-27",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};
const fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");

const pillars = {
  "excelencia-operacional": "Excelência operacional",
  seguranca: "Segurança",
  confiabilidade: "Confiabilidade",
  "eficiencia-desempenho": "Eficiência de desempenho",
  "otimizacao-custos": "Otimização de custos",
  sustentabilidade: "Sustentabilidade",
};
const columns = Object.keys(pillars);

const oracle = {
  "lotes-coletores":       ["",   "R1", "R1", "R1", "R1", "R1"],
  "borda-portal":          ["R2", "",   "R2", "R2", "R2", "R2"],
  "entregas-duas-zonas":   ["R3", "R3", "",   "R3", "R3", "R3"],
  "painel-cotacoes":       ["R4", "R4", "R4", "",   "R4", "R4"],
  "fechamento-contabil":   ["R5", "R5", "R5", "R5", "",   "R5"],
  "pegada-relatorios":     ["R6", "R6", "R6", "R6", "R6", ""],
  "ambientes-homologacao": ["R7", "R7", "R7", "R7", "",   ""],
};

const solution = new Map(Object.entries({
  "lotes-coletores": "excelencia-operacional",
  "borda-portal": "seguranca",
  "entregas-duas-zonas": "confiabilidade",
  "painel-cotacoes": "eficiencia-desempenho",
  "fechamento-contabil": "otimizacao-custos",
  "pegada-relatorios": "sustentabilidade",
  "ambientes-homologacao": "otimizacao-custos",
}));

test("CH-V3-01 · contrato, diagrama em um nível, tabela antes/depois e seis pilares oficiais", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "1.2");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "conceitos-da-nuvem");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.layout.steps.length, 1);
  assert.ok(definition.layout.steps[0].branches.every((step) => !step.branches), "apenas um nível de ramos");
  assert.equal(definition.factTable.rows.length, 7);
  assert.deepEqual(definition.options.map((item) => item.id), columns);
  assert.deepEqual(definition.options.map((item) => item.name), Object.values(pillars));
  const urls = definition.references.map(([, url]) => url);
  assert.ok(urls.includes("https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html"));
  assert.ok(urls.includes("https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html"));
});

test("CH-V3-01 · matriz 7 × 6, sobreposição de pilares e mais de uma resposta válida quando objetivos empatam", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  const solutions = challengeSolutions(definition);
  assert.deepEqual(solutions["ambientes-homologacao"], ["otimizacao-custos", "sustentabilidade"]);
  for (const pillar of columns) {
    assert.ok(Object.values(solutions).flat().includes(pillar), `${pillar} contemplado`);
  }
  const explanations = new Set();
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { ok, explanation } = evaluateChallengeChoice(definition, slot, option);
      assert.equal(ok, !oracle[slot.id][columns.indexOf(option.id)], `${slot.id}/${option.id}`);
      assert.match(explanation, /^(Atende|Não atende)/, `${slot.id}/${option.id}`);
      explanations.add(explanation);
    }
    assert.ok(columns.includes(near[slot.id]), slot.id);
  }
  assert.equal(explanations.size, 42);
});

test("CH-V3-01 · três desenhos se repetem sob objetivos distintos de negócio", () => {
  const designs = [
    ["lotes-coletores", "borda-portal"],
    ["entregas-duas-zonas", "painel-cotacoes"],
    ["fechamento-contabil", "pegada-relatorios", "ambientes-homologacao"],
  ];
  const seen = new Set();
  const solutions = challengeSolutions(definition);
  for (const ids of designs) {
    const positions = ids.map((slotId) => definition.slots.findIndex((slot) => slot.id === slotId));
    const original = positions[0];
    const sharedDesign = definition.slots[original].description;
    assert.ok(!seen.has(sharedDesign));
    seen.add(sharedDesign);
    for (const position of positions) {
      assert.equal(definition.slots[position].description, sharedDesign);
      assert.deepEqual(definition.factTable.rows[position].slice(1), definition.factTable.rows[original].slice(1));
    }
    const goals = positions.map((position) => definition.requirements[definition.slots[position].requirements[0]].text);
    assert.equal(new Set(goals).size, ids.length);
    assert.equal(new Set(ids.map((slotId) => solutions[slotId].join("/"))).size, ids.length);
  }
});

test("CH-V3-01 · textos anteriores à validação não entregam os nomes dos pilares nas sete posições", () => {
  const preValidation = [
    definition.scenario,
    ...definition.assumptions.flat(),
    ...definition.hints,
    ...definition.slots.flatMap(({ title, description }) => [title, description]),
    ...Object.values(definition.requirements).map(({ text }) => text),
    ...definition.factTable.rows.flat(),
  ];
  for (const pillarName of Object.values(pillars)) {
    for (const text of preValidation) {
      assert.ok(!fold(text).includes(fold(pillarName)), `"${pillarName}" revelado em: ${text}`);
    }
  }
});

test("CH-V3-01 · resolução completa nas duas respostas válidas, remoção, troca e preservação dos primeiros destinos", async () => {
  for (const dual of ["otimizacao-custos", "sustentabilidade"]) {
    const placements = placeChallengeOption(solution, "ambientes-homologacao", { option: dual });
    const result = validateChallenge(definition, placements);
    assert.equal(result.complete, true);
    assert.equal(result.metRequirements.length, 7);
  }
  const missing = validateChallenge(definition, placeChallengeOption(solution, "borda-portal", null));
  assert.equal(missing.complete, false);
  assert.equal(missing.metRequirements.length, 6);

  const swapped = validateChallenge(
    definition,
    placeChallengeOption(solution, "lotes-coletores", { from: "entregas-duas-zonas", option: "confiabilidade" }),
  );
  assert.equal(swapped.complete, false);

  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("1.2").id, "clf-pilares-well-architected");
  assert.equal(lookup.challengeForReference("f:well-architected").id, "clf-pilares-well-architected");
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progressA = createChallengeProgress({ ownerId: "cooperado-a", certification: "clf-c02", storage: disk });
  const progressB = createChallengeProgress({ ownerId: "cooperado-b", certification: "clf-c02", storage: disk });
  await progressA.record(definition, validateChallenge(definition, solution).metRequirements);
  assert.equal(progressA.read(definition).metRequirements.length, 7);
  assert.equal(progressB.read(definition), null);
});
