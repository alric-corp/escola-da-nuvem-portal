// Visual Learning Experience V4 em Chromium: arranjos estreitos no celular, ampliação com rolagem local,
// destaque de etapas no arranjo estreito, legenda das conexões e ícones oficiais sem placa nas superfícies.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/visual-v4/";
const priority = ["ec2", "vpc", "sqs", "lambda", "s3"];
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
// Os cinco diagramas numa coluna de celular, com as larguras calculadas do arranjo estreito.
const harness = `<!doctype html><html lang="pt-BR" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="styles.css"></head>
<body><div class="main" style="padding:0 15px"><main class="aws-library-page" id="catalog"></main></div><script type="module">
  const { diagramFigure } = await import("./aws-library-diagrams.js");
  const { serviceDiagrams } = await import("./data/aws-library/diagrams/services.js");
  const slugs = ${JSON.stringify(priority)};
  document.getElementById("catalog").innerHTML = slugs.map((slug) => diagramFigure(serviceDiagrams[slug], slug)).join("");
  window.graphs = slugs.map((slug) => {
    const { nodes, edges, groups } = serviceDiagrams[slug].arrangements.narrow;
    return { nodes: nodes.map(({ id, width }) => ({ id, width })),
      labels: edges.filter(({ labelBox }) => labelBox).map(({ labelBox, badge }) => labelBox[2] - (badge ? 24 : 0)),
      groups: groups.map(({ title, box, kind }) => ({ title, right: box[0] + box[2], kind })) };
  });
  document.documentElement.dataset.ready = "1";
</script></body></html>`;
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === prefix + "ensaio-estreito.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness);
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

async function open(t, { width = 1440, height = 1000, colorScheme = "light", zoom = 1, hasTouch = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR", reducedMotion: "reduce", hasTouch });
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

test("os cinco diagramas prioritários usam o arranjo estreito em 320, 360 e 390 px, sem rolagem e com texto legível", async (t) => {
  for (const colorScheme of ["light", "dark"]) {
    for (const width of [320, 360, 390]) {
      const page = await open(t, { width, height: 844, colorScheme });
      for (const slug of priority) {
        await page.goto(libraryUrl(`clf-c02/${slug}`));
        const figure = page.locator(`[data-aws-diagram-service=${slug}] .aws-diagram`);
        await figure.waitFor();
        await page.evaluate(() => document.fonts.ready);
        const state = await figure.evaluate((node) => {
          const narrow = node.querySelector(".aws-diagram-narrow");
          const svg = narrow.querySelector("svg");
          const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          const title = svg.querySelector(".aws-svg-node-title");
          return {
            narrow: getComputedStyle(narrow).display, wide: getComputedStyle(node.querySelector(".aws-diagram-frame")).display,
            pan: getComputedStyle(node.querySelector(".aws-diagram-pan")).display,
            scale, text: parseFloat(getComputedStyle(title).fontSize) * scale,
            inside: svg.getBoundingClientRect().left >= -0.5 && svg.getBoundingClientRect().right <= innerWidth + 0.5,
          };
        });
        const label = `${slug} ${width} ${colorScheme}`;
        assert.equal(state.narrow, "block", label);
        assert.equal(state.wide, "none", label);
        assert.equal(state.pan, "none", label);
        assert.ok(state.inside, label);
        // Sem redução excessiva: o desenho fica entre 92% e 125% do tamanho de referência.
        assert.ok(state.scale >= 0.92 && state.scale <= 1.25, `${label}: escala ${state.scale.toFixed(2)}`);
        assert.ok(state.text >= 12, `${label}: texto ${state.text.toFixed(1)} px`);
        assert.ok(await fits(page), `${label}: rolagem horizontal`);
      }
    }
  }
});

test("o texto do arranjo estreito cabe nos nós, nas pílulas e nos limites calculados", async (t) => {
  const page = await open(t, { width: 360, height: 844 });
  await page.goto(origin + prefix + "ensaio-estreito.html");
  await page.waitForSelector("html[data-ready='1']");
  await page.evaluate(() => document.fonts.ready);
  const problems = await page.evaluate(() => {
    const found = [];
    document.querySelectorAll(".aws-diagram").forEach((figure, index) => {
      const graph = window.graphs[index];
      const narrow = figure.querySelector(".aws-diagram-narrow");
      narrow.querySelectorAll(".aws-svg-node").forEach((node, position) => {
        for (const span of node.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > graph.nodes[position].width - 4) found.push(`${graph.nodes[position].id}: ${span.textContent}`);
        }
      });
      narrow.querySelectorAll(".aws-svg-edge-label").forEach((label, position) => {
        for (const span of label.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > graph.labels[position] - 6) found.push(`rótulo: ${span.textContent}`);
        }
      });
      for (const title of narrow.querySelectorAll(".aws-svg-group-label text")) {
        const group = graph.groups.find(({ title: text }) => text.replace(/\s+/g, "") === title.textContent.replace(/\s+/g, ""));
        const box = title.getBBox();
        if (!group) found.push(`limite sem título: ${title.textContent}`);
        else if (box.x + box.width > group.right + 0.5) found.push(`limite: ${group.title}`);
      }
    });
    return found;
  });
  assert.deepEqual(problems, []);
});

test("no celular, Ampliar abre o arranjo amplo com rolagem local; Esc fecha e devolve o foco", async (t) => {
  const page = await open(t, { width: 360, height: 800 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const figure = page.locator("[data-aws-diagram-service=ec2] .aws-diagram");
  await figure.waitFor();
  const expand = figure.getByRole("button", { name: /^Ampliar diagrama/ });
  await expand.focus();
  await page.keyboard.press("Enter");
  const dialog = figure.locator("dialog");
  await dialog.waitFor();
  const inside = await dialog.evaluate((node) => {
    const scroll = node.querySelector(".aws-diagram-scroll");
    const svg = scroll?.querySelector("svg");
    return { open: node.open, scrollable: scroll.scrollWidth > scroll.clientWidth, width: svg.viewBox.baseVal.width, tabindex: scroll.tabIndex };
  });
  assert.equal(inside.open, true);
  assert.equal(inside.scrollable, true);
  assert.ok(inside.width > 800);
  assert.equal(inside.tabindex, 0);
  assert.ok(await fits(page));
  await page.keyboard.press("Escape");
  await figure.locator(".aws-diagram-frame .aws-diagram-scroll").waitFor({ state: "attached" });
  assert.equal(await dialog.evaluate((node) => node.open), false);
  assert.equal(await expand.evaluate((node) => node === document.activeElement), true);
  // O desenho amplo volta à figura, ainda oculto no celular.
  assert.equal(await figure.locator(".aws-diagram-frame .aws-diagram-scroll").count(), 1);
  assert.equal(await figure.locator(".aws-diagram-frame").evaluate((node) => getComputedStyle(node).display), "none");
});

test("as etapas destacam o percurso também no arranjo estreito, pelo teclado, incluindo a resposta pelo API Gateway", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl("clf-c02/lambda"));
  const figure = page.locator("[data-aws-diagram-service=lambda] .aws-diagram");
  await figure.waitFor();
  const steps = figure.getByRole("group", { name: "Etapas do cenário" });
  await steps.getByRole("radio", { name: "Ver o diagrama completo" }).focus();
  for (let index = 0; index < 3; index++) await page.keyboard.press("ArrowDown");
  assert.equal(await steps.getByRole("radio", { name: /^Etapa 3 / }).isChecked(), true);
  const state = await figure.locator(".aws-diagram-narrow svg").evaluate((svg) => ({
    on: [...svg.querySelectorAll(".aws-svg-connector[data-steps~='3']")].map((edge) => [edge.dataset.edge, getComputedStyle(edge).opacity]),
    off: [...svg.querySelectorAll(".aws-svg-connector:not([data-steps~='3'])")].map((edge) => getComputedStyle(edge).opacity),
  }));
  assert.deepEqual(state.on, [["return", "1"], ["return", "1"]]);
  assert.ok(state.off.length > 0 && state.off.every((value) => Number(value) < 0.5));
});

