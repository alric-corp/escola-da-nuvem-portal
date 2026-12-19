import assert from "node:assert/strict";
import { test } from "node:test";
import { completedBankResults } from "../frontend/practice-shortcuts.js";
import { adaptiveItemHash, adaptiveManifestHash, indexAdaptiveCatalog } from "../frontend/adaptive-identity.js";
import { readAdaptiveExposure } from "../frontend/adaptive-exposure.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../frontend/adaptive-selection.js";
import {
  adaptiveRecord, analysisQuestion, asOf, catalogEntry, certificationId, confirmed, keyFor,
  modelFor, ownerId, scenarioInput, theme, traditionalRecord, vectors,
} from "./fixtures/adaptive-selection.mjs";
import { createAdaptiveTestAdapter, identity, realQuestionFixture } from "./fixtures/adaptive-selection-integration.mjs";

globalThis.location ??= new URL("http://localhost/");
const { createController } = await import("../frontend/adaptive-learning-v2.js");
const controller = (adapter, now = () => asOf) => createController({ adapter, certificationId, now });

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

test("a Product UI confirma 20 questões reais multibanco na ordem do motor e da mesma semente", async () => {
  const { input, exams, learning, topic, questions } = realQuestionFixture();
  assert.equal(input.catalog.entries.length, 1560);
  assert.equal(exams.length, 24);
  assert.ok(exams.every(({ questions }) => questions.length === 65));
  const analytics = input.model.analytics;
  const original = structuredClone(analytics);
  assert.equal(analytics.totals.answered, 3);
  assert.equal(analytics.topics.find(({ key }) => key === topic).open.recurring, true);

  const server = createAdaptiveTestAdapter({ questions, now: () => asOf });
  const ui = controller(server.bind(input));
  await ui.load();
  await ui.dispatch("field", { field: "count", value: 20 });
  await ui.dispatch("preview");
  assert.equal(server.starts.length, 0);
  const preview = ui.ui.preview;
  const ordered = refsFor(preview);
  assert.equal(preview.themes[0].key, topic);
  assert.ok(preview.quotas.priority >= 14);
  assert.equal(new Set(ordered.map(identity)).size, 20);
  assert.ok(new Set(ordered.map(({ sourceExamId }) => sourceExamId)).size >= 2);
  const catalog = indexAdaptiveCatalog(input.catalog);
  const exposure = readAdaptiveExposure({ ...input, catalog });
  const withoutEvidence = ordered.filter((ref) => exposure.classify(catalog.resolve(ref)) === "no-evidence");
  assert.equal(withoutEvidence.length, preview.quotas.priority + preview.quotas.consolidation);
  assert.match(ui.html(), /Sem evidência de exposição no histórico disponível.*não garante que a questão seja inédita/);

  const shuffledCatalog = { ...input.catalog, entries: input.catalog.entries.toReversed() };
  const samePreview = await selectAdaptivePreview({ ...input, catalog: shuffledCatalog });
  assert.deepEqual(preview.createData, samePreview.createData);
  await ui.dispatch("start");
  assert.equal(ui.ui.stage, "session");
  assert.equal(server.starts.length, 1);
  assert.deepEqual(server.starts[0].data.questionRefs, ordered);
  assert.equal(server.starts[0].data.selection.seed, input.seed);
  ordered.forEach((ref, i) => {
    const { sourceExamId, bankVersion, questionId, creditedTheme } = ref;
    const question = exams.find(({ id, bankId }) => id === sourceExamId && bankId === bankVersion)
      .questions.find(({ id }) => id === questionId);
    const slot = ui.ui.session.slots[i];
    assert.equal(slot.stem.pt, question.prompt);
    assert.deepEqual(slot.options.map(({ id }) => id), question.options.map(({ id }) => id));
    assert.ok(learning.primaryReferences(bankVersion, questionId).some(({ key }) => key === creditedTheme));
  });
  const answer = questions.get(identity(ordered[0])).correct.slice();
  await ui.dispatch("field", { field: "answer", values: answer });
  await ui.dispatch("flag");
  await ui.dispatch("check");
  assert.equal(ui.ui.checks[1].correct, true);
  assert.equal(ui.ui.session.deadline, null);
  assert.deepEqual(analytics, original);
});

test("a prévia usa a disponibilidade real e exige nova confirmação para 20 → 10", async () => {
  const { input, related, questions } = realQuestionFixture();
  const catalog = indexAdaptiveCatalog(input.catalog);
  const exposure = readAdaptiveExposure({ ...input, catalog });
  const fresh = related.filter((entry) => exposure.classify(catalog.resolve(entry)) === "no-evidence");
  const otherBank = fresh.findIndex(({ bankId }) => bankId !== fresh[0].bankId);
  assert.ok(otherBank > 0);
  const entries = [fresh[otherBank], ...fresh.filter((_, index) => index !== otherBank).slice(0, 11)];
  const limited = (available) => ({ ...input, catalog: { ...input.catalog, entries: available } });
  const server = createAdaptiveTestAdapter({ questions, now: () => asOf });
  const ui = controller(server.bind(limited(entries)));
  await ui.dispatch("field", { field: "count", value: 20 });
  await ui.dispatch("preview");
  assert.deepEqual([ui.ui.preview.eligible, ui.ui.preview.offer, ui.ui.preview.createData], [12, "preview-10", null]);
  assert.match(ui.html(), /Encontramos 12 questões elegíveis/);
  assert.doesNotMatch(ui.html(), /data-adaptive-action="start"/);
  await ui.dispatch("preview-10");
  assert.equal(server.starts.length, 0);
  assert.deepEqual([ui.ui.preview.requestedCount, ui.ui.preview.effectiveCount], [10, 10]);
  assert.match(ui.html(), /data-adaptive-action="start"/);
  await ui.dispatch("start");
  assert.equal(ui.ui.session.total, 10);
  assert.equal(server.starts.length, 1);

  const scarce = controller(server.bind(limited(entries.slice(0, 9))));
  await scarce.dispatch("preview");
  assert.deepEqual([scarce.ui.preview.eligible, scarce.ui.preview.offer], [9, "existing-training"]);
  assert.match(scarce.html(), /Abrir o treino existente/);
  assert.doesNotMatch(scarce.html(), /data-adaptive-action="(?:start|preview-10)"/);
  assert.equal(server.starts.length, 1);
});

