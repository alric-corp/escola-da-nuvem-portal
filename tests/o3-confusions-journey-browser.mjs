// Navegador: apresentação da O3 (#191) na seção "Temas que precisam de atenção" da Jornada. Fixtures sintéticas
// montadas com o próprio motor de prática; nenhuma resposta, nota ou identidade real. O mapa é o do build.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/confusoes-teste/";
const learners = {
  "confusoes-a": { userId: "aluna-confusoes-a", email: "estudante-a@example.test", roles: ["student"] },
  "confusoes-b": { userId: "aluna-confusoes-b", email: "estudante-b@example.test", roles: ["student"] },
};
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const harness = (theme) => `<!doctype html><html lang="pt-BR" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="styles.css"></head>
<body><main><div class="study-journey" id="host"></div></main></body></html>`;
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end();
  const name = url.pathname.slice(prefix.length);
  if (name === "harness.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness(url.searchParams.get("theme") ?? "light"));
  const file = path.resolve(root, name || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});

let browser, origin, references;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  references = JSON.parse(await readFile(path.join(root, "data/aws-flashcards/references.json"), "utf8"));
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const journey = () => origin + prefix + "?jornada=clf-c02";
const day = 86_400_000;
const region = (page) => page.getByRole("region", { name: "Temas que precisam de atenção" });
const group = (page) => page.getByRole("group", { name: "O que você confundiu com o quê" });
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const confusionState = (page, value) => page.waitForFunction((status) =>
  document.querySelector("[data-study-confusions]")?.dataset.studyConfusions === status, value);

// Cada entrada: [examId, [[dias atrás, [[questionId, opção marcada], ...]], ...]]. As opções vêm do mapa da OP 5:
// SNS→SQS em dois simulados; CloudWatch→CloudTrail e S3→EBS em duas tentativas do mesmo simulado; GuardDuty→Inspector
// também qualifica, mas é mais antigo e fica fora do limite de três; SQS→SNS (inverso) aparece uma vez só.
const wrongOf = (examId, id) => {
  const question = practiceExamById(examId).questions.find((item) => item.id === id);
  assert.equal(question.correct.length, 1);
  return question.options.find(({ id: option }) => !question.correct.includes(option)).id;
};
// 02-v1 q1 não está no mapa: é um erro avaliável sem par resolvido, que entra só no denominador da cobertura.
const recurring = [
  ["clf-c02-02-v1", [[3, [[5, "D"], [1, wrongOf("clf-c02-02-v1", 1)]]]]],
  ["clf-c02-hard-06-v1", [[1, [[36, "C"]]]]],
  ["clf-c02-65-v1", [[3, [[56, "A"], [47, "B"]]], [2, [[56, "A"], [47, "B"]]]]],
  ["clf-c02-hard-01-v1", [[5, [[41, "A"]]], [4, [[41, "A"]]]]],
  ["clf-c02-easy-01-v1", [[2, [[45, "A"]]]]],
];

function records(plan, { email = learners["confusoes-a"].email, now = Date.now(), activeExam } = {}) {
  const out = {};
  for (const [examId, attempts] of plan) {
    assert.ok(practiceExamById(examId)?.available, examId);
    const model = freshPractice(examId);
    for (const [ago, answers] of attempts) {
      const at = now - ago * day;
      assert.notEqual(startPractice(model, { mode: "study", questionIds: answers.map(([id]) => id), shuffle: false }, at - 60_000), false);
      for (const [id, option] of answers) model.current.answers[id] = [option];
      finishPractice(model, at);
    }
    if (activeExam === examId) startPractice(model, { mode: "exam", questionIds: [attempts[0][1][0][0]] }, now - 60_000, () => .5);
    out[practiceKey(email, examId)] = model;
  }
  return out;
}

