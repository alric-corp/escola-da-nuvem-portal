import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

const dist = resolve("frontend/dist");
const evidence = process.env.FLASHCARD_LEGIBILITY_EVIDENCE;
const types = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png",
};
const migrationIds = [
  "concept-migration-rehost", "concept-migration-relocate", "concept-migration-repurchase",
  "concept-migration-replatform", "concept-migration-refactor",
];
const daily = "clf-c02/flashcards";
const migrations = `${daily}/relacionados/f:estrategias-de-migracao`;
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
let browser, origin, cards;

before(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  origin = `http://127.0.0.1:${server.address().port}`;
  ({ cards } = JSON.parse(await readFile(join(dist, "data/aws-flashcards/deck.json"), "utf8")));
  browser = await chromium.launch();
  if (evidence) await mkdir(evidence, { recursive: true });
});

after(async () => {
  await browser?.close();
  await new Promise((done) => server.close(done));
});

async function start(t, route, width, fontSize) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: "dark", locale: "pt-BR" });
  t.after(() => context.close());
  await context.route("**/*", (request) => new URL(request.request().url()).origin === origin ? request.continue() : request.abort());
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: fontSize, fixed: fontSize === 32 ? 26 : 13 } });
  await page.goto(`${origin}/?${new URLSearchParams({ demo: "1", biblioteca: route })}`);
  await page.getByRole("button", { name: "Começar revisão", exact: true }).press("Enter");
  await page.locator("[data-flashcard-question]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(await page.evaluate(() => [
    innerWidth, innerHeight, getComputedStyle(document.documentElement).fontSize, document.documentElement.dataset.theme,
  ]), [width, 844, `${fontSize}px`, "dark"]);
  return { page, cdp, fontSize };
}

async function revealAndMeasure({ page, cdp, fontSize }, cardId, evidenceName) {
  const reveal = page.getByRole("button", { name: "Revelar resposta", exact: true });
  await reveal.waitFor();
  const answer = page.locator("[data-flashcard-answer]");
  assert.equal(await answer.count(), 0);
  await reveal.press("Enter");
  await answer.waitFor();
  const sample = await answer.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const width = node.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
    const texts = [...node.querySelectorAll("h3, :scope > p:not(.flashcard-answer-label)")];
    const fonts = texts.map((text) => getComputedStyle(text).fontSize);
    const broken = [];
    const outside = [];
    let inspected = 0;
    for (const element of texts) {
      const text = element.firstChild;
      const range = new Range();
      for (const match of text.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        const rectangles = [...range.getClientRects()];
        inspected++;
        if (new Set(rectangles.map(({ top }) => Math.round(top))).size > 1) broken.push(match[0]);
        if (rectangles.some(({ left, right }) => left < box.left - 1 || right > box.right + 1)) outside.push(match[0]);
      }
    }
    return {
      width, fonts, inspected, broken, outside, pageWidth: document.documentElement.scrollWidth,
      rootFont: getComputedStyle(document.documentElement).fontSize, theme: document.documentElement.dataset.theme,
      focus: document.activeElement?.id, title: texts[0].textContent,
    };
  });
  assert.equal(sample.rootFont, `${fontSize}px`, "a fonte permanece ampliada após navegar e revelar");
  assert.equal(sample.theme, "dark");
  const card = cards.find(({ id }) => id === cardId);
  assert.equal(sample.title, card.answer);
  if (evidence) {
    await writeFile(join(evidence, evidenceName + ".json"), JSON.stringify({ cardId, ...sample }, null, 2));
    await answer.evaluate((node) => node.scrollIntoView({ block: "start" }));
    // Uma captura recortada redefine os tamanhos de fonte da página no Chromium.
    const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    await writeFile(join(evidence, evidenceName + ".png"), Buffer.from(shot.data, "base64"));
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), sample.rootFont);
  }
  return sample;
}

function assertLegible(sample, width, label) {
  assert.ok(sample.inspected > 1, label);
  assert.deepEqual(sample.fonts, sample.rootFont === "32px" ? ["42px", "30px"] : ["21px", "15px"], label);
  assert.equal(sample.focus, "flashcard-response", label);
  assert.ok(sample.pageWidth <= width + 1, `${label}: largura da página ${sample.pageWidth}`);
  assert.deepEqual(sample.outside, [], `${label}: palavras fora da resposta`);
  assert.deepEqual(sample.broken, [], `${label}: ${sample.width} px úteis`);
  if (width === 320) assert.ok(sample.width >= 255, `${label}: ${sample.width} px úteis`);
}

for (const [width, fontSize] of [[320, 32], [360, 32], [390, 16], [390, 32], [414, 32]]) {
  test(`resposta de Amazon EC2 em ${width} × 844, Escuro e raiz de ${fontSize} px`, async (t) => {
    const session = await start(t, daily, width, fontSize);
    const { page } = session;
    const first = "svc-ec2-controle-do-sistema";
    assert.equal(await page.locator("[data-flashcard-question]").innerText(), cards.find(({ id }) => id === first).question);
    const label = `ec2-${width}-${fontSize}px`;
    assertLegible(await revealAndMeasure(session, first, label), width, label);
  });
}

test("os cinco cartões da #93 ficam legíveis na sessão relacionada a 320 px e texto a 200%", async (t) => {
  const session = await start(t, migrations, 320, 32);
  const { page } = session;
  const pool = cards.filter(({ refs }) => refs.includes("f:estrategias-de-migracao"));
  const idByQuestion = new Map(pool.map(({ id, question }) => [question, id]));
  const samples = new Map();
  for (let index = 0; index < pool.length && samples.size < migrationIds.length; index++) {
    await page.getByRole("button", { name: "Revelar resposta", exact: true }).waitFor();
    const question = await page.locator("[data-flashcard-question]").innerText();
    const id = idByQuestion.get(question);
    assert.ok(id, "o cartão pertence ao percurso dos 7 Rs");
    if (migrationIds.includes(id)) samples.set(id, await revealAndMeasure(session, id, id + "-320-32px"));
    else await page.getByRole("button", { name: "Revelar resposta", exact: true }).press("Enter");
    await page.locator('[data-flashcard-rating="recalled"]').click();
  }
  assert.deepEqual([...samples.keys()].sort(), [...migrationIds].sort());
  for (const [id, sample] of samples) assertLegible(sample, 320, id);
});
