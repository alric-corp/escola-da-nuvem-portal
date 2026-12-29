import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { comparisonCatalog, comparisonPath, comparisons, getComparison } from "../frontend/aws-comparisons/index.js";
import { flashcardRoute } from "../frontend/aws-flashcards-navigation.js";
import { practiceExams } from "../frontend/practice-content.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/comparador-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const libraryPath = (page) => new URL(page.url()).searchParams.get("biblioteca");
const comparisonHeading = (page, group) => page.getByRole("heading", { level: 1, name: group.title, exact: true });
const table = (page) => page.getByRole("table", { name: "Características dos participantes selecionados" });
const selected = (page) => page.locator("[data-aws-compare-participant]:checked")
  .evaluateAll((checkboxes) => checkboxes.map((item) => item.dataset.awsCompareParticipant));
const breadcrumb = (page) => page.getByRole("navigation", { name: "Caminho na Biblioteca AWS" });
// #164 fatia 2: as áreas da Biblioteca ficam só no menu contextual da barra lateral (gaveta no celular).
const studyNav = (page) => page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" });
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const libraryUrl = (route) => origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: route });
const practiceUrl = (exam) => origin + prefix + "?" + new URLSearchParams({ demo: "1", simulados: practiceExamPath(exam) });

async function open(t, { width = 1440, height = 1000, colorScheme = "light", zoom = 1, syntheticCohort = false, hasTouch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch, locale: "pt-BR" });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (syntheticCohort) {
    const demoFixture = await readFile(path.join(root, "demo.js"), "utf8");
    await context.route(origin + prefix + "demo.js", (route) => route.fulfill({
      contentType: "text/javascript",
      body: demoFixture.replaceAll("BRSA0267", "DEMO101").replaceAll("BRSA0257", "DEMO102"),
    }));
  }
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.fallback();
    external.push(url.href);
    return route.abort();
  });
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  return page;
}

const compute = getComparison("computacao-elastica");
const messaging = getComparison("mensageria-e-eventos");
async function waitForCatalog(page) {
  await page.getByRole("heading", { name: "Comparador AWS", exact: true }).waitFor();
  await page.getByRole("searchbox", { name: "Buscar comparações" }).waitFor();
}

const relatedComparisons = (page) => page.locator("details[data-disclosure='related-comparisons']");

test("Comparador abre pela Biblioteca e preserva filtros entre catálogo, comparações e fichas", async (t) => {
  const page = await open(t);
  await page.goto(origin + prefix + "?demo=1");
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  await menu.getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
  assert.equal(await menu.getByText("Comparador", { exact: true }).count(), 0);
  await page.getByRole("link", { name: "Abrir biblioteca para CLF-C02", exact: true }).click();
  assert.equal(libraryPath(page), "clf-c02");
  assert.equal(await breadcrumb(page).locator('[aria-current="page"]').innerText(), "Categorias AWS");
  await studyNav(page).getByRole("link", { name: "Comparador", exact: true }).click();
  await waitForCatalog(page);
  assert.equal(await studyNav(page).getByRole("link", { name: "Comparador", exact: true }).getAttribute("aria-current"), "page");
  assert.equal(await page.locator("#aws-compare-results .aws-compare-card").count(), comparisons.length);
  assert.ok(await page.locator("#aws-compare-featured .aws-compare-card").count() > 0);

  const search = page.getByRole("searchbox", { name: "Buscar comparações" });
  const category = page.getByLabel("Categoria", { exact: true });
  await search.fill("Simple Queue Service");
  assert.ok(await search.evaluate((input) => input === document.activeElement));
  await category.selectOption("integracao");
  assert.equal(await page.locator("#aws-compare-results .aws-compare-card").count(), 1);
  assert.equal(await page.locator("#aws-compare-featured").isVisible(), false);

  const groupLink = page.getByRole("link", { name: messaging.title, exact: true });
  await groupLink.focus();
  await page.keyboard.press("Enter");
  await comparisonHeading(page, messaging).waitFor();
  assert.ok(await comparisonHeading(page, messaging).evaluate((heading) => heading === document.activeElement));

  const neighbors = page.getByRole("navigation", { name: "Navegar entre comparações" });
  const next = neighbors.getByRole("link", { name: /Próxima comparação/ });
  await next.click();
  assert.notEqual(libraryPath(page), comparisonPath(messaging));
  await page.getByRole("navigation", { name: "Navegar entre comparações" }).getByRole("link", { name: /Comparação anterior/ }).click();
  await comparisonHeading(page, messaging).waitFor();

  await page.getByRole("link", { name: "Abrir ficha sobre Amazon SQS", exact: true }).click();
  assert.equal(libraryPath(page), "clf-c02/sqs");
  // V5: na ficha de serviço, as comparações ficam no bloco recolhido "Comparações" de Aprofundar.
  await page.locator("summary#aws-library-related-comparisons").click();
  const backLink = relatedComparisons(page).getByRole("link", { name: messaging.title, exact: true });
  await backLink.click();
  await comparisonHeading(page, messaging).waitFor();
  assert.ok((await selected(page)).includes("sqs"));
  await breadcrumb(page).getByRole("link", { name: "Comparador", exact: true }).click();
  await waitForCatalog(page);
  assert.equal(await search.inputValue(), "Simple Queue Service");
  assert.equal(await category.inputValue(), "integracao");
  assert.equal(await page.locator("#aws-compare-results .aws-compare-card").count(), 1);

  await category.selectOption("inteligencia-artificial");
  assert.equal(await page.locator("#aws-compare-results-status").textContent(), "Nenhuma comparação encontrada");
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await search.fill("traducao");
  assert.ok(await page.getByRole("link", { name: "Polly × Transcribe × Translate", exact: true }).isVisible());
  await studyNav(page).getByRole("link", { name: "Fundamentos", exact: true }).click();
  assert.equal(libraryPath(page), "clf-c02/fundamentos");
  await page.goBack();
  await waitForCatalog(page);
  assert.equal(await search.inputValue(), "traducao");

  const purchaseModels = getComparison("modelos-de-compra");
  await page.goto(libraryUrl(comparisonPath(purchaseModels)));
  await comparisonHeading(page, purchaseModels).waitFor();
  await page.getByRole("region", { name: "Fichas para aprofundar" }).getByRole("link", { name: "Amazon EC2" }).click();
  assert.equal(libraryPath(page), "clf-c02/ec2");
  await page.locator("summary#aws-library-related-comparisons").click();
  await relatedComparisons(page).getByRole("link", { name: purchaseModels.title }).click();
  await comparisonHeading(page, purchaseModels).waitFor();
});