test("a UI retoma exame multibanco e expira no prazo original; o adapter sintético isola contas e rejeita versão antiga", async () => {
  const { input, questions, exams, history, analyticsFor } = realQuestionFixture();
  const traditional = completedBankResults(exams[0], history.attempts);
  assert.equal(traditional.latest.result.correct, 1);
  assert.equal(traditional.latest.result.total, 65);
  const original = structuredClone(traditional);
  let stamp = asOf;
  const now = () => stamp;
  const server = createAdaptiveTestAdapter({ questions, now });
  const adapter = server.bind(input);
  const first = controller(adapter, now);
  await first.dispatch("field", { field: "mode", value: "exam" });
  await first.dispatch("preview");
  await first.dispatch("start");
  const { id, deadline } = first.ui.session;
  const { questionRefs } = server.starts[0].data;
  const choice = questions.get(identity(questionRefs[0])).correct.slice();
  assert.equal(deadline, asOf + 90 * 60_000);
  assert.doesNotMatch(first.html(), /data-adaptive-action="check"/);

  const stale = controller(server.bind(input), now);
  await stale.dispatch("resume", { id });
  await first.dispatch("field", { field: "answer", values: choice });
  await first.dispatch("next");
  await first.dispatch("flag");

  // O conflito reconcilia com o estado confirmado (marcação 2 da aba A) e mantém a intenção local (marcação 1) pendente.
  await stale.dispatch("flag");
  assert.equal(stale.ui.session.sync.status, "conflict");
  assert.deepEqual(stale.ui.session.flagged, [1, 2]);
  assert.deepEqual((await adapter.read(id)).answers, { 1: choice });
  assert.deepEqual((await adapter.read(id)).flagged, [2]);

  stamp += 10 * 60_000;
  const reopened = controller(server.bind(input), now);
  await reopened.dispatch("resume", { id });
  assert.deepEqual({ index: reopened.ui.session.index, flagged: reopened.ui.session.flagged,
    answers: reopened.ui.session.answers, deadline: reopened.ui.session.deadline },
  { index: 1, flagged: [2], answers: { 1: choice }, deadline });
  assert.equal(reopened.tick(), "1:20:00");

  const otherAdapter = server.bind({ ...input, ownerId: "other-fixture-learner" });
  const other = controller(otherAdapter, now);
  await other.load();
  assert.deepEqual(other.ui.readiness.sessions, []);
  await other.dispatch("resume", { id });
  assert.equal(other.ui.session, null);
  assert.equal(await otherAdapter.read(id), null);
  const foreign = await otherAdapter.preview({ count: 10, mode: "study", timeLimitMinutes: null });
  assert.equal(foreign.reason, "analysis-scope");

  stamp = deadline;
  const expired = controller(server.bind(input), now);
  await expired.dispatch("resume", { id });
  assert.equal(expired.ui.stage, "result");
  assert.deepEqual([expired.ui.result.correct, expired.ui.result.omitted, expired.ui.result.practicedAt], [1, 9, deadline]);
  const terminal = await adapter.read(id);
  const late = await adapter.patch(id, { answers: {} }, terminal.version);
  assert.equal(late.status, "expired");
  assert.deepEqual(late.session.answers, { 1: choice });
  assert.deepEqual((await adapter.finalize(id)).result, expired.ui.result);

  const adaptive = confirmed([{ kind: "adaptive-attempt", id, version: terminal.version, data: {
    status: "expired", questionRefs, answers: terminal.answers,
  } }]);
  const reads = { ...input.reads, adaptive };
  const catalog = indexAdaptiveCatalog(input.catalog);
  const before = readAdaptiveExposure({ ...input, catalog });
  const after = readAdaptiveExposure({ ...input, catalog, reads });
  const newEvidence = questionRefs.filter((ref) => before.classify(catalog.resolve(ref)) === "no-evidence");
  assert.ok(newEvidence.length > 0);
  for (const ref of newEvidence) assert.notEqual(after.classify(catalog.resolve(ref)), "no-evidence");
  const next = await selectAdaptivePreview({ ...input, reads, count: 10 });
  const previouslyAssigned = new Set(newEvidence.map(identity));
  assert.ok(refsFor(next).every((ref) => !previouslyAssigned.has(identity(ref))));
  assert.deepEqual(completedBankResults(exams[0], history.attempts), original);
  assert.deepEqual(analyticsFor(), input.model.analytics);
});

// ---- Adapter HTTP (#106) --------------------------------------------------------------------------------------------------
// O cliente `learning` abaixo modela o contrato do PR #172 em memória: CAS por versão (409 version_conflict), recibo por
// operationId, GET do mesmo ID, prazo e resultado do servidor. Dados sintéticos; sem rede.
const { createHttpAdapter } = await import("../frontend/adaptive-ui-adapter.js");
const { registerAdapter, reset: resetController } = await import("../frontend/adaptive-learning-v2.js");
const { createHash } = await import("node:crypto");
const { questionContent } = await import("../frontend/practice-exams/localization.js");
const releaseId = "aaaaaaaaaaaa-bbbbbbbbbbbb";
const wire = (status, code) => Object.assign(new Error(code), { status, code });

