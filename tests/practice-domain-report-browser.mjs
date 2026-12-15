// Desempenho por domínio na tela de resultado (#241, R-UI): layout, temas, teclado e estados, em release estática.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { practiceCertificationForExam, practiceExams } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, practiceResult, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist"), prefix = "/releases/practice-test/", email = "student@example.test";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css" };
const exam = practiceExams[0], certification = practiceCertificationForExam(exam.id);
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

const wrongAnswer = (question) => [question.options.find(({ id }) => !question.correct.includes(id)).id, ...question.correct.slice(1)];
// Tentativa concluída determinística: 2 de cada 3 certas, 1 errada e 1 em branco a cada 6 questões.
function completedModel(ids) {
  const model = freshPractice(exam.id), now = Date.now() - 60000;
  startPractice(model, { mode: "study", questionIds: ids, shuffle: false, timeLimitMinutes: null }, now);
  ids.forEach((id, index) => {
    const question = exam.questions.find((item) => item.id === id);
    if (index % 6 < 4) model.current.answers[id] = question.correct;
    else if (index % 6 === 4) model.current.answers[id] = wrongAnswer(question);
  });
  finishPractice(model, now + 1000);
  return model;
}
const idsOf = (domain, limit = Infinity) => exam.questions.filter((question) => !domain || question.domain === domain).slice(0, limit).map(({ id }) => id);

async function open(model, { width = 1440, height = 900, text = 1, colorScheme = "light" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme });
  const page = await context.newPage(), errors = [], external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (text !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable"); await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * text, fixed: 13 * text } });
  }
  await page.addInitScript(({ key, model }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "test-only", expires: Date.now() + 86400000 }));
    localStorage.setItem(key, JSON.stringify(model));
  }, { key: practiceKey(email, exam.id), model });
  await context.route("**/*", async (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname.endsWith("/config.json")) return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: { email, roles: ["student"] } });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: { error: "Rota não simulada" } });
  });
  await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceExamPath(exam) }));
  await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
  await page.locator(".practice-history li").first().getByRole("button", { name: "Ver resultado" }).click();
  await page.locator("#practice-breakdown-title").waitFor();
  await page.locator(".practice-domain-report-item").first().waitFor();
  return { page, errors, external, close: () => context.close() };
}

async function evidence(page, name) {
  if (!process.env.PRACTICE_EVIDENCE) return;
  await mkdir(process.env.PRACTICE_EVIDENCE, { recursive: true });
  await page.locator(".practice-domain-report").screenshot({ path: path.join(process.env.PRACTICE_EVIDENCE, name + ".png") });
}

