import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { challengePath } from "../frontend/aws-challenges-navigation.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import {
  challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary,
} from "../frontend/data/aws-challenges/contract.js";
import { auditGovernance, auditGovernanceSummary } from "../frontend/data/aws-challenges/modules/audit-governance.js";

const solutions = {
  "origem-alteracao": ["cloudtrail"],
  "estado-anterior": ["config"],
  "alarme-erros": ["cloudwatch"],
  "relatorio-aws": ["artifact"],
};

test("a trilha segue o contrato V2 com cartões, ícones e destinos já existentes", () => {
  const context = {
    iconCatalog: awsIconCatalog,
    today: "2026-12-12",
    resolveRelated(ref) {
      const [kind, id] = ref.split(":");
      if (kind === "c") return Boolean(getComparison(id));
      return Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
    },
  };
  assert.deepEqual(validateChallengeSummary(auditGovernanceSummary, context), []);
  assert.deepEqual(validateChallengeDefinition(auditGovernance, context), []);
  assert.equal(challengePath(auditGovernance.id), "clf-c02/desafios/clf-auditoria-governanca-conformidade");
  assert.equal(auditGovernance.layout.kind, "cards");
  assert.equal(auditGovernance.task, "2.2");
  assert.deepEqual(auditGovernance.secondaryTasks, ["2.4"]);
  const registered = challengeSummary(auditGovernance.id);
  if (registered) assert.deepEqual(registered, auditGovernanceSummary);
});

test("a matriz distingue evento, estado, telemetria e documento com as premissas do cenário", () => {
  assert.deepEqual(auditGovernance.options.map(({ id }) => id), ["config", "artifact", "cloudtrail", "cloudwatch"]);
  assert.deepEqual(challengeSolutions(auditGovernance), solutions);
  assert.deepEqual(challengeMatrix(auditGovernance), {
    "origem-alteracao": ["R1", "R1", "", "R1"],
    "estado-anterior": ["", "R2", "R2", "R2"],
    "alarme-erros": ["R3", "R3", "R3", ""],
    "relatorio-aws": ["R4", "", "R4", "R4"],
  });
});

test("cada combinação traz justificativa específica e evidencia a origem em vez da cópia", () => {
  for (const slot of auditGovernance.slots) {
    const assessed = auditGovernance.options.map((option) => evaluateChallengeChoice(auditGovernance, slot, option));
    const explanations = assessed.map(({ explanation }) => explanation);
    assert.ok(explanations.every((explanation) => typeof explanation === "string" && explanation.trim()), slot.id);
    assert.equal(new Set(explanations).size, auditGovernance.options.length, slot.id);
  }
  const feedback = (slotId, optionId) => {
    const slot = auditGovernance.slots.find(({ id }) => id === slotId);
    const option = auditGovernance.options.find(({ id }) => id === optionId);
    return evaluateChallengeChoice(auditGovernance, slot, option).explanation;
  };
  assert.match(feedback("origem-alteracao", "cloudwatch"), /cópia encaminhada.*registro original.*CloudTrail/);
  assert.match(feedback("estado-anterior", "config"), /recurso registrado.*regras habilitadas/);
  assert.match(feedback("relatorio-aws", "artifact"), /relatórios de conformidade da AWS.*evidências sobre seus próprios controles/);
});

test("o motor comum preserva o requisito faltante ou errado e aceita a solução corrigida", () => {
  const placements = new Map([
    ["origem-alteracao", "cloudwatch"],
    ["estado-anterior", "config"],
    ["alarme-erros", "cloudwatch"],
  ]);
  const partial = validateChallenge(auditGovernance, placements);
  assert.equal(partial.complete, false);
  assert.deepEqual(partial.metRequirements, ["estado-anterior:R2", "alarme-erros:R3"]);
  assert.deepEqual(partial.slots[0].failures, ["R1"]);
  assert.equal(partial.slots[3].option, undefined);
  assert.deepEqual(partial.slots[3].failures, ["R4"]);
  placements.set("origem-alteracao", "cloudtrail");
  placements.set("relatorio-aws", "artifact");
  const complete = validateChallenge(auditGovernance, placements);
  assert.equal(complete.complete, true);
  assert.deepEqual(complete.metRequirements, Object.keys(solutions).map((slot, index) => slot + ":R" + (index + 1)));
});
