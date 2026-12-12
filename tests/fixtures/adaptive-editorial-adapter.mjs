// Opt-in composition of #172, the synthetic release fixture and the #176 HTTP adapter.
// No production bootstrap: the test registers the adapter only inside its loopback browser.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { editorialReleases } from "./adaptive-editorial-releases.mjs";
import { learningFixture, token, waitFor } from "./learning-browser.mjs";

const clock = 1_800_000_000_000;
const subject = "editorial-learner";

async function client(fixture, expectedRelease, preview) {
  const context = await fixture.context(subject, {
    "avanca.session": { accessToken: token(subject), expires: clock + 3_600_000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(clock);
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await waitFor(async () => (await page.locator("#learning-sync-status [role=status]").textContent()) === "Sincronizado");
  assert.equal(await page.locator('meta[name="portal-release"]').getAttribute("content"), expectedRelease);
  const reply = await page.evaluate(async ({ subject, preview }) => {
    const app = document.querySelector('script[type="module"][src$="app.js"]');
    const fromRelease = (file) => import(new URL(file, app.src).href);
    const { createHttpAdapter } = await fromRelease("adaptive-ui-adapter.js");
    const { registerAdapter, mount } = await fromRelease("adaptive-learning-v2.js");
    const { learning } = await fromRelease("api.js");
    const certificationId = "clf-c02";
    const adapter = createHttpAdapter({ learning, subject, ownerId: subject, certificationId });
    registerAdapter(adapter);
    if (preview) return adapter.confirm(preview, { operationId: crypto.randomUUID() });
    const slot = document.querySelector("[data-adaptive-slot]") ?? document.body.appendChild(document.createElement("div"));
    slot.setAttribute("data-adaptive-slot", "");
    await mount(slot, { owner: subject, certificationId });
    return null;
  }, { subject, preview });
  return { page, reply };
}

async function resumeAfterRollback(t, initialAnswers, mode = "exam") {
  const { releases, registry, previous, current, pointTo, create } = await editorialReleases(t);
  const fixture = await learningFixture(t, { adaptive: { registry, releases, clock } });
  const data = create(randomUUID(), randomUUID()).data;
  const createData = mode === "study" ? { ...data, mode, timeLimitMinutes: null } : data;
  const preview = { status: "ready", offer: null, createData };
  const { reply } = await client(fixture, current, preview);
  assert.equal(reply.status, "confirmed");
  const id = reply.session.id;
  const read = async () => (await fixture.api(subject, { kind: "adaptive-attempt", id })).body.record;
  const before = await read();
  assert.equal(before.version, 1);
  assert.equal(before.data.deadline, mode === "exam" ? clock + 90 * 60_000 : null);
  const peer = (action, expectedVersion, data) => fixture.api(subject, null, {
    kind: "adaptive-attempt", id, action, operationId: randomUUID(), expectedVersion, data,
  });
  if (initialAnswers) assert.equal((await peer("patch", 1, { answers: initialAnswers })).body.version, 2);

  await fixture.control({ adaptiveStartEnabled: false });
  pointTo(previous);
  const { page } = await client(fixture, previous);
  await page.locator('[data-adaptive-action="resume"]').click();
  const title = page.locator("#adaptive-v2-question-title");
  assert.match(await title.innerText(), /Enunciado n2/);
  return { fixture, page, read, before, title, peer };
}

test("HTTP adapter resumes a multi-answer item after rollback and grades the answers visible in the UI", async (t) => {
  const { fixture, page, read, before, title } = await resumeAfterRollback(t);
  assert.equal(await page.locator("[data-adaptive-field=answer]").first().getAttribute("type"), "checkbox");
  const settled = page.locator('[data-adaptive-sync]:not([data-adaptive-sync="pending"])');
  const act = async (locator, command) => {
    const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith("/progress"));
    await command(page.locator(locator));
    const response = await saved;
    assert.equal(response.status(), 200);
    await settled.waitFor();
    return response.request().postDataJSON().data;
  };
  await act("#adaptive-v2-lang", (input) => input.selectOption("en"));
  assert.match(await title.innerText(), /Question n2/);
  await act("#adaptive-v2-opt-C", (input) => input.check());
  const submitted = await act("#adaptive-v2-opt-D", (input) => input.check());
  const visible = await page.locator("[data-adaptive-field=answer]:checked").evaluateAll((nodes) => nodes.map((n) => n.value).sort());
  assert.deepEqual(visible, ["C", "D"]);
  const answered = await read();
  const sync = await settled.getAttribute("data-adaptive-sync");
  assert.equal(answered.data.contentLanguage, "en");
  await page.locator("#adaptive-v2-next").click();
  await page.locator("#adaptive-v2-opt-B").waitFor();
  await waitFor(async () => (await read()).data.index === 1);
  await settled.waitFor();
  assert.equal(await page.locator("#adaptive-v2-opt-B").getAttribute("type"), "radio");
  await act("#adaptive-v2-opt-B", (input) => input.check());
  await page.locator("#adaptive-v2-finish").click();
  await page.locator("#adaptive-v2-finish-confirm").click();
  await page.locator('[data-adaptive-stage="result"]').waitFor();
  const terminal = (await read()).data;
  assert.equal(terminal.manifestHash, before.data.manifestHash);
  assert.equal(terminal.deadline, before.data.deadline);
  assert.equal(terminal.status, "completed");
  const { requests } = await fixture.control();
  assert.equal(requests.filter(({ status }) => status === 409).length, 0);
  assert.deepEqual({
    selectionsOnWire: submitted.answers["1"].length,
    selectionsInRecord: answered.data.answers["1"].length,
    selectionsAtFinish: terminal.answers["1"].length,
    outcome: terminal.result.slots[0].outcome,
    sync,
  }, { selectionsOnWire: 2, selectionsInRecord: 2, selectionsAtFinish: 2, outcome: "correct", sync: "confirmed" });
  assert.deepEqual([...submitted.answers["1"]].sort(), visible);
  assert.deepEqual(answered.data.answers["1"], visible);
  assert.deepEqual(terminal.answers, { 1: ["C", "D"], 2: ["B"] });
  assert.equal(terminal.result.correct, 2);
});

test("manual confirmation cannot close an unseen revision after another device clears an answer", async (t) => {
  const { page, read, peer, before } = await resumeAfterRollback(t, { 1: ["C", "D"] });
  assert.equal(await page.locator("[data-adaptive-field=answer]:checked").count(), 2);
  await page.locator("#adaptive-v2-finish").click();
  assert.match(await page.locator("#adaptive-v2-confirm-title").innerText(), /^9 questões estão sem resposta/);

  // No local edit or queued patch. Only the other device changes the reviewed state.
  assert.equal((await peer("patch", 2, { answers: { 1: [] } })).body.version, 3);
  const stale = await peer("finalize", 2, {});
  assert.equal(stale.status, 409);
  assert.equal(stale.body.error, "version_conflict");
  const changed = await read();
  assert.equal(changed.data.status, "active");
  assert.equal(changed.version, 3);
  assert.equal(changed.data.deadline, before.data.deadline);

  const finalVersions = [];
  page.on("request", (request) => {
    if (request.method() !== "POST" || !request.url().endsWith("/progress")) return;
    const command = request.postDataJSON();
    if (command.action === "finalize") finalVersions.push(command.expectedVersion);
  });
  await page.locator("#adaptive-v2-finish-confirm").click();
  await page.waitForFunction(() => !document.querySelector("#adaptive-v2-confirm-title")?.textContent.includes("9 questões"));
  const after = await read();
  assert.deepEqual({
    finalizedUnseenVersion: finalVersions.includes(changed.version),
    status: after.data.status, version: after.version, omitted: after.data.result?.omitted,
  }, { finalizedUnseenVersion: false, status: "active", version: 3, omitted: undefined });
  assert.deepEqual(after, changed);
});

test("an explicit second confirmation closes the new revision even when omissions stay the same", async (t) => {
  const { page, read, peer, before } = await resumeAfterRollback(t, { 1: ["C", "D"] });
  await page.locator("#adaptive-v2-finish").click();
  const prompt = page.locator("#adaptive-v2-confirm-title");
  const original = await prompt.innerText();
  assert.match(original, /^9 questões estão sem resposta/);

  assert.equal((await peer("patch", 2, { answers: { 1: ["A", "B"] } })).body.version, 3);
  const finalize = [];
  page.on("response", (response) => {
    if (response.request().method() !== "POST" || !response.url().endsWith("/progress")) return;
    const command = response.request().postDataJSON();
    if (command.action === "finalize") finalize.push([command.expectedVersion, response.status()]);
  });
  await page.locator("#adaptive-v2-finish-confirm").click();
  await page.locator(".adaptive-v2-warning").filter({ hasText: "As respostas confirmadas mudaram" }).waitFor();
  assert.equal(await prompt.innerText(), original);
  const visible = await page.locator("[data-adaptive-field=answer]:checked").evaluateAll((nodes) => nodes.map((node) => node.value).sort());
  assert.deepEqual(visible, ["A", "B"]);
  assert.deepEqual(finalize, []);
  const active = await read();
  assert.equal(active.version, 3);
  assert.equal(active.data.status, "active");

  await page.locator("#adaptive-v2-finish-confirm").click();
  await page.locator('[data-adaptive-stage="result"]').waitFor();
  assert.deepEqual(finalize, [[3, 200]]);
  const completed = await read();
  assert.equal(completed.version, 4);
  assert.equal(completed.data.status, "completed");
  assert.equal(completed.data.manifestHash, before.data.manifestHash);
  assert.equal(completed.data.deadline, before.data.deadline);
  assert.equal(completed.data.result.omitted, 9);
  assert.equal(completed.data.result.slots[0].outcome, "incorrect");
  assert.deepEqual(completed.data.answers["1"], visible);
});

test("the controller applies the server deadline even when its browser clock still has time", async (t) => {
  const { fixture, page, read, peer, before } = await resumeAfterRollback(t, { 1: ["C", "D"] });
  await fixture.control({ advance: before.data.deadline - clock - 1 });
  const early = await peer("expire", 2, {});
  assert.equal(early.status, 409);
  assert.equal(early.body.error, "attempt_not_expired");
  assert.equal((await read()).data.status, "active");

  await fixture.control({ advance: 1 });
  assert.equal(await page.locator("[data-adaptive-timer]").innerText(), "1:30:00");
  const posts = [];
  page.on("response", (response) => {
    if (response.request().method() !== "POST" || !response.url().endsWith("/progress")) return;
    posts.push({ status: response.status(), command: response.request().postDataJSON() });
  });
  await page.locator("#adaptive-v2-opt-D").uncheck();
  await page.locator('[data-adaptive-stage="result"]').waitFor();
  assert.deepEqual(posts.map(({ status, command }) => [command.action, status]), [["patch", 409], ["expire", 200]]);
  const expired = await read();
  assert.equal(expired.version, 3);
  assert.equal(expired.data.status, "expired");
  assert.equal(expired.data.deadline, before.data.deadline);
  assert.equal(expired.data.completedAt, expired.data.deadline);
  assert.equal(expired.data.manifestHash, before.data.manifestHash);
  assert.deepEqual(expired.data.answers["1"], ["C", "D"]);
  assert.equal(expired.data.result.slots[0].outcome, "correct");
  const replay = await fixture.api(subject, null, posts[1].command);
  assert.equal(replay.status, 200);
  assert.equal(replay.body.version, 3);
  assert.deepEqual(await read(), expired);
});

test("a delayed verification read cannot undo a later confirmed edit in another slot", async (t) => {
  const { fixture, page, read, before } = await resumeAfterRollback(t, { 2: ["B"] }, "study");
  const slot3 = page.locator("#adaptive-v2-slot-3");
  const chosen = () => page.locator("[data-adaptive-field=answer]:checked").evaluateAll((nodes) => nodes.map((node) => node.value));
  const settled = () => page.locator('[data-adaptive-sync]:not([data-adaptive-sync="pending"])').waitFor();
  await page.locator("#adaptive-v2-slot-2").click();
  await settled();
  assert.deepEqual(await chosen(), ["B"]);

  let verified = false;
  let retaining = false;
  let heldRecord;
  const release = Promise.withResolvers();
  await page.route(/\/learning\/clf-c02\/progress(?:\?|$)/, async (route) => {
    const request = route.request();
    const command = request.method() === "POST" ? request.postDataJSON() : null;
    if (command?.action === "patch" && command.data.checked?.includes(2) && Object.keys(command.data).length === 1) {
      const response = await route.fetch();
      verified = response.status() === 200;
      return route.fulfill({ response });
    }
    const query = new URL(request.url()).searchParams;
    if (verified && !retaining && request.method() === "GET" && query.get("id") === before.id) {
      retaining = true;
      const response = await route.fetch();
      heldRecord = (await response.json()).record;
      await release.promise;
      return route.fulfill({ response });
    }
    return route.continue();
  });

  let saved;
  try {
    await page.locator("#adaptive-v2-check").click();
    const earlier = await waitFor(() => heldRecord, "the verification did not read a confirmed revision");
    assert.deepEqual(earlier.data.answers, { 2: ["B"] });
    assert.deepEqual(earlier.data.checked, [2]);
    assert.equal(earlier.data.index, 1);
    await slot3.click();
    await settled();
    assert.equal(await slot3.getAttribute("aria-current"), "step");
    await page.locator("#adaptive-v2-opt-C").focus();
    await page.keyboard.press("Space");
    saved = await waitFor(async () => {
      const current = await read();
      return current.data.index === 2 && current.data.answers[3]?.includes("C") ? current : null;
    }, "a later edit was not persisted before releasing the older GET");
    await settled();
    assert.ok(saved.version > earlier.version);
    assert.deepEqual(await chosen(), ["C"]);
    await page.evaluate(() => {
      const root = document.querySelector("[data-adaptive-slot]");
      window.__verificationRender = 0;
      new MutationObserver(() => { window.__verificationRender++; }).observe(root, { childList: true });
    });
  } finally {
    release.resolve();
  }

  await page.waitForFunction(() => window.__verificationRender > 0);
  assert.deepEqual(await read(), saved, "the server must retain the later edit");
  assert.deepEqual({
    activeSlot3: await slot3.getAttribute("aria-current"),
    answeredSlot3: (await slot3.getAttribute("data-state")).split(" ").includes("answered"),
    visibleAnswer: await chosen(),
    feedbackVisible: await page.locator(".adaptive-v2-feedback").isVisible(),
  }, { activeSlot3: "step", answeredSlot3: true, visibleAnswer: ["C"], feedbackVisible: false },
  `A late check GET at version ${heldRecord.version} must not replace confirmed version ${saved.version}.`);
});
