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
import {
  wellArchitected as review, wellArchitectedNearPillars as near, wellArchitectedSummary as summary,
} from "../frontend/data/aws-challenges/modules/well-architected.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const id = "clf-pilares-well-architected";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-13",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};
const fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");

// Nomes da documentação do AWS Well-Architected em português, na ordem oficial dos pilares.
const pillars = {
  "excelencia-operacional": "Excelência operacional",
  seguranca: "Segurança",
  confiabilidade: "Confiabilidade",
  "eficiencia-performance": "Eficiência de performance",
  "otimizacao-custos": "Otimização de custos",
  sustentabilidade: "Sustentabilidade",
};
const columns = Object.keys(pillars);

// Oráculo editorial da #140: pilar(es) mais ligado(s) à finalidade de cada recomendação. Colunas por ID, nunca pela paleta.
const matrix = {
  fotos:      ["R1", "R1", "R1", "",   "R1", "R1"],
  checkout:   ["R2", "R2", "",   "R2", "R2", "R2"],
  pedidos:    ["R3", "R3", "",   "R3", "R3", "R3"],
  clientes:   ["R4", "",   "R4", "R4", "R4", "R4"],
  publicacao: ["",   "R5", "R5", "R5", "R5", "R5"],
  catalogo:   ["R6", "R6", "R6", "R6", "",   ""],
  fatura:     ["R7", "R7", "R7", "R7", "",   "R7"],
  meta:       ["R8", "R8", "R8", "R8", "R8", ""],
};
const solution = new Map(Object.entries({
  fotos: "eficiencia-performance", checkout: "confiabilidade", pedidos: "confiabilidade", clientes: "seguranca",
  publicacao: "excelencia-operacional", catalogo: "otimizacao-custos", fatura: "otimizacao-custos", meta: "sustentabilidade",
}));

test("pilares · contrato, resumo e os seis pilares com os nomes oficiais", () => {
  assert.equal(review.id, id);
  assert.equal(review.version, 1);
  assert.equal(review.task, "1.2");
  assert.equal(review.domainId, "conceitos-da-nuvem");
  assert.deepEqual(review.secondaryTasks, []);
  assert.ok(!review.legacy);
  assert.deepEqual(validateChallengeDefinition(review, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, review]]), context), []);
  assert.equal(review.layout.kind, "cards");
  assert.deepEqual(review.options.map(({ id: option }) => option), columns);
  assert.deepEqual(review.options.map(({ name }) => name), Object.values(pillars));
  assert.deepEqual(review.layout.paletteOrder, columns);
  // Contrato V2: o substantivo da escolha é "pilar" na folha, na posição vazia e no nome acessível (sem o "classe" da V1).
  assert.equal(review.layout.choiceLabel, "Escolher pilar");
  assert.equal(review.layout.reuseNote, "Um pilar pode receber mais de uma recomendação.");
  assert.ok(review.options.every(({ icon }) => icon.join(":") === "services:well-architected-tool"));
  assert.equal(review.factsCheckedAt, "2026-12-13");
  assert.ok(review.references.every(([, url]) => url.startsWith("https://docs.aws.amazon.com/pt_br/")));
});

test("pilares · as 48 escolhas: matriz, retorno próprio e nome do pilar mais direto em cada retorno", () => {
  assert.deepEqual(challengeMatrix(review), matrix);
  assert.deepEqual(challengeSolutions(review).catalogo, ["otimizacao-custos", "sustentabilidade"]);
  const accepted = Object.values(challengeSolutions(review)).flat();
  for (const pillar of columns) assert.ok(accepted.includes(pillar), `${pillar} é a resposta de ao menos uma recomendação`);
  const explanations = new Set();
  for (const slot of review.slots) {
    const valid = challengeSolutions(review)[slot.id].map((pillar) => fold(pillars[pillar]));
    assert.deepEqual(Object.keys(slot.assessments), columns, slot.id);
    for (const option of review.options) {
      const { ok, rows, explanation } = evaluateChallengeChoice(review, slot, option);
      assert.equal(rows.length, 1);
      assert.equal(ok, !matrix[slot.id][columns.indexOf(option.id)]);
      assert.match(explanation, /\S/, `${slot.id}/${option.id}`);
      assert.ok(valid.some((name) => fold(explanation).includes(name)), `${slot.id}/${option.id} nomeia o pilar mais direto`);
      explanations.add(explanation);
    }
  }
  assert.equal(explanations.size, 48);
});

