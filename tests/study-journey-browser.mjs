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
import { importPracticeData } from "../frontend/practice-sync.js";
import { learningFixture, token } from "./fixtures/learning-browser.mjs";
import { studyStartOverview, studyStartPath, studyStartRoute } from "../frontend/data/aws-library/clf-c02/start-path.js";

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
// N5 (#65): uma ação principal; as outras atividades, o percurso e a nota de erros ficam em «Outras atividades e progresso».
async function openPending(page) {
  const pending = plan(page).locator("#study-journey-pending");
  await pending.waitFor({ state: "attached" });
  if (await pending.getAttribute("open") === null) await pending.locator("summary").click();
}
const history = (page, mode) => page.locator(`[data-study-history-mode="${mode}"]`);
const score = (page, mode) => history(page, mode).locator("header .study-journey-result-value");
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const openEvidence = (page) => page.getByText("Histórico e análise por domínio", { exact: true }).click();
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

async function open(t, { records = {}, width = 1440, height = 1000, zoom = 1, scheme = "light", timezoneId, hasTouch, cohorts = [] } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: scheme, viewport: { width, height }, timezoneId, hasTouch });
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
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts } });
    return intercept.continue();
  });
  return { page, requested };
}

test("Jornada inicial funciona sem turma e carrega índices leves sob demanda", async (t) => {
  const { page, requested } = await open(t);
  await page.goto(origin + prefix);
  await page.getByRole("heading", { name: "Acompanhamento acadêmico", exact: true }).waitFor();
  assert.ok(!requested.some((url) => url.includes("study-journey-resources.js") || url.endsWith("schedule.json")));
  await page.getByText("Sua preparação para o Cloud Practitioner já está disponível.", { exact: true }).waitFor();
  await page.getByRole("link", { name: "Explorar a Biblioteca AWS", exact: true }).waitFor();
  await page.getByRole("button", { name: "Verificar novamente", exact: true }).waitFor();
  assert.equal(await page.locator("main .button.primary").count(), 1);
  await capture(page, "onboarding-desktop-claro");
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  await page.getByRole("button", { name: "Começar minha preparação", exact: true }).press("Enter");
  await plan(page).getByRole("link", { name: "Ler conteúdo" }).waitFor();
  assert.equal(await plan(page).getByRole("link", { name: "Ler conteúdo" }).getAttribute("data-aws-library-path"), studyStartRoute(studyStartPath[0]));
  assert.match(page.url(), /\?jornada=clf-c02/);
  assert.equal(await menu.getByRole("button", { name: "Minha jornada de estudos", exact: true }).getAttribute("aria-current"), "page");
  assert.equal(await dashboard(page).locator(".study-journey-inline-stats:visible, .study-journey-stats:visible").count(), 0);
  assert.match(await plan(page).innerText(), /Comece por aqui · Leitura 1 de 8/);
  assert.match(await plan(page).innerText(), /Estude na Biblioteca, pratique .* simule a prova no modo exame/);
  assert.equal(await dashboard(page).getByText("O que é computação em nuvem", { exact: true }).count(), 1);
  await dashboard(page).getByRole("heading", { name: "Resultados por domínio", exact: true }).waitFor();
  assert.equal(await dashboard(page).locator("#study-journey-evidence").getAttribute("open"), null);
  const agenda = page.getByRole("region", { name: "Revisões de Flashcards" });
  await agenda.locator("summary").press("Enter");
  const flashCounters = await agenda.locator(".study-journey-flash-stats > div:visible").evaluateAll((cells) =>
    cells.map((cell) => [cell.querySelector("dd").textContent, getComputedStyle(cell).backgroundColor]));
  assert.deepEqual(flashCounters, Array.from({ length: 3 }, () => ["0", "rgba(0, 0, 0, 0)"]));
  assert.ok(requested.some((url) => url.endsWith("schedule.json")));
  assert.ok(!requested.some((url) => url.endsWith("deck.json") || url.endsWith("learning-index.json")));
  assert.ok(await fits(page));
  await plan(page).getByRole("link", { name: "Ler conteúdo" }).click();
  await page.locator('[data-study-reading="studied"][aria-pressed="false"]').waitFor();
  await page.goBack();
  const resume = dashboard(page).getByRole("link", { name: "Retomar leitura: O que é computação em nuvem", exact: true });
  await resume.waitFor();
  assert.equal(await resume.getAttribute("data-aws-library-path"), "clf-c02/fundamentos/beneficios-da-nuvem");
  assert.equal(await dashboard(page).getByText("O que é computação em nuvem", { exact: true }).count(), 1);
});

test("falha ao carregar o motor de analytics conserva a Jornada e o histórico existente", async (t) => {
  const { page } = await open(t, { records: fixtures(Date.now()).records });
  let blocked = false;
  await page.route("**/learning-analytics.js", (route) => {
    blocked = true;
    return route.abort();
  });
  await page.goto(journey());
  await plan(page).waitFor({ timeout: 4000 });
  await openEvidence(page);
  await score(page, "study").waitFor({ timeout: 4000 });
  assert.match(await score(page, "study").innerText(), /33%.*1 de 3 ques/);
  assert.equal(blocked, true);
  assert.equal(await page.getByText(/A jornada está indisponível/).count(), 0);
});

test("o primeiro acesso cabe em 320 px com texto a 200% e deixa começar por teclado", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2, scheme: "dark" });
  await page.goto(origin + prefix);
  const start = page.getByRole("button", { name: "Começar minha preparação", exact: true });
  await start.waitFor();
  assert.ok(await fits(page));
  await start.focus();
  assert.equal(await start.evaluate((node) => node === document.activeElement && node.matches(":focus-visible")), true);
  await start.press("Enter");
  await page.getByRole("heading", { name: "Minha jornada de estudos", exact: true }).waitFor();
});

