// Desempenho por domínio na tela de resultado (#241, R-UI): layout, temas, teclado e estados, em release estática.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { createLearningIndex } from "../frontend/aws-learning.js";
import { practiceCertificationForExam, practiceExams } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, ownedPracticePrefix, practiceKey, practiceResult, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";
import { importPracticeData } from "../frontend/practice-sync.js";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";
import { token } from "./fixtures/learning-browser.mjs";
import { practiceModePath } from "../frontend/practice-navigation.js";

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

function boundaryModel(groups) {
  const ids = groups.flatMap(([domain, count]) => idsOf(domain, count));
  const hits = new Set(groups.flatMap(([domain, , correct]) => idsOf(domain, correct)));
  const model = freshPractice(exam.id), now = Date.now() - 60_000;
  startPractice(model, { mode: "study", questionIds: ids, shuffle: false, timeLimitMinutes: null }, now);
  for (const question of exam.questions.filter(({ id }) => ids.includes(id)))
    model.current.answers[question.id] = hits.has(question.id) ? question.correct : wrongAnswer(question);
  finishPractice(model, now + 1000);
  return model;
}

const reportTitles = certification.domains.map(({ title }) => title);
const domainStates = (root) => root.locator("[data-domain-state]").evaluateAll((nodes) => nodes.map((node) => node.dataset.domainState));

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
  const split = await page.locator(".practice-result-header, .practice-domain-report").evaluateAll((roots) => roots.flatMap((section) => {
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
  { width: 768, height: 1024 }, { width: 768, height: 1024, text: 2 },
  { width: 390, height: 844, colorScheme: "dark" }, { width: 1440, height: 900, colorScheme: "dark", text: 2 },
];
const viewLabel = ({ width, text = 1, colorScheme = "light" }) => `${width}px ${text * 100}% ${colorScheme}`;

// O percentual principal inclui as incompletas. Erros no resumo são apenas as respostas completas incorretas (#358).
async function checkSummary(page, { correct, total, answered, unanswered, percent }, label) {
  const summary = page.locator(".practice-result"), overview = summary.locator(".practice-result-overview");
  const errors = answered - correct;
  assert.ok(await overview.isVisible(), label);
  const text = await overview.innerText();
  for (const [count, word] of [[answered, "respondida"], [errors, "erro"], [unanswered, "incompleta"]])
    assert.match(text, new RegExp(`\\b${count}\\s+${word}s?\\b`, "i"), label);
  assert.deepEqual(await summary.locator(".practice-result-counts dd").allTextContents(),
    [total, answered, correct, errors, unanswered].map(String), label);
  const bar = summary.getByRole("progressbar", { name: /acertos/i });
  assert.equal(await bar.count(), 1, label);
  assert.deepEqual(await bar.evaluate(({ value, max }) => [value, max]), [correct, total], label);
  assert.equal(await bar.getAttribute("aria-valuetext"), `${correct} de ${total}`, label);
  const rates = summary.locator(".practice-result-rates dd");
  assert.deepEqual(await rates.allTextContents(), [`${percent}%`, answered
    ? `${Math.round(correct / answered * 100)}%` : "Sem respostas completas para calcular."], label);
  if (answered) {
    assert.match(await summary.locator(".practice-result-rates dt").nth(1).innerText(), new RegExp(`\\b${correct} de ${answered}\\b`), label);
    const [primary, secondary] = await rates.evaluateAll((nodes) => nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)));
    assert.ok(primary > secondary, `${label}: o percentual sobre o total deve ter destaque`);
  }
}

test("tentativa completa mostra peso oficial, distribuição, acertos, erros, aproveitamento e classificação por domínio", async () => {
  const model = completedModel(idsOf(null));
  const attempt = model.history[0];
  const partial = exam.questions.find(({ id, correct }) => !attempt.answers[id] && correct.length > 1);
  attempt.answers[partial.id] = partial.correct.slice(0, 1);
  const result = practiceResult(attempt);
  assert.deepEqual([result.total, result.correct, result.answered, result.unanswered], [65, 44, 55, 10]);
  for (const view of views) {
    const c = await open(model, view), { page } = c, label = viewLabel(view);
    try {
      assert.equal(await page.locator("html").getAttribute("data-theme"), view.colorScheme ?? "light", label);
      await checkSummary(page, result, label);
      const items = page.locator(".practice-breakdown li");
      assert.equal(await items.count(), 4, label);
      assert.deepEqual(await items.evaluateAll((nodes) => nodes.map((node) => node.querySelector("h3").textContent)), reportTitles);
      const text = await page.locator(".practice-domain-report").innerText();
      for (const domain of certification.domains) {
        const row = result.domains.find(({ id }) => id === domain.id), item = items.nth(certification.domains.indexOf(domain));
        const itemText = await item.innerText();
        assert.match(itemText, new RegExp(`Peso oficial no exame\\s+${domain.weight}%`), label);
        assert.match(itemText, new RegExp(`Questões nesta tentativa\\s+${row.total} \\(\\d+% da tentativa\\)`), label);
        assert.match(itemText, new RegExp(`Acertos\\s+${row.correct} de ${row.total}\\b`), label);
        assert.match(itemText, new RegExp(`Aproveitamento no domínio\\s+${row.percent}%`), label);
        assert.equal(await item.locator("progress").getAttribute("value"), String(row.correct), label);
      }
      assert.match(text, new RegExp(`Aproveitamento geral: ${result.percent}%`), label);
      assert.match(text, /não é um relatório oficial da AWS e não indica aprovação/, label);
      assert.match(text, /critério do portal exige 75% de aproveitamento e pelo menos 8 questões/i, label);
      assert.doesNotMatch(text, /probabilidade/i, label);
      assert.deepEqual(await domainStates(page), ["needs_improvement", "meets", "needs_improvement", "meets"], label);
      await checkLayout(page, label);
      await evidence(page, `desempenho-dominio-${label.replaceAll(" ", "-")}`);
      if (view.width === 320 && view.text === 2) {
        await page.locator(".practice-review [data-learning-recovery-action]").first().waitFor({ state: "attached" });
        await page.locator(".practice-page details").evaluateAll((nodes) => nodes.forEach((item) => { item.open = true; }));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          "o texto dos apoios e links de recuperação cabe mesmo com a revisão expandida");
      }
      assert.deepEqual(c.errors, [], label);
      assert.deepEqual(c.external, [], label);
    } finally { await c.close(); }
  }
});

