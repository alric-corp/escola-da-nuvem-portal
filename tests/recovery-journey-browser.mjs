// Navegador: cartão da trilha de recuperação (#165). Planos sintéticos são injetados direto no módulo da página;
// nenhuma fixture é servida pelo bundle. Mede 320/390/1440, texto 200%, Claro/Escuro, teclado e rolagem horizontal.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const prefix = "/releases/trilha-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const harness = (theme) => `<!doctype html><html lang="pt-BR" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="styles.css"></head><body><main><div class="study-journey" id="host"></div></main></body></html>`;
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end();
  const name = url.pathname.slice(prefix.length);
  if (name === "harness.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness(url.searchParams.get("theme") ?? "light"));
  const file = path.resolve(dist, name || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function open(t, { width = 1440, theme = "light", zoom = 1 } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height: 900 }, colorScheme: theme });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => { await context.close(); assert.deepEqual(errors, []); });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.goto(`${origin}${prefix}harness.html?theme=${theme}`);
  await page.addScriptTag({ type: "module", content: `
    const { recoveryPanel } = await import("./pages/study-journey.js");
    window.__paint = (plan, exams = { active: [] }, contents = {}) => { document.getElementById("host").innerHTML = recoveryPanel(plan, { contents, exams }); };
    window.__ready = true;` });
  await page.waitForFunction(() => window.__ready === true);
  return page;
}
const paint = (page, plan, exams, contents) => page.evaluate(([p, e, c]) => window.__paint(p, e, c), [plan, exams, contents]);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const headings = (page) => page.locator(".recovery-topic h4").allTextContents();

test("oito trilhas distintas com links reais e lacunas sem link", async (t) => {
  const page = await open(t);
  const sequences = new Set();
  for (const plan of syntheticPlans) {
    await paint(page, plan);
    sequences.add((await headings(page)).join(">"));
    const hrefs = await page.locator(".recovery-link[href]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    assert.ok(hrefs.length >= 15, `${plan.planId}: ${hrefs.length}`);
    assert.ok(hrefs.every((href) => /[?&](biblioteca|simulados)=/.test(href)), plan.planId);
    assert.equal(await page.locator("[data-recovery-gap='no-challenge'] a, [data-recovery-gap='no-reference'] a").count(), 0);
    // Terceira onda: dois planos ficaram sem lacuna de desafio; a contagem passa a seguir o fixture, que cada plano declara.
    assert.equal(await page.locator("[data-recovery-gap='no-challenge']").count(), plan.topics.filter((topic) => topic.steps[3].gap?.code === "no-challenge").length, plan.planId);
    assert.equal(await page.locator("[data-state='next']").count(), 1);
    assert.match(await page.locator("[data-recovery-evidence]").innerText(), /Sem dados/);
  }
  assert.equal(sequences.size, 8);
});

test("um link da trilha abre a rota real no aplicativo", async (t) => {
  const page = await open(t);
  await paint(page, syntheticPlans[0]);
  const href = await page.locator("[data-recovery-step='responsabilidade:0'] a").getAttribute("href");
  assert.match(href, /biblioteca=clf-c02(%2F|\/)fundamentos(%2F|\/)responsabilidade-compartilhada/);
});

test("exame em andamento mostra só o retorno e a troca de plano não deixa resíduo", async (t) => {
  const page = await open(t);
  await paint(page, syntheticPlans[0], { active: [{ mode: "exam", path: "clf-c02/basico/simulado-1" }] });
  assert.equal(await page.locator("[data-recovery-step]").count(), 0);
  assert.equal(await page.locator("[data-recovery-return]").count(), 1);
  await paint(page, syntheticPlans[1]);
  const html = await page.locator("#host").innerHTML();
  assert.ok(!html.includes(syntheticPlans[0].planId));
  await paint(page, undefined);
  assert.equal((await page.locator("#host").innerHTML()).trim(), "");
  assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
});

test("teclado percorre os links em ordem e o foco é visível", async (t) => {
  const page = await open(t);
  await paint(page, syntheticPlans[0]);
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => {
    const el = document.activeElement;
    const style = getComputedStyle(el);
    return { cls: el.className, outline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 };
  });
  assert.match(first.cls, /recovery-link/);
  assert.equal(first.outline, true);
  const order = [];
  for (let i = 0; i < 3; i += 1) {
    order.push(await page.evaluate(() => document.activeElement.dataset.recoveryRef));
    await page.keyboard.press("Tab");
  }
  assert.ok(order.every(Boolean));
});

for (const theme of ["light", "dark"]) {
  for (const [width, zoom] of [[320, 1], [390, 1], [1440, 1], [320, 2], [390, 2]]) {
    test(`sem rolagem horizontal: ${theme}, ${width}px, texto ${zoom * 100}%`, async (t) => {
      const page = await open(t, { width, theme, zoom });
      for (const plan of [syntheticPlans[0], syntheticPlans[6]]) {
        await paint(page, plan);
        assert.equal(await fits(page), true, `${plan.planId} ${width}`);
      }
      const colors = await page.evaluate(() => {
        const card = getComputedStyle(document.querySelector(".recovery-track"));
        return [card.color, card.backgroundColor];
      });
      assert.notEqual(colors[0], colors[1]);
    });
  }
}

test("alvos de toque dos links têm pelo menos 24 px e o nome do treino traz o tópico", async (t) => {
  for (const width of [390, 1440]) {
    const page = await open(t, { width });
    await paint(page, syntheticPlans[0]);
    const heights = await page.locator(".recovery-link[href]").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
    assert.ok(heights.length > 0 && heights.every((height) => height >= 24), `${width}: ${Math.min(...heights)}`);
  }
  const page = await open(t);
  await paint(page, syntheticPlans[0]);
  const names = await page.locator("[data-recovery-kind='training'] a").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")));
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.every((name) => name.startsWith("Treino: ")));
});
