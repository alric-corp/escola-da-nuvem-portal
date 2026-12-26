// #277 · A seção de SCP na rota real de Governança, com dados fictícios e sem rede externa.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/scp-277/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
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

const sectionId = "aws-library-foundation-scp";
const sectionTitle = /teto da SCP/i;
async function openGovernance(t, { width = 1440, height = 900, colorScheme = "light", zoom = 1, forcedColors = "none" } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, colorScheme, locale: "pt-BR", hasTouch: width <= 390, reducedMotion: "reduce", forcedColors,
  });
  const page = await context.newPage();
  const errors = [], external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === origin) return route.fallback();
    external.push(route.request().url());
    return route.abort();
  });
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  const query = new URLSearchParams({ demo: "1", biblioteca: "clf-c02/fundamentos/governanca-e-conformidade" });
  await page.goto(origin + prefix + "?" + query);
  const scp = page.locator("section[aria-labelledby=" + sectionId + "]");
  await scp.waitFor();
  if (zoom === 2) {
    const numeral = scp.locator(".aws-scp-venn text").first();
    const fontSize = () => numeral.evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    const standardSize = await fontSize();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
    await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === "32px");
    assert.ok(await fontSize() >= standardSize * 1.95, "o tamanho dos números acompanha o ajuste de fonte");
  }
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("html").getAttribute("data-theme"), colorScheme);
  return { page, scp };
}

const index = (page) => page.getByRole("navigation", { name: /Nesta página|Neste fundamento/ });
const tableSizes = (scp) => scp.getByRole("table").evaluateAll((tables) => tables.map((table) => {
  const [header, cell] = table.tBodies[0].rows[0].cells;
  return { stacked: cell.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 1,
    hasLabel: cell.querySelector(".aws-library-table-mobile-label")?.checkVisibility() ?? false };
}));
const numberedRegions = (scp) => scp.locator(".aws-scp-venn").evaluate((svg) => {
  const circles = [...svg.querySelectorAll("circle")];
  const drawn = [...svg.querySelectorAll("text")];
  return drawn.map((number) => {
    const box = number.getBBox();
    const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]];
    const distances = (circle) => corners.map(([x, y]) => Math.hypot(x - circle.cx.baseVal.value, y - circle.cy.baseVal.value));
    return [number.textContent.trim(), ...circles.map((circle) => {
      const radius = circle.r.baseVal.value;
      const values = distances(circle);
      if (values.every((value) => value < radius)) return "inside";
      const cx = circle.cx.baseVal.value, cy = circle.cy.baseVal.value;
      const nearestX = Math.max(box.x, Math.min(cx, box.x + box.width));
      const nearestY = Math.max(box.y, Math.min(cy, box.y + box.height));
      if (Math.hypot(nearestX - cx, nearestY - cy) > radius) return "outside";
      return "crosses";
    })];
  });
});
const splitWords = (scp) => scp.evaluate((section) => {
  const split = [];
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.checkVisibility() || node.parentElement.closest("svg")) continue;
    for (const match of node.data.matchAll(/[^\s-]+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const lines = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
      if (lines.size > 1) split.push(match[0]);
    }
  }
  return split;
});

async function capture(target, name) {
  if (!process.env.SCP_EVIDENCE) return;
  await mkdir(process.env.SCP_EVIDENCE, { recursive: true });
  const page = target.page();
  const viewport = page.viewportSize();
  const box = await target.boundingBox();
  const height = Math.max(viewport.height, Math.ceil(box.height) + 160);
  if (height > viewport.height) await page.setViewportSize({ width: viewport.width, height });
  try {
    await target.screenshot({ path: path.join(process.env.SCP_EVIDENCE, name + ".png") });
  } finally {
    if (height > viewport.height) await page.setViewportSize(viewport);
  }
}

async function evidence(scp, name) {
  await capture(scp.locator(".aws-scp-intersection"), name + "-figura");
  await capture(scp.locator(".aws-scp-matrix table"), name + "-matriz");
  if (name === "1440-claro" || name === "390-claro") {
    await capture(scp.locator(".aws-scp-scenarios"), name + "-cenarios");
  }
}

