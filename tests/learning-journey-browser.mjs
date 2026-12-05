import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";

const synchronization = (page) => page.locator("#learning-sync-status [role=status]");
const readingButton = (page, kind, pressed) =>
  page.locator(`[data-study-reading="${kind}"]${pressed === undefined ? "" : `[aria-pressed="${pressed}"]`}`);
const save = (page) => page.locator("#study-journey-save-goals");
const goal = (page, name) => page.locator(`[name="${name}"]`);
const editGoals = (page) => page.getByText("Editar metas", { exact: true }).click();
const ready = (page) => synchronization(page).filter({ hasText: /^Sincronizado$/ }).waitFor();
const update = (page) => page.getByRole("button", { name: "Atualizar", exact: true }).click();
const emptyGoals = { flashcardsPerDay: null, contentsPerWeek: null, examsPerWeek: null, examDate: null };

async function record(fixture, subject, kind, id) {
  const reply = await fixture.api(subject, { kind, id });
  return reply.body.record;
}

test("Jornada migra o legado e mantém data de estudo, versão e metas em dois navegadores separados", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-migration";
  const storageKey = studyJourneyStorageKey(subject, "clf-c02");
  const goals = { ...emptyGoals, flashcardsPerDay: 6, contentsPerWeek: 2, examDate: "2028-02-29" };
  const at = Date.now();
  const legacy = {
    schema: 1,
    contents: {
      "s:sqs": { favorite: true, studiedAt: at - 200, studiedVersion: "editorial-r1" },
      "s:s3": { favorite: true, studiedAt: null, studiedVersion: null },
      "s:ec2": { favorite: true, studiedAt: null, studiedVersion: null },
    },
    lastViewed: { key: "s:sqs", at: at - 100 },
    goals,
    goalsRevision: 2,
  };
  const first = await fixture.open(subject, "?jornada=clf-c02", { [storageKey]: legacy });
  await ready(first.page);
  const original = await record(fixture, subject, "reading", "s:sqs");
  assert.deepEqual(original.data, {
    studied: true, studiedAt: at - 200, studiedVersion: "editorial-r1", lastReadAt: at - 100,
  });
  assert.equal((await record(fixture, subject, "journey", "study-goals")).data.value.examDate, goals.examDate);
  assert.deepEqual(await first.page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey), legacy);

  const second = await fixture.open(subject, "?jornada=clf-c02");
  await ready(second.page);
  assert.notEqual(first.context, second.context);
  assert.equal(await second.page.evaluate((key) => localStorage.getItem(key), storageKey), null);
  assert.equal(await goal(second.page, "flashcardsPerDay").inputValue(), "6");
  assert.equal(await goal(second.page, "contentsPerWeek").inputValue(), "2");
  assert.equal(await goal(second.page, "examDate").inputValue(), goals.examDate);
  await second.page.locator("#study-goal-contentsPerWeek-progress").getByText(/1 de 2/).waitFor();
  await second.page.getByText("Favoritos (3)", { exact: true }).waitFor();
  assert.ok((await fixture.control()).requests.some((item) => item.kind === "favorite" && item.cursor));

  await second.page.goto(fixture.origin + "/?biblioteca=clf-c02/sqs");
  await readingButton(second.page, "studied", true).waitFor();
  await readingButton(second.page, "favorite", true).waitFor();
  const visited = await waitFor(async () => {
    const item = await record(fixture, subject, "reading", "s:sqs");
    return item?.data?.lastReadAt > original.data.lastReadAt && item;
  }, "A nova consulta deve avançar apenas lastReadAt.");
  assert.equal(visited.data.studiedAt, original.data.studiedAt);
  assert.equal(visited.data.studiedVersion, original.data.studiedVersion);
  await ready(second.page);

  await readingButton(second.page, "studied", true).click();
  await readingButton(second.page, "favorite", true).click();
  await waitFor(async () => (await record(fixture, subject, "favorite", "s:sqs"))?.data.active === false);
  const removed = await waitFor(async () => {
    const item = await record(fixture, subject, "reading", "s:sqs");
    return item?.data?.studied === false && item;
  });
  assert.deepEqual(removed.data, { studied: false, lastReadAt: visited.data.lastReadAt });
  await update(first.page);
  await first.page.getByText("Favoritos (2)", { exact: true }).waitFor();
  await first.page.locator("#study-goal-contentsPerWeek-progress").getByText(/0 de 2/).waitFor();
  await first.page.reload();
  await ready(first.page);
  await first.page.getByText("Favoritos (2)", { exact: true }).waitFor();
  assert.equal((await record(fixture, subject, "favorite", "s:sqs")).data.active, false);
});

