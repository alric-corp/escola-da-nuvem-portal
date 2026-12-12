// #168 slice 0: contrato v0 do guia da certificação CLF-C02, fatos canônicos e fontes oficiais.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  checklistLevels, guideIcons, guideUiIcons, officialHosts, resolveFacts, validateGuideModule,
} from "../frontend/data/cert-guide/contract.js";
import { guideDomains, guideFactById, guideFacts, guideIndicators } from "../frontend/data/cert-guide/facts.js";
import { guideSources } from "../frontend/data/cert-guide/sources.js";

// Módulo sintético que cumpre o contrato: serve de modelo para #169, #170 e #171.
const sample = () => ({
  id: "exemplo",
  version: "0.1.0",
  certification: "clf-c02",
  title: "Como funciona o exame",
  summary: "Formato, pontuação e estratégia de prova.",
  lastReviewed: "2026-12-12",
  sources: ["exam-guide", { id: "faq-local", label: "Perguntas frequentes", url: "https://aws.amazon.com/certification/faqs/", reviewedAt: "2026-12-12" }],
  sections: [
    {
      id: "formato", title: "Formato da prova", icon: "ui:clock", disclosure: "open",
      blocks: [
        { type: "text", text: "A prova tem {fact:questions} em {fact:duration}." },
        { type: "list", items: ["{fact:scored}.", "{fact:unscored}."] },
        { type: "callout", tone: "info", text: "{fact:compensatory}." },
        { type: "link", label: "Guia oficial do exame", source: "exam-guide" },
      ],
    },
    {
      id: "pratica", title: "Exemplos", icon: "pictogram:decision", disclosure: "collapsed",
      blocks: [
        { type: "steps", items: [{ title: "Leia o requisito", text: "Identifique o que a questão pede.", icon: "ui:bulb" }, { title: "Elimine", text: "Descarte o que não atende." }] },
        { type: "comparison", columns: [{ id: "escolha", title: "Múltipla escolha" }, { id: "resposta", title: "Múltipla resposta" }],
          rows: [{ label: "Corretas", values: { escolha: "Uma", resposta: "Duas ou mais" } }] },
        { type: "interaction", id: "responsabilidade" },
        { type: "interaction", id: "servicos" },
        { type: "interaction", id: "preparo" },
        { type: "link", label: "Agendamento", section: "scheduling/passo-a-passo" },
      ],
    },
  ],
  interactions: [
    { type: "quiz", id: "responsabilidade", cardinality: "single", prompt: "Quem aplica os patches do sistema operacional de uma instância EC2?",
      options: ["A", "B", "C", "D"].map((id) => ({ id, text: `Opção ${id}`, feedback: `Por que ${id}` })), correct: ["B"] },
    { type: "quiz", id: "servicos", cardinality: "multiple", instruction: "Escolha duas.", prompt: "Quais serviços armazenam objetos ou arquivos?",
      options: ["A", "B", "C", "D", "E"].map((id) => ({ id, text: `Opção ${id}`, feedback: `Por que ${id}` })), correct: ["A", "C"] },
    { type: "checklist", id: "preparo", title: "Antes do dia", disclaimer: "Concluir a lista não garante aprovação nem admissão.",
      items: [{ id: "documento", text: "Documento com o mesmo nome da inscrição.", level: "required" },
        { id: "teste", text: "Teste do sistema com antecedência.", level: "recommended" },
        { id: "regra-local", text: "Regras de documento no seu país.", level: "confirm" }] },
  ],
});

test("o módulo modelo cumpre o contrato e os fatos citados resolvem para o texto canônico", () => {
  assert.deepEqual(validateGuideModule(sample()), []);
  assert.equal(resolveFacts("A prova tem {fact:questions} em {fact:duration}."), "A prova tem 65 questões em 90 minutos.");
  assert.equal(resolveFacts("{domain:3}"), "Tecnologia e serviços da nuvem (34%)");
  assert.equal(resolveFacts("{fact:ausente}"), "{fact:ausente}");
});

test("fatos canônicos: valores conferidos no guia do exame e na página da certificação, cada um com fonte", () => {
  const value = (id) => guideFactById(id).value;
  assert.equal(value("duration"), 90);
  assert.equal(value("questions"), 65);
  assert.equal(value("scored") + value("unscored"), value("questions"));
  assert.deepEqual(value("scale"), [100, 1000]);
  assert.equal(value("passing"), 700);
  assert.deepEqual(value("price"), { amount: 100, currency: "USD" });
  assert.equal(value("validity-years"), 3);
  assert.equal(value("language-pt-br"), true);
  assert.equal(value("compensatory"), true);
  const sourceIds = new Set(guideSources.map(({ id }) => id));
  for (const fact of guideFacts) assert.ok(sourceIds.has(fact.source), `${fact.id}: fonte ${fact.source}`);
  assert.equal(new Set(guideFacts.map(({ id }) => id)).size, guideFacts.length);
  // Seis indicadores compactos; nenhum diz que 700 equivale a 70%.
  assert.deepEqual(guideIndicators, ["level", "duration", "questions", "price", "passing", "validity-years"]);
  assert.ok(guideIndicators.every((id) => guideFactById(id)));
  assert.ok(guideFacts.every(({ text, note = "" }) => !/70\s*%/.test(text + note)));
  // Domínios: os da Biblioteca, com os pesos do guia do exame, somando 100.
  assert.deepEqual(guideDomains.map(({ id, weight }) => [id, weight]), [["1", 24], ["2", 30], ["3", 34], ["4", 12]]);
  assert.equal(guideDomains.reduce((sum, { weight }) => sum + weight, 0), 100);
});

