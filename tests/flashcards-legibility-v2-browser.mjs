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

async function start(t, route, width, fontSize, scheme = "dark", scale = 1) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: scale, colorScheme: scheme, locale: "pt-BR" });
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
  ]), [width, 844, `${fontSize}px`, scheme]);
  return { page, cdp, fontSize, scheme };
}

async function revealAndMeasure({ page, cdp, fontSize, scheme = "dark" }, cardId, evidenceName) {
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
  assert.equal(sample.theme, scheme);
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
  // #118: com raiz de 32 px o título da resposta é min(42 px, 0,66 rem + 3,3 vw): 31,68 px a 320 px e 33,99 px a 390 px.
  const title = Math.min(42, 0.66 * 32 + 0.033 * width);
  if (sample.rootFont === "32px") {
    assert.ok(Math.abs(parseFloat(sample.fonts[0]) - title) < 0.02 && sample.fonts[1] === "30px", `${label}: fontes ${sample.fonts} em vez de ${title} px e 30px`);
  } else assert.deepEqual(sample.fonts, ["21px", "15px"], label);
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

// #118: os 19 cartões da v3 (tarefas 1.1, 1.4 e 2.1) e os cartões já publicados que partiam palavras a 320 px com texto
// a 200% ficam inteiros, na pergunta e na resposta, e a resposta só aparece depois de "Revelar resposta".
// A lista é fixa: vem da medição do baralho inteiro (250 cartões) antes da regra de `aws-flashcards.css`.
const legibility118 = [
  "concept-automation-benefit-definition",
  "concept-automation-schedule-scenario",
  "concept-cloud-definition",
  "concept-compare-dedicated-line-vpn",
  "concept-compare-ec2-pricing-tradeoffs",
  "concept-compare-four-operational-signals",
  "concept-compare-growth-demand-speed",
  "concept-compare-keep-serving-restore",
  "concept-compare-larger-vs-more-instances",
  "concept-compare-migration-change-depth",
  "concept-compare-security-finding-types",
  "concept-compare-service-management-layers",
  "concept-control-types-definition",
  "concept-cost-forecast-vs-actual",
  "concept-economies-of-scale-definition",
  "concept-economies-of-scale-scenario",
  "concept-fixed-variable-definition",
  "concept-global-reach-scenario",
  "concept-high-availability-benefit",
  "concept-inherited-physical-access",
  "concept-lambda-execution-role-owner",
  "concept-licensing-byol-definition",
  "concept-licensing-eligibility-scenario",
  "concept-patch-shared-control",
  "concept-rightsizing-cpu-only-limit",
  "concept-s3-bucket-access-owner",
  "concept-security-of-in-cloud-definition",
  "concept-tco-comparable-basis-scenario",
  "concept-tco-definition",
  "concept-variable-cost-storage-scenario",
  "recall-ebs-single-az-vinculo",
  "recall-eventbridge-workflow",
  "recall-guardduty-apos-deteccao",
  "recall-lambda-temporario",
  "recall-security-group-nacl-retorno",
  "recall-vpc-rotas-peering-sobrepostas",
  "svc-application-discovery-service-inventario-legado",
  "svc-cloudformation-stack",
  "svc-elastic-beanstalk-ambiente-web",
  "svc-fargate-capacidade-de-conteineres",
  "svc-vpc-escopo-regional"
];

async function questionWordsBroken(page) {
  return page.evaluate(() => {
    const broken = [];
    const element = document.querySelector("[data-flashcard-question]");
    const text = element.firstChild;
    const range = new Range();
    for (const match of text.data.matchAll(/\p{L}[\p{L}\p{M}\p{N}]*/gu)) {
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) broken.push(match[0]);
    }
    return broken;
  });
}

for (const [width, fontSize, scheme] of [[320, 32, "dark"], [320, 32, "light"], [390, 32, "dark"], [390, 32, "light"], [320, 16, "dark"]]) {
  test(`cartões da #118 ficam inteiros em ${width} × 844, ${scheme === "dark" ? "Escuro" : "Claro"} e raiz de ${fontSize} px`, async (t) => {
    const targets = cards.filter(({ id }) => legibility118.includes(id));
    assert.equal(targets.length, legibility118.length, "todos os cartões da lista existem no baralho");
    const groups = Map.groupBy(targets, ({ refs }) => refs[0]);
    for (const [ref, group] of groups) {
      const session = await start(t, `${daily}/relacionados/${ref}`, width, fontSize, scheme);
      const { page } = session;
      const pool = cards.filter(({ refs }) => refs.includes(ref));
      const byQuestion = new Map(pool.map((card) => [card.question, card]));
      const wanted = new Set(group.map(({ id }) => id));
      for (let index = 0; index < pool.length && wanted.size; index++) {
        await page.getByRole("button", { name: "Revelar resposta", exact: true }).waitFor();
        const card = byQuestion.get(await page.locator("[data-flashcard-question]").innerText());
        assert.ok(card, "o cartão pertence à sessão relacionada");
        if (wanted.has(card.id)) {
          wanted.delete(card.id);
          assert.deepEqual(await questionWordsBroken(page), [], `${card.id}: pergunta em ${width} px, ${scheme}`);
          const sample = await revealAndMeasure(session, card.id, `${card.id}-${width}-${fontSize}px`);
          assert.deepEqual(sample.broken, [], `${card.id}: resposta em ${width} px, raiz de ${fontSize} px, ${scheme}`);
          assert.deepEqual(sample.outside, [], `${card.id}: palavras fora da resposta`);
        } else await page.getByRole("button", { name: "Revelar resposta", exact: true }).press("Enter");
        await page.locator('[data-flashcard-rating="recalled"]').click();
      }
      assert.deepEqual([...wanted], [], `cartões não encontrados na sessão de ${ref}`);
    }
  });
}

