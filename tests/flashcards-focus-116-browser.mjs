import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { flashCardKey, day, minute } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { practiceExamById } from "../frontend/practice-content.js";
import { practiceKey } from "../frontend/practice.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/flashcards-teste/";
const learner = { userId: "conta-teste-flash-1", email: "aluna.flash@example.test", roles: ["student"] };
const secondLearner = { userId: "conta-teste-flash-2", email: "outra.aluna@example.test", roles: ["student"] };
const exam = practiceExamById("clf-c02-65-v1");
const certification = exam.certificationId;
const practiceModelKey = practiceKey(learner.email, exam.id);
const prefix = flashStoragePrefix(learner.userId, certification);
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
    const data = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(data);
  } catch {
    response.writeHead(404).end();
  }
});

let browser, origin, deck, learning, cardsByKey;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  deck = JSON.parse(await readFile(path.join(dist, "data/aws-flashcards/deck.json"), "utf8"));
  learning = JSON.parse(await readFile(path.join(dist, "data/aws-learning/learning-index.json"), "utf8"));
  cardsByKey = new Map(deck.cards.map((card) => [flashCardKey(card), card]));
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const home = "clf-c02/flashcards";
const libraryUrl = (biblioteca = home) => origin + release + "?" + new URLSearchParams({ biblioteca });
const heading = (page, name) => page.getByRole("heading", { level: 1, name, exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const panel = (page) => page.getByRole("region", { name: "Estude com Flashcards" });
const plan = (page) => page.getByRole("region", { name: "Seu plano de revisão" });
const prompt = (page) => page.locator("[data-flashcard-question]");
const answer = (page) => page.locator("[data-flashcard-answer]");
const controls = (page) => page.locator("[data-flashcard-rating]");
const reveal = (page) => button(page, "Revelar resposta");
// #115: os outros modos e o tamanho da sessão ficam recolhidos; os testes abrem o bloco antes de usar o controle.
const disclose = async (page, selector) => {
  const block = page.locator(selector);
  if (!(await block.evaluate((node) => node.open))) await block.locator("summary").click();
};
const mode = (page, label) => ({
  click: async () => { await disclose(page, ".flashcards-modes"); await button(page, new RegExp("^" + label)).click(); },
});
const chooseSize = async (page, value) => { await disclose(page, ".flashcards-size"); await page.getByLabel("Tamanho da sessão").selectOption(value); };
const reviewRecords = (page, owner = learner) => page.evaluate((scope) => Object.entries(localStorage)
  .filter(([key]) => key.startsWith(scope + ".") && !key.endsWith(".session"))
  .map(([key, value]) => [key, JSON.parse(value)]), flashStoragePrefix(owner.userId, certification));
const session = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), prefix + ".session");

async function open(t, { entry = null, width = 1440, height = 1180, colorScheme = "light", zoom = 1,
  reducedMotion = "no-preference", corrupt = false, blocked = false, touch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, reducedMotion, hasTouch: touch });
  const errors = [], external = [], requests = [];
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
  await page.addInitScript(({ entry, modelKey, prefix, blocked, corrupt, cardKey }) => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "flashcards-teste", expires: Date.now() + 86400000 }));
    }
    if (entry && !localStorage.getItem(modelKey)) localStorage.setItem(modelKey, JSON.stringify(entry));
    if (corrupt) {
      localStorage.setItem(prefix + "." + cardKey, '{"schema":1,"stage":90}');
      sessionStorage.setItem(prefix + ".session", '{"schema":1,"queue":["inexistente"],"outcomes":["recalled"]}');
    }
    if (blocked) {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith("avanca.flashcards.")) throw new Error("Falha local simulada");
        return original.call(this, key, value);
      };
    }
  }, { entry, modelKey: practiceModelKey, prefix, blocked, corrupt, cardKey: flashCardKey(deck.cards[0]) });

  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    requests.push(url.pathname);
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const owner = route.request().headers().authorization?.endsWith("flashcards-outro") ? secondLearner : learner;
    if (url.pathname === "/api/me") return route.fulfill({ json: owner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    if (url.pathname.endsWith("/report")) return route.fulfill({ json: {
      cohort: "DEMO101", thresholds: { kc: 70, lab: 95 }, publication: { id: "demo", publishedAt: "2026-11-01T12:00:00Z" },
      student: { id: "100", name: "Aluna Teste", email: owner.email, kc: 80, lab: 90, completed: 1, pending: 0, progress: 100, activities: [] },
      students: [], activities: [], history: [],
    } });
    return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
  });
  return { page, context, requests };
}

// QA-115-04: a fila só de prática começa por "Começar prática"; as demais, por "Começar revisão".
async function start(page) {
  await button(page, /^Começar (revisão|prática)$/).click();
  await heading(page, "Sessão de Flashcards").waitFor();
  await prompt(page).waitFor();
}

async function answerCard(page, rating = "Lembrei") {
  await reveal(page).click();
  await answer(page).waitFor();
  await button(page, rating).click();
  await answer(page).waitFor({ state: "detached" });
}

