import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { challengeCatalogPath, challengePath } from "../frontend/aws-challenges-navigation.js";
import { challengeProgressKey } from "../frontend/aws-challenges-storage.js";
import { storageCosts as storage } from "../frontend/data/aws-challenges/storage-costs.js";
import { challengeCatalog } from "../frontend/data/aws-challenges/catalog.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { brokenWords } from "./fixtures/aws-challenges/broken-words.mjs";
import { reviewDateLayout, v3ChallengeIds } from "./fixtures/aws-challenges/review-date.mjs";
import { applicationIntegration as integration } from "../frontend/data/aws-challenges/application-integration.js";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { studyStartPath } from "../frontend/data/aws-library/clf-c02/start-path.js";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";
import { freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/desafios-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});

const learner = { userId: "desafios-aluna", email: "estudante@example.test", roles: ["student"] };
const correct = {
  [storage.id]: { fotos: "standard", projeto: "intelligent-tiering", relatorios: "standard-ia", fiscais: "glacier-deep-archive" },
  [integration.id]: { distribuicao: "sns", fila: "sqs", processamento: "lambda" },
};
// Primeira opção válida de cada posição, para os desafios que não têm gabarito fixo neste arquivo.
const firstSolutions = (definition) => Object.fromEntries(Object.entries(challengeSolutions(definition)).map(([slot, ids]) => [slot, ids[0]]));
const doneTitle = "A solução atende a todos os requisitos";
const wrongTitle = "Revise os requisitos da solução";
const evidence = process.env.AWS_CHALLENGES_EVIDENCE;
const axeFile = process.env.AWS_CHALLENGES_AXE;
let browser, origin;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  if (server.listening) await new Promise((resolve) => server.close(resolve));
});

const total = challengeCatalog.length;
const inDomain = (domainId) => challengeCatalog.filter((entry) => entry.domainId === domainId).length;
const board = (page) => page.locator(".aws-challenge-workspace");
const live = (page) => page.locator("[data-challenge-live]");
const result = (page) => page.locator("[data-challenge-result]");
const option = (page, id) => page.locator(`[data-challenge-option="${id}"]`);
const target = (page, id) => page.locator(`[data-challenge-slot="${id}"]`);
const dropArea = (page, id) => page.locator(`[data-challenge-drop="${id}"]`);
const validate = (page) => page.getByRole("button", { name: "Validar solução", exact: true });
const reset = (page) => page.getByRole("button", { name: "Reiniciar", exact: true });
const list = (page, id) => page.locator(`[data-challenge-list="${id}"]`);
const catalogUrl = (prefix) => prefix + new URLSearchParams({ biblioteca: challengeCatalogPath });
const heading = (page, title) => page.getByRole("heading", { name: title, exact: true });
// #164 fatia 2: as áreas da Biblioteca ficam só no menu contextual — barra lateral no desktop, gaveta no celular.
const areaNames = ["Serviços", "Fundamentos", "Comparador", "Flashcards", "Desafios"];
async function libraryAreas(page, open = (toggle) => toggle.press("Enter")) {
  const toggle = page.locator("#library-menu-toggle");
  if (!(await toggle.isVisible())) return page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" });
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await open(toggle);
  const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
  await dialog.waitFor();
  return dialog;
}

async function open(t, { width = 1440, height = 1050, touch = false, zoom = false, reducedMotion = "no-preference",
  scheme = "light", me, records = {} } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height }, colorScheme: scheme, reducedMotion, isMobile: touch, hasTouch: touch, locale: "pt-BR",
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  const api = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !new URL(response.url()).pathname.startsWith("/api/")) errors.push(response.url());
  });
  t.after(async () => {
    await ctx.close();
    assert.deepEqual(errors, []);
  });
  await ctx.route("**/*", async (intercept) => {
    const url = new URL(intercept.request().url());
    if (url.origin !== origin) {
      errors.push(url.href);
      return intercept.abort();
    }
    if (!me && url.pathname === release + "demo.js") {
      const fixture = await readFile(path.join(dist, "demo.js"), "utf8");
      return intercept.fulfill({ contentType: "text/javascript", body: fixture.replaceAll("BRSA0267", "DEMO101") });
    }
    if (!me) return intercept.continue();
    if (url.pathname === release + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return intercept.continue();
    api.push([intercept.request().method(), url.pathname]);
    if (url.pathname === "/api/me") return intercept.fulfill({ json: me });
    if (url.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.fulfill({ status: 404, json: { message: "Rota ausente no teste" } });
  });
  if (me) await page.addInitScript(({ records }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "desafios-teste", expires: Date.now() + 86400000 }));
    for (const [key, value] of Object.entries(records)) if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
  }, { records });
  const cdp = (touch || zoom) && await ctx.newCDPSession(page);
  if (zoom) {
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  const prefix = origin + release + (me ? "?" : "?demo=1&");
  return { page, prefix, cdp, api };
}

async function openChallenge(page, prefix, definition) {
  await page.goto(prefix + new URLSearchParams({ biblioteca: challengePath(definition.id) }));
  await heading(page, definition.title).waitFor();
  await board(page).waitFor();
}

async function tabTo(page, locator, reverse = false) {
  for (let i = 0; i < 80; i++) {
    if (await locator.evaluate((node) => document.activeElement === node)) return;
    await page.keyboard.press(reverse ? "Shift+Tab" : "Tab");
  }
  assert.fail("O destino não foi alcançado com Tab");
}

async function setWithList(page, choices) {
  const summary = page.getByText("Responder por lista", { exact: true });
  if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
  for (const [slot, choice] of Object.entries(choices)) await list(page, slot).selectOption(choice);
}

for (const definition of [storage, integration]) {
  test(`${definition.title} funciona do início ao fim com Tab, Shift+Tab, Enter e Esc`, async (t) => {
    const { page, prefix } = await open(t);
    await openChallenge(page, prefix, definition);
    await page.evaluate(() => window.testLive = document.querySelector("[data-challenge-live]"));
    const choices = Object.entries(correct[definition.id]);
    const first = option(page, choices[0][1]);
    const firstSlot = target(page, choices[0][0]);
    await tabTo(page, first);
    await page.keyboard.press("Enter");
    await tabTo(page, firstSlot);
    await page.keyboard.press("Escape");
    assert.equal(await first.evaluate((node) => node === document.activeElement), true);
    assert.equal(await first.getAttribute("aria-pressed"), "false");
    assert.match(await live(page).textContent(), /cancelada/);
    assert.equal(await result(page).isVisible(), false);
    assert.equal(await page.getByRole("heading", { name: "Conceitos relacionados" }).count(), 0);
    for (const [index, [slot, choice]] of choices.entries()) {
      await tabTo(page, option(page, choice), index > 0);
      await page.keyboard.press("Enter");
      await tabTo(page, target(page, slot));
      await page.keyboard.press("Enter");
      assert.ok(await target(page, slot).evaluate((node) => node === document.activeElement));
      assert.ok(await target(page, slot).locator("img").evaluate((img) => img.complete && img.naturalWidth > 0 && !img.alt));
    }
    assert.equal(await board(page).locator("[data-outcome]").count(), 0);
    await tabTo(page, validate(page));
    await page.keyboard.press("Enter");
    const done = heading(page, doneTitle);
    assert.ok(await done.evaluate((node) => node === document.activeElement));
    assert.equal(await board(page).locator('[data-outcome="met"]').count(), choices.length);
    await page.getByRole("region", { name: "Conceitos relacionados" }).getByRole("link").first().waitFor();
    await tabTo(page, page.getByRole("button", { name: "Revisar escolhas", exact: true }));
    await page.keyboard.press("Enter");
    assert.ok(await firstSlot.evaluate((node) => node === document.activeElement));
    await tabTo(page, reset(page));
    await page.keyboard.press("Enter");
    assert.ok(await page.locator("[data-challenge-option]").first().evaluate((node) => node === document.activeElement));
    assert.equal(await page.evaluate(() => window.testLive === document.querySelector("[data-challenge-live]")), true);
    assert.match(await live(page).textContent(), /reiniciada/);
    assert.equal(await board(page).locator("[data-filled]").count(), 0);
    assert.equal(await result(page).isVisible(), false);
  });
}

test("a lista e as peças compartilham estado e aceitam as duas alternativas editoriais", async (t) => {
  const { page, prefix } = await open(t);
  await openChallenge(page, prefix, storage);
  await page.getByText("Consultar características das classes", { exact: true }).click();
  assert.equal(await page.getByRole("table").getByRole("row").count(), 8);
  assert.equal(await page.locator(".aws-challenge-assumptions li").count(), 5);
  assert.ok(await page.getByText(/restaurações padrão \(Standard\)/).isVisible());
  await setWithList(page, { ...correct[storage.id], relatorios: "glacier-instant-retrieval" });
  await validate(page).click();
  assert.ok(await heading(page, doneTitle).isVisible());
  assert.ok(await result(page).getByText(/S3 Standard-IA ou S3 Glacier Instant Retrieval/).isVisible());
  await list(page, "relatorios").selectOption("one-zone-ia");
  assert.ok(!(await result(page).isVisible()));
  assert.match(await live(page).textContent(), /Valide novamente/);
  await validate(page).click();
  assert.ok(await heading(page, wrongTitle).isVisible());
  assert.match(await result(page).textContent(), /A perda física dessa zona pode causar perda dos dados/);
  assert.ok(await result(page).getByText(/ajustar a montagem e valide novamente/).isVisible());
  await list(page, "relatorios").selectOption("standard-ia");
  await validate(page).click();
  assert.ok(await heading(page, doneTitle).isVisible());

  await openChallenge(page, prefix, integration);
  const criteria = page.getByRole("region", { name: "Requisitos", exact: true }).locator("li");
  assert.equal(await criteria.count(), 5);
  for (const requirement of await criteria.all()) assert.ok(await requirement.isVisible());
  assert.ok(await criteria.last().evaluate((requirement) => requirement.compareDocumentPosition(document.getElementById("aws-challenge-validate")) & Node.DOCUMENT_POSITION_FOLLOWING));
  await setWithList(page, { ...correct[integration.id], distribuicao: "eventbridge" });
  assert.ok(!(await page.getByText(/Como as duas soluções são configuradas/).isVisible()));
  await validate(page).click();
  assert.ok(await heading(page, doneTitle).isVisible());
  await page.getByText(/Como as duas soluções são configuradas/).click();
  for (const text of [/Amazon SNS → Amazon SQS → AWS Lambda/, /Amazon EventBridge → Amazon SQS → AWS Lambda/,
    /sqs:SendMessage/, /SSE-SQS.*SSE-KMS.*kms:Decrypt/]) assert.ok(await result(page).getByText(text).first().isVisible());
});

async function clickChoices(page, choices, method = "click") {
  for (const [slot, choice] of Object.entries(choices)) {
    await option(page, choice)[method]();
    await target(page, slot)[method]();
  }
}

async function pointer(touch, page, cdp, source, destination, beforeDrop) {
  const grip = touch ? source.locator(".aws-icon-tile") : source;
  await grip.scrollIntoViewIfNeeded();
  const from = await grip.boundingBox();
  const start = { x: Math.round(from.x + from.width / 2), y: Math.round(from.y + from.height / 2) };
  const touchEvent = (type, point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [point] : [] });
  if (touch) {
    await touchEvent("touchStart", start);
    await touchEvent("touchMove", { x: start.x + 20, y: start.y });
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 12, start.y, { steps: 4 });
  }
  try {
    await page.locator(".aws-challenge-drag-preview").waitFor({ timeout: 3500 });
    await destination.evaluate((node, offset) => {
      node.scrollIntoView({ block: "center" });
      if (offset) window.scrollBy({ top: -offset, behavior: "instant" });
    }, touch && beforeDrop ? 70 : 0);
    const to = await destination.boundingBox();
    const end = { x: Math.round(to.x + to.width / 2), y: Math.round(to.y + to.height / 2) };
    if (touch) await touchEvent("touchMove", end);
    else await page.mouse.move(end.x, end.y, { steps: 8 });
    await destination.locator("xpath=ancestor::*[@data-challenge-drop]").and(page.locator("[data-over]")).waitFor({ timeout: 3500 });
    await beforeDrop?.();
  } finally {
    if (touch) await touchEvent("touchEnd");
    else await page.mouse.up();
  }
}