test("a legenda nomeia cada tipo de conexão do diagrama com amostra desenhada", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl("clf-c02/sqs"));
  const legend = page.locator("[data-aws-diagram-service=sqs] .aws-diagram-legend");
  await legend.waitFor();
  const items = await legend.locator("li[data-edge-kind]").evaluateAll((nodes) => nodes.map((node) => ({
    kind: node.dataset.edgeKind, text: node.textContent.trim(), swatch: Boolean(node.querySelector("svg .aws-svg-connector path")),
  })));
  assert.deepEqual(items.map(({ kind }) => kind).sort(), ["async", "event", "poll"]);
  assert.ok(items.every(({ swatch }) => swatch));
  assert.match(items.find(({ kind }) => kind === "poll").text, /^Consulta \(poll\): o consumidor busca os dados na origem$/);
  // O padrão de linha difere entre os tipos, sem depender da cor.
  const dashes = await page.locator("[data-aws-diagram-service=sqs] .aws-diagram-frame .aws-svg-connector").evaluateAll((nodes) =>
    Object.fromEntries(nodes.map((node) => [node.dataset.edge, getComputedStyle(node.querySelector("path")).strokeDasharray])));
  assert.equal(new Set(Object.values(dashes)).size, 3);
});

test("ícones AWS sem placa no catálogo, fichas, fundamentos, comparador, Flashcards e desafios, nos temas Escuro, Sistema e Claro", async (t) => {
  const routes = ["clf-c02", "clf-c02/ec2", "clf-c02/fundamentos/modelos-de-nuvem", "clf-c02/fundamentos/modelos-de-compra",
    "clf-c02/comparador/armazenamento-aws", "clf-c02/flashcards", "clf-c02/desafios"];
  const modes = [["dark", "system"], ["light", "dark"], ["light", "system"]];
  for (const [colorScheme, appearance] of modes) {
    const page = await open(t, { width: 1280, height: 900, colorScheme });
    let darkVariants = 0;
    for (const route of routes) {
      await page.goto(libraryUrl(route));
      await page.locator("h1").first().waitFor();
      await page.waitForLoadState("networkidle");
      // A escolha de aparência vale para a conta de demonstração depois que a sessão é identificada.
      if (appearance !== "system") await page.selectOption("#appearance", appearance);
      const theme = await page.evaluate(() => document.documentElement.dataset.theme);
      assert.equal(theme, appearance === "system" ? colorScheme : appearance, route);
      const state = await page.evaluate(() => {
        const visible = (node) => node.getClientRects().length > 0 && getComputedStyle(node).display !== "none";
        const tiles = [...document.querySelectorAll(".aws-icon-tile")].filter(visible);
        return {
          tiles: tiles.length,
          plates: tiles.filter((tile) => tile.dataset.awsIcon !== "neutral" && getComputedStyle(tile).backgroundColor !== "rgba(0, 0, 0, 0)").length,
          wrongVariant: [...document.querySelectorAll(document.documentElement.dataset.theme === "dark" ? ".aws-icon-light" : ".aws-icon-dark")].filter(visible).length,
          darkShown: [...document.querySelectorAll(".aws-icon-dark")].filter(visible).length,
          filters: [...document.querySelectorAll(".aws-icon-tile img, .aws-svg-icon, .aws-flow-figure img, .aws-concept-icon img")]
            .filter((node) => getComputedStyle(node).filter !== "none").length,
        };
      });
      assert.ok(state.tiles > 0 || route === "clf-c02/flashcards", `${route}: sem ícones`);
      assert.equal(state.plates, 0, `${route} (${theme}): placa sob ícone oficial`);
      assert.equal(state.wrongVariant, 0, `${route} (${theme}): variante do outro tema visível`);
      assert.equal(state.filters, 0, `${route}: filtro sobre ícone`);
      darkVariants += state.darkShown;
    }
    // Os ícones gerais de glifo escuro aparecem com a variante Dark oficial no tema escuro.
    if ((appearance === "system" ? colorScheme : appearance) === "dark") assert.ok(darkVariants > 0);
    else assert.equal(darkVariants, 0);
  }
});

