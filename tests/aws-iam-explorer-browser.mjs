// #273 (SIGV1) em Chromium: explorações de IAM em f:identidades-e-permissoes e f:credenciais-e-federacao e a prática
// "Do login ao resultado" (CT-11 a CT-18 do pacote revisado). Servidor local sobre frontend/dist, sem rede externa.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/iam-273/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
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

// reducedMotion: "reduce" por padrão (CT-16); o contexto sem preferência só é usado onde o teste diz.
async function open(t, { width = 1440, height = 1000, colorScheme = "light", zoom = 1, hasTouch = false, reducedMotion = "reduce" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR", reducedMotion, hasTouch });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.fallback() : route.abort());
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return page;
}
const libraryUrl = (route) => origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: route });
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const views = [{ width: 1440, height: 900 }, { width: 1440, height: 900, colorScheme: "dark" },
  { width: 390, height: 844, hasTouch: true }, { width: 320, height: 844 }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }];
const viewLabel = ({ width, colorScheme = "light", zoom = 1 }) => `${width} px ${colorScheme}${zoom > 1 ? " 200%" : ""}`;

// Palavras partidas entre linhas (a quebra logo depois de um hífen da própria palavra é normal).
const splitWords = (locator) => locator.evaluate((node) => {
  const split = [];
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let current = walker.nextNode(); current; current = walker.nextNode()) {
    if (!current.parentElement.checkVisibility()) continue;
    for (const match of current.data.matchAll(/[^\s-]+/g)) {
      const range = document.createRange();
      range.setStart(current, match.index);
      range.setEnd(current, match.index + match[0].length);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) split.push(match[0]);
    }
  }
  return split;
});

async function openFoundation(t, id, options) {
  const page = await open(t, options);
  await page.goto(libraryUrl(`clf-c02/fundamentos/${id}`));
  const explore = page.locator("section", { has: page.locator("#aws-library-foundation-explore") });
  await explore.waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, explore };
}

test("CT-15: as duas explorações e a prática cabem de 1440 a 320 px com texto a 200%, nos dois temas, sem palavra partida", async (t) => {
  for (const options of views) {
    const label = viewLabel(options);
    const { page, explore } = await openFoundation(t, "identidades-e-permissoes", options);
    assert.equal(await explore.locator(".aws-iam-card").count(), 5, label);
    // Aprofundamento recolhido no início; aberto, também cabe.
    const relations = explore.locator("details.aws-iam-relations");
    assert.equal(await relations.evaluate((node) => node.open), false, label);
    await relations.locator("summary").click();
    assert.equal(await relations.evaluate((node) => node.open), true, label);
    assert.deepEqual(await splitWords(explore), [], `${label}: identidades`);
    assert.deepEqual(await splitWords(page.locator("#aws-library-foundation-practice").locator("xpath=..")), [], `${label}: prática`);
    assert.ok(await fits(page), `${label}: rolagem horizontal em identidades`);
    // As colunas do desenho viram uma coluna só a 320 px, sem perder as relações em texto.
    assert.equal(await relations.locator(".aws-iam-facts > li").count(), 4, label);

    await page.goto(libraryUrl("clf-c02/fundamentos/credenciais-e-federacao"));
    const credentials = page.locator("section", { has: page.locator("#aws-library-foundation-explore") });
    await credentials.waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const summary of await credentials.locator("details > summary").all()) await summary.click();
    assert.equal(await credentials.locator("details[open]").count(), 2, label);
    assert.deepEqual(await splitWords(credentials), [], `${label}: credenciais`);
    assert.ok(await fits(page), `${label}: rolagem horizontal em credenciais`);
    const colors = await credentials.locator(".aws-iam-compare table").evaluate((table) => getComputedStyle(table).color);
    assert.ok(colors, label);
  }
});

test("CT-13: os detalhes recolhidos abrem e fecham com Enter, Espaço e toque, e o texto existe no DOM", async (t) => {
  const { page, explore } = await openFoundation(t, "credenciais-e-federacao", { width: 1440, height: 900 });
  const details = explore.locator("details");
  assert.equal(await details.count(), 2);
  for (const index of [0, 1]) {
    const item = details.nth(index);
    assert.equal(await item.evaluate((node) => node.open), false);
    // O texto de dentro já está no DOM, recolhido.
    assert.ok((await item.evaluate((node) => node.textContent)).trim().length > 80);
    await item.locator("summary").focus();
    await page.keyboard.press("Enter");
    assert.equal(await item.evaluate((node) => node.open), true);
    await page.keyboard.press("Enter");
    assert.equal(await item.evaluate((node) => node.open), false);
    await page.keyboard.press("Space");
    assert.equal(await item.evaluate((node) => node.open), true);
    await page.keyboard.press("Space");
    assert.equal(await item.evaluate((node) => node.open), false);
  }
  const touch = await openFoundation(t, "identidades-e-permissoes", { width: 390, height: 844, hasTouch: true });
  const relations = touch.explore.locator("details.aws-iam-relations");
  await relations.locator("summary").tap();
  assert.equal(await relations.evaluate((node) => node.open), true);
  await relations.locator("summary").tap();
  assert.equal(await relations.evaluate((node) => node.open), false);
});

