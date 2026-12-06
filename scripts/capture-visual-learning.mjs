// Captura evidências visuais equivalentes da Biblioteca AWS com dados sintéticos (?demo=1).
// Uso: node scripts/capture-visual-learning.mjs --dist frontend/dist --out test-results/visual/depois [--only ec2,vpc] [--variants desktop-light]
// As mesmas rotas, viewports, temas e ampliações são usados antes e depois para que as capturas sejam comparáveis.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" },
  out: { type: "string", default: "test-results/visual" },
  only: { type: "string", default: "" },
  variants: { type: "string", default: "" },
  full: { type: "boolean", default: false },
} });

export const targets = [
  { name: "ficha-ec2", route: "clf-c02/ec2" },
  { name: "ficha-s3", route: "clf-c02/s3" },
  { name: "ficha-sqs", route: "clf-c02/sqs" },
  { name: "ficha-vpc", route: "clf-c02/vpc" },
  { name: "ficha-iam", route: "clf-c02/iam" },
  { name: "ficha-lambda", route: "clf-c02/lambda" },
  { name: "ficha-cloudwatch", route: "clf-c02/cloudwatch" },
  { name: "fundamento-responsabilidade", route: "clf-c02/fundamentos/responsabilidade-compartilhada" },
  { name: "fundamento-elasticidade", route: "clf-c02/fundamentos/elasticidade-e-resiliencia" },
  { name: "fundamento-modelos", route: "clf-c02/fundamentos/modelos-de-nuvem" },
  { name: "fundamento-armazenamento", route: "clf-c02/fundamentos/tipos-de-armazenamento" },
  { name: "comparador-armazenamento", route: "clf-c02/comparador/armazenamento-aws" },
  { name: "comparador-mensageria", route: "clf-c02/comparador/mensageria-e-eventos" },
];

// "Sistema" é a aparência padrão: o tema segue colorScheme. "escuro-explicito" escolhe Escuro com o sistema claro.
// 320 px equivale ao reflow de 400% em uma janela de 1280 px.
export const variants = {
  "desktop-light": { width: 1440, height: 1000, colorScheme: "light", zoom: 1 },
  "desktop-dark": { width: 1440, height: 1000, colorScheme: "dark", zoom: 1 },
  "desktop-escuro-explicito": { width: 1440, height: 1000, colorScheme: "light", zoom: 1, appearance: "dark" },
  "mobile-light": { width: 390, height: 844, colorScheme: "light", zoom: 1 },
  "mobile-dark": { width: 390, height: 844, colorScheme: "dark", zoom: 1 },
  "mobile-360-light": { width: 360, height: 800, colorScheme: "light", zoom: 1 },
  "mobile-320-light": { width: 320, height: 700, colorScheme: "light", zoom: 1 },
  "texto-200-320": { width: 320, height: 800, colorScheme: "light", zoom: 2 },
};

// Regiões comparáveis: o mesmo seletor é capturado antes e depois.
const regions = [
  ["cabecalho", ".aws-library-detail-heading"],
  ["arquitetura", "section:has(> #aws-library-architecture)"],
  ["diagrama", ".aws-diagram"],
  ["exemplo", ".aws-library-architecture"],
  ["visual-fundamento", "section:has(> #aws-library-foundation-visual)"],
  ["comparacao-visual", ".aws-compare-diagram, .aws-library-page .aws-diagram"],
  ["dobra", "body"],
  ["tabela-comparacao", ".aws-compare-dimension-view, section:has(> #aws-library-compare-table)"],
];

const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };

function serve(root, prefix) {
  return createServer(async (request, response) => {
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
}

// Medidas de densidade e hierarquia calculadas no próprio documento.
function measure() {
  const main = document.querySelector(".aws-library-page") || document.body;
  const visibleBorder = (style) => ["Top", "Right", "Bottom", "Left"]
    .filter((side) => parseFloat(style[`border${side}Width`]) > 0 && style[`border${side}Style`] !== "none").length;
  const boxes = [...main.querySelectorAll("*")].filter((element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return rect.width > 40 && rect.height > 24 && style.display !== "inline" && visibleBorder(style) >= 3;
  });
  const depth = (element) => {
    let level = 0;
    for (let node = element.parentElement; node && node !== main; node = node.parentElement) if (boxes.includes(node)) level++;
    return level;
  };
  const top = (selector) => {
    const element = document.querySelector(selector);
    return element ? Math.round(element.getBoundingClientRect().top + scrollY) : null;
  };
  return {
    scrollHeight: document.documentElement.scrollHeight,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    borderedBoxes: boxes.length,
    maxBoxNesting: boxes.reduce((max, element) => Math.max(max, depth(element)), 0),
    headings: main.querySelectorAll("h2, h3").length,
    h1Top: top("h1"),
    diagramTop: top(".aws-diagram"),
    exampleTop: top(".aws-library-architecture"),
    textLength: (document.querySelector("article, .aws-library-page")?.textContent || "").replace(/\s+/g, " ").trim().length,
    rootFontSize: getComputedStyle(document.documentElement).fontSize,
    h2: main.querySelectorAll("h2").length,
    details: main.querySelectorAll("details").length,
    whatIsTop: top("#aws-library-what-is") ?? top("#aws-library-foundation-explanation"),
    // Palavras visíveis na primeira dobra, dentro da área de conteúdo (sem a barra lateral).
    wordsInFold: (() => {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let words = 0;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || !node.textContent.trim() || getComputedStyle(parent).visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        if (rect.width && rect.height && rect.top >= 0 && rect.bottom <= innerHeight) words += node.textContent.trim().split(/\s+/).length;
      }
      return words;
    })(),
    diagramScale: (() => {
      const svg = [...document.querySelectorAll(".aws-diagram-canvas")].find((node) => node.getClientRects().length && node.closest(".aws-diagram"));
      return svg ? +(svg.getBoundingClientRect().width / svg.viewBox.baseVal.width).toFixed(3) : null;
    })(),
  };
}

// Capturas altas passam do limite de superfície do Chromium e saem uniformes (achado EVI-01 da auditoria).
// Cada região é capturada em blocos do tamanho da janela, sem elementos fixos, e costurada numa imagem.
async function captureElement(page, element, file, browser) {
  await element.scrollIntoViewIfNeeded();
  const box = await element.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height };
  });
  const viewport = page.viewportSize();
  if (box.height <= viewport.height) {
    await element.screenshot({ path: file });
    return;
  }
  const hidden = await page.evaluate(() => [...document.querySelectorAll("body *")]
    .filter((node) => ["fixed", "sticky"].includes(getComputedStyle(node).position))
    .map((node, index) => { node.dataset.captureHidden = String(index); node.style.visibility = "hidden"; return index; }));
  const tiles = [];
  // No fim da página a rolagem para antes do alvo: o bloco seguinte começa onde o anterior terminou.
  const bottom = box.y + box.height;
  for (let top = box.y; top < bottom - 0.5;) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    const offset = await page.evaluate(() => scrollY);
    const y = top - offset;
    const height = Math.min(bottom - top, viewport.height - y);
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
  await sheet.screenshot({ path: file, fullPage: true });
  await sheet.close();
  return hidden.length;
}

