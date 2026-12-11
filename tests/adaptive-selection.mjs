import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLearningIndex } from "../scripts/build-learning-index.mjs";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { buildLearningAnalytics } from "../frontend/learning-analytics.js";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { adaptiveItemHash, adaptiveManifestHash, indexAdaptiveCatalog } from "../frontend/adaptive-identity.js";
import { readAdaptiveExposure } from "../frontend/adaptive-exposure.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../frontend/adaptive-selection.js";
import {
  adaptiveRecord, analysisQuestion, asOf, catalogEntry, certificationId, confirmed, keyFor,
  modelFor, ownerId, scenarioInput, theme, traditionalRecord, vectors,
} from "./fixtures/adaptive-selection.mjs";

const { blocks } = vectors;
const refsFor = (preview) => preview.createData.questionRefs;
const themesFor = ({ themes }) => Object.fromEntries(themes.map(({ key, count }) => [key, count]));
const composedIds = (preview) => refsFor(preview).map(({ sourceExamId, bankVersion, questionId }) =>
  [sourceExamId.slice("source-".length), bankVersion, questionId]);
const longestRun = (refs) => {
  let last, length = 0, longest = 0;
  for (const { creditedTheme } of refs) {
    length = last === creditedTheme ? length + 1 : 1;
    longest = Math.max(longest, length);
    last = creditedTheme;
  }
  return longest;
};

test("S00 distingue amostra insuficiente, ausência de erros e histórico vazio", async () => {
  const { cases, offer } = vectors.insufficientAnalytics;
  for (const { answered, identities, errors, rank, expected } of cases) {
    const input = scenarioInput(blocks.S01);
    input.model = modelFor([{ ...theme("A", rank), answered, errors, distinctQuestions: identities }], { status: expected });
    const preview = await selectAdaptivePreview(input);
    const reason = { "insufficient-sample": "small-sample", "no-errors": "no-open-errors", "no-history": "empty-history" }[expected];
    assert.deepEqual([preview.status, preview.reason, preview.offer, preview.createData], ["no-priority", reason, offer, null]);
  }
  const input = scenarioInput(blocks.S01);
  input.model = modelFor([], { status: "no-mapping" });
  assert.equal((await selectAdaptivePreview(input)).status, "unavailable");
  input.model.ownerId = "other-learner";
  assert.equal((await selectAdaptivePreview(input)).reason, "analysis-scope");
});

test("S01 aloca cotas de 10 e 20 por rodada e respeita a ordem temática das revisões", async () => {
  for (const count of [10, 20]) {
    const preview = await selectAdaptivePreview(scenarioInput(blocks.S01, count));
    const { priority, reviewThemes, consolidation, atLeastBanks } = blocks.S01.expected[count];
    assert.equal(preview.effectiveCount, count);
    assert.deepEqual(preview.quotas, { priority: priority.reduce((a, b) => a + b, 0), review: reviewThemes.length, consolidation });
    assert.deepEqual(preview.reviewThemes, reviewThemes.map(keyFor));
    const questions = refsFor(preview);
    assert.deepEqual(blocks.S01.rank.map((letter) => questions.filter(({ questionId, creditedTheme }) =>
      questionId < 50 && creditedTheme === keyFor(letter)).length), priority);
    assert.ok(preview.banks >= atLeastBanks);
    if (count === 20) assert.deepEqual(questions.filter(({ creditedTheme, questionId }) =>
      creditedTheme === keyFor("A") && questionId >= 50).map(({ questionId }) => questionId).sort(), [51, 52]);
  }
});

test("S02 aplica teto prioritário, completa com contraste e reproduz a ordem aprovada", async () => {
  const preview = await selectAdaptivePreview(scenarioInput(blocks.S02));
  const expected = blocks.S02.expected;
  assert.deepEqual(preview.quotas, { priority: expected.priority, review: expected.review, consolidation: expected.consolidation });
  assert.deepEqual(Object.values(themesFor(preview)), expected.perTheme);
  assert.equal(preview.themeCapRelaxed, false);
  const questions = refsFor(preview);
  assert.equal(longestRun(questions), expected.maxRun);
  assert.deepEqual(composedIds(preview), expected.exactSeedOrder);
});

