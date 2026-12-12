import assert from "node:assert/strict";
import { test } from "node:test";
import { schedulingGuide } from "../frontend/data/cert-guide/scheduling.js";

const section = (id) => schedulingGuide.sections.find((entry) => entry.id === id);
const checklist = schedulingGuide.interactions.find(({ id }) => id === "checklist-onvue");
const checkItem = (id) => checklist.items.find((entry) => entry.id === id);

test("o guia de agendamento é um módulo de dados do CLF-C02 com fontes oficiais datadas", () => {
  assert.equal(schedulingGuide.certification, "clf-c02");
  assert.deepEqual(JSON.parse(JSON.stringify(schedulingGuide)), schedulingGuide);
  assert.match(schedulingGuide.lastReviewed, /^\d{4}-\d{2}-\d{2}$/);
  const sources = new Set(schedulingGuide.sources.map(({ id }) => id));
  assert.equal(sources.size, schedulingGuide.sources.length);
  for (const source of schedulingGuide.sources) {
    const url = new URL(source.url);
    assert.equal(url.protocol, "https:");
    assert.match(url.hostname, /^(aws\.amazon\.com|www\.pearsonvue\.com)$/);
    assert.equal(source.reviewedAt, schedulingGuide.lastReviewed);
  }
  const sourced = [...schedulingGuide.sections.flatMap(({ blocks }) => blocks), ...checklist.items];
  for (const entry of sourced) {
    if (entry.type === "link" && entry.targetId) continue;
    assert.ok(entry.sourceIds.length > 0);
    for (const id of entry.sourceIds) assert.ok(sources.has(id), id);
  }
});

test("a comparação diferencia estrutura, horários, supervisão e identificação nas duas modalidades", () => {
  const [comparison] = section("modalidades").blocks;
  assert.equal(comparison.type, "comparison");
  assert.deepEqual(comparison.columns, ["Presencial", "Online com OnVUE"]);
  assert.deepEqual(comparison.rows.map(({ label }) => label), ["Local e equipamento", "Horário", "Supervisão", "Identificação"]);
  assert.ok(comparison.rows.every(({ values }) => values.length === 2 && values[0] !== values[1]));
  const identification = comparison.rows.find(({ label }) => label === "Identificação");
  assert.match(identification.values[0], /dois documentos principais.*um principal e um secundário/);
  assert.match(identification.values[1], /um documento principal/);
});

test("o roteiro leva ao fornecedor e mantém o voucher da Escola separado do benefício AWS", () => {
  const blocks = section("agendamento").blocks;
  const flow = blocks.find(({ type }) => type === "steps").items.map(({ text }) => text);
  assert.match(flow[0], /AWS Builder ID.*AWS Certification Account/);
  assert.match(flow[1], /CLF-C02.*Pearson VUE/);
  assert.match(flow[2], /idioma.*modalidade.*horário/);
  assert.match(flow[3], /voucher autorizado somente no checkout da Pearson VUE.*valor final exibido/);
  assert.match(flow[4], /e-mail da Pearson VUE/);
  const links = blocks.filter(({ type }) => type === "link");
  assert.ok(links.some(({ url }) => url === "https://www.aws.training/Certification"));
  assert.deepEqual(links.filter(({ targetId }) => targetId).map(({ targetId }) => targetId), ["course-guide", "cancelamento-e-reagendamento"]);
  const vouchers = blocks.find(({ title }) => title === "Vouchers").text;
  assert.match(vouchers, /Escola.*Guia do curso.*benefícios da conta de certificação/);
});

test("documentação brasileira remete à confirmação e ESL +30 tem as duas condições explícitas", () => {
  const blocks = section("documentacao-e-idiomas").blocks;
  const languages = blocks.find(({ type }) => type === "list").items.find((item) => item.includes("Português (Brasil)"));
  assert.match(languages, /idioma da prova.*supervisão online tem idiomas e disponibilidade próprios/);
  const paperId = blocks.find(({ title }) => title === "Documento em papel no Brasil");
  assert.deepEqual(paperId.sourceIds, ["onvue-aws", "aws-identificacao", "pearson-aws"]);
  assert.match(paperId.text, /Brasil entre as exceções.*formatos recusados.*confirme o formato com a Pearson VUE/);
  const accommodation = blocks.find(({ title }) => title?.startsWith("ESL +30"));
  assert.match(accommodation.text, /outro idioma nativo e fará a prova em inglês/);
  assert.match(accommodation.text, /30 minutos extras.*Antes de se inscrever.*ESL \+30\sMINUTES/);
});

test("o checklist OnVUE diferencia requisitos, confirmação e recomendações sem gravação", () => {
  assert.equal(checklist.sectionId, "preparo-onvue");
  assert.equal(checklist.persistence, "none");
  assert.deepEqual(new Set(checklist.items.map(({ level }) => level)), new Set(["required", "confirm", "recommended"]));
  assert.equal(new Set(checklist.items.map(({ id }) => id)).size, checklist.items.length);
  assert.match(checkItem("teste-de-sistema").detail, /mesmo computador e a mesma rede/);
  assert.match(checkItem("computador").detail, /Windows 10 ou macOS 14.*Confirme a versão/);
  assert.match(checkItem("tela").label, /única tela/);
  assert.match(checkItem("audio-e-video").label, /câmera, microfone e alto-falante/);
  assert.match(checkItem("conexao").detail, /6 Mbps de download e 2 Mbps de upload/);
  assert.equal(checkItem("documento").level, "confirm");
  assert.equal(checkItem("energia").level, "recommended");
  assert.ok(section(checklist.sectionId).blocks.some(({ url }) => url === "https://www.pearsonvue.com/us/en/aws/onvue.html"));
});

test("o check-in orienta verificações no OnVUE e aponta suporte da Pearson VUE", () => {
  const blocks = section("check-in-onvue").blocks;
  const { items } = blocks.find(({ type }) => type === "steps");
  assert.match(items[0].title, /30 minutos antes/);
  assert.match(items[1].text, /câmera, áudio e conexão no OnVUE/);
  assert.match(items[2].text, /rosto e o documento.*360°/);
  assert.match(blocks.find(({ type }) => type === "callout").text, /Pearson VUE.*chat do OnVUE/);
});
