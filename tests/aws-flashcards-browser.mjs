import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { flashCardKey, day, minute, nextFlashReview } from "../frontend/aws-flashcards.js";
import { flashStoragePrefix } from "../frontend/aws-flashcards-storage.js";
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, questionById, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";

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
const practiceUrl = () => origin + release + "?" + new URLSearchParams({ simulados: practiceExamPath(exam) });
const libraryUrl = (biblioteca = home) => origin + release + "?" + new URLSearchParams({ biblioteca });
const heading = (page, name) => page.getByRole("heading", { level: 1, name, exact: true });
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const panel = (page) => page.getByRole("region", { name: "Estude com Flashcards" });
const plan = (page) => page.getByRole("region", { name: "Seu plano de revisão" });
const prompt = (page) => page.locator("[data-flashcard-question]");
const answer = (page) => page.locator("[data-flashcard-answer]");
const controls = (page) => page.locator("[data-flashcard-rating]");
const reveal = (page) => button(page, "Revelar resposta");
const mode = (page, label) => button(page, new RegExp("^" + label));
const reviewRecords = (page, owner = learner) => page.evaluate((scope) => Object.entries(localStorage)
  .filter(([key]) => key.startsWith(scope + ".") && !key.endsWith(".session"))
  .map(([key, value]) => [key, JSON.parse(value)]), flashStoragePrefix(owner.userId, certification));
const session = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), prefix + ".session");
const correct = (id) => questionById(id, exam.id).correct;
const wrong = (id) => questionById(id, exam.id).options.filter((option) => !correct(id).includes(option.id))
  .slice(0, correct(id).length).map(({ id: optionId }) => optionId);

async function capture(name, page, target, crop = false) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  if (target) await target.evaluate((node) => node.scrollIntoView({ block: "nearest" }));
  await (crop ? target : page).screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
}

function practiceFixture(mode, completed = false) {
  const entry = freshPractice(exam.id);
  const startedAt = Date.now() - 60000;
  const questionIds = [43, 45, 1];
  assert.equal(startPractice(entry, { questionIds, mode, shuffle: false }, startedAt, () => 0.999), true);
  if (completed) {
    Object.assign(entry.current.answers, { 43: wrong(43), 45: correct(45) });
    finishPractice(entry, startedAt + 20000);
  }
  return entry;
}

async function open(t, { entry = null, width = 1440, height = 1180, colorScheme = "light", zoom = 1,
  reducedMotion = "no-preference", corrupt = false, blocked = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, reducedMotion });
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

