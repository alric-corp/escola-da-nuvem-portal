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
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";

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
const openEvidence = (page) => page.getByText("Evidências por domínio", { exact: true }).click();
const hasLabelFocus = async (page, label) => {
  // Uma recarga assíncrona pode substituir o nó entre resolver o Locator e avaliá-lo.
  // Compare o controle atual associado ao rótulo e o foco na mesma leitura.
  const id = await page.getByLabel(label, { exact: true }).getAttribute("id");
  return page.evaluate((targetId) => document.activeElement === document.getElementById(targetId), id);
};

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
  await plan(page).getByRole("link", { name: "Ler conteúdo" }).waitFor();
  assert.match(page.url(), /\?jornada=clf-c02/);
  assert.equal(await menu.getByRole("button", { name: "Minha jornada de estudos", exact: true }).getAttribute("aria-current"), "page");
  assert.ok(await dashboard(page).getByText("0 de 111", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("0 de 34", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("0 de 28", { exact: true }).isVisible());
  assert.ok(await dashboard(page).getByText("A revisar", { exact: true }).isVisible());
  assert.ok(requested.some((url) => url.endsWith("schedule.json")));
  assert.ok(!requested.some((url) => url.endsWith("deck.json") || url.endsWith("learning-index.json")));
  assert.ok(await fits(page));
});

test("B7: a Jornada filtra treinos e usa simulados completos distintos na meta e no melhor resultado", async (t) => {
  const exam = practiceExamsFor("clf-c02", "intermediate")[0];
  const model = freshPractice(exam.id);
  const now = Date.now() - 10_000;
  const complete = exam.questions.map(({ id }) => id);
  const seed = (length, correct, at) => {
    assert.ok(startPractice(model, { mode: "study", questionIds: complete.slice(0, length), shuffle: false, timeLimitMinutes: null }, at));
    model.current.answers = Object.fromEntries(exam.questions.slice(0, correct).map(({ id, correct }) => [id, correct]));
    assert.ok(finishPractice(model, at + 100));
  };
  seed(65, 44, now);
  seed(10, 10, now + 1000);
  const { page } = await open(t, { records: {
    [practiceKey(learner.email, exam.id)]: model,
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: { schema: 1, goals: { examsPerWeek: 2 } },
  } });
  await page.goto(journey());
  await plan(page).waitFor();
  await openEvidence(page);
  const metrics = page.getByRole("region", { name: "Desempenho nos simulados" });
  assert.match(await metrics.innerText(), /Simulados completos \(simulados distintos\)\s+1\s+Treinos concluídos\s+1/);
  assert.match(await metrics.locator('.study-journey-mode[data-study-mode="study"]').innerText(), /Melhor simulado completo\s+44 de 65 questões com acerto \(68%\)/);
  const goal = page.locator("#study-goal-examsPerWeek-progress");
  assert.match(await goal.innerText(), /Simulados completos por semana\s+1 de 2/);
  assert.ok(await page.getByText(/A meta agora conta só simulados completos/).isVisible());
  await page.getByRole("combobox", { name: "Tipo", exact: true }).selectOption("training");
  await metrics.getByText("1 tentativa no recorte", { exact: true }).click();
  const rows = metrics.locator(".study-journey-list.study-journey-history-list > li");
  assert.equal(await rows.count(), 1);
  assert.match(await rows.innerText(), /Treino · 10 de 65 questões/);
  assert.match(await rows.innerText(), /10 de 10 questões com acerto \(100%\)/);
});

