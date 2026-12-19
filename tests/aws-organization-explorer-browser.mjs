// #276 · Organização fictícia em Chromium: seleção de OU e contas abrangidas (T-I1 a T-I6) e acessibilidade (T-A1 a T-A7)
// nas explorações de f:governanca-e-conformidade e f:cobranca-e-custos, a 320, 390 e 1440 px, com texto a 200%.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { accountsUnder, organizationTree } from "../frontend/data/aws-library/visual/organization-tree.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/organizacao-276/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const { nodes } = organizationTree;
const ous = nodes.filter(({ kind }) => kind === "ou").map(({ id }) => id);
const byId = new Map(nodes.map((item) => [item.id, item]));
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

async function open(t, { width = 1440, height = 1000, colorScheme = "light", hasTouch = false, reducedMotion = "reduce" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR", reducedMotion, hasTouch });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === origin) return route.fallback();
    external.push(route.request().url());
    return route.abort();
  });
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, [], "nenhuma requisição fora do servidor local");
  });
  return page;
}
const zoomed = async (page, zoom) => {
  if (!zoom) return;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === "32px");
};
const libraryUrl = (topic) => origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: `clf-c02/fundamentos/${topic}` });
async function openGovernance(t, options = {}) {
  const page = await open(t, options);
  await page.goto(libraryUrl("governanca-e-conformidade"));
  const explore = page.locator(".aws-org-explore");
  await explore.waitFor();
  await zoomed(page, options.zoom);
  return { page, explore };
}
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
// Contas com o texto "Abrangida" visível, em ids do contrato.
const reached = (explore) => explore.locator(".aws-org-account").evaluateAll((items) =>
  items.filter((item) => item.querySelector(".aws-org-reach")?.checkVisibility()).map((item) => item.dataset.node));
const visiblePanels = (explore) => explore.locator(".aws-org-panel").evaluateAll((panels) =>
  panels.filter((panel) => panel.checkVisibility()).map((panel) => panel.dataset.ou));
async function choose(explore, value, touch) {
  if (touch) await explore.locator(`.aws-org-options label:has(input[value="${value}"])`).tap();
  else await explore.locator(`input[name="aws-org-ou"][value="${value}"]`).check();
}
// Cada controle de toque mede ao menos 44 px de altura.
const touchHeights = (locator) => locator.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height * 100) / 100));
// Palavras partidas entre linhas dentro do nó (a quebra logo depois de um hífen da própria palavra é normal).
const splitWords = (locator) => locator.evaluate((node) => {
  const split = [];
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (!text.parentElement.checkVisibility()) continue;
    for (const match of text.data.matchAll(/[^\s-]+/g)) {
      const range = document.createRange();
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
      if (tops.size > 1 && match[0].length < 14) split.push(match[0]);
    }
  }
  return split;
});

const views = [{ width: 1440, height: 900 }, { width: 1440, height: 900, colorScheme: "dark" },
  { width: 390, height: 844, hasTouch: true }, { width: 320, height: 844 }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }];