function contractServer({ input, questions, now }) {
  const records = new Map();
  const receipts = new Map();
  const assets = new Map();
  const byQuestion = new Map(input.catalog.entries.map((item) => [identity(item), item]));
  const faults = { afterApply: 0, getFails: false, offline: false };
  const requests = [];
  const sorted = (list) => [...list].sort();
  async function create({ data }) {
    const slots = data.questionRefs.map((ref, index) => {
      const question = questions.get(identity(ref));
      const english = questionContent(question, "en");
      const options = question.options.map(({ id: option, text }) => ({ id: option, pt: text, en: english.options?.[option]?.[0] ?? text }));
      const asset = JSON.stringify({
        ...ref, stem: { pt: question.prompt, en: english.prompt }, options, multi: question.correct.length > 1,
        explanation: { pt: `Justificativa da questão ${index + 1}.`, en: `Explanation for question ${index + 1}.` },
        primaryRefs: byQuestion.get(identity(ref)).primaryRefs,
      });
      const sha256 = createHash("sha256").update(asset).digest("hex");
      assets.set(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, asset);
      return { ...ref, slot: index + 1, optionOrder: options.map(({ id: option }) => option), editorialAsset: { releaseId, sha256 } };
    });
    const state = { manifestVersion: 1, gradingVersion: 1, mode: data.mode, timeLimitMinutes: data.timeLimitMinutes,
      requestedCount: data.requestedCount, effectiveCount: slots.length, selection: data.selection, questionRefs: slots };
    return { ...state, manifestHash: await adaptiveManifestHash({ ...state, slots }), index: 0, answers: {}, checked: [], flagged: [],
      checks: {}, timerVisible: true, contentLanguage: "pt-BR", startedAt: now(),
      deadline: data.timeLimitMinutes === null ? null : now() + data.timeLimitMinutes * 60_000, completedAt: null, timedOut: false, status: "active", result: null };
  }
  function close(record, action) {
    const { data } = record;
    const parts = { correct: 0, incorrect: 0, partial: 0, omitted: 0 };
    const slots = data.questionRefs.map((ref) => {
      const answer = data.answers[ref.slot] ?? [];
      const correct = questions.get(identity(ref)).correct;
      const outcome = !answer.length ? "omitted" : sorted(answer).join() === sorted(correct).join() ? "correct"
        : answer.length < correct.length && answer.every((option) => correct.includes(option)) ? "partial" : "incorrect";
      parts[outcome]++;
      return { slot: ref.slot, outcome };
    });
    Object.assign(data, { status: action === "expire" ? "expired" : "completed", timedOut: action === "expire",
      completedAt: action === "expire" ? data.deadline : now(),
      result: { total: slots.length, answered: parts.correct + parts.incorrect, incomplete: parts.partial + parts.omitted, ...parts,
        percent: Math.round(100 * parts.correct / slots.length), domains: [], slots } });
  }
  const learning = {
    async list(kind) {
      requests.push(["list", kind]);
      if (faults.offline) throw Object.assign(new Error("offline"), { network: true });
      if (kind === "attempt") return { items: input.reads.traditional.records, nextCursor: null };
      return { items: [...records.values()].map((record) => structuredClone(record)), nextCursor: null,
        capabilities: { canStart: true, startGeneration: 1 } };
    },
    async get(kind, id) {
      requests.push(["get", id]);
      if (faults.offline || faults.getFails) throw Object.assign(new Error("offline"), { network: true });
      if (!records.has(id)) throw wire(404, "not_found");
      return { record: structuredClone(records.get(id)) };
    },
    async mutate(command) {
      requests.push([command.action, command.id, command.expectedVersion]);
      if (faults.offline) throw Object.assign(new Error("offline"), { network: true });
      const receipt = receipts.get(command.operationId);
      if (receipt) return receipt;
      let record = records.get(command.id);
      if (command.action === "create") {
        if (record) throw wire(409, "version_conflict");
        record = { kind: "adaptive-attempt", id: command.id, version: 0, data: await create(command) };
        records.set(command.id, record);
      } else {
        if (!record) throw wire(404, "not_found");
        if (command.expectedVersion !== record.version) throw wire(409, "version_conflict");
        if (record.data.status !== "active") throw wire(409, "attempt_closed");
        if (record.data.deadline !== null && now() >= record.data.deadline && command.action === "patch") throw wire(409, "attempt_expired");
        if (command.action === "patch") {
          const { answers, checked, flagged, index, contentLanguage } = command.data;
          Object.assign(record.data, { ...(answers ? { answers: { ...record.data.answers, ...answers } } : {}),
            ...(checked ? { checked } : {}), ...(flagged ? { flagged } : {}), ...(index === undefined ? {} : { index }),
            ...(contentLanguage ? { contentLanguage } : {}) });
          for (const slot of record.data.checked) {
            const ref = record.data.questionRefs[slot - 1];
            record.data.checks[slot] = { correct: sorted(record.data.answers[slot] ?? []).join() === sorted(questions.get(identity(ref)).correct).join() };
          }
        } else close(record, command.action);
      }
      record.version++;
      const ack = { operationId: command.operationId, kind: "adaptive-attempt", id: command.id, version: record.version, updatedAt: now(), outcome: "applied" };
      receipts.set(command.operationId, ack);
      if (faults.afterApply > 0) { faults.afterApply--; throw wire(502, undefined); }
      return ack;
    },
  };
  const fetchAsset = async (url) => {
    const body = assets.get(url);
    return { ok: body !== undefined, arrayBuffer: async () => new TextEncoder().encode(body).buffer };
  };
  return { learning, fetchAsset, records, assets, faults, requests };
}

async function httpFixture() {
  const { input, questions } = realQuestionFixture();
  let stamp = asOf;
  const now = () => stamp;
  const server = contractServer({ input, questions, now });
  const adapterFor = () => createHttpAdapter({
    learning: server.learning, fetchAsset: server.fetchAsset, ownerId, certificationId, now,
    selectionInput: async () => ({ model: input.model, catalog: input.catalog }),
  });
  return { input, questions, server, now, adapterFor, advance: (ms) => { stamp += ms; } };
}

// As gravações seguem em fila depois do dispatch; esperar o enfileiramento esvaziar.
const act = async (tab, name, payload) => { await tab.dispatch(name, payload); await new Promise((resolve) => setTimeout(resolve, 5)); };

async function startHttp(f) {
  const tab = controller(f.adapterFor(), f.now);
  await tab.load();
  await act(tab, "field", { field: "mode", value: "exam" });
  await act(tab, "preview");
  await act(tab, "start");
  return tab;
}

const patches = (f) => f.server.requests.filter(([action]) => action === "patch");

test("o exame ativo não oferece revisão e o resultado expirado usa o manifesto e a correção confirmados", async () => {
  const f = await httpFixture();
  const tab = await startHttp(f);
  const { id, version, index, flagged, checked } = tab.ui.session;
  const { data } = f.server.records.get(id);
  const question = f.questions.get(identity(data.questionRefs[0]));
  const wrong = question.options.find((option) => !question.correct.includes(option.id)).id;
  const answer = [...question.correct.slice(0, -1), wrong];
  const adapter = f.adapterFor();

  assert.deepEqual((await adapter.finalize(id, { readOnly: true })).status, "unavailable-recoverable");
  assert.equal(data.status, "active");
  assert.doesNotMatch(tab.html(), /Revisão comentada|Justificativa da questão|data-aws-library-path/);
  assert.ok(tab.ui.session.slots.every((slot) => !("explanation" in slot) && !("links" in slot)));
  assert.equal((await adapter.patch(id, { index, flagged, checked, answers: { 1: answer }, lang: "en" }, version)).status, "saved");
  f.advance(90 * 60_000);
  const { result } = await adapter.expire(id);
  const confirmed = f.server.records.get(id).data.result;
  assert.deepEqual([result.correct, result.incorrect, result.partial, result.omitted, result.percent],
    [confirmed.correct, confirmed.incorrect, confirmed.partial, confirmed.omitted, confirmed.percent]);
  assert.equal(result.practicedAt, data.deadline);
  assert.equal(result.review[0].outcome, "incorrect");
  assert.deepEqual(result.review[0].explanation, { text: "Explanation for question 1.", lang: "en" });
  assert.equal(result.review[0].answers.length, answer.length);
  assert.ok(result.review[0].links.some(({ path }) => path.startsWith("clf-c02/")));
  assert.deepEqual((await adapter.readiness()).completed, [{ id, mode: "exam", total: 10, completedAt: data.deadline }]);
});