test("A chegada dos links de comparação preserva o título e o foco da ficha", async (t) => {
  const page = await open(t);
  const assets = Promise.withResolvers();
  await page.route(origin + prefix + "pages/aws-comparisons.js", async (route) => {
    await assets.promise;
    await route.continue();
  });
  try {
    await page.goto(libraryUrl("clf-c02/fundamentos"));
    await page.locator('a[data-aws-library-path="clf-c02/fundamentos/modelos-de-nuvem"]').press("Enter");
    const title = page.locator(".aws-library-foundation-detail h1");
    await title.waitFor();
    const original = await title.elementHandle();
    assert.equal(await original.evaluate((node) => document.activeElement === node), true);
    assets.resolve();
    await page.getByRole("region", { name: "Comparações relacionadas" })
      .getByRole("link", { name: "IaaS × PaaS × SaaS" }).waitFor();
    assert.equal(await original.evaluate((node) => node.isConnected && document.activeElement === node), true);
  } finally {
    assets.resolve();
  }
});

test("Seleção por teclado atualiza a tabela e o link sem recarregar. URLs inválidas usam uma seleção segura", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl(comparisonPath(compute)));
  await comparisonHeading(page, compute).waitFor();
  assert.deepEqual(await selected(page), ["ec2", "lambda", "fargate"]);
  assert.equal(await table(page).getByRole("columnheader").count(), 4);
  await page.locator(".aws-compare-detail").evaluate((article) => { article.dataset.testIdentity = "original"; });
  const elasticBeanstalk = page.getByRole("checkbox", { name: "AWS Elastic Beanstalk", exact: true });
  await elasticBeanstalk.focus();
  await page.keyboard.press("Space");
  assert.equal(await table(page).getByRole("columnheader").count(), 5);
  assert.equal(await page.locator(".aws-compare-detail").getAttribute("data-test-identity"), "original");
  assert.ok(await elasticBeanstalk.evaluate((input) => input === document.activeElement));

  for (const name of ["AWS Lambda", "AWS Fargate"]) {
    const choice = page.getByRole("checkbox", { name, exact: true });
    await choice.focus();
    await page.keyboard.press("Space");
  }
  assert.deepEqual(await selected(page), ["ec2", "elastic-beanstalk"]);
  const ec2 = page.getByRole("checkbox", { name: "Amazon EC2", exact: true });
  assert.equal(await ec2.getAttribute("aria-disabled"), "true");
  await ec2.focus();
  await page.keyboard.press("Space");
  assert.deepEqual(await selected(page), ["ec2", "elastic-beanstalk"]);
  assert.equal(await table(page).getByRole("columnheader").count(), 3);

  await page.getByText("Compartilhar seleção", { exact: true }).click();
  const share = await page.getByLabel("Link da comparação", { exact: true }).inputValue();
  assert.equal(new URL(share).pathname, prefix);
  assert.deepEqual([...new URL(share).searchParams.keys()].sort(), ["biblioteca", "demo"]);
  assert.equal(new URL(share).searchParams.get("biblioteca"), comparisonPath(compute, ["ec2", "elastic-beanstalk"]));
  await page.goto(share);
  await comparisonHeading(page, compute).waitFor();
  assert.deepEqual(await selected(page), ["ec2", "elastic-beanstalk"]);
  const referencesLink = page.getByRole("navigation", { name: "Nesta comparação" })
    .getByRole("link", { name: "Referências", exact: true });
  await referencesLink.focus();
  await page.keyboard.press("Enter");
  const referencesHeading = page.getByRole("heading", { name: "Referências oficiais", exact: true });
  assert.ok(await referencesHeading.evaluate((heading) => heading === document.activeElement));

  const storage = getComparison("classes-do-s3");
  await page.goto(libraryUrl(comparisonPath(storage)));
  await comparisonHeading(page, storage).waitFor();
  assert.equal((await selected(page)).length, 4);
  const fifth = page.getByRole("checkbox", { checked: false }).first();
  assert.equal(await fifth.getAttribute("aria-disabled"), "true");
  await fifth.focus();
  await page.keyboard.press("Space");
  assert.equal(await fifth.isChecked(), false);
  assert.equal(await table(page).getByRole("columnheader").count(), 5);
  for (const invalid of ["ec2", "ec2,ec2", "ec2,desconhecido", "ec2,lambda,fargate,elastic-beanstalk,extra"]) {
    await page.goto(libraryUrl(comparisonPath(compute) + "/" + invalid));
    await comparisonHeading(page, compute).waitFor();
    assert.deepEqual(await selected(page), ["ec2", "lambda", "fargate"]);
  }
  await page.goto(libraryUrl(comparisonCatalog + "/grupo-inexistente"));
  await waitForCatalog(page);
  assert.ok(await page.getByText(/Esta comparação está indisponível/).isVisible());
});

