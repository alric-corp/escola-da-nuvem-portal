import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { day, flashCardKey, flashReviewDelay, flashReviewStage, flashSessionSchema, minute, recallLabels } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { learningFixture } from "./fixtures/learning-browser.mjs";

// #116 (FC-2) · Modo foco e avaliações acessíveis: estados da sessão, alvos móveis, prazos da regra vigente,
// toque duplo, recarga, conclusão e o modo foco compacto. Os dados são sintéticos; o agendador e a persistência não mudam.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/flashcards-foco/";
const learner = { userId: "conta-teste-foco-116", email: "foco.116@example.test", roles: ["student"] };
const prefix = flashStoragePrefix(learner.userId, "clf-c02");
const evidence = process.env.AWS_FLASHCARDS_EVIDENCE;
const mime = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});

let browser, origin, deck;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  deck = JSON.parse(await readFile(path.join(dist, "data/aws-flashcards/deck.json"), "utf8"));
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const profiles = {
  "1440-claro": { width: 1440, height: 1000, colorScheme: "light" },
  "390-claro": { width: 390, height: 844, colorScheme: "light", touch: true },
  "390-escuro": { width: 390, height: 844, colorScheme: "dark", touch: true },
  "320-escuro-200": { width: 320, height: 844, colorScheme: "dark", zoom: 2, touch: true },
  "320-claro-200": { width: 320, height: 844, colorScheme: "light", zoom: 2, touch: true },
};
const libraryUrl = () => origin + release + "?" + new URLSearchParams({ biblioteca: "clf-c02/flashcards" });
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const prompt = (page) => page.locator("[data-flashcard-question]");
const answer = (page) => page.locator("[data-flashcard-answer]");
const ratings = (page) => page.locator("[data-flashcard-rating]");
const reveal = (page) => button(page, "Revelar resposta");
const sessionState = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), prefix + ".session");
const records = (page) => page.evaluate((scope) => Object.fromEntries(Object.entries(localStorage)
  .filter(([key]) => key.startsWith(scope + ".") && !key.endsWith(".session"))
  .map(([key, value]) => [key.slice(scope.length + 1), JSON.parse(value)])), prefix);

async function open(t, { width, height, colorScheme, zoom = 1, touch = false, reducedMotion = "no-preference" }) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, reducedMotion, hasTouch: touch });
  const errors = [], external = [];
  context.on("page", (tab) => tab.on("pageerror", (error) => errors.push(error.message)));
  const page = await context.newPage();
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript(() => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "flashcards-foco", expires: Date.now() + 86400000 }));
    }
  });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
  });
  return page;
}

async function capture(name, page) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
}

async function startDaily(page) {
  await page.goto(libraryUrl());
  await button(page, /^Começar (revisão|prática)$/).click();
  await prompt(page).waitFor();
}

// Busca o cartão no estudo livre; a sessão pode ter outros cartões antes dele.
async function startWith(page, card) {
  await page.goto(libraryUrl());
  const modes = page.locator(".flashcards-modes");
  if (!(await modes.evaluate((node) => node.open))) await modes.locator("summary").click();
  await button(page, /^Explorar todos os cartões/).click();
  await page.getByLabel("Buscar cartões", { exact: true }).fill(card.question);
  await button(page, /^Começar (revisão|prática)$/).click();
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), card.question);
}

async function rate(page, label) {
  await reveal(page).click();
  await answer(page).waitFor();
  await button(page, label).click();
  await answer(page).waitFor({ state: "detached" });
}

// Rolagem lateral e texto fora da caixa em todos os blocos; palavras partidas só nos controles e estados da sessão.
// O texto canônico dos cartões (pergunta, resposta e explicação) segue a revisão editorial da #118.
const chrome = ".flash-session-header, .flashcards-notice, .flashcard-kind, .flashcard-ratings, .flashcards-actions";
function layout(chrome) {
  const box = (node) => { const { x, y, width, height } = node.getBoundingClientRect(); return { x, y, width, height }; };
  // Texto só para tecnologias assistivas (caixa de 1 px, como o título no modo foco) não ocupa a tela.
  const assistive = (element) => element.closest("h1") && element.closest("h1").getBoundingClientRect().width <= 1;
  const broken = [], outside = [];
  for (const node of document.querySelectorAll(chrome + ", .flashcard-topic, [data-flashcard-question], #flashcard-response, .flashcard-answer > p")) {
    const bounds = node.getBoundingClientRect();
    const session = node.matches(chrome);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (text.parentElement.closest(".flashcard-hyphenate") || assistive(text.parentElement)) continue;
      for (const match of text.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
        const range = new Range();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        const rects = [...range.getClientRects()];
        if (session && new Set(rects.map(({ top }) => Math.round(top))).size > 1) broken.push(match[0]);
        if (rects.some(({ left, right }) => left < bounds.left - 1 || right > bounds.right + 1)) outside.push(match[0]);
      }
    }
  }
  const fieldset = document.querySelector(".flashcard-ratings");
  return {
    root: parseFloat(getComputedStyle(document.documentElement).fontSize),
    overflow: document.documentElement.scrollWidth - innerWidth,
    ratings: fieldset ? box(fieldset) : null,
    buttons: [...document.querySelectorAll("[data-flashcard-rating]")].map((node) => ({
      ...box(node), label: parseFloat(getComputedStyle(node.firstElementChild).fontSize),
    })),
    broken, outside,
  };
}

