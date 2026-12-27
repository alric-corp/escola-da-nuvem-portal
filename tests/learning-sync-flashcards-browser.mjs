import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { day, minute, nextFlashReview } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";
import { learningFixture, token, waitFor } from "./fixtures/learning-browser.mjs";
import { leaveLibrary } from "./fixtures/student-navigation.mjs";

// #115: os outros modos ficam recolhidos em "Outras formas de estudar".
async function openMode(page, name) {
  const block = page.locator(".flashcards-modes");
  if (!(await block.evaluate((node) => node.open))) await block.locator("summary").click();
  await page.getByRole("button", { name: new RegExp(`^${name}`) }).click();
}
const certification = "clf-c02";
const flashRoute = "?biblioteca=clf-c02%2Fflashcards";
const journeyRoute = "?jornada=clf-c02";
const midday = new Date().setUTCHours(12, 0, 0, 0);
const syncStatus = (page, name) => page.locator('#learning-sync-status [role="status"]')
  .filter({ hasText: name }).waitFor({ timeout: 10_000 });
const flashStatus = (page, text) => page.locator(".flashcards-notice").filter({ hasText: text }).waitFor({ timeout: 10_000 });
const review = (fixture, owner, id) => fixture.api(owner, { kind: "flashcard", id });
const reviewCalls = async (fixture, subject) => (await fixture.control()).requests.filter(({ kind, action, sub }) =>
  kind === "flashcard" && action === "review" && sub === subject);
const journeyAgenda = (page) => page.getByRole("region", { name: "Revisões de Flashcards", exact: true });
// #164: dos Flashcards, a seta da Biblioteca devolve o menu do perfil antes de abrir a Jornada.
const openJourney = async (page) => {
  await leaveLibrary(page);
  await page.getByRole("button", { name: "Minha jornada de estudos", exact: true }).click();
};
const openFlashcards = (page) => page.getByRole("button", { name: "Flashcards", exact: true }).click();
const rateCard = (page, rating) => page.locator(`[data-flashcard-rating="${rating}"]`).click();
async function rateReentry(page, rating, attempt = 1) {
  await page.locator(`[data-flashcard-relearning="${attempt}"][data-flashcard-kind="practice"]`).waitFor();
  await page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  assert.equal(await page.locator("#flashcard-delay-0").innerText(), "Prática: agenda inalterada");
  await rateCard(page, rating);
}
const agendaValues = (page) => journeyAgenda(page).evaluate((section) => ({
  counters: [...section.querySelectorAll("dd")].map(({ textContent }) => Number(textContent)),
  next: section.querySelector("time")?.dateTime ?? null,
}));

async function revealFirst(page, subject, question) {
  if (question) {
    await openMode(page, "Explorar todos os cartões");
    await page.getByLabel("Buscar cartões", { exact: true }).fill(question);
    await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
  }
  await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
  await page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  const key = flashStoragePrefix(subject, certification) + ".session";
  return page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)).queue[0], key);
}

async function endSession(page) {
  await page.getByRole("button", { name: "Encerrar sessão", exact: true }).click();
  await page.getByRole("heading", { name: "Sessão encerrada", exact: true }).waitFor();
}

async function holdFlashcardList(page) {
  const list = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "flashcard" && !url.searchParams.has("id");
  const { promise, resolve } = Promise.withResolvers();
  await page.route(list, async (route) => { await promise; await route.continue(); }, { times: 1 });
  return { release: resolve, request: page.waitForRequest((req) => list(new URL(req.url())), { timeout: 10_000 }) };
}

test("Jornada exclui da agenda uma avaliação nova pendente até a reconexão", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "journey-pending-card";
  const { page, context } = await fixture.open(subject, journeyRoute, {}, { timezoneId: "UTC" });
  await syncStatus(page, "Sincronizado");
  await journeyAgenda(page).getByText("Próximos 7 dias", { exact: true }).waitFor();
  await openFlashcards(page);
  const id = await revealFirst(page, subject);
  await context.setOffline(true);
  await rateCard(page, "missed");
  await endSession(page);
  await page.getByText("1 cartão com avaliação pendente.", { exact: true }).waitFor();
  assert.equal((await review(fixture, subject, id)).status, 404);
  assert.equal((await reviewCalls(fixture, subject)).length, 0);
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  const flashAgenda = page.locator(".flashcards-next");
  await flashAgenda.getByRole("heading", { name: "Agenda confirmada" }).waitFor();
  assert.equal(await flashAgenda.locator("time").count(), 0);
  assert.match(await flashAgenda.innerText(), /1 avaliação pendente/);
  // #115: sem conexão, o painel diz que novas avaliações ficam pendentes, antes da pendência já existente.
  assert.deepEqual(await page.locator(".flashcards-states p").allInnerTexts(), [
    "Sem conexão. Novas avaliações ficam pendentes e são confirmadas quando a conexão voltar.", "1 avaliação pendente de sincronização."]);
  await openJourney(page);
  assert.deepEqual(await agendaValues(page), { counters: [0, 0, 0], next: null },
    "Uma avaliação sem registro remoto fica fora da data e dos três contadores da Jornada.");
  await journeyAgenda(page).getByText("1 cartão com avaliação pendente.", { exact: true }).waitFor();

  // Uma troca de conta pode deixar o armazenamento da conta anterior no mesmo navegador.
  const previousStorage = await page.evaluate(() => Object.fromEntries(
    Object.entries(localStorage).filter(([key]) => key.startsWith("avanca.learning-sync.v1."))
  ));
  const other = await fixture.open("journey-other-card", journeyRoute, previousStorage, { timezoneId: "UTC" });
  await syncStatus(other.page, "Sincronizado");
  assert.equal((await review(fixture, "journey-other-card", id)).status, 404);
  assert.deepEqual(await agendaValues(other.page), { counters: [0, 0, 0], next: null });
  assert.equal(await journeyAgenda(other.page).getByText(/cartão com avaliação pendente/).count(), 0);

  await context.setOffline(false);
  await syncStatus(page, "Sincronizado");
  const confirmed = await review(fixture, subject, id);
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.body.record.data.count, 1);
  assert.deepEqual(await agendaValues(page), {
    counters: [0, 0, 1], next: new Date(confirmed.body.record.data.dueAt).toISOString(),
  });
  assert.equal(await journeyAgenda(page).getByText(/cartão com avaliação pendente/).count(), 0);
  assert.equal((await reviewCalls(fixture, subject)).length, 1);
  await openFlashcards(page);
  await flashAgenda.locator("time").waitFor();
  assert.equal(await flashAgenda.locator("time").getAttribute("datetime"), new Date(confirmed.body.record.data.dueAt).toISOString());
  assert.equal(await flashAgenda.getByText(/avaliação pendente/).count(), 0);
});

