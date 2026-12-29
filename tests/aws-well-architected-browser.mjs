// #327, Laboratório de arquitetura: verifica a ficha publicada em uma origem local, com conta e exame sintéticos.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import {
  wellArchitectedPillars, wellArchitectedPrinciples, wellArchitectedScenarios as wellArchitectedCases,
} from "../frontend/data/aws-library/visual/well-architected-v2.js";
import { comparisonPath, getComparison } from "../frontend/aws-comparisons/index.js";
import { flashcardRoute } from "../frontend/aws-flashcards-navigation.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";

const require = createRequire(import.meta.url);
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const prefix = "/releases/well-architected-v2/";
const route = "clf-c02/fundamentos/well-architected";
const learner = { userId: "wa-v2-aluna", email: "wa-v2@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});

let browser, navigationWebKit, origin;
before(async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch();
  if (process.env.WA_NAV_WEBKIT === "1") navigationWebKit = await webkit.launch();
});
after(async () => {
  await navigationWebKit?.close();
  await browser?.close();
  if (server.listening) await new Promise((resolve) => server.close(resolve));
});

async function open(t, {
  engine = browser, viewport = { width: 1440, height: 900 }, colorScheme = "light", hasTouch = false,
  reducedMotion = "no-preference", deviceScaleFactor = 1, textScale = 1, blockFont = false, exam, unreadable, firstBank,
} = {}) {
  const context = await engine.newContext({
    viewport, colorScheme, hasTouch, reducedMotion, deviceScaleFactor, locale: "pt-BR", serviceWorkers: "block",
  });
  const errors = [];
  const external = [];
  const blockedFonts = [];
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
  await context.route("**/*", async (intercept) => {
    const request = intercept.request();
    const url = new URL(request.url());
    if (url.origin !== origin) {
      external.push(url.href);
      return intercept.abort();
    }
    if (blockFont && url.pathname.endsWith("/fonts/inter-latin.woff2")) {
      blockedFonts.push(url.pathname);
      return intercept.abort();
    }
    if (url.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (url.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  await context.addInitScript(({ exam, origin, unreadable }) => {
    if (location.origin === origin && unreadable) {
      const get = Storage.prototype.getItem;
      window.blockHistory = true;
      Storage.prototype.getItem = function (key) {
        if (this === localStorage && window.blockHistory && key === unreadable)
          throw new DOMException("Histórico indisponível", "SecurityError");
        return get.call(this, key);
      };
    }
    if (location.origin !== origin) return;
    if (localStorage.getItem("avanca.session")) return;
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "well-architected-fixture", expires: Date.now() + 86_400_000 }));
    if (exam) localStorage.setItem(exam.key, JSON.stringify(exam.model));
  }, { exam, origin, unreadable });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  if (textScale !== 1 && engine === browser) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * textScale, fixed: 13 * textScale } });
  }
  const destination = "?" + new URLSearchParams({ biblioteca: route });
  if (firstBank) {
    await page.goto(origin + prefix + "?" + new URLSearchParams({ simulados: practiceExamPath(firstBank) }));
    await page.locator(".practice-page").waitFor();
    await page.evaluate(async ({ destination, bank }) => {
      const { state } = await import("./state.js");
      if (!state.practice?.storageError || state.practice.model?.bank !== bank || state.practice.model.current)
        throw new Error("A navegação precisa partir do modelo vazio após a falha de leitura.");
      history.pushState({}, "", destination);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, { destination, bank: firstBank.id });
  } else {
    await page.goto(origin + prefix + destination);
  }
  const lab = page.locator('[aria-labelledby="aws-library-foundation-explore"]');
  await lab.waitFor();
  // WebKit não oferece o Page.setFontSizes do Chromium.
  if (textScale !== 1 && engine === navigationWebKit)
    await page.addStyleTag({ content: `html { font-size: ${textScale * 100}% !important; }` });
  return { page, context, lab, blockedFonts };
}

const normalize = (text) => text.replace(/\s+/gu, " ").trim();
const expectVerdict = (text, accepted, where) => {
  assert.match(normalize(text), accepted ? /^Correto[.!]?$/iu : /^(?:Incorreto|Ainda não)[.!]?$/iu, where);
};
const summary = (card) => card.locator(":scope > summary");
const button = (card, id) => card.locator(`button[data-aws-decision-check="${id}"]`);
const radio = (card, index) => card.locator(`input[type="radio"][value="${index}"]`);
const feedback = (card) => card.locator("[data-wa-feedback]");
const revised = (card) => card.locator("[data-wa-after]");
const cardFor = (lab, id) => lab.locator(`details[data-wa-case="${id}"]`);

async function assertUnrevealed(card, { id, options, principles }) {
  assert.equal(await revised(card).count(), 0, id);
  assert.equal(await card.locator("[data-wa-accepted], a.aws-library-official").count(), 0, id);
  const text = normalize(await card.textContent());
  for (const { feedback } of options) assert.ok(!text.includes(normalize(feedback)), id);
  for (const { portuguese: pt, english: en } of principles.map((code) => wellArchitectedPrinciples[code])) {
    assert.ok(!text.includes(normalize(pt)), id);
    assert.ok(!text.includes(normalize(en)), id);
  }
}