test("#116: pergunta e resposta em estados distintos e as três avaliações só depois de revelar, com nomes, atalhos e critérios", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await startDaily(page);
  assert.equal(await answer(page).count(), 0);
  assert.equal(await ratings(page).count(), 0);
  assert.equal(await reveal(page).getAttribute("aria-keyshortcuts"), "Space");
  assert.equal(await prompt(page).evaluate((node) => node === document.activeElement), true);
  // Atalhos 1–3 não avaliam antes da revelação.
  for (const key of ["1", "2", "3"]) await page.keyboard.press(key);
  assert.equal(await answer(page).count(), 0);
  assert.deepEqual((await sessionState(page)).outcomes, []);

  await page.keyboard.press("Space");
  await answer(page).waitFor();
  assert.equal(await page.locator("#flashcard-response").evaluate((node) => node === document.activeElement), true);
  assert.equal(await page.locator(".flashcard-references").evaluate((node) => node.open), false, "fontes recolhidas");
  assert.equal(await reveal(page).count(), 0);
  const expected = Object.entries(recallLabels);
  assert.deepEqual(await ratings(page).evaluateAll((nodes) => nodes.map((node) => node.dataset.flashcardRating)), expected.map(([id]) => id));
  for (const [index, [id, label]] of expected.entries()) {
    const control = page.locator(`#flashcard-rate-${id}`);
    assert.equal(await control.getAttribute("aria-keyshortcuts"), String(index + 1));
    await button(page, label).waitFor();
    const description = await control.evaluate((node) => node.getAttribute("aria-describedby").split(" ")
      .map((idref) => document.getElementById(idref).textContent.trim()).join(" "));
    assert.match(description, /\S+.*Em \d+ (minutos?|horas?|dias?)/, id);
  }
  await page.keyboard.press("2");
  await answer(page).waitFor({ state: "detached" });
  assert.deepEqual((await sessionState(page)).outcomes, ["hard"]);
});

test("#116: o anúncio é atualizado após o foco e lê a pergunta, a revelação e a data realmente gravada", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.addInitScript(() => {
    // Observa o DOM antes dos repaints: um status inserido já preenchido
    // não anunciou a informação no reteste com Orca e Firefox.
    window.flashcardAnnouncements = [];
    const selector = "[data-flashcard-announcement]";
    new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.target.matches?.(selector)) {
          window.flashcardAnnouncements.push({ kind: "update", text: change.target.textContent, focus: document.activeElement.id });
          continue;
        }
        for (const node of change.addedNodes) {
          const status = node.matches?.(selector) ? node : node.querySelector?.(selector);
          if (status) window.flashcardAnnouncements.push({ kind: "mount", text: status.textContent });
        }
      }
    }).observe(document, { subtree: true, childList: true });
  });
  const status = page.locator("[data-flashcard-announcement]");
  const nextAnnouncement = async expected => {
    await page.waitForFunction(text => document.querySelector("[data-flashcard-announcement]")?.textContent === text, expected, { timeout: 6000 });
    return status.textContent();
  };

  await startDaily(page);
  const firstQuestion = await prompt(page).innerText();
  assert.equal(await nextAnnouncement(firstQuestion), firstQuestion);
  assert.equal(await status.getAttribute("role"), "status");
  assert.equal(await status.getAttribute("aria-live"), "polite");
  assert.equal(await status.getAttribute("aria-atomic"), "true");

  await page.keyboard.press("Space");
  const response = await page.locator("#flashcard-response").textContent();
  assert.equal(await nextAnnouncement("Resposta: " + response), "Resposta: " + response);
  await page.keyboard.press("2");
  await answer(page).waitFor({ state: "detached" });
  const notice = page.locator(".flashcards-notice");
  const noticeText = await notice.textContent();
  const nextQuestion = await prompt(page).innerText();
  const first = deck.cards.find(({ question }) => question === firstQuestion);
  const record = (await records(page))[flashCardKey(first)];
  assert.equal(await notice.locator("time").getAttribute("datetime"), new Date(record.dueAt).toISOString());
  assert.equal(await nextAnnouncement(noticeText + " " + nextQuestion), noticeText + " " + nextQuestion);
  assert.deepEqual(await page.evaluate(() => window.flashcardAnnouncements), [
    { kind: "mount", text: "" },
    { kind: "update", text: firstQuestion, focus: "flashcard-question" },
    { kind: "update", text: "Resposta: " + response, focus: "flashcard-response" },
    { kind: "update", text: noticeText + " " + nextQuestion, focus: "flashcard-question" },
  ]);
  assert.equal(await status.count(), 1);

  await button(page, "Pausar sessão").click();
  await status.waitFor({ state: "detached" });
  await button(page, "Retomar sessão").click();
  assert.equal(await nextAnnouncement(nextQuestion), nextQuestion, "ao retomar só fala a pergunta atual");
});