// Palavras partidas na seção (a quebra depois de hífen é permitida) e rolagem horizontal da página.
async function checkLayout(page, label) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label}: rolagem horizontal`);
  const split = await page.locator(".practice-domain-report").evaluateAll((roots) => roots.flatMap((section) => {
    const words = [], walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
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
  const overflow = await page.locator(".practice-domain-report").evaluate((section) => [...section.querySelectorAll("*")]
    .filter((node) => node.getBoundingClientRect().right > section.getBoundingClientRect().right + 1).map((node) => node.className || node.tagName));
  assert.deepEqual(overflow, [], `${label}: elemento fora da seção`);
}

const views = [
  { width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 },
  { width: 320, height: 640, text: 2 }, { width: 390, height: 844, text: 2 }, { width: 1440, height: 900, text: 2 },
  { width: 390, height: 844, colorScheme: "dark" }, { width: 1440, height: 900, colorScheme: "dark", text: 2 },
];
const viewLabel = ({ width, text = 1, colorScheme = "light" }) => `${width}px ${text * 100}% ${colorScheme}`;

test("tentativa completa mostra peso oficial, distribuição, acertos, erros e aproveitamento por domínio, sem classificação pendente", async () => {
  const model = completedModel(idsOf(null));
  const result = practiceResult(model.history[0]);
  for (const view of views) {
    const c = await open(model, view), { page } = c, label = viewLabel(view);
    try {
      assert.equal(await page.locator("html").getAttribute("data-theme"), view.colorScheme ?? "light", label);
      const items = page.locator(".practice-breakdown li");
      assert.equal(await items.count(), 4, label);
      assert.deepEqual(await items.evaluateAll((nodes) => nodes.map((node) => node.querySelector("h3").textContent)), certification.domains.map(({ title }) => title));
      const text = await page.locator(".practice-domain-report").innerText();
      for (const domain of certification.domains) {
        const row = result.domains.find(({ id }) => id === domain.id), item = items.nth(certification.domains.indexOf(domain));
        const itemText = await item.innerText();
        assert.match(itemText, new RegExp(`Peso oficial no exame\\s+${domain.weight}%`), label);
        assert.match(itemText, new RegExp(`Questões nesta tentativa\\s+${row.total} \\(\\d+% da tentativa\\)`), label);
        assert.match(itemText, new RegExp(`Acertos\\s+${row.correct}`), label);
        assert.match(itemText, new RegExp(`Aproveitamento no domínio\\s+${row.percent}%`), label);
        assert.equal(await item.locator("progress").getAttribute("value"), String(row.correct), label);
      }
      assert.match(text, new RegExp(`Aproveitamento geral: ${result.percent}%`), label);
      assert.match(text, /não é um relatório oficial da AWS e não indica aprovação/, label);
      // Critério pendente de decisão do Owner: sem classificação, sem «evidência insuficiente».
      assert.doesNotMatch(text, /Atende ao critério|Precisa melhorar|Evidência insuficiente|probabilidade/i, label);
      assert.equal(await page.locator("[data-domain-state]").evaluateAll((nodes) => nodes.every((node) => node.dataset.domainState === "measured")), true, label);
      await checkLayout(page, label);
      await evidence(page, `desempenho-dominio-${label.replaceAll(" ", "-")}`);
      assert.deepEqual(c.errors, [], label);
      assert.deepEqual(c.external, [], label);
    } finally { await c.close(); }
  }
});

test("domínio sem questões aparece como não avaliado, sem barra nem aproveitamento", async () => {
  const c = await open(completedModel(idsOf("1", 12)), { width: 390, height: 844 }), { page } = c;
  try {
    const items = page.locator(".practice-breakdown li");
    assert.equal(await items.count(), 4);
    for (const index of [1, 2, 3]) {
      const item = items.nth(index), text = await item.innerText();
      assert.equal(await item.getAttribute("data-domain-state"), "not_evaluated");
      assert.match(text, /Não avaliado/);
      assert.match(text, new RegExp(`Peso oficial no exame\\s+${certification.domains[index].weight}%`));
      assert.match(text, /Questões nesta tentativa\s+0\b/);
      assert.equal(await item.locator("progress").count(), 0);
      assert.doesNotMatch(text, /Aproveitamento no domínio/);
    }
    assert.equal(await items.nth(0).locator("progress").count(), 1);
    assert.match(await items.nth(0).innerText(), /Questões nesta tentativa\s+12 \(100% da tentativa\)/);
    await checkLayout(page, "não avaliado");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("recomendações por domínio vêm do índice de estudo e o teclado alcança os links", async () => {
  const c = await open(completedModel(idsOf(null)), { width: 390, height: 844 }), { page } = c;
  try {
    await page.locator(".practice-domain-report-study a").first().waitFor();
    const mounts = await page.locator(".practice-domain-report-item").evaluateAll((nodes) => nodes.map((node) => ({
      id: node.dataset.domainId, links: node.querySelectorAll(".practice-domain-report-study a").length })));
    assert.ok(mounts.some(({ links }) => links > 0));
    // Plano geral de revisão preservado.
    assert.equal(await page.getByRole("heading", { name: "Seu plano de revisão" }).count(), 1);
    const target = page.locator(".practice-domain-report-study a").first();
    await page.locator(".practice-result-next .button.primary").first().focus();
    let reached = false;
    for (let step = 0; step < 120 && !reached; step++) {
      await page.keyboard.press("Tab");
      reached = await target.evaluate((node) => node === document.activeElement);
    }
    assert.ok(reached, "Tab alcança a recomendação do domínio");
    assert.notEqual(await target.evaluate((node) => getComputedStyle(node).outlineStyle), "none");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("todos os estados de classificação cabem nas telas e nos temas", async () => {
  const fixture = {
    overall: { total: 60, correct: 30, incorrect: 30, answered: 58, unanswered: 2, percent: 50 },
    criteria: { meetsPercent: 70, minEvaluated: 5, classified: true },
    domains: [
      { id: "1", title: "Conceitos de nuvem", weight: 24, total: 14, share: 23, correct: 11, incorrect: 3, unanswered: 0, percent: 79, state: "meets" },
      { id: "2", title: "Segurança e conformidade", weight: 30, total: 20, share: 33, correct: 8, incorrect: 12, unanswered: 2, percent: 40, state: "needs_improvement" },
      { id: "3", title: "Tecnologia e serviços da nuvem", weight: 34, total: 3, share: 5, correct: 1, incorrect: 2, unanswered: null, percent: 33, state: "insufficient_evidence" },
      { id: "4", title: "Cobrança, preços e suporte", weight: 12, total: 0, share: 0, correct: 0, incorrect: 0, unanswered: 0, percent: null, state: "not_evaluated" },
    ],
  };
  for (const view of views) {
    const c = await open(completedModel(idsOf(null)), view), { page } = c, label = "fixture " + viewLabel(view);
    try {
      await page.evaluate(async (report) => {
        const { domainReportSection } = await import(new URL("pages/practice.js", document.baseURI).href);
        document.querySelector(".practice-domain-report").outerHTML = domainReportSection(report, null, null);
      }, fixture);
      const text = await page.locator(".practice-domain-report").innerText();
      for (const expected of [/Atende ao critério de estudo do portal/, /Precisa melhorar/, /Evidência insuficiente/, /Não avaliado/,
        /Critério do portal: atende com 70% ou mais, com pelo menos 5 questões/, /Erros e sem resposta completa\s+2/, /Sem resposta completa\s+2/])
        assert.match(text, expected, label);
      assert.equal(await page.locator(".practice-breakdown progress").count(), 3, label);
      await checkLayout(page, label);
      await evidence(page, `desempenho-dominio-estados-${viewLabel(view).replaceAll(" ", "-")}`);
      assert.deepEqual(c.errors, [], label);
    } finally { await c.close(); }
  }
});