async function start(page) {
  await button(page, "Iniciar sessão").click();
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

async function resumePractice(page) {
  await page.goto(practiceUrl());
  await button(page, "Continuar simulado").click();
  await page.locator("#practice-question-title").waitFor();
}
async function choosePracticeAnswer(page, answers) {
  for (const option of answers) await page.locator("#practice-option-" + option).check();
}

test("Revisão diária é finita e avaliações explícitas programam os intervalos exibidos", async (t) => {
  const { page, requests } = await open(t, { height: 900 });
  await page.goto(libraryUrl("clf-c02"));
  const flashcards = page.getByRole("link", { name: "Flashcards", exact: true });
  await flashcards.waitFor();
  assert.equal(requests.includes(release + "data/aws-flashcards/deck.json"), false);
  await flashcards.click();
  await heading(page, "Flashcards AWS").waitFor();
  const startButton = button(page, "Iniciar sessão");
  await startButton.waitFor();
  const modes = page.getByRole("region", { name: "Outros modos de estudo" });
  assert.equal(await modes.getByRole("button").count(), 4);
  const startBox = await startButton.boundingBox(), modesBox = await modes.boundingBox();
  assert.ok(startBox.y + startBox.height <= 900 && startBox.y < modesBox.y);
  assert.equal(requests.includes(release + "data/aws-flashcards/deck.json"), true);
  assert.match(await page.locator("main").innerText(), /navegador/i);
  await capture("01-painel", page);
  assert.equal(await page.getByLabel("Tamanho da sessão").inputValue(), "20");
  await start(page);
  const firstQuestion = await prompt(page).innerText();
  assert.equal((await session(page)).queue.length, 5);
  await assertHidden(page);
  await page.keyboard.press("3");
  assert.equal((await reviewRecords(page)).length, 0);
  await capture("02-pergunta", page, prompt(page));

  await reveal(page).press("Space");
  await answer(page).waitFor();
  assert.equal(await controls(page).count(), 3);
  assert.equal((await reviewRecords(page)).length, 0);
  for (const [id, label, explanation] of [
    ["missed", "Não lembrei", /informação principal de memória/],
    ["hard", "Lembrei com esforço", /parte do conceito.*lacunas/],
    ["recalled", "Lembrei", /critérios centrais de memória/],
  ]) {
    const choice = page.getByRole("button", { name: label, exact: true });
    assert.match(await choice.innerText(), explanation);
    assert.match(await choice.getAttribute("aria-describedby"), new RegExp(`^flashcard-guidance-${id} flashcard-delay-`));
  }
  assert.match(await button(page, /^Não lembrei/).innerText(), /10 min/);
  assert.match(await button(page, "Lembrei com esforço").innerText(), /12 h/);
  assert.match(await button(page, "Lembrei").innerText(), /1 dia/);
  await capture("03-resposta", page, answer(page));
  await capture("04-avaliacao", page, page.locator(".flashcard-ratings"), true);
  await button(page, /^Não lembrei/).focus();
  await page.keyboard.press("1");
  await reveal(page).waitFor();
  const [[reviewKey, review]] = await reviewRecords(page);
  assert.equal(review.rating, "missed");
  assert.equal(review.dueAt - review.reviewedAt, 10 * minute);
  assert.equal(review.count, 1);
  await assertHidden(page);

  await button(page, "Pausar sessão").click();
  await heading(page, "Flashcards AWS").waitFor();
  await button(page, "Retomar sessão").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), "flashcard-resume-heading");
  assert.equal(await page.locator("[data-flashcard-action].primary").innerText(), "Retomar sessão");
  assert.equal(await page.locator(".flashcards-metrics dl div").filter({ hasText: "Revisados hoje" }).locator("dd").innerText(), "1");
  assert.equal(await page.locator(".flashcards-next time").getAttribute("datetime"), new Date(review.dueAt).toISOString());
  await capture("05-proxima-revisao", page, page.getByText("Próximas revisões", { exact: true }));
  await page.reload();
  await button(page, "Retomar sessão").click();
  await prompt(page).waitFor();
  assert.equal((await session(page)).outcomes.length, 1);
  for (let index = 0; index < 3; index++) await answerCard(page);
  await page.locator('[data-flashcard-relearning="1"][data-flashcard-kind="practice"]').waitFor();
  assert.equal(await prompt(page).innerText(), firstQuestion);
  assert.equal((await session(page)).outcomes.length, 4);
  await answerCard(page);
  assert.deepEqual((await reviewRecords(page)).find(([key]) => key === reviewKey)[1], review);
  await answerCard(page);
  await heading(page, "Sessão concluída").waitFor();
  assert.equal(await session(page), null);
  assert.equal((await reviewRecords(page)).length, 5);
  const summarySchedule = page.locator("[data-flashcard-next-review]");
  assert.equal(await summarySchedule.locator("time").getAttribute("datetime"), new Date(review.dueAt).toISOString());
  assert.match(await summarySchedule.innerText(), /horário deste dispositivo/);
  await capture("08-sessao-concluida", page);

  const peer = await page.context().newPage();
  await peer.goto(origin + release + "config.json");
  await peer.evaluate(({ reviewKey, review, elapsed }) => {
    localStorage.setItem(reviewKey, JSON.stringify({
      ...review, reviewedAt: review.reviewedAt - elapsed, dueAt: review.dueAt - elapsed, token: "outra-aba",
    }));
  }, { reviewKey, review, elapsed: 11 * minute });
  await summarySchedule.filter({ hasText: "1 cartão disponível agora." }).waitFor();
  assert.equal(await summarySchedule.locator("time").count(), 0);
});

