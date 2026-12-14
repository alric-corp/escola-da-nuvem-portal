// #192 · O4 na Jornada: adapta o que a Jornada já lê às entradas da máquina pura de study-confirmation.js
// (Codex OP 3). Nada aqui decide elegibilidade, intervalo, amostra ou acerto: isso fica na máquina e na política.
// Este módulo só normaliza histórico, leitura, exposição e estoque, sem gravar nem abrir tentativas.
import { practiceExamById } from "./practice-content.js";
import { practiceExamPath } from "./practice-navigation.js";
import { practicePlan } from "./practice-shortcuts.js";
import { sameAnswers } from "./practice.js";
import { deriveStudyConfirmation, provisionalStudyConfirmationPolicy } from "./study-confirmation.js";

// D2 (OWNER_DECISION de 14/12): a política ratificada é a proposta da #107, a mesma do ensaio.
export const studyConfirmationPolicy = provisionalStudyConfirmationPolicy;

const maxTopics = 12;
const unavailableReadings = ["offline", "unavailable"];
const unversioned = "sem-versao-editorial";
const time = (at) => Number.isSafeInteger(at) && at > 0;
// Grupo editorial: a mesma questão de um simulado, em qualquer versão do banco, conta como a mesma exposição.
const groupOf = (examId, questionId) => JSON.stringify([examId, questionId]);
const statusOf = (attempt) => attempt.status ?? (attempt.completedAt ? (attempt.timedOut ? "expired" : "completed") : "active");

function outcomeOf(attempt, question) {
  const answers = attempt.answers?.[question.id];
  if (!Array.isArray(answers) || !answers.length) return "omitted";
  if (answers.length < question.correct.length) return "partial";
  return sameAnswers(question, answers) ? "correct" : "error";
}

// Tentativas confirmadas, com as questões na ordem atribuída. Sem banco vigente, a tentativa só entra como exposição.
function normalize(history, primaryRefs) {
  return history.attempts.flatMap((attempt) => {
    if (!attempt || typeof attempt.id !== "string" || !attempt.id || typeof attempt.examId !== "string") return [];
    const bankVersion = attempt.bankVersion ?? attempt.examId;
    const exam = practiceExamById(attempt.examId);
    const scorable = exam?.bankId === bankVersion && !attempt.unscorable;
    const questions = scorable ? new Map(exam.questions.map((question) => [question.id, question])) : null;
    const ids = Array.isArray(attempt.questionIds) ? attempt.questionIds : [];
    return [{
      id: attempt.id, examId: attempt.examId, bankId: bankVersion, bankVersion, mode: attempt.mode,
      status: statusOf(attempt), confirmed: history.source === "local" || Number.isSafeInteger(attempt.syncVersion),
      startedAt: attempt.startedAt ?? null, completedAt: attempt.completedAt ?? null,
      answered: new Set(ids.filter((id) => Array.isArray(attempt.answers?.[id]) && attempt.answers[id].length)),
      items: ids.map((questionId) => {
        const question = questions?.get(questionId);
        return { questionId, group: groupOf(attempt.examId, questionId), primaryRefs: question ? primaryRefs(bankVersion, questionId) : [],
          outcome: question ? outcomeOf(attempt, question) : "unscorable" };
      }),
    }];
  });
}

// Exposição por instante: atribuições confirmadas da própria conta iniciadas antes de `before`. Pendência,
// conflito ou atribuição sem início datado tornam a exposição incerta, e a máquina cai na prática comum.
function exposureReader(history, attempts) {
  const pending = (history.pending ?? 0) + (history.conflicts ?? 0);
  return ({ before, excludeAttempt }) => {
    const groups = new Map();
    let unresolved = 0;
    for (const attempt of attempts) {
      if (excludeAttempt && attempt.id === excludeAttempt.id && attempt.examId === excludeAttempt.examId) continue;
      if (!time(attempt.startedAt)) { unresolved++; continue; }
      if (attempt.startedAt >= before) continue;
      for (const { questionId, group } of attempt.items) {
        const evidence = attempt.answered.has(questionId) ? "observed" : "possible";
        if (groups.get(group) !== "observed") groups.set(group, evidence);
      }
    }
    return { status: history.status === "ready" ? "ready" : history.status, limited: false, unresolved, pending, conflicts: 0,
      classify: ({ group }) => groups.get(group) ?? "no-evidence" };
  };
}

