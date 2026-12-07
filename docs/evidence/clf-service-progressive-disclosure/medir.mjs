// Antes e depois da V5 (#99) nas fichas de serviço, no modo demonstração, num servidor estático local.
// Uso: node docs/evidence/clf-service-progressive-disclosure/medir.mjs --dist <frontend/dist> --out <pasta> --label depois [--capture]
// "Depois da Analogia" vai do fim da seção Analogia ao fim do último bloco visível da página, no estado inicial
// (nada aberto), depois que os conteúdos carregados sob demanda (fundamentos, comparações, Flashcards, simulados e
// progresso) chegaram. Blocos são os irmãos de primeiro nível com altura nesse trecho; links e controles são os
// visíveis (o conteúdo de um bloco recolhido não conta). A barra com a turma e a conta sintéticas fica fora das capturas.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/v5" },
  label: { type: "string", default: "depois" }, capture: { type: "boolean", default: false },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/v5/";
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
const services = ["ec2", "vpc", "lambda"];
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
    for (const slug of services) {
      await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: `clf-c02/${slug}` }));
      await page.locator("#aws-library-analogy").waitFor();
      await page.waitForFunction(() => ["[data-learning-ref]", "[data-flashcard-ref]", "[data-aws-fundamentals-ref]", "[data-study-content]"]
        .every((selector) => document.querySelector(`.aws-library-page ${selector}`)?.children.length));
      await page.waitForLoadState("networkidle");
      await font();
      await page.waitForTimeout(200);
      const metrics = await page.evaluate(() => {
        const visible = (node) => node.checkVisibility() && node.getBoundingClientRect().height > 0;
        const analogy = document.getElementById("aws-library-analogy").closest("section").getBoundingClientRect();
        const start = analogy.bottom + scrollY;
        const all = [...document.querySelectorAll(".aws-library-page *")].filter(visible);
        const after = all.filter((node) => node.getBoundingClientRect().top + scrollY >= start - 1);
        const end = Math.max(...after.map((node) => node.getBoundingClientRect().bottom + scrollY));
        // Blocos de primeiro nível: irmãos seguintes da Analogia dentro do corpo da ficha e os blocos depois do artigo.
        const body = document.querySelector(".aws-library-editorial-body");
        const analogySection = document.getElementById("aws-library-analogy").closest("section");
        const siblings = [...body.children].slice([...body.children].indexOf(analogySection) + 1);
        const article = document.querySelector(".aws-library-service-detail");
        const outside = [...article.parentElement.children].slice([...article.parentElement.children].indexOf(article) + 1);
        const blocks = [...siblings, ...outside].flatMap((node) => getComputedStyle(node).display === "contents" ? [...node.children] : [node])
          .filter(visible).length;
        const links = after.filter((node) => node.matches("a[href]")).length;
        const controls = after.filter((node) => node.matches("a[href], button, summary, input, select, textarea")).length;
        // Palavras partidas entre linhas e texto além da borda da página, no trecho depois da Analogia.
        const split = [];
        const walker = document.createTreeWalker(document.querySelector(".aws-library-page"), NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.parentElement.checkVisibility()) continue;
          for (const match of node.data.matchAll(/[^\s-]+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
            if (!rects.length || rects[0].top + scrollY < start - 1) continue;
            if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) split.push(match[0]);
          }
        }
        return {
          rootFontSize: getComputedStyle(document.documentElement).fontSize,
          horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
          postAnalogyHeight: Math.round(end - start), blocks, links, controls, split,
          box: { x: document.querySelector(".aws-library-page").getBoundingClientRect().left, y: start, width: document.querySelector(".aws-library-page").getBoundingClientRect().width, height: end - start },
        };
      });
      // Capturas: três larguras representativas por ficha; no depois, também o estado com tudo aberto.
      if (args.capture && ["1440-claro", "390-escuro", "320-texto-200-escuro"].includes(variant.name)) {
        await captureBox(page, browser, { ...metrics.box, y: metrics.box.y - 8, height: metrics.box.height + 16 }, path.join(args.out, `${args.label}-${slug}-${variant.name}.jpg`));
        await font();
        if (args.label === "depois" && slug === "ec2" && variant.name !== "390-escuro") {
          await page.evaluate(() => { for (const node of document.querySelectorAll(".aws-service-disclosure, .aws-practice-exams")) node.open = true; });
          const open = await page.evaluate(() => {
            const start = document.getElementById("aws-library-analogy").closest("section").getBoundingClientRect().bottom + scrollY;
            const end = document.querySelector(".aws-service-continue").getBoundingClientRect().bottom + scrollY;
            const page = document.querySelector(".aws-library-page").getBoundingClientRect();
            return { x: page.left, y: start, width: page.width, height: end - start };
          });
          metrics.expandedHeight = Math.round(open.height);
          await captureBox(page, browser, { ...open, y: open.y - 8, height: open.height + 16 }, path.join(args.out, `${args.label}-${slug}-${variant.name}-aberto.jpg`));
          await font();
        }
      }
      delete metrics.box;
      results.push({ label: args.label, service: slug, variant: variant.name, viewport: [variant.width, variant.height], colorScheme: variant.colorScheme, ...metrics, errors: [...errors] });
      errors.length = 0;
    }
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
await writeFile(path.join(args.out, `medicoes-${args.label}.json`), JSON.stringify(results, null, 2) + "\n");
for (const row of results) console.log([row.service, row.variant, row.postAnalogyHeight, row.blocks, row.links, row.controls, row.horizontalScroll, row.split.length, row.errors.length].join("\t"));