test("Tabelas e fluxos com quatro participantes são legíveis a 320 px e 200%, nos três modos de aparência", async (t) => {
  const page = await open(t, { width: 320, height: 780, colorScheme: "dark", zoom: 2 });
  await page.goto(libraryUrl(comparisonPath(messaging, ["sns", "sqs", "eventbridge", "step-functions"])));
  await comparisonHeading(page, messaging).waitFor();
  assert.equal(await page.locator("html").evaluate((html) => getComputedStyle(html).fontSize), "32px");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await page.getByLabel("Aparência").inputValue(), "system");
  const mobileLabels = await table(page).locator("tbody tr").first().locator(".aws-library-table-mobile-label").allTextContents();
  assert.deepEqual(mobileLabels, ["Amazon SNS", "Amazon SQS", "Amazon EventBridge", "AWS Step Functions"]);
  assert.ok(await table(page).locator(".aws-library-table-mobile-label").first().isVisible());
  assert.equal(await table(page).getByRole("columnheader", { includeHidden: true }).count(), 5);
  const graphics = page.getByRole("region", { name: "Fluxos comparativos", exact: true });
  // No celular, cada opção mostra a própria raia, inteira e sem rolagem, com as etapas logo abaixo.
  const lanes = graphics.locator(".aws-compare-lane");
  assert.equal(await lanes.count(), 4);
  for (let index = 0; index < 4; index++) {
    const canvas = lanes.nth(index).locator(".aws-compare-lane-canvas svg.aws-diagram-canvas");
    assert.ok(await canvas.isVisible());
    assert.equal(await canvas.locator('[data-boundary="lane"]').count(), 1);
    assert.ok(await canvas.evaluate((svg) => svg.getBoundingClientRect().right <= innerWidth + 0.5));
    assert.equal(await lanes.nth(index).getByRole("list", { name: "Percurso do fluxo" }).count(), 1);
  }
  assert.equal(await graphics.locator(".aws-diagram-frame").evaluate((frame) => getComputedStyle(frame).display), "none");
  assert.equal(await page.getByRole("region", { name: "Etapas dos fluxos", exact: true }).count(), 0);
  const route = graphics.getByRole("list", { name: "Percurso do fluxo" }).first();
  const offsets = await route.getByRole("listitem").evaluateAll((steps) => steps.map((step) => step.getBoundingClientRect().top));
  assert.ok(offsets.length >= 3);
  assert.equal(new Set(offsets).size, offsets.length);
  assert.ok(await fits(page));
  await page.getByLabel("Aparência").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await fits(page));
  await page.getByLabel("Aparência").selectOption("dark");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.getByLabel("Aparência").selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
  assert.ok(await fits(page));

  await page.goto(libraryUrl(comparisonPath(getComparison("escala-vertical-e-horizontal"))));
  await comparisonHeading(page, getComparison("escala-vertical-e-horizontal")).waitFor();
  await page.getByRole("link", { name: /Abrir fundamento sobre Escalabilidade/ }).first().click();
  assert.equal(libraryPath(page), "clf-c02/fundamentos/elasticidade-e-resiliencia");
  await page.getByRole("region", { name: "Comparações relacionadas" }).getByRole("link", { name: "Scale up × Scale out" }).waitFor();
  assert.ok(await fits(page));
  // No celular, as áreas não ocupam a página: ficam na gaveta aberta pelo botão "Menu da Biblioteca" da barra inferior.
  assert.equal(await studyNav(page).getByRole("link", { name: "Comparador", exact: true }).count(), 0);
  await page.locator("#library-menu-toggle").press("Enter");
  await page.getByRole("dialog", { name: "Menu da Biblioteca" }).getByRole("link", { name: "Comparador", exact: true }).press("Enter");
  await waitForCatalog(page);
  assert.ok(await fits(page));
});

test("Abrir o Comparador pela navegação preserva a tentativa em andamento", async (t) => {
  const page = await open(t);
  const exam = practiceExams[0];
  await page.clock.install({ time: new Date("2026-12-04T16:00:00Z") });
  await page.goto(practiceUrl(exam));
  await page.locator('[data-practice-action="setup"]').click();
  await page.locator("#practice-mode-exam").check();
  await page.getByRole("button", { name: "Iniciar exame", exact: true }).click();
  await page.locator("#practice-language").click();
  await page.locator('[data-practice-action="flag"]').click();
  await page.locator("#practice-option-A").check();
  assert.equal(await page.locator(".practice-focus").count(), 1);
  assert.equal(await page.locator('a[data-aws-library-path*="comparador"]').count(), 0);
  const prompt = await page.locator("#practice-question-title").textContent();
  const timerBefore = await page.locator("#practice-clock").textContent();
  await page.getByRole("button", { name: "Abrir menu de navegação", exact: true }).click();
  await page.getByRole("dialog", { name: "Navegação do portal" }).getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
  await page.getByRole("link", { name: "Abrir biblioteca para CLF-C02", exact: true }).click();
  await studyNav(page).getByRole("link", { name: "Comparador", exact: true }).click();
  await waitForCatalog(page);
  await page.goBack();
  await page.goBack();
  await page.goBack();
  await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
  assert.equal(await page.locator(".practice-focus").count(), 1);
  assert.equal(await page.locator("#practice-question-title").textContent(), prompt);
  assert.equal(await page.locator("#practice-question-title").getAttribute("lang"), "en");
  assert.equal(await page.locator('[data-practice-action="flag"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("#practice-option-A").isChecked(), true);
  await page.clock.fastForward(3000);
  assert.notEqual(await page.locator("#practice-clock").textContent(), timerBefore);
});

const evidenceDir = process.env.AWS_COMPARISON_SCREENSHOTS;
test("Capturas sintéticas do Comparador em release estática", { skip: !evidenceDir }, async (t) => {
  await mkdir(evidenceDir, { recursive: true });
  const desktop = await open(t, { height: 1100, syntheticCohort: true });
  const screenshot = async (page, name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(evidenceDir, name + ".png"), animations: "disabled" });
  };
  const show = async (page, id, ids) => {
    const group = getComparison(id);
    await page.goto(libraryUrl(comparisonPath(group, ids)));
    await comparisonHeading(page, group).waitFor();
  };
  await desktop.goto(libraryUrl(comparisonCatalog));
  await waitForCatalog(desktop);
  assert.match(await desktop.locator("body").innerText(), /DEMO101/);
  await screenshot(desktop, "catalogo-desktop");
  await show(desktop, "computacao-elastica", ["ec2", "lambda", "fargate"]);
  await screenshot(desktop, "ec2-lambda-fargate");
  await show(desktop, "armazenamento-aws", ["s3", "ebs", "efs"]);
  await screenshot(desktop, "s3-ebs-efs");
  await show(desktop, "mensageria-e-eventos", ["sns", "sqs", "eventbridge"]);
  await screenshot(desktop, "sns-sqs-eventbridge");
  await desktop.getByRole("heading", { name: "Fluxos comparativos", exact: true }).evaluate((heading) => heading.scrollIntoView({ block: "start" }));
  await screenshot(desktop, "arquiteturas-mensageria");
  await desktop.goto(libraryUrl("clf-c02/ec2"));
  const related = desktop.locator("summary#aws-library-related-comparisons");
  await related.click();
  await related.evaluate((summary) => summary.scrollIntoView({ block: "center" }));
  await screenshot(desktop, "ficha-ec2-comparacoes");
  await show(desktop, "modelos-de-servico");
  await screenshot(desktop, "comparador-claro");
  await desktop.getByLabel("Aparência").selectOption("dark");
  await desktop.evaluate(() => window.scrollTo(0, 0));
  await screenshot(desktop, "comparador-escuro");
  const mobile = await open(t, { width: 390, height: 980, colorScheme: "light", syntheticCohort: true });
  await show(mobile, "computacao-elastica", ["ec2", "lambda"]);
  await mobile.getByRole("group", { name: "Selecione de 2 a 4 participantes" }).evaluate((selector) => selector.scrollIntoView({ block: "start" }));
  await screenshot(mobile, "comparador-mobile");
});

