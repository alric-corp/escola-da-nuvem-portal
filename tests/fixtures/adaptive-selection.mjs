import { readFileSync } from "node:fs";

export const vectors = JSON.parse(readFileSync(new URL("./adaptive-selection-vectors.json", import.meta.url), "utf8"));
export const ownerId = "fixture-learner";
export const certificationId = "clf-c02";
export const asOf = Date.parse(vectors.asOf);
export const keyFor = (letter) => "f:tema-" + letter.toLowerCase();

export function catalogEntry(bankId, questionId, themes, extra = {}) {
  return {
    sourceExamId: "source-" + bankId,
    bankId,
    bankVersion: "v1",
    questionId,
    editorialRevision: "a".repeat(64),
    primaryRefs: themes.map(keyFor),
    available: true,
    ...extra,
  };
}

export function traditionalRecord(entry, extra = {}) {
  return {
    kind: "attempt", id: "traditional-" + entry.sourceExamId + "-" + entry.questionId, version: 1,
    data: { examId: entry.sourceExamId, bankVersion: entry.bankVersion, status: "completed",
      questionIds: [entry.questionId], answers: { [entry.questionId]: ["b"] }, ...extra },
  };
}

export function adaptiveRecord(entry, extra = {}) {
  return {
    kind: "adaptive-attempt", id: "adaptive-" + entry.sourceExamId + "-" + entry.questionId, version: 1,
    data: { status: "completed", questionRefs: [{
      sourceExamId: entry.sourceExamId, bankVersion: entry.bankVersion, questionId: entry.questionId,
      editorialRevision: entry.editorialRevision,
    }], answers: { 1: ["b"] }, ...extra },
  };
}

export const confirmed = (records = [], extras = {}) => (
  { ownerId, certificationId, status: "ready", records, ...extras }
);

export function analysisQuestion(entry, latestErrorAt, latestCorrectAt = null) {
  return { examId: entry.sourceExamId, bankVersion: entry.bankVersion, questionId: entry.questionId,
    latestErrorAt, latestCorrectAt, errors: 1, openErrors: Number(latestCorrectAt === null || latestCorrectAt <= latestErrorAt) };
}

export function theme(letter, rank, questions = [], status = rank === null ? "improvement-observed" : "attention") {
  return { key: keyFor(letter), title: "Tema " + letter, rank, questions, status };
}

export function modelFor(topics, { status = "ready", period, filters } = {}) {
  return { ownerId, certification: { id: certificationId }, analytics: {
    status,
    period: period ?? { days: 30, from: Date.parse("2026-11-11T03:00:00.000Z"), until: asOf + 1 },
    filters: filters ?? { mode: "all", difficulty: "all", type: "all" },
    history: { source: "confirmed", status: "ready" },
    indexStatus: "ready",
    topics,
  } };
}

export function scenarioInput(scenario, count = scenario.expected.requested ?? 10) {
  const pool = scenario.pool.flatMap(([kind, letter, bank, first, last]) =>
    Array.from({ length: last - first + 1 }, (_, offset) => ({
      kind, letter, entry: catalogEntry(bank, first + offset, [letter]),
    })));
  const recovered = new Set(scenario.improvement ?? []);
  const topics = scenario.rank.map((letter, index) => theme(letter, index + 1, pool.filter((item) =>
    item.letter === letter && item.kind === "R").map(({ entry }) =>
    analysisQuestion(entry, Date.parse("2026-12-08T12:00:00Z") + entry.questionId))));
  for (const letter of recovered) {
    const prior = catalogEntry("archive-" + letter.toLowerCase(), 90, [letter], { available: false });
    pool.push({ kind: "archive", letter, entry: prior });
    topics.push(theme(letter, null, [analysisQuestion(prior, asOf - 4 * 86_400_000, asOf - 1000)]));
  }
  const contrasts = [...new Set(pool.filter(({ kind, letter }) => kind === "C" && !recovered.has(letter)).map(({ letter }) => keyFor(letter)))];
  const topicTitles = Object.fromEntries(pool.map(({ letter }) => [keyFor(letter), "Tema " + letter]));
  return {
    ownerId, certificationId, asOf, seed: vectors.seed, count, model: modelFor(topics),
    catalog: { catalogRevision: "catalog-fixture-n1", entries: pool.map(({ entry }) => entry),
      contrastByTopic: { [keyFor(scenario.rank[0])]: contrasts }, topicTitles },
    reads: { traditional: confirmed(pool.filter(({ kind }) => ["R", "archive"].includes(kind))
      .map(({ entry }) => traditionalRecord(entry))), adaptive: confirmed() },
  };
}
