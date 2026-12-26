import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { learningFixture, token, waitFor } from "./fixtures/learning-browser.mjs";
import "./fixtures/adaptive-attempt-http.mjs";
import "./fixtures/adaptive-activation-http.mjs";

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
  assert.match(await old.locator("#learning-sync-description").textContent(), /confirmação está indisponível agora/);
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

const panel = (page) => page.getByRole("region", { name: "Sincronização do progresso" });
const description = (page) => panel(page).locator("#learning-sync-description");
const refresh = (page) => panel(page).getByRole("button", { name: "Atualizar", exact: true });
const pending = (page) => page.evaluate(async () => (await import("/learning-sync.js")).learningSession().pending());
const remoteCommand = (kind, id, data, expectedVersion = 0) =>
  ({ kind, id, action: "set", data, expectedVersion, operationId: randomUUID() });
const queuedConflict = (subject, command, reason = "version_conflict") => ({
  ["avanca.learning-sync.v1." + subject + ".clf-c02.queue." + command.operationId]:
    { command, status: "conflict", reason, queuedAt: Date.now() },
});

test("offline explica a confirmação pendente e desativa Atualizar; reconectar conserva o comando", async (t) => {
  const fixture = await learningFixture(t);
  const { context, page } = await fixture.open("sync-offline", ec2);
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  assert.match(await description(page).textContent(), /disponível em outros dispositivos/);
  const before = (await fixture.control()).requests.length;
  await context.setOffline(true);
  await waitFor(async () => await status(page).textContent() === "Sem conexão");
  assert.equal(await refresh(page).isDisabled(), true);
  await refresh(page).press("Enter");
  await page.locator('[data-study-reading="favorite"][aria-pressed="false"]').click();
  await waitFor(async () => (await description(page).textContent()).includes("Uma alteração aguarda confirmação."));
  assert.equal((await fixture.control()).requests.length, before);
  const [draft] = await pending(page);
  assert.equal(draft.status, "queued");
  await context.setOffline(false);
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  assert.equal(await refresh(page).isDisabled(), false);
  const [posted] = (await fixture.control()).requests.filter(({ method, kind }) => method === "POST" && kind === "favorite");
  assert.equal(posted.operationId, draft.command.operationId);
  assert.equal(posted.status, 200);
});

test("revisar conflito no celular preserva painel, comando e foco durante atualização e cancelamento", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-panel";
  const id = "s:sqs";
  assert.equal((await fixture.api(subject, null, remoteCommand("favorite", id, { active: false }))).status, 200);
  const { page } = await fixture.open(subject, "?jornada=clf-c02", {
    [studyKey(subject)]: { schema: 1, contents: { [id]: { favorite: true } }, goalsRevision: 0 },
  }, { viewport: { width: 320, height: 640 } });
  await waitFor(async () => await status(page).textContent() === "Conflito que precisa de atenção");
  const summary = panel(page).getByText("Revisar alterações em conflito", { exact: true });
  await summary.press("Enter");
  const item = panel(page).locator("[data-learning-conflict]");
  const decision = item.getByRole("button", { name: "Usar versão sincronizada" });
  assert.match(await item.textContent(), /Amazon SQS.*Última confirmação disponível.*Fora dos favoritos.*Sua alteração.*Adicionar aos favoritos/s);
  assert.doesNotMatch(await item.textContent(), /s:sqs/);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  assert.equal(await panel(page).evaluate((element) => element.scrollWidth <= element.clientWidth), true);

  await decision.focus();
  await page.evaluate(() => { window.previousJourney = document.querySelector("main h1"); });
  assert.equal((await fixture.api(subject, null, remoteCommand("favorite", "s:ec2", { active: true }))).status, 200);
  await page.evaluate(async () => (await import("/learning-sync.js")).learningSession().wake({ force: true }));
  await waitFor(() => page.evaluate(() => !window.previousJourney.isConnected));
  assert.equal(await summary.evaluate((element) => element.parentElement.open), true);
  assert.equal(await decision.evaluate((element) => element === document.activeElement), true);

  const before = (await pending(page)).find(({ status }) => status === "conflict").command;
  let question = "";
  page.once("dialog", (dialog) => { question = dialog.message(); return dialog.dismiss(); });
  await decision.press("Enter");
  assert.match(question, /Amazon SQS.*Adicionar aos favoritos.*descartada/);
  assert.deepEqual((await pending(page)).find(({ status }) => status === "conflict").command, before);
  await summary.press("Enter");
  assert.deepEqual((await pending(page)).find(({ status }) => status === "conflict").command, before);
  await summary.press("Enter");

  await page.evaluate((id) => {
    const remove = Storage.prototype.removeItem;
    window.restoreQueueRemoval = () => { Storage.prototype.removeItem = remove; };
    Storage.prototype.removeItem = function (key) {
      if (key.endsWith(".queue." + id)) throw new DOMException("Teste", "QuotaExceededError");
      return remove.call(this, key);
    };
  }, before.operationId);
  page.once("dialog", (dialog) => dialog.accept());
  await decision.press("Enter");
  await panel(page).getByText("Não foi possível aplicar a escolha. Revise a alteração e tente novamente.").waitFor();
  assert.deepEqual((await pending(page)).find(({ status }) => status === "conflict").command, before);
  await page.evaluate(() => window.restoreQueueRemoval());

  page.once("dialog", (dialog) => dialog.accept());
  await decision.press("Enter");
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  assert.equal(await refresh(page).evaluate((element) => element === document.activeElement), true);
  assert.equal((await pending(page)).some(({ command }) => command.operationId === before.operationId), false);
  assert.equal((await fixture.api(subject, { kind: "favorite", id })).body.record.data.active, false);
});