test("Jornada mantém a última agenda durante outra avaliação e mostra o resultado concorrente confirmado", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "journey-concurrent-card";
  const { page, context } = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject);
  const question = await page.locator("[data-flashcard-question]").innerText();
  await rateCard(page, "recalled");
  await endSession(page);
  await syncStatus(page, "Sincronizado");
  const initial = (await review(fixture, subject, id)).body.record;
  assert.equal(initial.version, 1);
  const confirmedBefore = { counters: [0, 1, 1], next: new Date(initial.data.dueAt).toISOString() };
  await openJourney(page);
  await journeyAgenda(page).locator("time").waitFor();
  assert.deepEqual(await agendaValues(page), confirmedBefore);

  const held = await holdFlashcardList(page);
  try {
    await Promise.all([held.request, page.reload()]);
    await journeyAgenda(page).getByText("Carregando a agenda confirmada. Os totais podem mudar.", { exact: true }).waitFor();
    assert.deepEqual(await agendaValues(page), confirmedBefore, "O cache da agenda confirmada continua visível durante a leitura inicial.");
  } finally { held.release(); }
  await syncStatus(page, "Sincronizado");
  // Antes do vencimento a nova abertura seria prática; só uma revisão vencida pode gerar o conflito.
  await fixture.control({ advance: day + 60_000 });
  await page.reload();
  await syncStatus(page, "Sincronizado");
  await openFlashcards(page);
  assert.equal(await revealFirst(page, subject, question), id);
  await context.setOffline(true);
  await rateCard(page, "missed");
  await rateReentry(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await openJourney(page);
  await journeyAgenda(page).getByText("1 cartão com avaliação pendente.", { exact: true }).waitFor();
  assert.deepEqual(await agendaValues(page), { counters: [1, 0, 0], next: null }, "A agenda confirmada segue a avaliação anterior, agora vencida.");

  const other = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  assert.notEqual(other.context, context);
  await syncStatus(other.page, "Sincronizado");
  assert.equal(await revealFirst(other.page, subject, question), id);
  await rateCard(other.page, "recalled");
  await other.page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await syncStatus(other.page, "Sincronizado");
  const winner = (await review(fixture, subject, id)).body.record;
  assert.equal(winner.version, 2);
  assert.notEqual(winner.data.dueAt, initial.data.dueAt);

  await context.setOffline(false);
  const conflict = journeyAgenda(page).getByText(/1 cartão com avaliação em conflito/);
  await conflict.waitFor();
  const confirmedAfter = { counters: [0, 0, 1], next: new Date(winner.data.dueAt).toISOString() };
  assert.deepEqual(await agendaValues(page), confirmedAfter);
  assert.equal(await journeyAgenda(page).getByText(/cartão com avaliação pendente/).count(), 0);
  await page.reload();
  await conflict.waitFor();
  assert.deepEqual(await agendaValues(page), confirmedAfter);
  assert.deepEqual((await review(fixture, subject, id)).body.record, winner);
  assert.equal((await reviewCalls(fixture, subject)).filter(({ status }) => status === 409).length, 1);

  await fixture.control({ advance: 3 * day + 60_000 });
  await page.getByRole("button", { name: "Atualizar", exact: true }).click();
  await page.getByRole("link", { name: "Revisar cartões", exact: true }).waitFor();
  assert.deepEqual(await agendaValues(page), { counters: [1, 0, 0], next: null });
  assert.ok(await conflict.isVisible());
});

