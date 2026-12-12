import { createHash } from "node:crypto";
import { buildLearningIndex } from "../../scripts/build-learning-index.mjs";
import { createLearningIndex } from "../../frontend/aws-learning.js";
import { buildLearningAnalytics } from "../../frontend/learning-analytics.js";
import { practiceExamsFor } from "../../frontend/practice-content.js";
import { finishPractice, freshPractice, sameAnswers, startPractice } from "../../frontend/practice.js";
import { questionContent } from "../../frontend/practice-exams/localization.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../../frontend/adaptive-selection.js";
import { asOf, certificationId, confirmed, modelFor, ownerId, vectors } from "./adaptive-selection.mjs";

export const identity = ({ sourceExamId, bankVersion, questionId }) => JSON.stringify([sourceExamId, bankVersion, questionId]);
const day = 86_400_000;

export function realQuestionFixture() {
  const index = buildLearningIndex();
  const exams = practiceExamsFor(certificationId);
  const learning = createLearningIndex(index, exams);
  const questions = new Map();
  const support = new Map(Object.keys(index.content).map((key) => [key, []]));
  const entries = exams.flatMap((exam) => exam.questions.map((question) => {
    const entry = {
      sourceExamId: exam.id, bankId: exam.id, bankVersion: exam.bankId, questionId: question.id,
      editorialRevision: createHash("sha256").update(JSON.stringify(question)).digest("hex"),
      primaryRefs: learning.primaryReferences(exam.bankId, question.id).map(({ key }) => key),
    };
    questions.set(identity(entry), question);
    for (const key of entry.primaryRefs) support.get(key).push(entry);
    return entry;
  }));
  const [topic, related] = [...support].sort((a, b) => b[1].length - a[1].length)
    .find(([, list]) => new Set(list.map(({ bankId }) => bankId)).size >= 2);
  const sample = [related[0], related.find(({ bankId }) => bankId !== related[0].bankId), related[0]];
  const attempts = sample.map((reference, index) => {
    const { sourceExamId, bankVersion, questionId } = reference;
    const question = questions.get(identity(reference));
    const wrong = question.options.find(({ id }) => !question.correct.includes(id)).id;
    return {
      id: "catalog-fixture-" + index, examId: sourceExamId, bankVersion, mode: "study",
      status: "completed", completedAt: asOf - 3 * day + index, questionIds: [questionId],
      answers: { [questionId]: [...question.correct.slice(0, -1), wrong] },
    };
  });
  const exam = exams[0];
  const traditional = freshPractice(exam.id);
  startPractice(traditional, { mode: "exam" }, asOf - 45 * day, () => 0.5);
  const [first] = traditional.current.questionIds;
  traditional.current.answers[first] = exam.questions.find(({ id }) => id === first).correct.slice();
  finishPractice(traditional, asOf - 45 * day + 60_000);
  const [complete] = traditional.history;
  // O GET tradicional inclui o estado terminal, inclusive fora do período do ranking.
  const completed = { ...complete, bankVersion: exam.bankId, status: "completed" };
  const history = { source: "confirmed", status: "ready", attempts: [...attempts, completed] };
  const analyticsFor = () => buildLearningAnalytics({ history, exams, learning, now: asOf, filters: { days: 30 } });
  const input = {
    ownerId, certificationId, model: { ...modelFor([]), analytics: analyticsFor() }, count: 20, asOf, seed: vectors.seed,
    catalog: { catalogRevision: "fixture-from-repository-catalog", entries },
    reads: { traditional: confirmed(history.attempts.map((data) => ({ kind: "attempt", id: data.id, version: 1, data }))),
      adaptive: confirmed() },
  };
  return { input, exams, learning, topic, related, questions, history, analyticsFor };
}

function viewSlot(reference, question, index) {
  const english = questionContent(question, "en");
  return {
    slot: index + 1, theme: reference.creditedTheme, multi: question.correct.length > 1,
    stem: { pt: question.prompt, en: english.prompt },
    options: question.options.map(({ id, text }) => ({ id, pt: text, en: english.options?.[id]?.[0] ?? text })),
  };
}