test("6/8, 5/8, 5/7 e zero têm estados distintos na revisão e após recarregar", async () => {
  const c = await open(boundaryModel([["1", 8, 6], ["2", 8, 5], ["3", 7, 5]]), { width: 320, height: 640, text: 2 });
  const { page } = c, expected = ["meets", "needs_improvement", "insufficient_evidence", "not_evaluated"];
  try {
    assert.equal(await page.locator("html").evaluate((html) => getComputedStyle(html).fontSize), "32px");
    assert.deepEqual(await domainStates(page), expected);
    assert.match(await page.locator(".practice-domain-report-overall").innerText(), /70%.*16 acertos/);
    const highlights = page.locator(".practice-domain-highlights");
    assert.deepEqual(await highlights.locator("strong").allInnerTexts(), ["Pontos fortes", "Para reforçar"]);
    assert.deepEqual(await highlights.locator("a").allInnerTexts(), reportTitles.slice(0, 2));
    await highlights.getByRole("link", { name: reportTitles[1] }).press("Enter");
    assert.equal(await page.locator(":focus").getAttribute("id"), "practice-domain-2");
    await checkLayout(page, "fronteira dos quatro estados");
    await evidence(page, "classificacao-fronteiras-320px-texto-200");
    await page.reload();
    await page.locator(".practice-history li").first().getByRole("button", { name: "Ver resultado" }).click();
    assert.deepEqual(await domainStates(page), expected);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

async function checkDivergence(page) {
  assert.match(await page.locator("[data-learning-recovery-notice]").innerText(), /respostas disponíveis não coincidem com o resultado/i);
  assert.equal(await page.locator("[data-learning-plan], [data-learning-domain], [data-learning-question], .learning-plan, .flashcard-learning-link").count(), 0);
}

test("apoios de 24 questões com gravação pausada, API indisponível, offline e reconexão", async (t) => {
  const fixture = await learningFixture(t);
  const route = "/?" + new URLSearchParams({ simulados: practiceExamPath(exam) });
  const attempt = completedModel(["1", "2", "3"].flatMap((domain) => idsOf(domain, 8))).history[0];
  const { total, correct, answered, unanswered } = practiceResult(attempt);
  assert.deepEqual([total, correct, answered, unanswered], [24, 16, 20, 4]);
  await fixture.control({ writesEnabled: false });

  for (const unavailable of [false, true]) {
    const subject = unavailable ? "study-unavailable" : "study-paused";
    const key = ownedPracticePrefix(subject, exam.id) + attempt.id;
    const context = await fixture.context(subject, { [key]: attempt }, { hasTouch: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const api = (url) => url.pathname === "/learning/clf-c02/progress";
    if (unavailable) await page.route(api, (request) => request.fulfill({ status: 503, json: { error: "history_unavailable" } }));
    await page.goto(fixture.origin + route);
    await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).tap();
    await page.getByRole("button", { name: "Todas (24)", exact: true }).press("Enter");
    const checkStudy = async (historyReady) => {
      await page.locator(".practice-plan-lead a").waitFor();
      // O plano pode chegar antes da lista de tentativas, inclusive com as gravações pausadas.
      if (historyReady) await page.locator("[data-learning-recovery-panel]").first().waitFor({ state: "attached" });
      assert.equal(await page.locator(".practice-review > details").count(), 24);
      assert.equal(await page.locator(".practice-review .learning-question").count(), historyReady ? 24 : 20);
      assert.equal(await page.locator("[data-learning-recovery-panel]").count(), historyReady ? 4 : 0);
      assert.equal(await page.locator(".practice-domain-report-study").count(), 3);
      assert.equal(await page.locator(".practice-page a.flashcard-learning-link").count(), historyReady ? 28 : 24);
    };
    await checkStudy(!unavailable);
    assert.equal((await fixture.api(subject, { kind: "attempt", id: attempt.id })).status, 404);
    assert.deepEqual(await domainStates(page), Array(4).fill("measured"));
    assert.match(await page.locator(".practice-domain-report").innerText(), /classificação aguarda a confirmação/i);
    if (!unavailable) continue;

    await context.setOffline(true);
    await page.unroute(api);
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    await page.getByRole("button", { name: /Erros e incompletas/ }).tap();
    await page.getByRole("button", { name: "Todas (24)", exact: true }).press("Enter");
    await checkStudy(false);
    assert.deepEqual(await domainStates(page), Array(4).fill("measured"));

    await fixture.control({ writesEnabled: true });
    await context.setOffline(false);
    await page.locator('[data-action="refresh-learning-sync"]').click();
    await page.locator('[data-domain-state="meets"]').first().waitFor();
    await checkStudy(true);
    assert.deepEqual(await domainStates(page), ["meets", "meets", "needs_improvement", "not_evaluated"]);
    const record = (await fixture.api(subject, { kind: "attempt", id: attempt.id })).body.record;
    assert.deepEqual(record.data.result.wrongIds, practiceResult(attempt).wrongIds);
  }
});

test("o resultado sincronizado classifica só depois da confirmação e um vínculo inconsistente preserva os totais", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "practice-domain-fixture", route = "?" + new URLSearchParams({ simulados: practiceExamPath(exam) });
  const attempt = boundaryModel([["1", 8, 6], ["2", 8, 5]]).history[0];
  const key = ownedPracticePrefix(subject, exam.id) + attempt.id;
  const read = (account = subject) => fixture.api(account, { kind: "attempt", id: attempt.id });
  const openResult = async (page) => {
    await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).click();
    await page.getByRole("heading", { name: "Revisão comentada" }).waitFor();
    return page.locator(".practice-domain-report");
  };
  await fixture.control({ writesEnabled: false });
  const { page } = await fixture.open(subject, route, { [key]: attempt });
  const pending = await openResult(page);
  assert.equal((await read()).status, 404);
  assert.deepEqual(await domainStates(pending), Array(4).fill("measured"));
  assert.match(await pending.innerText(), /classificação aguarda a confirmação/i);
  await page.locator(".practice-plan-lead a").waitFor();
  await page.locator("[data-learning-recovery-panel]").first().waitFor({ state: "attached" });
  assert.equal(await pending.locator(".practice-domain-report-study").count(), 2);
  assert.equal(await page.locator("[data-learning-recovery-panel]").count(), 5);

  await fixture.control({ writesEnabled: true });
  const saved = await fixture.api(subject, null, { kind: "attempt", id: attempt.id, operationId: randomUUID(),
    action: "import", expectedVersion: 0, data: importPracticeData(attempt) });
  assert.equal(saved.status, 200);
  const stored = await waitFor(async () => (await read()).body.record);
  await page.reload();
  await page.locator("#learning-sync-status").getByRole("status").filter({ hasText: /^Sincronizado$/ }).waitFor();
  assert.deepEqual(await domainStates(await openResult(page)), ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);

  const otherContext = await fixture.context(subject);
  await otherContext.route("**/learning/clf-c02/progress?*", async (request) => {
    const response = await request.fetch(), body = await response.json();
    for (const item of body.items ?? [body.record]) {
      if (item?.id !== attempt.id || !item.data?.result) continue;
      const [first, second] = item.data.result.domains;
      [first.correct, second.correct] = [second.correct, first.correct];
      [first.percent, second.percent] = [second.percent, first.percent];
    }
    await request.fulfill({ response, json: body });
  });
  const moved = await otherContext.newPage();
  await moved.goto(fixture.origin + "/" + route);
  const inconsistent = await openResult(moved);
  assert.deepEqual(await domainStates(inconsistent), Array(4).fill("measured"));
  assert.match(await inconsistent.innerText(), /Classificação indisponível.*associação das questões/);
  assert.equal(await inconsistent.locator("[data-learning-domain], .practice-domain-report-study").count(), 0);
  assert.match(await inconsistent.locator(".practice-domain-report-overall").innerText(), /69%.*11 acertos/);
  await checkDivergence(moved);
  assert.equal((await read("different-practice-domain-fixture")).status, 404);
  assert.deepEqual((await read()).body.record.data.result, stored.data.result);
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
      for (const expected of [/Atende ao critério do portal/, /Precisa melhorar/, /Evidência insuficiente/, /Não avaliado/,
        /critério do portal exige 70% de aproveitamento e pelo menos 5 questões/i, /Erros e sem resposta completa\s+2/, /Sem resposta completa\s+2/])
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
    await checkSummary(page, attempt.remoteResult, "resultado remoto com respostas locais divergentes");
    await checkDivergence(page);
    for (let index = 0; index < 4; index++) {
      const itemText = await items.nth(index).innerText();
      assert.match(itemText, /Erros e sem resposta completa\s+0\b/);
      assert.doesNotMatch(itemText, /^Sem resposta completa$/m);
      assert.match(itemText, /Aproveitamento no domínio\s+100%/);
    }
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("erros diferentes no mesmo domínio preservam os totais do servidor sem recomendar o tema da cópia local", async () => {
  const model = boundaryModel([["1", 8, 7]]), attempt = model.history[0];
  const local = practiceResult(attempt), [first] = attempt.questionIds;
  assert.ok(!local.wrongIds.includes(first));
  attempt.remoteResult = { ...local, wrongIds: [first] };
  const c = await open(model), { page } = c;
  try {
    await checkSummary(page, attempt.remoteResult, "mesmas contagens e outro erro");
    await checkDivergence(page);
    assert.equal(await page.locator(".practice-review > details").getAttribute("data-practice-item"), String(first));
    await page.getByRole("button", { name: "Todas (8)" }).click();
    await checkDivergence(page);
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
      assert.equal(await item.locator("progress").getAttribute("aria-label"), `Acertos em ${reportTitles[index]}`);
      assert.equal(await item.locator("progress").getAttribute("max"), String(row.total));
      assert.equal(await item.evaluate((node) => getComputedStyle(node).overflowWrap), "anywhere");
    }
    assert.match(await page.locator(".practice-domain-report").innerText(), /critério do portal exige 75%/i);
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
    assert.doesNotMatch(await render({ meetsPercent: 70, minEvaluated: 5, classified: false }), /critério do portal exige/i);
    assert.doesNotMatch(await render({ meetsPercent: null, minEvaluated: null, classified: false }), /critério do portal exige/i);
    assert.match(await render({ meetsPercent: 70, minEvaluated: 5, classified: true }), /critério do portal exige 70% de aproveitamento e pelo menos 5 questões/i);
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

// Aceite da #241 (#65/7891034482): isolamento de contas, modos, aprovado e reprovado, destinos dos links e Jornada.
const resultRoute = "?" + new URLSearchParams({ simulados: practiceExamPath(exam) });
const noApprovalClaim = /aprovad|reprovad|probabilidade|chance de passar|você passaria|nota oficial|\b(?:700|1000)\b/i;

// Simulado completo com a fração de acertos de cada domínio, na ordem do banco; o restante fica com resposta errada.
function scoredModel(share, now = Date.now() - 60_000) {
  const model = freshPractice(exam.id), seen = new Map();
  startPractice(model, { mode: "exam", questionIds: exam.questions.map(({ id }) => id), shuffle: false, timeLimitMinutes: exam.minutes }, now);
  for (const question of exam.questions) {
    const index = seen.get(question.domain) ?? 0, total = idsOf(question.domain).length;
    seen.set(question.domain, index + 1);
    model.current.answers[question.id] = index < Math.round(total * share[question.domain]) ? question.correct : wrongAnswer(question);
  }
  finishPractice(model, now + 1000);
  return model;
}

// Release estática sem sincronização. `account.email` é a conta que /api/me devolve e pode mudar entre recargas.
async function openAccount(email, entries = [], { width = 1440, height = 900, text = 1, hasTouch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", hasTouch, isMobile: hasTouch });
  const page = await context.newPage(), errors = [], account = { email };
  page.on("pageerror", (error) => errors.push(error.message));
  if (text !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * text, fixed: 13 * text } });
  }
  await context.addInitScript((records) => {
    if (localStorage.getItem("avanca.session")) return;
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "test-only", expires: Date.now() + 86400000 }));
    for (const [key, value] of records) localStorage.setItem(key, JSON.stringify(value));
  }, entries);
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith("/config.json")) return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: { email: account.email, roles: ["student"] } });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: { error: "Rota não simulada" } });
  });
  return { page, errors, account, close: () => context.close() };
}
async function openHistoryResult(page) {
  await page.goto(origin + prefix + resultRoute);
  await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
  await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).click();
  await page.locator(".practice-domain-report-item").first().waitFor();
  return page.locator(".practice-domain-report");
}
async function finishFromInterface(page) {
  await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).click();
  await page.getByRole("button", { name: "Concluir e ver resultado", exact: true }).click();
  await page.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
  return page.locator(".practice-domain-report");
}