test("Novos diagramas acompanham a seleção e as fichas separam cenários em mobile", async (t) => {
  const page = await open(t, { width: 320, height: 820, colorScheme: "dark", zoom: 2 });
  const group = getComparison("analytics-aws");
  await page.goto(libraryUrl(comparisonPath(group, ["athena", "redshift", "glue", "emr"])));
  await comparisonHeading(page, group).waitFor();
  const flows = page.getByRole("region", { name: "Fluxos comparativos", exact: true });
  // O desenho comparativo (usado em Ampliar) e as raias do celular acompanham a seleção.
  const lanes = flows.locator('.aws-diagram-frame [data-boundary="lane"] > text');
  const cards = flows.locator(".aws-compare-lane");
  assert.equal(await lanes.count(), 4);
  assert.equal(await cards.count(), 4);
  const emr = page.locator('[data-aws-compare-participant="emr"]');
  await emr.press("Space");
  assert.deepEqual(await lanes.allTextContents(), ["Amazon Athena", "Amazon Redshift", "AWS Glue"]);
  assert.deepEqual(await cards.evaluateAll((items) => items.map((item) => item.getAttribute("aria-label"))), ["Amazon Athena", "Amazon Redshift", "AWS Glue"]);
  assert.deepEqual(await flows.locator(".aws-compare-lane-canvas [data-boundary='lane'] > text").allTextContents(), ["Amazon Athena", "Amazon Redshift", "AWS Glue"]);
  const description = flows.getByText("Descrição do diagrama", { exact: true });
  await description.press("Enter");
  assert.doesNotMatch(await flows.locator(".aws-diagram-description").innerText(), /Amazon EMR/);
  assert.match(await flows.locator(".aws-diagram-description").innerText(), /Executa|Lê arquivos/);
  const expand = flows.getByRole("button", { name: /Ampliar diagrama/ });
  await expand.press("Enter");
  assert.ok(await flows.getByRole("dialog").locator("svg").isVisible());
  await page.keyboard.press("Escape");
  assert.ok(await expand.evaluate((element) => element === document.activeElement));
  assert.ok(await fits(page));

  await page.goto(libraryUrl("clf-c02/fundamentos/conectividade-e-dns"));
  const foundation = page.locator("#aws-library-foundation-visual + .aws-diagram");
  await foundation.waitFor();
  assert.equal(await foundation.locator('[data-boundary="lane"]').count(), 2);
  assert.ok(await fits(page));

  await page.goto(libraryUrl("clf-c02/sqs"));
  const graphic = page.locator("[data-aws-diagram-service=sqs] .aws-diagram");
  await graphic.waitFor();
  assert.ok(await graphic.getByText("Cenário visual", { exact: true }).isVisible());
  assert.ok(await page.getByText("Exemplo da ficha — Geração de relatórios no portal", { exact: true }).isVisible());
  await graphic.getByText("Descrição do diagrama", { exact: true }).press("Enter");
  assert.equal(await graphic.getByRole("list", { name: "Etapas do cenário visual" }).getByRole("listitem").count(), 3);
  await page.getByLabel("Aparência").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await fits(page));
});

const transferProfiles = [{ width: 1440 }, { width: 390, hasTouch: true }, { width: 320, zoom: 2 }]
  .flatMap((profile) => ["light", "dark"].map((colorScheme) => ({ ...profile, colorScheme })));