test("pilares · três pares próximos nos dois sentidos, sem tratar os pilares como excludentes", () => {
  const solutions = challengeSolutions(review);
  const pairs = [
    ["excelencia-operacional", "confiabilidade"],
    ["confiabilidade", "eficiencia-performance"],
    ["otimizacao-custos", "sustentabilidade"],
  ];
  for (const [first, second] of pairs) {
    for (const [answer, other] of [[first, second], [second, first]]) {
      const slot = review.slots.find(({ id: slotId }) => solutions[slotId].join() === answer && near[slotId] === other);
      assert.ok(slot, `${answer} tem uma recomendação que contrasta com ${other}`);
      const { ok, explanation } = evaluateChallengeChoice(review, slot, review.options.find(({ id: option }) => option === other));
      assert.equal(ok, false);
      assert.ok(fold(explanation).includes(fold(pillars[answer])), `${slot.id}: o retorno de ${other} explica ${answer}`);
    }
    assert.ok(review.explanations.some(([title]) => fold(title).includes(fold(pillars[first])) && fold(title).includes(fold(pillars[second]))),
      `explicação do par ${first} × ${second}`);
  }
  // Recomendação sem objetivo declarado: as duas leituras valem e cada retorno cita a outra.
  const dual = review.slots.find(({ id: slotId }) => solutions[slotId].length > 1);
  assert.equal(dual.id, "catalogo");
  for (const [answer, other] of [["otimizacao-custos", "sustentabilidade"], ["sustentabilidade", "otimizacao-custos"]]) {
    const { ok, explanation } = evaluateChallengeChoice(review, dual, review.options.find(({ id: option }) => option === answer));
    assert.equal(ok, true);
    assert.ok(fold(explanation).includes(fold(pillars[other])), `${answer} cita ${other}`);
  }
  assert.ok(review.explanations.some(([, text]) => /não se excluem/.test(text)));
  // R6 (parecer da Codex OP 5, 14/12): o desempenho adequado vem da meta medida, não da baixa utilização, e a escolha
  // entre custos e sustentabilidade depende do objetivo declarado.
  assert.match(dual.description, /dentro da meta de tempo de resposta/);
  assert.match(review.requirements.R6.text, /mantendo a meta de tempo de resposta/);
  const performance = evaluateChallengeChoice(review, dual, review.options.find(({ id: option }) => option === "eficiencia-performance"));
  assert.equal(performance.ok, false);
  assert.match(performance.explanation, /também faz parte de eficiência de performance/);
  assert.match(performance.explanation, /o uso baixo, sozinho, não diz nada sobre o tempo de resposta/);
  assert.doesNotMatch(performance.explanation, /performance já atende/);
  for (const answer of ["otimizacao-custos", "sustentabilidade"]) {
    assert.match(evaluateChallengeChoice(review, dual, review.options.find(({ id: option }) => option === answer)).explanation,
      /depende do objetivo declarado/);
  }
});

test("pilares · premissas neutras: o texto anterior à validação não nomeia nenhum pilar", () => {
  const before = [
    review.title, review.description, review.taskDescription, review.scenario, review.assumptionNote,
    review.layout.title, ...review.assumptions.flat(), ...review.hints,
    ...review.slots.flatMap(({ title, description }) => [title, description]),
    ...Object.values(review.requirements).map(({ text }) => text),
  ];
  for (const name of Object.values(pillars)) {
    for (const text of before) assert.ok(!fold(text).includes(fold(name)), `"${name}" antecipado em: ${text}`);
  }
});

