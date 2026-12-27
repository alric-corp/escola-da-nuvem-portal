import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: options } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" },
  out: { type: "string", default: "test-results/flashcards-v3" },
  label: { type: "string" },
  revision: { type: "string" },
  capture: { type: "boolean", default: false },
  axe: { type: "string" },
} });
assert.ok(options.label === "antes" || options.label === "depois", "Use --label antes ou depois.");
assert.ok(options.revision, "Informe o SHA usado na build em --revision.");

const root = path.resolve(options.dist);
const release = "/releases/flashcards-v3-teste/";
const fixtureTime = new Date("2026-12-22T17:00:00.000Z");
const certification = "clf-c02";
const learner = { userId: "conta-sintetica-flash-v3", email: "aluna.flash.v3@example.test", roles: ["student"] };
const deck = JSON.parse(await readFile(path.join(root, "data/aws-flashcards/deck.json"), "utf8"));
const cards = deck.cards.filter((card) => card.certification === certification);
assert.equal(cards.length, 274, "Este comparativo usa a edição com 274 cartões CLF-C02.");
const reviewKey = `avanca.flashcards.v1.${learner.userId}.${certification}.${cards[0].id}.v${cards[0].version}`;
const captures = new Set(["1440-100-claro", "1440-100-escuro", "390-100-claro", "320-200-escuro"]);
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png",
  ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp" };

// Servidor estático e sessão local sintética, sem chamadas a uma API real.
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function openPanel(width, textSize, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: width === 1440 ? 1000 : 844 },
    locale: "pt-BR", timezoneId: "America/Sao_Paulo", colorScheme, reducedMotion: "reduce",
    hasTouch: width === 390,
  });
  const page = await context.newPage();
  const errors = [], external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.setFixedTime(fixtureTime);
  if (textSize === 200) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  await page.addInitScript(({ reviewKey, version }) => {
    const day = 86400000;
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "flashcards-v3-sintetico", expires: Date.now() + day }));
    localStorage.setItem(reviewKey, JSON.stringify({
      schema: 1, version, stage: 0, rating: "recalled", token: "visual-v3-vencido",
      reviewedAt: Date.now() - 3 * day, dueAt: Date.now() - 2 * day, count: 1,
    }));
  }, { reviewKey, version: cards[0].version });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      external.push(url.hostname);
      return route.abort();
    }
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (url.pathname === "/api/me") return route.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    if (url.pathname.endsWith("/report")) return route.fulfill({ json: {
      cohort: "DEMO101", thresholds: { kc: 70, lab: 95 }, publication: { id: "demo", publishedAt: "2026-11-01T12:00:00Z" },
      student: { id: "100", name: "Aluna Teste", email: learner.email, kc: 80, lab: 90, completed: 1, pending: 0, activities: [] },
      students: [], activities: [], history: [],
    } });
    if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
    return route.continue();
  });
  await page.goto(origin + release + "?" + new URLSearchParams({ biblioteca: certification + "/flashcards" }));
  await page.getByRole("button", { name: "Começar revisão", exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  return { context, page, errors, external };
}

// Captura por fatias no viewport vigente. A captura de página inteira do Chromium muda
// temporariamente as métricas da página e pode desfazer a fonte ampliada via CDP.
async function capturePage(page, destination) {
  const view = page.viewportSize();
  const box = await page.locator(".aws-library-page").evaluate((element) => {
    document.documentElement.style.scrollBehavior = "auto";
    // Evita repetir a navegação fixa entre fatias e cobrir partes do painel.
    for (const node of document.querySelectorAll("body *")) {
      if (!["fixed", "sticky"].includes(getComputedStyle(node).position)) continue;
      node.dataset.flashVisualHidden = "true";
      node.style.visibility = "hidden";
    }
    const rect = element.getBoundingClientRect();
    return { x: rect.left, top: rect.top + scrollY, bottom: rect.bottom + scrollY, width: rect.width };
  });
  const slices = [];
  try {
    for (let top = box.top; top < box.bottom - 0.5;) {
      const offset = await page.evaluate((top) => {
        window.scrollTo(0, top);
        return window.scrollY;
      }, top);
      const y = top - offset;
      const height = Math.min(box.bottom - top, view.height - y);
      assert.ok(height >= 0.5, "Cada fatia deve conter parte do painel.");
      const clip = { x: box.x, y, width: box.width, height };
      slices.push((await page.screenshot({ clip, animations: "disabled" })).toString("base64"));
      top += height;
    }
  } finally {
    await page.evaluate(() => {
      for (const node of document.querySelectorAll("[data-flash-visual-hidden]")) {
        node.style.visibility = "";
        delete node.dataset.flashVisualHidden;
      }
    });
  }
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 100 } });
  try {
    await sheet.setContent('<body style="margin:0">' + slices.map((slice) =>
      `<img style="display:block" src="data:image/png;base64,${slice}">`).join(""));
    await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
    await sheet.screenshot({ path: destination, fullPage: true, type: "jpeg", quality: 66 });
  } finally { await sheet.close(); }
}