test("reabrir o resultado preserva a nota e os itens íntegros quando um ativo falha", async () => {
  const f = await httpFixture();
  const active = await startHttp(f);
  const { id, version, index, flagged, checked } = active.ui.session;
  const adapter = f.adapterFor();
  await adapter.patch(id, { index, flagged, checked, answers: { 1: ["a"] }, lang: "pt" }, version);
  const { result } = await adapter.finalize(id);
  const record = f.server.records.get(id);
  const { sha256 } = record.data.questionRefs[0].editorialAsset;
  const reader = controller(f.adapterFor(), f.now);
  await reader.load();
  const before = f.server.requests.length;

  f.server.faults.getFails = true;
  await reader.dispatch("result", { id });
  assert.equal(reader.ui.stage, "idle");
  assert.match(reader.html(), /Ver resultado/);
  f.server.faults.getFails = false;
  f.server.assets.set(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, '{"explanation":{"pt":"Adulterado"}}');
  await reader.dispatch("result", { id });
  assert.equal(reader.ui.stage, "result");
  assert.equal(reader.ui.result.percent, result.percent);
  assert.deepEqual(reader.ui.result.review[0], { slot: 1, outcome: record.data.result.slots[0].outcome });
  assert.match(reader.html(), /Conteúdo editorial indisponível para esta questão/);
  assert.match(reader.html(), /Justificativa da questão 2\./);
  assert.doesNotMatch(reader.html(), /Adulterado|Justificativa da questão 1\./);
  assert.ok(f.server.requests.slice(before).every(([action]) => action === "get"));

  record.data.manifestHash = "0".repeat(64);
  const fallback = (await adapter.finalize(id, { readOnly: true })).result;
  assert.equal(fallback.percent, result.percent);
  assert.deepEqual(fallback.review, record.data.result.slots);
});

test("adapter HTTP: passa pela fronteira registerAdapter, inicia com recibo repetido e retoma o mesmo manifesto", async () => {
  const f = await httpFixture();
  const adapter = f.adapterFor();
  registerAdapter(adapter);
  resetController();
  assert.throws(() => registerAdapter({ readiness() {} }), TypeError);

  const readiness = await adapter.readiness();
  assert.deepEqual([readiness.status, readiness.canStart, readiness.startGeneration], ["ready", true, 1]);
  const preview = await adapter.preview({ count: 10, mode: "exam", timeLimitMinutes: 90 });
  assert.equal(preview.offer, null);
  // A resposta do primeiro POST se perde depois de aplicada; o mesmo operationId devolve o recibo sem criar outra tentativa.
  f.server.faults.afterApply = 1;
  const options = { mode: "exam", timeLimitMinutes: 90, operationId: "11111111-1111-4111-8111-111111111111" };
  assert.equal((await adapter.confirm(preview, options)).status, "unavailable");
  const reply = await adapter.confirm(preview, options);
  assert.equal(reply.status, "confirmed");
  assert.equal(f.server.records.size, 1);

  const session = await adapter.read(reply.session.id);
  assert.equal(session.assetState, "ok");
  assert.equal(session.deadline, asOf + 90 * 60_000);
  assert.equal(session.total, 10);
  assert.ok(new Set(f.server.records.get(session.id).data.questionRefs.map(({ sourceExamId }) => sourceExamId)).size >= 2);
  assert.ok(session.slots.every(({ stem, options: list }) => stem.pt && list.length >= 4));
  // Outra conta não encontra o ID: o servidor responde 404 e o adapter devolve null.
  const foreign = createHttpAdapter({ learning: { ...f.server.learning, get: async () => { throw wire(404, "not_found"); } },
    fetchAsset: f.server.fetchAsset, ownerId: "other-fixture-learner", certificationId, selectionInput: async () => ({}) });
  assert.equal(await foreign.read(session.id), null);
});

test("adapter HTTP: asset adulterado mantém o progresso e bloqueia a questão", async () => {
  const f = await httpFixture();
  const tab = await startHttp(f);
  const { id } = tab.ui.session;
  const [url, body] = [...f.server.assets][0];
  f.server.assets.set(url, body.replace("stem", "stem "));
  const reopened = controller(f.adapterFor(), f.now);
  await act(reopened, "resume", { id });
  assert.equal(reopened.ui.session.assetState, "unavailable");
  assert.equal(reopened.ui.session.slots[0].stem.pt, "");
  assert.equal(reopened.ui.session.deadline, asOf + 90 * 60_000);
});

test("duas abas no adapter HTTP: o 409 lê o mesmo ID e a gravação seguinte parte da versão confirmada", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  const staleVersion = b.ui.session.version;
  const correct = f.questions.get(identity(f.server.records.get(id).data.questionRefs[0])).correct.slice();
  await act(a, "field", { field: "answer", values: correct });
  await act(a, "flag");
  await act(b, "goto", { index: 1 });
  assert.equal(patches(f).at(-1)[2], staleVersion);
  assert.equal(b.ui.session.sync.status, "conflict");
  assert.deepEqual(f.server.records.get(id).data.answers[1], correct);
  assert.deepEqual(b.ui.session.answers[1], correct, "a aba B passa a mostrar a resposta confirmada");

  await act(b, "field", { field: "lang", value: "en" });
  const { answers, flagged, contentLanguage, index } = f.server.records.get(id).data;
  assert.deepEqual([answers[1], flagged, contentLanguage, index], [correct, [1], "en", 1]);
  assert.equal(b.ui.session.sync.status, "confirmed");
});