test("o índice coloca o teto da SCP depois da organização e leva o foco à seção", async (t) => {
  for (const width of [1440, 390]) {
    const { page, scp } = await openGovernance(t, { width });
    if (width === 390) await page.locator(".aws-library-index-compact summary").press("Enter");
    const navigation = index(page);
    const link = navigation.getByRole("link", { name: sectionTitle });
    assert.equal(await link.getAttribute("href"), "#" + sectionId);
    assert.match(await link.locator("xpath=../preceding-sibling::li[1]").innerText(), /Explore a organização/i);
    await capture(navigation, width + "-indice");
    await link.press("Enter");
    assert.ok(await scp.evaluate((node) =>
      document.querySelector(".aws-org-explore").closest(".aws-library-detail-section").nextElementSibling === node));
    const heading = scp.getByRole("heading", { level: 2, name: sectionTitle });
    await heading.evaluate((node) => {
      if (document.activeElement !== node) throw new Error("O foco não chegou ao título da seção");
    });
    await page.keyboard.press("Tab");
    assert.ok(await scp.evaluate((node) => node.contains(document.activeElement)));
    assert.doesNotMatch(await page.locator("main").innerText(), /não encontrad|não existe/i);
  }
});

test("o aluno lê as três situações e encontra a quarta com negação explícita", async (t) => {
  const { page, scp } = await openGovernance(t);
  const introduction = await scp.locator(".aws-scp-matrix").evaluate((matrix) => {
    const precedingText = [];
    for (let section = matrix.previousElementSibling; section; section = section.previousElementSibling) {
      precedingText.unshift(section.textContent.trim());
    }
    return precedingText.join("\n").replace(/\s+/g, " ");
  });
  assert.match(introduction, /Neste modelo/);
  const terms = await scp.locator(".aws-scp-terms").evaluate((definitions) => {
    const matrix = definitions.closest(".aws-scp").querySelector(".aws-scp-matrix");
    return {
      precedesMatrix: Boolean(definitions.compareDocumentPosition(matrix) & Node.DOCUMENT_POSITION_FOLLOWING),
      terms: [...definitions.querySelectorAll("dt")].map((term) => term.textContent.trim()),
    };
  });
  assert.equal(terms.precedesMatrix, true);
  assert.equal(terms.terms.length, 3);
  for (const pattern of [/unidade organizacional.*\bOU\b/i, /conta-membro/i, /caminho/i]) {
    assert.ok(terms.terms.some((term) => pattern.test(term)), pattern.source);
  }
  assert.match((await scp.locator(".aws-scp-path").innerText()).replace(/\s+/g, " "),
    /Caminho da conta: Raiz da organização .*OU Produção .*Conta de produção da loja/);
  const cards = scp.locator(".aws-scp-card");
  assert.equal(await cards.count(), 3);
  for (const [index, service, result] of [
    [0, /Amazon S3/, /Permitido/],
    [1, /Amazon EC2/, /Negado: negação implícita/],
    [2, /Amazon DynamoDB/, /em pelo menos um nível do caminho, nenhuma SCP permite a ação/i],
  ]) {
    const card = cards.nth(index);
    assert.match(await card.innerText(), service);
    assert.match(await card.locator("dd strong").innerText(), result);
  }
  const link = index(page).getByRole("link", { name: sectionTitle });
  await link.press("Enter");
  const summaries = await scp.locator("details > summary").all();
  assert.equal(summaries.length, 2);
  const tabStops = await scp.locator("a, summary").count();
  for (const item of summaries) {
    assert.ok((await item.boundingBox())?.height >= 44, "alvo com ao menos 44 px");
    assert.equal(await item.evaluate((node) => node.parentElement.open), false);
    for (let step = 0; step < tabStops; step += 1) {
      await page.keyboard.press("Tab");
      if (await item.evaluate((node) => node === document.activeElement)) break;
    }
    assert.ok(await item.evaluate((node) => {
      const style = getComputedStyle(node);
      return node === document.activeElement && node.matches(":focus-visible")
        && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
    }), "o teclado chega ao controle com foco visível");
    await page.keyboard.press("Space");
    assert.equal(await item.evaluate((node) => node.parentElement.open), true);
  }
  const truth = scp.getByRole("table", { name: /resultado de cada combinação, com o motivo/i });
  assert.equal(await truth.getByRole("rowheader").count(), 6);
  const explicit = truth.getByRole("row", { name: /Combinação 4/ });
  assert.equal(await explicit.getByRole("cell", { name: "Concede", exact: true }).count(), 1);
  const explicitText = await explicit.innerText();
  for (const expected of [/negação explícita/i, /DynamoDB/, /OU Produção/]) {
    assert.match(explicitText, expected);
  }
  assert.equal(await explicit.getByText("Deny", { exact: true }).first().getAttribute("lang"), "en");
  const scope = scp.getByRole("table", { name: /escopo|exceções/i });
  assert.equal(await scope.getByRole("rowheader").count(), 5);
  assert.equal(await scope.getByRole("columnheader", { name: "Quem" }).count(), 1);
  const rootUser = scope.getByRole("row", { name: /Usuário raiz/ });
  assert.match(await rootUser.innerText(), /conta-membro/i);
  assert.match(await scp.locator(".aws-scp-scope").innerText(), /Enterprise Support/);
  const linkedRole = scope.getByRole("row", { name: /vinculada a serviço/i });
  assert.match(await linkedRole.innerText(), /permissões (?:associadas|da|definidas)/i);
  const wrongLanguage = await scp.evaluate((section) => {
    const terms = /\b(?:Allow|Deny|FullAWSAccess|Enterprise Support|service-linked roles?|permissions boundary|Resource Control Policies)\b/g;
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    const missing = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest("[lang]")?.lang === "en") continue;
      missing.push(...(node.data.match(terms) ?? []));
    }
    return missing;
  });
  assert.deepEqual(wrongLanguage, []);
  for (const [target, name] of [[explicit, "deny-explicito"], [rootUser, "usuario-raiz"], [linkedRole, "funcao-vinculada"]]) {
    await capture(target, "1440-claro-" + name);
  }
});

