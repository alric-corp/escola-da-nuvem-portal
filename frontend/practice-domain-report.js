import { practiceExamById } from "./practice-content.js";
import { questionById } from "./practice.js";

// Critério de estudo do portal aprovado na Batch 03 (#241).
export const DOMAIN_MEETS_PERCENT = 75;
export const DOMAIN_MIN_EVALUATED = 8;

const count = (value) => Number.isInteger(value) && value >= 0 ? value : 0;
const percentOf = (part, total) => total > 0 ? Math.round(part / total * 100) : null;

function criteriaFrom({ meetsPercent, minEvaluated } = {}) {
  if (meetsPercent === undefined && minEvaluated === undefined) {
    meetsPercent = DOMAIN_MEETS_PERCENT;
    minEvaluated = DOMAIN_MIN_EVALUATED;
  }
  const meets = Number.isFinite(meetsPercent) && meetsPercent >= 0 && meetsPercent <= 100 ? meetsPercent : null;
  const min = Number.isInteger(minEvaluated) && minEvaluated >= 1 ? minEvaluated : null;
  return { meetsPercent: meets, minEvaluated: min, classified: meets !== null && min !== null };
}

// Associa as questões ao domínio sem corrigir de novo. Os acertos usam a lista de erros do resultado.
function attemptDomains(attempt, wrongIds) {
  if (!attempt || !Array.isArray(attempt.questionIds) || !attempt.answers || typeof attempt.answers !== "object") return null;
  const counts = new Map();
  for (const id of attempt.questionIds) {
    const question = questionById(id, attempt.examId);
    if (!question) return null;
    const given = attempt.answers[id];
    const complete = Array.isArray(given) && given.length === question.correct.length;
    const domain = counts.get(question.domain) ?? { total: 0, correct: 0, unanswered: 0 };
    domain.total++;
    if (wrongIds && !wrongIds.has(id)) domain.correct++;
    if (!complete) domain.unanswered++;
    counts.set(question.domain, domain);
  }
  return counts;
}

function verifiedAssociation(result, source, metadata, attempt, counts, wrongIds) {
  const exam = practiceExamById(attempt.examId);
  if (!exam || (attempt.bankVersion != null && attempt.bankVersion !== exam.bankId) ||
      !counts || !wrongIds || !metadata.length || !Array.isArray(source?.domains) || !Array.isArray(result?.domains)) return false;
  const ids = new Set(attempt.questionIds);
  const fields = ["total", "correct", "incorrect", "answered", "unanswered"];
  if (ids.size !== attempt.questionIds.length || source.total !== ids.size ||
      source.incorrect !== wrongIds.size || source.wrongIds.length !== wrongIds.size ||
      !Array.isArray(result.wrongIds) || result.wrongIds.length !== wrongIds.size || result.wrongIds.some((id) => !wrongIds.has(id)) ||
      source.correct + source.incorrect !== source.total || source.answered + source.unanswered !== source.total ||
      source.correct > source.answered || source.percent !== result.percent ||
      !Number.isInteger(source.percent) || source.percent < 0 || source.percent > 100 ||
      fields.some((field) => !Number.isInteger(source[field]) || source[field] < 0 || source[field] !== result[field]) ||
      [...wrongIds].some((id) => !ids.has(id))) return false;
  const officialIds = new Set(metadata.map(({ id }) => id));
  if (officialIds.size !== metadata.length || [...counts.keys()].some((id) => !officialIds.has(id))) return false;
  const matches = (rows) => rows.length === officialIds.size && metadata.every(({ id }) => {
    const actual = rows.find((row) => row?.id === id);
    const expected = counts.get(id);
    return actual?.total === (expected?.total ?? 0) && actual.correct === (expected?.correct ?? 0) &&
      (actual.total ? Number.isInteger(actual.percent) && actual.percent >= 0 && actual.percent <= 100 : actual.percent === null);
  });
  return matches(source.domains) && matches(result.domains);
}

function stateOf(total, correct, criteria, classification) {
  if (classification === "unconfirmed" || classification === "unavailable") return "measured";
  if (total === 0) return "not_evaluated";
  if (!criteria.classified) return "measured";
  if (total < criteria.minEvaluated) return "insufficient_evidence";
  return correct * 100 >= total * criteria.meetsPercent ? "meets" : "needs_improvement";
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
  const metadata = Array.isArray(certification?.domains) ? certification.domains : [];
  const source = attempt?.remoteResult ?? result;
  const wrongIds = Array.isArray(source?.wrongIds) ? new Set(source.wrongIds) : null;
  const counts = attemptDomains(attempt, wrongIds);
  let classification = null;
  if (criteria.classified) {
    if (!attempt?.completedAt || attempt.transitionPending || options?.confirmed === false) classification = "unconfirmed";
    else classification = verifiedAssociation(result, source, metadata, attempt, counts, wrongIds) ? "ready" : "unavailable";
  }
  const entries = Array.isArray(result?.domains) ? result.domains : [];
  const domains = metadata.map((meta) => {
    const entry = entries.find((item) => item?.id === meta.id);
    const domainTotal = count(entry?.total), correct = Math.min(count(entry?.correct), domainTotal);
    const percent = domainTotal === 0 ? null : Number.isInteger(entry?.percent) ? entry.percent : percentOf(correct, domainTotal);
    return { id: meta.id, title: meta.title, weight: Number.isInteger(meta.weight) ? meta.weight : null,
      total: domainTotal, share: percentOf(domainTotal, total), correct, incorrect: domainTotal - correct,
      unanswered: counts ? counts.get(meta.id)?.unanswered ?? 0 : null, percent,
      state: stateOf(domainTotal, correct, criteria, classification) };
  });
  return { overall, criteria, classification, domains, unassigned: Math.max(0, total - domains.reduce((sum, domain) => sum + domain.total, 0)) };
}
