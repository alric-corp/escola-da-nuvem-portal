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
  challengeCatalog, challengeCatalogOrdered, challengeDomains, challengeSummary, challengeTaskDomainId, challengeTasks, orderChallenges,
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
  assert.deepEqual(challengeCatalogOrdered.map(({ id }) => id), [...v1.map(([id]) => id), ...wave1.sort()]);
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
  // Com o catálogo real (só V1) o resultado é o de antes.
  assert.equal(challengeForReference("s:sqs").id, "clf-integracao-aplicacoes");
  assert.equal(challengeForTask("3.6").id, "clf-armazenamento-custos");
  assert.deepEqual(challengesForReference("s:s3").map(({ id }) => id), ["clf-armazenamento-custos", "clf-responsabilidade-compartilhada"]);
  assert.deepEqual(challengesForTask("3.8").map(({ id }) => id), ["clf-integracao-aplicacoes"]);
  assert.equal(filterChallenges().length, 11);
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
