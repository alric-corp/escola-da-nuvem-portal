import { sameAnswers } from "./practice.js";
import { attemptFromRecord } from "./practice-sync.js";

const rollingPeriods = [7, 30, 90];
const keyFor = (...parts) => JSON.stringify(parts);
const compareKey = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const contentRef = /^[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isContentRef = (ref) => typeof ref === "string" && contentRef.test(ref);
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const bankVersionOf = (attempt) => attempt.bankVersion ?? attempt.examId;
const attemptStatus = (attempt) => attempt.status ?? (attempt.timedOut ? "expired" : "completed");
const isTerminalResult = (attempt) => ["completed", "expired"].includes(attemptStatus(attempt)) &&
  Number.isSafeInteger(attempt.completedAt) && attempt.completedAt > 0;
const isQuestionId = (id) => Number.isSafeInteger(id) && id > 0;
const questionIds = (attempt) => Array.isArray(attempt.questionIds) ? attempt.questionIds.filter(isQuestionId) : [];
const selection = (attempt, id) => attempt.answers?.[id] ?? [];

export function readLearningAnalyticsHistory({ ownerId, certificationId, models, sync, localAvailable = true }) {
  if (!ownerId || (sync && (sync.ownerId !== ownerId || sync.certification !== certificationId))) {
    return { source: null, status: "unavailable", attempts: [] };
  }
  if (!sync) {
    const attempts = localAvailable ? [...models.values()].flatMap(({ history }) => history) : [];
    return { source: "local", status: localAvailable ? "ready" : "unavailable", attempts };
  }
  const syncStatus = sync.status();
  const changes = sync.pending("attempt");
  const conflicts = changes.filter(({ status }) => status === "conflict").length;
  const ready = sync.hasLoaded("attempt");
  const unavailable = ["offline", "unavailable"].includes(syncStatus) || sync.issues?.().access;
  const records = ready ? sync.records("attempt") : [];
  const attempts = records.flatMap((record) => {
    const { id, version: syncVersion, data } = record ?? {};
    if (!data || !Number.isSafeInteger(syncVersion) || syncVersion < 1) return [];
    const { examId, bankVersion, status, mode, completedAt, questionIds } = data;
    // Uma versão sem banco disponível ainda informa o alcance do histórico. Suas respostas não entram no cálculo.
    return [attemptFromRecord(record) ??
      { id, syncVersion, examId, bankVersion, status, mode, completedAt, questionIds, unscorable: true }];
  });
  return { source: "confirmed", status: ready ? "ready" : unavailable ? "unavailable" : "loading",
    syncStatus, pending: changes.length - conflicts, conflicts, ownerId, certificationId,
    unresolved: records.length - attempts.length, attempts };
}

function analysisPeriod(filters, range, now) {
  if (range !== undefined) {
    const { from, until } = range;
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(until) || from >= until) {
      throw new RangeError("O período requer início inclusivo e fim exclusivo válidos.");
    }
    return { days: null, from, until };
  }
  const requested = Number(filters.days);
  const days = rollingPeriods.includes(requested) ? requested : 30;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + 1 - days);
  return { days, from: start.getTime(), until: now + 1 };
}

function withinPeriod(attempt, { from, until }, now) {
  return isTerminalResult(attempt) && from <= attempt.completedAt && attempt.completedAt < until &&
    attempt.completedAt <= now;
}

function resultSignature(attempt) {
  const unique = new Set(questionIds(attempt));
  const ids = [...unique].sort((a, b) => a - b);
  const remoteErrors = errorIds(attempt, unique);
  const answers = ids.map((id) => {
    const options = selection(attempt, id);
    return [id, Array.isArray(options) ? [...options].sort() : null];
  });
  return keyFor(bankVersionOf(attempt), attemptStatus(attempt), attempt.mode, attempt.completedAt, canReadAnswers(attempt),
    answers, remoteErrors ? [...remoteErrors].sort((a, b) => a - b) : null);
}

