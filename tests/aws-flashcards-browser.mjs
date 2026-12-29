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
const tokenFor = ({ userId }) => `fixture.${Buffer.from(JSON.stringify({ sub: userId })).toString("base64url")}.fixture`;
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
// Mede o elemento atual numa única leitura dentro da página; uma leitura de elemento
// substituído ou invisível (`measure` devolve null) é descartada e refeita. A primeira medição válida é a usada.
async function currentMeasure(locator, measure, timeout = 5000) {
  const deadline = Date.now() + timeout;
  for (;;) {
    let cause;
    try {
      const measured = await locator.evaluate(measure, undefined, { timeout: Math.max(1, deadline - Date.now()) });
      if (measured) return measured;
    } catch (error) {
      cause = error;
    }
    if (Date.now() >= deadline) throw new Error(`Elemento sem geometria visível e conectada: ${locator}`, { cause });
    await locator.page().waitForTimeout(25);
  }
}
const currentBox = (locator) => currentMeasure(locator, (element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return element.isConnected && width > 0 && height > 0 ? { x, y, width, height } : null;
});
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
const choosePace = (page, value) => page.getByRole("combobox", { name: "Ritmo de estudo" }).selectOption(value);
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
  reducedMotion = "no-preference", corrupt = false, blocked = false, touch = false, accessToken = "flashcards-teste" } = {}) {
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
  await page.addInitScript(({ entry, modelKey, prefix, blocked, corrupt, cardKey, accessToken }) => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86400000 }));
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
  }, { entry, modelKey: practiceModelKey, prefix, blocked, corrupt, cardKey: flashCardKey(deck.cards[0]), accessToken });

  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    requests.push(url.pathname);
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const authorization = route.request().headers().authorization;
    const owner = authorization?.endsWith("flashcards-outro") || authorization?.endsWith(tokenFor(secondLearner))
      ? secondLearner : learner;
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
  // #164 fatia 2: as áreas da Biblioteca ficam no menu contextual da barra lateral.
  const flashcards = page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" }).getByRole("link", { name: "Flashcards", exact: true });
  await flashcards.waitFor();
  assert.equal(requests.includes(release + "data/aws-flashcards/deck.json"), false);
  await flashcards.click();
  await heading(page, "Flashcards AWS").waitFor();
  const startButton = button(page, "Começar revisão");
  await startButton.waitFor();
  // #115: uma única ação principal, contagem da próxima fila e o restante recolhido abaixo dela.
  assert.equal(await page.locator("main .button.primary:visible").count(), 1);
  assert.equal(await page.locator("#flashcard-available").innerText(), "10 cartões nesta sessão.");
  assert.equal(await page.locator("#flashcard-kinds").innerText(), "10 novos.");
  assert.equal(await page.locator(".flashcards-hero .flashcards-overview dd").first().innerText(), String(deck.cards.length));
  const modes = page.locator(".flashcards-modes");
  assert.equal(await modes.evaluate((node) => node.open), false);
  assert.equal(await page.locator(".flashcards-size").evaluate((node) => node.open), false);
  await modes.locator("summary").click();
  assert.equal(await modes.getByRole("button").count(), 3);
  assert.ok(await button(page, "Explorar todos os cartões · Livre").isVisible());
  const startBox = await startButton.boundingBox(), modesBox = await modes.boundingBox();
  assert.ok(startBox.y + startBox.height <= 900 && startBox.y < modesBox.y);
  await modes.locator("summary").click();
  assert.equal(requests.includes(release + "data/aws-flashcards/deck.json"), true);
  assert.match(await page.locator("main").innerText(), /navegador/i);
  await capture("01-painel", page);
  assert.equal(await page.getByLabel("Tamanho da sessão").inputValue(), "20");
  await choosePace(page, "light");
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
  await disclose(page, ".flashcards-metrics");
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
  await button(page, "Continuar estudando").click();
  await choosePace(page, "light");
  assert.deepEqual(await kinds(page), { due: 1, new: 5, practice: 0 }, "o limite de cinco novos recomeça a cada sessão");
});

