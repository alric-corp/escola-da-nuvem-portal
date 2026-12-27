import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { challengeDefinition } from "../frontend/data/aws-challenges/registry.js";
import {
  adoptionMigration as module, adoptionMigrationSummary as summary,
} from "../frontend/data/aws-challenges/modules/adoption-migration.js";
import {
  challengeCatalog, challengeSummary, orderChallenges,
} from "../frontend/data/aws-challenges/catalog.js";
import {
  challengeSolutions, validateChallengeDefinition, validateChallengeRegistry,
} from "../frontend/data/aws-challenges/contract.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeFilterPath, challengePath, createChallengeLookup, filterChallenges } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";

const id = "clf-adocao-migracao";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-14",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c"
      ? Boolean(getComparison(slug))
      : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Oráculo editorial independente da ordem da paleta e de checks da definição.
const migration = new Map(Object.entries({
  bilheteria: "rehost",
  sessoes: "relocate",
  vendas: "replatform",
  reservas: "refactor",
  folha: "repurchase",
  projetores: "retain",
  relatorios: "retire",
}));
const adoption = new Map(Object.entries({
  investimento: "business",
  competencias: "people",
  programa: "governance",
  ambientes: "platform",
  acesso: "security",
  continuidade: "operations",
}));
const solution = new Map([...migration, ...adoption]);

test("adoção e migração · uma definição V2 em duas estações, com ícones e vínculos existentes", () => {
  assert.equal(module.id, id);
  assert.equal(module.version, 1);
  assert.equal(module.task, "1.3");
  assert.equal(module.domainId, "conceitos-da-nuvem");
  assert.ok(!module.legacy);
  assert.equal(module.layout.kind, "diagram");
  assert.equal(module.layout.choiceLabel, "Escolher opção");
  assert.deepEqual(module.layout.steps.map(({ branches }) => branches.map(({ slot }) => slot)),
    [[...migration.keys()], [...adoption.keys()]]);
  assert.deepEqual(module.slots.map(({ id }) => id), [...solution.keys()]);
  assert.deepEqual(validateChallengeDefinition(module, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, module]]), context), []);
  const registered = challengeSummary(id);
  if (registered) {
    assert.deepEqual(registered, summary);
    assert.equal(challengeDefinition(id), module);
  }
});

test("adoção e migração · as 169 combinações têm veredito, requisito e feedback", () => {
  assert.deepEqual(new Set(module.options.map(({ id }) => id)), new Set(solution.values()));
  assert.deepEqual(challengeSolutions(module), Object.fromEntries([...solution].map(([key, option]) => [key, [option]])));
  const strategyIds = new Set(migration.values());
  const counts = { accepted: 0, sameStation: 0, otherStation: 0 };
  for (const slot of module.slots) {
    const allowed = solution.get(slot.id);
    for (const option of module.options) {
      const { ok, rows, failures } = evaluateChallengeChoice(module, slot, option);
      assert.equal(ok, option.id === allowed, slot.id + "/" + option.id);
      assert.equal(rows.length, 1);
      const [row] = rows;
      assert.equal(row.id, slot.requirements[0]);
      assert.equal(row.ok, ok);
      assert.match(row.detail, /\S/);
      assert.deepEqual(failures, ok ? [] : [row.id]);
      if (ok) counts.accepted++;
      else if (migration.has(slot.id) === strategyIds.has(option.id)) counts.sameStation++;
      else counts.otherStation++;
    }
  }
  assert.deepEqual(counts, { accepted: 13, sameStation: 72, otherStation: 84 });
});

test("adoção e migração · decisões próximas recebem a explicação da restrição do cenário", () => {
  for (const [slotId, wrong, clue] of [
    ["bilheteria", "relocate", /servidor físico para EC2/],
    ["sessoes", "rehost", /plataforma de virtualização e suas rotinas/],
    ["vendas", "rehost", /operação do banco com a equipe/],
    ["reservas", "replatform", /mesma unidade de implantação/],
    ["folha", "retire", /produto para continuar o serviço/],
    ["projetores", "retire", /projetores que ainda estão em operação/],
    ["relatorios", "retain", /registros arquivados/],
    ["investimento", "governance", /escolher a iniciativa/],
    ["programa", "business", /acompanhar as frentes aprovadas/],
    ["ambientes", "operations", /fornecer ambientes reutilizáveis/],
    ["acesso", "governance", /desenhar os controles/],
    ["continuidade", "security", /falhas do serviço em geral/],
    ["bilheteria", "platform", /destino da carga/],
    ["competencias", "repurchase", /capacidade da organização/],
  ]) {
    const slot = module.slots.find(({ id }) => id === slotId);
    const option = module.options.find(({ id }) => id === wrong);
    const { rows, ok } = evaluateChallengeChoice(module, slot, option);
    assert.equal(ok, false);
    assert.match(rows[0].detail, clue);
  }
});

