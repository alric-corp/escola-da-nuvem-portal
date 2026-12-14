import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice, placeChallengeOption, validateChallenge } from "../frontend/aws-challenges.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { cloudEconomics as definition, cloudEconomicsSummary as summary, economics } from "../frontend/data/aws-challenges/modules/cloud-economics.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};

const capacity = ["fixa-pico", "ec2-fixo", "auto-dinamico", "auto-agendado"];
const benefits = ["elasticidade", "escalabilidade", "alta-disponibilidade", "alcance-global", "agilidade", "economias-de-escala"];
const practices = ["dimensionamento", "automacao", "licenca-incluida", "byol", "capex", "opex", "comprometido"];
const decisions = ["manter-e-estimar", "migrar-pelo-beneficio", "migrar-sem-comparar"];
const accepted = {
  capacidade: ["auto-dinamico", "auto-agendado"],
  elasticidade: ["elasticidade"], escalabilidade: ["escalabilidade"], disponibilidade: ["alta-disponibilidade"],
  alcance: ["alcance-global"], agilidade: ["agilidade"], "escala-preco": ["economias-de-escala"],
  dimensionamento: ["dimensionamento"], automacao: ["automacao"], "licenca-incluida": ["licenca-incluida"], byol: ["byol"],
  capex: ["capex"], opex: ["opex"], comprometido: ["comprometido"],
  decisao: ["manter-e-estimar", "migrar-pelo-beneficio"],
};
const roles = { capacidade: capacity, decisao: decisions };
for (const id of ["elasticidade", "escalabilidade", "disponibilidade", "alcance", "agilidade", "escala-preco"]) roles[id] = benefits;
for (const id of ["dimensionamento", "automacao", "licenca-incluida", "byol", "capex", "opex", "comprometido"]) roles[id] = practices;
const slot = (id) => definition.slots.find((item) => item.id === id);
const answers = (overrides = {}) => new Map(Object.entries({ ...Object.fromEntries(Object.entries(accepted).map(([id, [first]]) => [id, first])), ...overrides }));

test("o módulo cumpre o contrato e o resumo é válido", () => {
  assert.deepEqual(validateChallengeSummary(summary, context), []);
  assert.deepEqual(validateChallengeDefinition(definition, context), []);
  assert.equal(definition.id, "clf-economia-da-nuvem");
  assert.equal(definition.task, "1.1");
  assert.deepEqual(definition.secondaryTasks, ["1.4"]);
  assert.equal(definition.domainId, "conceitos-da-nuvem");
  assert.equal(definition.layout.kind, "diagram");
  assert.deepEqual(definition.options.map(({ id }) => id).sort(), [...capacity, ...benefits, ...practices, ...decisions].sort());
  assert.deepEqual([...definition.layout.paletteOrder].sort(), definition.options.map(({ id }) => id).sort());
});

test("as soluções aceitas são as esperadas, com mais de uma resposta válida na capacidade e na decisão", () => {
  assert.deepEqual(challengeSolutions(definition), accepted);
  assert.deepEqual(Object.entries(accepted).filter(([, list]) => list.length > 1).map(([id]) => id), ["capacidade", "decisao"]);
});

test("a matriz requisito × escolha: cada opção do papel falha só o que não atende e as demais são outro papel", () => {
  const matrix = challengeMatrix(definition);
  assert.deepEqual(Object.keys(matrix), Object.keys(accepted));
  const names = definition.options.map(({ id }) => id);
  for (const [id, expected] of Object.entries(accepted)) {
    names.forEach((optionId, index) => {
      const cell = matrix[id][index];
      if (!roles[id].includes(optionId)) return assert.equal(cell, "papel", `${id}/${optionId}`);
      assert.equal(cell === "", expected.includes(optionId), `${id}/${optionId}`);
    });
  }
  const column = (slotId, optionId) => matrix[slotId][definition.options.findIndex(({ id }) => id === optionId)];
  assert.equal(column("capacidade", "fixa-pico"), "R2");
  assert.equal(column("capacidade", "ec2-fixo"), "R2");
  assert.equal(column("decisao", "migrar-sem-comparar"), "R16 R17");
  assert.equal(column("elasticidade", "escalabilidade"), "R3");
  assert.equal(column("comprometido", "opex"), "R15");
});

