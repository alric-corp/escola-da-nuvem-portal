// Navegador: O4 (#192) em «O que estudar hoje» da Jornada, no shell real com histórico e leitura locais sintéticos.
// Erro → estudo → intervalo de 24 h → treino de confirmação aberto com as questões escolhidas pela máquina.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/confirmacao-teste/";
const learner = { userId: "aluna-confirmacao", email: "estudante-o4@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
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

const hour = 3_600_000;
const topicRef = "f:responsabilidade-compartilhada";
const exam = practiceExamById("clf-c02-easy-01-v1");
const wrongOf = (id) => {
  const question = exam.questions.find((item) => item.id === id);
  return question.options.find(({ id: option }) => !question.correct.includes(option)).id;
};

// Erro na questão 12 (tema Responsabilidade compartilhada) `errorAgo` horas atrás; leitura do tema `studiedAgo` horas atrás.
function seed({ errorAgo = 30, studiedAgo = 28, activeExam = false, now = Date.now() } = {}) {
  const model = freshPractice(exam.id);
  assert.notEqual(startPractice(model, { mode: "study", questionIds: [12], shuffle: false }, now - errorAgo * hour - 60_000), false);
  model.current.answers[12] = [wrongOf(12)];
  finishPractice(model, now - errorAgo * hour);
  if (activeExam) startPractice(model, { mode: "exam", questionIds: [1] }, now - 60_000, () => .5);
  return {
    [practiceKey(learner.email, exam.id)]: model,
    [studyJourneyStorageKey(learner.userId, "clf-c02")]: { schema: 1, lastViewed: null, goalsRevision: 0,
      contents: studiedAgo === null ? {} : { [topicRef]: { favorite: false, studiedAt: now - studiedAgo * hour, studiedVersion: null } } },
  };
}

async function open(t, { records, width = 1440, height = 1000, zoom = 1, now } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height } });
  const page = await context.newPage();
  if (now !== undefined) {
    await page.clock.install({ time: now - 60_000 });
    await page.clock.pauseAt(now);
  }
  const errors = [], outside = [], writes = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
    assert.deepEqual(writes, [], "a O4 não grava nada na API");
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript((records) => {
    if (sessionStorage.getItem("o4.seeded")) return;
    sessionStorage.setItem("o4.seeded", "1");
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "o4", expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, records);
  await context.route("**/*", async (intercept) => {
    const request = intercept.request();
    const target = new URL(request.url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname.startsWith("/api/") && request.method() !== "GET") writes.push(`${request.method()} ${target.pathname}`);
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  await page.goto(origin + prefix + "?jornada=clf-c02");
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
  return page;
}

const plan = (page) => page.getByRole("region", { name: "O que estudar hoje" });
// Capturas opcionais somente desta região, nas contas sintéticas locais.
async function capturePlan(page, state) {
  const dir = process.env.JOURNEY_GUIDED_EVIDENCE;
  if (!dir) return;
  const viewport = page.viewportSize();
  await page.setViewportSize({ ...viewport, height: 4000 });
  await plan(page).screenshot({ path: path.join(dir, `ciclo-${state}.png`) });
  await page.setViewportSize(viewport);
}

const confirmationLink = (page) => plan(page).getByRole("link", { name: /^(Confirmar o estudo de Responsabilidade compartilhada|Começar confirmação)$/ });

// N5 (#65): a confirmação continua na vaga livre ou no lugar do Treino rápido (#225); fora da ação principal, ela fica em
// «Outras atividades e progresso», aberta sob demanda.
async function openPending(page) {
  const pending = plan(page).locator("#study-journey-pending");
  if (await pending.count() && await pending.getAttribute("open") === null) await pending.locator("summary").click();
}

test("O4: depois de 24 h do estudo, «O que estudar hoje» oferece a confirmação e abre o treino com as questões escolhidas", async (t) => {
  const page = await open(t, { records: seed(), width: 768 });
  await plan(page).locator("#study-journey-pending-toggle", { hasText: "Confirmação disponível" }).waitFor();
  assert.equal(await plan(page).locator("[data-practice-plan]").isVisible(), false);
  await openPending(page);
  const link = confirmationLink(page).first();
  await link.waitFor();
  const item = plan(page).locator("[data-practice-plan]").first();
  const [examId, questionIds] = JSON.parse(await item.getAttribute("data-practice-plan"));
  assert.ok(questionIds.length >= 3 && questionIds.length <= 5, `amostra de 3 a 5 questões: ${questionIds}`);
  assert.ok(!(examId === exam.id && questionIds.includes(12)), "a questão já vista não entra na amostra");
  assert.match(await plan(page).innerText(), /Confirmação espaçada|Confirmar o estudo de Responsabilidade compartilhada/);
  assert.match(await plan(page).innerText(), /Leitura concluída em \d{2}\/\d{2}, após o erro de \d{2}\/\d{2}/);
  assert.match(await plan(page).innerText(), /Encontramos [3-5] questões que não aparecem no seu histórico disponível/);
  assert.doesNotMatch(await plan(page).innerText(), /inédit/i);
  // Nenhum painel novo: a O4 vive dentro da seção existente.
  assert.equal(await page.locator("[data-study-confirmation], [data-practice-plan]").evaluateAll((nodes) =>
    nodes.every((node) => node.closest(".study-journey-plan"))), true);
  assert.ok((await plan(page).locator(".study-journey-next, [data-study-recommendation]").count()) <= 3, "até três recomendações");

  await capturePlan(page, "disponivel");
  await item.click();
  await page.getByRole("heading", { name: `Questão 1 de ${questionIds.length}`, exact: true }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("simulados")?.endsWith(examId), true);

  // O resultado só deve aparecer depois de responder e concluir o treino.
  const bank = practiceExamById(examId);
  for (const id of questionIds) {
    await page.locator(`.practice-question[data-practice-item="${id}"]`).waitFor();
    for (const option of bank.questions.find((q) => q.id === id).correct) {
      await page.locator(`[data-practice-option="${option}"]`).check();
    }
    await page.locator("#practice-check-answer").click();
    if (id !== questionIds.at(-1)) await page.getByRole("button", { name: "Próxima questão", exact: true }).click();
  }
  await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).click();
  await page.getByRole("button", { name: "Concluir e ver resultado", exact: true }).click();
  await page.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
  await page.goto(origin + prefix + "?jornada=clf-c02");
  const result = plan(page).locator('[data-study-confirmation-state="confirmado"]', { hasText: "Responsabilidade compartilhada" });
  await result.waitFor();
  assert.match(await result.innerText(), /Compreensão confirmada nessas questões/);
  assert.ok((await result.innerText()).includes(`você acertou ${questionIds.length} de ${questionIds.length} questões`));
  assert.equal(await confirmationLink(page).count(), 0);
  await capturePlan(page, "resultado");
});

test("O4: dentro do intervalo, a Jornada mostra quando a confirmação fica disponível, sem ação", async (t) => {
  const page = await open(t, { records: seed({ errorAgo: 5, studiedAgo: 2 }), width: 320, height: 800, zoom: 2 });
  const line = plan(page).locator('[data-study-confirmation-state="intervalo"]');
  await line.waitFor();
  assert.match(await line.innerText(), /Responsabilidade compartilhada\s+Erro em \d{2}\/\d{2} · Leitura concluída em \d{2}\/\d{2}\s+A confirmação exige pelo menos 24 horas após o estudo\. A partir de /);
  assert.doesNotMatch(await line.innerText(), /Compreensão confirmada/);
  assert.equal(await plan(page).locator("[data-practice-plan]").count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, "sem rolagem horizontal a 320 px e 200%");
});

test("#356: a aba aberta oferece a confirmação no primeiro ciclo de atualização após 24 h, sem confirmar só pela leitura", async (t) => {
  // Alinhe o segundo ciclo de 15 s da Jornada ao instante em que termina a espera.
  const eligibleAt = Date.UTC(2026, 11, 29, 15, 30);
  const page = await open(t, { now: eligibleAt - 30_000, records: seed({ now: eligibleAt, studiedAgo: 24 }) });
  const interval = plan(page).locator('[data-study-confirmation-state="intervalo"]');
  const toggle = plan(page).locator("#study-journey-pending-toggle");
  await interval.waitFor();
  await toggle.focus();
  await page.clock.runFor(29_999);
  assert.equal(await interval.count(), 1);
  assert.equal(await plan(page).locator("[data-practice-plan]").count(), 0);
  await page.clock.runFor(1);
  assert.equal(await interval.count(), 0, "a espera termina na própria aba, sem recarregar");
  assert.match(await toggle.innerText(), /Confirmação disponível/);
  assert.ok(await toggle.evaluate((node) => node === document.activeElement));
  await page.clock.runFor(1);
  assert.equal(await plan(page).locator("[data-practice-plan]").count(), 1);
  assert.equal(await plan(page).locator('[data-study-confirmation-state="confirmado"]').count(), 0);
});

test("O4: erro sem estudo orienta o estudo; exame ativo suprime a confirmação", async (t) => {
  const page = await open(t, { records: seed({ studiedAgo: null }), width: 390 });
  // N5: o tema com erro já é a ação da fila («Ler conteúdo»), então a linha «erro» da O4 não repete o mesmo tema.
  const next = plan(page).locator(".study-journey-next");
  await next.locator(".study-journey-action-kind", { hasText: "Tema ligado a erros recentes" }).waitFor();
  await plan(page).locator("[data-study-confirmation]").or(page.locator("#study-journey-pending")).first().waitFor();
  assert.equal(await plan(page).locator('[data-study-confirmation-state="erro"]').count(), 0);
  await next.getByRole("link", { name: "Ler conteúdo", exact: true }).click();
  await page.getByRole("heading", { level: 1, name: /Responsabilidade compartilhada/ }).waitFor();
  await page.getByRole("button", { name: "Marcar leitura como concluída", exact: true }).click();
  await page.locator('[data-study-reading="studied"][aria-pressed="true"]').waitFor();
  await page.locator("button[data-study-journey-return]").click();
  await plan(page).locator('[data-study-confirmation-state="intervalo"]', { hasText: "Leitura concluída" }).waitFor();
  assert.equal(await plan(page).locator("[data-practice-plan]").count(), 0);
  assert.doesNotMatch(await next.innerText(), /Responsabilidade compartilhada/);
  await capturePlan(page, "intervalo");

  const exam = await open(t, { records: seed({ activeExam: true }) });
  await plan(exam).waitFor();
  await exam.waitForTimeout(300);
  assert.equal(await exam.locator("[data-study-confirmation], [data-practice-plan]").count(), 0);
});

// FAIL de 14/12 (Codex OP 1): a consulta de tentativas da conta falha (HTTP 503) e a leitura confirmada sincroniza.
// A Jornada mantém a data de estudo, explica a indisponibilidade e não oferece amostra nem resultado.
test("O4: sem histórico de tentativas, a leitura confirmada continua visível e a fila fica suspensa", async (t) => {
  const fixture = await learningFixture(t);
  const subject = "o4-sem-historico";
  const reading = await fixture.api(subject, null, { kind: "reading", id: topicRef, action: "set", expectedVersion: 0,
    data: { studied: true }, operationId: crypto.randomUUID() });
  assert.equal(reading.status, 200);
  // Primeira visita sincroniza a leitura confirmada; a segunda, no mesmo navegador, só tem o GET de tentativas em 503.
  const first = await fixture.open(subject, "?jornada=clf-c02", {}, { viewport: { width: 390, height: 844 } });
  await first.page.locator("#learning-sync-status [role=status]", { hasText: "Sincronizado" }).waitFor();
  await first.page.close();
  await fixture.control({ fault: { mode: "before", when: { method: "GET", kind: "attempt" }, remaining: 1000 } });
  const page = await first.context.newPage();
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  const line = plan(page).locator('[data-study-confirmation-state="historico-indisponivel"]');
  await line.waitFor();
  assert.match(await line.innerText(), /^Você concluiu a leitura de Responsabilidade compartilhada em \d{2}\/\d{2}\. Para confirmar o que aprendeu, precisamos consultar suas tentativas\./);
  assert.equal(await plan(page).locator("a").count(), 0);
  assert.equal(await plan(page).locator("[data-practice-plan]").count(), 0, "sem amostra de confirmação");
  assert.doesNotMatch(await plan(page).innerText(), /com acerto|suficientes|confirmado em/);
  assert.ok((await fixture.control()).requests.some(({ method, kind, status }) => method === "GET" && kind === "attempt" && status === 503));
  assert.equal((await fixture.control()).requests.filter(({ method, sub }) => method === "POST" && sub === subject).length, 1,
    "só a leitura semeada pelo teste; a Jornada não grava nada");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await waitFor(async () => (await plan(page).locator(".study-journey-next, [data-study-recommendation]").count()) <= 3);
  await page.close();
});