test("pilares · solução completa, alternativa aceita, posição vazia e troca entre pares exige nova validação", () => {
  for (const catalogo of ["otimizacao-custos", "sustentabilidade"]) {
    const placements = placeChallengeOption(solution, "catalogo", { option: catalogo });
    const result = validateChallenge(review, placements);
    assert.equal(result.complete, true);
    assert.deepEqual(result.metRequirements, [
      "fotos:R1", "checkout:R2", "pedidos:R3", "clientes:R4", "publicacao:R5", "catalogo:R6", "fatura:R7", "meta:R8",
    ]);
    for (const [slot] of placements) {
      const missing = validateChallenge(review, placeChallengeOption(placements, slot, null));
      assert.equal(missing.complete, false);
      assert.equal(missing.metRequirements.length, 7);
      const empty = missing.slots.find(({ slot: row }) => row.id === slot);
      assert.equal(empty.option, undefined);
      assert.equal(empty.explanation, undefined);
    }
  }
  // Trocar o pilar das duas recomendações do par excelência operacional × confiabilidade falha nas duas.
  const swapped = placeChallengeOption(solution, "publicacao", { from: "pedidos", option: "confiabilidade" });
  assert.equal(swapped.get("pedidos"), "excelencia-operacional");
  const failed = validateChallenge(review, swapped);
  assert.deepEqual(failed.slots.flatMap(({ failures }) => failures), ["R3", "R5"]);
  const restored = placeChallengeOption(swapped, "pedidos", { from: "publicacao", option: "confiabilidade" });
  assert.equal(failed.complete, false);
  assert.equal(validateChallenge(review, restored).complete, true);
  assert.equal(solution.get("publicacao"), "excelencia-operacional");
});

test("pilares · tarefa 1.2, rota e vínculos com Fundamentos, fichas e Flashcards", () => {
  const registered = challengeSummary(id);
  if (registered) assert.deepEqual(registered, summary);
  const lookup = createChallengeLookup(orderChallenges(registered ? challengeCatalog : [...challengeCatalog, summary]));
  assert.ok(lookup.challengesForTask("1.2").some((entry) => entry.id === id));
  assert.ok(lookup.filterChallenges({ domainId: "conceitos-da-nuvem", task: "1.2" }).some((entry) => entry.id === id));
  assert.equal(challengePath(id), "clf-c02/desafios/" + id);
  assert.ok(review.related.includes("f:well-architected"));
  const { cards } = buildFlashcards();
  for (const ref of review.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(lookup.challengesForReference(ref).some((entry) => entry.id === id), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, ref);
  }
});

test("pilares · vínculos mínimos: na recuperação, só o tema Well-Architected passa a indicar este desafio", () => {
  assert.deepEqual(review.related, ["f:well-architected", "s:well-architected-tool"]);
  // Sem a O6 (#236), mais nova que este desafio: a medida é a main da terceira onda.
  const others = challengeCatalog.filter((entry) => entry.id !== id && entry.id !== "clf-encontre-o-risco");
  const before = createChallengeLookup(orderChallenges(others));
  const after = createChallengeLookup(orderChallenges([...others, summary]));
  // Mesma ordem do resolvedor de recuperação (#165): leitura, Flashcards e comparação.
  const first = (lookup, [read, compare, flash]) => [read.ref, flash.ref, compare.ref].filter(Boolean)
    .map((ref) => lookup.challengeForReference(ref)?.id).find(Boolean) ?? null;
  const changed = new Map();
  for (const topic of syntheticPlans.flatMap(({ topics }) => topics)) {
    const was = first(before, topic.steps), now = first(after, topic.steps);
    if (was !== now) changed.set(topic.topicId, [was, now]);
  }
  assert.deepEqual([...changed], [["well-architected", [null, id]]]);
});

test("pilares · participação em memória isolada por conta, desafio e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("revisao-a");
  const { metRequirements } = validateChallenge(review, solution);
  assert.equal(await first.record(review, metRequirements), false);
  assert.deepEqual(first.read(review).metRequirements, metRequirements);
  assert.equal(first.read(challengeSummary("clf-armazenamento-custos")), null);
  assert.equal(first.read({ ...review, version: 2 }), null);
  assert.equal(open("revisao-b").read(review), null);
});
