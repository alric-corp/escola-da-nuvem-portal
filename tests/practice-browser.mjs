// Fluxos reais de estudo/simulado em release estática, com sessão e API fictícias.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { awsLibraryCertifications } from "../frontend/data/aws-library/index.js";
import { practiceExams, practiceExamsFor } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, practiceResult, selectPracticeAnswer, startPractice } from "../frontend/practice.js";
import { practiceExamPath, practiceModePath, practicePath } from "../frontend/practice-navigation.js";
import { portalMenu } from "./fixtures/student-navigation.mjs";
const require = createRequire(import.meta.url);
const practiceQuestions = practiceExams[0].questions;
const thirdIntermediateExam = practiceExams.find(({ id }) => id === "clf-c02-03-v1");
const fourthIntermediateExam = practiceExams.find(({ id }) => id === "clf-c02-04-v1");
const fifthIntermediateExam = practiceExams.find(({ id }) => id === "clf-c02-05-v1");
const sixthIntermediateExam = practiceExams.find(({ id }) => id === "clf-c02-06-v1");
const intermediateTitles = ["Simulado 1", "Simulado 2", "Simulado 3", "Simulado 4", "Simulado 5", "Simulado 6"];
const easyExam = practiceExams.find(({ difficultyId }) => difficultyId === "easy");
const secondEasyExam = practiceExams.find(({ id }) => id === "clf-c02-easy-02-v1");
const thirdEasyExam = practiceExams.find(({ id }) => id === "clf-c02-easy-03-v1");
const fourthEasyExam = practiceExams.find(({ id }) => id === "clf-c02-easy-04-v1");
const fifthEasyExam = practiceExams.find(({ id }) => id === "clf-c02-easy-05-v1");
const sixthEasyExam = practiceExams.find(({ id }) => id === "clf-c02-easy-06-v1");
const veryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-01-v1");
const secondVeryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-02-v1");
const thirdVeryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-03-v1");
const fourthVeryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-04-v1");
const fifthVeryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-05-v1");
const sixthVeryHardExam = practiceExams.find(({ id }) => id === "clf-c02-very-hard-06-v1");
const hardExam = practiceExams.find(({ difficultyId }) => difficultyId === "hard");
const secondHardExam = practiceExams.find(({ id }) => id === "clf-c02-hard-02-v1");
const thirdHardExam = practiceExams.find(({ id }) => id === "clf-c02-hard-03-v1");
const fourthHardExam = practiceExams.find(({ id }) => id === "clf-c02-hard-04-v1");
const fifthHardExam = practiceExams.find(({ id }) => id === "clf-c02-hard-05-v1");
const sixthHardExam = practiceExams.find(({ id }) => id === "clf-c02-hard-06-v1");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist"), prefix = "/releases/practice-test/", email = "student@example.test";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css" };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost"), relative = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname.slice(1);
  const file = path.resolve(root, relative || "index.html");
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try { res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream"); res.end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});
after(async () => { await browser?.close(); await new Promise((resolve) => server.close(resolve)); });
async function open({ width = 1440, height = 900, text = 1, colorScheme = "light", role = "student", cohorts = true, blockedStorage = false,
  corruptStorage = false, catalog = false, requestedPath = null, libraryPath = null, recommendedIntermediate = false,
  legacyQuestion = false, clockAt = null, hasTouch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, hasTouch });
  const page = await context.newPage(), errors = [], calls = [], external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (clockAt) {
    await page.clock.install({ time: clockAt.getTime() - 1000 });
    await page.clock.pauseAt(clockAt);
  }
  if (text !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable"); await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * text, fixed: 13 * text } });
  }
  await page.addInitScript(({ email, blockedStorage, corruptStorage, key }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "test-only", expires: Date.now() + 86400000 }));
    if (corruptStorage) localStorage.setItem(key, "invalid");
    if (blockedStorage) {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) { if (name.startsWith("avanca.practice.")) throw new Error("blocked"); return original.call(this, name, value); };
    }
  }, { email, blockedStorage, corruptStorage, key: practiceKey(email) });
  await context.route("**/*", async (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname.endsWith("/config.json")) return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (legacyQuestion && url.pathname.endsWith("/clf-c02-01-locales.js")) {
      const source = await readFile(path.join(root, "practice-exams/clf-c02-01-locales.js"), "utf8");
      return route.fulfill({ contentType: "text/javascript", body: source + "\ndelete locales[2];" });
    }
    if (recommendedIntermediate && url.pathname.endsWith("/practice-content.js")) {
      const source = await readFile(path.join(root, "practice-content.js"), "utf8");
      const marker = 'bankId: exam.id, certificationId: "clf-c02", difficultyId: "intermediate",';
      assert.equal(source.split(marker).length, 2);
      // O selo editorial exige que todos os simulados do nível estejam alinhados.
      return route.fulfill({ contentType: "text/javascript", body: source.replace(marker,
        marker + ' alignedWithExam: true,') });
    }
    if (!url.pathname.startsWith("/api/")) return route.continue();
    calls.push(`${request.method()} ${url.pathname}`);
    if (url.pathname === "/api/me") return route.fulfill({ json: { email, roles: [role] } });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: cohorts ? [{ code: "TESTE", canTeach: role !== "student" }] : [] } });
    if (url.pathname.endsWith("/report")) return route.fulfill({ json: {
      cohort: "TESTE", thresholds: { kc: 70, lab: 95 }, publication: { id: "p1", publishedAt: "2026-11-01T12:00:00Z" },
      student: { id: "101", name: "Aluna Teste", email, kc: 80, lab: 100, completed: 0, pending: 0, progress: 0, activities: [] },
      students: [], activities: [], history: [],
    } });
    return route.fulfill({ status: 404, json: { error: "Rota não simulada" } });
  });
  const query = libraryPath !== null ? "?" + new URLSearchParams({ biblioteca: libraryPath })
    : requestedPath === null ? "" : "?" + new URLSearchParams({ simulados: requestedPath });
  await page.goto(origin + prefix + query);
  await page.locator(libraryPath === null ? ".page-heading h1" : ".aws-library-page h1").waitFor();
  if (requestedPath === null && libraryPath === null) {
    await openCatalog(page);
    if (!catalog) {
      await openIntermediateList(page);
      await openExamCard(page, practiceExams[0]);
    }
  }
  return { page, calls, errors, external, context, close: () => context.close() };
}
async function openCatalog(page) {
  await page.getByRole("button", { name: "Simulados AWS", exact: true }).click();
  await page.getByRole("heading", { name: "Simulados AWS", exact: true }).waitFor();
}
const practitionerLink = (page) => page.getByRole("link", { name: "Ver certificação AWS Certified Cloud Practitioner", exact: true });
const intermediateLink = (page) => page.getByRole("link", { name: "Ver simulados de dificuldade Intermediário", exact: true });
async function openIntermediateList(page) {
  await practitionerLink(page).click();
  await intermediateLink(page).click();
  await page.getByRole("heading", { name: "Intermediário", exact: true }).waitFor();
}
async function openExamCard(page, exam) {
  await page.locator(".practice-exam-card").getByRole("link", { name: exam.title, exact: true }).click();
  await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
}
async function backToIntermediateList(page) {
  await page.getByRole("navigation", { name: "Caminho dos simulados" }).getByRole("link", { name: "Intermediário", exact: true }).click();
}
const saved = (page, examId) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), practiceKey(email, examId));
const finish = async (page) => {
  await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).click();
  await page.getByRole("button", { name: "Concluir e ver resultado", exact: true }).click();
};
const openSetup = async (page) => {
  await page.locator('[data-practice-action="setup"]').click();
  await page.getByRole("heading", { name: "Escolha seu modo de teste", exact: true }).waitFor();
};
const chooseTime = async (page, minutes = 90) => {
  const toggle = page.getByRole("switch", { name: "Estender tempo", exact: true });
  if (minutes === 90) await toggle.uncheck();
  else { await toggle.check(); await page.locator(`#practice-time-${minutes === null ? "none" : minutes}`).check(); }
};
const startStudy = async (page) => {
  await openSetup(page);
  await page.locator("#practice-mode-study").check();
  await page.locator("#practice-shuffle").uncheck();
  await page.getByRole("button", { name: "Iniciar prática", exact: true }).click();
};
async function configureQuick(page, exam, { domain = "all", limit = "10", mode = "study" } = {}) {
  await page.getByRole("navigation", { name: "Caminho dos simulados" }).getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
  await page.getByRole("link", { name: "Treino rápido", exact: true }).click();
  await page.locator("#practice-shortcut-difficulty").selectOption(exam.difficultyId);
  await page.locator("#practice-shortcut-domain").selectOption(domain);
  await page.locator("#practice-shortcut-limit").selectOption(limit);
  await page.locator("#practice-shortcut-mode").selectOption(mode);
  await page.getByText("Escolher banco", { exact: true }).click();
  await page.locator("#practice-shortcut-bank").selectOption(exam.id);
}
const startExam = async (page, minutes = 90) => {
  await openSetup(page);
  await page.locator("#practice-mode-exam").check();
  await chooseTime(page, minutes);
  await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click();
};
async function evidence(page, name, { fullPage = true } = {}) {
  if (!process.env.PRACTICE_EVIDENCE) return;
  await mkdir(process.env.PRACTICE_EVIDENCE, { recursive: true });
  await page.screenshot({ path: path.join(process.env.PRACTICE_EVIDENCE, name + ".png"), fullPage });
}

async function checkModeFocus(page, expected) {
  const focus = await page.evaluate(() => {
    const node = document.activeElement;
    const { outlineStyle, outlineWidth } = getComputedStyle(node);
    return { key: node.dataset.practiceSetting || node.dataset.practiceAction, outlineStyle, outlineWidth };
  });
  assert.equal(focus.key, expected);
  assert.ok(focus.outlineStyle !== "none" && parseFloat(focus.outlineWidth) >= 2, JSON.stringify(focus));
}