export function newestByAttempt(attempts, details) {
  const latest = new Map();
  for (const attempt of attempts) {
    if (typeof attempt.examId !== "string" || !attempt.examId || typeof attempt.id !== "string" || !attempt.id) continue;
    const key = keyFor(attempt.examId, attempt.id);
    const revision = attempt.syncVersion ?? 0;
    const previous = latest.get(key);
    if (!previous || revision > previous.revision) {
      latest.set(key, { key, attempt, revision, conflicts: [] });
    } else if (revision === previous.revision && (resultSignature(attempt) !== resultSignature(previous.attempt) ||
      (details && details(attempt) !== details(previous.attempt)))) {
      previous.conflicts.push(attempt);
    }
  }
  return latest.values();
}

function scoredAnswer(attempt, question, remoteErrors) {
  const answers = selection(attempt, question.id);
  if (!Array.isArray(answers)) return "unscorable";
  if (!answers.length) return "omitted";
  if (answers.length > question.correct.length || new Set(answers).size !== answers.length ||
      !answers.every((answer) => question.options.some(({ id }) => id === answer))) return "unscorable";
  if (answers.length < question.correct.length) return "partial";
  const incorrect = remoteErrors ? remoteErrors.has(question.id) : !sameAnswers(question, answers);
  return incorrect ? "errors" : "correct";
}

function errorIds(attempt, ids) {
  const result = attempt.remoteResult;
  if (!result || result.total !== ids.size || !Array.isArray(result.wrongIds) ||
      result.incorrect !== result.wrongIds.length || !result.wrongIds.every((id) => ids.has(id))) return null;
  const errors = new Set(result.wrongIds);
  return errors.size === result.incorrect ? errors : null;
}

function addObservation(topics, entry, identity, attemptKey, at, incorrect) {
  const topic = topics.get(entry.key) ?? {
    ...entry, answered: 0, errors: 0, errorAttempts: new Set(), questions: new Map(), latestErrorAt: null,
  };
  const key = keyFor(identity.examId, identity.bankVersion, identity.questionId);
  const question = topic.questions.get(key) ?? {
    ...identity, answered: 0, errors: [], latestCorrectAt: null,
  };
  topic.answered++;
  question.answered++;
  if (incorrect) {
    topic.errors++;
    question.errors.push({ attemptKey, at });
    topic.errorAttempts.add(attemptKey);
    topic.latestErrorAt = Math.max(topic.latestErrorAt ?? at, at);
  } else {
    question.latestCorrectAt = Math.max(question.latestCorrectAt ?? at, at);
  }
  topic.questions.set(key, question);
  topics.set(entry.key, topic);
}

const contrastKey = (first, second) => first < second ? keyFor(first, second) : keyFor(second, first);

function indexConfusionMap(map) {
  if (map === undefined) return { status: "no-map" };
  if (map?.status === "loading") return { status: "loading" };
  if (!nonempty(map?.certificationId) || !Number.isSafeInteger(map.version) || map.version < 1 || !Array.isArray(map.rows) ||
      (map.contrasts !== undefined && !Array.isArray(map.contrasts))) return { status: "unavailable" };

  const rows = new Map();
  for (const row of map.rows) {
    const { examId, bankVersion, questionId, options } = row ?? {};
    const key = keyFor(examId, bankVersion, questionId);
    if (!nonempty(examId) || !nonempty(bankVersion) || !isQuestionId(questionId) || rows.has(key) ||
        !options || typeof options !== "object" || Array.isArray(options) ||
        !Object.values(options).every(isContentRef)) return { status: "unavailable" };
    rows.set(key, options);
  }
  if (!rows.size) return { status: "no-map" };

  const contrasts = new Map();
  for (const item of map.contrasts ?? []) {
    const { chosenRef, correctRef, contrastRef } = item ?? {};
    if (!isContentRef(chosenRef) || !isContentRef(correctRef) || chosenRef === correctRef ||
        !isContentRef(contrastRef) || !contrastRef.startsWith("c:")) return { status: "unavailable" };
    const key = contrastKey(chosenRef, correctRef);
    if (contrasts.has(key) && contrasts.get(key) !== contrastRef) return { status: "unavailable" };
    contrasts.set(key, contrastRef);
  }
  return { status: "ready", certificationId: map.certificationId, rows, contrasts };
}