for (const profile of transferProfiles) {
  test(`#110 · comparação, decisão e vínculos a ${profile.width}px em ${profile.colorScheme}`, async (t) => {
    const page = await open(t, { ...profile, syntheticCohort: true });
    const group = getComparison("ferramentas-de-transferencia");
    await page.goto(libraryUrl(comparisonPath(group, ["storage-gateway", "datasync", "snow-family", "data-transfer-terminal"])));
    await comparisonHeading(page, group).waitFor();
    assert.equal((await selected(page)).length, 4);
    const transferFamily = page.getByLabel("AWS Transfer Family", { exact: true });
    assert.equal(await transferFamily.getAttribute("aria-disabled"), "true");
    await page.getByLabel("AWS DataSync", { exact: true }).press("Space");
    await transferFamily.press("Space");
    assert.deepEqual(await selected(page), ["storage-gateway", "transfer-family", "snow-family", "data-transfer-terminal"]);
    const scope = await page.getByRole("region", { name: "Como escolher" }).innerText();
    assert.match(scope, /Em escopo no CLF-C02/);
    assert.match(scope, /Fora do escopo oficial/);
    assert.match(scope, /Detalhe complementar/);
    const flows = page.getByRole("region", { name: "Fluxos comparativos" });
    assert.equal(await flows.getByRole("list", { name: "Percurso do fluxo" }).count(), 4);
    assert.ok(await flows.getByText("Enviar o dispositivo de volta", { exact: true }).isVisible());
    assert.ok(await flows.getByText("Usar a rede do terminal reservado", { exact: true }).isVisible());

    const practice = page.getByRole("region", { name: "Pratique a escolha" });
    assert.equal(await practice.locator("ol > li").count(), 5);
    assert.equal(await practice.locator("details[open]").count(), 0);
    assert.equal(await practice.getByText("Escolha adequada.").count(), 5);
    assert.equal(await practice.locator("[data-result]:visible").count(), 0);

    const gateway = practice.locator("li").filter({
      has: page.getByRole("heading", { name: /ler e gravar via SMB os arquivos armazenados em um bucket Amazon S3/ }),
    });
    assert.equal(await gateway.count(), 1);
    await gateway.locator('details[data-transfer-choice="datasync"] summary').press("Enter");
    const copyFeedback = await gateway.locator("details[open] [data-result='incorrect']").innerText();
    assert.match(copyFeedback, /copiar arquivos de uma pasta SMB para o Amazon S3/);
    assert.match(copyFeedback, /compartilhamento SMB ligado a esse bucket/);
    await gateway.locator('details[data-transfer-choice="storage-gateway"] summary').press("Enter");
    assert.match(await gateway.locator("details[open] [data-result='correct']").innerText(), /S3 File Gateway.*acesso ao bucket.*compartilhamento SMB/s);

    const { prompt } = group.decisionScenarios.find(({ id }) => id === "snow-family");
    const snow = practice.locator("li").filter({ has: page.getByRole("heading", { name: prompt, exact: true }) });
    const distractor = snow.locator('details[data-transfer-choice="data-transfer-terminal"] summary');
    await distractor.focus();
    await distractor.press("Enter");
    assert.match(await snow.locator("details[open] [data-result='incorrect']").innerText(), /Tente outra ferramenta/);
    assert.ok(await distractor.evaluate((element) => element === document.activeElement));
    const answer = snow.locator('details[data-transfer-choice="snow-family"] summary');
    if (profile.hasTouch) await answer.tap();
    else await answer.click();
    assert.ok(await snow.getByText("Escolha adequada.").isVisible());
    assert.equal(await snow.locator("details[open]").count(), 1);
    assert.ok(await answer.locator(".text-link").evaluate((element) => element.getBoundingClientRect().height >= 44));
    assert.ok(await fits(page));

    const more = page.getByRole("region", { name: "Migração e conectividade" });
    assert.match(await more.innerText(), /AWS SCT.*converter o esquema.*transferir os dados.*AWS DMS.*AWS Application Migration Service.*AWS Transform MGN/s);
    const targets = await more.getByRole("link").evaluateAll((items) => items.map((item) => item.dataset.awsLibraryPath));
    assert.deepEqual(targets, [
      "clf-c02/dms", "clf-c02/schema-conversion-tool", "clf-c02/transform-mgn",
      "clf-c02/direct-connect", "clf-c02/site-to-site-vpn", "clf-c02/fundamentos/estrategias-de-migracao",
    ]);
    if (process.env.TRANSFER_SCREENSHOTS) {
      await mkdir(process.env.TRANSFER_SCREENSHOTS, { recursive: true });
      await snow.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(process.env.TRANSFER_SCREENSHOTS, `migracao-${profile.width}-${profile.colorScheme}.png`) });
    }
    const sct = more.getByRole("link", { name: "AWS SCT", exact: true });
    if (profile.hasTouch) await sct.tap();
    else await sct.press("Enter");
    await page.getByRole("heading", { level: 1, name: /AWS SCT/ }).waitFor();
    assert.equal(libraryPath(page), "clf-c02/schema-conversion-tool");
    await page.goBack();
    await comparisonHeading(page, group).waitFor();
    await more.getByRole("link", { name: "Estratégias de migração" }).click();
    assert.equal(libraryPath(page), "clf-c02/fundamentos/estrategias-de-migracao");
  });
}

const s3Foundation = "clf-c02/fundamentos/classes-do-s3";
const s3Comparison = getComparison("classes-do-s3");

