import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { availableChallengeOptions, challengeReuseNote, evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengePath, createChallengeLookup } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog, challengeSummary, orderChallenges } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry } from "../frontend/data/aws-challenges/contract.js";
import { incidentResponse as definition, incidentResponseSummary as summary } from "../frontend/data/aws-challenges/modules/incident-response.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-resposta-a-incidentes";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-27",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 9 opções:
// [0] trusted-advisor, [1] inspector, [2] guardduty, [3] waf, [4] shield,
// [5] firewall-manager, [6] security-hub, [7] recursos-oficiais, [8] marketplace-seguranca
const oracle = {
  "segunda-triagem":    ["",   "R1", "R1", "R1", "R1", "R1", "R1", "R1", "R1"],
  "terca-pacotes":      ["R2", "",   "R2", "R2", "R2", "R2", "R2", "R2", "R2"],
  "quarta-madrugada":   ["R3", "R3", "",   "R3", "R3", "R3", "R3", "R3", "R3"],
  "quarta-formulario":  ["R4", "R4", "R4", "",   "R4", "R4", "R4", "R4", "R4"],
  "quinta-saturacao":   ["R5", "R5", "R5", "R5", "",   "R5", "R5", "R5", "R5"],
  "quinta-multiconta":  ["R6", "R6", "R6", "R6", "R6", "",   "R6", "R6", "R6"],
  "sexta-consolidacao": ["R7", "R7", "R7", "R7", "R7", "R7", "",   "R7", "R7"],
  "sexta-comunicado":   ["R8", "R8", "R8", "R8", "R8", "R8", "R8", "",   "R8"],
  "sexta-parceiro":     ["R9", "R9", "R9", "R9", "R9", "R9", "R9", "R9", ""],
};

const solution = new Map(Object.entries({
  "segunda-triagem": "trusted-advisor",
  "terca-pacotes": "inspector",
  "quarta-madrugada": "guardduty",
  "quarta-formulario": "waf",
  "quinta-saturacao": "shield",
  "quinta-multiconta": "firewall-manager",
  "sexta-consolidacao": "security-hub",
  "sexta-comunicado": "recursos-oficiais",
  "sexta-parceiro": "marketplace-seguranca",
}));

test("CH-V3-07 · contrato, sequência em três fases, uso único da paleta e postura estritamente defensiva", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "2.4");
  assert.deepEqual(definition.secondaryTasks, ["2.2"]);
  assert.equal(definition.domainId, "seguranca-conformidade");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.layout.steps.length, 3);
  assert.equal(challengeReuseNote(definition), null, "paleta dinâmica de uso único");

  const strings = [];
  const collect = (value) => {
    if (typeof value === "string") strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect({ ...definition, references: [] });
  for (const text of strings) {
    assert.doesNotMatch(text, /\bexploit|payload|invadir|burlar|força bruta|sudo |curl |arn:aws/i, text);
  }
});

test("CH-V3-07 · matriz 9 × 9 com 81 explicações distintas e montagem peça a peça esvaziando a paleta", () => {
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
  assert.equal(explanations.size, 81);

  let placements = new Map();
  for (const [slotId, optionId] of solution) {
    assert.equal(availableChallengeOptions(definition, placements).has(optionId), true, slotId);
    placements = placeChallengeOption(placements, slotId, { option: optionId });
    assert.equal(availableChallengeOptions(definition, placements).has(optionId), false, slotId);
  }
  assert.equal(availableChallengeOptions(definition, placements).size, 0);
  assert.equal(validateChallenge(definition, placements).complete, true);
});

test("CH-V3-07 · premissas de suporte e de serviços nativos, com distinção entre gestão de política e de postura", () => {
  const assumptions = definition.assumptions.map(([, description]) => description).join(" ");
  assert.match(assumptions, /etapas de 1 a 7, a equipe usa apenas serviços nativos da AWS/);
  assert.match(assumptions, /plano AWS Enterprise Support.*conjunto completo de verificações/);
  for (const { name } of definition.options) assert.ok(!assumptions.includes(name), name);

  const feedback = (slotId) => {
    const slot = definition.slots.find(({ id }) => id === slotId);
    return slot.assessments[solution.get(slotId)].explanation;
  };
  assert.match(feedback("segunda-triagem"), /plano de suporte.*conjunto completo/);
  assert.match(feedback("quinta-multiconta"), /aplicação automática habilitada.*escopo definido/);
  assert.match(feedback("sexta-consolidacao"), /AWS Security Hub reúne.*Security Hub CSPM avalia.*controles de postura/);
  const explanations = definition.explanations.map(([, explanation]) => explanation).join(" ");
  assert.match(explanations, /plano básico.*limites.*segurança e tolerância a falhas/);
  assert.match(explanations, /AWS Business Support\+ e AWS Enterprise Support.*conjunto completo/);
  assert.match(explanations, /excelência operacional/);
});

test("CH-V3-07 · vínculo novo em f:orientacao-e-parceiros e preservação dos primeiros destinos existentes", async () => {
  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("2.4").id, "clf-central-seguranca");
  assert.equal(lookup.challengeForReference("s:guardduty").id, "clf-central-seguranca");
  assert.equal(lookup.challengeForReference("f:orientacao-e-parceiros").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progress = createChallengeProgress({ ownerId: "educamais-a", certification: "clf-c02", storage: disk });
  await progress.record(definition, validateChallenge(definition, solution).metRequirements);
  assert.equal(progress.read(definition).metRequirements.length, 9);
});