test("arrastar, trocar, copiar, remover e substituir com mouse preserva os serviços visíveis", async (t) => {
  const { page, prefix, cdp } = await open(t);
  await openChallenge(page, prefix, integration);
  await pointer(false, page, cdp, option(page, "sns"), target(page, "distribuicao"));
  await pointer(false, page, cdp, option(page, "sqs"), target(page, "fila"));
  await pointer(false, page, cdp, option(page, "lambda"), target(page, "processamento"));
  await pointer(false, page, cdp, target(page, "fila"), target(page, "distribuicao"));
  assert.match(await target(page, "distribuicao").textContent(), /Amazon SQS/);
  assert.match(await target(page, "fila").textContent(), /Amazon SNS/);
  await validate(page).click();
  assert.ok(await heading(page, wrongTitle).isVisible());
  assert.match(await result(page).textContent(), /retirar|consulta/);
  const remove = page.getByRole("button", { name: "Remover de Retenção em fila" });
  await remove.click();
  assert.ok(await target(page, "fila").evaluate((node) => node === document.activeElement));
  assert.equal(await result(page).isVisible(), false);
  await pointer(false, page, cdp, target(page, "distribuicao"), target(page, "fila"));
  assert.equal(await target(page, "distribuicao").getAttribute("data-filled"), null);
  await pointer(false, page, cdp, option(page, "eventbridge"), target(page, "distribuicao"));
  await pointer(false, page, cdp, option(page, "sns"), target(page, "distribuicao"));
  await validate(page).click();
  assert.ok(await heading(page, doneTitle).isVisible());

  await openChallenge(page, prefix, storage);
  for (const [slot, choice] of Object.entries(correct[storage.id])) {
    await pointer(false, page, cdp, option(page, choice), target(page, slot));
  }
  await validate(page).click();
  assert.ok(await heading(page, doneTitle).isVisible());
});

test("tela de 390 px com toque permite montar, arrastar pelo ícone, trocar, remover e validar", async (t) => {
  const { page, prefix, cdp } = await open(t, { width: 390, height: 844, touch: true });
  for (const definition of [integration, storage]) {
    await openChallenge(page, prefix, definition);
    const entries = Object.entries(correct[definition.id]);
    await clickChoices(page, Object.fromEntries(entries), "tap");
    await validate(page).tap();
    assert.ok(await heading(page, doneTitle).isVisible());
    await reset(page).tap();
    const [[first, firstChoice], [second, secondChoice]] = entries;
    await pointer(true, page, cdp, option(page, firstChoice), target(page, first));
    await pointer(true, page, cdp, option(page, secondChoice), target(page, second));
    await pointer(true, page, cdp, target(page, first), target(page, second));
    assert.equal((await target(page, first).textContent()).trim(), (await option(page, secondChoice).textContent()).trim());
    assert.ok((await target(page, first).textContent()).includes(definition.options.find(({ id }) => id === secondChoice).name));
    await target(page, second).tap();
    await target(page, first).tap();
    await dropArea(page, second).getByRole("button", { name: /^Remover/ }).tap();
    assert.equal(await target(page, second).getAttribute("data-filled"), null);
    await clickChoices(page, Object.fromEntries(entries.slice(1)), "tap");
    await validate(page).tap();
    assert.ok(await heading(page, doneTitle).isVisible());
  }
});

// Um clique do Playwright pode rolar a página até o botão e mascarar a regressão da #368.
// Confira a área útil e acione pelas coordenadas atuais, sem procurar o botão por rolagem.
async function visibleCenter(control) {
  const box = await control.evaluate((node) => {
    const { left, right, top, bottom } = node.getBoundingClientRect();
    const x = (left + right) / 2, y = (top + bottom) / 2;
    const limit = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom);
    return { x, y, top, bottom, limit, visible: left >= 0 && right <= innerWidth && top >= 0 && bottom <= limit + 1 &&
      [top + 2, y, bottom - 2].every((point) => node.contains(document.elementFromPoint(x, point))) };
  });
  assert.ok(box.visible, `${control} fora da área útil ou coberto: ${JSON.stringify(box)}`);
  return box;
}

for (const [width, id, wrong] of [
  [390, "clf-redes-conectividade", "direct-connect"],
  [320, "clf-economia-da-nuvem", "fixa-pico"],
  [1440, integration.id, "ec2"],
]) {
  test(`#368: consultar, validar e corrigir sem procurar a ação em ${id}, ${width}px`, async (t) => {
    const touch = width < 768;
    const { page, prefix } = await open(t, { width, height: 844, touch, zoom: width === 320, scheme: width === 320 ? "dark" : "light" });
    const definition = challengeDefinitions.get(id);
    const choices = firstSolutions(definition);
    const first = definition.slots[0].id;
    const total = definition.slots.length;
    const activate = async (control) => {
      const { x, y } = await visibleCenter(control);
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    };
    const progress = async (n) => {
      assert.equal(await board(page).locator("progress").evaluate((node) => node.value), n);
      assert.equal(await page.locator("[data-challenge-count]").textContent(), `${n}/${total} preenchidas`);
      assert.equal(await page.locator("[data-challenge-remaining]").textContent(), total - n === 1 ? "Falta 1" : `Faltam ${total - n}`);
    };
    await openChallenge(page, prefix, definition);
    await page.evaluate(() => document.fonts.ready);
    await board(page).evaluate((node) => node.scrollIntoView({ block: "start" }));
    assert.equal(await validate(page).count(), 1);
    await visibleCenter(validate(page));
    await progress(0);
    await activate(page.getByRole("button", { name: "Ver montagem" }));
    const summary = page.getByText("Responder por lista", { exact: true });
    assert.ok(await summary.evaluate((node) => node.parentElement.open && document.activeElement === node));
    await page.keyboard.press("Tab");
    await visibleCenter(list(page, first));
    assert.ok(await list(page, first).evaluate((node) => node.matches(":focus-visible")));
    for (const [slot, choice] of Object.entries(choices)) {
      if (slot !== first) await list(page, slot).selectOption(choice);
    }
    await progress(total - 1);
    await list(page, first).selectOption(wrong);
    await progress(total);
    assert.equal(await board(page).locator("[data-outcome]").count(), 0);
    assert.equal(await result(page).isVisible(), false);
    await target(page, first).evaluate((node) => node.scrollIntoView({ block: "center" }));
    await visibleCenter(target(page, first));
    await activate(validate(page));
    await heading(page, wrongTitle).waitFor();
    const review = page.getByRole("button", { name: "Revisar escolhas" });
    await visibleCenter(review);
    await page.keyboard.press("Tab");
    assert.ok(await review.evaluate((node) => node.matches(":focus-visible")));
    await visibleCenter(review);
    await page.keyboard.press("Enter");
    assert.ok(await target(page, first).evaluate((node) => node.matches(":focus-visible")));
    await visibleCenter(target(page, first));
    await activate(page.getByRole("button", { name: "Ver montagem" }));
    await list(page, first).selectOption(choices[first]);
    assert.equal(await result(page).isVisible(), false);
    await activate(validate(page));
    await heading(page, doneTitle).waitFor();
    await reset(page).click();
    await progress(0);
    await visibleCenter(validate(page));
  });
}

for (const [width, height] of [[320, 720], [390, 844]]) {
  test(`#368: a montagem conserva 65% da tela com as ações à vista em ${width}px e texto a 200%`, async (t) => {
    const { page, prefix } = await open(t, { width, height, touch: true, zoom: true, reducedMotion: "reduce" });
    await openChallenge(page, prefix, integration);
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".aws-challenge-canvas").evaluate((node) => node.scrollIntoView());
    const top = await page.locator(".aws-challenge-controls").evaluate((node) => node.getBoundingClientRect().top);
    assert.ok(top >= height * 0.65, `Área livre para montar: ${top} de ${height}px`);
    for (const control of [page.getByRole("button", { name: "Ver montagem" }), validate(page)]) {
      const box = await visibleCenter(control);
      assert.ok(box.bottom - box.top >= 44);
    }
    await option(page, "lambda").focus();
    for (let i = 0; i < 20 && !(await validate(page).evaluate((node) => node === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
      await visibleCenter(page.locator(":focus"));
    }
    assert.ok(await validate(page).evaluate((node) => node === document.activeElement));
    await visibleCenter(validate(page));
  });
}

test("arrastar por toque rola o diagrama ao manter o ícone perto da borda", async (t) => {
  const { page, prefix, cdp } = await open(t, { width: 390, height: 844, touch: true });
  await openChallenge(page, prefix, integration);
  const grip = option(page, "lambda").locator(".aws-icon-tile");
  await grip.evaluate((node) => node.scrollIntoView({ block: "center" }));
  const box = await grip.boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height / 2);
  const fragment = (type, point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [point] : [] });
  const before = await page.evaluate(() => window.scrollY);
  await fragment("touchStart", { x, y });
  try {
    await fragment("touchMove", { x: x + 20, y });
    await page.locator(".aws-challenge-drag-preview").waitFor();
    await fragment("touchMove", { x, y: 777 });
    await page.waitForFunction((y) => window.scrollY > y + 120, before, { timeout: 20000 });
    await fragment("touchMove", { x, y });
    const destination = target(page, "processamento");
    await destination.evaluate((node) => node.scrollIntoView({ block: "center" }));
    const end = await destination.boundingBox();
    await fragment("touchMove", { x: Math.round(end.x + end.width / 2), y: Math.round(end.y + end.height / 2) });
    await page.locator('[data-challenge-drop="processamento"][data-over]').waitFor();
  } finally {
    await fragment("touchEnd");
  }
  assert.match(await target(page, "processamento").textContent(), /AWS Lambda/);
  assert.equal(await page.locator(".aws-challenge-drag-preview").count(), 0);
});

test("as 19 categorias levam apenas aos serviços do catálogo canônico", async (t) => {
  const { page, prefix } = await open(t, { me: learner });
  const { categories, services } = awsLibraryCertifications[0];
  const results = page.locator("#aws-library-results");
  const cards = results.locator(".aws-library-category-card");
  const serviceLinks = results.locator('a[data-aws-discovery-ref^="s:"]');
  const currentPath = () => new URL(page.url()).searchParams.get("biblioteca");
  await page.goto(prefix + "biblioteca=clf-c02");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 19);
  assert.equal(await serviceLinks.count(), 0);
  for (const { id, name, count } of categories) {
    const route = `clf-c02/categorias/${id}`;
    const link = cards.locator(`xpath=self::a[@data-aws-library-path='${route}']`);
    const expected = services.filter(({ category }) => category === id).map(({ slug }) => `s:${slug}`).sort();
    assert.equal(count, expected.length);
    assert.match(await link.textContent(), new RegExp(`${count} serviço`));
    assert.equal(await link.locator(`img[src$="/categories/${id}.svg"]`).count(), 1);
    await link.press("Enter");
    const title = page.getByRole("heading", { level: 1, name, exact: true });
    await title.waitFor();
    assert.equal(currentPath(), route);
    assert.equal(await cards.count(), 0);
    assert.deepEqual((await serviceLinks.evaluateAll((items) => items.map(({ dataset }) => dataset.awsDiscoveryRef))).sort(), expected, name);
    await page.goBack();
    await cards.first().waitFor();
    assert.equal(currentPath(), "clf-c02");
  }
  await page.goForward();
  await page.getByRole("heading", { level: 1, name: categories.at(-1).name, exact: true }).waitFor();
  await page.reload();
  await serviceLinks.first().waitFor();
  assert.equal(currentPath(), `clf-c02/categorias/${categories.at(-1).id}`);
});

