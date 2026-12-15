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
import { teamStations as definition, teamStationsSummary as summary } from "../frontend/data/aws-challenges/modules/team-stations.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

// Desafio da #154 (tarefa 3.8): um ID, quatro estações. Rascunho original e pares da Claude Code OP 4. O V1 de Integração de
// aplicações continua o primeiro destino da tarefa e das suas fichas.
const v1 = "clf-integracao-aplicacoes";
const id = "clf-ferramentas-da-equipe";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-14",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Oráculo editorial independente do módulo. Cada estação traz as cinco opções que disputam as suas posições (a ordem de
// `columns`), nunca a ordem visual da paleta. Célula vazia: a escolha atende; "Rn": o requisito que ela não atende.
const stations = [
  {
    name: "entrega", columns: ["codebuild", "codepipeline", "x-ray", "cloudwatch", "cloudtrail"],
    matrix: {
      build:    ["",   "R1", "R1", "R1", "R1"],
      entrega:  ["R2", "",   "R2", "R2", "R2"],
      lentidao: ["R3", "R3", "",   "R3", "R3"],
    },
    solution: { build: "codebuild", entrega: "codepipeline", lentidao: "x-ray" },
  },
  {
    name: "atendimento", columns: ["connect", "ses", "sns", "lex", "direct-connect"],
    matrix: {
      email:   ["R4", "",   "R4", "R4", "R4"],
      ligacao: ["",   "R5", "R5", "R5", "R5"],
      chat:    ["",   "R6", "R6", "R6", "R6"],
    },
    solution: { email: "ses", ligacao: "connect", chat: "connect" },
  },
  {
    name: "acesso remoto", columns: ["workspaces", "workspaces-applications", "workspaces-secure-browser", "client-vpn", "ec2"],
    matrix: {
      desktop:   ["",   "R7", "R7", "R7", "R7"],
      programa:  ["R8", "",   "R8", "R8", "R8"],
      navegador: ["R9", "R9", "",   "R9", "R9"],
    },
    solution: { desktop: "workspaces", programa: "workspaces-applications", navegador: "workspaces-secure-browser" },
  },
  {
    name: "sensores e painel", columns: ["amplify", "iot-core", "s3", "cloudfront", "kinesis"],
    matrix: {
      sensores: ["R10", "",    "R10", "R10", "R10"],
      painel:   ["",    "R11", "R11", "R11", "R11"],
    },
    solution: { sensores: "iot-core", painel: "amplify" },
  },
];

const solution = Object.assign({}, ...stations.map((station) => station.solution));
const requirementOf = { build: "R1", entrega: "R2", lentidao: "R3", email: "R4", ligacao: "R5", chat: "R6", desktop: "R7", programa: "R8", navegador: "R9", sensores: "R10", painel: "R11" };
const slotIds = Object.keys(requirementOf);
const allOptions = stations.flatMap((station) => station.columns);
const stationOf = (slot) => stations.find((station) => slot in station.matrix);
// Matriz esperada de 11 posições × 20 opções: a célula da própria estação vem da tabela acima; uma opção de outra estação
// nunca atende a posição (falha no requisito dela).
const expected = (slot, option) => {
  const station = stationOf(slot);
  return station.columns.includes(option) ? station.matrix[slot][station.columns.indexOf(option)] : requirementOf[slot];
};
const oracleMatrix = Object.fromEntries(slotIds.map((slot) => [slot, allOptions.map((option) => expected(slot, option))]));
const placements = (answers) => new Map(Object.entries(answers));
const allSteps = (steps) => steps.flatMap((step) => [step, ...allSteps(step.branches ?? [])]);
const stepSlots = (steps) => steps.flatMap((step) => [...(step.slot ? [step.slot] : []), ...stepSlots(step.branches ?? [])]);