// Desvio padrão da luminância amostrada; abaixo de 2 a imagem não mostra a interface.
async function pixelSpread(browser, file) {
  const page = await browser.newPage();
  const data = (await readFile(file)).toString("base64");
  const spread = await page.evaluate(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let sum = 0, squares = 0, count = 0;
    for (let index = 0; index < pixels.length; index += 4 * 7) {
      const value = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
      sum += value; squares += value * value; count++;
    }
    const mean = sum / count;
    return Math.sqrt(Math.max(0, squares / count - mean * mean));
  }, `data:image/png;base64,${data}`);
  await page.close();
  return spread;
}

async function capture(browser, origin, prefix, target, variantName, out) {
  const variant = variants[variantName];
  const context = await browser.newContext({
    viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
  // O Chromium pode trocar o processo da página na navegação e perder a fonte ampliada: aplica antes e depois
  // da navegação e espera a fonte-raiz chegar ao tamanho pedido.
  const fontSizes = { fontSizes: { standard: 16 * variant.zoom, fixed: 13 * variant.zoom } };
  const cdp = variant.zoom !== 1 ? await context.newCDPSession(page) : null;
  if (cdp) {
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", fontSizes);
  }
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: target.route }));
  await page.locator("h1").first().waitFor();
  if (cdp) {
    await cdp.send("Page.setFontSizes", fontSizes);
    await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * variant.zoom);
  }
  await page.waitForLoadState("networkidle");
  if (variant.appearance) await page.selectOption("#appearance", variant.appearance);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  const folder = path.join(out, target.name);
  await mkdir(folder, { recursive: true });
  const shots = [];
  // Mede antes das capturas: a captura de página inteira restaura a fonte padrão do Chromium.
  const metrics = await page.evaluate(measure);
  const restoreFont = async () => {
    if (!cdp) return;
    await cdp.send("Page.setFontSizes", fontSizes);
    await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * variant.zoom);
  };
  // A captura de página inteira restaura a fonte padrão; com texto ampliado, valem a primeira tela e as regiões.
  if (args.full && variant.zoom === 1) {
    const file = path.join(folder, `${variantName}-pagina.jpg`);
    await page.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 70 });
    shots.push(file);
  }
  for (const [region, selector] of regions) {
    await restoreFont();
    if (region === "dobra") {
      const file = path.join(folder, `${variantName}-dobra.png`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: file });
      shots.push(file);
      continue;
    }
    const element = page.locator(selector).first();
    if (!await element.count() || !await element.isVisible()) continue;
    const file = path.join(folder, `${variantName}-${region}.png`);
    await captureElement(page, element, file, browser);
    const spread = await pixelSpread(browser, file);
    if (spread < 2) errors.push(`Captura uniforme: ${file} (desvio ${spread.toFixed(3)})`);
    shots.push(file);
  }
  await context.close();
  return { target: target.name, variant: variantName, metrics, errors, shots };
}

const root = path.resolve(args.dist);
const prefix = "/releases/visual-learning/";
const server = serve(root, prefix);
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
const only = new Set(args.only.split(",").filter(Boolean));
const chosen = args.variants ? args.variants.split(",") : Object.keys(variants);
const results = [];
try {
  for (const target of targets.filter(({ name }) => !only.size || only.has(name) || only.has(name.split("-").slice(1).join("-")))) {
    for (const variantName of chosen) results.push(await capture(browser, origin, prefix, target, variantName, args.out));
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
await mkdir(args.out, { recursive: true });
await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results.map(({ shots, ...rest }) => rest), null, 2) + "\n");
for (const { target, variant, metrics, errors } of results) {
  console.log(`${target} ${variant} altura=${metrics.scrollHeight} caixas=${metrics.borderedBoxes} aninhamento=${metrics.maxBoxNesting} overflow=${metrics.horizontalOverflow}${errors.length ? " ERROS=" + errors.join("|") : ""}`);
}
