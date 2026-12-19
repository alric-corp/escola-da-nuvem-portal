// Checkout/builder test of the Jornada entry point. All writes go to the loopback Moto fixture.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import { finishPractice, freshPractice, startPractice } from "../../frontend/practice.js";
import { importPracticeData } from "../../frontend/practice-sync.js";
import { identity, realQuestionFixture } from "./adaptive-selection-integration.mjs";
import { learningFixture, token, waitFor } from "./learning-browser.mjs";

const kind = "adaptive-attempt";
const progressPath = "/learning/clf-c02/progress";
const adaptiveCatalogPath = "/learning-editorial/v1/catalog.json";
const editorialRelease = "aaaaaaaaaaaa-bbbbbbbbbbbb";
const duration = 90 * 60_000;
const panel = (page) => page.locator(".adaptive-v2");
const creates = async (fixture) => (await fixture.control()).requests.filter((request) =>
  request.method === "POST" && request.kind === kind && request.action === "create");
const installedAdaptiveRecord = async (fixture, owner, id) => {
  const reply = await fixture.api(owner, { kind, id });
  assert.equal(reply.status, 200);
  return reply.body.record;
};

function editorialFixture({ input, questions }) {
  const assets = new Map();
  const { catalogRevision, entries } = input.catalog;
  const profiles = entries.map((row) => {
    const { correct, domain, options } = questions.get(identity(row));
    const stem = { pt: "Enunciado sintético", en: "Synthetic prompt" };
    const explanation = { pt: "Explicação sintética da revisão", en: "Synthetic feedback" };
    const body = Buffer.from(JSON.stringify({
      sourceExamId: row.sourceExamId, bankVersion: row.bankVersion, questionId: row.questionId,
      editorialRevision: row.editorialRevision, primaryRefs: row.primaryRefs,
      stem, explanation, multi: correct.length > 1,
      options: options.map(({ id }) => ({ id, pt: "Opção " + id, en: "Option " + id })),
    }));
    const sha256 = createHash("sha256").update(body).digest("hex");
    assets.set(`/releases/${editorialRelease}/learning-editorial/v1/${sha256}.json`, body);
    return { ...row, available: true, gradingVersion: 1, correct, domain,
      optionOrder: options.map(({ id }) => id), editorialAsset: { releaseId: editorialRelease, sha256 } };
  });
  return { registry: { revisions: { [catalogRevision]: { available: true, questions: profiles } } }, assets };
}

