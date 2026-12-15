import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { challengeCatalog, challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { computeChoice, computeChoiceSummary } from "../frontend/data/aws-challenges/modules/compute-choice.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";

// Teste unitário do módulo #149. O registro no CI (package.json, build, shards) e a entrada em catalog.js são do integrador.
const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const order = ["ec2", "lambda", "ecs", "eks", "fargate", "elb", "auto-scaling", "familia-computacao", "familia-memoria", "familia-armazenamento", "familia-geral"];
const role = "papel";
const roles = (n) => Array(n).fill(role);

test("o resumo e a definição seguem o contrato V2", () => {
  assert.deepEqual(validateChallengeSummary(computeChoiceSummary, context), []);
  assert.deepEqual(validateChallengeDefinition(computeChoice, context), []);
  assert.equal(computeChoice.id, "clf-escolha-computacao");
  assert.equal(computeChoice.task, "3.3");
  assert.equal(computeChoice.domainId, "tecnologia-servicos");
  assert.deepEqual(computeChoice.secondaryTasks, []);
  assert.deepEqual(computeChoice.options.map(({ id }) => id), order);
  // Quando o integrador registrar a entrada em catalog.js, ela deve ser idêntica ao resumo do módulo.
  const registered = challengeSummary(computeChoice.id);
  if (registered) assert.deepEqual(registered, computeChoiceSummary);
  assert.equal(challengeCatalog.filter(({ legacy }) => legacy).length, 2, "os dois V1 continuam no catálogo");
});

test("a matriz requisito × escolha separa orquestração, capacidade, balanceamento e elasticidade", () => {
  assert.deepEqual(challengeMatrix(computeChoice), {
    legado: ["", "R1", "R1", "R1", "R1", ...roles(6)],
    evento: ["R2", "", "R2", "R2", "R2", ...roles(6)],
    orquestracao: ["R3", "R3", "", "R4", "R3", ...roles(6)],
    capacidade: ["R5", role, role, role, "", ...roles(6)],
    balanceamento: [...roles(5), "", "R6", ...roles(4)],
    ajuste: [role, role, role, role, "R7", "R7", "", ...roles(4)],
    "perfil-cpu": [...roles(7), "", "R8", "R8", "R8"],
    "perfil-memoria": [...roles(7), "R9", "", "R9", "R9"],
  });
  assert.deepEqual(challengeSolutions(computeChoice), {
    legado: ["ec2"], evento: ["lambda"], orquestracao: ["ecs"], capacidade: ["fargate"], balanceamento: ["elb"], ajuste: ["auto-scaling"],
    "perfil-cpu": ["familia-computacao"], "perfil-memoria": ["familia-memoria"],
  });
});

test("a resposta de referência valida e cada posição explica a escolha", () => {
  const placements = new Map(Object.entries({
    legado: "ec2", evento: "lambda", orquestracao: "ecs", capacidade: "fargate", balanceamento: "elb", ajuste: "auto-scaling",
    "perfil-cpu": "familia-computacao", "perfil-memoria": "familia-memoria",
  }));
  const result = validateChallenge(computeChoice, placements);
  assert.equal(result.complete, true);
  for (const { explanation } of result.slots) assert.ok(explanation.length > 40);
});

test("cada requisito tem uma escolha que o atende e uma plausível que o reprova", () => {
  const matrix = challengeMatrix(computeChoice);
  for (const id of Object.keys(computeChoice.requirements)) {
    const cells = Object.values(matrix).flat();
    assert.ok(cells.some((cell) => cell.split(" ").includes(id)), `${id} sem escolha que o reprove`);
    const slot = computeChoice.slots.find(({ requirements }) => requirements.includes(id));
    assert.ok(challengeSolutions(computeChoice)[slot.id].length > 0, `${id} sem solução`);
  }
});

test("os erros típicos recebem o feedback do requisito certo", () => {
  const explain = (slotId, optionId) => {
    const slot = computeChoice.slots.find(({ id }) => id === slotId);
    return evaluateChallengeChoice(computeChoice, slot, computeChoice.options.find(({ id }) => id === optionId));
  };
  assert.match(explain("orquestracao", "fargate").explanation, /capacidade.*ECS ou o EKS/);
  assert.deepEqual(explain("orquestracao", "fargate").failures, ["R3"]);
  assert.match(explain("balanceamento", "auto-scaling").explanation, /Quem reparte as requisições.*Elastic Load Balancing/);
  assert.match(explain("ajuste", "elb").explanation, /não cria nem remove instâncias/);
  assert.match(explain("legado", "lambda").explanation, /sistema operacional/);
  assert.match(explain("capacidade", "ec2").explanation, /tipo de instância.*patches.*dimensiona/);
  assert.deepEqual(explain("orquestracao", "eks").failures, ["R4"]);
  assert.equal(explain("capacidade", "lambda").explanation, computeChoice.slots[3].wrongRole);
});

test("o texto do aluno não depende de código, manifests, preços ou nomes de geração", () => {
  const text = JSON.stringify([computeChoice.scenario, computeChoice.assumptions, computeChoice.requirements, computeChoice.slots, computeChoice.hints, computeChoice.explanations]);
  for (const forbidden of [/kubectl/i, /yaml/i, /manifest\b/i, /US\$/, /\b[a-z]\d[a-z]?\.(?:large|xlarge|\d*xlarge)\b/i, /\b(?:m|c|r|i)\d[a-z]?\b/, /terraform|cloudformation/i]) {
    assert.doesNotMatch(text, forbidden);
  }
});

test("as referências são oficiais, únicas e datadas", () => {
  const urls = computeChoice.references.map(([, url]) => url);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\//);
  assert.equal(computeChoice.factsCheckedAt, "2026-12-11");
});

test("OP 5 e OP 2: a distribuição explicita alvos saudáveis e verificações de integridade, e as instâncias são autogerenciadas", () => {
  const slot = computeChoice.slots.find(({ id }) => id === "balanceamento");
  assert.match(slot.description, /saudável/);
  assert.match(computeChoice.requirements.R6.text, /verificações de integridade/);
  assert.match(computeChoice.assumptions.map(([, text]) => text).join(" "), /ECS Managed Instances e EKS Auto Mode/);
  for (const id of ["legado", "evento", "capacidade"]) {
    const slot = computeChoice.slots.find((item) => item.id === id);
    assert.doesNotMatch(slot.wrongRole, /não executa|não fornece capacidade/, id);
  }
});
