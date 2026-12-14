import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { deployOperate as definition, deployOperateSummary as summary } from "../frontend/data/aws-challenges/modules/deploy-operate.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const columns = ["console", "cli", "sdk", "api", "cloudformation", "nuvem", "on-premises", "hibrido"];
const p = "papel";
// Expectativa editorial independente do módulo: "" atende, "Rn" falha no requisito, "papel" é peça de outra família.
const matrix = {
  galpao: [p, p, p, p, p, "R1", "", "R1"],
  rastreamento: [p, p, p, p, p, "", "R2", "R2"],
  faturamento: [p, p, p, p, p, "R3", "R3", ""],
  conferencia: ["", "R4", "R4", "R4", "R4", p, p, p],
  noturna: ["R5", "", "R5", "R5", "R5", p, p, p],
  gravacao: ["R6", "R6", "", "", "R6", p, p, p],
  ambientes: ["R7", "R7", "R7", "R7", "", p, p, p],
};
const solutions = {
  galpao: ["on-premises"], rastreamento: ["nuvem"], faturamento: ["hibrido"], conferencia: ["console"],
  noturna: ["cli"], gravacao: ["sdk", "api"], ambientes: ["cloudformation"],
};
const answer = (record) => new Map(Object.entries({
  galpao: "on-premises", rastreamento: "nuvem", faturamento: "hibrido", conferencia: "console", noturna: "cli",
  gravacao: "sdk", ambientes: "cloudformation", ...record,
}));

test("o módulo é válido pelo contrato e mantém tarefa 3.1, versão 1 e o ID reservado", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.id, "clf-implantacao-operacao");
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "3.1");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "tecnologia-servicos");
  assert.equal(definition.layout.kind, "diagram");
  assert.deepEqual(definition.options.map(({ id }) => id), columns);
  assert.deepEqual(definition.slots.map(({ id }) => id), Object.keys(matrix));
  assert.deepEqual(Object.keys(definition.requirements), ["R1", "R2", "R3", "R4", "R5", "R6", "R7"]);
  assert.equal(definition.factsCheckedAt, "2026-12-14");
});

test("a matriz requisito × escolha e as soluções válidas seguem a expectativa editorial", async (t) => {
  assert.deepEqual(challengeSolutions(definition), solutions);
  assert.deepEqual(challengeMatrix(definition), matrix);
  for (const slot of definition.slots) {
    for (const [index, option] of definition.options.entries()) {
      await t.test(`${slot.title} × ${option.name}`, () => {
        const cell = evaluateChallengeChoice(definition, slot, option);
        const reasons = matrix[slot.id][index].split(" ").filter(Boolean);
        assert.deepEqual(cell.failures, reasons);
        assert.equal(cell.ok, reasons.length === 0);
        assert.ok(cell.explanation, "toda célula tem justificativa");
        for (const row of cell.rows) assert.equal(row.ok, !reasons.includes("papel") && !reasons.includes(row.id));
      });
    }
  }
});

test("SDK e API direta completam a gravação; as demais posições têm uma só solução", () => {
  for (const option of ["sdk", "api"]) {
    const result = validateChallenge(definition, answer({ gravacao: option }));
    assert.equal(result.complete, true);
    assert.equal(result.metRequirements.length, 7);
    assert.deepEqual(result.slots.map(({ validOptions }) => validOptions.length), [1, 1, 1, 1, 1, 2, 1]);
  }
});

test("trocas e respostas incompletas não completam o desafio e nomeiam o requisito que falhou", () => {
  const swapped = validateChallenge(definition, answer({ conferencia: "cli", noturna: "console" }));
  assert.equal(swapped.complete, false);
  assert.deepEqual(swapped.slots.filter(({ ok }) => !ok).map(({ slot, failures }) => [slot.id, failures]), [["conferencia", ["R4"]], ["noturna", ["R5"]]]);
  const crossed = validateChallenge(definition, answer({ galpao: "console", conferencia: "nuvem" }));
  assert.deepEqual(crossed.slots.filter(({ ok }) => !ok).map(({ slot, failures }) => [slot.id, failures]), [["galpao", ["papel"]], ["conferencia", ["papel"]]]);
  assert.equal(validateChallenge(definition, new Map()).complete, false);
  assert.equal(validateChallenge(definition, new Map()).metRequirements.length, 0);
  assert.equal(validateChallenge(definition, answer({ ambientes: "cli" })).complete, false);
});

test("o feedback é contextualizado: cada peça errada da mesma família explica o porquê e cita a premissa", () => {
  const slot = (id) => definition.slots.find((item) => item.id === id);
  const text = (id, option) => slot(id).assessments[option].explanation;
  assert.match(text("faturamento", "nuvem"), /banco de dados continua no datacenter/);
  assert.match(text("galpao", "hibrido"), /nenhum recurso da AWS/);
  assert.match(text("noturna", "sdk"), /programa escrito em uma linguagem/);
  assert.match(text("gravacao", "api"), /assinar cada requisição/);
  assert.match(text("gravacao", "cli"), /outro programa/);
  assert.match(text("ambientes", "cli"), /não o estado desejado|declarativa/);
  assert.match(text("ambientes", "cloudformation"), /modelo/);
  assert.match(slot("conferencia").wrongRole, /modelo de implantação/);
  assert.match(slot("galpao").wrongRole, /jeito de operar a AWS/);
  // Cada explicação de peça recusada é própria: sem texto repetido na mesma posição.
  for (const item of definition.slots) {
    const texts = Object.values(item.assessments).map(({ explanation }) => explanation);
    assert.equal(new Set(texts).size, texts.length, item.id);
  }
});