test("Jornada distingue leitura inicial de agenda remota vazia", async (t) => {
  const fixture = await learningFixture(t);
  const context = await fixture.context("journey-initial-agenda");
  const page = await context.newPage();
  const held = await holdFlashcardList(page);
  try {
    await Promise.all([held.request, page.goto(fixture.origin + "/" + journeyRoute)]);
    await journeyAgenda(page).getByText("Carregando a agenda confirmada…", { exact: true }).waitFor();
    assert.deepEqual(await agendaValues(page), { counters: [], next: null });
    assert.equal(await journeyAgenda(page).getByText("Nenhuma revisão confirmada ainda.", { exact: true }).count(), 0);
  } finally { held.release(); }
  await journeyAgenda(page).getByText("Nenhuma revisão confirmada ainda.", { exact: true }).waitFor();
  assert.deepEqual(await agendaValues(page), { counters: [0, 0, 0], next: null });
});

test("Jornada preserva a agenda salva no navegador com a sincronização desligada", async (t) => {
  const fixture = await learningFixture(t, { enabled: false });
  const subject = "journey-local-card";
  // O script da fixture pode rodar antes de o relógio fixo do Playwright vigorar.
  const syntheticSession = { accessToken: token(subject), expires: midday + 3_600_000 };
  const context = await fixture.context(subject, { "avanca.session": syntheticSession }, { timezoneId: "UTC" });
  const page = await context.newPage();
  await page.clock.setFixedTime(midday);
  await page.goto(fixture.origin + "/" + flashRoute);
  const id = await revealFirst(page, subject);
  await rateCard(page, "recalled");
  await endSession(page);
  const key = `${flashStoragePrefix(subject, certification)}.${id}`;
  const localSchedule = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  const saved = await localSchedule();
  assert.equal(saved.dueAt, midday + day);
  await openJourney(page);
  const values = { counters: [0, 1, 1], next: new Date(saved.dueAt).toISOString() };
  await journeyAgenda(page).locator("time").waitFor();
  assert.deepEqual(await agendaValues(page), values);
  await page.reload();
  await journeyAgenda(page).locator("time").waitFor();
  assert.deepEqual(await agendaValues(page), values);
  assert.equal(await journeyAgenda(page).getByRole("heading", { name: "Agenda confirmada", exact: true }).count(), 0);
  assert.deepEqual(await localSchedule(), saved);
  assert.equal((await fixture.control()).requests.length, 0);
});

test("Jornada sinaliza uma avaliação salva no navegador quando a fila está sem espaço", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "journey-flash-queue-quota";
  const context = await fixture.context(subject);
  await context.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("avanca.learning-sync.v1.") && key.includes(".queue.")) {
        throw new DOMException("Fila de teste sem espaço", "QuotaExceededError");
      }
      return setItem.call(this, key, value);
    };
  });
  const page = await context.newPage();
  await page.goto(fixture.origin + "/" + flashRoute);
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject);
  await rateCard(page, "missed");
  await flashStatus(page, /A avaliação ficou neste navegador/);
  await endSession(page);
  const key = `${flashStoragePrefix(subject, certification)}.${id}`;
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  assert.equal(saved.rating, "missed");
  assert.equal((await review(fixture, subject, id)).status, 404);

  await openJourney(page);
  assert.deepEqual(await agendaValues(page), { counters: [0, 0, 0], next: null });
  const localNotice = journeyAgenda(page).getByText("1 cartão com avaliação salva neste navegador, sem sincronização.", { exact: true });
  assert.ok(await localNotice.isVisible(), "A Jornada identifica a avaliação salva localmente sem confirmar seu horário.");
  assert.equal(await journeyAgenda(page).getByText(/cartão com avaliação pendente/).count(), 0);
  assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key), saved);
  assert.equal((await reviewCalls(fixture, subject)).length, 0);
});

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

  const summaryAgenda = page.locator(".flashcards-agenda");
  const agenda = summaryAgenda.locator("[data-flashcard-next-review]");
  await summaryAgenda.getByText("1 cartão com avaliação pendente.", { exact: true }).waitFor();
  assert.equal(await agenda.locator("time").count(), 0);
  // #119: a previsão não inclui a avaliação pendente e avisa que ela entra depois de confirmada.
  const forecast = page.locator(".flashcards-forecast");
  await forecast.getByText("Ainda não há revisões agendadas. Cartões novos ficam fora desta previsão.", { exact: true }).waitFor();
  await forecast.getByText("Avaliações pendentes ou em conflito entram na previsão depois de confirmadas.", { exact: true }).waitFor();
  // P3 do PR #271: um aviso por fato. Sem conexão e a pendência já aparecem no painel de sincronização e na agenda da
  // sessão; a previsão só diz o efeito deles nela.
  assert.deepEqual(await forecast.locator('[role="status"]').allInnerTexts(),
    ["Avaliações pendentes ou em conflito entram na previsão depois de confirmadas."]);
  const elsewhere = await fixture.api(subject, null, {
    kind: "flashcard", id, action: "review", expectedVersion: 0, operationId: randomUUID(), data: { rating: "recalled" },
  });
  assert.equal(elsewhere.status, 200);
  await context.setOffline(false);
  await syncStatus(page, "Conflito que precisa de atenção");
  await summaryAgenda.getByText(/1 cartão com avaliação em conflito/).waitFor();
  const current = (await review(fixture, subject, id)).body.record;
  assert.equal(await agenda.locator("time").getAttribute("datetime"), new Date(current.data.dueAt).toISOString());
  assert.equal(await summaryAgenda.getByText("1 cartão com avaliação pendente.", { exact: true }).count(), 0);

  assert.equal((await fixture.api(subject, null, {
    kind: "flashcard", id, action: "review", expectedVersion: current.version, operationId: randomUUID(), data: { rating: "hard" },
  })).status, 200);
  const latest = (await review(fixture, subject, id)).body.record;
  await page.locator('#learning-sync-status [data-action="refresh-learning-sync"]').click();
  await agenda.locator(`time[datetime="${new Date(latest.data.dueAt).toISOString()}"]`).waitFor();
  assert.notEqual(latest.data.dueAt, current.data.dueAt);
  // #119: com a data confirmada pelo servidor, a previsão conta o cartão uma vez, no dia da agenda confirmada. A fonte é a
  // da agenda da sessão, logo acima, e a previsão não a repete.
  const forecastRows = forecast.getByRole("list", { name: "Revisões por dia" }).getByRole("listitem");
  await forecastRows.filter({ hasText: /: 1 cartão$/ }).waitFor();
  assert.equal(await forecastRows.count(), 1);
  assert.equal(await forecastRows.locator("time").getAttribute("datetime"), await page.evaluate((dueAt) => {
    const start = new Date(dueAt);
    start.setHours(0, 0, 0, 0);
    return start.toISOString();
  }, latest.data.dueAt));
  await summaryAgenda.getByRole("heading", { name: "Agenda confirmada", level: 2 }).waitFor();
  assert.doesNotMatch(await forecast.innerText(), /Fonte/);
  // #115: o painel inicial mostra o conflito como estado próprio, separado de pendência e de carregamento.
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  await page.locator(".flashcards-states").getByText("1 avaliação em conflito. Confira o painel de sincronização.", { exact: true }).waitFor();
  assert.equal(await page.locator(".flashcards-states").getByText(/pendente|Carregando/).count(), 0);
});

