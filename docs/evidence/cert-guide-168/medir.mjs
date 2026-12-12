// Evidências da #168 (guia da certificação CLF-C02): o renderizador (frontend/cert-guide-view.js) com os módulos de
// conteúdo, numa página de demonstração local, sem portal, rede externa, login ou dados de alunos.
// Uso: node medir.mjs --frontend <frontend> --out <pasta> [--modules <pasta com exam.js, scheduling.js, policies.js>] [--capture]
// Sem --modules, usa os módulos que existirem em frontend/data/cert-guide/. Verifica, em seis variantes de largura, tema e
// tamanho de texto: rolagem horizontal, palavras partidas, alvos de toque, quiz (troca de opção, feedback só depois de
// confirmar, ordem da seleção, seleção incompleta, recomeço isolado), checklist por Espaço sem gravação e erros de página.
import { createServer } from "node:http";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";

const require = createRequire(path.resolve("package.json"));
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { values: args } = parseArgs({ options: {
  frontend: { type: "string", default: "frontend" }, out: { type: "string", default: "test-results/cert-guide" },
  modules: { type: "string" }, capture: { type: "boolean", default: false },
} });
const root = path.resolve(args.frontend);
const modules = args.modules ? path.resolve(args.modules) : null;
const names = ["exam", "scheduling", "policies"];
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

const demo = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Guia da certificação (demonstração)</title><link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./cert-guide.css">
<style>body{margin:0;background:var(--bg-page);color:var(--text-primary)}main{padding:16px;max-width:64rem;margin:0 auto}</style></head>
<body><main id="root"></main><script type="module">
import { certGuidePage, mountCertGuide } from "./cert-guide-view.js";
const loaded = [];
for (const name of ${JSON.stringify(names)}) {
  try { const mod = await import("./data/cert-guide/" + name + ".js"); loaded.push(mod.default ?? mod[name] ?? Object.values(mod)[0]); } catch {}
}
const root = document.querySelector("#root");
root.innerHTML = certGuidePage(loaded);
mountCertGuide(root);
document.body.dataset.modules = loaded.map((m) => m.id).join(",");
document.body.dataset.ready = "1";
</script></body></html>`;

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (pathname === "/guia.html") return response.writeHead(200, { "Content-Type": "text/html" }).end(demo);
  const relative = decodeURIComponent(pathname).replace(/^\/+/, "");
  const name = relative.match(/^data\/cert-guide\/(exam|scheduling|policies)\.js$/)?.[1];
  const file = name && modules ? path.join(modules, `${name}.js`) : path.resolve(root, relative);
  if (!name && !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  try {
    await access(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${server.address().port}/guia.html`;

const variants = [
  { name: "1440-claro", width: 1440, height: 900, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 900, colorScheme: "dark" },
  { name: "768-claro", width: 768, height: 1024, colorScheme: "light" },
  { name: "390-escuro", width: 390, height: 844, colorScheme: "dark" },
  { name: "320-claro", width: 320, height: 700, colorScheme: "light" },
  { name: "320-texto-200-escuro", width: 320, height: 700, colorScheme: "dark", text: 2 },
  { name: "390-texto-200-claro", width: 390, height: 844, colorScheme: "light", text: 2 },
  { name: "768-texto-200-escuro", width: 768, height: 1024, colorScheme: "dark", text: 2 },
];

// Palavras partidas entre linhas no texto visível do guia.
function splitWords() {
  const words = [];
  const walker = document.createTreeWalker(document.querySelector(".cert-guide"), NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement.checkVisibility()) continue;
    for (const match of node.data.matchAll(/[^\s\-/]+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      if (new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size > 1) words.push(match[0]);
    }
  }
  return words;
}