test("ficha no celular: cabeçalho compacto, índice recolhido e links diretos que levam à seção", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const heading = page.getByRole("heading", { level: 1, name: "Amazon EC2" });
  await heading.waitFor();
  await page.locator(".aws-library-editorial").waitFor(); // #103: o corpo aparece com o diagrama, depois do título.
  const compact = page.locator(".aws-library-index-compact");
  assert.equal(await compact.evaluate((node) => node.open), false);
  assert.match(await compact.locator("summary").innerText(), /^Nesta ficha \(10 seções\)$/);
  assert.equal(await page.locator(".aws-library-editorial-index > .aws-library-reading-index").evaluate((node) => getComputedStyle(node).display), "none");
  // O ícone fica ao lado do nome, com 56 px (#77), e o primeiro conteúdo de estudo aparece logo depois do índice.
  const header = await page.locator(".aws-library-detail-heading").evaluate((node) => {
    const icon = node.querySelector(".aws-icon-tile img").getBoundingClientRect();
    const title = node.querySelector("h1").getBoundingClientRect();
    return { icon: icon.width, sideBySide: icon.right <= title.left && icon.top < title.bottom };
  });
  assert.equal(header.icon, 56);
  assert.ok(header.sideBySide);
  const order = await page.evaluate(() => {
    const top = (selector) => document.querySelector(selector).getBoundingClientRect().top + scrollY;
    return { index: top(".aws-library-index-compact"), whatIs: top("#aws-library-what-is"),
      // #103: linhas do H1 além da primeira, com o título composto (Amazon EC2 (Elastic Compute Cloud)).
      extraTitle: (() => {
        const h1 = document.querySelector(".aws-library-service-heading-copy h1");
        return h1.getBoundingClientRect().height - parseFloat(getComputedStyle(h1).lineHeight);
      })() };
  });
  assert.ok(order.whatIs - order.index < 120, JSON.stringify(order));
  // A-01: a definição começa na primeira dobra (referência da pesquisa: antes de 600 px em 390 × 844), mesmo com a
  // barra da demonstração. As ações de leitura e o aviso vão para o fim da leitura; o guia oficial segue nas referências.
  // #103: trade-off registrado. Em 390 px, o título composto ocupa uma segunda linha do H1 no lugar da linha separada
  // do nome por extenso, retirada. O orçamento é o mesmo aprovado no #104: só essa linha (até 40 px) fica fora dos 600 px.
  assert.ok(order.extraTitle >= 0 && order.extraTitle < 40, JSON.stringify(order));
  assert.ok(order.whatIs - order.extraTitle < 600, `O que é em ${order.whatIs} px, com ${order.extraTitle} px da segunda linha do título`);
  const actions = await page.evaluate(() => {
    const progress = document.querySelector(".aws-library-reading-progress");
    const sources = document.querySelector("#aws-library-sources");
    const nav = document.querySelector('[aria-label="Navegar entre serviços"], [aria-label="Navegar no percurso Comece por aqui"]');
    return {
      inHeader: Boolean(document.querySelector(".aws-library-detail-heading [data-study-content]")),
      afterSources: Boolean(sources.compareDocumentPosition(progress) & Node.DOCUMENT_POSITION_FOLLOWING),
      beforeNav: Boolean(progress.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING),
      guide: [...document.querySelectorAll("#aws-library-sources ~ ul a, .aws-library-source-links a")].some((link) => /Guia do Amazon EC2/.test(link.textContent)),
      essential: document.querySelector(".aws-library-service-meta .aws-library-essential-tag")?.textContent,
    };
  });
  assert.deepEqual(actions, { inHeader: false, afterSources: true, beforeNav: true, guide: true, essential: "Essencial" });
  assert.ok(await page.getByRole("button", { name: "Marcar leitura como concluída", exact: true }).isVisible());
  await compact.locator("summary").focus();
  await page.keyboard.press("Enter");
  const demonstration = compact.getByRole("link", { name: "Explore como funciona", exact: true });
  assert.ok(await demonstration.isVisible());
  await demonstration.press("Enter");
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-interactive");
  assert.equal(await page.locator("[data-aws-anim-workbench]").count(), 0);
  const link = compact.getByRole("link", { name: "Pontos de atenção" });
  assert.ok(await link.isVisible());
  await link.click();
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-pitfalls");
  // V5: o link leva ao controle do bloco recolhido e o abre.
  assert.equal(await page.locator("details[data-disclosure='pitfalls']").evaluate((node) => node.open), true);
  const position = await page.locator("#aws-library-pitfalls").evaluate((node) => node.getBoundingClientRect().top);
  assert.ok(position >= -1 && position < 200, String(position));
  assert.ok(await fits(page));
});

