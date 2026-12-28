import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import waveD1 from "../frontend/data/aws-flashcards/wave-d1.js";
import waveD2 from "../frontend/data/aws-flashcards/wave-d2.js";

// Revisão editorial FC-7 (#118): respostas de cenário trazem serviço e critério decisivo.
const deck = buildFlashcards();
const waveD1Ids = new Set(waveD1.map(([id]) => id));
const waveD2Ids = new Set(waveD2.map(([id]) => id));
const beforeD2 = deck.cards.filter(({ id }) => !waveD2Ids.has(id));
const baseline = beforeD2.filter(({ id }) => !waveD1Ids.has(id));
const words = (text) => text.trim().split(/\s+/).length;
const scenarios = deck.cards.filter(({ type }) => type === "cenario");

test("o catálogo preserva os 274 cartões da baseline, incluindo conteúdo, IDs, versões e datas", () => {
  // SHA-256 de "id:versão" ordenado, calculado sobre a main d657132a mais o cartão obrigatório da comparação do O5 (#203), os cartões do O5 (#188) e os 19 cartões da #118 (v3). Os cartões anteriores não mudam: tests/flashcards-coverage-o5.mjs compara cada um.
  const fingerprint = createHash("sha256").update(baseline.map(({ id, version }) => `${id}:${version}`).sort().join("\n")).digest("hex");
  assert.equal(fingerprint, "7250f7b16f713cf97740e3f8c2fab3a2f322a8577d33a30b4aa94512c3834374");
  assert.equal(baseline.length, 274);
  // JSON compilado dos 274 cartões da main 6e3a4615 em ordem de publicação.
  assert.equal(createHash("sha256").update(JSON.stringify(baseline)).digest("hex"),
    "c8a429992e2559e21f4c70ead19b48e3c76cb7f055842cc2185fdf0939c7ef47");
});

test("a Onda D1 acrescenta IDs inéditos, tarefas do domínio 1 e fontes conferidas", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.equal(waveD1Ids.size, waveD1.length);
  assert.equal(byId.size, deck.cards.length);
  assert.equal(beforeD2.length, 274 + waveD1.length);
  const tasks = ["1.1", "1.2", "1.3", "1.4"];
  assert.deepEqual(tasks.map((task) => baseline.filter((card) => card.task === task).length), [7, 6, 15, 14]);
  assert.deepEqual(tasks.map((task) => waveD1.filter(([, cardTask]) => cardTask === task).length), [3, 18, 4, 4]);
  for (const [id, task, type, , , , refs, url] of waveD1) {
    const card = byId.get(id);
    assert.match(id, /^recall-d1-/u, id);
    assert.equal(card.task, task, id);
    assert.equal(card.domain, "1", id);
    assert.equal(card.type, type, id);
    assert.equal(card.version, 1, id);
    assert.equal(card.reviewedAt, "2026-12-27", id);
    assert.deepEqual(card.refs, refs, id);
    assert.ok(refs.every((ref) => deck.references[ref]), id);
    assert.equal(card.sources[0].url, url, id);
  }
});

test("a Onda D2 preserva os 303 cartões com D1 e acrescenta 36 cartões apenas às tarefas 2.1–2.4", () => {
  assert.equal(beforeD2.length, 303);
  // JSON dos 303 cartões compilados da main 10d72cfe, após a integração da D1.
  assert.equal(createHash("sha256").update(JSON.stringify(beforeD2)).digest("hex"),
    "fe64cd6d8eee48590049e399a61b2e0d8d421b535f1c95927a9d4e0887cb25aa");
  assert.equal(waveD2Ids.size, 36);
  const added = deck.cards.slice(beforeD2.length);
  assert.deepEqual(added.map(({ id }) => id), waveD2.map(([id]) => id));
  const tasks = ["2.1", "2.2", "2.3", "2.4"];
  assert.deepEqual(tasks.map((task) => added.filter((card) => card.task === task).length), [10, 8, 12, 6]);
  assert.deepEqual(tasks.map((task) => deck.cards.filter((card) => card.task === task).length), [19, 22, 24, 26]);
  for (const [index, card] of added.entries()) {
    const [id, task, type, question, answer, explanation, refs, url] = waveD2[index];
    assert.match(id, /^d2-/u, id);
    assert.deepEqual([card.id, card.task, card.type, card.question, card.answer, card.explanation, card.refs, card.sources[0].url],
      [id, task, type, question, answer, explanation, refs, url], id);
    assert.equal(card.domain, "2", id);
    assert.equal(card.version, 1, id);
    assert.equal(card.reviewedAt, "2026-12-27", id);
    assert.ok(refs.every((ref) => deck.references[ref]), id);
  }
});