const storageKeys = () => [...Object.keys(localStorage), ...Object.keys(sessionStorage)];
const browser = await chromium.launch();
const results = [];
if (args.capture) await mkdir(args.out, { recursive: true });
for (const variant of variants) {
  const context = await browser.newContext({ viewport: { width: variant.width, height: variant.height }, colorScheme: variant.colorScheme, locale: "pt-BR", reducedMotion: "reduce", hasTouch: variant.width < 768 });
  const page = await context.newPage();
  // Texto a 200% como o usuário configura: tamanho de fonte padrão do navegador (CDP), não um estilo injetado, que perde
  // para as regras de :root do styles.css. A fonte computada da raiz é registrada e conferida.
  if (variant.text) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * variant.text), fixed: Math.round(13 * variant.text) } });
  }
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.waitForSelector("body[data-ready]");
  const rootFont = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const result = { variante: variant.name, fonteRaiz: rootFont, modulos: await page.evaluate(() => document.body.dataset.modules), errosDePagina: errors };
  const before = await page.evaluate(storageKeys);
  if (args.capture) await page.screenshot({ path: path.join(args.out, `${variant.name}-inicio.jpg`), quality: 80, type: "jpeg" });
  await page.evaluate(() => document.querySelectorAll("details").forEach((details) => { details.open = true; }));

  // Quiz de resposta única: escolher A e depois B deixa só B; nada de explicação antes de confirmar.
  const single = page.locator('[data-guide-quiz$="responsabilidade-ec2"]');
  const multiple = page.locator('[data-guide-quiz$="imagens-e-fila"]');
  const quiz = {};
  if (await single.count()) {
    await single.locator('input[value="A"]').check();
    await single.locator('input[value="B"]').check();
    quiz.unica = await single.locator("input:checked").evaluateAll((inputs) => inputs.map((input) => input.value));
    quiz.feedbackAntes = await page.locator("[data-feedback]:visible").count();
    await single.getByRole("button", { name: "Confirmar" }).click();
    quiz.feedbackDepois = await single.locator("[data-feedback]:visible").count();
    quiz.focoNoRecomecar = await single.getByRole("button", { name: "Recomeçar" }).evaluate((button) => document.activeElement === button);
  }
  if (await multiple.count()) {
    // D sozinha é incompleta; D e A valem o mesmo que A e D.
    await multiple.locator('input[value="D"]').check();
    await multiple.getByRole("button", { name: "Confirmar" }).click();
    quiz.incompleta = await multiple.locator(".cert-guide-quiz-result").textContent();
    quiz.incompletaSemRevelar = await multiple.locator("[data-feedback]:visible").count() === 0;
    await multiple.locator('input[value="A"]').check();
    await multiple.getByRole("button", { name: "Confirmar" }).click();
    quiz.daOrdem = await multiple.locator(".cert-guide-quiz-result").textContent();
    // Recomeçar só o segundo não mexe no primeiro.
    await multiple.getByRole("button", { name: "Recomeçar" }).click();
    quiz.segundoLimpo = await multiple.locator("input:checked").count() === 0 && await multiple.locator("[data-feedback]:visible").count() === 0;
    quiz.primeiroPreservado = await single.count() ? await single.locator("[data-feedback]:visible").count() === 4 : null;
  }
  result.quiz = quiz;

  // Checklist: marcar por Espaço, contagem anunciada, níveis visíveis e nada gravado (recarregar recomeça).
  const checklist = page.locator("[data-guide-checklist]").first();
  if (await checklist.count()) {
    const box = checklist.locator('input[type="checkbox"]').first();
    await box.focus();
    await page.keyboard.press("Space");
    result.checklist = {
      marcado: await box.isChecked(),
      contagem: await checklist.locator(".cert-guide-checklist-count").textContent(),
      niveis: await checklist.locator(".cert-guide-level").evaluateAll((items) => [...new Set(items.map((item) => item.textContent))]),
    };
  }
  result.gravacao = (await page.evaluate(storageKeys)).filter((key) => !before.includes(key));
  result.rolagemHorizontal = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  // Em caso de rolagem, os elementos que passam da borda direita (para corrigir o layout, não para esconder conteúdo).
  result.foraDaTela = result.rolagemHorizontal ? await page.evaluate(() => [...document.querySelectorAll(".cert-guide *")]
    .filter((node) => node.getBoundingClientRect().right > innerWidth + 1 && node.checkVisibility())
    .filter((node) => ![...node.children].some((child) => child.getBoundingClientRect().right > innerWidth + 1))
    .slice(0, 12).map((node) => `${node.tagName.toLowerCase()}.${[...node.classList].join(".")} ${Math.round(node.getBoundingClientRect().right)}px "${node.textContent.trim().slice(0, 30)}"`)) : [];
  result.palavrasPartidas = await page.evaluate(splitWords);
  result.alvosPequenos = await page.locator(".cert-guide :is(a, button, summary, label)").evaluateAll((items) => items
    .filter((item) => item.checkVisibility()).map((item) => [item.textContent.trim().slice(0, 30), Math.round(item.getBoundingClientRect().height)])
    .filter(([, height]) => height < 44));
  if (args.capture) await page.screenshot({ path: path.join(args.out, `${variant.name}-completo.jpg`), fullPage: true, quality: 70, type: "jpeg" });
  await page.reload();
  await page.waitForSelector("body[data-ready]");
  result.checklistAposRecarga = await page.locator('[data-guide-checklist] input:checked').count();
  results.push(result);
  await context.close();
}
await browser.close();
server.close();

const problems = results.flatMap((result) => [
  ...(result.fonteRaiz !== 16 * (variants.find(({ name }) => name === result.variante).text ?? 1) ? [`${result.variante}: fonte da raiz ${result.fonteRaiz} px`] : []),
  ...result.errosDePagina.map((error) => `${result.variante}: erro ${error}`),
  ...(result.rolagemHorizontal ? [`${result.variante}: rolagem horizontal ${result.rolagemHorizontal} (${result.foraDaTela.join("; ")})`] : []),
  ...result.palavrasPartidas.map((word) => `${result.variante}: palavra partida ${word}`),
  ...result.alvosPequenos.map(([label, height]) => `${result.variante}: alvo de ${height} px (${label})`),
  ...result.gravacao.map((key) => `${result.variante}: gravou ${key}`),
  ...(result.checklistAposRecarga ? [`${result.variante}: checklist marcado após recarga`] : []),
  ...(result.quiz.feedbackAntes ? [`${result.variante}: explicação antes de confirmar`] : []),
  ...(result.quiz.incompletaSemRevelar === false ? [`${result.variante}: seleção incompleta revelou a resposta`] : []),
  ...(result.quiz.unica && result.quiz.unica.join() !== "B" ? [`${result.variante}: resposta única manteve ${result.quiz.unica}`] : []),
]);
if (args.capture) await writeFile(path.join(args.out, "medicoes.json"), JSON.stringify(results, null, 2) + "\n");
console.log(JSON.stringify(results.map(({ variante, quiz, checklist }) => ({ variante, quiz, checklist })), null, 1));
console.log(problems.length ? `PROBLEMAS (${problems.length}):\n${problems.join("\n")}` : `OK: ${results.length} variantes sem problemas.`);
process.exitCode = problems.length ? 1 : 0;
