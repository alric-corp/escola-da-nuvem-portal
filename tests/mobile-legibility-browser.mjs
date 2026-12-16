// #65 (Batch 04 · D6): legibilidade da Biblioteca em tela estreita com texto ampliado (320 e 390 px a 200%).
// O bloco "Legibilidade em tela estreita com texto ampliado" (styles.css) só vale com largura útil de até 14 rem. Esta suíte
// confere que ele devolve largura sem reduzir o texto corrido, que nenhuma rota ganha rolagem horizontal e que as palavras
// ainda partidas são exatamente as listadas em RESIDUAL. A lista só pode diminuir: quem eliminar um caso remove a entrada.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/legibilidade-mobile/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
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
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function open(t, { width, height = 800, colorScheme = "light", hasTouch = false, text = 1 }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch, locale: "pt-BR" });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.fallback();
    external.push(url.href);
    return route.abort();
  });
  if (text !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * text), fixed: Math.round(13 * text) } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  return page;
}

async function visit(page, route) {
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: route }));
  await page.locator(".aws-library-page h1").first().waitFor();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

// Mesma regra das suítes da Biblioteca: uma palavra só pode mudar de linha logo depois de um hífen, visível ou opcional
// (U+00AD). A linha de cada caractere vem do último retângulo dele, porque o Chromium atribui o hífen desenhado ao seguinte.
const brokenWords = (page) => page.locator("main").evaluate((main) => {
  const broken = [];
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (!text.parentElement?.checkVisibility()) continue;
    for (const match of text.data.matchAll(/[^\s]+/g)) {
      let previousTop = null;
      let afterHyphen = false;
      for (let index = 0; index < match[0].length; index += 1) {
        const char = match[0][index];
        if (char === "-" || char === "­") { afterHyphen = true; continue; }
        const range = document.createRange();
        range.setStart(text, match.index + index);
        range.setEnd(text, match.index + index + 1);
        const rect = [...range.getClientRects()].filter((item) => item.width > 0).at(-1);
        if (!rect) continue;
        const top = Math.round(rect.top);
        if (previousTop !== null && top !== previousTop && !afterHyphen) {
          broken.push(text.parentElement.closest("h1, h2, h3") ? `${text.parentElement.closest("h1, h2, h3").tagName.toLowerCase()}:${match[0]}` : match[0]);
          break;
        }
        previousTop = top;
        afterHyphen = false;
      }
    }
  }
  return broken.sort();
});

// Rotas representativas: capa, catálogo, Fundamentos com painéis, notas e fluxos, fichas com diagrama e animação,
// Comparador e categoria. Cada valor lista as palavras que ainda partem a 320 px com texto a 200%. Os títulos listados
// têm 13 letras ou mais em 36 px ou mais e só caberiam com o título abaixo do degrau de seção. "Armazenamento" sem
// prefixo é o botão do contexto de Desafios na ficha (aws-challenges.css), que fica para depois da conciliação com o #258.
const RESIDUAL = {
  "certificacoes": [],
  "clf-c02": [],
  "clf-c02/fundamentos": ["h3:Responsabilidade", "h3:armazenamento", "h3:desacoplamento", "h3:dimensionamento", "h3:provisionamento"],
  "clf-c02/percurso-inicial/fundamentos/beneficios-da-nuvem": [],
  "clf-c02/percurso-inicial/fundamentos/responsabilidade-compartilhada": ["h1:Responsabilidade"],
  "clf-c02/percurso-inicial/s3": [],
  "clf-c02/percurso-inicial/ec2": [],
  "clf-c02/fundamentos/tipos-de-armazenamento": ["Armazenamento"],
  "clf-c02/comparador": ["h2:recomendadas", "h3:armazenamento"],
  "clf-c02/comparador/cloudwatch-cloudtrail-config-x-ray": [],
  "clf-c02/categorias/storage": ["h1:Armazenamento"],
};

test("320 px a 200%: sem rolagem horizontal e só com as palavras partidas listadas", async (t) => {
  const page = await open(t, { width: 320, hasTouch: true, text: 2 });
  assert.equal(await page.evaluate(() => matchMedia("(max-width: 14rem)").matches), true);
  const found = {};
  for (const route of Object.keys(RESIDUAL)) {
    await visit(page, route);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, route);
    found[route] = await brokenWords(page);
  }
  assert.deepEqual(found, RESIDUAL);
});

