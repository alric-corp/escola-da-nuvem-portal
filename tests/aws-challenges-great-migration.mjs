import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import {
  availableChallengeOptions, challengeOptionName, challengeReuseNote, evaluateChallengeChoice, placeChallengeOption, validateChallenge,
} from "../frontend/aws-challenges.js";
import { challengePath, createChallengeLookup } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog, challengeSummary, orderChallenges } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry } from "../frontend/data/aws-challenges/contract.js";
import { greatMigration as definition, greatMigrationSummary as summary } from "../frontend/data/aws-challenges/modules/great-migration.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-grande-migracao-aws";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-27",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 6 opções: [0] transform-mgn, [1] dms, [2] sct, [3] datasync, [4] storage-gateway, [5] transferencia-fisica
const oracle = {
  "servidores-faturamento":   ["",   "R1", "R1", "R1", "R1", "R1"],
  "banco-pedidos-ativo":      ["R2", "",   "R2", "R2", "R2", "R2"],
  "troca-motor-banco":        ["R3", "R3", "",   "R3", "R3", "R3"],
  "pastas-engenharia-rede":   ["R4", "R4", "R4", "",   "R4", "R4"],
  "maquinas-corte-hibrido":   ["R5", "R5", "R5", "R5", "",   "R5"],
  "arquivo-filial-sem-banda": ["R6", "R6", "R6", "R6", "R6", ""],
};

const solution = new Map(Object.entries({
  "servidores-faturamento": "transform-mgn",
  "banco-pedidos-ativo": "dms",
  "troca-motor-banco": "sct",
  "pastas-engenharia-rede": "datasync",
  "maquinas-corte-hibrido": "storage-gateway",
  "arquivo-filial-sem-banda": "transferencia-fisica",
}));

test("CH-V3-02 · contrato, expansão oficial de nomes (DMS e SCT) e escopo vigente do Snowball Edge e MGN", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "1.3");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "conceitos-da-nuvem");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(challengeReuseNote(definition), null, "paleta dinâmica de uso único");

  const dms = definition.options.find((o) => o.id === "dms");
  const sct = definition.options.find((o) => o.id === "sct");
  assert.equal(challengeOptionName(dms), "AWS DMS (Database Migration Service)");
  assert.equal(challengeOptionName(sct), "AWS SCT (Schema Conversion Tool)");
  assert.ok(definition.references.some(([, url]) => url.endsWith("snowball-edge-availability-change.html")));
  assert.ok(definition.references.some(([, url]) => url.endsWith("what-is-dtt.html")));
  assert.ok(definition.references.some(([, url]) => url === "https://aws.amazon.com/snowball/"));
  assert.ok(definition.references.some(([, url]) => url.endsWith("what-is-mgn.html")));
});

test("CH-V3-02 · matriz 6 × 6 com 36 justificativas distintas e esvaziamento determinístico da paleta", () => {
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
  assert.equal(explanations.size, 36);

  let placements = new Map();
  for (const [slotId, optionId] of solution) {
    placements = placeChallengeOption(placements, slotId, { option: optionId });
  }
  assert.equal(availableChallengeOptions(definition, placements).size, 0);
  assert.equal(validateChallenge(definition, placements).complete, true);
});

test("CH-V3-02 · novos primeiros destinos em ferramentas-de-transferencia, transform-mgn e sct sem alterar os antigos", async () => {
  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("1.3").id, "clf-adocao-migracao");
  assert.equal(lookup.challengeForReference("s:dms").id, "clf-escolha-bancos-de-dados");
  assert.equal(lookup.challengeForReference("c:ferramentas-de-transferencia").id, id);
  assert.equal(lookup.challengeForReference("s:transform-mgn").id, id);
  assert.equal(lookup.challengeForReference("s:schema-conversion-tool").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progress = createChallengeProgress({ ownerId: "horizonte-a", certification: "clf-c02", storage: disk });
  await progress.record(definition, validateChallenge(definition, solution).metRequirements);
  assert.equal(progress.read(definition).metRequirements.length, 6);
});
