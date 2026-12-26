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
import { riskReview as definition, riskReviewSummary as summary } from "../frontend/data/aws-challenges/modules/risk-review.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

// Desafio da O6 (#236, tarefa 1.2): um ID, oito elementos de uma conta fictícia e seis escolhas ("Adequado" e cinco princípios).
// Implementado pelos critérios aprovados em #236/7721856480; o código do rascunho anterior não foi recuperado.
const id = "clf-encontre-o-risco";
const context = {
  iconCatalog: awsIconCatalog,
  today: "2026-12-14",
  resolveRelated(ref) {
    const [kind, slug] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(slug)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", slug]));
  },
};

// Oráculo editorial independente do módulo. Colunas na ordem de `definition.options`. Célula vazia: a escolha atende;
// "R1 R2": risco não apontado; "R2": princípio errado; "R3": alarme falso.
const columns = ["adequado", "ponto-unico", "sem-copia", "privilegio", "ociosa", "silenciosa"];
const oracle = {
  servidores: ["R1 R2", "", "R2", "R2", "R2", "R2"],
  banco:      ["R1 R2", "", "R2", "R2", "R2", "R2"],
  notas:      ["R1 R2", "R2", "", "R2", "R2", "R2"],
  backups:    ["", "R3", "R3", "R3", "R3", "R3"],
  funcao:     ["R1 R2", "R2", "R2", "", "R2", "R2"],
  acesso:     ["", "R3", "R3", "R3", "R3", "R3"],
  relatorios: ["R1 R2", "R2", "R2", "R2", "", "R2"],
  avisos:     ["R1 R2", "R2", "R2", "R2", "R2", ""],
};
const solution = { servidores: "ponto-unico", banco: "ponto-unico", notas: "sem-copia", backups: "adequado", funcao: "privilegio", acesso: "adequado", relatorios: "ociosa", avisos: "silenciosa" };
const slotIds = Object.keys(oracle);
const adequate = ["backups", "acesso"];
const placements = (answers) => new Map(Object.entries(answers));
const stepSlots = (steps) => steps.flatMap((step) => [...(step.slot ? [step.slot] : []), ...stepSlots(step.branches ?? [])]);
const allSteps = (steps) => steps.flatMap((step) => [step, ...allSteps(step.branches ?? [])]);
const optionIndex = (option) => columns.indexOf(option);

// Os três estados do resultado, pelo início do retorno. O oráculo os deduz da solução, não do módulo.
const prefixes = {
  certo: /^Risco reconhecido, com o princípio certo/, naoApontado: /^Risco não apontado\./, revisar: /^Risco reconhecido, diagnóstico a revisar\./,
  semAlarme: /^Sem alarme falso\./, alarmeFalso: /^Alarme falso\./,
};
const stateOf = (slot, option) => {
  if (adequate.includes(slot)) return option === "adequado" ? "semAlarme" : "alarmeFalso";
  if (option === solution[slot]) return "certo";
  return option === "adequado" ? "naoApontado" : "revisar";
};
const stateOfText = (text) => Object.entries(prefixes).filter(([, pattern]) => pattern.test(text)).map(([state]) => state);