test("Categoria, domínio e estudo livre usam o catálogo e permitem encerrar uma sessão parcial", async (t) => {
  const { page } = await open(t);
  await page.goto(libraryUrl());
  await mode(page, "Estudar por categoria").click();
  await page.getByLabel("Categoria", { exact: true }).selectOption("storage");
  await page.getByLabel("Tamanho da sessão").selectOption("10");
  await capture("06-categoria", page, page.getByLabel("Categoria", { exact: true }));
  await start(page);
  const storageQueue = (await session(page)).queue;
  assert.ok(storageQueue.length > 0 && storageQueue.length <= 10);
  assert.ok(storageQueue.every((key) => cardsByKey.get(key).category === "storage"));
  await button(page, "Modo foco").click();
  await reveal(page).click();
  await answer(page).waitFor();
  await button(page, "Encerrar sessão").click();
  await heading(page, "Sessão encerrada").waitFor();
  assert.equal((await reviewRecords(page)).length, 0);
  await button(page, "Voltar aos Flashcards").click();

  await mode(page, "Estudar por domínio").click();
  await page.getByLabel("Domínio", { exact: true }).selectOption("4");
  await start(page);
  assert.ok((await session(page)).queue.every((key) => cardsByKey.get(key).domain === "4"));
  await button(page, "Encerrar sessão").click();
  await button(page, "Voltar aos Flashcards").click();

  await mode(page, "Explorar todos os cartões").click();
  await page.getByLabel("Categoria", { exact: true }).selectOption("");
  await page.getByLabel("Domínio", { exact: true }).selectOption("");
  const search = page.getByRole("searchbox");
  await search.fill("xyz-nada-encontrado");
  assert.equal(await button(page, "Iniciar sessão").isDisabled(), true);
  await search.fill("SQS");
  await search.press("2");
  assert.equal(await search.inputValue(), "SQS2");
  await search.fill("SQS");
  await start(page);
  assert.ok((await session(page)).queue.every((key) => cardsByKey.get(key).search.toLowerCase().includes("sqs")));
  assert.equal((await reviewRecords(page)).length, 0);
});

test("Vínculos de serviço, fundamento e comparação filtram a fila sem iniciá-la", async (t) => {
  const { page } = await open(t);
  for (const [source, ref] of [
    ["clf-c02/sqs", "s:sqs"],
    ["clf-c02/fundamentos/integracao-e-eventos", "f:integracao-e-eventos"],
    ["clf-c02/comparador/mensageria-e-eventos", "c:mensageria-e-eventos"],
  ]) {
    await page.goto(libraryUrl(source));
    const related = panel(page);
    await related.waitFor();
    const count = deck.cards.filter((card) => card.refs.includes(ref)).length;
    assert.match(await related.innerText(), new RegExp(count + " (cartão relacionado|cartões relacionados)"));
    if (ref === "s:sqs") await capture("09-ficha-biblioteca", page, related);
    await related.getByRole("link", { name: /Ver cartões relacionados/ }).click();
    await heading(page, "Flashcards AWS").waitFor();
    assert.equal(await prompt(page).count(), 0);
    assert.equal(new URL(page.url()).searchParams.get("biblioteca"), home + "/relacionados/" + ref);
    await page.goBack();
    await related.waitFor();
  }
  await panel(page).getByRole("link", { name: /Ver cartões relacionados/ }).click();
  await start(page);
  assert.ok((await session(page)).queue.every((key) => cardsByKey.get(key).refs.includes("c:mensageria-e-eventos")));
  assert.equal((await reviewRecords(page)).length, 0);
});

