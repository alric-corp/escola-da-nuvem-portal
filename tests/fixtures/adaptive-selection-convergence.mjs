// Prova dirigida sobre #172: npm run build && node --test tests/fixtures/adaptive-selection-convergence.mjs
// A confirmação vem do controlador com o transporte de teste do #162. A partir do comando, usamos
// a API HTTP do portal com Lambda/Moto. As decisões de conciliação são passos explícitos do teste.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { adaptiveManifestHash } from "../../frontend/adaptive-identity.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../../frontend/adaptive-selection.js";
import { finishPractice, freshPractice, startPractice } from "../../frontend/practice.js";
import { importPracticeData } from "../../frontend/practice-sync.js";
import { createAdaptiveTestAdapter, identity, realQuestionFixture } from "./adaptive-selection-integration.mjs";
import { learningFixture, waitFor } from "./learning-browser.mjs";

globalThis.location ??= new URL("http://localhost/");
const { createController } = await import("../../frontend/adaptive-learning-v2.js");

async function confirmedCommand({ input, questions }) {
  const now = () => input.asOf;
  const transport = createAdaptiveTestAdapter({ questions, now });
  const controller = createController({ adapter: transport.bind(input), certificationId: input.certificationId, now });
  await controller.dispatch("field", { field: "count", value: "20" });
  await controller.dispatch("field", { field: "mode", value: "exam" });
  await controller.dispatch("preview");
  assert.equal(transport.starts.length, 0);
  const preview = await selectAdaptivePreview({ ...input, mode: "exam",
    catalog: { ...input.catalog, entries: input.catalog.entries.toReversed() } });
  assert.equal(preview.effectiveCount, 20);
  assert.deepEqual(controller.ui.preview.createData, preview.createData);
  await controller.dispatch("start");
  assert.equal(transport.starts.length, 1);
  const [command] = transport.starts;
  assert.deepEqual(command.data.questionRefs, preview.createData.questionRefs);
  return command;
}

// Apenas metadados sintéticos para Moto. A retenção dos bytes editoriais tem prova própria no #172.
function registryFor({ input, questions }, { questionRefs, selection }) {
  const rows = new Map(input.catalog.entries.map((row) => [identity(row), row]));
  const profiles = questionRefs.map((ref) => {
    const row = rows.get(identity(ref));
    const { correct, domain, options } = questions.get(identity(ref));
    return { ...row, available: true, gradingVersion: 1, correct, domain, optionOrder: options.map(({ id }) => id),
      editorialAsset: { releaseId: "aaaaaaaaaaaa-bbbbbbbbbbbb", sha256: row.editorialRevision } };
  });
  return { revisions: { [selection.catalogRevision]: { available: true, questions: profiles } } };
}

async function browser(fixture, subject, { id, kind }) {
  const { page } = await fixture.open(subject);
  await waitFor(async () => (await page.locator("#learning-sync-status [role=status]").textContent()) === "Sincronizado");
  return (command = null) => page.evaluate(async ({ subject, id, kind, command }) => {
    const { learning } = await import("/api.js");
    try {
      if (command) return await learning.mutate(command, { subject });
      return (await learning.get(kind, id, { subject })).record;
    } catch (error) {
      return { status: error.status, code: error.code };
    }
  }, { subject, id, kind, command });
}

// Materializa na Lambda as mesmas tentativas que alimentam o oráculo local do #162.
async function importHistory(fixture, owner, attempts) {
  for (const attempt of attempts) {
    const { examId, mode, questionIds, completedAt, answers } = attempt;
    let data;
    if (attempt.startedAt) data = importPracticeData(attempt);
    else {
      const model = freshPractice(examId);
      assert.ok(startPractice(model, { mode, questionIds, timeLimitMinutes: null, preserveQuestionOrder: true }, completedAt - 60_000));
      model.current.answers = structuredClone(answers);
      assert.ok(finishPractice(model, completedAt));
      data = importPracticeData(model.current);
    }
    const ack = await fixture.api(owner, null, { kind: "attempt", id: attempt.id, action: "import",
      expectedVersion: 0, operationId: randomUUID(), data });
    assert.equal(ack.status, 200);
  }
}