async function captureSummary(page) {
  await page.getByRole("combobox", { name: "Ritmo de estudo" }).selectOption("free");
  await page.getByRole("searchbox", { name: "Buscar cartões" }).fill(cards[0].question);
  assert.equal(await page.locator("#flashcard-available").innerText(), "1 cartão nesta sessão.");
  await page.getByRole("button", { name: "Começar revisão", exact: true }).click();
  await page.getByRole("button", { name: "Revelar resposta", exact: true }).click();
  await page.getByRole("button", { name: "Lembrei", exact: true }).click();
  await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
  const forecast = page.locator(".flashcards-forecast");
  assert.equal(await forecast.getByRole("listitem").count(), 1);
  assert.match(await forecast.getByRole("listitem").innerText(), /1 cartão$/);
  assert.equal(await forecast.locator("[data-flashcard-forecast-scope]").innerText(), "Cartões novos ficam fora desta previsão.");
  assert.equal(await page.getByRole("button", { name: "Continuar estudando", exact: true }).isVisible(), true);
  await page.evaluate(() => document.activeElement?.blur());
  await capturePage(page, path.join(options.out, "depois-resumo-390-100-claro.jpg"));
  return forecast.ariaSnapshot();
}

async function measure(name, width, textSize, scheme) {
  const { context, page, errors, external } = await openPanel(width, textSize, scheme);
  try {
    const panel = page.locator("#flashcard-setup");
    const start = panel.getByRole("button", { name: "Começar revisão" });
    const overview = page.locator(".flashcards-overview");
    const summary = page.locator("#flashcard-size-toggle");
    const pace = page.locator("#flashcard-pace");
    const axeRules = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
    const geometry = await page.evaluate(() => ({
      width: innerWidth, horizontal: document.documentElement.scrollWidth - innerWidth,
      rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
      dark: matchMedia("(prefers-color-scheme: dark)").matches,
    }));
    assert.equal(geometry.width, width, name);
    assert.equal(geometry.rootFont, textSize * 0.16, name);
    assert.equal(geometry.dark, scheme === "dark", name);
    assert.ok(geometry.horizontal <= 1, `${name}: ${geometry.horizontal}px de rolagem horizontal`);
    assert.equal(await page.locator("main .button.primary:visible").count(), 1, name);
    const composition = await page.locator("#flashcard-kinds").evaluate((node) => ({
      due: Number(node.dataset.flashcardDue), newCards: Number(node.dataset.flashcardNew),
      practice: Number(node.dataset.flashcardPractice), text: node.innerText,
    }));
    assert.equal(composition.due, 1, name);
    assert.equal(composition.newCards, options.label === "antes" ? 5 : 10, name);
    assert.equal(composition.practice, 0, name);
    const beforeOpen = await start.boundingBox();
    const record = { variant: name, ...geometry, composition, primaryActionBottom: Math.round(beforeOpen.y + beforeOpen.height) };
    if (await overview.count()) {
      record.overview = await overview.ariaSnapshot();
      const totals = await overview.locator("dt, dd").allTextContents();
      assert.deepEqual(totals, [
        "Cartões no catálogo", "274", "Nunca avaliados", "273", "Revisões disponíveis", "1", "Revisões futuras", "0",
      ], name);
    }
    if (await pace.count()) {
      record.pace = await pace.inputValue();
      assert.equal(record.pace, "regular", name);
      await pace.focus();
      assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-pace", name);
      record.paceFocus = await pace.evaluate((node) => getComputedStyle(node).outlineStyle);
      assert.notEqual(record.paceFocus, "none", name);
    }
    if (options.label === "depois") assert.ok(record.overview && record.pace, name);
    if (options.capture && captures.has(name)) {
      // Limpa o foco de prova antes do registro da primeira visualização.
      await page.evaluate(() => document.activeElement?.blur());
      await capturePage(page, path.join(options.out, `${options.label}-${name}.jpg`));
    }
    await summary.focus();
    if (!(await summary.evaluate((node) => node.parentElement.open))) await page.keyboard.press("Enter");
    assert.equal(await summary.evaluate((node) => node.parentElement.open), true, name);
    await page.keyboard.press("Tab");
    const size = panel.getByRole("combobox", { name: "Tamanho da sessão" });
    record.size = { value: await size.inputValue(), outline: await size.evaluate((node) => getComputedStyle(node).outlineStyle) };
    assert.equal(await page.locator(":focus").getAttribute("id"), "flashcard-size", name);
    assert.equal(record.size.value, "20", name);
    assert.notEqual(record.size.outline, "none", name);
    record.openOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(record.openOverflow <= 1, `${name}: ${record.openOverflow}px ao abrir os ajustes`);
    record.panelAX = await panel.ariaSnapshot();
    assert.deepEqual(await size.locator("option").allTextContents(), options.label === "antes"
      ? ["10 cartões", "20 cartões", "30 cartões"] : ["10 cartões", "20 cartões", "30 cartões", "50 cartões"], name);
    assert.match(record.panelAX, /combobox "Tamanho da sessão"/, name);
    assert.match(record.panelAX, /button "Começar revisão"/, name);
    if (options.axe) {
      await page.addScriptTag({ path: path.resolve(options.axe) });
      const results = await page.evaluate(async (tags) => {
        const result = await window.axe.run(".aws-library-page", { runOnly: { type: "tag", values: tags } });
        return { version: result.testEngine.version, passes: result.passes.length, violations: result.violations.map(({ id, impact, nodes }) => ({
          id, impact, targets: nodes.map(({ target }) => target),
        })), incomplete: result.incomplete.map(({ id, nodes }) => ({
          id, targets: nodes.map(({ target, failureSummary }) => ({ target, detail: failureSummary })),
        })) };
      }, axeRules);
      record.axe = results;
    }
    if (options.label === "depois" && options.capture && name === "390-100-claro") {
      record.forecastAX = await captureSummary(page);
    }
    assert.deepEqual(errors, [], name);
    assert.deepEqual(external, [], name);
    return record;
  } finally { await context.close(); }
}

try {
  await mkdir(options.out, { recursive: true });
  const variants = [];
  for (const width of [320, 390, 1440]) {
    for (const textSize of [100, 200]) {
      for (const [theme, scheme] of [["claro", "light"], ["escuro", "dark"]]) {
        const name = `${width}-${textSize}-${theme}`;
        const result = await measure(name, width, textSize, scheme);
        variants.push(result);
        console.log(`${name} · ${result.composition.text} · excedente ${result.horizontal}/${result.openOverflow}px`
          + (result.axe ? ` · axe ${result.axe.violations.length} violações, ${result.axe.incomplete.length} manuais` : ""));
      }
    }
  }
  await writeFile(path.join(options.out, `medicoes-${options.label}.json`),
    JSON.stringify({ revision: options.revision, fixture: { cards: 274, newCards: 273, overdue: 1 }, variants }, null, 2) + "\n");
} finally {
  await browser.close();
  server.close();
}