test("o ícone da ficha de serviço aparece somente na resposta do Flashcard", async (t) => {
  const { page } = await open(t);
  await page.goto(libraryUrl(home + "/relacionados/s:ec2"));
  await start(page);
  const visual = page.locator(".flashcard-surface [data-aws-icon]");
  assert.equal(await visual.count(), 0);
  await reveal(page).press("Enter");
  assert.equal(await visual.getAttribute("data-aws-icon"), "service");
  assert.ok(await answer(page).locator("[data-aws-icon]").isVisible());
});

test("Dificuldades e plano do simulado filtram erros completos sem agendar avaliações", async (t) => {
  const entry = practiceFixture("study", true);
  const { page, context } = await open(t, { entry });
  await page.goto(libraryUrl(home + "/dificuldades"));
  await heading(page, "Flashcards AWS").waitFor();
  await page.locator('#flashcard-selection button:not([disabled])').waitFor();
  await capture("07-dificuldades", page, mode(page, "Revisar minhas dificuldades"));
  await start(page);
  const mistakeRefs = new Set(learning.questions[exam.bankId][43].flat());
  const queue = (await session(page)).queue;
  assert.ok(queue.length > 0);
  assert.equal(new Set(queue).size, queue.length);
  assert.ok(queue.every((key) => cardsByKey.get(key).refs.some((ref) => mistakeRefs.has(ref))));
  assert.equal((await reviewRecords(page)).length, 0);

  await page.goto(practiceUrl());
  await page.locator('[data-practice-action="open-result"]').click();
  await plan(page).waitFor();
  const link = plan(page).getByRole("link", { name: /Revisar com Flashcards/ });
  await link.waitFor();
  await capture("10-plano-do-simulado", page, plan(page));
  const [tab] = await Promise.all([context.waitForEvent("page"), link.press("Enter")]);
  await heading(tab, "Flashcards AWS").waitFor();
  const address = new URL(tab.url());
  assert.deepEqual([...address.searchParams.keys()], ["biblioteca"]);
  assert.match(address.searchParams.get("biblioteca"), /\/flashcards\/relacionados\//);
  await start(tab);
  const fromPlan = await tab.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), prefix + ".session");
  assert.ok(fromPlan.queue.every((key) => cardsByKey.get(key).refs.some((ref) => mistakeRefs.has(ref))));
  assert.equal((await reviewRecords(tab)).length, 0);
  assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), practiceModelKey), entry);
});

test("Prática só recomenda após confirmar e exame só recomenda após concluir", async (t) => {
  const study = await open(t, { entry: practiceFixture("study") });
  await resumePractice(study.page);
  await choosePracticeAnswer(study.page, correct(43));
  assert.equal(await study.page.getByRole("link", { name: /Estudar com Flashcards/ }).count(), 0);
  await button(study.page, "Confirmar resposta").click();
  await study.page.getByRole("link", { name: /Estudar com Flashcards/ }).waitFor();

  const examMode = await open(t, { entry: practiceFixture("exam") });
  await resumePractice(examMode.page);
  const currentId = Number(await examMode.page.locator("section.practice-question").getAttribute("data-practice-item"));
  await choosePracticeAnswer(examMode.page, wrong(currentId));
  assert.equal(await examMode.page.getByRole("link", { name: /Flashcards/ }).count(), 0);
  assert.equal(await examMode.page.locator("#practice-check-answer").count(), 0);
  await button(examMode.page, "Revisar e concluir tentativa").click();
  await button(examMode.page, "Concluir e ver resultado").click();
  await plan(examMode.page).getByRole("link", { name: /Revisar com Flashcards/ }).waitFor();
  assert.equal((await reviewRecords(examMode.page)).length, 0);
});