function assertHidden(page) {
  return Promise.all([answer(page).count(), controls(page).count()]).then((visible) => assert.deepEqual(visible, [0, 0]));
}

// #116 (FC-2): sessão de estudo em foco, avaliações em coluna e proteção contra avaliação duplicada.
// Fixtures sintéticas; nenhum dado de estudante. Complementa tests/aws-flashcards-browser.mjs sem disputar o arquivo.
const ratingNames = ["Não lembrei", "Lembrei com esforço", "Lembrei"];
const delays = { missed: 10 * minute, hard: day / 2, recalled: day };

const profiles = [
  { name: "390 Claro", width: 390, height: 844, colorScheme: "light" },
  { name: "390 Escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320 com texto a 200% Claro", width: 320, height: 844, colorScheme: "light", zoom: 2 },
  { name: "320 com texto a 200% Escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];

const geometry = (page) => page.evaluate(() => {
  const rects = [...document.querySelectorAll("[data-flashcard-rating]")].map((node) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x, y, width, height, font: parseFloat(getComputedStyle(node.querySelector("span")).fontSize), right: x + width };
  });
  return { rects, scroll: document.documentElement.scrollWidth - innerWidth, viewport: innerWidth,
    root: parseFloat(getComputedStyle(document.documentElement).fontSize) };
});

test("#116: a pergunta vem antes da revelação e as três avaliações têm nome, atalho e prazo", async (t) => {
  const { page } = await open(t, { width: 1440, height: 900 });
  await page.goto(libraryUrl(home));
  await start(page);
  await assertHidden(page);
  for (const key of ["1", "2", "3"]) await page.keyboard.press(key);
  assert.equal((await reviewRecords(page)).length, 0);
  assert.equal((await session(page)).outcomes.length, 0);
  await reveal(page).click();
  await answer(page).waitFor();
  assert.deepEqual(await controls(page).evaluateAll((nodes) => nodes.map((node) => node.dataset.flashcardRating)), ["missed", "hard", "recalled"]);
  for (const [index, name] of ratingNames.entries()) {
    const choice = button(page, name);
    assert.equal(await choice.getAttribute("aria-keyshortcuts"), String(index + 1));
    assert.match(await choice.getAttribute("aria-describedby"), /flashcard-guidance-\w+ flashcard-delay-\d/);
  }
});

for (const profile of profiles) {
  test(`#116: avaliações em coluna, alvo de 56 px e texto inteiro em ${profile.name}`, async (t) => {
    const { page } = await open(t, profile);
    await page.goto(libraryUrl(home));
    await start(page);
    await reveal(page).click();
    await answer(page).waitFor();
    const { rects, scroll, viewport, root } = await geometry(page);
    assert.equal(rects.length, 3);
    assert.equal(scroll, 0, "rolagem horizontal");
    if (profile.zoom) assert.equal(root, 16 * profile.zoom, "texto a 200%");
    for (const [index, rect] of rects.entries()) {
      assert.ok(rect.height >= 56, `alvo de ${rect.height}px`);
      assert.ok(rect.x >= 0 && rect.right <= viewport, "controle dentro da tela");
      assert.ok(rect.font >= (profile.zoom ? 28 : 14), `rótulo sem fonte reduzida (${rect.font}px)`);
      if (index) {
        assert.ok(Math.abs(rect.x - rects[0].x) < 1 && Math.abs(rect.width - rects[0].width) < 1, "mesma coluna");
        assert.ok(rect.y >= rects[index - 1].y + rects[index - 1].height - 1, "um abaixo do outro");
      }
    }
    // Palavras inteiras: nenhum termo do botão se parte em duas linhas.
    const broken = await controls(page).evaluateAll((nodes) => nodes.flatMap((node) => {
      const words = [];
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        for (const match of text.data.matchAll(/[^\s\-/]+/g)) {
          const range = document.createRange();
          range.setStart(text, match.index);
          range.setEnd(text, match.index + match[0].length);
          if (new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size > 1) words.push(match[0]);
        }
      }
      return words;
    }));
    assert.deepEqual(broken, []);
    // Foco visível pelo teclado.
    await button(page, "Lembrei com esforço").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => { const style = getComputedStyle(document.activeElement); return [style.outlineStyle, parseFloat(style.outlineWidth)]; });
    assert.notEqual(outline[0], "none");
    assert.ok(outline[1] >= 2);
  });
}

