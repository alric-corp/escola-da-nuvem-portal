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
import { auditDay as definition, auditDaySummary as summary } from "../frontend/data/aws-challenges/modules/audit-day.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-dia-da-auditoria";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-26",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 6 opções: [0] artifact, [1] cloudtrail, [2] config, [3] cloudwatch, [4] audit-manager, [5] escopo-conformidade
const oracle = {
  "relatorios-provedor":      ["",   "R1", "R1", "R1", "R1", "R1"],
  "acordos-regulatorios":     ["",   "R2", "R2", "R2", "R2", "R2"],
  "escopo-setor-regiao":      ["R3", "R3", "R3", "R3", "R3", ""],
  "autoria-mudanca":          ["R4", "",   "R4", "R4", "R4", "R4"],
  "linha-do-tempo-recursos":  ["R5", "R5", "",   "R5", "R5", "R5"],
  "desempenho-e-alarmes":     ["R6", "R6", "R6", "",   "R6", "R6"],
  "acompanhamento-controles": ["R7", "R7", "R7", "R7", "",   "R7"],
};

const solution = new Map(Object.entries({
  "relatorios-provedor": "artifact",
  "acordos-regulatorios": "artifact",
  "escopo-setor-regiao": "escopo-conformidade",
  "autoria-mudanca": "cloudtrail",
  "linha-do-tempo-recursos": "config",
  "desempenho-e-alarmes": "cloudwatch",
  "acompanhamento-controles": "audit-manager",
}));

test("CH-V3-06 · contrato, três mesas de auditoria, premissa vigente do Audit Manager e sem conformidade automática", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "2.2");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "seguranca-conformidade");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.layout.steps.length, 3);
  assert.ok(definition.references.some(([, url]) => url.endsWith("audit-manager-availability-change.html")));
  assert.ok(definition.assumptions.some(([, text]) => /nunca torna uma empresa automaticamente compatível/.test(text)));
});

test("CH-V3-06 · matriz 7 × 6 com 42 justificativas distintas cobrindo Artifact, CloudTrail, Config, CloudWatch, Audit Manager e escopo", () => {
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
  assert.equal(explanations.size, 42);
});

test("CH-V3-06 · R5 exige criptografia padrão com AWS KMS e explica a avaliação ao mudar a configuração", () => {
  const encryption = definition.slots.find(({ id }) => id === "linha-do-tempo-recursos");
  assert.match(encryption.description, /AWS KMS na criptografia padrão/);
  assert.match(encryption.description, /já era avaliada a cada alteração dessa configuração/);
  assert.match(encryption.assessments.config.explanation, /avalia esta regra quando a configuração do recurso muda/);
  assert.match(encryption.assessments.config.explanation, /criptografia automática com chaves do S3 fica abaixo da exigência interna/);
  assert.ok(definition.references.some(([, url]) => url.endsWith("/s3-default-encryption-kms.html")));
});

test("CH-V3-06 · resolução completa, preservação de clf-auditoria-governanca-conformidade e isolamento de progresso", async () => {
  const result = validateChallenge(definition, solution);
  assert.equal(result.complete, true);
  assert.equal(result.metRequirements.length, 7);

  const missing = validateChallenge(definition, placeChallengeOption(solution, "acompanhamento-controles", null));
  assert.equal(missing.complete, false);

  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("2.2").id, "clf-central-seguranca");
  assert.equal(lookup.challengeForReference("s:cloudtrail").id, "clf-auditoria-governanca-conformidade");
  assert.ok(lookup.challengesForReference("s:artifact").some((item) => item.id === id));
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const p1 = createChallengeProgress({ ownerId: "auditor-1", certification: "clf-c02", storage: disk });
  await p1.record(definition, result.metRequirements);
  assert.equal(p1.read(definition).attempts, 1);
  assert.equal(p1.read({ ...definition, version: 2 }), null);
});
