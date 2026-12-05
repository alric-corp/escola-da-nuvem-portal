import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { flashCardKey, nextFlashReview } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/jornada-teste/";
const learner = { userId: "aluna-jornada-teste", email: "estudante@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const data = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(data);
  } catch { response.writeHead(404).end(); }
});

let browser, origin, cards;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  cards = JSON.parse(await readFile(path.join(root, "data/aws-flashcards/schedule.json"), "utf8"));
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const journey = () => origin + prefix + "?jornada=clf-c02";
const dashboard = (page) => page.locator(".study-journey");
const plan = (page) => page.getByRole("region", { name: "O que estudar hoje" });
const history = (page, mode) => page.locator(`[data-study-history-mode="${mode}"]`);
const score = (page, mode) => history(page, mode).locator("header .study-journey-result-value");
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

async function capture(page, name) {
  const folder = process.env.STUDY_JOURNEY_EVIDENCE;
  if (!folder) return;
  await mkdir(folder, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; document.activeElement?.blur(); });
  await page.screenshot({ path: path.join(folder, name + ".jpg"), quality: 85, animations: "disabled" });
}

function fixtures(now) {
  const [studyExam, examExam, resumeExam, expiredExam] = practiceExamsFor("clf-c02", "easy");
  const [a, b, c] = studyExam.questions.filter((question) => question.correct.length === 1);
  const model = freshPractice(studyExam.id);
  startPractice(model, { questionIds: [a.id, b.id, c.id], shuffle: false }, now - 3_600_000, () => .5);
  model.current.answers[a.id] = a.correct;
  model.current.answers[b.id] = [b.options.find(({ id }) => !b.correct.includes(id)).id];
  finishPractice(model, now - 200_000);
  const exam = freshPractice(examExam.id);
  const [d, e] = examExam.questions;
  startPractice(exam, { mode: "exam", questionIds: [d.id, e.id] }, now - 200_000, () => .4);
  exam.current.answers[d.id] = d.correct;
  exam.current.answers[e.id] = e.correct;
  finishPractice(exam, now - 100_000);
  const resume = freshPractice(resumeExam.id);
  startPractice(resume, { shuffle: false }, now - 60_000, () => .3);
  resume.current.index = 2;
  resume.current.flagged = [resume.current.questionIds[1]];
  resume.current.contentLanguage = "en";
  const expired = freshPractice(expiredExam.id);
  startPractice(expired, { mode: "exam" }, now - 7_200_000, () => .2);
  const records = Object.fromEntries([model, exam, resume, expired].map((item) =>
    [practiceKey(learner.email, item.bank), item]));
  const flashPrefix = flashStoragePrefix(learner.userId, "clf-c02");
  records[`${flashPrefix}.${flashCardKey(cards[0])}`] = {
    schema: 1, token: "synthetic-01", version: cards[0].version, ...nextFlashReview(null, "missed", now - 1_200_000),
  };
  return { records, resume, expired, expiredKey: practiceKey(learner.email, expired.bank), resultId: model.current.id };
}