// #119 (P3 do PR #271 e FAIL do revisor Codex OP 1): a primeira leitura da agenda fica presa e depois responde 503 sem
// parar. A previsão sai de "Carregando…" assim que o estado vira indisponível (antes do relógio de 15 s do painel), diz
// que a agenda confirmada está indisponível e não conta nada, nem zero. Com a leitura confirmada e vazia, volta a contar.
// Nenhuma avaliação é criada: nenhum POST e nenhum registro no servidor.
test("#119: a previsão troca o carregamento pelo aviso de indisponibilidade sem contar nada", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-forecast-unavailable";
  const context = await fixture.context(subject);
  const page = await context.newPage();
  const posts = [];
  page.on("request", (request) => { if (request.method() === "POST") posts.push(new URL(request.url()).pathname); });
  const list = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "flashcard" && !url.searchParams.has("id");
  const held = Promise.withResolvers();
  let failing = true, failures = 0;
  await page.route(list, async (route) => {
    await held.promise;
    if (!failing) return route.continue();
    failures++;
    return route.fulfill({ status: 503, json: { error: "Indisponível no teste" } });
  });
  await page.goto(fixture.origin + "/" + flashRoute);
  await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
  await endSession(page);
  const forecast = page.locator(".flashcards-forecast");
  await forecast.getByText("Carregando a agenda confirmada…", { exact: true }).waitFor();
  held.resolve();
  await syncStatus(page, "Sincronização indisponível");
  await forecast.getByText("A agenda confirmada está indisponível agora. A previsão aparece quando ela for carregada.", { exact: true })
    .waitFor({ timeout: 5_000 });
  assert.ok(failures >= 1);
  assert.equal(await forecast.getByText(/Carregando|\d+\s+cart(ão|ões)|Ainda não há|Nenhuma revisão/u).count(), 0);
  assert.equal(await forecast.getByRole("list").count(), 0);
  assert.equal(await forecast.locator("[data-flashcard-forecast-scope]").innerText(), "Cartões novos ficam fora desta previsão.");
  failing = false;
  await page.locator('#learning-sync-status [data-action="refresh-learning-sync"]').click();
  await syncStatus(page, "Sincronizado");
  await forecast.getByText("Ainda não há revisões agendadas. Cartões novos ficam fora desta previsão.", { exact: true }).waitFor();
  assert.equal(await forecast.getByText(/indisponível|Carregando/).count(), 0);
  assert.deepEqual(posts, [], "nenhum POST: a sessão sem avaliação não cria revisão");
  assert.equal((await reviewCalls(fixture, subject)).length, 0);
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

// #113 (FC-4): prática antes do vencimento conserva a agenda e nunca envia comando de revisão.
const firstCard = buildFlashcards().cards[0];
const kindOf = (page) => page.locator("[data-flashcard-kind]").getAttribute("data-flashcard-kind");
const flashHome = (route) => `?biblioteca=${encodeURIComponent(`clf-c02/flashcards${route}`)}`;

async function practiceFirstCard(page, rating, { question = firstCard.question, kind = "practice" } = {}) {
  await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
  assert.equal(await page.locator("[data-flashcard-question]").innerText(), question);
  assert.equal(await kindOf(page), kind);
  await page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  assert.equal(await kindOf(page), kind);
  const delay = await page.locator("#flashcard-delay-0").innerText();
  assert.equal(/agenda inalterada/.test(delay), kind === "practice", delay);
  await rateCard(page, rating);
}

test("três práticas no mesmo dia, com recarga, não alteram a agenda nem enviam avaliação antecipada", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "practice-same-day";
  const { page } = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject, firstCard.question);
  assert.equal(await kindOf(page), "review");
  await rateCard(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await syncStatus(page, "Sincronizado");
  const confirmed = (await review(fixture, subject, id)).body.record;
  assert.equal(confirmed.version, 1);
  assert.equal((await reviewCalls(fixture, subject)).length, 1);

  for (const rating of ["recalled", "missed", "recalled"]) {
    await page.reload();
    await syncStatus(page, "Sincronizado");
    await openMode(page, "Explorar todos os cartões");
    await page.getByLabel("Buscar cartões", { exact: true }).fill(firstCard.question);
    await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
    assert.equal(await page.locator("#flashcard-kinds").getAttribute("data-flashcard-practice"), "1");
    await practiceFirstCard(page, rating);
    if (rating === "missed") await rateReentry(page, "recalled");
    await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
    await page.locator("[data-flashcard-practice-summary]").waitFor();
    assert.equal(await page.locator("[data-flashcard-next-review]").count(), 0, "Prática não promete horário de revisão.");
    assert.deepEqual((await review(fixture, subject, id)).body.record, confirmed);
    assert.equal((await reviewCalls(fixture, subject)).length, 1);
  }

  // Vencido, o mesmo cartão volta ao fluxo de revisão programada.
  await fixture.control({ advance: day + 60_000 });
  await page.reload();
  await syncStatus(page, "Sincronizado");
  assert.equal(await revealFirst(page, subject, firstCard.question), id);
  assert.equal(await kindOf(page), "review");
  await rateCard(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await syncStatus(page, "Sincronizado");
  const next = (await review(fixture, subject, id)).body.record;
  assert.equal(next.version, 2);
  assert.equal(next.data.count, 2);
  assert.equal((await reviewCalls(fixture, subject)).length, 2);
});

test("categoria, domínio, livre e relacionados distinguem revisão e prática sem avaliação antecipada", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "practice-modes";
  const { page } = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject, firstCard.question);
  await rateCard(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await syncStatus(page, "Sincronizado");
  const confirmed = (await review(fixture, subject, id)).body.record;

  const modes = {
    free: [flashHome(""), "Explorar todos os cartões", async () => {}],
    category: [flashHome(""), "Estudar por categoria", () => page.locator("#flashcard-category").selectOption(firstCard.category)],
    domain: [flashHome(""), "Estudar por domínio", () => page.locator("#flashcard-domain").selectOption(firstCard.domain)],
    related: [flashHome(`/relacionados/${firstCard.refs[0]}`), null, async () => {}],
  };
  for (const [mode, [route, button, choose]] of Object.entries(modes)) {
    await page.goto(fixture.origin + "/" + route);
    await syncStatus(page, "Sincronizado");
    if (button) await openMode(page, button);
    await choose();
    const split = page.locator("#flashcard-kinds");
    await split.waitFor();
    assert.ok(Number(await split.getAttribute("data-flashcard-practice")) >= 1, mode);
    assert.ok(Number(await split.getAttribute("data-flashcard-scheduled")) >= 0, mode);
    await practiceFirstCard(page, "missed");
    await endSession(page);
    assert.deepEqual((await review(fixture, subject, id)).body.record, confirmed, mode);
    assert.equal((await reviewCalls(fixture, subject)).length, 1, mode);
  }
});

