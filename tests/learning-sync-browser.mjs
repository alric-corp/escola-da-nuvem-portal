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
