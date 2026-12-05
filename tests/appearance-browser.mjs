// Sessão e API fictícias. A captura opcional compara a mesma demo em dois builds locais.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("frontend/dist");
const baseline = process.env.EDN_REDESIGN_BEFORE;
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const old = pathname.startsWith("/before/");
  const base = old ? baseline : root;
  const name = old ? pathname.slice("/before/".length) : pathname.slice(1);
  if (!base) return response.writeHead(404).end();
  const file = path.resolve(base, name || "index.html");
  if (!file.startsWith(base + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "script-src 'self'; object-src 'none'" }).end(content);
  } catch { response.writeHead(404).end(); }
});
let origin, browser;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const alice = "alice@example.test";
const bob = "bob@example.test";
const preferenceKey = (email) => "avanca.appearance.account." + encodeURIComponent(email);
const theme = (page) => page.locator("html").getAttribute("data-theme");
const control = (page) => page.getByRole("combobox", { name: "Aparência", exact: true });
const menu = (page, view) => page.locator(`.sidebar nav [data-view="${view}"]`);
const waitTheme = (page, value) => page.locator(`html[data-theme="${value}"]`).waitFor({ state: "attached" });
async function portal(options = {}) {
  const context = await browser.newContext({ colorScheme: "light", ...options });
  const page = await context.newPage(), requests = [], errors = [];
  let account = alice;
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    if (!localStorage.getItem("avanca.session")) localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "teste", expires: Date.now() + 3600000 }));
  });
  await page.route("**/config.json", (route) => route.fulfill({ json: { apiUrl: origin + "/api" } }));
  await page.route("**/api/**", (route) => {
    const endpoint = new URL(route.request().url()).pathname.slice(4);
    requests.push(endpoint);
    if (endpoint === "/me") return route.fulfill({ json: { email: account, roles: ["student"] } });
    if (endpoint === "/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ json: { items: [] } });
  });
  return { page, requests, errors, context, useAccount: (email) => { account = email; } };
}

test("Sistema acompanha o navegador; escolha explícita sobrevive à primeira pintura e fica na conta verificada", async () => {
  const { page, context, requests, errors, useAccount } = await portal();
  try {
    await page.goto(origin);
    await menu(page, "overview").waitFor();
    assert.equal(await control(page).inputValue(), "system");
    assert.equal(await theme(page), "light");
    const calls = requests.length;
    await page.emulateMedia({ colorScheme: "dark" }); await waitTheme(page, "dark");
    await control(page).focus();
    await control(page).selectOption("light"); await waitTheme(page, "light");
    await page.emulateMedia({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    assert.equal(await theme(page), "light");
    assert.equal(await control(page).evaluate((node) => document.activeElement === node), true);
    assert.equal(requests.length, calls);
    const firstPaint = await page.reload({ waitUntil: "domcontentloaded" });
    assert.ok(firstPaint.ok());
    assert.equal(await theme(page), "light");
    await menu(page, "overview").waitFor();
    assert.equal(await control(page).inputValue(), "light");
    useAccount(bob);
    await page.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "segundo", expires: Date.now() + 3600000 })));
    await page.reload(); await menu(page, "overview").waitFor();
    assert.equal(await control(page).inputValue(), "system");
    assert.equal(await theme(page), "dark");
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), preferenceKey(alice)), "light");
    await control(page).selectOption("dark");
    await page.evaluate((key) => localStorage.setItem(key, "inválido"), preferenceKey(bob));
    await page.reload(); await menu(page, "overview").waitFor();
    assert.equal(await control(page).inputValue(), "system");
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test("Armazenamento indisponível mantém o portal público utilizável e permite escolher nesta aba", async () => {
  const page = await browser.newPage({ colorScheme: "dark" });
  try {
    await page.addInitScript(() => {
      for (const method of ["getItem", "setItem", "removeItem"]) Storage.prototype[method] = () => { throw new DOMException("bloqueado", "SecurityError"); };
    });
    await page.goto(origin);
    await page.getByRole("button", { name: "Entrar no meu portal" }).waitFor();
    assert.equal(await theme(page), "dark");
    assert.equal(await control(page).inputValue(), "system");
    await control(page).selectOption("light");
    assert.equal(await theme(page), "light");
    await page.reload();
    await control(page).waitFor();
    assert.equal(await theme(page), "dark");
  } finally { await page.close(); }
});

