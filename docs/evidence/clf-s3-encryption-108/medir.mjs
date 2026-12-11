// Evidências da #108 (criptografia do Amazon S3 em f:criptografia), no modo demonstração, num servidor estático local
// com dados fictícios (DEMO101). Captura trânsito × repouso, o painel de cada um dos cinco métodos, a comparação aberta
// e um cenário verificado, em seis combinações de largura, tema e tamanho de texto. Mede rolagem horizontal, palavras
// partidas e erros de página. Uso: node medir.mjs --dist <frontend/dist> --out <pasta> [--capture]
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/criptografia" },
  capture: { type: "boolean", default: false },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/criptografia/";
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
  { name: "1440-claro", width: 1440, height: 1000, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "390-claro", width: 390, height: 844, colorScheme: "light" },
  { name: "390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320-claro", width: 320, height: 844, colorScheme: "light" },
  { name: "320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];
const methods = ["client-side", "sse-s3", "sse-kms", "sse-c", "dsse-kms"];
const splitWords = (root) => {
  const split = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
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
  return split;
};
// Capturas altas passam do limite de superfície do Chromium e o screenshot de página inteira desfaz o tamanho de
// fonte do CDP: a faixa é capturada em blocos do tamanho da janela, sem os elementos fixos, e costurada numa imagem.
async function captureBox(page, browser, locator, file) {
  await locator.scrollIntoViewIfNeeded();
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
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: "clf-c02/fundamentos/criptografia" }));
  const explore = page.locator("section", { has: page.locator("#aws-library-foundation-explore") });
  await explore.waitFor();
  await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * (variant.zoom ?? 1));
  await page.waitForLoadState("networkidle");
  const record = { variante: variant.name, metodos: {} };
  if (args.capture) await captureBox(page, browser, explore.locator(".aws-crypto-layers"), path.join(args.out, `${variant.name}-transito-repouso.jpg`));
  for (const method of methods) {
    await explore.locator(`input[name=aws-crypto-method][value=${method}]`).check();
    const panel = explore.locator(`.aws-crypto-panel[data-method=${method}]`);
    const visible = await explore.locator(".aws-crypto-panel").evaluateAll((panels) => panels.filter((node) => node.checkVisibility()).map((node) => node.dataset.method));
    record.metodos[method] = {
      paineisVisiveis: visible,
      camadas: Number(await panel.locator(".aws-crypto-count").getAttribute("data-layers")),
      palavrasPartidas: await panel.evaluate(splitWords),
      rolagemHorizontal: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    };
    if (args.capture) await captureBox(page, browser, explore.locator(".aws-crypto-methods"), path.join(args.out, `${variant.name}-${method}.jpg`));
  }
  await explore.locator("details.aws-crypto-compare summary").click();
  record.comparacao = { linhas: await explore.locator("details.aws-crypto-compare tbody tr").count(), palavrasPartidas: await explore.locator("details.aws-crypto-compare").evaluate(splitWords) };
  if (args.capture) await captureBox(page, browser, explore.locator("details.aws-crypto-compare"), path.join(args.out, `${variant.name}-comparacao.jpg`));
  const scenario = page.locator(".aws-decision").nth(3);
  record.cenarioAntes = await scenario.locator(".aws-decision-feedback").textContent();
  await scenario.locator("input[value=dsse-kms]").check();
  await scenario.getByRole("button", { name: "Verificar resposta" }).click();
  record.cenarioDepois = await scenario.locator(".aws-decision-feedback").getAttribute("data-result");
  record.palavrasPartidasCenarios = await page.locator(".aws-decisions").evaluate(splitWords);
  if (args.capture) await captureBox(page, browser, scenario, path.join(args.out, `${variant.name}-cenario.jpg`));
  record.palavrasPartidasSecao = await explore.evaluate(splitWords);
  record.rolagemHorizontal = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  record.errosDePagina = errors;
  results.push(record);
  await context.close();
}
await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
await browser.close();
server.close();
const problems = results.flatMap((record) => [
  ...Object.entries(record.metodos).filter(([method, value]) => value.paineisVisiveis.join() !== method || value.palavrasPartidas.length || value.rolagemHorizontal > 0)
    .map(([method]) => `${record.variante} ${method}`),
  ...(record.rolagemHorizontal > 0 || record.errosDePagina.length || record.palavrasPartidasSecao.length || record.palavrasPartidasCenarios.length || record.comparacao.linhas !== 5
    || record.cenarioAntes !== "" || record.cenarioDepois !== "incorrect" ? [record.variante] : []),
]);
console.log(problems.length ? `Problemas: ${problems.join(", ")}` : `OK: ${results.length} variantes, 5 métodos cada, sem rolagem horizontal, palavras partidas ou erros.`);
process.exitCode = problems.length ? 1 : 0;