test("catálogo usa a largura disponível e Segurança ocupa a última linha, inclusive a 320 px e texto a 200%", async (t) => {
  const { page, prefix } = await open(t, { width: 2560, scheme: "dark" });
  await page.goto(prefix + "biblioteca=clf-c02");
  const grid = page.locator(".aws-discovery-categories");
  const cards = grid.getByRole("link");
  const starter = page.getByRole("region", { name: "Comece por aqui" });
  const shortcut = page.getByRole("navigation", { name: "Explorar Biblioteca" }).getByRole("link", { name: "Comece por aqui" });
  await grid.waitFor();
  assert.equal(await cards.count(), 19);
  assert.equal(await cards.last().getAttribute("data-aws-library-path"), "clf-c02/categorias/security");
  assert.equal(await starter.count(), 1);
  assert.equal(await starter.locator("ol li").count(), 8);
  assert.equal(await shortcut.isVisible(), false);

  const layout = () => grid.evaluate((list) => {
    const elements = [...list.querySelectorAll(".aws-library-category-card")];
    const cards = elements.map((item) => item.getBoundingClientRect());
    const security = cards.at(-1);
    const words = new Range();
    const broken = elements.flatMap((card) => {
      const node = card.querySelector("strong").firstChild;
      return [...node.textContent.matchAll(/\p{L}[\p{L}\p{M}]+/gu)].flatMap((token) => {
        words.setStart(node, token.index);
        words.setEnd(node, token.index + token[0].length);
        return new Set([...words.getClientRects()].map((line) => Math.round(line.top))).size > 1 ? [token[0]] : [];
      });
    });
    return {
      available: list.closest("#aws-library-discovery").clientWidth,
      grid: list.clientWidth,
      columns: getComputedStyle(list).gridTemplateColumns.split(/\s+/u).length,
      uniform: Math.max(...cards.slice(0, -1).map((card) => card.width)) - Math.min(...cards.slice(0, -1).map((card) => card.width)) <= 1,
      securityFull: Math.abs(security.width - list.clientWidth) <= 1 && cards.slice(0, -1).every((card) => card.bottom <= security.top),
      starterAbove: document.querySelector(".aws-discovery-start").getBoundingClientRect().bottom <= list.getBoundingClientRect().top,
      broken,
      documentFits: document.documentElement.scrollWidth === innerWidth,
    };
  });
  for (const [width, columns] of [[2560, 6], [1920, 6], [1440, 3], [1280, 3], [1024, 2], [768, 2], [430, 1], [390, 1], [360, 1], [320, 1]]) {
    await page.setViewportSize({ width, height: 960 });
    const result = await layout();
    assert.deepEqual(result, {
      available: result.available, grid: result.available, columns, uniform: true, securityFull: true,
      starterAbove: true, broken: [], documentFits: true,
    }, `Grade a ${width} px`);
  }
  await page.setViewportSize({ width: 1024, height: 960 });
  const rail = await page.addStyleTag({ content: ".layout .sidebar { display: none } .layout .main { width: 100% }" });
  assert.equal((await layout()).columns, 3, "O mesmo viewport ganha uma coluna quando o catálogo recebe a largura da barra");
  await rail.evaluate((style) => style.remove());

  await page.setViewportSize({ width: 320, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  assert.deepEqual(await page.locator("html").evaluate((root) => [
    innerWidth, getComputedStyle(root).fontSize, root.dataset.theme,
  ]), [320, "32px", "dark"]);
  const enlarged = await layout();
  assert.deepEqual(enlarged, {
    available: enlarged.available, grid: enlarged.available, columns: 1, uniform: true, securityFull: true,
    starterAbove: true, broken: [], documentFits: true,
  });
  assert.deepEqual(await grid.locator("img").evaluateAll((images) => images.map((img) => {
    const { width, height } = img.getBoundingClientRect();
    return [width, height];
  })), [...Array.from({ length: 18 }, () => [48, 48]), [56, 56]]);
  // O nome do link reúne categoria, contagem e descrição, como na main: o leitor de tela não perde informação.
  const first = grid.getByRole("link", { name: /^Computação 5 serviços Máquinas virtuais/ });
  await tabTo(page, first);
  assert.ok(await first.evaluate((anchor) => {
    const { top, bottom } = anchor.getBoundingClientRect();
    const nav = document.querySelector(".sidebar nav");
    const visibleBottom = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    return anchor.matches(":focus-visible") && getComputedStyle(anchor).outlineStyle === "solid"
      && Math.min(visibleBottom, bottom) > Math.max(0, top);
  }));
  await page.keyboard.press("Enter");
  await heading(page, "Computação").waitFor();
  await page.goBack();
  await grid.waitFor();
  const search = page.getByRole("searchbox", { name: "Buscar na Biblioteca" });
  await search.fill("Route 53");
  await page.getByRole("link", { name: "Amazon Route 53", exact: true }).waitFor();
  assert.equal(await starter.isVisible(), false);
  assert.equal(await shortcut.isVisible(), true);
  await search.fill("");
  await grid.waitFor();
  assert.equal(await starter.isVisible(), true);
  assert.equal(await shortcut.isVisible(), false);
});

test("ícones de catálogo têm tamanho por contexto e as linhas de serviço preservam navegação e metadados", async (t) => {
  const { page, prefix } = await open(t, { width: 320, height: 844, scheme: "dark", me: learner, records: {
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: {
      schema: 1, contents: { "s:ec2": { favorite: true } },
    },
  } });
  const from = (route) => prefix + new URLSearchParams({ biblioteca: route });
  // Linhas com ícone de serviço; fundamentos e comparações usam a mesma linha, sem a coluna do ícone.
  const rows = page.locator("#aws-library-results .aws-discovery-row:not(.aws-discovery-text-row)");
  const cdp = await page.context().newCDPSession(page);
  // O link de cada linha é só o título (nome curto); resumo e marcações ficam fora dele e são lidos como texto.
  const assertIcons = async (list, size) => {
    assert.ok(await list.count() > 0);
    const observed = await list.evaluateAll((rows) => rows.map((row) => {
      const img = row.querySelector(".aws-icon-tile img");
      const link = row.querySelector("a[data-aws-discovery-ref]");
      const { width, height } = img.getBoundingClientRect();
      return [width, height, !link.hasAttribute("aria-label") && link.textContent.trim().length > 0
        && !link.contains(row.querySelector("p")) && !link.contains(row.querySelector(".aws-discovery-row-meta")),
      new URL(img.src).pathname.includes("/assets/aws-icons/")];
    }));
    assert.ok(observed.every(([width, height, named, official]) => width === size && height === size && named && official),
      JSON.stringify(observed));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  };
  await page.goto(from("clf-c02/categorias/compute"));
  await rows.first().waitFor();
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  assert.equal(await page.locator("html").evaluate((root) => getComputedStyle(root).fontSize), "32px");
  for (const category of ["compute", "storage", "networking", "security"]) {
    await page.goto(from(`clf-c02/categorias/${category}`));
    await rows.first().waitFor();
    await assertIcons(rows, 48);
  }
  await page.goto(from("clf-c02/servicos-a-z"));
  await rows.first().waitFor();
  assert.equal(await rows.count(), 24);
  await assertIcons(rows, 48);
  await page.goto(from("clf-c02"));
  const search = page.getByRole("searchbox", { name: "Buscar na Biblioteca" });
  await search.fill("Route 53");
  const dns = rows.filter({ hasText: "Amazon Route 53" });
  await dns.waitFor();
  await assertIcons(rows, 44);
  await search.fill("");
  await page.getByText("Filtros de conteúdo", { exact: true }).press("Enter");
  await page.getByRole("checkbox", { name: "Favoritos", exact: true }).check();
  const ec2 = rows.filter({ hasText: "Amazon EC2" });
  await ec2.waitFor();
  await assertIcons(ec2, 48);
  assert.ok(await ec2.getByText("Favorito", { exact: true }).isVisible());
  await ec2.getByText(/\d+ questões? relacionadas?/).waitFor();
  // A linha inteira abre a ficha: o clique no resumo, fora do título, chega ao link estendido.
  await ec2.locator("p").scrollIntoViewIfNeeded();
  const summary = await ec2.locator("p").boundingBox();
  await page.mouse.click(summary.x + 4, summary.y + summary.height / 2);
  await heading(page, "Amazon EC2 (Elastic Compute Cloud)").waitFor();
  const headerIcon = page.locator(".aws-library-service-detail > .aws-library-detail-heading > .aws-icon-tile img");
  assert.equal(await headerIcon.evaluate((img) => img.getBoundingClientRect().width), 56);
});

test("resultados de busca: serviços, fundamentos e comparações com a mesma hierarquia, link pelo título e foco visível", async (t) => {
  const { page, prefix } = await open(t, { width: 1440, scheme: "dark" });
  await page.goto(prefix + "biblioteca=clf-c02");
  await page.getByRole("searchbox", { name: "Buscar na Biblioteca" }).fill("armazenamento");
  const results = page.locator("#aws-library-results");
  await results.getByRole("heading", { name: "Comparações", exact: true }).waitFor();
  const rows = await results.locator(".aws-discovery-row").evaluateAll((items) => items.map((row) => {
    const link = row.querySelector("a[data-aws-discovery-ref]");
    const summary = row.querySelector("p");
    const size = (node) => parseFloat(getComputedStyle(node).fontSize);
    return {
      kind: link.dataset.awsDiscoveryRef[0],
      named: !link.hasAttribute("aria-label") && !link.contains(summary) && link.textContent.trim().length > 0,
      hierarchy: size(link) > size(summary) && getComputedStyle(link).fontWeight === "700",
    };
  }));
  assert.deepEqual([...new Set(rows.map(({ kind }) => kind))].sort(), ["c", "f", "s"]);
  assert.ok(rows.every(({ named, hierarchy }) => named && hierarchy), JSON.stringify(rows));

  // O contorno fica no título focado e a linha inteira ganha destaque; no celular, o título focado para acima da
  // barra inferior fixa, e a área clicável do link estendido cobre a linha.
  const fundamental = results.getByRole("link", { name: "Classes de armazenamento e ciclo de vida do S3", exact: true });
  const focusState = () => fundamental.evaluate((link) => {
    const row = link.closest(".aws-discovery-row");
    const box = link.getBoundingClientRect();
    const nav = document.querySelector(".sidebar nav");
    const visibleBottom = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const after = getComputedStyle(link, "::after");
    return {
      ring: link.matches(":focus-visible") && getComputedStyle(link).outlineStyle === "solid" && parseFloat(getComputedStyle(link).outlineWidth) >= 2,
      highlighted: getComputedStyle(row).backgroundColor !== getComputedStyle(row.parentElement).backgroundColor,
      inView: box.top >= 0 && box.bottom <= visibleBottom,
      clickArea: Math.abs(parseFloat(after.width) - row.getBoundingClientRect().width) <= 1,
    };
  });
  await tabTo(page, fundamental);
  assert.deepEqual(await focusState(), { ring: true, highlighted: true, inView: true, clickArea: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("searchbox", { name: "Buscar na Biblioteca" }).focus();
  await tabTo(page, fundamental);
  assert.deepEqual(await focusState(), { ring: true, highlighted: true, inView: true, clickArea: true });
  await page.keyboard.press("Enter");
  await heading(page, "Classes de armazenamento e ciclo de vida do S3").waitFor();
});

test("aluno, instrutor e administrador encontram Desafios na navegação da Biblioteca", async (t) => {
  for (const [role, options] of [
    ["student", {}],
    ["instructor", { width: 390, height: 844, touch: true, scheme: "dark" }],
    ["admin", { width: 320, height: 800, zoom: true }],
  ]) {
    const me = { userId: `fixture-${role}`, email: `${role}@example.test`, roles: [role] };
    const { page, prefix } = await open(t, { ...options, me });
    await page.goto(prefix + "biblioteca=clf-c02/categorias");
    await page.locator(".aws-library-category-card").first().waitFor();
    assert.equal(await page.locator(".aws-library-category-card").count(), 19, role);
    assert.equal(await page.locator('#aws-library-results [data-aws-discovery-ref^="s:"]').count(), 0, role);
    // #164: a barra lateral contextual da Biblioteca também leva ao catálogo de Desafios.
    assert.equal(await page.locator(".sidebar [data-library-items] a[data-aws-library-path=\"clf-c02/desafios\"]").count(), 1, role);
    // A barra horizontal de áreas saiu da página: as cinco opções ficam só no menu contextual.
    assert.equal(await page.locator(".aws-library-page nav a[data-aws-library-path$=\"/desafios\"]").count(), 0, role);
    const nav = await libraryAreas(page, options.touch ? (toggle) => toggle.tap() : undefined);
    const challenge = nav.getByRole("link", { name: "Desafios", exact: true });
    assert.deepEqual((await nav.getByRole("link").allTextContents()).map((text) => text.trim()), areaNames, role);
    // Na gaveta (celular), a lista pode rolar com texto ampliado: o link é levado à vista e precisa caber inteiro.
    if (await page.locator("#library-navigation[open]").count()) await challenge.scrollIntoViewIfNeeded();
    assert.ok(await challenge.evaluate((element) => {
      const link = element.getBoundingClientRect();
      // A gaveta é modal e fica acima da barra inferior; fora dela, o link não pode ficar atrás da barra.
      const footer = element.closest("dialog") ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bottom-nav-height")) || 0;
      return link.top >= 0 && link.bottom <= innerHeight - footer && link.right <= innerWidth;
    }), role);
    if (options.touch) await challenge.tap();
    else await challenge.press("Enter");
    await page.locator(".aws-challenge-catalog article").first().waitFor();
    assert.equal(await page.locator(".aws-challenge-catalog article").count(), total, role);
    assert.equal(await page.locator('[data-library-items] a[data-aws-library-path="clf-c02/desafios"]').getAttribute("aria-current"), "page", role);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), role);
  }
});

test("Jornada prioriza o desafio da próxima leitura sobre o do último conteúdo consultado", async (t) => {
  const { page, prefix } = await open(t, { me: learner, records: {
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: { schema: 1, contents: {}, lastViewed: { key: "f:integracao-e-eventos", at: Date.now() } },
  } });
  await page.goto(prefix + "jornada=clf-c02");
  const suggestion = page.getByRole("region", { name: "O que estudar hoje" })
    .getByRole("link", { name: "benefícios e economia da nuvem", exact: true });
  await suggestion.waitFor();
  assert.equal(await suggestion.getAttribute("data-aws-library-path"), challengePath("clf-economia-da-nuvem"));
  await suggestion.click();
  await heading(page, "Benefícios e economia da nuvem").waitFor();
});

test("catálogo, tarefas, fichas, fundamentos, comparações e Jornada mantêm as rotas CLF-C02", async (t) => {
  // Sem leituras iniciais pendentes, a Jornada sugere o desafio do último tema consultado.
  const contents = Object.fromEntries(studyStartPath.map((key) => [key, { studiedAt: Date.now() - 1000 }]));
  const { page, prefix } = await open(t, { me: learner, records: {
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: { schema: 1, contents, lastViewed: { key: "f:integracao-e-eventos", at: Date.now() } },
  } });
  await page.goto(prefix + "biblioteca=clf-c02");
  await page.getByRole("link", { name: "Por tarefa do guia", exact: true }).click();
  await page.locator("#aws-domain-3 > summary").click();
  for (const definition of [storage, integration]) {
    const task = page.locator(`[id="aws-task-${definition.task}"]`);
    await task.locator("summary").click();
    assert.ok(await task.getByRole("link", { name: /Desafio de/ }).isVisible());
  }
  await (await libraryAreas(page)).getByRole("link", { name: "Desafios", exact: true }).click();
  await page.locator(".aws-challenge-catalog").waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), total);
  // #164: a barra lateral contextual tem exatamente um link de navegação explícita para Desafios.
  assert.equal(await page.locator(".sidebar").getByRole("link", { name: /Desafios/ }).count(), 1);
  for (const [route, definition] of [
    ["clf-c02/s3", storage], ["clf-c02/fundamentos/classes-do-s3", storage], ["clf-c02/comparador/classes-do-s3", storage],
    ["clf-c02/sqs", integration], ["clf-c02/fundamentos/integracao-e-eventos", integration], ["clf-c02/comparador/mensageria-e-eventos", integration],
  ]) {
    await page.goto(prefix + new URLSearchParams({ biblioteca: route }));
    const link = page.getByRole("region", { name: "Aplique este conteúdo" }).getByRole("link", { name: definition.title });
    await link.click();
    await heading(page, definition.title).waitFor();
    await page.goBack();
    await link.waitFor();
  }
  await page.goto(prefix + "jornada=clf-c02");
  const suggestion = page.getByRole("region", { name: "O que estudar hoje" })
    .getByRole("link", { name: "integração de aplicações", exact: true });
  await suggestion.waitFor();
  assert.equal(await suggestion.getAttribute("data-aws-library-path"), challengePath(integration.id));
  await suggestion.click();
  await heading(page, integration.title).waitFor();
  await page.goto(prefix + "biblioteca=saa-c03/desafios");
  assert.equal(await page.locator("[data-challenge-root]").count(), 0);
  await page.goto(prefix + "biblioteca=clf-c02/desafios/ausente");
  await heading(page, "Desafio indisponível").waitFor();
});

