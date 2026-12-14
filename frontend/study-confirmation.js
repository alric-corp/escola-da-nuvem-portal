import { practiceModePath } from "./practice-navigation.js";

// #192 · Política operacional inicial aprovada na D2.
export const studyConfirmationPolicyD2 = Object.freeze({
  intervalMs: 24 * 60 * 60 * 1000,
  minQuestions: 3,
  maxQuestions: 5,
  passingNumerator: 4,
  passingDenominator: 5,
  allowPracticeAsStudy: true,
  practiceFallback: true,
});

const dayInBrasilia = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const contentRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const time = (at) => Number.isSafeInteger(at) && at > 0 && at <= 8_640_000_000_000_000;
const textOrder = (left, right) => left < right ? -1 : left > right ? 1 : 0;
const nonempty = (value) => typeof value === "string" && value.length > 0;
const key = (...parts) => JSON.stringify(parts);
const bankKey = ({ examId, bankId, bankVersion }) => key(examId, bankId, bankVersion);
const goodResult = (item) => item.outcome === "correct" || item.outcome === "error";
const matchesScope = (scope, source) => source && source.ownerId === scope.ownerId && source.certificationId === scope.certificationId;
const bankFields = ["examId", "bankId", "bankVersion"];
const validBank = (item) => bankFields.every((field) => nonempty(item[field]));
const forTopic = (item, topicRef) => Array.isArray(item?.primaryRefs) && item.primaryRefs.includes(topicRef);
const exposureKnown = (snapshot) => snapshot?.status === "ready" && typeof snapshot.classify === "function" &&
  !snapshot.limited && !snapshot.unresolved && !snapshot.pending && !snapshot.conflicts;
const validPolicy = (policy) => policy && time(policy.intervalMs) &&
  Number.isSafeInteger(policy.minQuestions) && policy.minQuestions > 0 &&
  Number.isSafeInteger(policy.maxQuestions) && policy.maxQuestions >= policy.minQuestions &&
  Number.isSafeInteger(policy.passingNumerator) && policy.passingNumerator > 0 &&
  Number.isSafeInteger(policy.passingDenominator) && policy.passingDenominator >= policy.passingNumerator;

function eligibleItems(ordered, exposure) {
  const groupByQuestion = new Map();
  for (const { questionId, group } of ordered) {
    if (!Number.isSafeInteger(questionId) || questionId <= 0 || !nonempty(group)) continue;
    const previous = groupByQuestion.get(questionId);
    groupByQuestion.set(questionId, previous === undefined || previous === group ? group : null);
  }
  const groups = new Set(), questionIds = new Set(), selected = [];
  for (const item of ordered) {
    if (!nonempty(item.group) || groupByQuestion.get(item.questionId) !== item.group ||
        groups.has(item.group) || questionIds.has(item.questionId) || exposure.classify(item) !== "no-evidence") continue;
    groups.add(item.group);
    questionIds.add(item.questionId);
    selected.push(item);
  }
  return selected;
}

function selectStock(candidates, certificationId, topicRef, exposure, policy) {
  const banks = new Map();
  for (const candidate of candidates) {
    if (!forTopic(candidate, topicRef) || !validBank(candidate) || candidate.available === false ||
        (candidate.certificationId !== undefined && candidate.certificationId !== certificationId)) continue;
    const id = bankKey(candidate);
    const bank = banks.get(id) ?? [];
    bank.push(candidate);
    banks.set(id, bank);
  }
  return [...banks].map(([id, bank]) => ({ id, items: eligibleItems(bank.sort((a, b) => a.questionId - b.questionId), exposure) }))
    .filter(({ items }) => items.length >= policy.minQuestions)
    .sort((a, b) => b.items.length - a.items.length || textOrder(a.id, b.id))[0]?.items.slice(0, policy.maxQuestions) ?? [];
}

