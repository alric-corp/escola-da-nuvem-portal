import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { learningFixture, token, waitFor } from "./fixtures/learning-browser.mjs";

const status = (page) => page.locator("#learning-sync-status [role=status]");
const studyKey = (sub) => `avanca.study-journey.v1:${sub}:clf-c02`;
const ec2 = "?biblioteca=clf-c02/ec2";

test("empty accounts synchronize without writes and the feature gate preserves local favorites", async (t) => {
  const f = await learningFixture(t);
  const { page } = await f.open("empty");
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  assert.equal((await f.control()).requests.filter(({ method }) => method === "POST").length, 0);

  const disabled = await learningFixture(t, { enabled: false });
  const offline = await disabled.open("legacy", ec2, { [studyKey("legacy")]: {
    schema: 1, contents: { "s:ec2": { favorite: true } }, goalsRevision: 0,
  } });
  const control = offline.page.locator('[data-study-reading="favorite"]');
  await waitFor(async () => await control.count() && await control.getAttribute("aria-pressed") === "true");
  assert.equal(await status(offline.page).count(), 0);
  assert.deepEqual((await disabled.control()).requests, []);
});

test("switching accounts in the same browser fences the previous pending queue; logout leaves it intact", async (t) => {
  const f = await learningFixture(t);
  const { page, context } = await f.open("original", ec2);
  const favorite = page.locator('[data-study-reading="favorite"]');
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  await f.control({ fault: { mode: "before", when: { method: "POST", sub: "original", kind: "favorite" }, remaining: 10 } });
  await favorite.click();
  await waitFor(async () => await status(page).textContent() === "Sincronização indisponível");

  const seed = await f.api("other", null, {
    kind: "favorite", id: "s:ec2", action: "set", expectedVersion: 0, data: { active: true }, operationId: randomUUID(),
  });
  assert.equal(seed.status, 200);
  const peer = await context.newPage();
  await peer.goto(f.origin + "/?jornada=clf-c02");
  await peer.evaluate((accessToken) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 3_600_000 }));
  }, token("other"));
  await waitFor(async () => await favorite.count() && await favorite.getAttribute("aria-pressed") === "true" &&
    await status(page).textContent() === "Sincronizado");

  const localQueues = await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes(".queue.")));
  assert.equal(localQueues.length, 1);
  assert.match(localQueues[0], /original\.clf-c02/);
  assert.deepEqual((await f.control()).requests.filter(({ sub, method, kind }) => sub === "other" && method === "POST" && kind === "favorite")
    .map(({ operationId }) => operationId), [seed.body.operationId]);
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await waitFor(async () => await status(page).count() === 0);
  const saved = await page.evaluate(() => ({ session: localStorage.getItem("avanca.session"),
    pending: Object.keys(localStorage).filter((key) => key.includes(".queue.")) }));
  assert.equal(saved.session, null);
  assert.deepEqual(saved.pending, localQueues);
});

test("uma aba antiga conserva a operação durante a pausa do backend e retoma com o mesmo recibo", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "writes-pause";
  const { page: old } = await fixture.open(subject, ec2);
  await waitFor(async () => await status(old).textContent() === "Sincronizado");
  await fixture.control({ writesEnabled: false });

  const next = await fixture.context(subject);
  await next.route("**/config.json", (route) => route.fulfill({ json: { apiUrl: fixture.origin, learningSync: false } }));
  const newer = await next.newPage();
  await newer.goto(fixture.origin + "/" + ec2);
  await newer.locator('[data-study-reading="favorite"]').waitFor();
  assert.equal(await status(newer).count(), 0);

  await old.locator('[data-study-reading="favorite"][aria-pressed="false"]').click();
  await waitFor(async () => await status(old).textContent() === "Sincronização indisponível");
  const recent = await waitFor(async () => (await fixture.control()).requests.find((entry) =>
    entry.method === "POST" && entry.kind === "favorite" && entry.status === 503));
  assert.equal(recent.error, "learning_writes_paused");
  const read = await fixture.api(subject, { kind: "favorite", id: "s:ec2" });
  assert.equal(read.status, 404);
  assert.equal((await fixture.api(subject, { kind: "reading", id: "s:ec2" })).status, 200);

  const saved = await old.evaluate(async () =>
    (await import("/learning-sync.js")).learningSession().pending("favorite", "s:ec2")[0]);
  assert.equal(saved.status, "queued");
  assert.equal(saved.command.operationId, recent.operationId);
  await fixture.control({ writesEnabled: true });
  await old.getByRole("button", { name: "Atualizar", exact: true }).click();
  await waitFor(async () => await status(old).textContent() === "Sincronizado");
  const result = (await fixture.api(subject, { kind: "favorite", id: "s:ec2" })).body.record;
  assert.equal(result.data.active, true);
  assert.equal(result.version, 1);
  const replay = await fixture.api(subject, null, saved.command);
  assert.equal(replay.status, 200);
  assert.equal(replay.body.operationId, saved.command.operationId);
  assert.equal(replay.body.version, result.version);
  const messages = (await fixture.control()).requests.filter(({ method, kind }) => method === "POST" && kind === "favorite");
  assert.ok(messages.some(({ status }) => status === 200));
  assert.ok(messages.every(({ operationId }) => operationId === saved.command.operationId));
});