test("S02b relaxa somente o teto temático e minimiza a maior sequência", async () => {
  const preview = await selectAdaptivePreview(scenarioInput(blocks.S02b));
  const expected = blocks.S02b.expected;
  assert.deepEqual(preview.quotas, { priority: expected.priority, review: expected.review, consolidation: expected.consolidation });
  assert.deepEqual(Object.values(themesFor(preview)), expected.perTheme);
  assert.equal(preview.themeCapRelaxed, expected.themeCapRelaxed);
  assert.ok(preview.banks >= expected.atLeastBanks);
  assert.equal(longestRun(refsFor(preview)), expected.maxRun);
});

test("S03 oferece uma prévia separada de 10 ou o treino existente, sem comando nas insuficiências", async () => {
  for (const name of ["S03a", "S03b", "S03c", "S03d"]) {
    const scenario = blocks[name];
    const initial = scenarioInput(scenario);
    const preview = await selectAdaptivePreview(initial);
    const expected = scenario.expected;
    assert.equal(preview.eligible, expected.eligible);
    assert.equal(preview.createData, null);
    if (expected.banks) assert.equal(preview.banks, expected.banks);
    if (expected.offer === 10) {
      assert.deepEqual([preview.offer, preview.effectiveCount], ["preview-10", expected.offer]);
      const next = await selectAdaptivePreview({ ...initial, count: 10 });
      assert.deepEqual(Object.values(next.quotas), expected.recalculate);
      assert.equal(next.createData.requestedCount, 10);
    } else {
      assert.deepEqual([preview.offer, preview.effectiveCount], [expected.offer, 0]);
    }
  }
});

test("S03e preenche a cota vaga com inéditas quando o erro ainda não completou 24 horas", async () => {
  const input = scenarioInput(blocks.S03e);
  const recent = catalogEntry("b-b", 51, ["B"]);
  input.model.analytics.topics[1].questions.push(analysisQuestion(recent, asOf - 86_400_000 + 1));
  input.catalog.entries.push(recent);
  input.reads.traditional.records.push(traditionalRecord(recent));
  const preview = await selectAdaptivePreview(input);
  assert.deepEqual(preview.quotas, { priority: 9, review: 0, consolidation: 1 });
  assert.ok(!refsFor(preview).some(({ questionId }) => questionId === 51));
});

test("S04 une exposição tradicional e adaptativa fora do recorte e isola pendências e contas", async () => {
  const entries = [];
  const reads = { traditional: confirmed(), adaptive: confirmed() };
  for (const [bank, version, id, channel, own, state, evidence, at] of vectors.exposures.rows) {
    const entry = catalogEntry(bank, id, ["A"], { bankVersion: version });
    entries.push(entry);
    const record = (channel === "traditional" ? traditionalRecord : adaptiveRecord)(entry, {
      status: state, startedAt: Date.parse(at), answers: evidence === "answered" ? { [channel === "traditional" ? id : 1]: ["b"] } : {},
    });
    record.ownerId = own ? ownerId : "other-learner";
    reads[channel].records.push(record);
  }

  // Duplicar o mesmo registro confirmado não multiplica evidência.
  reads.traditional.records.push(structuredClone(reads.traditional.records[0]));
  const catalog = indexAdaptiveCatalog({ catalogRevision: "fixture", entries });
  const exposure = readAdaptiveExposure({ ownerId, certificationId, reads, catalog });
  assert.equal(exposure.status, "ready");
  const expected = vectors.exposures.rows.map((row) => row.at(-1));
  assert.deepEqual(catalog.candidates.map(exposure.classify), expected);
  assert.deepEqual([exposure.observed, exposure.possible], [1, 4]);

  const input = scenarioInput(blocks.S01);
  const preserved = structuredClone(input.model.analytics);
  input.reads.adaptive = confirmed([], { status: "unavailable" });
  let preview = await selectAdaptivePreview(input);
  assert.deepEqual([preview.status, preview.offer, preview.createData], ["exposure-unavailable", "existing-training", null]);
  input.reads.adaptive = confirmed([], { nextCursor: "second-page" });
  preview = await selectAdaptivePreview(input);
  assert.deepEqual([preview.status, preview.createData], ["loading", null]);
  input.reads.adaptive = confirmed([], { ownerId: "other-learner" });
  assert.equal((await selectAdaptivePreview(input)).createData, null);
  input.reads.adaptive = confirmed();
  assert.equal((await selectAdaptivePreview(input)).status, "ready");
  assert.deepEqual(input.model.analytics, preserved);
});

