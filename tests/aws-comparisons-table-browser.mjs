// #189 (achado A9): a tabela "Diferenças lado a lado" do Comparador continua legível em tablet, no celular
// e com o texto a 200%, sem partir palavras que caberiam na coluna e sem rolagem horizontal.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/", pathname: "/", origin: "https://portal.test" };
const { comparisons, comparisonPath, getComparison } = await import("../frontend/aws-comparisons/index.js");

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/comparador-tabela/";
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

// Texto a 200%: a fonte padrão do navegador dobra, como no ajuste de acessibilidade, e as consultas em em acompanham.
async function open(t, { width, height = 900, colorScheme = "light", zoom = 1 }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

// Em telas estreitas, o seletor mostra uma dimensão por vez; "Todas as dimensões" devolve a tabela inteira.
async function show(page, group) {
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: comparisonPath(group) }));
  await page.getByRole("heading", { level: 1, name: group.title, exact: true }).waitFor();
  const all = page.locator('[data-dimension-choice="all"]');
  if (await all.isVisible()) await all.check();
  return page.locator(".aws-compare-detail .aws-library-comparison-table");
}

// Mesma regra da prática do Comparador: uma palavra partida aparece em mais de uma linha. Nomes compostos podem
// quebrar entre as palavras, nunca dentro delas.
const brokenWords = (table) => table.evaluate((node) => {
  const broken = [];
  for (const cell of node.querySelectorAll("th, td")) {
    if (!cell.checkVisibility()) continue;
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.parentElement.checkVisibility()) continue;
      for (const match of text.data.matchAll(/[^\s]+/g)) {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
        if (tops.size > 1 && !match[0].includes("-")) broken.push(match[0]);
      }
    }
  }
  return broken;
});
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const letters = (word) => word.replace(/[^\p{L}\p{N}]/gu, "").length;
const layout = (table) => table.evaluate((node) => {
  const row = node.querySelector("tbody tr");
  return {
    table: getComputedStyle(node).display,
    row: getComputedStyle(row).display,
    tracks: getComputedStyle(row).gridTemplateColumns.split(" ").filter(Boolean).length,
    padding: parseFloat(getComputedStyle(row.querySelector("td")).paddingInlineStart),
    rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
  };
});
const fiveColumns = getComparison("modelos-de-compra");
const threeColumns = getComparison("shield-waf");

test("em tablet, no celular e com texto a 200%, nenhuma tabela do Comparador parte palavra nem rola na horizontal", async (t) => {
  for (const profile of [
    { name: "768", width: 768 },
    { name: "900-escuro", width: 900, colorScheme: "dark" },
    { name: "390", width: 390, height: 844 },
    { name: "1440-texto-200-escuro", width: 1440, zoom: 2, colorScheme: "dark" },
    { name: "768-texto-200", width: 768, zoom: 2 },
    { name: "390-texto-200", width: 390, height: 844, zoom: 2 },
  ]) {
    const page = await open(t, profile);
    for (const group of comparisons) {
      const table = await show(page, group);
      assert.deepEqual(await brokenWords(table), [], `${profile.name} · ${group.id}`);
      assert.ok(await fits(page), `${profile.name} · ${group.id}: rolagem horizontal`);
    }
  }
});

test("a 320 px com texto a 200%, só partem palavras maiores que a coluna, e as células ganham espaço lateral", async (t) => {
  const page = await open(t, { width: 320, height: 800, zoom: 2 });
  for (const group of comparisons) {
    const table = await show(page, group);
    // Com 28 px de fonte, a coluna comporta cerca de 12 letras. Palavras assim nunca podem partir.
    assert.deepEqual((await brokenWords(table)).filter((word) => letters(word) <= 12), [], group.id);
    assert.ok(await fits(page), `${group.id}: rolagem horizontal`);
  }
  const box = await layout(await show(page, fiveColumns));
  assert.equal(box.padding, box.rootFont * 0.25, "recuo lateral de var(--space-1)");
});

test("no computador com texto normal, a tabela continua em colunas; o tablet, o texto ampliado e a de 5 colunas a 1024 px empilham", async (t) => {
  const cases = [
    [{ width: 1440 }, fiveColumns, "table"], [{ width: 1280 }, fiveColumns, "table"], [{ width: 1024 }, threeColumns, "table"],
    // A tabela de 5 colunas empilha antes (52em), porque cada coluna fica mais estreita.
    [{ width: 1024 }, fiveColumns, "block"], [{ width: 768 }, fiveColumns, "block"],
    [{ width: 1440, zoom: 2 }, fiveColumns, "block"], [{ width: 1440, zoom: 2 }, threeColumns, "block"],
  ];
  for (const [profile, group, display] of cases) {
    const page = await open(t, profile);
    const table = await show(page, group);
    const box = await layout(table);
    assert.equal(box.table, display, `${profile.width}${profile.zoom ? " texto 200%" : ""} · ${group.id}`);
    if (display === "table") assert.ok(await page.locator(".aws-compare-detail thead").first().isVisible(), "cabeçalho visível em colunas");
    else assert.equal(box.row, "grid", "cada dimensão vira uma grade de participantes");
  }
});

test("no celular com texto normal, cada dimensão continua com 2 participantes lado a lado", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  const box = await layout(await show(page, fiveColumns));
  assert.equal(box.table, "block");
  assert.equal(box.tracks, 2);
});

test("empilhada, a tabela mantém os cabeçalhos para leitores de tela e mostra o rótulo de cada participante", async (t) => {
  const page = await open(t, { width: 768 });
  const table = await show(page, fiveColumns);
  const name = "Características dos participantes selecionados";
  await page.getByRole("table", { name }).waitFor();
  assert.equal(await page.getByRole("table", { name }).getByRole("columnheader").count(), fiveColumns.initial.length + 1);
  assert.equal(await page.getByRole("table", { name }).getByRole("rowheader").count(), fiveColumns.dimensions.length);
  const labels = table.locator(".aws-library-table-mobile-label");
  assert.ok(await labels.first().isVisible(), "rótulo visível");
  assert.deepEqual([...new Set(await labels.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-hidden"))))], ["true"]);
});

test("na impressão, em A4 retrato e paisagem, a tabela continua em colunas, como antes", async (t) => {
  for (const width of [794, 1123]) {
    const page = await open(t, { width, height: 1123 });
    await page.emulateMedia({ media: "print" });
    const table = await show(page, fiveColumns);
    const box = await layout(table);
    assert.equal(box.table, "table", `${width} px`);
    assert.equal(box.row, "table-row", `${width} px`);
  }
});
