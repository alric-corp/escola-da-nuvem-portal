// Checkout/builder test of the Jornada entry point. All writes go to the loopback Moto fixture.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import { finishPractice, freshPractice, startPractice } from "../../frontend/practice.js";
import { importPracticeData } from "../../frontend/practice-sync.js";
import { identity, realQuestionFixture } from "./adaptive-selection-integration.mjs";
import { learningFixture, token, waitFor } from "./learning-browser.mjs";
import { createPrescriptionStore, identities } from "./recovery-prescription-identities.mjs";

const kind = "adaptive-attempt";
const progressPath = "/learning/clf-c02/progress";
const adaptiveCatalogPath = "/learning-editorial/v1/catalog.json";
const editorialRelease = "aaaaaaaaaaaa-bbbbbbbbbbbb";
const duration = 90 * 60_000;
const panel = (page) => page.locator(".adaptive-v2");
const isAdaptiveList = (url) => url.pathname === progressPath && url.searchParams.get("kind") === kind && !url.searchParams.has("id");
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
  routeRequest = (route) => route.continue(), viewport,
}) {
  const context = await fixture.context(owner, {
    "avanca.session": { accessToken: token(owner), expires: now + 8 * 60 * 60_000 },
  }, viewport ? { viewport } : {});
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
    return routeRequest(route, url);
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

test("#106 P3-5 · a trilha da #165 antecede o painel adaptativo na Jornada", async (t) => {
  const source = realQuestionFixture();
  const { input: { ownerId, asOf, catalog }, history } = source;
  const fixture = await learningFixture(t, { adaptive: {
    ...editorialFixture(source), clock: asOf, enabled: true, generation: 1,
  } });
  await seedTraditionalHistory(fixture, ownerId, history);
  const { plan } = identities[0];
  const prescriptions = createPrescriptionStore();
  prescriptions.assign(ownerId, plan);
  const page = await openJourney(t, fixture, {
    owner: ownerId, now: asOf, enabled: true, catalog,
    async routeRequest(route, url) {
      if (url.pathname !== progressPath || url.searchParams.get("kind") !== "prescription") {
        return route.continue();
      }
      assert.equal(route.request().method(), "GET");
      assert.equal(await route.request().headerValue("authorization"), "Bearer " + token(ownerId));
      const { status, body } = prescriptions.read(ownerId, { kind: "prescription", id: url.searchParams.get("id") });
      return route.fulfill({ status, json: body });
    },
  });
  const recovery = page.locator(`[data-recovery-plan="${plan.planId}"]`);
  const adaptive = panel(page);
  await recovery.waitFor({ state: "visible" });
  await adaptive.waitFor({ state: "visible" });
  await adaptive.getByRole("button", { name: "Montar treino personalizado" }).waitFor();
  const adaptiveFollows = await recovery.evaluate((node) => {
    const section = document.querySelector(".adaptive-v2");
    return node.isConnected && section !== null &&
      Boolean(node.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  assert.ok(adaptiveFollows, "a trilha de recuperação deve vir antes do painel adaptativo no DOM");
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
  const expiredResume = expired.getByRole("button", { name: /^Retomar treino personalizado/ });
  await expiredResume.waitFor();
  assert.equal(await expiredPage.locator("[data-study-journey-queue]").getAttribute("data-study-journey-queue"), "exam");
  await expiredResume.click();
  await expired.getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
  assert.equal(await expiredPage.locator('[data-study-journey-queue="exam"]').count(), 0);
  assert.equal(await expiredPage.evaluate(() => document.activeElement.id), "adaptive-v2-stage-title");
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

test("#106 D-1 · exame adaptativo confirmado em outro contexto deixa só a retomada", { timeout: 90_000 }, async (t) => {
  const source = realQuestionFixture();
  const { input: { ownerId, asOf, catalog }, history, questions, exams } = source;
  const fixture = await learningFixture(t, { adaptive: {
    ...editorialFixture(source), clock: asOf, enabled: true, generation: 1,
  } });
  await seedTraditionalHistory(fixture, ownerId, history);
  const options = { owner: ownerId, now: asOf, enabled: true, catalog };
  const first = await openJourney(t, fixture, options);
  const adaptiveRead = Promise.withResolvers();
  t.after(adaptiveRead.resolve);
  const second = await openJourney(t, fixture, {
    ...options, viewport: { width: 320, height: 740 },
    async routeRequest(route, url) {
      if (isAdaptiveList(url)) await adaptiveRead.promise;
      return route.continue();
    },
  });
  assert.notEqual(first.context(), second.context());

  const evidence = second.locator("#study-journey-evidence");
  await evidence.locator(":scope > summary").click();
  await evidence.getByLabel("Período", { exact: true }).selectOption("7");
  const trends = second.locator("[data-study-domain-trends]");
  await trends.locator("h4").waitFor();
  const queue = second.locator("[data-study-journey-queue]");
  const reading = queue.getByRole("link", { name: "Ler conteúdo", exact: true });
  await reading.waitFor();
  await reading.focus();

  const section = panel(first);
  await section.locator("#adaptive-v2-open").click();
  await section.getByRole("radio", { name: "Exame" }).check();
  await section.locator("#adaptive-v2-preview").click();
  await section.getByRole("heading", { name: "Prévia do treino de 10 questões" }).waitFor();
  await section.locator("#adaptive-v2-start").click();
  await section.locator("#adaptive-v2-question-title").waitFor();
  const [{ id }] = await creates(fixture);
  const active = await installedAdaptiveRecord(fixture, ownerId, id);
  assert.equal(active.data.mode, "exam");
  assert.equal(active.data.status, "active");
  assert.equal(await first.locator("[data-study-journey-queue]").getAttribute("data-study-journey-queue"), "exam");
  assert.equal(await first.getByRole("link", { name: "Ler conteúdo", exact: true }).count(), 0);
  const correct = questions.get(identity(active.data.questionRefs[0])).correct.toSorted();
  for (const option of correct) await section.locator(`#adaptive-v2-opt-${option}`).check();
  await waitFor(async () => JSON.stringify((await installedAdaptiveRecord(fixture, ownerId, id)).data.answers["1"]) === JSON.stringify(correct));

  adaptiveRead.resolve();
  const resume = panel(second).getByRole("button", { name: /^Retomar treino personalizado de exame/ });
  await resume.waitFor();
  const activeView = {
    queue: await queue.getAttribute("data-study-journey-queue"),
    reading: await reading.count(),
    trends: await trends.count(),
    start: await panel(second).locator("#adaptive-v2-open").count(),
    resume: await resume.count(),
  };
  assert.deepEqual(activeView, { queue: "exam", reading: 0, trends: 0, start: 0, resume: 1 });
  assert.deepEqual(await resume.evaluate((button) => ({
    focused: document.activeElement === button,
    fits: document.documentElement.scrollWidth <= innerWidth + 1,
  })), { focused: true, fits: true });

  await second.context().setOffline(true);
  await resume.press("Enter");
  await panel(second).getByRole("status").getByText("Não foi possível abrir este treino agora. Tente novamente.").waitFor();
  assert.equal(await queue.getAttribute("data-study-journey-queue"), "exam");
  assert.equal(await trends.count(), 0);
  const reconnected = second.waitForResponse((reply) => isAdaptiveList(new URL(reply.url())) && reply.status() === 200);
  await second.context().setOffline(false);
  await reconnected;

  // Uma resposta confirmada para A, retida até depois da troca de sessão, não pode montar o exame de A na página de B.
  const oldResponse = Promise.withResolvers();
  const releaseOldResponse = Promise.withResolvers();
  const oldResponseAttempted = Promise.withResolvers();
  t.after(releaseOldResponse.resolve);
  const otherOwner = "d1-other-synthetic-owner";
  const switching = await openJourney(t, fixture, {
    ...options,
    async routeRequest(route, url) {
      if (isAdaptiveList(url) && (await route.request().headerValue("authorization")) === "Bearer " + token(ownerId)) {
        const response = await route.fetch();
        oldResponse.resolve(response.status());
        await releaseOldResponse.promise;
        // A troca pode ter cancelado a requisição na página antiga.
        try { return await route.fulfill({ response }); } catch { return; }
        finally { oldResponseAttempted.resolve(); }
      }
      return route.continue();
    },
  });
  assert.equal(await oldResponse.promise, 200);
  const tab = await switching.context().newPage();
  await tab.goto(fixture.origin + "/config.json");
  const afterSwitch = switching.waitForResponse((reply) => isAdaptiveList(new URL(reply.url())) && reply.status() === 200);
  await tab.evaluate(({ accessToken, expires }) => localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires })),
    { accessToken: token(otherOwner), expires: asOf + 3_600_000 });
  await afterSwitch;
  await panel(switching).locator("#adaptive-v2-open").waitFor();
  releaseOldResponse.resolve();
  await oldResponseAttempted.promise;
  assert.equal(await switching.getByRole("button", { name: /^Retomar treino personalizado de exame/ }).count(), 0);
  assert.equal((await fixture.api(otherOwner, { kind, id })).status, 404);
  await tab.close();

  const adaptiveRequests = [];
  const detectAdaptiveRequest = (url) => {
    if (url.pathname.startsWith("/adaptive-") || url.pathname === adaptiveCatalogPath || isAdaptiveList(url)) adaptiveRequests.push(url.pathname);
  };
  const optOut = await openJourney(t, fixture, { ...options, enabled: false, beforeRequest: detectAdaptiveRequest });
  assert.equal(await optOut.locator("[data-adaptive-slot]").count(), 0);
  assert.deepEqual(adaptiveRequests, []);

  const traditional = freshPractice(exams[0].id);
  assert.ok(startPractice(traditional, { mode: "exam" }, asOf - 60_000));
  const legacy = await fixture.api(otherOwner, null, {
    kind: "attempt", id: traditional.current.id, action: "import", operationId: randomUUID(),
    expectedVersion: 0, data: importPracticeData(traditional.current),
  });
  assert.equal(legacy.status, 200);
  const traditionalPage = await openJourney(t, fixture, { ...options, owner: otherOwner, beforeRequest: detectAdaptiveRequest });
  await traditionalPage.getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
  assert.equal(await traditionalPage.locator("[data-adaptive-slot]").count(), 0);
  // Com opt-in ligado, o shell já pode carregar módulos antes de conhecer a prova tradicional.
  assert.ok(adaptiveRequests.every((path) => path.startsWith("/adaptive-") && path.endsWith(".js")),
    "o exame tradicional não pode buscar catálogo nem registros adaptativos");

  await resume.press("Enter");
  await panel(second).locator("#adaptive-v2-question-title").waitFor();
  assert.equal(await second.evaluate(() => document.activeElement.id), "adaptive-v2-question-title");
  for (const option of correct) assert.equal(await panel(second).locator(`#adaptive-v2-opt-${option}`).isChecked(), true);
  const resumed = await installedAdaptiveRecord(fixture, ownerId, id);
  assert.equal(resumed.data.manifestHash, active.data.manifestHash);
  assert.deepEqual(resumed.data.questionRefs, active.data.questionRefs);
  assert.equal(resumed.data.deadline, active.data.deadline);
  assert.equal((await creates(fixture)).length, 1);

  const assetRequested = Promise.withResolvers();
  const releaseAsset = Promise.withResolvers();
  t.after(releaseAsset.resolve);
  const staleResume = await openJourney(t, fixture, {
    ...options,
    async routeRequest(route, url) {
      if (url.pathname.startsWith(`/releases/${editorialRelease}/learning-editorial/v1/`)) {
        assetRequested.resolve();
        await releaseAsset.promise;
      }
      return route.continue();
    },
  });
  await panel(staleResume).getByRole("button", { name: /^Retomar treino personalizado de exame/ }).click();
  await assetRequested.promise;

  await panel(second).locator("#adaptive-v2-finish").click();
  await panel(second).locator('[data-adaptive-action="finish-confirm"]').click();
  await panel(second).getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
  assert.equal(await second.evaluate(() => document.activeElement.id), "adaptive-v2-stage-title");
  await reading.waitFor();
  await evidence.locator(":scope > summary").click();
  await trends.locator("h4").waitFor();
  assert.equal((await installedAdaptiveRecord(fixture, ownerId, id)).data.status, "completed");

  // O GET da tentativa já retornou quando um enunciado ficou retido. Uma lista mais nova confirma o fim.
  await staleResume.evaluate(() => window.dispatchEvent(new Event("focus")));
  await staleResume.locator('[data-study-journey-queue="ready"]').waitFor();
  releaseAsset.resolve();
  await panel(staleResume).getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
  assert.equal(await staleResume.locator('[data-study-journey-queue="exam"], #adaptive-v2-question-title').count(), 0);
});