test("S04 usa slots adaptativos e impede novidade no mesmo cartão editorial declarado", async () => {
  const input = scenarioInput(blocks.S02);
  const original = input.catalog.entries[0];
  original.lineage = "same-item";
  const retired = catalogEntry("retired-bank", original.questionId, ["A"], {
    sourceExamId: "archived-exam", bankVersion: "archived-v2", lineage: "same-item", available: false,
  });
  input.catalog.entries.push(retired);
  const record = adaptiveRecord(retired, { answers: {}, status: "active" });
  input.reads.adaptive.records.push(record);
  const preview = await selectAdaptivePreview(input);
  assert.ok(refsFor(preview).every(({ sourceExamId, questionId }) =>
    sourceExamId !== original.sourceExamId || questionId !== original.questionId));
  assert.equal(preview.coverage.possible, 1);
  assert.equal(preview.coverage.observed, 1);
});

test("S05 respeita 24 horas exatas, não fecha erro simultâneo e reinicia após erro novo", async () => {
  const rows = vectors.review.lastErrorAndLaterCorrect;
  for (const [label, wrongAt, correctAt, eligible] of rows) {
    const input = scenarioInput(blocks.S03e);
    const entry = catalogEntry("b-a", 51, ["A"]);
    input.catalog.entries.push(entry);
    input.reads.traditional.records.push(traditionalRecord(entry));
    input.model.analytics.topics[0].questions.push(analysisQuestion(entry, Date.parse(wrongAt), correctAt ? Date.parse(correctAt) : null));
    const preview = await selectAdaptivePreview(input);
    assert.equal(preview.quotas.review, Number(eligible), label);
    assert.equal(refsFor(preview).some(({ questionId }) => questionId === entry.questionId), eligible, label);
  }

  const scenario = { ...blocks.S02, pool: blocks.S02.pool.filter(([kind]) => kind !== "R") };
  const input = scenarioInput(scenario);
  rows.slice(0, 2).reverse().forEach(([label, wrongAt]) => {
    // Identidade menor no segundo erro faz a recência vencer o desempate canônico.
    const entry = catalogEntry("b-a", label === vectors.review.expectedFirstDistinctReview ? 52 : 51, ["A"]);
    input.catalog.entries.push(entry);
    input.reads.traditional.records.push(traditionalRecord(entry));
    input.model.analytics.topics[0].questions.push(analysisQuestion(entry, Date.parse(wrongAt)));
  });
  const preview = await selectAdaptivePreview(input);
  // O teto de A comporta seis prioritárias e uma revisão; a vaga vai ao erro mais antigo.
  assert.equal(preview.quotas.review, 1);
  assert.deepEqual(refsFor(preview).filter(({ questionId }) => questionId > 50).map(({ questionId }) => questionId), [52]);
});

test("S06 distingue bancos que compartilham ID, colapsa alias e respeita linhagem e versão publicada", async () => {
  const entries = vectors.identity.candidates.map(([sourceExamId, bankId, bankVersion, questionId, lineage, themes, available]) =>
    catalogEntry(bankId, questionId, themes, { sourceExamId, bankVersion, lineage, available }));
  const input = scenarioInput(blocks.S03e);
  input.catalog.entries = entries;
  const catalogue = indexAdaptiveCatalog(input.catalog);
  assert.equal(catalogue.candidates.find(({ bankVersion, bankId }) => bankVersion === "v1" && bankId === "b-a").sourceExamId, "x");
  assert.equal(catalogue.resolve({ sourceExamId: "x", bankVersion: "v1", questionId: 1 }),
    catalogue.resolve({ sourceExamId: "x-alias", bankVersion: "v1", questionId: 1 }));
  assert.equal((await selectAdaptivePreview(input)).eligible, vectors.identity.expected.maximumEligible);

  input.catalog.entries.push(...Array.from({ length: 8 }, (_, index) => catalogEntry("b-b", index + 2, ["B"])));
  const preview = await selectAdaptivePreview(input);
  assert.deepEqual([preview.eligible, preview.banks], [10, 2]);
  const numberedOne = refsFor(preview).filter(({ questionId }) => questionId === 1);
  assert.equal(numberedOne.length, 2);
  assert.ok(numberedOne.some(({ sourceExamId }) => sourceExamId === "y"));
  const line = numberedOne.find(({ sourceExamId }) => sourceExamId !== "y");
  assert.ok(["x", "x-r2"].includes(line.sourceExamId));
  assert.equal(line.creditedTheme, keyFor(vectors.identity.expected.creditL1));

  input.catalog.entries = input.catalog.entries.filter(({ bankId }) => bankId === "b-a");
  assert.equal((await selectAdaptivePreview(input)).banks, 1);
});

