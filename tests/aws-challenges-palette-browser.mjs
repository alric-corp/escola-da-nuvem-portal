// Paleta dinâmica dos Desafios AWS (#257) no navegador: a peça de uso único sai da paleta só depois de posicionada, volta ao
// deixar a posição e some da lista das outras posições; a reutilizável continua com a indicação da regra. Cobre os dois V1,
// os dois tipos de layout, mouse, toque, teclado e lista, foco, anúncio e o estado neutro da paleta vazia.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { challengePath } from "../frontend/aws-challenges-navigation.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { challengeOptionName } from "../frontend/aws-challenges.js";
import { brokenWords } from "./fixtures/aws-challenges/broken-words.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/paleta-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});

const storage = challengeDefinitions.get("clf-armazenamento-custos");
const integration = challengeDefinitions.get("clf-integracao-aplicacoes");
const audit = challengeDefinitions.get("clf-auditoria-governanca-conformidade");
const blocks = challengeDefinitions.get("clf-armazenamento-objetos-blocos-arquivos");
const team = challengeDefinitions.get("clf-ferramentas-da-equipe");
const budget = challengeDefinitions.get("clf-responsavel-pelo-orcamento");
const invoice = challengeDefinitions.get("clf-investigando-fatura-inesperada");
const singleRule = "Cada peça ocupa uma posição. Ela sai da paleta ao ser posicionada e volta quando deixa a posição.";
const reuseRule = "Uma peça pode ocupar mais de uma posição. Ela continua na paleta depois de posicionada.";
const allPlaced = "Todas as peças foram posicionadas.";
const order = (definition) => definition.layout.paletteOrder ?? definition.options.map(({ id }) => id);
const name = (definition, id) => challengeOptionName(definition.options.find((option) => option.id === id));
const solution = (definition) => Object.entries(challengeSolutions(definition)).map(([slot, [option]]) => [slot, option]);
let browser, origin;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  if (server.listening) await new Promise((resolve) => server.close(resolve));
});

async function open(t, { width = 1440, height = 1000, touch = false, zoom = false, scheme = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, isMobile: touch, hasTouch: touch, locale: "pt-BR" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !new URL(response.url()).pathname.startsWith("/api/")) errors.push(response.url());
  });
  t.after(async () => {
    await ctx.close();
    assert.deepEqual(errors, []);
  });
  await ctx.route("**/*", async (intercept) => {
    const url = new URL(intercept.request().url());
    if (url.origin !== origin) {
      errors.push(url.href);
      return intercept.abort();
    }
    if (url.pathname === release + "demo.js") {
      const fixture = await readFile(path.join(dist, "demo.js"), "utf8");
      return intercept.fulfill({ contentType: "text/javascript", body: fixture.replaceAll("BRSA0267", "DEMO101") });
    }
    return intercept.continue();
  });
  const cdp = (touch || zoom) && await ctx.newCDPSession(page);
  if (zoom) {
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  return { page, cdp };
}

async function openChallenge(page, definition) {
  await page.goto(origin + release + "?demo=1&" + new URLSearchParams({ biblioteca: challengePath(definition.id) }));
  await page.getByRole("heading", { name: definition.title, exact: true }).waitFor();
  await page.locator(".aws-challenge-workspace").waitFor();
}

const option = (page, id) => page.locator(`[data-challenge-option="${id}"]`);
const target = (page, id) => page.locator(`[data-challenge-slot="${id}"]`);
const list = (page, id) => page.locator(`[data-challenge-list="${id}"]`);
const live = (page) => page.locator("[data-challenge-live]").textContent();
const empty = (page) => page.locator("[data-challenge-palette-empty]");
const focused = (locator) => locator.evaluate((node) => node === document.activeElement);
const outcomes = (page) => page.locator(".aws-challenge-workspace [data-outcome]").count();
// Peças oferecidas, na ordem do DOM: a regra precisa ser estado real (hidden), não só aparência.
const offered = (page) => page.locator("[data-challenge-option]").evaluateAll((nodes) => nodes.filter((node) => !node.hidden).map((node) => node.dataset.challengeOption));
const disabled = (page, slot) => list(page, slot).evaluate((select) => [...select.options].filter((item) => item.disabled).map((item) => item.value));
const without = (definition, ...ids) => order(definition).filter((id) => !ids.includes(id));

