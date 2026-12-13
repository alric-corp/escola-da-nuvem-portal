import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { validateChallenge } from "../frontend/aws-challenges.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition } from "../frontend/data/aws-challenges/contract.js";
import { iamAccess } from "../frontend/data/aws-challenges/modules/iam-access.js";

// Resumo que o integrador registra em catalog.js. Enquanto a entrada não existir, o teste compõe a definição com ele.
const summary = {
  id: "clf-identidades-menor-privilegio",
  version: 1,
  title: "Identidades e menor privilégio",
  task: "2.3",
  secondaryTasks: [],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Escolha identidades e proteções para pessoas, uma aplicação em EC2 e outra equipe, aplicando menor privilégio.",
  icon: ["services", "iam"],
  related: ["s:iam", "s:iam-identity-center", "s:secrets-manager", "s:ec2", "s:systems-manager", "f:identidades-e-permissoes", "f:credenciais-e-federacao", "c:iam-cognito-identity-center"],
};
const definition = { ...summary, ...iamAccess };
const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

test("o módulo cumpre o contrato e, se já registrado, o catálogo concorda com o resumo", () => {
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  const registered = challengeSummary(summary.id);
  if (registered) assert.deepEqual(registered, summary);
});

test("matriz requisito × escolha: cada posição aceita só a opção esperada", () => {
  const ids = definition.options.map(({ id }) => id);
  assert.deepEqual(ids, ["identity-center", "iam-users", "role-instance", "role-cross-account", "access-key", "secrets-manager",
    "parameter-store", "root-mfa", "root-daily", "minimum-permissions", "full-admin"]);
  const n = "papel";
  assert.deepEqual(challengeMatrix(definition), {
    //          identity  iam-users  role-inst  role-cross  access-key  secrets  param  root-mfa  root-daily  min-perm  admin
    pessoas:    ["", "R1 R2", n, "R1", "R1 R2", n, n, n, n, n, n],
    aplicacao:  ["R3", "R2 R3", "", n, "R2 R3", n, n, n, n, n, n],
    equipe:     ["R4", "R2 R4", n, "", "R2 R4", n, n, n, n, n, n],
    raiz:       [n, n, n, n, "R5", n, n, "", "R5", n, n],
    segredo:    [n, n, n, n, "R6", "", "R6", n, n, n, n],
    permissoes: [n, n, n, n, n, n, n, n, n, "", "R7"],
  });
  assert.deepEqual(challengeSolutions(definition), {
    pessoas: ["identity-center"], aplicacao: ["role-instance"], equipe: ["role-cross-account"],
    raiz: ["root-mfa"], segredo: ["secrets-manager"], permissoes: ["minimum-permissions"],
  });
});

test("o motor valida o gabarito completo e um erro típico", () => {
  const answer = new Map(Object.entries({ pessoas: "identity-center", aplicacao: "role-instance", equipe: "role-cross-account",
    raiz: "root-mfa", segredo: "secrets-manager", permissoes: "minimum-permissions" }));
  assert.equal(validateChallenge(definition, answer).complete, true);
  const wrong = new Map(answer).set("aplicacao", "access-key");
  const result = validateChallenge(definition, wrong);
  assert.equal(result.complete, false);
  assert.deepEqual(result.slots.find(({ slot }) => slot.id === "aplicacao").failures, ["R2", "R3"]);
});

test("cada posição explica toda opção avaliada e cada papel errado tem justificativa", () => {
  for (const slot of definition.slots) {
    assert.ok(slot.wrongRole, `${slot.id}: wrongRole`);
    for (const [option, assessment] of Object.entries(slot.assessments)) {
      assert.ok(definition.options.some(({ id }) => id === option), `${slot.id}/${option}`);
      assert.ok(assessment.explanation.length > 40, `${slot.id}/${option}: explicação`);
    }
  }
});

test("distingue autenticação, autorização, identidade humana, workload, role, grupo, federação, MFA e segredo", () => {
  const text = definition.explanations.map(([, body]) => body).join(" ").toLowerCase();
  for (const term of ["autenticação", "autorização", "identidade humana", "workload", "role", "grupo", "federação", "mfa", "segredo", "menor privilégio"]) {
    assert.ok(text.includes(term), term);
  }
});

test("sem policy, comando, ARN, id de conta ou credencial, e só fontes oficiais", () => {
  const all = JSON.stringify(definition);
  assert.doesNotMatch(all, /arn:aws|AKIA[0-9A-Z]{8,}|\b\d{12}\b|\\"Effect\\"|\\"Action\\"|secret_?access_?key|password\s*[:=]/i);
  assert.doesNotMatch(all, /\baws (iam|sts|s3|ec2) [a-z-]+/); // comando da CLI, em minúsculas (o nome do serviço "AWS IAM" fica de fora)
  assert.ok(definition.references.every(([, url]) => /^https:\/\/docs\.aws\.amazon\.com\//.test(url)));
  assert.ok(definition.references.some(([, url]) => url.includes("cloud-practitioner-02-domain2")));
});

test("OP 2: R6 pede rotação automática, o Parameter Store falha só por ela e o escopo exige o AWS Organizations", () => {
  const slot = definition.slots.find(({ id }) => id === "segredo");
  assert.match(definition.requirements.R6.text, /rotação automática/);
  assert.match(slot.assessments["parameter-store"].explanation, /não faz rotação de credenciais/);
  assert.match(definition.assumptions.map(([, text]) => text).join(" "), /organização do AWS Organizations/);
});
