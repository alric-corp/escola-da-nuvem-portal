import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengePath, createChallengeLookup } from "../frontend/aws-challenges-navigation.js";
import { createChallengeProgress } from "../frontend/aws-challenges-storage.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { matchingFlashcards } from "../frontend/aws-flashcards.js";
import { challengeCatalog, challengeSummary, orderChallenges } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeRegistry } from "../frontend/data/aws-challenges/contract.js";
import { businessApplications, businessApplicationsSummary } from "../frontend/data/aws-challenges/modules/business-applications.js";
import { developerTools, developerToolsSummary } from "../frontend/data/aws-challenges/modules/developer-tools.js";
import { endUserComputing, endUserComputingSummary } from "../frontend/data/aws-challenges/modules/end-user-computing.js";
import { frontendIot, frontendIotSummary } from "../frontend/data/aws-challenges/modules/frontend-iot.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

// Estações da #154 (tarefa 3.8). O V1 de Integração de aplicações continua o primeiro destino da tarefa e das suas fichas.
const v1 = "clf-integracao-aplicacoes";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-13",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Oráculos editoriais independentes. Cada coluna segue um ID de opção (a ordem de `options`), nunca a ordem visual da
// paleta. Célula vazia: a escolha atende; "Rn": o requisito que a escolha não atende.
const stations = [
  {
    definition: developerTools, summary: developerToolsSummary, id: "clf-ferramentas-do-desenvolvedor",
    icon: ["categories", "developer-tools"],
    columns: ["codebuild", "codepipeline", "x-ray", "cloudwatch", "cloudtrail"],
    matrix: {
      build:    ["",   "R1", "R1", "R1", "R1"],
      entrega:  ["R2", "",   "R2", "R2", "R2"],
      lentidao: ["R3", "R3", "",   "R3", "R3"],
    },
    solution: { build: "codebuild", entrega: "codepipeline", lentidao: "x-ray" },
  },
  {
    definition: businessApplications, summary: businessApplicationsSummary, id: "clf-aplicativos-de-negocios",
    icon: ["categories", "business"],
    columns: ["connect", "ses", "sns", "lex", "direct-connect"],
    matrix: {
      email:   ["R1", "",   "R1", "R1", "R1"],
      ligacao: ["",   "R2", "R2", "R2", "R2"],
      chat:    ["",   "R3", "R3", "R3", "R3"],
    },
    solution: { email: "ses", ligacao: "connect", chat: "connect" },
  },
  {
    definition: endUserComputing, summary: endUserComputingSummary, id: "clf-computacao-para-usuario-final",
    icon: ["categories", "end-user"],
    columns: ["workspaces", "workspaces-applications", "workspaces-secure-browser", "client-vpn", "ec2"],
    matrix: {
      desktop:   ["",   "R1", "R1", "R1", "R1"],
      programa:  ["R2", "",   "R2", "R2", "R2"],
      navegador: ["R3", "R3", "",   "R3", "R3"],
    },
    solution: { desktop: "workspaces", programa: "workspaces-applications", navegador: "workspaces-secure-browser" },
  },
  {
    definition: frontendIot, summary: frontendIotSummary, id: "clf-frontend-e-iot",
    icon: ["categories", "iot"],
    columns: ["amplify", "iot-core", "s3", "cloudfront", "kinesis"],
    matrix: {
      sensores: ["R1", "",   "R1", "R1", "R1"],
      painel:   ["",   "R2", "R2", "R2", "R2"],
    },
    solution: { sensores: "iot-core", painel: "amplify" },
  },
];

const placements = (solution) => new Map(Object.entries(solution));
const stepSlots = (steps) => steps.flatMap((step) => [...(step.slot ? [step.slot] : []), ...stepSlots(step.branches ?? [])]);