test("o exemplo da EC2, que repete o diagrama, fica sob demanda depois das etapas e abre pelo teclado", async (t) => {
  const page = await open(t, { width: 1280, height: 900 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const architecture = page.getByRole("region", { name: "Arquitetura e fluxo" });
  await architecture.locator(".aws-diagram").waitFor();
  const deepen = architecture.locator("details.aws-library-deepen");
  assert.equal(await deepen.evaluate((node) => node.open), false);
  const after = await architecture.evaluate((section) => {
    const steps = section.querySelector(".aws-diagram-steps");
    const details = section.querySelector("details.aws-library-deepen");
    return Boolean(steps.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  assert.ok(after);
  await deepen.locator("summary").focus();
  await page.keyboard.press("Enter");
  assert.ok(await deepen.getByText("Manter um backend disponível mesmo com falha de uma zona.", { exact: true }).isVisible());
  // Outras fichas mantêm o segundo exemplo visível, com cenário diferente do diagrama.
  await page.goto(libraryUrl("clf-c02/sqs"));
  await page.getByText("Exemplo da ficha — Geração de relatórios no portal", { exact: true }).waitFor();
  assert.ok(await page.getByText("Exemplo da ficha — Geração de relatórios no portal", { exact: true }).isVisible());
});

test("fundamentos: a ilustração vem logo após a explicação e Para a prova reúne três subtítulos com os endereços de antes", async (t) => {
  const page = await open(t, { width: 1280, height: 900 });
  await page.goto(libraryUrl("clf-c02/fundamentos/responsabilidade-compartilhada"));
  await page.locator("#aws-library-foundation-visual").waitFor();
  const outline = await page.evaluate(() => [...document.querySelectorAll(".aws-library-foundation-detail h2, .aws-library-foundation-detail h3[id]")]
    .map((node) => `${node.tagName}:${node.id.replace("aws-library-", "")}`));
  assert.deepEqual(outline.slice(0, 2), ["H2:foundation-explanation", "H2:foundation-visual"]);
  const exam = outline.indexOf("H2:foundation-exam");
  assert.deepEqual(outline.slice(exam, exam + 4), ["H2:foundation-exam", "H3:foundation-comparisons", "H3:foundation-keywords", "H3:foundation-pitfalls"]);
  await page.locator(".aws-library-reading-index").getByRole("link", { name: "Para a prova" }).click();
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-foundation-exam");
  // A tabela detalhada continua junto da ilustração.
  assert.ok(await page.locator("#aws-library-foundation-visual ~ .aws-library-comparison-table").isVisible());
  assert.ok(await fits(page));
});

test("Comparar por dimensão no celular, pelo teclado; nas telas largas a tabela continua inteira", async (t) => {
  const route = "clf-c02/comparador/armazenamento-aws";
  const page = await open(t, { width: 360, height: 800 });
  await page.goto(libraryUrl(route));
  const picker = page.getByRole("group", { name: /^Comparar por dimensão/ });
  await picker.waitFor();
  const visibleRows = () => page.locator(".aws-compare-dimension-view tbody tr").evaluateAll((rows) =>
    rows.filter((row) => getComputedStyle(row).display !== "none").map((row) => row.dataset.dimension));
  assert.deepEqual(await visibleRows(), ["0"]);
  const radios = picker.getByRole("radio");
  const total = await radios.count();
  await radios.first().focus();
  await page.keyboard.press("ArrowDown");
  assert.deepEqual(await visibleRows(), ["1"]);
  await radios.last().check();
  assert.equal(await radios.last().getAttribute("value"), "all");
  assert.equal((await visibleRows()).length, total - 1);
  assert.ok(await fits(page));
  const desktop = await open(t, { width: 1280, height: 900 });
  await desktop.goto(libraryUrl(route));
  await desktop.locator(".aws-compare-dimension-view table").waitFor();
  assert.equal(await desktop.locator(".aws-compare-dimensions").evaluate((node) => getComputedStyle(node).display), "none");
  assert.equal(await desktop.locator(".aws-compare-dimension-view tbody tr").evaluateAll((rows) =>
    rows.filter((row) => getComputedStyle(row).display !== "none").length), total - 1);
});

test("fundamentos relacionados: lista completa em Serviços e fundamentos relacionados, sem bloco recolhido aninhado (V5)", async (t) => {
  const page = await open(t, { width: 1280, height: 900 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const disclosure = page.locator("details[data-disclosure='related']");
  const related = disclosure.getByRole("region", { name: "Fundamentos relacionados" });
  await disclosure.locator("[data-aws-fundamentals-ref] li").first().waitFor({ state: "attached" });
  assert.equal(await disclosure.evaluate((node) => node.open), false);
  await page.locator("summary#aws-library-related").click();
  await related.waitFor();
  const { fundamentalsForService } = await import("../frontend/data/aws-library/clf-c02/fundamentals/index.js");
  const expected = fundamentalsForService("ec2").map(({ title }) => title);
  assert.ok(expected.length > 6, "a EC2 tem mais fundamentos que o antigo limite visível");
  assert.deepEqual((await related.locator("li a").allTextContents()).map((text) => text.replace("→", "").trim()), expected);
  assert.equal(await disclosure.locator("details").count(), 0);
  assert.ok(await disclosure.getByRole("region", { name: "Serviços relacionados" }).getByRole("link").first().isVisible());
});

// #77: o refinamento do catálogo não muda a escala dos ícones didáticos. As medidas são as da main 9ce5cc9:
// arquitetura e fluxo da EC2, animação da VPC e área de montagem de um Desafio, no desktop e no celular.
test("ícones das arquiteturas, dos fluxos, das animações e dos Desafios mantêm o tamanho depois do refinamento do catálogo", async (t) => {
  const sizes = (page, selector) => page.locator(selector).evaluateAll((nodes) => {
    const count = {};
    for (const node of nodes.filter((item) => item.getClientRects().length)) {
      const { width, height } = node.getBoundingClientRect();
      const key = `${Math.round(width * 10) / 10}x${Math.round(height * 10) / 10}`;
      count[key] = (count[key] ?? 0) + 1;
    }
    return count;
  });
  const expected = {
    1440: { architecture: { "24x24": 7, "48x48": 8 }, flow: { "24x24": 3, "40x40": 3 },
      animation: { "16.5x16.5": 2, "33x33": 5 }, challenge: { "64x64": 1, "34x34": 7 } },
    390: { architecture: { "27.9x27.9": 7, "55.7x55.7": 8 }, flow: { "24x24": 3, "40x40": 3 },
      animation: { "16.5x16.5": 2, "33x33": 5 }, challenge: { "34x34": 7 } },
  };
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open(t, { width, height });
    const observed = {};
    await page.goto(libraryUrl("clf-c02/ec2"));
    await page.getByRole("heading", { level: 1, name: "Amazon EC2" }).waitFor();
    // Espera o desenho e o fluxo terem ícones visíveis: o arranjo que não vale nesta largura fica oculto.
    const visible = (selector) => page.waitForFunction((query) =>
      [...document.querySelectorAll(query)].some((node) => node.getClientRects().length), selector);
    await visible(".aws-diagram .aws-svg-icon");
    await page.locator("details.aws-library-deepen").evaluateAll((items) => { for (const item of items) item.open = true; });
    await visible(".aws-flow-figure img");
    observed.architecture = await sizes(page, ".aws-diagram .aws-svg-icon");
    observed.flow = await sizes(page, ".aws-flow-figure img, .aws-flow-participants img, .aws-component-icon img");
    await page.goto(libraryUrl("clf-c02/vpc"));
    await page.locator("[data-aws-anim-open]").first().click();
    await page.locator("[data-aws-anim-workbench] .aws-svg-icon").first().waitFor();
    observed.animation = await sizes(page, "[data-aws-anim-workbench] .aws-svg-icon");
    await page.goto(libraryUrl("clf-c02/desafios/clf-armazenamento-custos"));
    await page.locator(".aws-challenge-option img").first().waitFor();
    observed.challenge = await sizes(page, ".aws-challenge-option img, .aws-challenge-target img, .aws-challenge-hero img");
    assert.deepEqual(observed, expected[width], `Ícones didáticos a ${width} px`);
  }
});

// #67: o ampliado leva a descrição textual canônica da ficha (o mesmo nó, sem cópia) e a devolve ao fechar.
test("Ampliar leva a descrição textual para dentro do modal, a 320 px com texto a 200% no Escuro e no desktop pelo mouse", async (t) => {
  const page = await open(t, { width: 320, height: 844, colorScheme: "dark", zoom: 2 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const figure = page.locator("[data-aws-diagram-service=ec2] .aws-diagram");
  await figure.waitFor();
  // A fonte ampliada é reaplicada depois da navegação, que pode trocar o processo da página.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === "32px");
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
  const canonical = await figure.locator(".aws-diagram-description").evaluate((node) => {
    node.dataset.canonical = "1";
    return node.textContent;
  });
  const expand = figure.getByRole("button", { name: /^Ampliar diagrama/ });
  await expand.focus();
  await page.keyboard.press("Enter");
  const dialog = figure.locator("dialog");
  await dialog.waitFor();
  assert.equal(await figure.locator(".aws-diagram-description").count(), 1);
  assert.equal(await dialog.locator(".aws-diagram-description[data-canonical]").count(), 1);
  assert.equal(await dialog.locator(".aws-diagram-description").textContent(), canonical);
  // Pelo teclado: Fechar, a área do desenho e a descrição, sem sair do diálogo.
  const summary = dialog.getByText("Descrição do diagrama", { exact: true });
  for (let i = 0; i < 6 && !(await summary.evaluate((node) => node === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
    assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)), "O foco continua no diálogo");
  }
  assert.equal(await summary.evaluate((node) => node === document.activeElement), true);
  await page.keyboard.press("Enter");
  await dialog.locator(".aws-diagram-description li").first().waitFor();
  assert.match(await page.getByRole("dialog").ariaSnapshot(), /Descrição do diagrama[\s\S]*listitem/);
  // Legibilidade: texto ampliado, contraste no Escuro e linhas que quebram dentro do diálogo.
  const reading = await dialog.locator(".aws-diagram-description").evaluate((node) => {
    const luminance = (value) => {
      const [r, g, b] = value.match(/[\d.]+/g).slice(0, 3).map((part) => {
        const channel = Number(part) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const item = node.querySelector("li");
    const [light, dark] = [getComputedStyle(item).color, getComputedStyle(node.closest("dialog")).backgroundColor].map(luminance).sort((a, b) => b - a);
    return { font: parseFloat(getComputedStyle(item).fontSize) >= 28, contrast: (light + 0.05) / (dark + 0.05) >= 4.5, wraps: node.scrollWidth <= node.clientWidth + 1 };
  });
  assert.deepEqual(reading, { font: true, contrast: true, wraps: true });
  assert.ok(await fits(page));
  // Ao fechar, o mesmo nó volta para antes do diálogo, aberto como ficou; o foco volta a Ampliar.
  await page.keyboard.press("Escape");
  await figure.locator(":scope > .aws-diagram-description[data-canonical] + dialog").waitFor({ state: "attached" });
  assert.equal(await dialog.evaluate((node) => node.open), false);
  assert.equal(await expand.evaluate((node) => node === document.activeElement), true);
  assert.deepEqual(await figure.locator(".aws-diagram-description").evaluateAll((nodes) => nodes.map((node) => node.open)), [true]);

  const desktop = await open(t, { width: 1440, height: 900 });
  await desktop.goto(libraryUrl("clf-c02/vpc"));
  const vpc = desktop.locator("[data-aws-diagram-service=vpc] .aws-diagram");
  await vpc.getByRole("button", { name: /^Ampliar diagrama/ }).click();
  const modal = desktop.getByRole("dialog");
  await modal.getByText("Descrição do diagrama", { exact: true }).click();
  await modal.locator(".aws-diagram-description li").first().waitFor();
  assert.ok(await modal.locator(".aws-diagram-description").evaluate((node) => node.getBoundingClientRect().width <= node.closest("dialog").clientWidth));
  await modal.getByRole("button", { name: "Fechar", exact: true }).click();
  await vpc.locator(":scope > .aws-diagram-description + dialog").waitFor({ state: "attached" });
  assert.equal(await vpc.getByRole("button", { name: /^Ampliar diagrama/ }).evaluate((node) => node === document.activeElement), true);
});

// #86: o AWS CAF mostra as seis perspectivas em dois grupos, com descrição e exemplos de cada uma, no desktop e no
// celular com texto a 200%. Cada bloco do diagrama leva, pelo teclado, à descrição da perspectiva.
test("AWS CAF: seis perspectivas em dois grupos, com descrição e exemplos, do desktop a 320 px com texto a 200%", async (t) => {
  const expected = { "Perspectivas de negócio": ["Negócios", "Pessoas", "Governança"], "Perspectivas técnicas": ["Plataforma", "Segurança", "Operações"] };
  for (const options of [{ width: 1440, height: 900 }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }]) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/fundamentos/aws-caf"));
    const figure = page.locator(".aws-concept[data-concept='perspectives']");
    await figure.waitFor();
    if (options.zoom) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
      await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === "32px");
    }
    const groups = await figure.locator(".aws-caf-group").evaluateAll((items) => Object.fromEntries(items.map((group) =>
      [group.querySelector("h4").textContent, [...group.querySelectorAll(".aws-caf-tile")].map((tile) => tile.textContent.trim())])));
    assert.deepEqual(groups, expected);
    const cards = await figure.locator(".aws-caf-card").evaluateAll((items) => items.map((card) => ({
      name: card.querySelector("h4 > span:last-child").firstChild.textContent.trim(),
      purpose: card.querySelector("h4 + p").textContent.length > 20,
      examples: card.querySelectorAll("ul li").length,
    })));
    assert.deepEqual(cards.map(({ name }) => name), Object.values(expected).flat());
    assert.ok(cards.every(({ purpose, examples }) => purpose && examples >= 2 && examples <= 3), JSON.stringify(cards));
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px`);
    // No desktop, os três blocos de cada grupo ficam na mesma linha; em grupo estreito, um por linha.
    const rows = await figure.locator(".aws-caf-group").first().locator(".aws-caf-tile").evaluateAll((tiles) =>
      new Set(tiles.map((tile) => Math.round(tile.getBoundingClientRect().top))).size);
    assert.equal(rows, options.zoom ? 3 : 1);
    const tile = figure.getByRole("link", { name: "Segurança", exact: true });
    await tile.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.closest(".aws-caf-card")?.querySelector("h4 > span:last-child")?.firstChild.textContent.trim() === "Segurança");
    // A tabela de perguntas centrais e participantes continua na página.
    assert.ok(await page.getByRole("cell", { name: /Liderança de segurança e conformidade/ }).count() > 0);
  }
});

// 7 Rs (#93): três grupos de decisão no padrão do AWS CAF, cenários com resposta só depois da tentativa e Comparador 7/7.
const migrationGroups = { "Manter ou desativar": ["Retire", "Retain"], "Mover": ["Rehost", "Relocate"],
  "Transformar": ["Repurchase", "Replatform", "Refactor"] };
const migrationViews = [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true },
  { width: 320, height: 844, colorScheme: "dark", zoom: 2 }];
const zoomed = async (page, zoom) => {
  if (!zoom) return;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === "32px");
};
// Nomes das estratégias numa única linha: nem cortados nem partidos (a quebra após um hífen próprio é permitida).
const unbrokenNames = (page, selector) => page.locator(selector).evaluateAll((nodes) => nodes.filter((node) => {
  const range = document.createRange();
  range.selectNodeContents(node);
  const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
  const box = node.closest(".aws-caf-tile, .aws-caf-card, .aws-decision, .aws-compare-option").getBoundingClientRect();
  return !node.textContent.includes("-") && (new Set(rects.map((rect) => Math.round(rect.top))).size > 1 || rects.some((rect) => rect.right > box.right + 1));
}).map((node) => node.textContent));

test("7 Rs: três grupos de decisão, cartões com exemplo, mudança e preservação, de 1440 a 320 px com texto a 200%", async (t) => {
  for (const options of migrationViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/fundamentos/estrategias-de-migracao"));
    const figure = page.locator(".aws-concept[data-concept='strategies']");
    await figure.waitFor();
    await zoomed(page, options.zoom);
    const groups = await figure.locator(".aws-caf-group").evaluateAll((items) => Object.fromEntries(items.map((group) =>
      [group.querySelector("h4").textContent, [...group.querySelectorAll(".aws-caf-tile")].map((tile) => tile.textContent.trim())])));
    assert.deepEqual(groups, migrationGroups);
    assert.match(await figure.locator("figcaption").textContent(), /Os grupos não são etapas/);
    const cards = await figure.locator(".aws-caf-card").evaluateAll((items) => items.map((card) => ({
      name: card.querySelector("h4 [lang=en]").textContent,
      facts: [...card.querySelectorAll("dt")].map((term) => term.textContent),
      filled: [...card.querySelectorAll("dd")].every((detail) => detail.textContent.length > 15),
    })));
    assert.deepEqual(cards.map(({ name }) => name), Object.values(migrationGroups).flat());
    assert.ok(cards.every(({ facts, filled }) => filled && facts.join("|") === "Exemplo|O que muda|O que se preserva"), JSON.stringify(cards));
    assert.deepEqual(await figure.locator(".aws-migration-pairs dt").allTextContents(),
      ["Rehost × Relocate", "Rehost × Replatform", "Repurchase × Refactor", "Retain × Retire"]);
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px`);
    assert.deepEqual(await unbrokenNames(page, ".aws-caf-tile [lang=en], .aws-caf-card h4 [lang=en]"), []);
    const tile = figure.getByRole("link", { name: "Relocate", exact: true });
    await tile.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.closest(".aws-caf-card")?.querySelector("h4 [lang=en]")?.textContent === "Relocate");
    // A tabela continua como alternativa textual, com as sete estratégias.
    assert.equal(await page.locator(".aws-library-detail-section table tbody tr").count(), 7);
  }
});

test("7 Rs: cenários de decisão só revelam a resposta depois da tentativa, por clique, toque e teclado", async (t) => {
  for (const options of migrationViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/fundamentos/estrategias-de-migracao"));
    const scenarios = page.locator(".aws-decision");
    await scenarios.first().waitFor();
    await zoomed(page, options.zoom);
    assert.equal(await scenarios.count(), 7);
    // Antes da tentativa, nenhuma explicação nem resposta está na página.
    assert.deepEqual([...new Set(await page.locator(".aws-decision-feedback").allTextContents())], [""]);
    assert.doesNotMatch(await page.locator("#aws-library-foundation-practice").locator("..").textContent(), /A resposta é|Correto\.|Ainda não\./);
    // As opções dos sete cenários cobrem os sete Rs como resposta: cada R aparece em pelo menos um cenário.
    const offered = new Set(await page.locator(".aws-decision input[type=radio]").evaluateAll((inputs) => inputs.map((input) => input.value)));
    assert.equal(offered.size, 7);
    const first = scenarios.nth(0);
    const feedback = first.locator(".aws-decision-feedback");
    const check = first.getByRole("button", { name: "Verificar resposta" });
    await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "empty");
    assert.match(await feedback.textContent(), /Escolha uma estratégia/);
    // Resposta errada pelo toque (ou clique), depois a certa pelo teclado.
    const retain = first.getByLabel("Retain");
    if (options.hasTouch) await first.locator("label", { hasText: "Retain" }).tap(); else await retain.check();
    assert.ok(await retain.isChecked());
    if (options.hasTouch) await check.tap(); else await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "incorrect");
    assert.match(await feedback.textContent(), /Ainda não\. A resposta é Retire\./);
    assert.match(await feedback.textContent(), /Sua escolha, Retain:/);
    assert.match(await feedback.textContent(), /Repurchase:/);
    await first.getByLabel("Retire").focus();
    await page.keyboard.press("Space");
    await check.focus();
    await page.keyboard.press("Enter");
    assert.equal(await feedback.getAttribute("data-result"), "correct");
    assert.match(await feedback.textContent(), /^Correto\. A resposta é Retire\./);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent.trim()), "Verificar resposta");
    assert.equal(await feedback.getAttribute("role"), "status");
    // Os outros cenários continuam sem resposta.
    assert.equal(await scenarios.nth(1).locator(".aws-decision-feedback").textContent(), "");
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px depois do retorno`);
    assert.deepEqual(await unbrokenNames(page, ".aws-decision-options [lang=en]"), []);
  }
});

test("7 Rs: o Comparador oferece as sete estratégias, mantém a seleção inicial, o limite de quatro e os links antigos", async (t) => {
  for (const options of migrationViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/comparador/estrategias-de-migracao"));
    await page.locator(".aws-compare-selector").waitFor();
    await zoomed(page, options.zoom);
    const boxes = page.locator("[data-aws-compare-participant]");
    assert.deepEqual(await boxes.evaluateAll((items) => items.map((item) => item.dataset.awsCompareParticipant)),
      ["retire", "retain", "rehost", "relocate", "repurchase", "replatform", "refactor"]);
    assert.deepEqual(await boxes.evaluateAll((items) => items.filter((item) => item.checked).map((item) => item.dataset.awsCompareParticipant)),
      ["rehost", "replatform", "refactor"]);
    assert.equal(await page.getByRole("heading", { level: 1 }).textContent(), "Os 7 Rs de migração");
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px`);
    assert.deepEqual(await unbrokenNames(page, ".aws-compare-option > span:last-child"), []);
  }
  const page = await open(t);
  // Um link compartilhado antes da expansão continua abrindo a mesma seleção.
  await page.goto(libraryUrl("clf-c02/comparador/estrategias-de-migracao/rehost,refactor"));
  await page.locator(".aws-compare-selector").waitFor();
  assert.deepEqual(await page.locator("#aws-compare-selection thead th").allTextContents().then((cells) => cells.map((cell) => cell.trim())),
    ["Dimensão", "Rehost", "Refactor"]);
  await page.getByLabel("Relocate").check();
  await page.getByLabel("Retain").check();
  assert.deepEqual(await page.locator("#aws-compare-selection thead th").allTextContents().then((cells) => cells.map((cell) => cell.trim())),
    ["Dimensão", "Retain", "Rehost", "Relocate", "Refactor"]);
  assert.equal(await page.getByLabel("Repurchase").getAttribute("aria-disabled"), "true");
  // #189 (6b): os 7 Rs levam à prática da ficha e não mostram mais os cenários; o cartão de Relocate prova a seleção.
  assert.match(await page.locator("#aws-compare-selection").textContent(), /A equipe quer mudar a carga de lugar sem mudar a forma de operar/);
});