test("adapter HTTP: leitura do mesmo ID indisponível depois do 409 não permite nova gravação até reabrir", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "flag");
  f.server.faults.getFails = true;
  await act(b, "goto", { index: 1 });
  const afterConflict = patches(f).length;
  await act(b, "field", { field: "lang", value: "en" });
  await act(b, "flag");
  assert.equal(patches(f).length, afterConflict, "sem versão confirmada, nenhuma gravação");
  assert.equal(b.ui.session.sync.status, "conflict");
  assert.deepEqual(f.server.records.get(id).data.flagged, [1]);
  // Reabrir lê a versão confirmada e libera as gravações; a intenção antiga é descartada.
  f.server.faults.getFails = false;
  await act(b, "resume", { id });
  assert.equal(b.ui.session.sync.status, "confirmed");
  await act(b, "goto", { index: 2 });
  assert.equal(f.server.records.get(id).data.index, 2);
  assert.deepEqual(f.server.records.get(id).data.flagged, [1]);
});

test("conflito: offline mantém a intenção, a reconexão reconcilia e a resposta confirmada nunca regride", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const refs = f.server.records.get(id).data.questionRefs;
  const correct = f.questions.get(identity(refs[0])).correct.slice();
  const other = f.questions.get(identity(refs[1])).correct.slice();
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });

  f.server.faults.offline = true;
  await act(b, "goto", { index: 1 });
  await act(b, "field", { field: "answer", values: other });
  assert.equal(b.ui.session.sync.status, "offline");
  f.server.faults.offline = false;
  await act(a, "field", { field: "answer", values: correct });

  // Gravações da aba B com a aba A à frente: a resposta confirmada do slot 1 nunca sai do servidor.
  for (const [name, payload] of [["flag"], ["field", { field: "lang", value: "en" }], ["goto", { index: 0 }], ["flag"]]) {
    await act(b, name, payload);
    assert.deepEqual(f.server.records.get(id).data.answers[1], correct);
  }
  assert.deepEqual(f.server.records.get(id).data.answers[2], other, "a intenção offline foi publicada depois da reconciliação");
  assert.equal(b.ui.session.sync.status, "confirmed");
});

test("conflito: prazo vencido encerra no prazo original e resposta atrasada de outra sessão é ignorada", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  const writing = b.dispatch("flag");
  b.ui.session = null; // troca de conta no meio da gravação
  await writing;
  assert.equal(b.ui.session, null);

  f.advance(90 * 60_000);
  await act(a, "flag");
  assert.equal(a.ui.stage, "result", "o servidor encerrou no prazo original");
  assert.equal(a.ui.result.practicedAt, asOf + 90 * 60_000);
  assert.equal(f.server.records.get(id).data.status, "expired");
});

// ---- Reteste #176 (achados A–D da Codex OP 3 e da Codex OP 2) -------------------------------------------------------------
const slotRefs = (f, id) => f.server.records.get(id).data.questionRefs;
const correctFor = (f, ref) => f.questions.get(identity(ref)).correct.slice();
const wrongFor = (f, ref) => f.questions.get(identity(ref)).options.map(({ id }) => id).filter((id) => !correctFor(f, ref).includes(id));

test("A: uma aba troca a própria resposta confirmada, inclusive limpar e escolher a segunda opção, sem conflito", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[0];
  const [first, second] = wrongFor(f, ref);
  await act(a, "field", { field: "answer", values: [first] });
  assert.equal(a.ui.session.sync.status, "confirmed");
  await act(a, "field", { field: "answer", values: [second] });
  assert.deepEqual(f.server.records.get(id).data.answers[1], [second]);
  assert.equal(a.ui.session.sync.status, "confirmed");
  await act(a, "field", { field: "answer", values: [first, second] });
  assert.deepEqual([...f.server.records.get(id).data.answers[1]].sort(), [first, second].sort(), "a segunda seleção é publicada");
  await act(a, "field", { field: "answer", values: [] });
  assert.deepEqual(f.server.records.get(id).data.answers[1], [], "limpar a resposta é publicado");
  assert.equal(a.ui.session.sync.status, "confirmed");
  assert.equal(patches(f).length, 4);
});

test("A: após retomada, trocar a resposta confirmada em outra aba antes continua sendo edição própria", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[0];
  const [first, second] = wrongFor(f, ref);
  await act(a, "field", { field: "answer", values: [first] });
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(b, "field", { field: "answer", values: [second] });
  assert.deepEqual(f.server.records.get(id).data.answers[1], [second]);
  assert.equal(b.ui.session.sync.status, "confirmed");
});

test("B: concluir envia a intenção compatível pendente depois do 409 e o resultado conta essa resposta", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const refs = slotRefs(f, id);
  await act(a, "goto", { index: 1 });
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "goto", { index: 3 });
  await act(a, "field", { field: "answer", values: correctFor(f, refs[3]) });
  await act(b, "field", { field: "answer", values: correctFor(f, refs[1]) });
  assert.equal(b.ui.session.sync.status, "conflict");
  await act(b, "finish");
  await act(b, "finish-confirm");
  assert.equal(b.ui.stage, "result");
  assert.deepEqual([b.ui.result.correct, b.ui.result.omitted], [2, 8]);
});

test("B: concluir com divergência real no mesmo slot não encerra e não descarta a escolha local", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[0];
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "field", { field: "answer", values: correctFor(f, ref) });
  await act(b, "field", { field: "answer", values: [wrongFor(f, ref)[0]] });
  await act(b, "finish");
  await act(b, "finish-confirm");
  assert.equal(b.ui.stage, "session");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.deepEqual(b.ui.session.answers[1], [wrongFor(f, ref)[0]]);
  assert.match(b.ui.notice, /Nada foi concluído/);
});

test("C: verificar com divergência ou resposta de outra aba não mostra feedback de outra seleção", async () => {
  // Modo prática (sem prazo), onde a checagem existe.
  const study = await httpFixture();
  const s = controller(study.adapterFor(), study.now);
  await s.load();
  await s.dispatch("preview");
  await s.dispatch("start");
  const sid = s.ui.session.id;
  const ref = slotRefs(study, sid)[0];
  const other = controller(study.adapterFor(), study.now);
  await act(other, "resume", { id: sid });
  await act(s, "field", { field: "answer", values: correctFor(study, ref) });
  await act(other, "field", { field: "answer", values: [wrongFor(study, ref)[0]] });
  await act(other, "check");
  assert.equal(other.ui.checks[1], undefined, "sem feedback para a resposta divergente");
  assert.deepEqual(study.server.records.get(sid).data.checked, []);
  // Na própria aba, a checagem vale para a resposta vista e confirmada.
  await act(s, "check");
  assert.equal(s.ui.checks[1].correct, true);
  assert.deepEqual(study.server.records.get(sid).data.checked, [1]);
});

