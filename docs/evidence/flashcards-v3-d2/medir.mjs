import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve, sep } from "node:path";

const [worktree, evidence, ...ids] = process.argv.slice(2);
if (!worktree || !evidence) {
  throw new Error("Uso: node legibilidade-d2.mjs WORKTREE EVIDÊNCIAS [ID...]");
}
const repository = resolve(worktree);
const dist = resolve(repository, "frontend/dist");
const directory = resolve(evidence);
const { chromium } = createRequire(join(repository, "package.json"))("playwright");
const types = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png",
};
const deckBytes = await readFile(join(dist, "data/aws-flashcards/deck.json"));
const { cards } = JSON.parse(deckBytes);
const targets = ids.length ? ids.map((id) => cards.find((card) => card.id === id)) :
  cards.filter(({ id }) => id.startsWith("d2-"));
assert.ok(targets.length && targets.every((card) => card?.domain === "2"));
assert.equal(new Set(targets.map(({ id }) => id)).size, targets.length);

function longest(text) {
  return Math.max(...text.match(/\p{L}[\p{L}\p{M}\p{N}]*/gu).map((word) => word.length));
}
// Capturas de uma resposta por tarefa e tema. Todos os alvos têm medições.
const captureIds = new Set([...new Set(targets.map(({ task }) => task))].map((task) => {
  const ranked = targets.filter((card) => card.task === task)
    .sort((left, right) => longest(right.answer) - longest(left.answer) || right.answer.length - left.answer.length);
  return ranked[0].id;
}));

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://127.0.0.1");
  const file = resolve(dist, "." + (pathname === "/" ? "/index.html" : pathname));
  if (request.method !== "GET" || !file.startsWith(dist + sep)) return response.writeHead(404).end();
  try {
    const bytes = await readFile(file);
    response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" }).end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const params = new URLSearchParams({ demo: "1", biblioteca: "clf-c02/flashcards" });

async function measure(page, selectors) {
  return page.evaluate(async (selectors) => {
    await document.fonts.ready;
    const inspected = [], split = [], overflow = [];
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const box = element.getBoundingClientRect();
      const range = new Range();
      inspected.push({ selector, font: getComputedStyle(element).fontSize, width: box.width });
      for (let node; (node = walker.nextNode());) {
        for (const match of node.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rectangles = [...range.getClientRects()];
          if (new Set(rectangles.map(({ top }) => Math.round(top))).size > 1) split.push(match[0]);
          if (rectangles.some(({ left, right }) => left < Math.max(0, box.left) - 1 || right > Math.min(innerWidth, box.right) + 1)) {
            overflow.push(match[0]);
          }
        }
      }
    }
    return {
      viewport: [innerWidth, innerHeight], width: document.documentElement.scrollWidth,
      rootFont: getComputedStyle(document.documentElement).fontSize,
      theme: document.documentElement.dataset.theme, focus: document.activeElement.id,
      inspected, split, overflow,
    };
  }, selectors);
}

function check(metrics, scheme) {
  assert.deepEqual(metrics.viewport, [320, 844]);
  assert.equal(metrics.rootFont, "32px");
  assert.equal(metrics.theme, scheme);
  assert.ok(metrics.width <= 321);
  assert.deepEqual(metrics.split, []);
  assert.deepEqual(metrics.overflow, []);
}

let browser;
const measurements = [], failures = [];
try {
  await mkdir(directory, { recursive: true });
  browser = await chromium.launch();
  for (const scheme of ["light", "dark"]) {
    for (const card of targets) {
      const context = await browser.newContext({ viewport: { width: 320, height: 844 }, colorScheme: scheme, locale: "pt-BR" });
      try {
        await context.route("**/*", (request) => new URL(request.request().url()).origin === origin ? request.continue() : request.abort());
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Page.enable");
        await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
        await page.goto(`${origin}/?${params}`);
        await page.locator(".flashcards-modes > summary").press("Enter");
        await page.getByRole("button", { name: /^Explorar todos os cartões/ }).press("Enter");
        await page.getByLabel("Buscar cartões").fill(card.question);
        await page.getByText("1 cartão nesta sessão.", { exact: true }).waitFor();
        await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).press("Enter");
        const question = page.locator("[data-flashcard-question]");
        await question.waitFor();
        assert.equal(await question.innerText(), card.question);
        assert.equal(await page.locator("[data-flashcard-answer]").count(), 0);
        assert.equal(await page.locator("[data-flashcard-rating]").count(), 0);
        const before = await measure(page, ["[data-flashcard-question]"]);
        await page.getByRole("button", { name: "Revelar resposta", exact: true }).press("Enter");
        const answer = page.locator("#flashcard-response");
        await answer.waitFor();
        assert.equal(await answer.innerText(), card.answer);
        assert.equal(await page.locator("[data-flashcard-answer] > p:not(.flashcard-answer-label)").innerText(), card.explanation);
        const after = await measure(page, ["#flashcard-response", "[data-flashcard-answer] > p:not(.flashcard-answer-label)"]);
        measurements.push({ id: card.id, task: card.task, scheme, before, after });
        check(before, scheme);
        check(after, scheme);
        assert.equal(after.focus, "flashcard-response");
        if (captureIds.has(card.id)) {
          await answer.evaluate((node) => node.scrollIntoView({ block: "start" }));
          const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
          await writeFile(join(directory, `${card.id}-320-200-${scheme}.png`), Buffer.from(shot.data, "base64"));
        }
      } catch (error) {
        failures.push({ id: card.id, scheme, message: error.message });
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}

const sha256 = createHash("sha256").update(deckBytes).digest("hex");
await writeFile(join(directory, "legibilidade-d2.json"), JSON.stringify({ sha256, cases: targets.length * 2, measurements, failures }, null, 2) + "\n");
assert.deepEqual(failures, []);
console.log(`${measurements.length} casos a 320 px e texto a 200%, em Claro e Escuro`);