test("Categoria, domínio e estudo livre usam o catálogo e permitem encerrar uma sessão parcial", async (t) => {
  const { page } = await open(t);
  await page.goto(libraryUrl());
  await mode(page, "Estudar por categoria").click();
  await page.getByLabel("Categoria", { exact: true }).selectOption("storage");
  await chooseSize(page, "10");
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
  assert.equal(await button(page, "Começar revisão").isDisabled(), true);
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

// #115 (Codex OP 5 e OP 1, 7656849685): com o aviso de "Ajustar o tamanho da sessão" aberto a 320 px e raiz em 32 px,
// "reaprendizagem" e "reapresentações" quebravam no meio. A fonte e a fila não mudam; o texto fica inteiro nos dois temas.
test("aviso aberto do tamanho da sessão sem palavras partidas a 320 px com texto a 200%, em Claro e Escuro", async (t) => {
  for (const colorScheme of ["light", "dark"]) {
    const { page } = await open(t, { width: 320, height: 844, zoom: 2, colorScheme });
    await page.goto(libraryUrl("clf-c02/flashcards"));
    await page.locator("#flashcard-size-toggle").click();
    const note = page.locator(".flashcards-size[open] .flashcards-note");
    await note.waitFor();
    // O painel se redesenha quando aws-learning.js termina de carregar: a nota localizada antes já não está na página.
    const result = await currentMeasure(note, (element) => {
      if (!element.isConnected || !element.getClientRects().length) return null;
      const words = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const match of node.data.matchAll(/[^\s\-/]+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          if (new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size > 1) words.push(match[0]);
        }
      }
      return { words, root: getComputedStyle(document.documentElement).fontSize, font: parseFloat(getComputedStyle(element).fontSize),
        scroll: document.documentElement.scrollWidth - innerWidth };
    });
    assert.equal(result.root, "32px", colorScheme);
    assert.ok(result.font >= 28, `${colorScheme}: fonte do aviso preservada (${result.font}px)`);
    assert.deepEqual(result.words, [], `${colorScheme}: palavras partidas`);
    assert.equal(result.scroll, 0, `${colorScheme}: rolagem horizontal`);
  }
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
  await page.locator('#flashcard-selection button.primary:not([disabled])').waitFor();
  await capture("07-dificuldades", page, page.locator("#flashcard-setup"));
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
  await button(page, "Começar revisão").waitFor();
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
  await button(invalid.page, "Começar revisão").waitFor();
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
  await other.locator(".flashcards-notice").filter({ hasText: /A agenda mais recente foi mantida/ }).waitFor();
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

// #213: o módulo de aprendizado chega depois do de Flashcards e redesenha #app com o botão já focado. O foco volta ao botão
// equivalente; antes ele ia ao corpo e o Enter seguinte era perdido (o teste esperava 30 s por um painel que nunca abria).
test("#213: um redesenho tardio do #app mantém o foco em Retomar sessão e o Enter retoma a sessão", async (t) => {
  const { page } = await open(t, { width: 390, height: 844 });
  const key = flashCardKey(deck.cards[0]);
  const stored = { schema: 1, id: "sessao-redesenho", queue: [key], outcomes: [], focus: true, finished: false };
  await page.addInitScript(({ prefix, stored }) => sessionStorage.setItem(prefix + ".session", JSON.stringify(stored)), { prefix, stored });
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route("**/pages/aws-learning.js*", async (route) => { await held; await route.continue(); });
  await page.goto(libraryUrl());
  const resume = button(page, "Retomar sessão");
  await resume.waitFor();
  await resume.focus();
  await page.evaluate(() => { window.__antes = document.activeElement; });
  release();
  await page.waitForFunction(() => window.__antes && !window.__antes.isConnected);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Retomar sessão");
  await page.keyboard.press("Enter");
  await prompt(page).waitFor({ timeout: 5000 });
  assert.equal((await session(page)).id, "sessao-redesenho");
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
  const mobileStart = button(mobile.page, "Começar revisão");
  await mobileStart.waitFor();
  const mobileBox = await currentBox(mobileStart);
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

test("a medição geométrica usa o elemento atual e continua rejeitando o que passa de 960 px", async (t) => {
  const { page } = await open(t, { width: 390, height: 960 });
  const place = (top) => page.setContent(`<button id="b" style="position:absolute;left:0;top:${top}px;width:100px;height:40px">Começar revisão</button>`);
  const fits = (box) => box.y + box.height <= 960;
  await place(100);
  assert.ok(fits(await currentBox(button(page, "Começar revisão"))));
  await place(930);
  const low = await currentBox(button(page, "Começar revisão"));
  assert.equal(fits(low), false);
  assert.throws(() => assert.ok(fits(low)));
  await place(100);
  await page.evaluate(() => {
    const original = Element.prototype.getBoundingClientRect;
    let replaced = false;
    Element.prototype.getBoundingClientRect = function () {
      if (!replaced && this.id === "b") {
        replaced = true;
        this.replaceWith(this.cloneNode(true));
        window.__replaced = true;
      }
      return original.call(this);
    };
  });
  const box = await currentBox(button(page, "Começar revisão"));
  assert.equal(await page.evaluate(() => window.__replaced), true);
  assert.ok(fits(box) && box.width === 100);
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
  const pending = page.locator(".flashcards-overview dl > div").filter({ hasText: "Revisões disponíveis" }).locator("dd");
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

// #115 · Painel minimalista: contagem prévia igual à fila inicial efetiva, meta da Jornada sem inflação e layout.
const journeyKey = `avanca.study-journey.v1:${encodeURIComponent(learner.userId)}:${certification}`;
// Registros sintéticos coerentes com os intervalos do motor: os `due` primeiros vencidos há uma hora (estágio 0, 1 dia)
// e os `future` seguintes com revisão daqui a cinco dias (estágio 2, 7 dias), todos avaliados antes de hoje.
// Entre 0h e 1h, uma hora atrás seria ontem e a página mostraria a frase de atrasados: o vencimento para na meia-noite local.
async function seedReviews(page, { due = 0, future = 0, goal = null } = {}) {
  await page.addInitScript(({ prefix, keys, due, goal, journeyKey }) => {
    if (sessionStorage.getItem("seeded-115")) return;
    sessionStorage.setItem("seeded-115", "1");
    const now = Date.now(), pastDue = Math.max(now - 3600000, new Date(now).setHours(0, 0, 0, 0));
    keys.forEach((key, index) => localStorage.setItem(`${prefix}.${key}`, JSON.stringify({
      schema: 1, version: 1, stage: index < due ? 0 : 2, rating: "recalled", token: `sintetico-${index}`,
      reviewedAt: index < due ? pastDue - 86400000 : now - 2 * 86400000, dueAt: index < due ? pastDue : now + 5 * 86400000, count: 1,
    })));
    if (goal) localStorage.setItem(journeyKey, JSON.stringify({ schema: 1, contents: {}, lastViewed: null,
      goals: { flashcardsPerDay: goal, contentsPerWeek: null, examsPerWeek: null, examDate: null }, goalsRevision: 1 }));
  }, { prefix, keys: deck.cards.slice(0, due + future).map(flashCardKey), due, goal, journeyKey });
}
const kinds = (page) => page.locator("#flashcard-kinds").evaluate((node) => ({
  new: Number(node.dataset.flashcardNew), due: Number(node.dataset.flashcardDue), practice: Number(node.dataset.flashcardPractice),
}));

test("#115: a contagem prévia de cada tamanho é a fila inicial efetiva, com vencidos e novos separados", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { due: 25 });
  for (const [size, expected] of [["10", { due: 10, new: 0 }], ["20", { due: 20, new: 0 }], ["30", { due: 25, new: 5 }]]) {
    await page.goto(libraryUrl());
    await button(page, "Começar revisão").waitFor();
    await chooseSize(page, size);
    const preview = await kinds(page);
    assert.deepEqual(preview, { ...expected, practice: 0 }, size);
    const total = expected.due + expected.new;
    assert.equal(await page.locator("#flashcard-available").innerText(), `${total} cartões nesta sessão.`);
    assert.equal(await page.locator("#flashcard-kinds").innerText(),
      expected.new ? `${expected.due} revisões e ${expected.new} novos.` : `${expected.due} revisões.`);
    assert.equal(await page.getByLabel("Tamanho da sessão").inputValue(), size);
    await start(page);
    const { queue, practice } = await session(page);
    const seeded = new Set(deck.cards.slice(0, 25).map(flashCardKey));
    assert.equal(queue.length, total, `fila inicial de ${size}`);
    assert.equal(queue.filter((key) => seeded.has(key)).length, expected.due);
    assert.equal(queue.filter((key) => !seeded.has(key)).length, expected.new);
    assert.deepEqual(practice, []);
    await page.evaluate((key) => sessionStorage.removeItem(key), prefix + ".session");
  }
  // Com poucos cartões vencidos, a sessão não promete o tamanho escolhido: 3 vencidos e até 10 novos no Regular.
  const few = await open(t);
  await seedReviews(few.page, { due: 3, future: 40 });
  await few.page.goto(libraryUrl());
  await button(few.page, "Começar revisão").waitFor();
  assert.deepEqual(await kinds(few.page), { due: 3, new: 10, practice: 0 });
  assert.equal(await few.page.locator("#flashcard-available").innerText(), "13 cartões nesta sessão.");
});

test("#350: a previsão e a fila respeitam os ritmos e tamanhos com 274 cartões e uma revisão atrasada", async (t) => {
  const { page } = await open(t);
  const catalog = deck.cards.filter((card) => card.certification === certification).slice(0, 274);
  await page.route((url) => url.pathname === release + "data/aws-flashcards/deck.json",
    (route) => route.fulfill({ json: { ...deck, cards: catalog } }));
  const [overdue] = catalog;
  const overdueKey = flashCardKey(overdue);
  const catalogKeys = new Set(catalog.map(flashCardKey));
  assert.equal(catalog.length, 274);
  await seedStates(page, [[overdue, "late"]]);
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  const overview = page.locator(".flashcards-overview");
  assert.equal(await overview.isVisible(), true);
  assert.deepEqual(await dlValues(overview), {
    "Cartões no catálogo": "274", "Nunca avaliados": "273", "Revisões disponíveis": "1", "Revisões futuras": "0",
  });
  const paceControl = page.getByRole("combobox", { name: "Ritmo de estudo" });
  const sizeControl = page.getByLabel("Tamanho da sessão", { exact: true });
  assert.equal(await paceControl.inputValue(), "regular");
  assert.equal(await sizeControl.inputValue(), "20");
  assert.deepEqual(await sizeControl.locator("option").evaluateAll((options) => options.map((option) => Number(option.value))), [10, 20, 30, 50]);

  for (const [pace, size, total] of [
    ["regular", "20", 11], ["light", "20", 6], ["intensive", "20", 20], ["intensive", "50", 31], ["free", "50", 50],
  ]) {
    const label = pace + " / " + size;
    if (pace === "light") {
      await button(page, "Começar revisão").focus();
      await page.keyboard.press("Shift+Tab");
      assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-size-toggle");
      await page.keyboard.press("Shift+Tab");
      assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-pace");
    }
    await choosePace(page, pace);
    if (pace === "light") assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-pace");
    await chooseSize(page, size);
    assert.equal(await paceControl.inputValue(), pace, label);
    assert.equal(await sizeControl.inputValue(), size, label);
    assert.match(await page.locator("#flashcard-size-toggle").innerText(), new RegExp(size + " cartões", "u"));
    assert.equal(await page.locator("#flashcard-available").innerText(), total + " cartões nesta sessão.", label);
    const note = await page.locator("#flashcard-offer #flashcard-pace-note").innerText();
    if (total < Number(size)) {
      assert.match(note, new RegExp(`Até ${size} cartões.*ritmo .*revisões disponíveis e até ${total - 1} novos.*Livre`), label);
    } else assert.doesNotMatch(note, /Para mais/u, label);
    const preview = await kinds(page);
    assert.equal(preview.due + preview.new, total, label);
    assert.equal(preview.practice, 0, label);
    await start(page);
    const { queue, practice } = await session(page);
    assert.equal(queue.length, total, label);
    assert.equal(new Set(queue).size, total, label);
    assert.ok(queue.every((key) => catalogKeys.has(key)), label);
    assert.equal(preview.due, Number(queue.includes(overdueKey)), label);
    assert.deepEqual(practice, [], label);
    if (pace !== "free") {
      assert.equal(queue[0], overdueKey, label);
      await button(page, "Encerrar sessão").click();
      await heading(page, "Sessão encerrada").waitFor();
      await button(page, "Voltar aos Flashcards").click();
    }
  }

  await answerCard(page);
  const running = await session(page);
  const nextQuestion = await prompt(page).innerText();
  assert.deepEqual(running.outcomes, ["recalled"]);
  await page.reload();
  await button(page, "Retomar sessão").waitFor();
  assert.match(await page.locator(".flashcards-resume").innerText(), /Fila inicial de 50 cartões · 49 cartões restantes/u);
  assert.equal(await page.locator("#flashcard-setup").isVisible(), false);
  await page.locator("#flashcard-next-toggle").press("Enter");
  assert.equal(await paceControl.inputValue(), "regular");
  assert.equal(await sizeControl.inputValue(), "20");
  await choosePace(page, "light");
  await chooseSize(page, "10");
  assert.equal(await page.locator('[data-flashcard-action="start"]').count(), 0);
  assert.deepEqual(await session(page), running, "ajustes para a próxima sessão não substituem a fila pausada");
  await button(page, "Retomar sessão").press("Enter");
  await prompt(page).waitFor();
  assert.equal(await prompt(page).innerText(), nextQuestion);
  assert.deepEqual(await session(page), running, "a fila de 50 e a avaliação anterior sobrevivem à recarga");
});

test("#357: a escolha de 50 explica o teto e Livre abre todo o catálogo sem filtros antigos", async (t) => {
  const { page } = await open(t, { width: 390, height: 844, touch: true });
  await page.goto(libraryUrl());
  await chooseSize(page, "50");
  const note = page.locator("#flashcard-pace-note");
  const back = button(page, "Voltar à revisão diária");
  const explore = button(page, "Explorar todos os cartões · Livre");
  const pace = page.locator("#flashcard-pace");
  for (const [value, name, limit] of [["light", "Leve", 5], ["intensive", "Intensivo", 30], ["regular", "Regular", 10]]) {
    await choosePace(page, value);
    assert.match(await note.innerText(), new RegExp(`Até 50 cartões.*ritmo ${name}.*até ${limit} novos.*Livre`));
    assert.deepEqual(await kinds(page), { due: 0, new: limit, practice: 0 });
  }
  await explore.tap();
  await page.getByRole("searchbox").fill("SQS");
  await back.press("Enter");
  assert.equal(await pace.inputValue(), "regular");
  for (const modeName of ["Estudar por domínio", "Estudar por categoria", "Revisar minhas dificuldades"]) {
    await mode(page, modeName).click();
    assert.equal(await page.locator("#flashcard-setup-heading:focus").innerText(), modeName);
    assert.ok(await back.isVisible());
    if (modeName === "Estudar por domínio") await page.locator("#flashcard-domain").selectOption("2");
    await back.tap();
    assert.equal(await pace.inputValue(), "regular");
  }
  await explore.tap();
  assert.equal(await pace.inputValue(), "free");
  assert.equal(await page.getByRole("searchbox").inputValue(), "");
  assert.equal(await page.locator("#flashcard-domain").inputValue(), "");
  assert.deepEqual(await kinds(page), { due: 0, new: 50, practice: 0 });
  assert.equal(await session(page), null);
  await start(page);
  assert.equal((await session(page)).queue.length, 50);
});

test("#357: 50 vagas e apenas dez cartões novos não atribuem a falta de cartões ao ritmo", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { future: deck.cards.length - 10 });
  await page.goto(libraryUrl());
  await chooseSize(page, "50");
  assert.deepEqual(await kinds(page), { due: 0, new: 10, practice: 0 });
  assert.doesNotMatch(await page.locator("#flashcard-pace-note").innerText(), /Para mais/u);
  await start(page);
  assert.equal((await session(page)).queue.length, 10);
});

test("#350: uma agenda local ilegível permite prática sem inventar revisões nem progresso da meta", async (t) => {
  const { page } = await open(t);
  const [overdue, reviewedToday] = deck.cards;
  const overdueKey = flashCardKey(overdue), reviewedTodayKey = flashCardKey(reviewedToday);
  await page.clock.setFixedTime(new Date("2026-12-23T12:00:00Z"));
  await seedReviews(page, { goal: 3 });
  await page.addInitScript(({ storagePrefix, overdueKey, reviewedTodayKey, day }) => {
    if (sessionStorage.getItem("seeded-agenda-ilegivel")) return;
    sessionStorage.setItem("seeded-agenda-ilegivel", "1");
    const now = Date.now(), today = new Date(now).setHours(0, 0, 0, 0);
    const records = [[overdueKey, now - day - 3600000], [reviewedTodayKey, today]];
    for (const [key, reviewedAt] of records) {
      localStorage.setItem(storagePrefix + "." + key, JSON.stringify({
        schema: 1, version: Number(key.split(".v").at(-1)), rating: "recalled", stage: 0, count: 1,
        reviewedAt, dueAt: reviewedAt + day, token: "agenda-ilegivel-" + reviewedAt,
      }));
    }
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (this === localStorage && key.startsWith(storagePrefix + ".")) throw new Error("Falha de leitura simulada");
      return getItem.call(this, key);
    };
  }, { storagePrefix: prefix, overdueKey, reviewedTodayKey, day });
  await page.goto(libraryUrl());
  const overview = page.locator(".flashcards-overview");
  await overview.getByText(/A agenda deste navegador está indisponível/u).waitFor();
  const total = deck.cards.filter((card) => card.certification === certification).length;
  assert.deepEqual(await dlValues(overview), { "Cartões no catálogo": String(total) });

  const goal = page.locator(".flashcards-goal");
  await goal.filter({ hasText: "3 cartões" }).waitFor();
  const unavailableGoal = await goal.innerText();
  assert.match(unavailableGoal, /depende da leitura da agenda/u);
  assert.doesNotMatch(unavailableGoal, /\b\d+\s+de\s+3\b/u);
  assert.equal(await goal.getAttribute("data-flashcard-today"), null);
  const preview = await kinds(page);
  assert.deepEqual({ due: preview.due, new: preview.new }, { due: 0, new: 0 });
  assert.ok(preview.practice > 1 && preview.practice <= 20);
  assert.match(await page.locator("#flashcard-pace-note").innerText(), /depende da leitura da agenda/u);
  assert.equal(await button(page, "Começar revisão").count(), 0);
  const stored = await reviewRecords(page);
  assert.equal(stored.length, 2, "há um cartão vencido e outro avaliado hoje no armazenamento");
  await button(page, "Começar prática").click();
  await prompt(page).waitFor();
  const { queue, practice } = await session(page);
  assert.equal(queue.length, preview.practice);
  assert.deepEqual(practice, queue);
  await answerCard(page);
  assert.deepEqual((await session(page)).outcomes, ["recalled"]);
  await button(page, "Encerrar sessão").click();
  await heading(page, "Sessão encerrada").waitFor();
  await page.getByText(/1 cartão com primeira avaliação · 0 revisões programadas/u).waitFor();
  await page.getByText(/^1 cartão em prática/u).waitFor();
  const forecast = page.getByRole("region", { name: "Próximos 14 dias" });
  assert.match(await forecast.innerText(), /agenda deste navegador.*indisponível/iu);
  assert.doesNotMatch(await forecast.innerText(), /Ainda não há revisões agendadas/u);
  assert.equal(await forecast.getByRole("list", { name: "Revisões por dia" }).count(), 0);
  assert.equal(await page.locator(".flashcards-agenda time, .flashcards-forecast time").count(), 0);
  assert.deepEqual(await reviewRecords(page), stored);

  await button(page, "Voltar aos Flashcards").click();
  assert.deepEqual(await kinds(page), { due: 0, new: 0, practice: preview.practice });
  await page.reload();
  await button(page, "Começar revisão").waitFor();
  assert.deepEqual(await dlValues(overview), {
    "Cartões no catálogo": String(total), "Nunca avaliados": String(total - 2), "Revisões disponíveis": "1", "Revisões futuras": "1",
  });
  assert.equal(await goal.innerText(), "Meta de hoje em Minha jornada: 1 de 3 cartões.");
  assert.deepEqual(await kinds(page), { due: 1, new: 10, practice: 0 });
  await start(page);
  const restored = await session(page);
  assert.equal(restored.queue[0], overdueKey);
  assert.equal(restored.queue.includes(reviewedTodayKey), false);
  assert.deepEqual(await reviewRecords(page), stored);
});

test("#350: previsão com uma revisão preserva o catálogo, e continuar exige novo início", async (t) => {
  const { page } = await open(t, { width: 390, height: 844, colorScheme: "dark", touch: true });
  const existing = deck.cards[5];
  await seedStates(page, [[existing, "later"]]);
  await page.goto(libraryUrl());
  await choosePace(page, "free");
  const query = page.getByRole("searchbox", { name: "Buscar cartões" });
  await query.fill(existing.question);
  assert.deepEqual(await kinds(page), { due: 0, new: 0, practice: 1 });
  await button(page, "Começar prática").tap();
  await prompt(page).waitFor();
  await answerCard(page);
  await heading(page, "Sessão concluída").waitFor();
  assert.equal(await session(page), null);
  const forecast = page.getByRole("region", { name: "Próximos 14 dias" });
  const rows = await forecast.getByRole("list", { name: "Revisões por dia" }).getByRole("listitem").allInnerTexts();
  assert.equal(rows.length, 1);
  assert.match(rows[0], /: 1 cartão$/u);
  assert.equal(await forecast.locator("[data-flashcard-forecast-scope]").innerText(), "Cartões novos ficam fora desta previsão.");
  const continueStudy = button(page, "Continuar estudando");
  assert.equal(await continueStudy.isVisible(), true);
  assert.equal(await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).count(), 0);
  await capture("350-resumo-390-escuro", page, forecast);
  await continueStudy.tap();
  const homeTitle = heading(page, "Flashcards AWS");
  await homeTitle.waitFor();
  assert.ok(await homeTitle.evaluate((node) => node === document.activeElement));
  assert.equal(await prompt(page).count(), 0, "continuar volta à escolha da sessão sem iniciar outra");
  assert.equal(await session(page), null);
  const totals = await dlValues(page.locator(".flashcards-overview"));
  assert.equal(totals["Nunca avaliados"], String(deck.cards.filter((card) => card.certification === certification).length - 1));
  assert.equal(totals["Revisões futuras"], "1");
  await choosePace(page, "regular");
  assert.deepEqual(await kinds(page), { due: 0, new: 10, practice: 0 });
  assert.equal((await reviewRecords(page)).length, 1);
});

test("#115: prática antecipada e reaprendizagem não contam como novos nem inflam a meta diária da Jornada", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { future: deck.cards.length - 2, goal: 3 });
  await page.goto(libraryUrl());
  const goal = page.locator(".flashcards-goal");
  await goal.waitFor();
  assert.equal(await goal.innerText(), "Meta de hoje em Minha jornada: 0 de 3 cartões.");
  assert.deepEqual(await kinds(page), { due: 0, new: 2, practice: 0 });
  // Uma passagem com Não lembrei e a reapresentação de reaprendizagem contam um cartão hoje, não dois.
  await start(page);
  await answerCard(page, "Não lembrei");
  await answerCard(page, "Lembrei");
  for (let guard = 0; guard < 4 && await prompt(page).count(); guard++) await answerCard(page, "Lembrei");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await button(page, "Continuar estudando").click();
  await goal.waitFor();
  assert.equal(await goal.innerText(), "Meta de hoje em Minha jornada: 2 de 3 cartões.");
  // Estudo livre: cartões ainda não vencidos entram como prática e não mudam a meta nem a contagem de novos.
  await mode(page, "Explorar todos os cartões").click();
  await page.getByLabel("Buscar cartões", { exact: true }).fill(deck.cards[5].question);
  await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
  assert.deepEqual(await kinds(page), { due: 0, new: 0, practice: 1 });
  assert.equal(await page.locator("#flashcard-kinds").innerText(), "1 em prática. Cartões em prática não alteram a agenda.");
  await start(page);
  await answerCard(page, "Lembrei");
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  await button(page, "Continuar estudando").click();
  assert.equal(await goal.innerText(), "Meta de hoje em Minha jornada: 2 de 3 cartões.");
});