async function openList(page) {
  const summary = page.getByText("Responder por lista", { exact: true });
  if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
}

async function tabTo(page, locator, reverse = false) {
  for (let i = 0; i < 80; i++) {
    if (await focused(locator)) return;
    await page.keyboard.press(reverse ? "Shift+Tab" : "Tab");
  }
  assert.fail("O destino não foi alcançado com Tab");
}

async function drag(touch, page, cdp, source, destination, { cancel = false, beforeDrop } = {}) {
  const grip = touch ? source.locator(".aws-icon-tile") : source;
  await grip.scrollIntoViewIfNeeded();
  const from = await grip.boundingBox();
  const start = { x: Math.round(from.x + from.width / 2), y: Math.round(from.y + from.height / 2) };
  const touchEvent = (type, point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: point ? [point] : [] });
  if (touch) {
    await touchEvent("touchStart", start);
    await touchEvent("touchMove", { x: start.x + 20, y: start.y });
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 12, start.y, { steps: 4 });
  }
  const moveToDestination = async () => {
    await destination.evaluate((node) => node.scrollIntoView({ block: "center" }));
    const to = await destination.boundingBox();
    const end = { x: Math.round(to.x + to.width / 2), y: Math.round(to.y + to.height / 2) };
    if (touch) await touchEvent("touchMove", end);
    else await page.mouse.move(end.x, end.y, { steps: 8 });
  };
  try {
    await page.locator(".aws-challenge-drag-preview").waitFor({ timeout: 3500 });
    await moveToDestination();
    await destination.locator("xpath=ancestor::*[@data-challenge-drop]").and(page.locator("[data-over]")).waitFor({ timeout: 3500 });
    if (cancel) await page.keyboard.press("Escape");
    if (beforeDrop) {
      await beforeDrop();
      await moveToDestination();
    }
  } finally {
    if (touch) await touchEvent("touchEnd");
    else await page.mouse.up();
  }
}

test("uso único (V1, diagrama): a peça sai da paleta e das outras listas ao ser posicionada, mesmo errada, e volta na ordem original", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, integration);
  assert.deepEqual(await offered(page), order(integration));
  assert.equal(await page.locator("#aws-challenge-palette-rule").textContent(), singleRule);
  assert.equal(await page.getByRole("group", { name: integration.layout.paletteTitle }).getAttribute("aria-describedby"), "aws-challenge-palette-rule");
  assert.equal(await empty(page).isVisible(), false);
  // Selecionar não posiciona: a peça continua oferecida.
  await option(page, "sqs").click();
  assert.deepEqual(await offered(page), order(integration));
  // SQS na distribuição não atende aos requisitos; sai da paleta do mesmo jeito, sem nenhum sinal de resultado antes de validar.
  await target(page, "distribuicao").click();
  assert.deepEqual(await offered(page), without(integration, "sqs"));
  assert.equal(await option(page, "sqs").isVisible(), false);
  assert.equal(await page.getByRole("group", { name: integration.layout.paletteTitle }).getByRole("button", { name: "Amazon SQS" }).count(), 0);
  assert.match(await target(page, "distribuicao").textContent(), /Amazon SQS/);
  assert.equal(await live(page), "Amazon SQS (Simple Queue Service) em Distribuição de eventos. A peça saiu da paleta.");
  assert.equal(await outcomes(page), 0);
  assert.equal(await page.locator("[data-challenge-result]").isVisible(), false);
  await openList(page);
  assert.equal(await list(page, "distribuicao").inputValue(), "sqs");
  assert.deepEqual(await disabled(page, "distribuicao"), []);
  for (const slot of ["fila", "processamento"]) assert.deepEqual(await disabled(page, slot), ["sqs"], slot);
  await page.getByRole("button", { name: "Remover de Distribuição de eventos" }).click();
  assert.ok(await focused(target(page, "distribuicao")));
  assert.deepEqual(await offered(page), order(integration));
  assert.equal(await live(page), "Distribuição de eventos está sem escolha. Amazon SQS (Simple Queue Service) voltou para a paleta.");
  for (const slot of ["distribuicao", "fila", "processamento"]) assert.deepEqual(await disabled(page, slot), [], slot);
  // Posição vazia sem seleção: o foco vai à primeira peça oferecida, que já não é a primeira da paleta.
  const [first, second] = order(integration);
  await option(page, first).click();
  await target(page, "processamento").click();
  await target(page, "fila").click();
  assert.ok(await focused(option(page, second)));
  assert.equal(await live(page), "Escolha primeiro um item da paleta.");
});