function completedEvidence(attempt, topicItems, studiedAt, policy, exposureAt, periodUntil) {
  if (!studiedAt || attempt.status !== "completed" || !time(attempt.startedAt) ||
      attempt.startedAt < studiedAt + policy.intervalMs) return null;
  const prior = exposureAt?.({ before: attempt.startedAt, excludeAttempt: { id: attempt.id, examId: attempt.examId } });
  if (!exposureKnown(prior)) return null;

  // A ordem é a atribuída na tentativa. Uma omissão da amostra não é trocada por um item posterior.
  const sample = eligibleItems(topicItems, prior).slice(0, policy.maxQuestions);
  if (sample.length < policy.minQuestions || !sample.every(goodResult)) return null;
  const correct = sample.filter(({ outcome }) => outcome === "correct").length;
  return {
    correct, total: sample.length, studiedAt, completedAt: attempt.completedAt, date: dayInBrasilia.format(attempt.completedAt),
    passed: correct * policy.passingDenominator >= sample.length * policy.passingNumerator,
    ...(time(periodUntil) ? { afterPeriod: attempt.completedAt >= periodUntil } : {}),
  };
}

function orderedAttempts(scope, history, now) {
  // A origem entrega resultados confirmados e já conciliados, com questões na ordem atribuída.
  return history.attempts.filter((attempt) => attempt && nonempty(attempt.id) && validBank(attempt) &&
    (attempt.ownerId === undefined || attempt.ownerId === scope.ownerId) &&
    (attempt.certificationId === undefined || attempt.certificationId === scope.certificationId) &&
    attempt.confirmed !== false && ["completed", "expired"].includes(attempt.status) &&
    time(attempt.completedAt) && attempt.completedAt <= now &&
    (!time(attempt.startedAt) || attempt.startedAt <= attempt.completedAt) && Array.isArray(attempt.items))
    .sort((a, b) => a.completedAt - b.completedAt || textOrder(key(a.examId, a.id), key(b.examId, b.id)));
}

function currentReading(scope, readings, topicRef, contentVersion, now) {
  const reading = matchesScope(scope, readings) && readings.status === "ready" ? readings.record : null;
  return nonempty(contentVersion) && reading?.ref === topicRef && reading.studiedVersion === contentVersion &&
    reading.confirmed === true && time(reading.studiedAt) && reading.studiedAt <= now ? reading.studiedAt : null;
}

/**
 * Deriva um tema de um histórico normalizado de uma conta. Os itens da tentativa trazem resultado
 * já avaliado, referência principal e grupo editorial. exposureAt usa atribuições anteriores ao
 * instante solicitado, sem incluir a tentativa avaliada. A função não abre nem grava tentativas.
 */