test("a validação do motor aceita os gabaritos e as duas alternativas válidas, e rejeita respostas parciais ou trocadas", () => {
  assert.equal(validateChallenge(definition, answers()).complete, true);
  assert.equal(validateChallenge(definition, answers({ capacidade: "auto-agendado" })).complete, true);
  assert.equal(validateChallenge(definition, answers({ decisao: "migrar-pelo-beneficio" })).complete, true);
  assert.equal(validateChallenge(definition, answers({ capacidade: "fixa-pico" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ capacidade: "ec2-fixo" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ decisao: "migrar-sem-comparar" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ elasticidade: "escalabilidade", escalabilidade: "elasticidade" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ comprometido: "opex" })).complete, false);
  assert.equal(validateChallenge(definition, answers({ capacidade: "elasticidade" })).complete, false, "carta de outro papel");
  assert.equal(validateChallenge(definition, new Map()).complete, false);
  const partial = validateChallenge(definition, new Map([["capacidade", "auto-dinamico"], ["elasticidade", "elasticidade"]]));
  assert.equal(partial.complete, false);
  assert.deepEqual(partial.metRequirements, ["capacidade:R1", "capacidade:R2", "elasticidade:R3"]);
});

test("trocar a escolha depois de validar muda só o resultado da posição trocada", () => {
  const first = validateChallenge(definition, answers({ capacidade: "fixa-pico" }));
  const second = validateChallenge(definition, answers({ capacidade: "auto-dinamico" }));
  assert.deepEqual(first.slots.filter(({ ok }) => !ok).map(({ slot }) => slot.id), ["capacidade"]);
  assert.equal(second.complete, true);
  assert.deepEqual(first.slots.slice(1).map(({ ok }) => ok), second.slots.slice(1).map(({ ok }) => ok));
});

test("o teclado e a lista usam a mesma regra do arrastar: uma posição move a carta e troca com o destino", () => {
  const placements = new Map([["elasticidade", "escalabilidade"]]);
  const swapped = placeChallengeOption(placements, "escalabilidade", { option: "escalabilidade", from: "elasticidade" });
  assert.equal(swapped.get("escalabilidade"), "escalabilidade");
  assert.equal(swapped.has("elasticidade"), false);
  const copied = placeChallengeOption(new Map(), "elasticidade", { option: "elasticidade" });
  assert.equal(copied.get("elasticidade"), "elasticidade");
});

test("as avaliações têm feedback por requisito e por opção, com prefixo e justificativa", () => {
  for (const item of definition.slots) {
    for (const option of definition.options.filter(({ id }) => roles[item.id].includes(id))) {
      const result = evaluateChallengeChoice(definition, item, option);
      const ok = accepted[item.id].includes(option.id);
      assert.equal(result.ok, ok, `${item.id}/${option.id}`);
      assert.match(result.explanation, ok ? /^Atende: / : /^Não atende: /, `${item.id}/${option.id}`);
      assert.ok(result.explanation.length > 60, `${item.id}/${option.id}`);
      assert.equal(result.rows.length, item.requirements.length);
      for (const row of result.rows) assert.ok(row.text && row.label, `${item.id}/${row.id}`);
    }
    const wrong = evaluateChallengeChoice(definition, item, definition.options.find(({ id }) => !roles[item.id].includes(id)));
    assert.deepEqual(wrong.failures, ["papel"]);
    assert.match(wrong.explanation, /^Esta posição pede /);
  }
});