test("UX-10: a data da prova é uma referência pessoal e o plano permanece igual", async (t) => {
  const { page } = await open(t, { width: 390 });
  await page.goto(journey());
  await plan(page).getByRole("link", { name: "Ler conteúdo", exact: true }).waitFor();
  const originalPlan = await plan(page).innerText();
  const goals = page.getByRole("region", { name: "Minhas metas", exact: true });
  await goals.getByText("Editar metas", { exact: true }).press("Enter");

  const date = goals.getByLabel("Data pretendida da prova", { exact: true });
  const helpId = await date.getAttribute("aria-describedby");
  assert.equal(helpId, "study-goal-date-help");
  const help = goals.locator("#" + helpId);
  assert.ok(await help.isVisible());
  assert.match(await help.innerText(), /referência pessoal.*atividades, revisões e leituras.*quantidade de estudo não muda automaticamente/);

  // N1 (#65): datas relativas a hoje. No passado nada muda; a mais de 30 dias só aparece a linha dos dias restantes, e as
  // atividades, revisões e leituras da fila continuam as mesmas. A orientação logística dos 30 dias é testada na N1.
  const localDay = (days) => {
    const day = new Date();
    day.setDate(day.getDate() + days);
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
  };
  for (const [examDate, countdown] of [[localDay(-11), null], [localDay(78), "Faltam 78 dias"]]) {
    await date.fill(examDate);
    await goals.getByRole("button", { name: "Salvar metas", exact: true }).click();
    const saved = goals.locator(`time[datetime="${examDate}"]`);
    await saved.waitFor();
    assert.match(await saved.locator("..").innerText(), /referência pessoal$/);
    const line = plan(page).locator(".study-journey-countdown");
    if (!countdown) {
      assert.equal(await line.count(), 0);
      assert.equal(await plan(page).innerText(), originalPlan);
      continue;
    }
    // Uma única linha, com o texto completo e a data do <time>; a exceção vale só para essa linha ao comparar a fila.
    assert.equal(await line.count(), 1);
    assert.equal(await line.locator(`time[datetime="${examDate}"]`).count(), 1);
    const lineText = await line.innerText();
    assert.equal(lineText.replace(/\s+/g, " ").trim(), `${countdown} para a data pretendida da prova, ${examDate.split("-").reverse().join("/")}.`);
    const studyPlan = (await plan(page).innerText()).replace(lineText, "");
    assert.equal(studyPlan.replace(/\s+/g, " ").trim(), originalPlan.replace(/\s+/g, " ").trim());
  }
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
  await plan(page).getByText("Continue de onde parou", { exact: true }).waitFor();
  await plan(page).getByText("Prática · questão 3 de 65 · Fácil.", { exact: true }).waitFor();
  await page.getByRole("region", { name: "Revisões de Flashcards" }).getByText("A agenda usa o horário local deste dispositivo.").waitFor();
  assert.equal(await plan(page).locator(".button.primary").count(), 1);
  // Espera o índice de temas: a contagem inclui o tema com erro, os cartões e a leitura do percurso.
  await plan(page).locator("#study-journey-pending > summary", { hasText: "Outras atividades (3) e progresso" }).waitFor();
  await openPending(page);
  await plan(page).getByText("1 cartão chegou ao horário de revisão.").waitFor();
  await plan(page).getByText("1 erro ligado a este conteúdo em 1 tentativa nos últimos 30 dias.", { exact: true }).waitFor();
  await plan(page).getByText(/Acertar a mesma questão em uma nova tentativa concluída/).waitFor();
  assert.equal(await plan(page).locator("[data-study-recommendation]").count(), 2);
  assert.equal(await plan(page).locator(".study-journey-plan-list li").count(), 3);
  const summary = dashboard(page).getByRole("region", { name: "Resultados por domínio", exact: true });
  await summary.locator("li").first().waitFor();
  assert.equal(await summary.locator("li").count(), 4);
  const preview = await summary.locator("li").evaluateAll((rows) => rows.map((row) =>
    [...row.querySelectorAll("dd")].slice(0, 2).map((value) => value.textContent)));
  assert.equal(await dashboard(page).locator("#study-journey-evidence").getAttribute("open"), null);
  await capture(page, "jornada-desktop-claro");
  await openEvidence(page);
  assert.match(await score(page, "study").innerText(), /33%.*1 de 3 ques/);
  assert.match(await score(page, "exam").innerText(), /100%.*2 de 2 ques/);
  assert.ok(await page.locator(".study-journey-domain-evidence").isVisible());
  const evidenceRatios = await page.locator(".study-journey-domain-grid > li").evaluateAll((rows) => rows.map((row) =>
    [...row.querySelectorAll("dd")].slice(0, 2).map((value) => {
      const ratio = value.textContent.match(/(\d+)\/(\d+)/);
      return ratio ? `${ratio[1]} de ${ratio[2]}` : "Sem questões";
    })));
  assert.deepEqual(preview, evidenceRatios);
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

test("a recomendação explica erros recentes mesmo após a questão sair da revisão", async (t) => {
  const now = Date.now();
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const question = exam.questions.filter(({ correct }) => correct.length === 1)[1];
  const model = freshPractice(exam.id);
  const answer = (choice, startedAt) => {
    startPractice(model, { mode: "study", questionIds: [question.id], shuffle: false }, startedAt);
    model.current.answers[question.id] = [choice];
    finishPractice(model, startedAt + 1000);
  };
  answer(question.options.find(({ id }) => !question.correct.includes(id)).id, now - 120_000);
  answer(question.correct[0], now - 60_000);
  const { page } = await open(t, { records: { [practiceKey(learner.email, exam.id)]: model } });
  await page.goto(journey());
  await plan(page).getByText("Por que esta ação: 1 erro ligado a este conteúdo em 1 tentativa nos últimos 30 dias.", { exact: true }).waitFor();
  await openPending(page);
  await plan(page).getByText(/Acertar a mesma questão em uma nova tentativa concluída/).waitFor();
  await openEvidence(page);
  assert.equal(await page.getByRole("link", { name: "Revisar meus erros", exact: true }).count(), 0);
  await page.getByRole("heading", { name: "Assuntos associados aos erros", exact: true }).waitFor();
  await page.getByText("2 tentativas no recorte", { exact: true }).click();
  const rows = page.locator(".study-journey-history > details > ol > li");
  await rows.first().getByText(/1 de 1 questão com acerto/).waitFor();
  await rows.last().getByText(/1 erro/).waitFor();
});

test("uma atualização em outra aba mantém as tentativas do recorte abertas", async (t) => {
  const { page } = await open(t, { records: fixtures(Date.now()).records });
  await page.goto(journey());
  await openEvidence(page);
  const attempts = page.locator(".study-journey-history > details:has(> ol)");
  await attempts.getByText("2 tentativas no recorte", { exact: true }).click();
  assert.equal(await attempts.evaluate((details) => details.open), true);
  const peer = await page.context().newPage();
  await peer.goto(origin + prefix + "?biblioteca=clf-c02/fundamentos/beneficios-da-nuvem");
  await peer.locator('[data-study-reading="studied"]').click();
  await dashboard(page).getByText("1 de 34", { exact: true }).waitFor();
  assert.equal(await attempts.evaluate((details) => details.open), true);
  assert.equal(await attempts.locator("ol > li").first().isVisible(), true);
});

test("a agenda exibe o fuso do dispositivo e o histórico continua no horário de Brasília", async (t) => {
  const now = Date.now();
  const timezoneId = "Asia/Tokyo";
  const { records } = fixtures(now);
  const scheduled = nextFlashReview(null, "hard", now);
  const key = `${flashStoragePrefix(learner.userId, "clf-c02")}.${flashCardKey(cards[0])}`;
  records[key] = { schema: 1, token: "synthetic-time-zone", version: cards[0].version, ...scheduled };
  const { page } = await open(t, { records, timezoneId });
  await page.goto(journey());
  const agenda = page.getByRole("region", { name: "Revisões de Flashcards", exact: true });
  await agenda.getByText("A agenda usa o horário local deste dispositivo.", { exact: true }).waitFor();
  const date = (timeZone, timestamp) => new Intl.DateTimeFormat("pt-BR", { timeZone, dateStyle: "short", timeStyle: "short" }).format(timestamp);
  assert.equal(await agenda.locator("time").getAttribute("datetime"), new Date(scheduled.dueAt).toISOString());
  assert.equal(await agenda.locator("time").textContent(), date(timezoneId, scheduled.dueAt));
  await openEvidence(page);
  await page.getByText("2 tentativas no recorte", { exact: true }).click();
  await page.getByText("Datas e horários de Brasília.", { exact: true }).waitFor();
  const first = page.locator(".study-journey-history > details > ol > li").first();
  await first.getByText(date("America/Sao_Paulo", now - 100_000), { exact: false }).waitFor();
  const mostRecent = await first.innerText();
  assert.ok(mostRecent.includes(date("America/Sao_Paulo", now - 100_000)));
  assert.ok(!mostRecent.includes(date(timezoneId, now - 100_000)));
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

test("a caixa de ampliar da Biblioteca fecha por toque, clique e Enter e devolve o foco", async (t) => {
  const { page } = await open(t, { width: 390, height: 844, hasTouch: true });
  await page.goto(origin + prefix + "?biblioteca=clf-c02/ec2");
  const expand = page.getByRole("button", { name: /Ampliar diagrama/ }).first();
  const dialog = page.getByRole("dialog").filter({ has: page.getByRole("button", { name: "Fechar", exact: true }) });
  for (const action of ["tap", "click", "press"]) {
    await expand.click();
    await dialog.waitFor();
    const close = dialog.getByRole("button", { name: "Fechar", exact: true });
    if (action === "press") await close.press("Enter");
    else await close[action]();
    await dialog.waitFor({ state: "hidden", timeout: 5000 });
    assert.equal(await expand.evaluate((trigger) => trigger === document.activeElement), true);
  }
});

test("o shell do aluno com turma mantém rótulos inteiros a 320 px e texto a 200%", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2, cohorts: [{ code: "BRSA0267", canTeach: false }] });
  await page.goto(journey());
  await plan(page).waitFor();
  const cohort = page.getByRole("combobox", { name: "Minha turma", exact: true });
  assert.equal(await cohort.inputValue(), "BRSA0267");
  const measured = await cohort.evaluate(async (select) => {
    await document.fonts.ready;
    const font = (node) => getComputedStyle(node).fontFamily;
    const labels = [...document.querySelectorAll("#student-primary-nav .nav-short")].filter((label) => label.getClientRects().length);
    const fragmented = labels.filter((label) => {
      const range = document.createRange();
      range.selectNodeContents(label);
      return range.getClientRects().length > 1 || label.scrollWidth > label.clientWidth + 1;
    });
    return { sameFont: font(select) === font(select.closest(".sidebar")), labels: labels.length, fragmented: fragmented.length };
  });
  assert.deepEqual(measured, { sameFont: true, labels: 5, fragmented: 0 });
  assert.ok(await fits(page));
  assert.equal(await page.locator("html").getAttribute("data-bottom-nav"), "fluxo");
  const identity = page.locator(".session-context");
  await identity.getByText(learner.email, { exact: true }).waitFor();
  assert.ok(await page.getByRole("button", { name: "Sair da conta", exact: true }).isVisible());
  const trigger = page.getByRole("button", { name: "Minha turma", exact: true });
  await trigger.press("Enter");
  await page.getByRole("dialog", { name: "Minha turma" }).waitFor();
  await page.keyboard.press("Escape");
  assert.ok(await trigger.evaluate((button) => document.activeElement === button));
});

test("no celular a folha da turma é modal, devolve o foco e preserva o acesso acadêmico por teclado", async (t) => {
  // #230: a folha completa (cinco destinos) é a da conta com turma; a de quem não tem turma tem a suíte própria.
  const { page } = await open(t, { width: 390, height: 844, cohorts: [{ code: "BRSA0267", canTeach: false }] });
  await page.goto(journey());
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  const trigger = menu.getByRole("button", { name: "Minha turma", exact: true });
  await trigger.waitFor();
  // #165: o fim do carregamento de study-journey-resources.js redesenha a página e recria a folha. Espera a Jornada
  // completa antes de abrir, para que :modal, aria-expanded e foco sejam medidos na folha que fica na tela.
  await plan(page).waitFor();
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
  // #164: na Biblioteca, a barra inferior abre o menu contextual, que marca Flashcards como a área atual.
  await page.getByRole("button", { name: /Menu da Biblioteca/ }).click();
  const area = page.getByRole("dialog", { name: "Menu da Biblioteca" }).getByRole("link", { name: "Flashcards", exact: true });
  assert.equal(await area.getAttribute("aria-current"), "page");
});

test("em 320 px e com texto a 200%, todos os destinos da folha da turma entram na área visível ao receber foco", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2, cohorts: [{ code: "BRSA0267", canTeach: false }] });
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
  assert.equal(await library.locator(".aws-discovery-domain[open]").count(), 0);
  const search = library.getByLabel("Buscar na Biblioteca", { exact: true });
  assert.equal(await search.evaluate((input) => {
    const heading = input.closest(".aws-library-page").querySelector("h1");
    return [...input.closest(".aws-library-page").querySelectorAll("a, button, input")].filter((node) =>
      node.getClientRects().length && heading.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)[0] === input;
  }), true);
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await library.getByText("Ver percurso completo", { exact: true }).click();
  assert.equal(await library.locator("#aws-discovery-start-path li").count(), 8);
  await library.getByRole("link", { name: "Por tarefa do guia", exact: true }).press("Enter");
  await library.getByText("Tecnologia e serviços da nuvem", { exact: true }).click();
  await library.getByText(/3\.6 · Identificar serviços AWS de armazenamento/).click();
  assert.ok(await library.locator('[id="aws-task-3.6"]').getByRole("link", { name: /Classes de armazenamento do S3/ }).isVisible());
  await search.fill("filas de mensagens");
  const sqs = library.getByRole("link", { name: "Amazon SQS (Simple Queue Service)", exact: true });
  await sqs.waitFor();
  const row = sqs.locator("xpath=ancestor::li[1]");
  // Calcule a expectativa pela matriz editorial, sem usar a contagem renderizada.
  // Novos bancos ativos podem acrescentar questões relacionadas ao mesmo serviço.
  const matrix = await readFile(new URL("../docs/matriz-aprendizagem-clf-c02.tsv", import.meta.url), "utf8");
  const relatedSqsQuestions = matrix.trimEnd().split("\n").slice(1).filter((line) => {
    const [, , , , , primary, supplementary] = line.split("\t");
    return `${primary} ${supplementary}`.split(/\s+/).includes("s:sqs");
  }).length;
  assert.ok(relatedSqsQuestions > 0, "A matriz editorial deve vincular questões ao Amazon SQS.");
  await row.getByText(`${relatedSqsQuestions} ${relatedSqsQuestions === 1 ? "questão relacionada" : "questões relacionadas"}`, { exact: true }).waitFor();
  assert.ok(await row.locator('img[src$="/services/sqs.svg"]').isVisible());
  assert.ok(await fits(page));
  await sqs.click();
  await page.getByRole("button", { name: "Favoritar", exact: true }).click();
  await page.getByRole("button", { name: "Marcar leitura como concluída", exact: true }).click();
  await page.goBack();
  await search.fill("");
  const filterPanel = library.locator(".aws-discovery-filter-panel");
  assert.equal(await filterPanel.evaluate((details) => details.open), false);
  await filterPanel.locator("summary").press("Enter");
  const favorites = library.getByRole("checkbox", { name: "Favoritos", exact: true });
  const unread = library.getByRole("checkbox", { name: "Não estudados", exact: true });
  await favorites.check();
  await sqs.waitFor();
  await unread.check();
  assert.equal(await sqs.count(), 0);
  await filterPanel.getByText("2 ativos", { exact: true }).waitFor();
  await library.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  assert.equal(await filterPanel.locator("small").textContent(), "");
  await library.getByRole("link", { name: "Ver todos os serviços (A–Z)", exact: true }).click();
  const entries = library.locator("#aws-discovery-page-list a[data-aws-discovery-ref]");
  assert.equal(await entries.count(), 24);
  await library.getByRole("button", { name: /Mostrar mais serviços/ }).press("Enter");
  assert.equal(await entries.count(), 48);
  assert.equal(await entries.nth(24).evaluate((entry) => entry === document.activeElement && entry.matches(":focus-visible")), true);
  assert.ok(await fits(page));
});