test("um conflito desconhecido não expõe identificadores nem oferece uma versão confirmada inexistente", async (t) => {
  const fixture = await learningFixture(t);
  const draft = remoteCommand("favorite", "s:material-sem-catalogo", { active: true });
  const { page } = await fixture.open("sync-unknown", "?jornada=clf-c02", queuedConflict("sync-unknown", draft));
  await panel(page).getByText("Revisar alterações em conflito", { exact: true }).click();
  const row = panel(page).locator("[data-learning-conflict]");
  assert.match(await row.textContent(), /Conteúdo da biblioteca.*Nenhuma informação confirmada disponível/s);
  assert.doesNotMatch(await row.textContent(), /material-sem-catalogo|version_conflict/);
  const remove = row.getByRole("button", { name: "Retirar alteração pendente" });
  page.once("dialog", (dialog) => dialog.accept());
  await remove.click();
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  assert.equal((await pending(page)).some(({ command }) => command.operationId === draft.operationId), false);
  assert.equal((await fixture.control()).requests.filter(({ method }) => method === "POST").length, 0);
});

test("Atualizar recupera o nome canônico após uma falha no catálogo público", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-catalog-retry";
  const draft = remoteCommand("favorite", "f:identidades-e-permissoes", { active: true });
  const context = await fixture.context(subject, queuedConflict(subject, draft));
  let available = false;
  let failed = 0;
  await context.route("**/data/aws-flashcards/references.json", (route) => {
    if (available) return route.continue();
    failed += 1;
    return route.fulfill({ status: 503 });
  });
  const page = await context.newPage();
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  const summary = panel(page).getByText("Revisar alterações em conflito", { exact: true });
  await summary.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const box = await summary.boundingBox();
  assert.ok(box, "o resumo de conflitos está visível antes do gesto");
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const target = await summary.evaluate((node, { x, y }) => ({
    closed: !node.closest("details").open,
    underPointer: node.contains(document.elementFromPoint(x, y)),
  }), point);
  assert.deepEqual(target, { closed: true, underPointer: true }, "o gesto começa no resumo fechado");
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  const renderDeferred = await page.locator("main h1").evaluate((heading) => {
    heading.dataset.syncCatalogPress = "pending";
    window.dispatchEvent(new Event("focus"));
    return heading.isConnected;
  });
  await page.mouse.up();
  assert.equal(renderDeferred, true, "o render de fundo espera o gesto no resumo terminar");
  await page.locator("main h1:not([data-sync-catalog-press])").waitFor();
  assert.equal(await summary.evaluate((node) => node.closest("details").open), true,
    "um único clique abre o resumo e o render adiado mantém o painel aberto");
  const row = panel(page).locator("[data-learning-conflict]");
  await row.getByText("Conteúdo da biblioteca", { exact: true }).waitFor();
  await waitFor(() => failed >= 2);
  available = true;
  await refresh(page).click();
  await row.getByText("Identidades e permissões no IAM", { exact: true }).waitFor();
  assert.equal((await pending(page))[0].command.operationId, draft.operationId);
  assert.equal((await fixture.control()).requests.filter(({ method }) => method === "POST").length, 0);
});