test("CT-11 e CT-12: a prática só mostra o retorno depois da ação, e a região de anúncio recebe só o veredito", async (t) => {
  const { page } = await openFoundation(t, "identidades-e-permissoes", { width: 1440, height: 900 });
  const first = page.locator('.aws-decision[data-decision="mfa-incompleta"]');
  const second = page.locator('.aws-decision[data-decision="excluir-sem-permissao"]');
  assert.equal(await page.locator(".aws-decision").count(), 5);
  // Inicial: retornos e anúncios vazios, e a explicação da resposta não está no HTML.
  for (const feedback of await page.locator(".aws-decision-feedback").all()) assert.equal((await feedback.textContent()).trim(), "");
  for (const region of await page.locator("[data-aws-decision-announce]").all()) assert.equal((await region.textContent()).trim(), "");
  const html = await page.content();
  assert.ok(!html.includes("Sem o código, a autenticação não termina"));
  // Verificar sem escolher.
  await first.getByRole("button", { name: "Verificar resposta" }).click();
  assert.equal((await first.locator(".aws-decision-feedback").textContent()).trim(), "Escolha um desfecho antes de verificar.");
  assert.equal(await first.locator(".aws-decision-feedback").getAttribute("data-result"), "empty");
  // Errado, depois certo, com o anúncio só com o veredito.
  await first.getByLabel("Autenticada; ação permitida").check();
  await first.getByRole("button", { name: "Verificar resposta" }).click();
  const announce = first.locator("[data-aws-decision-announce]");
  assert.equal((await announce.textContent()).replace(/\u00a0/g, "").trim(), "Ainda não. A resposta é Falha na autenticação.");
  const feedback = first.locator(".aws-decision-feedback");
  assert.equal(await feedback.getAttribute("data-result"), "incorrect");
  assert.match(await feedback.textContent(), /Sua escolha, Autenticada; ação permitida/);
  assert.match(await feedback.textContent(), /Sem o código, a autenticação não termina/);
  assert.equal(await feedback.getAttribute("role"), "status");
  assert.equal(await feedback.getAttribute("aria-live"), "off");
  // Verificações seguidas repetem o anúncio (o texto muda por um espaço sem quebra).
  const before = await announce.textContent();
  await first.getByRole("button", { name: "Verificar resposta" }).click();
  assert.notEqual(await announce.textContent(), before);
  assert.equal((await announce.textContent()).replace(/\u00a0/g, "").trim(), "Ainda não. A resposta é Falha na autenticação.");
  // Trocar a opção depois de verificar remove o retorno e o anúncio.
  await first.getByLabel("Falha na autenticação").check();
  assert.equal((await feedback.textContent()).trim(), "");
  assert.equal((await announce.textContent()).trim(), "");
  await first.getByRole("button", { name: "Verificar resposta" }).click();
  assert.equal(await feedback.getAttribute("data-result"), "correct");
  assert.equal((await announce.textContent()).replace(/\u00a0/g, "").trim(), "Correto. A resposta é Falha na autenticação.");
  // Cenário com MFA ativa e ação negada: a MFA não concede permissão.
  await page.locator('.aws-decision[data-decision="mfa-nao-concede"]').getByLabel("Autenticada; ação negada").check();
  await page.locator('.aws-decision[data-decision="mfa-nao-concede"]').getByRole("button", { name: "Verificar resposta" }).click();
  assert.match(await page.locator('.aws-decision[data-decision="mfa-nao-concede"] .aws-decision-feedback').textContent(), /Correto\..*MFA reforça a autenticação/s);
  assert.equal(await second.locator(".aws-decision-feedback").textContent().then((value) => value.trim()), "", "o outro cenário não muda");
  assert.match(await page.locator(".aws-decision-count").last().textContent(), /Cenário 5 de 5 · Aprofundamento/);
});

