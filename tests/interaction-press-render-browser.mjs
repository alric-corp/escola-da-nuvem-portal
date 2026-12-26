// #303: um render do portal entre o início e o fim da ativação de um controle (mousedown → mouseup, ou keydown → keyup
// de Espaço) substitui o controle e o navegador não entrega o click. Gatilhos reais: voltar à janela clicando num botão
// dos Flashcards (o handler de focus redesenha o painel no próprio mousedown), um módulo da Biblioteca que chega e a
// sincronização que responde. Os renders de fundo esperam a pressão terminar e rodam uma vez depois do click.
// Dados sintéticos; nenhuma API real.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";
import { flashCardKey, flashReviewDelay } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { buildFlashcards } from "../scripts/build-flashcards.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const evidence = process.env.INTERACTION_PRESS_EVIDENCE;
const root = path.resolve("frontend/dist");
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try { res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const learner = { userId: "conta-teste-303", email: "aluna.303@example.test", roles: ["student"] };
const report = { cohort: "DEMO101", thresholds: { kc: 70, lab: 95 }, publication: { id: "p", publishedAt: "2026-11-01T12:00:00Z" },
  student: { id: "1", name: "Aluna Teste", email: learner.email, kc: 80, lab: 90, completed: 1, pending: 0, progress: 100, activities: [] },
  students: [], activities: [], history: [] };
const START = '[data-flashcard-action="start"]';
const flashRoute = "?biblioteca=clf-c02%2Fflashcards";

async function capture(page, name) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
}

async function open(t, { touch = false } = {}) {
  const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: touch, isMobile: touch, locale: "pt-BR" });
  const errors = [], external = [];
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  await page.addInitScript(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "teste-303", expires: Date.now() + 3600000 })));
  // Conta os clicks que chegam a cada controle de ação, para provar uma execução por ativação.
  await page.addInitScript(() => {
    window.press303 = { clicks: [] };
    document.addEventListener("click", (event) => {
      const control = event.target.closest?.("[data-flashcard-action], summary, a[data-aws-library-path]");
      if (control) window.press303.clicks.push(control.dataset.flashcardAction || control.dataset.awsLibraryPath || control.textContent.trim());
    }, true);
  });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname === "/config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const endpoint = url.pathname.slice(4);
    if (endpoint === "/me") return route.fulfill({ json: learner });
    if (endpoint === "/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    if (endpoint.endsWith("/report")) return route.fulfill({ json: report });
    return route.fulfill({ status: 503, json: { message: "Indisponível no teste." } });
  });
  return { context, page };
}

const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
// O título marcado sai quando um render recria #app: a marca prova se o render já aconteceu.
const mark = (page) => page.evaluate(() => { document.querySelector("main h1").dataset.press303 = "1"; });
const marked = (page) => page.evaluate(() => document.querySelector("main h1")?.dataset.press303 === "1");
const rerendered = (page, timeout = 4000) =>
  page.waitForFunction(() => document.querySelector("main h1")?.dataset.press303 !== "1", null, { timeout });
const clicks = (page) => page.evaluate(() => window.press303.clicks);
// O handler de focus da janela redesenha o painel dos Flashcards, como quando a pessoa volta à janela clicando nela.
const focusWindow = (page) => page.evaluate(() => dispatchEvent(new Event("focus")));
const sessions = (page) => page.locator(".flash-session").count();
const started = (page) => page.locator(".flash-session").waitFor({ timeout: 5000 }).then(() => true, () => false);