async function assertFlows(region, architecture, where) {
  const segments = [architecture, ...(architecture.continuations ?? [])];
  const diagrams = region.locator("figure");
  assert.deepEqual(await diagrams.locator("figcaption").allTextContents(), segments.map(({ caption }) => caption), where);
  for (const [index, { nodes, steps: flow }] of segments.entries()) {
    const diagram = diagrams.nth(index);
    const route = diagram.getByRole("list", { name: "Percurso do fluxo", exact: true });
    const steps = diagram.getByRole("list", { name: "Etapas do fluxo", exact: true });
    assert.deepEqual(await route.locator("li > span:first-child").allTextContents(), nodes.map(({ label }) => label), where);
    assert.deepEqual(await steps.getByRole("listitem").allTextContents(), flow, where);
    assert.equal(await route.locator(".aws-library-flow-arrow").count(), nodes.length - 1, where);
    assert.equal(await route.locator(".aws-flow-figure").count(), nodes.length, where);
  }
}

async function assertFits(lab, where) {
  const problem = await lab.evaluate((section) => {
    const outside = [...section.querySelectorAll("summary, label, button, .wa-jumps a, table, [data-wa-before], [data-wa-after]")]
      .filter((node) => node.getClientRects().length > 0)
      .find((node) => {
        const box = node.getBoundingClientRect();
        return box.left < -1 || box.right > innerWidth + 1 ||
          (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1);
      });
    return { pageOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth), element: outside && [outside.outerHTML.slice(0, 180), outside.clientWidth, outside.scrollWidth] };
  });
  assert.ok(problem.pageOverflow <= 1 && !problem.element, `${where}: ${JSON.stringify(problem)}`);
}

test("#327 · a V2 só revela o resultado após verificar e explica cada alternativa a 1440 px", async (t) => {
  const { page, lab } = await open(t);
  const cards = lab.locator("details[data-wa-case]");
  const ids = await cards.evaluateAll((nodes) => nodes.map((node) => node.dataset.waCase));
  assert.deepEqual(ids, wellArchitectedCases.map(({ id }) => id));
  for (const id of ["A02", "A04", "A06", "B01", "B06", "C01", "C12"]) assert.ok(ids.includes(id), id);
  assert.deepEqual(await lab.locator("details[data-wa-case][open]").evaluateAll((nodes) =>
    nodes.map((node) => node.dataset.waCase)), ids.slice(0, 1));
  const legacy = page.locator("#aws-library-foundation-practice").locator("..");
  assert.equal(await legacy.locator(".aws-decision").count(), 6);
  assert.equal(await page.locator(".aws-concept[data-concept='pillars'] .aws-wa-card").count(), 6);

  for (const item of wellArchitectedCases) {
    const { id, title, options, principles, sources: references } = item;
    const pillars = item.primaryPillars.map((key) => wellArchitectedPillars[key]);
    const card = cardFor(lab, id);
    assert.ok(normalize(await summary(card).innerText()).includes(normalize(title)), id);
    if (!(await card.evaluate((node) => node.open))) await summary(card).click();
    const initial = card.locator("[data-wa-before]");
    await initial.waitFor();
    assert.equal(await lab.locator("details[data-wa-case][open]").count(), 1, id);
    await assertFits(lab, id + " antes");
    await assertFlows(initial, item.beforeArchitecture, id);
    if (id === "C08" || id === "C12") {
      const pilot = card.getByRole("table", { name: "Resultados do piloto", exact: true });
      assert.ok(await pilot.isVisible(), id);
      const rows = await pilot.locator("tr").evaluateAll((rows) =>
        rows.map((row) => [...row.cells].map((cell) => cell.innerText.trim())));
      assert.deepEqual(rows, [item.pilot.columns, ...item.pilot.rows], id);
    }
    if (id === "C12") {
      assert.ok(await card.getByRole("group", {
        name: "Escolha uma alternativa que atenda aos dois limites. Pode haver mais de uma.", exact: true,
      }).isVisible());
    }
    assert.equal(await card.locator("input[type='radio']:checked").count(), 0, id);
    assert.equal(await card.getByRole("radio").count(), options.length, id);
    assert.equal(await feedback(card).getAttribute("role"), "status", id);
    assert.equal(await feedback(card).getAttribute("aria-atomic"), "true", id);
    assert.equal(normalize(await feedback(card).textContent()), "", id);
    await assertUnrevealed(card, item);
    await button(card, id).click();
    assert.match(normalize(await feedback(card).innerText()), /^Escolha\b/iu, id);
    await assertUnrevealed(card, item);

    for (const [index, choice] of options.entries()) {
      const input = radio(card, index);
      assert.equal(await card.getByRole("radio", { name: choice.label, exact: true }).and(input).count(), 1, id);
      await input.check();
      assert.equal(await card.getByRole("radio", { checked: true }).count(), 1, id);
      assert.equal(normalize(await feedback(card).innerText()), "", id);
      await assertUnrevealed(card, item);
      await button(card, id).click();
      expectVerdict(await feedback(card).innerText(), item.accepted.includes(choice.id), `${id}/${index}`);
      await revised(card).waitFor();
      await assertFits(lab, id + " depois");
      const result = normalize(await revised(card).innerText());
      for (const text of [item.secondaryEffects, item.tradeoff, item.afterArchitecture.verification, ...Object.values(item.applications)]) {
        assert.ok(result.includes(normalize(text)), id + " " + text);
      }
      const effects = revised(card).locator(".wa-effects > li");
      const labels = await effects.evaluateAll((nodes) => nodes.map((node) => [
        node.hasAttribute("data-wa-accepted"), node.querySelector("strong").textContent.includes("Sua escolha"),
      ]));
      assert.deepEqual(labels, options.map((option) => [item.accepted.includes(option.id), option === choice]), id);
      const paths = await revised(card).locator("[data-aws-library-path]").evaluateAll((links) =>
        links.map((link) => link.dataset.awsLibraryPath));
      assert.ok(paths.includes("clf-c02/desafios/clf-pilares-well-architected"), id);
      assert.ok(paths.includes(flashcardRoute("clf-c02", item.relatedRefs)), id);
      for (const ref of item.relatedRefs) {
        if (ref === "f:well-architected") continue;
        const [kind, slug] = ref.split(":");
        const path = kind === "c" ? comparisonPath(getComparison(slug)) :
          kind === "s" ? "clf-c02/" + slug : "clf-c02/fundamentos/" + slug;
        assert.ok(paths.includes(path), id + " " + ref);
      }
      for (const option of options) assert.ok(result.includes(normalize(option.feedback)), `${id}/${index}: ${option.label}`);
      assert.ok(await revised(card).getByRole("heading", {
        name: pillars.map((pillar) => pillar.portuguese).join(" e "), exact: true,
      }).isVisible(), id);
      assert.ok(result.includes(pillars.map((pillar) => pillar.english).join(" and ")), id);
      for (const segment of [item.beforeArchitecture, ...(item.beforeArchitecture.continuations ?? [])]) {
        assert.ok(result.includes(normalize(segment.summary)), id + " antes da mudança");
      }
      await assertFlows(revised(card), item.afterArchitecture, `${id}/${index}`);
      assert.deepEqual(await revised(card).locator("a.aws-library-official").evaluateAll((links) =>
        links.map((link) => link.href)), references.map(({ url }) => url), id);
      for (const { portuguese: pt, english: en } of principles.map((code) => wellArchitectedPrinciples[code])) {
        assert.ok(result.includes(normalize(pt)), `${id}/${index}: princípio em português`);
        assert.ok(result.includes(normalize(en)), `${id}/${index}: princípio em inglês`);
      }
    }
  }
});