test("os atalhos da Biblioteca ficam disponíveis se o catálogo falhar ao carregar", async (t) => {
  const { page } = await open(t);
  await page.route("**/pages/aws-library-discovery.js", (route) => route.abort());
  await page.goto(origin + prefix + "?biblioteca=clf-c02");
  await page.getByRole("alert").getByText("O catálogo não carregou.", { exact: true }).waitFor();
  // #164 fatia 2: as áreas ficam no menu contextual da barra lateral, que não depende do catálogo.
  const related = page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" });
  for (const name of ["Serviços", "Fundamentos", "Comparador", "Flashcards", "Desafios"])
    assert.ok(await related.getByRole("link", { name, exact: true }).isVisible());
  assert.ok(await page.getByRole("link", { name: "Guia oficial do exame (abre em nova aba)", exact: true }).isVisible());
  await related.getByRole("link", { name: "Comparador", exact: true }).press("Enter");
  await page.getByRole("heading", { name: "Comparador AWS", exact: true, level: 1 }).waitFor();
});

test("o percurso liga as oito leituras em sete transições e preserva navegação livre e histórico do navegador", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2, scheme: "dark" });
  const pathOf = () => new URL(page.url()).searchParams.get("biblioteca");
  const trail = page.getByRole("navigation", { name: "Navegar no percurso Comece por aqui", exact: true });
  const reading = page.locator("[data-study-content]");
  const readButton = page.getByRole("button", { name: "Marcar leitura como concluída", exact: true });
  const starter = page.getByRole("region", { name: "Comece por aqui", exact: true });
  const step = (index) => page.getByText(`Etapa ${index + 1} de 8`, { exact: false });
  await page.goto(origin + prefix + "?biblioteca=clf-c02");
  await starter.getByText("0 de 8 leituras concluídas", { exact: true }).waitFor();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await starter.locator(".aws-discovery-next").press("Enter");
  assert.equal(studyStartPath.length, 8);

  for (const [index, expected] of studyStartPath.entries()) {
    await step(index).waitFor();
    assert.equal(pathOf(), studyStartRoute(expected));
    assert.equal(await reading.getAttribute("data-study-content"), expected);
    await readButton.waitFor();
    assert.equal(await readButton.getAttribute("aria-pressed"), "false");
    assert.ok(await fits(page), `A etapa ${index + 1} cabe em 320 px com texto a 200%.`);
    const previous = trail.getByRole("link", { name: /^Leitura anterior/ });
    assert.equal(await previous.count(), index ? 1 : 0);
    if (index) assert.equal(await previous.getAttribute("data-aws-library-path"), studyStartRoute(studyStartPath[index - 1]));
    if (index === 0) {
      const lines = await page.getByRole("heading", { level: 1 }).evaluate(async (heading) => {
        await document.fonts.ready;
        const text = heading.firstChild;
        const start = text.textContent.indexOf("computação");
        const range = document.createRange();
        range.setStart(text, start);
        range.setEnd(text, start + "computação".length);
        return range.getClientRects().length;
      });
      assert.equal(lines, 1, "A palavra ‘computação’ cabe em uma linha no título da primeira leitura.");
      await capture(page, "percurso-etapa-1-mobile-escuro");
      await readButton.press("Enter");
      await page.locator('[data-study-reading="studied"][aria-pressed="true"]').waitFor();
    }
    const next = trail.getByRole("link", { name: /^Próxima leitura/ });
    if (index === 7) {
      assert.equal(await next.count(), 0);
      continue;
    }
    const title = next.locator("strong");
    await title.filter({ hasText: /\S/ }).waitFor();
    const nextTitle = await title.textContent();
    if (index === 5) {
      await next.scrollIntoViewIfNeeded();
      await capture(page, "percurso-etapa-6-continuar-mobile");
    }
    await next.press("Enter");
    // #103: o vínculo de percurso usa o nome curto; o H1 de um serviço com sigla traz o título composto.
    const escaped = nextTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    await page.getByRole("heading", { name: new RegExp(`^${escaped}(?: \\([^()]+\\))?$`), level: 1 }).waitFor();
  }

  await page.reload();
  await step(7).waitFor();
  await trail.getByRole("link", { name: /^Leitura anterior/ }).press("Enter");
  await step(6).waitFor();
  await page.goBack();
  await step(7).waitFor();
  await page.goForward();
  await step(6).waitFor();
  await page.getByRole("link", { name: "Ver todas as etapas", exact: true }).click();
  await starter.getByText("1 de 8 leituras concluídas", { exact: true }).waitFor();
  assert.equal(pathOf(), studyStartOverview);
  assert.equal(await starter.locator("details").evaluate((element) => element.open), true);
  await starter.locator("ol a").last().press("Enter");
  await step(7).waitFor();

  await page.goto(origin + prefix + "?biblioteca=clf-c02/ec2");
  await page.getByRole("navigation", { name: "Navegar entre serviços", exact: true }).waitFor();
  assert.equal(await trail.count(), 0);
  assert.equal(await readButton.getAttribute("aria-pressed"), "false");
  await capture(page, "catalogo-ec2-mobile-escuro");
  await page.getByRole("link", { name: "Ler no percurso Comece por aqui", exact: true }).press("Enter");
  await step(5).waitFor();
  const breadcrumbs = page.getByRole("navigation", { name: "Caminho na Biblioteca AWS" });
  await breadcrumbs.getByRole("link", { name: "CLF-C02", exact: true }).click();
  await starter.waitFor();
  assert.equal(pathOf(), "clf-c02");
  await page.locator("#aws-library-search").fill("benefícios da nuvem");
  await page.locator('[data-aws-discovery-ref="f:beneficios-da-nuvem"]').first().click();
  await page.getByRole("navigation", { name: "Navegar entre fundamentos", exact: true }).waitFor();
  assert.equal(await trail.count(), 0);
  await page.locator('[data-study-reading="studied"][aria-pressed="true"]').waitFor();
});

test("a atualização de leitura mantém o foco na etapa do percurso mesmo quando o atalho tem o mesmo destino", async (t) => {
  const { page } = await open(t, { width: 320, height: 640, zoom: 2 });
  await page.goto(origin + prefix + "?biblioteca=clf-c02");
  const starter = page.getByRole("region", { name: "Comece por aqui", exact: true });
  await starter.getByText("0 de 8 leituras concluídas", { exact: true }).waitFor();
  await starter.getByText("Ver percurso completo", { exact: true }).press("Enter");
  const firstStep = starter.locator("ol a").first();
  await page.keyboard.press("Tab");
  assert.equal(await firstStep.evaluate((link) => link === document.activeElement), true);
  assert.equal(await firstStep.getAttribute("href"), await starter.locator(".aws-discovery-next").getAttribute("href"));

  const second = await page.context().newPage();
  await second.goto(origin + prefix + "?biblioteca=clf-c02/fundamentos/responsabilidade-compartilhada");
  await second.getByRole("button", { name: "Marcar leitura como concluída", exact: true }).click();
  await starter.getByText("1 de 8 leituras concluídas", { exact: true }).waitFor();

  assert.equal(await firstStep.evaluate((link) => link === document.activeElement), true,
    "O foco deve continuar na entrada do percurso que a pessoa acessou por Tab.");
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
  await dashboard(page).getByText("1 de 30", { exact: true }).waitFor();
  await dashboard(page).getByRole("heading", { name: "Último conteúdo consultado" }).waitFor();
  const last = dashboard(page).locator(".study-journey-last a");
  await last.click();
  const studied = page.locator('[data-study-reading="studied"][aria-pressed="true"]');
  await studied.click();
  await page.locator('[data-study-reading="studied"][aria-pressed="false"]').waitFor();
  await page.goBack();
  await dashboard(page).getByText("0 de 30", { exact: true }).waitFor();
});