test("#115: sem meta, a Jornada é oferecida; em dia, a ação principal fica indisponível e os estados não se misturam", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { future: deck.cards.length });
  await page.goto(libraryUrl());
  await page.locator("#flashcard-available").getByText("Você está em dia com as revisões programadas. Sem cartões novos para esta sessão.").waitFor();
  assert.equal(await button(page, "Começar revisão").isDisabled(), true);
  assert.equal(await page.locator("#flashcard-kinds").count(), 0);
  assert.doesNotMatch(await page.locator("#flashcard-offer").innerText(), /Para mais/u);
  assert.match(await page.locator(".flashcards-goal").innerText(), /^Sem meta diária de Flashcards\. Definir em Minha jornada$/);
  assert.match(await page.locator(".flashcards-next").innerText(), /Próxima a partir de/);
  await page.locator(".flashcards-goal").getByRole("button", { name: "Definir em Minha jornada" }).click();
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
});

test("#115: uma ação principal e blocos sob demanda de 1440 a 320 px com texto a 200%, por teclado e toque", async (t) => {
  const profiles = [[1440, 1000], [390, 844], [320, 844]].flatMap(([width, height]) =>
    ["light", "dark"].flatMap((colorScheme) => [1, 2].map((zoom) => ({ width, height, colorScheme, zoom, touch: width === 390 }))));
  for (const view of profiles) {
    const { page, context } = await open(t, view);
    await page.goto(libraryUrl());
    const startButton = button(page, "Começar revisão");
    await startButton.waitFor();
    const label = `${view.width} ${view.colorScheme} ${100 * view.zoom}%`;
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), `${16 * view.zoom}px`, label);
    assert.equal(await page.locator("html").getAttribute("data-theme"), view.colorScheme, label);
    assert.match(await page.locator("#flashcard-setup").ariaSnapshot(), /combobox "Ritmo de estudo"/u, label);
    assert.match(await page.locator(".flashcards-overview").ariaSnapshot(), /Revisões futuras/u, label);
    assert.equal(await page.locator("main .button.primary:visible").count(), 1, label);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label}: rolagem horizontal`);
    // Palavras partidas no painel (a quebra depois de um hífen da palavra é permitida).
    const split = await page.locator("#flashcard-setup, .flashcards-next, .flashcards-overview").evaluateAll((roots) => roots.flatMap((root) => {
      const words = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.parentElement.checkVisibility()) continue;
        for (const match of node.data.matchAll(/[^\s-]+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          if (new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size > 1) words.push(match[0]);
        }
      }
      return words;
    }));
    assert.deepEqual(split, [], `${label}: palavras partidas`);
    const size = page.locator(".flashcards-size");
    if (view.touch) {
      await page.locator(".flashcards-modes summary").tap();
      assert.equal(await page.locator(".flashcards-modes").evaluate((node) => node.open), true);
      await size.locator("summary").tap();
    } else {
      await size.locator("summary").focus();
      await page.keyboard.press("Enter");
    }
    assert.equal(await size.evaluate((node) => node.open), true, label);
    assert.match(await size.ariaSnapshot(), /combobox "Tamanho da sessão"/u, label);
    await page.getByLabel("Tamanho da sessão").focus();
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "none", `${label}: foco visível`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label}: rolagem com o bloco aberto`);
    await context.close();
  }
});