test("D: asset sem `multi` booleano não vira escolha única; a questão fica indisponível", async () => {
  const f = await httpFixture();
  const tab = await startHttp(f);
  const { id } = tab.ui.session;
  // Reemite os assets sem `multi`, com hashes e manifesto coerentes: só a cardinalidade falta.
  const { data } = f.server.records.get(id);
  for (const slot of data.questionRefs) {
    const url = `/releases/${releaseId}/learning-editorial/v1/${slot.editorialAsset.sha256}.json`;
    const parsed = JSON.parse(f.server.assets.get(url));
    delete parsed.multi;
    const body = JSON.stringify(parsed);
    slot.editorialAsset = { releaseId, sha256: createHash("sha256").update(body).digest("hex") };
    f.server.assets.set(`/releases/${releaseId}/learning-editorial/v1/${slot.editorialAsset.sha256}.json`, body);
  }
  data.manifestHash = await adaptiveManifestHash({ ...data, slots: data.questionRefs });
  const reopened = controller(f.adapterFor(), f.now);
  await act(reopened, "resume", { id });
  assert.equal(reopened.ui.session.assetState, "unavailable");
  // Com `multi` no asset, questões de múltipla resposta aparecem com caixas de seleção.
  const g = await httpFixture();
  const tab2 = await startHttp(g);
  const multiSlot = slotRefs(g, tab2.ui.session.id).findIndex((ref) => g.questions.get(identity(ref)).correct.length > 1);
  if (multiSlot >= 0) assert.equal(tab2.ui.session.slots[multiSlot].multi, true);
  assert.ok(tab2.ui.session.slots.every((slot, index) =>
    slot.multi === (g.questions.get(identity(slotRefs(g, tab2.ui.session.id)[index])).correct.length > 1)));
});

// ---- Reteste #176 em 9d74efb2 (Codex OP 1 7647474079, OP 2 7647493278, OP 3 7647531405) -------------------------------
test("resolução manual: escolher a alternativa já confirmada encerra a divergência e permite concluir", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[0];
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "field", { field: "answer", values: correctFor(f, ref) });
  await act(b, "field", { field: "answer", values: [wrongFor(f, ref)[0]] });
  assert.equal(b.ui.session.sync.status, "conflict");
  await act(b, "field", { field: "answer", values: correctFor(f, ref) });
  assert.equal(b.ui.session.sync.status, "confirmed");
  await act(b, "finish");
  await act(b, "finish-confirm");
  assert.equal(b.ui.stage, "result");
  assert.equal(b.ui.result.correct, 1);
});

test("recibo em trânsito: a segunda escolha feita antes do primeiro 200 é publicada sem conflito", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const [first, second] = wrongFor(f, slotRefs(f, id)[0]);
  const original = f.server.learning.mutate;
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  let hold = true;
  f.server.learning.mutate = async (command) => {
    const ack = await original(command);
    if (hold && command.action === "patch") { hold = false; await held; }
    return ack;
  };
  const writing = a.dispatch("field", { field: "answer", values: [first] });
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.deepEqual(f.server.records.get(id).data.answers[1], [first]);
  await a.dispatch("field", { field: "answer", values: [first, second] });
  release();
  await writing;
  await act(a, "field", { field: "lang", value: "pt" });
  assert.deepEqual([...f.server.records.get(id).data.answers[1]].sort(), [first, second].sort());
  assert.equal(a.ui.session.sync.status, "confirmed");
  assert.equal(f.server.requests.filter(([action]) => action === "patch").length >= 2, true);
});

test("conclusão: troca remota com a mesma contagem de omitidas reabre a confirmação e não fecha outra revisão", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[0];
  await act(a, "field", { field: "answer", values: correctFor(f, ref) });
  await act(a, "finish");
  // Outro dispositivo substitui a resposta do slot 1 depois que a confirmação foi aberta.
  const record = f.server.records.get(id);
  await f.server.learning.mutate({ kind: "adaptive-attempt", id, action: "patch", operationId: "33333333-3333-4333-8333-333333333333",
    expectedVersion: record.version, data: { answers: { 1: [wrongFor(f, ref)[0]] } } });
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active", "a revisão não apresentada não é concluída");
  assert.equal(a.ui.confirmFinish, true);
  assert.deepEqual(a.ui.session.answers[1], [wrongFor(f, ref)[0]], "a tela mostra a resposta confirmada nova");
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
  assert.equal(a.ui.result.incorrect, 1);
});

test("prática: questão verificada não aceita outra alternativa e o feedback continua da resposta confirmada", async () => {
  const f = await httpFixture();
  const s = controller(f.adapterFor(), f.now);
  await s.load();
  await s.dispatch("preview");
  await s.dispatch("start");
  const { id } = s.ui.session;
  const ref = slotRefs(f, id)[0];
  await act(s, "field", { field: "answer", values: correctFor(f, ref) });
  await act(s, "check");
  assert.equal(s.ui.checks[1].correct, true);
  await act(s, "field", { field: "answer", values: [wrongFor(f, ref)[0]] });
  assert.deepEqual(s.ui.session.answers[1], correctFor(f, ref));
  assert.deepEqual(f.server.records.get(id).data.answers[1], correctFor(f, ref));
  assert.match(s.html(), /<fieldset class="adaptive-v2-question" disabled>/);
});

// ---- Reteste #176 em 7f6fc8e9 (Codex OP 1 7648210621, OP 5 7647990701, OP 3 7647897915/7648630072) --------------------
test("A1: alteração fora da questão aberta invalida a confirmação, abre a questão alterada e só depois conclui", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[1];
  const [b, other] = wrongFor(f, ref);
  await act(a, "goto", { index: 1 });
  await act(a, "field", { field: "answer", values: [b] });
  await act(a, "goto", { index: 0 });
  await act(a, "finish");
  const record = f.server.records.get(id);
  await f.server.learning.mutate({ kind: "adaptive-attempt", id, action: "patch", operationId: "44444444-4444-4444-8444-444444444444",
    expectedVersion: record.version, data: { answers: { 2: [other] } } });
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.equal(a.ui.confirmFinish, false);
  assert.equal(a.ui.session.index, 1, "a questão alterada é aberta");
  assert.match(a.ui.notice, /questão 2 foi alterada em outra sessão/);
  assert.match(a.html(), /id="adaptive-v2-slot-2" aria-current="step"/);
  assert.deepEqual(a.ui.session.answers[2], [other]);
  assert.doesNotMatch(a.html(), /adaptive-v2-finish-confirm/, "sem nova decisão não há botão de confirmar");
  await act(a, "finish");
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
  assert.deepEqual(f.server.records.get(id).data.answers, { 2: [other] });
  assert.equal(f.server.records.get(id).data.deadline, asOf + 90 * 60_000);
});