test("filtros de domínio e tarefa: URL, teclado, foco, contagem, estado vazio e 320 px com texto a 200% no tema escuro", async (t) => {
  const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true, scheme: "dark" });
  const filters = page.getByRole("navigation", { name: "Filtrar desafios" });
  const count = page.locator(".aws-challenge-filter-count");
  await page.goto(catalogUrl(prefix));
  await page.locator(".aws-challenge-catalog").waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), total);
  assert.match(await count.textContent(), new RegExp(`^${total} desafios\\.`));
  assert.equal(await filters.locator('[aria-current="true"]').count(), 1);
  assert.match(await filters.locator('[aria-current="true"]').textContent(), new RegExp(`^Todos \\(${total}\\)`));
  // Teclado: Enter abre o filtro de domínio; o endereço, o foco e a contagem seguem o filtro.
  const domain = filters.getByRole("link", { name: new RegExp(`^Tecnologia e serviços da nuvem \\(${inDomain("tecnologia-servicos")}\\)$`) });
  await tabTo(page, domain);
  await page.keyboard.press("Enter");
  await page.waitForURL(/biblioteca=clf-c02%2Fdesafios%2Fdominio%2Ftecnologia-servicos$/);
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), inDomain("tecnologia-servicos"));
  assert.ok(await page.locator("h1").evaluate((node) => node === document.activeElement));
  // Segunda onda: a tarefa 3.6 tem os dois desafios de armazenamento, o V1 primeiro; a O6 (#236) a tem como secundária e é a terceira.
  assert.equal(await filters.getByRole("link", { name: /^Tarefa 3\.6 \(3\)$/ }).count(), 1);
  await filters.getByRole("link", { name: /^Tarefa 3\.6 \(3\)$/ }).click();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), 3);
  assert.match(await count.textContent(), /^3 desafios neste filtro\./);
  await page.locator(".aws-challenge-catalog-card h2", { hasText: storage.title }).waitFor();
  await page.locator(".aws-challenge-catalog-card h2", { hasText: "Onde guardar os dados da loja?" }).waitFor();
  await page.locator(".aws-challenge-catalog-card h2", { hasText: "Encontre o risco na Livraria Ipê" }).waitFor();
  // Recarregar e voltar preservam o filtro.
  await page.reload();
  await page.locator(".aws-challenge-catalog").waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), 3);
  await page.goBack();
  await page.locator(".aws-challenge-catalog").waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), inDomain("tecnologia-servicos"));
  // Terceira onda: a tarefa 3.1 deixou de estar vazia e passou a ter um desafio (nenhuma das 19 tarefas está sem desafio).
  await filters.getByRole("link", { name: /^Tarefa 3\.1 \(1\)$/ }).click();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), 1);
  assert.match(await count.textContent(), /^1 desafio neste filtro\./);
  await page.locator(".aws-challenge-catalog-card h2", { hasText: "Implantação e operação na AWS" }).waitFor();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  assert.ok(overflow);
  await filters.getByRole("link", { name: new RegExp(`^Todos \\(${total}\\)`) }).click();
  await page.locator(".aws-challenge-catalog article").first().waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), total);
  // Filtros inexistentes caem na página indisponível, sem desafio algum.
  for (const route of ["clf-c02/desafios/dominio/outro", "clf-c02/desafios/dominio/tecnologia-servicos/4.1"]) {
    await page.goto(prefix + new URLSearchParams({ biblioteca: route }));
    await heading(page, "Página indisponível").waitFor();
  }
});

// Teste parametrizado pelo registro: todo desafio registrado abre, cabe em 320 px a 200% nos dois temas e é resolvido
// pela lista com a primeira opção válida de cada posição, sem erros de console nem requisições externas.
for (const scheme of ["light", "dark"]) {
  test(`todo desafio do registro abre, resolve pela lista e cabe em 320 px a 200% (${scheme})`, async (t) => {
    const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true, scheme });
    for (const definition of challengeDefinitions.values()) {
      await openChallenge(page, prefix, definition);
      assert.equal(await page.locator("[data-challenge-root]").getAttribute("data-challenge-root"), definition.id);
      const choices = firstSolutions(definition);
      await setWithList(page, choices);
      await validate(page).click();
      await heading(page, doneTitle).waitFor();
      assert.equal(await board(page).locator('[data-outcome="unmet"]').count(), 0, definition.id);
      const fit = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.ok(fit, `${definition.id} excede a largura de 320 px`);
    }
  });
}

// OP 5 (#138, 7665416697 e 7667553352) e OP 4 (#152, 7665429796): a 320 px com texto a 200%, nenhuma palavra visível é
// partida no meio. A medida usa o CSS efetivo, por Range caractere a caractere, sem trocar regras da página: uma palavra
// pode mudar de linha só depois de um hífen do texto ou num ponto que o hifenizador do navegador aceita para ela.
const unbrokenWords = (page) => page.locator("[data-challenge-root]").evaluate(brokenWords);

for (const scheme of ["light", "dark"]) {
  test(`a 320 px com texto a 200%, nenhuma palavra dos ${total} desafios é partida no meio (${scheme})`, async (t) => {
    const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true, scheme });
    for (const definition of challengeDefinitions.values()) {
      await openChallenge(page, prefix, definition);
      const empty = await page.locator(".aws-challenge-empty-label").first().textContent();
      assert.equal(empty, definition.layout.choiceLabel ?? (definition.layout.kind === "cards" ? "Escolher classe" : "Escolher serviço"), definition.id);
      if (definition.layout.reuseNote && !definition.scenarioRequirements) {
        assert.equal(await page.locator(".aws-challenge-scenario").getByText(definition.layout.reuseNote, { exact: true }).count(), 1, definition.id);
      }
      assert.deepEqual(await unbrokenWords(page), [], `${definition.id}: enunciado`);
      await page.getByText("Responder por lista", { exact: true }).click();
      const rule = await page.locator("#aws-challenge-palette-rule").textContent();
      assert.equal(await page.locator(".aws-challenge-list .aws-challenge-palette-rule").textContent(), rule, definition.id);
      assert.deepEqual(await unbrokenWords(page), [], `${definition.id}: lista aberta`);
      await setWithList(page, firstSolutions(definition));
      await validate(page).click();
      await heading(page, doneTitle).waitFor();
      assert.deepEqual(await unbrokenWords(page), [], `${definition.id}: retorno`);
    }
  });
}

test("as datas de revisão dos oito desafios V3 permanecem inteiras a 320 px com texto a 200%", async (t) => {
  const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true, scheme: "dark" });
  const dates = [];
  for (const id of v3ChallengeIds) {
    const definition = challengeDefinitions.get(id);
    await openChallenge(page, prefix, definition);
    await page.addStyleTag({ content: `:root { --font-ui: Verdana, "DejaVu Sans", sans-serif; }` });
    await page.evaluate(() => document.fonts.ready);
    await setWithList(page, firstSolutions(definition));
    await validate(page).click();
    await heading(page, doneTitle).waitFor();
    const summary = result(page).locator("summary").filter({ hasText: /^Referências oficiais/ });
    dates.push({ id, expectedDate: definition.factsCheckedAt, ...await summary.evaluate(reviewDateLayout) });
  }
  assert.deepEqual(
    dates.map(({ rects, fits, fitsSummary, fitsPanel, text, datetime, expectedDate }) =>
      [rects, fits, fitsSummary, fitsPanel, Boolean(text) && datetime === expectedDate]),
    v3ChallengeIds.map(() => [1, true, true, true, true]),
    JSON.stringify(dates),
  );
});

test("o parecer da BioSul recebe premissas sem gabarito e explica a escolha só após validar", async (t) => {
  const definition = challengeDefinitions.get("clf-responsavel-pelo-orcamento");
  const slot = "carga-plana-amortizada";
  const choice = "migrar-presumindo-desconto";
  const feedback = definition.slots.find(({ id }) => id === slot).assessments[choice].explanation;
  const { page, prefix } = await open(t);
  await openChallenge(page, prefix, definition);
  const premises = page.getByRole("region", { name: "Hipóteses do exercício" });
  const premisesText = await premises.innerText();
  assert.match(premisesText, /mais de uma (decisão|recomendação)/i);
  assert.doesNotMatch(premisesText, /são aceitos|o erro é migrar no escuro/i);

  await setWithList(page, { ...firstSolutions(definition), [slot]: choice });
  assert.equal(await board(page).locator("[data-outcome]").count(), 0);
  assert.equal(await page.getByText(feedback, { exact: true }).count(), 0);

  await validate(page).click();
  await heading(page, wrongTitle).waitFor();
  assert.equal(await dropArea(page, slot).getAttribute("data-outcome"), "unmet");
  assert.ok(await result(page).getByText(feedback, { exact: true }).isVisible());
});