test("uso único com mouse: mover e trocar preservam a paleta, substituir devolve a peça, cancelar não tira nada e reiniciar restaura", async (t) => {
  const { page, cdp } = await open(t);
  await openChallenge(page, integration);
  await option(page, "sns").click();
  await page.keyboard.press("Escape");
  assert.ok(await focused(option(page, "sns")));
  assert.deepEqual(await offered(page), order(integration));
  await drag(false, page, cdp, option(page, "sns"), target(page, "distribuicao"), { cancel: true });
  assert.match(await live(page), /Movimento cancelado/);
  assert.deepEqual(await offered(page), order(integration));
  assert.equal(await target(page, "distribuicao").getAttribute("data-filled"), null);
  await drag(false, page, cdp, option(page, "sns"), target(page, "distribuicao"));
  await drag(false, page, cdp, option(page, "sqs"), target(page, "fila"));
  assert.deepEqual(await offered(page), without(integration, "sns", "sqs"));
  // Trocar duas posições: as duas peças continuam posicionadas.
  await drag(false, page, cdp, target(page, "fila"), target(page, "distribuicao"));
  assert.match(await target(page, "distribuicao").textContent(), /Amazon SQS/);
  assert.match(await target(page, "fila").textContent(), /Amazon SNS/);
  assert.deepEqual(await offered(page), without(integration, "sns", "sqs"));
  // Mover para uma posição vazia: a peça muda de lugar e não volta.
  await drag(false, page, cdp, target(page, "fila"), target(page, "processamento"));
  assert.equal(await target(page, "fila").getAttribute("data-filled"), null);
  assert.deepEqual(await offered(page), without(integration, "sns", "sqs"));
  // Substituir pela paleta: o EventBridge entra e o SQS volta ao lugar original da paleta.
  await drag(false, page, cdp, option(page, "eventbridge"), target(page, "distribuicao"));
  assert.deepEqual(await offered(page), without(integration, "sns", "eventbridge"));
  assert.equal(await live(page), "Amazon EventBridge em Distribuição de eventos. A peça saiu da paleta. Amazon SQS (Simple Queue Service) voltou para a paleta.");
  assert.equal(await outcomes(page), 0);
  await page.getByRole("button", { name: "Validar solução", exact: true }).click();
  await page.getByRole("heading", { name: "Revise os requisitos da solução", exact: true }).waitFor();
  assert.ok(await outcomes(page) > 0);
  await page.getByRole("button", { name: "Reiniciar", exact: true }).click();
  assert.deepEqual(await offered(page), order(integration));
  assert.ok(await focused(option(page, order(integration)[0])));
  assert.equal(await live(page), "Montagem reiniciada. Todas as posições estão vazias. Todas as peças voltaram para a paleta.");
  assert.equal(await outcomes(page), 0);
});