test("Tema durante rascunho e prática preserva DOM, respostas, prazo e consultas", async () => {
  const { page, context, requests, errors } = await portal();
  try {
    await page.goto(origin);
    await menu(page, "feedback").click();
    await page.getByText("Você ainda não enviou feedbacks.", { exact: true }).waitFor();
    const draft = page.locator("#fb-description");
    await draft.fill("Rascunho que deve permanecer na página.");
    await control(page).scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    const calls = requests.length;
    await control(page).selectOption("dark");
    assert.equal(await page.evaluate(() => window.scrollY), before);
    assert.equal(await draft.inputValue(), "Rascunho que deve permanecer na página.");
    assert.equal(requests.length, calls);
    await menu(page, "course-guide").click();
    await page.getByRole("heading", { name: "Guia do curso", exact: true }).waitFor();
    assert.equal(await theme(page), "dark");
    await page.goto(origin + "/?simulados=clf-c02%2Funclassified%2Fclf-c02-65-v1");
    await page.getByRole("button", { name: "Iniciar simulado", exact: true }).click();
    await page.locator("#practice-mode-study").check();
    await page.getByRole("button", { name: "Iniciar prática", exact: true }).click();
    await page.locator("#practice-option-A").check();
    const attempt = () => page.evaluate(() => localStorage.getItem("avanca.practice.alice%40example.test"));
    const saved = await attempt();
    assert.ok(saved);
    await page.evaluate(() => { window.originalAttempt = document.querySelector(".practice-question"); });
    await control(page).selectOption("light");
    assert.equal(await attempt(), saved);
    assert.equal(await page.locator("#practice-option-A").isChecked(), true);
    assert.equal(await page.evaluate(() => window.originalAttempt === document.querySelector(".practice-question")), true);
    assert.equal(await page.locator(".practice-focus").count(), 1);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test("Controles e textos na prática têm contraste nos dois temas e refluem a 320 px com texto ampliado", async () => {
  const { page, context } = await portal({ viewport: { width: 320, height: 844 } });
  try {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
    await page.goto(origin + "/?simulados=clf-c02%2Funclassified%2Fclf-c02-65-v1");
    const start = page.getByRole("button", { name: "Iniciar simulado", exact: true });
    await start.waitFor();
    for (const choice of ["light", "dark"]) {
      await control(page).selectOption(choice);
      await start.focus();
      const audit = await start.evaluate((primary) => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        function rgb(color) {
          canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1);
          return [...canvas.getImageData(0, 0, 1, 1).data];
        }
        const luminosity = (value) => rgb(value).slice(0, 3).map((n) => n / 255)
          .map((n) => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
          .reduce((total, n, i) => total + n * [0.2126, 0.7152, 0.0722][i], 0);
        function ratio(a, b) {
          const sorted = [luminosity(a), luminosity(b)].sort((x, y) => y - x);
          return (sorted[0] + 0.05) / (sorted[1] + 0.05);
        }
        function backdrop(start) {
          for (let node = start; node; node = node.parentElement) {
            const color = getComputedStyle(node).backgroundColor;
            if (rgb(color)[3] === 255) return color;
          }
          return "white";
        }
        const description = document.querySelector(".page-heading p"), nav = document.querySelector(".sidebar [aria-current]");
        const style = getComputedStyle(primary);
        return { width: innerWidth, scroll: document.documentElement.scrollWidth, focus: style.outlineStyle,
          action: ratio(style.color, backdrop(primary)), text: ratio(getComputedStyle(description).color, backdrop(description)),
          nav: ratio(getComputedStyle(nav).color, backdrop(nav)), rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize) };
      });
      assert.ok(audit.width + 1 >= audit.scroll && audit.rootSize >= 32, JSON.stringify(audit));
      assert.notEqual(audit.focus, "none");
      for (const value of [audit.action, audit.text, audit.nav]) assert.ok(value >= 4.5, JSON.stringify(audit));
      if (choice === "dark" && process.env.EDN_REDESIGN_EVIDENCE) {
        await mkdir(process.env.EDN_REDESIGN_EVIDENCE, { recursive: true });
        await page.screenshot({ path: path.join(process.env.EDN_REDESIGN_EVIDENCE, "simulado-320-texto-ampliado.png") });
      }
    }
  } finally { await context.close(); }
});

test("Evidência visual com a mesma turma fictícia nos builds locais", { skip: !process.env.EDN_REDESIGN_EVIDENCE || !baseline }, async () => {
  const evidence = process.env.EDN_REDESIGN_EVIDENCE;
  await mkdir(evidence, { recursive: true });
  for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
    for (const [version, route, colorScheme] of [["antes", "/before/", "light"], ["claro", "/", "light"], ["escuro", "/", "dark"]]) {
      const page = await browser.newPage({ colorScheme, viewport: { width, height } });
      try {
        await page.clock.setFixedTime(new Date("2026-12-03T15:00:00Z"));
        await page.goto(origin + route + "?demo=1");
        await page.locator(".student-home h1").waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: path.join(evidence, `aluno-${name}-${version}.png`) });
        if (name === "desktop") {
          await page.getByRole("button", { name: /Ver como instrutor/ }).click();
          await page.getByRole("heading", { name: /^Painel da BRSA/ }).waitFor();
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({ path: path.join(evidence, `instrutor-${name}-${version}.png`) });
        }
      } finally { await page.close(); }
    }
  }
});