// Desafios novos (não V1): teclado, foco, aria-live e dicas durante exame ativo.
const newDefinitions = [...challengeDefinitions.values()].filter(({ legacy }) => !legacy);

for (const definition of newDefinitions) {
  test(`${definition.title} (registro) abre com foco no título e funciona por teclado com aria-live`, async (t) => {
    const { page, prefix } = await open(t);
    await openChallenge(page, prefix, definition);
    await page.evaluate(() => window.testLive = document.querySelector("[data-challenge-live]"));
    const choices = Object.entries(firstSolutions(definition));
    assert.equal(await page.locator("[data-challenge-live]").getAttribute("aria-live"), "polite");
    assert.equal(await page.locator("[data-challenge-live]").getAttribute("role"), "status");
    // Foco ao abrir: o título da página é focável (tabindex -1) e a navegação por Tab começa antes dos controles do desafio.
    assert.equal(await page.locator("h1").first().getAttribute("tabindex"), "-1");
    assert.equal(await page.locator("[data-challenge-option]").first().evaluate((node) => node === document.activeElement), false);
    for (const [index, [slot, choice]] of choices.entries()) {
      await tabTo(page, option(page, choice), index > 0);
      await page.keyboard.press("Enter");
      assert.equal(await option(page, choice).getAttribute("aria-pressed"), "true");
      await tabTo(page, target(page, slot));
      await page.keyboard.press("Enter");
      assert.ok(await target(page, slot).evaluate((node) => node === document.activeElement));
      assert.match(await live(page).textContent(), /\S/);
    }
    await tabTo(page, validate(page));
    await page.keyboard.press("Enter");
    assert.ok(await heading(page, doneTitle).evaluate((node) => node === document.activeElement));
    assert.equal(await board(page).locator('[data-outcome="unmet"]').count(), 0);
    assert.equal(await page.evaluate(() => window.testLive === document.querySelector("[data-challenge-live]")), true);
    await tabTo(page, page.getByRole("button", { name: "Revisar escolhas", exact: true }));
    await page.keyboard.press("Enter");
    await tabTo(page, reset(page));
    await page.keyboard.press("Enter");
    assert.match(await live(page).textContent(), /reiniciada/);
  });
}

test("dicas dos desafios novos ficam ocultas durante exame ativo e os V1 não mudam", async (t) => {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  const hints = (page) => page.getByText("Ver dicas", { exact: true });
  const quiet = await open(t, { me: learner });
  for (const definition of challengeDefinitions.values()) {
    await openChallenge(quiet.page, quiet.prefix, definition);
    assert.ok(await hints(quiet.page).isVisible(), `${definition.id}: dicas visíveis sem exame`);
  }
  const { page, prefix } = await open(t, { me: learner, records: { [practiceKey(learner.email, exam.id)]: model } });
  for (const definition of challengeDefinitions.values()) {
    await openChallenge(page, prefix, definition);
    assert.equal(await hints(page).isVisible(), Boolean(definition.legacy), `${definition.id}: dicas com exame ativo`);
    assert.equal(await page.locator("[data-challenge-hints]:visible").count(), 0, definition.id);
  }
  // A regra não depende de a página ter sido aberta antes do exame: ele começa em outra aba.
  const [definition] = newDefinitions;
  await openChallenge(quiet.page, quiet.prefix, definition);
  assert.ok(await hints(quiet.page).isVisible());
  const other = await quiet.page.context().newPage();
  await other.goto(quiet.prefix + "biblioteca=clf-c02/sns");
  await other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key: practiceKey(learner.email, exam.id), model });
  await hints(quiet.page).waitFor({ state: "hidden" });
  // O conteúdo editorial das dicas não muda: a lista continua no DOM, só oculta.
  assert.equal(await quiet.page.locator("[data-challenge-hints] li").count(), definition.hints.length);
  // Ao encerrar o exame (a chave some em outra aba), as dicas voltam, sem perder a tentativa em andamento.
  await other.evaluate((key) => localStorage.removeItem(key), practiceKey(learner.email, exam.id));
  await hints(quiet.page).waitFor({ state: "visible" });
  await other.close();
});

for (const width of [390, 320]) {
  test(`exame em outra aba transfere o foco da dica V2 para Validar solução a ${width}px`, async (t) => {
    const { page, prefix } = await open(t, { me: learner, width, height: 844, zoom: width === 320, scheme: "dark" });
    const [exam] = practiceExamsFor("clf-c02", "easy");
    const key = practiceKey(learner.email, exam.id);
    const model = freshPractice(exam.id);
    startPractice(model, { mode: "exam" }, Date.now() - 1000);
    const other = await page.context().newPage();
    await other.goto(catalogUrl(prefix));
    await openChallenge(page, prefix, challengeDefinitions.get("clf-central-seguranca"));
    if (width === 320) assert.equal(await page.evaluate(() => getComputedStyle(document.body).fontSize), "32px");
    const hint = page.locator("[data-challenge-hints] summary");
    await tabTo(page, hint);
    await page.keyboard.press("Enter");
    assert.ok(await hint.evaluate((node) => node === document.activeElement && node.parentElement.open));
    const begin = () => other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
    const end = () => other.evaluate((key) => localStorage.removeItem(key), key);
    await begin();
    await hint.waitFor({ state: "hidden" });
    assert.ok(await validate(page).evaluate((node) => {
      const { top, bottom, left, right } = node.getBoundingClientRect();
      return node === document.activeElement && top >= 0 && bottom <= innerHeight && left >= 0 && right <= innerWidth
        && node.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
    }), "Validar solução deve estar focado, visível e desobstruído");
    assert.equal(await result(page).isVisible(), false);
    await end();
    await hint.waitFor({ state: "visible" });
    assert.ok(await validate(page).evaluate((node) => node === document.activeElement));
    await tabTo(page, reset(page));
    await begin();
    await hint.waitFor({ state: "hidden" });
    assert.ok(await reset(page).evaluate((node) => node === document.activeElement), "não roubar foco fora das dicas");
  });
}

test("dicas dos desafios novos: pelo menu do catálogo com exame ativo, e retorno depois do exame", async (t) => {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  const key = practiceKey(learner.email, exam.id);
  const { page, prefix } = await open(t, { me: learner, records: { [key]: model } });
  const hints = page.getByText("Ver dicas", { exact: true });
  for (const definition of challengeDefinitions.values()) {
    await page.goto(catalogUrl(prefix));
    await page.locator(".aws-challenge-catalog").waitFor();
    await page.locator(`.aws-challenge-catalog a[data-aws-library-path="${challengePath(definition.id)}"]`).click();
    await heading(page, definition.title).waitFor();
    await board(page).waitFor();
    assert.equal(await hints.isVisible(), Boolean(definition.legacy), `${definition.id}: pelo menu, com exame ativo`);
  }
  // Encerrado o exame (a chave some em outra aba), o catálogo leva a desafios com as dicas de volta.
  const other = await page.context().newPage();
  await other.goto(prefix + "biblioteca=clf-c02/sns");
  await other.evaluate((key) => localStorage.removeItem(key), key);
  // A página aberta (último desafio do registro, novo) mostra as dicas de volta pelo evento de armazenamento.
  await hints.waitFor({ state: "visible" });
  await (await libraryAreas(page)).getByRole("link", { name: "Desafios", exact: true }).click();
  await page.locator(".aws-challenge-catalog").waitFor();
  for (const definition of newDefinitions) {
    await page.locator(`.aws-challenge-catalog a[data-aws-library-path="${challengePath(definition.id)}"]`).click();
    await heading(page, definition.title).waitFor();
    await board(page).waitFor();
    await hints.waitFor({ state: "visible" });
    await page.goBack();
    await page.locator(".aws-challenge-catalog").waitFor();
  }
});

test("exame em andamento suprime recomendações de desafios nos pontos de entrada", async (t) => {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  const { page, prefix } = await open(t, { me: learner, records: {
    [practiceKey(learner.email, exam.id)]: model,
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: { schema: 1, contents: {}, lastViewed: { key: "f:integracao-e-eventos", at: Date.now() } },
  } });
  await page.goto(prefix + "jornada=clf-c02");
  await page.getByRole("link", { name: "Retomar simulado" }).waitFor();
  // #164: recomendação é qualquer link para Desafios fora do menu contextual da Biblioteca (navegação explícita, com
  // asserção própria). O localizador continua valendo para a página inteira na Jornada e no modo foco.
  const recommendations = page.locator('a[data-aws-library-path*="/desafios"]:visible:not([data-library-items] a)');
  const sidebarChallenges = page.locator('.sidebar a[data-aws-library-path*="/desafios"]:visible');
  assert.equal(await recommendations.count(), 0);
  await page.goto(prefix + new URLSearchParams({ simulados: practiceExamPath(exam) }));
  await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
  await page.locator(".practice-focus").waitFor();
  assert.equal(await recommendations.count(), 0);
  // Serviços e fundamentos que os desafios novos referenciam também precisam suprimir a sugestão.
  const newRoutes = [...new Set(newDefinitions.flatMap(({ related }) => related.filter((ref) => ref.startsWith("s:")).map((ref) => `clf-c02/${ref.slice(2)}`)))];
  assert.ok(newRoutes.length >= 5);
  for (const route of ["clf-c02", "clf-c02/tarefas", "clf-c02/sqs", "clf-c02/fundamentos/integracao-e-eventos", "clf-c02/comparador/mensageria-e-eventos", ...newRoutes]) {
    await page.goto(prefix + new URLSearchParams({ biblioteca: route }));
    await page.locator(".aws-library-page h1").waitFor();
    if (route.endsWith("/tarefas")) {
      await page.locator("#aws-domain-3 > summary").click();
      await page.locator('[id="aws-task-3.8"] > summary').click();
    }
    assert.equal(await page.locator('[data-aws-challenge-suggestion] a:visible').count(), 0);
    const catalogTab = (await libraryAreas(page)).getByRole("link", { name: "Desafios", exact: true });
    assert.ok(await catalogTab.isVisible());
    // #164 fatia 2: sem a barra horizontal, nenhum link para Desafios no conteúdo durante o exame; a navegação explícita
    // fica só no menu contextual (asserção seguinte).
    assert.equal(await recommendations.count(), 0, "nenhuma recomendação de Desafios no conteúdo durante o exame");
    assert.deepEqual(await sidebarChallenges.evaluateAll((links) => links.map((link) => link.dataset.awsLibraryPath)), ["clf-c02/desafios"],
      "a barra lateral mantém só o link explícito ao catálogo de Desafios");
  }
  await page.goto(catalogUrl(prefix));
  await heading(page, "Desafios conceituais AWS").waitFor();
});

test("a Biblioteca oculta recomendações se um exame inicia em outra aba", async (t) => {
  const { page, prefix } = await open(t, { me: learner });
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  await page.goto(prefix + "biblioteca=clf-c02/sqs");
  const link = page.getByRole("region", { name: "Aplique este conteúdo" }).getByRole("link", { name: integration.title });
  await link.focus();
  const other = await page.context().newPage();
  await other.goto(prefix + "biblioteca=clf-c02/sns");
  await other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), {
    key: practiceKey(learner.email, exam.id), model,
  });
  await link.waitFor({ state: "hidden" });
  assert.ok(await page.locator(".aws-library-page h1").evaluate((node) => node === document.activeElement));
});

// #309 (opção B da OWNER_DECISION de 21/12/2026): nas práticas guiadas dos Fundamentos, o exame ativo oculta pistas,
// caso resolvido, verificação e retorno já mostrado, na abertura, pela navegação interna e quando começa em outra aba.
// Terceira fatia: classes do S3 (cenários em acordeão, só o primeiro aberto) e 7 Rs.
const guidedTopics = ["integracao-e-eventos", "criptografia", "classes-do-s3", "estrategias-de-migracao"];
const guidedExam = () => {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  return { key: practiceKey(learner.email, exam.id), model };
};
// Texto que um leitor de tela ou o aluno alcançaria na prática: innerText ignora o que está com display none.
const practiceText = (page) => page.locator(".aws-library-page").innerText();