test("uso único em cartões, só teclado: com todas as peças posicionadas a paleta fica em estado neutro e o foco não se perde", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, audit);
  // Montagem errada de propósito (as duas primeiras peças trocadas): a paleta esvazia do mesmo jeito.
  const right = solution(audit);
  const wrong = [[right[0][0], right[1][1]], [right[1][0], right[0][1]], ...right.slice(2)];
  for (const [index, [slot, choice]] of wrong.entries()) {
    await tabTo(page, option(page, choice), index > 0);
    await page.keyboard.press("Enter");
    await tabTo(page, target(page, slot));
    await page.keyboard.press("Enter");
    assert.ok(await focused(target(page, slot)), slot);
  }
  assert.deepEqual(await offered(page), []);
  assert.ok(await empty(page).isVisible());
  assert.equal(await empty(page).textContent(), allPlaced);
  assert.equal(await live(page), `${name(audit, wrong.at(-1)[1])} em ${audit.slots.find(({ id }) => id === wrong.at(-1)[0]).title}. ${allPlaced}`);
  assert.equal(await empty(page).evaluate((node) => getComputedStyle(node).borderTopStyle), "dashed");
  assert.equal(await outcomes(page), 0);
  assert.equal(await page.locator("[data-challenge-status]:not([hidden])").count(), 0);
  // Trocar duas peças já posicionadas pelo teclado não devolve nada à paleta.
  await tabTo(page, target(page, wrong[0][0]), true);
  await page.keyboard.press("Enter");
  await tabTo(page, target(page, wrong[1][0]));
  await page.keyboard.press("Enter");
  assert.deepEqual(await offered(page), []);
  // Remover devolve a peça; uma posição vazia sem seleção leva o foco à primeira peça oferecida.
  const removed = await page.locator(`[data-challenge-slot="${wrong[1][0]}"]`).textContent();
  await page.getByRole("button", { name: `Remover de ${audit.slots.find(({ id }) => id === wrong[1][0]).title}` }).click();
  assert.equal(await empty(page).isVisible(), false);
  const [back] = await offered(page);
  assert.equal(name(audit, back), removed.trim());
  await target(page, wrong[1][0]).click();
  assert.ok(await focused(option(page, back)));
  assert.equal(await live(page), "Escolha primeiro um item da paleta.");
  await page.keyboard.press("Enter");
  await tabTo(page, target(page, wrong[1][0]));
  await page.keyboard.press("Enter");
  assert.ok(await empty(page).isVisible());
  await tabTo(page, page.getByRole("button", { name: "Validar solução", exact: true }));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByRole("button", { name: "Revisar escolhas", exact: true }));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByRole("button", { name: "Reiniciar", exact: true }));
  await page.keyboard.press("Enter");
  assert.deepEqual(await offered(page), order(audit));
  assert.equal(await empty(page).isVisible(), false);
  assert.ok(await focused(option(page, order(audit)[0])));
});

test("lista e paleta usam o mesmo estado: sem seleção pendente, sem peça repetida e com a escolha da própria posição visível", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, blocks);
  const [[slot, choice], [other, otherChoice]] = solution(blocks);
  // Peça selecionada na paleta e posicionada pela lista: sai da paleta e a seleção não fica pendente.
  await option(page, choice).click();
  assert.equal(await option(page, choice).getAttribute("aria-pressed"), "true");
  await openList(page);
  await list(page, slot).focus();
  await list(page, slot).selectOption(choice);
  assert.deepEqual(await offered(page), without(blocks, choice));
  assert.equal(await page.locator('[data-challenge-option][aria-pressed="true"]').count(), 0);
  assert.equal(await page.locator("[data-challenge-selection]").isVisible(), false);
  assert.ok(await focused(list(page, slot)));
  assert.deepEqual(await disabled(page, slot), []);
  assert.deepEqual(await disabled(page, other), [choice]);
  assert.equal(await page.locator(`[data-challenge-list-choice="${slot}"]`).textContent(), name(blocks, choice));
  // Trocar a escolha pela lista devolve a anterior; "Sem escolha" devolve a atual.
  await list(page, slot).selectOption(otherChoice);
  assert.deepEqual(await offered(page), without(blocks, otherChoice));
  assert.deepEqual(await disabled(page, other), [otherChoice]);
  await list(page, slot).selectOption("");
  assert.deepEqual(await offered(page), order(blocks));
  // Uma mudança que não vem da interface também respeita a regra: a peça não ocupa duas posições.
  await list(page, slot).selectOption(choice);
  await list(page, other).evaluate((select, value) => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }, choice);
  assert.equal(await list(page, other).inputValue(), "");
  assert.equal(await target(page, other).getAttribute("data-filled"), null);
  assert.equal(await live(page), `${name(blocks, choice)} já ocupa outra posição.`);
  // A lista resolve o desafio com as duas alternativas aceitas em "linux", sem repetir peça.
  const accepted = challengeSolutions(blocks);
  for (const linux of accepted.linux) {
    for (const [id, [first]] of Object.entries(accepted)) await list(page, id).selectOption(id === "linux" ? linux : first);
    await page.getByRole("button", { name: "Validar solução", exact: true }).click();
    await page.getByRole("heading", { name: "A solução atende a todos os requisitos", exact: true }).waitFor();
    await page.getByRole("button", { name: "Reiniciar", exact: true }).click();
  }
});

