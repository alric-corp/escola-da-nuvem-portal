import { flashStats } from "./aws-flashcards.js";
import { practiceExamPath } from "./practice-navigation.js";
import { practiceResult, sameAnswers } from "./practice.js";

export const studyHistoryPeriods = [0, 7, 30, 90];
const modes = ["study", "exam"];
const kinds = ["s", "f", "c"];
const recentCount = 8;
const correctionDays = 30;
const nextContent = [
  "f:beneficios-da-nuvem", "f:responsabilidade-compartilhada", "f:elasticidade-e-resiliencia",
  "f:infraestrutura-global", "f:tipos-de-armazenamento",
];
const compareId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const countKinds = () => ({ s: 0, f: 0, c: 0 });
const emptyCounts = () => ({ total: 0, correct: 0, wrong: 0, incomplete: 0 });
const percent = ({ correct, total }) => total ? Math.round(100 * correct / total) : null;
const inRange = (value, from, to) => Number.isFinite(value) && from <= value && value <= to;

function periodStart(now, days) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1 - days);
  return date.getTime();
}

function weekStart(now) {
  return periodStart(now, (new Date(now).getDay() + 6) % 7 + 1);
}

function activity(exam, attempt, labels) {
  return {
    id: attempt.id, examId: exam.id, title: exam.title, path: practiceExamPath(exam), mode: attempt.mode,
    difficulty: exam.difficultyId, difficultyTitle: labels.get(exam.difficultyId),
    completedAt: attempt.completedAt, startedAt: attempt.startedAt, timedOut: attempt.timedOut,
    deadline: attempt.deadline, index: attempt.index, total: attempt.questionIds.length,
  };
}

function scoreActivity(info, attempt, questions) {
  const counts = emptyCounts();
  const domains = new Map();
  const confirmed = attempt.remoteResult && practiceResult(attempt);
  const errors = confirmed && new Set(confirmed.wrongIds);
  for (const id of attempt.questionIds) {
    const question = questions.get(id);
    if (!question) continue;
    const answers = attempt.answers[id] || [];
    const field = answers.length !== question.correct.length ? "incomplete" :
      (errors ? !errors.has(id) : sameAnswers(question, answers)) ? "correct" : "wrong";
    counts.total++;
    counts[field]++;
    const domain = domains.get(question.domain) || emptyCounts();
    domain.total++;
    domain[field]++;
    domains.set(question.domain, domain);
  }
  return { info: { ...info, ...counts, percent: confirmed?.percent ?? percent(counts) }, domains, attempt };
}

function sumCounts(items) {
  const total = emptyCounts();
  for (const item of items) {
    if (!item) continue;
    for (const key of Object.keys(total)) total[key] += item[key];
  }
  return { ...total, percent: percent(total) };
}

function attemptViews(exams, models, levels, now) {
  const labels = new Map(levels.map(({ id, title }) => [id, title]));
  const active = [], expired = [], complete = [];
  for (const exam of exams) {
    const model = models.get(exam.id);
    if (!model) continue;
    for (const current of model.activeAttempts ?? [model.current]) {
      if (!current || current.completedAt !== null) continue;
      const info = activity(exam, current, labels);
      if (info.deadline !== null && info.deadline <= now) expired.push(info);
      else active.push(info);
    }
    if (!model.history.length) continue;
    const questions = new Map(exam.questions.map((question) => [question.id, question]));
    const seen = new Set();
    for (const attempt of model.history) {
      if (!attempt.completedAt || seen.has(attempt.id)) continue;
      seen.add(attempt.id);
      complete.push(scoreActivity(activity(exam, attempt, labels), attempt, questions));
    }
  }
  const recentFirst = (a, b) => b.startedAt - a.startedAt || compareId(a.examId, b.examId) || compareId(a.id, b.id);
  active.sort(recentFirst);
  expired.sort(recentFirst);
  complete.sort((a, b) => b.info.completedAt - a.info.completedAt || recentFirst(a.info, b.info));
  return { active, expired, complete };
}

function summaryForMode(rows) {
  const count = rows.length;
  const [latest] = rows;
  // Compare razões exatas antes de arredondar. A ordem cronológica resolve empates.
  const best = rows.reduce((current, row) => row.total && (!current ||
    row.correct * current.total > current.correct * row.total) ? row : current, null);
  return { count, latest: latest ?? null, best, recent: rows.slice(0, recentCount) };
}

