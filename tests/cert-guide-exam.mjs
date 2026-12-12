import assert from "node:assert/strict";
import { test } from "node:test";
import exam from "../frontend/data/cert-guide/exam.js";
import { facts } from "../frontend/data/cert-guide/facts.js";
import { fundamentalDomains } from "../frontend/data/aws-library/clf-c02/fundamentals/domains.js";

const section = (id) => exam.sections.find((entry) => entry.id === id);
const block = (id, type) => section(id).blocks.find((entry) => entry.type === type);

test("#169 apresenta os domínios canônicos como peso da parte pontuada", () => {
  assert.equal(exam.certification, "clf-c02");
  assert.deepEqual(fundamentalDomains.map(({ id }) => id), ["1", "2", "3", "4"]);
  assert.equal(fundamentalDomains.reduce((total, { weight }) => total + weight, 0), 100);
  assert.deepEqual(block("dominios", "comparison").rows, fundamentalDomains.map(({ title, weight }) => [title, `${weight}%`]));
  assert.match(block("dominios", "text").text, /conteúdo pontuado/);
  assert.equal(block("dominios", "link").href, "?biblioteca=clf-c02%2Ftarefas");
});

test("#169 separa questões pontuadas e formato da nota oficial", () => {
  const { durationMinutes, totalQuestions, scoredQuestions, unscoredQuestions, minScore, maxScore, passingScore } = facts;
  assert.equal(scoredQuestions + unscoredQuestions, totalQuestions);
  const overview = block("visao-geral", "list").items.join(" ");
  assert.match(overview, new RegExp(`${durationMinutes} minutos para ${totalQuestions} questões`));
  assert.match(overview, new RegExp(`${scoredQuestions} questões afetam a nota.*${unscoredQuestions} restantes não são identificadas`));
  const format = new Intl.NumberFormat("pt-BR");
  const scoring = block("pontuacao", "text").text;
  assert.ok(scoring.includes(`escala de ${format.format(minScore)} a ${format.format(maxScore)}`));
  assert.ok(scoring.includes(`a partir de ${format.format(passingScore)} no exame como um todo`));
  const [official, practice] = block("pontuacao", "comparison").rows;
  assert.match(official[1], /corte é expresso em pontos.*quantidade de acertos necessária pode variar/);
  assert.doesNotMatch(official[1], /70\s*%/);
  assert.match(practice[1], /proporção de acertos sobre o total/);
});

test("#169 calcula ritmo indicativo e mantém o atalho do treino existente", () => {
  const { durationMinutes, totalQuestions } = facts;
  const seconds = Math.round(60 * durationMinutes / totalQuestions);
  assert.ok(block("estrategia", "callout").text.includes(`cerca de ${seconds} segundos por questão, contando a revisão`));
  const strategy = block("estrategia", "steps").items.join(" ");
  assert.match(strategy, /Marque para revisão/);
  assert.match(strategy, /Deixar em branco conta como erro/);
  assert.match(strategy, /O chute não tem penalidade adicional/);
  assert.equal(block("estrategia", "link").href, "?simulados=clf-c02");
});

test("#169 traz um exemplo 1 de 4 e outro 2 de 5, com feedback próprio para cada opção", () => {
  assert.equal(exam.interactions.length, 2);
  const [single, multiple] = exam.interactions;
  assert.deepEqual([single.type, single.options.length, single.correctIds], ["single-choice", 4, ["hardware"]]);
  assert.deepEqual([multiple.type, multiple.options.length, multiple.correctIds], ["multiple-response", 5, ["s3", "sqs"]]);
  for (const interaction of exam.interactions) {
    assert.equal(interaction.sectionId, "formatos");
    const ids = interaction.options.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(interaction.correctIds.every((id) => ids.includes(id)));
    assert.ok(interaction.options.every(({ label, feedback }) => label.trim() && feedback.trim()));
    assert.ok(interaction.explanation.trim());
    assert.equal(interaction.reset, true);
  }
});

test("#169 fornece somente dados serializáveis e referências oficiais", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(exam)), exam);
  assert.ok(exam.sources.length > 0);
  for (const { url, reviewedAt } of exam.sources) {
    const source = new URL(url);
    assert.equal(source.protocol, "https:");
    assert.ok(source.hostname.endsWith(".amazon.com"));
    assert.match(reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
  }
});
