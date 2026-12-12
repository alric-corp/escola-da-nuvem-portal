import assert from "node:assert/strict";
import { test } from "node:test";
import { fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/domains.js";
import {
  guideDestinations, quizInstruction, resolveFacts, validateGuideModule, validateGuideRegistry,
} from "../frontend/data/cert-guide/contract.js";
import exam from "../frontend/data/cert-guide/exam.js";
import { guideDomains, guideFactById } from "../frontend/data/cert-guide/facts.js";

const section = (id) => exam.sections.find((entry) => entry.id === id);
const block = (id, type) => section(id).blocks.find((entry) => entry.type === type);

test("#169 cumpre o validador publicado do guia e fornece somente dados serializáveis", () => {
  assert.deepEqual(validateGuideModule(exam), []);
  assert.deepEqual(validateGuideRegistry([exam]), []);
  assert.deepEqual(JSON.parse(JSON.stringify(exam)), exam);
  assert.equal(exam.certification, "clf-c02");
});

test("#169 liga domínios às tarefas e a estratégia aos simulados pelos destinos do guia", () => {
  const links = exam.sections.flatMap(({ id, blocks }) => blocks
    .filter((entry) => entry.type === "link" && entry.destination)
    .map((entry) => [id, entry.destination, guideDestinations[entry.destination].query]));
  assert.deepEqual(links, [
    ["dominios", "tasks", { biblioteca: "clf-c02/tarefas" }],
    ["estrategia", "practice", { simulados: "clf-c02" }],
  ]);
});

test("#169 usa IDs e pesos da Biblioteca para o conteúdo pontuado", () => {
  const rows = fundamentalDomains.map(({ id, title, weight }) => ({ id, title, weight }));
  const items = block("dominios", "list").items;
  assert.deepEqual(guideDomains.map(({ source, ...domain }) => domain), rows);
  assert.deepEqual(items, rows.map(({ id }) => `{domain:${id}}`));
  assert.deepEqual(items.map(resolveFacts), rows.map(({ title, weight }) => `${title} (${weight}%)`));
  assert.equal(rows.reduce((sum, { weight }) => sum + weight, 0), 100);
  assert.match(block("dominios", "text").text, /conteúdo pontuado/);
  assert.equal(block("dominios", "link").source, "exam-guide");
});

test("#169 usa fatos oficiais e mantém a escala AWS separada do percentual de treino", () => {
  const fact = guideFactById;
  assert.equal(fact("scored").value + fact("unscored").value, fact("questions").value);
  const overview = resolveFacts(block("visao-geral", "list").items.join(" "));
  assert.ok(overview.includes(`${fact("duration").text} para ${fact("questions").text}`));
  for (const id of ["scored", "unscored", "price"]) assert.ok(overview.includes(fact(id).text), id);
  assert.match(overview, /não são identificadas e não afetam a nota/);
  assert.match(overview, /valor final no checkout local/);
  const note = resolveFacts(block("pontuacao", "text").text);
  for (const id of ["scale", "passing", "compensatory"]) assert.ok(note.includes(fact(id).text), id);
  assert.match(note, /no exame como um todo/);
  const [{ values }] = block("pontuacao", "comparison").rows;
  assert.match(values.aws, /pontos.*quantidade de acertos necessária pode variar/);
  assert.match(values.portal, /proporção de acertos sobre o total/);
});

test("#169 deriva o ritmo e aponta a estratégia para os exemplos da própria seção", () => {
  const seconds = Math.round(60 * guideFactById("duration").value / guideFactById("questions").value);
  const callout = resolveFacts(block("estrategia", "callout").text);
  assert.ok(callout.includes(`aproximadamente ${seconds} segundos por questão, contando a revisão`));
  const guidance = block("estrategia", "steps").items;
  assert.ok(guidance.some(({ title }) => title === "Marque as dúvidas"));
  assert.ok(guidance.map(({ text }) => resolveFacts(text)).some((text) => text.includes(guideFactById("unanswered").text)));
  const [moduleId, sectionId] = block("estrategia", "link").section.split("/");
  assert.equal(moduleId, exam.id);
  assert.equal(sectionId, "formatos");
  assert.ok(section(sectionId));
});

test("#169 posiciona um exemplo 1 de 4 e outro 2 de 5, com feedback por opção", () => {
  assert.equal(exam.interactions.length, 2);
  const [single, multiple] = exam.interactions;
  assert.deepEqual([single.type, single.cardinality, single.options.length, single.correct], ["quiz", "single", 4, ["B"]]);
  assert.deepEqual([multiple.type, multiple.cardinality, multiple.options.length, multiple.correct], ["quiz", "multiple", 5, ["A", "D"]]);
  assert.match(single.options.find(({ id }) => id === "B").text, /servidores físicos/);
  assert.deepEqual(multiple.options.filter(({ id }) => multiple.correct.includes(id)).map(({ text }) => text), ["Amazon S3", "Amazon SQS"]);
  const quizBlocks = section("formatos").blocks.filter(({ type }) => type === "interaction");
  assert.deepEqual(quizBlocks.map(({ id }) => id), exam.interactions.map(({ id }) => id));

  for (const quiz of exam.interactions) {
    assert.equal(quiz.instruction, quizInstruction(quiz.correct.length));
    assert.equal(new Set(quiz.options.map(({ feedback }) => feedback)).size, quiz.options.length);
    assert.ok(quiz.options.every(({ text, feedback }) => text.trim() && feedback.trim()));
    assert.equal(Object.hasOwn(quiz, "persist"), false);
    assert.equal(Object.hasOwn(quiz, "storageKey"), false);
  }
});