test("estações · contrato, registro isolado, ícones e um fluxo sem ramificações em cada uma", () => {
  assert.deepEqual(stations.map(({ id }) => id).sort(), [
    "clf-aplicativos-de-negocios", "clf-computacao-para-usuario-final", "clf-ferramentas-do-desenvolvedor", "clf-frontend-e-iot",
  ]);
  for (const { definition, summary, id, icon, columns, solution } of stations) {
    assert.equal(definition.id, id);
    assert.equal(summary.id, id);
    assert.equal(definition.version, 1);
    assert.equal(definition.task, "3.8");
    assert.deepEqual(definition.secondaryTasks, []);
    assert.equal(definition.domainId, "tecnologia-servicos");
    assert.ok(!definition.legacy, id);
    assert.deepEqual(definition.icon, icon);
    assert.deepEqual(validateChallengeDefinition(definition, context), [], id);
    assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), [], id);
    // Layout de diagrama: os cartões dizem "Escolher serviço" (os cartões do V1 dizem "classe"). Passos sem ramificações
    // mantêm a largura útil das posições a 320 px com texto a 200%.
    assert.equal(definition.layout.kind, "diagram", id);
    assert.ok(definition.layout.steps.every((step) => !step.branches), id);
    assert.deepEqual(stepSlots(definition.layout.steps), definition.slots.map((slot) => slot.id), id);
    assert.deepEqual(definition.scenarioRequirements, Object.keys(definition.requirements), id);
    assert.deepEqual(definition.slots.flatMap((slot) => slot.requirements), Object.keys(definition.requirements), id);
    assert.deepEqual(definition.options.map((option) => option.id), columns, id);
    assert.deepEqual([...definition.layout.paletteOrder].sort(), [...columns].sort(), id);
    assert.equal(new Set(definition.options.map(({ name }) => name)).size, columns.length, id);
    // A paleta não repete a ordem das respostas.
    const answers = [...new Set(definition.slots.map((slot) => solution[slot.id]))];
    assert.notDeepEqual(definition.layout.paletteOrder.filter((option) => answers.includes(option)), answers, id);
  }
});

test("estações · as 55 escolhas têm retorno próprio e só a do oráculo atende cada posição", () => {
  let cells = 0;
  for (const { definition, id, columns, matrix, solution } of stations) {
    assert.deepEqual(challengeMatrix(definition), matrix, id);
    assert.deepEqual(challengeSolutions(definition), Object.fromEntries(Object.entries(solution).map(([slot, option]) => [slot, [option]])), id);
    const details = new Set();
    for (const slot of definition.slots) {
      for (const option of definition.options) {
        const { ok, rows, failures } = evaluateChallengeChoice(definition, slot, option);
        const expected = matrix[slot.id][columns.indexOf(option.id)];
        assert.equal(rows.length, 1, `${id} ${slot.id}/${option.id}`);
        assert.equal(ok, !expected, `${id} ${slot.id}/${option.id}`);
        assert.deepEqual(failures, expected ? [expected] : [], `${id} ${slot.id}/${option.id}`);
        assert.match(rows[0].detail, /\S/, `${id} ${slot.id}/${option.id}`);
        details.add(rows[0].detail);
        cells += 1;
      }
    }
    assert.equal(details.size, definition.slots.length * definition.options.length, id);
  }
  assert.equal(cells, 55);
});

