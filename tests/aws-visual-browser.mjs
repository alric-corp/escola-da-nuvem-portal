// Visual Learning System em Chromium: texto real dentro das áreas calculadas, destaque de etapas por teclado,
// variantes oficiais Dark e reflow sem rolagem horizontal da página.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/visual-v3/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
// Página de ensaio com todos os diagramas, servida do mesmo prefixo dos módulos da release.
const harness = `<!doctype html><html lang="pt-BR" data-theme="light"><head><meta charset="utf-8"><link rel="stylesheet" href="styles.css"></head>
<body><main class="aws-library-page" id="catalog"></main><script type="module">
  const { diagramFigure } = await import("./aws-library-diagrams.js");
  const { serviceDiagrams } = await import("./data/aws-library/diagrams/services.js");
  const { comparisonBlueprints, comparisonGraph } = await import("./data/aws-library/diagrams/comparisons.js");
  const { comparisons } = await import("./aws-comparisons/index.js");
  const graphs = [...new Set(Object.values(serviceDiagrams))];
  for (const id of Object.keys(comparisonBlueprints)) graphs.push(comparisonGraph(id, comparisons.find((item) => item.id === id).participants));
  document.getElementById("catalog").innerHTML = graphs.map((graph, index) => diagramFigure({ ...graph, export: undefined }, "g" + index)).join("");
  window.graphs = graphs.map(({ nodes, edges, groups }) => ({ nodes: nodes.map(({ id, width }) => ({ id, width })),
    labels: edges.filter(({ labelBox }) => labelBox).map(({ labelBox, badge }) => labelBox[2] - (badge ? 24 : 0)),
    groups: groups.map(({ title, box, kind }) => ({ title, right: box[0] + box[2], kind })) }));
  document.documentElement.dataset.ready = "1";
</script></body></html>`;
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === prefix + "ensaio-diagramas.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(harness);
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
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, locale: "pt-BR", hasTouch });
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

test("o texto renderizado cabe nos nós, nas pílulas e nos limites calculados dos 56 diagramas", async (t) => {
  const page = await open(t);
  await page.goto(origin + prefix + "ensaio-diagramas.html");
  await page.waitForSelector("html[data-ready='1']");
  await page.evaluate(() => document.fonts.ready);
  const problems = await page.evaluate(() => {
    const found = [];
    document.querySelectorAll(".aws-diagram").forEach((figure, index) => {
      const graph = window.graphs[index];
      // O desenho amplo; o arranjo estreito tem verificação própria em tests/aws-visual-v4-browser.mjs.
      const wide = figure.querySelector(".aws-diagram-frame");
      wide.querySelectorAll(".aws-svg-node").forEach((node, position) => {
        const width = graph.nodes[position].width;
        for (const span of node.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > width - 4) found.push(`${graph.nodes[position].id}: ${span.textContent}`);
        }
      });
      wide.querySelectorAll(".aws-svg-edge-label").forEach((label, position) => {
        for (const span of label.querySelectorAll("tspan")) {
          if (span.getComputedTextLength() > graph.labels[position] - 6) found.push(`rótulo: ${span.textContent}`);
        }
      });
      const titles = [...wide.querySelectorAll(".aws-svg-group-label text, .aws-svg-group[data-boundary='lane'] > text")];
      for (const title of titles) {
        const group = graph.groups.find(({ title: text }) => text === title.textContent);
        const box = title.getBBox();
        if (group && box.x + box.width > group.right + 0.5) found.push(`limite: ${group.title}`);
      }
    });
    return found;
  });
  assert.deepEqual(problems, []);
  assert.equal(await page.locator(".aws-diagram").count(), 56);
});

test("as etapas destacam o percurso pelo teclado e mantêm todos os componentes visíveis", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl("clf-c02/ec2"));
  const figure = page.locator("[data-aws-diagram-service=ec2] .aws-diagram");
  await figure.waitFor();
  const steps = figure.getByRole("group", { name: "Etapas do cenário" });
  const complete = steps.getByRole("radio", { name: "Ver o diagrama completo" });
  assert.equal(await complete.isChecked(), true);
  await complete.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const second = steps.getByRole("radio", { name: /^Etapa 2 O listener termina TLS/ });
  assert.equal(await second.isChecked(), true);
  await page.waitForTimeout(250);
  const state = await figure.locator(".aws-diagram-frame .aws-diagram-canvas").evaluate((node) => ({
    highlighted: [...node.querySelectorAll(".aws-svg-connector[data-steps~='2']")].map((edge) => getComputedStyle(edge).opacity),
    dimmed: [...node.querySelectorAll(".aws-svg-connector:not([data-steps~='2'])")].map((edge) => getComputedStyle(edge).opacity),
    nodes: [...node.querySelectorAll(".aws-svg-node")].filter((item) => getComputedStyle(item).display !== "none").length,
  }));
  assert.ok(state.highlighted.length === 2 && state.highlighted.every((value) => value === "1"));
  assert.ok(state.dimmed.length > 0 && state.dimmed.every((value) => Number(value) < 0.5));
  assert.equal(state.nodes, 8);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  assert.equal(await complete.isChecked(), true);
  assert.equal(await page.evaluate(() => sessionStorage.length + localStorage.length > 0 &&
    Object.keys(localStorage).some((key) => /etapa|step/i.test(key))), false);
});