test("Duas abas com o mesmo cartão gravam uma avaliação e outra conta usa um histórico independente", async (t) => {
  const { page, context } = await open(t);
  const route = home + "/relacionados/s:ec2";
  const otherTab = await context.newPage();
  await page.goto(libraryUrl(route));
  await otherTab.goto(libraryUrl(route));
  await Promise.all([start(page), start(otherTab)]);
  const [initial, duplicate] = await Promise.all([session(page), session(otherTab)]);
  assert.equal(initial.queue[0], duplicate.queue[0]);
  await Promise.all([reveal(page).click(), reveal(otherTab).click()]);
  await Promise.all([answer(page).waitFor(), answer(otherTab).waitFor()]);
  await Promise.all([button(page, "Lembrei").click(), button(otherTab, "Lembrei com esforço").click()]);
  await reveal(page).waitFor();
  await reveal(otherTab).waitFor();
  const records = await reviewRecords(page);
  assert.equal(records.length, 1);
  assert.equal(records[0][1].count, 1);
  assert.ok(["recalled", "hard"].includes(records[0][1].rating));
  assert.equal(records[0][1].dueAt - records[0][1].reviewedAt, records[0][1].rating === "recalled" ? day : day / 2);
  assert.deepEqual(await reviewRecords(otherTab), records);

  await page.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({
    accessToken: "flashcards-outro", expires: Date.now() + 86400000,
  })));
  await page.reload();
  await heading(page, "Flashcards AWS").waitFor();
  await button(page, "Iniciar sessão").waitFor();
  assert.equal(await button(page, "Retomar sessão").count(), 0);
  await start(page);
  assert.equal((await reviewRecords(page, secondLearner)).length, 0);
  await answerCard(page, "Não lembrei");
  const second = await reviewRecords(page, secondLearner);
  assert.equal(second.length, 1);
  assert.equal(second[0][1].rating, "missed");
  assert.ok(!second[0][0].includes(secondLearner.email));
  assert.deepEqual(await reviewRecords(page), records);
});

test("Dados inválidos são descartados e falhas no armazenamento mantêm a sessão utilizável", async (t) => {
  const invalid = await open(t, { corrupt: true });
  await invalid.page.goto(libraryUrl());
  await heading(invalid.page, "Flashcards AWS").waitFor();
  await button(invalid.page, "Iniciar sessão").waitFor();
  assert.equal(await button(invalid.page, "Retomar sessão").count(), 0);
  await start(invalid.page);
  await answerCard(invalid.page);

  const unavailable = await open(t, { blocked: true });
  await unavailable.page.goto(libraryUrl());
  await start(unavailable.page);
  await answerCard(unavailable.page);
  assert.equal((await reviewRecords(unavailable.page)).length, 0);
  await unavailable.page.getByText("O progresso ficará nesta aba. O armazenamento seguro entre abas está indisponível.").waitFor();
  await reveal(unavailable.page).waitFor();
});

test("uma segunda aba pode reaprender após Não lembrei e a agenda da primeira aba prevalece", async (t) => {
  const { page, context } = await open(t);
  const other = await context.newPage();
  const card = deck.cards[0];
  for (const tab of [page, other]) {
    await tab.goto(libraryUrl());
    await mode(tab, "Explorar todos os cartões").click();
    await tab.getByLabel("Buscar cartões").fill(card.question);
    await tab.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
    await start(tab);
    await reveal(tab).click();
  }
  assert.notEqual((await session(page)).id, (await session(other)).id);
  await button(page, "Lembrei").click();
  await heading(page, "Sessão concluída").waitFor();
  const [record] = await reviewRecords(page);
  assert.equal(record[1].rating, "recalled");
  assert.equal(record[1].count, 1);

  await button(other, "Não lembrei").click();
  await other.locator('[data-flashcard-relearning="1"][data-flashcard-kind="practice"]').waitFor({ timeout: 5000 });
  await other.getByText(/A agenda mais recente foi mantida/).waitFor();
  assert.deepEqual((await session(other)).outcomes, ["missed"]);
  assert.deepEqual((await session(other)).practice, [flashCardKey(card)]);
  assert.deepEqual(await reviewRecords(other), [record]);
  await answerCard(other, "Lembrei");
  await heading(other, "Sessão concluída").waitFor();
  await other.getByText(/^1 reapresentação em prática/).waitFor();
  assert.deepEqual(await reviewRecords(other), [record]);
});