test("T-I1 a T-I3 e T-I6: a escolha de OU mostra só as contas abrangidas, troca o destaque e volta ao estado inicial", async (t) => {
  for (const options of views) {
    const { page, explore } = await openGovernance(t, options);
    const label = `${options.width} px ${options.colorScheme ?? "light"}${options.zoom ? " 200%" : ""}`;
    // T-I1: "Nenhuma OU" vem marcada e nenhuma conta mostra "Abrangida".
    assert.ok(await explore.getByRole("radio", { name: "Nenhuma OU" }).isChecked(), label);
    assert.deepEqual(await reached(explore), [], label);
    assert.deepEqual(await visiblePanels(explore), ["none"], label);
    // T-I2: para cada OU, as contas abrangidas são exatamente accountsUnder(ou).
    for (const ou of ous) {
      await choose(explore, ou, options.hasTouch);
      assert.deepEqual(await reached(explore), accountsUnder(ou), `${label} ${ou}`);
      assert.deepEqual(await visiblePanels(explore), [ou], `${label} ${ou}`);
      const panel = explore.locator(`.aws-org-panel[data-ou="${ou}"]`);
      assert.deepEqual(await panel.locator(".aws-org-reached strong").allTextContents(), accountsUnder(ou).map((id) => byId.get(id).label));
      // T-I6: a conta de gerenciamento nunca recebe "Abrangida".
      assert.ok(!(await reached(explore)).includes("conta-gerenciamento"), `${label} ${ou}`);
      assert.equal(await explore.locator('[data-node="conta-gerenciamento"] .aws-org-reach').count(), 0);
      assert.ok(await fits(page), `${label} ${ou}: rolagem horizontal`);
      assert.deepEqual(await splitWords(explore.locator(".aws-org-figure")), [], `${label} ${ou}: palavras partidas`);
    }
    // A OU Produção inclui a conta de pagamentos, da OU aninhada.
    await choose(explore, "ou-producao", options.hasTouch);
    assert.deepEqual(await reached(explore), ["conta-producao", "conta-pagamentos"], label);
    // T-I3: trocar de OU remove o destaque anterior; "Nenhuma OU" volta ao estado inicial.
    await choose(explore, "ou-seguranca", options.hasTouch);
    assert.deepEqual(await reached(explore), ["conta-auditoria", "conta-registros"], label);
    await choose(explore, "none", options.hasTouch);
    assert.deepEqual(await reached(explore), [], label);
    assert.deepEqual(await visiblePanels(explore), ["none"], label);
    assert.ok(await fits(page), `${label}: rolagem horizontal`);
  }
});

test("T-I4 e T-I5: recolher uma OU esconde a subárvore e mantém a contagem; a interação não usa rede nem temporizador", async (t) => {
  const { page, explore } = await openGovernance(t, { width: 1440, height: 900 });
  const production = explore.locator('.aws-org-ou[data-node="ou-producao"] > details');
  assert.equal(await production.evaluate((node) => node.open), true);
  const summary = production.locator("> summary");
  assert.match((await summary.textContent()).replace(/\s+/g, " ").trim(), /^OU Produção \(2 contas\)$/);
  await choose(explore, "ou-producao");
  await summary.click();
  assert.equal(await production.evaluate((node) => node.open), false);
  assert.equal(await explore.locator('[data-node="conta-pagamentos"] .aws-org-node').isVisible(), false);
  assert.match((await summary.textContent()).replace(/\s+/g, " ").trim(), /^OU Produção \(2 contas\)$/);
  // O painel continua listando as contas abrangidas, mesmo com a OU recolhida.
  assert.deepEqual(await explore.locator('.aws-org-panel[data-ou="ou-producao"] .aws-org-reached strong').allTextContents(),
    ["Conta de produção da loja", "Conta de pagamentos"]);
  await summary.click();
  assert.equal(await production.evaluate((node) => node.open), true);
  assert.deepEqual(await reached(explore), ["conta-producao", "conta-pagamentos"]);
  // T-I5: sem animação em curso nem trabalho agendado depois da interação.
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  assert.equal(await page.evaluate(() => new Promise((resolve) => setTimeout(() => resolve(document.getAnimations().length), 300))), 0);
});