async function open(t, { records = {}, width = 1440, height = 1000, zoom = 1, scheme = "light" } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: scheme, viewport: { width, height } });
  const page = await context.newPage();
  const errors = [], outside = [], requested = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript(({ records }) => {
    const session = { accessToken: "jornada-teste", expires: Date.now() + 86_400_000 };
    if (!localStorage.getItem("avanca.session")) localStorage.setItem("avanca.session", JSON.stringify(session));
    for (const [key, value] of Object.entries(records)) if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
  }, { records });
  await context.route("**/*", async (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    requested.push(target.pathname);
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  return { page, requested };
}

test("Jornada inicial funciona sem turma e carrega índices leves sob demanda", async (t) => {
  const { page, requested } = await open(t);
  await page.goto(origin + prefix);
  await page.getByRole("heading", { name: "Ainda não encontramos notas para esta conta" }).waitFor();
  assert.ok(!requested.some((url) => url.includes("study-journey-resources.js") || url.endsWith("schedule.json")));
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  await menu.getByRole("button", { name: "Minha jornada de estudos", exact: true }).press("Enter");
  await plan(page).getByRole("link", { name: "Abrir atividade" }).waitFor();
  assert.match(page.url(), /\?jornada=clf-c02/);
  assert.equal(await menu.getByRole("button", { name: "Minha jornada de estudos", exact: true }).getAttribute("aria-current"), "page");
  assert.ok(await dashboard(page).getByText("0 de 111", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("0 de 34", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("0 de 28", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("226", { exact: true }).isVisible());
  assert.ok(requested.some((url) => url.endsWith("schedule.json")));
  assert.ok(!requested.some((url) => url.endsWith("deck.json") || url.endsWith("learning-index.json")));
  assert.ok(await fits(page));
});

test("Resultados separados, erros reais e Flashcards vencidos orientam a Jornada e preservam a retomada", async (t) => {
  const example = fixtures(Date.now());
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  await plan(page).getByText("Tentativa em andamento · questão 3 de 65.").waitFor();
  await plan(page).getByText("1 cartão está disponível para revisar.").waitFor();
  await plan(page).getByText("Relacionado a 1 erro nos últimos 30 dias.", { exact: true }).first().waitFor();
  assert.match(await score(page, "study").innerText(), /33%.*1 de 3 ques/);
  assert.match(await score(page, "exam").innerText(), /100%.*2 de 2 ques/);
  assert.ok(await history(page, "study").getByRole("heading", { name: "Por domínio" }).isVisible());
  assert.ok((await history(page, "study").locator("header").innerText()).includes("1 incompleta"));
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).current.completedAt, example.expiredKey), null);
  await capture(page, "jornada-desktop-claro");
  if (process.env.STUDY_JOURNEY_EVIDENCE) {
    await page.getByRole("heading", { name: "Histórico disponível" }).evaluate((node) => node.scrollIntoView());
    await capture(page, "jornada-desempenho-desktop");
  }
  await page.getByLabel("Modo", { exact: true }).selectOption("exam");
  assert.equal(await history(page, "study").count(), 0);
  await page.getByLabel("Dificuldade", { exact: true }).selectOption("very-hard");
  await dashboard(page).getByText("Nenhuma tentativa concluída nos filtros atuais.").waitFor();
  await page.getByLabel("Dificuldade", { exact: true }).selectOption("all");
  await page.getByLabel("Modo", { exact: true }).selectOption("all");
  await page.locator(`[data-practice-result="${example.resultId}"]`).first().click();
  await page.getByRole("region", { name: "Seu plano de revisão" }).waitFor();
  await page.goBack();
  await plan(page).getByRole("link", { name: "Retomar simulado" }).click();
  await page.locator("#practice-question-title").waitFor();
  const [certId, levelId, examId] = practiceExamPath(practiceExamsFor("clf-c02").find(({ id }) => id === example.resume.bank)).split("/");
  assert.equal(new URL(page.url()).searchParams.get("simulados"), `${certId}/${levelId}/${examId}`);
  const actual = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).current, practiceKey(learner.email, example.resume.bank));
  assert.deepEqual(actual, example.resume.current);
});

test("Jornada no celular com teclado, tema do sistema e fonte ampliada", async (t) => {
  const example = fixtures(Date.now());
  const { page } = await open(t, { records: example.records, width: 320, height: 900, zoom: 2, scheme: "dark" });
  await page.goto(journey());
  await plan(page).getByRole("link", { name: "Retomar simulado" }).waitFor();
  assert.ok(await fits(page));
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  const mode = page.getByLabel("Modo", { exact: true });
  await mode.focus();
  await page.keyboard.press("Tab");
  assert.ok(await page.getByLabel("Dificuldade", { exact: true }).evaluate((el) => el === document.activeElement));
  await page.keyboard.press("Shift+Tab");
  await mode.selectOption("study");
  assert.ok(await mode.evaluate((el) => el === document.activeElement));
  await page.getByLabel("Aparência").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await fits(page));
  await page.getByLabel("Aparência").selectOption("system");
  await plan(page).getByRole("heading", { name: "O que estudar hoje" }).evaluate((title) => title.scrollIntoView({ block: "start" }));
  await capture(page, "jornada-mobile-320-escuro");
});

test("Fundamento e comparação registram leitura por chave canônica e permitem desmarcar", async (t) => {
  const { page } = await open(t);
  for (const { route, ref } of [
    { route: "clf-c02/fundamentos/responsabilidade-compartilhada", ref: "f:responsabilidade-compartilhada" },
    { route: "clf-c02/comparador/computacao-elastica/ec2,lambda,fargate", ref: "c:computacao-elastica" },
  ]) {
    await page.goto(origin + prefix + "?" + new URLSearchParams({ biblioteca: route }));
    const button = page.locator('[data-study-reading="studied"]');
    await button.waitFor();
    assert.equal(await button.getAttribute("data-study-ref"), ref);
    assert.equal(await button.getAttribute("aria-pressed"), "false");
    await button.click();
    await page.locator('[data-study-reading="studied"][aria-pressed="true"]').waitFor();
  }
  await page.goto(journey());
  await dashboard(page).getByText("1 de 34", { exact: true }).waitFor();
  await dashboard(page).getByText("1 de 28", { exact: true }).waitFor();
  await dashboard(page).getByRole("heading", { name: "Último conteúdo consultado" }).waitFor();
  const last = dashboard(page).locator(".study-journey-last a");
  await last.click();
  const studied = page.locator('[data-study-reading="studied"][aria-pressed="true"]');
  await studied.click();
  await page.locator('[data-study-reading="studied"][aria-pressed="false"]').waitFor();
  await page.goBack();
  await dashboard(page).getByText("0 de 28", { exact: true }).waitFor();
});