// Estoque: questões dos bancos vigentes da certificação, com o tema principal da Biblioteca.
function stockOf(exams, certificationId, primaryRefs) {
  return exams.flatMap((exam) => exam.questions.map((question) => ({
    examId: exam.id, bankId: exam.bankId, bankVersion: exam.bankId, certificationId, questionId: question.id,
    group: groupOf(exam.id, question.id), primaryRefs: primaryRefs(exam.bankId, question.id),
  })));
}

/**
 * Deriva a O4 para os temas com erro no histórico confirmado. Devolve `status` (loading, unavailable ou ready)
 * e os temas em ordem do erro mais recente. Sem histórico confirmado ou sem índice de temas, não há tema.
 */
export function journeyStudyConfirmation({ ownerId, certificationId, now, history, learning, exams, contents = {}, versions,
  readingLoaded, readingStatus, pendingReading = () => false, practiceAvailable = false, policy = studyConfirmationPolicy }) {
  if (!history || history.status !== "ready") return { status: history?.status === "loading" ? "loading" : "unavailable", topics: [] };
  if (!learning?.primaryReferences) return { status: learning === null ? "unavailable" : "loading", topics: [] };
  const primaryRefs = (bankVersion, questionId) => learning.primaryReferences(bankVersion, questionId).map(({ key }) => key);
  const attempts = normalize(history, primaryRefs);
  const latestError = new Map();
  for (const attempt of attempts) {
    if (!["completed", "expired"].includes(attempt.status) || !time(attempt.completedAt)) continue;
    for (const { outcome, primaryRefs: refs } of attempt.items) {
      if (outcome !== "error") continue;
      for (const ref of refs) latestError.set(ref, Math.max(latestError.get(ref) ?? 0, attempt.completedAt));
    }
  }
  const scope = { ownerId, certificationId };
  const versionOf = (ref) => versions instanceof Map ? versions.get(ref) : versions?.[ref];
  // Conteúdo sem versão editorial publicada aceita qualquer leitura concluída, como em study-journey-storage.js
  // (`!versionOf(key) || studiedVersion === versionOf(key)`). Com versão, só vale a leitura dessa versão.
  const contentVersion = (ref) => versionOf(ref) || unversioned;
  const readings = (topicRef) => {
    if (!readingLoaded) return { ...scope, status: unavailableReadings.includes(readingStatus) ? "unavailable" : "loading", record: null };
    const item = contents[topicRef];
    return { ...scope, status: "ready", record: item?.studiedAt ? { ref: topicRef, studiedAt: item.studiedAt,
      studiedVersion: versionOf(topicRef) ? item.studiedVersion ?? null : unversioned, confirmed: !pendingReading(topicRef) } : null };
  };
  const input = { ...scope, now, history: { ...scope, status: "ready", attempts }, exposureAt: exposureReader(history, attempts),
    candidates: stockOf(exams, certificationId, primaryRefs), practiceAvailable };
  const topics = [...latestError].sort(([a, at], [b, bt]) => bt - at || (a < b ? -1 : a > b ? 1 : 0)).slice(0, maxTopics)
    .map(([topicRef]) => deriveStudyConfirmation({ ...input, topicRef, contentVersion: contentVersion(topicRef), readings: readings(topicRef) }, policy))
    .filter(({ state }) => state !== null)
    .map((topic) => topic.action?.kind === "study-confirmation"
      ? { ...topic, action: { ...topic.action, path: practiceExamPath(practiceExamById(topic.action.examId)) } } : topic);
  return { status: "ready", topics };
}

// Plano do treino de confirmação: as questões escolhidas pela máquina, no modo estudo e sem tempo.
export function confirmationPlan(examId, questionIds) {
  const exam = practiceExamById(examId);
  if (!exam || !questionIds.length || !questionIds.every((id) => exam.questions.some((question) => question.id === id))) return null;
  return practicePlan(exam, "study", questionIds, null);
}
