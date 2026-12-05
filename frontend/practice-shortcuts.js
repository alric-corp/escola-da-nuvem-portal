import { defaultPracticeExamId, practiceCertificationForExam } from "./practice-content.js";
import { practiceResult, shuffleQuestions, timeLimitFor } from "./practice.js";

const attemptExamId = (attempt) => attempt.examId ?? defaultPracticeExamId;
const sameBank = (exam, attempt) => exam && exam.id === attemptExamId(attempt) &&
  (attempt.bankVersion ?? exam.bankId) === exam.bankId;
const finalAttempt = (attempt) => attempt.completedAt > 0 &&
  (attempt.status === undefined || ["completed", "expired"].includes(attempt.status));
const fullAnswer = (attempt, question) => attempt.answers?.[question.id]?.length === question.correct.length;
const latestFirst = (a, b) => b.completedAt - a.completedAt || b.startedAt - a.startedAt || a.id.localeCompare(b.id);

export function practiceAttemptKind(attempt, exam) {
  const ids = new Set(attempt.questionIds);
  const questions = exam.questions.filter(({ id }) => ids.has(id));
  const known = sameBank(exam, attempt) && ids.size > 0 && ids.size === attempt.questionIds.length && ids.size === questions.length;
  const complete = known && questions.length === exam.questions.length;
  const type = known ? complete ? "complete" : "training" : "unknown";
  const domainId = known && questions.every(({ domain }) => domain === questions[0].domain) ? questions[0].domain : null;
  const domain = domainId && practiceCertificationForExam(exam.id).domains.find(({ id }) => id === domainId)?.title;
  const mode = attempt.mode === "exam" ? "Modo de exame" : "Modo de prática";
  const minutes = timeLimitFor(attempt);
  const time = minutes === null ? "Sem limite de tempo" : minutes + " min" + (minutes === exam.minutes ? " (padrão)" : "");
  const examConditions = complete && attempt.mode === "exam" && minutes === 90;
  const label = (complete ? ["Simulado completo", mode, time] : known
    ? ["Treino", domain, questions.length + " de " + exam.questions.length + " questões", mode, time]
    : ["Tipo indisponível", attempt.questionIds.length + " questões", mode, time]).filter(Boolean).join(" · ");
  return { type, complete, examConditions, domainId, label };
}

export function completedBankResults(exam, history) {
  const completed = history.filter((attempt) => finalAttempt(attempt) && practiceAttemptKind(attempt, exam).complete)
    .sort(latestFirst).map((attempt) => ({ attempt, result: practiceResult(attempt) }));
  const best = completed.reduce((winner, item) => !winner || item.result.correct > winner.result.correct ? item : winner, null);
  const trainings = history.filter((attempt) => finalAttempt(attempt) && practiceAttemptKind(attempt, exam).type === "training").length;
  return { latest: completed[0] ?? null, best, trainings };
}

export function practicePlan(exam, mode, questionIds, timeLimitMinutes) {
  return {
    exam, mode, questionIds, timeLimitMinutes,
    key: JSON.stringify([exam.id, exam.bankId, mode, timeLimitMinutes, questionIds]),
  };
}

export function trainingBanks(exams, { difficulty, domain }, attempts, busy) {
  const completed = attempts.filter(finalAttempt).sort(latestFirst);
  return exams.filter(({ difficultyId }) => difficultyId === difficulty).map((exam) => {
    const questions = exam.questions.filter((question) => domain === "all" || question.domain === domain);
    const answered = new Map();
    for (const attempt of completed.filter((attempt) => sameBank(exam, attempt))) {
      for (const question of questions) {
        if (!answered.has(question.id) && fullAnswer(attempt, question)) answered.set(question.id, attempt.completedAt);
      }
    }
    const unseen = questions.filter(({ id }) => !answered.has(id)).map(({ id }) => id);
    const older = questions.filter(({ id }) => answered.has(id)).sort((a, b) => answered.get(a.id) - answered.get(b.id))
      .map(({ id }) => id);
    return { exam, unseen, older, total: questions.length, busy: busy.has(exam.id) };
  });
}

export function pickTrainingBank(banks, selected) {
  const eligible = banks.filter(({ busy, total }) => !busy && total > 0);
  if (selected) return eligible.find(({ exam }) => exam.id === selected) ?? null;
  // A ordenação estável mantém a ordem do catálogo no último desempate.
  return eligible.sort((a, b) => b.unseen.length - a.unseen.length || b.total - a.total)[0] ?? null;
}

export function pickTrainingQuestions(bank, limit, random = Math.random) {
  return [...shuffleQuestions(bank.unseen, random), ...bank.older].slice(0, limit);
}

export function pendingMistakes(exams, attempts) {
  const byId = new Map(exams.map((exam) => [exam.id, exam]));
  const byExam = new Map();
  for (const attempt of attempts.filter(finalAttempt).sort(latestFirst)) {
    const exam = byId.get(attemptExamId(attempt));
    if (!sameBank(exam, attempt)) continue;
    const requested = new Set(attempt.questionIds);
    const questions = exam.questions.filter(({ id }) => requested.has(id));
    if (!questions.length) continue;
    const wrong = new Set(practiceResult({ ...attempt, examId: exam.id, questionIds: questions.map(({ id }) => id) }).wrongIds);
    const latest = byExam.get(exam.id) ?? new Map();
    for (const question of questions) {
      const status = !fullAnswer(attempt, question) ? "incomplete" : wrong.has(question.id) ? "incorrect" : "correct";
      const previous = latest.get(question.id);
      if (!previous) latest.set(question.id, { status, at: attempt.completedAt });
      else if (previous.status === "correct" && status !== "correct") previous.resolved = true;
    }
    byExam.set(exam.id, latest);
  }
  let resolved = 0;
  const groups = [];
  for (const exam of exams) {
    const states = [...(byExam.get(exam.id) ?? [])];
    resolved += states.filter(([, value]) => value.resolved).length;
    const mistakes = states.filter(([, value]) => value.status !== "correct").sort((a, b) => b[1].at - a[1].at || a[0] - b[0]);
    if (!mistakes.length) continue;
    const incorrect = mistakes.filter(([, value]) => value.status === "incorrect").length;
    groups.push({ exam, questionIds: mistakes.map(([id]) => id), incorrect, incomplete: mistakes.length - incorrect, at: mistakes[0][1].at });
  }
  return { groups: groups.sort((a, b) => b.at - a.at), resolved };
}
