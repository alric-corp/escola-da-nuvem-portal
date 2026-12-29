import assert from "node:assert/strict";
import test from "node:test";
import { resolveFacts, validateGuideModule } from "../frontend/data/cert-guide/contract.js";
import { policies } from "../frontend/data/cert-guide/policies.js";
import { guideSourceById } from "../frontend/data/cert-guide/sources.js";

const section = (id) => policies.sections.find((entry) => entry.id === id);
const text = (id) => JSON.stringify(section(id).blocks);

test("a fatia é um módulo declarativo CLF-C02 com seções e fontes estáveis", () => {
  assert.equal(policies.certification, "clf-c02");
  assert.equal(policies.version, "0.2.0");
  assert.deepEqual(validateGuideModule(policies), []);
  assert.deepEqual(JSON.parse(JSON.stringify(policies)), policies);
  assert.deepEqual(policies.sections.map(({ id }) => id), [
    "cancelamento-e-reagendamento", "resultado", "resultado-aprovado", "resultado-nao-aprovado",
    "recertificacao", "perguntas-frequentes",
  ]);
  assert.equal(section("perguntas-frequentes").disclosure, "collapsed");
  assert.deepEqual(policies.interactions, []);
});

test("cada referência externa resolve para uma fonte oficial datada", () => {
  const declared = policies.sources.map((source) => typeof source === "string" ? guideSourceById(source) : source);
  const sources = new Map(declared.map((source) => [source.id, source]));
  assert.equal(sources.size, policies.sources.length);
  assert.match(policies.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
  for (const source of sources.values()) {
    const url = new URL(source.url);
    assert.equal(url.protocol, "https:");
    assert.ok(["aws.amazon.com", "docs.aws.amazon.com"].includes(url.hostname));
    assert.ok(source.reviewedAt <= policies.lastReviewed);
  }
  const links = policies.sections.flatMap(({ blocks }) => blocks.filter(({ type }) => type === "link"));
  const referenced = links.flatMap(({ source }) => source ? [source] : []);
  assert.deepEqual(new Set(referenced), new Set(sources.keys()));
});

test("ausência, mudança de horário e nova tentativa têm orientações distintas", () => {
  const timing = text("cancelamento-e-reagendamento");
  assert.match(timing, /24 horas de antecedência/);
  assert.match(timing, /duas vezes/);
  assert.match(timing, /24 horas depois do horário perdido/);
  assert.match(timing, /exceção médica[^.]*à Pearson VUE/);
  assert.match(timing, /Manage Pearson Exams/);
  assert.match(timing, /a validade não é prorrogada/);
  assert.match(text("resultado-nao-aprovado"), /14 dias corridos/);
});

test("o resultado oficial e os caminhos dos dois resultados ficam disponíveis", () => {
  assert.match(text("resultado"), /cinco dias úteis/);
  assert.match(text("resultado"), /Exam History/);
  assert.match(text("resultado"), /Em geral, a tela não mostra aprovado ou reprovado/);
  assert.match(text("resultado"), /pontuação geral/);
  assert.match(text("resultado"), /Exemplo fictício/);
  assert.match(resolveFacts(text("resultado")), /escala de 100 a 1\.000, com nota mínima 700/);
  assert.match(text("resultado-aprovado"), /Achieved Certifications/);
  assert.match(text("resultado-aprovado"), /Credly/);
  assert.match(text("resultado-aprovado"), /50%/);
  assert.match(text("resultado-aprovado"), /regras próprias/);
  const destinations = section("resultado-nao-aprovado").blocks
    .filter(({ type, destination }) => type === "link" && destination)
    .map(({ destination }) => destination);
  assert.deepEqual(destinations, ["library", "practice", "journey"]);
});

test("a renovação distingue Cloud Quest de uma nova prova e pede certificação ativa", () => {
  const renewal = text("recertificacao");
  assert.match(resolveFacts(renewal), /Válida por 3 anos/);
  assert.match(renewal, /certificação estiver ativa/);
  assert.match(renewal, /opção gratuita/);
  assert.match(renewal, /seis meses/);
  assert.match(renewal, /Associate ou Professional/);
  assert.match(renewal, /taxa de inscrição/);
});