test("Resultados separados, erros reais e Flashcards vencidos orientam a Jornada e preservam a retomada", async (t) => {
  const example = fixtures(Date.now());
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  await plan(page).getByText("Prática · questão 3 de 65 · Fácil.", { exact: true }).waitFor();
  await plan(page).getByText("1 cartão chegou ao horário de revisão.").waitFor();
  await plan(page).getByText("1 erro ligado a este conteúdo em 1 tentativa nos últimos 30 dias.", { exact: true }).waitFor();
  assert.equal(await plan(page).locator(".button.primary").count(), 1);
  assert.equal(await plan(page).locator(".study-journey-plan-list li").count(), 2);
  await capture(page, "jornada-desktop-claro");
  await openEvidence(page);
  assert.match(await score(page, "study").innerText(), /33%.*1 de 3 ques/);
  assert.match(await score(page, "exam").innerText(), /100%.*2 de 2 ques/);
  assert.ok(await page.locator(".study-journey-domain-evidence").isVisible());
  assert.ok((await history(page, "study").locator("header").innerText()).includes("1 incompleta"));
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).current.completedAt, example.expiredKey), null);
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
  await dashboard(page).getByText("2 tentativas no recorte", { exact: true }).click();
  await dashboard(page).locator(`.study-journey-history-list [data-practice-result="${example.resultId}"]`).click();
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
  await openEvidence(page);
  await mode.focus();
  await page.keyboard.press("Tab");
  assert.ok(await hasLabelFocus(page, "Dificuldade"));
  await page.keyboard.press("Shift+Tab");
  await mode.selectOption("study");
  assert.ok(await hasLabelFocus(page, "Modo"));
  await page.getByLabel("Aparência").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await fits(page));
  await page.getByLabel("Aparência").selectOption("system");
  await plan(page).getByRole("heading", { name: "O que estudar hoje" }).evaluate((title) => title.scrollIntoView({ block: "start" }));
  await capture(page, "jornada-mobile-320-escuro");
});

test("no celular a folha da turma é modal, devolve o foco e preserva o acesso acadêmico por teclado", async (t) => {
  const { page } = await open(t, { width: 390, height: 844 });
  await page.goto(journey());
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  const trigger = menu.getByRole("button", { name: "Minha turma", exact: true });
  await trigger.waitFor();
  assert.deepEqual(await menu.getByRole("button").evaluateAll((buttons) => buttons.map((item) => item.getAttribute("aria-label") || item.querySelector(".nav-label")?.textContent)),
    ["Minha jornada de estudos", "Biblioteca AWS", "Simulados AWS", "Flashcards", "Minha turma"]);
  const rows = await menu.getByRole("button").evaluateAll((buttons) => new Set(buttons.map((item) => Math.round(item.getBoundingClientRect().top))).size);
  assert.equal(rows, 1);
  await trigger.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Minha turma" });
  await sheet.waitFor();
  assert.equal(await sheet.evaluate((dialog) => dialog.matches(":modal")), true);
  assert.equal(await trigger.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator(":focus").getAttribute("data-view"), "overview");
  for (const view of ["activities", "history", "course-guide", "feedback"]) {
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").getAttribute("data-view"), view);
  }
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").innerText(), "Fechar");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  assert.equal(await sheet.getByRole("button", { name: "Fechar", exact: true }).evaluate((button) => document.activeElement === button), true);
  await page.keyboard.press("Escape");
  await sheet.waitFor({ state: "hidden" });
  assert.equal(await trigger.evaluate((node) => document.activeElement === node && node.matches(":focus-visible")), true);
  await trigger.press("Enter");
  await sheet.getByRole("button", { name: "Guia do curso", exact: true }).click();
  await page.getByRole("heading", { name: "Guia do curso", exact: true }).waitFor();
  assert.ok(await fits(page));
  await page.goBack();
  await plan(page).waitFor();
  await menu.getByRole("button", { name: "Flashcards", exact: true }).click();
  await page.getByRole("heading", { name: "Flashcards AWS", exact: true }).waitFor();
  assert.match(page.url(), /biblioteca=clf-c02(?:%2F|\/)flashcards/);
  assert.equal(await menu.getByRole("button", { name: "Flashcards", exact: true }).getAttribute("aria-current"), "page");
});