test("#115: uma atualização automática do painel mantém abertos os blocos que o aluno abriu", async (t) => {
  const { page } = await open(t);
  await page.clock.install();
  await page.addInitScript(({ prefix, key }) => {
    const now = Date.now();
    localStorage.setItem(`${prefix}.${key}`, JSON.stringify({
      schema: 1, version: 1, stage: -1, rating: "missed", token: "lapso-sintetico-115",
      reviewedAt: now - 590000, dueAt: now + 10000, count: 1,
    }));
  }, { prefix, key: flashCardKey(deck.cards[0]) });
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  assert.deepEqual(await kinds(page), { due: 0, new: 10, practice: 0 });
  for (const block of [".flashcards-size", ".flashcards-modes"]) await disclose(page, block);
  await page.clock.fastForward(16000);
  await page.locator("#flashcard-kinds").getByText("1 revisão e 10 novos.").waitFor();
  for (const block of [".flashcards-size", ".flashcards-modes"])
    assert.equal(await page.locator(block).evaluate((node) => node.open), true, block);
});

// Corretivos dos pareceres da Codex OP 1 e OP 5 sobre o PR #137 (QA-115-01, 03, 04 e 05).
async function seedDueSoon(page) {
  await page.addInitScript(({ prefix, key }) => {
    if (sessionStorage.getItem("seeded-due-soon")) return;
    sessionStorage.setItem("seeded-due-soon", "1");
    const now = Date.now();
    localStorage.setItem(`${prefix}.${key}`, JSON.stringify({
      schema: 1, version: 1, stage: -1, rating: "missed", token: "lapso-qa-115", reviewedAt: now - 590000, dueAt: now + 10000, count: 1,
    }));
  }, { prefix, key: flashCardKey(deck.cards[0]) });
}

test("QA-115-01: um vencimento entre a oferta e o clique atualiza a oferta antes de iniciar outra composição", async (t) => {
  const { page } = await open(t);
  await page.clock.install();
  await seedDueSoon(page);
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  assert.deepEqual(await kinds(page), { due: 0, new: 10, practice: 0 });
  // Sem nova renderização: o cartão vence entre a oferta exibida e o clique.
  await page.clock.fastForward(11000);
  await button(page, "Começar revisão").click();
  await page.locator("#flashcard-available").getByText("A sessão mudou desde a última atualização. 11 cartões nesta sessão.").waitFor();
  assert.equal(await session(page), null, "a sessão não começa com uma composição diferente da exibida");
  assert.deepEqual(await kinds(page), { due: 1, new: 10, practice: 0 });
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.flashcardAction), "start");
  // Com a nova oferta à vista, o mesmo botão inicia exatamente a fila exibida, com o vencido na frente.
  await start(page);
  const { queue } = await session(page);
  assert.equal(queue.length, 11);
  assert.equal(queue[0], flashCardKey(deck.cards[0]));
});

test("QA-115-04: uma fila só de prática oferece Começar prática; a revisão diária mantém Começar revisão", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { future: deck.cards.length });
  await page.goto(libraryUrl());
  await page.locator("#flashcard-available").getByText("Você está em dia com as revisões programadas. Sem cartões novos para esta sessão.").waitFor();
  await mode(page, "Explorar todos os cartões").click();
  await page.getByLabel("Buscar cartões", { exact: true }).fill(deck.cards[5].question);
  await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
  assert.deepEqual(await kinds(page), { due: 0, new: 0, practice: 1 });
  assert.equal(await button(page, "Começar revisão").count(), 0);
  assert.equal(await page.locator("main .button.primary:visible").count(), 1);
  await button(page, "Começar prática").press("Enter");
  await heading(page, "Sessão de Flashcards").waitFor();
  assert.deepEqual((await session(page)).practice, [flashCardKey(deck.cards[5])]);
});

test("QA-115-05: a atualização automática mantém o foco de teclado no controle do painel", async (t) => {
  const { page } = await open(t, { width: 320, height: 844, colorScheme: "dark", zoom: 2 });
  await page.clock.install();
  await seedDueSoon(page);
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  for (const id of ["flashcard-modes-toggle", "flashcard-size-toggle"]) {
    await page.locator(`#${id}`).focus();
    if (!(await page.locator(`#${id}`).evaluate((node) => node.parentElement.open))) await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id), id);
  }
  await page.clock.fastForward(16000);
  await page.locator("#flashcard-kinds").getByText("1 revisão e 10 novos.").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), "flashcard-size-toggle", "o foco continua no controle, não em BODY");
  assert.equal(await page.locator(".flashcards-size").evaluate((node) => node.open), true);
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "flashcard-size", "Tab segue a ordem do bloco aberto");
});

test("QA-115-03: a meta muda na linha do painel quando outra aba altera Minha jornada", async (t) => {
  const { page, context } = await open(t);
  await seedReviews(page, { future: deck.cards.length - 2, goal: 7 });
  await page.goto(libraryUrl());
  const goal = page.locator(".flashcards-goal");
  await goal.getByText("Meta de hoje em Minha jornada: 0 de 7 cartões.").waitFor();
  const other = await context.newPage();
  await other.goto(libraryUrl());
  await other.locator(".flashcards-goal").waitFor();
  await other.evaluate((key) => {
    const record = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...record, goals: { ...record.goals, flashcardsPerDay: 9 }, goalsRevision: record.goalsRevision + 1 }));
  }, journeyKey);
  await goal.getByText("Meta de hoje em Minha jornada: 0 de 9 cartões.").waitFor();
});

