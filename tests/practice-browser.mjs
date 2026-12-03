// Fluxos reais de estudo/simulado em release estática, com sessão e API fictícias.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { practiceExams } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, selectPracticeAnswer, startPractice } from "../frontend/practice.js";
import { practiceExamPath, practicePath } from "../frontend/practice-navigation.js";
const require = createRequire(import.meta.url);
const practiceQuestions = practiceExams[0].questions;
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist"), prefix = "/releases/practice-test/", email = "student@example.test";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".css": "text/css" };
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
async function open({ width = 1440, text = 1, role = "student", cohorts = true, blockedStorage = false,
  corruptStorage = false, catalog = false, requestedPath = null, classified = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: "pt-BR" });
  const page = await context.newPage(), errors = [], calls = [], external = [];
  page.on("pageerror", (error) => errors.push(error.message));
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
    if (classified && url.pathname.endsWith("/practice-content.js")) {
      const source = await readFile(path.join(root, "practice-content.js"), "utf8");
      const marker = 'bankId: exam.id, certificationId: "clf-c02", difficultyId: null,';
      assert.equal(source.split(marker).length, 2);
      // Os mesmos conjuntos são usados aqui para verificar o fluxo futuro por dificuldade.
      return route.fulfill({ contentType: "text/javascript", body: source.replace(marker,
        'bankId: exam.id, certificationId: "clf-c02", difficultyId: exam.id === exam01.id ? "easy" : "intermediate", alignedWithExam: exam.id === exam02.id,') });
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
  const query = requestedPath === null ? "" : "?" + new URLSearchParams({ simulados: requestedPath });
  await page.goto(origin + prefix + query);
  await page.locator(".page-heading h1").waitFor();
  if (requestedPath === null) {
    await openCatalog(page);
    if (!catalog) {
      await openExistingList(page);
      await openExamCard(page, practiceExams[0]);
    }
  }
  return { page, calls, errors, external, context, close: () => context.close() };
}
async function openCatalog(page) {
  await page.getByRole("button", { name: "Simulados AWS", exact: true }).click();
  await page.getByRole("heading", { name: "Simulados AWS", exact: true }).waitFor();
}
async function openExistingList(page) {
  await page.getByRole("link", { name: "AWS Certified Cloud Practitioner", exact: true }).click();
  await page.getByRole("link", { name: "Ver simulados existentes", exact: true }).click();
  await page.getByRole("heading", { name: "Classificação pendente", exact: true }).waitFor();
}
async function openExamCard(page, exam) {
  await page.locator(".practice-exam-card").getByRole("link", { name: exam.title, exact: true }).click();
  await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
}
async function backToExistingList(page) {
  await page.getByRole("navigation", { name: "Caminho dos simulados" }).getByRole("link", { name: "Classificação pendente", exact: true }).click();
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
const startStudy = async (page, count = "10", domain = "all") => {
  await openSetup(page);
  await page.locator("#practice-domain").selectOption(domain);
  await page.locator("#practice-count").selectOption(count);
  await page.locator("#practice-shuffle").uncheck();
  await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click();
};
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

test("catálogo responsivo agrupa certificações, tem foco visível e abre os simulados existentes por teclado", async () => {
  for (const options of [{ width: 1440 }, { width: 820 }, { width: 390 }, { width: 320, text: 2 }]) {
    const c = await open({ ...options, catalog: true }), { page } = c;
    try {
      assert.deepEqual(await page.locator(".practice-catalog-section > h2").allTextContents(), ["Foundational", "Associate"]);
      assert.equal(await page.locator(".practice-catalog-card").count(), 4);
      assert.deepEqual(await page.locator(".practice-catalog-card.is-upcoming h3").allTextContents(), [
        "AWS Certified AI Practitioner", "AWS Certified Solutions Architect – Associate", "AWS Certified Developer – Associate",
      ]);
      assert.deepEqual(await page.locator(".practice-catalog-card.is-upcoming .practice-exam-code").allTextContents(), ["AIF-C01", "SAA-C03", "DVA-C03"]);
      assert.deepEqual(await page.locator(".practice-catalog-card.is-upcoming .practice-catalog-status").allTextContents(), ["Em breve", "Em breve", "Em breve"]);
      assert.equal(await page.locator(".practice-catalog-card.is-upcoming :is(a, button, [tabindex])").count(), 0);
      assert.equal(await page.locator(".practice-catalog-card.is-available .practice-card-totals").innerText(), "2 simulados · 130 questões únicas");
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 1440) await evidence(page, "catalog-desktop");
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
      const card = page.getByRole("link", { name: "AWS Certified Cloud Practitioner", exact: true });
      assert.equal(await card.evaluate((element) => element === document.activeElement && getComputedStyle(element).outlineWidth !== "0px"), true);
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Escolha a dificuldade", exact: true }).waitFor();
      assert.deepEqual(await page.locator(".practice-level-card h3").allTextContents(), ["Fácil", "Intermediário", "Difícil", "Muito difícil"]);
      assert.deepEqual(await page.locator(".practice-level-card .practice-catalog-status").allTextContents(), Array(4).fill("Em breve"));
      assert.equal(await page.locator(".practice-level-card a, .practice-level-card button").count(), 0);
      assert.equal(await page.getByText("Alinhado com a prova", { exact: true }).count(), 0);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 1440 && process.env.PRACTICE_EVIDENCE) {
        await page.locator(".practice-page h1").blur();
        await evidence(page, "levels-desktop");
      }
      await page.getByRole("link", { name: "Ver simulados existentes", exact: true }).click();
      assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(), ["Simulado 1", "Simulado 2"]);
      assert.equal(await page.getByRole("link", { name: /^Refazer/ }).count(), 0);
      assert.ok(await fits(), JSON.stringify(options));
      if (options.width === 390) await evidence(page, "exams-mobile", { fullPage: false });
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("links diretos, reload e voltar recuperam o nível correto e recusam rotas indisponíveis", async () => {
  const path = practiceExamPath(practiceExams[0]);
  const c = await open({ requestedPath: path, cohorts: false }), { page } = c;
  try {
    assert.equal(await page.getByRole("heading", { name: "Simulado 1", exact: true }).count(), 1);
    assert.deepEqual(await page.locator(".practice-breadcrumbs li").allTextContents(),
      ["Simulados AWS", "Cloud Practitioner", "Classificação pendente", "Simulado 1"]);
    await backToExistingList(page);
    await openExamCard(page, practiceExams[1]);
    await page.reload();
    await page.getByRole("heading", { name: "Simulado 2", exact: true }).waitFor();
    await page.goBack();
    await page.getByRole("heading", { name: "Classificação pendente", exact: true }).waitFor();
    await page.getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha a dificuldade", exact: true }).waitFor();
    await page.goBack();
    await page.getByRole("heading", { name: "Classificação pendente", exact: true }).waitFor();

    for (const [badPath, screen, info] of [
      ["aif-c01/easy/inexistente", "Simulados AWS", "AWS Certified AI Practitioner · Em breve"],
      ["inexistente", "Simulados AWS", "Certificação não encontrada."],
      ["clf-c02/inexistente", "AWS Certified Cloud Practitioner", "Dificuldade não encontrada."],
      ["clf-c02/easy", "Fácil", "Novos simulados serão disponibilizados para esta dificuldade."],
      [`clf-c02/easy/${practiceExams[0].id}`, "Fácil", "Simulado indisponível nesta dificuldade."],
    ]) {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: badPath }));
      await page.getByRole("heading", { name: screen, exact: true }).waitFor();
      assert.equal(await page.getByText(info, { exact: true }).isVisible(), true);
      assert.equal(await page.locator("#practice-setup, .practice-attempt-meta, [data-practice-entry]").count(), 0);
    }
    assert.equal(await saved(page), null, "consultar rotas não cria tentativas");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("níveis com conteúdo separam os conjuntos e permitem os modos de prática e exame", async () => {
  const c = await open({ catalog: true, classified: true }), { page } = c;
  try {
    await page.getByRole("link", { name: "AWS Certified Cloud Practitioner", exact: true }).click();
    assert.equal(await page.getByText("Alinhado com a prova", { exact: true }).count(), 1);
    await page.getByRole("link", { name: "Ver simulados de dificuldade Fácil", exact: true }).click();
    assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(), ["Simulado 1"]);
    await page.getByRole("link", { name: "Iniciar simulado — Simulado 1", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha seu modo de teste", exact: true }).waitFor();
    await page.locator("#practice-count").selectOption("10");
    await page.locator("#practice-shuffle").uncheck();
    await page.getByRole("button", { name: "Iniciar prática", exact: true }).click();
    assert.equal(await page.locator(".practice-focus").count(), 1);
    await page.locator("#practice-option-A").check();
    await page.locator("#practice-option-B").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    assert.ok(await page.locator(".practice-option-feedback a").count());
    assert.equal((await saved(page, practiceExams[0].id)).current.mode, "study");

    await page.getByRole("link", { name: "Cloud Practitioner", exact: true }).click();
    await page.getByRole("link", { name: "Ver simulados de dificuldade Intermediário", exact: true }).click();
    assert.deepEqual(await page.locator(".practice-exam-card h2").allTextContents(), ["Simulado 2"]);
    await openExamCard(page, practiceExams[1]);
    await startExam(page);
    assert.equal(await page.locator(".practice-option-feedback").count(), 0);
    assert.equal((await saved(page, practiceExams[1].id)).current.mode, "exam");
    assert.equal((await saved(page, practiceExams[1].id)).current.timeLimitMinutes, 90);
    await finish(page);
    await page.getByRole("heading", { name: "Revisão comentada", exact: true }).waitFor();
    await page.locator(".practice-review details").first().locator("summary").click();
    assert.ok(await page.locator(".practice-review details[open] .practice-option-feedback a").count());
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("tentativa e resultado legados reaparecem nos cartões e preservam a resposta salva", async () => {
  const [exam] = practiceExams, key = practiceKey(email, exam.id);
  const c = await open({ requestedPath: "clf-c02/unclassified", cohorts: false }), { page } = c;
  try {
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
    assert.match(await card.innerText(), /Em andamento[\s\S]*Tentativas concluídas\s+1[\s\S]*Último resultado\s+10%[\s\S]*Melhor resultado\s+10%/);
    await card.getByRole("link", { name: "Consultar resultado — Simulado 1", exact: true }).click();
    await page.getByRole("heading", { name: "1 de 10 questões corretas", exact: true }).waitFor();
    await backToExistingList(page);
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
    await page.getByRole("heading", { name: "0 de 10 questões corretas", exact: true }).waitFor();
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
    const details = page.locator(".practice-review details").first(); await details.locator("summary").click();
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
    await finish(page); await page.getByRole("button", { name: "Todas (10)", exact: true }).click();
    await page.locator(".practice-review details").first().locator("summary").click();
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
    assert.equal(await page.getByText("Tempo oculto. A contagem continua.", { exact: true }).isVisible(), true);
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
    await page.getByRole("heading", { name: "Resultado da tentativa", exact: true }).waitFor();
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
    assert.equal(await page.getByRole("button", { name: "Iniciar prática", exact: true }).count(), 1);
    await page.locator("#practice-mode-exam").check();
    await page.getByRole("button", { name: "Iniciar exame", exact: true }).click();
    const id = (await saved(page)).current.id;
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal((await saved(page)).current.id, id);
    await finish(page);
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    assert.equal(await page.getByRole("button", { name: "Refazer simulado", exact: true }).count(), 1);
    await backToExistingList(page);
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
      await openExistingList(page);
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
    await page.getByRole("heading", { name: "2 de 10 questões corretas", exact: true }).waitFor();
    assert.equal(await page.locator(".practice-review details").count(), 8);
    await page.getByRole("button", { name: "Todas (10)", exact: true }).click();
    assert.equal(await page.locator(".practice-review details").count(), 10);
    await evidence(page, "result-desktop");
    await page.getByRole("button", { name: "Repetir estas questões", exact: true }).click();
    await page.getByRole("heading", { name: "Escolha seu modo de teste", exact: true }).waitFor();
    await page.locator("#practice-mode-exam").check();
    await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click();
    const next = (await saved(page)).current;
    assert.equal(next.questionIds.length, 8);
    assert.equal(next.mode, "exam");
    assert.equal(next.questionIds.some((id) => [1, 2].includes(id)), false);
    assert.deepEqual(c.calls, calls);
    await page.reload(); await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.deepEqual((await saved(page)).current.questionIds, next.questionIds);
    assert.deepEqual(c.calls.slice(calls.length), ["GET /api/me", "GET /api/cohorts"]);
    assert.deepEqual(c.errors, []); assert.deepEqual(c.external, []);
  } finally { await c.close(); }
});

test("antes do início, a escolha de modo e tempo funciona por teclado e não inicia o relógio", async () => {
  const c = await open(), { page } = c;
  try {
    await openSetup(page);
    assert.equal(await page.locator("#practice-mode-study").isChecked(), true);
    assert.equal(await page.getByRole("switch", { name: "Estender tempo", exact: true }).isChecked(), false);
    assert.equal(await page.locator("#practice-time-options").isHidden(), true);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "90 minutos (padrão)");
    await evidence(page, "setup-desktop");
    await page.locator("#practice-mode-study").focus(); await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("#practice-mode-exam").isChecked(), true);
    assert.equal(await page.locator(".practice-custom-settings").isHidden(), true);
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
        await page.getByRole("heading", { name: "Resultado da tentativa", exact: true }).waitFor();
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
    await page.getByRole("heading", { name: "Resultado da tentativa", exact: true }).waitFor();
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
    await startStudy(page, "all", "2");
    const ids = (await saved(page)).current.questionIds;
    assert.equal(ids.length, practiceQuestions.filter((question) => question.domain === "2").length);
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
    await backToExistingList(page);
    assert.equal(await page.locator(".practice-exam-card").count(), 2);
    await openExamCard(page, first);
    await startStudy(page);
    await page.locator("#practice-option-A").check(); await page.locator("#practice-option-B").check();
    await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click();
    await page.getByRole("heading", { name: "Resposta correta", exact: true }).waitFor();
    const firstAttempt = (await saved(page, first.id)).current;
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    await backToExistingList(page);
    await openExamCard(page, second);
    assert.equal(await page.getByRole("button", { name: "Continuar simulado", exact: true }).count(), 0);
    await evidence(page, "second-exam-home-desktop");
    await openSetup(page);
    assert.equal(await page.getByRole("switch", { name: "Estender tempo", exact: true }).isChecked(), false);
    assert.equal(await page.locator(".practice-time-limit").innerText(), "90 minutos (padrão)");
    await page.locator("#practice-count").selectOption("10"); await page.locator("#practice-shuffle").uncheck();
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
    await page.getByRole("heading", { name: "1 de 10 questões corretas", exact: true }).waitFor();
    await page.getByRole("button", { name: "Voltar ao simulado", exact: true }).click();
    assert.equal(await page.locator(".practice-history li").count(), 1);
    await backToExistingList(page);
    await openExamCard(page, first);
    assert.equal(await page.locator(".practice-history li").count(), 0);
    await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await page.locator("#practice-option-B").isChecked(), true);
    assert.equal((await saved(page, first.id)).current.id, firstAttempt.id);
    await finish(page);
    await page.getByRole("heading", { name: "1 de 10 questões corretas", exact: true }).waitFor();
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
      await page.locator("#practice-count").selectOption("10");
      await page.locator("#practice-shuffle").uncheck();
      await page.getByRole("button", { name: /^Iniciar (prática|exame)$/, exact: true }).click(); await fits();
      if (options.width === 390) await evidence(page, "question-mobile");
      await page.locator("#practice-option-A").check(); await page.locator("#practice-option-B").check();
      await page.getByRole("button", { name: "Confirmar resposta", exact: true }).click(); await fits();
      if (options.width === 390) await evidence(page, "feedback-mobile");
      if (options.width === 1440) await evidence(page, "feedback-desktop-text-200", { fullPage: false });
      await finish(page); await fits();
      await page.getByRole("button", { name: "Todas (10)", exact: true }).click();
      await page.locator(".practice-review details").first().locator("summary").click(); await fits();
      if (options.width === 390) await evidence(page, "result-mobile");
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});