// #108 · Criptografia do S3: exploração dos cinco métodos e cenários de escolha em f:criptografia.
const cryptoViews = [{ width: 1440, height: 900 }, { width: 1440, height: 900, colorScheme: "dark" },
  { width: 390, height: 844, hasTouch: true }, { width: 320, height: 844 }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }];
const cryptoMethods = { "client-side": 1, "sse-s3": 1, "sse-kms": 1, "sse-c": 1, "dsse-kms": 2 };
// Palavras partidas entre linhas, a partir de um nó visível (a quebra logo depois de um hífen da palavra é normal).
const cryptoSplitWords = (locator) => locator.evaluate((root) => {
  const split = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.checkVisibility()) continue;
    for (const match of node.data.matchAll(/[^\s-]+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      if (new Set(rects.map((rect) => Math.round(rect.top))).size > 1) split.push(match[0]);
    }
  }
  return split;
});

test("#108: trânsito e repouso, os cinco métodos e a comparação cabem de 1440 a 320 px com texto a 200%, nos dois temas", async (t) => {
  for (const options of cryptoViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/fundamentos/criptografia"));
    const explore = page.locator("section", { has: page.locator("#aws-library-foundation-explore") });
    await explore.waitFor();
    await zoomed(page, options.zoom);
    const label = `${options.width} px ${options.colorScheme ?? "light"}${options.zoom ? " 200%" : ""}`;
    // O índice da ficha leva à nova seção, logo depois do exemplo e antes da prática.
    assert.deepEqual((await page.locator(".aws-library-reading-index a, .aws-library-index-compact a").allTextContents())
      .map((text) => text.trim()).filter((text) => ["Veja o exemplo", "Explore os métodos", "Pratique a escolha"].includes(text)).slice(0, 3),
    ["Veja o exemplo", "Explore os métodos", "Pratique a escolha"], label);
    // Trânsito e repouso: dois percursos com texto e a nota sobre endpoints de website.
    assert.deepEqual(await explore.locator(".aws-crypto-layer h3").allTextContents(), ["Em trânsito", "Em repouso"]);
    assert.match(await explore.locator(".aws-crypto-notes").textContent(), /website estático do S3 não aceitam HTTPS/);
    // SSE-S3 vem marcado e só o painel escolhido aparece.
    const visible = () => explore.locator(".aws-crypto-panel").evaluateAll((panels) => panels.filter((panel) => panel.checkVisibility()).map((panel) => panel.dataset.method));
    assert.ok(await explore.getByRole("radio", { name: "SSE-S3" }).isChecked(), label);
    assert.deepEqual(await visible(), ["sse-s3"], label);
    for (const [method, layers] of Object.entries(cryptoMethods)) {
      const radio = explore.locator(`input[name=aws-crypto-method][value=${method}]`);
      if (options.hasTouch) await explore.locator(`.aws-crypto-options label:has(input[value=${method}])`).tap(); else await radio.check();
      assert.deepEqual(await visible(), [method], `${label} ${method}`);
      const panel = explore.locator(`.aws-crypto-panel[data-method=${method}]`);
      assert.equal(await panel.locator(".aws-crypto-count").getAttribute("data-layers"), String(layers));
      assert.equal(await panel.locator(".aws-crypto-stack > span").count(), layers);
      assert.equal(await panel.locator(".aws-library-flow-detail > li").count(), 3, `${method}: etapas em texto`);
      assert.deepEqual(await cryptoSplitWords(panel), [], `${label} ${method}: palavras partidas`);
      assert.ok(await fits(page), `${label} ${method}: rolagem horizontal`);
    }
    // A comparação fica recolhida no aprofundamento e traz os cinco métodos.
    const compare = explore.locator("details.aws-crypto-compare");
    assert.equal(await compare.evaluate((node) => node.open), false);
    await compare.locator("summary").click();
    assert.deepEqual(await compare.locator("tbody th").allTextContents(), ["Client-Side Encryption", "SSE-S3", "SSE-KMS", "SSE-C", "DSSE-KMS"]);
    assert.deepEqual(await cryptoSplitWords(explore.locator(".aws-crypto-layers")), [], `${label}: trânsito e repouso`);
    assert.deepEqual(await cryptoSplitWords(explore.locator(".aws-crypto-responsibilities")), [], `${label}: responsabilidades`);
    assert.ok(await fits(page), `${label}: rolagem horizontal com a comparação aberta`);
  }
});