async function tabTo(page, target) {
  for (let moves = 0; moves < 28; moves += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((node) => node === document.activeElement)) return;
  }
  assert.fail("O destino não foi alcançado pelo teclado.");
}

test("#327 · summary, opções e verificação são operáveis pelo teclado", async (t) => {
  const { page, lab } = await open(t);
  const item = wellArchitectedCases[1];
  const card = cardFor(lab, item.id);
  const toggle = summary(card);
  await toggle.focus();
  await page.keyboard.press("Enter");
  assert.equal(await card.evaluate((node) => node.open), true);
  // Chromium deve enxergar a região antes da primeira resposta, inclusive vazia.
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument", { depth: 0 });
  const { nodeId } = await session.send("DOM.querySelector", {
    nodeId: root.nodeId, selector: `[data-wa-case="${item.id}"] [data-wa-feedback]`,
  });
  const statusNode = async () => {
    const { nodes: [node] } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
    const value = (key) => node.properties?.find(({ name }) => name === key)?.value.value;
    assert.equal(node.ignored, false);
    assert.equal(value("live"), "polite");
    assert.equal(value("atomic"), true);
    return node.backendDOMNodeId;
  };
  const mounted = await statusNode();
  await tabTo(page, radio(card, 0));
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  assert.ok(await radio(card, 1).isChecked());
  await assertUnrevealed(card, item);
  const check = button(card, item.id);
  await tabTo(page, check);
  await page.keyboard.press("Enter");
  expectVerdict(await feedback(card).innerText(), item.accepted.includes(item.options[1].id), item.id);
  assert.equal(await statusNode(), mounted);
  assert.equal(await card.locator('[role="status"], [role="alert"], [aria-live]').count(), 1);
  assert.ok(await check.evaluate((node) => node === document.activeElement && node.matches(":focus-visible")));
});

// Posicionar só antes da ativação. Um click/tap de Locator ou o foco no próximo
// controle rolariam a página por conta própria e poderiam esconder o salto.
async function openAtVisibleTitle(t, page, lab, id, input, clipped = false) {
  const title = summary(cardFor(lab, id));
  const keyboard = input === "Enter" || input === "Space";
  const before = await title.evaluate(async (node, { keyboard, clipped }) => {
    if (keyboard) node.focus({ preventScroll: true });
    const target = clipped ? -8 : Math.floor(innerHeight / 3);
    scrollBy({ top: node.getBoundingClientRect().top - target, behavior: "instant" });
    await new Promise(requestAnimationFrame);
    const { left, top, width, height } = node.getBoundingClientRect();
    return { top, x: left + width / 2, y: top + height / 2 };
  }, { keyboard, clipped });
  assert.equal(before.top < 0, clipped);
  if (input === "touch") await page.touchscreen.tap(before.x, before.y);
  else if (input === "mouse") await page.mouse.click(before.x, before.y);
  else await page.keyboard.press(input);
  const after = await title.evaluate(async (node) => {
    await new Promise(requestAnimationFrame);
    const first = node.getBoundingClientRect().top;
    await new Promise(requestAnimationFrame);
    const { top, bottom } = node.getBoundingClientRect();
    const limit = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom);
    return { first, top, bottom, limit, open: node.parentElement.open,
      focused: node === document.activeElement, visibleFocus: node.matches(":focus-visible") };
  });
  const result = `${id} (${input}) y=${before.top} → ${after.first} → ${after.top}`;
  t.diagnostic(result);
  assert.ok(after.open && after.top >= 0 && after.bottom <= after.limit, result);
  if (!clipped) assert.ok(Math.abs(after.first - before.top) <= 1 && Math.abs(after.top - before.top) <= 1, result);
  assert.ok(after.focused, result);
  if (keyboard) assert.ok(after.visibleFocus, result);
  assert.equal(await lab.locator("details[data-wa-case][open]").count(), 1);
}

