import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, ownedPracticePrefix, practiceKey, practiceResult, questionById, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";
import { importPracticeData } from "../frontend/practice-sync.js";
import { learningFixture, token, waitFor } from "./fixtures/learning-browser.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/aprendizagem-teste/";
const email = "aluna@example.test";
const exam = practiceExamById("clf-c02-65-v1");
const modelKey = practiceKey(email, exam.id);
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch {
    response.writeHead(404).end();
  }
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

const practiceRoute = (bank) => "?" + new URLSearchParams({ simulados: practiceExamPath(bank) });
const practiceUrl = (bank = exam) => origin + release + practiceRoute(bank);
const libraryUrl = (biblioteca) => origin + release + "?" + new URLSearchParams({ biblioteca });
const recommendations = (scope) => scope.getByRole("region", { name: "Reforce seu conhecimento" });
const plan = (page) => page.getByRole("region", { name: "Seu plano de revisão" });
const relatedPractice = (page) => page.getByRole("region", { name: "Simulados que incluem este tema" });
const evidence = process.env.AWS_LEARNING_EVIDENCE;
const questionSection = (page, id) => page.locator(`section.practice-question[data-practice-item="${id}"]`);
const serialized = (page) => page.evaluate((key) => localStorage.getItem(key), modelKey);
const model = async (page) => JSON.parse(await serialized(page));
const correct = (id) => questionById(id, exam.id).correct;
const wrong = (id) => questionById(id, exam.id).options.filter((option) => !correct(id).includes(option.id))
  .slice(0, correct(id).length).map(({ id: optionId }) => optionId);

async function capture(name, target, viewport = false) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  if (viewport) {
    await target.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await target.page().screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
    return;
  }
  await target.screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
}

function fixture(questionIds, { mode = "study", attempts = [] } = {}) {
  const entry = freshPractice(exam.id);
  const startedAt = Date.now() - 60000;
  for (const [index, answers] of attempts.entries()) {
    const time = startedAt - (attempts.length - index) * 600000;
    assert.equal(startPractice(entry, { questionIds, mode, shuffle: false }, time, () => 0.999), true);
    Object.assign(entry.current.answers, answers);
    finishPractice(entry, time + 60000);
  }
  if (!attempts.length) assert.equal(startPractice(entry, { questionIds, mode, shuffle: false }, startedAt, () => 0.999), true);
  return entry;
}

async function open(t, { entry = null, width = 1440, height = 1000, colorScheme = "light", zoom = 1, omitLearning = false, freeze = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme });
  const errors = [], external = [];
  context.on("page", (tab) => tab.on("pageerror", (error) => errors.push(error.message)));
  const page = await context.newPage();
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });

  if (freeze) {
    const now = Date.now();
    await page.clock.install({ time: now - 10000 });
    await page.clock.pauseAt(now);
  }
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  // Só a aba inicial recebe o fixture. As outras abas leem o mesmo localStorage do navegador.
  await page.addInitScript(({ modelKey, entry }) => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "aprendizagem-teste", expires: Date.now() + 86400000 }));
    }
    if (entry && !localStorage.getItem(modelKey)) localStorage.setItem(modelKey, JSON.stringify(entry));
  }, { modelKey: entry ? practiceKey(email, entry.bank) : modelKey, entry });

  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (omitLearning && url.pathname === release + "data/aws-learning/learning-index.json") {
      const index = JSON.parse(await readFile(path.join(dist, "data/aws-learning/learning-index.json"), "utf8"));
      delete index.questions[entry?.bank ?? exam.id];
      return route.fulfill({ json: index });
    }
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: { email, roles: ["student"] } });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    if (url.pathname.endsWith("/report")) return route.fulfill({ json: {
      cohort: "DEMO101", thresholds: { kc: 70, lab: 95 }, publication: { id: "demo", publishedAt: "2026-11-01T12:00:00Z" },
      student: { id: "100", name: "Aluna Teste", email, kc: 80, lab: 90, completed: 1, pending: 0, progress: 100, activities: [] },
      students: [], activities: [], history: [],
    } });
    return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
  });
  return { page, context };
}

function recoveryFixture(bank, questions, answers) {
  const entry = freshPractice(bank.id), time = Date.now() - 60_000;
  assert.ok(startPractice(entry, { questionIds: questions, mode: "study", shuffle: false }, time));
  Object.assign(entry.current.answers, answers);
  finishPractice(entry, time + 1_000);
  return entry;
}

async function openRecoveryResult(page) {
  await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).click();
  await page.getByRole("heading", { name: "Revisão comentada" }).waitFor();
}