test("B1–B3: modalidades por teclado, seleção fixa por banco, quantidade efetiva e treino em modo exame", async () => {
  const c = await open({ requestedPath: "clf-c02" }), { page } = c;
  try {
    await page.getByRole("link", { name: "Treino rápido", exact: true }).waitFor();
    await evidence(page, "partb-01-entradas-desktop-claro", { fullPage: false });
    await page.locator(".practice-page h1").focus();
    for (const name of ["Treino rápido", "Revisar meus erros", "Simulado completo", "Ver simulados de dificuldade Fácil"]) {
      await page.keyboard.press("Tab");
      assert.ok(await page.getByRole("link", { name, exact: true }).evaluate((node) =>
        node === document.activeElement && node.matches(":focus-visible")), name);
    }
    await page.getByRole("link", { name: "Treino rápido", exact: true }).press("Enter");
    const preview = page.getByRole("region", { name: "Sua tentativa" });
    assert.equal(await page.locator("#practice-shortcut-difficulty").inputValue(), "intermediate");
    assert.equal(await page.locator("#practice-shortcut-mode").inputValue(), "study");
    for (const key of ["difficulty", "domain", "limit", "mode"]) {
      await page.keyboard.press("Tab");
      await checkModeFocus(page, key);
    }
    const select = page.locator("#practice-shortcut-domain");
    const node = await select.elementHandle();
    await select.focus();
    await select.selectOption("4");
    await checkModeFocus(page, "domain");
    assert.ok(await node.evaluate((field) => field.isConnected), "A configuração usa o mesmo controle após atualizar o resumo");
    await node.dispose();
    await page.locator("#practice-shortcut-difficulty").selectOption("hard");
    await page.locator("#practice-shortcut-limit").selectOption("20");
    assert.match(await preview.innerText(), /Difícil · Simulado 4 · 17 questões · Cobrança[\s\S]*Modo de prática[\s\S]*Sem limite de tempo/);
    await evidence(page, "partb-02-treino-17-desktop-claro");
    await page.getByText("Escolher banco", { exact: true }).click();
    const bank = page.locator("#practice-shortcut-bank");
    await bank.selectOption(hardExam.id);
    assert.match(await preview.innerText(), /Difícil · Simulado 1 · 11 questões/);
    await bank.selectOption("");
    await preview.getByRole("button", { name: "Iniciar treino" }).click();
    await page.getByRole("heading", { name: "Questão 1 de 17", exact: true }).waitFor();
    const actual = (await saved(page, fourthHardExam.id)).current;
    assert.equal(actual.timeLimitMinutes, null);
    assert.equal(actual.deadline, null);
    assert.equal(actual.mode, "study");
    assert.deepEqual(new Set(actual.questionIds), new Set(fourthHardExam.questions.filter(({ domain }) => domain === "4").map(({ id }) => id)));
    assert.equal(await page.locator("#practice-clock").count(), 0);

    await configureQuick(page, hardExam, { mode: "exam" });
    await preview.getByRole("button", { name: "Iniciar treino" }).click();
    await page.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
    assert.equal(await page.locator("#practice-check-answer, #practice-hint, #practice-clock").count(), 0);
    const shortExam = (await saved(page, hardExam.id)).current;
    assert.equal(shortExam.mode, "exam");
    assert.equal(shortExam.timeLimitMinutes, null);
    await page.locator("[data-practice-option]").first().check();
    const answered = (await saved(page, hardExam.id)).current;
    await page.reload();
    await page.locator('[data-practice-action="resume"]').click();
    assert.deepEqual((await saved(page, hardExam.id)).current, answered);
    await finish(page);
    await page.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
    assert.ok(await page.getByText("Treino com 10 das 65 questões deste simulado.", { exact: true }).isVisible());
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("V3 UX-07: o domínio do treino fica legível a 320 px e 200% e mantém o select nativo", async () => {
  for (const colorScheme of ["light", "dark"]) {
    const c = await open({ requestedPath: "clf-c02/treino-rapido", width: 320, height: 840, colorScheme }), { page } = c;
    const domain = page.getByRole("combobox", { name: "Domínio", exact: true });
    const limit = page.getByRole("combobox", { name: "Limite de questões", exact: true });
    const choice = page.locator(".practice-domain-value");
    const preview = page.getByRole("region", { name: "Sua tentativa" });
    const fits = async (label, wraps = false) => {
      assert.equal(await choice.innerText(), label);
      const { lines, overflows, horizontalScroll, height } = await choice.evaluate((node) => {
        const bounds = node.getBoundingClientRect(), style = getComputedStyle(node);
        const range = new Range();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter(({ width }) => width > 0);
        return { lines: rects.length, height: bounds.height, horizontalScroll: document.documentElement.scrollWidth > innerWidth,
          overflows: rects.some(({ left, right, top, bottom }) => left < bounds.left || top < bounds.top ||
            right > bounds.right - parseFloat(style.paddingRight) || bottom > bounds.bottom) };
      });
      assert.ok(lines >= (wraps ? 2 : 1) && height >= 44 && !overflows && !horizontalScroll, label);
    };
    try {
      await page.addStyleTag({ content: ":root { font-size: 32px; }" });
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await domain.evaluate((node) => node.tagName), "SELECT");
      assert.equal(await domain.inputValue(), "all");
      await fits("Todos os domínios", true);
      await domain.click({ trial: true });
      await page.getByRole("combobox", { name: "Dificuldade", exact: true }).focus();
      await page.keyboard.press("Tab");
      assert.ok(await domain.evaluate((node) => node === document.activeElement));
      assert.equal(await choice.evaluate((node) => getComputedStyle(node).outlineStyle), "solid");
      await evidence(page, "ux07-dominio-320-200-" + colorScheme, { fullPage: false });
      await page.keyboard.press("KeyC");
      assert.equal(await domain.inputValue(), "1");
      await fits("Conceitos de nuvem");
      await domain.selectOption("3");
      await fits("Tecnologia e serviços da nuvem", true);
      await domain.selectOption("4");
      await page.getByRole("combobox", { name: "Dificuldade", exact: true }).selectOption("hard");
      await limit.selectOption("20");
      assert.equal(await limit.locator("option:checked").innerText(), "Até 20");
      assert.equal(await domain.inputValue(), "4");
      assert.match(await preview.innerText(), /17 questões · Cobrança, preços e suporte/);
      await fits("Cobrança, preços e suporte", true);
      await domain.focus();
      await evidence(page, "ux07-dominio-filtrado-320-200-" + colorScheme, { fullPage: false });
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("V3 SIM-01–03: finalidades, nota oficial e estratégia de eliminação antes do exame", async () => {
  const c = await open({ requestedPath: "clf-c02", width: 390, height: 1000 }), { page } = c;
  const levels = page.getByRole("region", { name: "Escolha a dificuldade" });
  const guide = page.getByRole("region", { name: "Como funciona o exame CLF-C02" });
  const tips = page.locator(".practice-study-guide");
  const preparation = page.locator("[data-practice-preparation]");
  const purpose = /raciocínio por eliminação/;
  try {
    assert.match(await levels.locator(".is-easy").innerText(), /conceitos fundamentais/);
    assert.match(await levels.locator(".is-intermediate").innerText(), /situações concretas/);
    assert.match(await levels.locator(".is-hard").innerText(), /alternativas plausíveis/);
    assert.match(await levels.locator(".is-very-hard").innerText(), purpose);
    const preparationText = await preparation.innerText();
    assert.match(preparationText, /preparação para o CLF-C02.*além do escopo principal/);
    assert.match(preparationText, /critérios editoriais do portal.*sem calibração oficial da AWS/);
    assert.equal(await page.locator(".practice-cert-totals").innerText(), "24 simulados · 1.560 questões cadastradas");
    assert.match(await guide.innerText(), /65 questões.*50 contam[\s\S]*outras 15.*possível uso futuro/);
    assert.match(await guide.innerText(), /todas as questões da tentativa[\s\S]*100 a 1\.000.*700/);
    assert.match(await guide.getByRole("link", { name: /guia oficial/ }).getAttribute("href"), /aws-certification\/latest\/cloud-practitioner-02/);
    await tips.locator("summary").press("Enter");
    assert.equal(await tips.locator("li:visible").count(), 6);
    await guide.scrollIntoViewIfNeeded();
    await evidence(page, "sim-guia-oficial-e-eliminacao-mobile", { fullPage: false });

    await page.getByRole("link", { name: "Treino rápido", exact: true }).click();
    const difficulty = page.getByRole("combobox", { name: "Dificuldade", exact: true });
    for (const level of ["easy", "hard", "very-hard"]) {
      await difficulty.selectOption(level);
      assert.equal(await preparation.innerText(), preparationText);
    }
    assert.match(await page.getByRole("region", { name: "Sua tentativa" }).innerText(), purpose);

    for (const exam of [easyExam, hardExam]) {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceExamPath(exam) }));
      await openSetup(page);
      assert.equal(await preparation.innerText(), preparationText);
    }
    await page.goto(origin + prefix + "?simulados=clf-c02%2Frevisar-erros");
    await page.getByRole("heading", { name: "Revisar meus erros", exact: true }).waitFor();
    assert.equal(await preparation.innerText(), preparationText);
    await page.goto(origin + prefix + "?simulados=clf-c02");
    await levels.getByRole("link", { name: "Ver simulados de dificuldade Muito difícil" }).click();
    assert.match(await page.locator(".page-heading p").innerText(), purpose);
    await evidence(page, "sim-muito-dificil-antes-da-tentativa", { fullPage: false });
    await openExamCard(page, veryHardExam);
    await openSetup(page);
    assert.match(await page.locator(".page-heading p").innerText(), purpose);
    assert.equal(await preparation.innerText(), preparationText);
    await page.getByRole("button", { name: "Iniciar exame", exact: true }).click();
    await page.getByRole("heading", { name: "Questão 1 de 65", exact: true }).waitFor();
    assert.equal(await preparation.count(), 0);
    assert.equal(await page.locator(".practice-study-guide, #practice-hint, .practice-option-feedback").count(), 0);
    await page.goto(origin + prefix + "?simulados=clf-c02");
    await page.getByRole("region", { name: "Em andamento" }).waitFor();
    assert.equal(await tips.count(), 0);
    assert.equal(await preparation.count(), 0);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("B4–B5 e B12: exame completo distingue limite e cronômetro em desktop e mobile", async () => {
  for (const viewport of [{ width: 1440, colorScheme: "dark" }, { width: 390, height: 844, colorScheme: "dark" },
    { width: 390, height: 844, colorScheme: "light" },
    { width: 320, height: 640, text: 2 }]) {
    const c = await open({ ...viewport, requestedPath: "clf-c02" }), { page } = c;
    try {
      const appearance = page.getByRole("combobox", { name: "Aparência" });
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.equal(await appearance.inputValue(), "system");
      assert.ok(await fits(), "entradas");
      const layout = viewport.width === 1440 ? "desktop-escuro" : viewport.width === 390 ?
        (viewport.colorScheme === "dark" ? "390-escuro" : "390-claro") : "320-200-sistema";
      await evidence(page, `partb-04-entradas-${layout}`, { fullPage: false });
      await page.getByRole("link", { name: "Treino rápido", exact: true }).click();
      assert.ok(await fits(), "treino");
      await page.keyboard.press("Tab");
      await checkModeFocus(page, "difficulty");
      await evidence(page, `partb-05-treino-${layout}`, { fullPage: false });
      await page.getByRole("navigation", { name: "Caminho dos simulados" }).getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
      await page.getByRole("link", { name: "Simulado completo", exact: true }).press("Enter");
      assert.equal(await page.evaluate(() => document.activeElement.id), "practice-levels-title");
      await intermediateLink(page).click();
      await openExamCard(page, practiceExams[0]);
      await openSetup(page);
      assert.equal(await page.locator("#practice-mode-exam").isChecked(), true);
      assert.match(await page.locator(".practice-setup-summary").innerText(), /65 questões · Modo de exame · 90 minutos \(padrão\) · Condições de prova/);
      const clock = page.getByRole("switch", { name: "Mostrar o tempo restante" });
      await chooseTime(page, null);
      assert.equal(await clock.isDisabled(), true);
      assert.match(await page.locator("#practice-setup-timer-help").innerText(), /Sem limite de tempo/);
      await chooseTime(page, 180);
      assert.match(await page.locator(".practice-setup-summary").innerText(), /Condições adaptadas/);
      await chooseTime(page, 135);
      await clock.uncheck();
      assert.match(await page.locator("#practice-setup-timer-help").innerText(), /a previsão de término é às \d\d:\d\d/);
      assert.ok(await fits(), "configuração");
      await evidence(page, `partb-06-exame-${layout}`);
      await page.getByRole("button", { name: "Iniciar exame" }).click();
      await page.getByRole("heading", { name: "Questão 1 de 65", exact: true }).waitFor();
      assert.ok(await fits(), "questão de exame");
      assert.match(await page.locator("#practice-time-hidden").innerText(), /A tentativa termina às \d\d:\d\d/);
      const before = (await saved(page)).current;
      assert.equal(before.mode, "exam");
      assert.equal(before.timerVisible, false);
      assert.equal(before.deadline - before.startedAt, 135 * 60_000);
      assert.equal(new Set(before.questionIds).size, 65);
      await page.locator("#practice-show-time").check();
      assert.ok(await page.locator("#practice-clock-region").isVisible());
      const after = (await saved(page)).current;
      assert.equal(after.timerVisible, true);
      assert.equal(after.deadline, before.deadline);
      assert.equal(await page.locator('[data-practice-display="hint"], #practice-check-answer, [data-learning-question], .practice-option-feedback').count(), 0);
      await finish(page);
      await page.getByRole("heading", { name: "Resultado do simulado completo" }).waitFor();
      assert.deepEqual(c.errors, []);
      assert.deepEqual(c.external, []);
    } finally { await c.close(); }
  }
});

test("B6, B8 e B9: resultados completos separados, revisão por grupo e bancos ocupados", async () => {
  const c = await open({ requestedPath: "clf-c02" }), { page } = c;
  try {
    await page.getByRole("link", { name: "Revisar meus erros", exact: true }).click();
    await page.getByText(/Nenhum erro pendente/).waitFor();
    const banks = practiceExamsFor("clf-c02", "intermediate");
    const [exam, ...others] = banks;
    const model = freshPractice(exam.id);
    const all = exam.questions.map(({ id }) => id);
    const now = Date.now() - 10_000;
    startPractice(model, { mode: "exam", questionIds: all }, now);
    const [wrongQuestion, ...remaining] = exam.questions;
    const wrongAnswer = [wrongQuestion.options.find(({ id }) => !wrongQuestion.correct.includes(id)).id,
      ...wrongQuestion.correct.slice(1)];
    model.current.answers = Object.fromEntries(remaining.slice(0, 44).map(({ id, correct }) => [id, correct]));
    model.current.answers[wrongQuestion.id] = wrongAnswer;
    finishPractice(model, now + 1000);
    const subset = remaining.slice(0, 10);
    startPractice(model, { questionIds: subset.map(({ id }) => id), timeLimitMinutes: null }, now + 2000);
    model.current.answers = Object.fromEntries(subset.map(({ id, correct }) => [id, correct]));
    finishPractice(model, now + 3000);
    startPractice(model, { timeLimitMinutes: null }, now + 4000);
    const occupied = others.map(({ id }) => {
      const draft = freshPractice(id);
      startPractice(draft, { timeLimitMinutes: null }, now + 5000);
      return [practiceKey(email, id), draft];
    });
    await page.evaluate((models) => models.forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value))),
      [[practiceKey(email, exam.id), model], ...occupied]);
    await page.reload();
    const group = page.locator(".practice-review-groups li");
    await group.getByRole("heading", { name: "Intermediário · Simulado 1" }).waitFor();
    assert.match(await group.innerText(), /1 resposta incorreta completa\s*·\s*20 questões sem resposta completa/);
    assert.ok(await group.getByRole("button", { name: /Revisar 10 questões/ }).isDisabled());
    await group.getByRole("combobox", { name: "Questões para revisar" }).selectOption("20");
    assert.ok(await group.getByRole("button", { name: /Revisar 20 questões/ }).isDisabled());
    await page.getByRole("navigation", { name: "Caminho dos simulados" }).getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
    assert.equal(await page.getByRole("region", { name: "Em andamento" }).getByRole("link").count(), banks.length);
    await page.getByRole("link", { name: "Treino rápido", exact: true }).click();
    await page.getByText(/Nenhum simulado livre neste nível/).waitFor();
    assert.ok(await page.getByRole("button", { name: "Iniciar treino", exact: true }).isDisabled());
    await page.getByText("Escolher banco", { exact: true }).click();
    const disabled = page.locator("#practice-shortcut-bank option:disabled");
    assert.deepEqual(await disabled.evaluateAll((items) => items.map(({ value }) => value)), banks.map(({ id }) => id));
    await page.getByRole("link", { name: "Ver bancos e tentativas em andamento" }).click();
    await intermediateLink(page).click();
    const card = page.locator(".practice-exam-card").first();
    assert.match(await card.innerText(), /Treinos concluídos\s+1[\s\S]*Último simulado completo\s+68%[\s\S]*Melhor simulado completo\s+68%/);
    await card.getByRole("link", { name: "Consultar resultado — Simulado 1" }).click();
    await page.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
    const reviewUrl = new URL(page.url());
    reviewUrl.searchParams.set("simulados", practiceModePath("clf-c02", "review"));
    await page.evaluate(({ key, model }) => {
      localStorage.setItem(key, JSON.stringify({ ...model, current: null }));
    }, { key: practiceKey(email, exam.id), model });
    await page.goto(reviewUrl.href);
    await group.getByRole("heading", { name: "Intermediário · Simulado 1" }).waitFor();
    await evidence(page, "partb-03-revisao-desktop-claro");
    await group.getByRole("button", { name: /Revisar 10 questões/ }).click();
    await page.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
    const review = (await saved(page, exam.id)).current;
    const original = new Set(practiceResult(model.history[1]).wrongIds);
    assert.ok(review.questionIds.every((id) => original.has(id)));
    assert.equal(review.timeLimitMinutes, null);
    assert.equal(review.mode, "study");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("Dica e idioma na prática mantêm foco, alternativas, marcação e cronômetro durante a correção", async () => {
  const c = await open({ clockAt: new Date("2026-12-03T12:00:00Z") }), { page } = c;
  try {
    await startStudy(page);
    const prompt = page.locator("#practice-question-title"), marks = prompt.locator("mark");
    const hint = page.getByRole("button", { name: "Dica", exact: true });
    const language = page.locator("#practice-language");
    const flag = page.locator('[data-practice-action="flag"]');
    const options = page.locator("[data-practice-option-text]");
    assert.equal(await prompt.innerText(), practiceQuestions[0].prompt);
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    assert.equal(await hint.getAttribute("aria-pressed"), "false");
    assert.equal(await marks.count(), 0);
    await flag.click();
    await page.locator("#practice-option-A").check();
    const before = (await saved(page)).current;
    const ids = () => page.locator(".practice-options input").evaluateAll((nodes) => nodes.map(({ value }) => value));
    const originalOrder = await ids();
    await page.evaluate(() => {
      window.displayNodes = ["#practice-language", "#practice-clock", "#practice-option-A", "#practice-question-title", "#practice-menu-toggle"]
        .map((selector) => [selector, document.querySelector(selector)]);
    });
    await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).focus();
    await page.keyboard.press("Tab");
    assert.ok(await hint.evaluate((button) => button === document.activeElement && button.matches(":focus-visible")));
    await page.keyboard.press("Space");
    assert.deepEqual(await marks.allTextContents(), ["benefícios de usar a nuvem AWS"]);
    assert.equal(await prompt.innerText(), practiceQuestions[0].prompt);
    assert.equal(await hint.getAttribute("aria-pressed"), "true");
    assert.deepEqual((await saved(page)).current, before, "a dica é apenas visual");
    await page.keyboard.press("Tab");
    assert.ok(await language.evaluate((button) => button === document.activeElement));
    await page.keyboard.press("Space");
    const question = practiceQuestions[0];
    assert.equal(await language.innerText(), "Ver em português");
    assert.equal(await prompt.innerText(), question.locales.en.prompt);
    assert.equal(await prompt.getAttribute("lang"), "en");
    assert.equal(await page.locator("#practice-selection-hint").innerText(), "Select 2 options. All must be correct to earn the point.");
    assert.deepEqual(await marks.allTextContents(), ["benefits of using the AWS Cloud"]);
    assert.deepEqual(await options.allTextContents(), originalOrder.map((id) => question.locales.en.options[id][0]));
    assert.deepEqual(await ids(), originalOrder);
    assert.ok(await page.evaluate(() => window.displayNodes.every(([s, node]) => document.querySelector(s) === node)));
    assert.ok(await language.evaluate((button) => button === document.activeElement));
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await flag.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    assert.equal(await page.locator(".practice-focus").count(), 1);
    assert.deepEqual((await saved(page)).current, { ...before, contentLanguage: "en" });
    await page.clock.fastForward(3000);
    assert.equal(await page.locator("#practice-clock").innerText(), "89:57");
    await page.locator("#practice-option-B").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    const scored = (await saved(page)).current;
    assert.equal(practiceResult(scored).correct, 1);
    const optionA = page.locator('[data-practice-option-id="A"]'), ref = optionA.locator("[data-practice-reference-title]").first();
    const href = await optionA.getByRole("link").first().getAttribute("href");
    assert.equal(await ref.innerText(), question.options[0].references[0].titleEn);
    assert.equal(await ref.getAttribute("lang"), "en");
    assert.equal(await optionA.locator("[data-practice-option-explanation]").innerText(), question.locales.en.options.A[1]);
    await language.click();
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    assert.equal(await ref.innerText(), question.options[0].references[0].title);
    assert.equal(await optionA.getByRole("link").first().getAttribute("href"), href);
    assert.equal(await optionA.locator("[data-practice-option-explanation]").innerText(), question.options[0].explanation);
    assert.deepEqual(practiceResult((await saved(page)).current), practiceResult(scored));
    await hint.click();
    assert.equal(await hint.getAttribute("aria-pressed"), "false");
    assert.equal(await marks.count(), 0);
    await hint.click();
    await language.click();
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    assert.equal(await page.locator("#practice-selection-hint").innerText(), "Select one option.");
    assert.equal(await prompt.innerText(), practiceQuestions[1].locales.en.prompt);
    assert.equal(await marks.count(), 0);
    assert.equal(await hint.getAttribute("aria-pressed"), "false");
    await page.locator('[data-practice-action="jump"][data-practice-value="6"]').click();
    await language.click();
    await hint.click();
    assert.deepEqual(await marks.allTextContents(), ["menor custo", "suporte técnico por telefone"]);
    if (process.env.PRACTICE_EVIDENCE) await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await evidence(page, "hints-desktop", { fullPage: false });
    await page.locator("#practice-option-C").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    const note = page.locator("[data-practice-question-note]");
    assert.equal(await note.innerText(), practiceQuestions[6].note);
    await language.click();
    assert.equal(await note.innerText(), practiceQuestions[6].locales.en.note);
    assert.equal(await note.getAttribute("lang"), "en");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("exame bilíngue mantém gabarito oculto, restringe dicas e expira durante a alternância", async () => {
  const c = await open({ clockAt: new Date("2026-12-03T12:00:00Z") }), { page } = c;
  try {
    await startExam(page);
    const first = (await saved(page)).current, id = first.questionIds[0], question = practiceQuestions[id - 1];
    const prompt = page.locator("#practice-question-title");
    assert.equal(await page.getByRole("button", { name: "Dica", exact: true }).count(), 0);
    // Mesmo uma ação inserida no DOM não habilita dicas em uma tentativa de exame.
    await page.evaluate(() => {
      const fake = document.createElement("button");
      fake.dataset.practiceDisplay = "hint";
      document.querySelector(".practice-question-controls").append(fake);
      fake.click();
      fake.remove();
    });
    assert.equal(await prompt.locator("mark").count(), 0);
    for (const option of question.correct) await page.locator(`#practice-option-${option}`).check();
    await page.locator('[data-practice-action="flag"]').click();
    const before = (await saved(page)).current;
    await page.locator("#practice-language").click();
    assert.equal(await prompt.innerText(), question.locales.en.prompt);
    assert.equal(await prompt.locator("mark").count(), 0);
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    assert.deepEqual((await saved(page)).current, { ...before, contentLanguage: "en" });
    await page.clock.fastForward(5400000 - 500);
    await page.locator("#practice-language").click();
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    await page.clock.setSystemTime(first.deadline);
    await page.locator("#practice-language").click();
    await page.getByRole("heading", { name: "Resultado do simulado completo", exact: true }).waitFor();
    const finished = await saved(page);
    assert.equal(finished.current.timedOut, true);
    assert.equal(finished.current.completedAt, first.deadline);
    assert.equal(finished.history.length, 1);
    assert.deepEqual(finished.current.answers, before.answers);
    assert.deepEqual(finished.current.flagged, before.flagged);
    assert.deepEqual(finished.current.questionIds, first.questionIds);
    assert.equal(finished.current.contentLanguage, "pt-BR", "o clique no prazo encerrou o exame");
    assert.equal(practiceResult(finished.current).correct, 1);
    await page.getByRole("button", { name: /^Todas \(/ }).click();
    const detail = page.locator(`.practice-review [data-practice-item="${id}"]`);
    await detail.locator("summary").click();
    const rendered = detail.locator("[data-practice-option-explanation]").first();
    assert.equal(await rendered.innerText(), question.options[0].explanation);
    await page.locator("#practice-language").click();
    assert.notEqual(await detail.getAttribute("open"), null);
    assert.equal(await rendered.getAttribute("lang"), "en");
    assert.equal(await rendered.innerText(), question.locales.en.options[question.options[0].id][1]);
    assert.equal(await saved(page).then(({ history }) => history[0].contentLanguage), "en");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("idioma de uma tentativa legada sobrevive à recarga, com fallback por questão e isolamento por conta", async () => {
  const c = await open({ legacyQuestion: true }), { page } = c;
  try {
    const legacy = freshPractice();
    startPractice(legacy, { count: 10, shuffle: false, timeLimitMinutes: null }, Date.now());
    selectPracticeAnswer(legacy.current, "A");
    legacy.current.flagged.push(1);
    delete legacy.current.contentLanguage;
    await page.evaluate(({ legacy, key }) => localStorage.setItem(key, JSON.stringify(legacy)), { legacy, key: practiceKey(email) });
    const resume = () => page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    await page.reload(); await resume();
    const prompt = page.locator("#practice-question-title"), language = page.locator("#practice-language");
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    await language.click();
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    assert.equal(await prompt.innerText(), practiceQuestions[1].prompt);
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    assert.equal(await page.getByText("A versão em inglês ainda não está disponível para esta questão.").isVisible(), true);
    assert.equal(await page.getByRole("button", { name: "Dica", exact: true }).count(), 0);
    assert.equal(await language.innerText(), "Ver em português");
    assert.equal((await saved(page)).current.contentLanguage, "en");
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    assert.equal(await prompt.innerText(), practiceQuestions[2].locales.en.prompt);
    await page.reload(); await resume();
    assert.equal(await prompt.getAttribute("lang"), "en");
    const continued = (await saved(page)).current;
    for (const key of ["id", "answers", "flagged", "deadline", "questionIds"]) assert.deepEqual(continued[key], legacy.current[key]);
    await page.route("**/api/me", (route) => route.fulfill({ json: { email: "other@example.test", roles: ["student"] } }));
    await page.reload(); await startStudy(page);
    assert.equal(await prompt.getAttribute("lang"), "pt-BR");
    assert.equal(await page.locator("#practice-option-A").isChecked(), false);
    await page.unroute("**/api/me"); await page.reload(); await resume();
    assert.equal(await prompt.getAttribute("lang"), "en");
    assert.deepEqual((await saved(page)).current, continued);
    await finish(page);
    const fallbackReview = page.locator('.practice-review [data-practice-item="2"]');
    await fallbackReview.locator("summary").click();
    assert.ok(await fallbackReview.getByText("A versão em inglês ainda não está disponível para esta questão.").isVisible());
    assert.equal(await fallbackReview.locator("[data-practice-option-explanation]").first().getAttribute("lang"), "pt-BR");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("controles bilíngues refluem no celular com contraste e texto ampliado", async () => {
  for (const options of [{ width: 390 }, { width: 320, text: 2 }]) {
    const c = await open(options), { page } = c;
    try {
      await startStudy(page);
      await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
      await page.locator("#practice-hint").click();
      await page.locator("#practice-language").click();
      const metrics = await page.locator("#practice-question-title mark").first().evaluate((mark) => {
        const css = getComputedStyle(mark);
        const luminance = (color) => {
          const [r, g, b] = color.match(/\d+/g).slice(0, 3).map(Number).map((n) => n / 255)
            .map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const light = luminance(css.backgroundColor), dark = luminance(css.color);
        const buttons = [...document.querySelectorAll(".practice-question-controls button")];
        return { width: innerWidth, scroll: document.documentElement.scrollWidth,
          fits: buttons.every((button) => { const box = button.getBoundingClientRect(); return box.width >= 44 && box.height >= 44 && box.left >= 0 && box.right <= innerWidth; }),
          contrast: (light + .05) / (dark + .05), weight: css.fontWeight, inheritedWeight: getComputedStyle(mark.parentElement).fontWeight };
      });
      assert.ok(metrics.scroll <= metrics.width + 1 && metrics.fits, JSON.stringify(metrics));
      assert.ok(metrics.contrast >= 4.5, JSON.stringify(metrics));
      assert.equal(metrics.weight, metrics.inheritedWeight);
      if (options.width === 390) {
        if (process.env.PRACTICE_EVIDENCE)
          await page.locator(".practice-attempt-header").evaluate((element) => element.scrollIntoView({ block: "start", behavior: "instant" }));
        await evidence(page, "language-mobile", { fullPage: false });
      }
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("catálogo responsivo carrega badges da release, diferencia níveis e abre certificação por teclado", async () => {
  const badges = ["practitioner.png", "ai-practitioner.png", "solutions-architect.png", "developer.png"];
  for (const options of [{ width: 1440 }, { width: 1440, colorScheme: "dark" }, { width: 820 },
    { width: 390, height: 844, colorScheme: "dark" }, { width: 320, text: 2 }]) {
    const c = await open({ ...options, catalog: true }), { page } = c;
    try {
      assert.equal(await page.locator("html").getAttribute("data-theme"), options.colorScheme || "light");
      assert.deepEqual(await page.locator(".practice-certification-section > h2").allTextContents(), ["Foundational", "Associate"]);
      assert.equal(await page.locator(".practice-catalog-card").count(), 4);
      const badgeImages = page.locator(".practice-certification-card img");
      assert.equal(await badgeImages.count(), badges.length);
      for (const [index, filename] of badges.entries()) {
        const badge = badgeImages.nth(index);
        await badge.scrollIntoViewIfNeeded();
        const image = await badge.evaluate(async (element) => {
          await element.decode();
          return { src: element.currentSrc, alt: element.alt, width: element.naturalWidth };
        });
        assert.equal(image.src, `${origin}${prefix}assets/${filename}`);
        assert.ok(image.alt.trim(), filename);
        assert.ok(image.width > 0, filename);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      assert.deepEqual(await page.locator(".practice-certification-card .practice-exam-code").allTextContents(),
        ["CLF-C02", "AIF-C01", "SAA-C03", "DVA-C03"]);
      const tiers = page.locator(".practice-certification-tier");
      assert.deepEqual(await tiers.allTextContents(), ["Foundational", "Foundational", "Associate", "Associate"]);
      const tierColors = await tiers.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).color));
      assert.equal(tierColors[0], tierColors[1]);
      assert.equal(tierColors[2], tierColors[3]);
      assert.notEqual(tierColors[0], tierColors[2]);
      assert.deepEqual(await page.locator(".practice-catalog-card.is-upcoming h3").allTextContents(), [
        "AWS Certified AI Practitioner", "AWS Certified Solutions Architect – Associate", "AWS Certified Developer – Associate",
      ]);
      assert.deepEqual(await page.locator(".practice-catalog-card.is-upcoming .practice-catalog-status").allTextContents(), ["Em breve", "Em breve", "Em breve"]);
      assert.equal(await page.locator(".practice-catalog-card.is-upcoming :is(a, button, [tabindex])").count(), 0);
      assert.equal(await page.locator(".practice-certification-card.is-available .practice-catalog-status").innerText(), "Disponível");
      assert.match(await page.locator(".practice-certification-cta").innerText(), /^Ver certificação\b/);
      assert.equal(await page.locator(".practice-catalog-card.is-available .practice-card-totals").innerText(), "24 simulados · 1.560 questões cadastradas");
      const contrast = await page.locator(".practice-certification-card :is(.practice-certification-tier, .practice-catalog-status, .practice-certification-cta)")
        .evaluateAll((elements) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const paint = canvas.getContext("2d", { willReadFrequently: true });
          const luminance = () => {
            const [r, g, b] = [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n / 255)
              .map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          return elements.map((element) => {
            const backgrounds = [];
            for (let current = element; current; current = current.parentElement)
              backgrounds.unshift(getComputedStyle(current).backgroundColor);
            paint.clearRect(0, 0, 1, 1);
            for (const color of backgrounds) {
              paint.fillStyle = color;
              paint.fillRect(0, 0, 1, 1);
            }
            const background = luminance();
            paint.fillStyle = getComputedStyle(element).color;
            paint.fillRect(0, 0, 1, 1);
            const foreground = luminance();
            return { text: element.textContent.trim(), ratio: (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05) };
          });
        });
      assert.ok(contrast.every(({ ratio }) => ratio >= 4.5), JSON.stringify(contrast));
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 1440) await evidence(page, options.colorScheme === "dark" ? "catalog-desktop-dark" : "catalog-desktop");
      if (options.width === 320 && process.env.PRACTICE_EVIDENCE) {
        await practitionerLink(page).evaluate((element) => element.scrollIntoView({ block: "start", behavior: "instant" }));
        await evidence(page, "catalog-mobile-texto-ampliado", { fullPage: false });
      }
      if (options.width === 390) {
        const columns = await page.locator(".practice-catalog-grid").first().evaluate((grid) => getComputedStyle(grid).gridTemplateColumns);
        assert.equal(columns.trim().split(/\s+/).length, 1, "cartões empilhados no celular");
        await evidence(page, "catalog-mobile", { fullPage: false });
        if (process.env.PRACTICE_EVIDENCE) {
          await page.getByRole("heading", { name: "Associate", exact: true }).evaluate((element) => element.scrollIntoView({ block: "start", behavior: "instant" }));
          await evidence(page, "catalog-associate-mobile", { fullPage: false });
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        }
      }

      await page.locator(".practice-page h1").focus();
      await page.keyboard.press("Tab");
      const card = practitionerLink(page);
      assert.equal(await card.evaluate((element) => element === document.activeElement && getComputedStyle(element).outlineWidth !== "0px"), true);
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Escolha a dificuldade", exact: true }).waitFor();
      assert.deepEqual(await page.locator(".practice-level-card h3").allTextContents(), ["Fácil", "Intermediário", "Difícil", "Muito difícil"]);
      assert.equal(await page.locator(".practice-level-card .practice-catalog-status").count(), 0);
      assert.equal(await page.locator(".practice-level-card a, .practice-level-card button").count(), 4);
      assert.equal(await page.locator(".practice-level-card.is-easy .practice-card-totals").innerText(), "6 simulados · 390 questões cadastradas");
      assert.equal(await page.locator(".practice-level-card.is-intermediate .practice-card-totals").innerText(), "6 simulados · 390 questões cadastradas");
      assert.equal(await page.locator(".practice-level-card.is-hard .practice-card-totals").innerText(), "6 simulados · 390 questões cadastradas");
      assert.equal(await page.locator(".practice-level-card.is-very-hard .practice-card-totals").innerText(), "6 simulados · 390 questões cadastradas");
      assert.equal(await page.getByText("Simulados com classificação pendente", { exact: true }).count(), 0);
      assert.equal(await page.getByText("Alinhado com a prova", { exact: true }).count(), 0);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 1440 && !options.colorScheme && process.env.PRACTICE_EVIDENCE) {
        await page.locator(".practice-page h1").blur();
        await evidence(page, "levels-desktop");
      }
      await intermediateLink(page).click();
      assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(), intermediateTitles);
      assert.equal(await page.getByRole("link", { name: /^Refazer/ }).count(), 0);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 390) await evidence(page, "exams-mobile", { fullPage: false });
      assert.deepEqual(c.errors, []);
      assert.deepEqual(c.external, []);
    } finally { await c.close(); }
  }
});

test("Difícil usa o mesmo fluxo bilíngue de prática, retomada, exame e revisão", async () => {
  const desktop = await open({ catalog: true, width: 1440 }), { page } = desktop;
  try {
    await practitionerLink(page).click();
    const hardLink = page.getByRole("link", { name: "Ver simulados de dificuldade Difícil", exact: true });
    await hardLink.focus();
    await page.keyboard.press("Enter");
    assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(),
      ["Simulado 1", "Simulado 2", "Simulado 3", "Simulado 4", "Simulado 5", "Simulado 6"]);
    assert.deepEqual(await page.locator(".practice-exam-card .practice-card-totals").allTextContents(),
      Array(6).fill("65 questões · 90 min"));
    await evidence(page, "dificil-desktop");
    await openExamCard(page, hardExam);
    await startStudy(page);
    const before = (await saved(page, hardExam.id)).current;
    assert.equal(before.timeLimitMinutes, 90);
    assert.deepEqual(before.questionIds, hardExam.questions.map(({ id }) => id));
    assert.equal(await page.locator(".practice-focus").count(), 1);
    const flag = page.locator('[data-practice-action="flag"]');
    await flag.click();
    await page.locator("#practice-option-D").check();
    await page.getByRole("button", { name: "Dica", exact: true }).click();
    const prompt = page.locator("#practice-question-title");
    assert.ok(await prompt.locator("mark").count());
    await page.locator("#practice-language").click();
    assert.equal(await prompt.innerText(), hardExam.questions[0].locales.en.prompt);
    assert.ok(await prompt.locator('mark').count());
    assert.equal(await page.locator("#practice-option-D").isChecked(), true);
    assert.equal((await saved(page, hardExam.id)).current.deadline, before.deadline);
    await evidence(page, "dificil-pratica-desktop", { fullPage: false });
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    assert.equal(await page.locator("[data-practice-question-note]").innerText(), hardExam.questions[0].locales.en.note);
    assert.ok(await page.locator(".practice-option-feedback a").count());
    await page.reload();
    await page.locator('[data-practice-action="resume"]').click();
    assert.equal(await prompt.getAttribute("lang"), "en");
    assert.equal(await flag.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#practice-option-D").isChecked(), true);
    assert.equal((await saved(page, hardExam.id)).current.deadline, before.deadline);
    assert.equal(await saved(page, practiceExams[0].id), null);
    assert.deepEqual(desktop.errors, []);
  } finally { await desktop.close(); }

  const mobile = await open({ requestedPath: practiceExamPath(hardExam), width: 390, height: 844 });
  try {
    const { page } = mobile;
    await startExam(page);
    await page.locator("#practice-language").click();
    assert.equal(await page.locator("#practice-question-title").getAttribute("lang"), "en");
    assert.equal(await page.getByRole("button", { name: "Dica", exact: true }).count(), 0);
    assert.equal(await page.locator(".practice-option-feedback, #practice-question-title mark").count(), 0);
    assert.equal(await page.locator(".practice-focus").count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    if (process.env.PRACTICE_EVIDENCE) await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await evidence(page, "dificil-exame-mobile", { fullPage: false });
    await finish(page);
    await page.getByRole("heading", { name: "Desempenho por domínio", exact: true }).waitFor();
    assert.equal(await page.locator(".practice-breakdown li").count(), 4);
    await page.locator(".practice-review > details").first().locator(":scope > summary").click();
    assert.ok(await page.locator(".practice-review > details[open] .practice-option-feedback a").count());
    assert.equal((await saved(page, hardExam.id)).history[0].examId, hardExam.id);
    assert.deepEqual(mobile.errors, []);
  } finally { await mobile.close(); }
});

for (const [exam, answers, capture] of [
  [secondHardExam, "A", "dificil-02-pratica-mobile"],
  [thirdHardExam, "C", "dificil-03-pratica-mobile"],
  [fourthHardExam, "D", "dificil-04-pratica-mobile"],
  [fifthHardExam, "A", "dificil-05-pratica-mobile"],
  [sixthHardExam, "CE", "dificil-06-pratica-mobile"],
  [easyExam, "C", "facil-01-pratica-mobile"],
  [secondEasyExam, "C", "facil-02-pratica-mobile"],
  [thirdEasyExam, "D", "facil-03-pratica-mobile"],
  [fourthEasyExam, "D", "facil-04-pratica-mobile"],
  [fifthEasyExam, "BD", "facil-05-pratica-mobile"],
  [sixthEasyExam, "A", "facil-06-pratica-mobile"],
  [veryHardExam, "C", "muito-dificil-01-pratica-mobile"],
  [secondVeryHardExam, "C", "muito-dificil-02-pratica-mobile"],
  [thirdVeryHardExam, "BC", "muito-dificil-03-pratica-mobile"],
  [fourthVeryHardExam, "B", "muito-dificil-04-pratica-mobile"],
  [fifthVeryHardExam, "C", "muito-dificil-05-pratica-mobile"],
  [sixthVeryHardExam, "A", "muito-dificil-06-pratica-mobile"],
  [thirdIntermediateExam, "C", "intermediario-03-pratica-mobile"],
  [fourthIntermediateExam, "C", "intermediario-04-pratica-mobile"],
  [fifthIntermediateExam, "AC", "intermediario-05-pratica-mobile"],
  [sixthIntermediateExam, "C", "intermediario-06-pratica-mobile"],
]) test(`${exam.title} (${exam.difficultyId}) corrige a primeira questão bilíngue e salva a tentativa no próprio banco`, async () => {
  const c = await open({ requestedPath: `clf-c02/${exam.difficultyId}`, width: 390, height: 844 }), { page } = c;
  try {
    await openExamCard(page, exam);
    await startStudy(page);
    const question = exam.questions[0];
    const selected = [...answers].map((answer) => page.locator(`#practice-option-${answer}`));
    await page.getByRole("button", { name: "Dica", exact: true }).click();
    await page.locator("#practice-language").click();
    const prompt = page.locator("#practice-question-title");
    assert.equal(await prompt.innerText(), question.locales.en.prompt);
    assert.ok(await prompt.locator("mark").count());
    for (const option of selected) await option.check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    assert.equal(await page.locator("[data-practice-question-note]").innerText(), question.locales.en.note);
    assert.ok(await page.locator(".practice-option-feedback a").count());
    const stored = (await saved(page, exam.id)).current;
    assert.equal(stored.examId, exam.id);
    assert.equal(practiceResult(stored).correct, 1);
    for (const other of practiceExams.filter(({ id }) => id !== exam.id)) {
      assert.equal(await saved(page, other.id), null);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await evidence(page, capture, { fullPage: false });
    await page.reload();
    await page.locator('[data-practice-action="resume"]').click();
    assert.equal(await prompt.getAttribute("lang"), "en");
    for (const option of selected) assert.equal(await option.isChecked(), true);
    assert.deepEqual((await saved(page, exam.id)).current, stored);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("links diretos, reload e voltar recuperam o nível correto e recusam rotas indisponíveis", async () => {
  const path = `clf-c02/unclassified/${practiceExams[0].id}`;
  const c = await open({ requestedPath: path, cohorts: false }), { page } = c;
  try {
    assert.equal(await page.getByRole("heading", { name: "Simulado 1", exact: true }).count(), 1);
    assert.deepEqual(await page.locator(".practice-breadcrumbs li").allTextContents(),
      ["Simulados AWS", "Cloud Practitioner", "Intermediário", "Simulado 1"]);
    assert.equal(practicePath(new URL(page.url()).search), path);
    await backToIntermediateList(page);
    assert.equal(practicePath(new URL(page.url()).search), "clf-c02/intermediate");
    await openExamCard(page, practiceExams[1]);
    assert.equal(practicePath(new URL(page.url()).search), practiceExamPath(practiceExams[1]));
    await page.reload();
    await page.getByRole("heading", { name: "Simulado 2", exact: true }).waitFor();
    await page.goBack();
    await page.getByRole("heading", { name: "Intermediário", exact: true }).waitFor();
    await page.getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha a dificuldade", exact: true }).waitFor();
    await page.goBack();
    await page.getByRole("heading", { name: "Intermediário", exact: true }).waitFor();

    for (const [badPath, screen, info] of [
      ["aif-c01/easy/inexistente", "Simulados AWS", "AWS Certified AI Practitioner · Em breve"],
      ["inexistente", "Simulados AWS", "Certificação não encontrada."],
      ["clf-c02/inexistente", "AWS Certified Cloud Practitioner", "Dificuldade não encontrada."],
      ["clf-c02/very-hard/inexistente", "Muito difícil", "Simulado indisponível nesta dificuldade."],
      [`clf-c02/easy/${practiceExams[0].id}`, "Fácil", "Simulado indisponível nesta dificuldade."],
    ]) {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: badPath }));
      await page.getByRole("heading", { name: screen, exact: true }).waitFor();
      assert.equal(await page.getByText(info, { exact: true }).isVisible(), true);
      assert.equal(await page.locator("#practice-setup, .practice-attempt-header").count(), 0);
      const expected = {
        "Fácil": [easyExam, secondEasyExam, thirdEasyExam, fourthEasyExam, fifthEasyExam, sixthEasyExam],
        "Muito difícil": [veryHardExam, secondVeryHardExam, thirdVeryHardExam, fourthVeryHardExam, fifthVeryHardExam, sixthVeryHardExam],
      }[screen] || [];
      const links = await page.locator("[data-practice-entry]").evaluateAll((elements) => elements.map((element) => element.href));
      assert.deepEqual(links.map((href) => practicePath(new URL(href).search)), expected.map(practiceExamPath));
    }
    assert.equal(await saved(page), null, "consultar rotas não cria tentativas");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("níveis com conteúdo separam os conjuntos e permitem os modos de prática e exame", async () => {
  const c = await open({ catalog: true, recommendedIntermediate: true }), { page } = c;
  try {
    await practitionerLink(page).click();
    assert.equal(await page.getByText("Alinhado com a prova", { exact: true }).count(), 1);
    await page.getByRole("link", { name: "Ver simulados de dificuldade Muito difícil", exact: true }).click();
    assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(),
      ["Simulado 1", "Simulado 2", "Simulado 3", "Simulado 4", "Simulado 5", "Simulado 6"]);
    await page.getByRole("link", { name: "Iniciar simulado — Simulado 1", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha seu modo de teste", exact: true }).waitFor();
    await page.locator("#practice-mode-study").check();
    await page.locator("#practice-shuffle").uncheck();
    await page.getByRole("button", { name: "Iniciar prática", exact: true }).click();
    assert.equal(await page.locator(".practice-focus").count(), 1);
    await page.locator("#practice-option-C").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    assert.ok(await page.locator(".practice-option-feedback a").count());
    assert.equal((await saved(page, veryHardExam.id)).current.mode, "study");

    await page.getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
    await intermediateLink(page).click();
    assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(), intermediateTitles);
    await openExamCard(page, sixthIntermediateExam);
    await startExam(page);
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    assert.equal((await saved(page, sixthIntermediateExam.id)).current.mode, "exam");
    assert.equal((await saved(page, sixthIntermediateExam.id)).current.timeLimitMinutes, 90);
    await finish(page);
    await page.getByRole("heading", { name: "Revisão comentada", exact: true }).waitFor();
    await page.locator(".practice-review > details").first().locator(":scope > summary").click();
    assert.ok(await page.locator(".practice-review > details[open] .practice-option-feedback a").count());
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("tentativa e resultado legados reaparecem nos cartões e preservam a resposta salva", async () => {
  const [exam] = practiceExams, key = practiceKey(email, exam.id);
  const c = await open({ requestedPath: "clf-c02/unclassified", cohorts: false }), { page } = c;
  try {
    await page.getByRole("heading", { name: "Intermediário", exact: true }).waitFor();
    const model = freshPractice(exam.id), started = Date.now() - 6000;
    const options = { shuffle: false, count: 10, timeLimitMinutes: null };
    startPractice(model, options, started);
    for (const id of ["A", "B"]) selectPracticeAnswer(model.current, id, started);
    finishPractice(model, started + 1000);
    startPractice(model, options, started + 2000);
    selectPracticeAnswer(model.current, "A", started + 3000);
    const original = model.current.id;
    for (const attempt of [model.current, ...model.history]) {
      delete attempt.examId;
      delete attempt.timeLimitMinutes;
      delete attempt.timerVisible;
    }
    await page.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
    await page.reload();
    const card = page.locator(".practice-exam-card").filter({ has: page.getByRole("heading", { name: exam.title, exact: true }) });
    assert.match(await card.innerText(), /Em andamento[\s\S]*Treinos concluídos\s+1/);
    await card.getByRole("link", { name: "Consultar resultado — Simulado 1", exact: true }).click();
    await page.getByRole("heading", { name: "1 de 10 questões corretas", exact: true }).waitFor();
    await backToIntermediateList(page);
    await card.getByRole("link", { name: "Continuar simulado — Simulado 1", exact: true }).click();
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await page.locator("#practice-option-B").isChecked(), false);
    assert.equal(await page.locator(".practice-focus").count(), 1);
    assert.equal((await saved(page)).current.id, original);
    assert.equal((await saved(page)).history[0].id, model.history[0].id);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("correção por alternativa exige confirmação e conserva a associação após reordenar opções", async () => {
  const c = await open(), { page } = c;
  try {
    await page.evaluate(async (url) => {
      const { practiceExams } = await import(url);
      practiceExams[0].questions[0].options.reverse();
    }, origin + prefix + "practice-content.js");
    const instant = new Date("2026-11-06T12:00:00Z");
    await page.clock.install({ time: instant }); await page.clock.pauseAt(instant);
    await startStudy(page);
    assert.deepEqual(await page.locator(".practice-options input").evaluateAll((nodes) => nodes.map((node) => node.value)), ["E", "D", "C", "B", "A"]);
    await page.locator("#practice-option-A").check();
    assert.equal(await page.getByRole("button", { name: "Confirmar resposta", exact: true }).isDisabled(), true);
    await page.locator("#practice-option-C").check();
    assert.equal(await page.locator(".practice-option-feedback, .practice-options a").count(), 0);
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    assert.equal(await page.locator(".practice-options .practice-option-feedback").count(), 5);
    assert.equal(await page.locator(".practice-options .is-incorrect").count(), 1);
    for (const option of practiceQuestions[0].options) {
      const card = page.locator(`[data-option-key="${option.key}"]`);
      assert.ok((await card.innerText()).includes(option.explanation));
      assert.deepEqual(await card.locator("a").evaluateAll((links) => links.map((link) => link.href)), option.references.map((reference) => reference.url));
      assert.equal(await card.locator("a").first().getAttribute("target"), "_blank");
      assert.match(await card.locator("a").first().getAttribute("rel"), /noopener/);
    }
    assert.match(await page.locator('.practice-option:has(#practice-option-A)').innerText(), /Sua escolha · Correta/);
    assert.match(await page.locator('.practice-option:has(#practice-option-C)').innerText(), /Sua escolha · Incorreta/);
    assert.match(await page.locator('.practice-option:has(#practice-option-B)').innerText(), /Resposta correta · Não selecionada/);
    assert.match(await page.locator('.practice-option:has(#practice-option-D)').innerText(), /— Não selecionada/);
    assert.equal(await page.getByRole("link", { name: "Entender o erro" }).getAttribute("href"), "#practice-option-reason-C");
    assert.equal(await page.evaluate(() => document.activeElement.id), "practice-explanation");
    const focus = await page.locator("#practice-explanation").boundingBox();
    assert.ok(focus.y >= -1 && focus.y < 900, "resumo da mesma questão recebe foco na área visível");
    const deadline = (await saved(page)).current.deadline;
    let documentRequests = 0;
    await c.context.route("https://aws.amazon.com/**", (route) => {
      documentRequests++;
      return route.fulfill({ contentType: "text/html", body: '<html lang="pt-BR"><head><link rel="icon" href="data:,"><title>Referência fictícia</title></head><body>Documento oficial simulado pelo teste.</body></html>' });
    });
    assert.equal(documentRequests, 0);
    const toggle = page.getByRole("switch", { name: "Mostrar tempo", exact: true });
    await toggle.uncheck();
    const opened = page.waitForEvent("popup");
    await page.locator('.practice-option:has(#practice-option-A) a').first().click();
    const popup = await opened; await popup.waitForLoadState("domcontentloaded");
    await popup.bringToFront();
    // Simula a suspensão dos callbacks em segundo plano: muda a hora real sem executar ticks.
    await page.clock.setSystemTime(new Date(instant.getTime() + 60000)); await popup.close();
    assert.equal(documentRequests, 1, "documentação só é consultada ao acionar o link");
    assert.equal((await saved(page)).current.deadline, deadline);
    await toggle.check(); assert.equal(await page.locator("#practice-clock").innerText(), "89:00");
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    await page.locator("#practice-option-A").check();
    assert.equal(await page.locator(".practice-option-feedback").count(), 0, "resposta única também aguarda confirmação");
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    assert.match(await page.locator('.practice-option:has(#practice-option-C)').innerText(), /Resposta correta · Não selecionada/);
    assert.equal(await page.locator(".practice-option-feedback").count(), 4);
    await finish(page);
    await page.getByRole("heading", { name: "0 de 65 questões corretas", exact: true }).waitFor();
    assert.deepEqual(c.external, [], "referências não geram requisições externas na renderização");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("exame não revela gabarito, comentários ou referências antes da finalização; revisão mantém todas as alternativas", async () => {
  const c = await open(), { page } = c;
  try {
    await startExam(page);
    await page.locator(".practice-options input").first().check();
    assert.equal(await page.locator(".practice-option-feedback, .practice-answer-summary, .practice-options a, .practice-option.is-correct, .practice-option.is-incorrect").count(), 0);
    assert.equal(await page.getByRole("button", { name: "Confirmar resposta", exact: true }).count(), 0);
    await page.evaluate(async (url) => { const handlers = await import(url); handlers.action("check"); }, origin + prefix + "handlers/practice.js");
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    await finish(page);
    await page.getByRole("button", { name: "Todas (65)", exact: true }).click();
    const details = page.locator(".practice-review > details").first(); await details.locator(":scope > summary").click();
    const attempt = (await saved(page)).current, question = practiceQuestions.find(({ id }) => id === attempt.questionIds[0]);
    assert.equal(await details.locator(".practice-option-feedback").count(), question.options.length);
    assert.equal(await details.locator(".practice-answer-summary").count(), 1);
    for (const option of question.options) assert.ok((await details.locator(`[data-option-key="${option.key}"]`).innerText()).includes(option.explanation));
    assert.deepEqual(c.external, []); assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("revisão de alternativa legada sem referências mostra a falta sem usar o link complementar como substituto", async () => {
  const c = await open(), { page } = c;
  try {
    await page.evaluate(async (url) => {
      const { practiceExams } = await import(url);
      delete practiceExams[0].questions[0].options[0].references;
    }, origin + prefix + "practice-content.js");
    await startStudy(page);
    await page.locator("#practice-option-A").check(); await page.locator("#practice-option-B").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    const card = page.locator(`[data-option-key="${practiceQuestions[0].options[0].key}"]`);
    assert.equal(await card.locator("a").count(), 0);
    assert.match(await card.innerText(), /Referência específica indisponível/);
    assert.ok((await card.innerText()).includes(practiceQuestions[0].options[0].explanation));
    await finish(page); await page.getByRole("button", { name: "Todas (65)", exact: true }).click();
    await page.locator(".practice-review > details").first().locator(":scope > summary").click();
    assert.match(await card.innerText(), /Referência específica indisponível/);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("tempo oculto continua correndo no menu, navegação, reload e retomada; expira e fica isolado por usuário e tentativa", async () => {
  const c = await open(), { page } = c;
  try {
    const instant = new Date("2026-11-06T12:00:00Z");
    await page.clock.install({ time: instant }); await page.clock.pauseAt(instant);
    await startExam(page);
    const original = (await saved(page)).current;
    const toggle = page.getByRole("switch", { name: "Mostrar tempo", exact: true });
    assert.equal(await toggle.isChecked(), true);
    await toggle.uncheck();
    assert.equal(await page.locator("#practice-clock").isVisible(), false);
    assert.equal(await page.getByText(/^Tempo oculto\. A contagem continua\. A tentativa termina/).isVisible(), true);
    await page.clock.fastForward(60000);
    await page.getByRole("button", { name: "Abrir menu de navegação", exact: true }).click();
    await page.clock.fastForward(60000); await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.getElementById("practice-navigation").open);
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    assert.equal(await toggle.isChecked(), false);
    await toggle.check(); assert.equal(await page.locator("#practice-clock").innerText(), "88:00");
    await toggle.uncheck();
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await page.clock.fastForward(60000);
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    await page.reload(); await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    const restored = (await saved(page)).current;
    assert.equal(restored.timerVisible, false);
    for (const key of ["id", "deadline", "startedAt", "timeLimitMinutes"]) assert.equal(restored[key], original[key]);
    assert.equal(await toggle.isChecked(), false);
    await page.route("**/api/me", (route) => route.fulfill({ json: { email: "other@example.test", roles: ["student"] } }));
    await page.reload(); await startExam(page);
    assert.equal(await toggle.isChecked(), true, "outra conta começa com o tempo visível");
    await page.unroute("**/api/me"); await page.reload();
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal(await toggle.isChecked(), false, "a preferência da primeira conta foi mantida");
    await page.getByRole("button", { name: "Abrir menu de navegação", exact: true }).click();
    await page.clock.fastForward(87 * 60000);
    await page.getByRole("heading", { name: "Resultado do simulado completo", exact: true }).waitFor();
    const finished = await saved(page);
    assert.equal(finished.current.completedAt, original.deadline);
    assert.equal(finished.current.timedOut, true); assert.equal(finished.history.length, 1);
    assert.equal(await page.locator(".practice-focus").count(), 0);
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await startExam(page, null);
    assert.equal(await toggle.count(), 0, "tentativa ilimitada não tem controle sem significado");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("primeira configuração tem nomes neutros; retomada mantém a tentativa e nova tentativa depende do histórico deste simulado", async () => {
  const c = await open(), { page } = c;
  try {
    await page.getByRole("button", { name: "Iniciar simulado", exact: true }).click();
    assert.deepEqual(await page.locator(".practice-mode-copy > strong").allTextContents(), ["Modo de prática", "Modo de exame"]);
    assert.doesNotMatch(await page.locator("#practice-setup").innerText(), /Repetir/);
    assert.equal(await page.getByRole("button", { name: "Iniciar exame", exact: true }).count(), 1);
    await page.locator("#practice-mode-exam").check();
    await page.getByRole("button", { name: "Iniciar exame", exact: true }).click();
    const id = (await saved(page)).current.id;
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal((await saved(page)).current.id, id);
    await finish(page);
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    assert.equal(await page.getByRole("button", { name: "Refazer simulado", exact: true }).count(), 1);
    await backToIntermediateList(page);
    await openExamCard(page, practiceExams[1]);
    assert.equal(await page.getByRole("button", { name: "Iniciar simulado", exact: true }).count(), 1);
    assert.equal(await page.getByRole("button", { name: "Refazer simulado", exact: true }).count(), 0);
  } finally { await c.close(); }
});

test("modo foco reutiliza a navegação modal, preserva questão e prazo e restaura o portal ao sair", async () => {
  for (const options of [{ width: 1440 }, { width: 390 }, { width: 320, text: 2 }]) {
    const c = await open(options), { page } = c;
    try {
      assert.equal(await page.locator(".practice-focus").count(), 0);
      await startStudy(page);
      await page.locator("#practice-option-A").check();
      await page.getByRole("button", { name: "Marcar para revisar", exact: true }).click();
      const before = (await saved(page)).current;
      if (options.width === 1440) await evidence(page, "focus-desktop");
      if (options.width === 390) await evidence(page, "focus-mobile");
      await page.evaluate(() => { window.practiceQuestionNode = document.querySelector(".practice-question"); });
      const trigger = page.getByRole("button", { name: "Abrir menu de navegação", exact: true });
      const dialog = page.getByRole("dialog", { name: "Navegação do portal", exact: true });
      await trigger.click();
      if (options.width === 390) await evidence(page, "menu-mobile", { fullPage: false });
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.equal(await dialog.evaluate((el) => el.matches(":modal")), true);
      assert.equal(await page.locator(".sidebar").count(), 1, "não duplica a navegação");
      const menuMetrics = await dialog.evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth,
        labels: [...el.querySelectorAll(".nav-label")].map((label) => { const rect = label.getBoundingClientRect(); return { text: label.textContent, width: rect.width, height: rect.height }; }) }));
      assert.ok(menuMetrics.scroll <= menuMetrics.width + 1, JSON.stringify(menuMetrics));
      assert.ok(menuMetrics.labels.every((label) => label.width > 5 && label.height > 5), "rótulos completos do menu ficam visíveis também no celular");
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press("Tab");
        assert.equal(await dialog.evaluate((el) => el.contains(document.activeElement)), true);
      }
      await page.evaluate(() => document.getElementById("practice-option-B").focus());
      assert.equal(await dialog.evaluate((el) => el.contains(document.activeElement)), true, "conteúdo de fundo é inerte");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.getElementById("practice-menu-toggle").getAttribute("aria-expanded") === "false");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert.equal(await trigger.evaluate((el) => el === document.activeElement), true);
      assert.equal(await page.evaluate(() => window.practiceQuestionNode === document.querySelector(".practice-question")), true);
      assert.deepEqual((await saved(page)).current, before);
      await trigger.click(); await page.getByRole("button", { name: "Fechar menu", exact: true }).click();
      await page.waitForFunction(() => document.getElementById("practice-menu-toggle").getAttribute("aria-expanded") === "false");
      assert.equal(await trigger.evaluate((el) => el === document.activeElement), true);
      await trigger.click(); await dialog.getByRole("button", { name: "Guia do curso", exact: true }).click();
      assert.equal(await page.locator(".practice-focus").count(), 0);
      assert.equal(await page.locator(".layout > .sidebar").count(), 1);
      await openCatalog(page);
      await openIntermediateList(page);
      await openExamCard(page, practiceExams[0]);
      await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
      assert.equal(await page.locator(".practice-focus").count(), 1);
      assert.deepEqual((await saved(page)).current, before);
      await page.reload(); await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
      assert.equal(await page.locator(".practice-focus").count(), 1);
      assert.deepEqual((await saved(page)).current, before);
      await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
      assert.equal(await page.locator(".practice-focus").count(), 0);
      assert.equal(await page.locator(".layout > .sidebar").count(), 1);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("estudo corrige seleção dupla, mantém respostas, revisa erros e inicia novo estudo com os erros", async () => {
  const c = await open(), { page } = c;
  try {
    const calls = [...c.calls]; await evidence(page, "home-desktop");
    await startStudy(page);
    await page.locator("#practice-option-A").check();
    assert.equal(await page.locator("#practice-explanation").count(), 0, "sem correção enquanto a seleção está incompleta");
    await page.locator("#practice-option-B").check();
    assert.equal(await page.locator("#practice-option-C").isDisabled(), true);
    assert.equal(await page.locator("#practice-explanation").count(), 0, "selecionar não revela o gabarito");
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), "practice-explanation");
    await evidence(page, "feedback-desktop");
    await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
    await page.locator("#practice-option-C").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    await page.getByRole("button", { name: "Questão anterior", exact: true }).click();
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await page.locator("#practice-option-A").isDisabled(), true);
    await page.getByRole("button", { name: "Marcar para revisar", exact: true }).click();
    assert.equal(await page.getByRole("button", { name: "Marcada para revisar", exact: true }).getAttribute("aria-pressed"), "true");
    await finish(page);
    await page.getByRole("heading", { name: "2 de 65 questões corretas", exact: true }).waitFor();
    assert.equal(await page.locator(".practice-review > details").count(), 63);
    await page.getByRole("button", { name: "Todas (65)", exact: true }).click();
    assert.equal(await page.locator(".practice-review > details").count(), 65);
    await evidence(page, "result-desktop");
    await page.getByRole("button", { name: "Repetir estas questões", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha seu modo de teste", exact: true }).waitFor();
    await page.locator("#practice-mode-exam").check();
    await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click();
    const next = (await saved(page)).current;
    assert.equal(next.questionIds.length, 63);
    assert.equal(next.mode, "exam");
    assert.equal(next.questionIds.some((id) => [1, 2].includes(id)), false);
    assert.deepEqual(c.calls, calls);
    await page.reload(); await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.deepEqual((await saved(page)).current.questionIds, next.questionIds);
    assert.deepEqual(c.calls.slice(calls.length), ["GET /api/me", "GET /api/cohorts"]);
    assert.deepEqual(c.errors, []); assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

for (const { width, height, hasTouch } of [{ width: 320, height: 800, hasTouch: false }, { width: 390, height: 844, hasTouch: true }]) {
  test(`início do enunciado a 200% com ${hasTouch ? "toque" : "teclado"} em ${width} px, rotação e retomada`, async () => {
    const exam = thirdIntermediateExam;
    const c = await open({ width, height, text: 2, hasTouch, requestedPath: practiceExamPath(exam),
      clockAt: new Date("2026-12-03T12:00:00Z") }), { page } = c;
    const navigate = async (name) => {
      const button = page.getByRole("button", { name, exact: true });
      if (hasTouch) await button.tap();
      else { await button.focus(); await page.keyboard.press("Enter"); }
    };
    const checkStart = async (index) => {
      const title = page.locator("#practice-question-title");
      assert.equal(await title.innerText(), exam.questions[index].prompt);
      const start = await title.evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        const first = range.getClientRects()[0];
        return { focused: document.activeElement === node, top: first.top, height: node.getBoundingClientRect().height,
          visible: node.contains(document.elementFromPoint(first.left + 1, first.top + first.height / 2)) };
      });
      assert.ok(start.focused && start.top >= 0 && start.visible, `Questão ${index + 1}: ${JSON.stringify(start)}`);
      return start.height;
    };
    try {
      await startStudy(page);
      const before = (await saved(page, exam.id)).current;
      let tallest = await checkStart(0);
      const offset = await page.evaluate(() => { window.scrollBy(0, 150); return window.scrollY; });
      await page.clock.fastForward(3000);
      assert.equal(await page.locator("#practice-clock").innerText(), "89:57");
      assert.equal(await page.evaluate(() => window.scrollY), offset, "o relógio respeita a rolagem do aluno");
      for (let index = 1; index < 8; index++) {
        await navigate("Próxima questão");
        tallest = Math.max(tallest, await checkStart(index));
        if (index === 2) await evidence(page, `enunciado-${width}-200`, { fullPage: false });
      }
      assert.ok(tallest > height, "o percurso inclui enunciado maior que a tela");
      await page.setViewportSize({ width: height, height: width });
      await navigate("Questão anterior");
      await checkStart(6);
      await page.locator("#practice-option-A").check();
      await page.setViewportSize({ width, height });
      await navigate("Próxima questão");
      await checkStart(7);
      await navigate("Questão anterior");
      const promptHeight = await checkStart(6);
      // O texto cabe por pouco, mas a margem de rolagem ainda pode cortar a primeira linha.
      await page.setViewportSize({ width, height: Math.ceil(promptHeight) + 1 });
      await navigate("Próxima questão");
      await navigate("Questão anterior");
      await checkStart(6);
      await page.setViewportSize({ width, height });
      await page.reload();
      await navigate("Continuar simulado");
      await checkStart(6);
      assert.equal(await page.locator("#practice-option-A").isChecked(), true);
      const restored = (await saved(page, exam.id)).current;
      for (const key of ["id", "deadline", "startedAt"]) assert.equal(restored[key], before[key]);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  });
}

test("a sequência de Tab alcança seleção, confirmação, avanço e explicação sem encobrir o foco no celular", async () => {
  const c = await open({ width: 390, height: 844 }), { page } = c;
  const focused = page.locator(":focus");
  const tab = async () => {
    await page.keyboard.press("Tab");
    assert.ok(await focused.evaluate((item) => {
      return [...item.getClientRects()].some(({ left, right, top, bottom }) => {
        const x = (Math.max(0, left) + Math.min(right, innerWidth)) / 2;
        const y = (Math.max(0, top) + Math.min(bottom, innerHeight)) / 2;
        const visible = document.elementFromPoint(x, y);
        return visible && (item.contains(visible) || visible.contains(item));
      });
    }), `Foco encoberto em ${await focused.evaluate((item) => item.id || item.textContent)}`);
  };
  try {
    await startStudy(page);
    await page.getByRole("heading", { level: 1, name: "Questão 1 de 65" }).waitFor();
    await page.locator("#practice-menu-toggle").focus();
    for (const expected of ["practice-show-time", "home", "request-finish", "practice-hint", "practice-language", "flag", "practice-option-A"]) {
      await tab();
      assert.equal(await focused.evaluate((item) => item.id || item.dataset.practiceAction), expected);
    }
    await page.keyboard.press("Space");
    await tab();
    assert.equal(await focused.getAttribute("id"), "practice-option-B");
    await page.keyboard.press("Space");
    await tab();
    assert.equal(await focused.getAttribute("id"), "practice-check-answer");
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    assert.equal(await page.locator("#practice-selection-hint").count(), 0);
    assert.equal(await page.locator(".practice-question").getAttribute("data-practice-item"), "1");
    assert.equal(await focused.getAttribute("id"), "practice-explanation");
    await tab();
    assert.equal(await focused.innerText(), "Ler a explicação");
    await tab();
    assert.equal(await focused.innerText(), "Próxima questão");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    assert.equal(await focused.getAttribute("id"), "practice-option-reason-A");
    await page.keyboard.press("Shift+Tab");
    assert.equal(await focused.innerText(), "Próxima questão");
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { level: 1, name: "Questão 2 de 65" }).waitFor();
    assert.equal(await focused.getAttribute("id"), "practice-question-title");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("resultado histórico distingue resposta parcial de erro completo e mantém a nota sobre o total", async () => {
  const c = await open({ requestedPath: practiceExamPath(easyExam), width: 390, height: 844 }), { page } = c;
  const bank = easyExam.id, model = freshPractice(bank), now = Date.now();
  const ids = [59, 1, 29, 16, 28, 54, 7, 2, 58, 3];
  const card = (id) => easyExam.questions.find((question) => question.id === id);
  try {
    for (const answered of [8, 0]) {
      const startedAt = now - (answered ? 60000 : 30000);
      startPractice(model, { mode: "study", questionIds: ids, shuffle: false, timeLimitMinutes: 90 }, startedAt);
      ids.slice(0, answered).forEach((id, index) => {
        const { options, correct } = card(id);
        model.current.answers[id] = index < 6 ? correct : [options.find(({ id }) => !correct.includes(id)).id, ...correct.slice(1)];
      });
      model.current.answers[58] = card(58).correct.slice(0, 1);
      finishPractice(model, startedAt + 1000);
    }
    await page.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key: practiceKey(email, bank), data: model });
    await page.reload();
    const before = await saved(page, bank);
    const openHistory = (correct) => page.locator(".practice-history li").filter({ hasText: `${correct}/10 acertos` })
      .getByRole("button", { name: "Ver resultado" }).click();
    const counts = page.locator(".practice-result-counts dd"), rates = page.locator(".practice-result-rates dd");

    await openHistory(6);
    const reviewLink = page.getByRole("link", { name: "Abrir revisão comentada", exact: true });
    assert.ok(await reviewLink.evaluate(async (link) => {
      await document.fonts.ready;
      window.scrollTo({ top: 0, behavior: "instant" });
      const box = link.getBoundingClientRect();
      return box.bottom <= innerHeight && link.contains(document.elementFromPoint(box.x + box.width / 2, box.bottom - 1));
    }));
    await reviewLink.press("Enter");
    assert.equal(await page.locator(":focus").getAttribute("id"), "practice-review-title");
    await page.getByText("Contagem de respostas", { exact: true }).press("Enter");
    assert.ok(await counts.first().isVisible());
    assert.deepEqual(await counts.allTextContents(), ["10", "8", "6", "2", "2"]);
    assert.deepEqual(await rates.allTextContents(), ["60%", "75%"]);
    assert.match(await page.locator(".practice-score-note").innerText(), /nota oficial usa uma escala de 100 a 1.000/);
    const details = page.locator(".practice-review > details");
    assert.match(await details.nth(0).locator(":scope > summary").innerText(), /Questão 7 · Incorreta/);
    assert.match(await details.nth(2).locator(":scope > summary").innerText(), /Questão 9 · Sem resposta completa/);
    await details.nth(0).locator(":scope > summary").press("Enter");
    const answer = details.first().locator(".practice-answer-summary");
    assert.deepEqual(await answer.locator("dt").allInnerTexts(), ["Sua resposta", "Resposta correta"]);
    assert.deepEqual(await answer.locator("dd").allInnerTexts(), [model.history[1].answers[7].join(" + "), card(7).correct.join(" + ")]);
    assert.ok(await details.first().getByRole("heading", { name: "Explicação das alternativas" }).isVisible());
    await details.nth(0).getByRole("link", { name: "Revisar próxima questão" }).press("Enter");
    assert.equal(await details.nth(1).evaluate((item) => item.open && document.activeElement === item.querySelector("summary")), true);
    await details.nth(1).getByRole("link", { name: "Revisar questão anterior" }).click();
    assert.equal(await details.nth(0).evaluate((item) => item.open && document.activeElement === item.querySelector("summary")), true);
    await details.first().getByRole("link", { name: "Voltar aos filtros" }).press("Enter");
    assert.equal(await page.locator(":focus").getAttribute("id"), "practice-review-title");
    await page.getByRole("button", { name: "Todas (10)" }).click();
    await details.first().locator(":scope > summary").press("Enter");
    await details.first().getByRole("link", { name: "Próxima incorreta" }).press("Enter");
    assert.equal(await page.locator(":focus").getAttribute("id"), "practice-review-item-7");
    assert.equal(await details.nth(7).getByRole("link", { name: "Próxima incorreta" }).count(), 0);
    await page.getByRole("link", { name: "Voltar ao resultado" }).press("Enter");
    assert.equal(await page.locator(":focus").getAttribute("id"), "practice-result-title");
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await openHistory(0);
    assert.deepEqual(await counts.allTextContents(), ["10", "0", "0", "0", "10"]);
    assert.deepEqual(await rates.allTextContents(), ["0%", "Sem respostas completas para calcular."]);
    assert.deepEqual(await saved(page, bank), before);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("antes do início, a escolha de modo e tempo funciona por teclado e não inicia o relógio", async () => {
  const c = await open(), { page } = c;
  try {
    await openSetup(page);
    assert.equal(await page.locator("#practice-mode-exam").isChecked(), true);
    assert.equal(await page.getByRole("switch", { name: "Estender tempo", exact: true }).isChecked(), false);
    assert.equal(await page.locator("#practice-time-options").isHidden(), true);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "90 minutos (padrão)");
    await evidence(page, "setup-desktop");
    await page.locator("#practice-mode-exam").focus(); await page.keyboard.press("ArrowLeft");
    assert.equal(await page.locator("#practice-mode-study").isChecked(), true);
    assert.equal(await page.locator("#practice-domain, #practice-count").count(), 0);
    await page.getByRole("switch", { name: "Estender tempo", exact: true }).focus(); await page.keyboard.press("Space");
    assert.equal(await page.locator("#practice-time-135").isChecked(), true);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "135 minutos");
    await evidence(page, "setup-desktop-extended");
    await page.locator("#practice-time-180").check();
    await chooseTime(page, 90);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "90 minutos (padrão)");
    await page.getByRole("switch", { name: "Estender tempo", exact: true }).check();
    assert.equal(await page.locator("#practice-time-180").isChecked(), true);
    await page.locator("#practice-time-none").check();
    await page.locator("#practice-mode-study").check();
    assert.match(await page.locator(".practice-setup-summary").innerText(), /Modo de prática · Sem limite de tempo/);
    assert.equal((await saved(page)).current, null);
    assert.equal(await page.locator("#practice-clock").count(), 0);
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    assert.equal((await saved(page)).current, null);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("135, 180 minutos e tempo ilimitado continuam corretos após 90 minutos e recarga", async () => {
  for (const minutes of [135, 180, null]) {
    const c = await open(), { page } = c;
    try {
      await page.clock.install(); await startExam(page, minutes);
      const initial = (await saved(page)).current;
      assert.equal(initial.timeLimitMinutes, minutes);
      if (minutes === null) assert.equal(await page.locator("#practice-clock").count(), 0);
      else assert.equal(await page.locator("#practice-clock").innerText(), `${minutes}:00`);
      await page.clock.fastForward(90 * 60000);
      assert.equal(await page.locator("#practice-question-title").isVisible(), true);
      await page.reload(); await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
      const resumed = (await saved(page)).current;
      assert.equal(resumed.deadline, initial.deadline); assert.equal(resumed.timeLimitMinutes, minutes);
      assert.equal(await page.locator(".practice-option-feedback").count(), 0);
      if (minutes === null) {
        await page.clock.fastForward(4 * 60 * 60000);
        assert.equal((await saved(page)).current.completedAt, null);
        await finish(page);
        assert.equal((await saved(page)).current.timedOut, false);
      } else {
        await page.clock.fastForward((minutes - 90) * 60000 + 1);
        await page.getByRole("heading", { name: "Resultado do simulado completo", exact: true }).waitFor();
        assert.equal((await saved(page)).current.timedOut, true);
      }
      assert.equal((await saved(page)).history.length, 1);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("simulado retoma o mesmo prazo, mantém foco durante o relógio e conclui uma única vez no limite", async () => {
  const c = await open(), { page } = c;
  try {
    await page.clock.install();
    await startExam(page);
    assert.equal(await page.locator("#practice-clock").innerText(), "90:00");
    const initial = (await saved(page)).current;
    await page.locator("#practice-option-A").check();
    await page.locator("#practice-option-A").focus();
    await page.clock.fastForward(3000);
    assert.equal(await page.evaluate(() => document.activeElement.id), "practice-option-A");
    assert.equal(await page.getByRole("button", { name: "Conferir resposta", exact: true }).count(), 0);
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    await page.reload();
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal((await saved(page)).current.deadline, initial.deadline);
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    await page.clock.fastForward(5400001);
    await page.getByRole("heading", { name: "Resultado do simulado completo", exact: true }).waitFor();
    const model = await saved(page);
    assert.equal(model.current.timedOut, true); assert.equal(model.history.length, 1);
    await page.clock.fastForward(60000); assert.equal((await saved(page)).history.length, 1);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("filtro por domínio, cancelamento de descarte e conta sem turma funcionam sem requisições acadêmicas", async () => {
  const c = await open({ cohorts: false }), { page } = c;
  try {
    const calls = [...c.calls];
    await configureQuick(page, practiceExams[0], { domain: "2", limit: "20" });
    await page.getByRole("button", { name: "Iniciar treino", exact: true }).click();
    const ids = (await saved(page)).current.questionIds;
    assert.equal(ids.length, Math.min(20, practiceQuestions.filter((question) => question.domain === "2").length));
    assert.ok(ids.every((id) => practiceQuestions[id - 1].domain === "2"));
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await page.getByRole("button", { name: "Descartar tentativa", exact: true }).click();
    await page.getByRole("button", { name: "Continuar respondendo", exact: true }).click();
    assert.ok((await saved(page)).current);
    await page.getByRole("button", { name: "Descartar tentativa", exact: true }).click();
    await page.locator(".practice-confirm").getByRole("button", { name: "Descartar tentativa", exact: true }).click();
    assert.equal((await saved(page)).current, null);
    assert.deepEqual(c.calls, calls); assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("dois simulados têm seleção, gabaritos, retomada e históricos independentes em PT-BR", async () => {
  const c = await open(), { page } = c;
  const [first, second] = practiceExams;
  try {
    await backToIntermediateList(page);
    assert.equal(await page.locator(".practice-exam-card").count(), intermediateTitles.length);
    await openExamCard(page, first);
    await startStudy(page);
    await page.locator("#practice-option-A").check(); await page.locator("#practice-option-B").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    const firstAttempt = (await saved(page, first.id)).current;
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await backToIntermediateList(page);
    await openExamCard(page, second);
    assert.equal(await page.getByRole("button", { name: "Continuar simulado", exact: true }).count(), 0);
    await evidence(page, "second-exam-home-desktop");
    await openSetup(page);
    assert.equal(await page.getByRole("switch", { name: "Estender tempo", exact: true }).isChecked(), false);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "90 minutos (padrão)");
    await page.locator("#practice-mode-study").check(); await page.locator("#practice-shuffle").uncheck();
    await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click();
    assert.match(await page.locator("#practice-question-title").innerText(), /failover de DNS/);
    assert.equal(await page.locator("#practice-option-D").getAttribute("type"), "radio");
    await page.locator("#practice-option-D").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    const url = await page.locator('.practice-option:has(#practice-option-D) a').getAttribute("href");
    assert.match(url, /^https:\/\/docs\.aws\.amazon\.com\/pt_br\//);
    await evidence(page, "second-exam-explanation-desktop");
    await page.reload();
    assert.equal(practicePath(new URL(page.url()).search), practiceExamPath(second));
    await page.getByRole("heading", { name: second.title, exact: true }).waitFor();
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal(await page.locator("#practice-option-D").isChecked(), true);
    await finish(page);
    await page.getByRole("heading", { name: "1 de 65 questões corretas", exact: true }).waitFor();
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    assert.equal(await page.locator(".practice-history li").count(), 1);
    await backToIntermediateList(page);
    await openExamCard(page, first);
    assert.equal(await page.locator(".practice-history li").count(), 0);
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await page.locator("#practice-option-B").isChecked(), true);
    assert.equal((await saved(page, first.id)).current.id, firstAttempt.id);
    await finish(page);
    await page.getByRole("heading", { name: "1 de 65 questões corretas", exact: true }).waitFor();
    assert.equal((await saved(page, first.id)).history.length, 1);
    assert.equal((await saved(page, second.id)).history.length, 1);
    assert.deepEqual((await saved(page, first.id)).history[0].answers[1], ["A", "B"]);
    assert.deepEqual((await saved(page, second.id)).history[0].answers[1], ["D"]);
    assert.deepEqual(c.errors, []); assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

test("falha de storage e registro corrompido não impedem responder", async () => {
  for (const options of [{ blockedStorage: true }, { corruptStorage: true }]) {
    const c = await open(options);
    try {
      await startStudy(c.page);
      await c.page.locator("#practice-option-A").check(); await c.page.locator("#practice-option-B").check();
      await c.page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
      await c.page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
      if (options.blockedStorage) assert.match(await c.page.locator(".practice-content-note").innerText(), /não pôde ser salvo/);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("interface em celular e texto ampliado não transborda no início, configuração, questão e resultado", async () => {
  // A fonte larga reproduz no macOS o reflow que falhou no CI Linux a 320 px e texto a 200%.
  const wideFont = 'Verdana, "DejaVu Sans", sans-serif';
  for (const options of [{ width: 320 }, { width: 390 }, { width: 320, text: 2 }, { width: 1440, text: 2 }, { width: 320, text: 2, font: wideFont }]) {
    const c = await open(options), { page } = c;
    const fits = async () => {
      const metrics = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth,
        overflow: [...document.querySelectorAll(".practice-page *")].filter((node) => node.getBoundingClientRect().right > innerWidth + 1).slice(0, 8).map((node) => ({ tag: node.tagName, class: node.className, text: node.textContent.slice(0, 80) })),
        modeTextOverflow: [...document.querySelectorAll(".practice-mode-copy > *")].filter((node) => {
          const box = node.closest(".practice-mode-choice").getBoundingClientRect(), range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()].some((rect) => rect.left < box.left - 1 || rect.right > box.right + 1);
        }).map((node) => node.textContent) }));
      if (metrics.scroll > metrics.width + 1 || metrics.modeTextOverflow.length) await evidence(page, `overflow-${options.width}-${options.text || 1}`);
      assert.ok(metrics.scroll <= metrics.width + 1, JSON.stringify({ options, ...metrics }));
      assert.deepEqual(metrics.modeTextOverflow, [], JSON.stringify({ options, ...metrics }));
    };
    try {
      if (options.font) await page.addStyleTag({ content: `:root { --font-ui: ${options.font}; }` });
      await page.evaluate(() => document.fonts.ready);
      await fits(); if (options.width === 390) await evidence(page, "home-mobile");
      await openSetup(page);
      await fits();
      if (options.font) await evidence(page, "setup-mobile-text-200-wide");
      if (options.width === 390) await evidence(page, "setup-mobile");
      await page.getByRole("switch", { name: "Estender tempo", exact: true }).check();
      await fits();
      if (options.width === 390) await evidence(page, "setup-mobile-extended");
      await page.locator("#practice-mode-study").check();
      await page.locator("#practice-shuffle").uncheck();
      await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click(); await fits();
      if (options.width === 390) await evidence(page, "question-mobile");
      await page.locator("#practice-option-A").check(); await page.locator("#practice-option-B").check();
      await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click(); await fits();
      if (options.width === 390) await evidence(page, "feedback-mobile");
      if (options.width === 1440) await evidence(page, "feedback-desktop-text-200", { fullPage: false });
      await finish(page); await fits();
      await page.getByRole("button", { name: "Todas (65)", exact: true }).click();
      await page.locator(".practice-review > details").first().locator(":scope > summary").click(); await fits();
      if (options.width === 390) await evidence(page, "result-mobile");
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

async function checkLibraryArchitecture(library, slug) {
  const { architectureExample: { flow, nodes } } = awsLibraryCertifications[0].services.find((service) => service.slug === slug);
  const diagram = library.locator(".aws-library-flow");
  assert.deepEqual(await diagram.locator("li > span:first-child").allTextContents(), nodes || flow);
  assert.deepEqual(await diagram.locator(".aws-library-flow-arrow").evaluateAll((arrows) =>
    arrows.map((arrow) => arrow.getAttribute("aria-hidden"))), (nodes || flow).slice(1).map(() => "true"));
  if (nodes) assert.deepEqual(await library.locator(".aws-library-flow-detail li").allTextContents(), flow);
}

test("Biblioteca AWS no menu, busca instantânea, filtros e navegação entre serviços", async () => {
  const c = await open({ catalog: true }), { page } = c;
  try {
    const library = page.locator(".aws-library-page");
    const navigation = page.getByRole("navigation", { name: "Menu principal" });
    await navigation.getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
    const studyRoute = () => new URL(page.url()).searchParams.get("biblioteca");
    assert.equal(studyRoute(), "certificacoes");
    const overview = library.locator(".aws-library-cert-card");
    assert.equal(await overview.count(), 4);
    assert.equal(await overview.filter({ hasText: "Em preparação" }).count(), 3);
    const { cards: flashcards } = JSON.parse(await readFile(path.join(root, "data/aws-flashcards/deck.json"), "utf8"));
    assert.deepEqual(await overview.first().locator("dd").allTextContents(), ["111", "34", "30", String(flashcards.length)]);
    await library.getByRole("link", { name: "Ver detalhes para AIF-C01", exact: true }).press("Enter");
    assert.equal(studyRoute(), "aif-c01");
    assert.equal(await library.getByText("Em preparação · 0 conteúdos revisados", { exact: true }).count(), 1);
    assert.equal(await library.getByRole("link", { name: /Guia oficial do exame/ }).count(), 1);
    await page.goBack();
    await library.getByRole("link", { name: "Abrir biblioteca para CLF-C02", exact: true }).press("Enter");
    await library.getByRole("heading", { name: "AWS Certified Cloud Practitioner", exact: true }).waitFor();
    assert.equal(studyRoute(), "clf-c02");
    assert.equal(practicePath(new URL(page.url()).search), null);

    const cards = library.locator('#aws-library-results [data-aws-discovery-ref^="s:"]');
    await library.locator(".aws-library-category-card").first().waitFor();
    assert.equal(await library.locator(".aws-library-category-card").count(), 19);
    assert.equal(await cards.count(), 0);
    await library.getByRole("link", { name: /^Armazenamento/ }).press("Enter");
    assert.equal(studyRoute(), "clf-c02/categorias/storage");
    assert.equal(await library.locator(".aws-library-category-card").count(), 0);
    assert.equal(await cards.count(), 8);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const filters = library.locator(".aws-discovery-filter-panel");
    await filters.locator("summary").press("Enter");
    const essentials = filters.getByRole("checkbox", { name: "Essenciais", exact: true });
    await essentials.check();
    assert.ok(await filters.getByText("1 ativo", { exact: true }).isVisible());
    assert.ok(await cards.count() > 0);
    const expected = awsLibraryCertifications[0].services.filter(({ category, examRelevance }) =>
      category === "storage" && examRelevance === "essencial").map(({ slug }) => `s:${slug}`).sort();
    assert.deepEqual((await cards.evaluateAll((items) => items.map(({ dataset }) => dataset.awsDiscoveryRef))).sort(), expected);

    const search = library.getByRole("searchbox", { name: "Buscar na Biblioteca" });
    await search.fill("nenhum-servico-ou-conceito-de-teste");
    assert.equal(await library.locator("#aws-library-result-status").textContent(), "0 conteúdos");
    assert.equal(await search.evaluate((input) => document.activeElement === input), true);
    await library.getByRole("button", { name: "Limpar filtros" }).click();
    assert.equal(await search.inputValue(), "");
    assert.equal(await essentials.isChecked(), false);
    assert.equal(studyRoute(), "clf-c02/categorias/storage");
    assert.equal(await cards.count(), 8);
    await library.getByRole("link", { name: "Voltar às categorias", exact: true }).press("Enter");
    assert.equal(await library.locator(".aws-library-category-card").count(), 19);
    await library.locator('.aws-library-category-card[data-aws-library-path="clf-c02/categorias/compute"]').press("Enter");
    assert.equal(studyRoute(), "clf-c02/categorias/compute");
    assert.equal(await cards.count(), 5);
    await search.fill("filas de mensagens");
    const sqs = library.getByRole("link", { name: "Amazon SQS (Simple Queue Service)", exact: true });
    assert.ok(await sqs.isVisible(), "a busca de uma categoria é global");
    await search.fill("");
    assert.equal(await sqs.count(), 0);
    assert.equal(await cards.count(), 5, "limpar a busca retorna à categoria corrente");
    await search.fill("amazon EC2");
    await filters.locator("summary").press("Enter");
    await essentials.check();
    const ec2 = library.getByRole("link", { name: "Amazon EC2 (Elastic Compute Cloud)", exact: true });
    await ec2.focus();
    await ec2.press("Enter");
    assert.equal(studyRoute(), "clf-c02/ec2");
    // V5 (#99): depois da Analogia, Aprofundar reúne os blocos recolhidos e Praticar reúne a prática.
    await library.locator("#aws-library-related-foundations").waitFor({ state: "attached" });
    await library.locator("summary#aws-library-related-comparisons").waitFor();
    assert.deepEqual(await library.locator(".aws-library-detail-section > h2").allTextContents(), [
      "O que é", "Para que serve", "Exemplo concreto", "Arquitetura e fluxo", "Explore como funciona", "Analogia",
      "Aprofundar", "Praticar",
    ]);
    assert.deepEqual(await library.locator(".aws-service-disclosure-title").allTextContents(), [
      "Pegadinhas e pontos de atenção", "Serviços e fundamentos relacionados", "Comparações", "Referências oficiais",
    ]);
    assert.deepEqual(await library.locator(".aws-library-architecture-fields dt").allTextContents(), [
      "Cenário", "Componentes", "Como funciona", "Resultado",
    ]);
    await checkLibraryArchitecture(library, "ec2");
    const figure = library.locator("[data-aws-diagram-service=ec2] .aws-diagram");
    await figure.waitFor();
    assert.ok(await figure.locator(".aws-svg-node image").count() >= 6);
    const image = library.locator(".aws-library-detail-heading img");
    await image.evaluate((img) => img.decode());
    assert.match(await image.getAttribute("src"), /releases\/practice-test\/assets\/aws-icons\/services\/ec2.svg$/);
    const expand = figure.getByRole("button", { name: /Ampliar diagrama/ });
    await expand.press("Enter");
    assert.ok(await figure.getByRole("dialog").locator("svg").isVisible());
    await page.keyboard.press("Escape");
    assert.equal(await expand.evaluate((button) => button === document.activeElement), true);
    // Na EC2, o exemplo da ficha repete o diagrama e fica em "Aprofundar": abre antes de medir o percurso.
    await library.locator(".aws-library-deepen").filter({ has: page.locator(".aws-library-flow") }).evaluate((details) => { details.open = true; });
    const desktops = await library.locator(".aws-library-flow-nodes li").evaluateAll((steps) =>
      steps.map((step) => step.getBoundingClientRect().top));
    assert.ok(desktops.length > 1);
    assert.equal(new Set(desktops).size, 1, "percurso em uma linha quando o cartão tem largura");
    assert.match(await library.locator(".aws-library-source-links a").first().getAttribute("href"), /^https:\/\/docs\.aws\.amazon\.com\//);
    await library.locator("summary#aws-library-related").click();
    const related = library.locator(".aws-library-related-links").getByRole("link", { name: "AWS Lambda", exact: true });
    await related.click();
    assert.equal(studyRoute(), "clf-c02/lambda");
    await checkLibraryArchitecture(library, "lambda");
    assert.ok(await library.getByRole("navigation", { name: "Navegar entre serviços" }).getByRole("link").count() > 0);
    await page.goBack();
    await library.getByRole("heading", { name: "Amazon EC2 (Elastic Compute Cloud)", exact: true }).waitFor();
    await library.getByRole("navigation", { name: "Caminho na Biblioteca AWS" }).getByRole("link", { name: "Computação", exact: true }).click();
    assert.equal(studyRoute(), "clf-c02/categorias/compute");
    assert.equal(await search.inputValue(), "amazon EC2");
    assert.equal(await essentials.isChecked(), true);
    assert.ok(await filters.getByText("1 ativo", { exact: true }).isVisible());
    assert.equal(await ec2.count(), 1);
    // #164: na Biblioteca, a seta da barra lateral devolve o menu do perfil.
    await (await portalMenu(page)).getByRole("button", { name: "Simulados AWS", exact: true }).click();
    assert.equal(studyRoute(), null);
    assert.equal(practicePath(new URL(page.url()).search), "");
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

test("Biblioteca AWS abre links diretos sem turma e cabe em celular nos dois temas", async () => {
  const libraryPath = "clf-c02/ec2";
  for (const options of [{ width: 320, text: 2, colorScheme: "dark" }, { width: 390, colorScheme: "light" }]) {
    const c = await open({ ...options, cohorts: false, libraryPath }), { page } = c;
    const library = page.locator(".aws-library-page");
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    try {
      await library.getByRole("heading", { name: "Amazon EC2 (Elastic Compute Cloud)", exact: true }).waitFor();
      // #103: o corpo da ficha aparece com o diagrama (carregado sob demanda), depois do título.
      await library.locator(".aws-library-editorial").waitFor();
      assert.equal(await fits(), true, JSON.stringify(options));
      await checkLibraryArchitecture(library, "ec2");
      const mobile = await library.locator(".aws-library-flow-nodes li").evaluateAll((steps) =>
        steps.map((step) => step.getBoundingClientRect().top));
      assert.equal(new Set(mobile).size, mobile.length, "percurso empilhado nas telas móveis");
      assert.ok(c.calls.every((call) => !call.endsWith("/report")));
      await library.getByRole("navigation", { name: "Caminho na Biblioteca AWS" }).getByRole("link", { name: "CLF-C02", exact: true }).click();
      await library.getByRole("heading", { name: "AWS Certified Cloud Practitioner" }).waitFor();
      await library.getByRole("link", { name: "Ver todos os serviços (A–Z)", exact: true }).click();
      const more = library.getByRole("button", { name: /Mostrar mais serviços/ });
      while (await more.count()) await more.click();
      assert.equal(await library.locator("#aws-discovery-page-list a").count(), 111);
      assert.equal(await fits(), true, JSON.stringify(options));
      const invalid = new URL(page.url());
      invalid.searchParams.set("biblioteca", "clf-c02/servico-inexistente");
      await page.goto(invalid.href);
      await library.getByRole("heading", { name: "Página indisponível" }).waitFor();
      await library.getByRole("link", { name: "Voltar ao catálogo" }).click();
      await library.getByRole("heading", { name: "AWS Certified Cloud Practitioner" }).waitFor();
      assert.deepEqual(c.errors, []);
      assert.deepEqual(c.external, []);
    } finally { await c.close(); }
  }
});

test("VPC exibe o SVG versionado em ambos os temas e alternativa textual", async () => {
  const c = await open({ cohorts: false, libraryPath: "clf-c02/vpc" }), { page } = c;
  try {
    const figure = page.locator('.aws-diagram[data-layout="drawio"]');
    await figure.waitFor();
    for (const theme of ["light", "dark"]) {
      await page.getByLabel("Aparência").selectOption(theme);
      const artwork = figure.locator(`.aws-svg-export-${theme}`);
      assert.ok(await artwork.isVisible());
      const url = await artwork.getAttribute("href");
      assert.equal(new URL(url).pathname, `${prefix}assets/aws-diagrams/vpc-${theme}.svg`);
      const response = await page.request.get(url);
      assert.equal(response.status(), 200);
      assert.match(response.headers()["content-type"], /^image\/svg\+xml/);
    }
    await figure.getByText("Descrição do diagrama", { exact: true }).press("Enter");
    assert.ok(await figure.getByText(/Instância EC2 A → NAT gateway A/).isVisible());
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

test("Fundamentos do CLF-C02 preservam busca, domínio e links entre catálogos", async () => {
  const c = await open({ catalog: true }), { page } = c;
  try {
    const library = page.locator(".aws-library-page");
    await page.getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
    await library.getByRole("link", { name: "Abrir biblioteca para CLF-C02", exact: true }).click();
    // #164 fatia 2: as áreas da Biblioteca ficam no menu contextual da barra lateral.
    const areas = page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" });
    await areas.getByRole("link", { name: "Fundamentos", exact: true }).click();
    await library.locator(".aws-library-domain-card").first().waitFor();
    assert.deepEqual(await library.locator(".aws-library-domain-meta > span:last-child").allTextContents(), ["24%", "30%", "34%", "12%"]);
    assert.equal(new URL(page.url()).searchParams.get("biblioteca"), "clf-c02/fundamentos");
    await library.getByRole("button", { name: /Domínio 2.*Segurança e conformidade/ }).click();
    const search = library.getByRole("searchbox", { name: "Buscar na Biblioteca" });
    await search.fill("shared responsibility");
    const result = library.getByRole("link", { name: "Responsabilidade compartilhada", exact: true });
    await result.focus();
    await page.keyboard.press("Enter");
    const heading = library.getByRole("heading", { name: "Responsabilidade compartilhada", exact: true });
    await heading.waitFor();
    assert.equal(await heading.evaluate((node) => node === document.activeElement), true);
    assert.equal(new URL(page.url()).searchParams.get("biblioteca"), "clf-c02/fundamentos/responsabilidade-compartilhada");
    assert.ok(await library.getByRole("table", { name: "Como a divisão muda com o serviço" }).isVisible());
    await library.getByRole("navigation", { name: "Caminho na Biblioteca AWS" }).getByRole("link", { name: "Fundamentos", exact: true }).click();
    assert.equal(await search.inputValue(), "shared responsibility");
    assert.equal(await library.getByLabel("Domínio", { exact: true }).inputValue(), "2");
    await result.click();
    const linkedServices = library.getByRole("region", { name: "Serviços relacionados", exact: true });
    await linkedServices.getByRole("link", { name: "Amazon EC2", exact: false }).click();
    assert.equal(new URL(page.url()).searchParams.get("biblioteca"), "clf-c02/ec2");
    await library.locator("#aws-library-related-foundations").waitFor({ state: "attached" });
    await library.locator("summary#aws-library-related").click();
    const linkedTopics = library.getByRole("region", { name: "Fundamentos relacionados", exact: true });
    await linkedTopics.getByRole("link", { name: "Responsabilidade compartilhada", exact: false }).click();
    await heading.waitFor();
    await areas.getByRole("link", { name: "Serviços", exact: true }).click();
    await library.getByRole("searchbox", { name: "Buscar na Biblioteca" }).fill("shared responsibility");
    assert.ok(await library.getByRole("region", { name: "Fundamentos", exact: true }).getByRole("link", { name: "Responsabilidade compartilhada", exact: true }).isVisible());
    await areas.getByRole("link", { name: "Fundamentos", exact: true }).click();
    await search.fill("EC2");
    assert.ok(await library.getByRole("region", { name: "Serviços AWS encontrados" }).getByRole("link", { name: /Amazon EC2/ }).isVisible());
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

test("Fundamentos abrem em caminhos de release e mantêm tabela e fluxo legíveis em 320 px", async () => {
  for (const colorScheme of ["light", "dark"]) {
    const c = await open({
      width: 320, height: 740, text: 2, colorScheme, cohorts: false,
      libraryPath: "clf-c02/fundamentos/responsabilidade-compartilhada",
    });
    const { page } = c;
    try {
      const library = page.locator(".aws-library-page");
      const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      await library.getByRole("heading", { name: "Responsabilidade compartilhada", exact: true }).waitFor();
      assert.match(new URL(page.url()).pathname, /^\/releases\//);
      assert.equal(await page.locator("html").getAttribute("data-theme"), colorScheme);
      const table = library.getByRole("table", { name: "Como a divisão muda com o serviço" });
      assert.ok(await table.isVisible());
      assert.equal(await table.locator("tbody tr").count(), 4);
      assert.ok(await table.locator(".aws-library-table-mobile-label").first().isVisible());
      assert.ok(await noOverflow(), `${colorScheme}: tabela e ficha dentro da tela`);
      const url = new URL(page.url());
      url.searchParams.set("biblioteca", "clf-c02/fundamentos/vpc-e-rotas");
      await page.goto(url.href);
      await library.getByRole("heading", { name: "VPC, sub-redes e rotas", exact: true }).waitFor();
      const steps = await library.locator(".aws-library-flow-nodes li").evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top));
      assert.ok(steps.length >= 2);
      assert.equal(new Set(steps).size, steps.length);
      assert.ok(await noOverflow(), `${colorScheme}: fluxo e ficha dentro da tela`);
      const links = library.getByRole("navigation", { name: "Navegar entre fundamentos" }).getByRole("link");
      assert.equal(await links.count(), 2);
      await library.getByRole("navigation", { name: "Caminho na Biblioteca AWS" }).getByRole("link", { name: "Fundamentos", exact: true }).click();
      assert.ok(await noOverflow(), `${colorScheme}: catálogo dentro da tela`);
      assert.ok(c.calls.every((call) => !call.endsWith("/report")));
      assert.deepEqual(c.errors, []);
      assert.deepEqual(c.external, []);
    } finally { await c.close(); }
  }
});