for (const [width, height, mode] of [[320, 800, "light"], [390, 844, "dark"], [768, 1024, "system"], [1440, 900, "light"]]) {
  for (const textScale of [1, 2]) {
    test(`#327 · título estável a ${width} px, texto ${textScale * 100}%, ${mode}`, async (t) => {
      const { page, lab } = await open(t, {
        engine: navigationWebKit ?? browser, viewport: { width, height }, textScale, hasTouch: true,
        reducedMotion: textScale === 2 ? "reduce" : "no-preference",
      });
      if (mode !== "system") await page.getByRole("combobox", { name: "Aparência", exact: true }).selectOption(mode);
      await page.evaluate(async () => { await document.fonts.ready; });
      assert.equal(await page.locator("html").evaluate((node) => parseFloat(getComputedStyle(node).fontSize)), 16 * textScale);
      const first = cardFor(lab, "A01");
      await radio(first, 1).check();
      await button(first, "A01").click();
      await revised(first).waitFor();
      await openAtVisibleTitle(t, page, lab, "A02", width < 768 ? "touch" : "mouse");
      await openAtVisibleTitle(t, page, lab, "B01", "Enter");
      await openAtVisibleTitle(t, page, lab, "C12", "Space");
      await openAtVisibleTitle(t, page, lab, "A01", "touch", true);
      assert.ok(await radio(first, 1).isChecked());
      assert.ok(await revised(first).isVisible());
      await openAtVisibleTitle(t, page, lab, "A02", "Enter");
    });
  }
}

test("#327 · atalhos e avanço por teclado focam o caso de destino sem perder a seleção ao mudar o tema", async (t) => {
  const { page, lab } = await open(t);
  const follow = async (container, id) => {
    const link = container.locator(`a[data-aws-library-section="wa-${id}"]`).first();
    await link.focus();
    await page.keyboard.press("Enter");
    const card = cardFor(lab, id);
    await card.locator("[data-wa-before]").waitFor();
    assert.equal(await lab.locator("details[data-wa-case][open]").count(), 1, id);
    assert.ok(await summary(card).evaluate((node) => node.matches(":focus-visible") &&
      parseFloat(getComputedStyle(node).outlineWidth) >= 2), id);
    return card;
  };
  const appearance = page.getByRole("combobox", { name: "Aparência", exact: true });
  assert.equal(await appearance.inputValue(), "system");
  const first = await follow(lab, "B01");
  await tabTo(page, radio(first, 0));
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await tabTo(page, button(first, "B01"));
  await page.keyboard.press("Enter");
  expectVerdict(await feedback(first).innerText(), true, "B01");
  for (const mode of ["dark", "light", "system"]) {
    await appearance.selectOption(mode);
    if (mode === "system") await page.emulateMedia({ colorScheme: "dark" });
    await page.locator(`html[data-theme="${mode === "light" ? "light" : "dark"}"]`).waitFor();
    assert.ok(await radio(first, 1).isChecked());
    assert.ok(await revised(first).isVisible());
  }
  await follow(first, "B02");
  await follow(lab, "C01");
  const archive = ["C05", "C07", "C09", "C11"];
  let current = cardFor(lab, archive[0]);
  await summary(current).focus();
  await page.keyboard.press("Enter");
  for (const [index, id] of archive.entries()) {
    await tabTo(page, radio(current, 0));
    await page.keyboard.press("Space");
    await tabTo(page, button(current, id));
    await page.keyboard.press("Enter");
    const review = revised(current);
    await review.waitFor();
    for (const other of archive.filter((key) => key !== id)) {
      assert.ok(await review.locator(`a[data-aws-library-section="wa-${other}"]`).isVisible(), id + " → " + other);
    }
    if (archive[index + 1]) current = await follow(review, archive[index + 1]);
  }
});

for (const scenario of ["A01", "B03", "C12"]) {
  test(`#327 · ${scenario} protege a verificação e mantém o foco quando outra aba inicia exame`, async (t) => {
    await checkExamGuard(t, scenario);
  });
}