test("prática com agenda não carregada ou avaliação pendente não gera operação ao reconectar", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "practice-unknown-pending";
  const context = await fixture.context(subject, {}, { timezoneId: "UTC" });
  const page = await context.newPage();
  const held = await holdFlashcardList(page);
  try {
    await Promise.all([held.request, page.goto(fixture.origin + "/" + flashRoute)]);
    // Sem leitura inicial da agenda, a ausência de registro não significa cartão novo.
    await openMode(page, "Explorar todos os cartões");
    await page.getByLabel("Buscar cartões", { exact: true }).fill(firstCard.question);
    await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
    await practiceFirstCard(page, "recalled");
    await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  } finally { held.release(); }
  await syncStatus(page, "Sincronizado");
  assert.equal((await reviewCalls(fixture, subject)).length, 0);

  // Com a agenda carregada, o mesmo cartão sem histórico volta a ser revisão. Offline, a avaliação fica pendente.
  await page.reload();
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject, firstCard.question);
  assert.equal(await kindOf(page), "review");
  await context.setOffline(true);
  await rateCard(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();

  // Com a avaliação pendente, uma nova apresentação é prática e não cria uma segunda operação.
  await page.getByRole("button", { name: "Continuar estudando", exact: true }).click();
  await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
  assert.equal(await page.locator("#flashcard-kinds").getAttribute("data-flashcard-practice"), "1");
  await practiceFirstCard(page, "missed");
  await rateReentry(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await context.setOffline(false);
  await syncStatus(page, "Sincronizado");
  await waitFor(async () => (await review(fixture, subject, id)).status === 200, "A avaliação pendente deve chegar ao servidor.");
  const record = (await review(fixture, subject, id)).body.record;
  assert.equal(record.version, 1);
  assert.equal(record.data.rating, "recalled");
  assert.equal((await reviewCalls(fixture, subject)).length, 1);
});

