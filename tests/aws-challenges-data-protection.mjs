import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengePath, createChallengeLookup } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog, challengeSummary, challengeTasks, orderChallenges } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry } from "../frontend/data/aws-challenges/contract.js";
import {
  dataProtection as challenge, dataProtectionControlSlots as controlSlots, dataProtectionNearPairs as nearPairs,
  dataProtectionPathSlots as pathSlots, dataProtectionSummary as summary,
} from "../frontend/data/aws-challenges/modules/data-protection.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const id = "clf-criptografia-chaves-segredos";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-14",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};
const fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
const option = (optionId) => challenge.options.find(({ id: candidate }) => candidate === optionId);
const slot = (slotId) => challenge.slots.find(({ id: candidate }) => candidate === slotId);

// Nome pelo qual cada retorno precisa citar a proteção aceita.
const names = {
  cliente: "criptografia do lado do cliente", https: "https", tls: "tls", "sse-s3": "sse-s3", "sse-kms": "sse-kms",
  kms: "kms", acm: "acm", "secrets-manager": "secrets manager",
};
const columns = Object.keys(names);

// Oráculo editorial da #146: requisitos não atendidos por posição, colunas na ordem de `options`.
const matrix = {
  contrato:    ["",   "R1", "R1", "R1", "R1", "R1", "R1", "R1"],
  envio:       ["R2", "",   "",   "R2", "R2", "R2", "R2", "R2"],
  banco:       ["R3", "R3", "",   "R3", "R3", "R3", "R3", "R3"],
  imagens:     ["R4", "R4", "R4", "",   "R4", "R4", "R4", "R4"],
  pedidos:     ["R5", "R5", "R5", "R5", "",   "R5", "R5", "R5"],
  copias:      ["R6", "R6", "R6", "",   "",   "R6", "R6", "R6"],
  chave:       ["R7", "R7", "R7", "R7", "R7", "",   "R7", "R7"],
  certificado: ["R8", "R8", "R8", "R8", "R8", "R8", "",   "R8"],
  senha:       ["R9", "R9", "R9", "R9", "R9", "R9", "R9", ""],
};
const solution = new Map(Object.entries({
  contrato: "cliente", envio: "https", banco: "tls", imagens: "sse-s3", pedidos: "sse-kms", copias: "sse-s3",
  chave: "kms", certificado: "acm", senha: "secrets-manager",
}));
// Posições com mais de uma resposta: o envio ao S3 (HTTPS é o HTTP com TLS) e as cópias (sem exigência sobre a chave).
const alternatives = { envio: ["https", "tls"], copias: ["sse-s3", "sse-kms"] };
const allSlots = Object.keys(matrix);

test("proteção de dados · contrato, resumo, paleta e fontes oficiais datadas", () => {
  assert.equal(challenge.id, id);
  assert.equal(challenge.version, 1);
  assert.equal(challenge.task, "2.2");
  assert.deepEqual(challenge.secondaryTasks, ["2.1", "2.3"]);
  assert.equal(challenge.domainId, "seguranca-conformidade");
  assert.ok(!challenge.legacy);
  assert.deepEqual(validateChallengeDefinition(challenge, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, challenge]]), context), []);
  assert.deepEqual(challenge.options.map(({ id: optionId }) => optionId), columns);
  assert.deepEqual(challenge.layout.paletteOrder, columns);
  assert.equal(challenge.layout.choiceLabel, "Escolher proteção");
  assert.match(challenge.layout.reuseNote, /mais de uma posição/);
  assert.equal(challenge.factsCheckedAt, "2026-12-14");
  for (const [, url] of challenge.references) assert.match(url, /^https:\/\/(docs\.aws\.amazon\.com\/pt_br\/|aws\.amazon\.com\/pt\/)/, url);
  assert.ok(challenge.references.some(([, url]) => url.includes("cloud-practitioner-02-domain2")));
  // O custo de uso da chave no SSE-KMS precisa de fonte em português sem o erro de tradução da página do SSE-KMS.
  assert.ok(challenge.references.some(([, url]) => url.endsWith("/AmazonS3/latest/userguide/bucket-key.html")));
  assert.match(evaluateChallengeChoice(challenge, slot("imagens"), option("sse-kms")).explanation, /cobrança pelo uso da chave/);
});

