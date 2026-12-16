import { questionById } from "./practice.js";

// Critério educacional do portal, sem base oficial da AWS. Pendente de decisão do Owner (#241):
// enquanto uma das duas for null, nenhum domínio é classificado (estado neutro).
export const DOMAIN_MEETS_PERCENT = null;
export const DOMAIN_MIN_EVALUATED = null;

const count = (value) => Number.isInteger(value) && value >= 0 ? value : 0;
const percentOf = (part, total) => total > 0 ? Math.round(part / total * 100) : null;

function criteriaFrom({ meetsPercent = DOMAIN_MEETS_PERCENT, minEvaluated = DOMAIN_MIN_EVALUATED } = {}) {
  const meets = Number.isFinite(meetsPercent) && meetsPercent >= 0 && meetsPercent <= 100 ? meetsPercent : null;
  const min = Number.isInteger(minEvaluated) && minEvaluated >= 1 ? minEvaluated : null;
  return { meetsPercent: meets, minEvaluated: min, classified: meets !== null && min !== null };
}

// Questões sem resposta completa por domínio, a partir da tentativa. null quando não dá para derivar.
function unansweredByDomain(attempt) {
  if (!attempt || !Array.isArray(attempt.questionIds) || !attempt.answers || typeof attempt.answers !== "object") return null;
  const counts = new Map();
  for (const id of attempt.questionIds) {
    const question = questionById(id, attempt.examId);
    if (!question) return null;
    const given = attempt.answers[id];
    const complete = Array.isArray(given) && given.length === question.correct.length;
    counts.set(question.domain, (counts.get(question.domain) ?? 0) + (complete ? 0 : 1));
  }
  return counts;
}

function stateOf(total, percent, criteria) {
  if (total === 0) return "not_evaluated";
  if (!criteria.classified) return "measured";
  if (total < criteria.minEvaluated) return "insufficient_evidence";
  return percent >= criteria.meetsPercent ? "meets" : "needs_improvement";
}

/**
 * Relatório por domínio. Função pura: lê o resultado de practiceResult() sem alterá-lo nem recalcular a nota geral.
 * `weight` (peso oficial), `share` (distribuição real na tentativa) e `percent` (aproveitamento) são campos distintos.
 * `unassigned` conta questões da tentativa que não pertencem a nenhum domínio dos metadados.
 * Não há campo de aprovação oficial por domínio nem de probabilidade de aprovação.
 */
export function domainReport(result, certification, attempt, options) {
  const total = count(result?.total);
  const overall = { total, correct: count(result?.correct), incorrect: count(result?.incorrect), answered: count(result?.answered),
    unanswered: count(result?.unanswered), percent: Number.isInteger(result?.percent) ? result.percent : percentOf(count(result?.correct), total) };
  const criteria = criteriaFrom(options);
  const unanswered = unansweredByDomain(attempt);
  const entries = Array.isArray(result?.domains) ? result.domains : [];
  const domains = (Array.isArray(certification?.domains) ? certification.domains : []).map((meta) => {
    const entry = entries.find((item) => item?.id === meta.id);
    const domainTotal = count(entry?.total), correct = Math.min(count(entry?.correct), domainTotal);
    const percent = domainTotal === 0 ? null : Number.isInteger(entry?.percent) ? entry.percent : percentOf(correct, domainTotal);
    return { id: meta.id, title: meta.title, weight: Number.isInteger(meta.weight) ? meta.weight : null,
      total: domainTotal, share: percentOf(domainTotal, total), correct, incorrect: domainTotal - correct,
      unanswered: unanswered ? unanswered.get(meta.id) ?? 0 : null, percent, state: stateOf(domainTotal, percent, criteria) };
  });
  return { overall, criteria, domains, unassigned: Math.max(0, total - domains.reduce((sum, domain) => sum + domain.total, 0)) };
}
