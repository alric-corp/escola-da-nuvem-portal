// Catálogo de capturas de todos os diagramas da Biblioteca AWS, para auditoria individual.
// Uso: node scripts/capture-diagram-catalog.mjs --dist frontend/dist --out test-results/visual/catalogo-depois
// Renderiza cada diagrama distinto em uma página isolada do mesmo build, nos temas Claro e Escuro, e grava
// um PNG por diagrama e tema, além de catalogo.html para comparar as imagens lado a lado.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" },
  out: { type: "string", default: "test-results/visual/catalogo" },
  width: { type: "string", default: "1100" },
  themes: { type: "string", default: "light,dark" },
} });

const harness = `<!doctype html><html lang="pt-BR" data-theme="light"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="styles.css">
<style>body{margin:0;padding:24px;background:var(--color-bg)} .catalog-item{margin-block-end:32px;max-inline-size:1040px}</style></head>
<body><main class="aws-library-page" id="catalog"></main>
<script type="module">
  const { diagramFigure } = await import("./aws-library-diagrams.js");
  const { serviceDiagrams } = await import("./data/aws-library/diagrams/services.js");
  const { comparisonBlueprints, comparisonGraph, foundationDiagramTopics, foundationGraph } = await import("./data/aws-library/diagrams/comparisons.js");
  const { comparisons } = await import("./aws-comparisons/index.js");
  const seen = new Map();
  for (const [slug, graph] of Object.entries(serviceDiagrams)) {
    if (!seen.has(graph)) seen.set(graph, { id: "servico-" + slug, slugs: [], graph, first: slug });
    seen.get(graph).slugs.push(slug);
  }
  const entries = [...seen.values()];
  for (const id of Object.keys(comparisonBlueprints)) {
    const group = comparisons.find((item) => item.id === id);
    entries.push({ id: "comparacao-" + id, slugs: [id], graph: comparisonGraph(id, group.participants), first: id });
  }
  for (const id of Object.keys(foundationDiagramTopics)) {
    entries.push({ id: "fundamento-" + id, slugs: [id], graph: foundationGraph(id), first: "foundation-" + id });
  }
  const root = document.getElementById("catalog");
  root.innerHTML = entries.map(({ id, graph, first }) => '<section class="catalog-item" data-catalog="' + id + '">' +
    diagramFigure(graph, first) + "</section>").join("");
  window.catalogEntries = entries.map(({ id, slugs, graph }) => ({ id, slugs, title: graph.title, type: graph.type || "architecture" }));
  document.documentElement.dataset.ready = "1";
</script></body></html>`;

const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const root = path.resolve(args.dist);
const prefix = "/releases/diagram-catalog/";
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === prefix + "catalogo.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness);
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
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
await mkdir(args.out, { recursive: true });
let entries = [];
try {
  for (const theme of args.themes.split(",")) {
    const context = await browser.newContext({ viewport: { width: Number(args.width), height: 900 }, colorScheme: theme, locale: "pt-BR" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(origin + prefix + "catalogo.html");
    await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
    await page.waitForSelector("html[data-ready='1']");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode?.().catch(() => {}))));
    entries = await page.evaluate(() => window.catalogEntries);
    for (const { id } of entries) {
      await page.locator(`[data-catalog="${id}"] .aws-diagram`).screenshot({ path: path.join(args.out, `${id}-${theme}.png`) });
      await page.locator(`[data-catalog="${id}"] .aws-diagram-scroll`).screenshot({ path: path.join(args.out, `tela-${id}-${theme}.png`) });
    }
    // Folhas de contato: quatro telas por imagem, para a conferência visual de cada diagrama.
    const sheet = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
    for (let start = 0; start < entries.length; start += 4) {
      const group = entries.slice(start, start + 4);
      const images = await Promise.all(group.map(async ({ id, title }) => ({
        title, data: (await readFile(path.join(args.out, `tela-${id}-${theme}.png`))).toString("base64"),
      })));
      await sheet.setContent(`<body style="margin:0;font:14px system-ui;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;background:#888">${
        images.map(({ title, data }) => `<figure style="margin:0;background:#fff;padding:4px"><figcaption>${title}</figcaption><img style="max-width:100%" src="data:image/png;base64,${data}"></figure>`).join("")}</body>`);
      await sheet.screenshot({ path: path.join(args.out, `folha-${String(start / 4 + 1).padStart(2, "0")}-${theme}.png`), fullPage: true });
    }
    await sheet.close();
    if (errors.length) throw new Error(errors.join("\n"));
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
const rows = entries.map(({ id, slugs, title, type }) => `<tr><th scope="row">${title}<br><small>${type} · ${slugs.join(", ")}</small></th>
  ${args.themes.split(",").map((theme) => `<td><img src="${id}-${theme}.png" alt="${title} (${theme})" loading="lazy" width="520"></td>`).join("")}</tr>`).join("\n");
await writeFile(path.join(args.out, "catalogo.html"), `<!doctype html><meta charset="utf-8"><title>Catálogo de diagramas</title>
<style>body{font-family:system-ui;margin:16px}table{border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;vertical-align:top}th{text-align:left;max-width:220px}</style>
<table><thead><tr><th>Diagrama</th>${args.themes.split(",").map((theme) => `<th>${theme}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>\n`);
await writeFile(path.join(args.out, "catalogo.json"), JSON.stringify(entries, null, 2) + "\n");
console.log(`${entries.length} diagramas capturados em ${args.out}`);