test("desafio · um ID, contrato, registro isolado, ícone e quatro estações no mesmo fluxo", () => {
  assert.equal(definition.id, id);
  assert.equal(summary.id, id);
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "3.8");
  assert.deepEqual(definition.secondaryTasks, []);
  assert.equal(definition.domainId, "tecnologia-servicos");
  assert.ok(!definition.legacy);
  assert.deepEqual(definition.icon, ["categories", "developer-tools"]);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  // Uma só raiz: o diagrama não vira 15 colunas lado a lado (50 px a 1440 px) nem liga uma equipe à seguinte com setas.
  assert.equal(definition.layout.steps.length, 1);
  assert.equal(definition.layout.steps[0].slot, undefined);
  assert.deepEqual(stepSlots(definition.layout.steps), slotIds);
  assert.deepEqual(definition.slots.map((slot) => slot.id), slotIds);
  assert.deepEqual(definition.slots.flatMap((slot) => slot.requirements), Object.values(requirementOf));
  assert.deepEqual(definition.scenarioRequirements, Object.keys(definition.requirements));
  assert.equal(new Set(definition.slots.map((slot) => slot.title)).size, 11);
  // Um só nível de recuo: a raiz tem um ramo fixo por estação, seguido das posições dela, na ordem das estações.
  const branches = definition.layout.steps[0].branches;
  assert.ok(branches.every((step) => !step.branches));
  assert.deepEqual(branches.filter((step) => !step.slot).map((step) => step.title.replace(/ ·.*/, "")), ["Estação 1", "Estação 2", "Estação 3", "Estação 4"]);
  assert.deepEqual(branches.map((step) => step.slot ?? step.title.replace(/ ·.*/, "")),
    stations.flatMap((station, index) => [`Estação ${index + 1}`, ...Object.keys(station.matrix)]));
  assert.deepEqual(definition.options.map((option) => option.id).sort(), [...allOptions].sort());
  assert.equal(new Set(definition.options.map(({ name }) => name)).size, 20);
  assert.deepEqual([...definition.layout.paletteOrder].sort(), [...allOptions].sort());
  // A paleta não repete a ordem das respostas nem agrupa as opções por estação.
  const answers = [...new Set(slotIds.map((slot) => solution[slot]))];
  assert.notDeepEqual(definition.layout.paletteOrder.filter((option) => answers.includes(option)), answers);
  assert.notDeepEqual(definition.layout.paletteOrder, allOptions);
  assert.ok(new Set(definition.layout.paletteOrder.slice(0, 5).map((option) => stations.findIndex((s) => s.columns.includes(option)))).size > 1);
});

test("desafio · as 55 escolhas das estações e as 165 de outras estações têm retorno próprio; só o oráculo atende", () => {
  assert.deepEqual(challengeMatrix(definition), Object.fromEntries(slotIds.map((slot) => [slot, definition.options.map((option) => expected(slot, option.id))])));
  assert.deepEqual(challengeSolutions(definition), Object.fromEntries(slotIds.map((slot) => [slot, [solution[slot]]])));
  const details = new Set();
  let own = 0;
  let other = 0;
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { ok, rows, failures } = evaluateChallengeChoice(definition, slot, option);
      const wanted = expected(slot.id, option.id);
      assert.equal(rows.length, 1, `${slot.id}/${option.id}`);
      assert.equal(ok, !wanted, `${slot.id}/${option.id}`);
      assert.deepEqual(failures, wanted ? [wanted] : [], `${slot.id}/${option.id}`);
      assert.match(rows[0].detail, /\S/, `${slot.id}/${option.id}`);
      // Fora da estação, o retorno geral cita o serviço escolhido e diz o que a posição pedia.
      if (!stationOf(slot.id).columns.includes(option.id)) assert.match(rows[0].detail, /A necessidade desta posição é outra: /, `${slot.id}/${option.id}`);
      details.add(rows[0].detail);
      if (stationOf(slot.id).columns.includes(option.id)) own += 1; else other += 1;
    }
  }
  assert.equal(own, 55);
  assert.equal(other, 165);
  assert.equal(details.size, 220);
});

test("desafio · em cada posição da estação só a opção do oráculo atende", () => {
  for (const station of stations) {
    for (const [slot, row] of Object.entries(station.matrix)) {
      assert.deepEqual(station.columns.filter((_, index) => !row[index]), [station.solution[slot]], slot);
    }
  }
  assert.deepEqual(oracleMatrix.chat, allOptions.map((option) => (option === "connect" ? "" : "R6")));
});