// O controlador e a seleção são reais. Este adapter em memória simula as respostas do contrato
// para testar o consumidor, inclusive CAS e isolamento, sem serviço remoto ou dados de alunos.
export function createAdaptiveTestAdapter({ questions, now }) {
  const savedByOwner = new Map();
  const starts = [];
  let nextId = 0;
  const bind = (input) => {
    const account = savedByOwner.get(input.ownerId) ?? new Map();
    savedByOwner.set(input.ownerId, account);
    const finish = (id, expired = false) => {
      const record = account.get(id);
      if (!record) return { status: "unavailable-recoverable" };
      const { session, command } = record;
      if (!session.terminal) {
        const practicedAt = expired ? session.deadline : now();
        session.terminal = { practicedAt };
        const parts = { correct: 0, incorrect: 0, partial: 0, omitted: 0 };
        command.data.questionRefs.forEach((ref, index) => {
          const answer = session.answers[index + 1] ?? [];
          const question = questions.get(identity(ref));
          if (!answer.length) parts.omitted++;
          else if (sameAnswers(question, answer)) parts.correct++;
          else if (answer.length < question.correct.length && answer.every((id) => question.correct.includes(id))) parts.partial++;
          else parts.incorrect++;
        });
        record.result = { id, mode: session.mode, total: session.total, ...parts,
          percent: Math.round(100 * parts.correct / session.total), origin: record.origin, practicedAt };
      }
      return { status: "completed", result: structuredClone(record.result) };
    };
    return {
      readiness: async () => ({ status: "ready", canStart: true, startGeneration: 1,
        sessions: [...account.values()].filter(({ session }) => !session.terminal)
          .map(({ session: { id, mode, index, total, deadline, sync } }) => ({ id, mode, index, total, deadline, sync: structuredClone(sync) })) }),
      preview: (form) => selectAdaptivePreview({ ...input, ...form }),
      async confirm(preview, { operationId }) {
        const previous = [...account.values()].find(({ command }) => command.operationId === operationId);
        if (previous) return { status: "confirmed", session: structuredClone(previous.session) };
        const id = "00000000-0000-4000-8000-" + String(++nextId).padStart(12, "0");
        const command = adaptiveCreateCommand(preview, { id, operationId, expectedStartGeneration: 1 });
        const { mode, timeLimitMinutes, questionRefs } = command.data;
        const startedAt = now();
        const session = {
          id, mode, startedAt, deadline: timeLimitMinutes === null ? null : startedAt + timeLimitMinutes * 60_000,
          version: 1, index: 0, total: questionRefs.length, lang: "pt", answers: {}, flagged: [], checked: [],
          slots: questionRefs.map((ref, index) => viewSlot(ref, questions.get(identity(ref)), index)),
          sync: { status: "confirmed", pending: 0 }, assetState: "ok",
        };
        account.set(id, { session, command, origin: { label: preview.period.label } });
        starts.push(command);
        return { status: "confirmed", session: structuredClone(session) };
      },
      read: async (id) => structuredClone(account.get(id)?.session ?? null),
      async patch(id, progress, expectedVersion) {
        const session = account.get(id)?.session;
        if (!session) return { status: "unavailable", session: null };
        if (session.terminal || (session.deadline !== null && now() >= session.deadline)) {
          return { status: "expired", session: structuredClone(session) };
        }
        if (expectedVersion !== session.version) return { status: "conflict", session: structuredClone(session) };
        Object.assign(session, structuredClone(progress), { version: session.version + 1 });
        return { status: "saved", session: structuredClone(session) };
      },
      async check(id, slot) {
        const record = account.get(id);
        if (record?.session.mode !== "study") return { slot, correct: null };
        const question = questions.get(identity(record.command.data.questionRefs[slot - 1]));
        return { slot, correct: sameAnswers(question, record.session.answers[slot]) };
      },
      finalize: async (id) => finish(id),
      expire: async (id) => finish(id, true),
    };
  };
  return { bind, starts };
}