test("A1: questão alterada antes de abrir a confirmação aparece no diálogo e na navegação até ser aberta", async () => {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const ref = slotRefs(f, id)[3];
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "goto", { index: 3 });
  await act(a, "field", { field: "answer", values: correctFor(f, ref) });
  await act(b, "goto", { index: 1 });
  assert.equal(b.ui.session.index, 1);
  assert.deepEqual(b.ui.changed, [4]);
  assert.match(b.html(), /Questão 4, [^"]*alterada em outra sessão, revisar/);
  await act(b, "finish");
  assert.match(b.html(), /1 questão foi alterada em outra sessão desde que você a viu: questão 4/);
  await act(b, "goto", { index: 3 });
  assert.deepEqual(b.ui.changed, []);
  assert.doesNotMatch(b.html(), /alterada em outra sessão/);
});

test("A2: durante Verificar a questão fica fechada e a resposta exibida é a verificada pelo servidor", async () => {
  const f = await httpFixture();
  const s = controller(f.adapterFor(), f.now);
  await s.load();
  await s.dispatch("preview");
  await s.dispatch("start");
  const { id } = s.ui.session;
  const ref = slotRefs(f, id)[1];
  await act(s, "goto", { index: 1 });
  await act(s, "field", { field: "answer", values: correctFor(f, ref) });
  const original = f.server.learning.mutate;
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  f.server.learning.mutate = async (command) => {
    const ack = await original(command);
    if (command.data?.checked) await held;
    return ack;
  };
  const checking = s.dispatch("check");
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.deepEqual(f.server.records.get(id).data.checked, [2]);
  assert.match(s.html(), /<fieldset class="adaptive-v2-question" disabled>/);
  await s.dispatch("field", { field: "answer", values: [wrongFor(f, ref)[0]] });
  release();
  await checking;
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.deepEqual(s.ui.session.answers[2], correctFor(f, ref));
  assert.equal(s.ui.checks[2].correct, true);
  assert.deepEqual(f.server.records.get(id).data.answers[2], correctFor(f, ref));
  assert.equal(s.ui.session.sync.status, "confirmed");
});

test("A2: intenção de outra aba numa questão que o servidor já verificou é descartada e a sessão segue utilizável", async () => {
  const f = await httpFixture();
  const s = controller(f.adapterFor(), f.now);
  await s.load();
  await s.dispatch("preview");
  await s.dispatch("start");
  const { id } = s.ui.session;
  const ref = slotRefs(f, id)[0];
  await act(s, "field", { field: "answer", values: correctFor(f, ref) });
  const other = controller(f.adapterFor(), f.now);
  await act(other, "resume", { id });
  await act(s, "check");
  await act(other, "field", { field: "answer", values: [wrongFor(f, ref)[0]] });
  assert.deepEqual(other.ui.session.answers[1], correctFor(f, ref), "mostra a resposta verificada");
  assert.equal(other.ui.session.sync.status, "confirmed");
  assert.match(other.html(), /<fieldset class="adaptive-v2-question" disabled>/);
  await act(other, "finish");
  await act(other, "finish-confirm");
  assert.equal(other.ui.stage, "result");
  assert.equal(other.ui.result.correct, 1);
});

// ---- Reteste #176 em 23572c91 (Codex OP 2 7655358153): leitura atrasada não regride a revisão confirmada --------------
async function studyWithHeldCheckRead() {
  const f = await httpFixture();
  const s = controller(f.adapterFor(), f.now);
  await s.load();
  await s.dispatch("preview");
  await s.dispatch("start");
  const { id } = s.ui.session;
  const refs = slotRefs(f, id);
  await act(s, "goto", { index: 1 });
  await act(s, "field", { field: "answer", values: correctFor(f, refs[1]) });
  // Retém só a entrega do GET que vem depois do patch de Verificar; o servidor já confirmou a verificação.
  const get = f.server.learning.get;
  const mutate = f.server.learning.mutate;
  let armed = false, release, reached;
  const held = new Promise((resolve) => { release = resolve; });
  const atGet = new Promise((resolve) => { reached = resolve; });
  f.server.learning.mutate = async (command) => {
    const ack = await mutate(command);
    if (command.data?.checked?.includes(2)) armed = true;
    return ack;
  };
  f.server.learning.get = async (kind, recordId) => {
    const reply = await get(kind, recordId);
    if (armed) { armed = false; reached(); await held; }
    return reply;
  };
  const checking = s.dispatch("check");
  await atGet;
  return { f, s, id, refs, checking, release };
}

test("leitura atrasada de Verificar não volta à questão anterior nem apaga a resposta confirmada depois", async () => {
  const { f, s, id, refs, checking, release } = await studyWithHeldCheckRead();
  const verified = f.server.records.get(id).version;
  await act(s, "goto", { index: 2 });
  await act(s, "field", { field: "answer", values: correctFor(f, refs[2]) });
  assert.ok(f.server.records.get(id).version > verified);
  assert.deepEqual([s.ui.session.index, s.ui.session.answers[3]], [2, correctFor(f, refs[2])]);
  release();
  await checking;
  await new Promise((resolve) => setTimeout(resolve, 5));
  const data = f.server.records.get(id).data;
  assert.deepEqual([data.index, data.answers[3], data.answers[2], data.checked], [2, correctFor(f, refs[2]), correctFor(f, refs[1]), [2]]);
  assert.equal(s.ui.session.index, 2, "a posição mais recente continua na tela");
  assert.deepEqual(s.ui.session.answers[3], correctFor(f, refs[2]), "a resposta confirmada depois continua projetada");
  assert.deepEqual(s.ui.session.answers[2], correctFor(f, refs[1]));
  assert.ok(s.ui.session.checked.includes(2));
  assert.equal(s.ui.checks[2].correct, true, "o feedback é o da alternativa verificada");
  assert.equal(s.ui.session.sync.status, "confirmed");
  await act(s, "field", { field: "lang", value: "en" });
  assert.deepEqual(f.server.records.get(id).data.answers[3], correctFor(f, refs[2]), "a gravação seguinte parte da revisão mais nova");
});

test("leitura atrasada de Verificar sem edição posterior ainda é adotada", async () => {
  const { s, checking, release } = await studyWithHeldCheckRead();
  release();
  await checking;
  assert.equal(s.ui.checks[2].correct, true);
  assert.ok(s.ui.session.checked.includes(2));
  assert.equal(s.ui.session.index, 1);
});

test("conflito: remoteSession mais antiga que a revisão confirmada é ignorada", async () => {
  const { input, questions } = realQuestionFixture();
  const server = createAdaptiveTestAdapter({ questions, now: () => asOf });
  const adapter = server.bind(input);
  const tab = controller(adapter);
  await tab.dispatch("field", { field: "mode", value: "exam" });
  await tab.dispatch("preview");
  await tab.dispatch("start");
  const { id } = tab.ui.session;
  const old = await adapter.read(id);
  await act(tab, "flag");
  const stale = controller({ ...adapter, patch: async () => ({ status: "conflict", remoteSession: old }) });
  await act(stale, "resume", { id });
  const confirmedVersion = stale.ui.session.version;
  await act(stale, "goto", { index: 1 });
  assert.ok(old.version < confirmedVersion);
  assert.deepEqual(stale.ui.session.flagged, [1], "a revisão antiga não apaga a marca confirmada");
});

// ---- Reteste #176 em 23572c91 (Codex OP 3 7655251351, A1): cursor remoto com a confirmação aberta -----------------------
async function examWithOpenConfirmation(openIndex = 0) {
  const f = await httpFixture();
  const a = await startHttp(f);
  const { id } = a.ui.session;
  if (openIndex) await act(a, "goto", { index: openIndex });
  const b = controller(f.adapterFor(), f.now);
  await act(b, "resume", { id });
  await act(a, "finish");
  return { f, a, b, id, refs: slotRefs(f, id) };
}

test("A1: a outra sessão abre a questão 2 e troca a resposta; o cursor remoto não conta como revisão", async () => {
  const { f, a, b, id, refs } = await examWithOpenConfirmation();
  const [first, other] = wrongFor(f, refs[1]);
  await act(b, "goto", { index: 1 });
  await act(b, "field", { field: "answer", values: [first] });
  await act(b, "field", { field: "answer", values: [other] });
  assert.equal(f.server.records.get(id).data.index, 1);
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.equal(a.ui.confirmFinish, false, "a confirmação anterior não vale mais");
  assert.equal(a.ui.session.index, 1);
  assert.equal(a.ui.focus, "adaptive-v2-question-title");
  assert.match(a.ui.notice, /questão 2 foi alterada em outra sessão/);
  assert.doesNotMatch(a.html(), /adaptive-v2-finish-confirm/);
  await act(a, "finish");
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
  assert.deepEqual(f.server.records.get(id).data.answers, { 2: [other] });
});

test("A1: mudanças acima e abaixo da questão aberta são nomeadas, a primeira é aberta e a outra fica marcada", async () => {
  const { f, a, b, id, refs } = await examWithOpenConfirmation(2);
  await act(b, "goto", { index: 4 });
  await act(b, "field", { field: "answer", values: [wrongFor(f, refs[4])[0]] });
  await act(b, "goto", { index: 0 });
  await act(b, "field", { field: "answer", values: [wrongFor(f, refs[0])[0]] });
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.match(a.ui.notice, /As questões 1, 5 foram alteradas em outra sessão/);
  assert.equal(a.ui.session.index, 0);
  assert.deepEqual(a.ui.changed, [5]);
  assert.match(a.html(), /Questão 5, [^"]*alterada em outra sessão, revisar/);
  assert.match(a.html(), /role="status">As questões 1, 5 foram alteradas/);
});

test("A1: mudança só na questão aberta, com o cursor remoto parado nela, reabre a confirmação como antes", async () => {
  const { f, a, b, id, refs } = await examWithOpenConfirmation();
  await act(b, "field", { field: "answer", values: [wrongFor(f, refs[0])[0]] });
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.equal(a.ui.confirmFinish, true);
  assert.equal(a.ui.session.index, 0);
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
});

// ---- Reteste #176 em 3124ff0a (Codex OP 3 7656579163, A1 na ordem inversa): a outra sessão muda a questão aberta e sai dela ----
async function confirmationOnSlot2(f) {
  const a = await startHttp(f);
  const { id } = a.ui.session;
  const refs = slotRefs(f, id);
  const [b, other] = wrongFor(f, refs[1]);
  await act(a, "goto", { index: 1 });
  await act(a, "field", { field: "answer", values: [b] });
  const peer = controller(f.adapterFor(), f.now);
  await act(peer, "resume", { id });
  assert.equal(peer.ui.session.index, 1);
  await act(a, "finish");
  return { a, peer, id, refs, other };
}

test("A1 inverso: a outra sessão troca a resposta da questão aberta e vai à 4; a questão 2 volta a ser apresentada", async () => {
  const f = await httpFixture();
  const { a, peer, id, other } = await confirmationOnSlot2(f);
  await act(peer, "field", { field: "answer", values: [other] });
  await act(peer, "goto", { index: 3 });
  assert.equal(f.server.records.get(id).data.index, 3);
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.equal(a.ui.confirmFinish, false, "a confirmação anterior não vale mais");
  assert.equal(a.ui.session.index, 1, "a questão alterada volta à tela");
  assert.deepEqual(a.ui.session.answers[2], [other]);
  assert.equal(a.ui.focus, "adaptive-v2-question-title");
  assert.match(a.ui.notice, /questão 2 foi alterada em outra sessão/);
  assert.doesNotMatch(a.html(), /adaptive-v2-finish-confirm/);
  await act(a, "finish");
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
  assert.deepEqual(f.server.records.get(id).data.answers, { 2: [other] });
});

test("A1 inverso: a outra sessão troca a resposta da questão aberta e volta à 1 (cursor para trás)", async () => {
  const f = await httpFixture();
  const { a, peer, id, other } = await confirmationOnSlot2(f);
  await act(peer, "field", { field: "answer", values: [other] });
  await act(peer, "goto", { index: 0 });
  await act(a, "finish-confirm");
  assert.equal(f.server.records.get(id).data.status, "active");
  assert.deepEqual([a.ui.confirmFinish, a.ui.session.index], [false, 1]);
  assert.match(a.ui.notice, /questão 2 foi alterada em outra sessão/);
});

test("A1 inverso: só o cursor remoto muda, sem mudança de resposta; a conclusão segue a mesma apresentação", async () => {
  const f = await httpFixture();
  const { a, peer, id } = await confirmationOnSlot2(f);
  await act(peer, "goto", { index: 3 });
  await act(a, "finish-confirm");
  assert.equal(a.ui.stage, "result");
  assert.equal(f.server.records.get(id).data.status, "completed");
});