test("proteção de dados · as 72 escolhas: matriz, retorno próprio e nome da proteção aceita em cada retorno", () => {
  assert.deepEqual(challengeMatrix(challenge), matrix);
  const solutions = challengeSolutions(challenge);
  for (const [slotId, answers] of Object.entries(alternatives)) assert.deepEqual(solutions[slotId], answers, slotId);
  for (const slotId of allSlots.filter((candidate) => !alternatives[candidate])) assert.equal(solutions[slotId].length, 1, slotId);
  // Cada opção é a resposta de ao menos uma posição, e duas delas servem a mais de uma: o último par não sai por eliminação.
  const accepted = Object.values(solutions).flat();
  for (const optionId of columns) assert.ok(accepted.includes(optionId), optionId);
  for (const optionId of ["tls", "sse-s3", "sse-kms"]) assert.ok(accepted.filter((candidate) => candidate === optionId).length > 1, optionId);
  const explanations = new Set();
  for (const current of challenge.slots) {
    assert.deepEqual(Object.keys(current.assessments), columns, current.id);
    for (const candidate of challenge.options) {
      const { ok, rows, explanation } = evaluateChallengeChoice(challenge, current, candidate);
      assert.equal(rows.length, 1);
      assert.equal(ok, !matrix[current.id][columns.indexOf(candidate.id)]);
      assert.ok(solutions[current.id].some((answer) => fold(explanation).includes(names[answer])), `${current.id}/${candidate.id} cita a resposta`);
      explanations.add(explanation);
    }
  }
  assert.equal(explanations.size, 72);
});

test("proteção de dados · percurso aplicação → canal → armazenamento e controles separados, sem o KMS no caminho", () => {
  // Um único passo raiz: o CSS liga com seta cada passo ao seguinte, e os controles não podem parecer parte do caminho.
  assert.equal(challenge.layout.kind, "diagram");
  assert.equal(challenge.layout.steps.length, 1);
  // Um só nível de recuo: o título de cada grupo é um ramo fixo antes das posições, e nenhum ramo tem ramos. Com dois
  // níveis, o comando de escolha se partia a 390 px com texto a 200%.
  const branches = challenge.layout.steps[0].branches;
  assert.ok(branches.every((branch) => !branch.branches), "um só nível de recuo");
  const groups = branches.flatMap((branch, index) => (branch.slot ? [] : [[branch, index]]));
  assert.deepEqual(groups.map(([{ title }]) => title), ["Percurso do dado", "Fora do percurso"]);
  const [[path, pathAt], [controls, controlsAt]] = groups;
  assert.match(path.description, /Aplicação → canal → armazenamento/);
  assert.match(controls.description, /O dado não passa por estes controles/);
  assert.deepEqual(branches.slice(pathAt + 1, controlsAt).map(({ slot: slotId }) => slotId), pathSlots);
  assert.deepEqual(branches.slice(controlsAt + 1).map(({ slot: slotId }) => slotId), controlSlots);
  assert.deepEqual([...pathSlots, ...controlSlots].sort(), [...allSlots].sort());
  const solutions = challengeSolutions(challenge);
  for (const slotId of pathSlots) assert.ok(!["kms", "acm", "secrets-manager"].some((service) => solutions[slotId].includes(service)), slotId);
  for (const slotId of controlSlots) assert.ok(["kms", "acm", "secrets-manager"].includes(solutions[slotId][0]), slotId);
  for (const slotId of ["envio", "banco"]) assert.match(slot(slotId).description, /em trânsito/);
  for (const slotId of ["imagens", "pedidos", "copias"]) assert.match(slot(slotId).description, /em repouso/);
  for (const slotId of controlSlots) assert.match(slot(slotId).description, /^Fora do percurso/);
  assert.match(evaluateChallengeChoice(challenge, slot("chave"), option("kms")).explanation, /O pedido não passa pelo KMS/);
});