test("#309: com exame ativo, as práticas guiadas abrem sem pistas, caso resolvido, verificação nem retorno, também pela navegação interna", async (t) => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  const { key, model } = guidedExam();
  const { page, prefix } = await open(t, { me: learner, records: { [key]: model } });
  const quickPractice = "[data-learning-quick-domain] a[data-study-guidance][data-challenge-hints]";
  const assertBlocked = async (topicId, how) => {
    const practice = decisionScenarios[topicId];
    const where = `${topicId} (${how})`;
    await page.locator(`[data-decision="${practice.items.at(-1).id}"]`).waitFor({ state: "attached" });
    const guidedPractice = page.locator('section[aria-labelledby="aws-library-foundation-practice"]');
    assert.equal(await guidedPractice.locator("[data-challenge-hints]").count(), 1 + 3 * practice.items.length, where);
    const quick = page.locator(quickPractice);
    await quick.waitFor({ state: "attached" });
    assert.equal(await quick.isVisible(), false, where);
    assert.equal(await page.locator(".aws-library-page [data-challenge-hints]:visible").count(), 0, where);
    assert.equal(await page.getByRole("button", { name: "Verificar resposta" }).count(), 0, where);
    assert.equal(await page.getByText("Ver um caso resolvido", { exact: true }).isVisible(), false, where);
    assert.doesNotMatch(await practiceText(page), /Pista 1 de 2|Ver um caso resolvido|A resposta é/, where);
    // Situações e opções continuam à vista. No S3 elas ficam em acordeão, com o primeiro cenário aberto.
    const inView = topicId === "classes-do-s3" ? practice.items.slice(0, 1) : practice.items;
    const options = (items) => items.reduce((sum, item) => sum + item.options.length, 0);
    assert.equal(await page.locator(".aws-decisions").getByRole("radio").count(), options(inView), where);
    assert.equal(await page.locator(".aws-decisions input[type=radio]").count(), options(practice.items), where);
  };
  for (const topicId of guidedTopics) {
    await page.goto(prefix + `biblioteca=clf-c02/fundamentos/${topicId}`);
    await assertBlocked(topicId, "abertura direta");
  }
  // Navegação interna: do catálogo de Fundamentos, sem recarregar a página.
  await page.goto(prefix + "biblioteca=clf-c02/fundamentos");
  for (const topicId of guidedTopics) {
    await page.locator(`a[data-aws-library-path="clf-c02/fundamentos/${topicId}"]`).first().click();
    await assertBlocked(topicId, "navegação interna");
    await page.goBack();
    await page.locator(`a[data-aws-library-path="clf-c02/fundamentos/${topicId}"]`).first().waitFor();
  }
  // As práticas sem caso resolvido nem pistas não mudam com o exame: o botão continua.
  await page.locator('a[data-aws-library-path="clf-c02/fundamentos/well-architected"]').first().click();
  await page.getByRole("button", { name: "Verificar resposta" }).first().waitFor();

  const withoutExam = await open(t, { me: learner });
  for (const topicId of guidedTopics) {
    await withoutExam.page.goto(withoutExam.prefix + `biblioteca=clf-c02/fundamentos/${topicId}`);
    await withoutExam.page.locator(quickPractice).waitFor({ state: "visible" });
  }
});

for (const view of [{ width: 1440 }, { width: 390, height: 844, touch: true }, { width: 320, height: 844, zoom: true, scheme: "dark" }]) {
  test(`#309: exame em outra aba recolhe verificação e retorno das práticas guiadas, com foco na opção marcada, a ${view.width}px`, async (t) => {
    const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
    const { key, model } = guidedExam();
    const { page, prefix } = await open(t, { me: learner, ...view });
    const other = await page.context().newPage();
    await other.goto(prefix + "biblioteca=clf-c02/sns");
    const begin = () => other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
    const end = () => other.evaluate((key) => localStorage.removeItem(key), key);
    for (const topicId of guidedTopics) {
      const practice = decisionScenarios[topicId];
      const [item] = practice.items;
      const wrong = item.options.find((option) => option !== item.answer);
      const where = `${topicId} a ${view.width}px`;
      await page.goto(prefix + `biblioteca=clf-c02/fundamentos/${topicId}`);
      const scenario = page.locator(`[data-decision="${item.id}"]`);
      const button = scenario.getByRole("button", { name: "Verificar resposta" });
      const feedback = scenario.locator(".aws-decision-feedback");
      const example = page.getByText("Ver um caso resolvido", { exact: true });
      const hint = scenario.getByText("Pista 1 de 2", { exact: true });
      await button.waitFor();
      // Sem exame: o aluno escolhe e verifica pelo teclado; o retorno aparece.
      await scenario.locator(`input[value="${wrong}"]`).focus();
      await page.keyboard.press("Space");
      await button.focus();
      await page.keyboard.press("Enter");
      const shown = await feedback.innerText();
      assert.match(shown, /^Ainda não\. A resposta é /, where);
      assert.ok(await example.isVisible() && await hint.isVisible(), where);
      // O exame começa em outra aba: tudo o que ajuda ou revela some, e o foco fica na opção marcada, à vista.
      await begin();
      await button.waitFor({ state: "hidden" });
      for (const locator of [feedback, example, hint]) assert.equal(await locator.isVisible(), false, where);
      assert.doesNotMatch(await practiceText(page), /Ainda não\.|A resposta é|Pista 1 de 2|Ver um caso resolvido/, where);
      assert.ok(await scenario.locator("[data-aws-decision-announce]").evaluate((node) => Boolean(node.closest("[hidden]"))), where);
      assert.ok(await scenario.locator(`input[value="${wrong}"]`).evaluate((node) => {
        const label = node.closest("label");
        const { top, bottom, left, right } = label.getBoundingClientRect();
        const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
        return node === document.activeElement && node.matches(":focus-visible") && top >= 0 && bottom <= innerHeight
          && left >= 0 && right <= innerWidth && label.contains(hit);
      }), `${where}: a opção marcada deve estar focada, visível e desobstruída`);
      // O exame termina: a prática volta como estava, com o mesmo retorno, e aceita nova verificação.
      await end();
      await button.waitFor({ state: "visible" });
      assert.equal(await feedback.innerText(), shown, where);
      assert.ok(await example.isVisible() && await hint.isVisible(), where);
      await scenario.locator(`input[value="${item.answer}"]`).check();
      await button.click();
      assert.match(await feedback.innerText(), /^Correto\./, where);
    }
    await other.close();
  });
}

// Com a sincronização ativa, a mudança de estado também altera o espaço acima da prática.
// Exercitar a prova em outra aba para que a ancoragem automática da rolagem não mascare a regressão.
for (const topicId of guidedTopics) {
  for (const expanded of [false, true]) {
    test(`#309: foco ao iniciar e encerrar o exame sincronizado, ${topicId}, caso ${expanded ? "aberto" : "fechado"}, 320px a 200%`, async (t) => {
      const { learningFixture } = await import("./fixtures/learning-browser.mjs");
      const fixture = await learningFixture(t);
      const ctx = await fixture.context("pratica-guiada", {}, { viewport: { width: 320, height: 844 }, colorScheme: "dark" });
      ctx.setDefaultTimeout(10000);
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Page.enable");
      await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
      const synced = (tab) => tab.locator("#learning-sync-status").getByText("Sincronizado", { exact: true }).waitFor();
      await page.goto(fixture.origin + `/?biblioteca=clf-c02/fundamentos/${topicId}#aws-library-foundation-practice`);
      await synced(page);
      const example = page.getByText("Ver um caso resolvido", { exact: true });
      await example.waitFor();
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
      if (expanded) {
        await tabTo(page, example);
        await page.keyboard.press("Enter");
      }
      assert.equal(await example.evaluate((summary) => summary.parentElement.open), expanded);
      const checkAnswer = expanded && topicId === "criptografia";
      const scenarios = page.locator(".aws-decision");
      // No S3 os demais cenários ficam fechados; o primeiro é o que o teclado alcança sem abrir outro.
      const scenario = checkAnswer || topicId === "classes-do-s3" ? scenarios.first() : scenarios.last();
      const radio = scenario.getByRole("radio").first();
      await tabTo(page, radio);
      await page.keyboard.press("Space");
      assert.ok(await radio.isChecked());
      if (checkAnswer) {
        await tabTo(page, scenario.getByRole("button", { name: "Verificar resposta" }));
        await page.keyboard.press("Enter");
      } else if (expanded) {
        await tabTo(page, example, true);
      }
      const other = await ctx.newPage();
      const checkFocus = async (active) => {
        await synced(other);
        const [attempt] = (await fixture.api("pratica-guiada", { kind: "attempt" })).body.items;
        assert.equal(attempt.data.status, active ? "active" : "completed");
        await example.waitFor({ state: active ? "hidden" : "visible" });
        await page.bringToFront();
        await synced(page);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        assert.ok(await radio.evaluate((node) => {
          const { top, bottom, left, right } = node.getBoundingClientRect();
          const label = node.closest("label").getBoundingClientRect();
          const nav = document.querySelector(".sidebar nav");
          const visibleBottom = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
          const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
          return node.checked && node === document.activeElement && node.matches(":focus-visible") &&
            label.top >= 0 && label.bottom <= visibleBottom && hit === node;
        }), `A opção marcada deve ficar visível e sem obstrução ao ${active ? "recolher" : "restaurar"} a prática`);
      };
      await other.goto(fixture.origin + "/?simulados=clf-c02/treino-rapido");
      await synced(other);
      await other.getByRole("combobox", { name: "Modo", exact: true }).selectOption("exam");
      await other.getByRole("button", { name: "Iniciar treino", exact: true }).click();
      await heading(other, "Questão 1 de 10").waitFor();
      await checkFocus(true);
      await other.bringToFront();
      await other.locator('[data-practice-action="request-finish"]').click();
      await other.locator('[data-practice-action="finish"]').click();
      await heading(other, "Resultado do treino").waitFor();
      await checkFocus(false);
      assert.equal(await example.evaluate((summary) => summary.parentElement.open), expanded);
    });
  }
}

// #237: no S3 os cenários recolhem. O exame não pode perder o teclado num cenário fechado, e o resumo
// focado continua à vista quando o caso e as pistas voltam acima dele.
for (const view of [{ width: 1440 }, { width: 390, height: 844, touch: true }, { width: 320, height: 844, zoom: true, scheme: "dark" }]) {
  test(`#237: exame em outra aba com cenário do S3 recolhido mantém o foco num destino à vista, a ${view.width}px`, async (t) => {
    const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
    const { key, model } = guidedExam();
    const { page, prefix } = await open(t, { me: learner, ...view });
    const other = await page.context().newPage();
    await other.goto(prefix + "biblioteca=clf-c02/sns");
    const exam = (record) => other.evaluate(({ key, record }) => {
      if (record) localStorage.setItem(key, JSON.stringify(record));
      else localStorage.removeItem(key);
    }, { key, record });
    const [first, second] = decisionScenarios["classes-do-s3"].items;
    const example = page.getByText("Ver um caso resolvido", { exact: true });
    const summaryOf = (item) => page.locator(".s3-case > details > summary").filter({ hasText: item.title });
    const radioOf = (item) => page.locator(`[data-decision="${item.id}"] input[type=radio]`).first();
    const pressOn = async (locator, key) => {
      await locator.focus();
      await page.keyboard.press(key);
    };
    const snapshot = () => page.evaluate(() => ({
      open: [...document.querySelectorAll(".s3-case > details")].map((node) => node.open),
      checked: [...document.querySelectorAll(".aws-decisions input:checked")].map((node) => `${node.name}=${node.value}`),
    }));
    const assertFocusInView = async (locator, where) => assert.ok(await locator.evaluate((node) => {
      const box = (node.closest("label") || node).getBoundingClientRect();
      const nav = document.querySelector(".sidebar nav");
      const visibleBottom = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
      return node === document.activeElement && node.matches(":focus-visible") && box.top >= 0 && box.bottom <= visibleBottom;
    }), `${where}: o foco deve estar no destino esperado, visível`);
    const states = [
      { name: "primeiro cenário recolhido", expected: summaryOf(first),
        prepare: () => pressOn(summaryOf(first), "Enter") },
      { name: "cenário com a escolha recolhido", expected: summaryOf(second),
        prepare: async () => {
          await pressOn(summaryOf(second), "Enter");
          await pressOn(radioOf(second), "Space");
          await pressOn(summaryOf(second), "Enter");
        } },
      { name: "escolha à vista no segundo cenário", expected: radioOf(second),
        prepare: async () => {
          await pressOn(summaryOf(second), "Enter");
          await pressOn(radioOf(second), "Space");
        } },
      { name: "escolha à vista e outra recolhida antes dela", expected: radioOf(second),
        prepare: async () => {
          await pressOn(radioOf(first), "Space");
          await pressOn(summaryOf(first), "Enter");
          await pressOn(summaryOf(second), "Enter");
          await pressOn(radioOf(second), "Space");
        } },
    ];
    for (const state of states) {
      const where = `${state.name}, ${view.width}px`;
      await page.goto(prefix + "biblioteca=clf-c02/fundamentos/classes-do-s3");
      await example.waitFor();
      await state.prepare();
      await tabTo(page, example, true);
      await page.keyboard.press("Enter");
      const before = await snapshot();
      await exam(model);
      await example.waitFor({ state: "hidden" });
      await assertFocusInView(state.expected, `${where}, ao iniciar o exame`);
      assert.deepEqual(await snapshot(), before, where);
      await exam(null);
      await example.waitFor({ state: "visible" });
      await assertFocusInView(state.expected, `${where}, ao encerrar o exame`);
      assert.deepEqual(await snapshot(), before, where);
    }
    // Com o exame ativo o aluno segue para outro resumo; ao encerrar, o caso volta acima dele.
    await page.goto(prefix + "biblioteca=clf-c02/fundamentos/classes-do-s3");
    await example.waitFor();
    await tabTo(page, example);
    await page.keyboard.press("Enter");
    await exam(model);
    await example.waitFor({ state: "hidden" });
    await tabTo(page, summaryOf(second));
    await exam(null);
    await example.waitFor({ state: "visible" });
    await assertFocusInView(summaryOf(second), `outro resumo, ${view.width}px, ao encerrar o exame`);
    await other.close();
  });
}