for (const [summary, conflict] of [[false, false], [true, false], [true, true]]) {
  const result = conflict ? "o conflito e a data do servidor" : "a data confirmada";
  test(`#116: a reconexão anuncia ${result} ${summary ? "no resumo" : "na sessão"} sem mover o foco`, async (t) => {
    const fixture = await learningFixture(t);
    const subject = summary ? "flash-announcement-summary" : "flash-announcement-study";
    const { page, context } = await fixture.open(subject, "?biblioteca=clf-c02%2Fflashcards", {}, { timezoneId: "UTC" });
    await page.locator('#learning-sync-status [role="status"]').filter({ hasText: "Sincronizado" }).waitFor();
    if (summary) {
      await page.locator(".flashcards-modes summary").click();
      await button(page, /^Explorar todos os cartões/).click();
      await page.getByLabel("Buscar cartões", { exact: true }).fill(deck.cards[0].question);
      await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
    }
    await button(page, "Começar revisão").click();
    const storeKey = flashStoragePrefix(subject, "clf-c02") + ".session";
    const id = await page.evaluate(key => JSON.parse(sessionStorage.getItem(key)).queue[0], storeKey);
    await reveal(page).click();
    await context.setOffline(true);
    await page.keyboard.press("2");
    const destination = summary ? "#flashcard-session-summary" : "[data-flashcard-question]";
    const status = page.locator("[data-flashcard-announcement]");
    await status.filter({ hasText: summary ? /Aguardando a confirmação/ : /Avaliação pendente/ }).waitFor({ timeout: 6000 });
    assert.doesNotMatch(await status.textContent(), /revisão (confirmada para|em)/);
    assert.equal((await fixture.api(subject, { kind: "flashcard", id })).status, 404);
    const focusedId = () => page.evaluate(() => document.activeElement.id);
    assert.equal(await focusedId(), await page.locator(destination).getAttribute("id"));
    await page.evaluate(() => {
      window.originalSyncAnnouncement = document.querySelector("[data-flashcard-announcement]");
      window.syncAnnouncements = [];
      window.syncAnnouncementFocus = [];
      document.addEventListener("focusin", ({ target }) => window.syncAnnouncementFocus.push(target.id));
      new MutationObserver(changes => {
        for (const { target } of changes) {
          if (target.matches?.("[data-flashcard-announcement]")) window.syncAnnouncements.push(target.textContent);
        }
      }).observe(document, { subtree: true, childList: true });
    });

    if (conflict) {
      const otherDevice = await fixture.api(subject, null, {
        kind: "flashcard", id, action: "review", expectedVersion: 0, operationId: randomUUID(), data: { rating: "recalled" },
      });
      assert.equal(otherDevice.status, 200);
    }
    await context.setOffline(false);
    const visibleTime = page.locator(summary ? "[data-flashcard-next-review] time" : ".flashcards-notice time");
    await visibleTime.waitFor({ timeout: 10_000 });
    const remote = await fixture.api(subject, { kind: "flashcard", id });
    assert.equal(remote.status, 200);
    assert.equal(await visibleTime.getAttribute("datetime"), new Date(remote.body.record.data.dueAt).toISOString());
    const date = await visibleTime.textContent();
    const expectedSync = conflict ? "Conflito que precisa de atenção" : "Sincronizado";
    await page.locator('#learning-sync-status [role="status"]').filter({ hasText: expectedSync }).waitFor();
    const expectedAnnouncement = conflict ? "cartão com avaliação em conflito" : date;
    await page.waitForFunction(value => window.syncAnnouncements.some(message => message.includes(value)), expectedAnnouncement, { timeout: 6000 });
    const announcements = await page.evaluate(value => window.syncAnnouncements.filter(message => message.includes(value)), date);
    assert.equal(announcements.length, 1);
    const [message] = announcements;
    if (conflict) assert.match(message, /cartão com avaliação em conflito/);
    assert.doesNotMatch(message, /Avaliação pendente|Aguardando a confirmação/i);
    assert.equal(await status.evaluate(node => node === window.originalSyncAnnouncement), true, "a região sobrevive à sincronização");
    assert.equal(await status.textContent(), message);
    const target = await page.locator(destination).getAttribute("id");
    assert.equal(await focusedId(), target);
    assert.ok((await page.evaluate(() => window.syncAnnouncementFocus)).every(id => id === target), "foco não saltou para outro controle");
  });
}