const reviewRow = (page, id) => page.locator(`details[data-practice-item="${id}"]`);
const recovery = (row) => row.locator("[data-learning-recovery-panel]");
const recoveryAction = (row) => row.locator("[data-learning-recovery-action]");

async function resume(page) {
  await page.goto(practiceUrl());
  await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
  await page.locator("#practice-question-title").waitFor();
}

async function select(page, options) {
  for (const option of options) await page.locator("#practice-option-" + option).check();
}
async function confirm(page) {
  await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
  await recommendations(page).waitFor();
}
async function next(page) {
  await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
}
async function finish(page) {
  await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).click();
  await page.getByRole("button", { name: "Concluir e ver resultado", exact: true }).click();
  await plan(page).waitFor();
}

test("Na prática, confirmação libera os três tipos de recomendação em acertos e erros", async (t) => {
  const { page } = await open(t, { entry: fixture([43, 45]) });
  await resume(page);
  await select(page, correct(43));
  assert.equal(await recommendations(page).count(), 0);
  await confirm(page);
  const items = recommendations(page);
  await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
  assert.match(await items.innerText(), /levou ao acerto/);
  assert.deepEqual(await items.locator("[data-learning-type]").allTextContents(), ["Serviço AWS", "Fundamento", "Comparação"]);
  assert.equal(await items.locator(".learning-list a").count(), 3);
  await capture("01-resposta-correta", questionSection(page, 43));
  await capture("03-tres-tipos", items);
  await next(page);
  await select(page, wrong(45));
  assert.equal(await recommendations(page).count(), 0);
  await confirm(page);
  await page.getByRole("heading", { name: "Resposta incorreta", exact: true }).waitFor();
  assert.match(await recommendations(page).innerText(), /entender a resposta/);
  await capture("02-resposta-incorreta", questionSection(page, 45));
});

