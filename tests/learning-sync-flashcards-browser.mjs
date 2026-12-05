import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { day, nextFlashReview } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";

const certification = "clf-c02";
const flashRoute = "?biblioteca=clf-c02%2Fflashcards";
const syncStatus = (page, name) => page.locator('#learning-sync-status [role="status"]')
  .filter({ hasText: name }).waitFor({ timeout: 10_000 });
const flashStatus = (page, text) => page.locator(".flashcards-notice").filter({ hasText: text }).waitFor({ timeout: 10_000 });
const review = (fixture, owner, id) => fixture.api(owner, { kind: "flashcard", id });
const reviewCalls = async (fixture, subject) => (await fixture.control()).requests.filter(({ kind, action, sub }) =>
  kind === "flashcard" && action === "review" && sub === subject);

async function revealFirst(page, subject) {
  await page.getByRole("button", { name: "Iniciar sessão", exact: true }).click();
  await page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  const key = flashStoragePrefix(subject, certification) + ".session";
  return page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)).queue[0], key);
}

test("o resumo usa a agenda confirmada enquanto uma avaliação está pendente ou em conflito", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-summary-owner";
  const { context, page } = await fixture.open(subject, flashRoute);
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject);
  await context.setOffline(true);
  await page.locator('[data-flashcard-rating="missed"]').click();
  await page.getByRole("button", { name: "Encerrar sessão", exact: true }).click();
  await page.getByRole("heading", { name: "Sessão encerrada", exact: true }).waitFor();

  const agenda = page.locator("[data-flashcard-next-review]");
  await page.getByText("1 cartão com avaliação pendente.", { exact: true }).waitFor();
  assert.equal(await agenda.locator("time").count(), 0);
  const elsewhere = await fixture.api(subject, null, {
    kind: "flashcard", id, action: "review", expectedVersion: 0, operationId: randomUUID(), data: { rating: "recalled" },
  });
  assert.equal(elsewhere.status, 200);
  await context.setOffline(false);
  await syncStatus(page, "Conflito que precisa de atenção");
  await page.getByText(/1 cartão com avaliação em conflito/).waitFor();
  const current = (await review(fixture, subject, id)).body.record;
  assert.equal(await agenda.locator("time").getAttribute("datetime"), new Date(current.data.dueAt).toISOString());
  assert.equal(await page.getByText("1 cartão com avaliação pendente.", { exact: true }).count(), 0);

  assert.equal((await fixture.api(subject, null, {
    kind: "flashcard", id, action: "review", expectedVersion: current.version, operationId: randomUUID(), data: { rating: "hard" },
  })).status, 200);
  const latest = (await review(fixture, subject, id)).body.record;
  await page.locator('#learning-sync-status [data-action="refresh-learning-sync"]').click();
  await agenda.locator(`time[datetime="${new Date(latest.data.dueAt).toISOString()}"]`).waitFor();
  assert.notEqual(latest.data.dueAt, current.data.dueAt);
});