test("S3 · teclado percorre leitura, arquivo opcional, restauração e a regra por idade", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl(s3Foundation));
  const access = page.getByRole("radio", { name: "Abrir na hora" });
  await access.waitFor();
  assert.ok(await access.isChecked());
  assert.equal(await page.locator(".s3-branches:visible dd").count(), 5);
  assert.match(await page.locator(".s3-branches:visible").innerText(), /Glacier Instant Retrieval/);
  async function advance(controlled) {
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("input:focus:checked").getAttribute("aria-controls"), controlled);
    assert.ok(await page.locator("#" + controlled).isVisible());
    assert.ok(await page.locator("label:has(input:focus-visible)").evaluate((node) =>
      getComputedStyle(node).outlineStyle !== "none"));
  }
  await access.focus();
  await advance("s3-access-1");
  assert.equal(await page.locator(".s3-branches:visible dd").count(), 1);
  const automatic = page.locator("#s3-access-1");
  assert.match(await automatic.innerText(), /90 dias.*imediato/);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  assert.match(await automatic.innerText(), /180 dias.*restauração/s);
  assert.match(await automatic.innerText(), /não há cópia temporária/);
  await page.keyboard.press("Shift+Tab");
  await advance("s3-access-2");
  assert.equal(await page.locator(".s3-branches:visible dd").count(), 2);
  assert.doesNotMatch(await page.locator(".s3-branches:visible").innerText(), /Instant Retrieval/);
  await page.keyboard.press("Tab");
  assert.equal(await page.locator("input:focus").getAttribute("aria-controls"), "s3-restore-0");
  for (const index of [1, 2, 3]) await advance("s3-restore-" + index);
  assert.match(await page.locator("#s3-restore-3").innerText(), /temporária.*original continua/);
  await page.locator("#s3-access-2 summary").press("Enter");
  assert.deepEqual(await page.locator("#s3-access-2 tbody tr:first-child td").allInnerTexts(),
    ["1 a 5 minutos", "Indisponível"]);
  await page.getByRole("radio", { name: "Envio", exact: true }).focus();
  await advance("s3-lifecycle-1");
  await advance("s3-lifecycle-2");
  assert.deepEqual(await page.locator(".s3-lane:visible strong").allTextContents(), ["S3 Standard-IA", "Acesso frequente"]);
  await advance("s3-lifecycle-3");
  assert.deepEqual(await page.locator(".s3-lane:visible strong").allTextContents(), ["Expiração", "Acesso raro"]);
  assert.equal(await page.locator('[data-study-reading="studied"]').getAttribute("aria-pressed"), "false");
  assert.ok(await fits(page));
});

test("S3 · o mesmo status está acessível antes de confirmar, após o retorno e ao mudar de escolha", async (t) => {
  const page = await open(t, { width: 320, height: 844, zoom: 2, colorScheme: "dark" });
  await page.goto(libraryUrl(s3Foundation));
  const first = page.locator(".s3-case").first();
  const button = first.getByRole("button");
  await button.waitFor();
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument");
  const selector = ".s3-case [role=status]";
  async function status() {
    const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    const { nodes: [region] } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
    assert.equal(region.ignored, false);
    assert.equal(region.role.value, "status");
    assert.equal(region.properties.find((p) => p.name === "live")?.value.value, undefined);
    return region.backendDOMNodeId;
  }
  const initial = await status();
  for (const key of ["standard", "ia"]) {
    await first.locator(`input[value="${key}"]`).press("Space");
    assert.equal(await first.locator("[role=status]").textContent(), "");
    assert.equal(await status(), initial);
    // #237 (O8): a pista 1, ainda recolhida, fica entre as opções e a verificação.
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Pista 1 de 2");
    await page.keyboard.press("Tab");
    assert.ok(await button.evaluate((el) => el === document.activeElement));
    await page.keyboard.press("Enter");
    assert.ok(await button.evaluate((el) => el === document.activeElement));
    assert.equal(await status(), initial);
    assert.equal(await first.locator("[role=status]").getAttribute("data-result"), key === "standard" ? "correct" : "incorrect");
  }
});

test("S3 · toque nas oito decisões só dá feedback após verificar e limpa o resultado ao mudar a escolha", async (t) => {
  const page = await open(t, { width: 390, height: 844, colorScheme: "dark", hasTouch: true });
  await page.goto(libraryUrl(s3Foundation));
  const first = page.locator(".s3-case").first();
  await first.getByRole("button").tap();
  assert.equal(await first.locator("[role=status]").innerText(), "Escolha uma classe antes de verificar.");
  await first.locator('label:has([value="ia"])').tap();
  assert.equal(await first.locator("[role=status]").textContent(), "");
  await first.getByRole("button").tap();
  assert.match(await first.locator("[role=status]").innerText(), /Ainda não.*Sua escolha, S3 Standard-IA/s);
  for (const [i, key] of ["standard", "auto", "one", "ia", "express", "instant", "flexible", "deep"].entries()) {
    const scenario = page.locator(".s3-case").nth(i);
    if (i) await scenario.locator(":scope > details > summary").tap();
    const feedback = scenario.locator("[role=status]");
    if (key === "express") {
      await scenario.locator('label:has([value="one"])').tap();
      assert.equal(await feedback.textContent(), "");
      await scenario.getByRole("button").tap();
      assert.equal(await feedback.getAttribute("data-result"), "incorrect");
      assert.match(await feedback.innerText(), /One Zone-IA.*escolhe a Região.*sem garantir que seja a mesma das instâncias EC2/s);
    }
    await scenario.locator(`label:has([value="${key}"])`).tap();
    assert.equal(await feedback.textContent(), "");
    await scenario.getByRole("button").tap();
    assert.equal(await feedback.getAttribute("data-result"), "correct");
    assert.equal(await feedback.locator("li").count(), 2);
  }
  assert.equal(await page.locator('[data-study-reading="studied"]').getAttribute("aria-pressed"), "false");
  assert.ok(await fits(page));
});

// Range distingue uma palavra partida de uma frase que ocupou mais de uma linha.
async function s3Readable(page) {
  assert.ok(await fits(page));
  const split = await page.locator("article.aws-library-detail").evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const words = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const head = node.parentElement.closest("thead");
      if (head && head.clientWidth <= 1) continue;
      for (const match of node.data.matchAll(/[\p{L}\p{M}]+/gu)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const lines = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
        if (new Set(lines.map((rect) => Math.round(rect.top))).size > 1) words.push(match[0]);
      }
    }
    return words;
  });
  assert.deepEqual(split, []);
}