test("desafio · solução completa, posição vazia e troca entre posições", () => {
  const complete = placements(solution);
  const result = validateChallenge(definition, complete);
  assert.equal(result.complete, true);
  assert.deepEqual(result.metRequirements, slotIds.map((slot) => `${slot}:${requirementOf[slot]}`));
  for (const slot of definition.slots) {
    const missing = validateChallenge(definition, placeChallengeOption(complete, slot.id, null));
    assert.equal(missing.complete, false, slot.id);
    assert.equal(missing.metRequirements.length, 10, slot.id);
    const empty = missing.slots.find((row) => row.slot.id === slot.id);
    assert.equal(empty.option, undefined);
    assert.equal(empty.rows[0].detail, "");
  }
  const swaps = [
    ["entrega", { from: "build", option: "codebuild" }, ["R1", "R2"]],
    ["programa", { from: "desktop", option: "workspaces" }, ["R7", "R8"]],
    ["painel", { from: "sensores", option: "iot-core" }, ["R10", "R11"]],
    // Uma opção de outra estação nunca atende a posição.
    ["email", { option: "amplify" }, ["R4"]],
    ["lentidao", { option: "connect" }, ["R3"]],
    ["navegador", { option: "iot-core" }, ["R9"]],
  ];
  for (const [destination, selection, failures] of swaps) {
    const failed = validateChallenge(definition, placeChallengeOption(complete, destination, selection));
    assert.equal(failed.complete, false, destination);
    assert.deepEqual(failed.slots.flatMap((row) => row.failures), failures, destination);
  }
  assert.deepEqual(complete, placements(solution));
});

test("atendimento · a mesma central atende ligação e chat; o e-mail do pedido é outro serviço", () => {
  const start = placeChallengeOption(new Map(), "ligacao", { option: "connect" });
  const both = placeChallengeOption(start, "chat", { option: "connect" });
  assert.deepEqual([...both.values()], ["connect", "connect"]);
  assert.equal(placeChallengeOption(both, "chat", { option: "connect" }), both);
  const result = validateChallenge(definition, placeChallengeOption(both, "email", { option: "ses" }));
  const stationTwo = result.slots.filter(({ slot }) => ["email", "ligacao", "chat"].includes(slot.id));
  assert.deepEqual(stationTwo.map((row) => row.ok), [true, true, true]);
  const sns = validateChallenge(definition, placeChallengeOption(placements(solution), "email", { option: "sns" }));
  assert.match(sns.slots.find(({ slot }) => slot.id === "email").rows[0].detail, /confirmar a assinatura/);
});

// O teste precisa falhar quando o gabarito muda: cada mutação abaixo altera uma capacidade, um critério ou uma opção e a
// comparação com o oráculo tem de detectá-la.
test("desafio · mutações no gabarito são detectadas pelo oráculo", () => {
  const same = (candidate) => JSON.stringify(challengeMatrix(candidate)) === JSON.stringify(oracleMatrix) &&
    JSON.stringify(challengeSolutions(candidate)) === JSON.stringify(Object.fromEntries(slotIds.map((slot) => [slot, [solution[slot]]])));
  assert.equal(same(definition), true);
  let mutants = 0;
  // 1. Inverter qualquer uma das 220 capacidades de uma opção.
  const features = Object.keys(definition.options[0].facts).filter((key) => !["id", "does"].includes(key));
  assert.equal(features.length, 11);
  for (const option of definition.options) {
    for (const feature of features) {
      const options = definition.options.map((item) => (item === option ? { ...item, facts: { ...item.facts, [feature]: !item.facts[feature] } } : item));
      assert.equal(same({ ...definition, options }), false, `${option.id}/${feature}`);
      mutants += 1;
    }
  }
  // 2. Trocar a capacidade que decide um requisito, ou o valor esperado dele.
  for (const [key, requirement] of Object.entries(definition.requirements)) {
    const [[feature]] = requirement.checks;
    const other = features.find((candidate) => candidate !== feature);
    assert.equal(same({ ...definition, requirements: { ...definition.requirements, [key]: { ...requirement, checks: [[other, "eq", true]] } } }), false, key);
    assert.equal(same({ ...definition, requirements: { ...definition.requirements, [key]: { ...requirement, checks: [[feature, "eq", false]] } } }), false, key);
    mutants += 2;
  }
  // 3. Ligar uma posição a outro requisito.
  for (const [index, slot] of definition.slots.entries()) {
    const wrong = definition.slots[(index + 1) % definition.slots.length].requirements;
    const slots = definition.slots.map((item) => (item === slot ? { ...item, requirements: wrong } : item));
    assert.equal(same({ ...definition, slots }), false, slot.id);
    mutants += 1;
  }
  assert.equal(mutants, 220 + 22 + 11);
});