async function checkExamGuard(t, scenario) {
  const [exam] = practiceExamsFor("clf-c02", "easy");
  const key = practiceKey(learner.email, exam.id);
  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { mode: "exam" }, Date.now() - 1000));
  const { page, context, lab } = await open(t, { exam: { key, model } });
  const item = wellArchitectedCases.find(({ id }) => id === scenario);
  const { id, options, principles } = item;
  const card = cardFor(lab, id);
  if (!await card.evaluate((node) => node.open)) await summary(card).click();
  const check = button(card, id);
  const status = feedback(card);
  const wrong = options.findIndex((option) => !item.accepted.includes(option.id));
  const correct = options.findIndex((option) => item.accepted.includes(option.id));
  const assertBlocked = async () => {
    assert.equal(await lab.locator("[data-wa-case] [data-challenge-hints]:not([hidden])").count(), 0, id);
    for (const locator of [check, status, revised(card)]) assert.equal(await locator.isVisible(), false, id);
    const visible = normalize(await card.innerText());
    for (const { feedback } of options) assert.ok(!visible.includes(normalize(feedback)), id);
    for (const { portuguese: pt, english: en } of principles.map((code) => wellArchitectedPrinciples[code])) {
      assert.ok(!visible.includes(normalize(pt)), id);
      assert.ok(!visible.includes(normalize(en)), id);
    }
    assert.equal(await card.getByRole("radio").count(), options.length, id);
  };

  // A primeira renderização já conhece a tentativa sintética que foi criada antes da navegação.
  await assertBlocked();
  await radio(card, wrong).check();
  await check.evaluate((node) => node.click());
  assert.equal(normalize(await status.textContent()), "", id);
  await assertBlocked();

  const other = await context.newPage();
  await other.goto(origin + prefix + "?" + new URLSearchParams({ biblioteca: "clf-c02/sns" }));
  const finish = () => other.evaluate((key) => localStorage.removeItem(key), key);
  const begin = () => other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
  await page.bringToFront();

  await finish();
  await check.waitFor();
  const selected = radio(card, correct);
  await selected.check();
  await check.focus();
  await page.keyboard.press("Enter");
  await revised(card).waitFor();
  expectVerdict(await status.innerText(), true, id);
  assert.ok(normalize(await revised(card).innerText()).includes(normalize(options[correct].feedback)));

  // O retorno já revelado é recolhido quando outra aba começa a prova.
  await begin();
  await check.waitFor({ state: "hidden" });
  await assertBlocked();
  assert.ok(await selected.evaluate((node) =>
    node.checked && node === document.activeElement && node.matches(":focus-visible")), id);

  await finish();
  await check.waitFor();
  await radio(card, wrong).check();
  await check.click();
  await revised(card).waitFor();
  expectVerdict(await status.innerText(), false, id);
  assert.ok(normalize(await revised(card).innerText()).includes(normalize(options[wrong].feedback)));
  await other.close();
}

test("#327 · falha de vínculo durante o evento de outra aba recolhe a revisão já aberta", async (t) => {
  const { page, context, lab } = await open(t);
  const card = cardFor(lab, "A01");
  const check = button(card, "A01");
  await assertRemoteLabAvailable(page);
  const other = await context.newPage();
  await other.goto(origin + prefix + "?" + new URLSearchParams({ biblioteca: "clf-c02/sns" }));
  await page.bringToFront();
  await check.focus();
  const model = freshPractice();
  assert.ok(startPractice(model, { mode: "exam", timeLimitMinutes: null }));
  const key = practiceKey(learner.email, model.bank);
  await page.evaluate(({ key, binding }) => {
    const read = Storage.prototype.getItem;
    window.blockHistory = true;
    Storage.prototype.getItem = function (name) {
      if (this === localStorage && name === binding && window.blockHistory) {
        window.deniedBinding = true;
        throw new DOMException("Vínculo indisponível", "SecurityError");
      }
      return read.call(this, name);
    };
    window.addEventListener("storage", (event) => {
      if (event.key === key) window.examEvent = true;
    });
  }, { key, binding: "avanca.practice-owner.v1." + encodeURIComponent(learner.email) });
  await other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
  await page.waitForFunction(() => window.examEvent && window.deniedBinding);
  assert.equal(await revised(card).isVisible(), false, "O evento precisa recolher a revisão sem outro clique.");
  assert.equal(await check.isVisible(), false);
  assert.ok(await card.locator("input:checked").evaluate((node) => node === document.activeElement));
  await page.evaluate(() => { window.blockHistory = false; });
  await check.evaluate((node) => node.click());
  assert.equal(await revised(card).isVisible(), false);
  assert.ok(finishPractice(model));
  await other.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key, model });
  await check.waitFor();
  await assertRemoteLabAvailable(page);
});