test("estações · solução completa, posição vazia e troca entre posições vizinhas", () => {
  const swaps = {
    "clf-ferramentas-do-desenvolvedor": [["entrega", { from: "build", option: "codebuild" }, ["R1", "R2"]]],
    "clf-aplicativos-de-negocios": [["email", { option: "sns" }, ["R1"]], ["chat", { option: "lex" }, ["R3"]]],
    "clf-computacao-para-usuario-final": [["programa", { from: "desktop", option: "workspaces" }, ["R1", "R2"]],
      ["navegador", { option: "workspaces-applications" }, ["R3"]]],
    "clf-frontend-e-iot": [["painel", { from: "sensores", option: "iot-core" }, ["R1", "R2"]]],
  };
  for (const { definition, id, solution } of stations) {
    const complete = placements(solution);
    const result = validateChallenge(definition, complete);
    assert.equal(result.complete, true, id);
    assert.deepEqual(result.metRequirements, definition.slots.map((slot) => `${slot.id}:${slot.requirements[0]}`), id);
    for (const slot of definition.slots) {
      const missing = validateChallenge(definition, placeChallengeOption(complete, slot.id, null));
      assert.equal(missing.complete, false, `${id} ${slot.id}`);
      assert.equal(missing.metRequirements.length, definition.slots.length - 1, `${id} ${slot.id}`);
      const empty = missing.slots.find((row) => row.slot.id === slot.id);
      assert.equal(empty.option, undefined);
      assert.equal(empty.rows[0].detail, "");
    }
    for (const [destination, selection, failures] of swaps[id]) {
      const changed = placeChallengeOption(complete, destination, selection);
      const failed = validateChallenge(definition, changed);
      assert.equal(failed.complete, false, `${id} ${destination}`);
      assert.deepEqual(failed.slots.flatMap((row) => row.failures), failures, `${id} ${destination}`);
      assert.equal(validateChallenge(definition, placements(solution)).complete, true, id);
    }
    assert.deepEqual(complete, placements(solution), id);
  }
});

test("atendimento · a mesma central atende ligação e chat; o e-mail do pedido é outro serviço", () => {
  const { definition, solution } = stations.find(({ id }) => id === "clf-aplicativos-de-negocios");
  const start = placeChallengeOption(new Map(), "ligacao", { option: "connect" });
  const both = placeChallengeOption(start, "chat", { option: "connect" });
  assert.deepEqual([...both.values()], ["connect", "connect"]);
  assert.equal(placeChallengeOption(both, "chat", { option: "connect" }), both);
  const result = validateChallenge(definition, placeChallengeOption(both, "email", { option: "ses" }));
  assert.equal(result.complete, true);
  assert.deepEqual(result.metRequirements, ["email:R1", "ligacao:R2", "chat:R3"]);
  assert.deepEqual(Object.fromEntries(placements(solution)), { email: "ses", ligacao: "connect", chat: "connect" });
  const sns = validateChallenge(definition, placeChallengeOption(placements(solution), "email", { option: "sns" }));
  assert.match(sns.slots[0].rows[0].detail, /confirmar a assinatura/);
});

// Lição da revisão da primeira onda (#138): premissas visíveis durante um exame ativo não antecipam a escolha. Só o retorno
// depois de validar associa nomes, equivalências e disponibilidade.
const optionNames = /\b(CodeBuild|CodePipeline|X-Ray|CloudWatch|CloudTrail|Connect|SES|SNS|Lex|WorkSpaces|AppStream|Secure Browser|Client VPN|VPN|EC2|Amplify|IoT Core|S3|CloudFront|Kinesis)\b/;
test("estações · cenário, premissas, requisitos, posições e dicas não nomeiam os serviços da paleta", () => {
  for (const { definition, id } of stations) {
    const { layout } = definition;
    const visible = [
      definition.title, definition.description, definition.taskDescription, definition.scenario,
      ...definition.assumptions.flat(), ...Object.values(definition.requirements).map(({ text }) => text),
      ...definition.slots.flatMap(({ title, description }) => [title, description]),
      layout.title, layout.diagramLabel, layout.paletteTitle,
      ...layout.steps.flatMap(({ title, description }) => [title ?? "", description ?? ""]),
      ...definition.hints,
    ];
    for (const text of visible) assert.doesNotMatch(text, optionNames, `${id}: ${text}`);
  }
});