test("figura, legenda e tabelas cabem em largura estreita, no texto a 200% e nos temas", async (t) => {
  const profiles = [
    { name: "1440-claro", width: 1440 },
    { name: "1440-escuro", width: 1440, colorScheme: "dark" },
    { name: "1440-claro-200", width: 1440, zoom: 2 },
    { name: "768-claro", width: 768 },
    { name: "390-claro", width: 390 },
    { name: "390-escuro", width: 390, colorScheme: "dark" },
    { name: "320-claro", width: 320 },
    { name: "320-escuro-200", width: 320, colorScheme: "dark", zoom: 2 },
    { name: "390-cores-forcadas", width: 390, forcedColors: "active" },
  ];
  for (const profile of profiles) {
    await t.test(profile.name, async (view) => {
      const { page, scp } = await openGovernance(view, profile);
      const fig = scp.locator(".aws-scp-intersection");
      assert.equal(await fig.locator("svg").getAttribute("aria-hidden"), "true");
      assert.ok(await fig.locator("svg").evaluate((svg) => {
        const { width, height } = svg.getBoundingClientRect();
        return svg.checkVisibility() && width > 0 && height > 0 && width <= svg.closest("figure").clientWidth + 1;
      }), profile.name);
      assert.equal(await fig.evaluate((figure) => figure.getAnimations({ subtree: true }).length), 0);
      assert.deepEqual(await numberedRegions(scp), [
        ["1", "inside", "inside"], ["2", "outside", "inside"], ["3", "inside", "outside"], ["4", "outside", "outside"],
      ], profile.name);
      for (const [position, result] of [
        [0, /Permitido/], [1, /negação implícita/], [2, /fora do teto/], [3, /sem concessão e fora do teto/],
      ]) {
        assert.match(await fig.locator("figcaption li").nth(position).innerText(), result, profile.name);
      }
      for (const summary of await scp.locator("details > summary").all()) await summary.press("Enter");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), profile.name);
      assert.deepEqual(await splitWords(scp), [], profile.name);
      const outside = await scp.locator("p, figcaption, table, summary").evaluateAll((nodes) => nodes
        .filter((node) => {
          if (!node.checkVisibility()) return false;
          const { left, right } = node.getBoundingClientRect();
          return left < -1 || right > document.documentElement.clientWidth + 1 || node.scrollWidth > node.clientWidth + 1;
        })
        .map((node) => node.textContent.trim().slice(0, 80)));
      assert.deepEqual(outside, [], profile.name);
      if ([320, 390, 1440].includes(profile.width)) {
        const stacked = profile.width < 1440 || profile.zoom === 2;
        assert.deepEqual(await tableSizes(scp), Array.from({ length: 3 }, () => ({ stacked, hasLabel: stacked })), profile.name);
      }
      await evidence(scp, profile.name);
    });
  }
});
