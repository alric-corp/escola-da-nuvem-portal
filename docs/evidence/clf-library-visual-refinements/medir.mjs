// Medições e capturas do refinamento do catálogo (#77) e da descrição no ampliado (#67), no modo demonstração.
// Uso, a partir de um checkout compilado (npm ci && npm run build):
//   node docs/evidence/clf-library-visual-refinements/medir.mjs --dist frontend/dist --out /tmp/refinamentos/depois
// Para a base, aponte --dist para o frontend/dist de um checkout da main. As mesmas rotas, larguras, temas e
// tamanhos de texto valem antes e depois. As capturas recortam a área da Biblioteca: a barra superior, com a
// turma e a conta sintéticas, fica de fora, e o código de turma da demonstração é trocado por DEMO101.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" },
  out: { type: "string", default: "test-results/refinamentos" },
  images: { type: "boolean", default: true },
} });

const widths = [2560, 1920, 1440, 1280, 1024, 768, 430, 390, 360, 320];
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/refinamentos/";
const root = path.resolve(args.dist);
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    let body = await readFile(file);
    if (path.basename(file) === "demo.js") body = body.toString().replaceAll("BRSA0267", "DEMO101");
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});

// Medidas da entrada do catálogo, calculadas no próprio documento.
function catalogMetrics() {
  const list = document.querySelector(".aws-discovery-categories");
  const elements = [...list.querySelectorAll(".aws-library-category-card")];
  const cards = elements.map((card) => card.getBoundingClientRect());
  const security = elements.findIndex((card) => card.getAttribute("data-aws-library-path").endsWith("/security"));
  const regular = cards.filter((_, index) => index !== security);
  const words = new Range();
  const broken = elements.flatMap((card) => {
    const node = card.querySelector("strong").firstChild;
    return [...node.textContent.matchAll(/\p{L}[\p{L}\p{M}]+/gu)].flatMap((token) => {
      words.setStart(node, token.index);
      words.setEnd(node, token.index + token[0].length);
      return new Set([...words.getClientRects()].map((line) => Math.round(line.top))).size > 1 ? [token[0]] : [];
    });
  });
  let overlaps = 0;
  for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
    const [a, b] = [cards[i], cards[j]];
    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps++;
  }
  const iconSizes = (nodes) => [...new Set(nodes.map((img) => `${Math.round(img.getBoundingClientRect().width)}`))].join(",");
  const start = document.querySelector("#aws-discovery-start:not([hidden]) .aws-discovery-start");
  const securityCard = cards[security];
  return {
    viewport: innerWidth,
    rootFontSize: getComputedStyle(document.documentElement).fontSize,
    theme: document.documentElement.dataset.theme,
    catalogWidth: document.querySelector("#aws-library-discovery").clientWidth,
    gridWidth: list.clientWidth,
    columns: getComputedStyle(list).gridTemplateColumns.split(/\s+/u).length,
    cardWidth: [Math.round(Math.min(...regular.map((card) => card.width))), Math.round(Math.max(...regular.map((card) => card.width)))],
    cardHeight: Math.round(regular.reduce((sum, card) => sum + card.height, 0) / regular.length),
    layout: getComputedStyle(elements[0]).gridTemplateColumns.split(/\s+/u).length === 3 ? "horizontal" : "empilhado",
    categoryIcons: iconSizes(elements.filter((_, index) => index !== security).map((card) => card.querySelector("img"))),
    securityIcon: iconSizes([elements[security].querySelector("img")]),
    securityFullWidth: Math.abs(securityCard.width - list.clientWidth) <= 1,
    securityLast: regular.every((card) => card.bottom <= securityCard.top + 0.5),
    startAboveGrid: Boolean(start) && start.getBoundingClientRect().bottom <= list.getBoundingClientRect().top,
    startHeight: start ? Math.round(start.getBoundingClientRect().height) : null,
    brokenWords: broken,
    overlaps,
    horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
    catalogHeight: Math.round(document.querySelector("#aws-library-discovery").getBoundingClientRect().height),
    pageHeight: document.documentElement.scrollHeight,
  };
}