test("#116: três avaliações em coluna, alvos de 56 px, fonte sem redução e palavras inteiras de 390 px a 320 px com texto a 200%", async (t) => {
  const desk = await open(t, profiles["1440-claro"]);
  await startDaily(desk);
  await reveal(desk).click();
  const wide = await desk.evaluate(layout, chrome);
  assert.equal(new Set(wide.buttons.map(({ y }) => Math.round(y))).size, 1, "linha única a 1440 px");

  for (const name of ["390-claro", "390-escuro", "320-escuro-200", "320-claro-200"]) {
    const page = await open(t, profiles[name]);
    await startDaily(page);
    const question = await page.evaluate(layout, chrome);
    assert.equal(question.root, profiles[name].zoom === 2 ? 32 : 16, name);
    assert.equal(question.overflow, 0, name);
    assert.deepEqual([question.broken, question.outside], [[], []], name);
    await capture(`116-${name}-pergunta`, page);
    await reveal(page).tap();
    await answer(page).waitFor();
    const result = await page.evaluate(layout, chrome);
    assert.equal(result.overflow, 0, name);
    assert.deepEqual([result.broken, result.outside], [[], []], name);
    const [first] = result.buttons;
    for (const [index, control] of result.buttons.entries()) {
      assert.ok(control.height >= 56, `${name}: alvo ${index} com ${control.height} px`);
      assert.ok(Math.abs(control.x - first.x) <= 1 && control.width >= result.ratings.width - 2, `${name}: coluna`);
      if (index) assert.ok(control.y >= result.buttons[index - 1].y + result.buttons[index - 1].height, `${name}: ordem`);
      // Sem redução: o rótulo mantém, em rem, pelo menos o tamanho que tem na tela larga.
      assert.ok(control.label / result.root >= wide.buttons[0].label / wide.root - 0.001, `${name}: fonte do rótulo`);
    }
    // Foco visível ao chegar às avaliações pelo teclado.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => {
      const node = document.activeElement, style = getComputedStyle(node);
      const { left, top, width, bottom } = node.getBoundingClientRect();
      const y = (Math.max(top, 0) + Math.min(bottom, innerHeight)) / 2;
      const hit = document.elementFromPoint(left + width / 2, y);
      return {
        rating: node.dataset.flashcardRating, visible: node.matches(":focus-visible"),
        outline: style.outlineStyle, width: parseFloat(style.outlineWidth),
        reachable: y > 0 && y < innerHeight && node.contains(hit),
      };
    });
    assert.deepEqual([focus.rating, focus.visible, focus.reachable], ["missed", true, true], name);
    assert.ok(focus.outline !== "none" && focus.width >= 2, `${name}: contorno de foco ${focus.outline} ${focus.width}`);
    await page.locator(".flashcard-ratings").evaluate((node) => node.scrollIntoView({ block: "start" }));
    await capture(`116-${name}-avaliacoes`, page);
  }
});

test("#116: prazos mostrados seguem a regra vigente, a data confirmada é a gravada e prática ou reaprendizagem não mostram prazo", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await startDaily(page);
  const firstQuestion = await prompt(page).innerText();
  const first = deck.cards.find(({ question }) => question === firstQuestion);
  await reveal(page).click();
  const delays = { missed: 10 * minute, hard: day / 2, recalled: day };
  for (const [id, delay] of Object.entries(delays)) assert.equal(flashReviewDelay(flashReviewStage(null, id), id), delay, id);
  assert.deepEqual(await page.locator(".flashcard-rate small").allInnerTexts(), ["Em 10 minutos", "Em 12 horas", "Em 1 dia"]);
  await button(page, "Lembrei com esforço").click();
  await answer(page).waitFor({ state: "detached" });
  const record = (await records(page))[flashCardKey(first)];
  assert.equal(record.rating, "hard");
  assert.equal(record.dueAt - record.reviewedAt, day / 2);
  const notice = page.locator(".flashcards-notice");
  assert.match(await notice.innerText(), /^Cartão anterior: Próxima revisão programada para .+ \(horário deste dispositivo\)\.$/);
  assert.equal(await notice.locator("time").getAttribute("datetime"), new Date(record.dueAt).toISOString());

  // "Não lembrei" devolve o cartão na mesma sessão como reaprendizagem, sem prazo novo.
  await rate(page, "Não lembrei");
  let relearning = page.locator('[data-flashcard-relearning="1"]');
  for (let guard = 0; guard < 8 && !(await relearning.count()); guard++) await rate(page, "Lembrei");
  assert.equal(await relearning.getAttribute("data-flashcard-kind"), "practice");
  assert.equal(await page.locator(".flashcard-kind").innerText(), "Tente lembrar de novo antes de revelar. A agenda do cartão fica como está.");
  await reveal(page).click();
  assert.deepEqual(await page.locator(".flashcard-rate small").allInnerTexts(), Array(3).fill("Prática: agenda inalterada"));
  await button(page, "Encerrar sessão").click();
  await page.getByRole("heading", { level: 1, name: /^Sessão (encerrada|concluída)$/ }).waitFor();

  // Um cartão ainda não vencido entra como prática e não muda a agenda gravada.
  const before = await records(page);
  await startWith(page, first);
  assert.equal(await page.locator(".flashcard-kind").innerText(), "Prática: não altera a agenda deste cartão.");
  await reveal(page).click();
  assert.deepEqual(await page.locator(".flashcard-rate small").allInnerTexts(), Array(3).fill("Prática: agenda inalterada"));
  await button(page, "Lembrei").click();
  await page.getByRole("heading", { level: 1, name: /^Sessão (encerrada|concluída)$/ }).waitFor();
  assert.deepEqual(await records(page), before);
});

