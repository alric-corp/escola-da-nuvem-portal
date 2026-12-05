import { practiceExamById } from "./practice-content.js";
import { freshPractice, restorePracticeAttempt, timeLimitFor } from "./practice.js";

const syncId = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/;
const mutable = ["index", "checked", "flagged", "timerVisible", "contentLanguage"];
// O servidor ordena as seleções e marcações, que representam conjuntos.
function canonicalSelection(field, values) {
  if (!Array.isArray(values)) return values;
  if (field === "answers") return [...values].sort();
  if (field === "checked" || field === "flagged") return [...values].sort((a, b) => a - b);
  return values;
}

const sameProgressField = (field, a, b) =>
  JSON.stringify(canonicalSelection(field, a)) === JSON.stringify(canonicalSelection(field, b));

export function createPracticeData(attempt) {
  const { examId, mode, questionIds, timerVisible, contentLanguage } = attempt;
  return {
    examId, bankVersion: practiceExamById(examId).bankId, mode, questionIds: [...questionIds],
    timeLimitMinutes: timeLimitFor(attempt), optionOrder: structuredClone(attempt.optionOrder || {}), timerVisible, contentLanguage,
  };
}

export function importPracticeData(attempt) {
  const { index, answers, checked, flagged, startedAt, deadline, completedAt, timedOut } = attempt;
  return {
    ...createPracticeData(attempt), index, answers: structuredClone(answers), checked: [...checked], flagged: [...flagged],
    startedAt, deadline, completedAt, timedOut,
  };
}

export function importablePracticeAttempts(raw, examId) {
  try {
    const model = JSON.parse(raw);
    if (!model || model.bank !== examId || !Array.isArray(model.history)) return [];
    const attempts = new Map();
    // A cópia terminal prevalece sobre um rascunho do mesmo ID no mesmo arquivo.
    for (const item of [...model.history.slice(0, 20), model.current]) {
      const attempt = restorePracticeAttempt(item, examId);
      if (attempt && syncId.test(attempt.id) && !attempts.has(attempt.id) &&
          (attempt.bankVersion === undefined || attempt.bankVersion === practiceExamById(examId).bankId))
        attempts.set(attempt.id, attempt);
    }
    return [...attempts.values()];
  } catch { return []; }
}

export function diffPractice(before, after) {
  const patch = {};
  for (const field of mutable) {
    if (!sameProgressField(field, before[field], after[field])) patch[field] = canonicalSelection(field, after[field]);
  }
  const keys = new Set([...Object.keys(before.answers), ...Object.keys(after.answers)]);
  const answers = {};
  for (const id of keys) {
    if (!sameProgressField("answers", before.answers[id] || [], after.answers[id] || []))
      answers[id] = canonicalSelection("answers", after.answers[id] || []);
  }
  if (Object.keys(answers).length) patch.answers = answers;
  return patch;
}

function restoreRecord(record) {
  const data = record?.data;
  if (!data || !syncId.test(record.id) || !Number.isSafeInteger(record.version)) return null;
  const exam = practiceExamById(data.examId);
  if (!exam || data.bankVersion !== exam.bankId || !["active", "completed", "expired", "discarded"].includes(data.status)) return null;
  const { result, ...attempt } = data;
  return restorePracticeAttempt({ ...attempt, id: record.id, syncVersion: record.version, remoteResult: result }, exam.id);
}

export function attemptFromRecord(record) {
  const attempt = restoreRecord(record);
  return attempt && structuredClone(attempt);
}

function withPracticePatch(current, { answers, ...settings }) {
  const next = { ...current, ...settings, answers: { ...current.answers } };
  for (const [id, options] of Object.entries(answers || {})) {
    if (options.length) next.answers[id] = options;
    else delete next.answers[id];
  }
  return next;
}

export function projectPracticeAttempt(attempt, pending) {
  let result = attempt;
  for (const { command, status } of pending) {
    if (status === "conflict" || command.expectedVersion !== result.syncVersion) break;
    if (command.action === "patch") {
      result = { ...withPracticePatch(result, command.data), syncVersion: result.syncVersion + 1 };
    } else if (["finalize", "expire", "discard"].includes(command.action)) {
      result = { ...result, transitionPending: command.action };
      break;
    }
  }
  // O clone separa as coleções editáveis do cache confirmado e da fila.
  return structuredClone(result);
}

// A versão remota precisa ter avançado e cada campo alterado precisa conservar
// a base da edição ou já ter o valor desejado. Nenhum prazo ou estado terminal é conciliado.
export function compatiblePracticePatch(base, latest, data, now) {
  if (!base || !latest || base.id !== latest.id || base.bankVersion !== latest.bankVersion ||
      latest.status !== "active" || latest.syncVersion <= base.syncVersion || (latest.deadline && now >= latest.deadline)) return null;
  for (const [key, wanted] of Object.entries(data)) {
    if (key !== "answers" && !sameProgressField(key, latest[key], base[key]) && !sameProgressField(key, latest[key], wanted)) return null;
  }
  for (const [id, wanted] of Object.entries(data.answers || {})) {
    const existing = latest.answers[id] || [];
    if (!sameProgressField("answers", existing, wanted) &&
        (latest.checked.includes(Number(id)) || !sameProgressField("answers", existing, base.answers[id] || []))) return null;
  }
  for (const id of data.checked || []) {
    if (base.checked.includes(id) || Object.hasOwn(data.answers || {}, id)) continue;
    // Conferir uma resposta confirma a escolha que o aluno estava vendo.
    if (!sameProgressField("answers", latest.answers[id] || [], base.answers[id] || [])) return null;
  }
  return data;
}

export function buildSyncedPractice(examId, local, legacy, records, pending, selectedId) {
  const attempts = new Map();
  for (const source of [legacy, local]) {
    for (const attempt of source) attempts.set(attempt.id, attempt);
  }
  for (const record of records) {
    if (record.data?.examId !== examId) continue;
    const attempt = restoreRecord(record);
    if (!attempt) continue;
    if (attempt.status === "discarded") attempts.delete(attempt.id);
    else attempts.set(attempt.id, projectPracticeAttempt(attempt, attempt.completedAt ? [] : pending(attempt.id)));
  }
  const inOrder = (a, b) => b.startedAt - a.startedAt || a.id.localeCompare(b.id);
  const history = [...attempts.values()].filter((item) => item.completedAt)
    .sort((a, b) => b.completedAt - a.completedAt || inOrder(a, b));
  const activeAttempts = [...attempts.values()].filter((item) => !item.completedAt).sort(inOrder);
  const current = attempts.get(selectedId) || activeAttempts[0] || history[0] || null;
  return { ...freshPractice(examId), current, history, activeAttempts };
}