test("Flashcards em contextos independentes preservam a agenda no retry e mostram a avaliação concorrente", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-sync-owner";
  const desktop = await fixture.open(subject, flashRoute);
  const mobile = await fixture.open(subject, flashRoute, {}, { viewport: { width: 400, height: 850 }, isMobile: true });
  await Promise.all([syncStatus(desktop.page, "Sincronizado"), syncStatus(mobile.page, "Sincronizado")]);
  const id = await revealFirst(desktop.page, subject);
  assert.equal(await revealFirst(mobile.page, subject), id);
  assert.equal((await review(fixture, subject, id)).status, 404);

  let lostResponse = false;
  await desktop.page.route(/\/learning\/clf-c02\/progress$/, async (route) => {
    const response = await fixture.api(subject, null, route.request().postDataJSON());
    assert.equal(response.status, 200);
    await desktop.context.setOffline(true);
    await route.abort("failed");
    lostResponse = true;
  }, { times: 1 });
  await desktop.context.setOffline(true);
  await desktop.page.locator('[data-flashcard-rating="recalled"]').click();
  await flashStatus(desktop.page, "Avaliação pendente");
  await syncStatus(desktop.page, "Sem conexão");
  assert.equal(await desktop.page.evaluate(() => document.activeElement.id), "flashcard-question");
  assert.equal((await reviewCalls(fixture, subject)).length, 0);
  await desktop.context.setOffline(false);
  await waitFor(() => lostResponse);
  await flashStatus(desktop.page, "Avaliação pendente");
  await syncStatus(desktop.page, "Sem conexão");
  const committed = (await review(fixture, subject, id)).body.record;
  assert.equal(committed.version, 1);
  assert.equal(committed.data.count, 1);

  await mobile.page.locator('[data-flashcard-rating="missed"]').click();
  await syncStatus(mobile.page, "Conflito que precisa de atenção");
  await flashStatus(mobile.page, "Sua avaliação ficou guardada para conciliação");
  await mobile.page.getByText("Revisar alterações em conflito", { exact: true }).click();
  mobile.page.once("dialog", (dialog) => dialog.accept());
  await mobile.page.getByRole("button", { name: "Usar versão sincronizada" }).click();
  await syncStatus(mobile.page, "Sincronizado");

  await desktop.context.setOffline(false);
  await flashStatus(desktop.page, "Próxima revisão confirmada");
  await syncStatus(desktop.page, "Sincronizado");
  assert.equal(await desktop.page.evaluate(() => document.activeElement.id), "flashcard-question");
  const calls = await reviewCalls(fixture, subject);
  assert.equal(calls.filter(({ status }) => status === 409).length, 1);
  const accepted = calls.filter(({ status }) => status === 200);
  assert.equal(accepted.length, 2);
  assert.equal(accepted[0].operationId, accepted[1].operationId);

  const final = (await review(fixture, subject, id)).body.record;
  assert.deepEqual(final, committed);
  assert.equal(final.data.dueAt, final.data.reviewedAt + day);
  assert.equal((await review(fixture, "flash-other-account", id)).status, 404);
});

test("revisões legadas de dois contextos migram com as datas e versões e não duplicam na retomada", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-import-owner";
  const prefix = flashStoragePrefix(subject, certification);
  const legacyAt = Date.now() - 3 * day;
  const source = {
    "cartao-legado-a.v1": { schema: 1, version: 1, token: "legado-a", ...nextFlashReview(null, "recalled", legacyAt) },
    "cartao-legado-a.v2": { schema: 1, version: 2, token: "legado-b", ...nextFlashReview(null, "hard", legacyAt + 1) },
    "cartao-legado-b.v1": { schema: 1, version: 1, token: "legado-c", ...nextFlashReview(null, "missed", legacyAt + 2) },
  };
  const seed = ([id, value]) => [`${prefix}.${id}`, value];
  const [first, second, third] = Object.entries(source);
  const desktopKeys = Object.fromEntries([seed(first), seed(second)]);
  const mobileKeys = Object.fromEntries([seed(third)]);
  const desktop = await fixture.open(subject, flashRoute, desktopKeys);
  await syncStatus(desktop.page, "Sincronizado");
  const mobile = await fixture.open(subject, flashRoute, mobileKeys);
  await syncStatus(mobile.page, "Sincronizado");

  for (const [id, { schema, version, token, ...data }] of Object.entries(source)) {
    const response = await review(fixture, subject, id);
    assert.equal(response.status, 200);
    assert.equal(response.body.record.version, 1);
    assert.deepEqual(response.body.record.data, data);
  }
  const replay = await fixture.open(subject, flashRoute, desktopKeys);
  await syncStatus(replay.page, "Sincronizado");
  assert.equal((await review(fixture, subject, first[0])).body.record.version, 1);
  const calls = (await fixture.control()).requests.filter(({ sub, kind, action }) =>
    sub === subject && kind === "flashcard" && action === "import");
  const receiptCounts = new Map();
  for (const { operationId, status } of calls) {
    assert.equal(status, 200);
    receiptCounts.set(operationId, (receiptCounts.get(operationId) ?? 0) + 1);
  }
  assert.deepEqual([...receiptCounts.values()].sort(), [1, 2, 2]);
  assert.ok((await fixture.control()).requests.some(({ sub, kind, cursor }) => sub === subject && kind === "flashcard" && cursor));
});