for (const [definition, settings] of [
  [budget, { width: 320, height: 844, zoom: true, scheme: "dark" }],
  [invoice, { width: 390, height: 844, touch: true }],
]) {
  test(`#348 · ${definition.title} aplica uso único também pela lista, sem antecipar o resultado`, async (t) => {
    const { page } = await open(t, settings);
    await openChallenge(page, definition);
    await openList(page);
    const listPanel = page.locator(".aws-challenge-list");
    const listRule = listPanel.locator(".aws-challenge-palette-rule");
    assert.equal(await listPanel.locator("summary").getAttribute("aria-describedby"), "aws-challenge-palette-rule");
    assert.ok(await listRule.isVisible());
    assert.equal(await listRule.textContent(), singleRule);
    assert.equal(await page.locator("#aws-challenge-palette-rule").textContent(), singleRule);

    const [[slot, correct], [other, wrong], [third, reserve]] = solution(definition);
    const control = list(page, slot);
    await control.focus();
    await control.selectOption(wrong);
    assert.deepEqual(await offered(page), without(definition, wrong));
    assert.deepEqual(await disabled(page, slot), []);
    assert.deepEqual(await disabled(page, other), [wrong]);
    assert.ok(await focused(control));
    assert.equal(await outcomes(page), 0);
    assert.equal(await page.locator("[data-challenge-result]").isVisible(), false);

    await list(page, third).selectOption(reserve);
    await control.focus();
    await control.selectOption(correct);
    assert.deepEqual(await offered(page), without(definition, correct, reserve));
    assert.deepEqual(await disabled(page, slot), [reserve]);
    assert.ok(await focused(control));
    await control.selectOption("");
    assert.deepEqual(await offered(page), without(definition, reserve));
    assert.equal(await target(page, slot).getAttribute("data-filled"), null);
    assert.ok(await focused(control));

    await control.selectOption(wrong);
    assert.equal(await outcomes(page), 0);
    assert.equal(await page.locator("[data-challenge-result]").isVisible(), false);
    await page.getByRole("button", { name: "Validar solução", exact: true }).click();
    const feedback = page.getByRole("heading", { name: "Revise os requisitos da solução", exact: true });
    assert.ok(await focused(feedback));
    assert.equal(await page.locator(`[data-challenge-drop="${slot}"]`).getAttribute("data-outcome"), "unmet");
  });
}

test("#348 · mudar a lista cancela o arrasto de uma peça cuja origem mudou", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, integration);
  await openList(page);
  await list(page, "distribuicao").selectOption("sns");
  await drag(false, page, null, target(page, "distribuicao"), target(page, "fila"), {
    beforeDrop: async () => {
      await list(page, "distribuicao").selectOption("");
      await list(page, "processamento").selectOption("sns");
    },
  });
  assert.equal(await list(page, "distribuicao").inputValue(), "");
  assert.equal(await list(page, "fila").inputValue(), "");
  assert.equal(await list(page, "processamento").inputValue(), "sns");
  assert.deepEqual(await offered(page), without(integration, "sns"));
  assert.deepEqual(await disabled(page, "fila"), ["sns"]);
  assert.equal(await page.locator(".aws-challenge-drag-preview, [data-over]").count(), 0);
});

test("#348 · Reiniciar pelo teclado encerra um arrasto antes de soltar o ponteiro", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, integration);
  const restart = page.getByRole("button", { name: "Reiniciar", exact: true });
  await drag(false, page, null, option(page, "sns"), target(page, "distribuicao"), {
    beforeDrop: () => restart.press("Enter"),
  });
  assert.deepEqual(await offered(page), order(integration));
  assert.equal(await target(page, "distribuicao").getAttribute("data-filled"), null);
  assert.equal(await list(page, "distribuicao").inputValue(), "");
  assert.equal(await page.locator(".aws-challenge-drag-preview, [data-over]").count(), 0);
  assert.ok(await focused(option(page, order(integration)[0])));
  assert.match(await live(page), /Montagem reiniciada/);
});

