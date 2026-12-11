// Antes e depois do painel dos Flashcards (#115), no modo demonstração com dados fictícios (DEMO101), num servidor
// estático local. Mede, em seis combinações de largura, tema e texto: ações primárias visíveis, posição da ação de
// início na primeira dobra, rolagem horizontal, palavras partidas no painel e erros de página.
// Uso: node medir.mjs --dist <frontend/dist> --out <pasta> --label antes|depois [--capture]
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/flashcards-115" },
  label: { type: "string", default: "depois" }, capture: { type: "boolean", default: false },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/flashcards-115/";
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
  { name: "1440-claro", width: 1440, height: 900, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 900, colorScheme: "dark" },
  { name: "390-claro", width: 390, height: 844, colorScheme: "light" },
  { name: "390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320-claro", width: 320, height: 844, colorScheme: "light" },
  { name: "320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];
const splitWords = (roots) => roots.flatMap((root) => {
  const words = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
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
});
// Captura em blocos do tamanho da janela, sem elementos fixos: o screenshot de página inteira desfaz a fonte do CDP.
async function captureBox(page, browser, locator, file) {
  const viewport = page.viewportSize();
  await page.evaluate(() => {
    for (const node of document.querySelectorAll("body *")) {
      if (["fixed", "sticky"].includes(getComputedStyle(node).position)) { node.dataset.captureHidden = "1"; node.style.visibility = "hidden"; }
    }
  });
  const box = await locator.evaluate((node) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; });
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
  await page.evaluate(() => { for (const node of document.querySelectorAll("[data-capture-hidden]")) { node.style.visibility = ""; delete node.dataset.captureHidden; } });
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 100 } });
  await sheet.setContent(`<body style="margin:0">${tiles.map((tile) => `<img style="display:block" src="data:image/png;base64,${tile}">`).join("")}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sheet.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 60 });
  await sheet.close();
}

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
await mkdir(args.out, { recursive: true });
const results = [];
for (const variant of variants) {
  const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (variant.zoom) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * variant.zoom, fixed: 13 * variant.zoom } });
  }
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: "clf-c02/flashcards" }));
  await page.locator("#flashcard-setup").waitFor();
  await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * (variant.zoom ?? 1));
  await page.waitForLoadState("networkidle");
  const start = page.locator('[data-flashcard-action="start"]');
  const box = await start.boundingBox();
  const record = {
    variante: variant.name,
    acaoDeInicio: (await start.innerText()).trim(),
    acoesPrimariasVisiveis: await page.locator("main .button.primary:visible").count(),
    inicioNaPrimeiraDobra: Boolean(box && box.y + box.height <= variant.height),
    topoDaAcaoDeInicio: box && Math.round(box.y),
    contagem: (await page.locator("#flashcard-available").innerText()).trim(),
    composicao: await page.locator("#flashcard-kinds").count() ? (await page.locator("#flashcard-kinds").innerText()).trim() : null,
    alturaDaPagina: await page.evaluate(() => document.documentElement.scrollHeight),
    palavrasPartidasNoPainel: await page.locator("#flashcard-setup, .flashcards-next, .flashcards-metrics").evaluateAll(splitWords),
    palavrasPartidasNoTitulo: await page.locator(".flashcards-hero h1").evaluateAll(splitWords),
    rolagemHorizontal: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    errosDePagina: errors,
  };
  if (args.capture) await captureBox(page, browser, page.locator(".aws-library-page"), path.join(args.out, `${args.label}-${variant.name}.jpg`));
  results.push(record);
  await context.close();
}
await writeFile(path.join(args.out, `medicoes-${args.label}.json`), JSON.stringify(results, null, 2) + "\n");
await browser.close();
server.close();
console.log(results.map((r) => `${r.variante}: ${r.acaoDeInicio} · primárias ${r.acoesPrimariasVisiveis} · topo ${r.topoDaAcaoDeInicio} · altura ${r.alturaDaPagina} · partidas ${r.palavrasPartidasNoPainel.length} (+${r.palavrasPartidasNoTitulo.length} título) · rolagem ${r.rolagemHorizontal} · erros ${r.errosDePagina.length}`).join("\n"));