test("desafio · um ID, contrato, registro isolado, ícones de categoria e oito elementos em um só nível de ramos", () => {
  assert.equal(definition.id, id);
  assert.equal(summary.id, id);
  assert.equal(definition.version, 1);
  assert.equal(definition.task, "1.2");
  assert.deepEqual(definition.secondaryTasks, ["1.4", "2.2", "2.3", "3.2", "3.6"]);
  assert.equal(definition.domainId, "conceitos-da-nuvem");
  assert.ok(!definition.legacy);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.deepEqual(validateChallengeRegistry([summary], new Map([[id, definition]]), context), []);
  assert.equal(definition.layout.kind, "diagram");
  assert.equal(definition.layout.steps.length, 1);
  assert.equal(definition.layout.steps[0].slot, undefined);
  assert.deepEqual(stepSlots(definition.layout.steps), slotIds);
  assert.deepEqual(definition.slots.map((slot) => slot.id), slotIds);
  assert.equal(new Set(definition.slots.map((slot) => slot.title)).size, 8);
  // Um só nível de recuo: quatro títulos de grupo fixos, cada um seguido das suas duas posições (como no 0ee5684c da #154).
  const branches = definition.layout.steps[0].branches;
  assert.ok(branches.every((step) => !step.branches));
  assert.deepEqual(branches.map((step) => step.slot ?? step.title),
    ["Caminho das compras", "servidores", "banco", "Dados", "notas", "backups", "Acesso", "funcao", "acesso", "Operação e custos", "relatorios", "avisos"]);
  assert.deepEqual(definition.options.map((option) => option.id), columns);
  assert.deepEqual([...definition.layout.paletteOrder].sort(), [...columns].sort());
  assert.notDeepEqual(definition.layout.paletteOrder, columns);
  // Nenhum ícone de serviço: só categorias.
  assert.ok(definition.options.every(({ icon }) => icon[0] === "categories"));
  assert.deepEqual(definition.scenarioRequirements, ["R1", "R2", "R3"]);
  // Ao menos dois elementos adequados (J.5) e seis com risco.
  assert.equal(definition.slots.filter((slot) => slot.requirements.join() === "R3").length, 2);
  assert.equal(definition.slots.filter((slot) => slot.requirements.join() === "R1,R2").length, 6);
});

test("desafio · as 48 escolhas têm retorno próprio e só o oráculo atende", () => {
  assert.deepEqual(challengeMatrix(definition), oracle);
  assert.deepEqual(challengeSolutions(definition), Object.fromEntries(slotIds.map((slot) => [slot, [solution[slot]]])));
  const details = new Set();
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { ok, failures, explanation } = evaluateChallengeChoice(definition, slot, option);
      const wanted = oracle[slot.id][optionIndex(option.id)];
      assert.equal(ok, !wanted, `${slot.id}/${option.id}`);
      assert.deepEqual(failures, wanted ? wanted.split(" ") : [], `${slot.id}/${option.id}`);
      // Cada retorno cai em exatamente um dos três estados do resultado, o esperado.
      assert.deepEqual(stateOfText(explanation), [stateOf(slot.id, option.id)], `${slot.id}/${option.id}`);
      details.add(explanation);
    }
  }
  assert.equal(details.size, 48);
});

test("retorno · consequência e alternativa defensiva em todo elemento com risco; o adequado diz por que atende", () => {
  const phrases = {
    servidores: [/mesma zona de disponibilidade/, /pelo menos duas zonas/],
    banco: [/uma só instância, sem Multi-AZ/, /réplica em espera, atualizada de forma síncrona, em outra zona/],
    notas: [/exclusão ou uma substituição por engano/, /versionamento do bucket/],
    funcao: [/só o bucket e o banco/, /privilégio mínimo/],
    relatorios: [/20 minutos por noite/, /só durante o processamento/],
    avisos: [/só começa a investigar depois do prejuízo/, /alarmes nas métricas/],
  };
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const { explanation } = evaluateChallengeChoice(definition, slot, option);
      if (adequate.includes(slot.id)) continue;
      assert.match(explanation, /O que fazer: /, `${slot.id}/${option.id}`);
      for (const phrase of phrases[slot.id]) assert.match(explanation, phrase, `${slot.id}/${option.id}`);
    }
  }
  const explain = (slot, option) => evaluateChallengeChoice(definition, definition.slots.find((item) => item.id === slot), definition.options.find((item) => item.id === option)).explanation;
  // Contraprova: com duas zonas os servidores ficariam adequados e o banco continuaria sendo um ponto único de falha.
  assert.match(explain("servidores", "ponto-unico"), /Com duas zonas, os servidores ficariam adequados\. O banco de pedidos continuaria sendo um ponto único de falha\./);
  assert.match(explain("backups", "adequado"), /janela de 7 dias.*restauração é testada todo mês/);
  assert.match(explain("acesso", "adequado"), /privilégio mínimo/);
  assert.match(explain("acesso", "ociosa"), /Alarme falso\. «Capacidade ociosa» descreve recursos pagos/);
  // Princípio errado: o retorno diz o que o princípio escolhido descreve e qual é o problema do elemento.
  assert.match(explain("notas", "ponto-unico"), /«Ponto único de falha» descreve uma peça cuja falha derruba a função inteira.*«Sem cópia recuperável»/);
});