test("S3 · 320 px a 200%, movimento reduzido, vínculos e Comparador em Claro e Escuro", async (t) => {
  const page = await open(t, { width: 320, height: 844, zoom: 2, hasTouch: true, colorScheme: "dark" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(libraryUrl(s3Foundation));
  await page.locator(".s3-branches").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("html").evaluate((el) => getComputedStyle(el).fontSize), "32px");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await s3Readable(page);
  await page.getByRole("radio", { name: "O uso varia", exact: true }).tap();
  await page.locator("#s3-access-1 summary").tap();
  await s3Readable(page);
  await page.getByRole("radio", { name: "Posso esperar", exact: true }).tap();
  await page.getByRole("radio", { name: "Leitura", exact: true }).tap();
  await page.locator("#s3-access-2 summary").tap();
  await page.getByText("Ver as oito classes juntas").tap();
  assert.equal(await page.locator(".s3-lab > details tbody tr:visible").count(), 8);
  await page.getByRole("radio", { name: "Leitura no dia 46", exact: true }).tap();
  assert.ok(await page.locator("#s3-restore-3").isVisible());
  assert.equal(await page.locator(".s3-rail:visible").count(), 2);
  assert.equal(await page.locator(".s3-rail:visible").evaluateAll((rails) =>
    rails.every((rail) => getComputedStyle(rail, "::after").transitionDuration === "0s"
      && rail.scrollWidth === rail.clientWidth)), true);
  const rules = page.getByText("Quais regras posso usar?", { exact: true });
  await rules.tap();
  const explanation = await rules.locator("..").innerText();
  assert.match(explanation, /Standard-IA ou One Zone-IA.*zero dias/);
  assert.match(explanation, /cobrança mínima.*30 dias/);
  await s3Readable(page);
  for (const target of ["clf-c02/flashcards/relacionados/f:classes-do-s3", "clf-c02/desafios/clf-armazenamento-custos"]) {
    await page.locator(`main [data-aws-library-path="${target}"]:visible`).first().tap();
    assert.equal(libraryPath(page), target);
    await page.goBack();
    await page.locator(".s3-lab").first().waitFor();
  }
  await page.locator('article a[data-aws-library-path*="comparador/classes-do-s3"]').first().tap();
  await comparisonHeading(page, s3Comparison).waitFor();
  assert.deepEqual(await selected(page), s3Comparison.initial);
  for (const index of s3Comparison.dimensions.keys()) {
    await page.locator(`[data-dimension-choice="${index}"]`).tap();
    assert.deepEqual(await table(page).locator("tbody tr:visible").evaluateAll((rows) =>
      rows.map((row) => row.dataset.dimension)), [String(index)]);
  }
  await page.locator('[data-dimension-choice="all"]').tap();
  assert.equal(await table(page).locator("tbody tr:visible").count(), 8);
  await s3Readable(page);
  await page.getByLabel("Aparência").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await s3Readable(page);
  await page.locator(".aws-compare-participant a").first().tap();
  await page.locator(".s3-lab").first().waitFor();
  assert.equal(libraryPath(page), s3Foundation);
});

test("S3 · a matriz com quatro participantes acompanha a largura disponível em desktop com texto a 200%", async (t) => {
  const page = await open(t, { width: 1440, zoom: 2 });
  const ids = s3Comparison.participants.map(({ id }) => id).filter((id) => !s3Comparison.initial.includes(id));
  await page.goto(libraryUrl(comparisonPath(s3Comparison, ids)));
  await comparisonHeading(page, s3Comparison).waitFor();
  assert.deepEqual(await selected(page), ids);
  assert.equal(await page.locator("html").evaluate((el) => getComputedStyle(el).fontSize), "32px");
  assert.equal(await table(page).locator("tbody td:visible").count(), 32);
  assert.ok(await table(page).locator(".aws-library-table-mobile-label").first().isVisible());
  await s3Readable(page);
});

const transferGroup = getComparison("ferramentas-de-transferencia");
const transferSelection = ["snow-family", "data-transfer-terminal"];
const transferSource = comparisonPath(transferGroup, transferSelection);
const transferCards = flashcardRoute("clf-c02", [`c:${transferGroup.id}`]);
const flashcardHeading = (page) => page.getByRole("heading", { level: 1, name: "Flashcards AWS", exact: true });
const returnToTransfer = (page) => page.getByRole("link", { name: `Voltar a ${transferGroup.title}`, exact: true });
const linkedFlashcards = (page) => page.getByRole("link", { name: "Ver cartões relacionados", exact: true });
const historyLength = (page) => page.evaluate(() => history.length);
const focused = (node) => node.evaluate((element) => element === document.activeElement);

test("#315 · clique e Enter voltam ao Comparador com a seleção, o endereço e o foco originais", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl(comparisonPath(transferGroup)));
  await comparisonHeading(page, transferGroup).waitFor();
  for (const id of [...transferSelection, ...transferGroup.initial])
    await page.locator(`[data-aws-compare-participant="${id}"]`).click();
  const original = page.url();
  assert.equal(libraryPath(page), transferSource);
  assert.deepEqual(await selected(page), transferSelection);
  const start = await historyLength(page);
  await linkedFlashcards(page).click();
  await flashcardHeading(page).waitFor();
  assert.equal(libraryPath(page), transferCards);
  assert.equal(await historyLength(page), start + 1);
  const related = page.url();

  const checkReturn = async (target = comparisonHeading(page, transferGroup)) => {
    await comparisonHeading(page, transferGroup).waitFor();
    assert.equal(page.url(), original);
    assert.deepEqual(await selected(page), transferSelection);
    assert.ok(await focused(target));
  };
  await page.goBack();
  await checkReturn(linkedFlashcards(page)); // #164: o Voltar do navegador devolve o foco ao link usado
  await page.goForward();
  await returnToTransfer(page).waitFor();
  assert.equal(page.url(), related);
  assert.equal(await historyLength(page), start + 1);

  await returnToTransfer(page).press("Enter");
  await checkReturn();
  assert.equal(await historyLength(page), start + 2);
  await linkedFlashcards(page).click();
  await returnToTransfer(page).click();
  await checkReturn();
  assert.equal(await historyLength(page), start + 4);
});