test("o build valida a data de revisão opcional de cada cartão", () => {
  const row = waveD1[0].slice(0, 9);
  const build = (...fields) => buildFlashcards([[...row, ...fields]], { requireCoverage: false }).cards[0];
  assert.equal(build().reviewedAt, "2026-12-04");
  assert.equal(build("2028-02-29").reviewedAt, "2028-02-29");
  for (const invalid of ["2026-02-29", "27/12/2026", "", null]) {
    assert.throws(() => build(invalid), /Data de revisão inválida/u);
  }
});

// Os 19 cartões da #118 (v3). Sem eles, o baralho volta à impressão da main 4d037974: nenhum ID anterior some ou muda de versão.
const cardsV3 = new Set([
  "concept-cloud-definition", "concept-global-reach-scenario", "concept-high-availability-benefit",
  "concept-security-of-in-cloud-definition", "concept-inherited-physical-access", "concept-control-types-definition",
  "concept-lambda-execution-role-owner", "concept-patch-shared-control", "concept-fixed-variable-definition",
  "concept-variable-cost-storage-scenario", "concept-tco-definition", "concept-tco-comparable-basis-scenario",
  "concept-licensing-byol-definition", "concept-licensing-eligibility-scenario", "concept-rightsizing-cpu-only-limit",
  "concept-automation-benefit-definition", "concept-automation-schedule-scenario", "concept-economies-of-scale-definition",
  "concept-economies-of-scale-scenario",
]);

test("os 19 cartões da #118 (v3) entram sem mudar os 255 cartões da main 4d037974", () => {
  const kept = baseline.filter(({ id }) => !cardsV3.has(id));
  assert.equal(baseline.length - kept.length, 19);
  assert.equal(kept.length, 255);
  assert.equal(createHash("sha256").update(kept.map(({ id, version }) => `${id}:${version}`).sort().join("\n")).digest("hex"),
    "d5b13c1040154f3e7c012219cbe6678afdf95ec83f3795abf383a2579f9c349b");
});

const strip = (name) => name.replace(/^(aws|amazon)\s+/iu, "");
const norm = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/gu, " ").trim();
// Formas equivalentes de citar só o nome: nome canônico das referências do cartão, sem prefixo AWS/Amazon, com sigla entre parênteses e a própria sigla.
export function nameOnlyForms(card, references) {
  const forms = new Set();
  for (const ref of card.refs) {
    const full = references[ref].name, match = full.match(/^(.*?)\s*\(([^)]+)\)$/u);
    for (const name of match ? [full, match[1], match[2], strip(match[2])] : [full]) forms.add(norm(name)).add(norm(strip(name)));
  }
  return forms;
}
export function isNameOnly(card, references) {
  const text = card.answer.replace(/\.$/u, "");
  const match = text.match(/^(.*?)\s*\(([^)]+)\)$/u);
  const candidates = [text];
  if (match) candidates.push(match[1], match[2], strip(match[1]), `AWS ${match[2]}`);
  const forms = nameOnlyForms(card, references);
  return candidates.some((candidate) => forms.has(norm(candidate)));
}

test("o detector reconhece o nome canônico e quatro variantes equivalentes, incluindo nomes longos e siglas", () => {
  const references = { "s:ram": { name: "AWS Resource Access Manager (AWS RAM)" }, "s:dms": { name: "AWS Database Migration Service (AWS DMS)" } };
  const detect = (answer, ref) => isNameOnly({ answer, refs: [ref] }, references);
  for (const answer of ["AWS Resource Access Manager (AWS RAM).", "Resource Access Manager.", "AWS RAM.", "RAM.", "AWS Resource Access Manager."])
    assert.ok(detect(answer, "s:ram"), answer);
  assert.ok(detect("AWS Database Migration Service (AWS DMS).", "s:dms"));
  assert.ok(detect("DMS.", "s:dms"));
  assert.equal(detect("AWS DMS: replicação contínua para migrar bancos.", "s:dms"), false);
});