test("#309: a guarda preserva o foco externo e a posição de leitura ao atualizar sem exame", async (t) => {
  const { key, model } = guidedExam();
  const { page, prefix } = await open(t, { me: learner, width: 320, height: 844, zoom: true, scheme: "dark" });
  const other = await page.context().newPage();
  await other.goto(prefix + "biblioteca=clf-c02/sns");
  for (const topicId of guidedTopics) {
    await page.goto(prefix + `biblioteca=clf-c02/fundamentos/${topicId}`);
    const example = page.getByText("Ver um caso resolvido", { exact: true });
    await example.waitFor();
    const link = page.locator(".aws-library-breadcrumbs a").last();
    await tabTo(page, link);
    const position = await page.evaluate(() => scrollY);
    for (const record of [model, null]) {
      await other.evaluate(({ key, record }) => {
        if (record) localStorage.setItem(key, JSON.stringify(record));
        else localStorage.removeItem(key);
      }, { key, record });
      await example.waitFor({ state: record ? "hidden" : "visible" });
      assert.ok(await link.evaluate((node) => node === document.activeElement));
      assert.equal(await page.evaluate(() => scrollY), position);
    }
    const radio = page.locator(".aws-decision").first().getByRole("radio").first();
    await tabTo(page, radio);
    await page.keyboard.press("Space");
    // A pessoa voltou a ler o início do texto, sem mover o foco do rádio.
    await page.keyboard.press("Home");
    await page.waitForFunction(() => scrollY === 0);
    await page.evaluate(() => {
      addEventListener("storage", (event) => { window.testStorageKey = event.key; }, { once: true });
    });
    await other.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key, record: freshPractice(model.bank) });
    await page.waitForFunction((key) => window.testStorageKey === key, key);
    assert.ok(await radio.evaluate((node) => node.checked && node === document.activeElement && node.getBoundingClientRect().top > innerHeight));
    assert.equal(await page.evaluate(() => scrollY), 0);
  }
});

test("validação grava participação local e separada por conta e versão", async (t) => {
  const { page, prefix, api } = await open(t, { me: learner });
  await openChallenge(page, prefix, integration);
  await clickChoices(page, correct[integration.id]);
  await validate(page).click();
  await heading(page, doneTitle).waitFor();
  assert.ok(await result(page).getByText(/validação editorial e conceitual/).isVisible());
  assert.ok(await result(page).getByText(/histórico de participação fica neste navegador/).isVisible());
  assert.ok(await result(page).getByText(/aplicar o mesmo critério em outro cenário/).isVisible());
  const key = challengeProgressKey(learner.userId, "clf-c02", integration);
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.attempts === 1, key);
  const record = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  assert.deepEqual(record.metRequirements, ["distribuicao:R1", "distribuicao:R2", "distribuicao:R3", "fila:R4", "processamento:R5"]);
  assert.equal(record.version, 1);
  assert.equal(record.id, integration.id);
  assert.ok(Number.isFinite(Date.parse(record.lastValidatedAt)));
  await reset(page).click();
  await page.goto(catalogUrl(prefix));
  await page.getByText(/Última validação/).waitFor();
  assert.equal(await page.getByText("Ainda sem validação.", { exact: true }).count(), total - 1);
  assert.ok(api.every(([method]) => method === "GET"));
  assert.equal(api.some(([, url]) => url.includes("/learning")), false);
  const other = await open(t, { me: { ...learner, userId: "desafios-outra", email: "outra@example.test" }, records: { [key]: record } });
  await other.page.goto(catalogUrl(other.prefix));
  await other.page.locator(".aws-challenge-catalog").waitFor();
  assert.equal(await other.page.getByText("Ainda sem validação.", { exact: true }).count(), total);
});

test("320 px com texto a 200%, temas e movimento reduzido preservam conteúdo, controle e foco", async (t) => {
  const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true, reducedMotion: "reduce" });
  const fits = () => page.evaluate(() => ({
    root: parseFloat(getComputedStyle(document.documentElement).fontSize),
    scroll: document.documentElement.scrollWidth, viewport: innerWidth,
    overflow: [...document.querySelectorAll("body *")].filter((node) =>
      node.getBoundingClientRect().right > innerWidth + 1 && !node.closest(".aws-challenge-facts"))
      .slice(0, 16).map((node) => [node.tagName, node.getAttribute("class"), node.getBoundingClientRect().right]),
  }));
  await page.goto(catalogUrl(prefix));
  await page.locator(".aws-challenge-catalog").waitFor();
  const appearance = page.getByRole("combobox", { name: "Aparência", exact: true });
  for (const theme of ["light", "dark", "system"]) {
    await appearance.selectOption(theme);
    const values = await fits();
    assert.ok(values.root >= 31 && values.scroll <= values.viewport + 1, JSON.stringify(values));
    const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    assert.ok(scheme.includes(theme === "dark" ? "dark" : "light"));
  }
  for (const definition of [storage, integration]) {
    await openChallenge(page, prefix, definition);
    if (definition === storage) await page.getByText("Consultar características das classes", { exact: true }).click();
    if (definition === integration) {
      const requirements = page.locator(".aws-challenge-requirements");
      const fragments = await requirements.evaluate(async (section) => {
        await document.fonts.ready;
        const texts = [...section.querySelectorAll("li span")].map(({ firstChild }) => firstChild);
        return ["consumidores", "confirmação"].map((word) => {
          const node = texts.find(({ textContent }) => textContent.includes(word));
          if (!node) return [word, 0];
          const start = node.textContent.indexOf(word);
          const range = new Range();
          range.setStart(node, start);
          range.setEnd(node, start + word.length);
          return [word, range.getClientRects().length];
        });
      });
      if (evidence) {
        await mkdir(evidence, { recursive: true });
        await requirements.screenshot({
          path: path.join(evidence, "integracao-requisitos-320-texto200.jpg"), quality: 85, animations: "disabled",
        });
      }
      assert.deepEqual(fragments, [["consumidores", 1], ["confirmação", 1]]);
    }
    await setWithList(page, correct[definition.id]);
    await validate(page).click();
    await heading(page, doneTitle).waitFor();
    const values = await fits();
    assert.ok(values.scroll <= values.viewport + 1, JSON.stringify(values));
    assert.equal(await page.locator("[data-challenge-option]").first().evaluate((node) => getComputedStyle(node).transitionDuration), "0s");
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      const name = definition === storage ? "armazenamento" : "integracao";
      await board(page).screenshot({ path: path.join(evidence, `${name}-320-texto200-system.jpg`), quality: 80, animations: "disabled" });
    }
  }
});

test("axe em claro e escuro antes e depois de validar", { skip: !axeFile }, async (t) => {
  for (const scheme of ["light", "dark"]) {
    const { page, prefix } = await open(t, { scheme });
    async function check() {
      await page.addScriptTag({ path: axeFile });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
        return result.violations.map(({ id, nodes }) => [id, ...nodes.map(({ target, failureSummary }) => [target, failureSummary])]);
      });
      assert.deepEqual(violations, []);
    }
    await page.goto(catalogUrl(prefix));
    await page.locator(".aws-challenge-catalog").waitFor();
    await check();
    for (const definition of challengeDefinitions.values()) {
      await openChallenge(page, prefix, definition);
      await check();
      await setWithList(page, correct[definition.id] ?? firstSolutions(definition));
      await validate(page).click();
      if (definition === integration) await page.getByText(/Como as duas soluções são configuradas/).click();
      await check();
    }
  }
});

test("capturas dos cinco estados em desktop e celular", { skip: !evidence }, async (t) => {
  await mkdir(evidence, { recursive: true });
  const profiles = [
    ["desktop", false, "light", 1440, 1050, true], ["mobile", true, "dark", 390, 844, true],
    ["desktop", false, "dark", 1440, 1050, false], ["mobile", true, "light", 390, 844, false],
  ];
  for (const [device, touch, scheme, width, height, fiveStates] of profiles) {
    const { page, prefix, cdp } = await open(t, { width, height, touch, scheme, reducedMotion: "reduce" });
    const capture = (name, scope = page, fullPage = false) => scope.screenshot({
      path: path.join(evidence, `${name}-${device}-${scheme}.jpg`), quality: 80, animations: "disabled",
      ...(scope === page ? { fullPage } : {}),
    });
    await page.goto(catalogUrl(prefix));
    await page.locator(".aws-challenge-catalog").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator(".aws-challenge-catalog article").count(), total);
    await capture("catalogo", page, true);
    for (const [name, definition, first, wrong] of [
      ["armazenamento", storage, "fotos", "one-zone-ia"],
      ["integracao", integration, "distribuicao", "step-functions"],
    ]) {
      await openChallenge(page, prefix, definition);
      const choices = correct[definition.id];
      const solutions = challengeSolutions(definition);
      for (const [slot, choice] of Object.entries(choices)) assert.ok(solutions[slot].includes(choice), slot);
      assert.ok(!solutions[first].includes(wrong), wrong);

      async function assertBoard(expected, validationTitle = "", incorrectSlot = "") {
        for (const { id } of definition.slots) {
          const choice = expected[id] ?? "";
          assert.equal(await list(page, id).inputValue(), choice, id);
          assert.equal(await target(page, id).getAttribute("data-filled") !== null, Boolean(choice), id);
          if (choice) {
            assert.equal((await target(page, id).textContent()).trim(), (await option(page, choice).textContent()).trim(), id);
          }
          const outcome = validationTitle ? (id === incorrectSlot ? "unmet" : "met") : null;
          assert.equal(await dropArea(page, id).getAttribute("data-outcome"), outcome, id);
        }
        assert.equal(await result(page).isVisible(), Boolean(validationTitle));
        if (validationTitle) assert.ok(await heading(page, validationTitle).isVisible());
      }

      const preview = page.locator(".aws-challenge-drag-preview");
      const method = touch ? "tap" : "click";
      const workspace = touch || definition === storage ? board(page) : page;
      await board(page).evaluate((node) => node.scrollIntoView({ block: "start" }));
      await assertBoard({});
      assert.equal(await preview.count(), 0);
      await capture(`${name}-01-vazia`, workspace);
      if (!fiveStates) continue;
      const original = option(page, choices[first]);
      const label = (await original.textContent()).trim();
      await pointer(touch, page, cdp, original, target(page, first), async () => {
        assert.ok(await preview.isVisible());
        assert.equal((await preview.textContent()).trim(), label);
        assert.notEqual(await dropArea(page, first).getAttribute("data-over"), null);
        await assertBoard({});
        await capture(`${name}-02-posicionando`);
      });
      const otherChoices = Object.entries(choices).filter(([slot]) => slot !== first);
      await clickChoices(page, Object.fromEntries(otherChoices), method);
      await board(page).evaluate((node) => node.scrollIntoView({ block: "start" }));
      assert.equal(await preview.count(), 0);
      await assertBoard(choices);
      if (definition === integration) assert.equal(await option(page, "sqs").isVisible(), false);
      await capture(`${name}-03-preenchida`, workspace);
      assert.ok(await option(page, wrong).isVisible(), `${wrong} está disponível para a escolha incorreta`);
      await clickChoices(page, { [first]: wrong }, method);
      await validate(page)[method]();
      await heading(page, wrongTitle).waitFor();
      await assertBoard({ ...choices, [first]: wrong }, wrongTitle, first);
      await capture(`${name}-04-validacao-incorreta`, result(page));
      assert.ok(await original.isVisible(), `${choices[first]} voltou à paleta`);
      await clickChoices(page, { [first]: choices[first] }, method);
      await validate(page)[method]();
      await heading(page, doneTitle).waitFor();
      await assertBoard(choices, doneTitle);
      await capture(`${name}-05-validacao-correta`, result(page));
    }
  }
});

