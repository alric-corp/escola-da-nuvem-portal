// Visual Learning System em Chromium: texto real dentro das áreas calculadas, destaque de etapas por teclado,
// variantes oficiais Dark e reflow sem rolagem horizontal da página.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/visual-v3/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
// Página de ensaio com todos os diagramas, servida do mesmo prefixo dos módulos da release.
const harness = `<!doctype html><html lang="pt-BR" data-theme="light"><head><meta charset="utf-8"><link rel="stylesheet" href="styles.css"></head>
<body><main class="aws-library-page" id="catalog"></main><script type="module">
  const { diagramFigure } = await import("./aws-library-diagrams.js");
  const { serviceDiagrams } = await import("./data/aws-library/diagrams/services.js");
  const { comparisonBlueprints, comparisonGraph } = await import("./data/aws-library/diagrams/comparisons.js");
  const { comparisons } = await import("./aws-comparisons/index.js");
  const graphs = [...new Set(Object.values(serviceDiagrams))];
  for (const id of Object.keys(comparisonBlueprints)) graphs.push(comparisonGraph(id, comparisons.find((item) => item.id === id).participants));
  document.getElementById("catalog").innerHTML = graphs.map((graph, index) => diagramFigure({ ...graph, export: undefined }, "g" + index)).join("");
  window.graphs = graphs.map(({ nodes, edges, groups }) => ({ nodes: nodes.map(({ id, width }) => ({ id, width })),
    labels: edges.filter(({ labelBox }) => labelBox).map(({ labelBox, badge }) => labelBox[2] - (badge ? 24 : 0)),
    groups: groups.map(({ title, box, kind }) => ({ title, right: box[0] + box[2], kind })) }));
  document.documentElement.dataset.ready = "1";
</script></body></html>`;
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === prefix + "ensaio-diagramas.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness);
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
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

async function open(t, { width = 1440, height = 1000, colorScheme = "light", zoom = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return page;
}
const libraryUrl = (route) => origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: route });
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

test("o texto renderizado cabe nos nós, nas pílulas e nos limites calculados dos 56 diagramas", async (t) => {
  const page = await open(t);
  await page.goto(origin + prefix + "ensaio-diagramas.html");
  await page.waitForSelector("html[data-ready='1']");
  await page.evaluate(() => document.fonts.ready);
  const problems = await page.evaluate(() => {
    const found = [];
    document.querySelectorAll(".aws-diagram").forEach((figure, index) => {
      const graph = window.graphs[index];
      // O desenho amplo; o arranjo estreito tem verificação própria em tests/aws-visual-v4-browser.mjs.
      const wide = figure.querySelector(".aws-diagram-frame");
      wide.querySelectorAll(".aws-svg-node").forEach((node, position) => {
        const width = graph.nodes[position].width;
        for (const span of node.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > width - 4) found.push(`${graph.nodes[position].id}: ${span.textContent}`);
        }
      });
      wide.querySelectorAll(".aws-svg-edge-label").forEach((label, position) => {
        for (const span of label.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > graph.labels[position] - 6) found.push(`rótulo: ${span.textContent}`);
        }
      });
      const titles = [...wide.querySelectorAll(".aws-svg-group-label text, .aws-svg-group[data-boundary='lane'] > text")];
      for (const title of titles) {
        const group = graph.groups.find(({ title: text }) => text === title.textContent);
        const box = title.getBBox();
        if (group && box.x + box.width > group.right + 0.5) found.push(`limite: ${group.title}`);
      }
    });
    return found;
  });
  assert.deepEqual(problems, []);
  assert.equal(await page.locator(".aws-diagram").count(), 56);
});