test("proteção de dados · pares próximos nos dois sentidos e envelope sem camada dupla", () => {
  const solutions = challengeSolutions(challenge);
  const pairs = new Set();
  for (const [slotId, near] of nearPairs) {
    const [answer] = solutions[slotId];
    const { ok, explanation } = evaluateChallengeChoice(challenge, slot(slotId), option(near));
    assert.equal(ok, false, `${slotId}/${near}`);
    assert.ok(fold(explanation).includes(names[answer]), `${slotId}: o retorno de ${near} explica ${answer}`);
    pairs.add([answer, near].sort().join("|"));
  }
  // Cada par aparece nos dois sentidos: uma posição pede cada um dos dois. HTTPS × TLS é a exceção: o envio ao S3 aceita
  // os dois, e só a consulta ao banco separa um do outro.
  for (const pair of [...pairs].filter((candidate) => candidate !== "https|tls")) {
    const [first, second] = pair.split("|");
    for (const [answer, other] of [[first, second], [second, first]]) {
      assert.ok(nearPairs.some(([slotId, near]) => solutions[slotId][0] === answer && near === other), `${answer} contrasta com ${other}`);
    }
  }
  assert.deepEqual([...pairs].sort(), ["acm|https", "cliente|https", "https|tls", "kms|secrets-manager", "kms|sse-kms", "sse-kms|sse-s3"]);
  // Só o DSSE-KMS tem duas camadas no objeto; o SSE-KMS usa envelope com uma camada.
  // Título e texto juntos: o nome do método pode estar só no título do item.
  const texts = [
    ...challenge.slots.flatMap(({ assessments }) => Object.values(assessments).map(({ explanation }) => explanation)),
    ...challenge.explanations.map((pair) => pair.join(" ")), ...challenge.advanced.items.map((pair) => pair.join(" ")),
  ];
  for (const text of texts.filter((candidate) => /duas camadas/i.test(candidate))) assert.match(text, /DSSE-KMS/, text);
  assert.match(evaluateChallengeChoice(challenge, slot("pedidos"), option("sse-kms")).explanation, /envelope.*uma camada/);
  assert.match(challenge.explanations.find(([title]) => /^Envelope/.test(title))?.join(" ") ?? "", /uma camada.*DSSE-KMS/);
});

test("proteção de dados · envelope e CloudTrail: a chave do KMS cifra a chave de dados, e o registro é das chamadas ao KMS", () => {
  // FAIL factual da Codex OP 5 em 97f54930: R7 chamava a chave do KMS de chave que cifra os pedidos, e R5 prometia o
  // registro de cada uso. A chave de dados cifra o objeto; o CloudTrail registra as chamadas ao KMS, menos frequentes com
  // as chaves de bucket do S3, e não cada leitura do objeto.
  const texts = [
    ...Object.values(challenge.requirements).map(({ text }) => text), ...challenge.hints,
    ...challenge.slots.flatMap(({ title, description, assessments }) => [title, description, ...Object.values(assessments).map(({ explanation }) => explanation)]),
    ...challenge.explanations.flat(), ...challenge.advanced.items.flat(),
  ];
  for (const text of texts) {
    // Nenhum texto descreve a chave do KMS cifrando o dado: entre "cifra" e "com uma chave do KMS" precisa haver a chave de dados.
    assert.doesNotMatch(text, /chave que cifra os pedidos|cifra(?:(?!chaves? de dados)[^.])*\bcom uma chave (que fica no AWS KMS|do (AWS )?KMS)|usa o KMS para cifrar/, text);
    assert.doesNotMatch(text, /cada uso|registro de uso/, text);
  }
  assert.match(challenge.requirements.R7.text, /^A chave que cifra as chaves de dados dos pedidos tem política própria, rotação automática e registro de cada chamada/);
  assert.match(challenge.requirements.R5.text, /quem pode usar a chave que protege as chaves de dados, e cada chamada a essa chave fica registrada\./);
  const accepted = (slotId) => evaluateChallengeChoice(challenge, slot(slotId), option(challengeSolutions(challenge)[slotId][0])).explanation;
  assert.match(accepted("pedidos"), /o S3 cifra o pedido com uma chave de dados, e uma chave do AWS Key Management Service \(AWS KMS\) cifra essa chave de dados/);
  assert.match(accepted("pedidos"), /Numa chave gerenciada pelo cliente, a política define quem a usa, e o AWS CloudTrail registra cada chamada do S3 ao KMS\./);
  assert.match(accepted("chave"), /uma chave gerenciada pelo cliente cifra as chaves de dados/);
  assert.match(accepted("chave"), /o S3 pede a ele uma chave de dados para gravar e a decifração dessa chave para ler/);
  assert.match(evaluateChallengeChoice(challenge, slot("senha"), option("kms")).explanation, /cifra o segredo com uma chave de dados protegida pelo KMS/);
  const note = (title) => challenge.explanations.find(([candidate]) => candidate === title)?.[1] ?? "";
  assert.match(note("Envelope: chave de dados e chave do KMS"), /O KMS não guarda as chaves de dados, e a chave do KMS nunca sai do serviço sem cifra\./);
  const trail = note("Chamadas ao KMS no CloudTrail");
  for (const fact of [
    /registra cada chamada ao KMS, como GenerateDataKey ao gravar e Decrypt ao ler/, /Com as chaves de bucket do S3/,
    /Os eventos passam a citar o bucket, e não o objeto/, /mostra o uso da chave, e não cada leitura/, /eventos de dados do S3, desligados por padrão/,
  ]) assert.match(trail, fact);
  for (const page of [
    "/AmazonS3/latest/userguide/UsingKMSEncryption.html", "/AmazonS3/latest/userguide/bucket-key.html",
    "/kms/latest/developerguide/overview.html", "/kms/latest/developerguide/data-keys.html",
    "/kms/latest/developerguide/logging-using-cloudtrail.html", "/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html",
    "/secretsmanager/latest/userguide/security-encryption.html",
  ]) assert.ok(challenge.references.some(([, url]) => url.endsWith(page)), page);
});