test("reutilizável (V1 em cartões e diagrama novo): a peça continua na paleta, com a regra visível, e ocupa mais de uma posição", async (t) => {
  const { page } = await open(t);
  await openChallenge(page, storage);
  assert.equal(await page.locator("#aws-challenge-palette-rule").textContent(), reuseRule);
  await option(page, "standard").click();
  await target(page, "fotos").click();
  await option(page, "standard").click();
  await target(page, "projeto").click();
  assert.deepEqual(await offered(page), order(storage));
  assert.equal(await live(page), "S3 Standard em Arquivos de um projeto novo.");
  await openList(page);
  for (const { id } of storage.slots) assert.deepEqual(await disabled(page, id), [], id);
  await list(page, "relatorios").selectOption("standard");
  assert.match(await target(page, "relatorios").textContent(), /S3 Standard/);
  assert.equal(await empty(page).isVisible(), false);

  // Ligação e chat aceitam só o Amazon Connect Customer: a solução válida repete a peça.
  await openChallenge(page, team);
  assert.equal(await page.locator("#aws-challenge-palette-rule").textContent(), reuseRule);
  for (const [slot, choice] of solution(team)) {
    await option(page, choice).click();
    await target(page, slot).click();
  }
  assert.deepEqual(await offered(page), order(team));
  await page.getByRole("button", { name: "Validar solução", exact: true }).click();
  await page.getByRole("heading", { name: "A solução atende a todos os requisitos", exact: true }).waitFor();
});

// Decisão D1 (#257): um arrasto por toque que solta em movimento não pode virar rolagem com lançamento. Se virar, o toque seguinte
// só interrompe o lançamento e fica sem clique. O bloqueio do touchmove é determinístico; a repetição pega o efeito no aluno.
test("toque: com o ícone pressionado o arrasto não rola a página, e o toque logo depois de soltar ainda seleciona", async (t) => {
  const { page, cdp } = await open(t, { width: 390, height: 844, touch: true });
  await page.addInitScript(() => {
    window.__moves = [];
    window.addEventListener("touchmove", (event) => window.__moves.push(event.defaultPrevented), { passive: true });
    const trace = window.__paletteTouchTrace = [];
    function remember(phase, event, afterClick = false) {
      const button = event.composedPath().find((node) => node.tagName === "BUTTON");
      const target = button?.dataset.challengeOption ?? button?.dataset.challengeSlot ?? null;
      const entry = { phase, target, scrollY: Math.round(scrollY) };
      if (afterClick) {
        entry.selected = document.querySelector('[data-challenge-option][aria-pressed="true"]')?.dataset.challengeOption ?? null;
        entry.photos = document.querySelector('[data-challenge-list="fotos"]')?.value ?? null;
      }
      trace.push(entry);
      if (trace.length > 40) trace.shift();
    }
    // Registra o alvo antes das alterações do handler e a seleção produzida pelo mesmo clique ao borbulhar.
    for (const type of ["touchend", "pointercancel", "click", "scrollend"]) {
      window.addEventListener(type, (event) => remember(type, event), { passive: true, capture: true });
    }
    window.addEventListener("click", (event) => remember("click:estado", event, true), { passive: true });
  });
  await openChallenge(page, storage);
  const workspace = await page.locator("[data-challenge-root]").elementHandle();
  // Fora do ícone, o toque continua livre para rolar: o bloqueio vale só para o arrasto.
  const text = page.locator('[data-challenge-drop="fotos"] .aws-challenge-slot-copy p').first();
  await text.scrollIntoViewIfNeeded();
  const box = await text.boundingBox();
  const point = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: point.x, y: point.y - 30 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const free = await page.evaluate(() => window.__moves);
  assert.ok(free.length > 0 && free.every((prevented) => !prevented), JSON.stringify(free));
  let phase = "selecionar a peça";
  let round = 0;
  try {
    await option(page, "standard").tap();
    phase = "posicionar em fotos";
    await target(page, "fotos").tap();
    for (round = 1; round <= 4; round++) {
      phase = "arrastar de fotos para projeto";
      await page.evaluate(() => { window.__moves = []; });
      await drag(true, page, cdp, target(page, "fotos"), target(page, "projeto"));
      assert.equal(await target(page, "fotos").getAttribute("data-filled"), null, `rodada ${round}`);
      const moves = await page.evaluate(() => window.__moves);
      assert.ok(moves.length > 0 && moves.every(Boolean), `rodada ${round}: ${JSON.stringify(moves)}`);
      phase = "tocar em projeto depois do arrasto";
      await target(page, "projeto").tap();
      assert.equal(await target(page, "projeto").getAttribute("aria-pressed"), "true", `rodada ${round}: o toque depois do arrasto não selecionou`);
      phase = "tocar em fotos depois de selecionar projeto";
      await target(page, "fotos").tap();
      assert.match(await target(page, "fotos").textContent(), /S3 Standard/, `rodada ${round}`);
    }
  } catch (error) {
    const state = await page.evaluate((root) => {
      const photo = document.querySelector('[data-challenge-slot="fotos"]');
      return {
        sameWorkspace: root.isConnected,
        selected: document.querySelector("[data-challenge-option][aria-pressed=true]")?.dataset.challengeOption ?? null,
        placement: document.querySelector('[data-challenge-list="fotos"]')?.value ?? null,
        filled: photo?.hasAttribute("data-filled") ?? false,
        icon: Boolean(photo?.querySelector(".aws-icon-tile")),
        notice: document.querySelector("[data-challenge-live]")?.textContent.trim() ?? null,
        trace: window.__paletteTouchTrace,
      };
    }, workspace).catch(() => null);
    t.diagnostic(JSON.stringify({ phase, round, state }));
    throw error;
  }
});