// #105: dados sintéticos sobre o índice editorial real. Cada questão escolhida tem uma única referência principal,
// e cada tema recebe duas questões, para que taxa, recorrência e evolução sejam conferidas independentemente do motor.
async function attentionFixtures(now, { topics = 7, correctOnly = false } = {}) {
  const { content, questions } = JSON.parse(await readFile(path.join(root, "data/aws-learning/learning-index.json"), "utf8"));
  const chosen = [];
  for (const exam of practiceExamsFor("clf-c02", "easy")) {
    const byTopic = new Map();
    for (const question of exam.questions.filter(({ correct }) => correct.length === 1)) {
      const [primary = []] = questions[exam.bankId]?.[question.id] ?? [];
      if (primary.length !== 1 || !content[primary[0]] || chosen.some(({ key }) => key === primary[0])) continue;
      byTopic.set(primary[0], [...(byTopic.get(primary[0]) ?? []), question]);
    }
    for (const [key, [first, second]] of byTopic) {
      if (second && chosen.length <= topics) chosen.push({ key, exam, title: content[key][0], path: content[key][2], first, second });
    }
  }
  assert.equal(chosen.length, topics + 1, "os bancos sintéticos precisam de temas com duas questões");
  const wrong = (question) => [question.options.find(({ id }) => !question.correct.includes(id)).id];
  const attention = chosen.slice(0, topics), improved = chosen[topics];
  // Em cada banco, A erra a primeira questão de cada tema e B erra as duas. Cada tema fica com 3 erros em 3 respostas,
  // em 2 questões e 2 tentativas (recorrente). O tema de evolução erra e depois acerta a mesma questão.
  const plans = new Map();
  const plan = (exam) => plans.get(exam) ?? plans.set(exam, { a: [], b: [] }).get(exam);
  for (const { exam, first, second } of attention) {
    plan(exam).a.push([first, wrong(first)]);
    plan(exam).b.push([first, wrong(first)], [second, wrong(second)]);
  }
  plan(improved.exam).a.push([improved.first, correctOnly ? improved.first.correct : wrong(improved.first)], [improved.second, improved.second.correct]);
  plan(improved.exam).b.push([improved.first, improved.first.correct]);
  const records = {};
  for (const [exam, { a, b }] of plans) {
    const model = freshPractice(exam.id);
    for (const [entries, at] of [[a, now - 3 * 86_400_000], [b, now - 86_400_000]]) {
      startPractice(model, { mode: "study", questionIds: entries.map(([question]) => question.id), shuffle: false }, at - 60_000);
      for (const [question, answer] of entries) model.current.answers[question.id] = answer;
      finishPractice(model, at);
    }
    records[practiceKey(learner.email, exam.id)] = model;
  }
  return { records, attention, improved };
}

const attentionRegion = (page) => page.getByRole("region", { name: "Temas que precisam de atenção" });

test("#105: Temas que precisam de atenção mostra cinco temas, expande o restante e liga Biblioteca, Flashcards e Revisar meus erros", async (t) => {
  const example = await attentionFixtures(Date.now());
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  const region = attentionRegion(page);
  const visible = region.locator(".study-journey-attention-list").first().locator(":scope > li");
  await visible.first().waitFor();
  assert.equal(await region.getAttribute("data-study-attention"), "ready");
  assert.equal(await visible.count(), 5);
  await region.getByText("Erros sobre respostas completas, pelo tema principal de cada questão.", { exact: true }).waitFor();
  assert.equal(await page.getByLabel("Período da análise").inputValue(), "30");
  // Todos os temas têm 3 erros em 3 respostas e erros em aberto em 2 questões e 2 tentativas.
  for (const row of await visible.all()) {
    assert.equal(await row.locator(".study-journey-attention-rate").innerText(), "3 erros em 3 respostas completas (100%)");
    await row.getByText(/^Em aberto: 2 questões, em 2 tentativas\. Último erro em \d{2}\/\d{2}\.$/).waitFor();
    assert.match(await row.locator(".study-journey-action-kind").innerText(), /· Recorrente$/);
  }
  const more = region.locator("#study-journey-attention-more");
  assert.equal(await more.locator("summary").innerText(), "Ver mais 2 temas");
  assert.equal(await more.getAttribute("open"), null);
  await more.locator("summary").focus();
  await page.keyboard.press("Enter");
  await more.locator("li").nth(1).waitFor();
  assert.equal(await more.locator("ol").getAttribute("start"), "6");
  // A ordem completa respeita o desempate por referência canônica: todos empatam em classe, taxa, tentativas, data e amostra.
  const keys = await region.locator("[data-study-attention-topic]").evaluateAll((rows) => rows.map((row) => row.dataset.studyAttentionTopic));
  assert.deepEqual(keys, example.attention.map(({ key }) => key).sort());
  // Evolução: o tema que errou e depois acertou a mesma questão sai das prioridades e aparece em separado.
  assert.equal(await region.locator(`[data-study-attention-topic="${example.improved.key}"]`).count(), 0);
  await region.getByText("Evolução observada (1 tema)", { exact: true }).click();
  const improvedRow = region.locator(`[data-study-attention-improved="${example.improved.key}"]`);
  await improvedRow.getByText("1 erro em 3 respostas completas (33%). Todas as questões erradas foram acertadas depois.", { exact: true }).waitFor();
  // Links reais: Biblioteca do tema, Flashcards relacionados e o fluxo existente de Revisar meus erros.
  const [first] = [...example.attention].sort((a, b) => (a.key < b.key ? -1 : 1));
  const firstRow = region.locator(`[data-study-attention-topic="${first.key}"]`);
  assert.equal(await firstRow.getByRole("link", { name: `Ler conteúdo: ${first.title}` }).getAttribute("data-aws-library-path"), first.path);
  const cards = firstRow.getByRole("link", { name: new RegExp(`^Flashcards de ${first.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}, \\d+ cart`) });
  assert.equal(await cards.getAttribute("data-aws-library-path"), `clf-c02/flashcards/relacionados/${first.key}`);
  const review = region.getByRole("link", { name: "Revisar meus erros", exact: true });
  assert.equal(await review.getAttribute("data-practice-route"), "clf-c02/revisar-erros");
  await region.getByRole("heading", { name: "Temas que precisam de atenção" }).evaluate((title) => title.scrollIntoView({ block: "start" }));
  await capture(page, "jornada-atencao-desktop-claro");
  // A expansão sobrevive a um novo render; o filtro de período é o mesmo do histórico e mantém o foco.
  await page.getByLabel("Período da análise").focus();
  await page.getByLabel("Período da análise").selectOption("7");
  assert.ok(await hasLabelFocus(page, "Período da análise"));
  assert.equal(await more.getAttribute("open"), "");
  await openEvidence(page);
  assert.equal(await page.getByLabel("Período", { exact: true }).inputValue(), "7");
  await page.getByLabel("Modo", { exact: true }).selectOption("exam");
  await region.getByText("Filtros do histórico: Modo exame.", { exact: true }).waitFor();
  assert.doesNotMatch(await region.innerText(), /Erros sobre respostas completas/);
  await region.getByText(/^Nenhuma tentativa concluída neste período e nestes filtros/).waitFor();
  assert.equal(await region.getAttribute("data-study-attention"), "no-history");
  await page.getByLabel("Modo", { exact: true }).selectOption("all");
  await cards.click();
  await page.getByRole("heading", { name: "Cartões relacionados" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("biblioteca"), `clf-c02/flashcards/relacionados/${first.key}`);
  await page.goBack();
  await firstRow.getByRole("link", { name: `Ler conteúdo: ${first.title}` }).click();
  await page.locator(".aws-library-page h1").waitFor();
  await page.goBack();
  await region.getByRole("link", { name: "Revisar meus erros", exact: true }).click();
  await page.waitForURL((url) => url.searchParams.get("simulados") === "clf-c02/revisar-erros");
  await page.locator("main h1").waitFor();
});

test("#105: estados sem histórico, amostra pequena, sem erros e motor indisponível não viram zero desempenho", async (t) => {
  const now = Date.now();
  const exam = practiceExamsFor("clf-c02", "easy")[0];
  const single = exam.questions.filter(({ correct }) => correct.length === 1);
  const withAnswers = (entries) => {
    const model = freshPractice(exam.id);
    startPractice(model, { mode: "study", questionIds: entries.map(([q]) => q.id), shuffle: false }, now - 120_000);
    for (const [question, answer] of entries) model.current.answers[question.id] = answer;
    finishPractice(model, now - 60_000);
    return { [practiceKey(learner.email, exam.id)]: model };
  };
  const wrong = (question) => [question.options.find(({ id }) => !question.correct.includes(id)).id];
  const cases = [
    [{}, "no-history", /^Nenhuma tentativa concluída neste período/],
    [withAnswers([[single[0], wrong(single[0])]]), "insufficient-sample", /^Ainda há poucas respostas por tema/],
    // Sem erros, mas sem amostra suficiente em nenhum tema: o zero aparece com o denominador e a ressalva.
    [withAnswers(single.slice(0, 4).map((question) => [question, question.correct])), "insufficient-sample",
      /^Nenhum erro nas 4 respostas completas deste período\. Ainda há poucas respostas por tema/],
    [(await attentionFixtures(now, { topics: 0, correctOnly: true })).records, "no-errors", /^Nenhum erro nas 3 respostas completas deste período\.$/],
  ];
  for (const [records, status, message] of cases) {
    const { page } = await open(t, { records });
    await page.goto(journey());
    const region = attentionRegion(page);
    await page.waitForFunction((value) => document.querySelector("[data-study-attention]")?.dataset.studyAttention === value, status);
    await region.getByText(message).waitFor();
    assert.equal(await region.locator("[data-study-attention-topic]").count(), 0);
    assert.equal(await region.getByText(/\b0%/).count(), 0);
  }
  const { page } = await open(t, { records: withAnswers([[single[0], wrong(single[0])]]) });
  await page.route("**/learning-analytics.js", (route) => route.abort());
  await page.goto(journey());
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "unavailable");
  await attentionRegion(page).getByText(/^A análise está indisponível agora\. Isso não indica desempenho/).waitFor();
  await plan(page).waitFor();
});