test("#118: títulos de serviços ficam inteiros e Sustentabilidade só é hifenizada na apresentação, a 320 px e texto a 200%", async (t) => {
  const ids = ["svc-comprehend-sentimento-do-texto", "svc-codepipeline-ordenacao-de-etapas",
    "svc-workspaces-applications-transmissao-de-app", "recall-pilar-consumo-recursos"];
  const cards = ids.map((id) => deck.cards.find((card) => card.id === id));
  assert.ok(cards.every(Boolean));
  for (const colorScheme of ["light", "dark"]) {
    const { page } = await open(t, { width: 320, height: 844, zoom: 2, colorScheme });
    const queue = cards.map(flashCardKey);
    const stored = { schema: 1, id: "sessao-titulos", queue, outcomes: [], focus: true, finished: false };
    await page.addInitScript(({ prefix, stored }) => sessionStorage.setItem(prefix + ".session", JSON.stringify(stored)), { prefix, stored });
    await page.goto(libraryUrl());
    await button(page, "Retomar sessão").press("Enter");
    for (const card of cards) {
      await reveal(page).press("Enter");
      const title = page.locator("[data-flashcard-answer] h3");
      await title.waitFor();
      const measured = await title.evaluate((node) => {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), range = new Range(), broken = [];
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          for (const match of text.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
            range.setStart(text, match.index);
            range.setEnd(text, match.index + match[0].length);
            if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) broken.push(match[0]);
          }
        }
        const style = getComputedStyle(node), term = node.querySelector(".flashcard-hyphenate");
        return { broken, text: node.textContent, font: style.fontSize, hyphens: style.hyphens, term: term && { text: term.textContent, hyphens: getComputedStyle(term).hyphens },
          page: document.documentElement.scrollWidth };
      });
      assert.equal(measured.text, card.answer, "o texto canônico não ganha caracteres");
      assert.equal(measured.font, "31.68px"); // min(42 px, 0,66 rem + 3,3 vw) com raiz de 32 px a 320 px (#118)
      assert.equal(measured.page, 320);
      assert.equal(measured.hyphens, "manual", "o título em si nunca hifeniza: " + card.id);
      if (card.id === "recall-pilar-consumo-recursos") assert.deepEqual(measured.term, { text: "Sustentabilidade", hyphens: "auto" });
      else {
        assert.equal(measured.term, null);
        assert.deepEqual(measured.broken, [], card.id + " em " + colorScheme);
      }
      await controls(page).first().waitFor();
      await page.locator('[data-flashcard-rating="recalled"]').click();
    }
  }
});

// #119 · Previsão de 14 dias no resumo: leitura da agenda gravada, sem gravar nada e sem avaliações fictícias.
// P2-271-1: uma linha por dia com revisão (e os disponíveis agora à parte), os dias vazios resumidos numa linha e a ação
// principal perto. Com os 14 dias listados, "Voltar aos Flashcards" ficava a 960 px numa tela de 900 px, e a previsão
// tinha 4,7 telas a 320 px com texto a 200%; o limite abaixo só barra a volta da lista longa.
for (const [name, viewport] of [["1440 px", { height: 900 }], ["320 px com texto a 200%", { width: 320, height: 640, zoom: 2 }]]) {
  test(`#119: o resumo mostra a previsão de 14 dias da agenda do navegador sem alterá-la (${name})`, async (t) => {
    const { page } = await open(t, viewport);
    await seedReviews(page, { due: 3, future: 4 });
    await page.goto(libraryUrl());
    await button(page, "Começar revisão").waitFor();
    await start(page);
    await answerCard(page);
    await button(page, "Encerrar sessão").click();
    await heading(page, "Sessão encerrada").waitFor();
    const forecast = page.locator(".flashcards-forecast");
    await forecast.getByRole("heading", { name: "Próximos 14 dias", level: 2 }).waitFor();
    const rows = await forecast.getByRole("list", { name: "Revisões por dia" }).getByRole("listitem").allInnerTexts();
    // Duas revisões seguem vencidas; a avaliada foi para a data do agendador (3 dias) e as quatro semeadas para 5 dias.
    assert.equal(rows[0], "Disponíveis agora: 2 cartões");
    assert.deepEqual(rows.map((row) => row.replace(/^.*: /, "")), ["2 cartões", "1 cartão", "4 cartões"]);
    assert.equal(await forecast.locator("li time[datetime]").count(), 2);
    assert.equal(await forecast.locator("[data-flashcard-forecast-empty]").innerText(), "Nenhuma revisão nos outros 12 dias.");
    // Fonte e horário já estão na agenda da sessão, logo acima: a previsão não os repete.
    await page.locator(".flashcards-agenda").getByRole("heading", { name: "Agenda neste navegador", level: 2 }).waitFor();
    assert.equal(await forecast.locator("[data-flashcard-forecast-note]").innerText(), "Cartões novos ficam fora desta previsão. As avaliações podem mudar as datas.");
    assert.equal(await forecast.locator('[role="status"]').count(), 0);
    assert.deepEqual(await forecast.evaluate(brokenWords), []);
    // A grade das avaliações do resumo também não parte «Não lembrei» nem «Lembrei» com texto a 200%.
    assert.deepEqual(await page.locator(".flashcards-summary").evaluate(brokenWords), []);
    const layout = await page.evaluate(() => {
      const bottom = (selector) => document.querySelector(selector).getBoundingClientRect().bottom + scrollY;
      return { home: bottom("#flashcard-summary-home"), forecast: document.querySelector(".flashcards-forecast").offsetHeight, screen: innerHeight };
    });
    if (!viewport.zoom) assert.ok(layout.home <= layout.screen, `"Voltar aos Flashcards" visível sem rolar: ${layout.home} px`);
    else assert.ok(layout.forecast <= 1.5 * layout.screen, `previsão em cerca de uma tela: ${layout.forecast} px`);
    const stored = await reviewRecords(page);
    assert.equal(stored.length, 7, "só os 7 registros semeados: cartões novos sem registro não entram na previsão");
    await page.reload();
    await button(page, /^Começar (revisão|prática)$/).waitFor();
    assert.deepEqual(await reviewRecords(page), stored);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  });
}

// #119 (P3): sem avaliação na sessão não há agenda da sessão, e a previsão diz a fonte e o horário. Cada linha concorda
// com o próprio número, inclusive no singular; o que vence depois da janela fica numa linha à parte.
test("#119: sem a agenda da sessão, a previsão diz a fonte e o horário e concorda no singular", async (t) => {
  const { page } = await open(t, { width: 390, height: 844, zoom: 2 });
  const seeded = deck.cards.slice(0, 3);
  await page.addInitScript(({ prefix, keys, versions }) => {
    if (sessionStorage.getItem("seeded-119")) return;
    sessionStorage.setItem("seeded-119", "1");
    const now = Date.now(), hour = 3600000, dayMs = 24 * hour;
    // Vencido há 1 hora (estágio 0, 1 dia), em 5 dias (estágio 2, 7 dias) e em 20 dias (estágio 4, 30 dias).
    [[now - 25 * hour, 0, now - hour], [now - 2 * dayMs, 2, now + 5 * dayMs], [now - 10 * dayMs, 4, now + 20 * dayMs]]
      .forEach(([reviewedAt, stage, dueAt], index) => localStorage.setItem(`${prefix}.${keys[index]}`, JSON.stringify({
        schema: 1, version: versions[index], stage, rating: "recalled", token: `sintetico-119-${index}`, reviewedAt, dueAt, count: 1,
      })));
  }, { prefix, keys: seeded.map(flashCardKey), versions: seeded.map(({ version }) => version) });
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  await start(page);
  await button(page, "Encerrar sessão").click();
  await heading(page, "Sessão encerrada").waitFor();
  assert.equal(await page.locator(".flashcards-agenda").count(), 0);
  const forecast = page.locator(".flashcards-forecast");
  const rows = await forecast.getByRole("list", { name: "Revisões por dia" }).getByRole("listitem").allInnerTexts();
  assert.equal(rows.length, 3);
  assert.equal(rows[0], "Disponível agora: 1 cartão");
  assert.match(rows[1], /^\S+, \d+ de \S+: 1 cartão$/);
  assert.equal(rows[2], "Depois dos 14 dias: 1 cartão");
  assert.equal(await forecast.locator("[data-flashcard-forecast-empty]").innerText(), "Nenhuma revisão nos outros 13 dias.");
  assert.equal(await forecast.locator("[data-flashcard-forecast-note]").innerText(),
    "Cartões novos ficam fora desta previsão. As avaliações podem mudar as datas. Fonte: agenda neste navegador, no horário deste dispositivo.");
  assert.doesNotMatch(await page.locator(".flash-session").innerText(), /\b1 (disponíveis|cartões)\b/);
  assert.deepEqual(await forecast.evaluate(brokenWords), []);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
});

// #119 · Reentradas sem dupla contagem: a reapresentação é prática, aparece à parte no resumo e não muda a agenda; a
// previsão conta cada cartão revisado uma vez, na data gravada pela primeira avaliação.
test("#119: a reapresentação fica à parte no resumo e não muda nem duplica a previsão", async (t) => {
  const { page } = await open(t);
  await seedReviews(page, { due: 1 });
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  await start(page);
  await answerCard(page, "Não lembrei");
  const [[missedKey, missed]] = await reviewRecords(page);
  for (let index = 0; index < 3; index++) await answerCard(page);
  await page.locator('[data-flashcard-relearning="1"][data-flashcard-kind="practice"]').waitFor();
  await answerCard(page);
  await button(page, "Encerrar sessão").click();
  await heading(page, "Sessão encerrada").waitFor();
  assert.match(await page.locator(".flash-session > p").first().innerText(), /^4 cartões com primeira avaliação · 4 revisões programadas · /);
  assert.match(await page.locator("[data-flashcard-relearning-summary]").innerText(), /^1 reapresentação em prática\./);
  assert.deepEqual(Object.fromEntries(await reviewRecords(page))[missedKey], missed, "a reapresentação não muda a agenda");
  const rows = await page.locator(".flashcards-forecast").getByRole("list", { name: "Revisões por dia" }).getByRole("listitem").allInnerTexts();
  assert.equal(rows.reduce((sum, row) => sum + Number(row.match(/: (\d+) cart/)[1]), 0), 4, "4 cartões revisados, cada um uma vez");
});