test("adoção e migração · validação parcial, troca e nova avaliação usam as mesmas 13 posições", () => {
  const complete = validateChallenge(module, solution);
  assert.equal(complete.complete, true);
  assert.deepEqual(complete.metRequirements, [
    "bilheteria:M1", "sessoes:M2", "vendas:M3", "reservas:M4", "folha:M5", "projetores:M6", "relatorios:M7",
    "investimento:C1", "competencias:C2", "programa:C3", "ambientes:C4", "acesso:C5", "continuidade:C6",
  ]);
  for (const [slotId] of solution) {
    const partial = validateChallenge(module, placeChallengeOption(solution, slotId, null));
    assert.equal(partial.complete, false);
    assert.equal(partial.metRequirements.length, 12);
    const { rows, option } = partial.slots.find(({ slot }) => slot.id === slotId);
    assert.equal(option, undefined);
    assert.equal(rows[0].detail, "");
    assert.equal(rows[0].ok, false);
  }
  const swapped = placeChallengeOption(solution, "sessoes", { from: "bilheteria", option: "rehost" });
  const failed = validateChallenge(module, swapped);
  assert.deepEqual(failed.slots.flatMap(({ failures }) => failures), ["M1", "M2"]);
  const restored = placeChallengeOption(swapped, "bilheteria", { from: "sessoes", option: "rehost" });
  assert.equal(validateChallenge(module, restored).complete, true);
  assert.equal(solution.get("bilheteria"), "rehost");
});

test("adoção e migração · filtro 1.3 e destinos existentes mantêm o catálogo publicado", () => {
  // Medida sobre a terceira onda (21 desafios), quando este desafio entrou na main.
  const baseline = challengeCatalog.slice(0, 21).filter((entry) => entry.id !== id);
  const before = createChallengeLookup(orderChallenges(baseline));
  const after = createChallengeLookup(orderChallenges([...baseline, summary]));
  const path = challengePath(id);
  assert.equal(path, "clf-c02/desafios/clf-adocao-migracao");
  assert.equal(resolveAwsLibraryRoute(path).challenge, id);
  const filter = { domainId: summary.domainId, task: summary.task };
  assert.deepEqual(resolveAwsLibraryRoute(challengeFilterPath(filter)).challengeFilter, filter);
  assert.deepEqual(after.filterChallenges(filter).filter((entry) => entry.id !== id), before.filterChallenges(filter));
  assert.equal(after.filterChallenges(filter).filter((entry) => entry.id === id).length, 1);
  if (challengeSummary(id)) assert.ok(filterChallenges(filter).includes(challengeSummary(id)));

  for (const ref of [...summary.related, "s:dms"]) {
    const previous = before.challengeForReference(ref);
    const next = after.challengesForReference(ref);
    assert.deepEqual(next.filter((entry) => entry.id !== id), before.challengesForReference(ref));
    if (previous) assert.equal(after.challengeForReference(ref), previous);
  }
  assert.ok(!after.challengesForReference("s:dms").some((entry) => entry.id === id));
});

test("adoção e migração · participação usa conta, certificação, ID e versão", async () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const open = (ownerId, certification = "clf-c02") => createChallengeProgress({ ownerId, certification, storage });
  const progress = open("adocao-sintetica-a");
  const { metRequirements } = validateChallenge(module, solution);
  assert.equal(await progress.record(module, metRequirements), true);
  assert.deepEqual(open("adocao-sintetica-a").read(module)?.metRequirements, metRequirements);
  assert.equal(open("adocao-sintetica-a", "teste").read(module), null);
  assert.equal(open("adocao-sintetica-b").read(module), null);
  assert.equal(progress.read({ ...module, version: 2 }), null);
  assert.equal(progress.read(challengeSummary("clf-armazenamento-custos")), null);
});
