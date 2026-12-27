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
  budgetFigures,
  budgetOwner as definition,
  budgetOwnerSummary as summary,
} from "../frontend/data/aws-challenges/modules/budget-owner.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-responsavel-pelo-orcamento";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-27",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 10 opções:
// [0] capex-fixo, [1] opex-variavel, [2] economias-escala, [3] dimensionamento, [4] automacao,
// [5] licenca-incluida, [6] byol, [7] manter-apos-tco, [8] migrar-por-valor-declarado, [9] migrar-presumindo-desconto
const oracle = {
  "compra-sala-propria":     ["",   "R1", "R1", "R1", "R1", "R1", "R1", "papel", "papel", "papel"],
  "portal-sazonal-exames":   ["R2", "",   "R2", "R2", "R2", "R2", "R2", "papel", "papel", "papel"],
  "custo-unitario-provedor": ["R3", "R3", "",   "R3", "R3", "R3", "R3", "papel", "papel", "papel"],
  "instancias-com-sobra":    ["R4", "R4", "R4", "",   "R4", "R4", "R4", "papel", "papel", "papel"],
  "rotina-ambientes-teste":  ["R5", "R5", "R5", "R5", "",   "R5", "R5", "papel", "papel", "papel"],
  "novo-banco-comercial":    ["R6", "R6", "R6", "R6", "R6", "",   "R6", "papel", "papel", "papel"],
  "reuso-licencas-atuais":   ["R7", "R7", "R7", "R7", "R7", "R7", "",   "papel", "papel", "papel"],
  "carga-plana-amortizada":  ["papel", "papel", "papel", "papel", "papel", "papel", "papel", "", "", "R8"],
};

const solution = new Map(Object.entries({
  "compra-sala-propria": "capex-fixo",
  "portal-sazonal-exames": "opex-variavel",
  "custo-unitario-provedor": "economias-escala",
  "instancias-com-sobra": "dimensionamento",
  "rotina-ambientes-teste": "automacao",
  "novo-banco-comercial": "licenca-incluida",
  "reuso-licencas-atuais": "byol",
  "carga-plana-amortizada": "manter-apos-tco",
}));

test("CH-V3-03 · tarefa principal obrigatória 1.4, quadro didático com barras e números fictícios coerentes", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "1.4");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "conceitos-da-nuvem");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.ok(budgetFigures.seasonal.cloudPayAsYouGo < budgetFigures.seasonal.localCapexAnnualized);
  assert.ok(definition.references.some(([, url]) =>
    url === "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Oracle.Concepts.Licensing.html"));
  assert.equal(definition.factTable.rows.length, 3);
});

test("CH-V3-03 · matriz 8 × 10, duas decisões válidas para a carga estável e rejeição de economia presumida", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  assert.deepEqual(challengeSolutions(definition)["carga-plana-amortizada"], [
    "manter-apos-tco",
    "migrar-por-valor-declarado",
  ]);
  for (const validVerdict of ["manter-apos-tco", "migrar-por-valor-declarado"]) {
    const placements = placeChallengeOption(solution, "carga-plana-amortizada", { option: validVerdict });
    assert.equal(validateChallenge(definition, placements).complete, true, validVerdict);
  }
  const blindMigration = placeChallengeOption(solution, "carga-plana-amortizada", { option: "migrar-presumindo-desconto" });
  const failed = validateChallenge(definition, blindMigration);
  assert.equal(failed.complete, false);
  assert.deepEqual(failed.slots.at(-1).failures, ["R8"]);
});

test("CH-V3-03 · parecer usa um prazo comum e reserva decisões e totais para o retorno", () => {
  const { years, localRemainingAnnual, cloudOnDemandAnnual, cloudTransition } = budgetFigures.steadyArchive;
  assert.equal(years * localRemainingAnnual, 180);
  assert.equal(years * cloudOnDemandAnnual + cloudTransition, 420);

  const finalSlot = definition.slots.find(({ id }) => id === "carga-plana-amortizada");
  const finalStep = definition.layout.steps.at(-1);
  const preValidation = [
    definition.scenario,
    ...definition.assumptions.flat(),
    definition.assumptionNote,
    definition.factTable.title,
    definition.factTable.caption,
    definition.factTable.note,
    ...definition.factTable.rows.flat(),
    finalSlot.title,
    finalSlot.description,
    definition.requirements.R8.text,
    finalStep.title,
    finalStep.description,
    ...definition.hints,
  ].join(" ");
  assert.match(preValidation, /mais de uma recomendação pode ser defensável/i);
  assert.match(finalSlot.description, /40 UM de transição/);
  assert.doesNotMatch(preValidation, /são aceitos|o erro é|sempre mais barata|a nuvem sob demanda custa mais caro|180 UM|420 UM/i);
  assert.match(finalSlot.assessments["manter-apos-tco"].explanation, /180 UM.*420 UM.*transição/);
  assert.match(finalSlot.assessments["migrar-por-valor-declarado"].explanation, /420 UM.*180 UM.*benefício concreto/);
  assert.match(finalSlot.assessments["migrar-presumindo-desconto"].explanation, /omite 40 UM da transição/);
});

test("CH-V3-03 · vínculos novos em f:economia-da-nuvem e c:capacidade-propria-sob-demanda sem alterar os existentes", async () => {
  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("1.4").id, "clf-economia-da-nuvem");
  assert.equal(lookup.challengeForReference("f:economia-da-nuvem").id, id);
  assert.equal(lookup.challengeForReference("c:capacidade-propria-sob-demanda").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progress = createChallengeProgress({ ownerId: "biosul-a", certification: "clf-c02", storage: disk });
  await progress.record(definition, validateChallenge(definition, solution).metRequirements);
  assert.equal(progress.read(definition).metRequirements.length, 8);
});