// Segunda onda (#152, HANDOFF 7676863738, pontos 1 e 2): o integrador trata o foco depois do Esc com rolagem e a escolha da lista
// que o seletor fechado corta.
const storageChoice = challengeDefinitions.get("clf-armazenamento-objetos-blocos-arquivos");
const inView = (locator) => locator.evaluate((node) => {
  const { top, bottom } = node.getBoundingClientRect();
  return top >= 0 && bottom <= innerHeight && node === document.activeElement;
});

for (const definition of [storage, storageChoice]) {
  test(`${definition.title}: Esc durante o arrasto, depois de rolar, devolve o foco a uma peça visível`, async (t) => {
    const { page, prefix, cdp } = await open(t, { width: 390, height: 844 });
    await openChallenge(page, prefix, definition);
    const [slot, choice] = Object.entries(firstSolutions(definition))[0];
    const source = option(page, choice);
    await pointer(false, page, cdp, source, target(page, Object.keys(firstSolutions(definition)).at(-1)), () => page.keyboard.press("Escape"));
    const info = await source.evaluate((node) => ({ active: node === document.activeElement, top: node.getBoundingClientRect().top, h: innerHeight, y: scrollY }));
    assert.equal(await inView(source), true, `${definition.id}: ${slot} ${JSON.stringify(info)}`);
  });
}

test("a escolha da lista aparece completa e sem corte junto ao seletor, a 320 px com texto a 200%", async (t) => {
  const { page, prefix } = await open(t, { width: 320, height: 844, zoom: true });
  await openChallenge(page, prefix, storageChoice);
  const name = storageChoice.options.find(({ id }) => id === "instance-store").name;
  const slot = storageChoice.slots[0].id;
  await setWithList(page, { [slot]: "instance-store" });
  const choice = page.locator(`[data-challenge-list-choice="${slot}"]`);
  assert.equal(await choice.textContent(), name);
  assert.equal(await choice.isVisible(), true);
  assert.equal(await choice.evaluate((node) => node.scrollWidth <= node.clientWidth + 1), true);
  await list(page, slot).selectOption("");
  assert.equal(await choice.isVisible(), false);
});

// #236 fase 2. Este bloco usa os helpers existentes e a mesma rota da fase 1.
const riskReview = challengeDefinitions.get("clf-encontre-o-risco");
const riskProgressKey = challengeProgressKey(learner.userId, "clf-c02", riskReview);
const riskPanel = (page) => page.locator("[data-risk-practice]");
const riskRecord = (page) => page.evaluate((key) => localStorage.getItem(key), riskProgressKey);
const riskEntry = (page) => result(page).getByRole("button", { name: "Localizar no diagrama", exact: true });

for (const { width, zoom, touch, scheme } of [
  { width: 1440, zoom: false, touch: false, scheme: "light" },
  { width: 390, zoom: true, touch: true, scheme: "dark" },
  { width: 320, zoom: true, touch: false, scheme: "dark" },
  { width: 320, zoom: true, touch: true, scheme: "light" },
]) {
  test("Livraria Ipê fase 2: erro, nova tentativa e acerto nos dois sentidos, " +
    width + " px, " + (touch ? "toque" : "teclado") + ", " + scheme, async (t) => {
    const { page, prefix } = await open(t, { width, height: 844, zoom, touch, scheme, reducedMotion: "reduce", me: learner });
    await openChallenge(page, prefix, riskReview);
    const panel = riskPanel(page);
    assert.equal(await panel.isVisible(), false);
    const originalChoices = firstSolutions(riskReview);
    await setWithList(page, originalChoices);
    await validate(page).click();
    await heading(page, doneTitle).waitFor();
    await result(page).getByText("14 de 14 requisitos atendidos nesta validação.", { exact: true }).waitFor();
    await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.attempts === 1, riskProgressKey);
    const originalRecord = await riskRecord(page);

    async function activate(locator) {
      if (touch) return locator.tap();
      const backwards = await locator.evaluate((node) =>
        Boolean(node.compareDocumentPosition(document.activeElement) & Node.DOCUMENT_POSITION_FOLLOWING));
      await tabTo(page, locator, backwards);
      await page.keyboard.press("Enter");
    }

    const view = (mode) => panel.locator('[data-risk-practice-view="' + mode + '"]');
    const modeButton = (mode) => panel.locator('[data-risk-practice-mode="' + mode + '"]');
    const choices = { servidores: "Servidores da loja", banco: "Banco de pedidos" };
    const feedback = panel.locator("[data-risk-practice-feedback]");
    const confirm = panel.getByRole("button", { name: "Confirmar escolha", exact: true });
    const retry = panel.getByRole("button", { name: "Tentar novamente", exact: true });
    const summary = panel.locator("summary");

    async function switchTo(mode) {
      if (await modeButton(mode).getAttribute("aria-pressed") !== "true") await activate(modeButton(mode));
      assert.equal(await view(mode).isVisible(), true);
      assert.equal(await view(mode === "diagram" ? "list" : "diagram").isVisible(), false);
    }

    async function choose(mode, id) {
      await switchTo(mode);
      const radio = view(mode).getByRole("radio", { name: choices[id], exact: true });
      if (touch) {
        await view(mode).getByText(choices[id], { exact: true }).tap();
      } else {
        await tabTo(page, view(mode).getByRole("radio").first());
        await page.keyboard.press(id === "servidores" ? "Space" : "ArrowDown");
      }
      assert.equal(await radio.isChecked(), true);
      assert.equal(await feedback.isVisible(), false);
    }

    async function confirmResult(title) {
      await activate(confirm);
      const heading = feedback.getByRole("heading", { name: title, exact: true });
      await heading.waitFor();
      assert.ok(await inView(heading), "o resultado focado deve estar visível");
      const text = await feedback.locator("p").textContent();
      assert.match(text, /mesma zona de disponibilidade.+pelo menos duas zonas/);
      return text;
    }

    async function tryAgain(mode) {
      await activate(retry);
      assert.ok(await inView(view(mode).getByRole("radio").first()));
      assert.equal(await view(mode).locator("input:checked").count(), 0);
      assert.equal(await confirm.isDisabled(), true);
      assert.equal(await feedback.isVisible(), false);
      assert.equal(await feedback.locator("p").textContent(), "");
    }

    await activate(riskEntry(page));
    assert.ok(await inView(summary), "a entrada do resultado leva ao título da atividade");
    assert.ok(await confirm.isDisabled());
    assert.equal(await feedback.locator("p").textContent(), "");
    const diagramFacts = await view("diagram").locator('span[id$="-description"]').allTextContents();
    assert.equal(diagramFacts.length, 2);
    assert.deepEqual(diagramFacts, await view("list").locator('span[id$="-description"]').allTextContents());
    assert.equal(await view("diagram").getByRole("list", { name: "Caminho de um pedido" }).locator("li").count(), 4);
    assert.equal(await view("diagram").locator(".aws-challenge-risk-zone .aws-icon-tile").count(), 2);

    const explanations = new Map();
    for (const [wrongMode, rightMode] of [["diagram", "list"], ["list", "diagram"]]) {
      await choose(wrongMode, "banco");
      await switchTo(rightMode);
      assert.ok(await view(rightMode).getByRole("radio", { name: choices.banco }).isChecked());
      assert.equal(await feedback.isVisible(), false);
      await switchTo(wrongMode);

      const wrong = await confirmResult("Escolha incorreta");
      assert.match(wrong, /instância única do banco pode interromper a gravação dos pedidos/);
      if (explanations.has("banco")) assert.equal(wrong, explanations.get("banco"));
      explanations.set("banco", wrong);
      await tryAgain(wrongMode);

      await choose(rightMode, "servidores");
      const right = await confirmResult("Escolha correta");
      assert.match(right, /O banco de pedidos continuaria sendo um ponto único de falha/);
      if (explanations.has("servidores")) assert.equal(right, explanations.get("servidores"));
      explanations.set("servidores", right);
      await tryAgain(rightMode);
    }

    await activate(summary);
    assert.equal(await confirm.isVisible(), false);
    await activate(summary);
    assert.ok(await confirm.isVisible());
    assert.ok(await confirm.isDisabled());
    assert.equal(await riskRecord(page), originalRecord);
    assert.deepEqual(await Promise.all(Object.keys(originalChoices).map((id) => list(page, id).inputValue())),
      Object.values(originalChoices));
    assert.equal(await board(page).locator('[data-challenge-slot][data-filled]').count(), 8);
    assert.equal(await result(page).getByText("14 de 14 requisitos atendidos nesta validação.", { exact: true }).count(), 1);

    for (const mode of ["diagram", "list"]) {
      await switchTo(mode);
      const reflow = await panel.evaluate((node) => {
        const { right } = node.getBoundingClientRect();
        return {
          font: getComputedStyle(document.body).fontSize,
          scheme: getComputedStyle(document.documentElement).colorScheme,
          width: node.clientWidth,
          scroll: node.scrollWidth,
          pageWidth: document.documentElement.scrollWidth,
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          overflowing: [...node.querySelectorAll("*")].filter((element) => element.getBoundingClientRect().right > right + 1)
            .slice(0, 8).map(({ tagName, className }) => ({ tagName, className })),
        };
      });
      if (zoom) assert.equal(reflow.font, "32px");
      assert.ok(reflow.scheme.includes(scheme), JSON.stringify(reflow));
      assert.ok(reflow.reduced && reflow.scroll <= reflow.width + 1 && reflow.pageWidth <= width + 1, JSON.stringify(reflow));
    }
  });
}

test("Livraria Ipê fase 2: só após 14/14, retorna pela conclusão e some durante exame em outra aba", async (t) => {
  const { page, prefix } = await open(t, { me: learner, width: 390, height: 844 });
  await openChallenge(page, prefix, riskReview);
  const panel = riskPanel(page);
  const summary = panel.locator("summary");
  const original = firstSolutions(riskReview);
  await setWithList(page, { ...original, backups: "ponto-unico" });
  await validate(page).click();
  await result(page).getByText("13 de 14 requisitos atendidos nesta validação.", { exact: true }).waitFor();
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.attempts === 1, riskProgressKey);
  assert.equal(await panel.isVisible(), false);
  assert.equal(await riskEntry(page).count(), 0);

  await setWithList(page, { backups: original.backups });
  await validate(page).click();
  await riskEntry(page).click();
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.attempts === 2, riskProgressKey);
  const priorRecord = await riskRecord(page);
  const feedback = panel.locator("[data-risk-practice-feedback]");
  await panel.getByRole("radio", { name: "Servidores da loja", exact: true }).check();
  await panel.getByRole("button", { name: "Confirmar escolha", exact: true }).click();
  await feedback.getByRole("heading", { name: "Escolha correta", exact: true }).waitFor();

  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  const key = practiceKey(learner.email, exam.id);
  const other = await page.context().newPage();
  await other.goto(catalogUrl(prefix));
  await other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
  await summary.waitFor({ state: "hidden" });
  assert.equal(await feedback.isVisible(), false);
  assert.equal(await riskEntry(page).isVisible(), false);
  assert.equal(await panel.evaluate((node) => node.contains(document.activeElement)), false);
  await result(page).getByText("14 de 14 requisitos atendidos nesta validação.", { exact: true }).waitFor();
  assert.equal(await riskRecord(page), priorRecord);

  await page.reload();
  await heading(page, riskReview.title).waitFor();
  await panel.waitFor({ state: "attached" });
  assert.equal(await summary.isVisible(), false);
  await other.evaluate((key) => localStorage.removeItem(key), key);
  await summary.waitFor();
  await summary.click();
  assert.ok(await panel.getByRole("button", { name: "Confirmar escolha", exact: true }).isDisabled());
  assert.equal(await feedback.isVisible(), false);
  assert.equal(await riskRecord(page), priorRecord);
  await other.close();
});