test("#327 · só a conclusão do mesmo exame em outra aba supera uma gravação que falhou", async (t) => {
  const [a, b] = practiceExamsFor("clf-c02", "easy");
  const key = practiceKey(learner.email, a.id);
  const model = freshPractice(a.id);
  assert.ok(startPractice(model, { mode: "exam", timeLimitMinutes: null }, Date.now() - 2000));
  const { page, context, lab } = await open(t, { exam: { key, model } });
  const visit = (params) => page.evaluate((query) => {
    history.pushState({}, "", query);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, "?" + new URLSearchParams(params));
  await visit({ simulados: practiceExamPath(a) });
  await page.getByRole("button", { name: "Continuar simulado", exact: true }).click();
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (this === localStorage && name === key) {
        window.writeDenied = true;
        throw new DOMException("Espaço indisponível", "QuotaExceededError");
      }
      return write.call(this, name, value);
    };
  }, key);
  const action = (name) => page.locator(`[data-practice-action="${name}"]`).click();
  await action("flag");
  assert.ok(await page.evaluate(() => window.writeDenied));
  await visit({ simulados: practiceExamPath(b) });
  for (const name of ["setup", "start", "request-finish", "finish"]) await action(name);
  await page.getByRole("heading", { name: /Resultado do simulado/ }).waitFor();
  await visit({ biblioteca: route });
  await lab.waitFor();
  await assertRemoteLabBlocked(page, "Ainda existe uma prova sem prazo.");
  const other = await context.newPage();
  await other.goto(origin + prefix + "?" + new URLSearchParams({ biblioteca: "clf-c02/sns" }));
  await page.bringToFront();
  const publish = async (terminal) => {
    await page.evaluate((key) => {
      window.finishedId = null;
      window.addEventListener("storage", (event) => {
        if (event.key === key) window.finishedId = JSON.parse(event.newValue).current.id;
      }, { once: true });
    }, key);
    await other.evaluate(({ key, terminal }) => localStorage.setItem(key, JSON.stringify(terminal)), { key, terminal });
    await page.waitForFunction((id) => window.finishedId === id, terminal.current.id);
  };
  const unrelated = freshPractice(a.id);
  assert.ok(startPractice(unrelated, { mode: "exam" }));
  assert.notEqual(unrelated.current.id, model.current.id);
  assert.ok(finishPractice(unrelated));
  await publish(unrelated);
  await assertRemoteLabBlocked(page, "Concluir outro ID do mesmo banco não encerra a prova desta aba.");
  assert.ok(finishPractice(model));
  await publish(model);
  assert.ok(await button(cardFor(lab, "A01"), "A01").isVisible(), "A conclusão do mesmo ID deve reabrir o laboratório.");
  await assertRemoteLabAvailable(page);
});

for (const source of ["vínculo", "tentativa", "tentativa após visitar Simulados"]) {
  test(`#327 · erro local ao ler ${source} protege a decisão até confirmar o fim do exame`, async (t) => {
    const [exam] = practiceExamsFor("clf-c02", "easy");
    const key = practiceKey(learner.email, exam.id);
    const model = freshPractice(exam.id);
    assert.ok(startPractice(model, { mode: "exam" }, Date.now() - 1000));
    const unreadable = source === "vínculo" ? "avanca.practice-owner.v1." + encodeURIComponent(learner.email) : key;
    const { page, lab } = await open(t, { exam: { key, model }, unreadable,
      firstBank: source.includes("Simulados") ? exam : null });
    const item = wellArchitectedCases[0];
    const card = cardFor(lab, item.id);
    const check = button(card, item.id);
    await radio(card, 1).check();
    assert.equal(await check.isVisible(), false);
    await check.evaluate((node) => node.click());
    await assertUnrevealed(card, item);
    assert.equal(await feedback(card).textContent(), "");
    // Voltar a ler não basta enquanto o exame armazenado continua ativo.
    await page.evaluate((key) => {
      window.blockHistory = false;
      if (!localStorage.getItem(key)) throw new Error("Exame local ausente");
      window.dispatchEvent(new StorageEvent("storage", { key }));
    }, key);
    assert.equal(await check.isVisible(), false);
    await page.evaluate((key) => {
      localStorage.removeItem(key);
      window.dispatchEvent(new StorageEvent("storage", { key }));
    }, key);
    await check.click();
    expectVerdict(await feedback(card).textContent(), true, item.id);
    await revised(card).waitFor();
    // Uma falha posterior de leitura também bloqueia uma nova tentativa, mesmo sem evento de storage.
    await page.evaluate(() => { window.blockHistory = true; });
    await check.click();
    assert.equal(await check.isVisible(), false);
    assert.equal(await revised(card).isVisible(), false);
  });
}

const layouts = [
  { name: "768 em tema do sistema", viewport: { width: 768, height: 1024 } },
  { name: "390 escuro com toque e movimento reduzido", viewport: { width: 390, height: 844 },
    colorScheme: "dark", hasTouch: true, reducedMotion: "reduce" },
  { name: "320 claro com texto a 200%", viewport: { width: 320, height: 844 }, textScale: 2 },
  { name: "320 por 256 escuro, reflow equivalente a 400% e fonte alternativa",
    viewport: { width: 320, height: 256 }, colorScheme: "dark", deviceScaleFactor: 4, blockFont: true },
];

for (const { name, ...layout } of layouts) {
  test(`#327 · ${name} mantém controles e diagramas dentro da ficha`, async (t) => {
    const { page, lab, blockedFonts } = await open(t, layout);
    await page.evaluate(async () => { await document.fonts.ready; });
    const metrics = await page.evaluate(() => ({
      viewport: { width: innerWidth, height: innerHeight }, dpr: devicePixelRatio,
      font: parseFloat(getComputedStyle(document.documentElement).fontSize),
      theme: document.documentElement.dataset.theme,
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    }));
    assert.deepEqual(metrics, {
      viewport: layout.viewport,
      dpr: layout.deviceScaleFactor ?? 1,
      font: 16 * (layout.textScale ?? 1),
      theme: layout.colorScheme ?? "light",
      reduced: layout.reducedMotion === "reduce",
    });
    if (layout.blockFont) assert.ok(blockedFonts.length > 0, "a fonte web deve ter sido bloqueada pela fixture");

    for (const item of wellArchitectedCases) {
      const card = cardFor(lab, item.id);
      if (!await card.evaluate((node) => node.open)) {
        if (layout.hasTouch) await summary(card).tap();
        else await summary(card).click();
      }
      await card.locator("[data-wa-before]").waitFor();
      await assertFits(lab, `${name}, antes`);
      const right = item.options.findIndex((option) => item.accepted.includes(option.id));
      const check = button(card, item.id);
      if (layout.hasTouch) {
        await radio(card, right).tap();
        await check.tap();
      } else {
        await radio(card, right).check();
        await check.click();
      }
      expectVerdict(await feedback(card).innerText(), true, name);
      await revised(card).waitFor();
      await assertFits(lab, `${name}, depois`);
      const split = await card.evaluate((root) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const words = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of node.data.matchAll(/\b(?:CloudWatch|CloudFront|Systems|Manager|Automation|disponibilidade)\b/giu)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (new Set([...range.getClientRects()].map((rect) => rect.top)).size > 1) words.push(match[0]);
          }
        }
        return words;
      });
      assert.deepEqual(split, [], `${name}, ${item.id}`);
      await summary(card).click();
    }
  });
}