const priceModels = "f:modelos-de-compra";
function summaryHistory() {
  const model = freshPractice(exam.id);
  const now = Date.now();
  for (const [questionIds, completion] of [[[2], now - 2 * day], [[2, 10], now - day]]) {
    assert.ok(startPractice(model, { mode: "study", questionIds, shuffle: false }, completion - 1000));
    for (const id of questionIds) model.current.answers[id] = wrong(id);
    assert.ok(finishPractice(model, completion));
  }
  return model;
}

test("#120 no resumo direto: questões priorizam o tema, prática não altera agenda e início é explícito", async (t) => {
  const { page, requests } = await open(t, { entry: summaryHistory(), accessToken: tokenFor(learner),
    width: 320, zoom: 2, colorScheme: "dark" });
  const related = deck.cards.filter((card) => card.refs.includes(priceModels));
  assert.ok(related.length > 1);
  await page.addInitScript(({ keys, storagePrefix }) => {
    const now = Date.now();
    for (const [key, version] of keys) if (!localStorage.getItem(storagePrefix + "." + key)) {
      localStorage.setItem(storagePrefix + "." + key, JSON.stringify({ schema: 1, version, stage: 0,
        rating: "recalled", token: "fc10-summary-future", reviewedAt: now - 60_000, dueAt: now - 60_000 + 86_400_000, count: 1 }));
    }
  }, { keys: related.map((card) => [flashCardKey(card), card.version]), storagePrefix: prefix });
  await page.goto(libraryUrl(`${home}/relacionados/${priceModels}`));
  await button(page, "Começar prática").waitFor();
  assert.ok(!requests.some((pathname) => pathname.endsWith("/learning-analytics.js")));
  const before = await reviewRecords(page);
  await start(page);
  assert.ok(!requests.some((pathname) => pathname.endsWith("/learning-analytics.js")));
  await answerCard(page);
  await button(page, "Encerrar sessão").click();
  await heading(page, "Sessão encerrada").waitFor();
  const recommendations = page.getByRole("region", { name: "Temas para reforçar" });
  await recommendations.getByText(/questões dos últimos 30 dias, em todas as modalidades e dificuldades/).waitFor();
  await recommendations.getByText(`${related.length} Flashcards distintos. 0 novos · 0 revisões disponíveis.`).waitFor();
  assert.equal(await page.locator("[data-flashcard-practice-summary]").count(), 1);
  assert.deepEqual(await reviewRecords(page), before);
  assert.equal(await page.locator("html").evaluate((node) => getComputedStyle(node).fontSize), "32px");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const link = recommendations.getByRole("link").first();
  assert.equal(await recommendations.getByRole("link").count(), 1);
  assert.equal(new URL(await link.getAttribute("href"), page.url()).searchParams.get("biblioteca"), `${home}/relacionados/${priceModels}`);
  await link.press("Enter");
  await page.getByRole("heading", { name: "Cartões relacionados", exact: true }).waitFor();
  assert.equal(await prompt(page).count(), 0);
  await button(page, "Começar prática").waitFor();
});

test("#120 no resumo: temas mantêm a prioridade do motor e cartões compartilhados contam uma vez", async (t) => {
  const now = Date.now();
  const entry = freshPractice(exam.id);
  for (const [questionIds, completion] of [[[28, 44], now - 2 * day], [[28, 54], now - day]]) {
    assert.ok(startPractice(entry, { mode: "study", questionIds, shuffle: false }, completion - 1000));
    for (const id of questionIds) entry.current.answers[id] = wrong(id);
    assert.ok(finishPractice(entry, completion));
  }
  const refs = ["s:iam", "f:identidades-e-permissoes"];
  const [shared] = deck.cards.filter((card) => refs.every((key) => card.refs.includes(key)));
  assert.ok(shared);
  const groups = refs.map((key) => deck.cards.filter((card) => card.refs.includes(key)));
  const distinct = new Set(groups.flat().map(({ id }) => id)).size;
  assert.ok(groups[0].length + groups[1].length > distinct);
  const { page } = await open(t, { entry, accessToken: tokenFor(learner) });
  const key = flashCardKey(shared);
  await page.addInitScript(({ key, storagePrefix }) =>
    sessionStorage.setItem(storagePrefix + ".session", JSON.stringify({
      schema: 2, id: "fc10-resumo-compartilhado", focus: false, finished: false, queue: [key],
      outcomes: ["missed"], practice: [key], reentries: [],
    })), { key, storagePrefix: prefix });
  await page.goto(libraryUrl());
  await button(page, "Retomar sessão").click();
  await page.locator('[data-flashcard-relearning="1"][data-flashcard-kind="practice"]').waitFor();
  await answerCard(page);
  await heading(page, "Sessão concluída").waitFor();
  const region = page.getByRole("region", { name: "Temas para reforçar" });
  await region.getByText(`${distinct} Flashcards distintos. ${distinct} novos · 0 revisões disponíveis.`).waitFor();
  const destinations = await region.getByRole("link").evaluateAll((links) =>
    links.map((link) => new URL(link.href).searchParams.get("biblioteca")));
  assert.deepEqual(destinations, refs.map((ref) => `${home}/relacionados/${ref}`));
  assert.match(await page.locator("[data-flashcard-practice-summary]").innerText(), /^1 cartão em prática/);
  assert.match(await page.locator("[data-flashcard-relearning-summary]").innerText(), /^1 reapresentação em prática/);
  assert.deepEqual(await reviewRecords(page), []);
});

// Executado na página: palavras visíveis do bloco que mudam de linha no meio (sem hífen no próprio texto).
// shortcut: não admite quebra por hifenização automática; aceitável porque as palavras medidas são curtas.
function brokenWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = new Range(), broken = [];
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    for (const match of text.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      if (new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map(({ top }) => Math.round(top))).size > 1) broken.push(match[0]);
    }
  }
  return broken;
}

// #119 fase 2 · Estados da agenda por domínio em "Progresso no baralho" e atrasados dentro dos disponíveis. Prazos
// ancorados na meia-noite local: dois à meia-noite de hoje (disponíveis, sem atraso), um uma hora antes (atrasado) e
// um daqui a 5 dias (agendado), em domínios do próprio cartão. O exemplo da Codex OP 5: 3 disponíveis, dos quais
// 1 atrasado, nunca 4. Nada é gravado: as leituras não mudam os registros semeados.
const pickCards = (domain, count) => deck.cards.filter((card) => card.certification === certification && card.domain === domain).slice(0, count);
const defaultStates = () => {
  const [late, today] = pickCards("1", 2), [otherToday] = pickCards("3", 1), [later] = pickCards("4", 1);
  return [[late, "late"], [today, "today"], [otherToday, "today"], [later, "later"]];
};
async function seedStates(page, plan = defaultStates()) {
  const seeded = plan.map(([card, when]) => ({ key: flashCardKey(card), version: card.version, when }));
  await page.addInitScript(({ prefix, seeded }) => {
    if (sessionStorage.getItem("seeded-119-estados")) return;
    sessionStorage.setItem("seeded-119-estados", "1");
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const now = Date.now(), hour = 3600000;
    const dueAt = { late: midnight.getTime() - hour, today: midnight.getTime(), later: now + 5 * 24 * hour };
    seeded.forEach(({ key, version, when }, index) => localStorage.setItem(`${prefix}.${key}`, JSON.stringify({
      schema: 1, version, stage: 0, rating: "recalled", token: `sintetico-119-estado-${index}`,
      reviewedAt: dueAt[when] - 24 * hour, dueAt: dueAt[when], count: 1,
    })));
  }, { prefix, seeded });
}
const expectedDomains = () => deck.domains.map(({ id, name }) => {
  const total = deck.cards.filter((card) => card.certification === certification && card.domain === id).length;
  const counts = { "1": [2, 1, 0], "3": [1, 0, 0], "4": [0, 0, 1] }[id] ?? [0, 0, 0];
  return { id, name, newCards: total - counts[0] - counts[2], due: counts[0], overdue: counts[1], scheduled: counts[2] };
});
const dlValues = (locator) => locator.locator("dl > div").evaluateAll((items) =>
  Object.fromEntries(items.map((item) => [item.querySelector("dt").textContent, item.querySelector("dd").textContent])));