test("#116: o modo foco compacta o cabeçalho, a escolha persiste na recarga e a sessão volta ao mesmo cartão", async (t) => {
  const { page } = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl(home));
  await start(page);
  const header = page.locator(".flash-session-header");
  assert.equal(await page.locator(".flash-session").getAttribute("data-flash-focus"), "on");
  const focused = (await header.boundingBox()).height;
  await button(page, "Modo foco").click();
  assert.equal(await page.locator(".flash-session").getAttribute("data-flash-focus"), "off");
  assert.equal(await button(page, "Modo foco").getAttribute("aria-pressed"), "false");
  const regular = (await header.boundingBox()).height;
  assert.ok(focused < regular, `cabeçalho em foco ${focused}px, fora do foco ${regular}px`);
  assert.equal(await page.getByRole("heading", { level: 1, name: "Sessão de Flashcards" }).count(), 1);
  assert.equal((await session(page)).focus, false);
  const question = await prompt(page).innerText();
  await page.reload();
  await button(page, "Retomar sessão").click();
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), question);
  assert.equal(await page.locator(".flash-session").getAttribute("data-flash-focus"), "off");
  assert.equal(await answer(page).count(), 0, "a recarga não revela o cartão");
  await button(page, "Modo foco").click();
  assert.equal((await session(page)).focus, true);
});

test("#116: a recarga preserva a avaliação feita e leva ao cartão seguinte sem revelá-lo", async (t) => {
  const { page } = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl(home));
  await start(page);
  const first = await prompt(page).innerText();
  await answerCard(page, "Lembrei com esforço");
  const [[, review]] = await reviewRecords(page);
  assert.equal(review.rating, "hard");
  assert.equal(review.dueAt - review.reviewedAt, delays.hard);
  const second = await prompt(page).innerText();
  assert.notEqual(second, first);
  await page.reload();
  await button(page, "Retomar sessão").click();
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), second);
  assert.equal((await session(page)).outcomes.length, 1);
  assert.equal((await reviewRecords(page)).length, 1);
  assert.equal(await answer(page).count(), 0);
});

test("#116: o prazo exibido depois de avaliar é o horário gravado, sem prazo fictício em prática", async (t) => {
  const { page } = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl(home));
  await start(page);
  await answerCard(page, "Lembrei com esforço");
  const [[, review]] = await reviewRecords(page);
  const notice = page.locator(".flashcards-notice time");
  assert.equal(await notice.getAttribute("datetime"), new Date(review.dueAt).toISOString());
  assert.equal(review.dueAt - review.reviewedAt, delays.hard);
  assert.match(await page.locator(".flashcards-notice").innerText(), /horário deste dispositivo/);
  await reveal(page).click();
  const shown = await controls(page).evaluateAll((nodes) => nodes.map((node) => node.querySelector("small").innerText));
  assert.deepEqual(shown, ["Em 10 min", "Em 12 h", "Em 1 dia"]);
});

test("#116: toque duplo, clique duplo e tecla repetida registram uma única avaliação", async (t) => {
  for (const profile of [{ width: 390, height: 844, touch: true }, { width: 320, height: 844, zoom: 2, colorScheme: "dark", touch: true }]) {
    const { page } = await open(t, profile);
    // Segura a trava de gravação para forçar a janela em que a avaliação está pendente.
    await page.addInitScript(() => {
      const request = navigator.locks.request.bind(navigator.locks);
      navigator.locks.request = async (...args) => { await (window.holdLock ?? null); return request(...args); };
    });
    await page.goto(libraryUrl(home));
    await start(page);
    await reveal(page).click();
    await answer(page).waitFor();
    const first = await prompt(page).innerText();
    await page.evaluate(() => { window.holdLock = new Promise((resolve) => { window.releaseLock = resolve; }); });
    const rate = button(page, "Lembrei");
    await rate.tap();
    await page.locator("fieldset.flashcard-ratings[disabled]").waitFor();
    await rate.tap({ force: true, timeout: 500 }).catch(() => {});
    await rate.dispatchEvent("click");
    await page.keyboard.press("Enter");
    await page.keyboard.press("3");
    assert.equal((await reviewRecords(page)).length, 0, "nada gravado enquanto a trava está presa");
    await page.evaluate(() => window.releaseLock());
    await prompt(page).filter({ hasNotText: first }).waitFor();
    const records = await reviewRecords(page);
    assert.equal(records.length, 1);
    assert.equal(records[0][1].count, 1);
    assert.equal((await session(page)).outcomes.length, 1);
    assert.equal(await answer(page).count(), 0, "o segundo toque não revela nem avalia o cartão seguinte");
    assert.equal((await reviewRecords(page)).length, 1);
  }
});

test("#116: cartões longos mantêm os controles inteiros a 320 px com texto a 200%", async (t) => {
  const { page } = await open(t, { width: 320, height: 844, zoom: 2, colorScheme: "dark" });
  await page.goto(libraryUrl(home));
  await start(page);
  for (let index = 0; index < 5; index++) {
    await reveal(page).click();
    await answer(page).waitFor();
    const { rects, viewport } = await geometry(page);
    for (const rect of rects) assert.ok(rect.x >= 0 && rect.right <= viewport && rect.height >= 56);
    await button(page, "Lembrei").click();
    await answer(page).waitFor({ state: "detached" }).catch(() => {});
    if (index < 4) await prompt(page).waitFor();
  }
  await heading(page, "Sessão concluída").waitFor();
  assert.equal(await session(page), null);
});
