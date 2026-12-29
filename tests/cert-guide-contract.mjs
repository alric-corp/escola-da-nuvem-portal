// #168 slice 0: contrato v0 do guia da certificação CLF-C02, fatos canônicos e fontes oficiais.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  checklistLevels, guideDestinations, guideIcons, guideModuleRegistry, guideQuickAnswers, guideStages, guideUiIcons, instructionCount, officialHosts, quizInstruction,
  resolveFacts, validateGuideModule, validateGuideRegistry,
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
  lastReviewed: "2026-12-29",
  sources: ["exam-guide", { id: "beneficios", label: "Benefícios da AWS Certification", url: "https://aws.amazon.com/certification/benefits/", reviewedAt: "2026-12-12" }],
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
        { type: "link", label: "Tarefas de cada domínio", destination: "tasks" },
        { type: "link", label: "Regras do voucher no Guia do curso", destination: "course-guide", anchor: "cg-voucher" },
      ],
    },
  ],
  interactions: [
    { type: "quiz", id: "responsabilidade", cardinality: "single", instruction: "Escolha uma resposta.", prompt: "Quem aplica os patches do sistema operacional de uma instância EC2?",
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
  // Data de calendário real (parecer da Codex OP 5): o dia 30 de fevereiro não é normalizado para março.
  has(broken((m) => { m.lastReviewed = "2027-02-30"; }), /lastReviewed/);
  has(broken((m) => { m.sources[1].reviewedAt = "2026-11-31"; }), /reviewedAt: data/);
  has(broken((m) => { m.certification = "dva-c02"; }), /certification/);
});

test("o validador recusa estrutura fora do contrato: ícones, blocos, links, interações e checklist com gravação", () => {
  const broken = (change) => { const module = sample(); change(module); return validateGuideModule(module); };
  const has = (problems, pattern) => assert.ok(problems.some((problem) => pattern.test(problem)), problems.join("\n"));
  has(broken((m) => { m.sections[0].icon = "clipboard-list"; }), /não está no catálogo/);
  has(broken((m) => { m.sections[0].disclosure = "hidden"; }), /open ou collapsed/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "html", text: "x" }); }), /tipo de bloco inválido/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "link", label: "Externo", source: "faqs" }); }), /fonte não declarada/);
  has(broken((m) => { m.sections[0].blocks.push({ type: "link", label: "Dois", source: "exam-guide", section: "a/b" }); }), /exatamente um alvo/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "interaction", id: "servicos" }); }), /servicos aparece 2 vezes/);
  has(broken((m) => { m.sections[1].blocks = m.sections[1].blocks.filter((block) => block.id !== "preparo"); }), /preparo aparece 0 vezes/);
  has(broken((m) => { m.interactions[0].correct = ["A", "B"]; }), /4 opções e 1 correta/);
  has(broken((m) => { m.interactions[0].options.pop(); }), /4 opções e 1 correta/);
  has(broken((m) => { m.interactions[1].correct = ["A"]; }), /2 ou mais corretas/);
  has(broken((m) => { delete m.interactions[1].instruction; }), /quantas opções/);
  has(broken((m) => { delete m.interactions[0].instruction; }), /quantas opções/);
  // A instrução tem de bater com a quantidade de corretas (parecer da Codex OP 5).
  has(broken((m) => { m.interactions[1].instruction = "Escolha uma resposta."; }), /não corresponde a 2/);
  has(broken((m) => { m.interactions[0].instruction = "Escolha duas respostas."; }), /não corresponde a 1/);
  has(broken((m) => { m.interactions[1].instruction = "Escolha as respostas corretas."; }), /não corresponde a 2/);
  has(broken((m) => { m.interactions[1].correct = ["A", "C", "E"]; }), /não corresponde a 3/);
  const six = (m) => { m.interactions[1].options.push({ id: "F", text: "Opção F", feedback: "Por que F" }); m.interactions[1].correct = ["A", "B", "C", "D", "E"]; };
  has(broken((m) => { six(m); }), /não corresponde a 5/);
  assert.deepEqual(broken((m) => { six(m); m.interactions[1].instruction = quizInstruction(5); }), []);
  // Destinos do portal: só os canônicos, uma âncora prevista e um único alvo por link.
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Fora", destination: "turmas" }); }), /um de library, tasks, journey, practice, course-guide/);
  // Parecer da Codex OP 5: chaves herdadas de Object não são destinos.
  for (const inherited of ["toString", "constructor", "__proto__", "hasOwnProperty"])
    has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Herdado", destination: inherited }); }), /um de library, tasks/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Âncora", destination: "course-guide", anchor: "cg-notas" }); }), /âncora não prevista/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Âncora", destination: "tasks", anchor: "cg-voucher" }); }), /âncora não prevista/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Âncora", source: "exam-guide", anchor: "cg-voucher" }); }), /só com destination/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Dois", destination: "tasks", section: "exam/formato" }); }), /exatamente um alvo/);
  has(broken((m) => { m.sections[1].blocks.push({ type: "link", label: "Guia", section: "course-guide/cg-voucher" }); }), /use destination/);
  has(broken((m) => { m.interactions[1].options[2].feedback = ""; }), /explicação obrigatória por opção/);
  has(broken((m) => { m.interactions[1].correct = ["A", "Z"]; }), /ids das opções/);
  has(broken((m) => { m.interactions[2].items[0].level = "opcional"; }), new RegExp(checklistLevels.join(", ")));
  has(broken((m) => { delete m.interactions[2].disclaimer; }), /não garante aprovação/);
  has(broken((m) => { m.interactions[2].storageKey = "checklist"; }), /não grava estado/);
  has(broken((m) => { m.interactions.push({ ...m.interactions[0] }); }), /repetido/);
});