test("T-A1 e T-A2: o teclado opera tudo, o foco é visível e a semântica é nativa", async (t) => {
  const { page, explore } = await openGovernance(t, { width: 1440, height: 900 });
  // T-A2: fieldset com legend, summary nativo, listas aninhadas e um só nav de caminho na página.
  assert.equal(await explore.locator("fieldset.aws-org-picker > legend").textContent(), "Escolha uma OU para ver as contas que ela abrange");
  assert.equal(await explore.locator(".aws-org-ou > details > summary").count(), 4);
  assert.ok(await explore.locator(".aws-org-tree ul ul").count() >= 1);
  assert.equal(await page.locator("nav.aws-library-breadcrumbs").count(), 1);
  assert.equal(await page.locator(".aws-org nav, .aws-org [role=tree], .aws-org [role=treeitem]").count(), 0);
  // T-A1: Tab chega ao grupo de rádios, as setas trocam a OU e o contorno aparece.
  const none = explore.getByRole("radio", { name: "Nenhuma OU" });
  await none.focus();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await reached(explore), accountsUnder("ou-seguranca"));
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await reached(explore), accountsUnder("ou-desenvolvimento"));
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  assert.deepEqual(await reached(explore), []);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => {
    const active = document.activeElement;
    const style = getComputedStyle(active);
    return { tag: active.tagName, inTree: Boolean(active.closest(".aws-org-tree")), outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  assert.equal(focused.tag, "SUMMARY");
  assert.equal(focused.inTree, true);
  assert.notEqual(focused.outline, "none");
  assert.ok(focused.width >= 2);
  // Enter e Espaço abrem e recolhem.
  const details = page.locator(":focus").locator("xpath=..");
  assert.equal(await details.evaluate((node) => node.open), true);
  await page.keyboard.press("Enter");
  assert.equal(await details.evaluate((node) => node.open), false);
  await page.keyboard.press("Space");
  assert.equal(await details.evaluate((node) => node.open), true);
  // O rádio focado mostra o contorno no rótulo.
  await none.focus();
  await page.keyboard.press("ArrowRight");
  const label = await explore.locator(".aws-org-options label:has(input:focus-visible)").evaluate((node) => {
    const style = getComputedStyle(node);
    return { outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  assert.notEqual(label.outline, "none");
  assert.ok(label.width >= 2);
});

test("T-A3: o que muda não depende de cor: Abrangida, Conta pagadora e o tipo do nó são texto", async (t) => {
  const { page, explore } = await openGovernance(t, { width: 390, height: 844, colorScheme: "dark" });
  await choose(explore, "ou-desenvolvimento");
  const reachTexts = await explore.locator(".aws-org-reach").evaluateAll((items) => items.filter((item) => item.checkVisibility()).map((item) => item.innerText));
  assert.deepEqual(reachTexts, ["Abrangida", "Abrangida"]);
  assert.equal(await explore.locator(".aws-org-tag").innerText(), "Conta pagadora");
  const names = await explore.locator(".aws-org-node strong").allTextContents();
  assert.ok(names.every((name) => /^(Raiz|OU|Conta)\b/.test(name)), names.join(", "));
  // Cores forçadas: o destaque também aparece por borda e texto, sem depender do fundo.
  await page.emulateMedia({ forcedColors: "active" });
  assert.deepEqual(await reached(explore), accountsUnder("ou-desenvolvimento"));
  assert.ok(await fits(page));
});

test("T-A4, T-A5 e T-A7: a 320, 390 e 1440 px, a 200% e nos dois temas, nada corta, os alvos medem 44 px e os termos em inglês têm lang", async (t) => {
  for (const options of views) {
    const { page, explore } = await openGovernance(t, options);
    const label = `${options.width} px ${options.colorScheme ?? "light"}${options.zoom ? " 200%" : ""}`;
    assert.ok(await fits(page), `${label}: rolagem horizontal`);
    // Abre todos os blocos recolhíveis da exploração e confere a largura de cada elemento.
    const closed = page.locator(".aws-org details:not([open]) > summary");
    for (let index = await closed.count(); index > 0; index -= 1) await closed.first().click();
    assert.ok(await fits(page), `${label}: rolagem horizontal com tudo aberto`);
    const outside = await page.evaluate(() => {
      const limit = document.documentElement.clientWidth + 1;
      return [...document.querySelectorAll(".aws-org *")].filter((node) => node.checkVisibility() && node.getBoundingClientRect().right > limit)
        .map((node) => `${node.tagName}.${node.className}`);
    });
    assert.deepEqual(outside, [], `${label}: elementos fora da tela`);
    assert.deepEqual(await splitWords(page.locator(".aws-org-compare")), [], `${label}: palavras partidas na comparação`);
    // T-A5: rótulos dos rádios e summaries medem pelo menos 44 px de altura.
    for (const height of await touchHeights(explore.locator(".aws-org-options label"))) assert.ok(height >= 44, `${label}: rótulo com ${height} px`);
    for (const height of await touchHeights(page.locator(".aws-org-ou > details > summary, .aws-org-paths > summary, .aws-org-compare details > summary"))) {
      assert.ok(height >= 44, `${label}: summary com ${height} px`);
    }
    // T-A5 (toque): tocar no summary abre e recolhe.
    if (options.hasTouch) {
      const summary = explore.locator('.aws-org-ou[data-node="ou-seguranca"] > details > summary');
      await summary.tap();
      assert.equal(await summary.evaluate((node) => node.parentElement.open), false, label);
      await summary.tap();
      assert.equal(await summary.evaluate((node) => node.parentElement.open), true, label);
    }
    // T-A7: "root user" e os termos oficiais saem com lang="en".
    const english = await page.locator(".aws-org [lang=en]").allTextContents();
    assert.ok(english.includes("root user"), label);
    for (const term of ["administrative root (root)", "management account", "member account", "organizational unit (OU)"]) {
      assert.ok(english.some((text) => text.includes(term)), `${label}: ${term}`);
    }
  }
});

test("T-A6: com movimento reduzido nenhuma transição ou animação dura mais que zero", async (t) => {
  const { page, explore } = await openGovernance(t, { width: 1440, height: 900, reducedMotion: "reduce" });
  await choose(explore, "ou-pagamentos");
  const motion = await page.evaluate(() => [...document.querySelectorAll(".aws-org, .aws-org *")].flatMap((node) => {
    const style = getComputedStyle(node);
    const durations = [...style.transitionDuration.split(","), ...style.animationDuration.split(",")].map((value) => parseFloat(value));
    return durations.some((value) => value > 0) ? [`${node.tagName}.${node.className}`] : [];
  }));
  assert.deepEqual(motion, []);
});

test("a exploração de cobrança consolidada cabe de 1440 a 320 px, com texto a 200%, e liga ao desafio", async (t) => {
  for (const options of views) {
    const page = await open(t, options);
    await page.goto(libraryUrl("cobranca-e-custos"));
    const explore = page.locator(".aws-org-billing");
    await explore.waitFor();
    await zoomed(page, options.zoom);
    const label = `${options.width} px ${options.colorScheme ?? "light"}${options.zoom ? " 200%" : ""}`;
    assert.ok(await fits(page), `${label}: rolagem horizontal`);
    const members = await explore.locator(".aws-bill-members li").allTextContents();
    assert.deepEqual(members.map((text) => text.trim()), nodes.filter(({ role }) => role === "member").map(({ label: name }) => name), label);
    assert.match(await explore.locator(".aws-bill-payer").innerText(), /Conta de gerenciamento/);
    assert.equal(await explore.locator(".aws-bill-arrow").getAttribute("aria-hidden"), "true");
    assert.deepEqual(await splitWords(explore), [], `${label}: palavras partidas`);
    const link = explore.getByRole("link", { name: "Gerenciamento financeiro" });
    assert.match(await link.getAttribute("data-aws-library-path"), /desafios\/clf-gerenciamento-financeiro$/);
    assert.equal(await page.locator("#aws-library-foundation-explore").textContent(), "Veja a cobrança consolidada");
  }
});

test("a navegação interna da exploração leva às fichas e ao Comparador sem sair do portal", async (t) => {
  const { page } = await openGovernance(t, { width: 1440, height: 900 });
  const paths = await page.locator(".aws-org a[data-aws-library-path]").evaluateAll((links) => links.map((link) => link.dataset.awsLibraryPath));
  assert.deepEqual(paths, ["clf-c02/comparador/iam-cognito-identity-center", "clf-c02/organizations", "clf-c02/control-tower"]);
});