// Linhas de resultado: ícone, título acima do resumo e marcações, e o link pelo título.
function rowMetrics() {
  const rows = [...document.querySelectorAll("#aws-library-results li")].filter((row) => row.getClientRects().length);
  const sample = rows.map((row) => {
    const link = row.querySelector("a[data-aws-discovery-ref]");
    const summary = row.querySelector("p");
    const icon = row.querySelector(".aws-icon-tile img");
    return {
      kind: link.dataset.awsDiscoveryRef[0],
      icon: icon ? Math.round(icon.getBoundingClientRect().width) : null,
      title: parseFloat(getComputedStyle(link).fontSize),
      summary: summary ? parseFloat(getComputedStyle(summary).fontSize) : null,
      linkName: link.getAttribute("aria-label") ?? link.textContent.replace(/\s+/g, " ").trim(),
      summaryInLink: Boolean(summary && link.contains(summary)),
    };
  });
  const by = (kind) => sample.filter((row) => row.kind === kind);
  const summarize = (items) => items.length ? {
    rows: items.length,
    icon: [...new Set(items.map(({ icon }) => icon))].join(","),
    titleOverSummary: items.every(({ title, summary }) => summary === null || title > summary),
    title: [...new Set(items.map(({ title }) => title))].join(","),
    summary: [...new Set(items.map(({ summary }) => summary))].join(","),
    summaryReadAsText: items.every(({ summaryInLink }) => !summaryInLink),
  } : null;
  return { services: summarize(by("s")), foundations: summarize(by("f")), comparisons: summarize(by("c")),
    horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1 };
}

