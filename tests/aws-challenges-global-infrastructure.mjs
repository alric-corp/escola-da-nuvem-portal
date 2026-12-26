import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { validateChallenge } from "../frontend/aws-challenges.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { globalInfrastructure, simulateZoneFailure } from "../frontend/data/aws-challenges/modules/global-infrastructure.js";

// Resumo a registrar em catalog.js pelo integrador. O módulo o recebe de challengeSummary(); enquanto não estiver
// registrado, o teste usa esta cópia e, depois do registro, exige que o catálogo seja idêntico a ela.
const summary = {
  id: "clf-infraestrutura-global",
  version: 1,
  title: "Infraestrutura global",
  task: "3.2",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Escolha o alcance e a redundância de cada parte da loja para atender clientes em dois países, resistir à falha de uma zona e manter os dados no Brasil.",
  icon: ["groups", "region"],
  related: [
    "s:cloudfront", "s:route-53", "s:global-accelerator", "s:rds",
    "f:infraestrutura-global", "f:multi-az-e-recuperacao", "f:conectividade-e-dns",
    "c:disponibilidade-e-recuperacao", "c:route-53-cloudfront-global-accelerator", "c:disponibilidade-e-replicas-rds",
  ],
};
const definition = { ...summary, ...globalInfrastructure };
const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const slotOptions = Object.fromEntries(definition.slots.map((slot) => [slot.id, Object.keys(slot.assessments)]));
const choices = (index = 0, picked = []) => index === definition.slots.length ? [picked] :
  slotOptions[definition.slots[index].id].flatMap((id) => choices(index + 1, [...picked, id]));
const placements = (picked) => new Map(definition.slots.map((slot, index) => [slot.id, picked[index]]));

test("o resumo e a definição seguem o contrato e o catálogo, quando registrado, é idêntico", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  const registered = challengeSummary(summary.id);
  if (registered) assert.deepEqual(registered, summary);
  assert.equal(definition.task, "3.2");
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.factsCheckedAt, "2026-12-11");
});

test("a matriz requisito × escolha mostra o requisito que cada carta não atende", () => {
  const roles = (before, own, after) => [...Array(before).fill("papel"), ...own, ...Array(after).fill("papel")];
  assert.deepEqual(challengeMatrix(definition), {
    entrega: roles(0, ["", "R1", "R1", "R1", ""], 11),
    aplicacao: roles(5, ["R2", "", "R3", "R2"], 7),
    banco: roles(9, ["", "R2", "R4", "R3"], 3),
    regiao: roles(13, ["", "R3 R4", "R3"], 0),
  });
  assert.deepEqual(challengeSolutions(definition), {
    entrega: ["cloudfront", "catalogo-europa"], aplicacao: ["multi-az"], banco: ["banco-multi-az"], regiao: ["regiao-sp"],
  });
});

test("das 240 combinações de cartas, só duas cumprem os quatro requisitos", () => {
  const all = choices();
  assert.equal(all.length, 5 * 4 * 4 * 3);
  const complete = all.filter((picked) => validateChallenge(definition, placements(picked)).complete);
  assert.deepEqual(complete, [
    ["cloudfront", "multi-az", "banco-multi-az", "regiao-sp"],
    ["catalogo-europa", "multi-az", "banco-multi-az", "regiao-sp"],
  ]);
  const result = validateChallenge(definition, placements(complete[0]));
  assert.equal(result.metRequirements.length, 8);
});

test("cada requisito é reprovado pela carta que representa o erro conceitual", () => {
  const failures = (slot, option) => challengeMatrix(definition)[slot][definition.options.findIndex(({ id }) => id === option)];
  assert.equal(failures("aplicacao", "uma-az"), "R2");
  assert.equal(failures("aplicacao", "so-cloudfront"), "R2");
  assert.equal(failures("banco", "banco-uma-az-backup"), "R2");
  assert.equal(failures("aplicacao", "multi-region-dados"), "R3");
  assert.equal(failures("banco", "banco-backup-europa"), "R4");
  assert.equal(failures("regiao", "pontos-presenca"), "R3");
  assert.equal(failures("entrega", "route-53"), "R1");
  assert.equal(failures("entrega", "global-accelerator"), "R1");
  // Uma carta fora da sua posição reprova por papel, não por requisito.
  assert.equal(failures("regiao", "cloudfront"), "papel");
});

test("a simulação da falha de uma AZ concorda com R2 em todas as combinações e não depende de rede", () => {
  for (const picked of choices()) {
    const map = placements(picked);
    const simulation = simulateZoneFailure(map);
    const validation = validateChallenge(definition, map);
    const r2Failed = validation.slots.some(({ failures }) => failures.includes("R2"));
    assert.equal(simulation.r2, !r2Failed, picked.join(","));
    assert.equal(simulation.rows.length, 4);
    assert.ok(simulation.rows.every(({ state, text }) => ["continua", "continua-reduzido", "interrompido"].includes(state) && text));
  }
  const good = simulateZoneFailure(placements(["cloudfront", "multi-az", "banco-multi-az", "regiao-sp"]));
  assert.deepEqual(good.rows.map(({ state }) => state), ["continua", "continua-reduzido", "continua", "continua"]);
  const edgeOnly = simulateZoneFailure(placements(["cloudfront", "so-cloudfront", "banco-multi-az", "regiao-sp"]));
  assert.equal(edgeOnly.rows[1].state, "interrompido");
  assert.equal(edgeOnly.r2, false);
  assert.equal(simulateZoneFailure(new Map([["entrega", "cloudfront"]])), null);
  assert.equal(simulateZoneFailure(placements(["multi-az", "multi-az", "banco-multi-az", "regiao-sp"])), null);
});

test("ícones, referências relacionadas e fontes existem e são oficiais", () => {
  for (const { icon: [kind, slug], id } of [definition, ...definition.options]) assert.ok(Object.hasOwn(awsIconCatalog[kind], slug), id);
  for (const ref of definition.related) assert.ok(context.resolveRelated(ref), ref);
  assert.equal(definition.references.length, 8);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\//);
});

test("o texto preserva as distinções do tema e não afirma números que mudam", () => {
  const text = JSON.stringify(definition);
  assert.match(text, /Multi-AZ distribui componentes entre AZs/);
  assert.match(text, /Uma não substitui a outra/);
  assert.match(text, /Alta disponibilidade mantém o atendimento/);
  assert.match(text, /Edge não substitui a Região de armazenamento/);
  assert.match(text, /não é orientação jurídica/);
  assert.doesNotMatch(text, /\b\d+ (AZs|zonas|pontos de presença|Regiões)\b/i);
  assert.doesNotMatch(text, /\/Users\/|token|secret/i);
  assert.ok(definition.hints.every((hint) => !/Multi-AZ|CloudFront|São Paulo/.test(hint)), "as dicas não entregam a resposta");
});
