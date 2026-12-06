// Testes de navegador (Playwright/Chromium) das animações interativas AWS na Biblioteca.
// Verifica carregamento sob demanda, ausência de autoplay, foco e retorno de foco, teclado,
// movimento reduzido, encerramento de timers, temas Claro/Escuro/Sistema, zero persistência
// e responsividade (Desktop, 768, 430, 390, 360, 320, texto a 200% e zoom a 400%).

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const root = fileURLToPath(new URL("../frontend/dist", import.meta.url));
const prefix = "/releases/interactive-v1/";
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".woff2": "font/woff2",
};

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

let browser;
let origin;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function openPage(t, { width = 1440, height = 900, colorScheme = "light", reducedMotion = "no-preference", fontScale = 1 } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    reducedMotion,
    locale: "pt-BR",
  });
  const page = await context.newPage();
  const errors = [];
  const requestedPaths = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedPaths.push(new URL(req.url()).pathname));
  await context.route("**/*", (route) => (new URL(route.request().url()).origin === origin ? route.fallback() : route.abort()));

  if (fontScale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * fontScale), fixed: Math.round(13 * fontScale) } });
  }

  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return { page, requestedPaths };
}

const libraryUrl = (route) => `${origin}${prefix}?${new URLSearchParams({ demo: "1", biblioteca: route })}`;
const fitsViewport = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test("carregamento sob demanda: abrir Biblioteca e ficha exibe prévia compacta sem baixar motor nem iniciar animação, preservando diagrama estático", async (t) => {
  const { page, requestedPaths } = await openPage(t);
  await page.goto(libraryUrl("clf-c02"));
  await page.locator("h1").first().waitFor();
  assert.equal(requestedPaths.some((p) => p.includes("aws-animations-machine.js") || p.includes("/animations/")), false);

  await page.goto(libraryUrl("clf-c02/ec2"));
  await page.locator("h1", { hasText: "Amazon EC2" }).waitFor();
  await page.locator("[data-aws-diagram-service='ec2'] .aws-diagram").waitFor();

  // Menu principal não ganha opção permanente nova; seção compacta existe junto ao diagrama estático.
  assert.equal(await page.locator(".sidebar nav").getByText(/Animações/i).count(), 0);
  const section = page.getByRole("region", { name: "Explore como funciona" });
  await section.waitFor();
  assert.equal(await page.locator("[data-aws-anim-workbench]").count(), 0);
  assert.equal(requestedPaths.some((p) => p.includes("/animations/")), false);

  // Clicar carrega apenas a experiência solicitada, pausada por padrão, e move o foco ao título da bancada.
  const openElb = section.locator('[data-aws-anim-open="elastic-load-balancing"]');
  await openElb.click();
  const workbench = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
  await workbench.waitFor();
  assert.equal(requestedPaths.some((p) => p.endsWith("/animations/elastic-load-balancing.js")), true);
  assert.equal(requestedPaths.some((p) => p.endsWith("/animations/vpc-nat-gateway.js")), false);
  assert.equal(await workbench.getByRole("button", { name: "Reproduzir" }).getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "aws-anim-heading-elastic-load-balancing");

  // Fechar encerra e devolve o foco ao botão que abriu a demonstração.
  await workbench.getByRole("button", { name: /Fechar demonstração/ }).click();
  await section.locator('[data-aws-anim-open="elastic-load-balancing"]').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-aws-anim-open")), "elastic-load-balancing");
});

test("interação por teclado, controles de cenário, visualização estática, zero persistência e limpeza de timers ao navegar", async (t) => {
  const { page } = await openPage(t);
  await page.goto(libraryUrl("clf-c02/auto-scaling"));
  await page.locator('[data-aws-anim-open="ec2-auto-scaling"]').click();
  const wb = page.locator('[data-aws-anim-workbench="ec2-auto-scaling"]');
  await wb.waitFor();

  // Teclado ArrowRight / ArrowLeft navega entre etapas e atualiza anúncio assistivo
  await page.keyboard.press("ArrowRight");
  await wb.locator(".aws-anim-step-counter", { hasText: /Etapa 2 de 8/ }).waitFor();
  assert.match(await wb.locator("[data-anim-live]").textContent(), /Etapa 2 de 8/);
  await page.keyboard.press("ArrowLeft");
  await wb.locator(".aws-anim-step-counter", { hasText: /Etapa 1 de 8/ }).waitFor();

  // Validação interativa de capacidade inválida no navegador
  await wb.getByRole("button", { name: "Diminuir Desejada" }).click();
  await wb.getByRole("alert").waitFor();
  assert.match(await wb.getByRole("alert").textContent(), /abaixo da capacidade mínima/);

  // Visualização estática equivalente
  await wb.getByRole("button", { name: "Visualização estática" }).click();
  await wb.locator("[data-anim-static-equivalent]").waitFor();
  await wb.getByRole("button", { name: "Voltar à demonstração interativa" }).click();

  // Iniciar reprodução e mudar de página encerra todos os timers e não grava telemetria nem storage
  await wb.getByRole("button", { name: "Reproduzir" }).click();
  assert.equal(await page.evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount()), 1);

  await page.goto(libraryUrl("clf-c02/route-53"));
  await page.locator("h1", { hasText: "Amazon Route 53" }).waitFor();
  assert.equal(await page.evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount()), 0);
  assert.equal(
    await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].some((k) => /anim/i.test(k))),
    false,
  );

  // Route 53 alterna entre Resolução DNS e Failover e fecha com Escape devolvendo foco
  await page.locator('[data-aws-anim-open="route-53-dns-failover"]').click();
  const r53 = page.locator('[data-aws-anim-workbench="route-53-dns-failover"]');
  await r53.waitFor();
  await r53.getByRole("button", { name: "2. Failover baseado em DNS" }).click();
  await r53.getByRole("button", { name: "Simular falha do primário" }).click();
  await r53.getByText(/Failover DNS ativado/).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-aws-anim-open")), "route-53-dns-failover");
});

