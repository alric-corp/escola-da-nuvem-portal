// node docs/evidence/flashcards-experience-v31/medir.mjs antes|depois pasta-do-dist pasta-de-saída
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const [label, dist, out] = process.argv.slice(2);
assert.ok(["antes", "depois"].includes(label) && dist && out);
const root = path.resolve(dist);
const deck = "data/aws-flashcards/deck.json";
const files = [deck, "pages/aws-flashcards.js", "aws-flashcards.css", "app.js", "aws-flashcards-navigation.js"];
const sha256 = {};
for (const file of files) sha256[file] = createHash("sha256").update(await readFile(path.join(root, file))).digest("hex");
const total = JSON.parse(await readFile(path.join(root, deck))).cards.filter(c => c.certification === "clf-c02").length;
const shots = new Set(["inicio-390-100-claro", "inicio-320-200-escuro", "inicio-1440-100-sistema",
  "progresso-1440-100-claro", "regular50-768-100-claro", "dominio-390-100-claro", "pausa-390-100-sistema", "resumo-390-100-escuro"]);
const origin = "http://127.0.0.1";
const learner = { userId: "flash-v31", email: "flashcards@example.test", roles: ["student"] };
const sessionKey = "avanca.flashcards.v1.flash-v31.clf-c02.session";
const browser = await chromium.launch();

// Todas as rotas são interceptadas. Cada perfil começa sem agenda, preferências de estudo ou sessão.
async function prepare(page, theme, zoom, errors) {
  page.setDefaultTimeout(7000);
  page.on("pageerror", e => errors.push(e.message));
  await page.clock.setFixedTime(new Date("2026-12-29T16:00:00Z"));
  if (zoom === 200) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  await page.addInitScript(({ email, theme }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "sintetico", expires: Date.now() + 86400000 }));
    localStorage.setItem("avanca.appearance.account." + encodeURIComponent(email), theme);
  }, { email: learner.email, theme });
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { errors.push(url.hostname); return route.abort(); }
    if (url.pathname === "/config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (url.pathname === "/api/me") return route.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 404, json: {} });
    const file = path.resolve(root, url.pathname.slice(1) || "index.html");
    assert.ok(file.startsWith(root + path.sep));
    return route.fulfill({ path: file });
  });
  await page.goto(origin + "/?biblioteca=clf-c02%2Fflashcards");
  await page.locator("#flashcard-setup").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

// Verifica as duas bordas na linha central para contar também a oclusão pela barra fixa.
function position(locator) {
  return locator.evaluate(node => {
    const { top, bottom, left, width } = node.getBoundingClientRect();
    const visible = [top + 1, bottom - 1].every(y => node.contains(document.elementFromPoint(left + width / 2, y)));
    return { top: Math.round(top), bottom: Math.ceil(bottom), visible };
  });
}