async function previewFromHistory(fixture, { ownerId, certificationId, seed, asOf, catalog }) {
  const { page } = await fixture.open(ownerId);
  await waitFor(() => page.evaluate(async (owner) => {
    const sync = (await import("/learning-sync.js")).learningSession(owner);
    return sync?.hasLoaded("attempt") && sync.status() === "synced";
  }, ownerId));
  return page.evaluate(async (input) => {
    const { learningSession } = await import("/learning-sync.js");
    const { readLearningAnalyticsHistory, buildLearningAnalytics } = await import("/learning-analytics.js");
    const { createLearningIndex } = await import("/aws-learning.js");
    const { practiceExamsFor } = await import("/practice-content.js");
    const { learning: api } = await import("/api.js");
    const { selectAdaptivePreview } = await import("/adaptive-selection.js");
    const { ownerId, certificationId, asOf } = input;
    const exams = practiceExamsFor(certificationId);
    const learning = createLearningIndex(await (await fetch("/data/aws-learning/learning-index.json")).json(), exams);
    const sync = learningSession(ownerId);
    const history = readLearningAnalyticsHistory({ ownerId, certificationId, sync });
    const analytics = buildLearningAnalytics({ history, filters: { days: 30 }, exams, learning, now: asOf });
    const { items, nextCursor, capabilities } = await api.list("adaptive-attempt", null, { subject: ownerId });
    const ready = { ownerId, certificationId, status: "ready" };
    const reads = { traditional: { ...ready, records: sync.records("attempt") },
      adaptive: { ...ready, records: items, nextCursor } };
    const model = { ownerId, certification: { id: certificationId }, analytics };
    const preview = await selectAdaptivePreview({ ...input, model, reads, count: 10, mode: "exam" });
    return { preview, analytics, capabilities, traditionalCount: reads.traditional.records.length, adaptiveCount: items.length };
  }, { ownerId, certificationId, seed, asOf, catalog });
}

test("#106 · a exposição da V1 paginada e da V2 confirmada preserva o ranking e exclui novidades já atribuídas", async (t) => {
  const source = realQuestionFixture();
  const { input, history } = source;
  const expected = await selectAdaptivePreview({ ...input, count: 10, mode: "exam" });
  const registry = registryFor(source, expected.createData);
  const fixture = await learningFixture(t, { adaptive: { clock: input.asOf, registry } });
  await importHistory(fixture, input.ownerId, history.attempts);
  const first = await previewFromHistory(fixture, input);
  assert.equal(first.traditionalCount, 4);
  assert.equal(first.adaptiveCount, 0);
  assert.ok((await fixture.control()).requests.some(({ kind, cursor }) => kind === "attempt" && cursor));
  assert.equal(first.analytics.totals.attempts, 3);
  assert.equal(first.analytics.topics[0].open.recurring, true);
  assert.deepEqual(first.preview.createData.questionRefs, expected.createData.questionRefs);
  assert.equal(first.preview.coverage.possible, expected.coverage.possible);
  assert.ok(first.preview.coverage.possible > 0, "o simulado fora dos 30 dias também conta para exposição");

  const start = adaptiveCreateCommand(first.preview, { id: randomUUID(), operationId: randomUUID(),
    expectedStartGeneration: first.capabilities.startGeneration });
  assert.equal((await fixture.api(input.ownerId, null, start)).status, 200);
  const second = await previewFromHistory(fixture, input);
  assert.equal(second.adaptiveCount, 1);
  assert.deepEqual(second.analytics, first.analytics);
  const seen = new Set(start.data.questionRefs.map(identity));
  const repeated = second.preview.createData.questionRefs.map(identity).filter((key) => seen.has(key));
  const priorErrors = history.attempts.filter(({ mode }) => mode === "study").map(({ examId, bankVersion, questionIds }) =>
    identity({ sourceExamId: examId, bankVersion, questionId: questionIds[0] }));
  assert.deepEqual(repeated.sort(), [...new Set(priorErrors)].sort());
  assert.equal(second.preview.quotas.review, repeated.length);

  const other = await previewFromHistory(fixture, { ...input, ownerId: "other-fixture" });
  assert.deepEqual([other.traditionalCount, other.adaptiveCount], [0, 0]);
  assert.equal(other.analytics.status, "no-history");
  assert.equal(other.preview.createData, null);
});