test("nenhum cenário responde apenas com o nome do serviço ou conceito", () => {
  assert.equal(baseline.filter(({ type }) => type === "cenario").length, 127);
  for (const card of scenarios) assert.equal(isNameOnly(card, deck.references), false, `${card.id}: só o nome (${card.answer})`);
  for (const { id, answer } of scenarios) assert.ok(words(answer) >= 5, `${id}: resposta curta demais (${answer})`);
});

test("as três respostas que ainda traziam só o serviço trazem o critério decisivo", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.match(byId.get("svc-ram-compartilhamento-entre-contas").answer, /entre contas.*propriedade/u);
  assert.match(byId.get("svc-dms-replicacao-entre-bancos").answer, /replicação contínua.*migrar/u);
  assert.match(byId.get("svc-schema-conversion-tool-estruturas").answer, /desktop.*converte esquemas entre motores de banco/u);
});

test("os dois enunciados ambíguos trazem um requisito decisivo sem repor o produto", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  const sns = byId.get("svc-sns-topico-com-assinantes");
  assert.match(sns.question, /nativa.*e-mail.*filas/u);
  assert.doesNotMatch(sns.question, /SNS|Simple Notification|tópico/iu);
  const kinesis = byId.get("svc-kinesis-fluxo-continuo");
  assert.match(kinesis.question, /particionado.*nativa.*sem usar o protocolo Apache Kafka/u);
  assert.doesNotMatch(kinesis.question, /Kinesis/u);
  assert.match(kinesis.answer, /shards.*sem protocolo Kafka/u);
  assert.match(kinesis.explanation, /Amazon MSK/u);
});

test("resiliência é recuperação após falha, e elasticidade inclui obter e liberar recursos", () => {
  const card = deck.cards.find(({ id }) => id === "concept-resilient-rollback");
  assert.match(card.explanation, /recuperar a operação após uma falha/u);
  assert.match(card.explanation, /Elasticidade.*obter e liberar recursos conforme a demanda/u);
  assert.doesNotMatch(card.explanation, /Aumentar a capacidade/u);
});

test("títulos de resposta de CloudTrail, Config e resiliência não têm palavras longas que se partem a 320 px com texto a 200%", () => {
  for (const id of ["svc-cloudtrail-autor-da-acao", "svc-config-historico-de-configuracao", "concept-resilient-rollback", "svc-dms-replicacao-entre-bancos", "svc-schema-conversion-tool-estruturas", "svc-kinesis-fluxo-continuo"]) {
    const { answer } = deck.cards.find((card) => card.id === id);
    assert.ok(words(answer) <= 12, id);
    for (const word of answer.split(/\s+/u)) assert.ok(word.length <= 12, `${id}: ${word}`);
  }
  // Termos que quebraram a 320 px, raiz de 32 px e título de 42 px na release 36e012dd: devem ficar fora das respostas e a terminologia completa fica na explicação.
  for (const [id, word] of [["svc-dms-replicacao-entre-bancos", "continuamente"], ["svc-schema-conversion-tool-estruturas", "mecanismos"], ["svc-kinesis-fluxo-continuo", "particionado"]])
    assert.doesNotMatch(deck.cards.find((card) => card.id === id).answer, new RegExp(word, "u"), id);
  assert.match(deck.cards.find(({ id }) => id === "svc-schema-conversion-tool-estruturas").explanation, /mecanismo de banco de dados/u);
  assert.match(deck.cards.find(({ id }) => id === "svc-dms-replicacao-entre-bancos").explanation, /replica continuamente/u);
  const trail = deck.cards.find(({ id }) => id === "svc-cloudtrail-autor-da-acao");
  assert.match(trail.explanation, /gerenciamento/u);
});