function collectConfusion(analysis, { certificationId, identity, question, chosen, attemptKey, at }) {
  const { index, coverage, pairs } = analysis;
  const [correct] = question.correct;
  // Quando o resultado confirmado diverge da chave editorial, não há par confiável.
  if (question.correct.length !== 1 || chosen === correct || !question.options.some(({ id }) => id === correct) ||
      (index.certificationId && index.certificationId !== certificationId)) return;

  coverage.eligibleErrors++;
  const identityKey = keyFor(identity.examId, identity.bankVersion, identity.questionId);
  const choices = index.rows?.get(identityKey);
  const chosenRef = choices?.[chosen], correctRef = choices?.[correct];
  if (!chosenRef || !correctRef || chosenRef === correctRef) return;

  coverage.mappedErrors++;
  const pairKey = keyFor(chosenRef, correctRef);
  const pair = pairs.get(pairKey) ?? {
    chosenRef, correctRef, occurrences: 0, attempts: new Set(), questions: new Set(), latestAt: at,
  };
  pair.occurrences++;
  pair.attempts.add(attemptKey);
  pair.questions.add(identityKey);
  pair.latestAt = Math.max(pair.latestAt, at);
  pairs.set(pairKey, pair);
}

function summarizeConfusions({ index, coverage, pairs }) {
  if (index.status !== "ready") return { status: index.status, coverage, items: [] };
  const items = [...pairs.values()].filter(({ attempts, occurrences }) => attempts.size >= 2 && occurrences >= 2)
    .map(({ attempts, questions, ...pair }) => ({ ...pair, distinctAttempts: attempts.size, distinctQuestions: questions.size }))
    .sort((a, b) => b.distinctAttempts - a.distinctAttempts || b.occurrences - a.occurrences || b.latestAt - a.latestAt ||
      compareKey(a.chosenRef, b.chosenRef) || compareKey(a.correctRef, b.correctRef))
    .slice(0, 3)
    .map((item) => {
      const contrastRef = index.contrasts.get(contrastKey(item.chosenRef, item.correctRef));
      return contrastRef ? { ...item, contrastRef } : item;
    });
  let status = "insufficient-sample";
  if (items.length) status = "ready";
  else if (!coverage.eligibleErrors) status = "no-evaluable-errors";
  else if (!coverage.mappedErrors) status = "no-mapping";
  return { status, coverage, items };
}

function summarizeAttempt(attempt, key, bankVersion, { exam, questions }, primaryReferences, totals, topics, confusions) {
  const ids = new Set(attempt.questionIds);
  const remoteErrors = errorIds(attempt, ids);
  for (const questionId of ids) {
    const question = questions.get(questionId);
    const result = question ? scoredAnswer(attempt, question, remoteErrors) : "unscorable";
    totals[result]++;
    const identity = { examId: attempt.examId, bankVersion, questionId };
    if (result === "errors") {
      collectConfusion(confusions, { certificationId: exam.certificationId, identity, question,
        chosen: selection(attempt, questionId)[0], attemptKey: key, at: attempt.completedAt });
    }
    if (!primaryReferences || (result !== "correct" && result !== "errors")) continue;
    const entries = new Map(primaryReferences(bankVersion, questionId).map((entry) => [entry.key, entry]));
    if (!entries.size) {
      totals.unmapped++;
      if (result === "errors") totals.unmappedErrors++;
    }
    for (const entry of entries.values()) {
      addObservation(topics, entry, identity, key, attempt.completedAt, result === "errors");
    }
  }
}