test("#358: o exame em outra aba só desloca o foco da revisão removida e permite voltar pelo teclado", async () => {
  const student = "review-focus@example.test", reviewed = practiceExams.find(({ id }) => id === "clf-c02-02-v1");
  const model = freshPractice(reviewed.id);
  assert.ok(startPractice(model, { mode: "study", shuffle: false, questionIds: [5] }));
  model.current.answers[5] = ["D"];
  assert.ok(finishPractice(model));
  const c = await openAccount(student, [[practiceKey(student, reviewed.id), model]], { width: 390, height: 844 });
  const { page } = c;
  try {
    await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceExamPath(reviewed) }));
    await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).click();
    const peer = await page.context().newPage();
    await peer.goto(origin + "/config.json");
    const examKey = practiceKey(student, exam.id);
    const other = freshPractice(exam.id);
    const update = () => peer.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [examKey, other]);
    const summary = page.locator("#practice-review-item-5");
    const support = page.locator("#practice-recovery-action-5");
    const outside = page.getByRole("button", { name: "Voltar ao simulado" });
    const notice = page.locator("[data-learning-recovery-notice]");
    const checkFocus = async (target) => {
      assert.ok(await target.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return document.activeElement === node && rect.top >= 0 && rect.bottom <= innerHeight &&
          node.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
      }), `Foco visível em ${target}`);
    };
    const counts = page.locator(".practice-result-details > summary");
    for (const from of [summary, support, outside, counts]) {
      const removed = from === summary || from === support;
      if (removed) await summary.press("Enter");
      if (from === counts) await counts.press("Enter");
      await from.focus();
      await from.evaluate((node) => node.scrollIntoView({ block: "center" }));
      const top = (await from.boundingBox()).y;
      assert.ok(startPractice(other, { mode: "exam" }));
      await update();
      await notice.filter({ hasText: /término do exame/ }).waitFor();
      assert.equal(await page.locator(".practice-review, .practice-option-feedback, [data-learning-plan], [data-learning-domain]").count(), 0);
      await checkFocus(removed ? notice : from);
      if (!removed) assert.ok(Math.abs((await from.boundingBox()).y - top) < 2);
      if (from === counts) assert.equal(await page.locator(".practice-result-details[open]").count(), 1);
      assert.ok(finishPractice(other));
      await update();
      await summary.waitFor();
      await checkFocus(removed ? summary : from);
      if (!removed) assert.ok(Math.abs((await from.boundingBox()).y - top) < 2);
      assert.equal(await page.locator(".practice-review details[open]").count(), 0);
    }
    // Ao sair do aviso com Tab, o estudante deixa de pedir retorno à questão.
    await summary.press("Enter");
    await support.waitFor();
    assert.ok(startPractice(other, { mode: "exam" }));
    await update();
    await notice.waitFor();
    await page.keyboard.press("Tab");
    const appearance = page.locator("#appearance");
    await checkFocus(appearance);
    const position = (await appearance.boundingBox()).y;
    assert.ok(finishPractice(other));
    await update();
    await summary.waitFor();
    await checkFocus(appearance);
    assert.ok(Math.abs((await appearance.boundingBox()).y - position) < 2);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("isolamento local A → B → A: no mesmo navegador, a tentativa de uma conta não entra no relatório da outra", async () => {
  const first = "aluno-a@example.test", second = "aluno-b@example.test";
  const c = await openAccount(first, [[practiceKey(first, exam.id), boundaryModel([["1", 8, 6], ["2", 8, 5]])]]), { page } = c;
  try {
    const initial = await domainStates(await openHistoryResult(page));
    assert.deepEqual(initial, ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);
    c.account.email = second;
    await page.goto(origin + prefix + resultRoute);
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    assert.equal(await page.getByRole("button", { name: "Ver resultado" }).count(), 0);
    assert.equal(await page.locator(".practice-domain-report").count(), 0);
    c.account.email = first;
    assert.deepEqual(await domainStates(await openHistoryResult(page)), initial);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("isolamento sincronizado A → B → A: a API e o relatório de cada conta mostram só as próprias tentativas", async (t) => {
  const fixture = await learningFixture(t);
  const first = "practice-domain-account-a", second = "practice-domain-account-b";
  const own = { [first]: boundaryModel([["1", 8, 6], ["2", 8, 5]]).history[0], [second]: boundaryModel([["3", 8, 8]]).history[0] };
  for (const [account, attempt] of Object.entries(own)) {
    const imported = await fixture.api(account, null, { kind: "attempt", id: attempt.id, operationId: randomUUID(), expectedVersion: 0,
      action: "import", data: importPracticeData(attempt) });
    assert.equal(imported.status, 200);
  }
  assert.equal((await fixture.api(second, { kind: "attempt", id: own[first].id })).status, 404);
  assert.equal((await fixture.api(first, { kind: "attempt", id: own[second].id })).status, 404);
  const { page } = await fixture.open(first, resultRoute, { [ownedPracticePrefix(first, exam.id) + own[first].id]: own[first] });
  const view = async (withRecommendations) => {
    await page.locator("#learning-sync-status").getByRole("status").filter({ hasText: /^Sincronizado$/ }).waitFor();
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    const results = page.locator(".practice-history").getByRole("button", { name: "Ver resultado" });
    const count = await results.count();
    await results.first().click();
    await page.getByRole("heading", { name: "Revisão comentada" }).waitFor();
    // As recomendações por domínio montam depois do índice de estudo; o texto só é comparado com elas presentes.
    if (withRecommendations) await page.locator(".practice-domain-report-study").first().waitFor();
    const report = page.locator(".practice-domain-report");
    return { count, states: await domainStates(report), text: await report.innerText() };
  };
  const signIn = async (account) => {
    await page.evaluate((accessToken) => localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 60_000 })), token(account));
    await page.goto(fixture.origin + "/" + resultRoute);
  };
  const initial = await view(true);
  assert.equal(initial.count, 1);
  assert.deepEqual(initial.states, ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);
  await signIn(second);
  const other = await view(false);
  assert.equal(other.count, 1);
  assert.deepEqual(other.states, ["not_evaluated", "not_evaluated", "meets", "not_evaluated"]);
  assert.match(other.text, /Aproveitamento geral: 100%/);
  assert.equal(await page.locator(".practice-domain-report-study").count(), 0);
  await signIn(first);
  const back = await view(true);
  assert.equal(back.count, 1);
  assert.deepEqual(back.states, initial.states);
  assert.equal(back.text, initial.text);
});

