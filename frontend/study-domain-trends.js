import { newestByAttempt } from "./learning-analytics.js";
import { DOMAIN_MIN_EVALUATED, domainReport } from "./practice-domain-report.js";
import { practiceAttemptKind } from "./practice-shortcuts.js";

const modes = ["study", "exam"];
const supportedPeriods = [7, 30, 90];
const terminal = new Set(["completed", "expired"]);
const assignments = new Set(["active", "completed", "expired", "discarded"]);
const time = (value) => Number.isSafeInteger(value) && value > 0;
const identified = (value) => typeof value === "string" && value.length > 0;
const emptyPeriod = () => ({
  attempts: 0, total: 0, correct: 0, percent: null,
  exposure: { confirmed: 0, notIdentified: 0, uncertain: 0 },
});

function previousPeriod({ from, days }) {
  const start = new Date(from);
  start.setDate(start.getDate() - days);
  return { from: start.getTime(), until: from };
}

function resultDetails({ startedAt, questionIds, remoteResult: result }) {
  const domains = Array.isArray(result?.domains) ? result.domains
    .map((row) => JSON.stringify([row?.id, row?.total, row?.correct, row?.percent])).sort() : null;
  return JSON.stringify([startedAt, questionIds?.length, result?.total, result?.correct,
    result?.incorrect, result?.answered, result?.unanswered, result?.percent, domains]);
}

function assignedQuestions(attempt, exam) {
  const ids = attempt.questionIds;
  if (!exam || attempt.bankVersion !== exam.bankId || !assignments.has(attempt.status) ||
      !Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) return null;
  const questions = ids.map((id) => exam.byId.get(id));
  return questions.every(Boolean) ? questions : null;
}

function exposureEntry(index, identity, attemptKey, attempt, question) {
  const entry = index.get(identity) ?? { firstKey: null, firstAt: Infinity, otherAt: Infinity, answeredAt: Infinity };
  index.set(identity, entry);
  // Uma atribuição sem data pode ter sido anterior. Ela nunca comprova uma resposta anterior.
  const began = time(attempt.startedAt) ? attempt.startedAt : 0;
  if (began < entry.firstAt) {
    entry.otherAt = entry.firstAt;
    entry.firstKey = attemptKey;
    entry.firstAt = began;
  } else if (attemptKey !== entry.firstKey) {
    entry.otherAt = Math.min(entry.otherAt, began);
  }
  const chosen = attempt.answers?.[question.id];
  if (!attempt.unscorable && terminal.has(attempt.status) && began && time(attempt.completedAt) &&
      began <= attempt.completedAt && Array.isArray(chosen) && chosen.length &&
      chosen.every((id) => question.options.some((option) => option.id === id))) {
    entry.answeredAt = Math.min(entry.answeredAt, attempt.completedAt);
  }
  return entry;
}

function exposureBefore(entry, key, startedAt, incomplete) {
  if (!time(startedAt)) return "uncertain";
  if (entry.answeredAt < startedAt) return "confirmed";
  const firstOther = entry.firstKey === key ? entry.otherAt : entry.firstAt;
  return incomplete || firstOther <= startedAt ? "uncertain" : "notIdentified";
}

function observedDifference(current, previous) {
  return (100 * (current.correct * previous.total - previous.correct * current.total)) /
    (current.total * previous.total);
}

function compare(current, previous, incomplete) {
  for (const row of [current, previous]) {
    if (row.total) row.percent = 100 * row.correct / row.total;
  }
  if (incomplete) return { state: "partial", difference: null };
  if (!current.total && !previous.total) return { state: "no-results", difference: null };
  if (!current.total || !previous.total) return { state: "one-period", difference: null };
  if (Math.min(current.total, previous.total) < DOMAIN_MIN_EVALUATED)
    return { state: "insufficient", difference: null };
  return { state: "compared", difference: observedDifference(current, previous) };
}

function descriptors(certification, selectedModes) {
  return certification.domains.map(({ id, title }) => ({
    id, title, modes: selectedModes.map((mode) => ({ mode, current: emptyPeriod(), previous: emptyPeriod() })),
  }));
}

/**
 * Observações de simulados tradicionais confirmados. O horário e a fronteira atuais vêm
 * do Learning Analytics, e o denominador é o resultado autoritativo associado ao domínio.
 */
