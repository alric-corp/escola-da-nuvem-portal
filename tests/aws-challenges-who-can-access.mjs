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
import { whoCanAccess as definition, whoCanAccessSummary as summary } from "../frontend/data/aws-challenges/modules/who-can-access.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-quem-pode-acessar";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-26",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 9 opções:
// [0] iam-user, [1] iam-group, [2] iam-role, [3] aws-managed-policy, [4] customer-managed-policy,
// [5] permitido, [6] negado-implicito, [7] negado-deny-explicito, [8] negado-teto-scp
const oracle = {
  "equipe-faturamento":          ["R1", "",   "R1", "R1", "R1", "papel", "papel", "papel", "papel"],
  "servico-agendamento":         ["R2", "R2", "",   "R2", "R2", "papel", "papel", "papel", "papel"],
  "auditor-visao-padrao":        ["R3", "R3", "R3", "",   "R3", "papel", "papel", "papel", "papel"],
  "menor-privilegio-laudos":     ["R4", "R4", "R4", "R4", "",   "papel", "papel", "papel", "papel"],
  "pedido-sem-politica":         ["papel", "papel", "papel", "papel", "papel", "R5", "",   "R5", "R5"],
  "pedido-faturamento-valido":   ["papel", "papel", "papel", "papel", "papel", "",   "R6", "R6", "R6"],
  "pedido-exclusao-bloqueada":   ["papel", "papel", "papel", "papel", "papel", "R7", "R7", "",   "R7"],
  "pedido-fora-do-teto":         ["papel", "papel", "papel", "papel", "papel", "R8", "R8", "R8", ""],
};

const solution = new Map(Object.entries({
  "equipe-faturamento": "iam-group",
  "servico-agendamento": "iam-role",
  "auditor-visao-padrao": "aws-managed-policy",
  "menor-privilegio-laudos": "customer-managed-policy",
  "pedido-sem-politica": "negado-implicito",
  "pedido-faturamento-valido": "permitido",
  "pedido-exclusao-bloqueada": "negado-deny-explicito",
  "pedido-fora-do-teto": "negado-teto-scp",
}));

test("CH-V3-04 · contrato, duas etapas visuais e ausência total de JSON ou comandos", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "2.3");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "seguranca-conformidade");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.layout.steps.length, 2);
  assert.ok(definition.layout.steps.every((step) => step.branches.every((b) => !b.branches)));

  const strings = [];
  const collect = (value) => {
    if (typeof value === "string") strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect({ ...definition, references: [] });
  for (const text of strings) {
    assert.doesNotMatch(text, /"Version":|"Statement"|"Effect":|"Action":|"Resource":|arn:aws|\baws iam /i, text);
  }
});

test("CH-V3-04 · matriz 8 × 9, separação entre peças estruturais e vereditos e feedback conceitual", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  assert.deepEqual(challengeSolutions(definition), Object.fromEntries([...solution].map(([k, v]) => [k, [v]])));
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const res = evaluateChallengeChoice(definition, slot, option);
      assert.match(res.explanation, /\S/, `${slot.id}/${option.id}`);
    }
  }
});

test("CH-V3-04 · R5 e R8 distinguem a falta de concessão no IAM, na SCP e o Deny explícito", () => {
  const missingGrant = definition.slots.find(({ id }) => id === "pedido-sem-politica");
  const request = definition.slots.find(({ id }) => id === "pedido-fora-do-teto");
  assert.match(missingGrant.description, /ação está dentro do limite das SCPs/);
  assert.match(definition.options.find(({ id }) => id === "negado-implicito").name, /falta concessão no IAM/);
  assert.match(request.description, /lista de permissões das SCPs só inclui São Paulo/);
  assert.match(request.description, /Nenhuma política aplicável tem Deny explícito/);
  assert.match(request.assessments["negado-teto-scp"].explanation, /Falta Allow nesse nível do caminho/);
  assert.match(request.assessments["negado-deny-explicito"].explanation, /uma SCP também pode conter Deny explícito/);
  assert.ok(definition.references.some(([, url]) => url.endsWith("/orgs_manage_policies_scps_evaluation.html")));
});

test("CH-V3-04 · solução completa, reinício/remoção, isolamento de conta e novo vínculo de governança", async () => {
  const validated = validateChallenge(definition, solution);
  assert.equal(validated.complete, true);
  assert.equal(validated.metRequirements.length, 8);

  const wrongRoleCase = validateChallenge(
    definition,
    placeChallengeOption(solution, "equipe-faturamento", { option: "permitido" }),
  );
  assert.equal(wrongRoleCase.complete, false);
  assert.deepEqual(wrongRoleCase.slots[0].failures, ["papel"]);

  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("2.3").id, "clf-identidades-menor-privilegio");
  assert.equal(lookup.challengeForReference("f:identidades-e-permissoes").id, "clf-identidades-menor-privilegio");
  assert.equal(lookup.challengeForReference("f:governanca-e-conformidade").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const deny = () => { throw new Error("storage bloqueado"); };
  const memA = createChallengeProgress({ ownerId: "clinica-a", certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const memB = createChallengeProgress({ ownerId: "clinica-b", certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  assert.equal(await memA.record(definition, validated.metRequirements), false);
  assert.equal(memA.read(definition).metRequirements.length, 8);
  assert.equal(memB.read(definition), null);
});