test("simulados completos com 100%, zero, alto e baixo desempenho preservam o resultado e orientam a revisão", async () => {
  const cases = [
    ["perfeito", { 1: 1, 2: 1, 3: 1, 4: 1 }, Array(4).fill("meets")],
    ["zero", { 1: 0, 2: 0, 3: 0, 4: 0 }, Array(4).fill("needs_improvement")],
    ["alto", { 1: 0.9, 2: 0.9, 3: 0.85, 4: 0.9 }, ["meets", "meets", "meets", "meets"]],
    ["baixo", { 1: 0.3, 2: 0.2, 3: 0.4, 4: 0.1 }, ["needs_improvement", "needs_improvement", "needs_improvement", "needs_improvement"]],
  ];
  const learning = createLearningIndex(JSON.parse(await readFile(path.join(root, "data/aws-learning/learning-index.json"), "utf8")));
  for (const [label, share, expected] of cases) {
    const model = scoredModel(share), result = practiceResult(model.history[0]), email = `aluno-${label}@example.test`;
    const c = await openAccount(email, [[practiceKey(email, exam.id), model]]), { page } = c;
    try {
      const report = await openHistoryResult(page);
      await page.getByRole("heading", { name: "Resultado do simulado completo", exact: true }).waitFor();
      assert.equal(result.total, 65);
      assert.equal(result.answered, 65);
      await checkSummary(page, result, label);
      const plan = page.getByRole("region", { name: "Seu plano de revisão" });
      await plan.waitFor();
      if (result.correct === result.total) {
        assert.match(await plan.innerText(), /acertou todas/i);
        assert.equal(await page.locator(".practice-domain-report-study, .learning-plan a").count(), 0);
      } else {
        assert.doesNotMatch(await plan.innerText(), /acertou todas/i);
        const [lead] = learning.reviewPlan(model.history[0]).items;
        const link = plan.locator(".learning-list a:visible");
        assert.equal(await link.count(), 1, label);
        assert.ok((await plan.innerText()).includes(lead.title), label);
        assert.equal(new URL(await link.getAttribute("href"), page.url()).searchParams.get("biblioteca"), lead.path, label);
        assert.match(await plan.innerText(), new RegExp(`\\b${lead.count} erros? relacionados?\\b`), label);
      }
      const text = await report.innerText();
      assert.equal(await report.locator(".practice-domain-report-item").count(), 4, label);
      assert.deepEqual(await domainStates(report), expected, label);
      assert.match(text, new RegExp(`Aproveitamento geral: ${result.percent}%`), label);
      assert.match(text, /não é um relatório oficial da AWS e não indica aprovação/, label);
      assert.doesNotMatch(text, noApprovalClaim, label);
      assert.deepEqual(c.errors, [], label);
    } finally { await c.close(); }
  }
});