test("destinos canônicos do portal e instrução gerada pela quantidade de corretas", () => {
  assert.deepEqual(Object.keys(guideDestinations), ["library", "tasks", "journey", "practice", "course-guide"]);
  assert.deepEqual(guideDestinations.tasks.query, { biblioteca: "clf-c02/tarefas" });
  assert.deepEqual(guideDestinations.journey.query, { jornada: "clf-c02" });
  assert.deepEqual(guideDestinations.practice.query, { simulados: "clf-c02" });
  assert.deepEqual(guideDestinations.library.query, { biblioteca: "clf-c02" });
  assert.equal(guideDestinations["course-guide"].view, "course-guide");
  // As âncoras do Guia do curso existem na página institucional.
  const page = readFileSync(new URL("../frontend/pages/course-guide.js", import.meta.url), "utf8");
  for (const anchor of guideDestinations["course-guide"].anchors) assert.match(page, new RegExp(`id="${anchor}"`));
  // Parecer da Codex OP 5: a instrução gerada vale para qualquer quantidade, inclusive 5 corretas entre 6.
  for (const count of [1, 2, 3, 4, 5, 6, 7, 8, 9]) assert.equal(instructionCount(quizInstruction(count)), count);
  assert.equal(instructionCount("Escolha três respostas."), 3);
  assert.equal(instructionCount("Escolha 2 respostas."), 2);
  assert.equal(instructionCount("Marque nenhuma das alternativas erradas."), null);
  assert.equal(quizInstruction(2), "Escolha duas respostas.");
  assert.equal(instructionCount("Escolha uma ou duas respostas."), null);
});

test("registro dos módulos: ordem, links entre módulos, fontes canônicas citadas pelo id", () => {
  assert.deepEqual(guideModuleRegistry.map(({ id, issue }) => [id, issue]), [["exam", 169], ["scheduling", 170], ["policies", 171]]);
  const module = (id, extra = {}) => ({ ...sample(), id, ...extra });
  const exam = module("exam");
  exam.sections[1].blocks = exam.sections[1].blocks.filter(({ section }) => section !== "scheduling/passo-a-passo");
  const scheduling = module("scheduling");
  scheduling.sections[0].id = "passo-a-passo";
  scheduling.sections[1].blocks = scheduling.sections[1].blocks.map((block) => block.section ? { ...block, section: "exam/formato" } : block);
  assert.deepEqual(validateGuideRegistry([exam, scheduling]), []);
  // Link para uma seção de módulo integrado que não existe.
  const missing = structuredClone(scheduling);
  missing.sections[1].blocks.find((block) => block.section).section = "exam/inexistente";
  assert.match(validateGuideRegistry([exam, missing]).join("\n"), /link para exam\/inexistente, seção inexistente/);
  // Fonte local que repete a URL de uma fonte canônica deve citar o id.
  const duplicated = structuredClone(exam);
  duplicated.sources.push({ id: "guia-copia", label: "Guia", url: "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html", reviewedAt: "2026-12-12" });
  assert.match(validateGuideRegistry([duplicated, scheduling]).join("\n"), /guia-copia repete exam-guide/);
  assert.match(validateGuideRegistry([exam, exam]).join("\n"), /exam: módulo repetido/);
  assert.match(validateGuideRegistry([module("outro")]).join("\n"), /outro: fora de guideModuleRegistry/);
});

// QA-168-01 e QA-168-02 (Codex OP 1): entradas malformadas viram diagnóstico, nunca exceção; comparação, fontes e
// referências do checklist mantêm a integridade.
test("entradas malformadas devolvem diagnósticos sem lançar exceção, no módulo e no registro", () => {
  const cases = [
    (m) => { m.sections[0].blocks.find((block) => block.type === "link").source = null; },
    (m) => { m.sections[1].blocks.find((block) => block.section).section = null; },
    (m) => { m.sections[1].blocks.find((block) => block.section).section = 42; },
    (m) => { m.sections = [null]; },
    (m) => { m.sections = [null, ...m.sections]; },
    (m) => { m.sources = [null]; },
    (m) => { m.sources = [42, ...m.sources]; },
    (m) => { m.sections[0].blocks = [null]; },
    (m) => { m.interactions = [null]; },
    (m) => { m.sections[1].blocks.push({ type: "interaction", id: { id: "x" } }); },
  ];
  for (const [index, change] of cases.entries()) {
    const module = { ...sample(), id: "exam" };
    change(module);
    let single, registry;
    assert.doesNotThrow(() => { single = validateGuideModule(module); }, `caso ${index}`);
    assert.doesNotThrow(() => { registry = validateGuideRegistry([module]); }, `caso ${index}`);
    assert.ok(single.length > 0 && registry.length > 0, `caso ${index}: diagnóstico esperado`);
  }
  assert.deepEqual(validateGuideRegistry(null), ["o registro recebe uma lista de módulos"]);
  assert.doesNotThrow(() => validateGuideRegistry([null, undefined, 42]));
});

