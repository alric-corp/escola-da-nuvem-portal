import assert from "node:assert/strict";
import test from "node:test";
import { policies } from "../frontend/data/cert-guide/policies.js";

const section = (id) => policies.sections.find((entry) => entry.id === id);
const text = (id) => JSON.stringify(section(id).blocks);

test("a fatia é um módulo declarativo CLF-C02 com seções e fontes estáveis", () => {
  assert.equal(policies.certification, "clf-c02");
  assert.equal(policies.version, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(policies)), policies);
  assert.deepEqual(policies.sections.map(({ id }) => id), [
    "cancelamento-e-reagendamento", "resultado", "resultado-aprovado", "resultado-nao-aprovado",
    "recertificacao", "perguntas-frequentes",
  ]);
  assert.equal(section("perguntas-frequentes").disclosure, "collapsed");
  assert.deepEqual(policies.interactions, []);
});

test("cada referência externa resolve para uma fonte oficial datada", () => {
  const sources = new Map(policies.sources.map((source) => [source.id, source]));
  assert.equal(sources.size, policies.sources.length);
  assert.match(policies.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
  for (const source of sources.values()) {
    const url = new URL(source.url);
    assert.equal(url.protocol, "https:");
    assert.ok(["aws.amazon.com", "docs.aws.amazon.com"].includes(url.hostname));
    assert.equal(source.reviewedAt, policies.lastReviewed);
  }
  const links = policies.sections.flatMap(({ blocks }) => blocks.filter(({ type }) => type === "link"));
  const referenced = links.flatMap(({ sourceId }) => sourceId ? [sourceId] : []);
  assert.deepEqual(new Set(referenced), new Set(sources.keys()));
  assert.ok(links.every(({ sourceId, href }) => Boolean(sourceId) !== Boolean(href)));
});

test("ausência, mudança de horário e nova tentativa têm orientações distintas", () => {
  const timing = text("cancelamento-e-reagendamento");
  assert.match(timing, /24 horas de antecedência/);
  assert.match(timing, /duas vezes/);
  assert.match(timing, /24 horas depois do horário perdido/);
  assert.match(timing, /exceção médica/);
  assert.match(text("resultado-nao-aprovado"), /14 dias corridos/);
});

test("o resultado oficial e os caminhos dos dois resultados ficam disponíveis", () => {
  assert.match(text("resultado"), /cinco dias úteis/);
  assert.match(text("resultado"), /Exam History/);
  assert.match(text("resultado"), /pontuação geral/);
  assert.match(text("resultado"), /Exemplo fictício/);
  assert.match(text("resultado-aprovado"), /Achieved Certifications/);
  assert.match(text("resultado-aprovado"), /Credly/);
  assert.match(text("resultado-aprovado"), /50%/);
  assert.match(text("resultado-aprovado"), /regras próprias/);
  assert.deepEqual(section("resultado-nao-aprovado").blocks.flatMap(({ href }) => href ? [href] : []), [
    "?jornada=clf-c02", "?biblioteca=clf-c02", "?simulados=clf-c02",
  ]);
});

test("a renovação distingue Cloud Quest de uma nova prova e pede certificação ativa", () => {
  const renewal = text("recertificacao");
  assert.match(renewal, /certificação estiver ativa/);
  assert.match(renewal, /opção gratuita/);
  assert.match(renewal, /seis meses/);
  assert.match(renewal, /Associate ou Professional/);
  assert.match(renewal, /taxa de inscrição/);
});