// Questões de cada domínio no relatório («Questões nesta tentativa»); domínio sem a linha conta zero.
const domainCounts = (root) => root.locator(".practice-domain-report-item").evaluateAll((items) => items.map((item) => {
  const term = [...item.querySelectorAll("dt")].find((node) => node.textContent.trim() === "Questões nesta tentativa");
  return term ? Number.parseInt(term.nextElementSibling.textContent, 10) : 0;
}));
// Valores de Math.random que levam o embaralhamento de shuffleQuestions (do fim para o início) a pôr `first` no começo
// de `ids`. O teste confere a tentativa gravada, então um embaralhamento diferente falha de forma explícita.
function drawScript(ids, first) {
  const order = [...first, ...ids.filter((id) => !first.includes(id))], current = [...ids], values = [];
  for (let i = current.length - 1; i > 0; i--) {
    const j = current.indexOf(order[i]);
    values.push((j + 0.5) / (i + 1));
    [current[i], current[j]] = [current[j], current[i]];
  }
  return values;
}
test("treino rápido pela interface com 10 e 20 questões só classifica domínios com pelo menos 8 questões", async () => {
  const email = "aluno-treino@example.test", c = await openAccount(email), { page } = c;
  const domainOf = new Map(exam.questions.map(({ id, domain }) => [id, domain]));
  const quick = async (domain, first = null, limit = 10) => {
    await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceModePath(certification.id, "quick") }));
    await page.getByRole("heading", { name: "Treino rápido", exact: true }).waitFor();
    await page.locator("#practice-shortcut-difficulty").selectOption(exam.difficultyId);
    await page.locator("#practice-shortcut-domain").selectOption(domain);
    await page.locator("#practice-shortcut-limit").selectOption(String(limit));
    await page.getByText("Escolher banco", { exact: true }).click();
    await page.locator("#practice-shortcut-bank").selectOption(exam.id);
    // Sem `first`, o sorteio é o do produto. Com `first`, Math.random segue o roteiro até o fim do embaralhamento.
    if (first) await page.evaluate((values) => {
      const random = Math.random;
      Math.random = () => values.length ? values.shift() : random();
    }, drawScript(idsOf(), first));
    await page.getByRole("button", { name: "Iniciar treino" }).click();
    await page.getByRole("heading", { name: `Questão 1 de ${limit}`, exact: true }).waitFor();
    const report = await finishFromInterface(page);
    assert.doesNotMatch(await report.innerText(), noApprovalClaim);
    // A referência é a tentativa gravada pela interface: as questões sorteadas, contadas pelo domínio no banco.
    const attempt = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).history[0], practiceKey(email, exam.id));
    const drawn = attempt.questionIds, result = practiceResult(attempt);
    assert.equal(result.answered, 0);
    await checkSummary(page, result, `treino de ${limit} em branco`);
    const plan = page.getByRole("region", { name: "Seu plano de revisão" });
    await plan.waitFor();
    assert.doesNotMatch(await plan.innerText(), /acertou todas/i);
    assert.equal(await page.locator(".practice-domain-report-study, .learning-plan a[href*='biblioteca']").count(), 0);
    return { drawn, fromAttempt: certification.domains.map(({ id }) => drawn.filter((question) => domainOf.get(question) === id).length),
      states: await domainStates(report), counts: await domainCounts(report) };
  };
  const criterion = (count) => count >= 8 ? "needs_improvement" : count ? "insufficient_evidence" : "not_evaluated";
  try {
    const single = await quick("2");
    assert.deepEqual(single.fromAttempt, [0, 10, 0, 0]);
    assert.deepEqual(single.counts, single.fromAttempt);
    assert.deepEqual(single.states, ["not_evaluated", "needs_improvement", "not_evaluated", "not_evaluated"]);
    // Todos os domínios, com o sorteio do produto: a seleção embaralha as inéditas sem cota por domínio, então as 10
    // questões podem vir de um domínio só. O esperado vem da tentativa gravada, não do relatório.
    const natural = await quick("all"), label = JSON.stringify(natural);
    assert.equal(natural.drawn.length, 10, label);
    assert.deepEqual(natural.counts, natural.fromAttempt, label);
    assert.deepEqual(natural.states, natural.fromAttempt.map(criterion), label);
    // Todos os domínios, com o sorteio 8 + 2 roteirizado: dois domínios com questões, e só o de 8 é classificado.
    const first = [...idsOf("3", 8), ...idsOf("1", 2)], mixed = await quick("all", first);
    assert.deepEqual(mixed.drawn, first);
    assert.deepEqual(mixed.fromAttempt, [2, 0, 8, 0]);
    assert.deepEqual(mixed.counts, [2, 0, 8, 0]);
    assert.deepEqual(mixed.states, ["insufficient_evidence", "not_evaluated", "needs_improvement", "not_evaluated"]);
    const balanced = certification.domains.flatMap(({ id }) => idsOf(id, 5));
    const twenty = await quick("all", balanced, 20);
    assert.deepEqual(twenty.drawn, balanced);
    assert.deepEqual(twenty.counts, [5, 5, 5, 5]);
    assert.deepEqual(twenty.states, Array(4).fill("insufficient_evidence"));
    assert.equal(await page.locator(".practice-domain-highlights a").count(), 0);
    await page.locator(".learning-plan").getByRole("link", { name: "Revisar questão 1", exact: true }).press("Enter");
    assert.equal(await page.locator(".practice-review > details[open] > summary:focus").getAttribute("id"), `practice-review-item-${balanced[0]}`);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("revisar meus erros pela interface: o resultado da revisão traz o relatório com o mesmo critério", async () => {
  const email = "aluno-revisao@example.test";
  const c = await openAccount(email, [[practiceKey(email, exam.id), boundaryModel([["1", 8, 6], ["2", 8, 5]])]]), { page } = c;
  try {
    await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceModePath(certification.id, "review") }));
    await page.getByRole("heading", { name: "Revisar meus erros", exact: true }).waitFor();
    await page.getByRole("button", { name: /^Revisar 5 questões/ }).click();
    await page.getByRole("heading", { name: "Questão 1 de 5", exact: true }).waitFor();
    const report = await finishFromInterface(page);
    assert.deepEqual(await domainStates(report), ["insufficient_evidence", "insufficient_evidence", "not_evaluated", "not_evaluated"]);
    assert.match(await report.innerText(), /Questões nesta tentativa\s+2 \(40% da tentativa\)/);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("os links de estudo do resultado levam a fichas, flashcards e desafios que existem", async () => {
  const email = "aluno-links@example.test";
  const c = await openAccount(email, [[practiceKey(email, exam.id), scoredModel({ 1: 0, 2: 0, 3: 0, 4: 0 })]]), { page } = c;
  try {
    const report = await openHistoryResult(page);
    await report.locator(".practice-domain-report-study a").first().waitFor();
    const read = (nodes) => nodes.map((link) => ({ href: link.href, title: link.textContent.replace("(abre em nova aba)", "").trim().replace(/\s+/g, " ") }));
    const domainLinks = await report.locator(".practice-domain-report-study a").evaluateAll(read);
    assert.deepEqual(await report.locator(".practice-domain-report-item").evaluateAll((items) =>
      items.map((item) => item.querySelectorAll(".practice-domain-report-study a").length > 0)), [true, true, true, true]);
    // Desafios ficam nos «Outros apoios» da revisão por questão.
    const challenges = new Map();
    const items = page.locator("[data-practice-item]");
    for (let index = 0, total = await items.count(); index < total && challenges.size < 3; index++) {
      const item = items.nth(index);
      await item.locator(":scope > summary").click();
      const supports = item.locator("[data-learning-recovery-supports]");
      if (!await supports.count()) continue;
      for (const link of await supports.locator("a").evaluateAll(read))
        if (new URL(link.href).searchParams.get("biblioteca")?.startsWith("clf-c02/desafios/")) challenges.set(link.href, link);
    }
    const links = [...new Map([...domainLinks, ...challenges.values()].map((link) => [link.href, link])).values()];
    const kinds = new Set(links.map(({ href }) => new URL(href).searchParams.get("biblioteca")?.split("/")[1]));
    assert.ok(kinds.has("flashcards") && kinds.has("desafios") && kinds.has("fundamentos"), [...kinds].join(", "));
    const target = await page.context().newPage();
    for (const { href, title } of links) {
      const url = new URL(href);
      assert.equal(url.origin, origin, href);
      await target.goto(href);
      const expected = url.searchParams.get("biblioteca").includes("/flashcards/") ? "flashcards" : title.toLowerCase();
      await target.waitForFunction((word) => [...document.querySelectorAll("main h1, main h2")]
        .some((node) => node.textContent.toLowerCase().includes(word)), expected);
      assert.doesNotMatch(await target.locator("main").innerText(), /não encontrad|não existe/i, href);
    }
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("a Jornada leva ao resultado concluído e abre o relatório da própria tentativa", async () => {
  const email = "aluno-jornada@example.test", model = boundaryModel([["1", 8, 6], ["2", 8, 5]]), own = model.history[0];
  // Uma tentativa posterior, com outros estados: o link precisa abrir a tentativa dele, não a mais recente.
  const later = boundaryModel([["3", 8, 8]]).history[0];
  model.history.unshift({ ...later, startedAt: own.completedAt + 1000, completedAt: own.completedAt + 2000 });
  const c = await openAccount(email, [[practiceKey(email, exam.id), model]]), { page } = c;
  try {
    await page.goto(origin + prefix + "?jornada=clf-c02");
    const link = page.locator(`a[data-practice-entry="open-result"][data-practice-result="${own.id}"]`).first();
    await link.waitFor({ state: "attached" });
    await page.waitForLoadState("networkidle");
    // O link fica no histórico recolhível da Jornada («Histórico e análise por domínio» › tentativas no recorte).
    // Abre como o aluno, pelos resumos. Só abre de novo se a Jornada redesenhou e fechou o histórico: com os dois resumos
    // abertos, o link precisa estar visível.
    const histories = ["study-journey-evidence", "study-journey-attempt-history"].map((id) => page.locator("#" + id));
    let opened = false;
    for (let attempt = 0; attempt < 4 && !opened; attempt++) {
      for (const details of histories)
        if (!await details.evaluate((node) => node.open)) await details.locator(":scope > summary").click();
      opened = await link.click({ timeout: 3000 }).then(() => true, () => false);
      if (!opened) {
        const open = await Promise.all(histories.map((details) => details.evaluate((node) => node.open)));
        assert.ok(open.includes(false), "com o histórico aberto, o link da Jornada para o resultado fica visível");
      }
    }
    assert.ok(opened, "o link da Jornada para o resultado fica visível depois de abrir o histórico");
    const report = page.locator(".practice-domain-report");
    await report.locator(".practice-domain-report-item").first().waitFor();
    assert.deepEqual(await domainStates(report), ["meets", "needs_improvement", "not_evaluated", "not_evaluated"]);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

const r08JourneyRoute = "?jornada=clf-c02";
const r08Day = 86_400_000;
const r08Heading = (page) => page.getByRole("heading", { name: "Minha jornada de estudos" });
const r08Evidence = (page) => page.locator("#study-journey-evidence");
const r08History = (page) => page.locator("#study-journey-attempt-history");
const r08Period = (page) => r08Evidence(page).getByLabel("Período", { exact: true });
const r08Attempt = (page, { id }) => r08History(page).locator(`[data-practice-result="${id}"]`);
const r08Back = (page) => page.getByRole("button", { name: "Voltar à Jornada", exact: true });
const r08BackToExam = (page) => page.getByRole("button", { name: "Voltar ao simulado", exact: true });

function r08Model() {
  const now = Date.now();
  const model = scoredModel({ 1: 0, 2: 1, 3: 0, 4: 1 }, now - 2 * r08Day);
  const older = scoredModel({ 1: 1, 2: 0, 3: 1, 4: 0 }, now - 10 * r08Day).history[0];
  model.history.push(older);
  return model;
}

async function r08OpenList(page, period) {
  const evidence = r08Evidence(page), history = r08History(page);
  await evidence.waitFor();
  if (!await evidence.evaluate((node) => node.open)) await evidence.locator(":scope > summary").click();
  await r08Period(page).selectOption(period);
  if (!await history.evaluate((node) => node.open)) await history.locator(":scope > summary").click();
  if (period !== "0") await evidence.locator('[data-study-domain-trends]:not([data-study-domain-trends="loading"])').waitFor();
}

async function r08Position(link) {
  return link.evaluate((node) => {
    window.scrollBy(0, node.getBoundingClientRect().top - Math.round(innerHeight * 0.47));
    return { y: window.scrollY, top: node.getBoundingClientRect().top };
  });
}

async function r08Report(page, attempt) {
  const report = page.locator(".practice-domain-report");
  await report.locator(".practice-domain-report-item").first().waitFor();
  assert.match(await report.locator(".practice-domain-report-overall").innerText(),
    new RegExp(`Aproveitamento geral: ${practiceResult(attempt).percent}%`));
  assert.equal(new URL(page.url()).search, resultRoute);
}

async function r08EvidenceImage(page, name) {
  const directory = process.env.PRACTICE_JOURNEY_EVIDENCE;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: path.join(directory, name + ".png"), animations: "disabled" });
}

async function r08PersistentAttemptEntries(page, attempt) {
  return page.evaluate((id) => [localStorage, sessionStorage].map((storage) =>
    Object.entries(storage).filter(([key, value]) => key.includes(id) || value.includes(id))), attempt.id);
}

async function r08WaitForPosition(page, link, { top }) {
  const id = await link.getAttribute("data-practice-result");
  await page.waitForFunction(({ id, top }) => {
    const focused = document.activeElement;
    return focused?.dataset.practiceResult === id && Math.abs(focused.getBoundingClientRect().top - top) <= 8;
  }, { id, top }, { timeout: 4000 });
}

async function r08Restored(page, period, link, position) {
  await r08Heading(page).waitFor();
  assert.equal(await r08Period(page).inputValue(), period, "restaura o período");
  assert.equal(await r08Evidence(page).evaluate((node) => node.open), true, "mantém Histórico e análise por domínio aberto");
  assert.equal(await r08History(page).evaluate((node) => node.open), true, "mantém a lista de tentativas aberta");
  await r08WaitForPosition(page, link, position);
  const restored = await link.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const center = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return { focused: document.activeElement === node, visible: node.contains(center), y: scrollY, top: rect.top };
  });
  assert.equal(restored.focused, true, "o foco volta ao Ver resultado de origem");
  assert.equal(restored.visible, true, "o foco continua visível na área rolada");
  assert.ok(Math.abs(restored.y - position.y) <= 8, `posição da página: ${position.y} → ${restored.y}`);
  assert.ok(Math.abs(restored.top - position.top) <= 8, `posição do link: ${position.top} → ${restored.top}`);
}

async function r08TabTo(page, target) {
  for (let step = 0; step < 30; step++) {
    if (await target.evaluate((node) => document.activeElement === node)) return;
    await page.keyboard.press("Tab");
  }
  assert.fail("o controle precisa estar alcançável com Tab");
}

async function r08Start(page) {
  await page.goto(origin + prefix + r08JourneyRoute);
  await r08Heading(page).waitFor();
  await page.waitForLoadState("networkidle");
}

async function r08DisableNavigation(page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "navigation", { value: undefined, configurable: true });
  });
}