test("recarga de sessão legada recupera a primeira avaliação e conserva o limite de retornos", async (t) => {
  const { page } = await open(t, { width: 320, height: 844, zoom: 2, colorScheme: "dark" });
  const card = deck.cards[0];
  const key = flashCardKey(card);
  const legacy = { schema: 1, id: "sessao-legada", queue: [key], outcomes: [], focus: true, finished: false };
  const original = { schema: 1, version: card.version, token: legacy.id + "-0",
    ...nextFlashReview(null, "missed", Date.now() - 11 * minute) };
  await page.addInitScript(({ prefix, key, legacy, original }) => {
    const recordKey = prefix + "." + key;
    if (localStorage.getItem(recordKey)) return;
    localStorage.setItem(recordKey, JSON.stringify(original));
    sessionStorage.setItem(prefix + ".session", JSON.stringify(legacy));
  }, { prefix, key, legacy, original });
  await page.goto(libraryUrl());
  await button(page, "Retomar sessão").press("Enter");
  await page.locator('[data-flashcard-relearning="1"][data-flashcard-kind="practice"]').waitFor();
  assert.deepEqual((await session(page)).outcomes, ["missed"]);
  assert.equal((await session(page)).schema, 2);
  const progress = page.getByRole("progressbar", { name: "Progresso da primeira passagem pelos cartões", exact: true });
  assert.equal(await progress.getAttribute("value"), "1");
  assert.equal(await progress.getAttribute("max"), "1");
  assert.equal(await prompt(page).innerText(), card.question);
  assert.equal(await prompt(page).evaluate((node) => node === document.activeElement), true);
  await reveal(page).press("Enter");
  assert.equal(await page.locator("#flashcard-response").evaluate((node) => node === document.activeElement), true);
  await button(page, "Lembrei com esforço").press("Enter");
  await page.locator('[data-flashcard-relearning="2"]').waitFor();
  await button(page, "Pausar sessão").click();
  await page.getByText("1 cartão restante.", { exact: true }).waitFor();

  await page.reload();
  await button(page, "Retomar sessão").press("Enter");
  await page.locator('[data-flashcard-relearning="2"][data-flashcard-kind="practice"]').waitFor();
  assert.deepEqual((await session(page)).reentries, [{ after: 1, key, rating: "hard" }]);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await answerCard(page, "Não lembrei");
  await heading(page, "Sessão concluída").waitFor();
  await page.getByText(/1 cartão chegou ao limite de retornos/).waitFor();
  assert.match(await page.locator("[data-flashcard-relearning-summary]").innerText(), /^2 reapresentações em prática/);
  assert.equal(await session(page), null);
  assert.deepEqual(await reviewRecords(page), [[prefix + "." + key, original]]);
});