function summarizeTopic({ questions, errorAttempts, ...topic }) {
  const openAttempts = new Set();
  const open = { questions: 0, errors: 0, attempts: 0, latestErrorAt: null, recurring: false };
  const improvement = { sameQuestion: 0, resolved: 0, otherQuestion: 0 };
  const items = [...questions.entries()].sort(([a], [b]) => compareKey(a, b));
  const earliestErrors = items.filter(([, item]) => item.errors.length).map(([key, item]) => ({
    key, at: item.errors.reduce((first, error) => Math.min(first, error.at), Infinity),
  })).sort((a, b) => a.at - b.at || compareKey(a.key, b.key));
  const [first, second] = earliestErrors;
  const details = items.map(([key, { errors, latestCorrectAt, ...item }]) => {
    const outstanding = errors.filter(({ at }) => latestCorrectAt === null || at >= latestCorrectAt);
    if (errors.some(({ at }) => latestCorrectAt !== null && at < latestCorrectAt)) improvement.sameQuestion++;
    if (errors.length && !outstanding.length) improvement.resolved++;
    const otherError = key === first?.key ? second : first;
    if (otherError && latestCorrectAt > otherError.at) improvement.otherQuestion++;
    if (outstanding.length) open.questions++;
    for (const { at, attemptKey } of outstanding) {
      openAttempts.add(attemptKey);
      open.latestErrorAt = Math.max(open.latestErrorAt ?? at, at);
    }
    open.errors += outstanding.length;
    return { ...item, errors: errors.length, openErrors: outstanding.length, latestCorrectAt,
      latestErrorAt: errors.reduce((latest, { at }) => Math.max(latest ?? at, at), null) };
  });
  open.attempts = openAttempts.size;
  open.recurring = open.questions >= 2 && open.attempts >= 2;
  const enough = topic.answered >= 3 && questions.size >= 2;
  return {
    ...topic, errorRate: topic.errors / topic.answered, errorAttempts: errorAttempts.size,
    recurring: earliestErrors.length >= 2 && errorAttempts.size >= 2, distinctQuestions: questions.size,
    status: !enough ? "insufficient-sample" : open.questions ? "attention" : topic.errors ? "improvement-observed" : "no-errors",
    open, improvement, questions: details,
  };
}

function byPriority(a, b) {
  return Number(b.open.recurring) - Number(a.open.recurring) ||
    b.errors * a.answered - a.errors * b.answered ||
    b.open.attempts - a.open.attempts || b.open.latestErrorAt - a.open.latestErrorAt ||
    b.answered - a.answered || compareKey(a.key, b.key);
}

function orderedTopics(topics) {
  const attention = [], others = [];
  for (const topic of topics.values()) {
    const entry = summarizeTopic(topic);
    (entry.status === "attention" ? attention : others).push(entry);
  }
  attention.sort(byPriority);
  others.sort((a, b) => compareKey(a.key, b.key));
  return [...attention.map((topic, index) => ({ ...topic, rank: index + 1 })),
    ...others.map((topic) => ({ ...topic, rank: null }))];
}

function analysisStatus(totals, topics, indexStatus) {
  if (!totals.attempts && !totals.conflictingAttempts) return "no-history";
  if (!totals.answered) return "no-evaluable-answers";
  if (indexStatus !== "ready") return indexStatus === "loading" ? "index-loading" : "index-unavailable";
  if (!totals.mapped) return "no-mapping";
  if (topics.some(({ rank }) => rank !== null)) return "ready";
  if (topics.every(({ status }) => status === "insufficient-sample") ||
      topics.some(({ status, open }) => status === "insufficient-sample" && open.questions)) return "insufficient-sample";
  if (topics.some(({ status }) => status === "improvement-observed")) return "improvement-observed";
  if (totals.mappedErrors) return "insufficient-sample";
  return totals.errors ? "no-mapped-errors" : "no-errors";
}

