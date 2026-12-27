import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import {
  challengeCatalogPath, challengeFilterPath, challengeForReference, challengeForTask, challengePath,
  challengesForReference, challengesForTask, createChallengeLookup, filterChallenges,
} from "../frontend/aws-challenges-navigation.js";
import {
  challengeCatalog, challengeCatalogOrdered, challengeDomains, challengeNewerIds, challengeSummary, challengeTaskDomainId, challengeTasks, orderChallenges,
} from "../frontend/data/aws-challenges/catalog.js";
import {
  challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry, validateChallengeSummary,
} from "../frontend/data/aws-challenges/contract.js";
import { challengeProgressKey, createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { challengeDefinitions, challengeModules } from "../frontend/data/aws-challenges/registry.js";
import { modelDefinition, modelSummary } from "./fixtures/aws-challenges/modelo.mjs";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// Os dois V1 não mudam: ID, versão, tarefa, rota, ícone e referências relacionadas.
const v1 = [
  ["clf-armazenamento-custos", "3.6", ["services", "s3"], ["s:s3", "s:s3-glacier", "f:classes-do-s3", "f:tipos-de-armazenamento", "c:classes-do-s3"]],
  ["clf-integracao-aplicacoes", "3.8", ["categories", "integration"], ["s:sns", "s:sqs", "s:eventbridge", "s:step-functions", "s:lambda", "f:integracao-e-eventos", "c:mensageria-e-eventos"]],
];

// Primeira onda (#142, #143, #144, #148, #149, #150, #151, #155, #156): registrada depois dos V1 e ordenada por ID.
const wave1 = ["clf-responsabilidade-compartilhada", "clf-identidades-menor-privilegio", "clf-central-seguranca", "clf-infraestrutura-global", "clf-escolha-computacao",
  "clf-escolha-bancos-de-dados", "clf-redes-conectividade", "clf-modelos-de-preco", "clf-gerenciamento-financeiro"];
// Segunda onda (#139, #145, #152, #157): os quatro entram sem mudar os 11 anteriores.
const wave2 = ["clf-economia-da-nuvem", "clf-auditoria-governanca-conformidade", "clf-armazenamento-objetos-blocos-arquivos", "clf-suporte-recursos"];

// Terceira onda (#140, #141, #146, #147, #153, #154): os seis entram sem mudar os 15 anteriores.
const wave3 = ["clf-pilares-well-architected", "clf-adocao-migracao", "clf-criptografia-chaves-segredos", "clf-implantacao-operacao",
  "clf-dados-analytics-ia", "clf-ferramentas-da-equipe"];
// O6 (#236): entra sem mudar os 21 anteriores.
const wave4 = ["clf-encontre-o-risco"];
// V3 Onda A (#338, #339, #342, #344, #345): quatro desafios novos sem mudar os 22 anteriores.
const wave5a = ["clf-arquiteto-por-um-dia", "clf-quem-pode-acessar", "clf-dia-da-auditoria", "clf-resposta-a-incidentes"];
// V3 Onda B (#338, #340, #341, #343, #346): quatro desafios novos completando 30 desafios e as 19 tarefas principais.
const wave5b = ["clf-grande-migracao-aws", "clf-responsavel-pelo-orcamento", "clf-protegendo-organizacao-aws", "clf-investigando-fatura-inesperada"];
const wave5 = [...wave5a, ...wave5b];

test("os dois desafios V1 mantêm ID, versão, tarefa, rota, ícone e referências", () => {
  assert.deepEqual(challengeCatalog.slice(0, 2).map(({ id }) => id), v1.map(([id]) => id));
  assert.deepEqual(challengeCatalog.filter(({ legacy }) => legacy).map(({ id }) => id), v1.map(([id]) => id));
  for (const [id, task, icon, related] of v1) {
    const entry = challengeSummary(id);
    assert.equal(entry.version, 1);
    assert.equal(entry.task, task);
    assert.deepEqual(entry.icon, icon);
    assert.deepEqual(entry.related, related);
    assert.equal(resolveAwsLibraryRoute(challengePath(id)).challenge, id);
    assert.equal(challengeDefinitions.get(id).version, 1);
  }
});

test("catálogo e registro são válidos, sem duplicatas, com uma definição por resumo", () => {
  assert.deepEqual(validateChallengeRegistry(challengeCatalog, challengeDefinitions, context), []);
  assert.equal(challengeModules.length, challengeDefinitions.size);
  assert.equal(challengeTasks.length, 19);
  assert.deepEqual(challengeDomains.map(({ number }) => number), [1, 2, 3, 4]);
  assert.equal(challengeTaskDomainId("3.6"), "tecnologia-servicos");
  const broken = [...challengeCatalog, { ...challengeCatalog[0] }];
  assert.match(validateChallengeRegistry(broken, challengeDefinitions, context).join("\n"), /id repetido/);
  assert.match(validateChallengeRegistry(challengeCatalog.slice(1), challengeDefinitions, context).join("\n"), /sem entrada no catálogo/);
});

test("o registro importa catálogo e módulos, e catalog.js fica só com metadados", () => {
  assert.doesNotMatch(read("frontend/data/aws-challenges/catalog.js"), /^import\b/m);
  assert.match(read("frontend/data/aws-challenges/registry.js"), /from "\.\/catalog\.js"/);
  const page = read("frontend/pages/aws-challenges.js");
  assert.match(page, /data\/aws-challenges\/registry\.js/);
  assert.doesNotMatch(page, /data\/aws-challenges\/(storage-costs|application-integration)\.js/);
});

test("o validador aceita o módulo-modelo e rejeita ID, domínio, tarefa, fonte e ícone inválidos", () => {
  assert.deepEqual(validateChallengeDefinition(modelDefinition, context), []);
  const cases = [
    [{ id: "armazenamento" }, /clf-<slug>/],
    [{ id: "clf-Modelo" }, /clf-<slug>/],
    [{ version: 0 }, /version/],
    [{ task: "9.9" }, /tarefa principal/],
    [{ domainId: "tecnologia-servicos" }, /não corresponde ao domínio/],
    [{ domainId: "outro" }, /quatro domínios/],
    [{ secondaryTasks: ["4.1"] }, /secondaryTasks/],
    [{ secondaryTasks: ["4.2", "4.2"] }, /secondaryTasks/],
    [{ icon: ["services", "nao-existe"] }, /ícone/],
    [{ related: ["s:nao-existe"] }, /related/],
    [{ factsCheckedAt: "2027-01-05" }, /futuro/],
    [{ factsCheckedAt: "05/12/2026" }, /AAAA-MM-DD/],
    [{ references: [["Blog", "https://example.com/x"]] }, /URL oficial/],
    [{ layout: { ...modelDefinition.layout, kind: "mapa" } }, /layout\.kind/],
    [{ layout: { ...modelDefinition.layout, pieceUse: undefined } }, /layout\.pieceUse/],
    [{ layout: { ...modelDefinition.layout, pieceUse: "duas" } }, /layout\.pieceUse/],
    [{ layout: { ...modelDefinition.layout, reuseNote: "Uma peça pode repetir." } }, /layout\.reuseNote/],
    [{ hints: [] }, /hints/],
  ];
  for (const [patch, expected] of cases) {
    assert.match(validateChallengeDefinition({ ...modelDefinition, ...patch }, context).join("\n"), expected, JSON.stringify(patch));
  }
  assert.deepEqual(validateChallengeSummary(modelSummary, context), []);
});

test("o validador exige critério determinístico e ao menos uma solução por posição", () => {
  const free = { ...modelDefinition, requirements: { ...modelDefinition.requirements, R1: { label: "R1", text: "Texto livre." } } };
  assert.match(validateChallengeDefinition(free, context).join("\n"), /não determinístico/);
  const unused = { ...modelDefinition, requirements: { ...modelDefinition.requirements, R9: { label: "R9", text: "Sobra.", checks: [] } } };
  assert.match(validateChallengeDefinition(unused, context).join("\n"), /não é usado/);
  const impossible = { ...modelDefinition, requirements: { ...modelDefinition.requirements, R3: { ...modelDefinition.requirements.R3, checks: [["interruptible", "eq", "nunca"]] } } };
  assert.match(validateChallengeDefinition(impossible, context).join("\n"), /nenhuma opção atende/);
  const ghost = { ...modelDefinition, slots: [{ ...modelDefinition.slots[0], requirements: ["R7"] }, modelDefinition.slots[1]] };
  assert.match(validateChallengeDefinition(ghost, context).join("\n"), /R7 não existe/);
});

test("o contrato rejeita uso único quando uma alternativa válida pode repetir a peça", () => {
  const definition = {
    ...modelDefinition,
    requirements: { ...modelDefinition.requirements, R3: { label: "R3", text: "Sem compromisso.", checks: [["commitmentYears", "eq", 0]] } },
  };
  assert.deepEqual(challengeSolutions(definition), { pedidos: ["on-demand"], relatorios: ["on-demand", "spot"] });
  assert.match(validateChallengeDefinition(definition, context).join("\n"), /layout\.pieceUse single impede uma solução: on-demand/);
  assert.deepEqual(validateChallengeDefinition({ ...definition, layout: { ...definition.layout, pieceUse: "reusable" } }, context), []);
});

test("o helper de matriz requisito × escolha descreve o módulo-modelo e os V1", () => {
  assert.deepEqual(challengeMatrix(modelDefinition), {
    pedidos: ["", "R2", "R1"],
    relatorios: ["R3", "R3", ""],
  });
  assert.deepEqual(challengeSolutions(modelDefinition), { pedidos: ["on-demand"], relatorios: ["spot"] });
  const integration = challengeDefinitions.get("clf-integracao-aplicacoes");
  assert.deepEqual(challengeMatrix(integration).distribuicao, ["", "R1 R3", "", "R3", "R3", "R3", "R1 R2 R3"]);
});

test("a ordem é determinística: V1 primeiro, depois ID", () => {
  const extra = (id, task, extraProps = {}) => ({ ...modelSummary, id, task, related: ["s:ec2"], ...extraProps });
  const shuffled = [extra("clf-zeta", "3.3"), challengeCatalog[1], extra("clf-alfa", "3.3"), challengeCatalog[0]];
  assert.deepEqual(orderChallenges(shuffled).map(({ id }) => id), ["clf-integracao-aplicacoes", "clf-armazenamento-custos", "clf-alfa", "clf-zeta"]);
  assert.deepEqual(challengeCatalogOrdered.map(({ id }) => id), [...v1.map(([id]) => id), ...[...wave1, ...wave2, ...wave3, ...wave4, ...wave5].sort()]);
});

// 1:N. As quatro rotas de uso (app.js, aws-library.js, study-journey.js e aws-library-discovery.js) chamam as funções no
// singular, e `.map(challengeForReference)` exige que a função ignore argumentos extras.
const synthetic = orderChallenges([
  ...challengeCatalog.filter(({ legacy }) => legacy),
  { ...modelSummary, id: "clf-novo-b", task: "3.6", secondaryTasks: ["3.8"], domainId: "tecnologia-servicos", related: ["s:s3"] },
  { ...modelSummary, id: "clf-novo-a", task: "4.1", secondaryTasks: ["3.6"], domainId: "cobranca-suporte", related: ["s:sqs", "s:s3"] },
]);
const lookup = createChallengeLookup(synthetic);

test("challengeForReference e challengeForTask mantêm o primeiro resultado e as funções no plural devolvem todos", () => {
  assert.equal(lookup.challengeForReference("s:s3").id, "clf-armazenamento-custos");
  assert.deepEqual(lookup.challengesForReference("s:s3").map(({ id }) => id), ["clf-armazenamento-custos", "clf-novo-a", "clf-novo-b"]);
  assert.equal(lookup.challengeForTask("3.6").id, "clf-armazenamento-custos");
  assert.deepEqual(lookup.challengesForTask("3.6").map(({ id }) => id), ["clf-armazenamento-custos", "clf-novo-a", "clf-novo-b"]);
  assert.deepEqual(lookup.challengesForTask("3.8").map(({ id }) => id), ["clf-integracao-aplicacoes", "clf-novo-b"]);
  assert.equal(lookup.challengeForTask("1.1"), undefined);
  assert.deepEqual(lookup.filterChallenges({ domainId: "cobranca-suporte" }).map(({ id }) => id), ["clf-novo-a"]);
  assert.deepEqual(lookup.filterChallenges({ domainId: "tecnologia-servicos", task: "3.8" }).map(({ id }) => id), ["clf-integracao-aplicacoes", "clf-novo-b"]);
  // No catálogo real, os V1 continuam como primeiro resultado.
  assert.equal(challengeForReference("s:sqs").id, "clf-integracao-aplicacoes");
  assert.equal(challengeForTask("3.6").id, "clf-armazenamento-custos");
  assert.deepEqual(challengesForReference("s:s3").map(({ id }) => id), ["clf-armazenamento-custos", "clf-armazenamento-objetos-blocos-arquivos", "clf-responsabilidade-compartilhada"]);
  assert.deepEqual(challengesForTask("3.8").map(({ id }) => id), ["clf-integracao-aplicacoes", "clf-ferramentas-da-equipe"]);
  assert.equal(filterChallenges().length, 30);
  assert.deepEqual(
    challengeDomains.map(({ id }) => filterChallenges({ domainId: id }).length),
    [7, 9, 10, 4],
  );
  for (const task of challengeTasks) {
    assert.ok(challengeCatalog.some((entry) => entry.task === task), `tarefa principal ${task}`);
  }
});

test("os quatro chamadores continuam compatíveis com o retorno no singular", () => {
  // app.js:1720 só testa se há desafio para a referência.
  assert.equal(Boolean(lookup.challengeForReference("s:s3")), true);
  assert.equal(Boolean(lookup.challengeForReference("s:inexistente")), false);
  // aws-library.js: um link para o desafio da referência.
  assert.equal(challengePath(lookup.challengeForReference("s:s3").id), `${challengeCatalogPath}/clf-armazenamento-custos`);
  // study-journey.js: `.map(challengeForReference).find(Boolean)`, que passa índice e lista como argumentos extras.
  assert.equal(["s:inexistente", "s:s3", "s:sqs"].map(lookup.challengeForReference).find(Boolean).id, "clf-armazenamento-custos");
  // aws-library-discovery.js: um link por tarefa.
  assert.equal(lookup.challengeForTask("3.8").id, "clf-integracao-aplicacoes");
  for (const [file, name] of [["frontend/app.js", "challengeForReference"], ["frontend/pages/aws-library.js", "challengeForReference"],
    ["frontend/pages/study-journey.js", "challengeForReference"], ["frontend/pages/aws-library-discovery.js", "challengeForTask"]]) {
    assert.match(read(file), new RegExp(`\\b${name}\\b`), file);
  }
});

test("a rota do catálogo aceita filtros de domínio e tarefa e rejeita os inexistentes", () => {
  assert.equal(challengeFilterPath(), challengeCatalogPath);
  assert.equal(challengeFilterPath({ domainId: "tecnologia-servicos", task: "3.6" }), "clf-c02/desafios/dominio/tecnologia-servicos/3.6");
  assert.deepEqual(resolveAwsLibraryRoute("clf-c02/desafios/dominio/tecnologia-servicos").challengeFilter, { domainId: "tecnologia-servicos", task: undefined });
  assert.deepEqual(resolveAwsLibraryRoute("clf-c02/desafios/dominio/tecnologia-servicos/3.6").challengeFilter, { domainId: "tecnologia-servicos", task: "3.6" });
  assert.equal(resolveAwsLibraryRoute("clf-c02/desafios/dominio/tecnologia-servicos").challenge, "");
  for (const path of ["clf-c02/desafios/dominio", "clf-c02/desafios/dominio/outro", "clf-c02/desafios/dominio/tecnologia-servicos/4.1",
    "clf-c02/desafios/dominio/tecnologia-servicos/9.9", "clf-c02/desafios/dominio/tecnologia-servicos/3.6/x"]) {
    assert.equal(resolveAwsLibraryRoute(path).unknown, true, path);
    assert.equal(resolveAwsLibraryRoute(path).challenge, undefined, path);
  }
  assert.equal(resolveAwsLibraryRoute(challengeCatalogPath).challenge, "");
});

test("QA-138-01: o validador rejeita paletteOrder e scenarioRequirements com ID inexistente", () => {
  const palette = { ...modelDefinition, layout: { ...modelDefinition.layout, paletteOrder: ["inexistente"] } };
  assert.match(validateChallengeDefinition(palette, context).join("\n"), /paletteOrder/);
  const scenario = { ...modelDefinition, scenarioRequirements: ["inexistente"] };
  assert.match(validateChallengeDefinition(scenario, context).join("\n"), /scenarioRequirements/);
  assert.deepEqual(validateChallengeDefinition({ ...modelDefinition, scenarioRequirements: Object.keys(modelDefinition.requirements) }, context), []);
});

test("QA-138-02: o registro valida o resumo do catálogo e as definições editoriais", () => {
  const registryErrors = (summaryPatch, definitionPatch = {}) => {
    const defs = new Map([[modelDefinition.id, { ...modelDefinition, ...definitionPatch }]]);
    return validateChallengeRegistry([{ ...modelSummary, ...summaryPatch }], defs, context).join("\n");
  };
  assert.equal(registryErrors({}), "");
  assert.match(registryErrors({ icon: ["services", "nao-existe"] }), /ícone/);
  assert.match(registryErrors({ secondaryTasks: ["9.9"] }), /secondaryTasks/);
  assert.match(registryErrors({ related: ["s:nao-existe"] }), /related/);
  for (const ref of ["x:classes-do-s3", "s:s3:sobra"]) assert.match(registryErrors({ related: [ref] }), /related/, ref);
  assert.match(registryErrors({}, { factsCheckedAt: "2026-06-31" }), /AAAA-MM-DD/);
  for (const url of ["https://example.com/x", "https://evil.com?a.aws.amazon.com/x", "https://aws.amazon.com.evil.com/x", "http://docs.aws.amazon.com/x", "https://u@docs.aws.amazon.com/x"]) {
    assert.match(registryErrors({}, { references: [["Fonte", url]] }), /URL oficial/, url);
  }
  assert.equal(registryErrors({}, { references: [["Fonte", "https://docs.aws.amazon.com/x"]] }), "");
});

test("QA-138-03: o filtro por tarefa inclui secundárias de outros domínios", () => {
  const ids = (filter) => lookup.filterChallenges(filter).map(({ id }) => id);
  assert.deepEqual(ids({ domainId: "tecnologia-servicos", task: "3.6" }), ["clf-armazenamento-custos", "clf-novo-a", "clf-novo-b"]);
  assert.deepEqual(ids({ domainId: "tecnologia-servicos", task: "3.6" }), lookup.challengesForTask("3.6").map(({ id }) => id));
  // O domínio do resumo continua o da tarefa principal.
  assert.deepEqual(ids({ domainId: "cobranca-suporte" }), ["clf-novo-a"]);
  assert.deepEqual(ids({ domainId: "tecnologia-servicos" }), ["clf-armazenamento-custos", "clf-integracao-aplicacoes", "clf-novo-b"]);
});

test("QA-138-02: data inexistente devolve diagnóstico sem lançar; dia 29/02 de ano bissexto é aceito", () => {
  const errorsFor = (factsCheckedAt) => validateChallengeDefinition({ ...modelDefinition, factsCheckedAt }, { today: "2026-12-11" });
  for (const date of ["2026-13-01", "2026-02-32", "2026-00-01", "2026-06-31"]) {
    let errors;
    assert.doesNotThrow(() => { errors = errorsFor(date); }, date);
    assert.match(errors.join("\n"), /factsCheckedAt deve ser uma data AAAA-MM-DD/, date);
  }
  assert.doesNotMatch(errorsFor("2024-02-29").join("\n"), /factsCheckedAt/);
  assert.match(errorsFor("2026-02-29").join("\n"), /AAAA-MM-DD/);
});

test("a participação local isola conta, certificação, ID e versão também para os desafios novos", async () => {
  const keys = new Map();
  const disk = { getItem: (key) => keys.get(key), setItem: (key, value) => keys.set(key, value) };
  const scope = { ownerId: "aluna.a", certification: "clf-c02", storage: disk, now: () => Date.parse("2026-12-11T12:00Z") };
  const definitions = [...challengeDefinitions.values()];
  const progress = createChallengeProgress(scope);
  for (const definition of definitions) assert.equal(await progress.record(definition, [`${definition.slots[0].id}:${definition.slots[0].requirements[0]}`]), true);
  assert.equal(new Set(keys.keys()).size, definitions.length, "uma chave por desafio");
  const other = createChallengeProgress({ ...scope, ownerId: "aluna.b" });
  const otherCertification = createChallengeProgress({ ...scope, certification: "outra" });
  const reopened = createChallengeProgress(scope);
  for (const definition of definitions) {
    assert.deepEqual(Object.keys(JSON.parse(keys.get(challengeProgressKey("aluna.a", "clf-c02", definition)))).sort(),
      ["attempts", "id", "lastValidatedAt", "metRequirements", "version"]);
    assert.equal(reopened.read(definition).id, definition.id);
    assert.equal(reopened.read({ ...definition, version: definition.version + 1 }), null, `${definition.id}: versão nova começa vazia`);
    assert.equal(other.read(definition), null, `${definition.id}: outra conta`);
    assert.equal(otherCertification.read(definition), null, `${definition.id}: outra certificação`);
    for (const sibling of definitions.filter(({ id }) => id !== definition.id)) {
      assert.notEqual(challengeProgressKey("aluna.a", "clf-c02", definition), challengeProgressKey("aluna.a", "clf-c02", sibling));
    }
  }
});

// Segunda onda: o aluno não perde o primeiro destino que já tinha na main d4d51ea6; um desafio novo só é o primeiro onde não havia nenhum.
test("o primeiro destino de cada referência e tarefa da main não muda com a segunda onda", async () => {
  const { firstDestinationsOnMain: main } = await import("./fixtures/aws-challenges/first-destinations-main.mjs");
  assert.ok(Object.keys(main.refs).length > 40);
  for (const [ref, id] of Object.entries(main.refs)) assert.equal(challengeForReference(ref).id, id, ref);
  for (const [task, id] of Object.entries(main.tasks)) assert.equal(challengeForTask(task).id, id, task);
  assert.equal(challengeForReference("s:cloudwatch").id, "clf-auditoria-governanca-conformidade");
  assert.equal(challengeForTask("1.1").id, "clf-economia-da-nuvem");
  assert.equal(challengeForTask("4.3").id, "clf-suporte-recursos");
  // A lista completa mantém a ordem do catálogo: os desafios novos continuam alcançáveis.
  assert.ok(challengesForReference("s:ec2").some(({ id }) => id === "clf-armazenamento-objetos-blocos-arquivos"));
});

// Terceira onda: o aluno não perde o primeiro destino que já tinha na main ed9faefb; um desafio novo só é o primeiro onde não havia nenhum.
test("o primeiro destino de cada referência e tarefa da main com 15 desafios não muda com a terceira onda", async () => {
  const { firstDestinationsOnMainWave2: main } = await import("./fixtures/aws-challenges/first-destinations-main-wave2.mjs");
  assert.ok(Object.keys(main.refs).length > 70);
  for (const [ref, id] of Object.entries(main.refs)) assert.equal(challengeForReference(ref).id, id, ref);
  for (const [task, id] of Object.entries(main.tasks)) assert.equal(challengeForTask(task).id, id, task);
  assert.equal(challengeForTask("3.1").id, "clf-implantacao-operacao");
  assert.equal(challengeForTask("3.7").id, "clf-dados-analytics-ia");
  assert.equal(challengeForReference("s:kms").id, "clf-criptografia-chaves-segredos");
});

test("O6 (#236): entre os desafios mais novos vale a ordem de publicação, não o ID, e nenhum primeiro destino da main muda", () => {
  const o6 = "clf-encontre-o-risco";
  assert.deepEqual(challengeNewerIds.slice(-(1 + wave5.length)), [o6, ...wave5]);
  assert.deepEqual([...challengeNewerIds].sort(), [...wave2, ...wave3, ...wave4, ...wave5].sort());
  const untilO6 = challengeCatalog.filter(({ id }) => !wave5.includes(id));
  const beforeO6 = createChallengeLookup(orderChallenges(untilO6.filter(({ id }) => id !== o6)));
  const atO6 = createChallengeLookup(orderChallenges(untilO6));
  const refs = new Set(untilO6.flatMap(({ related }) => related));
  const tasks = new Set(untilO6.flatMap(({ task, secondaryTasks }) => [task, ...secondaryTasks]));
  for (const ref of refs) assert.equal(atO6.challengeForReference(ref)?.id, beforeO6.challengeForReference(ref)?.id, ref);
  for (const task of tasks) assert.equal(atO6.challengeForTask(task)?.id, beforeO6.challengeForTask(task)?.id, task);
  // Com a V3, nenhum primeiro destino que já existia nos 22 desafios publicados muda.
  for (const ref of refs) assert.equal(challengeForReference(ref)?.id, atO6.challengeForReference(ref)?.id, ref);
  for (const task of tasks) assert.equal(challengeForTask(task)?.id, atO6.challengeForTask(task)?.id, task);
  // O ID da O6 vem antes do de pilares; a ordem de publicação a mantém depois.
  assert.equal(challengeForTask("1.2").id, "clf-pilares-well-architected");
  assert.equal(challengeForReference("f:well-architected").id, "clf-pilares-well-architected");
  // Sem desafio publicado, o mais novo na lista vence; um ID fora da lista fica por último.
  const entry = (id) => ({ ...modelSummary, id, related: ["s:ec2"] });
  const tie = createChallengeLookup(orderChallenges([entry("clf-a"), entry("clf-b"), entry("clf-c")]), new Set(), ["clf-c", "clf-b"]);
  assert.equal(tie.challengeForReference("s:ec2").id, "clf-c");
});