test("#116: toque duplo, clique duplo, tecla repetida e toque durante a gravação registram uma única avaliação", async (t) => {
  for (const name of ["390-claro", "320-escuro-200"]) {
    const page = await open(t, profiles[name]);
    await startDaily(page);
    for (const [index, rating] of ["recalled", "hard"].entries()) {
      await reveal(page).tap();
      await answer(page).waitFor();
      const target = page.locator(`[data-flashcard-rating="${rating}"]`);
      await target.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await target.boundingBox();
      await page.touchscreen.tap(x + width / 2, y + height / 2);
      await page.touchscreen.tap(x + width / 2, y + height / 2);
      await page.waitForTimeout(150);
      assert.equal((await sessionState(page)).outcomes.length, index + 1, `${name} ${rating}`);
      assert.equal(await answer(page).count(), 0, `${name}: o segundo toque não revela o cartão seguinte`);
      // O toque intencional do próximo item vem depois da janela do par anterior.
      await page.waitForTimeout(450);
    }
  }

  const page = await open(t, profiles["1440-claro"]);
  await startDaily(page);
  await reveal(page).click();
  await button(page, "Lembrei").dblclick();
  await page.waitForTimeout(150);
  assert.equal((await sessionState(page)).outcomes.length, 1, "clique duplo");
  assert.equal(await answer(page).count(), 0, "o segundo clique não revela o cartão seguinte");
  await page.keyboard.press("Space");
  await answer(page).waitFor();
  await page.keyboard.down("3");
  await page.keyboard.down("3");
  await page.keyboard.up("3");
  await page.keyboard.press("3");
  await page.waitForTimeout(150);
  assert.equal((await sessionState(page)).outcomes.length, 2, "tecla repetida");
  assert.equal(await answer(page).count(), 0);

  // A gravação local espera a trava do cartão; um toque nessa janela não gera outra avaliação.
  const question = await prompt(page).innerText();
  const card = deck.cards.find((entry) => entry.question === question);
  await page.keyboard.press("Space");
  await answer(page).waitFor();
  await page.evaluate((key) => new Promise((locked) => {
    navigator.locks.request(key, () => new Promise((release) => { window.releaseFlashLock = release; locked(); }));
  }), prefix + "." + flashCardKey(card));
  await button(page, "Lembrei").click();
  await button(page, "Lembrei com esforço").click();
  await page.keyboard.press("1");
  assert.equal(await answer(page).count(), 1, "a sessão espera a gravação");
  await page.evaluate(() => window.releaseFlashLock());
  await answer(page).waitFor({ state: "detached" });
  assert.deepEqual((await sessionState(page)).outcomes.slice(2), ["recalled"]);
  assert.equal((await records(page))[flashCardKey(card)].rating, "recalled");
});

test("#116: a recarga preserva a sessão, o cartão sem revelar, a avaliação feita e o modo foco", async (t) => {
  const page = await open(t, profiles["390-escuro"]);
  await startDaily(page);
  const focusToggle = button(page, "Modo foco");
  assert.equal(await focusToggle.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".layout.practice-focus").count(), 1);
  const first = await prompt(page).innerText();
  await reveal(page).tap();
  await answer(page).waitFor();

  await page.reload();
  await button(page, "Retomar sessão").tap();
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), first);
  assert.equal(await answer(page).count(), 0, "a resposta volta oculta");
  assert.deepEqual((await sessionState(page)).outcomes, []);
  await rate(page, "Lembrei");
  await prompt(page).waitFor();
  const second = await prompt(page).innerText();
  assert.notEqual(second, first);

  await focusToggle.tap();
  assert.equal(await focusToggle.getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator(".layout.practice-focus").count(), 0);
  await page.reload();
  await button(page, "Retomar sessão").tap();
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), second);
  assert.equal(await button(page, "Modo foco").getAttribute("aria-pressed"), "false");
  assert.deepEqual((await sessionState(page)).outcomes, ["recalled"]);
  assert.equal(Object.values(await records(page)).filter(({ rating }) => rating === "recalled").length, 1);
});

test("#116: a conclusão leva ao resumo com foco no título e descarta a sessão salva", async (t) => {
  const page = await open(t, profiles["390-claro"]);
  await startDaily(page);
  const { queue } = await sessionState(page);
  for (let guard = 0; guard < queue.length + 4 && await prompt(page).count(); guard++) {
    await rate(page, "Lembrei");
    await page.locator("[data-flashcard-question], #flashcard-session-summary").first().waitFor();
  }
  const heading = page.getByRole("heading", { level: 1, name: "Sessão concluída", exact: true });
  await heading.waitFor();
  assert.equal(await heading.evaluate((node) => node === document.activeElement), true);
  const schedule = await page.locator("[data-flashcard-next-review]").textContent();
  const announcement = schedule.trim() + " Sessão concluída";
  const status = page.locator("[data-flashcard-announcement]");
  await status.filter({ hasText: announcement }).waitFor();
  assert.equal(await status.textContent(), announcement);
  assert.equal(await sessionState(page), null);
  assert.equal(Object.keys(await records(page)).length, queue.length);
});

test("#116: os cartões mais longos mantêm a sessão sem rolagem lateral e os controles inteiros a 320 px com texto a 200%", async (t) => {
  const longest = (field) => [...deck.cards].sort((a, b) => b[field].length - a[field].length)[0];
  const cards = [...new Set([longest("question"), longest("answer"), longest("explanation")])];
  for (const card of cards) {
    const page = await open(t, profiles["320-escuro-200"]);
    await startWith(page, card);
    await reveal(page).tap();
    await answer(page).waitFor();
    const result = await page.evaluate(layout, chrome);
    assert.equal(result.overflow, 0, card.id);
    assert.deepEqual([result.broken, result.outside], [[], []], card.id);
    for (const control of result.buttons) assert.ok(control.height >= 56 && control.x === result.buttons[0].x, card.id);
  }
});