test("S06 preserva uma variante multibanco antes de desistir e nunca troca o crédito para contornar o teto", async () => {
  const input = scenarioInput(blocks.S02b);
  input.catalog.entries = Array.from({ length: 10 }, (_, index) => catalogEntry("b-a", index + 1, ["A", "B"]));
  input.catalog.entries[0].lineage = "only-foreign-line";
  input.catalog.entries.push(catalogEntry("b-b", 1, ["A", "B"], { lineage: "only-foreign-line" }));
  const preview = await selectAdaptivePreview(input);
  assert.equal(preview.effectiveCount, 10);
  assert.equal(preview.themeCapRelaxed, true);
  assert.ok(refsFor(preview).some(({ sourceExamId }) => sourceExamId === "source-b-b"));
  assert.deepEqual(themesFor(preview), { [keyFor("A")]: 10 });
  assert.equal(new Set(refsFor(preview).map(({ questionId }) => questionId)).size, 10);
});

test("S07 usa o tema recuperado para consolidação e não reserva erros já fechados", async () => {
  const preview = await selectAdaptivePreview(scenarioInput(blocks.S07));
  const expected = blocks.S07.expected;
  assert.equal(preview.quotas.consolidation, expected.creditedToRecoveredTheme);
  assert.deepEqual(themesFor(preview), { [keyFor("B")]: expected.perTheme.B, [keyFor("A")]: expected.perTheme.A });
  assert.ok(!preview.reviewThemes.includes(keyFor("A")));
  assert.ok(preview.banks >= expected.atLeastBanks);
});

test("S08 protege o diagnóstico fechado e exclui da próxima prévia o erro acertado depois do mês", async () => {
  const { range, wrongAt, correctAt, sameIdentity } = vectors.monthly;
  const input = scenarioInput(blocks.S03e);
  const [bank, bankVersion, questionId] = sameIdentity;
  const entry = catalogEntry(bank, questionId, ["A"], { bankVersion });
  const wrong = Date.parse(wrongAt);
  const correct = Date.parse(correctAt);
  const options = { period: { days: null, from: Date.parse(range[0]), until: Date.parse(range[1]) } };
  input.model = modelFor([theme("A", 1, [analysisQuestion(entry, wrong)]), theme("B", 2)], options);
  input.currentModel = modelFor([theme("A", 1, [analysisQuestion(entry, wrong)])]);
  input.catalog.entries.push(entry);
  input.reads.traditional.records.push(traditionalRecord(entry));
  const initial = await selectAdaptivePreview(input);
  assert.equal(initial.quotas.review, 1);
  const snapshot = structuredClone(initial.createData);
  const diagnosis = structuredClone(input.model.analytics);

  input.currentModel = modelFor([theme("A", null, [analysisQuestion(entry, wrong, correct)])], { status: "improvement-observed" });
  const next = await selectAdaptivePreview(input);
  assert.equal(next.quotas.review, 0);
  assert.deepEqual(input.model.analytics, diagnosis);
  assert.deepEqual(initial.createData, snapshot);
  assert.equal(next.createData.selection.until, correct);
  assert.notEqual(next.createData.selection.until, Date.parse(vectors.monthly.adaptiveCompletedAt));
  const withoutCurrent = await selectAdaptivePreview({ ...input, currentModel: undefined });
  assert.equal(withoutCurrent.quotas.review, 0);
  input.currentModel.analytics = { ...input.currentModel.analytics, indexStatus: "unavailable", topics: [] };
  assert.equal((await selectAdaptivePreview(input)).quotas.review, 0);
});