async function open(t, { seed = {}, token = "confusoes-a", width = 1440, height = 1000, zoom = 1, scheme = "light", hasTouch } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: scheme, viewport: { width, height }, hasTouch });
  const page = await context.newPage();
  const errors = [], outside = [], writes = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
    // A seção só lê: nenhum envio novo sai do navegador.
    assert.deepEqual(writes, []);
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript(({ seed, token }) => {
    if (!sessionStorage.getItem("confusoes.seeded")) {
      sessionStorage.setItem("confusoes.seeded", "1");
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: token, expires: Date.now() + 86_400_000 }));
      for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, JSON.stringify(value));
    }
  }, { seed, token });
  await context.route("**/*", async (intercept) => {
    const request = intercept.request();
    const target = new URL(request.url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname.startsWith("/api/") && request.method() !== "GET") writes.push(`${request.method()} ${target.pathname}`);
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") {
      const token = (request.headers().authorization ?? "").replace(/^Bearer /, "");
      return intercept.fulfill({ json: learners[token] ?? learners["confusoes-a"] });
    }
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  return { page, context };
}

// Serve uma variante do mapa do build (sem contrastes, de outra certificação...) sem tocar no arquivo publicado.
const mapRoute = (page, change) => page.route("**/data/clf-confusion-choices.js", async (route) => {
  const response = await route.fetch();
  await route.fulfill({ response, body: change(await response.text()) });
});

test("O3: até três pares observados, com amostra, data, cobertura e destino de comparação que abre no Comparador", async (t) => {
  const { page } = await open(t, { seed: records(recurring) });
  await page.goto(journey());
  await confusionState(page, "ready");
  const items = group(page).locator("[data-study-confusion]");
  assert.deepEqual(await items.evaluateAll((rows) => rows.map((row) => row.dataset.studyConfusion)),
    ["s:sns>s:sqs", "s:cloudwatch>s:cloudtrail", "s:s3>s:ebs"]);
  const first = items.first();
  assert.equal(await first.locator("p").first().innerText(), "Em 2 tentativas, você escolheu Amazon SNS quando a resposta era Amazon SQS.");
  assert.match(await first.locator("p").nth(1).innerText(), /^2 escolhas em 2 questões\. Última em \d{2}\/\d{2}/);
  assert.match(await items.nth(1).locator("p").nth(1).innerText(), /^2 escolhas em 1 questão\./);
  // O inverso (SQS→SNS) é outro par e, com uma escolha só, não aparece; GuardDuty→Inspector fica fora do limite.
  assert.equal(await group(page).locator('[data-study-confusion="s:sqs>s:sns"], [data-study-confusion="s:guardduty>s:inspector"]').count(), 0);
  await group(page).getByText("Podemos comparar as duas alternativas em 9 de 10 erros em questões de resposta única.").waitFor();
  // Período visível no seletor da seção; nada de rótulo de fraqueza ou de "domínio".
  assert.equal(await page.locator("#study-journey-filter-attention-days").inputValue(), "30");
  assert.doesNotMatch(await group(page).innerText(), /domínio|fraco|fraqueza|0%/i);

  // Todo link do bloco aponta para uma rota publicada da Biblioteca e nomeia os dois conceitos.
  const links = await group(page).locator("a").evaluateAll((nodes) => nodes.map((node) =>
    ({ text: node.textContent, label: node.getAttribute("aria-label"), path: node.dataset.awsLibraryPath })));
  assert.deepEqual(links.map(({ text }) => text), ["Comparar Amazon SNS e Amazon SQS", "Comparar Amazon CloudWatch e AWS CloudTrail",
    "Comparar Amazon S3 e Amazon EBS"]);
  const published = new Set(Object.values(references).map(({ path }) => path));
  for (const { path: target } of links) assert.ok(published.has(target), target);
  assert.equal(links[0].label, "Comparar Amazon SNS e Amazon SQS: SNS × SQS × EventBridge × Step Functions");

  // "Revisar meus erros" continua sendo o destino de prática da seção.
  await region(page).locator("#study-journey-attention-review").waitFor();

  await group(page).getByRole("link", { name: /^Comparar Amazon SNS e Amazon SQS/ }).click();
  await page.getByRole("heading", { level: 1, name: "SNS × SQS × EventBridge × Step Functions" }).waitFor();
  await page.goBack();
  await confusionState(page, "ready");
});