// Captura opcional no mesmo build e com o mesmo isolamento de rede dos testes.
if (process.env.WA_EVIDENCE_DIR) {
  const output = process.env.WA_EVIDENCE_DIR;
  const capture = async (target, file) => {
    await mkdir(output, { recursive: true });
    await target.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await target.screenshot({ path: path.join(output, file + ".jpg"), quality: 90, animations: "disabled" });
  };
  test("#327 · evidências de leitura e de decisão", async (t) => {
    const { page, lab } = await open(t, { viewport: { width: 1366, height: 1440 } });
    await page.evaluate(() => document.fonts.ready);
    const api = cardFor(lab, "A02");
    await summary(api).click();
    await capture(api, "desktop");
    await radio(api, 1).check();
    await button(api, "A02").click();
    await capture(revised(api), "revisao");
    await page.setViewportSize({ width: 1440, height: 1800 });
    const manuals = cardFor(lab, "B01");
    await summary(manuals).click();
    await capture(manuals, "b01-decisao");
    await radio(manuals, 1).check();
    await button(manuals, "B01").click();
    await capture(revised(manuals), "b01-revisao");
    for (const id of ["C05", "C07", "C12"]) {
      const card = cardFor(lab, id);
      await summary(card).click();
      await capture(card, id.toLowerCase() + "-decisao");
      if (id === "C12") {
        await radio(card, 1).check();
        await button(card, id).click();
        await capture(revised(card), "c12-revisao");
      }
    }
    await page.setViewportSize({ width: 768, height: 1600 });
    const files = cardFor(lab, "B06");
    await summary(files).click();
    await capture(files, "b06-tablet");
    const mobile = await open(t, { viewport: { width: 390, height: 1360 }, colorScheme: "dark", hasTouch: true });
    await mobile.page.evaluate(() => document.fonts.ready);
    const batch = cardFor(mobile.lab, "A06");
    await summary(batch).tap();
    await capture(batch, "mobile");
    await mobile.page.setViewportSize({ width: 390, height: 1800 });
    const idle = cardFor(mobile.lab, "B03");
    await summary(idle).tap();
    await capture(idle, "b03-celular");
    const pdf = cardFor(mobile.lab, "C08");
    await summary(pdf).tap();
    await capture(pdf, "c08-celular");
    const enlarged = await open(t, { viewport: { width: 320, height: 3200 }, textScale: 2, reducedMotion: "reduce" });
    await enlarged.page.evaluate(() => document.fonts.ready);
    const repeated = cardFor(enlarged.lab, "C11");
    await summary(repeated).click();
    await capture(repeated.locator("[data-wa-before]"), "c11-texto-200");
    const small = await open(t, { viewport: { width: 320, height: 256 }, deviceScaleFactor: 4, reducedMotion: "reduce" });
    await small.page.evaluate(() => document.fonts.ready);
    const az = cardFor(small.lab, "A05");
    await summary(az).click();
    await radio(az, 1).check();
    await button(az, "A05").click();
    // A área de leitura é menor que a figura. Documente a primeira tela com a navegação fixa real.
    await revised(az).locator("figure").first().evaluate((node) => node.scrollIntoView({ block: "start", behavior: "instant" }));
    await small.page.screenshot({ path: path.join(output, "reflow.jpg"), quality: 90 });
  });
}

const remoteProgressPath = "/learning/clf-c02/progress";
const remoteLabPath = "/?" + new URLSearchParams({ biblioteca: route });
const remoteCase = (page, id = "A01") => cardFor(page.locator('[aria-labelledby="aws-library-foundation-explore"]'), id);
const remoteSynced = (page) => page.locator("#learning-sync-status").getByText("Sincronizado", { exact: true }).waitFor();

async function assertRemoteLabBlocked(page, where, id = "A01") {
  const card = remoteCase(page, id);
  if (!await card.evaluate((node) => node.open)) await summary(card).click();
  const check = button(card, id);
  const status = feedback(card);
  await radio(card, 0).check();
  await check.evaluate((node) => node.click());
  assert.deepEqual({
    verificationVisible: await check.isVisible(),
    statusVisible: await status.isVisible(),
    status: normalize(await status.textContent()),
    reviews: await revised(card).count(),
    accepted: await card.locator("[data-wa-accepted]").count(),
  }, { verificationVisible: false, statusVisible: false, status: "", reviews: 0, accepted: 0 }, where);
}

