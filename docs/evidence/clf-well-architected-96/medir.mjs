// Evidências da #96 (os seis pilares do AWS Well-Architected em f:well-architected), no modo demonstração, num servidor
// estático local com dados fictícios (DEMO101). Mede o diagrama dos pilares e os seis cenários de decisão em seis
// combinações de largura, tema, toque e tamanho de texto: rolagem lateral, palavras partidas, alvos, teclado e foco,
// role="status" e erros de página. Com --capture, salva as capturas e a árvore de acessibilidade de um cenário.
// Uso: node medir.mjs --dist <frontend/dist> --out <pasta> [--capture]
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  dist: { type: "string", default: "frontend/dist" }, out: { type: "string", default: "test-results/well-architected" },
  capture: { type: "boolean", default: false },
} });
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const prefix = "/releases/well-architected/";
const root = path.resolve(args.dist);
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  try {
    let body = await readFile(file);
    if (path.basename(file) === "demo.js") body = body.toString().replaceAll("BRSA0267", "DEMO101");
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});
const variants = [
  { name: "1440-claro", width: 1440, height: 1000, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "390-toque-claro", width: 390, height: 844, colorScheme: "light", hasTouch: true },
  { name: "390-toque-escuro", width: 390, height: 844, colorScheme: "dark", hasTouch: true },
  { name: "320-texto-200-claro", width: 320, height: 844, colorScheme: "light", zoom: 2 },
  { name: "320-texto-200-escuro", width: 320, height: 844, colorScheme: "dark", zoom: 2 },
];
// Mesma regra dos testes de navegador: uma palavra está partida quando ocupa mais de uma linha. A quebra logo depois
// de um hífen da própria palavra é permitida. Para cada palavra partida, registra a largura dela numa linha só e a
// largura da coluna que a contém, para separar a palavra que não cabe de nenhum jeito da que se partiu sem precisar.
const splitWords = (root) => {
  const split = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.checkVisibility()) continue;
    for (const match of node.data.matchAll(/[^\s-]+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      if (new Set(rects.map((rect) => Math.round(rect.top))).size < 2) continue;
      const probe = document.createElement("span");
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
      probe.textContent = match[0];
      node.parentElement.append(probe);
      const width = probe.getBoundingClientRect().width;
      probe.remove();
      const block = node.parentElement.closest("li, p, dd, dt, legend, label, h4, span") ?? node.parentElement;
      const style = getComputedStyle(block);
      const column = block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      split.push({ palavra: match[0], larguraPx: Math.round(width), colunaPx: Math.round(column) });
    }
  }
  return split;
};
const words = (list) => list.map(({ palavra }) => palavra);
// Capturas altas passam do limite de superfície do Chromium e o screenshot de página inteira desfaz o tamanho de
// fonte do CDP: a faixa é capturada em blocos do tamanho da janela, sem os elementos fixos, e costurada numa imagem.
async function captureBox(page, browser, locator, file) {
  await locator.scrollIntoViewIfNeeded();
  const viewport = page.viewportSize();
  await page.evaluate(() => {
    for (const node of document.querySelectorAll("body *")) {
      if (["fixed", "sticky"].includes(getComputedStyle(node).position)) { node.dataset.captureHidden = "1"; node.style.visibility = "hidden"; }
    }
  });
  const box = await locator.evaluate((node) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; });
  const tiles = [];
  for (let top = box.y; top < box.y + box.height - 0.5;) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    const offset = await page.evaluate(() => scrollY);
    const y = top - offset;
    const height = Math.min(box.y + box.height - top, viewport.height - y);
    if (height < 1) break;
    tiles.push((await page.screenshot({ clip: { x: box.x, y, width: box.width, height } })).toString("base64"));
    top += height;
  }
  await page.evaluate(() => { for (const node of document.querySelectorAll("[data-capture-hidden]")) { node.style.visibility = ""; delete node.dataset.captureHidden; } });
  const sheet = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 100 } });
  await sheet.setContent(`<body style="margin:0">${tiles.map((tile) => `<img style="display:block" src="data:image/png;base64,${tile}">`).join("")}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sheet.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 60 });
  await sheet.close();
}
const activeTile = (page) => page.evaluate(() => {
  const node = document.activeElement;
  const style = getComputedStyle(node);
  return { nome: node.textContent.trim(), contorno: `${style.outlineWidth} ${style.outlineStyle}`, deslocamento: style.outlineOffset };
});
const minSize = (locator) => locator.evaluateAll((nodes) => {
  const boxes = nodes.map((node) => node.getBoundingClientRect());
  return { altura: Math.round(Math.min(...boxes.map(({ height }) => height))), largura: Math.round(Math.min(...boxes.map(({ width }) => width))) };
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
await mkdir(args.out, { recursive: true });
const results = [];
for (const variant of variants) {
  const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme,
    locale: "pt-BR", reducedMotion: "reduce", hasTouch: Boolean(variant.hasTouch) });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (variant.zoom) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * variant.zoom, fixed: 13 * variant.zoom } });
  }
  await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: "clf-c02/fundamentos/well-architected" }));
  const figure = page.locator(".aws-concept[data-concept='pillars']");
  await figure.waitFor();
  await page.waitForFunction((size) => getComputedStyle(document.documentElement).fontSize === `${size}px`, 16 * (variant.zoom ?? 1));
  await page.waitForLoadState("networkidle");
  const record = { variante: variant.name };

  // Diagrama: arranjo dos blocos, palavras partidas, alvos e teclado.
  const tiles = figure.locator(".aws-wa-tile");
  const layout = await tiles.evaluateAll((nodes) => {
    const boxes = nodes.map((node) => ({ node, box: node.getBoundingClientRect() }));
    const rows = new Map();
    for (const { box } of boxes) rows.set(Math.round(box.top), (rows.get(Math.round(box.top)) ?? 0) + 1);
    const below = boxes.filter(({ node }) => {
      const icon = node.querySelector(".aws-concept-picto").getBoundingClientRect();
      return node.querySelector(":scope > span:last-child").getBoundingClientRect().top >= icon.bottom - 1;
    }).map(({ node }) => node.textContent.trim());
    const visual = [...boxes].sort((a, b) => Math.round(a.box.top) - Math.round(b.box.top) || a.box.left - b.box.left).map(({ node }) => node.textContent.trim());
    return { linhas: rows.size, blocosPorLinha: [...rows.values()], nomeAbaixoDoIcone: below, ordemVisual: visual };
  });
  record.diagrama = {
    blocos: (await tiles.allTextContents()).map((text) => text.trim()),
    ...layout,
    alvoMinimoDosBlocos: await minSize(tiles),
    cartoes: await figure.locator(".aws-wa-card").count(),
    pares: await figure.locator(".aws-wa-pairs dt").allTextContents(),
    palavrasPartidas: await figure.evaluate(splitWords),
  };
  if (args.capture) await captureBox(page, browser, figure, path.join(args.out, `${variant.name}-diagrama.jpg`));
  await tiles.first().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const tabOrder = [await activeTile(page)];
  for (let index = 1; index < 6; index += 1) {
    await page.keyboard.press("Tab");
    tabOrder.push(await activeTile(page));
  }
  await figure.getByRole("link", { name: "Segurança", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.activeElement?.closest(".aws-wa-card"));
  record.teclado = {
    ordemDoTab: tabOrder.map(({ nome }) => nome),
    contornoDoFoco: [...new Set(tabOrder.map(({ contorno, deslocamento }) => `${contorno}, deslocamento ${deslocamento}`))],
    enterLevaAoCartao: await page.evaluate(() => {
      const node = document.activeElement;
      return { elemento: node.tagName.toLowerCase(), id: node.id, pilar: node.querySelector(":scope > span:last-child").firstChild.textContent.trim() };
    }),
  };

  // Cenários: estado inicial, alvos, toque ou clique, teclado e a varredura dos 18 retornos.
  const scenarios = page.locator(".aws-decision");
  const feedbacks = page.locator(".aws-decision-feedback");
  record.cenarios = {
    quantidade: await scenarios.count(),
    regioesStatus: await feedbacks.evaluateAll((nodes) => nodes.filter((node) => node.getAttribute("role") === "status").length),
    retornosVaziosAntes: await feedbacks.evaluateAll((nodes) => nodes.every((node) => node.textContent === "")),
    respostaNoHtmlInicial: /A resposta é|Correto\.|Ainda não\./.test(await page.locator(".aws-decisions").textContent()),
    alvoMinimoDasOpcoes: await minSize(page.locator(".aws-decision-options label")),
    alvoMinimoDosBotoes: await minSize(page.getByRole("button", { name: "Verificar resposta" })),
  };
  const first = scenarios.nth(0);
  const check = first.getByRole("button", { name: "Verificar resposta" });
  if (variant.hasTouch) {
    await first.locator("label", { hasText: "Reliability" }).tap();
    await check.tap();
  } else {
    await first.getByLabel("Reliability").check();
    await check.click();
  }
  record.cenarios.primeiroPorToqueOuClique = {
    modo: variant.hasTouch ? "toque" : "clique",
    resultado: await first.locator(".aws-decision-feedback").getAttribute("data-result"),
    inicio: (await first.locator(".aws-decision-feedback p").textContent()).slice(0, 80),
  };
  if (args.capture) await captureBox(page, browser, first, path.join(args.out, `${variant.name}-cenario.jpg`));
  if (args.capture && variant.name === "390-toque-claro") {
    const tree = await first.ariaSnapshot();
    await writeFile(path.join(args.out, "arvore-acessibilidade-cenario.txt"), [
      "# Árvore de acessibilidade do Chromium (Playwright ariaSnapshot), cenário 1, variante 390-toque-claro,",
      "# depois de escolher Reliability e verificar. Apoio à leitura da estrutura: não substitui o teste com leitor de tela.",
      tree, ""].join("\n"));
  }
  // Teclado no cenário 2: Espaço no botão sem escolha, depois Espaço numa opção, seta para a seguinte, Tab até o botão e Enter.
  const second = scenarios.nth(1);
  const secondFeedback = second.locator(".aws-decision-feedback");
  await second.getByRole("button", { name: "Verificar resposta" }).focus();
  await page.keyboard.press("Space");
  const empty = await secondFeedback.getAttribute("data-result");
  await second.locator("input[type=radio]").first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  const chosen = await second.locator("input[type=radio]:checked").getAttribute("value");
  await page.keyboard.press("Tab");
  const focusedButton = await page.evaluate(() => document.activeElement?.textContent.trim());
  await page.keyboard.press("Enter");
  record.cenarios.tecladoNoSegundo = {
    espacoSemEscolha: empty,
    escolhaDepoisDaSeta: chosen,
    tabLevaAoBotao: focusedButton,
    resultado: await secondFeedback.getAttribute("data-result"),
    citaSuaEscolha: /Sua escolha, /.test(await secondFeedback.textContent()),
    focoDepoisDoEnter: await page.evaluate(() => document.activeElement?.textContent.trim()),
  };
  // F4: os 18 retornos (seis cenários, três opções cada). Separa o parágrafo da resposta e a lista das outras opções.
  const sweep = { estados: 0, paragrafo: [], lista: [] };
  for (let index = 0; index < 6; index += 1) {
    const scenario = scenarios.nth(index);
    for (const value of await scenario.locator("input[type=radio]").evaluateAll((inputs) => inputs.map((input) => input.value))) {
      await scenario.locator(`input[value=${value}]`).check();
      await scenario.getByRole("button", { name: "Verificar resposta" }).click();
      const feedback = scenario.locator(".aws-decision-feedback");
      sweep.estados += 1;
      for (const item of await feedback.locator("p").evaluate(splitWords)) sweep.paragrafo.push({ cenario: index + 1, opcao: value, ...item });
      for (const item of await feedback.locator("ul").evaluate(splitWords)) sweep.lista.push({ cenario: index + 1, opcao: value, ...item });
    }
  }
  record.retornos = sweep;
  const parts = page.locator(".aws-decisions legend, .aws-decisions .aws-decision-options");
  const textSplit = [];
  for (let index = 0; index < await parts.count(); index += 1) textSplit.push(...await parts.nth(index).evaluate(splitWords));
  record.cenarios.palavrasPartidasNoTextoENasOpcoes = words(textSplit);
  record.rolagemHorizontal = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  record.errosDePagina = errors;
  results.push(record);
  await context.close();
}
await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
await browser.close();
server.close();
const pillars = ["Excelência operacional", "Segurança", "Confiabilidade", "Eficiência de desempenho", "Otimização de custos", "Sustentabilidade"];
const problems = results.flatMap(({ variante, diagrama, teclado, cenarios, retornos, rolagemHorizontal, errosDePagina }) => [
  rolagemHorizontal > 0 && "rolagem lateral",
  errosDePagina.length && "erros de página",
  diagrama.blocos.join() !== pillars.join() && "blocos",
  diagrama.ordemVisual.join() !== pillars.join() && "ordem visual",
  diagrama.cartoes !== 6 && "cartões",
  diagrama.palavrasPartidas.length && "palavras partidas no diagrama",
  diagrama.alvoMinimoDosBlocos.altura < 44 && "alvo dos blocos",
  teclado.ordemDoTab.join() !== diagrama.ordemVisual.join() && "ordem do Tab",
  teclado.contornoDoFoco.some((text) => !text.startsWith("3px solid")) && "contorno do foco",
  (teclado.enterLevaAoCartao.elemento !== "h4" || teclado.enterLevaAoCartao.pilar !== "Segurança") && "Enter no bloco",
  cenarios.quantidade !== 6 && "cenários",
  cenarios.regioesStatus !== 6 && "role=status",
  !cenarios.retornosVaziosAntes && "retorno antes da tentativa",
  cenarios.respostaNoHtmlInicial && "resposta no HTML inicial",
  (cenarios.alvoMinimoDasOpcoes.altura < 44 || cenarios.alvoMinimoDosBotoes.altura < 44) && "alvos dos cenários",
  cenarios.primeiroPorToqueOuClique.resultado !== "incorrect" && "toque ou clique",
  (cenarios.tecladoNoSegundo.espacoSemEscolha !== "empty" || cenarios.tecladoNoSegundo.resultado !== "incorrect"
    || !cenarios.tecladoNoSegundo.citaSuaEscolha || cenarios.tecladoNoSegundo.focoDepoisDoEnter !== "Verificar resposta") && "teclado no cenário",
  cenarios.palavrasPartidasNoTextoENasOpcoes.length && "palavras partidas nos cenários",
  retornos.estados !== 18 && "retornos",
  // No retorno, só conta como problema a palavra partida que caberia inteira na coluna.
  retornos.paragrafo.some(({ larguraPx, colunaPx }) => larguraPx <= colunaPx) && "palavra partida no parágrafo do retorno que caberia na coluna",
  retornos.lista.some(({ larguraPx, colunaPx }) => larguraPx <= colunaPx) && "palavra partida na lista do retorno que caberia na coluna",
].filter(Boolean).map((problem) => `${variante}: ${problem}`));
const wide = (part) => [...new Set(results.flatMap(({ retornos }) => retornos[part].map(({ palavra }) => palavra)))].join(", ") || "nenhuma";
console.log(problems.length ? `Problemas: ${problems.join(", ")}`
  : `OK: ${results.length} variantes, 18 retornos cada, sem rolagem lateral nem erros. Palavras do retorno mais largas que a coluna: lista das outras opções: ${wide("lista")}; parágrafo da resposta: ${wide("paragrafo")}.`);
process.exitCode = problems.length ? 1 : 0;