test("comparação com ids de coluna únicos e as mesmas chaves em cada linha; fontes canônicas reservadas; referências do checklist", () => {
  const broken = (change) => { const module = sample(); change(module); return validateGuideModule(module); };
  const has = (problems, pattern) => assert.ok(problems.some((problem) => pattern.test(problem)), problems.join("\n"));
  const compare = (m) => m.sections[1].blocks.find((block) => block.type === "comparison");
  has(broken((m) => { compare(m).columns[1].id = "escolha"; }), /ids de coluna únicos/);
  has(broken((m) => { compare(m).rows[0].values.extra = "Órfão"; }), /mesmas chaves/);
  has(broken((m) => { delete compare(m).rows[0].values.resposta; compare(m).rows[0].values.outra = "x"; }), /mesmas chaves/);
  has(broken((m) => { compare(m).rows[0].values = ["Uma", "Duas"]; }), /mesmas chaves/);
  has(broken((m) => { m.sources[0] = { id: "exam-guide", label: "Outra", url: "https://aws.amazon.com/pt/", reviewedAt: "2026-12-12" }; }), /"exam-guide" é canônico/);
  const checklist = (m) => m.interactions.find((item) => item.type === "checklist");
  assert.deepEqual(broken((m) => { checklist(m).items[0].sourceIds = ["exam-guide", "beneficios"]; }), []);
  has(broken((m) => { checklist(m).items[0].sourceIds = ["nao-declarada"]; }), /sourceIds: ids de fontes declaradas/);
  has(broken((m) => { checklist(m).items[0].sourceIds = []; }), /sourceIds/);
  has(broken((m) => { checklist(m).items[0].sourceIds = "exam-guide"; }), /sourceIds/);
});

test("tokens malformados e instruções ambíguas são recusados", () => {
  const broken = (change) => { const module = sample(); change(module); return validateGuideModule(module); };
  const has = (problems, pattern) => assert.ok(problems.some((problem) => pattern.test(problem)), problems.join("\n"));
  has(broken((m) => { m.title = "{fact:}"; }), /malformado/);
  has(broken((m) => { m.sections[0].blocks.find((block) => block.type === "callout").title = " "; }), /título opcional, não vazio/);
  assert.deepEqual(broken((m) => { m.sections[0].blocks.find((block) => block.type === "callout").title = "Atenção"; }), []);
  has(broken((m) => { m.title = "Prova de {fact:duration"; }), /malformado/);
  has(broken((m) => { m.title = "{ fact:duration }"; }), /malformado/);
  has(broken((m) => { m.title = "{fact:Duration}"; }), /malformado/);
  has(broken((m) => { m.interactions[1].instruction = "Escolha 2 ou 10 respostas."; }), /não corresponde a 2/);
  has(broken((m) => { m.interactions[1].instruction = "Escolha 2 de 5 respostas."; }), /não corresponde a 2/);
  assert.equal(instructionCount("Escolha 2 ou 10 respostas."), null);
  assert.equal(instructionCount(null), null);
});

test("roteiro: cinco etapas cobrem cada seção dos módulos uma única vez, e toda dúvida frequente tem resposta", async () => {
  const { guideModules } = await import("../frontend/data/cert-guide/index.js");
  const sections = guideModules.flatMap((module) => module.sections.map(({ id }) => `${module.id}/${id}`));
  assert.deepEqual(guideStages.map(({ id, when }) => [id, when]),
    [["entender", "antes"], ["agendar", "antes"], ["preparar", "antes"], ["realizar", "durante"], ["depois", "depois"]]);
  const listed = guideStages.flatMap((stage) => stage.sections);
  assert.equal(new Set(listed).size, listed.length, "nenhuma seção em duas etapas");
  assert.deepEqual([...listed].sort(), [...sections].sort(), "nenhuma seção fora do roteiro nem referência quebrada");
  assert.ok(guideModuleRegistry.every(({ stage }) => guideStages.some(({ id }) => id === stage)));
  assert.equal(new Set(guideQuickAnswers.map(({ label }) => label)).size, guideQuickAnswers.length);
  for (const { section } of guideQuickAnswers) assert.ok(sections.includes(section), section);
});