test("desafio · solução completa, posição vazia e troca entre posições", () => {
  const complete = placements(solution);
  const result = validateChallenge(definition, complete);
  assert.equal(result.complete, true);
  assert.equal(result.metRequirements.length, 14);
  for (const slot of definition.slots) {
    const missing = validateChallenge(definition, placeChallengeOption(complete, slot.id, null));
    assert.equal(missing.complete, false, slot.id);
    assert.equal(missing.metRequirements.length, 14 - slot.requirements.length, slot.id);
    const empty = missing.slots.find((row) => row.slot.id === slot.id);
    assert.equal(empty.option, undefined);
    assert.ok(empty.rows.every((row) => row.ok === false && row.detail === ""));
  }
  // Trocar duas posições de princípios diferentes erra as duas; trocar as duas de ponto único não muda nada.
  const swapped = validateChallenge(definition, placeChallengeOption(complete, "notas", { from: "avisos", option: "silenciosa" }));
  assert.deepEqual(swapped.slots.flatMap((row) => row.failures), ["R2", "R2"]);
  const same = validateChallenge(definition, placeChallengeOption(complete, "banco", { from: "servidores", option: "ponto-unico" }));
  assert.equal(same.complete, true);
  assert.deepEqual(complete, placements(solution));
});

// Seis perfis de interação: o resultado separa os três estados sem mudar a página.
test("perfis · quem marca tudo como adequado, quem acusa tudo e quem troca princípios recebem resultados distintos", () => {
  const profile = (answers) => validateChallenge(definition, placements(answers));
  const failures = (result) => Object.fromEntries(result.slots.filter((row) => row.failures.length).map((row) => [row.slot.id, row.failures]));
  const risky = slotIds.filter((slot) => !adequate.includes(slot));

  const calm = profile(Object.fromEntries(slotIds.map((slot) => [slot, "adequado"])));
  assert.equal(calm.metRequirements.length, 2);
  assert.deepEqual(failures(calm), Object.fromEntries(risky.map((slot) => [slot, ["R1", "R2"]])));
  assert.deepEqual(calm.slots.map((row) => stateOfText(row.explanation)[0]), slotIds.map((slot) => (adequate.includes(slot) ? "semAlarme" : "naoApontado")));

  const alarmist = profile({ ...solution, backups: "ponto-unico", acesso: "privilegio" });
  assert.equal(alarmist.metRequirements.length, 12);
  assert.deepEqual(failures(alarmist), { backups: ["R3"], acesso: ["R3"] });

  const single = profile(Object.fromEntries(slotIds.map((slot) => [slot, "ponto-unico"])));
  assert.equal(single.metRequirements.length, 8);
  assert.deepEqual(failures(single), { notas: ["R2"], backups: ["R3"], funcao: ["R2"], acesso: ["R3"], relatorios: ["R2"], avisos: ["R2"] });

  const rotated = profile({ ...solution, notas: "privilegio", funcao: "sem-copia" });
  assert.deepEqual(failures(rotated), { notas: ["R2"], funcao: ["R2"] });
  assert.deepEqual(rotated.slots.filter((row) => row.failures.length).map((row) => stateOfText(row.explanation)[0]), ["revisar", "revisar"]);

  const half = profile({ servidores: "ponto-unico", banco: "adequado", notas: "sem-copia", backups: "adequado" });
  assert.equal(half.complete, false);
  assert.equal(half.metRequirements.length, 2 + 0 + 2 + 1);
  assert.deepEqual(half.slots.find((row) => row.slot.id === "banco").failures, ["R1", "R2"]);

  assert.equal(profile({}).metRequirements.length, 0);
  assert.equal(profile(solution).complete, true);
});