test("#105: a seção cabe em 390 e 320 px, nos dois temas e com texto a 200%, e funciona por toque", async (t) => {
  const example = await attentionFixtures(Date.now());
  for (const [width, zoom, scheme] of [[390, 1, "light"], [320, 2, "dark"]]) {
    const { page } = await open(t, { records: example.records, width, height: 900, zoom, scheme, hasTouch: true });
    await page.goto(journey());
    const region = attentionRegion(page);
    await region.locator("[data-study-attention-topic]").first().waitFor();
    assert.ok(await fits(page));
    const overflow = await region.evaluate((section) => [...section.querySelectorAll("*")]
      .filter((node) => node.getBoundingClientRect().right > innerWidth + 1).map((node) => node.className || node.tagName));
    assert.deepEqual(overflow, []);
    const summary = region.locator("#study-journey-attention-more summary");
    await summary.scrollIntoViewIfNeeded();
    const box = await summary.boundingBox();
    assert.ok(box.height >= 44, `alvo de toque com ${box.height}px`);
    await summary.tap();
    assert.equal(await region.locator("#study-journey-attention-more").getAttribute("open"), "");
    assert.ok(await fits(page));
    // Nenhuma palavra dos títulos dos temas se parte no meio (OP 5: "Responsabilidade compartilhada" em 320 px a 200%).
    const broken = await region.locator(".study-journey-attention-list h3").evaluateAll((titles) => titles.flatMap((title) => {
      const text = title.firstChild, words = [];
      for (const match of text.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        if (new Set([...range.getClientRects()].filter(({ width }) => width > 0).map(({ top }) => Math.round(top))).size > 1) words.push(match[0]);
      }
      return words;
    }));
    assert.deepEqual(broken, [], `${width} px: palavras partidas nos títulos`);
    if (zoom > 1) {
      await region.locator(".study-journey-attention-list h3", { hasText: "Responsabilidade" }).evaluate((title) => title.scrollIntoView({ block: "start" }));
      await capture(page, `jornada-atencao-${width}-${scheme}-200-titulo`);
    }
    await region.getByRole("heading", { name: "Temas que precisam de atenção" }).evaluate((title) => title.scrollIntoView({ block: "start" }));
    await capture(page, `jornada-atencao-${width}-${scheme}${zoom > 1 ? "-200" : ""}`);
  }
});

// Corretivo da OP 5 (#105): outra aba do mesmo navegador grava no armazenamento sem passar pela Jornada aberta.
async function otherTab(page, change) {
  const tab = await page.context().newPage();
  await tab.goto(origin + prefix + "config.json");
  await tab.evaluate(change.fn, change.arg);
  await tab.close();
}
const sectionReplaced = async (page) => {
  await attentionRegion(page).evaluate((section) => { section.dataset.before = "1"; });
  return () => page.waitForFunction(() => !document.querySelector("[data-study-attention]")?.dataset.before);
};

test("#105 corretivo: a evolução fala só dos temas e diz quantos erros sem tema ficaram de fora", async (t) => {
  const now = Date.now();
  const example = await attentionFixtures(now, { topics: 0 });
  const key = practiceKey(learner.email, example.improved.exam.id);
  const model = example.records[key];
  const extra = example.improved.exam.questions.find((question) => question.correct.length === 1 &&
    ![example.improved.first.id, example.improved.second.id].includes(question.id));
  startPractice(model, { mode: "study", questionIds: [extra.id], shuffle: false }, now - 7_260_000);
  model.current.answers[extra.id] = [extra.options.find(({ id }) => !extra.correct.includes(id)).id];
  finishPractice(model, now - 7_200_000);
  const { page } = await open(t, { records: example.records });
  // Índice sintético: a questão extra fica sem tema principal, como as questões ainda não mapeadas.
  await page.route("**/learning-index.json", async (route) => {
    const response = await route.fetch();
    const index = await response.json();
    delete index.questions[example.improved.exam.bankId][extra.id];
    await route.fulfill({ response, json: index });
  });
  await page.goto(journey());
  const region = attentionRegion(page);
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "improvement-observed");
  await region.getByText("Nos temas de “Evolução observada”, você voltou às questões que errou e acertou cada uma delas depois. " +
    "1 erro em questão sem tema associado ficou fora dessa análise.", { exact: true }).waitFor();
  assert.equal(await region.getByText(/^As questões erradas neste período foram acertadas depois/).count(), 0);
  await region.getByText(/1 resposta completa sem tema associado\./).waitFor();
  await region.getByText("Evolução observada (1 tema)", { exact: true }).waitFor();
});

test("#105 corretivo: com simulado em modo exame em andamento, a seção não oferece links de estudo até o exame terminar", async (t) => {
  const now = Date.now();
  const example = await attentionFixtures(now);
  const key = practiceKey(learner.email, example.attention[0].exam.id);
  const model = example.records[key];
  assert.notEqual(startPractice(model, { mode: "exam" }, now - 60_000), false);
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  const region = attentionRegion(page);
  await region.locator("[data-study-attention-topic]").first().waitFor();
  assert.equal(await region.getByRole("link").count(), 0);
  await region.getByText("Os links de estudo desta seção voltam quando o simulado em andamento terminar.", { exact: true }).waitFor();
  await region.getByText("Evolução observada (1 tema)", { exact: true }).click();
  assert.equal(await region.getByRole("link").count(), 0);
  // A Jornada só lê: a tentativa continua em modo exame, sem resposta nova, e com o mesmo prazo.
  const stored = await page.evaluate((name) => JSON.parse(localStorage.getItem(name)).current, key);
  assert.equal(stored.mode, "exam");
  assert.equal(stored.completedAt ?? null, null);
  assert.equal(stored.deadline, model.current.deadline);
  assert.deepEqual(stored.answers, {});
  // Encerrado em outra aba, o exame deixa de bloquear: os links voltam sem recarregar a página.
  finishPractice(model, now);
  const replaced = await sectionReplaced(page);
  await otherTab(page, { fn: ([name, value]) => localStorage.setItem(name, value), arg: [key, JSON.stringify(model)] });
  await replaced();
  await region.getByRole("link", { name: "Revisar meus erros", exact: true }).waitFor();
  assert.ok(await region.getByRole("link", { name: /^Ler conteúdo: / }).count() > 0);
  assert.equal(await region.getByText(/^Os links de estudo desta seção voltam/).count(), 0);
});

test("#105 corretivo: atualização vinda de outra aba conserva expansão e foco, ou leva o foco a um controle próximo", async (t) => {
  const example = await attentionFixtures(Date.now());
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  const region = attentionRegion(page);
  await region.locator("[data-study-attention-topic]").first().waitFor();
  await region.locator("#study-journey-attention-more-toggle").press("Enter");
  await region.locator("#study-journey-attention-improved-toggle").press("Enter");
  await region.locator("#study-journey-attention-method-toggle").press("Enter");
  const improvedLink = region.getByRole("link", { name: `Ler conteúdo: ${example.improved.title}` });
  await improvedLink.focus();
  const id = await improvedLink.getAttribute("id");
  assert.ok(id);
  // Mesmo conteúdo regravado por outra aba: a Jornada redesenha a seção e mantém tudo como estava.
  const keys = Object.keys(example.records);
  let replaced = await sectionReplaced(page);
  await otherTab(page, { fn: (name) => localStorage.setItem(name, JSON.stringify(JSON.parse(localStorage.getItem(name)), null, 1)), arg: keys[0] });
  await replaced();
  for (const details of ["more", "improved", "method"]) {
    assert.equal(await region.locator(`#study-journey-attention-${details}`).getAttribute("open"), "", details);
  }
  assert.equal(await page.evaluate(() => document.activeElement.id), id);
  // O destino some (o histórico foi apagado na outra aba): o foco vai ao seletor de período da seção, não ao body.
  const first = region.locator("[data-study-attention-topic] a").first();
  await first.focus();
  replaced = await sectionReplaced(page);
  await otherTab(page, { fn: (names) => names.forEach((name) => localStorage.removeItem(name)), arg: keys });
  await replaced();
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "no-history");
  assert.equal(await page.evaluate(() => document.activeElement.id), "study-journey-filter-attention-days");
});

test("#105 QA-105-03: o foco de reserva fica dentro da janela em 320 px com texto a 200%, inclusive após outra aba", async (t) => {
  const example = await attentionFixtures(Date.now());
  const { page } = await open(t, { records: example.records, width: 320, height: 640, zoom: 2 });
  await page.goto(journey());
  const region = attentionRegion(page);
  await region.locator("[data-study-attention-topic]").first().waitFor();
  await region.locator("#study-journey-attention-more-toggle").press("Enter");
  const last = region.locator("[data-study-attention-topic] a").last();
  await last.focus();
  await last.evaluate((link) => link.scrollIntoView({ block: "end" }));
  await page.evaluate(() => scrollBy(0, 400));
  const keys = Object.keys(example.records);
  const replaced = await sectionReplaced(page);
  await otherTab(page, { fn: (names) => names.forEach((name) => localStorage.removeItem(name)), arg: keys });
  await replaced();
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "no-history");
  const focus = await page.evaluate(() => {
    const node = document.activeElement;
    const box = node.getBoundingClientRect();
    // Cabeçalhos ou barras fixas por cima do destino também o escondem: o centro do controle precisa ser ele mesmo.
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return { id: node.id, top: box.top, bottom: box.bottom, height: innerHeight, covered: !(hit && (node === hit || node.contains(hit))) };
  });
  assert.equal(focus.id, "study-journey-filter-attention-days");
  assert.ok(focus.bottom > 0 && focus.top < focus.height, `o foco ficou fora da janela: ${JSON.stringify(focus)}`);
  assert.ok(focus.top >= 0 && focus.bottom <= focus.height, `o foco ficou cortado: ${JSON.stringify(focus)}`);
  assert.equal(focus.covered, false, `o foco ficou sob outro elemento: ${JSON.stringify(focus)}`);
});