async function r08Unrestored(page, link) {
  await r08Heading(page).waitFor();
  assert.equal(await r08Evidence(page).evaluate((node) => node.open), false, "não reabre a análise sem origem válida");
  assert.equal(await page.locator("#study-journey-attempt-history[open]").count(), 0);
  assert.equal(await link.evaluateAll((nodes) => nodes.some((node) => document.activeElement === node)), false);
}

test("#241 R08-2 Voltar do navegador restaura a origem nos quatro períodos", async () => {
  const student = "r08-jornada-navegador@example.test", model = r08Model();
  const c = await openAccount(student, [[practiceKey(student, exam.id), model]]), { page } = c;
  try {
    await r08Start(page);
    for (const [period, index, count] of [["30", 1, 2], ["7", 0, 1], ["90", 1, 2], ["0", 0, 2]]) {
      await r08OpenList(page, period);
      assert.equal(await r08History(page).getByRole("link", { name: /^Ver resultado/ }).count(), count);
      const attempt = model.history[index], link = r08Attempt(page, attempt);
      const position = await r08Position(link);
      assert.ok(position.y > 0, "a tentativa de origem fica abaixo do topo da página");
      const before = await r08PersistentAttemptEntries(page, attempt);
      if (period === "30") await r08EvidenceImage(page, "01-jornada-origem-30-dias");
      await link.click();
      await r08Report(page, attempt);
      assert.deepEqual(await r08PersistentAttemptEntries(page, attempt), before);
      if (period === "30") await r08EvidenceImage(page, "02-relatorio-tentativa-antiga");
      await page.goBack();
      await r08Heading(page).waitFor();
      try {
        await r08Restored(page, period, link, position);
      } finally {
        if (period === "30") await r08EvidenceImage(page, "03-jornada-apos-voltar-navegador");
      }
      if (period === "30") {
        await page.goForward();
        await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).first().waitFor();
        assert.equal(new URL(page.url()).search, resultRoute);
        assert.equal(await page.locator(".practice-domain-report").count(), 0);
        assert.equal(await r08Back(page).count(), 0);
        await page.goBack();
        await r08Unrestored(page, link);
      }
    }
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("#241 R08-2 um salto no histórico ignora outra entrada da Jornada com a mesma URL", async () => {
  const student = "r08-jornada-salto@example.test", model = r08Model();
  const [recent, older] = model.history;
  for (const navigationAvailable of [true, false]) {
    const c = await openAccount(student, [[practiceKey(student, exam.id), model]]), { page } = c;
    try {
      if (!navigationAvailable) await r08DisableNavigation(page);
      await r08Start(page);
      assert.equal(await page.evaluate(() => Boolean(window.navigation)), navigationAvailable);
      const journeyUrl = page.url();
      await r08OpenList(page, "30");
      await r08Attempt(page, older).click();
      await r08Report(page, older);

      await page.getByRole("navigation", { name: "Menu principal" })
        .getByRole("button", { name: "Minha jornada de estudos", exact: true }).click();
      await r08Heading(page).waitFor();
      assert.equal(page.url(), journeyUrl);
      await r08OpenList(page, "7");
      const link = r08Attempt(page, recent);
      await link.click();
      await r08Report(page, recent);

      await Promise.all([
        page.waitForURL(journeyUrl),
        page.evaluate(() => history.go(-3)),
      ]);
      await r08Unrestored(page, link);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("#241 R08-2 Voltar à Jornada funciona por toque e teclado com texto a 200%", async () => {
  const student = "r08-jornada-celular@example.test", model = r08Model();
  for (const [width, height, hasTouch, period, index] of [[320, 640, true, "90", 1], [390, 844, false, "7", 0]]) {
    const c = await openAccount(student, [[practiceKey(student, exam.id), model]], { width, height, text: 2, hasTouch });
    const { page } = c, attempt = model.history[index], link = r08Attempt(page, attempt);
    try {
      if (!hasTouch) await r08DisableNavigation(page);
      await r08Start(page);
      assert.equal(await page.locator("html").evaluate((html) => getComputedStyle(html).fontSize), "32px");
      await r08OpenList(page, period);
      if (!hasTouch) {
        await r08History(page).locator(":scope > summary").focus();
        await r08TabTo(page, link);
      }
      const position = await r08Position(link);
      assert.ok(position.y > 0);
      if (hasTouch) await link.tap();
      else await page.keyboard.press("Enter");
      await r08Report(page, attempt);
      const back = r08Back(page);
      assert.equal(await back.count(), 1, "exibe Voltar à Jornada para o resultado aberto pela lista");
      assert.equal(await r08BackToExam(page).count(), 0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await r08EvidenceImage(page, `04-relatorio-botao-${width}px-200`);
      if (hasTouch) await back.tap();
      else {
        await r08TabTo(page, back);
        await page.keyboard.press("Enter");
      }
      await r08Restored(page, period, link, position);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (!hasTouch) assert.equal(await link.evaluate((node) => node.matches(":focus-visible")), true, "o teclado recebe foco visível");
      await r08EvidenceImage(page, `05-jornada-restaurada-${width}px-200`);
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});

test("#241 R08-2 restaura a origem no histórico sincronizado", async (t) => {
  const fixture = await learningFixture(t), subject = "r08-jornada-sincronizada";
  const model = r08Model(), attempt = model.history[1];
  for (const completed of model.history) {
    const response = await fixture.api(subject, null, { kind: "attempt", id: completed.id, operationId: randomUUID(),
      expectedVersion: 0, action: "import", data: importPracticeData(completed) });
    assert.equal(response.status, 200);
  }
  const { page } = await fixture.open(subject, r08JourneyRoute);
  await page.locator("#learning-sync-status").getByRole("status").filter({ hasText: /^Sincronizado$/ }).waitFor();
  await page.waitForLoadState("networkidle");
  await r08OpenList(page, "30");
  const link = r08Attempt(page, attempt), position = await r08Position(link);
  await link.click();
  await r08Report(page, attempt);
  // A remontagem da Jornada consulta a trilha de novo. O resultado deve ficar na mesma posição
  // quando a resposta chega depois do primeiro restauro e a fila acima dele muda de tamanho.
  const recovery = page.getByText("Verificando sua trilha de recuperação…", { exact: true });
  const gate = Promise.withResolvers();
  await page.route((url) => url.pathname === "/learning/clf-c02/progress" && url.searchParams.get("kind") === "prescription",
    async (route) => { await gate.promise; await route.continue(); }, { times: 1 });
  try {
    await r08Back(page).click();
    await recovery.waitFor();
    await r08WaitForPosition(page, link, position);
    gate.resolve();
    await recovery.waitFor({ state: "detached" });
    await r08Restored(page, "30", link, position);
  } finally {
    gate.resolve();
  }
});

test("#241 R08-2 a recarga e o acesso direto mantêm o fluxo do simulado", async () => {
  const student = "r08-jornada-recarrega@example.test", model = r08Model();
  const c = await openAccount(student, [[practiceKey(student, exam.id), model]]), { page } = c;
  const [attempt] = model.history, link = r08Attempt(page, attempt);
  try {
    await r08Start(page);
    await r08OpenList(page, "30");
    await link.click();
    await r08Report(page, attempt);
    assert.equal(await r08Back(page).count(), 1);

    await page.reload();
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    assert.equal(await page.locator(".practice-domain-report").count(), 0);
    assert.equal(new URL(page.url()).search, resultRoute);
    await page.goBack();
    await r08Unrestored(page, link);

    await page.goto(origin + prefix + resultRoute);
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    assert.equal(await r08Back(page).count(), 0);
    await page.locator(".practice-history").getByRole("button", { name: "Ver resultado" }).first().click();
    await r08Report(page, attempt);
    assert.equal(await r08Back(page).count(), 0);
    await r08BackToExam(page).click();
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("#241 R08-2 descarta a origem ao trocar de conta na mesma aba", async () => {
  const first = "r08-jornada-a@example.test", second = "r08-jornada-b@example.test", model = r08Model();
  const other = boundaryModel([["3", 8, 8]]);
  const [attempt] = model.history;
  const c = await openAccount(first, [[practiceKey(first, exam.id), model], [practiceKey(second, exam.id), other]]);
  const { page } = c, link = r08Attempt(page, attempt);
  try {
    await r08Start(page);
    await r08OpenList(page, "30");
    await link.click();
    await r08Report(page, attempt);
    assert.equal(await r08Back(page).count(), 1);

    const otherTab = await page.context().newPage();
    await otherTab.goto(origin + "/config.json");
    c.account.email = second;
    await Promise.all([
      page.waitForEvent("domcontentloaded"),
      otherTab.evaluate(() => localStorage.setItem("avanca.session",
        JSON.stringify({ accessToken: "test-only-second-account", expires: Date.now() + 60_000 }))),
    ]);
    await otherTab.close();
    await page.getByRole("heading", { name: exam.title, exact: true }).waitFor();
    assert.equal(await r08Back(page).count(), 0);
    await page.goBack();
    await r08Unrestored(page, link);
    await r08Attempt(page, other.history[0]).waitFor({ state: "attached" });
    assert.equal(await link.count(), 0);
    assert.deepEqual(c.errors, []);
  } finally { await c.close(); }
});

test("#241 R08-2 descarta a origem se a tentativa sumiu ou um exame começou em outra aba", async () => {
  for (const activeExam of [false, true]) {
    const student = "r08-jornada-atualizada@example.test", model = r08Model(), key = practiceKey(student, exam.id);
    const [remaining, attempt] = model.history, c = await openAccount(student, [[key, model]]), { page } = c;
    const link = r08Attempt(page, attempt);
    try {
      await r08Start(page);
      await r08OpenList(page, "30");
      await link.click();
      await r08Report(page, attempt);
      assert.equal(await r08Back(page).count(), 1);

      if (activeExam) {
        await page.locator(".practice-review > details > summary").first().click();
        assert.ok(await page.locator(".practice-review .practice-option-feedback").first().isVisible());
        assert.ok(startPractice(model, { mode: "exam" }));
      } else model.history = [remaining];
      const otherTab = await page.context().newPage();
      await otherTab.goto(origin + "/config.json");
      await otherTab.evaluate(([storageKey, value]) => localStorage.setItem(storageKey, JSON.stringify(value)), [key, model]);
      await otherTab.close();
      if (activeExam) {
        await page.locator("[data-learning-recovery-notice]").filter({ hasText: /término do exame/ }).waitFor();
        assert.equal(await page.locator(".practice-option-feedback, .practice-review, .learning-plan, [data-learning-domain]").count(), 0);
      }

      await page.goBack();
      await r08Unrestored(page, link);
      if (activeExam) {
        await page.getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
        assert.equal(await link.count(), 1, "a tentativa ainda existe, mas o exame impede restaurar seu contexto");
        await page.getByRole("link", { name: "Retomar simulado", exact: true }).click();
        await page.getByRole("heading", { name: "Questão 1 de 65", exact: true }).waitFor();
        assert.equal(await page.locator(".practice-domain-report").count(), 0);
        assert.equal(await r08Back(page).count(), 0);
      } else {
        assert.equal(await link.count(), 0);
        assert.equal(await r08Attempt(page, remaining).count(), 1, "não redireciona o foco para outra tentativa");
      }
      assert.deepEqual(c.errors, []);
    } finally { await c.close(); }
  }
});
