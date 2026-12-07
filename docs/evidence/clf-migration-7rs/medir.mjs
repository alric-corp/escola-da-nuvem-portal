// Capturas dos 7 Rs de migração (#93) no modo demonstração, num servidor estático local.
// Uso: node docs/evidence/clf-migration-7rs/medir.mjs --dist frontend/dist --out /tmp/clf-migration-7rs
// As capturas recortam o diagrama, os cenários (depois de uma tentativa) e o Comparador; a barra com a turma e a
// conta sintéticas fica de fora.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: { dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/clf-migration-7rs" } } });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/migracao/";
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
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 100 } });
  await sheet.setContent(`<body style="margin:0">${tiles.map((tile) => `<img style="display:block" src="data:image/png;base64,${tile}">`).join("")}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sheet.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 62 });
  await sheet.close();
}

// Texto que passa da borda do bloco e palavras partidas entre linhas (quebra forçada ou hifenização).
const textHealth = (selector) => (page) => page.evaluate((selector) => {
  const clipped = [], split = [];
  for (const box of document.querySelectorAll(selector)) {
    const limit = box.getBoundingClientRect();
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.parentElement.checkVisibility()) continue;
      // A quebra logo após um hífen da própria palavra ("levá-las", "Re-architect") é a quebra tipográfica normal.
      for (const match of node.data.matchAll(/[^\s-]+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
        if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) split.push(match[0]);
        if (rects.some((rect) => rect.right > limit.right + 1 || rect.left < limit.left - 1)) clipped.push(match[0]);
      }
    }
  }
  return { clipped, split };
}, selector);
const blocks = ".aws-caf-tile, .aws-caf-card, .aws-migration-pairs dl > div, .aws-decision, .aws-compare-option";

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
    const open = async (route, ready) => {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: route }));
      await page.locator(ready).first().waitFor();
      await font();
      await page.waitForLoadState("networkidle");
    };
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await open("clf-c02/fundamentos/estrategias-de-migracao", ".aws-concept[data-concept='strategies']");
    const metrics = await page.evaluate(() => ({
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
      horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
      groups: [...document.querySelectorAll(".aws-caf-group")].map((group) => {
        const tops = [...group.querySelectorAll(".aws-caf-tile")].map((tile) => Math.round(tile.getBoundingClientRect().top));
        return { group: group.dataset.group, tiles: tops.length, rows: new Set(tops).size };
      }),
      cards: document.querySelectorAll(".aws-caf-card").length,
      overflowingText: [...document.querySelectorAll(".aws-caf-tile span, .aws-caf-card h4, .aws-decision label, .aws-decision legend")]
        .filter((node) => node.scrollWidth > node.clientWidth + 1).length,
      feedbackBeforeAttempt: [...document.querySelectorAll(".aws-decision-feedback")].map((node) => node.textContent.trim()).join(""),
    }));
    metrics.diagramText = await textHealth(blocks)(page);
    await font();
    await captureRegion(page, browser, page.locator("section:has(> #aws-library-foundation-visual)").first(), path.join(args.out, `${variant.name}-diagrama.jpg`));
    // Uma tentativa errada no cenário 4 (Relocate) e uma certa no cenário 3 (Rehost), pelo teclado e pelo clique.
    const scenario = (n) => page.locator(".aws-decision").nth(n);
    await scenario(2).getByLabel("Rehost").check();
    await scenario(2).getByRole("button", { name: "Verificar resposta" }).click();
    await scenario(3).getByLabel("Rehost").focus();
    await page.keyboard.press("Space");
    await scenario(3).getByRole("button", { name: "Verificar resposta" }).focus();
    await page.keyboard.press("Enter");
    metrics.feedback = [await scenario(2).locator(".aws-decision-feedback").getAttribute("data-result"), await scenario(3).locator(".aws-decision-feedback").getAttribute("data-result")];
    metrics.horizontalScrollAfterFeedback = await overflow();
    metrics.practiceText = await textHealth(".aws-decision")(page);
    await font();
    await captureRegion(page, browser, page.locator("section:has(> #aws-library-foundation-practice)").first(), path.join(args.out, `${variant.name}-cenarios.jpg`));
    await open("clf-c02/comparador/estrategias-de-migracao", ".aws-compare-selector");
    metrics.comparatorOptions = await page.locator("[data-aws-compare-participant]").count();
    metrics.comparatorHorizontalScroll = await overflow();
    metrics.comparatorText = await textHealth(blocks)(page);
    await font();
    await captureRegion(page, browser, page.locator(".aws-compare-selector").first(), path.join(args.out, `${variant.name}-comparador.jpg`));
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
