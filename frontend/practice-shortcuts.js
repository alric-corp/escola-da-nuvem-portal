import { awsLibraryCertifications } from "./data/aws-library/index.js";
import { defaultPracticeExamId } from "./practice-content.js";
import { practiceResult, timeLimitFor } from "./practice.js";

const library = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
export const practiceTopics = library.categories;
export const minimumContextQuestions = 5;

const categories = new Map(library.services.map(({ slug, category }) => [`s:${slug}`, category]));
const attemptExamId = (attempt) => attempt.examId ?? defaultPracticeExamId;
const currentVersion = (exam, attempt) => exam && (attempt.bankVersion ?? exam.bankId) === exam.bankId;
const finalAttempt = (attempt) => attempt.completedAt > 0 &&
  (attempt.status === undefined || ["completed", "expired"].includes(attempt.status));
const fullAnswer = (attempt, question) => attempt.answers[question.id]?.length === question.correct.length;

export function practicePlan(exam, mode, questionIds, timeLimitMinutes) {
  return {
    exam, mode, questionIds, timeLimitMinutes,
    key: JSON.stringify([exam.id, exam.bankId, mode, timeLimitMinutes, questionIds]),
  };
}

function eligibleQuestions(exam, { scope, topic }, questionReferences) {
  if (scope === "domain") return exam.questions.filter(({ domain }) => topic === "all" || domain === topic);
  if (!questionReferences) return [];
  return exam.questions.filter(({ id }) => {
    const refs = questionReferences(exam.id, id);
    return scope === "category" ? refs.some((ref) => categories.get(ref) === topic) : refs.includes(topic);
  });
}

export function chooseQuickPractice(exams, { difficulty, scope, topic, limit }, attempts, questionReferences) {
  if (![10, 20].includes(limit)) return null;
  const seen = new Map();
  const byId = new Map(exams.map((exam) => [exam.id, exam]));
  for (const attempt of attempts) {
    const exam = byId.get(attemptExamId(attempt));
    if (!currentVersion(exam, attempt) || attempt.status === "discarded") continue;
    const ids = seen.get(exam.id) ?? new Set();
    for (const question of exam.questions) if (fullAnswer(attempt, question)) ids.add(question.id);
    seen.set(exam.id, ids);
  }
  const matches = exams.filter(({ difficultyId }) => difficultyId === difficulty).map((exam) => {
    const eligible = eligibleQuestions(exam, { scope, topic }, questionReferences);
    const unseen = eligible.filter(({ id }) => !seen.get(exam.id)?.has(id));
    return { exam, eligible, unseen };
  }).filter(({ eligible }) => eligible.length);
  // Sort estável preserva a ordem do catálogo quando os dois critérios empatam.
  matches.sort((a, b) => b.unseen.length - a.unseen.length || b.eligible.length - a.eligible.length);
  const choice = matches[0];
  if (!choice) return null;
  const { exam, eligible, unseen } = choice;
  const repeated = !unseen.length;
  const ids = (repeated ? eligible : unseen).slice(0, limit).map(({ id }) => id);
  return { ...practicePlan(exam, "study", ids, null), repeated };
}

export function practiceErrorGroups(exams, attempts) {
  const byId = new Map(exams.map((exam) => [exam.id, exam]));
  const latest = new Map();
  const ordered = attempts.filter(finalAttempt).sort((a, b) =>
    b.completedAt - a.completedAt || b.startedAt - a.startedAt || a.id.localeCompare(b.id));
  for (const attempt of ordered) {
    const exam = byId.get(attemptExamId(attempt));
    if (!currentVersion(exam, attempt)) continue;
    const questions = latest.get(exam.id) ?? new Map();
    const wrong = new Set(practiceResult({ ...attempt, examId: exam.id }).wrongIds);
    for (const question of exam.questions) {
      if (attempt.questionIds.includes(question.id) && !questions.has(question.id))
        questions.set(question.id, { wrong: wrong.has(question.id), complete: fullAnswer(attempt, question), at: attempt.completedAt });
    }
    latest.set(exam.id, questions);
  }
  const groups = [];
  for (const exam of exams) {
    const questions = latest.get(exam.id);
    if (!questions) continue;
    const ids = exam.questions.map(({ id }) => id).filter((id) => questions.get(id)?.wrong);
    if (!ids.length) continue;
    const incorrect = ids.filter((id) => questions.get(id).complete).length;
    const at = Math.max(...ids.map((id) => questions.get(id).at));
    groups.push({ ...practicePlan(exam, "study", ids, null), incorrect, incomplete: ids.length - incorrect, at });
  }
  return groups.sort((a, b) => b.at - a.at);
}

export function practiceAttemptDetails(exam, attempt, certification) {
  const count = attempt.questionIds.length;
  const partial = count < exam.questions.length;
  const completeExam = attempt.mode === "exam" && !partial && currentVersion(exam, attempt);
  const mode = attempt.mode === "exam" ? completeExam ? "Exame completo" : "Exame parcial" : "Prática";
  const ids = new Set(attempt.questionIds);
  const domains = new Set(exam.questions.filter(({ id }) => ids.has(id)).map(({ domain }) => domain));
  const topic = currentVersion(exam, attempt) && domains.size === 1
    ? certification.domains.find(({ id }) => domains.has(id))?.title : "";
  const minutes = timeLimitFor(attempt);
  const coverage = currentVersion(exam, attempt) ? topic || "Vários domínios" : "Domínio indisponível nesta versão";
  const title = [mode, `${count} ${count === 1 ? "questão" : "questões"}`, coverage,
    minutes === null ? "Sem prazo" : `${minutes} min`].join(" · ");
  return { title, completeExam };
}
