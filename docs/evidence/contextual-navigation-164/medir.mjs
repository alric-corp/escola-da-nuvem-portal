// Evidências da #164 (navegação contextual da Biblioteca AWS), no modo demonstração, num servidor estático local com
// dados fictícios (DEMO101). Captura a janela visível (menu lateral ou barra inferior) nas cinco áreas da Biblioteca,
// para aluno e instrutor, em seis combinações de largura, tema e tamanho de texto. Mede rolagem horizontal, palavras
// partidas no menu, item ativo e erros de página. Uso: node medir.mjs --dist <frontend/dist> --out <pasta> --label antes|depois
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/navegacao-164" },
  label: { type: "string", default: "depois" },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png" };
const prefix = "/releases/navegacao/";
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
  { name: "768-claro", width: 768, height: 1024, colorScheme: "light" },
  { name: "390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320-claro", width: 320, height: 700, colorScheme: "light" },
  { name: "320-texto-200-escuro", width: 320, height: 700, colorScheme: "dark", zoom: 2 },
];
const areas = [
  ["servicos", "clf-c02/categorias"], ["fundamentos", "clf-c02/fundamentos"], ["comparador", "clf-c02/comparador"],
  ["flashcards", "clf-c02/flashcards"], ["desafios", "clf-c02/desafios"],
];
const capturedAreas = new Set(["fundamentos", "flashcards"]);
const roles = ["aluno", "instrutor"];
const measure = (selector) => {
  const nav = document.querySelector(selector);
  const split = [];
  const walker = document.createTreeWalker(nav, NodeFilter.SHOW_TEXT);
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
  const current = [...nav.querySelectorAll('[aria-current="page"]')].map((node) => node.getAttribute("aria-label") || node.textContent.trim().replace(/\s+/g, " "));
  return {
    overflow: document.documentElement.scrollWidth - innerWidth,
    navLabel: nav.getAttribute("aria-label") || document.getElementById(nav.querySelector("nav")?.getAttribute("aria-labelledby") ?? nav.getAttribute("aria-labelledby"))?.textContent,
    items: [...nav.querySelectorAll("a, button")].filter((node) => node.checkVisibility()).length,
    current, split,
  };
};

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const results = [];
await mkdir(args.out, { recursive: true });
for (const variant of variants) for (const role of roles) {
  const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (variant.zoom) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * variant.zoom, fixed: 13 * variant.zoom } });
  }
  await page.goto(origin + prefix + "?demo=1");
  await page.locator("main h1").first().waitFor();
  if (role === "instrutor") {
    await page.locator('[data-action="demo-role"]').click();
    await page.getByText("Ver como aluno").waitFor();
  }
  for (const [area, route] of areas) {
    await page.evaluate((path) => {
      const url = new URL(location.href);
      url.searchParams.set("biblioteca", path);
      history.pushState({}, "", url);
      dispatchEvent(new PopStateEvent("popstate"));
    }, route);
    await page.locator(".aws-library-page h1, .aws-library-page h2").first().waitFor();
    await page.waitForTimeout(300);
    await page.evaluate(() => scrollTo(0, 0));
    const metrics = await page.evaluate(measure, ".sidebar nav");
    results.push({ label: args.label, variant: variant.name, role, area, ...metrics, errors: [...errors] });
    if (capturedAreas.has(area)) await page.screenshot({ path: path.join(args.out, `${args.label}-${role}-${area}-${variant.name}.jpg`), type: "jpeg", quality: 70 });
    // Depois da #164: gaveta aberta no celular e menu principal restaurado pela seta de retorno.
    const toggle = page.locator("#library-menu-toggle");
    if (area === "comparador" && await toggle.isVisible()) {
      await toggle.click();
      await page.locator("#library-navigation[open]").waitFor();
      await page.screenshot({ path: path.join(args.out, `${args.label}-${role}-gaveta-${variant.name}.jpg`), type: "jpeg", quality: 70 });
      results.push({ label: args.label, variant: variant.name, role, area: "gaveta", ...await page.evaluate(measure, "#library-navigation"), errors: [...errors] });
      await page.keyboard.press("Escape");
    } else if (area === "comparador" && await page.locator(".sidebar [data-library-main-menu]").isVisible()) {
      await page.locator(".sidebar [data-library-main-menu]").click();
      await page.screenshot({ path: path.join(args.out, `${args.label}-${role}-menu-principal-${variant.name}.jpg`), type: "jpeg", quality: 70 });
    }
  }
  await context.close();
}
await browser.close();
server.close();
await writeFile(path.join(args.out, `medicoes-${args.label}.json`), JSON.stringify(results, null, 2) + "\n");
const bad = results.filter((row) => row.overflow > 0 || row.split.length || row.errors.length);
console.log(`${results.length} medições; ${bad.length} com rolagem horizontal, palavra partida ou erro.`);
for (const row of bad) console.log(row.variant, row.role, row.area, row.overflow, row.split.join(" "), row.errors.join(" | "));