test("Um link de estudo em outra aba conserva tentativa, relógio, idioma, dica e marcação", async (t) => {
  const { page, context } = await open(t, { entry: fixture([43, 45]), freeze: true });
  await resume(page);
  await page.getByRole("button", { name: "Dica", exact: true }).click();
  await page.locator("#practice-language").click();
  await page.getByRole("button", { name: "Marcar para revisar", exact: true }).click();
  const prompt = page.locator("#practice-question-title");
  const order = () => page.locator(".practice-options input").evaluateAll((inputs) => inputs.map((input) => input.value));
  const originalOrder = await order();
  await select(page, correct(43));
  await confirm(page);
  const before = await serialized(page);
  const beforeAttempt = JSON.parse(before).current;
  const currentQuestion = await prompt.innerText();
  const beforeTimer = await page.locator("#practice-clock").innerText();
  const comparison = recommendations(page).getByRole("link", { name: /SNS.*SQS.*EventBridge/ });
  assert.equal(await comparison.getAttribute("target"), "_blank");
  assert.match(await comparison.getAttribute("rel"), /noopener/);
  const [tab] = await Promise.all([context.waitForEvent("page"), comparison.press("Enter")]);
  await tab.getByRole("heading", { level: 1, name: /SNS.*SQS.*EventBridge/ }).waitFor();
  const url = new URL(tab.url());
  assert.equal(url.pathname, release);
  assert.equal(url.searchParams.get("biblioteca"), "clf-c02/comparador/mensageria-e-eventos");
  assert.deepEqual([...url.searchParams.keys()], ["biblioteca"]);
  assert.equal(await tab.evaluate(() => window.opener), null);
  assert.equal(await serialized(tab), before);
  assert.equal(await serialized(page), before);

  await page.clock.fastForward(3000);
  assert.notEqual(await page.locator("#practice-clock").innerText(), beforeTimer);
  assert.equal(await prompt.innerText(), currentQuestion);
  assert.equal(await prompt.getAttribute("lang"), "en");
  assert.ok(await prompt.locator("mark").count() > 0);
  assert.equal(await page.getByRole("button", { name: "Dica", exact: true }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.getByRole("button", { name: "Marcada para revisar", exact: true }).getAttribute("aria-pressed"), "true");
  assert.deepEqual(await order(), originalOrder);
  assert.equal(await page.locator(".practice-focus").count(), 1);
  assert.equal(practiceResult((await model(page)).current).correct, 1);
  assert.deepEqual((await model(page)).current, beforeAttempt);

  await next(page);
  await select(page, wrong(45));
  const newer = await serialized(page);
  assert.notEqual(newer, before);
  await tab.reload();
  await relatedPractice(tab).waitFor();
  assert.equal(await serialized(tab), newer);
  await tab.close();
  assert.equal(await serialized(page), newer);
  assert.equal((await model(page)).current.deadline, beforeAttempt.deadline);
  await confirm(page);
});

test("Uma aba de consulta que vence o prazo conserva o progresso mais recente da tentativa", async (t) => {
  const { page, context } = await open(t, { entry: fixture([43, 45]), freeze: true });
  await resume(page);
  await select(page, correct(43));
  await confirm(page);

  const reader = await context.newPage();
  const clockAt = await page.evaluate(() => Date.now());
  await reader.clock.install({ time: clockAt - 10000 });
  await reader.clock.pauseAt(clockAt);
  await reader.goto(libraryUrl("clf-c02/sqs"));
  const reverse = relatedPractice(reader);
  await reverse.waitFor();
  const back = reverse.locator(`[data-practice-route="${practiceExamPath(exam)}"]`);
  if (!await back.isVisible()) await reverse.locator("details > summary").click();
  await back.click();
  await reader.getByRole("button", { name: "Continuar simulado", exact: true }).waitFor();
  const cached = await serialized(reader);
  assert.equal(await reader.locator(".practice-focus").count(), 0);

  await next(page);
  await page.locator("#practice-language").click();
  await page.getByRole("button", { name: "Marcar para revisar", exact: true }).click();
  await select(page, wrong(45));
  await confirm(page);
  const latest = (await model(page)).current;
  assert.notEqual(await serialized(reader), cached);

  const advancePastDeadline = async (tab) => {
    const now = await tab.evaluate(() => Date.now());
    await tab.clock.fastForward(latest.deadline - now + 1500);
  };
  await advancePastDeadline(reader);
  const expired = { ...latest, completedAt: latest.deadline, timedOut: true };
  assert.deepEqual((await model(reader)).current, expired);
  assert.deepEqual((await model(reader)).history, [expired]);
  assert.equal(await serialized(page), await serialized(reader));

  await advancePastDeadline(page);
  await plan(page).waitFor();
  assert.deepEqual((await model(page)).history, [expired]);
  assert.equal(await serialized(page), await serialized(reader));
});

test("O exame mantém o feedback oculto até a entrega e distingue erros de incompletas no plano", async (t) => {
  const { page } = await open(t, { entry: fixture([43, 1, 10, 13, 45], { mode: "exam" }) });
  await resume(page);
  await select(page, wrong(43));
  await page.getByRole("heading", { level: 1, name: "Questão 1 de 5", exact: true }).waitFor();
  assert.match(await page.locator(".practice-attempt-context").innerText(), /Modo de exame/);
  assert.equal(await recommendations(page).count(), 0);
  assert.equal(await plan(page).count(), 0);
  assert.equal(await page.locator("#practice-check-answer").count(), 0);
  assert.equal(await page.locator(".practice-option-feedback").count(), 0);
  assert.equal(await page.getByRole("button", { name: "Dica", exact: true }).count(), 0);
  await capture("04-exame-sem-recomendacoes", page.locator("#practice-question-title"), true);
  await next(page);
  await select(page, [correct(1)[0]]);
  await next(page);
  await select(page, wrong(10));
  await next(page);
  await select(page, wrong(13));
  await next(page);
  await select(page, correct(45));
  assert.equal(await recommendations(page).count(), 0);
  await finish(page);
  await page.getByRole("heading", { name: "1 de 5 questões corretas" }).waitFor();
  const resultado = await plan(page).innerText();
  assert.match(resultado, /3 respostas incorretas/);
  assert.match(resultado, /1 questão sem resposta completa/);
  assert.match(resultado, /2 erros relacionados/);
  assert.equal(await plan(page).locator(".learning-list a").count(), 2);
  const lead = plan(page).locator(".practice-plan-lead");
  assert.match(await lead.innerText(), /Comece por .+\./);
  const topic = await lead.locator("strong").innerText();
  const action = lead.getByRole("link", { name: /^(Revisar conceito|Comparar serviços) sobre / });
  assert.equal(await action.count(), 1);
  assert.equal(await lead.getByRole("link", { name: `${topic} (abre em nova aba)` }).count(), 1);
  const extras = plan(page).locator("details");
  assert.equal(await extras.locator("a").isVisible(), false);
  await extras.locator("summary").press("Enter");
  assert.ok(await extras.locator("a").isVisible());
  assert.equal(await plan(page).getByRole("link", { name: /Benefícios da computação em nuvem/ }).count(), 0);
  await capture("05-plano-revisao", plan(page));

  const reviewed = page.locator('details[data-practice-item="43"]');
  await reviewed.locator(":scope > summary").click();
  const study = recommendations(reviewed);
  await study.waitFor();
  assert.equal(await recoveryAction(reviewed).count(), 1);
  assert.equal(await recoveryAction(reviewed).isVisible(), true);
  assert.equal(await study.locator("[data-learning-contrast]").count(), 0);
  assert.equal(await study.locator(".learning-list a").count(), 2);
  const other = study.locator("[data-learning-recovery-supports]");
  assert.equal(await other.getAttribute("open"), null);
  await other.getByText("Outros apoios", { exact: true }).click();
  await page.locator("#practice-language").click();
  assert.equal(await reviewed.locator("[data-practice-prompt]").getAttribute("lang"), "en");
  assert.equal(await other.evaluate((details) => details.open), true);
  assert.equal(await study.locator(".learning-list a").count(), 2);
});

test("N3 mostra o contraste de um erro e conserva questão, filtro e explicação após a prática", async (t) => {
  const bank = practiceExamById("clf-c02-02-v1");
  const entry = recoveryFixture(bank, [5, 9, 43], { 5: ["D"], 43: questionById(43, bank.id).correct });
  const { page, context } = await open(t, { entry, width: 320, height: 680, zoom: 2 });
  await page.goto(practiceUrl(bank));
  await openRecoveryResult(page);
  const filter = page.getByRole("button", { name: "Todas (3)" });
  await filter.click();
  const row = reviewRow(page, 5);
  await row.locator(":scope > summary").press("Enter");
  const panel = recovery(row);
  await panel.waitFor();
  assert.match(await panel.locator("[data-learning-contrast]").textContent(), /você escolheu Amazon SNS.*requisito pedia Amazon SQS/i);
  assert.equal(await panel.getByText(/recorrent|em duas tentativas/i).count(), 0);
  assert.ok(await row.locator(".practice-option-feedback").count());
  assert.equal(await recovery(reviewRow(page, 9)).count(), 0);
  assert.equal(await recovery(reviewRow(page, 43)).count(), 0);
  assert.equal(await page.locator("html").evaluate((html) => getComputedStyle(html).fontSize), "32px");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  const extra = panel.locator("[data-learning-recovery-supports]");
  assert.equal(await extra.evaluate((details) => details.open), false);
  await extra.locator(":scope > summary").press("Enter");
  assert.ok(await extra.getByRole("link", { name: /Flashcards/ }).isVisible());
  assert.equal(await panel.locator("[data-learning-recovery-action]").count(), 1);
  const link = recoveryAction(row);
  await capture("n3-mensageria-320px-texto-200", panel);
  const [tab] = await Promise.all([context.waitForEvent("page"), link.press("Enter")]);
  const practice = tab.locator("#aws-library-compare-scenarios");
  await practice.waitFor();
  const navigated = new URL(tab.url());
  assert.equal(navigated.searchParams.get("biblioteca"), "clf-c02/comparador/mensageria-e-eventos/sns,sqs");
  assert.equal(navigated.hash, "#aws-library-compare-scenarios");
  await tab.waitForFunction(() => {
    const target = document.getElementById("aws-library-compare-scenarios");
    const box = target?.getBoundingClientRect();
    return box && box.top >= 0 && box.bottom <= innerHeight;
  });
  assert.equal(await practice.getAttribute("tabindex"), "-1");
  assert.equal(await tab.evaluate(() => window.opener), null);
  const choice = tab.locator('[data-practice-situation="sqs"] [data-practice-option="sqs"] > summary');
  await choice.press("Enter");
  assert.ok(await tab.locator('[data-practice-situation="sqs"] [data-result="correct"]').first().isVisible());
  await tab.close();
  await page.bringToFront();
  assert.equal(await filter.getAttribute("aria-pressed"), "true");
  assert.equal(await row.evaluate((details) => details.open), true);
  assert.equal(await extra.evaluate((details) => details.open), true);
  assert.ok(await link.isVisible());
  assert.equal(await page.evaluate(() => document.activeElement.id), "practice-recovery-action-5");
});

test("N3 mantém a direção do mapa e omite contraste sem concordância da resposta", async (t) => {
  const bank = practiceExamById("clf-c02-easy-01-v1");
  const entry = recoveryFixture(bank, [45], { 45: ["A"] });
  const { page } = await open(t, { entry });
  await page.goto(practiceUrl(bank));
  await openRecoveryResult(page);
  const row = reviewRow(page, 45);
  await row.locator(":scope > summary").click();
  assert.match(await recovery(row).locator("[data-learning-contrast]").innerText(), /você escolheu Amazon SQS.*requisito pedia Amazon SNS/i);

  // A revisão ainda usa o desfecho do servidor, mesmo se a escolha no navegador contradiz o gabarito desse resultado.
  const disagreement = structuredClone(entry);
  disagreement.history[0].remoteResult = practiceResult(entry.history[0]);
  disagreement.history[0].answers[45] = questionById(45, bank.id).correct;
  const second = await open(t, { entry: disagreement });
  await second.page.goto(practiceUrl(bank));
  await openRecoveryResult(second.page);
  const disagreementRow = reviewRow(second.page, 45);
  await disagreementRow.locator(":scope > summary").click();
  assert.equal(await recovery(disagreementRow).count(), 0);
  assert.equal(await second.page.locator("[data-learning-question], [data-learning-plan], [data-learning-domain]").count(), 0);
  assert.match(await disagreementRow.locator(":scope > summary").innerText(), /Incorreta/);
  assert.equal(await disagreementRow.locator("[data-learning-contrast]").count(), 0);
  assert.match(await disagreementRow.innerText(), /resultado salvo desta questão difere/);
});

test("N3 espera pelo histórico, oculta os apoios em outro exame e não carrega a revisão para outra conta", async (t) => {
  const f = await learningFixture(t);
  const bank = practiceExamById("clf-c02-02-v1"), account = "fixture-n3-owner";
  const completed = recoveryFixture(bank, [5], { 5: ["D"] }).history[0];
  const saved = await f.api(account, null, { kind: "attempt", id: completed.id, operationId: randomUUID(), action: "import",
    expectedVersion: 0, data: importPracticeData(completed) });
  assert.equal(saved.status, 200);
  const context = await f.context(account, { [ownedPracticePrefix(account, bank.id) + completed.id]: completed });
  let allowHistory = false;
  await context.route((url) => url.pathname === "/learning/clf-c02/progress" && url.searchParams.get("kind") === "attempt" &&
    !url.searchParams.has("id"), (request) => !allowHistory && request.request().method() === "GET"
    ? request.fulfill({ status: 503, json: { error: "history_unavailable" } }) : request.continue());
  const page = await context.newPage();
  await page.goto(f.origin + "/" + practiceRoute(bank));
  await openRecoveryResult(page);
  const row = reviewRow(page, 5);
  await row.locator(":scope > summary").click();
  assert.equal(await recovery(row).count(), 0);
  const notice = page.locator("[data-learning-recovery-notice]");
  assert.match(await notice.innerText(), /quando o histórico de simulados for confirmado/);
  await page.locator("[data-learning-plan] .practice-plan-lead a").waitFor();
  assert.equal(await page.locator("[data-learning-domain] .practice-domain-report-study").count(), 1);
  assert.equal(await page.locator("[data-learning-question]").count(), 0);
  assert.equal(await page.locator('[data-domain-state="measured"]').count(), 4);
  assert.ok(await row.locator(".practice-option-feedback").count());
  allowHistory = true;
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await recovery(row).waitFor();
  assert.equal(await notice.count(), 0);
  await recoveryAction(row).focus();
  assert.equal(await row.evaluate((details) => details.open), true);

  const other = await f.open(account, practiceRoute(exam));
  await other.page.locator('[data-practice-action="setup"]').click();
  await other.page.locator('[data-practice-action="start"]').click();
  await other.page.locator("#practice-question-title").waitFor();
  assert.equal(await recovery(other.page).count(), 0);
  await waitFor(async () => (await f.api(account, { kind: "attempt" })).body.items
    .some(({ data }) => data.status === "active" && data.mode === "exam" && data.examId === exam.id));
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await recovery(row).waitFor({ state: "detached" });
  assert.match(await notice.innerText(), /após o término do exame/);
  // Nem as respostas históricas nem os pontos de montagem assíncrona ficam na página durante o exame.
  assert.equal(await page.locator(".practice-review, .practice-option-feedback, .practice-answer-summary, [data-learning-plan], [data-learning-question], [data-learning-domain]").count(), 0);
  assert.equal(await other.page.locator(".practice-option-feedback, .practice-answer-summary, [data-learning-plan]").count(), 0);

  await page.evaluate((accessToken) => localStorage.setItem("avanca.session",
    JSON.stringify({ accessToken, expires: Date.now() + 60_000 })), token("fixture-n3-other"));
  await page.reload();
  await page.getByRole("heading", { name: bank.title, exact: true }).waitFor();
  assert.equal(await page.locator('[data-practice-action="open-result"]').count(), 0);
  assert.equal(await recovery(page).count(), 0);
});

test("As três áreas da Biblioteca listam simulados por nível sem iniciar tentativa", async (t) => {
  const { page } = await open(t);
  const references = [
    ["clf-c02/sqs", "06-ficha-servico"],
    ["clf-c02/fundamentos/integracao-e-eventos", "07-fundamento"],
    ["clf-c02/comparador/mensageria-e-eventos", "08-comparacao"],
  ];
  for (const [reference, image] of references) {
    await page.goto(libraryUrl(reference));
    const reverse = relatedPractice(page);
    if (reference === "clf-c02/sqs") {
      // V5: na ficha de serviço, o total fica visível e a lista completa de simulados abre sob demanda.
      await reverse.getByText(/\d+ questões relacionadas em \d+ simulados\. Cada simulado também trata de outros assuntos\./).waitFor();
      const list = reverse.locator("details.aws-practice-exams");
      assert.equal(await list.evaluate((node) => node.open), false);
      await list.locator("summary").click();
    } else await reverse.getByText("Cada link abre o simulado de origem, com questões sobre este tema e outros assuntos.", { exact: true }).waitFor();
    await reverse.waitFor();
    assert.match(await reverse.innerText(), /CLF-C02 · (Fácil|Intermediário|Difícil|Muito difícil)/);
    assert.match(await reverse.innerText(), /\d+ (questão relacionada|questões relacionadas)/);
    const links = reverse.getByRole("link");
    assert.ok(await links.count() > 0);
    const link = links.first();
    await capture(image, reverse, true);
    const dest = new URL(await link.getAttribute("href"), page.url());
    assert.equal(dest.pathname, release);
    assert.equal(dest.searchParams.has("biblioteca"), false);
    assert.match(dest.searchParams.get("simulados"), /^clf-c02\/(easy|intermediate|hard|very-hard)\/.+-v1$/);
    await link.press("Enter");
    await page.getByRole("heading", { name: "Suas tentativas", exact: true }).waitFor();
    assert.equal(await page.locator(".practice-focus").count(), 0);
    assert.equal(await serialized(page), null);
    assert.equal(await recommendations(page).count(), 0);
  }
});

test("Histórico mantém pontuação e revisão com 100% de acertos ou sem vínculos de uma versão", async (t) => {
  const entry = fixture([43], { attempts: [{ 43: correct(43) }, { 43: wrong(43) }] });
  const perfect = await open(t, { entry });
  await perfect.page.goto(practiceUrl());
  await perfect.page.locator(`[data-practice-action="open-result"][data-practice-value="${entry.history[1].id}"]`).click();
  await plan(perfect.page).waitFor();
  assert.match(await plan(perfect.page).innerText(), /acertou todas/);
  assert.equal(await plan(perfect.page).getByRole("link").count(), 0);
  await perfect.page.getByRole("heading", { name: "1 de 1 questões corretas" }).waitFor();

  const legacy = await open(t, { entry, omitLearning: true });
  await legacy.page.goto(practiceUrl());
  await legacy.page.locator(`[data-practice-action="open-result"][data-practice-value="${entry.history[0].id}"]`).click();
  await plan(legacy.page).waitFor();
  assert.match(await plan(legacy.page).innerText(), /versão sem vínculo/);
  assert.equal(await plan(legacy.page).getByRole("link").count(), 0);
  await legacy.page.getByRole("heading", { name: "0 de 1 questões corretas" }).waitFor();
  const review = legacy.page.locator('details[data-practice-item="43"]');
  await review.locator(":scope > summary").click();
  assert.match(await recommendations(review).innerText(), /recomendações desta versão.*indisponíveis/);
  assert.equal(await review.locator(".practice-option-feedback").count(), 4);
});

test("Recomendações são legíveis no mobile, na ampliação de texto e nos temas do portal", async (t) => {
  const { page } = await open(t, { entry: fixture([43]), width: 320, height: 820, zoom: 2, colorScheme: "dark" });
  await resume(page);
  await select(page, correct(43));
  await confirm(page);
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  assert.ok(await fits());
  const appearance = page.getByLabel("Aparência");
  await appearance.selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await fits());
  await appearance.selectOption("system");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.ok(await fits());
  await finish(page);
  assert.ok(await fits());
  await page.addStyleTag({ content: ':root { --font-ui: Verdana, "DejaVu Sans", sans-serif; }' });
  await page.getByRole("button", { name: "Todas (1)", exact: true }).click();
  const review = page.locator('details[data-practice-item="43"]');
  await review.locator(":scope > summary").click();
  await recommendations(review).waitFor();
  assert.ok(await fits());
  if (evidence) {
    const mobile = await open(t, { entry: fixture([43]), width: 390, height: 960 });
    await resume(mobile.page);
    await select(mobile.page, correct(43));
    await confirm(mobile.page);
    await capture("09-mobile", recommendations(mobile.page), true);
  }
});

