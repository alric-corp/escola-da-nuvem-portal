import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { challengePath } from "../frontend/aws-challenges-navigation.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import {
  challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary,
} from "../frontend/data/aws-challenges/contract.js";
import { dataAnalyticsAi, dataAnalyticsAiSummary } from "../frontend/data/aws-challenges/modules/data-analytics-ai.js";

const analyticsSolutions = {
  "consulta-pontual": "athena",
  "eventos-em-fluxo": "kinesis",
  "preparacao-catalogo": "glue",
  "armazem-analitico": "redshift",
  "painel-interativo": "quick",
};

const aiSolutions = {
  "modelo-proprio": "sagemaker-ai",
  "objetos-em-fotos": "rekognition",
  "texto-das-avaliacoes": "comprehend",
  "dialogo-rastreamento": "lex",
  "narracao-roteiro": "polly",
};

const solutions = Object.entries({ ...analyticsSolutions, ...aiSolutions });

test("a ficha segue o contrato V2 e os vínculos canônicos da tarefa 3.7", () => {
  const context = {
    iconCatalog: awsIconCatalog,
    today: "2026-12-14",
    resolveRelated(ref) {
      const [kind, slug] = ref.split(":");
      return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
    },
  };
  assert.deepEqual(validateChallengeSummary(dataAnalyticsAiSummary, context), []);
  assert.deepEqual(validateChallengeDefinition(dataAnalyticsAi, context), []);
  assert.equal(dataAnalyticsAi.version, 1);
  assert.equal(dataAnalyticsAi.task, "3.7");
  assert.equal(dataAnalyticsAi.layout.kind, "cards");
  assert.equal(challengePath(dataAnalyticsAi.id), "clf-c02/desafios/clf-dados-analytics-ia");
  const expectedRelated = [
    ...solutions.map(([, service]) => "s:" + service),
    "f:analytics-e-ia", "f:machine-learning-e-ia", "c:analytics-aws",
  ];
  assert.deepEqual(new Set(dataAnalyticsAi.related), new Set(expectedRelated));
  assert.equal(dataAnalyticsAi.related.length, expectedRelated.length);
  const registered = challengeSummary(dataAnalyticsAi.id);
  if (registered) assert.deepEqual(registered, dataAnalyticsAiSummary);
});

test("o mesmo desafio contém cinco cartões de Analytics e cinco de IA e ML", () => {
  const { slots } = dataAnalyticsAi;
  assert.deepEqual(slots.slice(0, 5).map(({ id }) => id), Object.keys(analyticsSolutions));
  assert.deepEqual(slots.slice(5).map(({ id }) => id), Object.keys(aiSolutions));
  assert.ok(slots.slice(0, 5).every(({ title }) => title.startsWith("Analytics · ")));
  assert.ok(slots.slice(5).every(({ title }) => title.startsWith("IA e ML · ")));
  assert.match(dataAnalyticsAi.assumptions[0][1], /na ordem que preferir/);
});

test("a matriz do motor avalia as 100 combinações e aceita a solução de cada pedido", () => {
  const { options, slots } = dataAnalyticsAi;
  assert.deepEqual(new Set(options.map(({ id }) => id)), new Set(solutions.map(([, service]) => service)));
  assert.equal(options.length, 10);
  assert.deepEqual(challengeSolutions(dataAnalyticsAi), Object.fromEntries(solutions.map(([id, service]) => [id, [service]])));
  assert.deepEqual(challengeMatrix(dataAnalyticsAi), Object.fromEntries(solutions.map(([id, service]) =>
    [id, options.map((option) => option.id === service ? "" : id)])));
  for (const slot of slots) {
    const evaluations = options.map((option) => evaluateChallengeChoice(dataAnalyticsAi, slot, option));
    const explanations = evaluations.map(({ explanation }) => explanation);
    assert.ok(explanations.every((explanation) => typeof explanation === "string" && explanation.trim()), slot.id);
    assert.equal(new Set(explanations).size, options.length, slot.id);
  }
});

test("os distratores próximos são justificados pelas premissas dos cartões", () => {
  const feedback = (slotId, optionId) => {
    const slot = dataAnalyticsAi.slots.find(({ id }) => id === slotId);
    const option = dataAnalyticsAi.options.find(({ id }) => id === optionId);
    return evaluateChallengeChoice(dataAnalyticsAi, slot, option).explanation;
  };
  const { requirements } = dataAnalyticsAi;
  assert.match(requirements["consulta-pontual"].text, /editor SQL.*job.*notebook.*sessão Spark.*data warehouse/);
  assert.match(feedback("consulta-pontual", "redshift"), /Spectrum.*S3.*ambiente Redshift/);
  assert.match(feedback("consulta-pontual", "glue"), /sessão interativa Spark.*executar SQL.*editor SQL/);
  assert.match(feedback("armazem-analitico", "athena"), /S3.*data warehouse gerenciado/);
  assert.match(feedback("eventos-em-fluxo", "kinesis"), /consumidores.*próprio processamento.*reler/);
  assert.match(feedback("preparacao-catalogo", "kinesis"), /registros em fluxo.*cataloga os arquivos/);
  assert.match(feedback("painel-interativo", "quick"), /AWS Quick Sight.*AWS Quick.*Amazon Quick/);
  assert.match(feedback("modelo-proprio", "sagemaker-ai"), /exemplos rotulados.*treinar.*implantar/);
  assert.match(requirements["objetos-em-fotos"].text, /API pronta.*escolher ou treinar.*endpoint próprio/);
  assert.match(requirements["texto-das-avaliacoes"].text, /API pronta.*escolher ou treinar.*endpoint próprio/);
  assert.match(feedback("objetos-em-fotos", "sagemaker-ai"), /JumpStart.*pré-treinado.*endpoint.*operação pronta.*rótulos/);
  assert.match(feedback("texto-das-avaliacoes", "sagemaker-ai"), /JumpStart.*pré-treinado.*endpoint.*prontas.*sentimento.*frases-chave/);
  assert.match(feedback("dialogo-rastreamento", "polly"), /voz.*reconhecer a intenção.*diálogo/);
  assert.match(feedback("narracao-roteiro", "lex"), /diálogo.*roteiro já está pronto.*áudio/);
});

test("as estações permitem corrigir escolhas e validar em qualquer ordem", () => {
  let placements = new Map([
    ["consulta-pontual", "redshift"],
    ["texto-das-avaliacoes", "sagemaker-ai"],
    ["narracao-roteiro", "polly"],
  ]);
  const incomplete = validateChallenge(dataAnalyticsAi, placements);
  assert.equal(incomplete.complete, false);
  assert.deepEqual(incomplete.metRequirements, ["narracao-roteiro:narracao-roteiro"]);
  assert.deepEqual(incomplete.slots.find(({ slot }) => slot.id === "consulta-pontual").failures, ["consulta-pontual"]);
  assert.deepEqual(incomplete.slots.find(({ slot }) => slot.id === "texto-das-avaliacoes").failures, ["texto-das-avaliacoes"]);
  assert.equal(incomplete.slots.find(({ slot }) => slot.id === "armazem-analitico").option, undefined);
  for (const [slotId, option] of solutions.toReversed()) {
    placements = placeChallengeOption(placements, slotId, { option });
  }
  const complete = validateChallenge(dataAnalyticsAi, placements);
  assert.equal(complete.complete, true);
  assert.deepEqual(complete.metRequirements, solutions.map(([id]) => id + ":" + id));
});