test("duas edições de metas em dispositivos diferentes mantêm a revisão vencedora e permitem zerar as quatro", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-goals-race";
  const first = await fixture.open(subject, "?jornada=clf-c02");
  const second = await fixture.open(subject, "?jornada=clf-c02");
  await Promise.all([ready(first.page), ready(second.page)]);
  await Promise.all([editGoals(first.page), editGoals(second.page)]);
  assert.equal(await goal(first.page, "contentsPerWeek").inputValue(), "");
  await goal(first.page, "contentsPerWeek").fill("8");
  await goal(second.page, "contentsPerWeek").fill("3");
  await goal(second.page, "examDate").fill("2028-02-29");
  await save(second.page).click();
  const winner = await waitFor(async () => record(fixture, subject, "journey", "study-goals"));
  assert.deepEqual(winner.data.value, { ...emptyGoals, contentsPerWeek: 3, examDate: "2028-02-29" });

  await save(first.page).click();
  const warning = first.page.getByText(/Conflito que precisa de atenção|As metas mudaram desde que você abriu o formulário/).first();
  await warning.waitFor();
  assert.deepEqual(await record(fixture, subject, "journey", "study-goals"), winner);
  await update(first.page);
  await first.page.waitForFunction(() => document.querySelector("[name=contentsPerWeek]").value === "3");

  await goal(second.page, "contentsPerWeek").fill("");
  await goal(second.page, "examDate").fill("");
  await save(second.page).click();
  const cleared = await waitFor(async () => {
    const item = await record(fixture, subject, "journey", "study-goals");
    return item?.version === winner.version + 1 && item;
  });
  assert.deepEqual(cleared.data.value, emptyGoals);
});

test("consulta concorrente é conciliada sem restaurar uma marcação removida no servidor", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-reading-race";
  const id = "s:sqs";
  const set = (data, expectedVersion) => fixture.api(subject, null, {
    operationId: randomUUID(), kind: "reading", id, action: "set", data, expectedVersion,
  });
  assert.equal((await set({ studied: true, studiedVersion: "r1" }, 0)).status, 200);
  const { page } = await fixture.open(subject, "?jornada=clf-c02");
  await ready(page);
  assert.equal((await set({ studied: false }, 1)).status, 200);

  await page.evaluate(() => {
    history.pushState({}, "", "?biblioteca=clf-c02/sqs");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  await readingButton(page, "studied").waitFor();
  const after = await waitFor(async () => {
    const item = await record(fixture, subject, "reading", id);
    return item?.version === 3 && item;
  }, "A consulta deve avançar dentro da revisão remota sem restaurar a marcação.");
  assert.equal(after.data.studied, false);
  assert.ok(after.data.lastReadAt);
  assert.ok((await fixture.control()).requests.some(({ status, kind, action }) =>
    status === 409 && kind === "reading" && action === "set"));
  await readingButton(page, "studied", false).waitFor();
  await ready(page);
});

test("cota da fila indisponível mostra que a alteração ficou no dispositivo e mantém o fallback", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-storage-quota";
  const context = await fixture.context(subject);
  await context.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("avanca.learning-sync.") && key.includes(".queue.")) {
        throw new DOMException("Fila de teste sem espaço", "QuotaExceededError");
      }
      return set.call(this, key, value);
    };
  });
  const page = await context.newPage();
  await page.goto(fixture.origin + "/?biblioteca=clf-c02/sqs");
  await readingButton(page, "favorite", false).click();
  await readingButton(page, "favorite", true).waitFor();
  await page.getByText("A alteração fica neste dispositivo. A fila de sincronização está indisponível.").waitFor();
  const key = studyJourneyStorageKey(subject, "clf-c02");
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).contents["s:sqs"].favorite, key), true);
  assert.equal((await fixture.api(subject, { kind: "favorite", id: "s:sqs" })).status, 404);
});

test("escolher o favorito removido no servidor conserva sua remoção e encerra a importação divergente", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-remote-removal";
  const id = "s:sqs";
  assert.equal((await fixture.api(subject, null, {
    operationId: randomUUID(), kind: "favorite", id, action: "set", data: { active: false }, expectedVersion: 0,
  })).status, 200);
  const key = studyJourneyStorageKey(subject, "clf-c02");
  const legacy = { schema: 1, contents: { [id]: { favorite: true } }, goals: emptyGoals, goalsRevision: 0 };
  const { page } = await fixture.open(subject, "?biblioteca=clf-c02/sqs", { [key]: legacy });
  await synchronization(page).filter({ hasText: /^Conflito que precisa de atenção$/ }).waitFor();
  await page.getByText("Revisar alterações em conflito", { exact: true }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Usar versão sincronizada" }).click();
  await ready(page);
  await page.reload();
  await ready(page);
  await readingButton(page, "favorite", false).waitFor();
  assert.equal((await record(fixture, subject, "favorite", id)).data.active, false);
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).contents["s:sqs"].favorite, key), true);
  assert.equal((await fixture.control()).requests.filter(({ action, kind }) => action === "import" && kind === "favorite").length, 1);
});