async function assertRemoteLabAvailable(page, scenario = "A01") {
  const card = remoteCase(page, scenario);
  if (!await card.evaluate((node) => node.open)) await summary(card).click();
  const item = wellArchitectedCases.find(({ id }) => id === scenario);
  const index = item.options.findIndex(({ id }) => item.accepted.includes(id));
  await radio(card, index).check();
  await button(card, item.id).click();
  expectVerdict(await feedback(card).innerText(), true, item.id);
  await revised(card).waitFor();
  assert.equal(await card.locator("[data-wa-accepted]").count(), item.accepted.length);
}

test("#327 · histórico remoto pendente bloqueia o laboratório até o primeiro GET", { timeout: 40_000 }, async (t) => {
  const { learningFixture } = await import("./fixtures/learning-browser.mjs");
  const fixture = await learningFixture(t);
  const context = await fixture.context("wa-history-pending");
  const page = await context.newPage();
  const requested = Promise.withResolvers();
  const release = Promise.withResolvers();
  await page.route((url) => url.pathname === remoteProgressPath && url.searchParams.get("kind") === "attempt"
    && !url.searchParams.has("id"), async (intercept) => {
    requested.resolve(intercept.request().method());
    await release.promise;
    await intercept.continue();
  }, { times: 1 });
  try {
    await page.goto(fixture.origin + remoteLabPath);
    assert.equal(await requested.promise, "GET");
    for (const id of ["A01", "B05", "C12"]) {
      await assertRemoteLabBlocked(page, "A leitura do histórico da conta ainda está pendente.", id);
    }
  } finally {
    release.resolve();
  }
  await remoteSynced(page);
  for (const id of ["A01", "B05", "C12"]) await assertRemoteLabAvailable(page, id);
});

test("#327 · criação remota de exame bloqueia o laboratório antes e depois do ACK", { timeout: 40_000 }, async (t) => {
  const { learningFixture } = await import("./fixtures/learning-browser.mjs");
  const { practiceModePath } = await import("../frontend/practice-navigation.js");
  const fixture = await learningFixture(t);
  const owner = "wa-exam-create-pending";
  const quick = "?" + new URLSearchParams({ simulados: practiceModePath("clf-c02", "quick") });
  const { page } = await fixture.open(owner, quick);
  await remoteSynced(page);

  const persisted = Promise.withResolvers();
  const release = Promise.withResolvers();
  const isAttemptCreation = (request) => request.method() === "POST" &&
    request.postDataJSON()?.kind === "attempt" && request.postDataJSON()?.action === "create";
  await page.route((url) => url.pathname === remoteProgressPath && !url.search, async (intercept) => {
    if (!isAttemptCreation(intercept.request())) return intercept.continue();
    const response = await intercept.fetch();
    persisted.resolve({ command: intercept.request().postDataJSON(), status: response.status() });
    await release.promise;
    return intercept.fulfill({ response });
  });

  let ack;
  let attemptId;
  try {
    await page.getByRole("combobox", { name: "Modo", exact: true }).selectOption("exam");
    await page.getByRole("button", { name: "Iniciar treino", exact: true }).click();
    const { command, status } = await persisted.promise;
    attemptId = command.id;
    assert.equal(command.data.mode, "exam");
    assert.equal(status, 200);
    const { body, status: readStatus } = await fixture.api(owner, { kind: "attempt", id: attemptId });
    assert.equal(readStatus, 200);
    assert.equal(body.record.id, attemptId);
    assert.equal(body.record.data.mode, "exam");
    assert.equal(body.record.data.status, "active");

    // A navegação interna mantém a criação pendente na mesma aba.
    await page.evaluate((destination) => {
      history.pushState({}, "", destination);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, remoteLabPath);
    await remoteCase(page).waitFor();
    assert.ok(await page.evaluate(async ({ owner, attemptId }) => {
      const { learningSession } = await import("/learning-sync.js");
      return learningSession(owner)?.pending("attempt", attemptId).some(({ command, status }) =>
        command.action === "create" && status !== "conflict");
    }, { owner, attemptId }), "O navegador ainda aguarda o ACK da criação persistida no servidor.");
    await assertRemoteLabBlocked(page, "O servidor criou o exame, mas o navegador ainda aguarda o ACK.");
    ack = page.waitForResponse((response) => new URL(response.url()).pathname === remoteProgressPath &&
      isAttemptCreation(response.request()));
  } finally {
    release.resolve();
  }

  assert.equal((await ack).status(), 200);
  await remoteSynced(page);
  await assertRemoteLabBlocked(page, "O exame segue ativo após o ACK.");

  await page.goto(fixture.origin + "/?simulados=clf-c02");
  await page.locator(`[data-practice-entry="resume"][data-practice-result="${attemptId}"]`).click();
  await page.getByRole("heading", { name: "Questão 1 de 10", exact: true }).waitFor();
  await page.locator('[data-practice-action="request-finish"]').click();
  await page.locator('[data-practice-action="finish"]').click();
  await page.getByRole("heading", { name: "Resultado do treino", exact: true }).waitFor();
  await remoteSynced(page);
  assert.equal((await fixture.api(owner, { kind: "attempt", id: attemptId })).body.record.data.status, "completed");
  await page.goto(fixture.origin + remoteLabPath);
  await remoteSynced(page);
  await assertRemoteLabAvailable(page);
});
