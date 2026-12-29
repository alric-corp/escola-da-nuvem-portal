import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { databaseChoice } from "../frontend/data/aws-challenges/modules/database-choice.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

// Resumo que o integrador registra em catalog.js. Aqui ele só valida o módulo antes do registro.
const summary = {
  id: "clf-escolha-bancos-de-dados", version: 1, title: "Escolha de bancos de dados", task: "3.4", secondaryTasks: [],
  domainId: "tecnologia-servicos", domain: "Tecnologia e serviços da nuvem",
  description: "Escolha o banco, o apoio ou a ferramenta de migração para cada necessidade de uma loja virtual.",
  icon: ["services", "dynamodb"], related: ["s:rds", "s:aurora", "s:dynamodb", "s:elasticache", "s:dms", "f:bancos-e-cache", "c:bancos-gerenciados"],
};
const definition = { ...summary, ...databaseChoice };

test("o módulo segue o contrato e o resumo sugerido é válido", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.layout.kind, "cards");
  assert.equal(definition.options.length, 7);
  assert.ok(definition.references.every(([, url]) => url.startsWith("https://docs.aws.amazon.com/")));
});

test("matriz requisito × escolha, na ordem rds, aurora, dynamodb, elasticache, ec2-banco, dms, sct", () => {
  assert.deepEqual(challengeMatrix(definition), {
    pedidos: ["", "", "R1", "R1", "R2", "papel", "papel"],
    sessoes: ["R3 R5", "R3 R5", "", "R4", "R5", "papel", "papel"],
    leituras: ["R6 R7", "R6 R7", "R6 R7", "", "R7", "papel", "papel"],
    catalogo: ["R8 R5", "R8 R5", "", "R8", "R5", "papel", "papel"],
    legado: ["R9", "R9", "R9", "R9", "", "papel", "papel"],
    migracao: ["papel", "papel", "papel", "papel", "papel", "", "R10"],
    conversao: ["papel", "papel", "papel", "papel", "papel", "", ""],
  });
});

test("aceita as alternativas válidas e só elas", () => {
  assert.deepEqual(challengeSolutions(definition), {
    pedidos: ["rds", "aurora"], sessoes: ["dynamodb"], leituras: ["elasticache"], catalogo: ["dynamodb"],
    legado: ["ec2-banco"], migracao: ["dms"], conversao: ["dms", "sct"],
  });
});

test("RDS e Aurora completam o desafio com a mesma validade", () => {
  const base = { sessoes: "dynamodb", leituras: "elasticache", catalogo: "dynamodb", legado: "ec2-banco", migracao: "dms", conversao: "sct" };
  for (const pedidos of ["rds", "aurora"]) {
    assert.equal(validateChallenge(definition, new Map(Object.entries({ ...base, pedidos }))).complete, true);
  }
  assert.equal(validateChallenge(definition, new Map(Object.entries({ ...base, pedidos: "dynamodb" }))).complete, false);
});

test("distingue cache de banco, gerenciado de autogerenciado e replicação de conversão", () => {
  const { slots } = validateChallenge(definition, new Map(Object.entries({ sessoes: "elasticache", pedidos: "ec2-banco", migracao: "sct", conversao: "dms" })));
  const failures = Object.fromEntries(slots.map(({ slot, failures: list }) => [slot.id, list]));
  assert.deepEqual(failures.sessoes, ["R4"]);
  assert.deepEqual(failures.pedidos, ["R2"]);
  assert.deepEqual(failures.migracao, ["R10"]);
  // DMS Schema Conversion também converte o esquema (OP 5): o DMS deixou de falhar em R11.
  assert.deepEqual(failures.conversao, []);
});

test("toda opção tem explicação em toda posição e o conteúdo não cita dados reais", () => {
  for (const slot of definition.slots) for (const option of definition.options) {
    assert.ok(slot.assessments[option.id] || slot.wrongRole, `${slot.id}/${option.id}`);
    if (slot.assessments[option.id]) assert.ok(slot.assessments[option.id].explanation.length > 20);
  }
  assert.doesNotMatch(JSON.stringify(definition), /\b\d{12}\b|arn:aws|@/);
});

test("OP 5: premissas neutras, DMS e SCT por extenso, NoSQL no EC2 coerente e DMS Schema Conversion aceito", () => {
  const premises = databaseChoice.assumptions.map(([, text]) => text).join(" ");
  assert.doesNotMatch(premises, /\bSCT\b|\bDMS\b/);
  assert.deepEqual(databaseChoice.options.filter(({ id }) => ["dms", "sct"].includes(id)).map(({ name }) => name),
    ["AWS Database Migration Service (DMS)", "AWS Schema Conversion Tool (SCT)"]);
  const slot = (id) => databaseChoice.slots.find((item) => item.id === id);
  assert.deepEqual(slot("sessoes").assessments["ec2-banco"].fails, ["R5"]);
  assert.match(slot("conversao").assessments.dms.explanation, /DMS Schema Conversion/);
  assert.ok(databaseChoice.references.some(([, url]) => url.endsWith("/CHAP_SchemaConversion.html")));
});