test("as etapas destacam o percurso pelo teclado e mantêm todos os componentes visíveis", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl("clf-c02/ec2"));
  const figure = page.locator("[data-aws-diagram-service=ec2] .aws-diagram");
  await figure.waitFor();
  const steps = figure.getByRole("group", { name: "Etapas do cenário" });
  const complete = steps.getByRole("radio", { name: "Ver o diagrama completo" });
  assert.equal(await complete.isChecked(), true);
  await complete.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const second = steps.getByRole("radio", { name: /^Etapa 2 O listener termina TLS/ });
  assert.equal(await second.isChecked(), true);
  await page.waitForTimeout(250);
  const state = await figure.locator(".aws-diagram-frame .aws-diagram-canvas").evaluate((node) => ({
    highlighted: [...node.querySelectorAll(".aws-svg-connector[data-steps~='2']")].map((edge) => getComputedStyle(edge).opacity),
    dimmed: [...node.querySelectorAll(".aws-svg-connector:not([data-steps~='2'])")].map((edge) => getComputedStyle(edge).opacity),
    nodes: [...node.querySelectorAll(".aws-svg-node")].filter((item) => getComputedStyle(item).display !== "none").length,
  }));
  assert.ok(state.highlighted.length === 2 && state.highlighted.every((value) => value === "1"));
  assert.ok(state.dimmed.length > 0 && state.dimmed.every((value) => Number(value) < 0.5));
  assert.equal(state.nodes, 8);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  assert.equal(await complete.isChecked(), true);
  assert.equal(await page.evaluate(() => sessionStorage.length + localStorage.length > 0 &&
    Object.keys(localStorage).some((key) => /etapa|step/i.test(key))), false);
});

test("o tema escuro usa as variantes oficiais Dark dos ícones gerais", async (t) => {
  const page = await open(t, { colorScheme: "dark" });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const users = page.locator("[data-aws-diagram-service=ec2] .aws-diagram-frame .aws-svg-node[data-node='users']");
  await users.waitFor();
  const images = await users.evaluate((node) => [...node.querySelectorAll("image")].map((image) => ({
    href: image.getAttribute("href"), display: getComputedStyle(image).display,
  })));
  assert.equal(images.length, 2);
  assert.ok(images.find(({ href }) => href.endsWith("/assets/aws-icons/resources-dark/users.svg")).display !== "none");
  assert.equal(images.find(({ href }) => href.endsWith("/assets/aws-icons/resources/users.svg")).display, "none");
  const response = await page.request.get(images[1].href);
  assert.equal(response.status(), 200);
  assert.match(response.headers()["content-type"], /^image\/svg\+xml/);
});

test("fichas, fundamentos e comparações cabem em 320 px com texto a 200% nos dois temas", async (t) => {
  const routes = ["clf-c02/ec2", "clf-c02/vpc", "clf-c02/sqs", "clf-c02/textract", "clf-c02/lambda",
    "clf-c02/fundamentos/responsabilidade-compartilhada", "clf-c02/fundamentos/modelos-de-nuvem",
    "clf-c02/fundamentos/elasticidade-e-resiliencia", "clf-c02/fundamentos/tipos-de-armazenamento",
    "clf-c02/fundamentos/modelos-de-compra", "clf-c02/comparador/mensageria-e-eventos", "clf-c02/comparador/armazenamento-aws"];
  for (const colorScheme of ["light", "dark"]) {
    const page = await open(t, { width: 320, height: 800, colorScheme, zoom: 2 });
    for (const route of routes) {
      await page.goto(libraryUrl(route));
      await page.locator("h1").first().waitFor();
      await page.waitForLoadState("networkidle");
      assert.ok(await fits(page), `${route} (${colorScheme})`);
    }
  }
});

test("a camada de aprofundamento abre pelo teclado e preserva o critério essencial visível", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl("clf-c02/lambda"));
  const pitfalls = page.getByRole("region", { name: "Pegadinhas e pontos de atenção" });
  await pitfalls.waitFor();
  assert.ok(await pitfalls.getByText(/avalie Fargate ou EC2/).isVisible());
  const summary = pitfalls.locator("summary", { hasText: "Aprofundar" });
  assert.equal(await pitfalls.getByText(/Event Functions sob demanda/).isVisible(), false);
  await summary.focus();
  await page.keyboard.press("Enter");
  assert.ok(await pitfalls.getByText(/Event Functions sob demanda/).isVisible());
  assert.ok(await fits(page));
});