test("#116: modo foco compacto, com a pergunta na primeira tela e o aviso do cartão anterior depois do cartão", async (t) => {
  const position = (page, selector) => page.evaluate((selector) => document.querySelector(selector).getBoundingClientRect().top + scrollY, selector);
  for (const name of ["1440-claro", "390-claro", "390-escuro", "320-claro-200", "320-escuro-200"]) {
    const page = await open(t, profiles[name]);
    await startDaily(page);
    // O título continua para tecnologias assistivas; na tela, o progresso compacto ocupa o lugar dele.
    const title = page.getByRole("heading", { level: 1, name: "Sessão de Flashcards", exact: true });
    assert.equal(await title.count(), 1, name);
    const box = await title.boundingBox();
    assert.ok(box.width <= 1 && box.height <= 1, `${name}: título visível`);
    assert.equal(await button(page, "Pausar sessão").isVisible(), true, name);
    assert.equal(await page.locator(".topline :is(.location-context, .session-context)")
      .evaluateAll((nodes) => nodes.filter((node) => node.checkVisibility()).length), 0, `${name}: contexto na barra superior`);
    const first = { kind: await position(page, ".flashcard-kind"), question: await position(page, "[data-flashcard-question]") };
    assert.ok(first.question < profiles[name].height, `${name}: a pergunta começa em ${first.question} px`);
    await capture(`116-${name}-foco-compacto-1`, page);

    await rate(page, "Lembrei");
    await prompt(page).waitFor();
    const second = { kind: await position(page, ".flashcard-kind"), question: await position(page, "[data-flashcard-question]") };
    assert.ok(second.kind <= first.kind + 1, `${name}: o aviso empurrou o cartão de ${first.kind} para ${second.kind} px`);
    assert.ok(second.question < profiles[name].height, `${name}: depois da avaliação, a pergunta começa em ${second.question} px`);
    const notice = page.locator(".flash-session > .flashcards-notice");
    assert.match(await notice.innerText(), /^Cartão anterior: Próxima revisão programada para /, name);
    assert.equal(await notice.evaluate((node) => Boolean(document.querySelector(".flashcard-surface")
      .compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)), true, `${name}: aviso depois do cartão`);
    const result = await page.evaluate(layout, chrome);
    assert.equal(result.overflow, 0, name);
    assert.deepEqual([result.broken, result.outside], [[], []], name);
    await capture(`116-${name}-foco-compacto-2`, page);
  }

  // Sem o modo foco, a sessão fica como antes: título visível e o aviso antes do cartão, sem o rótulo.
  const page = await open(t, profiles["390-claro"]);
  await startDaily(page);
  await button(page, "Modo foco").tap();
  assert.equal(await button(page, "Modo foco").getAttribute("aria-pressed"), "false");
  const title = await page.getByRole("heading", { level: 1, name: "Sessão de Flashcards", exact: true }).boundingBox();
  assert.ok(title.width > 1 && title.height > 1);
  await rate(page, "Lembrei");
  await prompt(page).waitFor();
  const notice = page.locator(".flash-session > .flashcards-notice");
  assert.match(await notice.innerText(), /^Próxima revisão programada para /);
  assert.equal(await notice.evaluate((node) => Boolean(document.querySelector(".flashcard-surface")
    .compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)), true);
});

test("#116: ao concluir a reaprendizagem, o aviso não usa o prazo de outro cartão", async (t) => {
  const page = await open(t, { ...profiles["320-escuro-200"], reducedMotion: "reduce" });
  await startDaily(page);
  const missed = await prompt(page).innerText();
  await rate(page, "Não lembrei");
  for (let index = 0; index < 3; index++) await rate(page, "Lembrei");
  assert.equal(await prompt(page).innerText(), missed);
  assert.equal(await page.locator('[data-flashcard-relearning="1"]').getAttribute("data-flashcard-kind"), "practice");
  const before = await records(page);
  await rate(page, "Lembrei");
  assert.notEqual(await prompt(page).innerText(), missed);
  const notice = page.locator(".flash-session > .flashcards-notice");
  assert.equal(await notice.innerText(), "Cartão anterior: Prática registrada nesta sessão. A agenda permanece igual.");
  assert.equal(await notice.locator("time").count(), 0);
  assert.deepEqual(await records(page), before);
});