// Lição da revisão da primeira onda (#138): premissas visíveis durante um exame ativo não antecipam a escolha. Só o retorno
// depois de validar associa nomes, equivalências e disponibilidade.
const optionNames = /\b(CodeBuild|CodePipeline|X-Ray|CloudWatch|CloudTrail|Connect|SES|SNS|Lex|WorkSpaces|AppStream|Secure Browser|Client VPN|VPN|EC2|Amplify|IoT Core|S3|CloudFront|Kinesis)\b/;
test("desafio · cenário, premissas, requisitos, posições, passos e dicas não nomeiam os serviços da paleta", () => {
  const { layout } = definition;
  const visible = [
    definition.title, definition.description, definition.taskDescription, definition.scenario,
    ...definition.assumptions.flat(), ...Object.values(definition.requirements).map(({ text }) => text),
    ...definition.slots.flatMap(({ title, description }) => [title, description]),
    layout.title, layout.diagramLabel, layout.paletteTitle,
    ...allSteps(layout.steps).flatMap(({ title, description }) => [title ?? "", description ?? ""]),
    ...definition.hints,
  ];
  for (const text of visible) assert.doesNotMatch(text, optionNames, text);
});

test("desafio · nomes vigentes, disponibilidade e manutenção conferidos em 14/12/2026 e explicados no retorno", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-14");
  assert.ok(definition.references.some(([, url]) => url.endsWith("/cloud-practitioner-02/cloud-practitioner-02-domain3.html")));
  for (const [, url] of definition.references) assert.match(new URL(url).hostname, /^(docs\.)?aws\.amazon\.com$/, url);
  assert.equal(new Set(definition.references.map(([, url]) => url)).size, definition.references.length);
  const notes = [...definition.explanations, ...definition.advanced.items].map(([title, text]) => `${title} ${text}`).join("\n");
  const name = (option) => definition.options.find(({ id: optionId }) => optionId === option).name;
  // Trabalho remoto: o guia ainda cita AppStream 2.0 e o Secure Browser fechou para novos clientes em 29/10/2026.
  assert.match(name("workspaces-applications"), /\(AppStream 2\.0\)$/);
  assert.ok(definition.assumptions.some(([, text]) => /disponíveis na conta da loja/.test(text)));
  assert.match(notes, /29\/10\/2026/);
  assert.match(notes, /imagem do Chrome/);
  // Os dois serviços usam o ícone da categoria porque o catálogo do portal não tem ícone próprio para eles.
  for (const option of ["workspaces-applications", "workspaces-secure-browser"]) {
    assert.deepEqual(definition.options.find(({ id: optionId }) => optionId === option).icon, ["categories", "end-user"]);
  }
  assert.deepEqual(Object.keys(awsIconCatalog.services).filter((slug) => /appstream|workspaces-/.test(slug)), []);
  // Ferramentas: só os SDKs e o daemon do X-Ray estão em manutenção; o mapa de rastreamento também aparece no CloudWatch.
  assert.match(notes, /25\/02\/2026.*OpenTelemetry/s);
  const detail = (requirement, option) => definition.requirements[requirement].explain(definition.options.find(({ id: optionId }) => optionId === option).facts);
  assert.match(detail("R3", "cloudwatch"), /mapa do X-Ray/);
  assert.match(detail("R1", "codepipeline"), /Commands/);
  // Atendimento: o guia cita Amazon Connect; o produto da central é o Amazon Connect Customer.
  assert.match(notes, /Amazon Connect Customer/);
  assert.equal(name("connect"), "Amazon Connect Customer");
});

test("desafio · tarefa 3.8 e vínculos canônicos preservam a precedência do V1", () => {
  const registered = challengeSummary(id);
  if (registered) assert.deepEqual(registered, summary);
  const lookup = createChallengeLookup(orderChallenges(registered ? challengeCatalog : [...challengeCatalog, summary]));
  assert.equal(lookup.challengeForTask("3.8").id, v1);
  assert.deepEqual(lookup.filterChallenges({ task: "3.8" }).map((entry) => entry.id).filter((entryId) => [v1, id].includes(entryId)), [v1, id]);
  for (const ref of challengeSummary(v1).related) assert.equal(lookup.challengeForReference(ref).id, v1, ref);
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);
  const { cards } = buildFlashcards();
  // Vínculos: os serviços que respondem às posições e o fundamento canônico da 3.8. Um vínculo mais amplo, como o
  // comparador de monitoramento, faria o desafio virar o destino de um tópico de recuperação que ele não cobre.
  const answers = [...new Set(Object.values(solution))].map((option) => `s:${option}`);
  assert.deepEqual([...definition.related].sort(), [...answers, "f:servicos-por-caso-de-uso"].sort());
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(lookup.challengesForReference(ref).some((entry) => entry.id === id), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, ref);
  }
});

