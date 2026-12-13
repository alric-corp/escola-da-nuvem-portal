import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition } from "../frontend/data/aws-challenges/contract.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import { networkConnectivity as definition } from "../frontend/data/aws-challenges/modules/network-connectivity.js";

// O resumo vem do catálogo (registrado pelo integrador); o módulo não tem mais cópia local.
const networkConnectivitySummary = challengeSummary("clf-redes-conectividade");

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const columns = [
  "vpc", "public-subnet", "private-subnet", "route-table", "internet-gateway", "nat-gateway",
  "security-group", "network-acl", "route-53", "site-to-site-vpn", "direct-connect",
];
const p = "papel";
// Expectativa independente: "" atende, "Rn" falha no requisito, "papel" é um componente de outra função.
const matrix = {
  rede: ["", "R1", "R1", p, p, p, p, p, p, p, p],
  web: ["R2", "", "R2", p, p, p, p, p, p, p, p],
  dados: ["R3", "R3", "", p, p, p, p, p, p, p, p],
  internet: [p, p, p, "R4", "", "R4", p, p, p, "R4", p],
  saida: [p, p, p, "R5 R6", "R5 R6", "", p, p, p, "R5 R6", "R5 R6"],
  rotas: [p, p, p, "", p, p, "R7", "R7", "R7", p, p],
  dns: [p, p, p, "R8", "R8", "R8", p, p, "", p, p],
  sg: [p, p, p, p, p, p, "", "R9", p, p, p],
  nacl: [p, p, p, p, p, p, "R10", "", p, p, p],
  escritorio: [p, p, p, p, "R11", "R11", p, p, "R11", "", ""],
};
const solutions = {
  rede: ["vpc"], web: ["public-subnet"], dados: ["private-subnet"], internet: ["internet-gateway"], saida: ["nat-gateway"],
  rotas: ["route-table"], dns: ["route-53"], sg: ["security-group"], nacl: ["network-acl"], escritorio: ["site-to-site-vpn", "direct-connect"],
};

test("o módulo é válido pelo contrato e mantém tarefa 3.5, versão 1 e o ID reservado", () => {
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.id, "clf-redes-conectividade");
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "3.5");
  assert.equal(definition.domainId, "tecnologia-servicos");
  assert.deepEqual(networkConnectivitySummary, Object.fromEntries(Object.keys(networkConnectivitySummary).map((key) => [key, definition[key]])));
  assert.equal(definition.factsCheckedAt, "2026-12-11");
  assert.deepEqual(definition.options.map(({ id }) => id), columns);
});

test("a matriz requisito × escolha e as soluções válidas seguem a expectativa editorial", async (t) => {
  assert.deepEqual(definition.slots.map(({ id }) => id), Object.keys(matrix));
  assert.deepEqual(challengeSolutions(definition), solutions);
  assert.deepEqual(challengeMatrix(definition), matrix);
  for (const slot of definition.slots) {
    for (const [index, option] of definition.options.entries()) {
      await t.test(`${slot.title} × ${option.name}`, () => {
        const cell = evaluateChallengeChoice(definition, slot, option);
        const reasons = matrix[slot.id][index].split(" ").filter(Boolean);
        assert.deepEqual(cell.failures, reasons);
        assert.equal(cell.ok, reasons.length === 0);
        assert.deepEqual(cell.rows.map(({ id }) => id), slot.requirements);
        assert.ok(cell.explanation, "toda célula tem justificativa");
        for (const row of cell.rows) assert.equal(row.ok, !reasons.includes("papel") && !reasons.includes(row.id));
      });
    }
  }
});

test("as duas alternativas do escritório completam o desafio e as demais posições têm uma só solução", () => {
  for (const office of ["site-to-site-vpn", "direct-connect"]) {
    const result = validateChallenge(definition, new Map([
      ["rede", "vpc"], ["web", "public-subnet"], ["dados", "private-subnet"], ["internet", "internet-gateway"], ["saida", "nat-gateway"],
      ["rotas", "route-table"], ["dns", "route-53"], ["sg", "security-group"], ["nacl", "network-acl"], ["escritorio", office],
    ]));
    assert.equal(result.complete, true);
    assert.equal(result.metRequirements.length, 11);
    assert.deepEqual(result.slots.map(({ validOptions }) => validOptions.length), [1, 1, 1, 1, 1, 1, 1, 1, 1, 2]);
  }
  const swapped = validateChallenge(definition, new Map([["internet", "nat-gateway"], ["saida", "internet-gateway"]]));
  assert.equal(swapped.complete, false);
  assert.deepEqual(swapped.metRequirements, []);
});

test("a redação distingue conceitos e não alega criptografia padrão nem segurança por uma peça", () => {
  const all = JSON.stringify(definition);
  assert.match(definition.slots.find(({ id }) => id === "escritorio").assessments["direct-connect"].explanation, /não criptografa o tráfego por padrão/);
  assert.match(definition.slots.find(({ id }) => id === "sg").assessments["network-acl"].explanation, /não tem estado/);
  assert.match(definition.slots.find(({ id }) => id === "sg").assessments["security-group"].explanation, /com estado/);
  assert.match(definition.slots.find(({ id }) => id === "dns").assessments["route-table"].explanation, /não traduz nomes/);
  assert.match(definition.slots.find(({ id }) => id === "rotas").assessments["route-53"].explanation, /DNS/);
  assert.match(definition.assumptions[0][1], /sozinha não torna a rede segura/);
  assert.doesNotMatch(all, /Direct Connect[^.]*(criptograf(a|ado) por padrão|é criptografado)/i);
  assert.doesNotMatch(all, /\b\d{1,3}(\.\d{1,3}){3}(\/\d+)?\b/, "sem endereços IP reais");
  assert.doesNotMatch(all, /\baws (ec2|cli)\b|\biptables\b|--[a-z-]+=/i, "sem comandos");
});

test("usa só ícones existentes e fontes oficiais", () => {
  for (const { icon: [kind, slug], id } of [definition, ...definition.options]) assert.ok(Object.hasOwn(awsIconCatalog[kind], slug), id);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\//);
  assert.ok(definition.references.length >= 10);
});

test("OP 5: a premissa do escritório não nomeia as respostas, siglas expandidas e Security Group com bloqueio implícito", () => {
  const premises = definition.assumptions.map(([, text]) => text).join(" ");
  assert.doesNotMatch(premises, /VPN|Direct Connect/);
  assert.match(definition.requirements.R8.text, /DNS \(sistema de nomes de domínio\)/);
  assert.equal(definition.options.find(({ id }) => id === "network-acl").name, "Network ACL (lista de controle de acesso de rede)");
  assert.match(definition.slots.find(({ id }) => id === "sg").assessments["security-group"].explanation, /sem regras de negação/);
});
