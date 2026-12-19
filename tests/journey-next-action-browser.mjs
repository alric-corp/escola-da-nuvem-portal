// N5 (#65): «O que estudar hoje» com uma próxima ação por vez, no shell real. Dados sintéticos em localStorage
// (conta local) e, para o histórico não confirmado (G-1, opção A), o fixture Moto da sincronização.
// N5_EVIDENCE=<pasta> grava as capturas usadas em docs/evidence/.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { learningFixture } from "./fixtures/learning-browser.mjs";
import { brokenWords } from "./fixtures/aws-challenges/broken-words.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/n5-teste/";
const evidence = process.env.N5_EVIDENCE;
const learner = { userId: "aluna-n5", email: "estudante-n5@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch();
  if (evidence) await mkdir(evidence, { recursive: true });
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const hour = 3_600_000;
const exam = practiceExamById("clf-c02-easy-01-v1");
const wrongOf = (id) => {
  const question = exam.questions.find((item) => item.id === id);
  return question.options.find(({ id: option }) => !question.correct.includes(option)).id;
};

// Um erro na questão 12 há 30 h (tema com erro, leitura sugerida e treino na fila). `activeExam` abre um simulado em modo exame.
function seed({ activeExam = false, now = Date.now() } = {}) {
  const model = freshPractice(exam.id);
  assert.notEqual(startPractice(model, { mode: "study", questionIds: [12], shuffle: false }, now - 30 * hour - 60_000), false);
  model.current.answers[12] = [wrongOf(12)];
  finishPractice(model, now - 30 * hour);
  if (activeExam) startPractice(model, { mode: "exam", questionIds: [1] }, now - 60_000, () => .5);
  return { [practiceKey(learner.email, exam.id)]: model };
}

async function open(t, { records = seed(), width = 1440, height = 1000, zoom = 1, scheme = "light" } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height }, colorScheme: scheme });
  const page = await context.newPage();
  const errors = [], outside = [], writes = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
    assert.deepEqual(writes, [], "a N5 não grava nada na API");
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript((records) => {
    if (sessionStorage.getItem("n5.seeded")) return;
    sessionStorage.setItem("n5.seeded", "1");
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "n5", expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, records);
  await context.route("**/*", async (intercept) => {
    const request = intercept.request();
    const target = new URL(request.url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname.startsWith("/api/") && request.method() !== "GET") writes.push(`${request.method()} ${target.pathname}`);
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  await page.goto(origin + prefix + "?jornada=clf-c02");
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
  return page;
}

const plan = (page) => page.getByRole("region", { name: "O que estudar hoje" });
const pending = (page) => plan(page).locator("#study-journey-pending");
const queue = (page, state) => page.locator(`section.study-journey-plan[data-study-journey-queue="${state}"]`);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
async function capture(page, name) {
  if (!evidence) return;
  await plan(page).screenshot({ path: path.join(evidence, `${name}.png`) });
}

test("N5: uma ação principal com o motivo; as outras atividades e o progresso abrem sob demanda e continuam abertos", async (t) => {
  const page = await open(t);
  await queue(page, "ready").waitFor();
  // A primeira renderização pode vir antes do índice de temas: espera a ação do tema com erro.
  await plan(page).locator(".study-journey-next .study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  assert.equal(await plan(page).locator(".button.primary").count(), 1, "uma só ação principal");
  assert.equal(await plan(page).locator(".study-journey-next").count(), 1);
  assert.match(await plan(page).locator(".study-journey-why").innerText(), /^Por que esta ação: 1 erro ligado a este conteúdo em 1 tentativa nos últimos 30 dias\.$/);
  assert.equal(await plan(page).locator(".study-journey-next .study-journey-action-kind").innerText(), "Tema ligado a erros recentes");
  // O tema da ação principal não se repete: nem como linha de erro da O4, nem em outra recomendação.
  assert.equal(await plan(page).locator('[data-study-confirmation-state="erro"]').count(), 0);
  const summary = pending(page).locator("summary");
  assert.match(await summary.innerText(), /^Outras atividades \(\d\) e progresso$/);
  assert.equal(await pending(page).getAttribute("open"), null);
  assert.equal(await pending(page).locator("[data-study-recommendation]").first().isVisible(), false, "fechado por padrão");
  await capture(page, "depois-1440-claro");

  await summary.focus();
  await page.keyboard.press("Enter");
  await pending(page).locator("[data-study-recommendation]").first().waitFor();
  const keys = await plan(page).locator("a[data-aws-library-path], a[data-practice-route]").evaluateAll((links) =>
    links.map((link) => link.dataset.awsLibraryPath ?? link.dataset.practiceRoute));
  assert.equal(new Set(keys).size, keys.length, `nenhum destino repetido: ${keys}`);
  await capture(page, "depois-1440-claro-aberto");
  // Re-renderização (filtro do histórico): o estado aberto é preservado.
  await pending(page).evaluate((node) => { node.dataset.n5Marker = "antes"; });
  await page.locator("#study-journey-evidence > summary").click();
  await page.getByLabel("Modo", { exact: true }).selectOption("exam");
  await page.waitForFunction(() => !document.querySelector("#study-journey-pending")?.dataset.n5Marker);
  assert.notEqual(await pending(page).getAttribute("open"), null, "o nó novo nasce aberto");
});

test("N5: a 320 px com texto a 200% no tema escuro, a fila cabe e a ação principal vem primeiro", async (t) => {
  const page = await open(t, { width: 320, height: 900, zoom: 2, scheme: "dark" });
  // Mede com a ação de título mais longo («Responsabilidade compartilhada»), depois do índice de temas.
  await plan(page).locator(".study-journey-next .study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  assert.equal(await fits(page), true, "sem rolagem horizontal");
  assert.deepEqual(await plan(page).evaluate((section) => [...section.querySelectorAll("*")]
    .filter((node) => node.checkVisibility() && node.getBoundingClientRect().right > innerWidth + 1).map((node) => node.className)), [],
    "nada da fila passa da largura da tela");
  // A ação principal não parte palavras fora de um ponto de hifenização (o título usa hyphens: auto, pt-BR).
  assert.deepEqual(await plan(page).locator(".study-journey-next").evaluate(brokenWords), []);
  const order = await plan(page).evaluate((section) => [...section.querySelectorAll(".study-journey-next, #study-journey-pending")]
    .map((node) => node.id || node.className));
  assert.deepEqual(order, ["study-journey-next", "study-journey-pending"]);
  await capture(page, "depois-320-200-escuro");
  const small = await open(t, { width: 390, height: 844 });
  await plan(small).locator(".study-journey-why").waitFor();
  assert.equal(await fits(small), true);
  await capture(small, "depois-390-claro");
});

test("N5: com um simulado em modo exame, a Jornada mostra só a retomada", async (t) => {
  const page = await open(t, { records: seed({ activeExam: true }) });
  await queue(page, "exam").waitFor();
  await plan(page).getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
  assert.equal(await plan(page).locator(".button.primary").count(), 1);
  assert.equal(await plan(page).locator("#study-journey-pending, [data-study-recommendation], [data-study-confirmation]").count(), 0);
  assert.match(await plan(page).innerText(), /Durante um simulado em modo exame, a Jornada mostra só a retomada\./);
  assert.doesNotMatch(await plan(page).innerText(), /Ler conteúdo|Revisar cartões|Configurar treino/);
  await capture(page, "depois-exame-ativo");
});

// G-1, opção A: sem exame local conhecido e com o histórico de tentativas não confirmado, a fila fica suspensa com o motivo.
test("N5: histórico de tentativas indisponível suspende a fila com o motivo; a navegação do portal continua", async (t) => {
  const fixture = await learningFixture(t);
  await fixture.control({ fault: { mode: "before", when: { method: "GET", kind: "attempt" }, remaining: 1000 } });
  const { page } = await fixture.open("n5-sem-historico", "?jornada=clf-c02", {}, { viewport: { width: 390, height: 844 } });
  const region = page.getByRole("region", { name: "O que estudar hoje" });
  const wait = region.locator("[data-study-journey-wait]");
  await queue(page, "history-unavailable").waitFor();
  await wait.filter({ hasText: "Não foi possível confirmar seu histórico de simulados agora." }).waitFor();
  assert.equal(await wait.getAttribute("role"), "status");
  assert.equal(await region.locator(".button.primary, [data-study-recommendation], #study-journey-pending").count(), 0,
    "sem ação, sem CTA substituto e sem pendências");
  assert.ok(await page.getByRole("navigation").count() > 0, "a navegação geral do portal continua");
  if (evidence) await region.screenshot({ path: path.join(evidence, "depois-historico-indisponivel-390.png") });
  assert.equal((await fixture.control()).requests.filter(({ method }) => method === "POST").length, 0);
});

test("N5: enquanto o histórico é confirmado, a fila espera sem oferecer ação", async (t) => {
  const fixture = await learningFixture(t);
  const context = await fixture.context("n5-carregando");
  const page = await context.newPage();
  const { promise: held, resolve: release } = Promise.withResolvers();
  await page.route((url) => url.pathname === "/learning/clf-c02/progress" && url.searchParams.get("kind") === "attempt",
    async (route) => { await held; await route.continue(); });
  try {
    await page.goto(fixture.origin + "/?jornada=clf-c02");
    const region = page.getByRole("region", { name: "O que estudar hoje" });
    await region.locator("[data-study-journey-wait]").filter({ hasText: "Confirmando seu histórico de simulados." }).waitFor();
    assert.equal(await region.locator(".button.primary, [data-study-recommendation]").count(), 0);
  } finally { release(); }
  const region = page.getByRole("region", { name: "O que estudar hoje" });
  await region.locator(".button.primary").waitFor();
  assert.equal(await region.locator("[data-study-journey-wait]").count(), 0);
});

// QA-N5-01 (#65): outra sessão da mesma conta grava no navegador e o render substitui o nó. O teclado não pode perder o lugar.
async function otherSessionWrites(page, records) {
  const peer = await page.context().newPage();
  await peer.goto(origin + prefix + "?jornada=clf-c02");
  await peer.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
  await peer.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, JSON.stringify(value));
  }, records);
  await peer.close();
}

// Caixa do foco dentro da janela (checkVisibility não considera a janela) e :focus-visible.
const focusReport = (page) => page.evaluate(() => {
  const active = document.activeElement, box = active.getBoundingClientRect();
  return { id: active.id, tag: active.tagName, visible: active.checkVisibility(), focusVisible: active.matches(":focus-visible"),
    inWindow: box.top >= 0 && box.bottom <= innerHeight && box.width > 0 };
});

test("QA-N5-01: com o resumo aberto, a atualização por outra sessão devolve o foco visível ao novo resumo", async (t) => {
  const page = await open(t);
  await queue(page, "ready").waitFor();
  await plan(page).locator(".study-journey-next .study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  const summary = pending(page).locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await pending(page).locator("[data-study-recommendation]").first().waitFor();
  await pending(page).evaluate((node) => { node.dataset.n5Marker = "antes"; });
  assert.equal(await page.evaluate(() => document.activeElement?.id), "study-journey-pending-toggle");
  // Outra sessão conclui uma tentativa mais antiga: o histórico muda, o conteúdo da fila não.
  await otherSessionWrites(page, seed({ now: Date.now() - hour }));
  await page.waitForFunction(() => !document.querySelector("#study-journey-pending")?.dataset.n5Marker);
  await page.waitForFunction(() => document.activeElement?.id === "study-journey-pending-toggle");
  const state = await page.evaluate(() => ({ open: document.querySelector("#study-journey-pending").open,
    focused: document.activeElement?.id, visible: document.activeElement.checkVisibility(),
    inside: document.querySelector("#study-journey-pending").contains(document.activeElement) }));
  assert.deepEqual(state, { open: true, focused: "study-journey-pending-toggle", visible: true, inside: true });
  assert.deepEqual(await focusReport(page), { id: "study-journey-pending-toggle", tag: "SUMMARY", visible: true, focusVisible: true, inWindow: true });
  // O resumo novo continua operável pelo teclado: Enter fecha e o foco permanece nele.
  await page.keyboard.press("Enter");
  assert.equal(await pending(page).getAttribute("open"), null);
  assert.equal((await focusReport(page)).id, "study-journey-pending-toggle");
});

test("QA-N5-01: se um exame aberto em outra sessão remove a região, o foco vai à retomada e não ao corpo da página", async (t) => {
  const page = await open(t);
  await queue(page, "ready").waitFor();
  await plan(page).locator(".study-journey-next .study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  const summary = pending(page).locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await pending(page).locator("[data-study-recommendation]").first().waitFor();
  await otherSessionWrites(page, seed({ activeExam: true }));
  await queue(page, "exam").waitFor();
  await page.waitForFunction(() => document.activeElement && document.activeElement !== document.body);
  const state = await page.evaluate(() => {
    const active = document.activeElement;
    return { tag: active.tagName, name: active.textContent.trim(), inQueue: !!active.closest(".study-journey-next"),
      visible: active.checkVisibility(), pending: !!document.querySelector("#study-journey-pending") };
  });
  assert.deepEqual(state, { tag: "A", name: "Retomar simulado", inQueue: true, visible: true, pending: false });
});

async function examFromOtherSession(t, options) {
  const page = await open(t, options);
  await queue(page, "ready").waitFor();
  await plan(page).locator(".study-journey-next .study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  await pending(page).locator("summary").focus();
  await page.keyboard.press("Enter");
  await pending(page).locator("[data-study-recommendation]").first().waitFor();
  await otherSessionWrites(page, seed({ activeExam: true }));
  await queue(page, "exam").waitFor();
  await page.waitForFunction(() => document.activeElement?.id === "study-journey-next-action");
  return page;
}

test("QA-N5-01 (A1): a 320 px com texto a 200% no tema escuro, o foco do fallback fica dentro da janela e com :focus-visible", async (t) => {
  const page = await examFromOtherSession(t, { width: 320, height: 700, zoom: 2, scheme: "dark" });
  assert.deepEqual(await focusReport(page),
    { id: "study-journey-next-action", tag: "A", visible: true, focusVisible: true, inWindow: true });
  assert.equal(await fits(page), true);
});

test("QA-N5-01 (A2): um segundo render com o exame ainda ativo mantém o foco na ação da fila e não o devolve ao body", async (t) => {
  for (const options of [{}, { width: 320, height: 700, zoom: 2, scheme: "dark" }]) {
    const page = await examFromOtherSession(t, options);
    const link = plan(page).getByRole("link", { name: "Retomar simulado", exact: true });
    await link.evaluate((node) => { node.dataset.n5Marker = "antes"; });
    // Segunda gravação de outra sessão (o exame segue ativo, em outro instante) e um evento de foco da janela.
    await otherSessionWrites(page, seed({ activeExam: true, now: Date.now() - hour }));
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.waitForFunction(() => !document.querySelector("#study-journey-next-action")?.dataset.n5Marker);
    await page.waitForFunction(() => document.activeElement?.id === "study-journey-next-action");
    assert.deepEqual(await focusReport(page),
      { id: "study-journey-next-action", tag: "A", visible: true, focusVisible: true, inWindow: true });
  }
});