for (const [name, viewport] of [
  ["1440 px, Claro", { height: 900 }],
  ["390 px com texto a 200%, Escuro", { width: 390, height: 844, zoom: 2, colorScheme: "dark" }],
  ["320 px com texto a 200%, Claro", { width: 320, height: 800, zoom: 2 }],
  ["320 px com texto a 200%, Escuro", { width: 320, height: 800, zoom: 2, colorScheme: "dark" }],
]) {
  test(`#119: estados por domínio separam os atrasados dentro dos disponíveis, sem somar (${name})`, async (t) => {
    const { page } = await open(t, viewport);
    await seedStates(page);
    await page.goto(libraryUrl());
    await button(page, "Começar revisão").waitFor();
    const stored = await reviewRecords(page);
    assert.equal(stored.length, 4);
    // Teclado: o bloco recolhido abre pelo resumo focado, sem ponteiro.
    const metricsBlock = page.locator(".flashcards-metrics");
    await page.locator("#flashcard-metrics-toggle").focus();
    await page.keyboard.press("Enter");
    assert.equal(await metricsBlock.evaluate((node) => node.open), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), "flashcard-metrics-toggle");
    const total = deck.cards.filter((card) => card.certification === certification).length;
    assert.deepEqual(await dlValues(page.locator(".flashcards-overview")), {
      "Cartões no catálogo": String(total), "Nunca avaliados": String(total - 4), "Revisões disponíveis": "3", "Revisões futuras": "1",
    });
    assert.deepEqual(await dlValues(metricsBlock), { "Revisados hoje": "0" });
    assert.equal(await metricsBlock.locator("[data-flashcard-states-due]").innerText(),
      "O prazo das revisões disponíveis já chegou. Dos 3 disponíveis, 1 está atrasado: a revisão venceu antes de hoje.");
    assert.match(await metricsBlock.locator("[data-flashcard-states-note]").innerText(),
      /^Estados da agenda de revisão de cada cartão: não medem o quanto você sabe do conteúdo\. Fonte: agenda neste navegador\.$/u);
    const domainList = metricsBlock.getByRole("list", { name: "Por domínio" });
    const lines = await domainList.getByRole("listitem").evaluateAll((items) => items.map((item) => ({
      id: item.dataset.flashcardDomain, name: item.firstElementChild.textContent, text: item.lastElementChild.textContent,
    })));
    // Número e palavra unidos por espaço inseparável: "0" não fica sozinho no fim da linha.
    const counts = ({ newCards, due, overdue, scheduled }) => `${newCards}\u00a0${newCards === 1 ? "novo" : "novos"} · ${due}\u00a0${due === 1 ? "disponível" : "disponíveis"}${
      overdue ? `, dos quais ${overdue}\u00a0${overdue === 1 ? "atrasado" : "atrasados"}` : ""} · ${scheduled}\u00a0${scheduled === 1 ? "agendado" : "agendados"}`;
    assert.deepEqual(lines, expectedDomains().map((domain) => ({ id: domain.id, name: domain.name, text: counts(domain) })));
    assert.equal(expectedDomains().reduce((sum, { newCards, due, scheduled }) => sum + newCards + due + scheduled, 0), total);
    assert.doesNotMatch(await metricsBlock.innerText(), /\b4 disponíveis\b|\b4 revisões\b/u, "atrasado não é somado aos disponíveis");
    assert.equal(await metricsBlock.locator('[role="status"]').count(), 0, "sem sincronização não há agenda a carregar");
    assert.deepEqual(await metricsBlock.evaluate(brokenWords), []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    for (const [part, target] of [["totais", "#flashcard-metrics-toggle"], ["dominios", "#flashcard-domains-title"]]) {
      await page.locator(target).evaluate((node) => node.scrollIntoView({ block: "start" }));
      await capture(`119-estados-${part}-${name.replace(/[^\w]+/gu, "-")}`, page);
    }

    // Previsão: a linha de "Disponíveis agora" continua com os 3; o atraso vem numa frase à parte e as linhas somam 4.
    await start(page);
    await button(page, "Encerrar sessão").click();
    await heading(page, "Sessão encerrada").waitFor();
    const forecast = page.locator(".flashcards-forecast");
    const rows = await forecast.getByRole("list", { name: "Revisões por dia" }).getByRole("listitem").allInnerTexts();
    assert.equal(rows[0], "Disponíveis agora: 3 cartões");
    assert.equal(rows.reduce((sum, row) => sum + Number(row.match(/: (\d+) cart/u)[1]), 0), 4);
    assert.equal(await forecast.locator("[data-flashcard-forecast-overdue]").innerText(),
      "Dos 3 disponíveis, 1 está atrasado: a revisão venceu antes de hoje.");
    assert.equal(await forecast.locator("li time[datetime]").count(), 1, "o agendado aparece no dia dele no calendário");
    assert.equal(await forecast.locator("[data-flashcard-forecast-empty]").innerText(), "Nenhuma revisão nos outros 13 dias.");
    assert.deepEqual(await forecast.evaluate(brokenWords), []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    // Captura da tela, não do elemento: o recorte de um bloco mais alto que a tela sai em branco com o texto ampliado.
    await forecast.evaluate((node) => node.scrollIntoView({ block: "start" }));
    await capture(`119-previsao-${name.replace(/[^\w]+/gu, "-")}`, page);
    assert.deepEqual(await reviewRecords(page), stored, "ler os estados e a previsão não grava nada");
  });
}

// #119 · P3 das revisões do #312: as frases de atraso concordam quando há um só disponível, quando todos estão atrasados e
// quando mais de um está atrasado entre outros disponíveis, no bloco e na previsão; a linha do domínio diz o mesmo.
for (const [name, plan, sentence, lineEnd] of [
  ["um só disponível, atrasado", () => [[pickCards("2", 1)[0], "late"]],
    "O único cartão disponível está atrasado: a revisão venceu antes de hoje.", ["2", "1\u00a0disponível, atrasado"]],
  ["todos atrasados", () => pickCards("1", 2).map((card) => [card, "late"]),
    "Os 2 disponíveis estão atrasados: as revisões venceram antes de hoje.", ["1", "2\u00a0disponíveis, todos atrasados"]],
  ["2 atrasados entre 3", () => [...pickCards("1", 2).map((card) => [card, "late"]), [pickCards("1", 3)[2], "today"]],
    "Dos 3 disponíveis, 2 estão atrasados: as revisões venceram antes de hoje.", ["1", "3\u00a0disponíveis, dos quais 2\u00a0atrasados"]],
]) {
  test(`#119: a frase de atraso concorda com os disponíveis (${name})`, async (t) => {
    const { page } = await open(t, { width: 320, height: 800, zoom: 2 });
    await seedStates(page, plan());
    await page.goto(libraryUrl());
    await button(page, "Começar revisão").waitFor();
    await disclose(page, ".flashcards-metrics");
    const metricsBlock = page.locator(".flashcards-metrics");
    assert.equal(await metricsBlock.locator("[data-flashcard-states-due]").innerText(),
      `O prazo das revisões disponíveis já chegou. ${sentence}`);
    const [domain, counts] = lineEnd;
    assert.ok((await metricsBlock.locator(`[data-flashcard-domain="${domain}"]`).innerText()).includes(` · ${counts} · `));
    assert.equal(await metricsBlock.getByRole("list", { name: "Por domínio" }).getAttribute("role"), "list");
    assert.deepEqual(await metricsBlock.evaluate(brokenWords), []);
    await start(page);
    await button(page, "Encerrar sessão").click();
    await heading(page, "Sessão encerrada").waitFor();
    assert.equal(await page.locator(".flashcards-forecast [data-flashcard-forecast-overdue]").innerText(), sentence);
  });
}

// #119 fase 2 · Isolamento por conta: a outra conta, no mesmo navegador, não vê os estados da primeira; sem avaliações,
// tudo é novo e não há frase de atraso nem de revisões disponíveis a separar.
test("#119: os estados por domínio são da conta atual e não carregam a agenda de outra conta", async (t) => {
  const { page } = await open(t, { width: 390, height: 844, zoom: 2 });
  await seedStates(page);
  await page.goto(libraryUrl());
  await button(page, "Começar revisão").waitFor();
  await disclose(page, ".flashcards-metrics");
  assert.equal((await dlValues(page.locator(".flashcards-overview")))["Revisões disponíveis"], "3");
  await choosePace(page, "intensive");
  await chooseSize(page, "50");
  await page.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({
    accessToken: "flashcards-outro", expires: Date.now() + 86400000,
  })));
  await page.reload();
  await heading(page, "Flashcards AWS").waitFor();
  await disclose(page, ".flashcards-metrics");
  const metricsBlock = page.locator(".flashcards-metrics");
  const total = deck.cards.filter((card) => card.certification === certification).length;
  assert.equal(await page.getByRole("combobox", { name: "Ritmo de estudo" }).inputValue(), "regular");
  assert.equal(await page.getByLabel("Tamanho da sessão", { exact: true }).inputValue(), "20");
  assert.deepEqual(await dlValues(page.locator(".flashcards-overview")), {
    "Cartões no catálogo": String(total), "Nunca avaliados": String(total), "Revisões disponíveis": "0", "Revisões futuras": "0",
  });
  assert.deepEqual(await dlValues(metricsBlock), { "Revisados hoje": "0" });
  assert.equal(await metricsBlock.locator("[data-flashcard-states-due]").innerText(), "O prazo das revisões disponíveis já chegou.");
  assert.equal(await metricsBlock.getByText(/atrasad/u).count(), 0);
  assert.equal((await reviewRecords(page, secondLearner)).length, 0);
  assert.equal((await reviewRecords(page)).length, 4, "a agenda da primeira conta fica intacta");
});

// #357: medir o link real de origem, mesmo que a página seja redesenhada durante a volta.
async function followFrom(link, touch = false) {
  const page = link.page();
  await link.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await link.evaluate((node) => {
    node.scrollIntoView({ block: "center", behavior: "instant" });
    // Uma ficha pode receber conteúdo entre a rolagem e o Enter. Compare com a posição no clique.
    document.addEventListener("click", (event) => {
      window.flashOriginTop = event.target.closest("a").getBoundingClientRect().top;
    }, { once: true, capture: true });
  });
  if (touch) await link.tap();
  else await link.press("Enter");
  await heading(page, "Flashcards AWS").waitFor();
  return page.evaluate(() => window.flashOriginTop);
}