test("#315 · origem inválida, entrada direta e troca de conta usam o destino canônico", async (t) => {
  const page = await open(t);
  const context = page.context();
  const token = (id) => `fixture.${Buffer.from(JSON.stringify({ sub: id })).toString("base64url")}.fixture`;
  const authorization = Object.fromEntries(["qa-315-a", "qa-315-b"].map((id) => [`Bearer ${token(id)}`, id]));
  await context.route(origin + prefix + "config.json", (route) => route.fulfill({ json: { apiUrl: origin + "/api" } }));
  await context.route(origin + "/api/**", async (route) => {
    const id = authorization[route.request().headers().authorization];
    if (!id) return route.fulfill({ status: 401, json: {} });
    if (route.request().url().endsWith("/me"))
      return route.fulfill({ json: { userId: id, email: id + "@example.test", roles: ["student"] } });
    if (route.request().url().endsWith("/cohorts")) return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: {} });
  });
  const setAccount = (page, id) => page.evaluate((accessToken) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 3600000 }));
  }, token(id));
  const authenticatedUrl = (path) => origin + prefix + "?" + new URLSearchParams({ biblioteca: path });
  const confirmation = (id) => page.waitForResponse((response) => response.url() === origin + "/api/me" &&
    response.status() === 200 && response.request().headers().authorization === `Bearer ${token(id)}`);
  const back = returnToTransfer(page);
  const canonical = comparisonPath(transferGroup);
  await page.addInitScript((accessToken) => {
    if (!localStorage.getItem("avanca.session"))
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 3600000 }));
  }, token("qa-315-a"));
  await page.goto(authenticatedUrl(transferCards));
  await back.waitFor();
  assert.equal(await back.getAttribute("data-aws-library-path"), canonical);
  const invalidOrigins = [
    canonical + "/stale",
    canonical + "/" + [transferSelection[0], transferSelection[0]].join(","),
    comparisonPath(compute, compute.initial),
  ];
  for (const source of invalidOrigins) {
    await page.evaluate((path) => history.replaceState({ flashOrigin: { owner: "qa-315-a", path } }, "", location.href), source);
    await page.reload();
    await back.waitFor();
    assert.equal(await back.getAttribute("data-aws-library-path"), canonical);
  }

  await page.goto(authenticatedUrl(transferSource));
  await comparisonHeading(page, transferGroup).waitFor();
  await linkedFlashcards(page).click();
  await back.waitFor();
  assert.equal(await back.getAttribute("data-aws-library-path"), transferSource);
  const length = await historyLength(page);
  const address = page.url();
  const sibling = await context.newPage();
  await sibling.goto(authenticatedUrl("clf-c02"));
  const next = confirmation("qa-315-b");
  await setAccount(sibling, "qa-315-b");
  assert.equal((await (await next).json()).userId, "qa-315-b");
  await page.locator(".sidebar .account strong").getByText("qa-315-b", { exact: true }).waitFor();
  await back.waitFor();
  assert.equal(await back.getAttribute("data-aws-library-path"), canonical);
  assert.deepEqual(await page.evaluate(() => history.state.flashOrigin), { owner: "qa-315-a", path: transferSource });
  assert.equal(page.url(), address);
  assert.equal(await historyLength(page), length);
  await back.click();
  await comparisonHeading(page, transferGroup).waitFor();
  assert.deepEqual(await selected(page), transferGroup.initial);

  const returnToA = confirmation("qa-315-a");
  await setAccount(sibling, "qa-315-a");
  assert.equal((await (await returnToA).json()).userId, "qa-315-a");
  await page.locator(".sidebar .account strong").getByText("qa-315-a", { exact: true }).waitFor();
  await page.goto(authenticatedUrl(transferSource));
  const related = linkedFlashcards(page);
  await related.waitFor();
  await related.evaluate((_link, path) => {
    // Exercise the interval after storage has changed but before the portal handles that event.
    window.addEventListener("storage", (event) => {
      if (event.key !== "avanca.session") return;
      const currentLink = document.querySelector(`a[data-aws-library-path="${CSS.escape(path)}"]`);
      currentLink?.click();
      sessionStorage.setItem("qa-315-capture", JSON.stringify({
        path: new URLSearchParams(location.search).get("biblioteca"), origin: history.state?.flashOrigin ?? null,
      }));
    }, { capture: true });
  }, transferCards);
  const afterRace = confirmation("qa-315-b");
  await setAccount(sibling, "qa-315-b");
  assert.equal((await (await afterRace).json()).userId, "qa-315-b");
  await page.locator(".sidebar .account strong").getByText("qa-315-b", { exact: true }).waitFor();
  assert.deepEqual(await page.evaluate(() => JSON.parse(sessionStorage.getItem("qa-315-capture"))), { path: transferCards, origin: null });
});

test("#315 · a volta dos cartões para a ficha S3 e a volta do resumo preservam a navegação", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl("clf-c02/s3"));
  const start = page.url();
  await linkedFlashcards(page).click();
  await flashcardHeading(page).waitFor();
  const related = page.url();
  const length = await historyLength(page);
  await page.getByRole("button", { name: "Começar revisão", exact: true }).click();
  await page.getByRole("button", { name: "Encerrar sessão", exact: true }).click();
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  await flashcardHeading(page).waitFor();
  assert.ok(await focused(flashcardHeading(page)));
  assert.equal(page.url(), related);
  assert.equal(await historyLength(page), length);
  await page.getByRole("link", { name: /^Voltar a Amazon S3/ }).click();
  assert.equal(page.url(), start);
});