test("NIV1 · da ficha VPC ao ALB e às rotas, com teclado e sem iniciar animação", async (t) => {
  const page = await open(t);
  await page.goto(libraryUrl("clf-c02/vpc"));
  await v5Ready(page);
  const link = page.locator('[data-aws-library-path="clf-c02/fundamentos/vpc-e-rotas"]').filter({ hasText: "balanceador" });
  await link.focus();
  await page.keyboard.press("Enter");
  assert.equal(new URL(page.url()).searchParams.get("biblioteca"), "clf-c02/fundamentos/vpc-e-rotas");
  const quickPath = page.getByRole("list", { name: "Percurso do fluxo" });
  assert.equal(await quickPath.getByRole("listitem").count(), 5);
  const diagram = page.locator('[data-niv1="293"] .aws-diagram');
  assert.equal(await diagram.isVisible(), false);
  await page.locator('[data-niv1="293"] > summary').press("Enter");
  await diagram.waitFor();
  assert.equal(await quickPath.isVisible(), true);
  await diagram.getByRole("radio", { name: "Ver o diagrama completo" }).press("ArrowDown");
  assert.equal(await diagram.locator("[data-diagram-step='1']").isChecked(), true);
  await diagram.locator(".aws-diagram-description summary").press("Enter");
  assert.match(await diagram.locator(".aws-diagram-description").innerText(), /Replicação síncrona/i);
  const summary = page.locator('[data-niv1="294"] > summary');
  await summary.press("Space");
  assert.equal(await summary.evaluate((el) => el === document.activeElement && el.parentElement.open), true);
  await page.locator('[data-niv1="294"] [data-aws-library-section]').press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "aws-library-interactive");
  assert.equal(await page.locator('[data-aws-anim-open][aria-expanded="false"]').count(), 2);
});

test("NIV1 · rotas e filtros em 320 px, texto a 200%, toque e leitura linear", async (t) => {
  const page = await open(t, { width: 320, height: 844, zoom: 2, colorScheme: "dark", hasTouch: true });
  for (const [slug, id] of [["vpc-e-rotas", 294], ["seguranca-de-redes", 295]]) {
    await page.goto(libraryUrl("clf-c02/fundamentos/" + slug));
    const panel = page.locator('[data-niv1="' + id + '"]');
    await panel.waitFor();
    if (id === 294) await panel.locator(":scope > summary").tap();
    await panel.locator("details > summary").tap();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("html").evaluate((el) => getComputedStyle(el).fontSize), "32px");
    assert.equal(await fits(page), true, slug);
    assert.ok(await panel.getByRole("table").count() === (id === 294 ? 2 : 1));
    assert.deepEqual(await panel.locator("caption, bdi, .aws-net-path li, .aws-net-policy li").evaluateAll((els) =>
      els.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1)
        .map((el) => el.textContent.trim())), []);
    assert.equal(await panel.locator(".aws-net-path").count(), id === 294 ? 1 : 2);
    assert.equal(await panel.locator(".aws-net-arrow").evaluateAll((arrows) =>
      arrows.length > 0 && arrows.every((el) => el.offsetHeight > el.offsetWidth)), true);
  }
});

test("o tema escuro usa as variantes oficiais Dark dos ícones gerais", async (t) => {
  const page = await open(t, { colorScheme: "dark" });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const users = page.locator("[data-aws-diagram-service=ec2] .aws-diagram-frame .aws-svg-node[data-node='users']");
  await users.waitFor();
  const images = await users.evaluate((node) => [...node.querySelectorAll("image")].map((image) => ({
    href: image.getAttribute("href"), display: getComputedStyle(image).display,
  })));
  assert.equal(images.length, 2);
  assert.ok(images.find(({ href }) => href.endsWith("/assets/aws-icons/resources-dark/users.svg")).display !== "none");
  assert.equal(images.find(({ href }) => href.endsWith("/assets/aws-icons/resources/users.svg")).display, "none");
  const response = await page.request.get(images[1].href);
  assert.equal(response.status(), 200);
  assert.match(response.headers()["content-type"], /^image\/svg\+xml/);
});

test("fichas, fundamentos e comparações cabem em 320 px com texto a 200% nos dois temas", async (t) => {
  const routes = ["clf-c02/ec2", "clf-c02/vpc", "clf-c02/sqs", "clf-c02/textract", "clf-c02/lambda",
    "clf-c02/fundamentos/responsabilidade-compartilhada", "clf-c02/fundamentos/modelos-de-nuvem",
    "clf-c02/fundamentos/elasticidade-e-resiliencia", "clf-c02/fundamentos/tipos-de-armazenamento",
    "clf-c02/fundamentos/modelos-de-compra", "clf-c02/comparador/mensageria-e-eventos", "clf-c02/comparador/armazenamento-aws"];
  for (const colorScheme of ["light", "dark"]) {
    const page = await open(t, { width: 320, height: 800, colorScheme, zoom: 2 });
    for (const route of routes) {
      await page.goto(libraryUrl(route));
      await page.locator("h1").first().waitFor();
      await page.waitForLoadState("networkidle");
      assert.ok(await fits(page), `${route} (${colorScheme})`);
    }
  }
});

test("as pegadinhas abrem pelo teclado em Aprofundar, com a camada de aprofundamento rotulada por último (V5)", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  await page.goto(libraryUrl("clf-c02/lambda"));
  const summary = page.locator("summary#aws-library-pitfalls");
  await summary.waitFor();
  // Recolhido por padrão, com o aviso de prova no próprio controle.
  assert.match(await summary.textContent(), /Pegadinhas e pontos de atenção\s*Importante para a prova · 3 pontos/);
  const pitfalls = page.locator("details[data-disclosure='pitfalls']");
  assert.equal(await pitfalls.getByText(/avalie Fargate ou EC2/).isVisible(), false);
  await summary.focus();
  await page.keyboard.press("Enter");
  assert.ok(await pitfalls.getByText(/avalie Fargate ou EC2/).isVisible());
  assert.ok(await pitfalls.getByText("Aprofundar: limites de duração por modalidade").isVisible());
  assert.ok(await pitfalls.getByText(/Event Functions sob demanda/).isVisible());
  assert.equal(await pitfalls.locator("details").count(), 0, "sem bloco recolhido dentro de outro");
  assert.ok(await fits(page));
});

// V5 (#99): depois da Analogia, a ficha de serviço tem "Aprofundar" (blocos recolhidos) e "Praticar" (chamadas
// compactas com as contagens reais), sem perder conteúdo, links nem a conclusão da leitura.
const v5Views = [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true },
  { width: 320, height: 844, colorScheme: "dark", zoom: 2 }];