test("elasticidade, escalabilidade e disponibilidade são distinguidas no feedback das três posições", () => {
  const text = (slotId, optionId) => slot(slotId).assessments[optionId].explanation;
  assert.match(text("elasticidade", "escalabilidade"), /não garante que a capacidade diminua/);
  assert.match(text("elasticidade", "alta-disponibilidade"), /ociosa/);
  assert.match(text("escalabilidade", "elasticidade"), /voltar a diminuir/);
  assert.match(text("disponibilidade", "elasticidade"), /perda de uma zona/);
  assert.match(text("disponibilidade", "escalabilidade"), /redundância entre zonas/);
  assert.match(definition.explanations[0][1], /não é altamente disponível/);
});

test("a ociosidade da capacidade do pico e o caso em que a nuvem não é mais barata estão no módulo e nas contas", () => {
  const { months, demand, fixedCapacity, steady } = economics;
  const used = months.normal * demand.normal + months.campaign * demand.campaign + months.peak * demand.peak;
  assert.equal(used, 210);
  assert.equal(used / 12, 17.5);
  assert.equal(fixedCapacity * 12 * economics.fixedCostPerUcMonth, 720);
  assert.equal(used * economics.elasticCostPerUcMonth, 315);
  assert.equal(steady.demand * 12 * steady.ownedCostPerUcMonth, 72);
  assert.equal(steady.demand * 12 * steady.cloudCostPerUcMonth, 180);
  assert.ok(180 > 72, "na carga estável a nuvem sob demanda custa mais no exemplo");
  const table = definition.factTable.rows;
  assert.deepEqual(table.map(([name]) => name.replace(/ \(\d+\)/, "")), ["Meses normais", "Campanhas", "Pico", "Média do ano"]);
  assert.equal(table[0][3], "50 (83%)");
  assert.equal(table[3][3], "42,5 (71%)");
  const nodes = definition.layout.steps[0].branches.filter((step) => !step.slot);
  assert.equal(nodes.length, 3);
  assert.match(nodes[0].description, /50 UC ociosas \(83%\)/);
  assert.match(nodes[0].description, /■■□{10}/);
  assert.match(nodes[2].description, /0 UC ociosas \(0%\)/);
  assert.match(nodes[2].description, /■{12}$/);
  const text = JSON.stringify(definition);
  assert.match(text, /Nuvem não é automaticamente mais barata|nuvem não é automaticamente mais barata/i);
  assert.match(slot("decisao").description, /72 UD por ano[\s\S]*180 UD por ano/);
});

test("nenhum valor é apresentado como preço da AWS e CapEx/OpEx não são afirmados para todo gasto", () => {
  const assumptions = definition.assumptions.map(([, body]) => body).join(" ");
  assert.match(assumptions, /Nenhum número deste desafio é preço, medida ou desconto da AWS/);
  assert.match(assumptions, /Não é recomendação/);
  const all = JSON.stringify(definition);
  assert.doesNotMatch(all, /US\$ ?\d|R\$ ?\d|\$ ?\d/);
  assert.doesNotMatch(all, /(?<!nem )todo gasto (na|da) nuvem é (OpEx|variável)/i);
  assert.doesNotMatch(all, /(?<!não )torna todo gasto (OpEx|variável)/i);
  assert.match(slot("comprometido").assessments.opex.explanation, /Estar na nuvem não torna todo gasto variável/);
  assert.match(slot("comprometido").assessments.comprometido.explanation, /depende da política da empresa e das regras contábeis/);
  assert.match(definition.explanations.find(([title]) => title.startsWith("Custo fixo"))[1], /nem todo gasto na nuvem é variável/);
  assert.match(slot("decisao").assessments["migrar-sem-comparar"].explanation, /precisa ser estimada/);
});

test("licença incluída e BYOL são distinguidas, e BYOL depende dos termos do fornecedor", () => {
  assert.match(slot("byol").assessments.byol.explanation, /termos do fornecedor/);
  assert.match(slot("byol").assessments["licenca-incluida"].explanation, /pagaria de novo/);
  assert.match(slot("licenca-incluida").assessments.byol.explanation, /Aqui não há licença prévia/);
});