// #118: com o mesmo cartão aberto, em largura e tema fixos, cada passo de tamanho de texto aumenta a pergunta, o título da
// resposta, a explicação e o corpo, sem patamar e sem queda. Um degrau, um teto que para de crescer ou uma variante menor falha aqui.
const growthRoots = [16, 22, 24, 28, 32];
const growthCards = ["concept-security-of-in-cloud-definition", "concept-compare-migration-change-depth"];

async function openedFonts(t, id, width, root, scheme, scale = 1) {
  const card = cards.find((entry) => entry.id === id);
  const session = await start(t, `${daily}/relacionados/${card.refs[0]}`, width, root, scheme, scale);
  const { page } = session;
  const pool = cards.filter(({ refs }) => refs.includes(card.refs[0]));
  for (let index = 0; index < pool.length; index++) {
    await page.getByRole("button", { name: "Revelar resposta", exact: true }).waitFor();
    if (await page.locator("[data-flashcard-question]").innerText() === card.question) {
      await page.getByRole("button", { name: "Revelar resposta", exact: true }).press("Enter");
      await page.locator("[data-flashcard-answer]").waitFor();
      return page.evaluate(() => [
        "[data-flashcard-question]", "[data-flashcard-answer] h3", "[data-flashcard-answer] > p:not(.flashcard-answer-label)", "body",
      ].map((selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize)));
    }
    await page.getByRole("button", { name: "Revelar resposta", exact: true }).press("Enter");
    await page.locator('[data-flashcard-rating="recalled"]').click();
  }
  assert.fail(`cartão ${id} não encontrado na sessão relacionada`);
}

for (const width of [320, 390, 432, 433]) {
  for (const scheme of ["light", "dark"]) {
    test(`cada passo de texto maior aumenta pergunta, título, explicação e corpo em ${width} × 844, ${scheme === "dark" ? "Escuro" : "Claro"}`, async (t) => {
      for (const id of growthCards) {
        const sizes = [];
        for (const root of growthRoots) sizes.push(await openedFonts(t, id, width, root, scheme));
        for (let step = 1; step < sizes.length; step++) {
          for (const [index, name] of ["pergunta", "título da resposta", "explicação", "corpo"].entries()) {
            assert.ok(sizes[step][index] > sizes[step - 1][index] + 0.01,
              `${id}: ${name} foi de ${sizes[step - 1][index]} px (raiz ${growthRoots[step - 1]}) para ${sizes[step][index]} px (raiz ${growthRoots[step]}) a ${width} px, ${scheme}`);
          }
        }
      }
    });
  }
}

// #118: zoom nativo do navegador, emulado com a largura CSS = janela / zoom e deviceScaleFactor = zoom (o Playwright não
// aciona o zoom de página do Chromium). O rem não muda com o zoom e a viewport CSS encolhe. O tamanho visual
// (tamanho computado × zoom) da pergunta e do título da resposta nunca pode cair entre 100% e 250%, e o da explicação e do corpo cresce.
const zoomSteps = [1, 1.25, 1.5, 1.75, 2, 2.5];
for (const [window, root] of [[320, 16], [390, 16], [320, 32], [390, 32]]) {
  for (const scheme of ["light", "dark"]) {
    test(`o zoom do navegador nunca reduz o tamanho visual dos títulos em janela de ${window} px, raiz de ${root} px, ${scheme === "dark" ? "Escuro" : "Claro"}`, async (t) => {
      for (const id of growthCards) {
        const visual = [];
        for (const zoom of zoomSteps) {
          const fonts = await openedFonts(t, id, Math.round(window / zoom), root, scheme, zoom);
          visual.push(fonts.map((size) => size * zoom));
        }
        for (let step = 1; step < visual.length; step++) {
          for (const [index, name] of ["pergunta", "título da resposta", "explicação", "corpo"].entries()) {
            assert.ok(visual[step][index] >= visual[step - 1][index] - 0.05,
              `${id}: ${name} caiu de ${visual[step - 1][index].toFixed(2)} px (zoom ${zoomSteps[step - 1] * 100}%) para ${visual[step][index].toFixed(2)} px (zoom ${zoomSteps[step] * 100}%) em janela de ${window} px, ${scheme}`);
          }
        }
      }
    });
  }
}