test("uma tentativa indisponível conserva a última informação conhecida sem oferecer a versão remota", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-attempt-missing";
  const id = randomUUID();
  const draft = { ...remoteCommand("attempt", id, { answers: { 1: ["A"] } }, 3), action: "patch" };
  const { page } = await fixture.open(subject, "?jornada=clf-c02", {
    ...queuedConflict(subject, draft, "attempt_not_found"),
    ["avanca.learning-sync.v1." + subject + ".clf-c02.record.attempt:" + id]: {
      kind: "attempt", id, version: 3, data: { examId: "clf-c02-01", status: "active", answers: {} },
    },
  });
  await panel(page).getByText("Revisar alterações em conflito", { exact: true }).click();
  const row = panel(page).locator("[data-learning-conflict]");
  assert.match(await row.textContent(), /Última confirmação disponível.*Em andamento.*Sua alteração.*Alterar respostas/s);
  assert.equal(await row.getByRole("button", { name: "Usar versão sincronizada" }).count(), 0);
  await row.getByRole("button", { name: "Retirar alteração pendente" }).waitFor();
  assert.equal((await pending(page))[0].command.operationId, draft.operationId);
});

test("simulados com o mesmo título são distintos pela dificuldade na lista e na confirmação", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-attempt-difficulty";
  const deadline = Date.now() + 90 * 60_000;
  const pendingByLevel = new Map();
  const storage = {};
  for (const [level, examId] of [["Fácil", "clf-c02-easy-01-v1"], ["Muito difícil", "clf-c02-very-hard-01-v1"]]) {
    const id = randomUUID();
    const draft = { ...remoteCommand("attempt", id, { flagged: [1] }, 3), action: "patch" };
    pendingByLevel.set(level, draft.operationId);
    Object.assign(storage, queuedConflict(subject, draft), {
      ["avanca.learning-sync.v1." + subject + ".clf-c02.record.attempt:" + id]: {
        kind: "attempt", id, version: 4, data: { examId, status: "active", deadline, answers: {} },
      },
    });
  }

  const { page } = await fixture.open(subject, "?jornada=clf-c02", storage);
  await panel(page).getByText("Revisar alterações em conflito", { exact: true }).click();
  const rows = panel(page).locator("[data-learning-conflict]");
  let question;
  for (const [level] of pendingByLevel) {
    const name = level + " · Simulado 1";
    const row = rows.filter({ has: page.getByText(name, { exact: true }) });
    await row.getByText(name, { exact: true }).waitFor();
    page.once("dialog", (dialog) => {
      question = dialog.message();
      return level === "Fácil" ? dialog.dismiss() : dialog.accept();
    });
    await row.getByRole("button", { name: "Usar versão sincronizada" }).press("Enter");
    assert.ok(question.includes(name));
    assert.doesNotMatch(question, /clf-c02/);
  }
  assert.deepEqual((await pending(page)).map(({ command }) => command.operationId), [pendingByLevel.get("Fácil")]);
  assert.equal((await fixture.control()).requests.filter(({ method }) => method === "POST").length, 0);
});

test("o painel diferencia falha de armazenamento de falta de acesso à sincronização", async (t) => {
  const fixture = await learningFixture(t);
  const storage = await fixture.context("sync-storage");
  await storage.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (window.failQueueWrite && key.startsWith("avanca.learning-sync.") && key.includes(".queue.")) {
        throw new DOMException("Teste", "QuotaExceededError");
      }
      return set.call(this, key, value);
    };
  });
  const page = await storage.newPage();
  await page.goto(fixture.origin + "/" + ec2);
  await waitFor(async () => await status(page).textContent() === "Sincronizado");
  await page.evaluate(() => { window.failQueueWrite = true; });
  await page.locator('[data-study-reading="favorite"][aria-pressed="false"]').click();
  await waitFor(async () => (await description(page).textContent()).includes("problema ao guardar alterações"));
  assert.equal(await status(page).textContent(), "Sincronização indisponível");

  const denied = await fixture.context("sync-access");
  await denied.route((url) => url.pathname === "/learning/clf-c02/progress", (route) =>
    route.fulfill({ status: 403, json: { error: "insufficient_scope" } }));
  const access = await denied.newPage();
  await access.goto(fixture.origin + "/?jornada=clf-c02");
  await waitFor(async () => (await description(access).textContent()).includes("Confira sua conta"));
  assert.equal(await status(access).textContent(), "Sincronização indisponível");
});

