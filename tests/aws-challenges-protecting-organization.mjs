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
import {
  protectingOrganization as definition,
  protectingOrganizationSummary as summary,
} from "../frontend/data/aws-challenges/modules/protecting-organization.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const id = "clf-protegendo-organizacao-aws";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-26",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Ordem das 9 opções:
// [0] protecao-raiz, [1] mfa, [2] iam-identity-center, [3] federacao-diretorio, [4] credenciais-temporarias,
// [5] role-aplicacao, [6] role-entre-contas, [7] usuarios-em-cada-conta, [8] chave-longa-planilha
const oracle = {
  "guarda-usuario-raiz":        ["",   "R1", "R1", "R1", "R1", "R1", "R1", "R1", "R1"],
  "barreira-segundo-fator":     ["R2", "",   "R2", "R2", "R2", "R2", "R2", "R2", "R2"],
  "portal-unico-equipes":       ["R3", "R3", "",   "R3", "R3", "R3", "R3", "R3", "R3"],
  "ciclo-vida-rh":              ["R4", "R4", "R4", "",   "R4", "R4", "R4", "R4", "R4"],
  "prestador-janela-curta":     ["R5", "R5", "R5", "R5", "",   "R5", "R5", "R5", "R5"],
  "microsservico-rastreamento": ["R6", "R6", "R6", "R6", "R6", "",   "R6", "R6", "R6"],
  "auditoria-outra-conta":      ["R7", "R7", "R7", "R7", "R7", "R7", "",   "R7", "R7"],
};

const solution = new Map(Object.entries({
  "guarda-usuario-raiz": "protecao-raiz",
  "barreira-segundo-fator": "mfa",
  "portal-unico-equipes": "iam-identity-center",
  "ciclo-vida-rh": "federacao-diretorio",
  "prestador-janela-curta": "credenciais-temporarias",
  "microsservico-rastreamento": "role-aplicacao",
  "auditoria-outra-conta": "role-entre-contas",
}));

test("CH-V3-05 · contrato, ciclo de vida de autenticação distinto de CH-V3-04 e duas armadilhas rejeitadas", () => {
  assert.equal(definition.id, id);
  assert.deepEqual(challengeSummary(id), summary);
  assert.equal(definition.task, "2.3");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "seguranca-conformidade");
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(challengeReuseNote(definition), null);
});

test("CH-V3-05 · matriz 7 × 9, sobra exata das duas armadilhas na paleta e explicações para todos os pares", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  assert.deepEqual(challengeSolutions(definition), Object.fromEntries([...solution].map(([k, v]) => [k, [v]])));
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { ok, explanation } = evaluateChallengeChoice(definition, slot, option);
      assert.equal(ok, option.id === solution.get(slot.id), `${slot.id}/${option.id}`);
      assert.match(explanation, /^(Atende|Não atende):/, `${slot.id}/${option.id}`);
    }
  }

  let placements = new Map();
  for (const [slotId, optionId] of solution) {
    placements = placeChallengeOption(placements, slotId, { option: optionId });
  }
  assert.deepEqual(
    [...availableChallengeOptions(definition, placements)].sort(),
    ["chave-longa-planilha", "usuarios-em-cada-conta"],
  );
  assert.equal(validateChallenge(definition, placements).complete, true);
});

test("CH-V3-05 · separa autenticação, sincronização, validade da sessão e autorização entre contas", () => {
  const onboarding = definition.slots.find(({ id }) => id === "ciclo-vida-rh");
  const root = definition.slots.find(({ id }) => id === "guarda-usuario-raiz");
  const delegation = definition.slots.find(({ id }) => id === "auditoria-outra-conta");
  const federation = definition.options.find(({ id }) => id === "federacao-diretorio");

  assert.match(federation.name, /Federação com sincronização de usuários e grupos/);
  assert.match(onboarding.assessments[federation.id].explanation, /federação usa o provedor corporativo para autenticar/);
  assert.match(onboarding.assessments[federation.id].explanation, /sincronização atualiza usuários e grupos/);
  assert.match(onboarding.assessments[federation.id].explanation, /Sessões já emitidas nas contas AWS podem continuar válidas até expirar/);
  assert.match(root.assessments["protecao-raiz"].explanation, /conta-membro, as SCPs também limitam o usuário-raiz/);
  assert.match(delegation.assessments["role-entre-contas"].explanation, /origem, Conformidade autoriza.*destino, Frota define em quem a role confia/);
  assert.doesNotMatch(definition.assumptions.flat().join(" "), /espalhar usuários fixos|compartilhar chaves permanentes/);
});

test("CH-V3-05 · vínculo novo em s:directory-service sem alterar primeiros destinos existentes", async () => {
  const lookup = createChallengeLookup(orderChallenges(challengeCatalog));
  assert.equal(lookup.challengeForTask("2.3").id, "clf-identidades-menor-privilegio");
  assert.equal(lookup.challengeForReference("f:credenciais-e-federacao").id, "clf-identidades-menor-privilegio");
  assert.equal(lookup.challengeForReference("s:directory-service").id, id);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);

  const { cards } = buildFlashcards();
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length > 0, ref);
  }

  const store = new Map();
  const disk = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const progress = createChallengeProgress({ ownerId: "atlantico-a", certification: "clf-c02", storage: disk });
  await progress.record(definition, validateChallenge(definition, solution).metRequirements);
  assert.equal(progress.read(definition).metRequirements.length, 7);
});