test("desafio · participação em memória fica isolada por conta e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("equipes-a");
  const { metRequirements } = validateChallenge(definition, placements(solution));
  assert.equal(metRequirements.length, 11);
  assert.equal(await first.record(definition, metRequirements), false);
  assert.deepEqual(first.read(definition).metRequirements, metRequirements);
  assert.equal(first.read({ ...definition, version: 2 }), null);
  assert.equal(open("equipes-b").read(definition), null);
  assert.equal(first.read(challengeSummary(v1)), null);
});

// Delta do FAIL de 672cca3d (Codex OP 1 e OP 5): R1 só admite o serviço de build, R3 e R8 dizem o que o serviço faz e o que
// depende de configuração.
test("R1 · o build independente de pipeline separa o CodeBuild da ação Commands do CodePipeline", () => {
  assert.match(definition.requirements.R1.text, /se executa por si/);
  assert.match(definition.requirements.R1.text, /sem depender de uma pipeline/);
  const pipeline = evaluateChallengeChoice(definition, definition.slots.find(({ id: slot }) => slot === "build"), definition.options.find(({ id: option }) => option === "codepipeline"));
  assert.equal(pipeline.ok, false);
  assert.deepEqual(pipeline.failures, ["R1"]);
  assert.match(pipeline.rows[0].detail, /Commands/);
  assert.match(pipeline.rows[0].detail, /só dentro de uma pipeline/);
  // O único serviço que atende R1 é o de build; a solução completa com o CodePipeline no lugar dele não fecha.
  assert.deepEqual(challengeSolutions(definition).build, ["codebuild"]);
  const result = validateChallenge(definition, placeChallengeOption(placements(solution), "build", { option: "codepipeline" }));
  assert.equal(result.complete, false);
  assert.deepEqual(result.slots.flatMap((row) => row.failures), ["R1"]);
});

test("R3 e R8 · traços coletados com amostragem e controles de dados do aparelho dependem de configuração", () => {
  assert.match(definition.requirements.R3.text, /rastreamento distribuído que recebe e analisa os traços das requisições instrumentadas/);
  assert.match(definition.requirements.R3.text, /compra coletada/);
  const detail = (requirement, option) => definition.requirements[requirement].explain(definition.options.find(({ id: optionId }) => optionId === option).facts);
  assert.match(detail("R3", "x-ray"), /amostragem/);
  assert.match(detail("R3", "cloudwatch"), /mapa do X-Ray/);
  assert.match(definition.requirements.R8.text, /rodar na AWS/);
  assert.match(detail("R8", "workspaces-applications"), /controles que a equipe configura na pilha/);
  assert.doesNotMatch(detail("R8", "workspaces-applications"), /dados não ficam no aparelho/);
});

// Delta do FAIL de ebfcd6a3 (Codex OP 1 e OP 5): sem segundo nível de recuo e sem alternativa válida recusada em R3.
test("layout · só um nível de ramos, para o botão de escolha caber a 390 px com texto a 200%", () => {
  const depth = (steps) => Math.max(0, ...steps.map((step) => (step.branches ? 1 + depth(step.branches) : 0)));
  assert.equal(depth(definition.layout.steps), 1);
});

test("R3 · a busca de transações do CloudWatch só serve se a premissa a admitir; aqui o monitoramento fica com métricas, logs e alarmes", () => {
  assert.match(definition.requirements.R3.text, /serviço de rastreamento distribuído/);
  assert.match(definition.requirements.R3.text, /monitoramento da loja fica só com métricas, logs e alarmes/);
  assert.ok(definition.assumptions.some(([, text]) => /busca de transações dele não está ativada/.test(text)));
  const rejected = definition.requirements.R3.explain(definition.options.find(({ id: optionId }) => optionId === "cloudwatch").facts);
  assert.match(rejected, /Transaction Search/);
  assert.match(rejected, /só para métricas, logs e alarmes/);
  assert.deepEqual(challengeSolutions(definition).lentidao, ["x-ray"]);
  assert.deepEqual(evaluateChallengeChoice(definition, definition.slots.find(({ id: slot }) => slot === "lentidao"), definition.options.find(({ id: optionId }) => optionId === "cloudwatch")).failures, ["R3"]);
});