test("avaliações do mesmo assunto mostram a pergunta de cada cartão antes do descarte", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-flashcards-same-topic";
  const dueAt = Date.now() + 86_400_000;
  const cards = [
    ["recall-sessao-frota-ec2.v1", "Onde deve ficar o estado que precisa acompanhar o usuário?"],
    ["recall-ec2-sistema-convidado.v1", "Quem aplica a atualização no sistema convidado?"],
  ];
  const storage = {};
  const operationIds = [];
  for (const [id] of cards) {
    const draft = { ...remoteCommand("flashcard", id, { rating: "hard" }, 3), action: "review" };
    operationIds.push(draft.operationId);
    Object.assign(storage, queuedConflict(subject, draft), {
      ["avanca.learning-sync.v1." + subject + ".clf-c02.record.flashcard:" + id]: {
        kind: "flashcard", id, version: 4, data: { rating: "recalled", dueAt },
      },
    });
  }

  const { page } = await fixture.open(subject, "?jornada=clf-c02", storage);
  await panel(page).getByText("Revisar alterações em conflito", { exact: true }).click();
  for (const [id, prompt] of cards) {
    const row = panel(page).locator("[data-learning-conflict]").filter({ hasText: prompt });
    await row.waitFor();
    const [dialog] = await Promise.all([
      page.waitForEvent("dialog").then(async (dialog) => {
        const message = dialog.message();
        await dialog.dismiss();
        return message;
      }),
      row.getByRole("button", { name: "Usar versão sincronizada" }).press("Enter"),
    ]);
    assert.ok(dialog.includes(prompt));
    assert.ok(!dialog.includes(id));
  }
  assert.deepEqual(new Set((await pending(page)).map(({ command }) => command.operationId)), new Set(operationIds));
  assert.equal((await fixture.control()).requests.filter(({ method }) => method === "POST").length, 0);
});

test("avaliações em conflito mostram o horário do aparelho em dois fusos e preservam Brasília para simulados", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "sync-timezones";
  const id = "svc-ec2-controle-do-sistema.v1";
  const draft = { ...remoteCommand("flashcard", id, { rating: "hard" }), action: "review" };
  assert.equal((await fixture.api(subject, null, { ...draft, operationId: randomUUID(), data: { rating: "recalled" } })).status, 200);
  const confirmed = (await fixture.api(subject, { kind: "flashcard", id })).body.record;
  const setups = await Promise.all(["America/Sao_Paulo", "Asia/Tokyo"].map((timezoneId) =>
    fixture.open(subject, "?jornada=clf-c02", queuedConflict(subject, draft), { timezoneId })));
  const values = await Promise.all(setups.map(async ({ page }) => {
    await panel(page).getByText("Revisar alterações em conflito", { exact: true }).click();
    const info = panel(page).locator("[data-learning-conflict]");
    await waitFor(async () => (await info.textContent()).includes("horário deste dispositivo"));
    assert.match(await info.textContent(), /Lembrei.*Lembrei com esforço/s);
    const { local, brasilia } = await page.evaluate(async (epoch) => {
      const { formatStudyDateTime } = await import("/study-dates.js");
      const { formatOperationalDate } = await import("/ui.js");
      return { local: formatStudyDateTime(epoch), brasilia: formatOperationalDate(new Date(epoch)) };
    }, confirmed.data.dueAt);
    assert.ok((await info.textContent()).includes(local));
    return { local, brasilia };
  }));
  assert.notEqual(values[0].local, values[1].local);
  assert.equal(values[0].brasilia, values[1].brasilia);
});
