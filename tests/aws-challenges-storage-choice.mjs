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
import { storageChoice as shop, storageChoiceSummary as summary } from "../frontend/data/aws-challenges/modules/storage-choice.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-armazenamento-objetos-blocos-arquivos";
const v1 = "clf-armazenamento-custos";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-13",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Oráculo editorial da #152. Cada coluna segue um ID, nunca a ordem visual da paleta.
const columns = ["s3", "ebs", "instance-store", "efs", "fsx-openzfs", "fsx-windows", "backup", "file-gateway"];
const matrix = {
  fotos:       ["",   "R1", "R1", "R1", "R1", "R1", "R1", "R1"],
  pedidos:     ["R2", "",   "R2", "R2", "R2", "R2", "R2", "R2"],
  temporarios: ["R3", "R3", "",   "R3", "R3", "R3", "R3", "R3"],
  linux:       ["R4", "R4", "R4", "",   "",   "R4", "R4", "R4"],
  windows:     ["R5", "R5", "R5", "R5", "R5", "",   "R5", "R5"],
  protecao:    ["R6", "R6", "R6", "R6", "R6", "R6", "",   "R6"],
  filial:      ["R7", "R7", "R7", "R7", "R7", "R7", "R7", ""],
};
const solution = new Map(Object.entries({
  fotos: "s3", pedidos: "ebs", temporarios: "instance-store", linux: "efs",
  windows: "fsx-windows", protecao: "backup", filial: "file-gateway",
}));

test("loja · contrato, ícones oficiais, duas áreas e todos os destinos do diagrama", () => {
  assert.equal(shop.id, id);
  assert.equal(shop.version, 1);
  assert.equal(shop.task, "3.6");
  assert.ok(!shop.legacy);
  assert.deepEqual(validateChallengeDefinition(shop, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, shop]]), context), []);
  assert.equal(shop.layout.kind, "diagram");
  assert.deepEqual(shop.layout.steps.map(({ branches }) => branches.map(({ slot }) => slot)), [
    ["fotos", "pedidos", "temporarios"], ["linux", "windows", "protecao", "filial"],
  ]);
  assert.deepEqual(shop.scenarioRequirements, ["R1", "R2", "R3", "R4", "R5", "R6", "R7"]);
  assert.deepEqual([...shop.layout.paletteOrder].sort(), [...columns].sort());
  assert.equal(new Set(shop.options.map(({ name }) => name)).size, columns.length);
  assert.deepEqual(shop.options.map(({ icon }) => icon[1]), ["s3", "ebs", "instance-store", "efs", "fsx", "fsx", "backup", "storage-gateway"]);
});

test("loja · as 56 escolhas têm diagnóstico específico e só oito atendem à posição", () => {
  assert.deepEqual(shop.options.map(({ id }) => id), columns);
  assert.deepEqual(challengeMatrix(shop), matrix);
  assert.deepEqual(challengeSolutions(shop).linux, ["efs", "fsx-openzfs"]);
  const details = new Set();
  for (const slot of shop.slots) {
    for (const option of shop.options) {
      const { ok, rows } = evaluateChallengeChoice(shop, slot, option);
      assert.equal(rows.length, 1);
      assert.equal(ok, !matrix[slot.id][columns.indexOf(option.id)]);
      assert.match(rows[0].detail, /\S/, slot.id + "/" + option.id);
      details.add(rows[0].detail);
    }
  }
  assert.equal(details.size, 56);
});

test("loja · a pasta Linux aceita as duas soluções sem mudar o backup dos recursos existentes", () => {
  for (const linux of ["efs", "fsx-openzfs"]) {
    const placements = placeChallengeOption(solution, "linux", { option: linux });
    const result = validateChallenge(shop, placements);
    assert.equal(result.complete, true);
    assert.deepEqual(result.metRequirements, ["fotos:R1", "pedidos:R2", "temporarios:R3", "linux:R4", "windows:R5", "protecao:R6", "filial:R7"]);
    for (const [slot] of placements) {
      const missing = validateChallenge(shop, placeChallengeOption(placements, slot, null));
      assert.equal(missing.complete, false);
      assert.equal(missing.metRequirements.length, 6);
      const empty = missing.slots.find(({ slot: row }) => row.id === slot);
      assert.equal(empty.option, undefined);
      assert.equal(empty.rows[0].detail, "");
    }
  }
});

test("loja · trocar os discos falha nos dois requisitos e corrigir exige nova validação", () => {
  const swapped = placeChallengeOption(solution, "pedidos", { from: "temporarios", option: "instance-store" });
  const failed = validateChallenge(shop, swapped);
  assert.deepEqual(failed.slots.flatMap(({ failures }) => failures), ["R2", "R3"]);
  const restored = placeChallengeOption(swapped, "temporarios", { from: "pedidos", option: "instance-store" });
  assert.equal(failed.complete, false);
  assert.equal(validateChallenge(shop, restored).complete, true);
  assert.equal(solution.get("pedidos"), "ebs");
});

test("loja · a tarefa 3.6 e as referências comuns mantêm a precedência do V1", () => {
  const registered = challengeSummary(id);
  if (registered) assert.deepEqual(registered, summary);
  const lookup = createChallengeLookup(orderChallenges(registered ? challengeCatalog : [...challengeCatalog, summary]));
  assert.equal(lookup.challengeForTask("3.6").id, v1);
  assert.equal(lookup.challengeForReference("s:s3").id, v1);
  assert.deepEqual(lookup.filterChallenges({ task: "3.6" }).filter((item) => [v1, id].includes(item.id)).map((item) => item.id), [v1, id]);
  assert.equal(challengePath(id), "clf-c02/desafios/" + id);
  assert.equal(challengePath(v1), "clf-c02/desafios/clf-armazenamento-custos");
  const { cards } = buildFlashcards();
  for (const ref of shop.related) {
    assert.ok(lookup.challengesForReference(ref).some((entry) => entry.id === id), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, ref);
  }
});

test("loja · participação em memória fica isolada por conta, desafio e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("loja-a");
  const { metRequirements } = validateChallenge(shop, solution);
  assert.equal(await first.record(shop, metRequirements), false);
  assert.deepEqual(first.read(shop).metRequirements, metRequirements);
  assert.equal(first.read(challengeSummary(v1)), null);
  assert.equal(first.read({ ...shop, version: 2 }), null);
  assert.equal(open("loja-b").read(shop), null);
});
