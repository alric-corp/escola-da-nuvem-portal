import assert from "node:assert/strict";
import { test } from "node:test";
import { awsIconCatalog } from "../frontend/assets/aws-icons/catalog.js";
import { comparisonReference, getComparison } from "../frontend/aws-comparisons/index.js";
import { evaluateChallengeChoice } from "../frontend/aws-challenges.js";
import { challengeSummary } from "../frontend/data/aws-challenges/catalog.js";
import { challengeMatrix, challengeSolutions, validateChallengeDefinition, validateChallengeSummary } from "../frontend/data/aws-challenges/contract.js";
import { securityCenter, securityCenterSummary } from "../frontend/data/aws-challenges/modules/security-center.js";

const context = {
  iconCatalog: awsIconCatalog, today: "2026-12-31",
  resolveRelated(ref) {
    const [kind, id] = ref.split(":");
    return kind === "c" ? Boolean(getComparison(id)) : Boolean(comparisonReference([kind === "s" ? "service" : "fundamental", id]));
  },
};
const ids = securityCenter.options.map(({ id }) => id);

test("o resumo e a definição seguem o contrato", () => {
  assert.deepEqual(validateChallengeSummary(securityCenterSummary, context), []);
  assert.deepEqual(validateChallengeDefinition(securityCenter, context), []);
  assert.equal(securityCenter.id, "clf-central-seguranca");
  assert.equal(securityCenter.task, "2.4");
  assert.deepEqual(securityCenter.secondaryTasks, ["2.2"]);
  assert.equal(securityCenter.domainId, "seguranca-conformidade");
  // Quando o integrador registrar a entrada no catálogo, ela deve ser idêntica à proposta do módulo.
  const registered = challengeSummary(securityCenterSummary.id);
  if (registered) assert.deepEqual(registered, securityCenterSummary);
});

test("a matriz requisito × escolha tem uma resposta por necessidade e duas em R7", () => {
  assert.deepEqual(challengeSolutions(securityCenter), {
    "filtro-web": ["waf"], ddos: ["shield"], "atividade-suspeita": ["guardduty"], vulnerabilidades: ["inspector"],
    consolidacao: ["security-hub"], "politica-central": ["firewall-manager"], "boas-praticas": ["security-hub", "trusted-advisor"],
  });
  const matrix = challengeMatrix(securityCenter);
  const requirementOf = Object.fromEntries(securityCenter.slots.map((slot) => [slot.id, slot.requirements[0]]));
  for (const slot of securityCenter.slots) {
    const solutions = challengeSolutions(securityCenter)[slot.id];
    assert.deepEqual(matrix[slot.id], ids.map((id) => (solutions.includes(id) ? "" : requirementOf[slot.id])), slot.id);
  }
});

test("R4 cobre pacotes de EC2, ECR e Lambda e limita alcance de rede a EC2", () => {
  const slot = securityCenter.slots.find(({ id }) => id === "vulnerabilidades");
  const inspector = securityCenter.options.find(({ id }) => id === "inspector");
  const result = evaluateChallengeChoice(securityCenter, slot, inspector);
  assert.equal(result.ok, true);

  for (const text of [securityCenter.requirements.R4.text, result.explanation]) {
    const [packages, network] = text.split(". ");
    assert.doesNotMatch(packages, /alcance de rede|exposição de rede/);
    assert.match(packages, /vulnerabilidades.*pacotes de software/);
    assert.match(packages, /EC2.*ECR.*Lambda/);
    assert.match(network ?? "", /alcance de rede .*somente (?:em|para) instâncias EC2/);
    assert.doesNotMatch(network, /ECR|Lambda/);
  }
});

test("todo serviço aparece como resposta correta e toda escolha inadequada tem justificativa própria", () => {
  const solutions = Object.values(challengeSolutions(securityCenter)).flat();
  for (const id of ids) assert.ok(solutions.includes(id), `${id} nunca é resposta correta`);
  for (const slot of securityCenter.slots) {
    assert.deepEqual(Object.keys(slot.assessments).sort(), [...ids].sort(), slot.id);
    for (const option of securityCenter.options) {
      const result = evaluateChallengeChoice(securityCenter, slot, option);
      assert.ok(result.explanation?.length > 40, `${slot.id}/${option.id} sem justificativa`);
      assert.ok(result.explanation.includes(option.name) || result.explanation.includes(option.name.replace(/^(AWS|Amazon) /, "")) || /Security Hub|Trusted Advisor/.test(result.explanation));
    }
  }
});

test("escolher nada não atende e não quebra a avaliação", () => {
  for (const slot of securityCenter.slots) assert.equal(evaluateChallengeChoice(securityCenter, slot, undefined).ok, false);
});

test("o conteúdo respeita as fronteiras com #145 e #146 e não promete segurança total", () => {
  const all = JSON.stringify(securityCenter);
  for (const forbidden of [/CloudWatch/, /\bConfig\b/, /Artifact/, /Audit Manager/, /\bKMS\b/, /Secrets Manager/, /Certificate Manager/, /criptograf/i, /Macie/, /Detective/]) {
    assert.doesNotMatch(all, forbidden, `fora do escopo da #144: ${forbidden}`);
  }
  assert.ok(!securityCenter.options.some(({ id }) => ["cloudtrail", "config", "cloudwatch", "artifact", "kms", "secrets-manager", "acm"].includes(id)));
  // CloudTrail só aparece como fonte de dados do GuardDuty.
  for (const match of all.matchAll(/CloudTrail/g)) assert.match(all.slice(Math.max(0, match.index - 160), match.index), /GuardDuty/);
  // A única frase que cita "substitui" e "garante" é a premissa de escopo, que nega as duas ideias.
  const scope = securityCenter.assumptions.find(([title]) => title === "Escopo")[1];
  assert.match(scope, /Nenhum serviço substitui os outros/);
  assert.match(scope, /não garante segurança total/);
  assert.doesNotMatch(all.replace(scope, ""), /substitui|garante (a )?segurança|explor(ar|e|ação) (uma )?(falha|vulnerabilidade)|invadir|simul(e|ar) um ataque/i);
  assert.doesNotMatch(all, /US\$|\bpreço de \d|por mês/i);
});

test("o desafio é conceitual: referências oficiais, data de fonte e dicas presentes", () => {
  assert.equal(securityCenter.factsCheckedAt, "2026-12-11");
  assert.ok(securityCenter.references.every(([, url]) => /^https:\/\/docs\.aws\.amazon\.com\//.test(url)));
  assert.equal(securityCenter.layout.kind, "cards");
  assert.equal(securityCenter.slots.length, 7);
  assert.equal(Object.keys(securityCenter.requirements).length, 7);
  assert.ok(securityCenter.hints.length >= 1);
});

test("OP 5: as premissas não antecipam a escolha e o ECR é expandido na primeira menção", () => {
  const premises = securityCenter.assumptions.map(([, text]) => text).join(" ");
  assert.doesNotMatch(premises, /WAF|Inspector|Shield|GuardDuty|Security Hub|Firewall Manager|Trusted Advisor/);
  assert.match(securityCenter.requirements.R4.text, /Amazon Elastic Container Registry \(Amazon ECR\)/);
  assert.equal(securityCenter.layout.choiceLabel, "Escolher serviço");
});