// O teste precisa falhar quando o gabarito ou as regras mudam: cada mutação abaixo altera um retorno, uma regra ou uma
// opção, e a comparação com o oráculo tem de detectá-la.
test("desafio · mutações no gabarito e nas regras são detectadas pelo oráculo", () => {
  const states = (candidate) => Object.fromEntries(candidate.slots.map((slot) => [slot.id, candidate.options.map((option) =>
    stateOfText(evaluateChallengeChoice(candidate, slot, option).explanation).join())]));
  const expectedStates = Object.fromEntries(slotIds.map((slot) => [slot, columns.map((option) => stateOf(slot, option))]));
  const same = (candidate) => JSON.stringify(challengeMatrix(candidate)) === JSON.stringify(oracle) &&
    JSON.stringify(challengeSolutions(candidate)) === JSON.stringify(Object.fromEntries(slotIds.map((slot) => [slot, [solution[slot]]]))) &&
    JSON.stringify(states(candidate)) === JSON.stringify(expectedStates);
  assert.equal(same(definition), true);
  const withSlot = (slot, change) => ({ ...definition, slots: definition.slots.map((item) => (item === slot ? { ...item, ...change } : item)) });
  const withAssessment = (slot, option, change) => withSlot(slot, { assessments: { ...slot.assessments, [option]: change } });
  const otherState = ["Sem alarme falso. x", "Alarme falso. x", "Risco não apontado. x"];
  let mutants = 0;
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const current = slot.assessments[option.id];
      // 1. Incluir ou tirar cada requisito da lista de falhas da escolha.
      for (const requirement of slot.requirements) {
        const fails = current.fails.includes(requirement) ? current.fails.filter((item) => item !== requirement) : [...current.fails, requirement];
        assert.equal(same(withAssessment(slot, option.id, { ...current, fails })), false, `${slot.id}/${option.id}/${requirement}`);
        mutants += 1;
      }
      // 2. Trocar o estado do retorno por outro.
      for (const prefix of otherState.filter((text) => !current.explanation.startsWith(text.slice(0, 10)))) {
        assert.equal(same(withAssessment(slot, option.id, { ...current, explanation: prefix })), false, `${slot.id}/${option.id}/${prefix}`);
        mutants += 1;
      }
      // 3. Tirar a escolha das avaliações: a posição passa a recusá-la como "papel".
      const { [option.id]: removed, ...rest } = slot.assessments;
      assert.ok(removed);
      assert.equal(same(withSlot(slot, { assessments: rest })), false, `${slot.id}/${option.id}/sem avaliação`);
      mutants += 1;
    }
    // 4. Trocar os requisitos da posição: elemento com risco vira adequado e o contrário, ou perde um requisito.
    const swapped = slot.requirements.join() === "R3" ? ["R1", "R2"] : ["R3"];
    assert.equal(same(withSlot(slot, { requirements: swapped })), false, `${slot.id}/requisitos trocados`);
    assert.equal(same(withSlot(slot, { requirements: slot.requirements.slice(1) })), false, `${slot.id}/sem R1`);
    mutants += 2;
  }
  // 5. Tirar uma opção da paleta.
  for (const option of definition.options) {
    assert.equal(same({ ...definition, options: definition.options.filter((item) => item !== option) }), false, option.id);
    mutants += 1;
  }
  // Contagem fixa: inversões de requisito, trocas de estado, avaliações removidas, requisitos da posição e opções retiradas.
  assert.equal(mutants, 280);
});