test("O3: sem comparação validada, a seção liga as duas fichas e o teclado chega a elas", async (t) => {
  const { page } = await open(t, { seed: records(recurring) });
  await mapRoute(page, (body) => body.replace(/\n\s*contrasts,\n/, "\n  contrasts: [],\n"));
  await page.goto(journey());
  await confusionState(page, "ready");
  const first = group(page).locator("[data-study-confusion]").first();
  assert.deepEqual(await first.getByRole("link").allTextContents(), ["Ler Amazon SNS", "Ler Amazon SQS"]);
  await first.getByRole("link", { name: "Ler Amazon SQS" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { level: 1, name: "Amazon SQS" }).waitFor();
});

test("O3: carregando, indisponível, mapa ausente, sem par mapeado e amostra sem recorrência não viram ausência de confusão", async (t) => {
  const single = [["clf-c02-02-v1", [[1, [[5, "D"]]]]]];
  const unmapped = [["clf-c02-02-v1", [[1, [[1, wrongOf("clf-c02-02-v1", 1)]]]]]];

  {
    const { page } = await open(t, { seed: records(single) });
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await page.route("**/data/clf-confusion-choices.js", async (route) => { await held; await route.continue(); });
    await page.goto(journey());
    await confusionState(page, "loading");
    await group(page).getByRole("status").getByText("Comparando suas respostas com as alternativas corretas…").waitFor();
    release();
    await confusionState(page, "insufficient-sample");
  }
  const cases = [
    [single, (page) => page.route("**/data/clf-confusion-choices.js", (route) => route.abort()), "unavailable",
      /^Não conseguimos comparar as alternativas agora\. Seus resultados continuam no histórico\.$/],
    [single, (page) => mapRoute(page, (body) => body.replace('certificationId: "clf-c02"', 'certificationId: "outra-certificacao"')), "no-map",
      /^A comparação entre a opção escolhida e a resposta correta ainda não está disponível para esta certificação\.$/],
    [unmapped, null, "no-mapping", /^Ainda não conseguimos identificar os conceitos das duas alternativas nas questões que você errou neste período\.$/],
    [single, null, "insufficient-sample", /^Mostramos os conceitos que você trocou em pelo menos 2 tentativas diferentes\. Ainda não vimos essa repetição neste período\.$/],
  ];
  for (const [plan, setup, status, message] of cases) {
    const { page } = await open(t, { seed: records(plan) });
    await setup?.(page);
    await page.goto(journey());
    await confusionState(page, status);
    await group(page).getByText(message).waitFor();
    assert.equal(await group(page).locator("[data-study-confusion], a").count(), 0);
    assert.doesNotMatch(await group(page).innerText(), /\b0%|nenhuma confusão/i);
  }
  // Sem tentativas, a seção já diz o estado; o bloco não aparece.
  const { page } = await open(t);
  await page.goto(journey());
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "no-history");
  assert.equal(await page.locator("[data-study-confusions]").count(), 0);
});

test("O3: durante um simulado em modo exame a Jornada não mostra pares nem ações", async (t) => {
  const { page } = await open(t, { seed: records(recurring, { activeExam: "clf-c02-65-v1" }) });
  await page.goto(journey());
  await confusionState(page, "exam");
  await group(page).getByText("As alternativas confundidas aparecem quando o simulado em andamento terminar.").waitFor();
  assert.equal(await group(page).locator("[data-study-confusion], a").count(), 0);
});

test("O3: outra conta no mesmo navegador não vê os pares da conta anterior", async (t) => {
  const { page } = await open(t, { seed: records(recurring) });
  await page.goto(journey());
  await confusionState(page, "ready");
  await page.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "confusoes-b", expires: Date.now() + 86_400_000 })));
  await page.reload();
  await page.waitForFunction(() => document.querySelector("[data-study-attention]")?.dataset.studyAttention === "no-history");
  assert.equal(await page.locator("[data-study-confusions], [data-study-confusion]").count(), 0);
  // A conta B com o próprio histórico vê só os próprios pares.
  await page.evaluate((seed) => { for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, JSON.stringify(value)); },
    records([["clf-c02-02-v1", [[2, [[43, "D"]]], [1, [[43, "D"]]]]]], { email: learners["confusoes-b"].email }));
  await page.reload();
  await confusionState(page, "ready");
  assert.deepEqual(await group(page).locator("[data-study-confusion]").evaluateAll((rows) => rows.map((row) => row.dataset.studyConfusion)),
    ["s:efs>s:s3"]);
});