test("reaprender depois do vencimento conserva a única revisão, liberando a primeira passagem de outra sessão no mesmo dia", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ advance: midday - Date.now() });
  const subject = "relearning-same-day";
  const { page } = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  await syncStatus(page, "Sincronizado");
  const id = await revealFirst(page, subject, firstCard.question);
  assert.equal(await kindOf(page), "review");
  await rateCard(page, "missed");
  const initial = await waitFor(async () => (await review(fixture, subject, id)).body.record);
  assert.equal(initial.version, 1);
  assert.deepEqual([initial.data.rating, initial.data.stage, initial.data.count], ["missed", -1, 1]);
  assert.equal(initial.data.dueAt - initial.data.reviewedAt, 10 * minute);

  const early = await fixture.open(subject, flashRoute, {}, { timezoneId: "UTC" });
  await syncStatus(early.page, "Sincronizado");
  assert.equal(await revealFirst(early.page, subject, firstCard.question), id);
  assert.equal(await kindOf(early.page), "practice");

  await fixture.control({ advance: 11 * minute });
  await page.reload();
  await syncStatus(page, "Sincronizado");
  await page.getByRole("button", { name: "Retomar sessão", exact: true }).click();
  await rateReentry(page, "hard");
  await rateReentry(page, "recalled", 2);
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await page.getByText(/1 cartão com primeira avaliação.*1 revisão programada/).waitFor();
  await page.getByText(/^2 reapresentações em prática/).waitFor();

  await early.page.reload();
  await syncStatus(early.page, "Sincronizado");
  await early.page.getByRole("button", { name: "Retomar sessão", exact: true }).click();
  assert.equal(await kindOf(early.page), "practice", "a primeira visita anunciada antes do prazo permanece prática");
  await early.page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  await rateCard(early.page, "recalled");
  await early.page.getByText(/^1 cartão em prática/).waitFor();

  assert.deepEqual((await review(fixture, subject, id)).body.record, initial);
  assert.equal((await reviewCalls(fixture, subject)).length, 1);

  await page.getByRole("button", { name: "Continuar estudando", exact: true }).click();
  assert.equal(await revealFirst(page, subject, firstCard.question), id);
  assert.equal(await kindOf(page), "review");
  await rateCard(page, "recalled");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  const updated = await waitFor(async () => {
    const { body } = await review(fixture, subject, id);
    return body.record?.version === 2 && body.record;
  });
  assert.deepEqual([updated.data.rating, updated.data.stage, updated.data.count], ["recalled", 0, 2]);
  assert.equal(new Date(updated.data.reviewedAt).toISOString().slice(0, 10), new Date(initial.data.reviewedAt).toISOString().slice(0, 10));
  assert.equal((await reviewCalls(fixture, subject)).length, 2);
});

// QA-115-02 e QA-115-03 (parecer da Codex OP 1 sobre o PR #137): estados e meta acompanham a rede e a carga remota.
test("QA-115-02: o painel mostra e retira o aviso sem conexão na transição de rede, sem navegar", async (t) => {
  const fixture = await learningFixture(t);
  const { page, context } = await fixture.open("flash-network-owner", flashRoute);
  await syncStatus(page, "Sincronizado");
  const states = page.locator(".flashcards-states");
  assert.equal(await states.count(), 0);
  await context.setOffline(true);
  await states.getByText("Sem conexão. Novas avaliações ficam pendentes e são confirmadas quando a conexão voltar.", { exact: true }).waitFor();
  await context.setOffline(false);
  await syncStatus(page, "Sincronizado");
  await states.waitFor({ state: "detached" });
});

test("QA-115-03: a meta remota substitui o carregamento quando o tipo journey chega, sem afirmar ausência antes", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-goal-owner";
  const value = { flashcardsPerDay: 7, contentsPerWeek: null, examsPerWeek: null, examDate: null };
  assert.equal((await fixture.api(subject, null, { kind: "journey", id: "study-goals", action: "set", expectedVersion: 0,
    operationId: randomUUID(), data: { schemaVersion: 1, category: "goal", value } })).status, 200);
  const ctx = await fixture.context(subject);
  const held = Promise.withResolvers();
  await ctx.route((url) => url.searchParams.get("kind") === "journey", async (route) => { await held.promise; await route.continue(); });
  const page = await ctx.newPage();
  await page.goto(fixture.origin + "/" + flashRoute);
  const goal = page.locator(".flashcards-goal");
  await goal.getByText("Carregando a meta de Minha jornada…", { exact: true }).waitFor();
  assert.equal(await page.getByText(/Sem meta diária/).count(), 0);
  held.resolve();
  await goal.getByText("Meta de hoje em Minha jornada: 0 de 7 cartões.", { exact: true }).waitFor();
});