export function deriveStudyConfirmation({
  ownerId, certificationId, topicRef, now, contentVersion, history, readings, exposureAt,
  candidates = [], practiceAvailable = false, periodUntil,
}, policy) {
  const scope = { ownerId, certificationId };
  const empty = { topicRef, state: null, errorAt: null, studiedAt: null, eligibleAt: null, result: null, action: null };
  if (!nonempty(ownerId) || !nonempty(certificationId) || typeof topicRef !== "string" || !contentRef.test(topicRef) ||
      !time(now) || !matchesScope(scope, history)) {
    return { ...empty, reason: "history-unavailable" };
  }
  const historyReady = history.status === "ready" && Array.isArray(history.attempts);
  if (!historyReady && history.status !== "unavailable") {
    return { ...empty, reason: history.status === "loading" ? "history-loading" : "history-unavailable" };
  }

  if (!validPolicy(policy)) return { ...empty, reason: "policy-unavailable" };

  const practiceAction = policy.practiceFallback && practiceAvailable
    ? { key: "study-confirmation:practice", kind: "study-confirmation-practice", topicRef,
      area: "practice", path: practiceModePath(certificationId, "quick") }
    : null;
  const readingsInScope = matchesScope(scope, readings);
  const readingReady = readingsInScope && readings.status === "ready";
  const readingAt = currentReading(scope, readings, topicRef, contentVersion, now);
  if (!historyReady) {
    return { ...empty, studiedAt: readingAt, reason: "history-unavailable", action: practiceAction };
  }
  let errorAt = null, practicedAt = null, result = null;
  let latestCompletionWithoutStart = null;
  const studyAt = () => {
    const times = [readingAt, practicedAt].filter((at) => at !== null && at > errorAt);
    return times.length ? Math.min(...times) : null;
  };
  const seen = new Set();
  for (const attempt of orderedAttempts(scope, history, now)) {
    const id = key(attempt.examId, attempt.id);
    if (seen.has(id)) continue;
    seen.add(id);
    const topicItems = attempt.items.filter((item) => forTopic(item, topicRef));
    if (!topicItems.length || topicItems.some((item) => bankFields.some((field) => item[field] !== undefined && item[field] !== attempt[field]))) continue;
    if (attempt.status === "completed" && !time(attempt.startedAt)) latestCompletionWithoutStart = attempt.completedAt;
    const cycleConfirmed = result?.passed && result.completedAt >= errorAt;
    if (readingReady && errorAt !== null && !cycleConfirmed && attempt.completedAt > errorAt) {
      const evidence = completedEvidence(attempt, topicItems, studyAt(), policy, exposureAt, periodUntil);
      if (evidence) {
        result = evidence;
        if (!evidence.passed) {
          errorAt = attempt.completedAt;
          practicedAt = null;
        }
        continue;
      }
    }
    if (topicItems.some(({ outcome }) => outcome === "error")) {
      if ((errorAt === null || attempt.completedAt > errorAt) && (!result || attempt.completedAt > result.completedAt)) {
        errorAt = attempt.completedAt;
        practicedAt = null;
      }
    } else if (policy.allowPracticeAsStudy && !cycleConfirmed && errorAt !== null && practicedAt === null &&
        attempt.mode === "study" && attempt.status === "completed" && time(attempt.startedAt) &&
        attempt.startedAt > errorAt && topicItems.some(goodResult)) {
      practicedAt = attempt.completedAt;
    }
  }

  if (errorAt === null) return { ...empty, reason: "no-error" };
  const studiedAt = studyAt();
  const eligibleAt = studiedAt === null ? null : studiedAt + policy.intervalMs;
  const derived = { ...empty, errorAt, studiedAt, eligibleAt, result };
  if (result && result.completedAt >= errorAt && (result.passed || studiedAt === null)) {
    return { ...derived, state: "resultado-posterior", reason: result.passed ? null : "reestudo" };
  }
  if (studiedAt === null) return { ...derived, state: "erro-recente", reason: readingReady ? "need-study" : "reading-unavailable" };
  if (!readingReady) {
    const action = now >= eligibleAt && readingsInScope && readings.status === "unavailable" ? practiceAction : null;
    return { ...derived, state: "estudado", reason: "reading-unavailable", action };
  }
  if (now < eligibleAt) return { ...derived, state: "estudado", reason: "spacing" };
  // Uma conclusão nesse intervalo pode pertencer à janela de confirmação, mas o início ficou sem prova.
  if (latestCompletionWithoutStart !== null && latestCompletionWithoutStart >= eligibleAt) {
    return { ...derived, state: "estudado", reason: "start-time-unavailable", action: practiceAction };
  }

  const exposure = exposureAt?.({ before: now, excludeAttempt: null });
  const hasExposure = exposureKnown(exposure);
  const stock = hasExposure ? selectStock(candidates, certificationId, topicRef, exposure, policy) : [];
  if (!stock.length) {
    const reason = hasExposure ? "insufficient-stock" : "exposure-unavailable";
    return { ...derived, state: "estudado", reason, action: practiceAction };
  }
  const { examId, bankId, bankVersion } = stock[0];
  return { ...derived, state: "elegivel", reason: null, action: {
    key: "study-confirmation:" + topicRef, kind: "study-confirmation", topicRef, area: "practice",
    examId, bankId, bankVersion, questionIds: stock.map(({ questionId }) => questionId),
  } };
}

/** Mantém a ordem do plano existente. O4 usa a vaga livre ou ocupa o lugar do treino rápido genérico. */
export function withStudyConfirmation({ recommendations, topics, activeExam, prescription }) {
  const plan = recommendations.filter(({ kind }) => !["study-confirmation", "study-confirmation-practice"].includes(kind)).slice(0, 3);
  if (activeExam || ["loading", "unavailable", "error"].includes(prescription?.status)) return plan;
  const covered = new Set([...(prescription?.topicRefs ?? []), ...plan.flatMap(({ topicRef, key }) => [topicRef, key])]);
  const actions = topics.map(({ action }) => action)
    .filter((action) => action && !covered.has(action.topicRef))
    .filter((action) => action.kind !== "study-confirmation-practice" ||
      !plan.some(({ area, path }) => area === action.area && path === action.path));
  const action = actions.find(({ kind }) => kind === "study-confirmation") ?? actions[0];
  if (!action) return plan;
  if (plan.length < 3) return [...plan, action];
  return plan[2].kind === "quick" ? [...plan.slice(0, 2), action] : plan;
}
