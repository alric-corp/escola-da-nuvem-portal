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
import { practiceExamById } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";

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

// D6-b (#65): Simulados. Conta sintética local, com um treino concluído em que todas as 65 questões ficaram erradas, para
// que a revisão comentada liste todos os enunciados. Só GET /api/me e GET /api/cohorts são simulados.
const learner = { userId: "aluna-legibilidade", email: "estudante-legibilidade@example.test", roles: ["student"] };
const reviewExam = practiceExamById("clf-c02-easy-01-v1");
function allWrongAttempt() {
  const model = freshPractice(reviewExam.id);
  const ids = reviewExam.questions.map((question) => question.id);
  assert.notEqual(startPractice(model, { mode: "study", questionIds: ids, shuffle: false }, Date.now() - 3_600_000), false);
  for (const question of reviewExam.questions) model.current.answers[question.id] = [question.options.find(({ id }) => !question.correct.includes(id)).id];
  finishPractice(model, Date.now() - 1_800_000);
  return { [practiceKey(learner.email, reviewExam.id)]: model };
}

async function openStudent(t, profile) {
  const page = await open(t, profile);
  await page.context().route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === prefix + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (url.pathname === "/api/me") return route.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 404, json: { error: "Rota não simulada" } });
    return route.fallback();
  });
  await page.addInitScript((records) => {
    if (sessionStorage.getItem("legibilidade.seeded")) return;
    sessionStorage.setItem("legibilidade.seeded", "1");
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "legibilidade", expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, allWrongAttempt());
  return page;
}

async function visitPractice(page, route, { review = false } = {}) {
  await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: route }));
  await page.locator(".practice-page h1").first().waitFor();
  if (review) {
    await page.locator(".practice-history li").first().getByRole("button", { name: "Ver resultado" }).click();
    await page.locator(".practice-review-prompt").first().waitFor();
  }
  await page.evaluate(() => document.fonts.ready);
}

// Simulados: título da área, cartões de nível e de simulado e os 65 enunciados da revisão comentada, sem nenhuma exceção.
test("Simulados a 320 e 390 px com 200%, Claro e Escuro: título, cartões e revisão comentada sem palavra partida", async (t) => {
  for (const profile of [
    { width: 320, text: 2, hasTouch: true }, { width: 320, text: 2, colorScheme: "dark", hasTouch: true },
    { width: 390, height: 844, text: 2, hasTouch: true }, { width: 390, height: 844, text: 2, colorScheme: "dark", hasTouch: true },
  ]) {
    const page = await openStudent(t, profile);
    assert.equal(await page.evaluate(() => matchMedia("(max-width: 14rem)").matches), true);
    const found = {};
    for (const [key, route, review] of [["clf-c02", "clf-c02"], ["clf-c02/easy", "clf-c02/easy"], ["review", practiceExamPath(reviewExam), true]]) {
      await visitPractice(page, route, { review });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, key);
      found[key] = await brokenWords(page);
    }
    // A seta, agora no canto da linha "Questão N", não cobre o texto dessa linha em nenhum dos 65 itens.
    const overlaps = await page.evaluate(() => [...document.querySelectorAll(".practice-review > details > summary")].flatMap((summary) => {
      const arrow = getComputedStyle(summary, "::after");
      const box = summary.getBoundingClientRect();
      const left = box.right - parseFloat(arrow.right) - parseFloat(arrow.marginRight) - parseFloat(arrow.width) * Math.SQRT2 - parseFloat(arrow.marginLeft);
      const caption = summary.querySelector(".practice-review-caption");
      const range = document.createRange();
      range.selectNodeContents(caption);
      const top = [...range.getClientRects()].filter((rect) => rect.width > 0)[0];
      const firstLine = [...range.getClientRects()].filter((rect) => rect.width > 0 && Math.abs(rect.top - top.top) < 2);
      return firstLine.some((rect) => rect.right > left) ? [caption.textContent] : [];
    }));
    assert.deepEqual(overlaps, [], JSON.stringify(profile));
    // O texto ampliado chega inteiro ao enunciado: 32 px efetivos.
    assert.equal(await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".practice-review-prompt")).fontSize)), 32);
    assert.deepEqual(found, { "clf-c02": [], "clf-c02/easy": [], review: [] }, JSON.stringify(profile));
  }
});

test("Simulados: o enunciado da revisão continua no dobro, o título nunca diminui e fora do bloco nada muda", async (t) => {
  const measure = async (profile) => {
    const page = await openStudent(t, profile);
    await visitPractice(page, "clf-c02");
    const h1 = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".practice-page h1")).fontSize));
    await visitPractice(page, practiceExamPath(reviewExam), { review: true });
    const review = await page.evaluate(() => {
      const summary = document.querySelector(".practice-review > details > summary");
      const style = getComputedStyle(summary);
      return { prompt: parseFloat(getComputedStyle(document.querySelector(".practice-review-prompt")).fontSize),
        padding: parseFloat(style.paddingInlineStart), columns: style.gridTemplateColumns.split(" ").length,
        block: matchMedia("(max-width: 14rem)").matches };
    });
    await page.context().close();
    return { h1, ...review };
  };
  const normal = await measure({ width: 320 });
  const large = await measure({ width: 320, text: 2 });
  assert.equal(large.prompt, normal.prompt * 2);
  assert.ok(large.h1 > large.prompt, JSON.stringify(large));
  assert.equal(large.block, true);
  assert.equal(large.columns, 1, "a seta sai da coluna própria e o enunciado usa a largura inteira");
  // Logo antes e logo depois do limite (320/14 ≈ 22,9): o título não diminui.
  const before = await measure({ width: 320, text: 22 / 16 });
  const crossing = await measure({ width: 320, text: 23 / 16 });
  assert.equal(before.block, false);
  assert.equal(crossing.block, true);
  assert.ok(crossing.h1 >= before.h1 && large.h1 >= crossing.h1, JSON.stringify({ before, crossing, large }));
  for (const profile of [{ width: 390 }, { width: 1024, text: 2 }, { width: 1440, text: 2, colorScheme: "dark" }]) {
    const outside = await measure(profile);
    assert.equal(outside.block, false, JSON.stringify(profile));
    assert.ok(outside.padding > 8 && outside.columns === 2, JSON.stringify({ profile, outside }));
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