test("em 320 px e com texto a 200%, todos os destinos da folha da turma entram na área visível ao receber foco", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2 });
  const { promise: resources, resolve: release } = Promise.withResolvers();
  await page.route("**/study-journey-resources.js", async (route) => { await resources; await route.continue(); });
  const trigger = page.getByRole("button", { name: "Minha turma", exact: true });
  const sheet = page.getByRole("dialog", { name: "Minha turma", exact: true });
  const assertFocusInSheet = async (expected) => {
    // A conclusão do carregamento recria a folha. Leia o foco e os limites da mesma árvore do DOM.
    const focus = await page.evaluate(() => {
      const button = document.activeElement;
      const sheet = button?.closest("#student-class-sheet[open]");
      if (!sheet) return null;
      const bounds = button.getBoundingClientRect();
      const dialog = sheet.getBoundingClientRect();
      const visible = bounds.left >= dialog.left && bounds.right <= dialog.right &&
        bounds.top >= dialog.top && bounds.bottom <= dialog.bottom && button.matches(":focus-visible");
      return { view: button.dataset.view, visible };
    });
    assert.deepEqual(focus, { view: expected, visible: true }, `foco de ${expected} inteiro dentro da folha`);
  };
  try {
    await page.goto(journey());
    await trigger.press("Enter");
    await sheet.waitFor();
    await assertFocusInSheet("overview");
  } finally { release(); }
  await plan(page).waitFor();
  for (const view of ["overview", "activities", "history", "course-guide", "feedback"]) {
    await assertFocusInSheet(view);
    await page.keyboard.press("Tab");
  }
  assert.equal(await page.locator(":focus").innerText(), "Fechar");
  assert.ok(await fits(page));
  await page.keyboard.press("Escape");
  await sheet.waitFor({ state: "hidden" });
  assert.equal(await trigger.evaluate((button) => button === document.activeElement), true);
});

test("Biblioteca usa tarefas, ícones oficiais, busca ampliada, favoritos e paginação A–Z com foco", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2, scheme: "dark" });
  await page.goto(origin + prefix + "?biblioteca=clf-c02");
  const library = page.locator("#aws-library-discovery");
  await library.waitFor();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await library.getByText("Ver percurso completo", { exact: true }).click();
  assert.equal(await library.locator("#aws-discovery-start-path li").count(), 8);
  await library.getByText("Tecnologia e serviços da nuvem", { exact: true }).click();
  await library.getByText(/3\.6 · Identificar serviços AWS de armazenamento/).click();
  assert.ok(await library.locator('[id="aws-task-3.6"]').getByRole("link", { name: /Classes de armazenamento do S3/ }).isVisible());
  const search = library.getByLabel("Buscar na Biblioteca", { exact: true });
  await search.fill("filas de mensagens");
  const sqs = library.getByRole("link", { name: "Amazon Simple Queue Service (SQS)", exact: true });
  await sqs.waitFor();
  const row = sqs.locator("xpath=ancestor::li[1]");
  await row.getByText("11 questões relacionadas", { exact: true }).waitFor();
  assert.ok(await row.locator('img[src$="/services/sqs.svg"]').isVisible());
  assert.ok(await fits(page));
  await sqs.click();
  await page.getByRole("button", { name: "Favoritar", exact: true }).click();
  await page.getByRole("button", { name: "Marcar como estudado", exact: true }).click();
  await page.goBack();
  await search.fill("");
  const favorites = library.getByRole("checkbox", { name: "Favoritos", exact: true });
  const unread = library.getByRole("checkbox", { name: "Não estudados", exact: true });
  await favorites.check();
  await sqs.waitFor();
  await unread.check();
  assert.equal(await sqs.count(), 0);
  await library.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  await library.getByRole("button", { name: "A–Z", exact: true }).click();
  const entries = library.locator("#aws-discovery-page-list a[data-aws-discovery-ref]");
  assert.equal(await entries.count(), 24);
  await library.getByRole("button", { name: /Mostrar mais serviços/ }).press("Enter");
  assert.equal(await entries.count(), 48);
  assert.equal(await entries.nth(24).evaluate((entry) => entry === document.activeElement && entry.matches(":focus-visible")), true);
  assert.ok(await fits(page));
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
