// Paleta dinâmica dos Desafios AWS (#257): a disponibilidade de cada peça vem do que o desafio declara e do estado da
// montagem. O gabarito entra só como verificação: nenhuma solução válida deixa de caber na regra de uso.
import assert from "node:assert/strict";
import test from "node:test";
import { availableChallengeOptions, challengeDefaultReuseNote, challengeReuseNote, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";

// Inventário dos 21 desafios publicados na main 27369e32. "nota": `layout.reuseNote`. "padrão": sem `scenarioRequirements`, o
// cenário mostra a nota V1 de reutilização. "nenhuma": o desafio não declara reutilização, então cada peça ocupa uma posição.
const inventory = {
  "clf-armazenamento-custos": "padrão",
  "clf-integracao-aplicacoes": "nenhuma",
  "clf-responsabilidade-compartilhada": "nota",
  "clf-identidades-menor-privilegio": "nenhuma",
  "clf-central-seguranca": "nota",
  "clf-infraestrutura-global": "nenhuma",
  "clf-escolha-computacao": "nota",
  "clf-escolha-bancos-de-dados": "nota",
  "clf-redes-conectividade": "nota",
  "clf-modelos-de-preco": "nota",
  "clf-gerenciamento-financeiro": "nota",
  "clf-economia-da-nuvem": "padrão",
  "clf-auditoria-governanca-conformidade": "nenhuma",
  "clf-armazenamento-objetos-blocos-arquivos": "nenhuma",
  "clf-suporte-recursos": "padrão",
  "clf-pilares-well-architected": "nota",
  "clf-adocao-migracao": "nota",
  "clf-criptografia-chaves-segredos": "nota",
  "clf-implantacao-operacao": "nota",
  "clf-dados-analytics-ia": "nota",
  "clf-ferramentas-da-equipe": "nota",
};
const singleUseIds = Object.keys(inventory).filter((id) => inventory[id] === "nenhuma");
const definitions = [...challengeDefinitions.values()];
const definition = (id) => challengeDefinitions.get(id);
const sorted = (set) => [...set].sort();
const allIds = (challenge) => challenge.options.map(({ id }) => id).sort();
const declaration = ({ layout, scenarioRequirements }) => layout.reuseNote ? "nota" : scenarioRequirements ? "nenhuma" : "padrão";

// O motor avalia cada posição sozinha: as soluções válidas são o produto das opções aceitas em cada posição.
const solutions = (challenge) => {
  const accepted = challengeSolutions(challenge);
  return challenge.slots.reduce((partial, { id }) => partial.flatMap((pairs) => accepted[id].map((option) => [...pairs, [id, option]])), [[]]);
};
// Opções aceitas em mais de uma posição: uma solução válida pode repetir essa peça.
const repeatable = (challenge) => {
  const counts = new Map();
  for (const options of Object.values(challengeSolutions(challenge))) for (const option of options) counts.set(option, (counts.get(option) ?? 0) + 1);
  return [...counts].filter(([, count]) => count > 1).map(([option]) => option).sort();
};

test("inventário · a regra de uso de cada um dos 21 desafios publicados vem do que o próprio desafio declara", () => {
  for (const [id, source] of Object.entries(inventory)) {
    const challenge = definition(id);
    assert.ok(challenge, `${id} não está no registro`);
    assert.equal(declaration(challenge), source, id);
    assert.equal(challengeReuseNote(challenge) === null, source === "nenhuma", id);
  }
  assert.equal(Object.keys(inventory).length, 21);
  assert.deepEqual(singleUseIds, ["clf-integracao-aplicacoes", "clf-identidades-menor-privilegio", "clf-infraestrutura-global",
    "clf-auditoria-governanca-conformidade", "clf-armazenamento-objetos-blocos-arquivos"]);
  // Os dois V1: o de cartões mantém a reutilização que o cenário anuncia; o diagrama não a anuncia.
  assert.equal(challengeReuseNote(definition("clf-armazenamento-custos")), "Uma classe pode ser usada em mais de um conjunto.");
  assert.equal(challengeReuseNote(definition("clf-integracao-aplicacoes")), null);
  // A linha nova do team-stations repete a premissa "Montagem" que o aluno já lê no cenário.
  const team = definition("clf-ferramentas-da-equipe");
  assert.equal(team.layout.reuseNote, Object.fromEntries(team.assumptions).Montagem);
});

test("regra · a nota declarada vale primeiro; sem ela, a nota padrão só existe quando não há requisitos de cenário", () => {
  assert.equal(challengeDefaultReuseNote, "Uma classe pode ser usada em mais de um conjunto.");
  assert.equal(challengeReuseNote({ layout: { reuseNote: "Uma peça pode repetir." }, scenarioRequirements: ["R1"] }), "Uma peça pode repetir.");
  assert.equal(challengeReuseNote({ layout: { reuseNote: "Uma peça pode repetir." } }), "Uma peça pode repetir.");
  assert.equal(challengeReuseNote({ layout: {} }), challengeDefaultReuseNote);
  assert.equal(challengeReuseNote({ layout: {}, scenarioRequirements: ["R1"] }), null);
});

test("regra · trocar as respostas aceitas não muda a disponibilidade, e trocar a declaração muda", () => {
  for (const challenge of definitions) {
    // Mesmo desafio sem nenhum critério de avaliação: só o gabarito muda.
    const ungraded = { ...challenge, requirements: {}, slots: challenge.slots.map(({ id, title, description }) => ({ id, title, description, requirements: [] })) };
    const ids = challenge.options.map(({ id }) => id);
    const states = [new Map(), ...ids.map((option) => new Map([[challenge.slots[0].id, option]])),
      new Map(challenge.slots.map(({ id }, index) => [id, ids[index % ids.length]]))];
    for (const placements of states) {
      assert.deepEqual(sorted(availableChallengeOptions(ungraded, placements)), sorted(availableChallengeOptions(challenge, placements)), challenge.id);
    }
    const reusable = { ...challenge, layout: { ...challenge.layout, reuseNote: "Uma peça pode ocupar mais de uma posição." } };
    for (const placements of states) assert.deepEqual(sorted(availableChallengeOptions(reusable, placements)), allIds(challenge), challenge.id);
  }
  // A declaração muda o resultado nos desafios de uso único: o teste acima não passa por acaso.
  const integration = definition("clf-integracao-aplicacoes");
  const placed = new Map([["distribuicao", "sqs"]]);
  assert.equal(availableChallengeOptions(integration, placed).has("sqs"), false);
  assert.equal(availableChallengeOptions({ ...integration, layout: { ...integration.layout, reuseNote: "x" } }, placed).has("sqs"), true);
});

// Condição da ampliação (#257/7759656514): cada desafio que passa a uso único prova que toda solução válida existente cabe sem
// repetir peça e pode ser montada peça a peça com a paleta dinâmica.
for (const id of singleUseIds) {
  test(`uso único · ${id}: toda solução válida cabe sem repetir peça`, () => {
    const challenge = definition(id);
    assert.deepEqual(repeatable(challenge), [], `${id}: alguma opção é aceita em mais de uma posição`);
    const all = solutions(challenge);
    assert.ok(all.length > 0);
    for (const pairs of all) {
      const chosen = pairs.map(([, option]) => option);
      assert.equal(new Set(chosen).size, chosen.length, `${id}: ${chosen.join(", ")}`);
      let placements = new Map();
      for (const [slot, option] of pairs) {
        assert.ok(availableChallengeOptions(challenge, placements).has(option), `${id}: ${option} indisponível para ${slot}`);
        placements = placeChallengeOption(placements, slot, { option });
      }
      assert.equal(validateChallenge(challenge, placements).complete, true, `${id}: ${chosen.join(", ")}`);
      assert.deepEqual(sorted(availableChallengeOptions(challenge, placements)), allIds(challenge).filter((option) => !chosen.includes(option)));
    }
  });
}

test("reutilização · todo desafio registrado em que uma solução válida repete peça declara reutilização", () => {
  // Vale também para módulos futuros: quem precisa repetir peça declara `layout.reuseNote`.
  for (const challenge of definitions) {
    if (repeatable(challenge).length) assert.notEqual(challengeReuseNote(challenge), null, `${challenge.id} repete ${repeatable(challenge).join(", ")}`);
  }
  // Nos que exigem repetição, a solução com a peça repetida continua montável e a paleta não perde nenhuma peça.
  for (const challenge of definitions.filter((item) => repeatable(item).length)) {
    const [option] = repeatable(challenge);
    const accepted = challengeSolutions(challenge);
    let placements = new Map();
    for (const { id } of challenge.slots) {
      const choice = accepted[id].includes(option) ? option : accepted[id][0];
      assert.ok(availableChallengeOptions(challenge, placements).has(choice), `${challenge.id}: ${choice}`);
      placements = placeChallengeOption(placements, id, { option: choice });
    }
    assert.equal(validateChallenge(challenge, placements).complete, true, challenge.id);
    assert.ok([...placements.values()].filter((choice) => choice === option).length > 1, challenge.id);
    assert.deepEqual(sorted(availableChallengeOptions(challenge, placements)), allIds(challenge), challenge.id);
  }
});

test("uso único · posicionar tira a peça mesmo errada; mover, trocar, substituir, remover e reiniciar mantêm o inventário certo", () => {
  const integration = definition("clf-integracao-aplicacoes");
  const missing = (placements) => allIds(integration).filter((option) => !availableChallengeOptions(integration, placements).has(option));
  assert.deepEqual(missing(new Map()), []);
  // SQS na distribuição não atende aos requisitos e mesmo assim sai da paleta: a disponibilidade não olha o resultado.
  let placements = placeChallengeOption(new Map(), "distribuicao", { option: "sqs" });
  assert.equal(validateChallenge(integration, placements).slots[0].ok, false);
  assert.deepEqual(missing(placements), ["sqs"]);
  placements = placeChallengeOption(placements, "fila", { option: "sqs", from: "distribuicao" });
  assert.deepEqual([...placements], [["fila", "sqs"]]);
  assert.deepEqual(missing(placements), ["sqs"]);
  placements = placeChallengeOption(placements, "distribuicao", { option: "sns" });
  assert.deepEqual(missing(placements), ["sns", "sqs"]);
  placements = placeChallengeOption(placements, "distribuicao", { option: "sqs", from: "fila" });
  assert.deepEqual(Object.fromEntries(placements), { distribuicao: "sqs", fila: "sns" });
  assert.deepEqual(missing(placements), ["sns", "sqs"]);
  // Substituir pela paleta devolve a peça que estava na posição.
  placements = placeChallengeOption(placements, "distribuicao", { option: "eventbridge" });
  assert.deepEqual(missing(placements), ["eventbridge", "sns"]);
  placements = placeChallengeOption(placements, "fila", null);
  assert.deepEqual(missing(placements), ["eventbridge"]);
  assert.deepEqual(missing(new Map()), []);

  // Cartões com tantas peças quanto posições: com tudo posicionado, a paleta fica vazia, certa ou errada a montagem.
  const audit = definition("clf-auditoria-governanca-conformidade");
  const [[first, firstChoice], [second, secondChoice], ...rest] = solutions(audit)[0];
  const crossed = new Map([[first, secondChoice], [second, firstChoice], ...rest]);
  assert.equal(audit.options.length, audit.slots.length);
  assert.equal(availableChallengeOptions(audit, crossed).size, 0);
  assert.equal(validateChallenge(audit, crossed).complete, false);
  assert.deepEqual(sorted(availableChallengeOptions(audit, placeChallengeOption(crossed, first, null))), [secondChoice]);
});