test("as premissas e os requisitos não nomeiam as respostas nem prometem equivalência", () => {
  const visible = [definition.scenario, ...definition.assumptions.flat(), ...definition.slots.flatMap(({ title, description }) => [title, description]),
    ...Object.values(definition.requirements).flatMap(({ label, text }) => [label, text])].join(" ");
  assert.doesNotMatch(visible, /Console|\bCLI\b|\bSDK\b|CloudFormation|\bAPI\b|infraestrutura como código/i);
  const all = JSON.stringify(definition);
  assert.doesNotMatch(all, /\baws (ec2|s3|cloudformation) [a-z-]+|--[a-z-]+=|\bsudo\b|AKIA[0-9A-Z]{8}/i, "sem comandos nem credenciais");
  assert.doesNotMatch(all, /\b\d{1,3}(\.\d{1,3}){3}\b|\b\d{12}\b/, "sem endereços IP nem números de conta");
});

test("cada requisito traz a premissa que distingue a peça certa das vizinhas", () => {
  const needs = {
    R1: /apenas em servidores do datacenter.*nenhum recurso da AWS/, R2: /Todas as partes.*na AWS/, R3: /banco de dados continua no datacenter/,
    R4: /uma única vez.*navegador.*sem escrever comandos nem código/, R5: /script de shell.*comandos digitados em texto, sem programa/,
    R6: /código da aplicação.*chamando diretamente.*sem executar outro programa/, R7: /descrição declarativa.*não uma sequência de passos/,
  };
  for (const [id, pattern] of Object.entries(needs)) assert.match(definition.requirements[id].text, pattern, id);
});

test("delta #147: o retorno de R4 não contradiz o requisito e R5 deixa a CLI como única resposta do script", () => {
  const slot = (id) => definition.slots.find((item) => item.id === id);
  const cli = slot("conferencia").assessments.cli.explanation;
  assert.doesNotMatch(cli, /descarta comandos e uma tela/);
  assert.match(cli, /pede ver o recurso em uma tela no navegador/);
  assert.match(cli, /Console/);
  assert.match(cli, /não oferece telas/);
  for (const option of ["sdk", "api"]) assert.doesNotMatch(slot("conferencia").assessments[option].explanation, /descarta (isso|escrever)[^.]*tela/);
  assert.match(slot("conferencia").assessments.api.explanation, /pede uma tela no navegador, sem comandos nem código/);
  assert.match(definition.requirements.R5.text, /comandos prontos para operações da AWS, sem montar nem assinar requisições HTTP/);
  assert.match(slot("noturna").assessments.api.explanation, /monta e assina cada requisição HTTP, mesmo a partir de um script/);
  assert.match(slot("noturna").assessments.api.explanation, /comandos prontos que fazem isso pela equipe/);
  assert.match(slot("noturna").assessments.cli.explanation, /comandos prontos.*monta e assina as requisições por você/);
  assert.deepEqual(challengeSolutions(definition).noturna, ["cli"]);
  assert.deepEqual(challengeSolutions(definition).conferencia, ["console"]);
  // R6 continua aceitando as duas: a diferença para R5 é construir a chamada no código ou usar comandos prontos.
  assert.deepEqual(challengeSolutions(definition).gravacao, ["sdk", "api"]);
  const all = [definition.scenario, ...definition.assumptions.flat(), ...definition.slots.flatMap(({ title, description }) => [title, description]),
    ...Object.values(definition.requirements).flatMap(({ label, text }) => [label, text]), ...definition.hints,
    ...definition.layout.steps.flatMap(({ title, description }) => [title, description])].join(" ");
  assert.doesNotMatch(all, /Console|\bCLI\b|\bSDK\b|CloudFormation|Lambda|\bAPI\b/);
});

test("a redação distingue os conceitos oficiais", () => {
  const find = (id, option) => definition.slots.find((item) => item.id === id).assessments[option].explanation;
  assert.match(find("galpao", "on-premises"), /virtualização/);
  assert.match(find("faturamento", "hibrido"), /conecta/);
  assert.match(find("rastreamento", "nuvem"), /todas as partes rodam na nuvem/);
  assert.match(find("gravacao", "sdk"), /assina/);
  assert.match(find("conferencia", "console"), /aplicação web/);
  assert.match(find("noturna", "cli"), /script de shell/);
  assert.match(find("ambientes", "cloudformation"), /infraestrutura como código/);
});

test("usa só ícones existentes, referências oficiais e vínculos que resolvem na Biblioteca", () => {
  for (const { icon: [kind, slug], id } of [definition, ...definition.options]) assert.ok(Object.hasOwn(awsIconCatalog[kind], slug), id);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\//);
  assert.ok(definition.references.length >= 7);
  assert.deepEqual(definition.related, ["s:management-console", "s:cli", "s:cloudformation", "f:operacao-da-aws", "f:modelos-de-nuvem"]);
  for (const ref of definition.related) assert.equal(context.resolveRelated(ref), true, ref);
  assert.deepEqual(definition.layout.paletteOrder.slice().sort(), columns.slice().sort());
});

test("o diagrama coloca cada posição uma vez e toda posição aceita a escolha entre três ou mais peças", () => {
  const placed = [];
  const walk = (steps) => steps.forEach((step) => { if (step.slot) placed.push(step.slot); walk(step.branches ?? []); });
  walk(definition.layout.steps);
  assert.deepEqual(placed.slice().sort(), Object.keys(matrix).sort());
  for (const slot of definition.slots) assert.ok(definition.options.length > 2 && Object.keys(slot.assessments).length >= 3, slot.id);
});