for (const touch of [true, false]) {
  test("#116: " + (touch ? "toque" : "clique") + " repetido não revela nem encerra a sessão com movimento reduzido", async (t) => {
    for (const action of ["reveal", "end"]) {
      const page = await open(t, { ...profiles["390-escuro"], touch, reducedMotion: "reduce" });
      await startDaily(page);
      // Posiciona a segunda avaliação sobre a área que "Revelar" ou "Encerrar" vai ocupar.
      await rate(page, "Lembrei com esforço");
      const control = page.locator('[data-flashcard-action="' + action + '"]');
      const { x, y, width, height } = await control.boundingBox();
      const point = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
      await page.keyboard.press("Space");
      await answer(page).waitFor();
      const rating = page.locator('[data-flashcard-rating="hard"]');
      // A primeira avaliação só prepara a posição. O par de ativações começa em outra janela.
      await page.waitForTimeout(450);
      await rating.evaluate((node, y) => {
        const { top, height } = node.getBoundingClientRect();
        window.scrollBy({ top: top + height / 2 - y, behavior: "instant" });
      }, point.y);
      const actionAt = () => page.evaluate(({ x, y }) =>
        document.elementFromPoint(x, y)?.closest("button")?.dataset.flashcardAction, point);
      assert.equal(await actionAt(), "rate", action);
      const from = await page.evaluate(() => performance.now());
      if (touch) {
        await page.touchscreen.tap(point.x, point.y);
        await answer(page).waitFor({ state: "detached" });
        assert.equal(await actionAt(), action, "o segundo toque incidiria na nova ação: " + action);
        await page.touchscreen.tap(point.x, point.y);
        assert.ok(await page.evaluate((from) => performance.now() - from < 400, from), "a repetição chega dentro do intervalo");
      } else {
        await page.mouse.dblclick(point.x, point.y, { delay: 60 });
        await answer(page).waitFor({ state: "detached" });
        assert.equal(await actionAt(), action, "o segundo clique incide na nova ação: " + action);
      }
      assert.deepEqual((await sessionState(page))?.outcomes, ["hard", "hard"], action);
      assert.equal(await answer(page).count(), 0, action);
      assert.equal(await page.locator("#flashcard-session-summary").count(), 0, action);
      assert.equal(await page.evaluate(() => document.activeElement.id), "flashcard-question", action);
      // O atalho continua disponível imediatamente após a repetição descartada.
      await page.keyboard.press("Space");
      await answer(page).waitFor();
    }
  });
}

async function resumeMobile(page, ids, focus = true) {
  const cards = ids.map(id => deck.cards.find(card => card.id === id));
  const session = { schema: flashSessionSchema, id: "mobile-369", focus, finished: false,
    queue: cards.map(flashCardKey), outcomes: [], practice: [], reentries: [] };
  await page.addInitScript(({ key, session }) => sessionStorage.setItem(key, JSON.stringify(session)), { key: prefix + ".session", session });
  await page.goto(libraryUrl());
  await button(page, "Retomar sessão").tap();
  await page.evaluate(() => document.fonts.ready);
  return cards;
}

test("#369: dez avaliações em 390 px, sem rolar atrás dos controles nas respostas curtas", async (t) => {
  const page = await open(t, profiles["390-claro"]);
  // A mesma fila antes/depois, com respostas e explicações reais do catálogo.
  const cards = await resumeMobile(page, [
    "svc-management-console-interface-web", "recall-d1-agilidade-tempo-ideia-teste", "recall-subredes-mesma-az",
    "svc-documentdb-documentos", "svc-lex-intencao-e-slots", "recall-health-api-chamados",
    "svc-translate-idioma-do-texto", "recall-cost-calculadora-antes", "recall-residencia-de-dados", "svc-ebs-persistencia-ao-parar",
  ]);
  const measurements = [];
  for (const [index, card] of cards.entries()) {
    await prompt(page).waitFor();
    assert.equal(await prompt(page).innerText(), card.question);
    assert.equal(await ratings(page).count(), 0);
    assert.equal(await page.locator(".flash-session-progress strong").innerText(), `Cartão ${index + 1} de 10`);
    const box = await reveal(page).boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= page.viewportSize().height, card.id);
    if (!index) await capture("pergunta", page);
    // Coordenadas reais evitam que o Playwright role automaticamente ao clicar.
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await answer(page).waitFor();
    assert.equal(await page.locator("#flashcard-response").textContent(), card.answer);
    assert.equal(await answer(page).locator("p").last().textContent(), card.explanation);
    if (index < 3) await capture(`resposta-${index + 1}`, page);
    const sample = await page.evaluate(() => {
      const answer = document.querySelector("[data-flashcard-answer]");
      const explanation = answer.querySelector("p:last-of-type");
      const controls = [...document.querySelectorAll("[data-flashcard-rating]")];
      const bottom = node => Math.ceil(node.getBoundingClientRect().bottom);
      const top = answer.getBoundingClientRect().top;
      const fits = bottom(controls.at(-1)) - top <= innerHeight - 24; // 12 px de recuo em cada borda
      const reading = Math.max(0, bottom(explanation) - innerHeight);
      // Uma página com 25% de contexto para continuar a leitura, só se faltar texto.
      if (reading) window.scrollBy({ top: Math.max(reading, Math.floor(innerHeight * .75)), behavior: "instant" });
      const extra = Math.max(0, bottom(controls.at(-1)) - innerHeight);
      if (extra) window.scrollBy({ top: extra, behavior: "instant" });
      const visible = controls.every(node => {
        const rect = node.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return rect.top >= 0 && rect.bottom <= innerHeight && node.contains(hit);
      });
      return { reading, extra, fits, visible, startVisible: top >= 0 && top < innerHeight };
    });
    assert.ok(sample.startVisible && sample.visible, card.id);
    measurements.push({ n: index + 1, length: card.answer.length + card.explanation.length, ...sample });
    const target = await button(page, "Lembrei").boundingBox();
    await page.touchscreen.tap(target.x + target.width / 2, target.y + target.height / 2);
    await answer(page).waitFor({ state: "detached" });
  }
  await page.locator("#flashcard-session-summary").waitFor();
  assert.equal(Object.keys(await records(page)).length, 10);
  if (evidence) t.diagnostic(JSON.stringify(measurements));
  assert.deepEqual(measurements.filter(({ length, fits, extra }) => (length <= 160 || fits) && extra), []);
});