const trainingLinks = (scope) => scope.locator('a[href*="treino-rapido"]');
const practiceProgress = (page) => page.evaluate(() =>
  Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith("avanca.practice"))));

test("#370: a mesma questão 1 em quatro bancos abre apenas a configuração do domínio correspondente", async (t) => {
  const cases = [
    ["clf-c02-easy-04-v1", "1", "Conceitos de nuvem"],
    ["clf-c02-06-v1", "2", "Segurança e conformidade"],
    ["clf-c02-02-v1", "3", "Tecnologia e serviços da nuvem"],
    ["clf-c02-03-v1", "4", "Cobrança, preços e suporte"],
  ];
  for (const [examId, domain, title] of cases) {
    const bank = practiceExamById(examId);
    const entry = recoveryFixture(bank, [1, 2, 3], { 1: ["A"], 2: questionById(2, examId).correct });
    assert.equal(questionById(1, examId).domain, domain);
    const { page, context } = await open(t, { entry, width: 320, height: 760, zoom: 2 });
    await page.goto(practiceUrl(bank) + "&origem=teste#revisao");
    await openRecoveryResult(page);
    const filter = page.getByRole("button", { name: "Todas (3)" });
    await filter.click();
    const row = reviewRow(page, 1);
    await row.locator(":scope > summary").press("Enter");
    const link = recovery(row).getByRole("link", { name: "Treinar " + title + " (abre em nova aba)", exact: true });
    await link.waitFor();
    assert.equal(await trainingLinks(page).count(), 1);
    assert.equal(await recovery(row).locator("a:visible").count(), 2);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    const progress = await practiceProgress(page);
    const score = await page.locator(".practice-score").allTextContents();
    const explanation = await row.locator(".practice-option-feedback").allTextContents();
    assert.ok(explanation.length);
    const [tab] = await Promise.all([context.waitForEvent("page"), link.press("Enter")]);
    await tab.getByRole("heading", { name: "Configure o treino" }).waitFor();
    const url = new URL(tab.url());
    assert.equal(url.pathname, release);
    assert.deepEqual([...url.searchParams], [["simulados", "clf-c02/treino-rapido/dominio/" + domain]]);
    assert.equal(url.hash, "");
    assert.equal(await tab.evaluate(() => window.opener), null);
    assert.equal(await tab.locator("#practice-shortcut-domain").inputValue(), domain);
    assert.equal(await tab.locator(".practice-domain-value").innerText(), title);
    assert.ok((await tab.locator("#practice-quick-summary").innerText()).includes(title));

    // Verifica as questões que o botão usaria, sem iniciar uma tentativa.
    const launch = tab.getByRole("button", { name: "Iniciar treino" });
    assert.ok(await launch.isEnabled());
    const [bankId, mode, limit, unseen, older] = JSON.parse(await launch.getAttribute("data-practice-value"));
    const expected = practiceExamById(bankId).questions.filter((item) => item.domain === domain).map(({ id }) => id);
    assert.ok(expected.length);
    assert.deepEqual([mode, limit], ["study", 10]);
    assert.deepEqual(new Set([...unseen, ...older]), new Set(expected));
    assert.equal(await tab.locator("#practice-question-title").count(), 0);
    assert.deepEqual(await practiceProgress(tab), progress);
    await tab.close();
    await page.bringToFront();
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
    assert.ok(await row.evaluate((item) => item.open));
    assert.ok(await link.evaluate((node) => node === document.activeElement));
    assert.deepEqual(await row.locator(".practice-option-feedback").allTextContents(), explanation);
    assert.deepEqual(await page.locator(".practice-score").allTextContents(), score);
    assert.deepEqual(await practiceProgress(page), progress);
  }
});

