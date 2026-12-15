import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { pricingModels as definition, pricingModelsSummary as summary } from "../frontend/data/aws-challenges/modules/pricing-models.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const purchase = ["on-demand", "savings-plans", "reserved-instances", "spot", "dedicated-hosts", "dedicated-instances", "capacity-reservations"];
const billing = ["incluido", "separado"];
const accepted = {
  estavel: ["savings-plans", "reserved-instances"],
  "produto-novo": ["on-demand"],
  "tarefas-interrompiveis": ["spot"],
  "capacidade-evento": ["capacity-reservations"],
  "licenca-por-soquete": ["dedicated-hosts"],
  isolamento: ["dedicated-instances"],
  "horas-instancia": ["incluido"],
  "volume-ebs": ["separado"],
  "saida-internet": ["separado"],
  "entre-azs": ["separado"],
};

test("o módulo cumpre o contrato e o resumo é válido", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.id, "clf-modelos-de-preco");
  assert.equal(definition.task, "4.1");
  assert.equal(definition.domainId, "cobranca-suporte");
  assert.equal(definition.layout.kind, "cards");
  assert.deepEqual(definition.options.map(({ id }) => id), [...purchase, ...billing]);
});

test("as soluções aceitas são exatamente as esperadas, com duas respostas válidas na carga estável", () => {
  assert.deepEqual(challengeSolutions(definition), accepted);
  assert.deepEqual(Object.entries(accepted).filter(([, list]) => list.length > 1).map(([id]) => id), ["estavel"]);
});

test("a matriz requisito × escolha: cada opção de compra falha só o que não atende, e itens de fatura são outro papel", () => {
  const matrix = challengeMatrix(definition);
  assert.deepEqual(Object.keys(matrix), Object.keys(accepted));
  assert.deepEqual(matrix.estavel, ["A1", "", "", "A1 A2", "A1", "A1", "A1", "papel", "papel"]);
  assert.deepEqual(matrix["produto-novo"], ["", "B1 B2", "B1 B2", "B3", "B2 B4", "B4", "B2", "papel", "papel"]);
  assert.deepEqual(matrix["tarefas-interrompiveis"], ["C1 C2", "C1 C2", "C1 C2", "", "C1 C2", "C1 C2", "C1 C2", "papel", "papel"]);
  assert.deepEqual(matrix["capacidade-evento"], ["D1", "D1 D2", "D1 D2", "D1", "D1 D3", "D1 D3", "", "papel", "papel"]);
  assert.deepEqual(matrix["licenca-por-soquete"], ["E1 E2", "E1 E2", "E1 E2", "E1 E2", "", "E2", "E1 E2", "papel", "papel"]);
  assert.deepEqual(matrix.isolamento, ["F1", "F1", "F1", "F1", "F2", "", "F1", "papel", "papel"]);
  for (const slot of ["horas-instancia", "volume-ebs", "saida-internet", "entre-azs"]) {
    assert.deepEqual(matrix[slot].slice(0, 7), Array(7).fill("papel"), slot);
    assert.equal(matrix[slot].length, 9);
  }
  assert.deepEqual(matrix["horas-instancia"].slice(7), ["", "G1"]);
  assert.deepEqual(matrix["volume-ebs"].slice(7), ["G2", ""]);
});

test("as avaliações do módulo coincidem com os `checks` dos requisitos aplicados aos fatos das opções", () => {
  const withoutAssessments = { ...definition, slots: definition.slots.map(({ assessments, ...slot }) => slot) };
  for (const slot of definition.slots) {
    for (const option of definition.options) {
      const role = Object.hasOwn(slot.assessments, option.id);
      if (!role) continue;
      const byChecks = evaluateChallengeChoice(withoutAssessments, withoutAssessments.slots.find(({ id }) => id === slot.id), option);
      assert.deepEqual(evaluateChallengeChoice(definition, slot, option).failures, byChecks.failures, `${slot.id}/${option.id}`);
    }
  }
});