const longitudinalBank = practiceExamsFor("clf-c02").find(({ id }) => id === "clf-c02-65-v1");
const longitudinalDomain = longitudinalBank.questions.find(({ domain }) =>
  longitudinalBank.questions.filter((entry) => entry.domain === domain).length >= 9).domain;
const longitudinalItems = longitudinalBank.questions.filter(({ domain }) => domain === longitudinalDomain);
const longitudinalPanel = (page) => page.getByRole("region", { name: "Evolução por domínio" });

async function seedLongitudinal(fixture, subject, { now, days, count, hits, mode = "exam", active = false }) {
  const start = now - days * 86_400_000 - 60_000;
  const questions = longitudinalItems.slice(0, count);
  const model = freshPractice(longitudinalBank.id);
  assert.ok(startPractice(model, { mode, questionIds: questions.map(({ id }) => id), shuffle: false }, start));
  const attempt = model.current;
  for (const question of questions.slice(0, hits)) attempt.answers[question.id] = question.correct;
  if (!active) assert.ok(finishPractice(model, start + 1000));
  const payload = { kind: "attempt", id: attempt.id, action: "import", operationId: crypto.randomUUID(),
    expectedVersion: 0, data: importPracticeData(attempt) };
  const response = await fixture.api(subject, null, payload);
  assert.equal(response.status, 200);
  return payload;
}

async function chooseLongitudinal(page, days = "7", keyboard = false) {
  const panel = page.locator("#study-journey-evidence");
  await panel.locator(":scope > summary").waitFor();
  if (await panel.getAttribute("open") === null) await panel.locator(":scope > summary").press("Enter");
  const filter = panel.getByLabel("Período", { exact: true });
  if (keyboard) {
    await panel.getByLabel("Dificuldade", { exact: true }).focus();
    await page.keyboard.press("Tab");
    assert.ok(await hasLabelFocus(page, "Período"));
  }
  await filter.selectOption(days);
  return filter;
}

test("N2 apresenta os dois períodos por modalidade, com teclado, fonte a 200% e dados isolados", async (t) => {
  const fixture = await learningFixture(t);
  const first = "longitudinal-n2-primeira-conta", second = "longitudinal-n2-segunda-conta";
  const now = Date.now();
  const duplicate = await seedLongitudinal(fixture, first, { now, days: 2, count: 8, hits: 6 });
  assert.equal((await fixture.api(first, null, duplicate)).status, 200);
  await seedLongitudinal(fixture, first, { now, days: 9, count: 8, hits: 4 });
  await seedLongitudinal(fixture, first, { now, days: 2, count: 9, hits: 7, mode: "study" });
  await seedLongitudinal(fixture, first, { now, days: 9, count: 7, hits: 5, mode: "study" });

  const context = await fixture.context(first, {}, { viewport: { width: 320, height: 900 }, colorScheme: "dark" });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await page.locator("#learning-sync-status [role=status]", { hasText: "Sincronizado" }).waitFor();
  await chooseLongitudinal(page, "7", true);
  const trends = longitudinalPanel(page);
  const exam = trends.getByRole("region", { name: "Exame", exact: true });
  const practice = trends.getByRole("region", { name: "Prática", exact: true });
  await exam.getByText("Diferença observada: +25 pontos percentuais.").waitFor();
  assert.match(await exam.innerText(), /75% de aproveitamento.*?1 tentativa · 8 questões avaliáveis · 6 acertos/s);
  assert.match(await exam.innerText(), /50% de aproveitamento.*?1 tentativa · 8 questões avaliáveis · 4 acertos/s);
  assert.match(await exam.innerText(), /confirmada: 5 · não identificada: 0 · incerta: 3/);
  assert.match(await practice.innerText(), /Evidência insuficiente.*8 questões avaliáveis/);
  assert.ok(await page.evaluate(() => {
    const filter = document.getElementById("study-journey-filter-days");
    return filter === document.activeElement && filter.matches(":focus-visible");
  }));
  assert.deepEqual(await trends.evaluate((element) => ({
    root: getComputedStyle(document.documentElement).fontSize,
    fits: element.scrollWidth <= element.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
    hidden: element.closest("details")?.open === false,
  })), { root: "32px", fits: true, hidden: false });

  await chooseLongitudinal(page, "30");
  await exam.getByText("Sem amostra avaliável em um dos períodos.").waitFor();
  await chooseLongitudinal(page, "90");
  assert.match(await trends.innerText(), /Período anterior/);
  await chooseLongitudinal(page, "0");
  assert.equal(await trends.count(), 0);

  const tab = await context.newPage();
  await tab.goto(fixture.origin + "/");
  await Promise.all([
    page.waitForEvent("domcontentloaded"),
    tab.evaluate((accessToken) => {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 3_600_000 }));
    }, token(second)),
  ]);
  await chooseLongitudinal(page);
  await trends.getByText("Sem resultados confirmados nos dois períodos com estes filtros.").waitFor();
  assert.equal(await trends.getByText(/acertos|75%/).count(), 0);
  assert.equal((await fixture.control()).requests.filter(({ method, sub }) => method === "POST" && sub === first).length, 5);
  assert.equal((await fixture.control()).requests.some(({ method, sub }) => method === "POST" && sub === second), false);
});

test("N2 distingue histórico indisponível e omite a comparação durante um exame ativo", async (t) => {
  const fixture = await learningFixture(t);
  const incomplete = "n2-sem-leitura", active = "n2-exame-ativo";
  const context = await fixture.context(incomplete);
  const page = await context.newPage();
  let blocked = false;
  await context.route((url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id"), (route) => {
    blocked = true;
    return route.fulfill({ status: 503, json: { error: "historico_indisponivel" } });
  });
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await chooseLongitudinal(page);
  await longitudinalPanel(page).getByText("Histórico confirmado indisponível para comparar períodos.").waitFor();
  assert.equal(blocked, true);
  assert.equal(await longitudinalPanel(page).getByText(/Sem resultados confirmados|Aproveitamento/).count(), 0);
  assert.equal(await page.getByRole("region", { name: "O que estudar hoje" }).locator("a").count(), 0);

  await seedLongitudinal(fixture, active, { now: Date.now(), days: 0, count: 8, hits: 0, active: true });
  const second = await fixture.open(active);
  const nextAction = second.page.getByRole("region", { name: "O que estudar hoje" });
  await nextAction.getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
  assert.equal(await nextAction.getAttribute("data-study-journey-queue"), "exam");
  await chooseLongitudinal(second.page);
  assert.equal(await longitudinalPanel(second.page).count(), 0);
  assert.equal(await nextAction.locator("a").count(), 1);
});