function filterHistory(complete, filters, now) {
  const from = filters.days ? periodStart(now, filters.days) : -Infinity;
  return complete.filter(({ info }) => inRange(info.completedAt, from, now) &&
    (filters.mode === "all" || info.mode === filters.mode) &&
    (filters.difficulty === "all" || info.difficulty === filters.difficulty));
}

function historyForMode(rows, levels, domains) {
  const count = rows.length;
  return {
    count, recent: rows.slice(0, recentCount).map(({ info }) => info),
    totals: sumCounts(rows.map(({ info }) => info)),
    domains: domains.map(({ id, title }) => ({ id, title, ...sumCounts(rows.map((row) => row.domains.get(id))) })),
    difficulties: levels.map(({ id, title }) => {
      const attempts = rows.filter(({ info }) => info.difficulty === id);
      return { id, title, count: attempts.length, ...sumCounts(attempts.map(({ info }) => info)) };
    }),
  };
}

function mistakeTopics(rows, planFor, catalog) {
  if (!planFor) return [];
  const topics = new Map();
  for (const { info, attempt } of rows) {
    if (!info.wrong) continue;
    for (const item of planFor(attempt).items) {
      const topic = topics.get(item.key) || { ...item, refCount: 0, latestErrorAt: 0 };
      topic.refCount += item.count;
      topic.latestErrorAt = Math.max(topic.latestErrorAt, info.completedAt);
      topics.set(item.key, topic);
    }
  }
  return [...topics.values()].filter(({ key }) => catalog?.has(key) ?? true).sort((a, b) =>
    b.refCount - a.refCount || b.latestErrorAt - a.latestErrorAt || compareId(a.key, b.key));
}

const markedStudied = (item) => Boolean(item?.studied || item?.studiedAt);

function libraryStatus(content, progress) {
  if (!content) return null;
  const totals = countKinds(), studied = countKinds(), favorites = [];
  for (const [key, item] of content) {
    const kind = key[0];
    if (!Object.hasOwn(totals, kind)) continue;
    totals[kind]++;
    if (markedStudied(progress.contents?.[key])) studied[kind]++;
    if (progress.contents?.[key]?.favorite) favorites.push({ ...item, key });
  }
  const visit = progress.lastViewed;
  const entry = visit && content.get(visit.key);
  return {
    totals, studied, favorites: favorites.sort((a, b) => a.title.localeCompare(b.title, "pt-BR") || compareId(a.key, b.key)),
    lastViewed: entry ? { ...entry, ...visit } : null,
  };
}

function flashcardStatus(data, now, hasMistakes) {
  if (!data) return null;
  const { cards, progress, session } = data;
  const stats = flashStats(cards, progress, now);
  const recall = { missed: 0, hard: 0, recalled: 0 };
  for (const { id } of cards) {
    const record = progress.get(id);
    if (record) recall[record.rating]++;
  }
  return {
    due: stats.due, newCards: stats.newCards, today: stats.today, next: stats.upcoming[0] ?? null,
    recall, session: !!session && !session.finished, mistakes: hasMistakes,
  };
}

function recommendationPlan({ certification, levels, exams, views, content, progress, library, flashcards, topics }) {
  const plans = new Map();
  const add = (plan) => { if (!plans.has(plan.key)) plans.set(plan.key, plan); };
  const addContent = ({ key, title, path }, reason) => add({ key, title, path, reason, area: "library" });
  const flashPath = `${certification.id}/flashcards`;
  if (views.active.length) {
    const current = views.active[0];
    add({ key: `exam:${current.examId}`, title: `Retomar ${current.title}`, path: current.path,
      area: "practice", entry: "resume", resultId: current.id, reason: `Tentativa em andamento · questão ${current.index + 1} de ${current.total}.` });
  }
  if (flashcards?.session) {
    add({ key: "flashcards", title: "Retomar sessão de Flashcards", path: flashPath, area: "library",
      reason: "Você tem uma sessão de Flashcards em andamento." });
  }
  if (flashcards?.due) {
    add({ key: "flashcards", title: "Revisar Flashcards", path: flashPath, area: "library",
      reason: flashcards.due === 1 ? "1 cartão está disponível para revisar." : `${flashcards.due} cartões estão disponíveis para revisar.` });
  }
  for (const topic of topics.filter(({ key, latestErrorAt }) =>
    (progress.contents?.[key]?.studiedAt ?? 0) < latestErrorAt).slice(0, 2)) {
    addContent(topic, topic.refCount === 1 ? "Relacionado a 1 erro nos últimos 30 dias." :
      `Relacionado a ${topic.refCount} erros nos últimos 30 dias.`);
  }
  const last = library?.lastViewed;
  if (last && !markedStudied(progress.contents?.[last.key]))
    addContent(last, "É o último conteúdo que você consultou.");
  if (content) {
    const ordered = [...new Set([...nextContent, ...[...content.keys()].sort(compareId)])];
    const fresh = ordered.find((key) => content.has(key) && !plans.has(key) && key !== last?.key &&
      !markedStudied(progress.contents?.[key]) && kinds.includes(key[0]));
    if (fresh) addContent({ ...content.get(fresh), key: fresh }, "Um conteúdo do catálogo para avançar na preparação.");
  }
  if (!views.active.length) {
    const completedExams = new Set(views.complete.map(({ info }) => info.examId));
    const expiredExams = new Set(views.expired.map(({ examId }) => examId));
    const recommended = [...exams].sort((a, b) =>
      levels.findIndex(({ id }) => id === a.difficultyId) - levels.findIndex(({ id }) => id === b.difficultyId) ||
      compareId(a.id, b.id)).find(({ id }) => !completedExams.has(id) && !expiredExams.has(id));
    if (recommended) add({ key: `exam:${recommended.id}`, title: `Configurar ${recommended.title}`,
      reason: "Faça uma nova tentativa para registrar seu desempenho.", area: "practice", entry: "setup",
      path: practiceExamPath(recommended) });
  }
  return [...plans.values()].slice(0, 5);
}

