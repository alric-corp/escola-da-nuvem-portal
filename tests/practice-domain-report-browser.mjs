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

// Corretivo #243 (O1 e O2 do PASS #241/7734610717): asserções novas, sem alterar as anteriores.
const expectedLabels = ["Peso oficial no exame", "Questões nesta tentativa", "Acertos", "Erros", "Sem resposta completa", "Aproveitamento no domínio"];

test("resultado confirmado pelo servidor com respostas locais divergentes nunca mostra erros negativos", async () => {
  const ids = idsOf(null);
  const model = completedModel(ids), attempt = model.history[0];
  // O servidor confirma tudo certo, enquanto as respostas locais estão vazias: a divisão local não fecha com os totais.
  const perfect = structuredClone(attempt);
  for (const question of exam.questions) if (ids.includes(question.id)) perfect.answers[question.id] = question.correct;
  attempt.remoteResult = practiceResult(perfect);
  attempt.answers = {};
  assert.equal(practiceResult(attempt).correct, ids.length);
  const c = await open(model, { width: 390, height: 844 }), { page } = c;
  try {
    const items = page.locator(".practice-breakdown > li");
    assert.equal(await items.count(), 4);
    const text = await page.locator(".practice-domain-report").innerText();
    assert.doesNotMatch(text, /[-−]\s?\d/);
    assert.match(text, new RegExp(`Aproveitamento geral: 100%`));
    for (let index = 0; index < 4; index++) {
      const itemText = await items.nth(index).innerText();
      assert.match(itemText, /Erros e sem resposta completa\s+0\b/);
      assert.doesNotMatch(itemText, /^Sem resposta completa$/m);
      assert.match(itemText, /Aproveitamento no domínio\s+100%/);
    }
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("erros e sem resposta completa batem com as respostas locais, e rótulos, dl e barra estão estruturados", async () => {
  const model = completedModel(idsOf(null)), attempt = model.history[0], result = practiceResult(attempt);
  const c = await open(model, { width: 1440, height: 900 }), { page } = c;
  try {
    const items = page.locator(".practice-breakdown > li");
    for (const [index, domain] of certification.domains.entries()) {
      const questions = exam.questions.filter((question) => attempt.questionIds.includes(question.id) && question.domain === domain.id);
      const blank = questions.filter((question) => (attempt.answers[question.id] || []).length !== question.correct.length).length;
      const row = result.domains.find(({ id }) => id === domain.id), item = items.nth(index);
      const itemText = await item.innerText();
      assert.ok(blank > 0 && row.total - row.correct - blank > 0, "a tentativa deve ter erros e questões em branco no domínio");
      assert.match(itemText, new RegExp(`Erros\\s+${row.total - row.correct - blank}\\b`));
      assert.match(itemText, new RegExp(`Sem resposta completa\\s+${blank}\\b`));
      assert.deepEqual(await item.locator("dl.practice-domain-report-facts > div").evaluateAll((nodes) => nodes.map((node) =>
        [node.querySelectorAll(":scope > dt").length, node.querySelectorAll(":scope > dd").length])), expectedLabels.map(() => [1, 1]));
      assert.deepEqual(await item.locator("dl dt").allInnerTexts(), expectedLabels);
      assert.equal(await item.locator("progress").getAttribute("aria-label"), `Acertos em ${domain.title}`);
      assert.equal(await item.locator("progress").getAttribute("max"), String(row.total));
      assert.equal(await item.evaluate((node) => getComputedStyle(node).overflowWrap), "anywhere");
    }
    assert.doesNotMatch(await page.locator(".practice-domain-report").innerText(), /Critério do portal/);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("recomendações só aparecem em domínio com erro completo, vêm do domínio, em até 2 itens com role=list", async () => {
  const ids = [...idsOf("1"), ...idsOf("2"), ...idsOf("3")], model = freshPractice(exam.id), now = Date.now() - 60000;
  startPractice(model, { mode: "study", questionIds: ids, shuffle: false, timeLimitMinutes: null }, now);
  for (const question of exam.questions.filter(({ id }) => ids.includes(id))) {
    if (question.domain === "1") model.current.answers[question.id] = question.correct;
    else if (question.domain === "2") model.current.answers[question.id] = wrongAnswer(question);
  }
  finishPractice(model, now + 1000); // domínio 3 fica todo em branco, domínio 4 fora da tentativa
  const c = await open(model, { width: 390, height: 844 }), { page } = c;
  try {
    const study = (id) => page.locator(`[data-domain-id="${id}"] .practice-domain-report-study`);
    await study("2").waitFor();
    for (const id of ["1", "3", "4"]) assert.equal(await study(id).count(), 0, `domínio ${id} sem erro completo não recebe recomendação`);
    const list = study("2").locator('[role="list"]');
    assert.equal(await list.count(), 1);
    assert.equal(await list.locator('> [role="listitem"]').count(), 2);
    assert.equal(await study("2").locator("li").count(), 0);
    assert.equal(await study("2").locator("h4").innerText(), "Para reforçar neste domínio");
    assert.equal(await study("2").locator("a").count(), 3, "2 recomendações e o link de Flashcards");
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("texto do critério só aparece quando a classificação está definida", async () => {
  const c = await open(completedModel(idsOf(null)), { width: 390, height: 844 }), { page } = c;
  try {
    const render = (criteria) => page.evaluate(async (report) => {
      const { domainReportSection } = await import(new URL("pages/practice.js", document.baseURI).href);
      return domainReportSection(report, null, null);
    }, { overall: { total: 4, correct: 2, incorrect: 2, answered: 4, unanswered: 0, percent: 50 }, criteria,
      domains: [{ id: "1", title: "Domínio", weight: 100, total: 4, share: 100, correct: 2, incorrect: 2, unanswered: 0, percent: 50, state: "measured" }] });
    assert.doesNotMatch(await render({ meetsPercent: 70, minEvaluated: 5, classified: false }), /Critério do portal/);
    assert.doesNotMatch(await render({ meetsPercent: null, minEvaluated: null, classified: false }), /Critério do portal/);
    assert.match(await render({ meetsPercent: 70, minEvaluated: 5, classified: true }), /Critério do portal: atende com 70% ou mais, com pelo menos 5 questões/);
  } finally { await c.close(); }
});

test("a divisão entre erros e sem resposta completa só aparece quando fecha com os totais do resultado", async () => {
  const ids = idsOf(null);
  const seeded = (mutate) => {
    const model = completedModel(ids), attempt = model.history[0], base = practiceResult(attempt);
    attempt.remoteResult = mutate(structuredClone(base));
    attempt.answers = {};
    return model;
  };
  const cases = {
    // Servidor: tudo errado e respondido. Local: tudo em branco. Cada domínio tem unanswered <= incorrect, mas a soma não fecha.
    somaNaoFecha: seeded((result) => ({ ...result, correct: 0, incorrect: result.total, answered: result.total, unanswered: 0, percent: 0, wrongIds: [...ids],
      domains: result.domains.map((domain) => ({ ...domain, correct: 0, percent: domain.total ? 0 : null })) })),
    // Servidor: tudo certo, porém sem resposta completa nos totais. A soma local fecha (65 = 65), mas cada domínio tem unanswered > incorrect.
    dominioExcede: seeded((result) => ({ ...result, answered: 0, unanswered: result.total })),
  };
  for (const [name, model] of Object.entries(cases)) {
    const c = await open(model, { width: 390, height: 844 }), { page } = c;
    try {
      const items = page.locator(".practice-breakdown > li");
      for (let index = 0; index < 4; index++) {
        const text = await items.nth(index).innerText();
        assert.match(text, /Erros e sem resposta completa\s+\d+/, name);
        assert.doesNotMatch(text, /^Sem resposta completa$/m, name);
        assert.doesNotMatch(text, /[-−]\s?\d/, name);
      }
      assert.deepEqual(c.errors, [], name);
    } finally { await c.close(); }
  }
});
