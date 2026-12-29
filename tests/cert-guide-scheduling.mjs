import assert from "node:assert/strict";
import { test } from "node:test";
import { scheduling } from "../frontend/data/cert-guide/scheduling.js";

const section = (id) => scheduling.sections.find((entry) => entry.id === id);
const sourceById = (id) => scheduling.sources.find((source) => source.id === id);
const checklist = scheduling.interactions.find(({ id }) => id === "checklist-onvue");
const checkItem = (id) => checklist.items.find((entry) => entry.id === id);

test("o guia de agendamento é um módulo de dados do CLF-C02 com fontes oficiais datadas", () => {
  assert.equal(scheduling.certification, "clf-c02");
  assert.deepEqual(JSON.parse(JSON.stringify(scheduling)), scheduling);
  assert.match(scheduling.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
  const sources = new Set(scheduling.sources.map((source) => typeof source === "string" ? source : source.id));
  assert.equal(sources.size, scheduling.sources.length);
  assert.deepEqual(scheduling.sources.filter((source) => typeof source === "string"), ["before-testing", "faqs"]);
  for (const source of scheduling.sources) {
    if (typeof source === "string") continue;
    const url = new URL(source.url);
    assert.notEqual(url.href, "https://aws.amazon.com/certification/policies/before-testing/");
    assert.equal(url.protocol, "https:");
    assert.match(url.hostname, /^(aws\.amazon\.com|www\.aws\.training|www\.pearsonvue\.com)$/);
    assert.equal(source.reviewedAt, scheduling.lastReviewed);
  }
  const sourced = [...scheduling.sections.flatMap(({ blocks }) => blocks), ...checklist.items];
  for (const entry of sourced) {
    if (entry.type === "link") {
      if (entry.source) assert.ok(sources.has(entry.source), entry.source);
      continue;
    }
    if (entry.type === "interaction") continue;
    assert.ok(entry.sourceIds.length > 0);
    for (const id of entry.sourceIds) assert.ok(sources.has(id), id);
  }
});

test("a comparação diferencia estrutura, horários, supervisão e identificação nas duas modalidades", () => {
  const [comparison] = section("modalidades").blocks;
  assert.equal(comparison.type, "comparison");
  assert.deepEqual(comparison.columns.map(({ title }) => title), ["Presencial", "Online com OnVUE"]);
  assert.deepEqual(comparison.columns.map(({ icon }) => icon), ["pictogram:building", "pictogram:browser"]);
  assert.deepEqual(comparison.rows.map(({ label }) => label), ["Local e equipamento", "Horário", "Supervisão", "Identificação", "Chegada", "Pausas"]);
  assert.ok(comparison.rows.every(({ values }) => values.presencial && values.onvue && values.presencial !== values.onvue));
  const identification = comparison.rows.find(({ label }) => label === "Identificação");
  assert.match(identification.values.presencial, /dois documentos principais.*um principal e um secundário/);
  assert.match(identification.values.onvue, /um documento principal/);
});

test("o roteiro leva ao fornecedor e mantém o voucher da Escola separado do benefício AWS", () => {
  const blocks = section("agendamento").blocks;
  assert.match(blocks[0].text, /recomendamos.*teste do sistema antes de reservar.*acomodações antes de agendar/);
  const flow = blocks.find(({ type }) => type === "steps").items.map(({ text }) => text);
  assert.match(flow[0], /AWS Builder ID.*AWS Certification Account/);
  assert.match(flow[1], /CLF-C02.*Pearson VUE/);
  assert.match(flow[2], /idioma.*modalidade.*horário/);
  assert.match(flow[3], /voucher autorizado somente no checkout da Pearson VUE.*valor final exibido/);
  assert.match(flow[4], /e-mail da Pearson VUE/);
  const links = blocks.filter(({ type }) => type === "link");
  assert.ok(links.some(({ source }) => sourceById(source)?.url === "https://www.aws.training/Certification"));
  assert.deepEqual(links.filter(({ section }) => section).map(({ section }) => section),
    ["policies/cancelamento-e-reagendamento"]);
  const voucher = section("voucher").blocks;
  assert.deepEqual(voucher.filter(({ destination }) => destination), [
    { type: "link", label: "Consultar as regras do voucher no Guia do curso", destination: "course-guide", anchor: "cg-voucher" },
  ]);
  const school = voucher.find(({ title }) => title === "Voucher da Escola da Nuvem").text;
  assert.match(school, /Guia do curso.*não emite nem garante voucher.*área Benefits da conta de certificação/);
  assert.match(voucher.find(({ type }) => type === "list").items.join(" "), /único uso.*não é prorrogada/);
});

test("agendamento, documentos e OnVUE distinguem a identificação de adultos e adolescentes", () => {
  const account = section("agendamento").blocks.find(({ type }) => type === "steps");
  assert.ok(account.sourceIds.includes("aws-identificacao"));
  assert.match(account.items[0].text, /13 a 17 anos.*responsável.*não informe a data de nascimento/i);
  assert.match(account.items[0].text, /18 anos ou mais.*data de nascimento.*documento/i);
  const documents = section("documentacao-e-idiomas").blocks;
  const rules = documents.find(({ type }) => type === "list").items.join(" ");
  assert.match(rules, /18 anos ou mais.*data de nascimento.*documento principal/i);
  assert.match(rules, /13 a 17 anos.*não informe a data de nascimento.*escolar com foto/i);
  assert.match(rules, /OnVUE.*documento válido próprio.*responsável.*check-in/i);
  const correction = documents.find(({ title }) => title === "Nome ou data diferentes");
  assert.match(correction.text, /menores de 18 anos.*ausência.*esperada/i);
  assert.match(correction.text, /corrigir o nome.*dois dias úteis antes do primeiro exame/);
  assert.doesNotMatch(correction.text, /48 horas/);
  assert.match(checkItem("documento").text, /13 a 17 anos.*responsável.*check-in/i);
  assert.doesNotMatch(checkItem("documento").text, /data de nascimento iguais ao cadastro/);
});

test("documentação brasileira remete à confirmação e ESL +30 tem as duas condições explícitas", () => {
  const blocks = section("idioma-e-acomodacoes").blocks;
  const languages = blocks.find(({ type }) => type === "list").items.join(" ");
  assert.match(languages, /idioma da prova.*supervisão online tem idiomas e disponibilidade próprios.*Português não aparecia/i);
  const documents = section("documentacao-e-idiomas").blocks;
  const rules = documents.find(({ type }) => type === "list").items.join(" ");
  assert.match(rules, /digital, copiado ou vencido não é aceito/);
  const paperId = documents.find(({ title }) => title === "Documento em papel no Brasil");
  assert.deepEqual(paperId.sourceIds, ["onvue-aws", "aws-identificacao", "pearson-aws"]);
  assert.match(paperId.text, /Brasil entre as exceções.*formatos recusados.*confirme o formato com a Pearson VUE/);
  const accommodation = blocks.find(({ title }) => title?.startsWith("ESL +30"));
  assert.match(accommodation.text, /outro idioma nativo e fará a prova em inglês/);
  assert.match(accommodation.text, /30 minutos extras.*Antes de se inscrever.*ESL \+30\sMINUTES/);
});

test("o checklist OnVUE diferencia requisitos, confirmação e recomendações sem gravação", () => {
  const placements = scheduling.sections.flatMap(({ id, blocks }) =>
    blocks.filter((block) => block.type === "interaction" && block.id === checklist.id).map(() => id));
  assert.deepEqual(placements, ["preparo-onvue"]);
  assert.equal("persist" in checklist || "storageKey" in checklist, false);
  assert.match(checklist.disclaimer, /admissão depende.*Pearson VUE.*aprovação depende.*resultado/);
  assert.deepEqual(new Set(checklist.items.map(({ level }) => level)), new Set(["required", "confirm", "recommended"]));
  assert.equal(new Set(checklist.items.map(({ id }) => id)).size, checklist.items.length);
  const systemTest = checkItem("teste-de-sistema");
  assert.equal(systemTest.level, "required");
  assert.match(systemTest.text, /antes do dia da prova.*mesmo computador e a mesma rede/);
  assert.doesNotMatch(systemTest.text, /antes (?:de agendar|de reservar|da inscrição)/);
  assert.match(checkItem("computador").text, /Windows 10 ou macOS 14.*Confirme a versão/);
  assert.match(checkItem("tela").text, /única tela/);
  assert.match(checkItem("audio-e-video").text, /câmera, microfone e alto-falante/);
  assert.match(checkItem("conexao").text, /6 Mbps de download e 2 Mbps de upload/);
  assert.match(checkItem("conexao").text, /veta VPNs e redes corporativas, públicas ou compartilhadas/);
  assert.match(checkItem("ambiente").text, /Retire papéis, anotações e dispositivos/);
  assert.match(checkItem("excecoes").text, /quadro digital.*Confirme as permissões/);
  assert.equal(checkItem("documento").level, "confirm");
  assert.equal(checkItem("energia").level, "recommended");
  assert.ok(section("preparo-onvue").blocks.some(({ source }) =>
    sourceById(source)?.url === "https://www.pearsonvue.com/us/en/aws/onvue.html"));
});

test("o check-in orienta verificações no OnVUE, o limite de atraso e os dois locais de prova", () => {
  assert.equal(section("check-in-onvue").icon, "pictogram:account");
  const blocks = section("check-in-onvue").blocks;
  const { items } = blocks.find(({ type }) => type === "steps");
  assert.match(items[0].title, /30 minutos antes/);
  assert.match(items[1].text, /câmera, áudio e conexão no OnVUE/);
  assert.match(items[2].text, /rosto e o documento.*360°/);
  assert.match(items[3].text, /5 minutos.*sem reembolso/);
  assert.match(blocks.find(({ type }) => type === "callout").text, /mais de 15 minutos de atraso.*taxa é perdida/);
  assert.match(blocks.find(({ type }) => type === "text").text, /centro de testes/);
});

test("o exemplo de horário é coerente e as dificuldades apontam para a Pearson VUE", () => {
  const schedule = section("data-e-horario").blocks;
  assert.match(schedule.find(({ type }) => type === "callout").title, /fictício/);
  assert.deepEqual(schedule.find(({ type }) => type === "steps").items.map(({ title }) => title),
    ["A partir das 9h30", "Às 10h00", "Depois das 10h15"]);
  const problems = section("dificuldades").blocks;
  assert.match(problems.find(({ type }) => type === "list").items.join(" "), /chat do OnVUE.*não pode pausar nem prolongar.*pasta de downloads/);
  assert.equal(sourceById(problems.find(({ type }) => type === "link").source).url, "https://www.pearsonvue.com/us/en/aws.html");
});