test("fontes: https de domínio oficial, ids únicos e data de revisão", () => {
  assert.equal(new Set(guideSources.map(({ id }) => id)).size, guideSources.length);
  for (const source of guideSources) {
    const url = new URL(source.url);
    assert.equal(url.protocol, "https:", source.id);
    assert.ok(officialHosts.includes(url.hostname), source.id);
    assert.match(source.reviewedAt, /^\d{4}-\d{2}-\d{2}$/, source.id);
  }
});

test("catálogo de ícones: os nomes de ui.js conferem com o arquivo e os pictogramas entram com prefixo", () => {
  const ui = readFileSync(new URL("../frontend/ui.js", import.meta.url), "utf8");
  const body = ui.slice(ui.indexOf("export const icon ="));
  const names = [...body.slice(0, body.indexOf("}[name]")).matchAll(/^\s{6}([a-z]+):/gm)].map(([, name]) => name);
  assert.deepEqual(names, [...guideUiIcons]);
  assert.ok(guideIcons.includes("ui:clock") && guideIcons.includes("pictogram:decision"));
  assert.ok(!guideIcons.includes("clock"), "nome sem prefixo não é aceito");
});

test("o validador recusa HTML, funções, números canônicos por extenso, fatos inexistentes e URLs não oficiais", () => {
  const broken = (change) => { const module = sample(); change(module); return validateGuideModule(module); };
  const has = (problems, pattern) => assert.ok(problems.some((problem) => pattern.test(problem)), problems.join("\n"));
  has(broken((m) => { m.sections[0].blocks[0].text = "<strong>65</strong> questões"; }), /HTML não é permitido/);
  has(broken((m) => { m.sections[0].blocks[0].text = "Leia &amp; responda"; }), /HTML não é permitido/);
  has(broken((m) => { m.sections[0].render = () => ""; }), /função não é permitida/);
  has(broken((m) => { m.sections[0].blocks[0].text = "São 65 questões em 90 minutos."; }), /questions/);
  has(broken((m) => { m.sections[0].blocks[0].text = "Nota mínima 700."; }), /passing/);
  has(broken((m) => { m.sections[0].blocks[0].text = "Custa USD 100."; }), /price/);
  has(broken((m) => { m.sections[0].blocks[0].text = "Segurança vale 30%."; }), /domain/);
  has(broken((m) => { m.sections[0].blocks[0].text = "700 equivale a 70%."; }), /70%/);
  has(broken((m) => { m.sections[0].blocks[0].text = "Válida por 3 anos."; }), /validity-years/);
  has(broken((m) => { m.sections[0].blocks[0].text = "{fact:inexistente}"; }), /\{fact:inexistente\} não existe/);
  has(broken((m) => { m.sources[1].url = "http://aws.amazon.com/certification/faqs/"; }), /domínio oficial/);
  has(broken((m) => { m.sources[1].url = "https://exemplo.com/certificacao"; }), /domínio oficial/);
  has(broken((m) => { m.sources.push("fonte-ausente"); }), /não existe em sources.js/);
  has(broken((m) => { m.sources[1].reviewedAt = "2026-12-31"; }), /depois de lastReviewed/);
  has(broken((m) => { m.lastReviewed = "12/12/2026"; }), /lastReviewed/);
  has(broken((m) => { m.certification = "dva-c02"; }), /certification/);
});

test("o validador recusa estrutura fora do contrato: ícones, blocos, links, interações e checklist com gravação", () => {
  const broken = (change) => { const module = sample(); change(module); return validateGuideModule(module); };
  const has = (problems, pattern) => assert.ok(problems.some((problem) => pattern.test(problem)), problems.join("\n"));
  has(broken((m) => { m.sections[0].icon = "clipboard-list"; }), /não está no catálogo/);
  has(broken((m) => { m.sections[0].disclosure = "hidden"; }), /open ou collapsed/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "html", text: "x" }); }), /tipo de bloco inválido/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "link", label: "Externo", source: "faqs" }); }), /fonte não declarada/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "link", label: "Dois", source: "exam-guide", section: "a/b" }); }), /um dos dois/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "interaction", id: "servicos" }); }), /servicos aparece 2 vezes/);
  has(broken((m) => { m.sections[1].blocks = m.sections[1].blocks.filter((block) => block.id !== "preparo"); }), /preparo aparece 0 vezes/);
  has(broken((m) => { m.interactions[0].correct = ["A", "B"]; }), /4 opções e 1 correta/);
  has(broken((m) => { m.interactions[0].options.pop(); }), /4 opções e 1 correta/);
  has(broken((m) => { m.interactions[1].correct = ["A"]; }), /2 ou mais corretas/);
  has(broken((m) => { delete m.interactions[1].instruction; }), /quantas opções/);
  has(broken((m) => { m.interactions[1].options[2].feedback = ""; }), /explicação obrigatória por opção/);
  has(broken((m) => { m.interactions[1].correct = ["A", "Z"]; }), /ids das opções/);
  has(broken((m) => { m.interactions[2].items[0].level = "opcional"; }), new RegExp(checklistLevels.join(", ")));
  has(broken((m) => { delete m.interactions[2].disclaimer; }), /não garante aprovação/);
  has(broken((m) => { m.interactions[2].storageKey = "checklist"; }), /não grava estado/);
  has(broken((m) => { m.interactions.push({ ...m.interactions[0] }); }), /repetido/);
});