const variants = [
  ...widths.map((width) => ({ name: `catalogo-${width}`, width, height: 1000, colorScheme: "light" })),
  { name: "catalogo-1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "catalogo-390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "catalogo-1440-escuro-explicito", width: 1440, height: 1000, colorScheme: "light", appearance: "dark" },
  { name: "catalogo-1440-texto-200", width: 1440, height: 1000, colorScheme: "light", zoom: 2 },
  { name: "catalogo-320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
  { name: "catalogo-320-texto-200-areas-abertas", width: 320, height: 844, colorScheme: "dark", zoom: 2, areas: true },
  { name: "catalogo-1440-foco-teclado", width: 1440, height: 1000, colorScheme: "light", focus: "category" },
  { name: "catalogo-390-foco-teclado", width: 390, height: 844, colorScheme: "dark", focus: "category" },
  { name: "busca-1440", width: 1440, height: 1000, colorScheme: "light", search: "armazenamento" },
  { name: "busca-390-foco-teclado", width: 390, height: 844, colorScheme: "light", search: "armazenamento", focus: "row" },
  { name: "categoria-armazenamento-390", width: 390, height: 844, colorScheme: "light", route: "clf-c02/categorias/storage" },
  { name: "servicos-a-z-1440", width: 1440, height: 1000, colorScheme: "light", route: "clf-c02/servicos-a-z" },
  { name: "ficha-ec2-390", width: 390, height: 844, colorScheme: "light", route: "clf-c02/ec2", header: true },
  { name: "ficha-ec2-1440", width: 1440, height: 1000, colorScheme: "light", route: "clf-c02/ec2", header: true },
  { name: "ampliado-vpc-1440", width: 1440, height: 900, colorScheme: "light", route: "clf-c02/vpc", dialog: "vpc" },
  { name: "ampliado-ec2-320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2, route: "clf-c02/ec2", dialog: "ec2" },
];

async function tabTo(page, locator) {
  for (let i = 0; i < 120; i++) {
    if (await locator.evaluate((node) => node === document.activeElement)) return true;
    await page.keyboard.press("Tab");
  }
  return false;
}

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

async function measure(browser, origin, variant, out) {
  const context = await browser.newContext({
    viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
  const zoom = variant.zoom ?? 1;
  const cdp = zoom !== 1 ? await context.newCDPSession(page) : null;
  const font = async () => {
    if (!cdp) return;
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
    await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * zoom);
  };
  if (cdp) await cdp.send("Page.enable");
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: variant.route ?? "clf-c02" }));
  await page.locator("h1").first().waitFor();
  await font();
  await page.waitForLoadState("networkidle");
  if (variant.appearance) await page.selectOption("#appearance", variant.appearance);
  // As imagens das grades usam carregamento sob demanda: todas são carregadas antes das capturas.
  await page.evaluate(() => Promise.all([...document.images].map((image) => {
    image.loading = "eager";
    return image.complete ? null : new Promise((resolve) => { image.onload = image.onerror = resolve; });
  })));
  await page.evaluate(() => document.fonts.ready);
  if (variant.search) {
    await page.getByRole("searchbox", { name: "Buscar na Biblioteca" }).fill(variant.search);
    await page.locator("#aws-library-results h3").first().waitFor();
  }
  if (variant.areas) {
    const areas = page.locator(".aws-library-study-nav details summary");
    if (await areas.isVisible()) await areas.click();
  }
  const result = { name: variant.name, viewport: [variant.width, variant.height], colorScheme: variant.colorScheme,
    appearance: variant.appearance ?? "Sistema", rootFontSize: null, errors };
  let focused = null;
  if (variant.focus) {
    const target = variant.focus === "category"
      ? page.locator(".aws-library-category-card").first()
      : page.locator("#aws-library-results a[data-aws-discovery-ref^='f:']").first();
    await page.getByRole("searchbox", { name: "Buscar na Biblioteca" }).focus();
    result.focusReached = await tabTo(page, target);
    focused = target;
    result.focusRing = await target.evaluate((node) => {
      const own = getComputedStyle(node);
      const after = getComputedStyle(node, "::after");
      const style = own.outlineStyle !== "none" ? own : after;
      const nav = document.querySelector(".sidebar nav");
      const visibleBottom = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
      const box = node.getBoundingClientRect();
      return { visible: node.matches(":focus-visible") && style.outlineStyle === "solid", width: style.outlineWidth,
        unobscured: box.top >= 0 && box.bottom <= visibleBottom };
    });
  }
  await font();
  result.rootFontSize = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  if (await page.locator(".aws-discovery-categories").count()) result.catalog = await page.evaluate(catalogMetrics);
  if (variant.search || variant.route?.includes("categorias/") || variant.route?.includes("servicos-a-z")) result.rows = await page.evaluate(rowMetrics);
  if (variant.header) {
    result.header = await page.locator(".aws-library-detail-heading").evaluate((node) => {
      const icon = node.querySelector(".aws-icon-tile img").getBoundingClientRect();
      const title = node.querySelector("h1").getBoundingClientRect();
      return { icon: Math.round(icon.width), sideBySide: icon.right <= title.left && icon.top < title.bottom,
        whatIsTop: Math.round(document.querySelector("#aws-library-what-is").getBoundingClientRect().top + scrollY) };
    });
  }
  let capture = page.locator(variant.route?.startsWith("clf-c02/ec2") && variant.header ? ".aws-library-detail-heading" : ".aws-library-page");
  if (variant.dialog) {
    const figure = page.locator(`[data-aws-diagram-service=${variant.dialog}] .aws-diagram`);
    const expand = figure.getByRole("button", { name: /^Ampliar diagrama/ });
    await expand.focus();
    await page.keyboard.press("Enter");
    const dialog = figure.locator("dialog");
    await dialog.waitFor();
    const summary = dialog.getByText("Descrição do diagrama", { exact: true });
    const inside = await summary.count();
    if (inside) {
      await summary.click();
      await dialog.locator(".aws-diagram-description li").first().waitFor();
    }
    result.dialog = {
      descriptionInside: inside === 1,
      descriptions: await figure.locator(".aws-diagram-description").count(),
      ariaSnapshot: (await page.getByRole("dialog").ariaSnapshot()).split("\n").length,
      horizontalScroll: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
    };
    if (inside) await dialog.locator(".aws-diagram-description").evaluate((node) => node.scrollIntoView({ block: "start" }));
    capture = dialog;
  }
  if (args.images) {
    await font();
    await mkdir(out, { recursive: true });
    const file = path.join(out, `${variant.name}.jpg`);
    // O diálogo modal fica fixo na janela: a captura é a do próprio diálogo, já rolado até a descrição.
    if (variant.dialog) await capture.screenshot({ path: file, type: "jpeg", quality: 62 });
    // Com foco pelo teclado, a captura mostra o item focado e o contorno, com uma margem em volta.
    else if (focused) {
      const box = await focused.evaluate((node) => {
        const area = (node.closest(".aws-discovery-row") ?? node).getBoundingClientRect();
        return { x: Math.max(0, area.left - 24), y: Math.max(0, area.top - 24), right: Math.min(innerWidth, area.right + 24), bottom: Math.min(innerHeight, area.bottom + 24) };
      });
      await page.screenshot({ path: file, type: "jpeg", quality: 62, clip: { x: box.x, y: box.y, width: box.right - box.x, height: box.bottom - box.y } });
    } else await captureRegion(page, browser, capture.first(), file);
    result.rootFontSizeAfterCapture = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  }
  await context.close();
  return result;
}

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const variant of variants) {
    results.push(await measure(browser, origin, variant, args.out));
    console.log(variant.name);
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
await mkdir(args.out, { recursive: true });
await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