test("O3: a trilha da #165 continua antes da seção e o destino já prescrito não se repete", async (t) => {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => { await context.close(); assert.deepEqual(errors, []); });
  await page.goto(`${origin}${prefix}harness.html`);
  // Plano sintético da #165 com a comparação de mensageria como passo prescrito.
  const plan = structuredClone(syntheticPlans[0]);
  plan.topics[0].steps.push({ kind: "compare", ref: "c:mensageria-e-eventos", gap: null });
  await page.addScriptTag({ type: "module", content: `
    const { attentionPanel, recoveryPanel } = await import("./pages/study-journey.js");
    const { journeyContent } = await import("./study-journey-resources.js");
    window.__paint = (plan) => {
      const item = (chosenRef, correctRef, contrastRef) => ({ chosenRef, correctRef, contrastRef, occurrences: 2, distinctAttempts: 2,
        distinctQuestions: 2, latestAt: Date.now() - 86400000 });
      const analytics = { status: "no-mapped-errors", period: { days: 30 }, filters: { mode: "all", type: "all", difficulty: "all" },
        history: { source: "local" }, totals: null, topics: [],
        confusions: { status: "ready", coverage: { eligibleErrors: 4, mappedErrors: 4 },
          items: [item("s:sns", "s:sqs", "c:mensageria-e-eventos"), item("s:s3", "s:ebs", "c:armazenamento-aws")] } };
      document.getElementById("host").innerHTML = recoveryPanel(plan, { contents: {}, exams: { active: [] } }) +
        attentionPanel(analytics, { certification: { id: "clf-c02" }, levels: [], filters: {}, reviewAvailable: true,
          contentEntry: (key) => journeyContent.get(key) ?? null, recoveryPlan: plan });
    };
    window.__ready = true;` });
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate((value) => window.__paint(value), plan);
  const order = await page.evaluate(() => [...document.querySelectorAll(".recovery-track, .study-journey-attention")].map((node) => node.className));
  assert.match(order[0], /recovery-track/);
  assert.match(order[1], /study-journey-attention/);
  const messaging = page.locator('[data-study-confusion="s:sns>s:sqs"]');
  await messaging.getByText("Esta leitura já está na sua trilha de recuperação, acima.").waitFor();
  assert.equal(await messaging.locator("a").count(), 0);
  assert.equal(await page.locator('[data-study-confusion="s:s3>s:ebs"] a').count(), 1);
});

test("O3: o bloco cabe em 390 e 320 px, Claro e Escuro, com raiz efetiva de 32 px, e funciona por toque", async (t) => {
  for (const [width, zoom, scheme] of [[390, 1, "light"], [320, 2, "dark"]]) {
    const { page } = await open(t, { seed: records(recurring), width, height: 900, zoom, scheme, hasTouch: true });
    await page.goto(journey());
    await confusionState(page, "ready");
    if (zoom > 1) assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
    assert.ok(await fits(page));
    const overflow = await group(page).evaluate((block) => [...block.querySelectorAll("*")]
      .filter((node) => node.getBoundingClientRect().right > innerWidth + 1).map((node) => node.className || node.tagName));
    assert.deepEqual(overflow, []);
    const link = group(page).getByRole("link").first();
    // A Jornada repinta o bloco uma vez logo depois de "ready", com o mesmo HTML. tap() rola até o link e refaz a busca se
    // o nó for trocado; scrollIntoViewIfNeeded() falhava quando a troca caía no meio da ação.
    await link.tap();
    await page.getByRole("heading", { level: 1, name: "SNS × SQS × EventBridge × Step Functions" }).waitFor();
  }
});