test("#370: a revisão de responsabilidade compartilhada separa erro, acerto e seleção parcial", async (t) => {
  const entry = recoveryFixture(exam, [35, 1, 43], { 35: ["A", "B"], 1: ["A"], 43: correct(43) });
  const { page } = await open(t, { entry, width: 390, height: 844 });
  await page.goto(practiceUrl());
  await openRecoveryResult(page);
  await page.getByRole("button", { name: "Todas (3)" }).click();
  const row = reviewRow(page, 35);
  await row.locator(":scope > summary").click();
  await row.getByRole("link", { name: /^Treinar Segurança e conformidade/ }).waitFor();
  assert.equal(await trainingLinks(page).count(), 1);
  assert.equal(await trainingLinks(plan(page)).count(), 0);
  await capture("treino-responsabilidade-compartilhada", recovery(row));
});

test("#370: o treino aguarda confirmação e sai da revisão com exame em outra aba e troca de conta", async (t) => {
  const fixture = await learningFixture(t);
  const account = "treino-por-dominio";
  const attempt = recoveryFixture(exam, [35], { 35: ["A", "B"] }).history[0];
  await fixture.control({ writesEnabled: false });
  const { page, context } = await fixture.open(account, practiceRoute(exam),
    { [ownedPracticePrefix(account, exam.id) + attempt.id]: attempt });
  await openRecoveryResult(page);
  const row = reviewRow(page, 35);
  await row.locator(":scope > summary").click();
  await recoveryAction(row).waitFor();
  assert.equal(await trainingLinks(page).count(), 0);
  await fixture.control({ writesEnabled: true });
  await page.locator('[data-action="refresh-learning-sync"]').click();
  await trainingLinks(row).waitFor();
  const [tab] = await Promise.all([context.waitForEvent("page"), trainingLinks(row).click()]);
  await tab.locator("#practice-shortcut-domain").waitFor();
  assert.equal(await tab.locator("#practice-shortcut-domain").inputValue(), "2");
  const saved = (await fixture.api(account, { kind: "attempt" })).body.items;
  assert.deepEqual(saved.map(({ id }) => id), [attempt.id]);
  assert.equal(saved[0].data.status, "completed");

  await tab.goto(fixture.origin + "/" + practiceRoute(practiceExamById("clf-c02-02-v1")));
  await tab.locator('[data-practice-action="setup"]').click();
  await tab.locator("#practice-mode-exam").check();
  await tab.locator('[data-practice-action="start"]').click();
  await tab.locator("#practice-question-title").waitFor();
  await trainingLinks(page).waitFor({ state: "detached" });
  assert.equal(await tab.locator(".practice-option-feedback, [data-learning-question]").count(), 0);
  assert.equal(await trainingLinks(tab).count(), 0);
  await tab.locator('[data-practice-action="request-finish"]').click();
  await tab.locator('[data-practice-action="finish"]').click();
  await trainingLinks(page).waitFor({ state: "attached" });
  await tab.evaluate((accessToken) => localStorage.setItem("avanca.session",
    JSON.stringify({ accessToken, expires: Date.now() + 60_000 })), token("outra-conta-treino"));
  await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
  assert.equal(await page.locator('[data-practice-action="open-result"], .practice-review').count(), 0);
  assert.equal(await trainingLinks(page).count(), 0);
});