// #119 fase 2 · Com sincronização, os estados por domínio vêm só da agenda confirmada. Antes da primeira leitura não há
// número de estado (nem zero): primeiro "Carregando…", depois a indisponibilidade quando a leitura falha. Com a leitura
// confirmada e vazia, o zero aparece. Uma revisão confirmada passa a "agendado" no domínio do próprio cartão; uma
// avaliação pendente fica fora dos números até ser confirmada. Não abre o resumo de conflitos.
test("#119: estados por domínio só com a agenda confirmada, sem zero antes da leitura e sem a pendência", async (t) => {
  const { flashCardKey } = await import("../frontend/aws-flashcards.js");
  const deckCards = buildFlashcards().cards.filter((card) => card.certification === certification);
  const byKey = new Map(deckCards.map((card) => [flashCardKey(card), card]));
  const fixture = await learningFixture(t);
  const subject = "flash-states-119";
  const context = await fixture.context(subject, {}, { viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const list = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "flashcard" && !url.searchParams.has("id");
  const held = Promise.withResolvers();
  let failing = true;
  await page.route(list, async (route) => {
    await held.promise;
    return failing ? route.fulfill({ status: 503, json: { error: "Indisponível no teste" } }) : route.continue();
  });
  await page.goto(fixture.origin + "/" + flashRoute);
  const metricsBlock = page.locator(".flashcards-metrics");
  await metricsBlock.locator("summary").click();
  const values = () => page.locator(".flashcards-overview dl > div, .flashcards-metrics dl > div").evaluateAll((items) =>
    Object.fromEntries(items.map((item) => [item.querySelector("dt").textContent, Number(item.querySelector("dd").textContent)])));
  const unread = page.locator(".flashcards-overview [data-flashcard-states-unread]");
  const upcoming = page.locator(".flashcards-next");
  const notices = page.getByRole("region", { name: "Sincronização dos Flashcards", exact: true });
  const confirmedAgenda = page.getByRole("region", { name: "Agenda confirmada", exact: true });
  await unread.getByText("Carregando a agenda confirmada…", { exact: true }).waitFor();
  assert.equal(await confirmedAgenda.count(), 0);
  assert.equal(await upcoming.locator("time").count(), 0);
  assert.deepEqual(Object.keys(await values()), ["Cartões no catálogo"], "nenhum estado nem Revisados hoje antes da leitura");
  assert.equal(await metricsBlock.getByRole("list", { name: "Por domínio" }).count(), 0);
  held.resolve();
  await syncStatus(page, "Sincronização indisponível");
  await unread.getByText("A agenda confirmada está indisponível agora. Os números aparecem quando ela for carregada.", { exact: true })
    .waitFor({ timeout: 5_000 });
  assert.deepEqual(Object.keys(await values()), ["Cartões no catálogo"]);
  assert.equal(await confirmedAgenda.count(), 0);
  assert.equal(await upcoming.locator("time").count(), 0);

  failing = false;
  await page.locator('#learning-sync-status [data-action="refresh-learning-sync"]').click();
  await syncStatus(page, "Sincronizado");
  await unread.waitFor({ state: "detached" });
  await notices.waitFor({ state: "detached" });
  assert.equal(await confirmedAgenda.count(), 0);
  assert.equal(await metricsBlock.evaluate((node) => node.open), true, "a atualização não fecha o bloco aberto");
  assert.deepEqual(await values(), {
    "Cartões no catálogo": deckCards.length, "Sem avaliação confirmada": deckCards.length, "Revisões disponíveis": 0, "Revisões futuras": 0, "Revisados hoje": 0,
  }, "zero confirmado só depois da leitura");
  assert.match(await metricsBlock.locator("[data-flashcard-states-note]").innerText(), /Fonte: agenda confirmada\.$/u);

  // Uma revisão confirmada: o cartão sai de "novo" e vai para "agendado" no domínio dele.
  const reviewed = byKey.get(await revealFirst(page, subject));
  await page.locator('[data-flashcard-rating="recalled"]').click();
  await endSession(page);
  await syncStatus(page, "Sincronizado");
  assert.equal((await review(fixture, subject, flashCardKey(reviewed))).status, 200);
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  await confirmedAgenda.locator("time").waitFor();
  await metricsBlock.locator("summary").waitFor();
  if (!(await metricsBlock.evaluate((node) => node.open))) await metricsBlock.locator("summary").click();
  await metricsBlock.getByRole("list", { name: "Por domínio" }).waitFor();
  const confirmed = { "Cartões no catálogo": deckCards.length, "Sem avaliação confirmada": deckCards.length - 1,
    "Revisões disponíveis": 0, "Revisões futuras": 1, "Revisados hoje": 1 };
  assert.deepEqual(await values(), confirmed);
  const domainLine = metricsBlock.locator(`[data-flashcard-domain="${reviewed.domain}"]`);
  assert.match(await domainLine.innerText(), / · 0\u00a0disponíveis · 1\u00a0agendado$/u);

  // Uma avaliação pendente (sem conexão) não entra nos números; a nota diz que ela entra depois de confirmada.
  await context.setOffline(true);
  const pending = await revealFirst(page, subject);
  assert.notEqual(pending, flashCardKey(reviewed));
  await page.locator('[data-flashcard-rating="missed"]').click();
  await endSession(page);
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  await metricsBlock.locator("summary").waitFor();
  if (!(await metricsBlock.evaluate((node) => node.open))) await metricsBlock.locator("summary").click();
  await metricsBlock.locator("[data-flashcard-states-pending]").waitFor();
  assert.equal(await metricsBlock.locator("[data-flashcard-states-pending]").innerText(),
    "Avaliações pendentes ou em conflito entram nestes números depois de confirmadas.");
  assert.deepEqual(await values(), confirmed, "a pendência fica fora dos estados confirmados e de Revisados hoje");
  assert.equal((await review(fixture, subject, pending)).status, 404);
  assert.equal(await metricsBlock.locator('[role="status"]').count(), 0, "o aviso de conexão fica no painel de estados, não aqui");
});

// Evidência opcional (mesma variável da suíte dos Flashcards): captura da tela, sem dados reais.
async function capture(page, name) {
  const evidence = process.env.AWS_FLASHCARDS_EVIDENCE;
  if (!evidence) return;
  const { mkdir } = await import("node:fs/promises");
  const { join } = await import("node:path");
  await mkdir(evidence, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".flashcards-metrics").evaluate((node) => node.scrollIntoView({ block: "start" }));
  await page.screenshot({ path: join(evidence, name + ".png"), animations: "disabled" });
}

// #119 · P2-1 da revisão do #312: "Revisados hoje" segue a regra do bloco. Uma revisão de hoje confirmada em outro
// aparelho não vira "0" enquanto a agenda carrega nem quando a leitura falha: não há número até a leitura. Depois dela,
// 1; uma segunda avaliação sem conexão fica pendente e o número continua 1; confirmada, passa a 2.
test("#119: Revisados hoje só conta revisões confirmadas, sem número antes da leitura", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "flash-today-119";
  const other = await fixture.open(subject, flashRoute, {}, { viewport: { width: 1280, height: 900 } });
  await syncStatus(other.page, "Sincronizado");
  const first = await revealFirst(other.page, subject);
  await rateCard(other.page, "recalled");
  await endSession(other.page);
  await syncStatus(other.page, "Sincronizado");
  assert.equal((await review(fixture, subject, first)).status, 200);
  await other.context.close();

  const context = await fixture.context(subject, {}, { viewport: { width: 320, height: 800 } });
  const page = await context.newPage();
  const list = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "flashcard" && !url.searchParams.has("id");
  const held = Promise.withResolvers();
  let failing = true;
  await page.route(list, async (route) => {
    await held.promise;
    return failing ? route.fulfill({ status: 503, json: { error: "Indisponível no teste" } }) : route.continue();
  });
  await page.goto(fixture.origin + "/" + flashRoute);
  const metricsBlock = page.locator(".flashcards-metrics");
  await metricsBlock.locator("summary").click();
  const labels = () => page.locator(".flashcards-overview dt, .flashcards-metrics dt").allInnerTexts();
  const today = () => metricsBlock.locator("dl > div").filter({ has: page.getByText("Revisados hoje", { exact: true }) })
    .locator("dd").innerText();
  const unread = page.locator(".flashcards-overview [data-flashcard-states-unread]");
  await unread.getByText("Carregando a agenda confirmada…", { exact: true }).waitFor();
  await capture(page, "119-revisados-hoje-carregando-320");
  assert.deepEqual(await labels(), ["Cartões no catálogo"], "carregando: sem Revisados hoje");
  held.resolve();
  await syncStatus(page, "Sincronização indisponível");
  await unread.getByText("A agenda confirmada está indisponível agora. Os números aparecem quando ela for carregada.", { exact: true })
    .waitFor({ timeout: 5_000 });
  await capture(page, "119-revisados-hoje-indisponivel-320");
  assert.deepEqual(await labels(), ["Cartões no catálogo"], "indisponível: sem Revisados hoje");

  failing = false;
  await page.locator('#learning-sync-status [data-action="refresh-learning-sync"]').click();
  await syncStatus(page, "Sincronizado");
  await unread.waitFor({ state: "detached" });
  assert.equal(await today(), "1", "a revisão confirmada em outro aparelho conta depois da leitura");
  await capture(page, "119-revisados-hoje-confirmada-320");

  await context.setOffline(true);
  const second = await revealFirst(page, subject);
  assert.notEqual(second, first);
  await rateCard(page, "recalled");
  await endSession(page);
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  await metricsBlock.locator("summary").waitFor();
  if (!(await metricsBlock.evaluate((node) => node.open))) await metricsBlock.locator("summary").click();
  await metricsBlock.locator("[data-flashcard-states-pending]").waitFor();
  await capture(page, "119-revisados-hoje-pendente-320");
  assert.equal(await today(), "1", "a avaliação pendente não conta antes de confirmada");
  assert.equal((await review(fixture, subject, second)).status, 404);

  await context.setOffline(false);
  await syncStatus(page, "Sincronizado");
  await metricsBlock.locator("[data-flashcard-states-pending]").waitFor({ state: "detached", timeout: 10_000 });
  assert.equal((await review(fixture, subject, second)).status, 200);
  await waitFor(async () => (await today()) === "2");
  assert.equal(await today(), "2", "confirmada, a segunda avaliação passa a contar");
  await capture(page, "119-revisados-hoje-duas-confirmadas-320");
});