test("proteção de dados · TLS e HTTPS: o mesmo canal no S3, só o TLS na conexão do banco", () => {
  // A premissa decisiva está no requisito: a conexão do banco não usa HTTP.
  assert.match(challenge.requirements.R3.text, /não usa HTTP\./);
  assert.match(challenge.requirements.R2.text, /sem canal cifrado/);
  const envio = slot("envio"), banco = slot("banco");
  for (const answer of ["https", "tls"]) {
    const { ok, explanation } = evaluateChallengeChoice(challenge, envio, option(answer));
    assert.equal(ok, true, answer);
    // Cada retorno aceito no envio cita a outra resposta como também válida.
    assert.match(explanation, answer === "https" ? /O TLS também atende/ : /HTTPS, que também atende/);
    assert.match(explanation, /condição de transporte seguro/);
  }
  assert.equal(evaluateChallengeChoice(challenge, banco, option("tls")).ok, true);
  const { ok, explanation } = evaluateChallengeChoice(challenge, banco, option("https"));
  assert.equal(ok, false);
  assert.match(explanation, /HTTPS é o HTTP protegido pelo TLS/);
  assert.match(explanation, /não usa HTTP/);
  const [, distinction] = challenge.explanations.find(([title]) => title === "TLS e HTTPS");
  assert.match(distinction, /Transport Layer Security \(TLS\) é o protocolo que cifra a conexão/);
  assert.match(distinction, /O HTTPS é o HTTP protegido pelo TLS/);
  assert.ok(challenge.hints.some((hint) => /HTTP ou o protocolo do próprio banco/.test(hint)));
  for (const page of ["/AmazonS3/latest/userguide/UsingEncryptionInTransit.html", "/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html"]) {
    assert.ok(challenge.references.some(([, url]) => url.endsWith(page)), page);
  }
});

test("proteção de dados · nenhum retorno do envio ao S3 tem token longo sem ponto de quebra", () => {
  // O token aws:SecureTransport (19 caracteres, sem espaço nem hífen) não cabia na coluna do retorno a 320 px com texto a 200%.
  // Um nome técnico assim fica na Biblioteca AWS, não no retorno. Letras com acento ou hífen quebram pelo hifenizador.
  const envio = slot("envio");
  for (const candidate of challenge.options) {
    const { explanation } = evaluateChallengeChoice(challenge, envio, option(candidate.id));
    const long = explanation.split(/[\s-]+/).map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter((word) => word.length > 14 && /[:_.\/]/.test(word));
    assert.deepEqual(long, [], candidate.id);
  }
});