test("#108: o seletor de métodos funciona pelo teclado, com foco visível e o painel acompanhando a escolha", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl("clf-c02/fundamentos/criptografia"));
  const picker = page.locator(".aws-crypto-picker");
  await picker.waitFor();
  await picker.getByRole("radio", { name: "SSE-S3" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(() => document.activeElement.value), "sse-kms");
  assert.ok(await page.locator(".aws-crypto-panel[data-method=sse-kms]").isVisible());
  assert.equal(await page.locator(".aws-crypto-panel[data-method=sse-s3]").isVisible(), false);
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.notEqual(outline, "none", "foco visível no rádio");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  assert.ok(await page.locator(".aws-crypto-panel[data-method=dsse-kms]").isVisible());
  assert.match(await page.locator(".aws-crypto-panel[data-method=dsse-kms]").textContent(), /2 camadas de criptografia aplicadas por este método/);
  assert.match(await page.locator(".aws-crypto-panel[data-method=dsse-kms]").textContent(), /chave AES-256 separada, gerenciada pelo S3/);
});

test("#108: os cenários de criptografia só revelam a resposta depois da tentativa, por clique, toque e teclado", async (t) => {
  for (const options of migrationViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl("clf-c02/fundamentos/criptografia"));
    const scenarios = page.locator(".aws-decision");
    await scenarios.first().waitFor();
    await zoomed(page, options.zoom);
    assert.equal(await scenarios.count(), 6);
    assert.deepEqual([...new Set(await page.locator(".aws-decision-feedback").allTextContents())], [""]);
    assert.doesNotMatch(await page.locator("#aws-library-foundation-practice").locator("..").textContent(), /A resposta é|Correto\.|Ainda não\./);
    // SSE-C e DSSE-KMS aparecem como aprofundamento.
    assert.deepEqual(await page.locator(".aws-decision-count").allTextContents(), ["Cenário 1 de 6", "Cenário 2 de 6", "Cenário 3 de 6",
      "Cenário 4 de 6", "Cenário 5 de 6 · Aprofundamento", "Cenário 6 de 6 · Aprofundamento"]);
    const scenario = scenarios.nth(3);
    const feedback = scenario.locator(".aws-decision-feedback");
    const check = scenario.getByRole("button", { name: "Verificar resposta" });
    await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "empty");
    assert.equal(await feedback.textContent(), "Escolha uma opção antes de verificar.");
    const wrong = scenario.getByLabel("DSSE-KMS");
    if (options.hasTouch) await scenario.locator("label", { hasText: "DSSE-KMS" }).tap(); else await wrong.check();
    if (options.hasTouch) await check.tap(); else await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "incorrect");
    assert.match(await feedback.textContent(), /Ainda não\. A resposta é HTTPS\u00a0\(TLS\)\./);
    assert.match(await feedback.textContent(), /Sua escolha, DSSE-KMS:/);
    await scenario.getByLabel("HTTPS\u00a0(TLS)").focus();
    await page.keyboard.press("Space");
    await check.focus();
    await page.keyboard.press("Enter");
    assert.equal(await feedback.getAttribute("data-result"), "correct");
    assert.match(await feedback.textContent(), /^Correto\. A resposta é HTTPS\u00a0\(TLS\)\. .*negar toda requisição feita sem TLS/);
    assert.equal(await scenarios.nth(4).locator(".aws-decision-feedback").textContent(), "");
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px depois do retorno`);
    assert.deepEqual(await unbrokenNames(page, ".aws-decision-options [lang=en]"), []);
  }
});

test("#108 corretivo OP 5: os feedbacks dos cenários 3 e 6 e o painel do lado do cliente não se contradizem e cabem a 320 px com 200%", async (t) => {
  const page = await open(t, { width: 320, height: 844, colorScheme: "dark", zoom: 2 });
  await page.goto(libraryUrl("clf-c02/fundamentos/criptografia"));
  await page.locator(".aws-decision").first().waitFor();
  await zoomed(page, 2);
  const panel = page.locator(".aws-crypto-panel[data-method=client-side]");
  await page.locator("input[name=aws-crypto-method][value=client-side]").check();
  assert.match(await panel.textContent(), /decifrada só pela aplicação/);
  assert.match(await panel.locator(".aws-crypto-count").textContent(), /1 camada de criptografia aplicada por este método/);
  for (const [index, answer, expected] of [[2, "Client-Side Encryption", /só ela decifra essa camada/], [5, "SSE-C", /Nas Regiões em que novos buckets/]]) {
    const scenario = page.locator(".aws-decision").nth(index);
    await scenario.getByLabel(answer).check();
    await scenario.getByRole("button", { name: "Verificar resposta" }).click();
    const feedback = scenario.locator(".aws-decision-feedback");
    assert.equal(await feedback.getAttribute("data-result"), "correct");
    assert.match(await feedback.textContent(), expected);
    assert.deepEqual(await cryptoSplitWords(feedback), [], `cenário ${index + 1}: palavras partidas`);
  }
  assert.doesNotMatch(await page.locator(".aws-crypto-responsibilities").textContent(), /O S3 decifra o objeto para quem tem permissão/);
  assert.deepEqual(await cryptoSplitWords(page.locator(".aws-crypto-responsibilities")), []);
  assert.deepEqual(await cryptoSplitWords(panel), []);
  assert.ok(await fits(page));
});

// #237 (O8, fatia 3): classes do S3 e 7 Rs. Caso resolvido recolhido, duas pistas em níveis e resposta só depois da
// verificação, por teclado e toque, de 1440 a 320 px com texto a 200%, nos temas Claro e Escuro.
const thirdSliceViews = ["light", "dark"].flatMap((colorScheme) => migrationViews.map((view) => ({ ...view, colorScheme })));
const tabUntil = async (page, locator) => {
  for (let i = 0; i < 200; i++) {
    if (await locator.evaluate((node) => document.activeElement === node)) return;
    await page.keyboard.press("Tab");
  }
  assert.fail("O destino não foi alcançado com Tab");
};
const focusRing = (locator) => locator.evaluate((node) => node.matches(":focus-visible") && getComputedStyle(node).outlineStyle !== "none");

for (const [topicId, total, wrong] of [["classes-do-s3", 8, "S3 Standard-IA"], ["estrategias-de-migracao", 7, "Retain"]]) {
  test(`#237: ${topicId} tem caso resolvido e pistas em níveis, sem revelar a resposta, por teclado e toque`, async (t) => {
    for (const options of thirdSliceViews) {
      const where = `${topicId} ${options.width}px ${options.colorScheme}`;
      const page = await open(t, options);
      await page.goto(libraryUrl(`clf-c02/fundamentos/${topicId}`));
      const practice = page.locator('section[aria-labelledby="aws-library-foundation-practice"]');
      await practice.locator(".aws-decision").nth(total - 1).waitFor({ state: "attached" });
      await zoomed(page, options.zoom);
      const use = (locator) => options.hasTouch ? locator.tap() : locator.click();
      const exampleSummary = practice.getByText("Ver um caso resolvido", { exact: true });
      const example = exampleSummary.locator("..");
      // Chegada: caso e pistas recolhidos, nenhuma resposta na página.
      assert.equal(await example.evaluate((node) => node.open), false, where);
      assert.equal(await practice.locator("details.aws-library-deepen[open]").count(), 0, where);
      assert.equal(await example.locator("ol > li").first().isVisible(), false, where);
      assert.doesNotMatch(await practice.textContent(), /A resposta é|Correto\.|Ainda não\./, where);
      // Caso resolvido pelo teclado, com foco visível.
      await tabUntil(page, exampleSummary);
      assert.ok(await focusRing(exampleSummary), `${where}: foco visível no caso resolvido`);
      await page.keyboard.press("Enter");
      assert.equal(await example.evaluate((node) => node.open), true, where);
      assert.equal(await example.locator("ol > li").count(), 5, where);
      assert.ok(await example.locator("ol > li").last().isVisible(), where);
      assert.ok(await example.getByRole("link").isVisible(), where);
      assert.deepEqual(await cryptoSplitWords(example), [], `${where}: palavras partidas no caso`);
      assert.ok(await fits(page), `${where}: rolagem horizontal com o caso aberto`);
      await page.keyboard.press("Enter");
      assert.equal(await example.evaluate((node) => node.open), false, where);
      // Pistas do primeiro cenário: a segunda só existe depois da primeira.
      const scenario = practice.locator(".aws-decision").first();
      const first = scenario.getByText("Pista 1 de 2", { exact: true });
      const second = scenario.getByText("Pista 2 de 2", { exact: true });
      assert.equal(await second.isVisible(), false, where);
      if (options.hasTouch) await first.tap(); else { await tabUntil(page, first); assert.ok(await focusRing(first), where); await page.keyboard.press("Enter"); }
      assert.ok(await second.isVisible(), where);
      assert.equal(await second.locator("..").evaluate((node) => node.open), false, where);
      assert.equal(await second.locator("..").locator("p").isVisible(), false, where);
      if (options.hasTouch) await second.tap(); else { await tabUntil(page, second); await page.keyboard.press("Space"); }
      assert.ok(await second.locator("..").locator("p").isVisible(), where);
      // As pistas abertas não entregam a resposta: o retorno continua vazio até a verificação.
      const feedback = scenario.locator(".aws-decision-feedback");
      assert.equal(await feedback.textContent(), "", where);
      const check = scenario.getByRole("button", { name: "Verificar resposta" });
      if (options.hasTouch) await scenario.locator("label", { hasText: wrong }).first().tap(); else await scenario.getByLabel(wrong, { exact: true }).check();
      await use(check);
      assert.equal(await feedback.getAttribute("data-result"), "incorrect", where);
      assert.match(await feedback.textContent(), /^Ainda não\. A resposta é /, where);
      // Alvos de toque de todos os resumos à vista, sem rolagem lateral nem pista partida.
      const heights = await practice.locator("summary:visible").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
      assert.ok(heights.length >= 3 && heights.every((height) => height >= 43.5), `${where}: ${JSON.stringify(heights)}`);
      assert.deepEqual(await cryptoSplitWords(scenario.locator("details.aws-library-deepen").first()), [], `${where}: palavras partidas nas pistas`);
      assert.ok(await fits(page), `${where}: rolagem horizontal com pistas e retorno`);
    }
  });
}