function canReadAnswers(attempt) {
  return !attempt.unscorable && Array.isArray(attempt.questionIds) && attempt.questionIds.length > 0 &&
    attempt.questionIds.every(isQuestionId);
}

function attemptType(attempt, version) {
  if (!version || !canReadAnswers(attempt)) return "unknown";
  if (!attempt.questionIds.every((id) => version.questions.has(id))) return "unknown";
  return new Set(attempt.questionIds).size === version.questions.size ? "complete" : "training";
}

export function buildLearningAnalytics({ history, exams, learning, confusionMap, filters = {}, range, now = Date.now() }) {
  const period = analysisPeriod(filters, range, now);
  const selected = {
    mode: ["study", "exam"].includes(filters.mode) ? filters.mode : "all",
    difficulty: exams.some(({ difficultyId }) => difficultyId === filters.difficulty) ? filters.difficulty : "all",
    type: ["complete", "training"].includes(filters.type) ? filters.type : "all",
  };
  const { attempts, ownerId, certificationId, unresolved, ...source } = history;
  const primaryReferences = learning?.primaryReferences;
  const indexStatus = primaryReferences ? "ready" : learning === null ? "unavailable" : "loading";
  const output = { period, filters: selected, history: source, indexStatus };
  if (source.status !== "ready") return { ...output, status: source.status, totals: null, topics: [],
    confusions: { status: source.status, coverage: null, items: [] } };

  const confusionIndex = indexConfusionMap(confusionMap);
  const confusions = { index: confusionIndex, pairs: new Map(),
    coverage: { eligibleErrors: 0, mappedErrors: confusionIndex.status === "ready" ? 0 : null } };
  const versions = new Map(exams.map((exam) => [keyFor(exam.id, exam.bankId),
    { exam, questions: new Map(exam.questions.map((question) => [question.id, question])) }]));
  const inScope = (attempt) => {
    if (!withinPeriod(attempt, period, now) || (selected.mode !== "all" && attempt.mode !== selected.mode)) return false;
    const version = versions.get(keyFor(attempt.examId, bankVersionOf(attempt)));
    return (selected.difficulty === "all" || version?.exam.difficultyId === selected.difficulty) &&
      (selected.type === "all" || attemptType(attempt, version) === selected.type);
  };
  const totals = { attempts: 0, expiredAttempts: 0, unscorableAttempts: 0, conflictingAttempts: 0,
    correct: 0, errors: 0, partial: 0, omitted: 0, unscorable: 0,
    unmapped: primaryReferences ? 0 : null, unmappedErrors: primaryReferences ? 0 : null };
  const topics = new Map();
  for (const { key, attempt, conflicts } of newestByAttempt(attempts)) {
    if (conflicts.length) {
      if ([attempt, ...conflicts].some(inScope)) totals.conflictingAttempts++;
      continue;
    }
    if (!inScope(attempt)) continue;
    totals.attempts++;
    if (attemptStatus(attempt) === "expired") totals.expiredAttempts++;
    const bankVersion = bankVersionOf(attempt);
    const version = versions.get(keyFor(attempt.examId, bankVersion));
    if (!version || !canReadAnswers(attempt)) {
      totals.unscorableAttempts++;
      totals.unscorable += new Set(questionIds(attempt)).size;
      continue;
    }
    summarizeAttempt(attempt, key, bankVersion, version, primaryReferences, totals, topics, confusions);
  }
  totals.answered = totals.correct + totals.errors;
  totals.incomplete = totals.partial + totals.omitted;
  totals.mapped = primaryReferences ? totals.answered - totals.unmapped : null;
  totals.mappedErrors = primaryReferences ? totals.errors - totals.unmappedErrors : null;
  const ranked = orderedTopics(topics);
  return { ...output, status: analysisStatus(totals, ranked, indexStatus), totals, topics: ranked,
    confusions: summarizeConfusions(confusions) };
}