test("proteção de dados · responsabilidade compartilhada: quem gera, guarda e controla a chave", () => {
  assert.match(challenge.requirements.R4.text, /a AWS gera, guarda e gira as chaves/);
  assert.match(challenge.requirements.R5.text, /A equipe define na AWS quem pode usar a chave/);
  assert.match(challenge.requirements.R1.text, /a empresa guarda a chave/);
  const [, shared] = challenge.explanations.find(([title]) => title === "Responsabilidade compartilhada");
  assert.match(shared, /A AWS protege a infraestrutura/);
  assert.match(shared, /O cliente escolhe o que cifrar/);
  assert.ok(challenge.references.some(([, url]) => url.endsWith("/compliance/shared-responsibility-model/")));
});

test("proteção de dados · premissas neutras: o texto anterior à validação não nomeia nenhuma proteção", () => {
  const walk = (step) => [step.title, step.description, ...(step.branches ?? []).flatMap(walk)].filter(Boolean);
  const before = [
    challenge.title, challenge.description, challenge.taskDescription, challenge.scenario, challenge.assumptionNote,
    challenge.layout.title, challenge.layout.diagramLabel, challenge.layout.reuseNote, ...challenge.assumptions.flat(), ...challenge.hints,
    ...challenge.slots.flatMap(({ title, description }) => [title, description]),
    ...Object.values(challenge.requirements).map(({ text }) => text), ...challenge.layout.steps.flatMap(walk),
  ];
  const tokens = ["https", "tls", "sse-s3", "sse-kms", "sse-c", "dsse-kms", "kms", "acm", "certificate manager", "secrets manager", "cloudhsm", "lado do cliente"];
  for (const text of before) {
    for (const token of tokens) assert.ok(!new RegExp(`(^|[^a-z0-9-])${token}([^a-z0-9-]|$)`).test(fold(text)), `"${token}" antecipado em: ${text}`);
  }
});

test("proteção de dados · solução completa, alternativas aceitas, posição vazia e troca entre SSE-S3 e SSE-KMS", () => {
  for (const [envio, copias] of alternatives.envio.flatMap((first) => alternatives.copias.map((second) => [first, second]))) {
    const placements = placeChallengeOption(placeChallengeOption(solution, "envio", { option: envio }), "copias", { option: copias });
    const result = validateChallenge(challenge, placements);
    assert.equal(result.complete, true);
    assert.deepEqual(result.metRequirements, allSlots.map((slotId, index) => `${slotId}:R${index + 1}`));
    for (const [slotId] of placements) {
      const missing = validateChallenge(challenge, placeChallengeOption(placements, slotId, null));
      assert.equal(missing.complete, false);
      assert.equal(missing.metRequirements.length, allSlots.length - 1);
      const empty = missing.slots.find(({ slot: row }) => row.id === slotId);
      assert.equal(empty.option, undefined);
      assert.equal(empty.explanation, undefined);
    }
  }
  // Trocar SSE-S3 e SSE-KMS entre imagens e pedidos falha nas duas posições.
  const swapped = placeChallengeOption(solution, "imagens", { from: "pedidos", option: "sse-kms" });
  assert.equal(swapped.get("pedidos"), "sse-s3");
  const failed = validateChallenge(challenge, swapped);
  assert.deepEqual(failed.slots.flatMap(({ failures }) => failures), ["R4", "R5"]);
  assert.equal(failed.complete, false);
  assert.equal(validateChallenge(challenge, placeChallengeOption(swapped, "pedidos", { from: "imagens", option: "sse-kms" })).complete, true);
  assert.equal(solution.get("imagens"), "sse-s3");
  // Trocar HTTPS e TLS entre o envio e o banco falha só no banco: no envio, os dois valem.
  const channels = placeChallengeOption(solution, "envio", { from: "banco", option: "tls" });
  assert.equal(channels.get("banco"), "https");
  assert.deepEqual(validateChallenge(challenge, channels).slots.flatMap(({ failures }) => failures), ["R3"]);
});