async function measure(width, zoom, name, theme) {
  const profile = `${width}-${zoom}-${name}`;
  const touch = width <= 390;
  const height = width === 1440 ? 900 : 844;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    locale: "pt-BR", timezoneId: "America/Sao_Paulo", reducedMotion: "reduce", colorScheme: "dark" });
  const errors = [], overflow = {};
  const $ = selector => page.locator(selector);
  const action = id => $(`[data-flashcard-action="${id}"]`);
  const activate = async node => {
    if (touch) return node.tap();
    await node.focus();
    await page.keyboard.press("Enter");
  };
  const check = async state => {
    const primary = $("main .button.primary:visible");
    await primary.first().waitFor();
    assert.equal(await primary.count(), 1, profile);
    const { font, theme: active, extra } = await page.evaluate(() => ({
      font: parseFloat(getComputedStyle(document.documentElement).fontSize),
      theme: document.documentElement.dataset.theme, extra: document.documentElement.scrollWidth - innerWidth,
    }));
    assert.equal(font, zoom * 0.16, profile);
    assert.equal(active, theme === "light" ? "light" : "dark", profile);
    assert.equal(extra, 0, profile + " " + state);
    overflow[state] = extra;
    if (shots.has(state + "-" + profile)) {
      await page.screenshot({ path: path.join(out, `${label}-${state}-${profile}.jpg`), quality: 76, animations: "disabled" });
    }
  };
  try {
    await prepare(page, theme, zoom, errors);
    const firstCount = $(".flashcards-overview dd").first();
    assert.equal(await firstCount.innerText(), String(total));
    const catalog = await position(firstCount);
    const start = await position(action("start"));
    const invites = await $('[data-flashcard-action="tutorial-open"]:visible, [data-flashcard-action="tutorial-start"]:visible').count();
    assert.equal(invites, label === "antes" ? 2 : 1, profile);
    if (label === "depois") {
      assert.ok(catalog.visible, profile);
      if (zoom === 100) assert.ok(start.visible, profile);
      assert.equal(await firstCount.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getClientRects().length;
      }), 1, profile + " total inteiro");
    }
    await check("inicio");
    assert.equal(await $("#flashcard-pace").inputValue(), "regular");
    if (!(await $("#flashcard-size").isVisible())) await activate($("#flashcard-size-toggle"));
    await $("#flashcard-size").selectOption("50");
    assert.equal(await $("#flashcard-kinds").getAttribute("data-flashcard-new"), "10");
    await $("#flashcard-setup").evaluate(node => node.scrollIntoView({ block: "center" }));
    if (label === "depois") assert.match(await $("#flashcard-pace-note").innerText(), /50 cartões.*Regular.*10 novos.*Livre/);
    await check("regular50");
    await $("#flashcard-pace").selectOption("free");
    assert.equal(await $("#flashcard-kinds").getAttribute("data-flashcard-new"), "50");
    await check("livre50");
    await activate(action("start"));
    await $("#flashcard-question").waitFor();
    await activate(action("reveal"));
    await activate($("#flashcard-rate-recalled"));
    await page.getByText("Cartão 2 de 50", { exact: true }).waitFor();
    const question = await $("#flashcard-question").innerText();
    const session = () => page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), sessionKey);
    const saved = await session();
    assert.equal(saved.queue.length, 50);
    await page.reload();
    await action("resume").waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (label === "depois") assert.equal(await $("#flashcard-setup").isVisible(), false);
    await check("pausa");
    await activate(action("resume"));
    await page.getByText("Cartão 2 de 50", { exact: true }).waitFor();
    assert.equal(await $("#flashcard-question").innerText(), question);
    assert.deepEqual(await session(), saved);
    await activate(action("end"));
    await activate(action("home"));
    assert.equal(await $("#flashcard-size").inputValue(), "20");
    assert.equal(await $("#flashcard-pace").inputValue(), "regular");
    await activate(action("start"));
    // 10 novos, o primeiro esquecido volta uma vez em prática.
    for (let i = 0; i < 11; i++) {
      await $("#flashcard-question:focus").waitFor();
      await page.keyboard.press("Space");
      await $("#flashcard-response").waitFor();
      await page.keyboard.press(i ? "3" : "1");
    }
    await page.getByRole("heading", { name: "Sessão concluída", exact: true }).waitFor();
    assert.match(await $("[data-flashcard-relearning-summary]").innerText(), /1\s+reapresentação/);
    await check("resumo");
    await activate(action("home"));
    await $("#flashcard-setup").waitFor();
    assert.equal(await session(), null);
    await activate($("#flashcard-metrics-toggle"));
    await $(".flashcards-metrics").evaluate(node => node.scrollIntoView({ block: "center" }));
    await check("progresso");
    if (!(await $(".flashcards-modes").evaluate(n => n.open))) await activate($("#flashcard-modes-toggle"));
    await activate($('.flashcards-modes [data-value="domain"]'));
    await $("#flashcard-domain").selectOption("2");
    await $("#flashcard-setup").evaluate(node => node.scrollIntoView({ block: "center" }));
    await check("dominio");
    assert.deepEqual(errors, [], profile);
    return { profile, height, catalog, start, invites, overflow };
  } finally {
    await page.close();
  }
}

try {
  await mkdir(out, { recursive: true });
  const profiles = [];
  const baseline = label === "depois"
    ? JSON.parse(await readFile(path.join(out, "medicoes-antes.json"), "utf8")).profiles
    : null;
  for (const width of [320, 390, 768, 1440]) {
    for (const zoom of [100, 200]) {
      for (const [name, theme] of Object.entries({ claro: "light", escuro: "dark", sistema: "system" })) {
        const record = await measure(width, zoom, name, theme);
        if (baseline && width <= 390 && zoom === 200) {
          const original = baseline.find(item => item.profile === record.profile);
          assert.ok(record.start.top <= original.start.top, record.profile + " aumentou a rolagem até o início");
        }
        console.log(record.profile, record.catalog, record.start);
        profiles.push(record);
      }
    }
  }
  await writeFile(path.join(out, `medicoes-${label}.json`), JSON.stringify({
    chromium: browser.version(), sha256, total, profiles,
  }, null, 2) + "\n");
} finally {
  await browser.close();
}