async function checkRestoredLink(link, top) {
  await link.waitFor();
  await link.page().waitForFunction((top) => {
    const target = document.activeElement;
    if (!target?.matches("a[data-aws-library-path]")) return false;
    const box = target.getBoundingClientRect();
    return Math.abs(box.top - top) <= 8 && target.contains(document.elementFromPoint(
      box.left + box.width / 2, box.top + box.height / 2));
  }, top, { timeout: 5000 });
  assert.ok(await link.evaluate((node) => document.activeElement === node));
}

for (const [label, route] of [["Abrir Flashcards", home], ["Revisar minhas dificuldades", home + "/dificuldades"]]) {
  test(`#357: ${label} volta do painel e do resumo à posição e ao filtro da Jornada`, async (t) => {
    const { page } = await open(t, { entry: practiceFixture("study", true), accessToken: tokenFor(learner), height: 840 });
    const journey = origin + release + "?jornada=clf-c02";
    await page.goto(journey);
    const period = page.getByLabel("Período da análise", { exact: true });
    await period.selectOption("7");
    const link = page.getByRole("region", { name: "Revisões de Flashcards" }).getByRole("link", { name: label, exact: true });
    const key = await page.evaluate(() => navigation.currentEntry.key);
    for (const summary of [false, true]) {
      const top = await followFrom(link);
      assert.equal(new URL(page.url()).searchParams.get("biblioteca"), route);
      if (summary) {
        await start(page);
        await answerCard(page);
        await button(page, "Encerrar sessão").click();
        await heading(page, "Sessão encerrada").waitFor();
      }
      await button(page, "Voltar à Jornada").press("Enter");
      await checkRestoredLink(link, top);
      assert.equal(page.url(), journey);
      assert.equal(await page.evaluate(() => navigation.currentEntry.key), key);
      assert.equal(await period.inputValue(), "7");
      assert.equal((await reviewRecords(page)).length, summary ? 1 : 0);
    }
  });
}

test("#357: Serviços e Fundamentos restauram o convite. O Comparador mantém os participantes e o foco no título", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner), height: 840 });
  for (const [path, name] of [
    ["clf-c02/sqs", "Amazon SQS"],
    ["clf-c02/fundamentos/integracao-e-eventos", "Mensagens, eventos e desacoplamento"],
    ["clf-c02/comparador/guardduty-inspector-macie-security-hub/guardduty,inspector", "GuardDuty × Inspector × Macie × Security Hub"],
  ]) {
    await page.goto(libraryUrl(path));
    const source = panel(page).getByRole("link", { name: "Ver cartões relacionados" });
    const top = await followFrom(source);
    await page.getByRole("link", { name: "Voltar a " + name, exact: true }).press("Enter");
    await source.waitFor();
    assert.equal(new URL(page.url()).searchParams.get("biblioteca"), path);
    if (path.includes("/comparador/")) {
      assert.deepEqual(await page.locator("[data-aws-compare-participant]:checked")
        .evaluateAll((nodes) => nodes.map((node) => node.dataset.awsCompareParticipant)), ["guardduty", "inspector"]);
      assert.ok(await heading(page, name).evaluate((node) => node === document.activeElement));
    } else await checkRestoredLink(source, top);
  }
  assert.deepEqual(await reviewRecords(page), []);
});

const challengeUrl = () => libraryUrl("clf-c02/desafios/clf-integracao-aplicacoes");
const challengeBack = (page) => page.getByText(/^Voltar ao desafio/iu);

async function validatedChallenge(page) {
  await page.goto(challengeUrl());
  await disclose(page, "details.aws-challenge-list");
  const link = page.getByRole("link", { name: "Estudar com Flashcards", exact: true });
  assert.equal(await link.count(), 0);
  for (const [slot, choice] of [["distribuicao", "sns"], ["fila", "sqs"], ["processamento", "lambda"]]) {
    await page.locator("#aws-challenge-list-" + slot).selectOption(choice);
  }
  await page.locator("#aws-challenge-validate").click();
  await link.waitFor();
  await page.waitForFunction(() => Object.keys(localStorage).some((key) => key.startsWith("avanca.aws-challenges.")));
  return link;
}

test("#357: ao voltar por toque, o desafio com várias referências conserva montagem e resultado sem nova validação", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner), width: 390, height: 844, touch: true });
  const link = await validatedChallenge(page);
  const progress = () => page.evaluate(() => Object.entries(localStorage).filter(([key]) => key.startsWith("avanca.aws-challenges.")));
  const before = await progress();
  const title = page.locator("#aws-challenge-result-title");
  const result = await title.innerText();
  for (const summary of [false, true]) {
    const top = await followFrom(link, true);
    assert.match(new URL(page.url()).searchParams.get("biblioteca"), /flashcards\/relacionados\/.*,/);
    if (summary) {
      await start(page);
      await button(page, "Encerrar sessão").tap();
      await heading(page, "Sessão encerrada").waitFor();
    }
    await challengeBack(page).tap();
    await checkRestoredLink(link, top);
    assert.equal(page.url(), challengeUrl());
    assert.equal(await title.innerText(), result);
    assert.equal(await page.locator("#aws-challenge-list-fila").inputValue(), "sqs");
    assert.deepEqual(await progress(), before);
  }
  assert.deepEqual(await reviewRecords(page), []);
});

test("#357: a origem do desafio não passa a outra conta, nem nasce de uma URL com várias referências", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner) });
  await followFrom(await validatedChallenge(page));
  await challengeBack(page).waitFor();
  const cardsUrl = page.url();
  // Outra sessão já está gravada, mas o evento de troca de conta ainda não chegou à página.
  await challengeBack(page).evaluate((node, accessToken) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86400000 }));
    node.click();
  }, tokenFor(secondLearner));
  assert.equal(page.url(), cardsUrl);
  assert.equal(await page.locator("[data-challenge-result]").count(), 0);
  await page.reload();
  await button(page, "Começar revisão").waitFor();
  assert.equal(await challengeBack(page).count(), 0);
  const direct = await open(t, { accessToken: tokenFor(learner) });
  await direct.page.goto(cardsUrl);
  await button(direct.page, "Começar revisão").waitFor();
  assert.equal(await challengeBack(direct.page).count(), 0);
});

for (const fault of ["exame ativo", "histórico ilegível"]) {
  test(`#357: a volta ao desafio revalida a guarda ao acionar o controle com ${fault}`, async (t) => {
    const { page } = await open(t, { accessToken: tokenFor(learner) });
    await followFrom(await validatedChallenge(page));
    const back = challengeBack(page);
    await back.waitFor();
    const url = page.url();
    const value = fault === "exame ativo" ? JSON.stringify(practiceFixture("exam")) : "{";
    // Mesma aba, sem evento storage entre a exibição do convite e seu acionamento.
    await back.evaluate((node, { key, value }) => {
      localStorage.setItem(key, value);
      node.click();
    }, { key: practiceModelKey, value });
    await back.waitFor({ state: "hidden", timeout: 5000 });
    assert.equal(page.url(), url);
    assert.equal(await page.locator("[data-challenge-result]").count(), 0);
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), practiceModelKey), value);
  });
}

test("#357: sem Navigation API o atalho diário oferece a Jornada canônica", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner) });
  await page.addInitScript(() => Object.defineProperty(window, "navigation", { value: undefined, configurable: true }));
  const journey = origin + release + "?jornada=clf-c02";
  await page.goto(journey);
  await followFrom(page.getByRole("region", { name: "Revisões de Flashcards" }).getByRole("link", { name: "Abrir Flashcards" }));
  const fallback = button(page, "Abrir minha Jornada de estudos");
  await fallback.waitFor();
  assert.equal(await button(page, "Voltar à Jornada").count(), 0);
  await start(page);
  await button(page, "Encerrar sessão").click();
  await fallback.press("Enter");
  await heading(page, "Minha jornada de estudos").waitFor();
  assert.equal(page.url(), journey);
});

test("#357: a volta pelo histórico recupera o desafio original após visitar uma ficha do cartão", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner) });
  const source = await validatedChallenge(page);
  const top = await followFrom(source);
  await start(page);
  await reveal(page).click();
  await disclose(page, ".flashcard-references");
  await page.locator(".flashcard-references a[data-aws-library-path]").first().click();
  await page.goBack();
  await answer(page).waitFor();
  await button(page, "Pausar sessão").click();
  await challengeBack(page).waitFor();
  await page.goBack();
  await checkRestoredLink(source, top);
  assert.equal(page.url(), challengeUrl());
  assert.equal(await page.locator("#aws-challenge-list-fila").inputValue(), "sqs");
  assert.deepEqual(await reviewRecords(page), []);
});

test("#357: uma troca de conta no clique de retorno não transporta os participantes do Comparador", async (t) => {
  const { page } = await open(t, { accessToken: tokenFor(learner) });
  const selection = "clf-c02/comparador/guardduty-inspector-macie-security-hub/guardduty,inspector";
  await page.goto(libraryUrl(selection));
  await followFrom(panel(page).getByRole("link", { name: "Ver cartões relacionados" }));
  const cards = page.url();
  const back = page.getByRole("link", { name: /^Voltar a GuardDuty/ });
  assert.equal(await back.getAttribute("data-aws-library-path"), selection);
  await back.evaluate((node, accessToken) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86400000 }));
    node.click();
  }, tokenFor(secondLearner));
  assert.equal(page.url(), cards);
  await page.reload();
  await back.waitFor();
  assert.equal(await back.getAttribute("data-aws-library-path"), selection.slice(0, selection.lastIndexOf("/")));
});