test("#120 mostra a união e abre a configuração relacionada sem começar uma sessão", async (t) => {
  const now = Date.now();
  const example = await attentionFixtures(now);
  const linked = cards.filter(({ refs }) => example.attention.some(({ key }) => refs.includes(key)));
  assert.ok(linked.length > 1);
  const first = linked[0];
  const records = { ...example.records, [`${flashStoragePrefix(learner.userId, "clf-c02")}.${flashCardKey(first)}`]: {
    schema: 1, version: first.version, token: "fc10-local", ...nextFlashReview(null, "missed", now - 1_200_000),
  } };
  const { page, requested } = await open(t, { records, width: 320, height: 900, zoom: 2, scheme: "dark" });
  await page.goto(journey());
  const region = attentionRegion(page);
  const summary = region.locator("[data-study-attention-flashcards='ready']");
  await summary.getByText(new RegExp(`${linked.length} Flashcards distintos`)).waitFor();
  assert.match(await summary.innerText(), new RegExp(`${linked.length - 1} novos · 1 revisão disponível`));
  assert.ok(!requested.some((url) => url.endsWith("/deck.json")), "a Jornada usa apenas o índice leve");
  assert.equal(await page.locator("html").evaluate((node) => getComputedStyle(node).fontSize), "32px");
  assert.ok(await fits(page));
  const more = region.locator("#study-journey-attention-more > summary");
  await more.press("Enter");
  const keys = await region.locator("[data-study-attention-topic]").evaluateAll((rows) => rows.map((row) => row.dataset.studyAttentionTopic));
  assert.deepEqual(keys, example.attention.map(({ key }) => key).sort());
  const key = keys.find((id) => first.refs.includes(id));
  const row = region.locator(`[data-study-attention-topic="${key}"]`);
  assert.match(await row.locator("[data-study-attention-flashcard-counts]").innerText(), /1 revisão disponível/);
  await row.getByRole("link", { name: /^Flashcards de / }).press("Enter");
  await page.getByRole("heading", { name: "Cartões relacionados" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("biblioteca"), `clf-c02/flashcards/relacionados/${key}`);
  assert.equal(await page.locator("[data-flashcard-question]").count(), 0);
  await page.getByRole("button", { name: /Começar revisão/ }).waitFor();
});

test("#120 distingue agenda local legível e vazia de agenda desconhecida", async (t) => {
  const example = await attentionFixtures(Date.now());
  const linked = cards.filter(({ refs }) => example.attention.some(({ key }) => refs.includes(key)));
  const { page } = await open(t, { records: example.records });
  await page.goto(journey());
  const summary = attentionRegion(page).locator("[data-study-attention-flashcards='ready']");
  await summary.getByText(new RegExp(`${linked.length} novos · 0 revisões disponíveis`)).waitFor();
});

for (const failure of ["sem Web Locks", "falha ao ler a chave do cartão"]) {
  test(`#120 a agenda local fica desconhecida: ${failure}`, async (t) => {
    const now = Date.now();
    const example = await attentionFixtures(now);
    const linked = cards.filter(({ refs }) => example.attention.some(({ key }) => refs.includes(key)));
    assert.ok(linked.length > 1);
    const first = linked[0];
    const key = `${flashStoragePrefix(learner.userId, "clf-c02")}.${flashCardKey(first)}`;
    const records = { ...example.records, [key]: {
      schema: 1, version: first.version, token: "fc10-unreadable", ...nextFlashReview(null, "missed", now - 1_200_000),
    } };
    const { page } = await open(t, { records });
    await page.addInitScript(({ failure, key }) => {
      if (failure === "sem Web Locks") {
        Object.defineProperty(navigator, "locks", { value: undefined });
      } else {
        const getItem = Storage.prototype.getItem;
        Storage.prototype.getItem = function (name) {
          if (this === localStorage && name === key) throw new DOMException("Leitura indisponível em QA", "SecurityError");
          return getItem.call(this, name);
        };
      }
    }, { failure, key });
    await page.goto(journey());
    const region = attentionRegion(page);
    const summary = region.locator("[data-study-attention-flashcards]");
    await summary.waitFor();
    assert.equal(await summary.getAttribute("data-study-attention-flashcards"), "unavailable");
    assert.match(await summary.innerText(), new RegExp(`${linked.length} Flashcards distintos`));
    assert.match(await summary.innerText(), /agenda dos cartões está indisponível/);
    assert.equal(await region.locator("[data-study-attention-flashcard-counts]").count(), 0);
    assert.equal(await page.evaluate((key) => Object.keys(localStorage).includes(key), key), true);
    await region.getByRole("link", { name: /^Flashcards de / }).first().click();
    await page.getByRole("heading", { name: "Cartões relacionados" }).waitFor();
    await page.goBack();
    await summary.waitFor();
    assert.equal(await summary.getAttribute("data-study-attention-flashcards"), "unavailable");
  });
}

test("#120 conserva a agenda confirmada, distingue falha de zero e troca a projeção com a conta", { timeout: 90_000 }, async (t) => {
  const fixture = await learningFixture(t);
  const owner = "fc10-primeira-conta", other = "fc10-segunda-conta";
  const now = Date.now();
  const { records, attention } = await attentionFixtures(now, { topics: 2 });
  const history = Object.values(records).flatMap((model) => model.history);
  for (const account of [owner, other]) {
    for (const attempt of history) {
      const { status } = await fixture.api(account, null, {
        kind: "attempt", id: attempt.id, action: "import", operationId: crypto.randomUUID(),
        expectedVersion: 0, data: importPracticeData(attempt),
      });
      assert.equal(status, 200);
    }
  }
  const linked = cards.filter(({ refs }) => attention.some(({ key }) => refs.includes(key)));
  assert.ok(linked.length > 1);
  const [due, pending] = linked;
  assert.equal((await fixture.api(owner, null, {
    kind: "flashcard", id: flashCardKey(due), action: "import", operationId: crypto.randomUUID(),
    expectedVersion: 0, data: nextFlashReview(null, "missed", now - 1_200_000),
  })).status, 200);
  const context = await fixture.context(owner);
  const page = await context.newPage();
  const agendaRead = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "flashcard" && !url.searchParams.has("id");
  const held = Promise.withResolvers();
  t.after(held.resolve);
  let failing = true;
  await page.route(agendaRead, async (route) => {
    await held.promise;
    return failing ? route.fulfill({ status: 503, json: { error: "agenda_indisponivel" } }) : route.continue();
  });
  const address = fixture.origin + "/?jornada=clf-c02";
  await page.goto(address);
  const region = attentionRegion(page);
  const summary = region.locator("[data-study-attention-flashcards]");
  await summary.getByText(/Carregando a agenda dos cartões/).waitFor();
  assert.equal(await region.locator("[data-study-attention-flashcard-counts]").count(), 0);
  held.resolve();
  await summary.getByText(/A agenda dos cartões está indisponível/).waitFor();
  assert.equal(await region.locator("[data-study-attention-flashcard-counts]").count(), 0);
  failing = false;
  await page.reload();
  const waitForOne = () => summary.getByText(new RegExp(`${linked.length - 1} novos · 1 revisão disponível`)).waitFor();
  await waitForOne();
  await context.setOffline(true);
  try {
    const result = await page.evaluate(async ({ account, card, now }) => {
      const { learningSession } = await import("/learning-sync.js");
      const { createFlashStorage } = await import("/aws-flashcards-storage.js");
      const store = createFlashStorage({ ownerId: account, certificationId: "clf-c02",
        local: localStorage, session: sessionStorage, locks: navigator.locks, sync: learningSession(account) });
      return (await store.rate(card, store.review(card), "missed", "fc10-pending", () => now)).status;
    }, { account: owner, card: pending, now });
    assert.equal(result, "pending");
    assert.equal((await fixture.api(owner, { kind: "flashcard", id: flashCardKey(pending) })).status, 404);
    await waitForOne();
  } finally {
    await context.setOffline(false);
  }
  const confirmed = `${linked.length - 2} ${linked.length === 3 ? "novo" : "novos"} · 1 revisão disponível`;
  await summary.getByText(new RegExp(confirmed)).waitFor();
  const tab = await context.newPage();
  await tab.goto(fixture.origin + "/config.json");
  const switchAccount = async (account) => {
    const changed = page.waitForResponse((reply) => new URL(reply.url()).pathname === "/me" && reply.status() === 200);
    await tab.evaluate((accessToken) => localStorage.setItem("avanca.session",
      JSON.stringify({ accessToken, expires: Date.now() + 3_600_000 })), token(account));
    assert.equal((await (await changed).json()).userId, account);
  };
  await switchAccount(other);
  await summary.getByText(new RegExp(`${linked.length} novos · 0 revisões disponíveis`)).waitFor();
  await switchAccount(owner);
  await summary.getByText(new RegExp(confirmed)).waitFor();

  await seedLongitudinal(fixture, owner, { now: Date.now(), days: 0, count: 8, hits: 0, active: true });
  await page.reload();
  await plan(page).getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
  assert.equal(await summary.count(), 0);
  assert.equal(await region.getByRole("link", { name: /^Flashcards de / }).count(), 0);
});

async function waitForSummarySync(page, account, kind, status) {
  const session = await page.evaluateHandle(async () => (await import("/learning-sync.js")).learningSession);
  try {
    await page.waitForFunction(({ session, account, kind, status }) => {
      const current = session(account);
      return Boolean(current && (!kind || current.hasLoaded(kind)) && (!status || current.status() === status));
    }, { session, account, kind, status });
  } finally {
    await session.dispose();
  }
}

test("#120 resumo: aguarda o histórico, retira a recomendação se outra aba abre exame e isola resposta atrasada", { timeout: 90_000 }, async (t) => {
  const fixture = await learningFixture(t);
  const owner = "fc10-resumo-primeira", other = "fc10-resumo-segunda";
  const now = Date.now();
  const example = await attentionFixtures(now, { topics: 2 });
  const target = example.attention.find(({ key }) => cards.some(({ refs }) => refs.includes(key)));
  assert.ok(target);
  const address = fixture.origin + "/?biblioteca=clf-c02/flashcards/relacionados/" + target.key;
  for (const attempt of Object.values(example.records).flatMap(({ history }) => history)) {
    assert.equal((await fixture.api(owner, null, {
      kind: "attempt", id: attempt.id, action: "import", expectedVersion: 0, operationId: crypto.randomUUID(),
      data: importPracticeData(attempt),
    })).status, 200);
  }
  const context = await fixture.context(owner, {}, { viewport: { width: 320, height: 844 }, colorScheme: "dark", hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  const confirmHistory = Promise.withResolvers(), historyRequested = Promise.withResolvers();
  t.after(confirmHistory.resolve);
  const attemptList = (url) => url.pathname === "/learning/clf-c02/progress" &&
    url.searchParams.get("kind") === "attempt" && !url.searchParams.has("id");
  await page.route(attemptList, async (route) => {
    historyRequested.resolve();
    await confirmHistory.promise;
    await route.continue();
  });
  const openSummary = async () => {
    await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
    await page.getByRole("button", { name: "Revelar resposta" }).click();
    await page.getByRole("button", { name: "Lembrei", exact: true }).click();
    await page.locator("[data-flashcard-question]").waitFor();
    await page.getByRole("button", { name: "Encerrar sessão" }).click();
    await page.getByRole("heading", { name: /^Sessão (encerrada|concluída)$/ }).waitFor();
  };
  await page.goto(address);
  await historyRequested.promise;
  const recommendations = page.getByRole("region", { name: "Temas para reforçar" });
  await openSummary();
  assert.equal(await page.locator("html").evaluate((node) => getComputedStyle(node).fontSize), "32px");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await recommendations.count(), 0);
  confirmHistory.resolve();
  const link = recommendations.getByRole("link", { name: target.title, exact: true });
  await link.waitFor();

  const title = page.locator("#flashcard-session-summary");
  const home = page.getByRole("button", { name: "Voltar aos Flashcards" });
  const agenda = page.getByRole("region", { name: "Próximos 14 dias" });
  const visibleFocus = (locator) => locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const center = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
    return element === document.activeElement && element.matches(":focus-visible") &&
      box.top >= 0 && box.bottom <= innerHeight && element.contains(center);
  });
  const waitingForStatus = (status) => waitForSummarySync(page, owner, null, status);
  const wake = () => page.evaluate(async (account) => {
    const { learningSession } = await import("/learning-sync.js");
    learningSession(account).wake({ force: true });
  }, owner);
  await waitingForStatus("synced");
  await link.waitFor();
  // Apenas o refresh retorna 503, sem nenhum tipo alterado. A recuperação repõe a sugestão no mesmo DOM.
  const refreshPattern = (url) => attemptList(url);
  const refreshing = Promise.withResolvers(), failRefresh = Promise.withResolvers();
  t.after(failRefresh.resolve);
  await page.route(refreshPattern, async (route) => {
    refreshing.resolve();
    await failRefresh.promise;
    await route.fulfill({ status: 503, json: { error: "historico_indisponivel" } });
  });
  await wake();
  await refreshing.promise;
  const keep = await agenda.elementHandle();
  await link.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  assert.equal(await visibleFocus(link), true);
  failRefresh.resolve();
  await waitingForStatus("unavailable");
  await recommendations.waitFor({ state: "detached" });
  assert.equal(await title.evaluate((node) => node === document.activeElement), true);
  assert.equal(await visibleFocus(title), true);
  assert.equal(await keep.evaluate((node) => node.isConnected), true, "a notificação de status não recria a agenda");
  await page.unroute(refreshPattern);
  await page.keyboard.press("Tab");
  assert.equal(await visibleFocus(home), true);
  await wake();
  await waitingForStatus("synced");
  await link.waitFor();
  assert.equal(await home.evaluate((node) => node === document.activeElement), true);
  assert.equal(await visibleFocus(home), true);
  // O app já redesenha a agenda quando o backend volta a confirmar flashcards ou journey.
  // O reinício da guarda de exame abaixo usa o nó resultante dessas leituras.
  const afterRecovery = await agenda.elementHandle();

  const peer = await context.newPage();
  await peer.goto(fixture.origin + "/?simulados=" + practiceExamPath(longitudinalBank));
  await waitForSummarySync(peer, owner, "attempt");
  await link.focus();
  const active = await seedLongitudinal(fixture, owner, { now: Date.now(), days: 0, count: 8, hits: 0, active: true });
  await peer.evaluate(async (account) => {
    const { learningSession } = await import("/learning-sync.js");
    learningSession(account).wake({ force: true });
  }, owner);
  await recommendations.waitFor({ state: "detached" });
  assert.equal(await afterRecovery.evaluate((node) => node.isConnected), true, "a atualização de exame só toca as recomendações");
  assert.equal(await title.evaluate((node) => node === document.activeElement), true);
  const live = (await fixture.api(owner, { kind: "attempt", id: active.id })).body.record;
  assert.equal(live.data.status, "active");
  assert.equal((await fixture.api(owner, null, {
    kind: "attempt", id: active.id, action: "finalize", data: {}, expectedVersion: live.version, operationId: crypto.randomUUID(),
  })).status, 200);
  await peer.evaluate(async (account) => {
    const { learningSession } = await import("/learning-sync.js");
    learningSession(account).wake({ force: true });
  }, owner);
  await link.waitFor();

  await page.unroute(attemptList);

  const late = Promise.withResolvers(), requested = Promise.withResolvers(), settled = Promise.withResolvers();
  t.after(late.resolve);
  await page.route(attemptList, async (route) => {
    if (route.request().headers().authorization !== "Bearer " + token(owner)) return route.continue();
    const response = await route.fetch();
    requested.resolve();
    await late.promise;
    try { await route.fulfill({ response }); } catch { /* A troca pode abortar o documento anterior. */ }
    finally { settled.resolve(); }
  });
  await page.reload();
  await requested.promise;
  await openSummary();
  assert.equal(await recommendations.count(), 0);
  const me = page.waitForResponse((reply) => new URL(reply.url()).pathname === "/me" && reply.status() === 200);
  await peer.evaluate((accessToken) => localStorage.setItem("avanca.session",
    JSON.stringify({ accessToken, expires: Date.now() + 3_600_000 })), token(other));
  assert.equal((await (await me).json()).userId, other);
  late.resolve();
  await settled.promise;
  await openSummary();
  await waitForSummarySync(page, other, "attempt");
  assert.equal(await recommendations.count(), 0);
  assert.ok((await fixture.control()).requests.every(({ kind }) => !kind?.startsWith("adaptive-")));
});