test("#370: iniciar o treino no mesmo banco preserva o foco no atalho ao sincronizar a revisão", async (t) => {
  const f = await learningFixture(t);
  const account = "treino-retorno";
  const attempt = recoveryFixture(exam, [35], { 35: ["A", "B"] }).history[0];
  const saved = await f.api(account, null, { kind: "attempt", id: attempt.id, action: "import",
    operationId: randomUUID(), expectedVersion: 0, data: importPracticeData(attempt) });
  assert.equal(saved.status, 200);
  const { page, context } = await f.open(account, practiceRoute(exam));
  await openRecoveryResult(page);
  const row = reviewRow(page, 35);
  await row.locator(":scope > summary").press("Enter");
  const link = trainingLinks(row);
  const [tab] = await Promise.all([context.waitForEvent("page"), link.press("Enter")]);
  await tab.getByText("Escolher banco", { exact: true }).click();
  await tab.locator("#practice-shortcut-bank").selectOption(exam.id);
  await tab.getByRole("button", { name: "Iniciar treino" }).press("Enter");
  await tab.locator("#practice-question-title").waitFor();
  // O botão desabilitado indica que a aba original já redesenhou o resultado com a nova tentativa.
  await page.locator('[data-practice-action="retry-wrong"]:disabled').waitFor();
  await tab.close();
  await page.bringToFront();
  assert.ok(await link.evaluate((node) => document.activeElement === node));
  await page.keyboard.press("Tab");
  assert.ok(await row.locator("[data-learning-recovery-supports] > summary:focus").count());
  const records = (await f.api(account, { kind: "attempt" })).body.items;
  assert.equal(records.length, 2);
  const { data } = records.find(({ data }) => data.status === "active");
  assert.equal(data.examId, exam.id);
  assert.ok(data.questionIds.length && data.questionIds.every((id) => questionById(id, data.examId).domain === "2"));
});
