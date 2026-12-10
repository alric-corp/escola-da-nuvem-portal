// Antes e depois do refinamento da #103 (título "Marca + sigla (expansão)", decisão do Owner de 10/12), no modo
// demonstração, num servidor estático local. Derivado do script do #104: mede o cabeçalho das fichas, as linhas das
// listagens, A–Z, os resultados da busca e os cartões do comparador em seis combinações de largura, tema e texto. Uso: node medir.mjs --dist <frontend/dist> --out <pasta> --label antes|depois [--capture]
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/nomes" },
  label: { type: "string", default: "depois" }, capture: { type: "boolean", default: false },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/nomes/";
const firstFold = "#aws-library-what-is";
const root = path.resolve(args.dist);
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  try {
    let body = await readFile(file);
    if (path.basename(file) === "demo.js") body = body.toString().replaceAll("BRSA0267", "DEMO101");
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});
// Fichas com sigla (EC2, S3, RDS, VPC, IAM, KMS, ACM) e sem sigla (Lambda); listagens de categoria e A–Z; buscas por
// sigla e por extenso; cartões do comparador.
const scenarios = [
  ...["ec2", "s3", "rds", "vpc", "iam", "kms", "acm", "lambda"].map((slug) => ({ id: `ficha-${slug}`, route: `clf-c02/${slug}`, region: ".aws-library-detail-heading" })),
  { id: "servicos-a-z", route: "clf-c02/servicos-a-z", region: ".aws-discovery-list", rows: 24 },
  { id: "comparador-computacao", route: "clf-c02/comparador/computacao-elastica", region: ".aws-compare-participants", rows: 3, cards: true },
  { id: "categoria-computacao", route: "clf-c02/categorias/compute", region: ".aws-discovery-list", rows: 5 },
  { id: "categoria-seguranca", route: "clf-c02/categorias/security", region: ".aws-discovery-list", rows: 99 },
  ...[["busca-ec2", "EC2"], ["busca-elastic-compute-cloud", "Elastic Compute Cloud"], ["busca-rds", "RDS"],
    ["busca-relational-database-service", "Relational Database Service"], ["busca-identity-and-access-management", "Identity and Access Management"],
    ["busca-lambda", "Lambda"]].map(([id, query]) => ({ id, route: "clf-c02/categorias", query, region: ".aws-discovery-list", rows: 3 })),
];
const variants = [
  { name: "1440-claro", width: 1440, height: 1000, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "390-claro", width: 390, height: 844, colorScheme: "light" },
  { name: "390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320-claro", width: 320, height: 844, colorScheme: "light" },
  { name: "320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];
// Capturas altas passam do limite de superfície do Chromium: a faixa é capturada em blocos do tamanho da janela,
// sem os elementos fixos, e costurada numa imagem.
async function captureBox(page, browser, box, file) {
  const viewport = page.viewportSize();
  await page.evaluate(() => {
    for (const node of document.querySelectorAll("body *")) {
      if (["fixed", "sticky"].includes(getComputedStyle(node).position) && !node.closest("dialog")) {
        node.dataset.captureHidden = "1";
        node.style.visibility = "hidden";
      }
    }
  });
  const tiles = [];
  for (let top = box.y; top < box.y + box.height - 0.5;) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    const offset = await page.evaluate(() => scrollY);
    const y = top - offset;
    const height = Math.min(box.y + box.height - top, viewport.height - y);
    if (height < 1) break;
    tiles.push((await page.screenshot({ clip: { x: box.x, y, width: box.width, height } })).toString("base64"));
    top += height;
  }
  await page.evaluate(() => {
    for (const node of document.querySelectorAll("[data-capture-hidden]")) { node.style.visibility = ""; delete node.dataset.captureHidden; }
  });
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 100 } });
  await sheet.setContent(`<body style="margin:0">${tiles.map((tile) => `<img style="display:block" src="data:image/png;base64,${tile}">`).join("")}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sheet.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 60 });
  await sheet.close();
}

const captured = new Set(["1440-claro", "390-escuro", "320-texto-200-escuro"]);

await mkdir(args.out, { recursive: true });
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const results = [];
try {
  for (const variant of variants) {
    const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR", reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
    const zoom = variant.zoom ?? 1;
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
    for (const scenario of scenarios) {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: scenario.route }));
      await page.locator("h1").waitFor();
      if (!scenario.rows) await page.locator(".aws-library-editorial:not([hidden])").waitFor();
      await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * zoom);
      if (scenario.query) {
        await page.getByRole("searchbox", { name: "Buscar na Biblioteca" }).fill(scenario.query);
        await page.waitForTimeout(500);
      }
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(({ region, rows, cards, firstFold }) => {
        const container = document.querySelector(region);
        const items = rows ? [...container.querySelectorAll(":scope > li")].slice(0, rows) : [container];
        const top = items[0].getBoundingClientRect().top + scrollY;
        const bottom = items.at(-1).getBoundingClientRect().bottom + scrollY;
        // Palavras partidas entre linhas na região medida; a quebra logo depois de um hífen da própria palavra não conta.
        const split = [];
        for (const item of items) {
          const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.parentElement.checkVisibility()) continue;
            for (const match of node.data.matchAll(/[^\s-]+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
              if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) split.push(match[0]);
            }
          }
        }
        const left = container.getBoundingClientRect().left, right = container.getBoundingClientRect().right;
        const clipped = items.flatMap((item) => [...item.querySelectorAll("*")]).filter((node) => {
          const box = node.getBoundingClientRect();
          return node.checkVisibility() && box.width > 0 && (box.left < left - 1 || box.right > right + 1);
        }).length;
        const lines = (node) => new Set([...node.getClientRects()].map((rect) => Math.round(rect.top))).size;
        const titles = rows ? items.map((item) => {
          const link = item.querySelector(cards ? "h3" : ".aws-discovery-row-link");
          return { link: link.textContent.replace(/\s+/g, " ").trim(), expansionLang: link.querySelector("[lang]")?.lang ?? null,
            fullName: item.querySelector(".aws-discovery-row-full-name")?.textContent ?? null,
            titleLines: lines(link.querySelector("a, span:last-child") ?? link), height: Math.round(item.getBoundingClientRect().height) };
        }) : null;
        const fold = document.querySelector(firstFold);
        const heading = rows ? null : { h1: container.querySelector("h1").textContent, h1Lines: Math.round(container.querySelector("h1").getBoundingClientRect().height /
            parseFloat(getComputedStyle(container.querySelector("h1")).lineHeight)),
          fullName: container.querySelector(".aws-library-service-full-name")?.textContent ?? null,
          whatIsTop: fold ? Math.round(fold.getBoundingClientRect().top + scrollY) : null };
        return {
          rootFontSize: getComputedStyle(document.documentElement).fontSize,
          horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
          height: Math.round(bottom - top), split, clipped, titles, heading,
          box: { x: container.getBoundingClientRect().left, y: top, width: container.getBoundingClientRect().width, height: bottom - top },
        };
      }, { ...scenario, firstFold });
      if (args.capture && captured.has(variant.name)) {
        const pad = 8;
        await captureBox(page, browser, { x: Math.max(0, metrics.box.x - pad), y: Math.max(0, metrics.box.y - pad), width: Math.min(variant.width, metrics.box.width + 2 * pad), height: metrics.box.height + 2 * pad },
          path.join(args.out, `${args.label}-${scenario.id}-${variant.name}.jpg`));
      }
      delete metrics.box;
      results.push({ label: args.label, scenario: scenario.id, variant: variant.name, viewport: [variant.width, variant.height], colorScheme: variant.colorScheme, query: scenario.query ?? null, ...metrics, errors: [...errors] });
      errors.length = 0;
    }
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
await writeFile(path.join(args.out, `medicoes-${args.label}.json`), JSON.stringify(results, null, 2) + "\n");
for (const row of results) console.log([row.scenario, row.variant, row.height, row.horizontalScroll, row.split.length, row.clipped, row.errors.length,
  row.heading ? `${row.heading.h1} | ${row.heading.fullName} | linhas ${row.heading.h1Lines} | O que é ${row.heading.whatIsTop}` :
    row.titles.map((t) => t.link + (t.fullName ? ` / ${t.fullName}` : "")).join(" ; ")].join("\t"));