test("S09 verifica os hashes da semente e mantém referências ordenadas sob permuta de entrada", async () => {
  const expected = vectors.deterministic;
  for (const [bankId, bankVersion, questionId] of expected.candidates) {
    const hash = await adaptiveItemHash(vectors.seed, expected.phase, { bankId, bankVersion, questionId });
    assert.equal(hash, expected.expected.find((item) => item.questionId === questionId).hash);
  }

  const input = scenarioInput(blocks.S01, 20);
  const preview = await selectAdaptivePreview(input);
  const reordered = structuredClone(input);
  reordered.catalog.entries.reverse();
  reordered.model.analytics.topics.reverse().forEach(({ questions }) => questions.reverse());
  reordered.reads.traditional.records.reverse();
  assert.deepEqual((await selectAdaptivePreview(reordered)).createData, preview.createData);
});

test("S10 fixa a composição, o período e a ordem para confirmação explícita", async () => {
  const input = scenarioInput(blocks.S02, vectors.handshake.displayedSize);
  input.mode = "exam";
  input.timeLimitMinutes = 135;
  const preview = await selectAdaptivePreview(input);
  const fixed = preview.createData;
  const first = structuredClone(fixed);
  assert.equal(first.manifestVersion, 1);
  assert.equal(first.mode, "exam");
  assert.equal(first.timeLimitMinutes, 135);
  assert.equal(first.questionRefs.length, first.requestedCount);
  assert.ok(first.questionRefs.filter(({ questionId }) => questionId === 1).length >= 2);
  assert.ok(Object.isFrozen(fixed));
  assert.ok(Object.isFrozen(fixed.questionRefs) && fixed.questionRefs.every(Object.isFrozen));
  assert.throws(() => fixed.questionRefs.reverse(), TypeError);
  assert.deepEqual(Object.keys(first.questionRefs[0]), ["sourceExamId", "bankVersion", "questionId", "editorialRevision", "creditedTheme"]);

  input.catalog.catalogRevision = "catalog-fixture-n2";
  input.model.analytics.period.until += 1;
  const newer = await selectAdaptivePreview(input);
  assert.equal(newer.createData.selection.catalogRevision, "catalog-fixture-n2");
  assert.deepEqual(fixed, first);
  assert.equal(first.selection.seed, vectors.seed);
  assert.equal(first.selection.policyVersion, vectors.policyVersion);
  assert.equal(first.selection.source, "local-analytics");
  const confirmation = {
    id: "36a4561c-0945-45eb-8f0f-b1200ecbf434",
    operationId: "62e02a3d-482a-4987-8cb5-1215aa0bb269",
    expectedStartGeneration: 12,
  };
  const sent = adaptiveCreateCommand(preview, confirmation);
  assert.deepEqual(sent, { id: confirmation.id, operationId: confirmation.operationId,
    kind: "adaptive-attempt", action: "create", expectedVersion: 0,
    data: { ...first, expectedStartGeneration: 12 } });
  assert.equal(JSON.stringify(sent), JSON.stringify(adaptiveCreateCommand(preview, confirmation)));
  assert.equal(Object.hasOwn(sent.data, "ownerId"), false);
  assert.throws(() => adaptiveCreateCommand(preview, { ...confirmation, expectedStartGeneration: 0 }), RangeError);
  assert.throws(() => adaptiveCreateCommand({ ...preview, offer: "preview-10" }, confirmation), RangeError);
});

function makeManifest(tuple) {
  const [manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount, selection, slots] = tuple;
  const [source, from, until, [filterMode, difficulty, type], catalogRevision, policyVersion, seed] = selection;
  return { manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount,
    selection: { source, from, until, filters: { mode: filterMode, difficulty, type }, catalogRevision, policyVersion, seed },
    slots: slots.map(([sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme, optionOrder, releaseId, sha256]) =>
      ({ sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme, optionOrder, editorialAsset: { releaseId, sha256 } })) };
}

