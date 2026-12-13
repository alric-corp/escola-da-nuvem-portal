import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { sharedResponsibility as definition, sharedResponsibilitySummary as summary } from "../frontend/data/aws-challenges/modules/shared-responsibility.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

// Respostas aceitas por tarefa (preparação #142, seções 4 e 7). Ordem das opções: aws, cliente, compartilhada.
const accepted = {
  "ec2-fisico": ["aws"], "ec2-so-convidado": ["cliente"], "ec2-correcoes": ["compartilhada"],
  "rds-so-host": ["aws"], "rds-manutencao": ["aws"], "rds-janela": ["cliente"],
  "lambda-runtime": ["aws"], "lambda-dependencias": ["cliente"], "lambda-codigo-role": ["cliente"],
  "s3-infra": ["aws"], "s3-acesso": ["cliente"], "s3-criptografia": ["cliente", "compartilhada"],
};
const codes = ["T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08", "T09", "T10", "T11", "T12"];

test("o módulo cumpre o contrato e o resumo é válido", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.id, "clf-responsabilidade-compartilhada");
  assert.equal(definition.task, "2.1");
  assert.equal(definition.domainId, "seguranca-conformidade");
  assert.equal(definition.layout.kind, "cards");
  assert.deepEqual(definition.options.map(({ id }) => id), ["aws", "cliente", "compartilhada"]);
  assert.deepEqual(definition.slots.map(({ requirements }) => requirements[0]), codes);
});

test("a matriz requisito × escolha tem as 36 combinações e só as respostas aceitas passam", () => {
  const matrix = challengeMatrix(definition);
  assert.deepEqual(Object.keys(matrix), Object.keys(accepted));
  for (const [slot, valid] of Object.entries(accepted)) {
    assert.equal(matrix[slot].length, 3, slot);
    definition.options.forEach(({ id }, index) => assert.equal(matrix[slot][index] === "", valid.includes(id), `${slot}/${id}`));
  }
  assert.deepEqual(challengeSolutions(definition), accepted);
});

test("a matriz distribui as respostas: 4 serviços, 5 AWS, 5 cliente, 2 compartilhadas; T05 alinhada a T06 (OP 5) e T12 com duas respostas (OP 2)", () => {
  // Em T12 a resposta principal continua "Compartilhada"; "Cliente" passou a ser aceita também (OP 2).
  const primary = Object.entries(accepted).map(([slot, [first]]) => slot === "s3-criptografia" ? "compartilhada" : first);
  assert.deepEqual(["aws", "cliente", "compartilhada"].map((id) => primary.filter((answer) => answer === id).length), [5, 5, 2]);
  assert.deepEqual(Object.values(accepted).filter((list) => list.length > 1), [["cliente", "compartilhada"]]);
  const services = new Set(definition.slots.map(({ title }) => title.split(":")[0]));
  assert.deepEqual([...services], ["Amazon EC2", "Amazon RDS", "AWS Lambda", "Amazon S3"]);
  // Cada serviço gerenciado tem ao menos uma tarefa do cliente (nada de "a AWS faz tudo").
  for (const service of ["Amazon RDS", "AWS Lambda", "Amazon S3"]) {
    const own = definition.slots.filter(({ title, id }) => title.startsWith(service) && accepted[id].includes("cliente"));
    assert.ok(own.length >= 1, service);
  }
});

test("EC2: o cliente cuida do sistema convidado e a AWS do host; Lambda: dependências e permissões são do cliente", () => {
  const solutions = challengeSolutions(definition);
  assert.deepEqual(solutions["ec2-so-convidado"], ["cliente"]);
  assert.deepEqual(solutions["ec2-fisico"], ["aws"]);
  assert.deepEqual(solutions["lambda-dependencias"], ["cliente"]);
  assert.deepEqual(solutions["lambda-codigo-role"], ["cliente"]);
  assert.deepEqual(solutions["lambda-runtime"], ["aws"]);
});

test("a validação do motor aceita o gabarito, aceita a alternativa válida e rejeita respostas erradas", () => {
  const answers = (overrides = {}) => new Map(Object.entries({ ...Object.fromEntries(Object.entries(accepted).map(([slot, [first]]) => [slot, first])), ...overrides }));
  assert.equal(validateChallenge(definition, answers()).complete, true);
  // T05 trata só da execução, depois da janela já configurada em T06: "Compartilhada" deixou de ser válida.
  assert.equal(validateChallenge(definition, answers({ "rds-manutencao": "compartilhada" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ "ec2-so-convidado": "aws" })).complete, false);
  assert.equal(validateChallenge(definition, new Map()).complete, false);
});

test("o feedback revela as duas partes nas tarefas compartilhadas e nunca diz que a AWS faz tudo", () => {
  for (const id of ["ec2-correcoes", "s3-criptografia"]) {
    const slot = definition.slots.find((item) => item.id === id);
    for (const option of ["aws", "cliente", "compartilhada"]) {
      const text = slot.assessments[option].explanation;
      assert.match(text, /Parte da AWS|AWS (corrige|aplica)/, `${id}/${option}`);
      assert.match(text, /Parte do cliente|Cliente (corrige|decide)/, `${id}/${option}`);
    }
  }
  const all = JSON.stringify(definition);
  assert.match(all, /segurança da nuvem/);
  assert.match(all, /segurança na nuvem/);
  assert.doesNotMatch(all, /AWS faz tudo|AWS cuida de tudo/i);
  for (const slot of definition.slots) for (const option of definition.options) {
    assert.ok(slot.assessments[option.id].explanation.length > 30, `${slot.id}/${option.id}`);
  }
});

test("o módulo só usa ícones e referências permitidos e as fontes têm data", () => {
  assert.match(definition.factsCheckedAt, /^\d{4}-\d{2}-\d{2}$/);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/([^/]+\.)?aws\.amazon\.com\//);
  for (const { icon } of definition.options) assert.ok(Object.hasOwn(awsIconCatalog[icon[0]], icon[1]), icon.join("/"));
  assert.ok(Object.hasOwn(awsIconCatalog[summary.icon[0]], summary.icon[1]));
});

test("OP 5: T05 trata da execução, T06 da configuração, e o substantivo da peça é próprio", () => {
  const slot = (id) => definition.slots.find((item) => item.id === id);
  assert.match(slot("rds-manutencao").assessments.compartilhada.explanation, /T06/);
  assert.equal(definition.layout.choiceLabel, "Escolher quem responde");
  assert.match(definition.layout.reuseNote, /tarefa/);
});