async function openJourney(t, fixture, {
  owner, now, enabled, learningSync = true, catalog, beforeRequest = () => {},
}) {
  const context = await fixture.context(owner, {
    "avanca.session": { accessToken: token(owner), expires: now + 8 * 60 * 60_000 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  t.after(() => assert.deepEqual(errors, []));
  await page.clock.setFixedTime(now);
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    assert.equal(url.origin, fixture.origin);
    beforeRequest(url);
    if (url.pathname === "/config.json") {
      const config = { apiUrl: fixture.origin, learningSync };
      if (enabled !== undefined) config.adaptiveLearning = enabled;
      return route.fulfill({ json: config });
    }
    if (url.pathname === adaptiveCatalogPath && catalog) return route.fulfill({ json: catalog });
    return route.continue();
  });
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await page.getByRole("heading", { name: "Minha jornada de estudos", level: 1 }).waitFor();
  if (learningSync) {
    await waitFor(() => page.evaluate(async (subject) => {
      const sync = (await import("/learning-sync.js")).learningSession(subject);
      return sync?.hasLoaded("attempt") && sync.status() === "synced";
    }, owner));
  }
  return page;
}

// Use the project's traditional attempt import path so the Jornada builds its actual confirmed analytics.
async function seedTraditionalHistory(fixture, owner, { attempts }) {
  for (const attempt of attempts) {
    const { id, examId, mode, questionIds, completedAt, answers } = attempt;
    let source = attempt;
    if (!source.startedAt) {
      const practice = freshPractice(examId);
      assert.ok(startPractice(practice, {
        mode, timeLimitMinutes: null, questionIds, preserveQuestionOrder: true,
      }, completedAt - 60_000));
      practice.current.answers = structuredClone(answers);
      assert.ok(finishPractice(practice, completedAt));
      source = practice.history[0];
    }
    const reply = await fixture.api(owner, null, {
      kind: "attempt", id, action: "import", expectedVersion: 0, operationId: randomUUID(),
      data: importPracticeData(source),
    });
    assert.equal(reply.status, 200);
  }
}

test("#106 · a Jornada exige opt-in e sincronização antes de montar o adapter HTTP", async (t) => {
  const fixture = await learningFixture(t);
  const cases = [
    { enabled: undefined, learningSync: true },
    { enabled: false, learningSync: true },
    { enabled: true, learningSync: false },
  ];
  for (const [index, config] of cases.entries()) {
    const requests = [];
    const page = await openJourney(t, fixture, {
      owner: "gate-learner-" + index, now: Date.now(), ...config,
      beforeRequest: ({ pathname, searchParams }) => requests.push(
        pathname.startsWith("/adaptive-") || pathname === adaptiveCatalogPath || searchParams.get("kind") === kind),
    });
    assert.equal(await page.locator("[data-adaptive-slot], .adaptive-v2").count(), 0);
    assert.ok(!requests.some(Boolean));
  }
  assert.ok(!(await fixture.control()).requests.some((request) => request.kind === kind));
});

test("#106 · HTTP da Jornada comuta a guarda sintética e preserva retomada, correção e revisão", async (t) => {
  const source = realQuestionFixture();
  const { input: { ownerId, asOf, catalog }, history, questions, exams } = source;
  assert.equal(exams.length, 24);
  assert.equal(exams.reduce((total, exam) => total + exam.questions.length, 0), 1560);
  const fixture = await learningFixture(t, { adaptive: {
    ...editorialFixture(source), clock: asOf, enabled: false, generation: 1,
  } });
  await seedTraditionalHistory(fixture, ownerId, history);
  const traditionalQuery = { kind: "attempt", id: history.attempts.at(-1).id };
  const priorTraditional = (await fixture.api(ownerId, traditionalQuery)).body.record;
  assert.equal(priorTraditional.data.status, "completed");
  const browserOptions = { owner: ownerId, now: asOf, catalog, enabled: true };
  const page = await openJourney(t, fixture, browserOptions);
  const section = panel(page);
  await page.locator('.adaptive-v2[data-adaptive-status="start-closed"]').waitFor();
  await section.getByRole("heading", { name: "Treino personalizado" }).waitFor();
  assert.equal(await section.locator("#adaptive-v2-open").count(), 0);
  assert.deepEqual(await creates(fixture), []);

  await fixture.control({ adaptiveStartEnabled: true, adaptiveStartGeneration: 2 });
  await page.reload();
  await section.locator("#adaptive-v2-open").click();
  await section.getByRole("radio", { name: "Exame" }).check();
  await section.locator("#adaptive-v2-preview").click();
  await section.getByRole("heading", { name: "Prévia do treino de 10 questões" }).waitFor();
  assert.deepEqual(await creates(fixture), []);
  const createResponse = page.waitForResponse((response) => {
    const request = response.request();
    if (new URL(response.url()).pathname !== progressPath || request.method() !== "POST") return false;
    const command = request.postDataJSON();
    return command.kind === kind && command.action === "create";
  });
  await section.locator("#adaptive-v2-start").click();
  await section.locator("#adaptive-v2-question-title").waitFor();
  const startReply = await createResponse;
  assert.equal(startReply.status(), 200);
  const createCommand = startReply.request().postDataJSON();
  const created = await startReply.json();
  assert.equal((await creates(fixture)).length, 1);
  const active = await installedAdaptiveRecord(fixture, ownerId, created.id);
  const deadline = asOf + duration;
  assert.equal(active.data.deadline, deadline);
  assert.ok(new Set(active.data.questionRefs.map((row) => row.sourceExamId)).size >= 2);

  const correct = questions.get(identity(active.data.questionRefs[0])).correct.toSorted();
  for (const option of correct) await section.locator(`#adaptive-v2-opt-${option}`).check();
  await waitFor(async () => {
    const { data: { answers } } = await installedAdaptiveRecord(fixture, ownerId, created.id);
    return JSON.stringify(answers["1"]) === JSON.stringify(correct);
  });
  const changed = await installedAdaptiveRecord(fixture, ownerId, created.id);
  const stale = await fixture.api(ownerId, null, {
    id: created.id, kind, action: "patch", expectedVersion: active.version,
    operationId: randomUUID(), data: { flagged: [2] },
  });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, "version_conflict");
  assert.equal(stale.body.currentVersion, changed.version);
  assert.equal((await fixture.api("another-synthetic-learner", { kind, id: created.id })).status, 404);

  await fixture.control({ adaptiveStartEnabled: false, adaptiveStartGeneration: 3 });
  // The receipt remains replayable after suspension without recreating or rewinding the attempt.
  assert.deepEqual(await fixture.api(ownerId, null, createCommand), { status: 200, body: created });
  assert.deepEqual(await installedAdaptiveRecord(fixture, ownerId, created.id), changed);
  const otherPage = await openJourney(t, fixture, browserOptions);
  const resumed = panel(otherPage);
  await resumed.getByRole("button", { name: /^Retomar treino personalizado/ }).click();
  await resumed.locator("#adaptive-v2-question-title").waitFor();
  for (const option of correct) assert.equal(await resumed.locator(`#adaptive-v2-opt-${option}`).isChecked(), true);
  assert.equal((await installedAdaptiveRecord(fixture, ownerId, created.id)).version, changed.version);

  await fixture.control({ advance: duration + 1000 });
  const expiredPage = await openJourney(t, fixture, { ...browserOptions, now: deadline + 1000 });
  const expired = panel(expiredPage);
  await expired.getByRole("button", { name: /^Retomar treino personalizado/ }).click();
  await expired.getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
  const ended = await installedAdaptiveRecord(fixture, ownerId, created.id);
  assert.equal(ended.data.status, "expired");
  assert.equal(ended.data.completedAt, deadline);
  assert.equal(ended.data.result.correct, 1);
  assert.equal(ended.data.result.omitted, 9);
  assert.equal(ended.data.manifestHash, active.data.manifestHash);
  assert.deepEqual((await creates(fixture)).map(({ operationId }) => operationId),
    [created.operationId, created.operationId]);
  const review = expired.getByRole("region", { name: "Revisão comentada" });
  await review.getByText("Questão 1 · Correta", { exact: true }).click();
  await review.locator("details[open]").getByText("Explicação sintética da revisão").waitFor();
  const updatedTraditional = await fixture.api(ownerId, traditionalQuery);
  assert.deepEqual(updatedTraditional.body.record, priorTraditional);
});