// Lição da revisão da primeira onda (#138): premissas visíveis durante um exame ativo não antecipam a escolha. Só o retorno
// depois de validar associa o elemento ao princípio.
test("desafio · cenário, premissas, requisitos, posições, passos e dicas não nomeiam os princípios", () => {
  const { layout } = definition;
  const visible = [
    definition.title, definition.description, definition.taskDescription, definition.scenario,
    ...definition.assumptions.flat(), ...Object.values(definition.requirements).map(({ text }) => text),
    ...definition.slots.flatMap(({ title, description }) => [title, description]),
    layout.title, layout.diagramLabel, layout.paletteTitle,
    ...allSteps(layout.steps).flatMap(({ title, description }) => [title ?? "", description ?? ""]),
    ...definition.hints,
  ];
  const names = /ponto único de falha|sem cópia recuperável|privilégio excessivo|capacidade ociosa|falha silenciosa/i;
  for (const text of visible) assert.doesNotMatch(text, names, text);
});

test("segurança · só situação fictícia: sem comandos, políticas, recursos reais ou passos de ataque", () => {
  const strings = [];
  const collect = (value) => {
    if (typeof value === "string") strings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect({ ...definition, references: [] });
  const forbidden = /arn:aws|"Effect"|"Action"|sudo |curl |\bexploit|payload|invadir|burlar|força bruta|vazar|senha d[aeo]|chave de acesso|\bAKIA[0-9A-Z]{4}|\d{12}/i;
  for (const text of strings) assert.doesNotMatch(text, forbidden, text);
  // Comando da CLI: "aws" em minúsculas seguido de serviço e operação (o nome "AWS" em maiúsculas é permitido).
  for (const text of strings) assert.doesNotMatch(text, /\baws [a-z0-9-]+ [a-z0-9-]+/, text);
  // Sem nota de "nível de segurança".
  for (const text of strings) assert.doesNotMatch(text, /nível de segurança|pontuação de segurança|nota de segurança/i, text);
});

test("desafio · fontes oficiais, conferidas em 14/12/2026", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-14");
  assert.ok(definition.references.some(([, url]) => url.endsWith("/cloud-practitioner-02/cloud-practitioner-02-domain1.html")));
  for (const [, url] of definition.references) assert.match(new URL(url).hostname, /^docs\.aws\.amazon\.com$/, url);
  assert.equal(new Set(definition.references.map(([, url]) => url)).size, definition.references.length);
});

test("desafio · tarefa 1.2 e vínculos só viram primeiro destino onde a main não tem desafio", () => {
  const registered = challengeSummary(id);
  if (registered) assert.deepEqual(registered, summary);
  const base = challengeCatalog.filter((entry) => entry.id !== id);
  const before = createChallengeLookup(orderChallenges(base));
  const after = createChallengeLookup(orderChallenges([...base, summary]));
  const refs = new Set([...base.flatMap((entry) => entry.related), ...summary.related]);
  const tasks = [...new Set(base.flatMap((entry) => [entry.task, ...entry.secondaryTasks]).concat(summary.task, summary.secondaryTasks))];
  // Nenhuma referência nem tarefa que já tinha um primeiro destino muda; só as sem destino passam a ter este desafio.
  const changed = [];
  for (const ref of refs) {
    const was = before.challengeForReference(ref)?.id;
    const now = after.challengeForReference(ref)?.id;
    if (was !== now) { changed.push(ref); assert.equal(was, undefined, ref); assert.equal(now, id, ref); }
  }
  for (const task of tasks) {
    const was = before.challengeForTask(task)?.id;
    const now = after.challengeForTask(task)?.id;
    if (was !== now) { changed.push(task); assert.equal(was, undefined, task); assert.equal(now, id, task); }
  }
  // A O6 é mais nova que a terceira onda: 1.2 e f:well-architected já têm destino na main (pilares) e continuam com ele.
  assert.deepEqual(changed, []);
  assert.equal(after.challengeForTask("1.2").id, "clf-pilares-well-architected");
  assert.equal(after.challengeForReference("f:well-architected").id, "clf-pilares-well-architected");
  assert.equal(challengePath(id), `clf-c02/desafios/${id}`);
  const { cards } = buildFlashcards();
  assert.deepEqual([...definition.related].sort(), ["f:well-architected", "f:multi-az-e-recuperacao", "f:identidades-e-permissoes", "f:ferramentas-de-custos", "s:cloudwatch", "s:backup"].sort());
  for (const ref of definition.related) {
    assert.ok(context.resolveRelated(ref), ref);
    assert.ok(after.challengesForReference(ref).some((entry) => entry.id === id), ref);
    assert.ok(matchingFlashcards(cards, { mode: "related", refs: [ref] }).length, ref);
  }
});