test("#369: dois toques em Revelar não avaliam, Enter repetido no último cartão registra uma vez", async (t) => {
  const page = await open(t, { ...profiles["390-escuro"], height: 600 });
  const card = deck.cards.find(({ id }) => id === "svc-management-console-interface-web");
  await startWith(page, card);
  const box = await reveal(page).boundingBox();
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.touchscreen.tap(point.x, point.y);
  const action = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("button")?.dataset.flashcardAction, point);
  assert.equal(action, "rate", "o segundo toque atingiria uma avaliação");
  await page.touchscreen.tap(point.x, point.y);
  assert.deepEqual((await sessionState(page)).outcomes, []);
  assert.deepEqual(await records(page), {});
  assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-response");
  await button(page, "Lembrei com esforço").focus();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await page.locator("#flashcard-session-summary").waitFor();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-session-summary");
  assert.equal(await sessionState(page), null);
  const record = (await records(page))[flashCardKey(card)];
  assert.deepEqual([record.rating, record.count], ["hard", 1]);
});

test("#369: texto longo a 200% começa pelo título e permite ler até a última linha antes das avaliações", async (t) => {
  const page = await open(t, profiles["320-escuro-200"]);
  const card = deck.cards.find(({ id }) => id === "recall-subredes-mesma-az");
  await startWith(page, card);
  await reveal(page).tap();
  await answer(page).waitFor();
  const explanation = answer(page).locator("p").last();
  assert.equal(await explanation.textContent(), card.explanation);
  assert.ok((await answer(page).boundingBox()).y >= 0);
  assert.ok((await page.locator("#flashcard-response").boundingBox()).y < page.viewportSize().height);
  const text = await explanation.boundingBox();
  assert.ok(text.y + text.height > page.viewportSize().height);
  await explanation.evaluate(node => node.scrollIntoView({ block: "end", behavior: "instant" }));
  const lastLine = await explanation.evaluate(node => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const { left, right, top, bottom } = [...range.getClientRects()].at(-1);
    return bottom <= innerHeight && node.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
  });
  assert.ok(lastLine);
  assert.ok((await ratings(page).first().boundingBox()).y >= (await explanation.boundingBox()).y + text.height);
  await capture("leitura-320-200", page);
  await button(page, "Lembrei").tap();
  await page.locator("#flashcard-session-summary").waitFor();
});

test("#369: fora do modo foco, Revelar fica acima do menu em 390 × 600", async (t) => {
  const page = await open(t, { ...profiles["390-escuro"], height: 600 });
  const cards = await resumeMobile(page, ["svc-management-console-interface-web", "recall-health-api-chamados"], false);
  await rate(page, "Lembrei");
  assert.equal(await prompt(page).innerText(), cards[1].question);
  assert.ok((await prompt(page).boundingBox()).y >= 0);
  const box = await reveal(page).boundingBox();
  const limit = await page.evaluate(() => innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom));
  assert.ok(box.y + box.height <= limit + 1);
  await capture("sem-foco-390-600", page);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await answer(page).waitFor();
  assert.deepEqual((await sessionState(page)).outcomes, ["recalled"]);
});

for (const end of ["touchEnd", "touchCancel"]) {
  test(`#369: segunda pressão em Revelar começa antes de 400 ms e termina depois (${end})`, async (t) => {
    const page = await open(t, { ...profiles["390-escuro"], height: 600 });
    const cdp = await page.context().newCDPSession(page);
    const card = deck.cards.find(({ id }) => id === "svc-management-console-interface-web");
    await startWith(page, card);
    await page.evaluate(() => document.fonts.ready);
    const box = await reveal(page).boundingBox();
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.touchscreen.tap(point.x, point.y);
    await page.waitForTimeout(180);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    await page.waitForTimeout(285);
    await cdp.send("Input.dispatchTouchEvent", { type: end, touchPoints: [] });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.deepEqual(await records(page), {});
    assert.deepEqual((await sessionState(page)).outcomes, []);
    assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-response");
    // Um novo gesto intencional no mesmo lugar deve ser aceito normalmente.
    const rating = await page.evaluate(({ x, y }) =>
      document.elementFromPoint(x, y)?.closest("button")?.dataset.flashcardRating, point);
    assert.ok(rating);
    await page.touchscreen.tap(point.x, point.y);
    await answer(page).waitFor({ state: "detached", timeout: 3000 });
    const record = (await records(page))[flashCardKey(card)];
    assert.deepEqual([record.rating, record.count], [rating, 1]);
  });
}
