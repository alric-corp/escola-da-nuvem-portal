// Capturas do fundamento AWS CAF (#86) no modo demonstração, num servidor estático local.
// Uso: node docs/evidence/clf-aws-caf/medir.mjs --dist frontend/dist --out /tmp/clf-aws-caf
// A captura recorta a seção "Veja o exemplo"; a barra com a turma e a conta sintéticas fica de fora.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: { dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/clf-aws-caf" } } });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/caf/";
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
const variants = [
  { name: "desktop-1440-claro", width: 1440, height: 1000, colorScheme: "light" },
  { name: "desktop-1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "celular-390-claro", width: 390, height: 844, colorScheme: "light" },
  { name: "celular-390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "celular-320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];

// Capturas altas passam do limite de superfície do Chromium: a região é capturada em blocos do tamanho da janela,
// sem os elementos fixos, e costurada numa imagem.
async function captureRegion(page, browser, element, file) {
  await element.scrollIntoViewIfNeeded();
  const box = await element.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height };
  });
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
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 600 } });
  await sheet.setContent(`<body style="margin:0">${tiles.map((tile) => `<img style="display:block" src="data:image/png;base64,${tile}">`).join("")}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sheet.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 62 });
  await sheet.close();
}

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
const results = [];
await mkdir(args.out, { recursive: true });
try {
  for (const variant of variants) {
    const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR", reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
    const zoom = variant.zoom ?? 1;
    const cdp = await context.newCDPSession(page);
    const font = async () => {
      await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
      await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * zoom);
    };
    await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: "clf-c02/fundamentos/aws-caf" }));
    await page.locator(".aws-concept[data-concept='perspectives']").waitFor();
    await font();
    await page.waitForLoadState("networkidle");
    const metrics = await page.evaluate(() => ({
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
      theme: document.documentElement.dataset.theme,
      horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
      groups: document.querySelectorAll(".aws-caf-group").length,
      tilesPerRow: (() => { const tops = [...document.querySelectorAll(".aws-caf-group:first-child .aws-caf-tile")].map((tile) => Math.round(tile.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; })(),
      cards: document.querySelectorAll(".aws-caf-card").length,
      examples: [...document.querySelectorAll(".aws-caf-card")].map((card) => card.querySelectorAll("ul li").length),
    }));
    await font();
    await captureRegion(page, browser, page.locator("section:has(> #aws-library-foundation-visual)").first(), path.join(args.out, `${variant.name}.jpg`));
    metrics.rootFontSizeAfterCapture = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    results.push({ name: variant.name, viewport: [variant.width, variant.height], colorScheme: variant.colorScheme, ...metrics, errors });
    await context.close();
    console.log(variant.name);
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