test("#106 · após dois conflitos, o delta compatível preserva respostas e desmarcações até a expiração", async (t) => {
  const source = realQuestionFixture();
  const start = await confirmedCommand(source);
  const { id, kind, data } = start;
  const { input: { ownerId, asOf }, history, questions } = source;
  const fixture = await learningFixture(t, { adaptive: { clock: asOf, registry: registryFor(source, data) } });
  const write = (expectedVersion, changes, action = "patch") =>
    ({ id, kind, operationId: randomUUID(), action, expectedVersion, data: changes });
  const traditional = () => fixture.api(ownerId, { kind: "attempt", id });
  const legacy = await fixture.api(ownerId, null, { kind: "attempt", id, operationId: randomUUID(),
    action: "import", expectedVersion: 0, data: importPracticeData(history.attempts.at(-1)) });
  assert.equal(legacy.status, 200);
  const prior = await traditional();
  assert.equal(prior.body.record.data.status, "completed");
  assert.equal(prior.body.record.data.result.total, 65);

  const [a, b, other] = await Promise.all([ownerId, ownerId, "other-fixture"].map((sub) => browser(fixture, sub, start)));
  assert.equal((await a(start)).version, 1);
  const initial = await b();
  const refs = initial.data.questionRefs;
  assert.equal(new Set(refs.map(identity)).size, 20);
  assert.ok(new Set(refs.map((ref) => ref.sourceExamId)).size >= 2);
  assert.deepEqual(refs.map(({ slot, editorialAsset, optionOrder, ...ref }) => ref), data.questionRefs);
  const hash = await adaptiveManifestHash({ ...initial.data, slots: refs });
  assert.equal(hash, initial.data.manifestHash);
  const deadline = asOf + 90 * 60_000;
  assert.equal(initial.data.deadline, deadline);
  assert.equal((await other()).status, 404);

  // Mesmo número em dois bancos diferentes. Os patches da V2 usam o slot, nunca questionId.
  const left = refs.find((ref) => refs.some((peer) =>
    peer.sourceExamId !== ref.sourceExamId && peer.questionId === ref.questionId));
  assert.ok(left, "a seleção precisa exercitar uma colisão numérica entre bancos");
  const right = refs.find((ref) => ref.sourceExamId !== left.sourceExamId && ref.questionId === left.questionId);
  const [x, y] = [left.slot, right.slot];
  const [removed, added] = refs.filter(({ slot }) => slot !== x && slot !== y).map(({ slot }) => slot);
  const correct = (ref) => questions.get(identity(ref)).correct.toSorted();
  const [oldOption, divergentOption] = left.optionOrder.filter((option) => !correct(left).includes(option));
  assert.ok(oldOption && divergentOption, "são necessários dois distratores distintos");
  const oldAnswer = [...correct(left).slice(1), oldOption].sort();
  const divergent = [...correct(left).slice(1), divergentOption].sort();
  assert.equal((await a(write(1, { answers: { [x]: oldAnswer }, flagged: [removed] }))).version, 2);
  const base = await b();
  assert.deepEqual(base.data.answers, { [x]: oldAnswer });
  const intent = { answers: { [x]: divergent, [y]: correct(right) }, flagged: [removed, y] };
  const conflict = { status: 409, code: "version_conflict" };
  assert.equal((await a(write(2, { answers: { [x]: correct(left) }, flagged: [removed, x] }))).version, 3);
  assert.deepEqual(await b(write(base.version, intent)), conflict);
  await fixture.control({ fault: { mode: "before", remaining: 1, when: { method: "GET", id, kind } } });
  assert.deepEqual(await b(), { status: 503, code: "storage_unavailable" });
  const firstRead = await b();
  assert.equal(firstRead.id, id);
  assert.equal(firstRead.version, 3);
  assert.equal(firstRead.data.manifestHash, hash);
  assert.deepEqual(firstRead.data.answers, { [x]: correct(left) });

  // Decisão explícita do roteiro: manter a resposta de A em x e aplicar a intenção de B só em y.
  // A muda as marcações entre o GET e a reaplicação. Reusar a primeira união ressuscitaria a marca removida.
  const compatible = { [y]: intent.answers[y] };
  const outdated = write(firstRead.version, { answers: compatible, flagged: [...firstRead.data.flagged, y] });
  assert.equal((await a(write(3, { flagged: [x, added] }))).version, 4);
  assert.deepEqual(await b(outdated), conflict);
  const latest = await b();
  assert.equal(latest.id, id);
  assert.equal(latest.version, 4);
  assert.equal(latest.data.manifestHash, hash);
  assert.deepEqual(latest.data.answers, firstRead.data.answers);
  assert.deepEqual(latest.data.flagged, [x, added].sort((l, r) => l - r));
  assert.deepEqual(base.data.flagged, [removed]);
  assert.notDeepEqual(latest.data.answers[x], intent.answers[x]);
  assert.equal(latest.data.answers[y], undefined);
  const combined = write(latest.version, { answers: compatible, flagged: [...latest.data.flagged, y] });
  await fixture.control({ fault: { mode: "after", remaining: 1, when: { operationId: combined.operationId } } });
  assert.equal((await b(combined)).status, 502);
  const committed = await a();
  assert.equal(committed.version, 5);
  assert.deepEqual(committed.data.answers, { [x]: correct(left), [y]: correct(right) });
  assert.deepEqual(committed.data.flagged, [x, y, added].sort((l, r) => l - r));
  const receipt = await b(combined);
  assert.equal(receipt.version, 5);
  assert.equal(receipt.operationId, combined.operationId);
  assert.deepEqual(await a(), committed);
  assert.equal((await b(write(5, { contentLanguage: "en" }))).version, 6);

  await fixture.control({ advance: 90 * 60_000 - 1 });
  const resume = await browser(fixture, ownerId, start);
  const fresh = await resume();
  assert.equal(fresh.version, 6);
  assert.equal(fresh.data.contentLanguage, "en");
  assert.equal(fresh.data.deadline, deadline);
  assert.deepEqual(fresh.data.questionRefs, refs);
  assert.equal(fresh.data.manifestHash, hash);
  assert.deepEqual(fresh.data.answers, committed.data.answers);
  assert.deepEqual(fresh.data.flagged, committed.data.flagged);

  await fixture.control({ advance: 1 });
  assert.deepEqual(await a(write(6, { answers: { [x]: oldAnswer } })), { status: 409, code: "attempt_expired" });
  const expire = write(6, {}, "expire");
  const end = await resume(expire);
  assert.equal(end.version, 7);
  assert.deepEqual(await b(expire), end);
  const terminal = await a();
  assert.equal(terminal.version, 7);
  assert.equal(terminal.data.manifestHash, hash);
  assert.equal(terminal.data.status, "expired");
  assert.equal(terminal.data.completedAt, deadline);
  assert.deepEqual(terminal.data.answers, fresh.data.answers);
  assert.deepEqual(terminal.data.flagged, fresh.data.flagged);
  assert.equal(terminal.data.result.correct, 2);
  assert.equal(terminal.data.result.omitted, 18);
  assert.deepEqual(await b(combined), receipt);
  assert.deepEqual(await a(write(7, { flagged: [] })), { status: 409, code: "attempt_closed" });
  assert.deepEqual(await resume(), terminal);
  assert.equal((await other()).status, 404);
  const after = await traditional();
  assert.equal(after.status, 200);
  assert.equal(after.body.serverTime, deadline);
  assert.deepEqual(after.body.record, prior.body.record);
});