test("S11 verifica todos os digests canônicos e conserva a referência fixada com catálogo anterior", async () => {
  const { fixed: vector, expectedManifestHash: expected } = vectors.manifest;
  const normal = makeManifest(structuredClone(vector));
  assert.equal(await adaptiveManifestHash(normal), expected.normal);

  const variations = {
    order: ({ slots }) => { [slots[0], slots[1]] = [slots[1], slots[0]]; },
    untilPlusOne: ({ selection }) => { selection.until++; },
    options: ({ slots }) => { const options = slots[0].optionOrder; [options[0], options[1]] = [options[1], options[0]]; },
    asset: ({ slots }) => { slots[0].editorialAsset.sha256 = "e".repeat(64); },
  };
  for (const [name, mutate] of Object.entries(variations)) {
    const trial = structuredClone(normal);
    mutate(trial);
    assert.equal(await adaptiveManifestHash(trial), expected[name], name);
  }
  const [{ editorialAsset, ...reference }] = normal.slots;
  const previous = indexAdaptiveCatalog({ catalogRevision: "reader-before-creation", entries: [] });
  assert.equal(previous.resolve(reference), undefined);
  assert.deepEqual(editorialAsset, { releaseId: vector[6][0][6], sha256: vector[6][0][7] });
  assert.equal(await adaptiveManifestHash(normal), expected.normal);
});

test("o motor consome analytics V1 e referências principais dos 20 bancos atuais", async () => {
  const index = buildLearningIndex();
  const exams = practiceExamsFor(certificationId);
  const learning = createLearningIndex(index, exams);
  const entries = exams.flatMap((exam) => exam.questions.map(({ id }) => ({
    sourceExamId: exam.id,
    bankId: exam.id,
    bankVersion: exam.bankId,
    questionId: id,
    editorialRevision: "a".repeat(64),
    primaryRefs: learning.primaryReferences(exam.bankId, id).map(({ key }) => key),
  })));
  assert.equal(entries.length, 1300);
  assert.equal(new Set(entries.map(({ bankId }) => bankId)).size, 20);
  const support = new Map(Object.keys(index.content).map((key) => [key, []]));
  for (const entry of entries) for (const key of entry.primaryRefs) support.get(key).push(entry);
  const [, related] = [...support].sort((a, b) => b[1].length - a[1].length)
    .find(([, list]) => new Set(list.map(({ bankId }) => bankId)).size >= 2);
  const sample = [related[0], related.find(({ bankId }) => bankId !== related[0].bankId), related[0]];
  const attempts = sample.map((entry, index) => {
    const question = exams.find(({ id }) => id === entry.sourceExamId).questions.find(({ id }) => id === entry.questionId);
    const wrong = question.options.find(({ id }) => !question.correct.includes(id)).id;
    return {
      id: "real-index-fixture-" + index, examId: entry.sourceExamId, bankVersion: entry.bankVersion, mode: "study",
      status: "completed", completedAt: asOf - 3 * 86_400_000 + index, questionIds: [entry.questionId],
      answers: { [entry.questionId]: [...question.correct.slice(0, -1), wrong] },
    };
  });
  const history = { source: "confirmed", status: "ready", attempts };
  const analytics = buildLearningAnalytics({ history, exams, learning, now: asOf, filters: { days: 30 } });
  const original = structuredClone(analytics);
  assert.equal(analytics.status, "ready");
  assert.equal(analytics.totals.answered, 3);
  const input = {
    ownerId, certificationId, model: { ...modelFor([]), analytics }, count: 20, asOf, seed: vectors.seed,
    catalog: { catalogRevision: "fixture-of-current-index", entries },
    reads: { traditional: confirmed(sample.map((entry, index) => ({
      kind: "attempt", id: attempts[index].id, version: 1, data: attempts[index],
    }))), adaptive: confirmed() },
  };
  const preview = await selectAdaptivePreview(input);
  const questions = refsFor(preview);
  assert.equal(questions.length, 20);
  assert.ok(preview.banks >= 2);
  assert.deepEqual(analytics, original);
  for (const { sourceExamId, bankVersion, questionId, creditedTheme } of questions) {
    assert.ok(exams.some((exam) => exam.id === sourceExamId && exam.bankId === bankVersion));
    assert.ok(learning.primaryReferences(bankVersion, questionId).some(({ key }) => key === creditedTheme));
  }
});