test("a validação do motor aceita os gabaritos e a alternativa válida e rejeita respostas erradas", () => {
  const answers = (overrides = {}) => new Map(Object.entries({ ...Object.fromEntries(Object.entries(accepted).map(([slot, [first]]) => [slot, first])), ...overrides }));
  assert.equal(validateChallenge(definition, answers()).complete, true);
  assert.equal(validateChallenge(definition, answers({ estavel: "reserved-instances" })).complete, true);
  assert.equal(validateChallenge(definition, answers({ estavel: "on-demand" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ "volume-ebs": "incluido" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ "produto-novo": "separado" })).complete, false);
  assert.equal(validateChallenge(definition, new Map()).complete, false);
});

test("o feedback distingue desconto, compromisso e capacidade e nunca afirma que Savings Plans reservam capacidade", () => {
  const slot = (id) => definition.slots.find((item) => item.id === id);
  assert.match(slot("capacidade-evento").assessments["savings-plans"].explanation, /não reservam capacidade/);
  assert.match(slot("estavel").assessments["savings-plans"].explanation, /não reserva capacidade/);
  assert.match(slot("capacidade-evento").assessments["capacity-reservations"].explanation, /usada ou não/);
  assert.match(slot("capacidade-evento").assessments["reserved-instances"].explanation, /zonal/);
  assert.match(slot("tarefas-interrompiveis").assessments.spot.explanation, /interromper/);
  assert.match(slot("licenca-por-soquete").assessments["dedicated-instances"].explanation, /sem a visibilidade/);
  assert.match(slot("entre-azs").assessments.separado.explanation, /Nem todo tráfego interno é gratuito/);
  const all = JSON.stringify(definition);
  assert.doesNotMatch(all, /Savings Plans (reservam|garantem) capacidade/);
  assert.doesNotMatch(all, /(?<!Nem toda )transferência interna é gratuita/i);
  for (const item of definition.slots) for (const [id, { explanation }] of Object.entries(item.assessments)) {
    assert.match(explanation, /^(Atende|Não atende): /, `${item.id}/${id}`);
    assert.ok(explanation.length > 40, `${item.id}/${id}`);
    assert.equal(explanation.startsWith("Atende"), accepted[item.id].includes(id), `${item.id}/${id}`);
  }
});

test("os valores são didáticos, identificados e consistentes, e não há preços reais nem recomendação de contratação", () => {
  const text = definition.assumptions.map(([, body]) => body).join(" ");
  assert.match(text, /fictícios, em unidades didáticas \(UD\), e não são preços da AWS/);
  assert.match(text, /Não é recomendação de contratação/);
  const hours = 730, ebs = 50, transfer = 40, fixed = ebs + transfer;
  assert.equal(hours * 1 + fixed, 820);
  assert.equal(hours * 0.65 + fixed, 564.5);
  assert.equal(hours * 0.35 + fixed, 345.5);
  // OP 5: a conta resolvida saiu das premissas e foi para o retorno; as premissas guardam só os valores de entrada.
  const feedback = definition.explanations.map(([, body]) => body).join(" ");
  assert.doesNotMatch(text, /820 UD|564,5 UD|345,5 UD/);
  assert.match(feedback, /820 UD/);
  assert.match(feedback, /564,5 UD/);
  assert.match(feedback, /345,5 UD/);
  assert.doesNotMatch(JSON.stringify(definition), /US\$ ?\d|\$ ?\d|R\$ ?\d/);
});

test("o módulo só usa ícones e referências oficiais permitidos e a fonte tem data", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-11");
  assert.ok(definition.references.length >= 6);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/([^/]+\.)?aws\.amazon\.com\//);
  for (const { icon } of definition.options) assert.ok(Object.hasOwn(awsIconCatalog[icon[0]], icon[1]), icon.join("/"));
  assert.ok(Object.hasOwn(awsIconCatalog[summary.icon[0]], summary.icon[1]));
});

test("OP 5: nenhum modelo é garantia de continuidade e o aviso do Spot é de melhor esforço", () => {
  for (const id of ["A2", "B3"]) assert.match(definition.requirements[id].text, /reaproveitar a capacidade/);
  const body = JSON.stringify(definition);
  assert.doesNotMatch(body, /com aviso de dois minutos\./);
  assert.match(body, /melhor esforço/);
  assert.match(body, /aposentada por falha irreparável do hardware/);
  const spot = definition.slots.find(({ id }) => id === "tarefas-interrompiveis").assessments.spot.explanation;
  assert.match(spot, /melhor esforço/);
});