test("320 px a 200%: o texto corrido continua no dobro e os títulos continuam maiores que ele", async (t) => {
  const sizes = async (text) => {
    const page = await open(t, { width: 320, text });
    await visit(page, "clf-c02/percurso-inicial/fundamentos/beneficios-da-nuvem");
    const detail = await page.evaluate(() => {
      const px = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
      return { p: px(".aws-library-detail-section p"), li: px(".aws-library-detail-section li"), h1: px("main h1"), h2: px(".aws-library-detail-section h2") };
    });
    await visit(page, "clf-c02/fundamentos");
    const hero = await page.evaluate(() => {
      const px = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
      return { h1: px(".aws-library-hero-copy h1"), p: px(".aws-library-hero-copy p"), h3: px(".aws-library-service-card h3") };
    });
    return { detail, hero };
  };
  const normal = await sizes(1);
  const large = await sizes(2);
  assert.equal(large.detail.p, normal.detail.p * 2);
  assert.equal(large.detail.li, normal.detail.li * 2);
  assert.equal(large.hero.p, normal.hero.p * 2);
  assert.equal(large.hero.h3, normal.hero.h3 * 2);
  for (const heading of [large.detail.h1, large.detail.h2]) assert.ok(heading > large.detail.p, JSON.stringify(large.detail));
  assert.ok(large.hero.h1 > large.hero.h3 && large.hero.h3 > large.hero.p, JSON.stringify(large.hero));
});

// Achado da Codex OP 5 (#65/7772081168): ao cruzar o limite de 14 rem, o título de capa não pode diminuir. A preferência
// tipográfica sobe de 1 em 1 px imediatamente antes e depois do limite (320/14 ≈ 22,9 e 390/14 ≈ 27,9) até 200%.
test("aumentar a fonte nunca diminui o título de capa nem o texto, antes e depois do limite do bloco", async (t) => {
  const steps = { 320: [16, 21, 22, 23, 24, 28, 32], 390: [16, 26, 27, 28, 29, 32] };
  for (const [width, fonts] of Object.entries(steps)) {
    const series = [];
    for (const font of fonts) {
      const page = await open(t, { width: Number(width), text: font / 16 });
      const row = { font, block: await page.evaluate(() => matchMedia("(max-width: 14rem)").matches) };
      for (const [name, route, selector] of [["capa", "clf-c02/fundamentos", ".aws-library-hero-copy h1"],
        ["descoberta", "clf-c02/categorias/storage", ".aws-discovery-heading h1"]]) {
        await visit(page, route);
        row[name] = await page.evaluate((selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize), selector);
        row[name + "Texto"] = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("main p")).fontSize));
      }
      series.push(row);
      await page.context().close();
    }
    assert.deepEqual(series.map((row) => row.block), fonts.map((font) => font * 14 >= Number(width)), width);
    for (let index = 1; index < series.length; index += 1) {
      for (const key of ["capa", "descoberta", "capaTexto", "descobertaTexto"]) {
        assert.ok(series[index][key] >= series[index - 1][key], JSON.stringify({ width, key, before: series[index - 1], after: series[index] }));
      }
    }
    for (const row of series) assert.ok(row.capa > row.capaTexto && row.descoberta > row.descobertaTexto, JSON.stringify({ width, row }));
  }
});

test("390 px a 200% no escuro: o bloco vale e nenhuma rota ganha rolagem horizontal", async (t) => {
  const page = await open(t, { width: 390, height: 844, colorScheme: "dark", hasTouch: true, text: 2 });
  assert.equal(await page.evaluate(() => matchMedia("(max-width: 14rem)").matches), true);
  for (const route of Object.keys(RESIDUAL)) {
    await visit(page, route);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, route);
  }
});

test("fora da tela estreita com texto ampliado, o bloco não vale e os recuos continuam os da Biblioteca", async (t) => {
  for (const profile of [{ width: 320 }, { width: 390 }, { width: 1024, text: 2 }, { width: 1440 }, { width: 1440, text: 2, colorScheme: "dark" }]) {
    const page = await open(t, profile);
    await visit(page, "clf-c02/fundamentos");
    assert.equal(await page.evaluate(() => matchMedia("(max-width: 14rem)").matches), false, JSON.stringify(profile));
    const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".aws-library-service-card")).paddingInlineStart));
    assert.ok(padding > 8, JSON.stringify({ profile, padding }));
  }
});