test("palavras que se partiam a 320 px com texto a 200% saíram dos títulos e das perguntas revisados na #118", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  // Medido na main bfb040ab (raiz 32 px, título 42 px, 260 px úteis): cada palavra abaixo quebrava e foi reescrita sem mudar ID, versão ou critério decisivo.
  const answers = {
    "concept-cloud-on-demand": ["Provisionamento", "necessidade"], "concept-infrastructure-repeatable": ["infraestrutura", "CloudFormation"],
    "concept-storage-ebs-volume": ["Armazenamento"], "concept-amplify-web-hosting-pipeline": ["hospedagem"], "concept-protection-central-web-acls": ["centralmente"],
    "recall-sessao-frota-ec2": ["armazenamento", "compartilhado"], "recall-spot-lote-checkpoint": ["interrupções"], "recall-s3-versionamento-exclusao": ["Versionamento"],
    "recall-xray-latencia-requisicao": ["rastreamento"], "recall-inspector-imagem-ecr": ["vulnerabilidades"], "svc-outposts-instalacoes-do-cliente": ["infraestrutura", "administrada"],
    "svc-efs-arquivos-nfs": ["compartilhado"], "svc-backup-politicas-centralizadas": ["centralizados"], "svc-inspector-dependencias-de-funcoes": ["dependências", "vulnerabilidades"],
    "svc-artifact-relatorios-de-auditoria": ["conformidade"], "svc-service-catalog-produtos-aprovados": ["infraestrutura"], "svc-cloudhsm-hardware-dedicado": ["administradas"],
    "svc-emr-spark-gerenciado": ["processamento"], "svc-textract-formularios-digitalizados": ["digitalizados"], "svc-ses-confirmacoes-por-email": ["transacionais"],
  };
  const questions = {
    "concept-migration-replatform": ["autogerenciado"], "concept-migration-refactor": ["independentes"], "concept-rightsizing-evidence": ["superdimensionada"],
    "concept-config-baseline-evaluation": ["continuamente"], "concept-storage-ebs-volume": ["armazenamento"], "recall-security-hub-tipos-achado": ["vulnerabilidades"],
    "recall-inspector-imagem-ecr": ["vulnerabilidades"], "recall-efs-clientes-em-azs": ["Disponibilidade"], "recall-s3-tiering-acesso-incerto": ["automaticamente"],
    "recall-cloudwatch-alarmes-metrica": ["encadeamento"], "svc-fsx-smb-windows": ["compartilhamentos"], "svc-storage-gateway-smb-local": ["compartilhamento"],
    "svc-rds-restauracao-pontual": ["automatizados"], "svc-neptune-relacoes-em-grafo": ["transportadoras"], "svc-inspector-dependencias-de-funcoes": ["vulnerabilidades"],
    "svc-client-vpn-acesso-individual": ["Colaboradores"], "svc-security-hub-correlacao-de-descobertas": ["vulnerabilidade"], "svc-ram-compartilhamento-entre-contas": ["compartilhamento"],
    "svc-cloudtrail-autor-da-acao": ["gerenciamento", "correspondente"], "svc-compute-optimizer-dimensionamento": ["recomendações", "dimensionamento"],
    "svc-marketplace-compra-de-terceiros": ["observabilidade"], "svc-emr-spark-gerenciado": ["processamento"], "svc-polly-texto-em-voz": ["disponibilizado"],
    "svc-ses-confirmacoes-por-email": ["personalizadas"], "recall-pilar-consumo-recursos": ["computacionais"],
  };
  for (const [field, table] of [["answer", answers], ["question", questions]])
    for (const [id, bad] of Object.entries(table))
      for (const word of bad) assert.doesNotMatch(byId.get(id)[field], new RegExp(word, "u"), `${id} (${field}): ${word}`);
  // Termos que saíram do título continuam disponíveis na explicação.
  assert.match(byId.get("concept-infrastructure-repeatable").explanation, /infraestrutura como código.*CloudFormation/u);
  assert.match(byId.get("concept-storage-ebs-volume").explanation, /armazenamento em blocos/u);
  assert.match(byId.get("recall-s3-versionamento-exclusao").explanation, /versionamento/u);
});

test("RDS e Inspector mantêm o critério pedagógico depois da reescrita de legibilidade (#118)", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  const rds = byId.get("svc-rds-restauracao-pontual");
  assert.match(rds.question, /backups automáticos/u);
  assert.match(rds.explanation, /janela de retenção dos backups automáticos.*snapshot manual/u);
  const inspector = byId.get("svc-inspector-dependencias-de-funcoes");
  assert.match(inspector.question, /falhas de segurança conhecidas/u);
  assert.match(inspector.answer, /falhas de segurança conhecidas/u);
  assert.match(inspector.explanation, /vulnerabilidades de segurança conhecidas.*bugs funcionais/u);
  assert.equal(words(inspector.answer) <= 15, true);
});