test("CT-14 e CT-17: só teclado, com foco visível, e alvos de toque de pelo menos 44 px", async (t) => {
  for (const options of [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }]) {
    const label = viewLabel(options);
    const { page } = await openFoundation(t, "identidades-e-permissoes", options);
    const controls = await page.evaluate(() => [...document.querySelectorAll(".aws-iam summary, .aws-decisions input[type=radio], .aws-decisions button")]
      .map((node) => (node.matches("input") ? node.closest("label") : node)).map((node) => {
        const box = node.getBoundingClientRect();
        return { width: box.width, height: box.height, text: node.textContent.trim().slice(0, 40) };
      }));
    assert.ok(controls.length >= 5 * 4, label);
    for (const control of controls) assert.ok(control.width >= 44 && control.height >= 44, `${label}: ${control.text} ${control.width}x${control.height}`);
    // Ordem do DOM: o primeiro foco dentro da exploração é o resumo da relação, e depois vêm rádios e botões da prática.
    await page.locator(".aws-iam-relations > summary").focus();
    const ring = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return { outline: parseFloat(style.outlineWidth) > 0 && style.outlineStyle !== "none", shadow: style.boxShadow !== "none" };
    });
    assert.ok(ring.outline || ring.shadow, `${label}: foco do resumo`);
    const order = [];
    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press("Tab");
      order.push(await page.evaluate(() => document.activeElement.tagName + (document.activeElement.closest(".aws-decisions") ? ":pratica" : "")));
    }
    assert.ok(order.some((entry) => entry.endsWith(":pratica")), `${label}: ${order}`);
    const radio = page.locator('.aws-decision[data-decision="mfa-incompleta"] input[type=radio]').first();
    await radio.focus();
    const focused = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return parseFloat(style.outlineWidth) > 0 && style.outlineStyle !== "none";
    });
    assert.ok(focused, `${label}: foco do rádio`);
    await page.keyboard.press("ArrowDown");
    assert.ok(await page.locator('.aws-decision[data-decision="mfa-incompleta"] input[type=radio]:checked').count() === 1, `${label}: setas entre opções`);
  }
});

test("CT-16: com movimento reduzido, nenhum bloco novo tem animação ou transição", async (t) => {
  for (const id of ["identidades-e-permissoes", "credenciais-e-federacao"]) {
    const { page } = await openFoundation(t, id, { width: 1440, height: 900 });
    const moving = await page.evaluate(() => [...document.querySelectorAll(".aws-iam, .aws-iam *")].filter((node) => {
      const style = getComputedStyle(node);
      return style.animationName !== "none" || style.transitionProperty.split(",").some((property, index) =>
        property.trim() !== "none" && parseFloat(style.transitionDuration.split(",")[index % style.transitionDuration.split(",").length]) > 0);
    }).map((node) => node.className || node.tagName));
    assert.deepEqual(moving, [], id);
  }
});

test("CT-18: figura com legenda, listas, lang=\"en\", ícones ocultos, estado em texto e foco só nos controles", async (t) => {
  const { page, explore } = await openFoundation(t, "identidades-e-permissoes", { width: 1440, height: 900 });
  assert.equal(await explore.locator("figure.aws-iam-map > figcaption").count(), 1);
  assert.equal(await explore.locator("ul.aws-iam-cards > li > h3").count(), 5);
  assert.equal(await explore.locator("dl > div > dt").count(), 15);
  assert.ok(await explore.locator('[lang="en"]').count() >= 6);
  assert.equal(await explore.locator('.aws-iam-icon:not([aria-hidden="true"])').count(), 0);
  assert.equal(await explore.locator(".aws-iam-relation-figure").getAttribute("aria-hidden"), "true");
  // Os cartões não recebem foco; só o resumo da relação e os links.
  const focusable = await explore.evaluate((node) => [...node.querySelectorAll("*")].filter((item) => item.tabIndex >= 0).map((item) => item.tagName));
  assert.ok(focusable.every((tag) => ["SUMMARY", "A"].includes(tag)), focusable.join());
  // Sem cor como único sinal: o veredito é texto.
  await page.locator('.aws-decision[data-decision="grupo-com-permissao"]').getByLabel("Autenticada; ação permitida").check();
  await page.locator('.aws-decision[data-decision="grupo-com-permissao"]').getByRole("button", { name: "Verificar resposta" }).click();
  assert.match(await page.locator('.aws-decision[data-decision="grupo-com-permissao"] .aws-decision-feedback').textContent(), /^\s*Correto\./);
});