export function buildStudyDomainTrends({ ownerId, certification, exams, history, period, filters, now }) {
  const days = Number(filters.days);
  if (!supportedPeriods.includes(days)) return null;
  const empty = { days, periods: null, domains: [], minEvaluated: DOMAIN_MIN_EVALUATED };
  if (history === undefined || history?.status === "loading") return { ...empty, status: "loading" };
  if (!ownerId || history?.source !== "confirmed" || history.status !== "ready" ||
      history.ownerId !== ownerId || history.certificationId !== certification.id ||
      !Array.isArray(history.attempts) || period?.days !== days || !time(period.from) || period.until !== now + 1)
    return { ...empty, status: "unavailable" };

  const periods = { current: { from: period.from, until: period.until }, previous: previousPeriod(period) };
  const selectedModes = modes.includes(filters.mode) ? [filters.mode] : modes;
  const domains = descriptors(certification, selectedModes);
  const scope = new Map(exams.filter(({ certificationId }) => certificationId === certification.id)
    .map((exam) => [exam.id, { ...exam, byId: new Map(exam.questions.map((question) => [question.id, question])) }]));
  const foreign = new Set(exams.filter(({ certificationId }) => certificationId !== certification.id).map(({ id }) => id));
  const snapshots = history.attempts.filter((attempt) => attempt && !foreign.has(attempt.examId));
  const partialRead = Boolean(history.pending || history.conflicts || history.unresolved ||
    ["offline", "unavailable"].includes(history.syncStatus));
  let incompleteExposure = partialRead || history.attempts.some((attempt) =>
    !attempt || !identified(attempt.id) || !identified(attempt.examId));
  const incompleteModes = new Set(incompleteExposure ? selectedModes : []);
  const index = new Map();
  const results = [];
  const periodOf = (at) => at >= periods.current.from && at < periods.current.until ? "current" :
    at >= periods.previous.from && at < periods.previous.until ? "previous" : null;
  const eligible = (mode) => selectedModes.includes(mode) || !modes.includes(mode);
  const markPartial = (mode) => {
    for (const candidate of selectedModes) {
      if (!modes.includes(mode) || candidate === mode) incompleteModes.add(candidate);
    }
  };
  const inComparison = (attempt, exam) => terminal.has(attempt.status) && eligible(attempt.mode) &&
    (!time(attempt.completedAt) || periodOf(attempt.completedAt)) &&
    (!filters.difficulty || filters.difficulty === "all" || !exam || exam.difficultyId === filters.difficulty);

  for (const { key, attempt, conflicts } of newestByAttempt(snapshots, resultDetails)) {
    const exam = scope.get(attempt.examId);
    if (conflicts.length) {
      incompleteExposure = true;
      for (const copy of [attempt, ...conflicts]) {
        if (inComparison(copy, exam)) markPartial(copy.mode);
      }
      continue;
    }
    const questions = assignedQuestions(attempt, exam);
    if (!questions || !Number.isSafeInteger(attempt.syncVersion) || attempt.syncVersion < 1 ||
        attempt.startedAt > now || attempt.completedAt > now) {
      incompleteExposure = true;
      if (inComparison(attempt, exam)) markPartial(attempt.mode);
      continue;
    }
    const exposure = questions.map((question) => ({
      domain: question.domain,
      entry: exposureEntry(index, JSON.stringify([exam.id, exam.bankId, question.id]), key, attempt, question),
    }));
    if (!inComparison(attempt, exam)) continue;

    const where = periodOf(attempt.completedAt);
    const type = practiceAttemptKind(attempt, exam).type;
    if (type !== "unknown" && filters.type && filters.type !== "all" && type !== filters.type) continue;
    const report = attempt.remoteResult && domainReport(attempt.remoteResult, certification, attempt);
    if (!where || type === "unknown" || attempt.unscorable || !modes.includes(attempt.mode) || report?.classification !== "ready") {
      markPartial(attempt.mode);
      continue;
    }
    results.push({ key, mode: attempt.mode, where, report, exposure, startedAt: attempt.startedAt });
  }

  const byDomain = new Map(domains.map(({ id, modes: rows }) => [id, new Map(rows.map((row) => [row.mode, row]))]));
  for (const { key, mode, where, report, exposure, startedAt } of results) {
    for (const { id, total, correct } of report.domains) {
      if (!total) continue;
      const row = byDomain.get(id).get(mode)[where];
      row.attempts++;
      row.total += total;
      row.correct += correct;
    }
    for (const { domain, entry } of exposure) {
      const row = byDomain.get(domain).get(mode)[where];
      row.exposure[exposureBefore(entry, key, startedAt, incompleteExposure)]++;
    }
  }
  for (const { modes: rows } of domains) {
    for (const row of rows) Object.assign(row, compare(row.current, row.previous, incompleteModes.has(row.mode)));
  }
  return { ...empty, periods, domains, status: incompleteModes.size ? "partial" : results.length ? "ready" : "no-results" };
}