test("duas abas do mesmo navegador não gravam duas versões para a mesma revisão do formulário", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-shared-tabs";
  const { page: first, context } = await fixture.open(subject);
  const second = await context.newPage();
  await second.goto(fixture.origin + "/?jornada=clf-c02");
  await Promise.all([ready(first), ready(second)]);
  await Promise.all([editGoals(first), editGoals(second)]);
  await Promise.all([
    goal(first, "flashcardsPerDay").fill("3"),
    goal(second, "flashcardsPerDay").fill("8"),
  ]);
  await Promise.all([save(first).click(), save(second).click()]);
  const winner = await waitFor(() => record(fixture, subject, "journey", "study-goals"));
  assert.equal(winner.version, 1);
  assert.ok([3, 8].includes(winner.data.value.flashcardsPerDay));
  await Promise.all([ready(first), ready(second)]);
  const { requests } = await fixture.control();
  assert.equal(requests.filter(({ method, kind }) => method === "POST" && kind === "journey").length, 1);
});

test("o catálogo de favoritos reflete a conta sincronizada e a remoção em outro contexto", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-library-owner", id = "s:sqs";
  const set = (active, expectedVersion) => fixture.api(subject, null, {
    operationId: randomUUID(), kind: "favorite", id, action: "set", data: { active }, expectedVersion,
  });
  assert.equal((await set(true, 0)).status, 200);
  const owner = await fixture.open(subject, "?biblioteca=clf-c02");
  const other = await fixture.open("journey-library-other", "?biblioteca=clf-c02");
  await Promise.all([ready(owner.page), ready(other.page)]);
  for (const { page } of [owner, other]) await page.getByRole("checkbox", { name: "Favoritos", exact: true }).check();
  const content = (page) => page.locator('[data-aws-discovery-ref="s:sqs"]');
  await content(owner.page).waitFor();
  await other.page.getByText("0 conteúdos", { exact: true }).waitFor();
  assert.equal(await content(other.page).count(), 0);
  assert.equal((await set(false, 1)).status, 200);
  await update(owner.page);
  await content(owner.page).waitFor({ state: "detached" });
  assert.equal(await owner.page.getByRole("checkbox", { name: "Favoritos", exact: true }).isChecked(), true);
});

test("uma consulta rejeitada não libera a desmarcação offline de uma conclusão editorial mais recente", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-dependent-unmark";
  const id = "s:sqs";
  const initial = await fixture.api(subject, null, {
    operationId: randomUUID(), kind: "reading", id, action: "set", expectedVersion: 0,
    data: { studied: true, studiedVersion: "editorial-r1" },
  });
  assert.equal(initial.status, 200);
  const first = await fixture.open(subject), second = await fixture.open(subject);
  assert.notEqual(first.context, second.context);
  await Promise.all([ready(first.page), ready(second.page)]);

  // Simula disponibilidade dos arquivos do site sem conexão com o backend.
  await first.page.evaluate(() => {
    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
    window.dispatchEvent(new Event("offline"));
    history.pushState({}, "", "?biblioteca=clf-c02/sqs");
    dispatchEvent(new PopStateEvent("popstate"));
  });
  const pending = () => first.page.evaluate(async () =>
    (await import("/learning-sync.js")).learningSession().pending("reading", "s:sqs"));
  await waitFor(async () => (await pending()).some(({ command }) => command.data.lastReadAt));
  await readingButton(first.page, "studied", true).click();
  const original = await waitFor(async () => {
    const entries = await pending();
    return entries.length === 2 && entries;
  });
  assert.deepEqual(original.map(({ command }) => command.expectedVersion), [1, 2]);
  assert.equal(original[1].command.data.studied, false);
  assert.equal(original[1].afterOperationId, original[0].command.operationId);

  await second.page.evaluate(async ({ id, lastReadAt }) => {
    const sync = (await import("/learning-sync.js")).learningSession();
    sync.enqueue({ kind: "reading", id, action: "set", expectedVersion: 1,
      data: { studied: true, studiedVersion: "editorial-r2", lastReadAt } });
  }, { id, lastReadAt: original[0].command.data.lastReadAt + 1000 });
  const latest = await waitFor(async () => {
    const item = await record(fixture, subject, "reading", id);
    return item?.version === 2 && item;
  });

  await first.page.evaluate(() => {
    delete navigator.onLine;
    window.dispatchEvent(new Event("online"));
  });
  await synchronization(first.page).filter({ hasText: "Conflito que precisa de atenção" }).waitFor();
  const [kept] = await pending();
  assert.equal(kept.status, "conflict");
  assert.equal(kept.reason, "dependency_conflict");
  assert.deepEqual(kept.command, original[1].command);
  assert.deepEqual(await record(fixture, subject, "reading", id), latest);
  const { requests } = await fixture.control();
  assert.ok(requests.some(({ status, operationId }) => status === 409 && operationId === original[0].command.operationId));
  assert.equal(requests.some(({ operationId }) => operationId === kept.command.operationId), false);
});