test("movimento reduzido, temas Claro/Escuro/Sistema e variantes oficiais Dark nos ícones", async (t) => {
  const { page } = await openPage(t, { colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-nat-gateway"]').click();
  const wb = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await wb.waitFor();
  await wb.getByText(/Movimento reduzido ativo/).waitFor();

  // No tema escuro, o nó com ícone geral (internet / client) exibe a variante resources-dark oficial
  const darkIconVisible = await wb.locator('.aws-anim-node[data-node-id="ext-service"]').evaluate((node) => {
    const imgs = [...node.querySelectorAll("image")];
    const light = imgs.find((el) => el.getAttribute("href")?.includes("/resources/internet.svg"));
    const dark = imgs.find((el) => el.getAttribute("href")?.includes("/resources-dark/internet.svg"));
    return Boolean(light && dark && getComputedStyle(light).display === "none" && getComputedStyle(dark).display !== "none");
  });
  assert.equal(darkIconVisible, true);

  // Alternar aparência pelo rodapé (Claro, Escuro, Sistema) mantém integridade visual
  for (const label of ["Claro", "Sistema", "Escuro"]) {
    const btn = page.locator(".main-footer").getByRole("button", { name: label });
    if (await btn.count()) await btn.click();
    assert.ok(await fitsViewport(page));
  }
});

test("responsividade sem rolagem horizontal da página em Desktop, Tablet, 430, 390, 360, 320, texto a 200% e zoom a 400%", async (t) => {
  const viewports = [
    { width: 1440, height: 900, fontScale: 1, label: "desktop-1440" },
    { width: 768, height: 1024, fontScale: 1, label: "tablet-768" },
    { width: 430, height: 932, fontScale: 1, label: "mobile-430" },
    { width: 390, height: 844, fontScale: 1, label: "mobile-390" },
    { width: 360, height: 800, fontScale: 1, label: "mobile-360" },
    { width: 320, height: 800, fontScale: 1, label: "mobile-320" },
    { width: 320, height: 800, fontScale: 2, label: "320-texto-200" },
  ];

  const routesAndDemos = [
    ["clf-c02/ec2", "elastic-load-balancing"],
    ["clf-c02/auto-scaling", "ec2-auto-scaling"],
    ["clf-c02/route-53", "route-53-dns-failover"],
    ["clf-c02/vpc", "vpc-internet-gateway"],
    ["clf-c02/vpc", "vpc-nat-gateway"],
    ["clf-c02/fundamentos/vpc-e-rotas", "vpc-internet-gateway"],
    ["clf-c02/comparador/nat-internet-gateway", "vpc-nat-gateway"],
  ];

  for (const vp of viewports) {
    const { page } = await openPage(t, { width: vp.width, height: vp.height, colorScheme: vp.fontScale === 2 ? "dark" : "light", fontScale: vp.fontScale });
    for (const [route, animId] of routesAndDemos) {
      await page.goto(libraryUrl(route));
      const trigger = page.locator(`[data-aws-anim-open="${animId}"]`);
      await trigger.waitFor();
      await trigger.click();
      await page.locator(`[data-aws-anim-workbench="${animId}"]`).waitFor();
      assert.equal(await fitsViewport(page), true, `${vp.label} em ${route} (${animId})`);
    }
  }

  // Zoom real de navegador a 400% conforme WCAG 1.4.10 Reflow (monitor 1280×1024 a 400% = 320×256 CSS px, DPR 4)
  const zoomContext = await browser.newContext({ viewport: { width: 320, height: 256 }, deviceScaleFactor: 4, locale: "pt-BR" });
  const zoomPage = await zoomContext.newPage();
  await zoomContext.route("**/*", (route) => (new URL(route.request().url()).origin === origin ? route.fallback() : route.abort()));
  await zoomPage.goto(libraryUrl("clf-c02/vpc"));
  await zoomPage.locator('[data-aws-anim-open="vpc-internet-gateway"]').click();
  await zoomPage.locator('[data-aws-anim-workbench="vpc-internet-gateway"]').waitFor();
  assert.equal(await fitsViewport(zoomPage), true, "zoom a 400% (WCAG 1.4.10)");
  await zoomContext.close();
});