async function flashcards(page) {
  await page.goto(origin + "/" + flashRoute);
  await page.locator(START).first().waitFor();
  await page.waitForLoadState("networkidle");
  await settle(page);
  await mark(page);
}
async function pressCenter(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  assert.equal(await locator.evaluate((node, [x, y]) => node.contains(document.elementFromPoint(x, y)),
    [box.x + box.width / 2, box.y + box.height / 2]), true, "o ponteiro pressiona o próprio controle");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

test("mouse: o render de fundo entre o mousedown e o mouseup não cancela «Começar revisão», e roda uma vez depois", async (t) => {
  const { page } = await open(t);
  await flashcards(page);
  await pressCenter(page, page.locator(START).first());
  await focusWindow(page);
  const deferred = await marked(page);
  await capture(page, "303-mouse-pressionado");
  await page.mouse.up();
  assert.equal(await started(page), true, "a sessão começa com um único clique");
  assert.equal(deferred, true, "o render de fundo espera a pressão terminar");
  assert.deepEqual(await clicks(page), ["start"], "uma execução");
  assert.equal(await sessions(page), 1);
  assert.equal(await page.evaluate(() => document.activeElement?.closest(".flash-session") !== null || document.activeElement?.id), true,
    "o foco vai para a sessão, como no clique sem render");
  await capture(page, "303-mouse-sessao");
});

test("Espaço: o render de fundo entre o keydown e o keyup não cancela a ativação do botão", async (t) => {
  const { page } = await open(t);
  await flashcards(page);
  await page.locator(START).first().focus();
  await page.keyboard.down(" ");
  await focusWindow(page);
  const deferred = await marked(page);
  await page.keyboard.up(" ");
  assert.equal(await started(page), true, "a sessão começa com um único Espaço");
  assert.equal(deferred, true, "o render de fundo espera a tecla ser solta");
  assert.deepEqual(await clicks(page), ["start"]);
});

test("Enter e toque seguem iguais: uma execução com um render durante a pressão", async (t) => {
  {
    const { page } = await open(t);
    await flashcards(page);
    await page.locator(START).first().focus();
    await page.keyboard.down("Enter");
    await focusWindow(page);
    await page.keyboard.up("Enter");
    assert.equal(await started(page), true, "Enter");
    assert.deepEqual(await clicks(page), ["start"]);
  }
  {
    const { context, page } = await open(t, { touch: true });
    await context.addInitScript(() => document.addEventListener("pointerdown", (event) => {
      if (window.renderedOnTouch || !event.target.closest?.('[data-flashcard-action="start"]')) return;
      window.renderedOnTouch = true;
      queueMicrotask(() => dispatchEvent(new Event("focus")));
    }, true));
    await flashcards(page);
    await page.locator(START).first().tap();
    assert.equal(await page.evaluate(() => window.renderedOnTouch), true);
    assert.equal(await started(page), true, "toque");
    assert.deepEqual(await clicks(page), ["start"]);
  }
});

test("cancelar a pressão não executa a ação: arrastar para fora, perder o foco da janela ou soltar fora dela", async (t) => {
  const { page } = await open(t);
  await flashcards(page);
  // Pressiona, o render chega, e o ponteiro sai do botão antes de soltar: nenhuma ação, e a tela é redesenhada depois.
  await pressCenter(page, page.locator(START).first());
  await focusWindow(page);
  assert.equal(await marked(page), true);
  await page.mouse.move(5, 5, { steps: 4 });
  await page.mouse.up();
  await rerendered(page);
  assert.equal(await sessions(page), 0, "arrastar para fora cancela");
  // A janela perde o foco durante a pressão: o render adiado roda na hora e o clique não acontece.
  await mark(page);
  await pressCenter(page, page.locator(START).first());
  await focusWindow(page);
  await page.evaluate(() => dispatchEvent(new Event("blur")));
  await rerendered(page, 500).catch(() => assert.fail("perder o foco da janela solta a pressão na hora, sem esperar o limite"));
  await page.mouse.up();
  assert.equal(await sessions(page), 0, "perder o foco da janela cancela");
  // Pressão sem fim conhecido (botão solto fora da janela): o render não espera mais que 1,5 s.
  await mark(page);
  const box = await page.locator("main h1").boundingBox();
  await page.mouse.move(box.x + 4, box.y + box.height / 2);
  await page.mouse.down();
  await focusWindow(page);
  const held = Date.now();
  await rerendered(page);
  assert.ok(Date.now() - held < 3000, `render liberado em ${Date.now() - held} ms`);
  await page.mouse.up();
  assert.equal(await sessions(page), 0);
  assert.deepEqual((await clicks(page)).filter((name) => name === "start"), []);
});

test("dados atuais: o resumo aberto durante uma atualização de outra aba continua aberto e mostra os números novos", async (t) => {
  const { page } = await open(t);
  await flashcards(page);
  const metrics = page.locator(".flashcards-metrics");
  const today = () => metrics.locator("dl > div").filter({ hasText: "Revisados hoje" }).locator("dd").innerText();
  const card = buildFlashcards().cards.find((item) => item.certification === "clf-c02");
  const key = `${flashStoragePrefix(learner.userId, "clf-c02")}.${flashCardKey(card)}`;
  await pressCenter(page, metrics.locator("summary"));
  // Outra aba grava uma revisão de hoje: o evento storage pede um render de fundo durante a pressão.
  await page.evaluate(({ key, version, delay }) => {
    const reviewedAt = Date.now() - 1000;
    const value = JSON.stringify({ schema: 1, version, stage: 0, rating: "recalled", token: "sintetico-303",
      reviewedAt, dueAt: reviewedAt + delay, count: 1 });
    localStorage.setItem(key, value);
    dispatchEvent(new StorageEvent("storage", { key, newValue: value, storageArea: localStorage }));
  }, { key, version: card.version, delay: flashReviewDelay(0, "recalled") });
  const deferred = await marked(page);
  await page.mouse.up();
  await rerendered(page);
  assert.equal(await metrics.evaluate((node) => node.open), true, "o clique abriu o resumo e o render adiado o manteve aberto");
  assert.equal(deferred, true, "a atualização espera a pressão terminar");
  assert.equal(await today(), "1", "a tela termina com os dados atuais");
  assert.deepEqual(await clicks(page), ["Progresso no baralho"]);
});

test("Biblioteca: o módulo que chega durante a pressão não cancela o clique num item do menu", async (t) => {
  const { context, page } = await open(t);
  const gate = Promise.withResolvers(), requested = Promise.withResolvers();
  await context.route(/\/pages\/aws-library-discovery\.js$/, async (route) => {
    requested.resolve();
    await gate.promise;
    await route.continue();
  });
  await page.goto(origin + "/?biblioteca=clf-c02");
  await requested.promise;
  const link = page.locator("[data-library-items] a[data-aws-library-path]").last();
  await link.waitFor();
  const target = await link.getAttribute("data-aws-library-path");
  await settle(page);
  await mark(page);
  await pressCenter(page, link);
  gate.resolve();
  await page.waitForFunction(() => performance.getEntriesByType("resource").some(({ name }) => name.endsWith("/pages/aws-library-discovery.js")));
  await settle(page);
  const deferred = await marked(page);
  await page.mouse.up();
  await waitFor(async () => new URL(page.url()).searchParams.get("biblioteca") === target, "o item abre com um clique");
  assert.equal(deferred, true, "o render do módulo que chegou espera a pressão terminar");
  assert.deepEqual(await clicks(page), [target]);
});

// Revisão de conflitos da sincronização (o caso do #291): o resumo «Revisar alterações em conflito» abre com um clique
// mesmo quando a volta à janela redesenha o painel dos Flashcards na mesma pressão.
test("sincronização: «Revisar alterações em conflito» abre com um clique quando um render coincide com a pressão", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "press-303-conflito";
  const command = { kind: "favorite", id: "s:sqs", action: "set", data: { active: true }, expectedVersion: 0, operationId: randomUUID() };
  const { page } = await fixture.open(subject, flashRoute, {
    ["avanca.learning-sync.v1." + subject + ".clf-c02.queue." + command.operationId]:
      { command, status: "conflict", reason: "version_conflict", queuedAt: Date.now() },
  });
  const panel = page.getByRole("region", { name: "Sincronização do progresso" });
  await waitFor(async () => await page.locator("#learning-sync-status [role=status]").textContent() === "Conflito que precisa de atenção");
  await page.locator(START).first().waitFor();
  await page.waitForLoadState("networkidle");
  const summary = panel.getByText("Revisar alterações em conflito", { exact: true });
  await summary.scrollIntoViewIfNeeded();
  await settle(page);
  await mark(page);
  await pressCenter(page, summary);
  await focusWindow(page);
  const deferred = await marked(page);
  await page.mouse.up();
  await panel.locator("[data-learning-conflict]").first().waitFor({ timeout: 5000 })
    .catch(() => assert.fail("o resumo de conflitos abre com um clique"));
  assert.equal(deferred, true, "o render de fundo espera a pressão terminar");
  assert.equal(await summary.evaluate((node) => node.closest("details").open), true);
  await rerendered(page);
  assert.equal(await summary.evaluate((node) => node.closest("details").open), true, "o render adiado preserva o resumo aberto");
  await capture(page, "303-conflitos-aberto");
});