test("desafio · participação em memória fica isolada por conta e versão se o navegador negar armazenamento", async () => {
  const deny = () => { throw new Error("indisponível"); };
  const open = (ownerId) => createChallengeProgress({ ownerId, certification: "clf-c02", storage: { getItem: deny, setItem: deny } });
  const first = open("revisao-a");
  const { metRequirements } = validateChallenge(definition, placements(solution));
  assert.equal(metRequirements.length, 14);
  assert.equal(await first.record(definition, metRequirements), false);
  assert.deepEqual(first.read(definition).metRequirements, metRequirements);
  assert.equal(first.read({ ...definition, version: 2 }), null);
  assert.equal(open("revisao-b").read(definition), null);
});

test("layout · só um nível de ramos, para o botão de escolha caber a 390 px com texto a 200%", () => {
  const depth = (steps) => Math.max(0, ...steps.map((step) => (step.branches ? 1 + depth(step.branches) : 0)));
  assert.equal(depth(definition.layout.steps), 1);
});

// Disponibilidade das peças (#257): o desafio declara a reutilização com o texto da premissa "Montagem" que o aluno lê. A
// necessidade vem do conjunto de soluções válidas (as opções aceitas em cada elemento), não de um gabarito fixo.
test("disponibilidade · toda solução válida repete escolha, então o desafio declara a reutilização com o texto da premissa Montagem", () => {
  const accepted = challengeSolutions(definition);
  const slotsPerOption = new Map();
  for (const options of Object.values(accepted)) for (const option of options) slotsPerOption.set(option, (slotsPerOption.get(option) ?? 0) + 1);
  const distinct = new Set(Object.values(accepted).flat()).size;
  // Pelo princípio da casa dos pombos: menos opções aceitas distintas do que elementos obriga a repetir em toda solução válida.
  assert.ok(distinct < definition.slots.length, `${distinct} opções aceitas para ${definition.slots.length} elementos`);
  assert.deepEqual([...slotsPerOption].filter(([, count]) => count > 1).map(([option]) => option).sort(), ["adequado", "ponto-unico"]);
  assert.equal(definition.layout.reuseNote, Object.fromEntries(definition.assumptions).Montagem);
});

test("fase 2 · o caminho do pedido reutiliza os elementos e distingue a falha conjunta do risco do banco", () => {
  const practice = definition.diagramPractice;
  assert.deepEqual(practice.layout.steps.map(({ title, slot }) => title ?? slot),
    ["Cliente", "Balanceador", "servidores", "banco"]);
  assert.deepEqual(Object.keys(practice.choices), stepSlots(practice.layout.steps));
  assert.match(practice.prompt, /dois servidores.+uma única zona/);
  assert.match(practice.route, /cliente.+balanceador.+servidores.+banco/);
  assert.deepEqual(Object.entries(practice.choices).filter(([, choice]) => choice.correct).map(([id]) => id), ["servidores"]);
  for (const [id, { explanation, icons }] of Object.entries(practice.choices)) {
    assert.ok(definition.slots.some((slot) => slot.id === id));
    assert.match(explanation, /mesma zona de disponibilidade.+pelo menos duas zonas/);
    assert.ok(icons.every(([kind, key]) => awsIconCatalog[kind][key]));
    assert.deepEqual(challengeSolutions(definition)[id], ["ponto-unico"]);
  }
  assert.match(practice.choices.banco.explanation, /instância única do banco pode interromper a gravação dos pedidos/);
  assert.equal(validateChallenge(definition, placements(solution)).metRequirements.length, 14);
});
