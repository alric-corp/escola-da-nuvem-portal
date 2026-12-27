// Paleta dinâmica dos Desafios AWS (#257): a disponibilidade de cada peça vem do que o desafio declara e do estado da
// montagem. O gabarito entra só como verificação: nenhuma solução válida deixa de caber na regra de uso.
import assert from "node:assert/strict";
import test from "node:test";
import { availableChallengeOptions, challengePaletteRule, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";

// Inventário editorial #348, na ordem do registro. A política é escrita antes de calcular qualquer gabarito.
const inventory = {
  "clf-armazenamento-custos": "reusable",
  "clf-integracao-aplicacoes": "single",
  "clf-responsabilidade-compartilhada": "reusable",
  "clf-identidades-menor-privilegio": "single",
  "clf-central-seguranca": "reusable",
  "clf-infraestrutura-global": "single",
  "clf-escolha-computacao": "single",
  "clf-escolha-bancos-de-dados": "reusable",
  "clf-redes-conectividade": "single",
  "clf-modelos-de-preco": "reusable",
  "clf-gerenciamento-financeiro": "reusable",
  "clf-economia-da-nuvem": "single",
  "clf-auditoria-governanca-conformidade": "single",
  "clf-armazenamento-objetos-blocos-arquivos": "single",
  "clf-suporte-recursos": "reusable",
  "clf-pilares-well-architected": "reusable",
  "clf-adocao-migracao": "reusable",
  "clf-criptografia-chaves-segredos": "reusable",
  "clf-implantacao-operacao": "reusable",
  "clf-dados-analytics-ia": "reusable",
  "clf-ferramentas-da-equipe": "reusable",
  "clf-encontre-o-risco": "reusable",
  "clf-arquiteto-por-um-dia": "reusable",
  "clf-quem-pode-acessar": "reusable",
  "clf-dia-da-auditoria": "reusable",
  "clf-resposta-a-incidentes": "single",
  "clf-grande-migracao-aws": "single",
  "clf-responsavel-pelo-orcamento": "single",
  "clf-protegendo-organizacao-aws": "single",
  "clf-investigando-fatura-inesperada": "single",
};
const definitions = [...challengeDefinitions.values()];
const definitionsWithUse = (use) => definitions.filter(({ layout }) => layout.pieceUse === use);
const definition = (id) => challengeDefinitions.get(id);
const sorted = (set) => [...set].sort();
const allIds = (challenge) => challenge.options.map(({ id }) => id).sort();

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

test("inventário · os 30 desafios declaram a política adotada em #348", () => {
  assert.deepEqual(definitions.map(({ id, layout }) => [id, layout.pieceUse]), Object.entries(inventory));
  assert.equal(definitionsWithUse("single").length, 13);
  assert.equal(definitionsWithUse("reusable").length, 17);
  assert.equal(definition("clf-armazenamento-custos").layout.reuseNote, "Uma classe pode ser usada em mais de um conjunto.");
  const team = definition("clf-ferramentas-da-equipe");
  assert.equal(team.layout.reuseNote, Object.fromEntries(team.assumptions).Montagem);
});

test("regra · alterar gabarito, instrução editorial ou requisitos do cenário não muda a disponibilidade", () => {
  for (const challenge of definitions) {
    const ungraded = {
      ...challenge,
      layout: { ...challenge.layout, reuseNote: challenge.layout.reuseNote ? undefined : "Uma peça pode repetir." },
      scenarioRequirements: challenge.scenarioRequirements ? undefined : ["R1"],
      requirements: {},
      slots: challenge.slots.map(({ id, title, description }) => ({ id, title, description, requirements: [] })),
    };
    const ids = challenge.options.map(({ id }) => id);
    const states = [new Map(), ...ids.map((option) => new Map([[challenge.slots[0].id, option]])),
      new Map(challenge.slots.map(({ id }, index) => [id, ids[index % ids.length]]))];
    for (const placements of states) {
      assert.deepEqual(sorted(availableChallengeOptions(ungraded, placements)), sorted(availableChallengeOptions(challenge, placements)), challenge.id);
    }
    assert.equal(challengePaletteRule(ungraded), challengePaletteRule(challenge), challenge.id);
    const reusable = { ...challenge, layout: { ...challenge.layout, pieceUse: "reusable" } };
    for (const placements of states) assert.deepEqual(sorted(availableChallengeOptions(reusable, placements)), allIds(challenge), challenge.id);
  }
  // Mudar a política explícita muda o inventário e a instrução, mesmo sem mexer na nota.
  const integration = definition("clf-integracao-aplicacoes");
  const placed = new Map([["distribuicao", "sqs"]]);
  const reusable = { ...integration, layout: { ...integration.layout, pieceUse: "reusable" } };
  assert.equal(availableChallengeOptions(integration, placed).has("sqs"), false);
  assert.equal(availableChallengeOptions(reusable, placed).has("sqs"), true);
  assert.notEqual(challengePaletteRule(integration), challengePaletteRule(reusable));
});

// Cada desafio de uso único deve aceitar todas as montagens válidas, sem repetir peças.
for (const challenge of definitionsWithUse("single")) {
  const { id } = challenge;
  test(`uso único · ${id}: toda solução válida cabe sem repetir peça`, () => {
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

test("reutilização · a paleta preserva todas as montagens válidas e as repetições aceitas de cada desafio", () => {
  let repeatedChallenges = 0;
  let repeatedSolutions = 0;
  for (const challenge of definitionsWithUse("reusable")) {
    if (repeatable(challenge).length) repeatedChallenges++;
    for (const pairs of solutions(challenge)) {
      let placements = new Map();
      for (const [slot, choice] of pairs) {
        assert.ok(availableChallengeOptions(challenge, placements).has(choice), `${challenge.id}: ${slot}/${choice}`);
        placements = placeChallengeOption(placements, slot, { option: choice });
      }
      assert.equal(validateChallenge(challenge, placements).complete, true, challenge.id);
      if (new Set(placements.values()).size < placements.size) repeatedSolutions++;
      assert.deepEqual(sorted(availableChallengeOptions(challenge, placements)), allIds(challenge), challenge.id);
    }
  }
  assert.equal(repeatedChallenges, 12);
  assert.equal(repeatedSolutions, 34);
  assert.equal(definitions.reduce((count, challenge) => count + solutions(challenge).length, 0), 63);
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