function progressForGoals(library, views, now, content, progress, flashcards, attemptsKnown) {
  const from = weekStart(now);
  return {
    flashcardsPerDay: flashcards?.today ?? null,
    contentsPerWeek: library && [...content.keys()].filter((key) =>
      inRange(progress.contents?.[key]?.studiedAt, from, now)).length,
    examsPerWeek: attemptsKnown ? new Set(views.complete.filter(({ info }) =>
      inRange(info.completedAt, from, now)).map(({ info }) => info.examId)).size : null,
  };
}

export function buildStudyJourney({
  certification, levels, exams, models, content = null, learning, flashcards = null, progress = {}, filters = {},
  attemptsKnown = true, readingKnown = true, now = Date.now(),
}) {
  const activeExams = exams.filter((exam) => exam.available && exam.certificationId === certification.id);
  const selected = {
    mode: modes.includes(filters.mode) ? filters.mode : "all",
    difficulty: levels.some(({ id }) => id === filters.difficulty) ? filters.difficulty : "all",
    days: studyHistoryPeriods.includes(Number(filters.days)) ? Number(filters.days) : 0,
  };
  const views = attemptViews(activeExams, models, levels, now);
  const history = filterHistory(views.complete, selected, now);
  const plans = new Map();
  const planFor = learning?.reviewPlan && ((attempt) => {
    if (!plans.has(attempt)) plans.set(attempt, learning.reviewPlan(attempt));
    return plans.get(attempt);
  });
  const recent = filterHistory(views.complete, { mode: "all", difficulty: "all", days: correctionDays }, now);
  const recentTopics = mistakeTopics(recent, planFor, content);
  const mistakes = mistakeTopics(history, planFor, content);
  const canReviewMistakes = !!(flashcards && planFor && views.complete.some(({ info, attempt }) =>
    info.wrong && planFor(attempt).items.some(({ key }) => content?.has(key) ?? true)));
  const status = flashcardStatus(flashcards, now, canReviewMistakes);
  const library = libraryStatus(readingKnown ? content : null, progress);
  return {
    certification, levels, filters: selected,
    exams: {
      available: attemptsKnown,
      distinct: new Set(views.complete.map(({ info }) => info.examId)).size, completed: views.complete.length,
      active: views.active, expired: views.expired,
      byMode: Object.fromEntries(modes.map((mode) => [mode, summaryForMode(views.complete
        .filter(({ info }) => info.mode === mode).map(({ info }) => info))])),
    },
    history: {
      count: history.length, rows: history.map(({ info }) => info),
      byMode: Object.fromEntries(modes.map((mode) => [mode,
        historyForMode(history.filter(({ info }) => info.mode === mode), levels, certification.domains)])),
      mistakes,
    },
    library, flashcards: status,
    recommendations: recommendationPlan({
      certification, levels, exams: activeExams, views, content, progress, library, flashcards: status, topics: recentTopics,
    }),
    goals: {
      flashcardsPerDay: null, contentsPerWeek: null, examsPerWeek: null, examDate: null, ...progress.goals,
    },
    goalProgress: progressForGoals(library, views, now, content, progress, status, attemptsKnown),
  };
}
