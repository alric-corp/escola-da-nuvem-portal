import { flashStats } from "./aws-flashcards.js";
import { studyStartPath, studyStartRoute } from "./data/aws-library/clf-c02/start-path.js";
import { practiceExamPath, practiceGuideCertifications, practiceGuidePath, practiceModePath } from "./practice-navigation.js";
import { pendingMistakes, practiceAttemptKind } from "./practice-shortcuts.js";
import { practiceResult, sameAnswers } from "./practice.js";

export const studyHistoryPeriods = [0, 7, 30, 90];
const modes = ["study", "exam"];
const recentCount = 8;
const correctionDays = 30;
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
  const { label, type, examConditions } = practiceAttemptKind(attempt, exam);
  const profile = label + (examConditions ? " · Condições de prova" : "");
  return {
    id: attempt.id, examId: exam.id, title: exam.title, path: practiceExamPath(exam), mode: attempt.mode,
    profile, type,
    difficulty: exam.difficultyId, difficultyTitle: labels.get(exam.difficultyId),
    completedAt: attempt.completedAt, startedAt: attempt.startedAt, timedOut: attempt.timedOut,
    deadline: attempt.deadline, index: attempt.index, total: attempt.questionIds.length,
  };
}

function scoreActivity(info, attempt, questions) {
  const counts = emptyCounts();
  const domains = new Map();
  if (info.type === "unknown") return { info: { ...info, ...counts, percent: null }, domains, attempt };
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
    (filters.type === "all" || info.type === filters.type) &&
    (filters.difficulty === "all" || info.difficulty === filters.difficulty));
}

function historyForMode(rows, levels, domains) {
  const count = rows.length;
  return {
    count, recent: rows.slice(0, recentCount).map(({ info }) => info),
    totals: sumCounts(rows.map(({ info }) => info)),
    domains: domains.map(({ id, title }) => {
      const attempts = rows.flatMap((row) => row.domains.has(id) ? [row.domains.get(id)] : []);
      return { id, title, count: attempts.length, ...sumCounts(attempts) };
    }),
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
      const topic = topics.get(item.key) || { ...item, refCount: 0, attemptCount: 0, latestErrorAt: 0 };
      topic.refCount += item.count;
      topic.attemptCount++;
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
    lastViewed: entry ? { ...entry, ...visit, completed: markedStudied(progress.contents?.[visit.key]) } : null,
  };
}

function flashcardStatus(data, now, hasMistakes) {
  if (!data) return null;
  const { cards, progress, session, agenda } = data;
  const schedule = agenda?.progress ?? progress;
  const study = flashStats(cards, progress, now);
  const stats = agenda ? flashStats(cards, schedule, now) : study;
  const agendaKnown = !agenda?.loading || schedule.size > 0;
  const activityKnown = !agenda?.loading || progress.size > 0;
  const tomorrow = new Date(now);
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const recall = { missed: 0, hard: 0, recalled: 0 };
  for (const { id } of cards) {
    const record = schedule.get(id);
    if (record) recall[record.rating]++;
  }
  return {
    due: agendaKnown ? stats.due : null, newCards: study.newCards,
    today: activityKnown ? study.today : null, next: stats.upcoming[0] ?? null,
    tomorrow: agendaKnown ? stats.upcoming.filter((at) => tomorrow.getTime() <= at && at < dayAfter.getTime()).length : null,
    nextSeven: agendaKnown ? stats.upcoming.filter((at) => at <= nextWeek.getTime()).length : null,
    agenda: agenda ? { loading: agenda.loading, pending: agenda.pending, conflicts: agenda.conflicts, localOnly: agenda.localOnly } : null,
    recall, session: !!session && !session.finished, mistakes: hasMistakes,
  };
}

function nextStudyReading(content, progress) {
  if (!content) return null;
  const path = studyStartPath.filter((key) => content.has(key));
  const completed = path.filter((key) => markedStudied(progress.contents?.[key])).length;
  const position = path.findIndex((key) => !markedStudied(progress.contents?.[key]));
  const key = path[position];
  return key ? { ...content.get(key), key, path: studyStartRoute(key), position: position + 1, total: path.length, completed } : null;
}

// Retomada de uma tentativa em andamento. Também é a única ação da Jornada durante um simulado em modo exame (N5, D-1).
function resumeAction(current) {
  return { key: `exam:${current.examId}`, title: current.title, path: current.path,
    kind: "resume", area: "practice", entry: "resume", resultId: current.id,
    reason: `${current.mode === "exam" ? "Exame" : "Prática"} · questão ${current.index + 1} de ${current.total} · ${current.difficultyTitle}.` };
}