test("proteção de dados · rota, tarefas e vínculos com Fundamentos, Comparador, fichas e Flashcards", () => {
  const registered = challengeSummary(id);
  if (registered) assert.deepEqual(registered, summary);
  const lookup = createChallengeLookup(orderChallenges(registered ? challengeCatalog : [...challengeCatalog, summary]));
  for (const task of [summary.task, ...summary.secondaryTasks]) {
    assert.ok(challengeTasks.includes(task));
    assert.ok(lookup.challengesForTask(task).some((entry) => entry.id === id), task);
  }
  assert.ok(lookup.filterChallenges({ domainId: "seguranca-conformidade", task: "2.2" }).some((entry) => entry.id === id));
  assert.equal(challengePath(id), "clf-c02/desafios/" + id);
  const { cards } = buildFlashcards();
  for (const ref of challenge.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(lookup.challengesForReference(ref).some((entry) => entry.id === id), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, ref);
  }
});

test("proteção de dados · primeiros destinos: só lacunas passam a indicar este desafio", () => {
  const others = challengeCatalog.filter((entry) => entry.id !== id);
  const before = createChallengeLookup(orderChallenges(others));
  const after = createChallengeLookup(orderChallenges([...others, summary]));
  // Nas referências e tarefas que já tinham desafio, o primeiro destino não muda.
  for (const ref of challenge.related) {
    const was = before.challengeForReference(ref)?.id ?? null;
    assert.equal(after.challengeForReference(ref)?.id, was ?? id, ref);
  }
  for (const task of [summary.task, ...summary.secondaryTasks]) {
    const was = before.challengeForTask(task)?.id ?? null;
    assert.equal(after.challengeForTask(task)?.id, was ?? id, task);
  }
  assert.equal(after.challengeForReference("s:secrets-manager")?.id, "clf-identidades-menor-privilegio");
  // Recuperação (#165): mesma ordem do resolvedor, leitura, Flashcards e comparação.
  const first = (lookup, [read, compare, flash]) => [read.ref, flash.ref, compare.ref].filter(Boolean)
    .map((ref) => lookup.challengeForReference(ref)?.id).find(Boolean) ?? null;
  const changed = new Map();
  for (const topic of syntheticPlans.flatMap(({ topics }) => topics)) {
    const was = first(before, topic.steps), now = first(after, topic.steps);
    if (was !== now) changed.set(topic.topicId, [was, now]);
  }
  assert.deepEqual([...changed], [["criptografia", [null, id]]]);
});

test("proteção de dados · aprofundamento confere com a configuração atual do S3 e aponta para a #108", () => {
  const [, sseC] = challenge.advanced.items.find(([title]) => title === "SSE-C");
  // A FAQ da AWS exclui duas Regiões da mudança de abril de 2026, como o texto da #108 já registra.
  assert.match(sseC, /Desde abril de 2026, buckets novos de uso geral vêm com o SSE-C desabilitado para novas gravações, exceto nas Regiões Oriente Médio \(Bahrein\) e Oriente Médio \(EAU\)\./);
  assert.ok(challenge.references.some(([, url]) => url.endsWith("/default-s3-c-encryption-setting-faq.html")));
  assert.ok(challenge.related.includes("f:criptografia"), "o fundamento hospeda a exploração da #108");
  // SSE-C e DSSE-KMS ficam fora da paleta: a comparação dos métodos é da #108.
  assert.ok(!challenge.options.some(({ name }) => /SSE-C|DSSE/.test(name)));
});

test("proteção de dados · participação em memória isolada por conta, desafio e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("protecao-a");
  const { metRequirements } = validateChallenge(challenge, solution);
  assert.equal(await first.record(challenge, metRequirements), false);
  assert.deepEqual(first.read(challenge).metRequirements, metRequirements);
  assert.equal(first.read(challengeSummary("clf-armazenamento-custos")), null);
  assert.equal(first.read({ ...challenge, version: 2 }), null);
  assert.equal(open("protecao-b").read(challenge), null);
});