test("toque a 390 px: arrastar pelo ícone tira a peça, mover entre posições não a devolve e remover devolve", async (t) => {
  const { page, cdp } = await open(t, { width: 390, height: 844, touch: true });
  await openChallenge(page, integration);
  await drag(true, page, cdp, option(page, "sns"), target(page, "distribuicao"));
  assert.deepEqual(await offered(page), without(integration, "sns"));
  await drag(true, page, cdp, target(page, "distribuicao"), target(page, "fila"));
  assert.equal(await target(page, "distribuicao").getAttribute("data-filled"), null);
  assert.deepEqual(await offered(page), without(integration, "sns"));
  await page.getByRole("button", { name: "Remover de Retenção em fila" }).tap();
  assert.deepEqual(await offered(page), order(integration));
  assert.ok(await focused(target(page, "fila")));
});

// Regra da paleta e estado vazio em 320, 390, 1024 e 1440 px, texto a 100% e 200%, Claro e Escuro: sem rolagem lateral, sem
// palavra partida e sem sobrepor as posições.
for (const scheme of ["light", "dark"]) {
  test(`regra e paleta vazia cabem em 320, 390, 1024 e 1440 px com texto a 100% e 200% (${scheme})`, async (t) => {
    for (const width of [320, 390, 1024, 1440]) {
      for (const zoom of [false, true]) {
        const { page } = await open(t, { width, height: 900, zoom, scheme });
        await openChallenge(page, audit);
        await openList(page);
        for (const [slot, choice] of solution(audit)) await list(page, slot).selectOption(choice);
        const cell = `${width} px, texto ${zoom ? "200%" : "100%"}, ${scheme}`;
        assert.ok(await empty(page).isVisible(), cell);
        const toolbox = page.locator(".aws-challenge-toolbox");
        assert.deepEqual(await toolbox.evaluate(brokenWords), [], cell);
        const fit = await toolbox.evaluate((box) => {
          const inside = (node) => {
            const { left, right } = node.getBoundingClientRect();
            const outer = box.getBoundingClientRect();
            return left >= outer.left - 1 && right <= outer.right + 1;
          };
          return document.documentElement.scrollWidth <= innerWidth + 1 &&
            [...box.querySelectorAll("#aws-challenge-palette-rule, [data-challenge-palette-empty]")].every(inside) &&
            box.getBoundingClientRect().bottom <= document.querySelector(".aws-challenge-canvas").getBoundingClientRect().top;
        });
        assert.ok(fit, cell);
        await page.context().close();
      }
    }
  });
}