test("#120 resumo: opt-in adaptativo sem estado conhecido oculta recomendações e não consulta a API adaptativa", async (t) => {
  const fixture = await learningFixture(t);
  const account = "fc10-resumo-opt-in";
  const example = await attentionFixtures(Date.now(), { topics: 1 });
  const [target] = example.attention;
  assert.ok(cards.some(({ refs }) => refs.includes(target.key)));
  for (const attempt of Object.values(example.records).flatMap(({ history }) => history)) {
    assert.equal((await fixture.api(account, null, {
      kind: "attempt", id: attempt.id, action: "import", expectedVersion: 0, operationId: crypto.randomUUID(),
      data: importPracticeData(attempt),
    })).status, 200);
  }
  const context = await fixture.context(account);
  const page = await context.newPage();
  const relevant = [];
  page.on("request", (request) => relevant.push(new URL(request.url())));
  await page.route("**/config.json", (route) => route.fulfill({
    json: { apiUrl: fixture.origin, learningSync: true, adaptiveLearning: true },
  }));
  const history = page.waitForResponse((reply) => new URL(reply.url()).searchParams.get("kind") === "attempt" && reply.ok());
  await page.goto(fixture.origin + "/?biblioteca=clf-c02/flashcards/relacionados/" + target.key);
  await history;
  await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
  await page.getByRole("button", { name: "Revelar resposta" }).click();
  await page.getByRole("button", { name: "Lembrei", exact: true }).click();
  await page.locator("[data-flashcard-question]").waitFor();
  await page.getByRole("button", { name: "Encerrar sessão" }).click();
  await page.getByRole("heading", { name: /^Sessão (encerrada|concluída)$/ }).waitFor();
  assert.equal(await page.getByRole("region", { name: "Temas para reforçar" }).count(), 0);
  assert.ok(!relevant.some((url) => url.searchParams.get("kind")?.startsWith("adaptive-") ||
    url.pathname.includes("adaptive-learning-v2") || url.pathname.endsWith("/learning-analytics.js")));
});

test("#120 resumo: a atualização da agenda preserva um clique iniciado sobre o tema", async (t) => {
  const fixture = await learningFixture(t);
  const account = "fc10-resumo-ponteiro";
  const example = await attentionFixtures(Date.now(), { topics: 1 });
  const [target] = example.attention;
  const related = cards.filter(({ refs }) => refs.includes(target.key));
  assert.ok(related.length > 1);
  const entry = fixture.origin + "/?biblioteca=clf-c02/flashcards/relacionados/" + target.key;
  for (const attempt of Object.values(example.records).flatMap(({ history }) => history)) {
    assert.equal((await fixture.api(account, null, {
      kind: "attempt", id: attempt.id, action: "import", expectedVersion: 0, operationId: crypto.randomUUID(),
      data: importPracticeData(attempt),
    })).status, 200);
  }
  for (const update of [false, true]) {
    const { page } = await fixture.open(account, new URL(entry).search);
    await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
    await page.getByRole("button", { name: "Revelar resposta" }).click();
    await page.getByRole("button", { name: "Lembrei", exact: true }).click();
    await page.locator("[data-flashcard-question]").waitFor();
    await page.getByRole("button", { name: "Encerrar sessão" }).click();
    const region = page.getByRole("region", { name: "Temas para reforçar" });
    const link = region.getByRole("link", { name: target.title, exact: true });
    await link.waitFor();
    await waitForSummarySync(page, account, "flashcard", "synced");
    const scheduled = (await fixture.api(account, { kind: "flashcard" })).body.items;
    const extra = related.find((card) => !scheduled.some(({ id }) => id === flashCardKey(card)));
    assert.ok(extra);
    const newCount = region.getByText(/0 revisões disponíveis/);
    await newCount.waitFor();
    await link.scrollIntoViewIfNeeded();
    const original = await link.elementHandle();
    const box = await link.boundingBox();
    assert.ok(box);
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const href = await link.getAttribute("href");
    const hrefAtPoint = () => page.evaluate(({ x, y }) =>
      document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"), point);
    assert.equal(await hrefAtPoint(), href);
    // Captura o evento real sem navegar para poder conferir a quantidade e o destino no mesmo documento.
    await original.evaluate((node) => {
      const events = { presses: 0, destinations: [] };
      window.summaryPointer = events;
      node.parentElement.addEventListener("pointerdown", () => events.presses++);
      document.addEventListener("click", (event) => {
        const destination = event.target.closest("[data-flashcard-summary-recommendations] a");
        if (!destination) return;
        events.destinations.push(destination.getAttribute("href"));
        event.preventDefault();
      }, true);
    });
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    try {
      assert.equal(await page.evaluate(() => window.summaryPointer.presses), 1);
      if (update) {
        assert.equal((await fixture.api(account, null, {
          kind: "flashcard", id: flashCardKey(extra), action: "import", expectedVersion: 0, operationId: crypto.randomUUID(),
          data: nextFlashReview(null, "missed", Date.now() - 1_200_000),
        })).status, 200);
        await page.evaluate(async (account) => {
          const { learningSession } = await import("/learning-sync.js");
          learningSession(account).wake({ force: true });
        }, account);
        await region.getByText(/1 revisão disponível/).waitFor({ timeout: 1050 });
      }
      assert.equal(await hrefAtPoint(), href);
      assert.equal(await original.evaluate((node) => node.isConnected), true);
    } finally {
      await page.mouse.up();
    }
    assert.deepEqual(await page.evaluate(() => window.summaryPointer.destinations), [href]);
    if (update) {
      // Uma resposta correta posterior e confirmada às duas questões retira o tema do ranking.
      const corrected = freshPractice(target.exam.id);
      const questions = [target.first, target.second];
      const completedAt = Date.now();
      assert.ok(startPractice(corrected, { mode: "study", questionIds: questions.map(({ id }) => id),
        shuffle: false }, completedAt - 1000));
      for (const { id, correct } of questions) corrected.current.answers[id] = correct;
      assert.ok(finishPractice(corrected, completedAt));
      const [attempt] = corrected.history;
      assert.equal((await fixture.api(account, null, {
        kind: "attempt", id: attempt.id, action: "import", expectedVersion: 0, operationId: crypto.randomUUID(),
        data: importPracticeData(attempt),
      })).status, 200);
      await page.evaluate(async (account) => {
        const { learningSession } = await import("/learning-sync.js");
        learningSession(account).wake({ force: true });
      }, account);
      await link.waitFor({ state: "detached" });
      assert.equal(await original.evaluate((node) => node.isConnected), false);
    }
    await page.close();
  }
});