test("Temas, teclado, movimento reduzido e texto ampliado mantêm os controles legíveis em 320 px", async (t) => {
  const { page } = await open(t, { width: 320, height: 900, zoom: 2, colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto(libraryUrl());
  await heading(page, "Flashcards AWS").waitFor();
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  assert.ok(await fits());
  const appearance = page.getByLabel("Aparência");
  await appearance.selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await capture("11-tema-claro", page);
  await appearance.selectOption("dark");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await appearance.selectOption("system");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.addStyleTag({ content: ':root { --font-ui: Verdana, "DejaVu Sans", sans-serif; }' });
  await start(page);
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-reveal");
  await page.keyboard.press("Space");
  await answer(page).waitFor();
  assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-response");
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").innerText(), "Conteúdos relacionados e fontes");
  for (const rating of ["missed", "hard", "recalled"]) {
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").getAttribute("id"), `flashcard-rate-${rating}`);
  }
  assert.ok(await fits());
  const motion = await answer(page).evaluate((node) => [getComputedStyle(node).animationDuration, getComputedStyle(node).transitionDuration]);
  assert.ok(motion.every((list) => list.split(", ").every((duration) => parseFloat(duration) <= 0.01)));
  await page.keyboard.press("3");
  await reveal(page).waitFor();
  await button(page, "Encerrar sessão").click();
  const summaryHome = page.getByRole("button", { name: "Voltar aos Flashcards", exact: true });
  await summaryHome.waitFor();
  assert.ok(await fits());
  assert.ok(await summaryHome.evaluate((element) => element.getBoundingClientRect().right <= innerWidth));
  const mobile = await open(t, { width: 390, height: 960, colorScheme: "dark" });
  await mobile.page.goto(libraryUrl(home + "/relacionados/s:sqs"));
  const mobileStart = button(mobile.page, "Iniciar sessão");
  await mobileStart.waitFor();
  const mobileBox = await mobileStart.boundingBox();
  assert.ok(mobileBox.y + mobileBox.height <= 960);
  await capture("13-revisao-mobile", mobile.page);
  await start(mobile.page);
  await reveal(mobile.page).click();
  await answer(mobile.page).waitFor();
  assert.ok(await controls(mobile.page).evaluateAll((buttons) => buttons.every((button) => {
    const bounds = button.getBoundingClientRect(), range = document.createRange();
    range.selectNodeContents(button);
    return [...range.getClientRects()].every(({ left, right }) => left >= bounds.left - 1 && right <= bounds.right + 1);
  })));
  await capture("12-mobile", mobile.page, mobile.page.locator(".flashcard-ratings"));
});

test("a revisão passa a pendente no horário agendado com o painel aberto", async (t) => {
  const { page } = await open(t);
  await page.clock.install();
  await page.addInitScript(({ prefix, key }) => {
    const now = Date.now();
    localStorage.setItem(`${prefix}.${key}`, JSON.stringify({
      schema: 1, version: 1, stage: -1, rating: "missed", token: "lapso-sintetico",
      reviewedAt: now - 590000, dueAt: now + 10000, count: 1,
    }));
  }, { prefix, key: flashCardKey(deck.cards[0]) });
  await page.goto(libraryUrl("clf-c02/flashcards"));
  const pending = page.locator(".flashcards-metrics dl > div").filter({ hasText: "Revisões pendentes" }).locator("dd");
  await pending.waitFor();
  assert.equal(await pending.textContent(), "0");
  await page.clock.fastForward(16000);
  await pending.filter({ hasText: /^1$/ }).waitFor();
});

test("os links de estudo chegam sem recriar o diagrama móvel da ficha", async (t) => {
  const { page } = await open(t, { width: 320, zoom: 2, colorScheme: "dark" });
  const pending = Promise.withResolvers();
  await page.route(origin + release + "pages/aws-fundamentals.js", async (request) => {
    await pending.promise;
    await request.continue();
  });
  try {
    await page.goto(libraryUrl("clf-c02/ec2"));
    // Na EC2, o exemplo da ficha repete o diagrama e fica em "Aprofundar" (V4): abre o bloco antes de observar o percurso.
    await page.locator("details.aws-library-deepen").filter({ has: page.locator(".aws-library-flow-nodes") }).evaluate((details) => { details.open = true; });
    const flow = page.locator(".aws-library-flow-nodes");
    await flow.waitFor();
    const original = await flow.elementHandle();
    pending.resolve();
    // V5: os fundamentos relacionados chegam dentro do bloco recolhido de Aprofundar.
    await page.locator("#aws-library-related-foundations").waitFor({ state: "attached" });
    await page.getByRole("heading", { name: "Estude com Flashcards", exact: true }).waitFor();
    const rows = await original.evaluate((node) => ({
      mounted: node.isConnected, positions: [...node.children].map((step) => step.getBoundingClientRect().top),
    }));
    assert.equal(rows.mounted, true);
    assert.equal(new Set(rows.positions).size, rows.positions.length);
  } finally {
    pending.resolve();
  }
});