test("respostas de cenário ficam compactas e terminam como frase", () => {
  for (const { id, answer } of scenarios) {
    assert.ok(words(answer) <= 15, `${id}: ${words(answer)} palavras`);
    assert.match(answer, /[.)]$/u, id);
  }
  // Referência editorial de até 12 palavras: no máximo cinco exceções, todas com resposta já extensa na baseline.
  assert.ok(scenarios.filter(({ answer }) => words(answer) > 12).length <= 5);
});

test("respostas editadas nomeiam o serviço e o critério decisivo", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.match(byId.get("svc-cognito-login-dos-clientes").answer, /^Amazon Cognito: .*tokens/u);
  assert.match(byId.get("svc-macie-dados-sensiveis").answer, /^Amazon Macie: .*S3/u);
  assert.match(byId.get("svc-cloudhsm-hardware-dedicado").answer, /^AWS CloudHSM: .*dedicados/u);
  assert.match(byId.get("svc-shield-protecao-padrao").answer, /^AWS Shield Standard: .*incluída/u);
  assert.match(byId.get("concept-migration-retain").answer, /^Retain: /u);
});

test("perguntas revisadas não entregam o nome da resposta", () => {
  const byId = new Map(deck.cards.map((card) => [card.id, card]));
  assert.doesNotMatch(byId.get("svc-cognito-login-dos-clientes").question, /user pool/iu);
      assert.doesNotMatch(byId.get("svc-quick-paineis-de-bi").question, /Quick/u);
});

test("cenários dos domínios 1 e 2 contrastam o serviço com um erro comum", () => {
  const contrast = ["svc-cognito-login-dos-clientes", "svc-detective-investigacao", "svc-macie-dados-sensiveis", "svc-artifact-relatorios-de-auditoria",
    "svc-cloudhsm-hardware-dedicado", "svc-iam-identity-center-acesso-da-equipe", "svc-cloudtrail-autor-da-acao", "svc-config-historico-de-configuracao",
    "svc-service-catalog-produtos-aprovados", "svc-well-architected-tool-revisao", "svc-ram-compartilhamento-entre-contas",
    "concept-cloud-on-demand", "concept-resilient-rollback"];
  for (const id of contrast) {
    const card = deck.cards.find((item) => item.id === id);
    assert.ok(card.explanation.split(/(?<=\.)\s/u).length >= 2, id);
  }
});

test("a cobertura por domínio documentada coincide com o baralho", () => {
  const doc = readFileSync(new URL("../docs/flashcards-clf-c02.md", import.meta.url), "utf8");
  const counts = Object.fromEntries(["1", "2", "3", "4"].map((domain) => [domain, deck.cards.filter((card) => card.domain === domain).length]));
  assert.deepEqual(counts, { 1: 71, 2: 91, 3: 135, 4: 42 });
  assert.match(doc, new RegExp(`\\*\\*${deck.cards.length} cartões\\*\\*`, "u"));
  for (const [name, domain] of [["Conceitos da nuvem", "1"], ["Segurança e conformidade", "2"], ["Tecnologia e serviços da nuvem", "3"], ["Cobrança, preços e suporte", "4"]])
    assert.match(doc, new RegExp(`\\| ${name} \\| ${counts[domain]} \\|`, "u"));
});

test("cada cartão mantém referências canônicas e fonte oficial datada", () => {
  for (const card of deck.cards) {
    assert.ok(card.refs.every((ref) => /^[sfc]:/u.test(ref)), card.id);
    assert.ok(card.sources.length && card.sources.every(({ url }) => new URL(url).protocol === "https:" && /aws\.amazon\.com$|^(?:repost|calculator)\.aws$/u.test(new URL(url).hostname)), card.id);
    assert.match(card.reviewedAt, /^\d{4}-\d{2}-\d{2}$/u, card.id);
  }
});

test("perguntas de cenário seguem únicas após a revisão", () => {
  const prompts = deck.cards.map(({ question }) => question.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase());
  assert.equal(new Set(prompts).size, prompts.length);
});