// N1 (#65), primeira fatia: recortes de 30, 14 e 7 dias até a data pretendida da prova (goals.examDate), contados em dias
// de calendário local. Nada é gravado: o recorte é derivado da meta a cada renderização. Sem data, com data inválida ou
// no passado, a N1 não aparece.
export const examWindowCuts = Object.freeze([7, 14, 30]);
const dayMs = 86_400_000;

export function examWindow(examDate, now = Date.now()) {
  const match = typeof examDate === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(examDate);
  const today = new Date(now);
  if (!match || !Number.isFinite(+today)) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const target = new Date(0);
  target.setUTCFullYear(year, month - 1, day);
  if (target.getUTCFullYear() !== year || target.getUTCMonth() !== month - 1 || target.getUTCDate() !== day) return null;
  const start = new Date(0);
  start.setUTCFullYear(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((target - start) / dayMs);
  if (days < 0) return null;
  return { date: examDate, days, cut: examWindowCuts.find((cut) => days <= cut) ?? null };
}

// Uma orientação por recorte, sempre para o Guia da certificação. O motivo diz por que ela aparece agora e qual seção ler.
const examLogisticsSteps = {
  30: { title: "Agendar a prova",
    reason: "Com até 30 dias para a data pretendida, vale garantir o horário. No Guia, «Como agendar» mostra os passos na Pearson VUE e o que conferir antes de reservar." },
  14: { title: "Conferir documentos e modalidade",
    reason: "Com até 14 dias para a data pretendida, confirme como e onde vai fazer a prova. No Guia, «Onde fazer a prova» e «Documentos, idiomas e acomodações» mostram as modalidades e os documentos aceitos." },
  7: { title: "Preparar o dia da prova",
    reason: "Na semana da data pretendida, deixe pronto o que o dia exige. No Guia, «Onde fazer a prova» diz o que levar ao centro de testes, e o checklist do OnVUE e o check-in valem para a prova online." },
};

export function examLogistics(timing, certification) {
  const step = timing?.cut && examLogisticsSteps[timing.cut];
  if (!step || !practiceGuideCertifications.includes(certification.id)) return null;
  return { key: "exam-logistics", kind: "logistics", area: "practice", path: practiceGuidePath(certification.id), cut: timing.cut, ...step };
}

function recommendationPlan({ certification, views, progress, flashcards, topics, nextReading, quickAvailable }) {
  const plans = new Map();
  const add = (plan) => { if (!plans.has(plan.key)) plans.set(plan.key, plan); };
  const addContent = ({ key, title, path }, reason, kind) => add({ key, title, path, reason, kind, area: "library" });
  const flashPath = `${certification.id}/flashcards`;
  const [current] = views.active;
  if (current) {
    add(resumeAction(current));
  } else if (flashcards?.session) {
    add({ key: "flashcards", title: "Retomar sessão de Flashcards", path: flashPath, area: "library", kind: "resume",
      reason: "Você tem uma sessão de Flashcards em andamento." });
  }
  if (flashcards?.due) {
    add({ key: "flashcards", title: "Revisar Flashcards", path: flashPath, area: "library", kind: "review",
      reason: flashcards.due === 1 ? "1 cartão chegou ao horário de revisão." : `${flashcards.due} cartões chegaram ao horário de revisão.` });
  }
  // A projeção de leitura já exclui conclusões de versões editoriais anteriores.
  const topic = topics.find(({ key, latestErrorAt }) => (progress.contents?.[key]?.studiedAt ?? 0) <= latestErrorAt);
  if (topic) {
    const errors = topic.refCount === 1 ? "1 erro ligado" : `${topic.refCount} erros ligados`;
    const attempts = topic.attemptCount === 1 ? "1 tentativa" : `${topic.attemptCount} tentativas`;
    addContent(topic, `${errors} a este conteúdo em ${attempts} nos últimos ${correctionDays} dias.`, "difficulty");
  }
  if (nextReading) addContent(nextReading, `Leitura ${nextReading.position} de ${nextReading.total} em “Comece por aqui”.`, "reading");
  if (quickAvailable) add({ key: "quick", area: "practice", kind: "quick", title: "Treino rápido · Intermediário · 10 questões",
    path: practiceModePath(certification.id, "quick"), reason: "Há questões disponíveis para uma prática por assunto e dificuldade." });
  return [...plans.values()].slice(0, 3);
}

function domainEvidence(domains, history, content, progress, flashcards, days, now) {
  const from = days ? periodStart(now, days) : -Infinity;
  const agenda = flashcards?.agenda;
  const assessed = agenda?.progress ?? flashcards?.progress;
  const assessmentsKnown = assessed && (!agenda?.loading || assessed.size > 0);
  return domains.map(({ id, title }, index) => {
    const readings = content && [...content].filter(([, entry]) => entry.domains?.includes(id));
    const completed = readings?.filter(([key]) => {
      const item = progress.contents?.[key];
      return days ? inRange(item?.studiedAt, from, now) : markedStudied(item);
    });
    const recall = { missed: 0, hard: 0, recalled: 0 };
    for (const card of flashcards?.cards ?? []) {
      const rating = assessed?.get(card.id);
      if (card.domain === id && rating && inRange(rating.reviewedAt, from, now)) recall[rating.rating]++;
    }
    return { id, title, study: history.study.domains[index], exam: history.exam.domains[index],
      reading: readings ? { total: readings.length, completed: completed.length } : null,
      recall: assessmentsKnown ? recall : null };
  });
}

function progressForGoals(library, views, now, content, progress, flashcards, attemptsKnown) {
  const from = weekStart(now);
  return {
    flashcardsPerDay: flashcards?.today ?? null,
    contentsPerWeek: library && [...content.keys()].filter((key) =>
      inRange(progress.contents?.[key]?.studiedAt, from, now)).length,
    examsPerWeek: attemptsKnown ? new Set(views.complete.filter(({ info }) =>
      info.type === "complete" && inRange(info.completedAt, from, now)).map(({ info }) => info.examId)).size : null,
  };
}

export function buildStudyJourney({
  certification, levels, exams, models, content = null, learning, flashcards = null, progress = {}, filters = {},
  attemptsKnown = true, readingKnown = true, readingLoaded = readingKnown, practiceModes = false, synced = false, now = Date.now(),
}) {
  const activeExams = exams.filter((exam) => exam.available && exam.certificationId === certification.id);
  const selected = {
    mode: modes.includes(filters.mode) ? filters.mode : "all",
    type: ["complete", "training"].includes(filters.type) ? filters.type : "all",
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
  const recent = filterHistory(views.complete, { mode: "all", type: "all", difficulty: "all", days: correctionDays }, now);
  const recentTopics = mistakeTopics(recent, planFor, content);
  const mistakes = mistakeTopics(history, planFor, content);
  const canReviewMistakes = !!(flashcards && planFor && views.complete.some(({ info, attempt }) =>
    info.wrong && planFor(attempt).items.some(({ key }) => content?.has(key) ?? true)));
  const status = flashcardStatus(flashcards, now, canReviewMistakes);
  const library = libraryStatus(readingKnown ? content : null, progress);
  const nextReading = nextStudyReading(readingLoaded ? content : null, progress);
  const byMode = Object.fromEntries(modes.map((mode) => [mode,
    historyForMode(history.filter(({ info }) => info.mode === mode), levels, certification.domains)]));
  const complete = views.complete.filter(({ info }) => info.type === "complete");
  const busy = new Set([...views.active, ...views.expired].map(({ examId }) => examId));
  const examTiming = examWindow(progress.goals?.examDate, now);
  return {
    certification, levels, filters: selected,
    exams: {
      available: attemptsKnown,
      distinct: new Set(complete.map(({ info }) => info.examId)).size, completed: views.complete.length,
      trainings: views.complete.filter(({ info }) => info.type === "training").length,
      reviewAvailable: practiceModes && pendingMistakes(activeExams,
        views.complete.map(({ attempt }) => attempt).filter((attempt) => !synced || attempt.syncVersion)).groups.length > 0,
      active: views.active, expired: views.expired,
      byMode: Object.fromEntries(modes.map((mode) => [mode, summaryForMode(complete
        .filter(({ info }) => info.mode === mode).map(({ info }) => info))])),
    },
    history: {
      count: history.length, rows: history.map(({ info }) => info),
      byMode,
      mistakes,
    },
    library, flashcards: status, nextReading, readingLoaded,
    evidence: domainEvidence(certification.domains, byMode, readingKnown ? content : null, progress, flashcards, selected.days, now),
    // N5 (#65): exame em andamento conhecido neste navegador. A página mostra só esta retomada enquanto ele existir.
    examResume: (() => {
      const exam = views.active.find(({ mode }) => mode === "exam");
      return exam ? resumeAction(exam) : null;
    })(),
    recommendations: recommendationPlan({
      certification, views, progress, flashcards: status, topics: recentTopics, nextReading,
      quickAvailable: practiceModes && activeExams.some(({ id, difficultyId }) => difficultyId === "intermediate" && !busy.has(id)),
    }),
    goals: {
      flashcardsPerDay: null, contentsPerWeek: null, examsPerWeek: null, examDate: null, ...progress.goals,
    },
    // N1: dias até a data pretendida e a orientação logística do recorte. A página decide se ela vira a ação principal.
    examWindow: examTiming,
    examLogistics: examLogistics(examTiming, certification),
    goalProgress: progressForGoals(library, views, now, content, progress, status, attemptsKnown),
  };
}