const v5Ready = (page) => page.waitForFunction(() => ["[data-learning-ref]", "[data-flashcard-ref]", "[data-aws-fundamentals-ref]", "[data-study-content]"]
  .every((selector) => document.querySelector(`.aws-library-page ${selector}`)?.children.length));
// Palavras partidas entre linhas (a quebra logo depois de um hífen da própria palavra é normal) a partir de um nó.
const splitWords = (page, selector) => page.locator(selector).evaluate((root) => {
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

test("V5: Aprender preservado, Aprofundar recolhido e Praticar compacto em EC2, VPC e Lambda, de 1440 a 320 px com texto a 200%", async (t) => {
  const references = JSON.parse(await readFile(path.join(root, "data/aws-flashcards/references.json"), "utf8"));
  const { awsLibraryCertifications } = await import("../frontend/data/aws-library/index.js");
  const certification = awsLibraryCertifications.find(({ id }) => id === "clf-c02");
  for (const options of v5Views) {
    const page = await open(t, options);
    for (const slug of ["ec2", "vpc", "lambda"]) {
      const service = certification.services.find((item) => item.slug === slug);
      await page.goto(libraryUrl(`clf-c02/${slug}`));
      await v5Ready(page);
      const demos = ["ec2", "vpc"].includes(slug);
      assert.deepEqual(await page.locator(".aws-library-editorial-body > .aws-library-detail-section > h2, .aws-library-editorial-body > section > h2")
        .allTextContents().then((titles) => [...new Set(titles)]), ["O que é", "Para que serve", "Exemplo concreto", "Arquitetura e fluxo",
        ...(demos ? ["Explore como funciona"] : []), "Analogia", "Aprofundar", "Praticar"], slug);
      // Aprofundar: quatro blocos (comparações quando houver), todos recolhidos, sem os aliases como texto.
      const disclosures = page.locator(".aws-service-disclosure");
      assert.deepEqual(await disclosures.evaluateAll((items) => items.map((item) => [item.dataset.disclosure, item.open])),
        [["pitfalls", false], ["related", false], ["related-comparisons", false], ["sources", false]], slug);
      assert.match(await page.locator("summary#aws-library-pitfalls").textContent(),
        new RegExp(`Importante para a prova · ${service.commonPitfalls.length} pontos`));
      assert.equal(await page.getByText("Palavras-chave e nomes de busca").count(), 0);
      // Praticar: contagens reais e destinos existentes.
      const practice = page.getByRole("region", { name: "Praticar" });
      const flashcards = practice.getByRole("region", { name: "Estude com Flashcards" });
      assert.equal(await flashcards.locator("p").textContent(), `${references[`s:${slug}`].count} cartões relacionados`);
      assert.equal(await flashcards.getByRole("link", { name: /Ver cartões relacionados/ }).count(), 1);
      const exams = practice.getByRole("region", { name: "Simulados que incluem este tema" });
      const [, total, count] = (await exams.locator(":scope > p").textContent()).match(/^(\d+) questões relacionadas em (\d+) simulados\. Cada simulado também trata de outros assuntos\.$/);
      const list = exams.locator("details.aws-practice-exams");
      assert.equal(await list.evaluate((node) => node.open), false);
      assert.equal(await list.locator("summary").textContent(), `Ver os simulados (${count})`);
      // Nada é obrigatório para concluir: a ação principal fica fora de qualquer bloco recolhido.
      const studied = page.getByRole("button", { name: "Marcar leitura como concluída", exact: true });
      assert.equal(await studied.evaluate((node) => Boolean(node.closest("details"))), false);
      assert.ok(await studied.isVisible());
      assert.ok(await fits(page), `${slug} a ${options.width} px`);
      assert.deepEqual(await splitWords(page, ".aws-library-editorial-body > section:has(#aws-library-further)"), [], slug);
      assert.deepEqual(await splitWords(page, ".aws-service-practice"), [], slug);
      // Ao abrir (teclado no desktop, toque no celular), todo o conteúdo e todos os links continuam lá.
      for (const summary of await page.locator(".aws-service-disclosure > summary").all()) {
        if (options.hasTouch) await summary.tap();
        else { await summary.focus(); await page.keyboard.press("Enter"); }
      }
      assert.deepEqual(await disclosures.evaluateAll((items) => items.map((item) => item.open)), [true, true, true, true]);
      for (const pitfall of service.commonPitfalls) assert.ok(await page.locator("details[data-disclosure='pitfalls']").getByText(pitfall, { exact: true }).isVisible(), pitfall);
      assert.equal(await page.locator("details[data-disclosure='sources'] a").count(), service.officialLinks.length);
      assert.equal(await page.locator("details[data-disclosure='related'] [aria-labelledby='aws-library-related-services'] a").count(), service.relatedServices.length);
      if (options.hasTouch) await list.locator("summary").tap(); else await list.locator("summary").click();
      const rows = list.locator("li");
      assert.equal(await rows.count(), Number(count));
      const sum = (await rows.locator("p").allTextContents()).reduce((acc, text) => acc + Number(text.match(/^\d+/)[0]), 0);
      assert.equal(sum, Number(total));
      assert.match(await rows.first().textContent(), /CLF-C02 · (Fácil|Intermediário|Difícil|Muito difícil)/);
      assert.ok(await fits(page), `${slug} aberto a ${options.width} px`);
      assert.deepEqual(await splitWords(page, ".aws-library-editorial-body > section:has(#aws-library-further)"), [], `${slug} aberto`);
    }
  }
});

test("V5: o índice leva ao bloco recolhido e o abre, inclusive para um alvo dentro dele, com o foco no destino", async (t) => {
  const page = await open(t, { width: 1440, height: 900 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  await v5Ready(page);
  const index = page.locator(".aws-library-editorial-index > .aws-library-reading-index");
  assert.deepEqual(await index.locator(".aws-library-index-level").allTextContents(), ["Aprender", "Aprofundar", "Praticar"]);
  await index.getByRole("link", { name: "Referências oficiais" }).press("Enter");
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-sources");
  assert.equal(await page.locator("details[data-disclosure='sources']").evaluate((node) => node.open), true);
  // Um endereço antigo que aponta para dentro de um bloco recolhido (o título dos fundamentos relacionados).
  await page.evaluate(() => {
    const link = Object.assign(document.createElement("a"), { href: "#aws-library-related-foundations", textContent: "Fundamentos" });
    link.dataset.awsLibrarySection = "aws-library-related-foundations";
    document.querySelector(".aws-library-editorial-index").append(link);
  });
  await page.locator('a[data-aws-library-section="aws-library-related-foundations"]').last().click();
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-related-foundations");
  assert.equal(await page.locator("details[data-disclosure='related']").evaluate((node) => node.open), true);
  assert.ok(await page.locator("#aws-library-related-foundations").isVisible());
  await index.getByRole("link", { name: "Flashcards e simulados" }).press("Enter");
  await page.waitForFunction(() => document.activeElement?.id === "aws-library-practice");
  // A conclusão funciona sem abrir nada nem praticar.
  const studied = page.getByRole("button", { name: "Marcar leitura como concluída", exact: true });
  await studied.click();
  await page.waitForFunction(() => document.querySelector("#study-reading-studied")?.getAttribute("aria-pressed") === "true");
});

test("NIV1 · endereços, VPC padrão e CIDR por teclado e toque, com texto ampliado", async (t) => {
  for (const width of [390, 320]) {
    const page = await open(t, { width, height: 844, colorScheme: width === 320 ? "dark" : "light",
      zoom: width === 320 ? 2 : 1, hasTouch: true });
    for (const [slug, ids] of [["conectividade-e-dns", ["296"]], ["vpc-e-rotas", ["297", "298"]]]) {
      await page.goto(libraryUrl("clf-c02/fundamentos/" + slug));
      await page.locator(".aws-address-topic").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("html").evaluate((el) => getComputedStyle(el).fontSize), width === 320 ? "32px" : "16px");
      assert.deepEqual(await page.locator(".aws-address-topic").evaluateAll((items) => items.map((el) => el.dataset.niv1)), ids);
      for (const id of ids) {
        const selector = '[data-niv1="' + id + '"]';
        const panel = page.locator(selector);
        const action = panel.locator("summary");
        assert.equal(await panel.evaluate((el) => el.open), false);
        await action.press("Enter");
        assert.equal(await action.evaluate((el) => document.activeElement === el && el.parentElement.open), true);
        assert.equal(await fits(page), true);
        assert.deepEqual(await panel.locator("code, .aws-address-slots span").evaluateAll((items) => items
          .filter((el) => el.getClientRects().length > 1 || el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)), []);
        if (id === "298") assert.equal(await panel.locator(".aws-address-slots span").count(), 16);
        await action.tap();
        assert.equal(await panel.evaluate((el) => el.open), false);
      }
    }
  }
});

test("V5: Fundamentos e Comparador mantêm os painéis de prática e as seções como antes", async (t) => {
  const page = await open(t, { width: 1440, height: 900 });
  for (const route of ["clf-c02/fundamentos/integracao-e-eventos", "clf-c02/comparador/mensageria-e-eventos"]) {
    await page.goto(libraryUrl(route));
    await page.getByRole("heading", { level: 2, name: "Simulados que incluem este tema" }).waitFor();
    await page.getByRole("heading", { level: 2, name: "Estude com Flashcards" }).waitFor();
    assert.equal(await page.locator(".aws-service-disclosure, .aws-service-practice").count(), 0, route);
    assert.ok(await page.locator(".learning-panel.learning-reverse").isVisible(), route);
  }
});

// Achado da Codex OP 1 em e73b370: um fragmento no endereço (abertura direta, recarga ou troca na mesma página) deve
// abrir o bloco recolhido e levar o foco ao destino, inclusive quando o alvo chega depois, carregado sob demanda.
test("V5: fragmentos no endereço abrem o bloco recolhido na abertura direta, na recarga e na mesma página", async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  const opened = (id) => page.locator(`details[data-disclosure='${id}']`).evaluate((node) => node.open);
  const focused = (id) => page.waitForFunction((target) => document.activeElement?.id === target, id);
  const inView = (id) => page.locator(`#${id}`).evaluate((node) => { const { top } = node.getBoundingClientRect(); return top >= -1 && top < innerHeight; });
  await page.goto(libraryUrl("clf-c02/ec2") + "#aws-library-sources");
  await focused("aws-library-sources");
  assert.equal(await opened("sources"), true);
  assert.ok(await inView("aws-library-sources"));
  await page.reload();
  await focused("aws-library-sources");
  assert.equal(await opened("sources"), true);
  for (const [fragment, disclosure] of [["aws-library-pitfalls", "pitfalls"], ["aws-library-related", "related"]]) {
    await page.evaluate((hash) => { location.hash = hash; }, fragment);
    await focused(fragment);
    assert.equal(await opened(disclosure), true, fragment);
    assert.ok(await inView(fragment), fragment);
  }
  // Sem os módulos carregados sob demanda, a própria montagem da ficha aplica o fragmento.
  const isolated = await open(t, { width: 390, height: 844 });
  for (const module of ["pages/aws-fundamentals.js", "pages/aws-comparisons.js"]) await isolated.route(origin + prefix + module, (route) => route.abort());
  await isolated.goto(libraryUrl("clf-c02/ec2") + "#aws-library-pitfalls");
  await isolated.waitForFunction(() => document.activeElement?.id === "aws-library-pitfalls");
  assert.equal(await isolated.locator("details[data-disclosure='pitfalls']").evaluate((node) => node.open), true);
  // O título dos fundamentos relacionados só existe depois que o módulo de Fundamentos carrega.
  await page.goto(libraryUrl("clf-c02/lambda") + "#aws-library-related-foundations");
  await focused("aws-library-related-foundations");
  assert.equal(await opened("related"), true);
  assert.ok(await page.locator("#aws-library-related-foundations").isVisible());
  // O clique no índice continua igual.
  await page.locator(".aws-library-index-compact summary").click();
  await page.locator(".aws-library-index-compact").getByRole("link", { name: "Referências oficiais" }).click();
  await focused("aws-library-sources");
  assert.equal(await opened("sources"), true);
});

// Achado da Codex OP 5 em e73b370: sem recursos de prática (carregando ou indisponíveis), o índice não pode levar a
// uma seção oculta. Praticar continua como destino, com uma frase de retorno, e as linhas aparecem quando chegam.
test("V5: Praticar sem recursos é um destino visível com retorno, e volta a mostrar a prática quando ela carrega", async (t) => {
  const page = await open(t, { width: 1440, height: 900 });
  const held = Promise.withResolvers();
  for (const file of ["data/aws-flashcards/references.json", "data/aws-learning/learning-index.json"])
    await page.route(origin + prefix + file, async (route) => { await held.promise; await route.continue(); });
  try {
    // Serviço sem desafio registrado, para que o estado sem recursos continue vazio. A terceira onda deu desafio ao KMS (#146).
    await page.goto(libraryUrl("clf-c02/macie"));
    const practice = page.getByRole("region", { name: "Praticar" });
    await practice.waitFor();
    const empty = practice.getByText("Flashcards, simulados e desafios deste serviço aparecem aqui quando estiverem disponíveis.");
    assert.ok(await empty.isVisible());
    const entry = page.locator(".aws-library-editorial-index > .aws-library-reading-index").getByRole("link", { name: "Flashcards e simulados" });
    await entry.press("Enter");
    await page.waitForFunction(() => document.activeElement?.id === "aws-library-practice");
    assert.ok(await page.locator("#aws-library-practice").isVisible());
    held.resolve();
    await practice.getByRole("region", { name: "Estude com Flashcards" }).waitFor();
    await practice.getByRole("region", { name: "Simulados que incluem este tema" }).waitFor();
    assert.equal(await empty.isVisible(), false);
    await entry.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.id === "aws-library-practice");
  } finally {
    held.resolve();
  }
});

const namingVariants = [
  { width: 1440, height: 1000, colorScheme: "light" },
  { width: 390, height: 844, colorScheme: "dark", hasTouch: true },
  { width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];

// #103 (decisão do Owner de 10/12): título composto "Marca + sigla (expansão sem a marca)", com o mesmo destaque em
// todo o texto. A expansão leva lang="en"; breadcrumbs, controles e diagramas mantêm o nome curto.
const sameEmphasis = (locator) => locator.evaluate((root) => {
  const style = (node) => { const css = getComputedStyle(node); return [css.color, css.fontWeight, css.fontSize, css.fontStyle].join(" "); };
  const expansion = root.querySelector("[lang=en]");
  return { text: root.textContent.replace(/\s+/g, " ").trim(), expansion: expansion?.textContent ?? null,
    same: !expansion || style(expansion) === style(root) };
});

test("#103: o H1 da ficha traz Marca + sigla (expansão) com igual destaque, sem linha separada; sem sigla, nada se acrescenta", async (t) => {
  const expected = { ec2: ["Amazon EC2 (Elastic Compute Cloud)", "Amazon EC2"], rds: ["Amazon RDS (Relational Database Service)", "Amazon RDS"],
    iam: ["AWS IAM (Identity and Access Management)", "IAM"], acm: ["AWS ACM (Certificate Manager)", "ACM"], lambda: ["AWS Lambda", "AWS Lambda"] };
  for (const variant of namingVariants) {
    const page = await open(t, variant);
    for (const [slug, [title, short]] of Object.entries(expected)) {
      await page.goto(libraryUrl(`clf-c02/${slug}`));
      const heading = page.getByRole("heading", { level: 1, name: title, exact: true });
      await heading.waitFor();
      const shown = await sameEmphasis(heading);
      assert.equal(shown.text, title, slug);
      assert.equal(shown.expansion, title === short ? null : title.slice(title.indexOf("(") + 1, -1), slug);
      assert.ok(shown.same, `${slug}: a expansão tem o mesmo destaque do título`);
      assert.equal(await page.locator(".aws-library-service-full-name").count(), 0, slug);
      assert.doesNotMatch(title, /\(\)/);
      // Breadcrumb continua com a forma curta armazenada, já contextualizada pelo cabeçalho.
      assert.equal(await page.locator(".aws-library-breadcrumbs [aria-current=page]").textContent(), short, slug);
      assert.deepEqual(await splitWords(page, ".aws-library-service-heading-copy"), [], `${slug} ${variant.width}`);
      assert.ok(await fits(page), `${slug} ${variant.width}`);
    }
  }
});

test("#103: categoria, A–Z, busca e comparador mostram o título composto como um único link e encontram o serviço pela sigla e pelo extenso", async (t) => {
  for (const variant of namingVariants) {
    const page = await open(t, variant);
    // Referência do Owner: Computação, com Amazon EC2.
    await page.goto(libraryUrl("clf-c02/categorias/compute"));
    const ec2 = page.getByRole("link", { name: "Amazon EC2 (Elastic Compute Cloud)", exact: true });
    await ec2.waitFor();
    const shown = await sameEmphasis(ec2);
    assert.deepEqual(shown, { text: "Amazon EC2 (Elastic Compute Cloud)", expansion: "Elastic Compute Cloud", same: true });
    const row = page.locator(".aws-discovery-row").filter({ has: ec2 });
    assert.equal(await row.locator("a").count(), 1);
    assert.equal(await page.getByRole("link", { name: "Amazon Lightsail", exact: true }).count(), 1);
    // Quebra natural: no desktop, uma linha; em telas estreitas, o título desce sem partir palavras nem rolar de lado.
    if (variant.width === 1440) assert.equal(await ec2.evaluate((link) => link.getClientRects().length), 1);
    assert.deepEqual(await splitWords(page, "#aws-library-results"), [], `${variant.width}`);
    assert.ok(await fits(page), `${variant.width}`);
    await ec2.focus();
    assert.ok(await ec2.evaluate((link) => link.matches(":focus-visible") || document.activeElement === link));

    // A–Z: a ordem segue o nome curto armazenado, como antes.
    await page.goto(libraryUrl("clf-c02/servicos-a-z"));
    const az = page.locator("#aws-library-results .aws-discovery-row-link");
    await az.first().waitFor();
    const names = await az.allTextContents();
    // ACM continua primeiro (ordem pelo nome curto "ACM"), mesmo exibido como AWS ACM.
    assert.deepEqual(names.slice(0, 2), ["AWS ACM (Certificate Manager)", "Amazon API Gateway"]);
    for (const title of ["Amazon EBS (Elastic Block Store)", "Amazon EC2 (Elastic Compute Cloud)", "Amazon DynamoDB"])
      assert.ok(names.includes(title), title);
    assert.ok(names.every((name) => !/\(\s*\)/.test(name) && !/\b(Amazon|AWS)\b.*\(\1\b/.test(name)));
    assert.deepEqual(await splitWords(page, "#aws-library-results"), [], `${variant.width} A–Z`);
    assert.ok(await fits(page), `${variant.width} A–Z`);

    await page.goto(libraryUrl("clf-c02/categorias/compute"));
    const search = page.getByRole("searchbox", { name: "Buscar na Biblioteca" });
    for (const [query, title] of [["Relational Database Service", "Amazon RDS (Relational Database Service)"],
      ["RDS", "Amazon RDS (Relational Database Service)"], ["Identity and Access Management", "AWS IAM (Identity and Access Management)"],
      ["IAM", "AWS IAM (Identity and Access Management)"], ["Elastic Compute Cloud", "Amazon EC2 (Elastic Compute Cloud)"],
      ["KMS", "AWS KMS (Key Management Service)"], ["Simple Storage Service", "Amazon S3 (Simple Storage Service)"]]) {
      await search.fill(query);
      await page.getByRole("link", { name: title, exact: true }).waitFor();
    }
    assert.deepEqual(await splitWords(page, "#aws-library-results"), [], `${variant.width}`);
    assert.ok(await fits(page), `${variant.width}`);

    // Comparador: controles compactos; o cartão do participante identifica o serviço com o título composto.
    await page.goto(libraryUrl("clf-c02/comparador/computacao-elastica"));
    await page.getByRole("checkbox", { name: "Amazon EC2", exact: true }).waitFor();
    const card = page.locator(".aws-compare-participant h3").filter({ hasText: "Amazon EC2" });
    assert.deepEqual(await sameEmphasis(card), { text: "Amazon EC2 (Elastic Compute Cloud)", expansion: "Elastic Compute Cloud", same: true });
    // Na main, a 320 px com texto a 200%, os cartões herdavam o recuo de lista e partiam ~30 palavras. Com o recuo
    // removido e os cartões sem moldura lateral, os títulos dos participantes cabem inteiros. Resta uma palavra longa do texto
    // ("desnecessário."), limitada pelo recuo geral das seções da ficha, fora do escopo de nomes (registrado no PR).
    const headings = await page.locator(".aws-compare-participant").evaluateAll((cards) => cards.map((card) => card.querySelector("h3").textContent));
    assert.equal(headings.length, 3);
    for (const index of headings.keys())
      assert.deepEqual(await splitWords(page, `.aws-compare-participant:nth-child(${index + 1}) h3`), [], `${variant.width} comparador`);
    assert.ok((await splitWords(page, ".aws-compare-participants")).length <= 1, `${variant.width} comparador`);
    assert.ok(await fits(page), `${variant.width} comparador`);
  }
});

// #96: Well-Architected visual e interativo. Este bloco foi acrescentado ao fim do arquivo.
const waRoute = "clf-c02/fundamentos/well-architected";
const waPillars = ["Excelência operacional", "Segurança", "Confiabilidade", "Eficiência de desempenho", "Otimização de custos", "Sustentabilidade"];
const waViews = [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true },
  { width: 320, height: 844, colorScheme: "dark", zoom: 2 }, { width: 320, height: 844, colorScheme: "light", zoom: 2 }];

test("#96: seis pilares em blocos que levam aos cartões pelo teclado, com pergunta e exemplos, de 1440 a 320 px com texto a 200%", async (t) => {
  for (const options of waViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl(waRoute));
    const figure = page.locator(".aws-concept[data-concept='pillars']");
    await figure.waitFor();
    assert.deepEqual((await figure.locator(".aws-wa-tile").allTextContents()).map((text) => text.trim()), waPillars);
    const cards = await figure.locator(".aws-wa-card").evaluateAll((items) => items.map((card) => ({
      name: card.querySelector("h4 > span:last-child").firstChild.textContent.trim(),
      question: card.querySelector("dt").textContent, answer: card.querySelector("dd").textContent.length > 20,
      examples: card.querySelectorAll("ul li").length,
    })));
    assert.deepEqual(cards.map(({ name }) => name), waPillars);
    assert.ok(cards.every(({ question, answer, examples }) => question === "Pergunta da revisão" && answer && examples === 2), JSON.stringify(cards));
    assert.deepEqual(await figure.locator(".aws-wa-pairs dt").allTextContents(),
      ["Excelência operacional × Confiabilidade", "Confiabilidade × Eficiência de desempenho", "Otimização de custos × Sustentabilidade"]);
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px`);
    assert.deepEqual(await splitWords(page, ".aws-concept[data-concept='pillars']"), [], `${options.width} px, zoom ${options.zoom ?? 1}`);
    // Alvo de toque de 44 px e blocos inteiros dentro da área visível.
    const boxes = await figure.locator(".aws-wa-tile").evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect()).map(({ height, left, right }) => ({ height, inside: left >= 0 && right <= innerWidth })));
    assert.ok(boxes.every(({ height, inside }) => height >= 44 && inside), JSON.stringify(boxes));
    const rows = await figure.locator(".aws-wa-tile").evaluateAll((tiles) => new Set(tiles.map((tile) => Math.round(tile.getBoundingClientRect().top))).size);
    if (options.zoom) assert.equal(rows, 6);
    if (options.width === 1440) assert.equal(rows, 2);
    const tile = figure.getByRole("link", { name: "Segurança", exact: true });
    await tile.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.closest(".aws-wa-card")?.querySelector("h4 > span:last-child")?.firstChild.textContent.trim() === "Segurança");
    // A tabela didática continua como alternativa textual, com os seis pilares.
    const rowsV1 = page.locator('[aria-labelledby="aws-library-foundation-visual"] table tbody tr');
    assert.equal(await rowsV1.count(), 6);
    assert.deepEqual(await rowsV1.locator("th[scope=row] > span:last-child").allTextContents(), waPillars);
  }
});

test("#96: cenários dos pilares só revelam a resposta depois da tentativa, por clique, toque e teclado", async (t) => {
  for (const options of waViews) {
    const page = await open(t, options);
    await page.goto(libraryUrl(waRoute));
    const scenarios = page.locator(".aws-decision");
    await scenarios.first().waitFor();
    assert.equal(await scenarios.count(), 6);
    assert.deepEqual([...new Set(await page.locator(".aws-decision-feedback").allTextContents())], [""]);
    assert.doesNotMatch(await page.locator("#aws-library-foundation-practice").locator("..").textContent(), /A resposta é|Correto\.|Ainda não\./);
    const first = scenarios.nth(0);
    const feedback = first.locator(".aws-decision-feedback");
    const check = first.getByRole("button", { name: "Verificar resposta" });
    await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "empty");
    assert.match(await feedback.textContent(), /Escolha um pilar antes de verificar\./);
    const wrong = first.getByLabel("Reliability");
    if (options.hasTouch) await first.locator("label", { hasText: "Reliability" }).tap(); else await wrong.check();
    assert.ok(await wrong.isChecked());
    if (options.hasTouch) await check.tap(); else await check.click();
    assert.equal(await feedback.getAttribute("data-result"), "incorrect");
    assert.match(await feedback.textContent(), /Ainda não\. A resposta é Operational excellence\./);
    assert.match(await feedback.textContent(), /Sua escolha, Reliability:/);
    await first.getByLabel("Operational excellence").focus();
    await page.keyboard.press("Space");
    await check.focus();
    await page.keyboard.press("Enter");
    assert.equal(await feedback.getAttribute("data-result"), "correct");
    assert.match(await feedback.textContent(), /^Correto\. A resposta é Operational excellence\./);
    assert.equal(await feedback.getAttribute("role"), "status");
    assert.equal(await scenarios.nth(1).locator(".aws-decision-feedback").textContent(), "");
    assert.ok(await fits(page), `Sem rolagem horizontal a ${options.width} px depois do retorno`);
    // Nomes dos pilares nas opções e no retorno. O texto corrido do cenário segue o recuo geral da seção, como nos 7 Rs.
    for (const index of [1, 2, 3, 4, 5, 6])
      assert.deepEqual(await splitWords(page, `.aws-decisions > li:nth-child(${index}) .aws-decision-options`), [], `${options.width} px, zoom ${options.zoom ?? 1}, cenário ${index}`);
    assert.deepEqual(await splitWords(page, ".aws-decisions > li:first-child .aws-decision-feedback > p"), [], `${options.width} px, retorno`);
  }
});

// #96 corretivo do anúncio do primeiro retorno (FAIL do Orca). Bloco acrescentado ao fim do arquivo.
// A árvore de acessibilidade do Chromium confere a região de anúncio; ela não substitui o teste com leitor de tela.
const announceRoutes = [
  ["well-architected", "Escolha um pilar antes de verificar."],
  ["estrategias-de-migracao", "Escolha uma estratégia antes de verificar."],
  ["criptografia", "Escolha uma opção antes de verificar."],
  ["classes-do-s3", "Escolha uma classe antes de verificar."],
];
// Regiões vivas do cenário que podem falar: aria-live explícito diferente de "off", ou status, log e alert sem aria-live.
const speakingRegions = (scenario) => scenario.evaluate((root) => [...root.querySelectorAll("[aria-live], [role=status], [role=log], [role=alert]")]
  .filter((node) => (node.getAttribute("aria-live") ?? (node.getAttribute("role") === "alert" ? "assertive" : "polite")) !== "off").length);

test("#96 anúncio: região montada antes da ação, uma mensagem por verificação e foco no botão, nos quatro Fundamentos", async (t) => {
  const { decisionScenarios } = await import("../frontend/data/aws-library/visual/decisions.js");
  for (const options of [{ width: 1440, height: 900 }, { width: 320, height: 844, colorScheme: "dark", zoom: 2 }]) {
    const page = await open(t, options);
    const session = await page.context().newCDPSession(page);
    for (const [topicId, empty] of announceRoutes) {
      const practice = decisionScenarios[topicId];
      const item = practice.items[0];
      const answer = practice.labels[item.answer];
      const wrong = item.options.find((option) => option !== item.answer);
      const where = `${topicId} a ${options.width} px`;
      await page.goto(libraryUrl(`clf-c02/fundamentos/${topicId}`));
      const scenario = page.locator(`[data-decision="${item.id}"]`);
      await scenario.waitFor();
      const region = scenario.locator("[data-aws-decision-announce]");
      const feedback = scenario.locator(".aws-decision-feedback");
      const button = scenario.getByRole("button", { name: "Verificar resposta" });
      const { root } = await session.send("DOM.getDocument", { depth: 0 });
      const ax = async (selector) => {
        const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
        const { nodes: [node] } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
        const property = (name) => node.properties?.find((entry) => entry.name === name)?.value.value;
        return { id: node.backendDOMNodeId, ignored: node.ignored, live: property("live"), atomic: property("atomic") };
      };
      const regionSelector = `[data-decision="${item.id}"] [data-aws-decision-announce]`;
      // Antes da ação: a região já está na árvore de acessibilidade, vazia, polida e atômica; nenhuma tem texto.
      const mounted = await ax(regionSelector);
      assert.deepEqual({ ignored: mounted.ignored, live: mounted.live, atomic: mounted.atomic }, { ignored: false, live: "polite", atomic: true }, where);
      assert.notEqual((await ax(`[data-decision="${item.id}"] .aws-decision-feedback`)).live, "polite", where);
      assert.deepEqual([...new Set(await page.locator("[data-aws-decision-announce]").allTextContents())], [""], where);
      assert.equal(await feedback.textContent(), "", where);
      // A caixa vazia e a região de anúncio não ocupam área.
      const area = (box) => (box ? box.width * box.height : 0);
      assert.ok(area(await feedback.boundingBox()) <= 1, where);
      assert.ok(area(await region.boundingBox()) <= 1, where);
      assert.equal(await speakingRegions(scenario), 1, where);
      // 1. Verificar sem escolha: o pedido de escolha.
      await button.click();
      assert.equal(await region.textContent(), empty, where);
      assert.ok(await button.evaluate((node) => node === document.activeElement), where);
      // 2. Primeiro erro, pelo teclado: só o veredito no anúncio; as justificativas ficam na caixa visível.
      await scenario.locator(`input[value="${wrong}"]`).focus();
      await page.keyboard.press("Space");
      if (topicId === "classes-do-s3") assert.equal(await region.textContent(), "", `${where}: mudar a escolha limpa o anúncio`);
      await button.focus();
      await page.keyboard.press("Enter");
      assert.equal(await region.textContent(), `Ainda não. A resposta é ${answer}.`, where);
      assert.ok(await button.evaluate((node) => node === document.activeElement), where);
      assert.match(await feedback.innerText(), new RegExp(`^Ainda não\\. A resposta é ${answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.`), where);
      assert.match(await feedback.innerText(), /Sua escolha, /, where);
      // 3. A mesma verificação de novo: o texto muda, para dar uma nova mensagem.
      const first = await region.textContent();
      await page.keyboard.press("Enter");
      const again = await region.textContent();
      assert.notEqual(again, first, where);
      assert.equal(again.trimEnd(), first, where);
      // 4. Acerto posterior.
      await scenario.locator(`input[value="${item.answer}"]`).focus();
      await page.keyboard.press("Space");
      if (topicId === "classes-do-s3") assert.equal(await region.textContent(), "", `${where}: mudar a escolha limpa o anúncio`);
      await button.focus();
      await page.keyboard.press("Enter");
      assert.equal(await region.textContent(), `Correto. A resposta é ${answer}.`, where);
      assert.ok(await button.evaluate((node) => node === document.activeElement), where);
      // A mesma região do começo ao fim, ainda a única que fala, e a página sem rolagem lateral.
      assert.equal((await ax(regionSelector)).id, mounted.id, where);
      assert.equal(await speakingRegions(scenario), 1, where);
      assert.ok(await fits(page), where);
    }
  }
});

// #274 (entregas 1 e 5): seção estática "Tipos de política e onde se associam". Sem laboratório nem estado.
const policyRoute = "clf-c02/fundamentos/identidades-e-permissoes";
const policyViews = [{ width: 1440, height: 900 }, { width: 390, height: 844, hasTouch: true },
  { width: 320, height: 844, colorScheme: "dark", zoom: 2 }, { width: 320, height: 844, colorScheme: "light", zoom: 2 }];

test("#274: tipos de política em blocos que levam aos cartões pelo teclado, de 1440 a 320 px com texto a 200%", async (t) => {
  for (const options of policyViews) {
    const where = `${options.width} px, zoom ${options.zoom ?? 1}, ${options.colorScheme ?? "light"}`;
    const page = await open(t, options);
    await page.goto(libraryUrl(policyRoute));
    const figure = page.locator(".aws-concept[data-concept='policyTypes']");
    await figure.waitFor();
    assert.equal(await figure.locator(".aws-policy-tile").count(), 5, where);
    assert.equal(await figure.locator(".aws-policy-card").count(), 5, where);
    assert.ok(await fits(page), `Sem rolagem horizontal: ${where}`);
    assert.deepEqual(await splitWords(page, ".aws-concept[data-concept='policyTypes']"), [], where);
    const boxes = await figure.locator(".aws-policy-tile").evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect()).map(({ height, left, right }) => ({ height, inside: left >= 0 && right <= innerWidth })));
    assert.ok(boxes.every(({ height, inside }) => height >= 44 && inside), `${where}: ${JSON.stringify(boxes)}`);
    // Sem movimento: nenhum elemento da figura tem transição ou animação.
    assert.ok(await figure.evaluate((root) => [...root.querySelectorAll("*")].every((node) => { const style = getComputedStyle(node); return style.animationName === "none" && parseFloat(style.transitionDuration) === 0; })), where);
    const tile = figure.getByRole("link", { name: /^Política de confiança da role/ });
    await tile.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.closest(".aws-policy-card")?.querySelector("h4")?.textContent.includes("Política de confiança da role"));
    // A alternativa textual é o próprio texto: títulos, listas de definição e a tabela existente continuam na página.
    assert.equal(await page.locator(".aws-library-detail-section table tbody tr").count(), 4, where);
  }
});

test("#274: com movimento reduzido a figura continua igual, e o aprofundamento abre pelo teclado", async (t) => {
  const page = await open(t, { width: 390, height: 844, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(libraryUrl(policyRoute));
  const figure = page.locator(".aws-concept[data-concept='policyTypes']");
  await figure.waitFor();
  const summary = figure.locator("summary", { hasText: "Quando um Allow basta" });
  assert.ok((await summary.boundingBox()).height >= 44);
  await summary.focus();
  await page.keyboard.press("Enter");
  assert.match(await figure.locator("details[open]").textContent(), /Na mesma conta, para a maioria dos recursos/);
  assert.ok(await fits(page));
});