test("o módulo só usa ícones e referências oficiais permitidos, e a fonte tem data", () => {
  assert.equal(definition.factsCheckedAt, "2026-12-12");
  assert.ok(definition.references.length >= 10);
  for (const [, url] of definition.references) assert.match(url, /^https:\/\/([^/]+\.)?aws\.amazon\.com\//);
  for (const { icon } of definition.options) assert.ok(Object.hasOwn(awsIconCatalog[icon[0]], icon[1]), icon.join("/"));
  assert.ok(Object.hasOwn(awsIconCatalog[summary.icon[0]], summary.icon[1]));
  assert.ok(definition.hints.length >= 3);
});

test("despesa operacional e comportamento fixo ou variável são critérios diferentes (FAIL pedagógico da OP 5)", () => {
  const card = definition.options.find(({ id }) => id === "opex");
  assert.equal(card.name, "Despesa operacional variável neste cenário");
  const all = JSON.stringify(definition);
  assert.doesNotMatch(all, /OpEx \(gasto por uso\)/);
  assert.doesNotMatch(all, /cai a zero|o gasto some|gasto para quando/i);
  const fit = slot("opex").assessments.opex.explanation;
  assert.match(fit, /^Atende: /);
  assert.match(fit, /despesas operacionais fixas, como uma assinatura mensal/);
  assert.match(fit, /cobrança pelas horas das instâncias[^.]*no exemplo/);
  // O compromisso não tem a classificação deduzida de ser fixo ou pago antes.
  const commitment = ["opex", "capex"].map((id) => slot("comprometido").assessments[id].explanation).concat(slot("comprometido").assessments.comprometido.explanation).join(" ");
  assert.match(commitment, /não se deduz de o valor ser fixo ou pago antes/);
  assert.match(commitment, /Isso não decide a classificação contábil do compromisso/);
  assert.doesNotMatch(commitment, /(não é|nunca é|é sempre) (OpEx|despesa operacional)/i);
  assert.match(slot("comprometido").assessments.opex.explanation, /^Não atende: /);
  const note = definition.explanations.find(([title]) => title.startsWith("Custo fixo"))[1];
  assert.match(note, /Uma coisa não decide a outra/);
  assert.match(note, /fixa, como uma assinatura/);
  // "Zero capacidade ociosa" é caso ideal do quadro, não garantia.
  assert.match(definition.factTable.columns[4], /caso ideal/);
  assert.match(definition.layout.steps[0].branches[0].description, /Capacidade ajustável ideal: 0 UC ociosas/);
  const ideal = definition.assumptions.find(([title]) => title === "Hipótese idealizada")[1];
  assert.match(ideal, /mínimos configurados, tempo de reação da política e margem de segurança/);
  assert.match(definition.explanations[1][1], /caso ideal do quadro/);
});

test("a premissa de disponibilidade descreve redundância real entre zonas (P2 da OP 2)", () => {
  const disponibilidade = slot("disponibilidade");
  assert.match(disponibilidade.description, /aplicação roda em instâncias em duas Zonas de Disponibilidade da mesma Região, atrás de um balanceador de carga/);
  assert.match(disponibilidade.description, /banco mantém uma cópia de espera em outra zona/);
  assert.doesNotMatch(disponibilidade.description, /aplicação e o banco ficam em Zonas de Disponibilidade diferentes/);
  const fit = disponibilidade.assessments["alta-disponibilidade"].explanation;
  assert.match(fit, /^Atende: /);
  assert.match(fit, /aplicação e o banco têm cópias em zonas diferentes/);
  assert.match(fit, /zona restante tenha capacidade/);
  assert.ok(definition.references.some(([, url]) => url.endsWith("/aws-fault-isolation-boundaries/availability-zones.html")));
});