test("estações · nomes vigentes, disponibilidade e manutenção conferidos em 13/12/2026 e explicados no retorno", () => {
  for (const { definition, id } of stations) {
    assert.equal(definition.factsCheckedAt, "2026-12-13", id);
    assert.ok(definition.references.some(([, url]) => url.endsWith("/cloud-practitioner-02/cloud-practitioner-02-domain3.html")), id);
    for (const [, url] of definition.references) assert.match(new URL(url).hostname, /^(docs\.)?aws\.amazon\.com$/, `${id}: ${url}`);
  }
  const notes = (definition) => [...definition.explanations, ...definition.advanced.items].map(([title, text]) => `${title} ${text}`).join("\n");
  // Trabalho remoto: o guia ainda cita AppStream 2.0 e o Secure Browser fechou para novos clientes em 29/10/2026.
  const euc = endUserComputing;
  assert.match(euc.options.find(({ id }) => id === "workspaces-applications").name, /\(AppStream 2\.0\)$/);
  assert.ok(euc.assumptions.some(([, text]) => /disponíveis na conta da loja/.test(text)));
  assert.match(notes(euc), /29\/10\/2026/);
  assert.match(notes(euc), /imagem do Chrome/);
  // Os dois serviços usam o ícone da categoria porque o catálogo do portal não tem ícone próprio para eles.
  for (const id of ["workspaces-applications", "workspaces-secure-browser"]) {
    assert.deepEqual(euc.options.find((option) => option.id === id).icon, ["categories", "end-user"]);
  }
  assert.deepEqual(Object.keys(awsIconCatalog.services).filter((slug) => /appstream|workspaces-/.test(slug)), []);
  // Ferramentas: só os SDKs e o daemon do X-Ray estão em manutenção; o mapa de rastreamento também aparece no CloudWatch.
  assert.match(notes(developerTools), /25\/02\/2026.*OpenTelemetry/s);
  assert.match(developerTools.requirements.R3.explain({ id: "cloudwatch" }), /mapa do X-Ray/);
  assert.match(developerTools.requirements.R1.explain({ id: "codepipeline" }), /Commands/);
  // Atendimento: o guia cita Amazon Connect; o produto da central é o Amazon Connect Customer.
  assert.match(notes(businessApplications), /Amazon Connect Customer/);
  assert.equal(businessApplications.options.find(({ id }) => id === "connect").name, "Amazon Connect Customer");
});

test("estações · tarefa 3.8 e vínculos canônicos preservam a precedência do V1", () => {
  const summaries = stations.map(({ summary }) => summary);
  const pending = summaries.filter((summary) => {
    const registered = challengeSummary(summary.id);
    if (registered) assert.deepEqual(registered, summary);
    return !registered;
  });
  const lookup = createChallengeLookup(orderChallenges([...challengeCatalog, ...pending]));
  assert.equal(lookup.challengeForTask("3.8").id, v1);
  const ids = stations.map(({ id }) => id);
  assert.deepEqual(lookup.filterChallenges({ task: "3.8" }).map((entry) => entry.id).filter((id) => [v1, ...ids].includes(id)),
    [v1, ...[...ids].sort()]);
  for (const ref of challengeSummary(v1).related) assert.equal(lookup.challengeForReference(ref).id, v1, ref);
  const { cards } = buildFlashcards();
  for (const { definition, id, solution } of stations) {
    assert.equal(challengePath(id), `clf-c02/desafios/${id}`);
    // Vínculos: os serviços que respondem às posições e o fundamento canônico da 3.8. Um vínculo mais amplo, como o
    // comparador de monitoramento, faria a estação virar o desafio de um tópico de recuperação que ela não cobre.
    const answers = [...new Set(Object.values(solution))].map((option) => `s:${option}`);
    assert.deepEqual([...definition.related].sort(), [...answers, "f:servicos-por-caso-de-uso"].sort(), id);
    for (const ref of definition.related) {
      assert.ok(context.resolveRelated(ref), `${id} ${ref}`);
      assert.ok(lookup.challengesForReference(ref).some((entry) => entry.id === id), `${id} ${ref}`);
      assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, `${id} ${ref}`);
    }
  }
});

test("estações · participação em memória fica isolada por conta, estação e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("equipes-a");
  for (const { definition, solution } of stations) {
    const { metRequirements } = validateChallenge(definition, placements(solution));
    assert.equal(await first.record(definition, metRequirements), false);
    assert.deepEqual(first.read(definition).metRequirements, metRequirements);
    assert.equal(first.read({ ...definition, version: 2 }), null);
    assert.equal(open("equipes-b").read(definition), null);
  }
  assert.equal(first.read(challengeSummary(v1)), null);
});
