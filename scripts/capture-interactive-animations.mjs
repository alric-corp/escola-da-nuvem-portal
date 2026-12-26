// Captura determinística de estados, evidências responsivas (desktop, mobile, 320 px · 200%),
// gravações das demonstrações em vídeo (.webm) e medição de impacto no carregamento da página.

import { createServer } from "node:http";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const distRoot = path.join(repoRoot, "frontend", "dist");
const outDir = path.join(repoRoot, "docs", "evidence", "aws-interactive-animations-v1");
const videoDir = path.join(outDir, "videos");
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

async function collectFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...(await collectFiles(full, base)));
    else {
      const info = await stat(full);
      results.push({ rel: path.relative(base, full), bytes: info.size });
    }
  }
  return results;
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return res.writeHead(404).end();
  const file = path.resolve(distRoot, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(distRoot + path.sep)) return res.writeHead(403).end();
  try {
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});

await mkdir(outDir, { recursive: true });
await mkdir(videoDir, { recursive: true });
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const libraryUrl = (route) => `${origin}${prefix}?${new URLSearchParams({ demo: "1", biblioteca: route })}`;

const browser = await chromium.launch({ headless: true });

async function withSession({ width = 1440, height = 920, colorScheme = "light", fontScale = 1, hasTouch = false, recordVideoName = null }, fn) {
  const tmpVideoDir = recordVideoName ? path.join(videoDir, `_tmp_${recordVideoName}`) : undefined;
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    hasTouch,
    locale: "pt-BR",
    ...(tmpVideoDir ? { recordVideo: { dir: tmpVideoDir, size: { width: 1280, height: 720 } } } : {}),
  });
  const page = await context.newPage();
  await context.route("**/*", (route) => (new URL(route.request().url()).origin === origin ? route.fallback() : route.abort()));
  if (fontScale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * fontScale), fixed: Math.round(13 * fontScale) } });
  }
  const result = await fn(page);
  const video = page.video();
  await context.close();
  if (video && recordVideoName) {
    const savedPath = await video.path();
    await rename(savedPath, path.join(videoDir, `${recordVideoName}.webm`));
    await rm(tmpVideoDir, { recursive: true, force: true });
  }
  return result;
}

async function shot(locatorOrPage, filename) {
  await locatorOrPage.screenshot({
    path: path.join(outDir, filename),
    type: "jpeg",
    quality: 86,
  });
}

// 1. Medição de carregamento inicial (sem abrir animação vs. abrindo animação sob demanda)
const loadMetrics = await withSession({ width: 1440, height: 920, colorScheme: "light" }, async (page) => {
  const responses = [];
  page.on("response", (res) => {
    const url = new URL(res.url());
    if (url.origin !== origin || !res.ok()) return;
    const asset = url.pathname.slice(prefix.length) || "index.html";
    responses.push({ asset, bytes: res.body().then((body) => body.length, () => 0) });
  });
  const size = async (entries) => (await Promise.all(entries.map(({ bytes }) => bytes))).reduce((sum, bytes) => sum + bytes, 0);
  await page.goto(libraryUrl("clf-c02/ec2"));
  await page.locator('[data-aws-anim-open="elastic-load-balancing"]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(page.getByRole("region", { name: "Explore como funciona" }), "00-previa-compacta-ec2-light.jpg");
  const initial = [...responses];
  const eagerAnimLoaded = initial.some(({ asset }) => asset === "aws-animations-machine.js" || asset.includes("/animations/"));

  await page.locator('[data-aws-anim-open="elastic-load-balancing"]').click();
  const wb = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
  await wb.waitFor();
  // Estados da Experiência 01 (ELB)
  await shot(wb, "01-elb-demanda-normal-desktop-light.jpg");
  const onDemand = responses.slice(initial.length);
  await wb.getByRole("button", { name: "Simular falha de EC2 B" }).click();
  await shot(wb, "02-elb-falha-destino-desktop-light.jpg");

  return {
    fichaInitialRequests: initial.length,
    fichaInitialBytes: await size(initial),
    animationEngineLoadedBeforeClick: eagerAnimLoaded,
    onDemandRequestsAdded: onDemand.length,
    onDemandBytesAdded: await size(onDemand),
    onDemandModels: onDemand.map(({ asset }) => asset).filter((asset) => asset.includes("/animations/")),
  };
});

// 2. Experiência 02 (EC2 Auto Scaling) — estados + gravação em vídeo
await withSession({ width: 1280, height: 860, colorScheme: "dark", recordVideoName: "demo-ec2-auto-scaling" }, async (page) => {
  await page.goto(libraryUrl("clf-c02/auto-scaling"));
  await page.locator('[data-aws-anim-open="ec2-auto-scaling"]').click();
  const wb = page.locator('[data-aws-anim-workbench="ec2-auto-scaling"]');
  await wb.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(wb, "03-asg-operacao-normal-desktop-dark.jpg");

  await wb.getByRole("button", { name: "Simular pico" }).click();
  await page.waitForTimeout(350);
  await shot(wb, "04-asg-provisionamento-desktop-dark.jpg");

  await wb.getByRole("button", { name: "Efetivar InService" }).click();
  await page.waitForTimeout(350);
  await shot(wb, "05-asg-scale-out-5-instancias-desktop-dark.jpg");

  await wb.getByRole("button", { name: "Reduzir demanda" }).click();
  await page.waitForTimeout(350);
  await shot(wb, "06-asg-scale-in-retirada-desktop-dark.jpg");
});

// 3. Experiência 03 (Route 53) — Resolução DNS com cache e Failover DNS + vídeo
await withSession({ width: 1280, height: 860, colorScheme: "light", recordVideoName: "demo-route-53-failover" }, async (page) => {
  await page.goto(libraryUrl("clf-c02/route-53"));
  await page.locator('[data-aws-anim-open="route-53-dns-failover"]').click();
  const wb = page.locator('[data-aws-anim-workbench="route-53-dns-failover"]');
  await wb.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await wb.locator('[data-anim-step="6"]').click();
  await page.waitForTimeout(300);
  await shot(wb, "07-route53-https-direto-desktop-light.jpg");

  await wb.getByRole("button", { name: "2. Failover baseado em DNS" }).click();
  await wb.getByRole("button", { name: "Simular falha do primário" }).click();
  await page.waitForTimeout(350);
  await shot(wb, "08-route53-failover-cache-desktop-light.jpg");
});

// 4. Experiências 04 e 05 (VPC + IGW e NAT Gateway) + vídeo
await withSession({ width: 1280, height: 880, colorScheme: "light", recordVideoName: "demo-vpc-nat-gateway" }, async (page) => {
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-internet-gateway"]').click();
  const igw = page.locator('[data-aws-anim-workbench="vpc-internet-gateway"]');
  await igw.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(igw, "09-vpc-isolada-sem-igw-desktop-light.jpg");
  await igw.locator('[data-anim-step="5"]').click();
  await shot(igw, "10-vpc-conectividade-publica-desktop-light.jpg");

  await page.locator('[data-aws-anim-open="vpc-nat-gateway"]').click();
  const nat = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await nat.waitFor();
  await nat.getByRole("button", { name: "Configurar NAT Gateway" }).click();
  await nat.getByRole("button", { name: "Configurar rota privada" }).click();
  await nat.getByRole("button", { name: "Enviar requisição de saída" }).click();
  await page.waitForTimeout(350);
  await shot(nat, "11-nat-traducao-elastic-ip-desktop-light.jpg");

  await nat.getByRole("button", { name: "Observar resposta" }).click();
  await shot(nat.locator(".aws-anim-stage-wrap"), "18-nat-retorno-enderecos-desktop-light.jpg");

  await nat.getByRole("button", { name: "Simular entrada não solicitada" }).click();
  await page.waitForTimeout(350);
  await shot(nat, "12-nat-entrada-nao-solicitada-bloqueada-desktop-light.jpg");

  await nat.getByRole("button", { name: "Visualização estática" }).click();
  await shot(nat, "13-nat-equivalente-estatico-desktop-light.jpg");
});

// 5. Mobile 390 px (Escuro) e 320 px com texto a 200% (Claro)
await withSession({ width: 390, height: 844, colorScheme: "dark" }, async (page) => {
  await page.goto(libraryUrl("clf-c02/ec2"));
  await page.locator('[data-aws-anim-open="elastic-load-balancing"]').click();
  const wb = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
  await wb.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, "14-elb-mobile-390-dark.jpg");
  await wb.locator(".aws-anim-svg-scroll").scrollIntoViewIfNeeded();
  await shot(page, "14b-elb-palco-mobile-390-dark.jpg");
});

await withSession({ width: 320, height: 800, colorScheme: "light", fontScale: 2 }, async (page) => {
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-internet-gateway"]').click();
  const wb = page.locator('[data-aws-anim-workbench="vpc-internet-gateway"]');
  await wb.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await shot(page, "15-vpc-320-texto200-light.jpg");

  await page.locator('[data-aws-anim-open="vpc-nat-gateway"]').click();
  const nat = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await nat.getByRole("button", { name: "Pular previsão" }).click();
  await nat.getByRole("button", { name: "Visualização estática" }).click();
  const firstState = nat.locator(".aws-anim-static-states > li").first();
  await firstState.scrollIntoViewIfNeeded();
  await shot(page, "16-nat-estatico-320-texto200-light.jpg");
});

await withSession({ width: 390, height: 844, colorScheme: "dark", hasTouch: true }, async (page) => {
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-internet-gateway"]').tap();
  const igw = page.locator('[data-aws-anim-workbench="vpc-internet-gateway"]');
  await igw.getByRole("button", { name: "Testar conectividade" }).tap();
  await shot(page, "17-vpc-resultado-mobile-390-dark.jpg");
});

const distFiles = await collectFiles(distRoot);
const newAnimFiles = distFiles.filter((f) => f.rel.includes("anim"));
const totalDistBytes = distFiles.reduce((sum, f) => sum + f.bytes, 0);
const newAnimBytes = newAnimFiles.reduce((sum, f) => sum + f.bytes, 0);

const summary = {
  generatedAt: new Date().toISOString(),
  baseSha: "8ed50fa99190de25a8a4bf7d77b02ace0465ee2b",
  distTotalFiles: distFiles.length,
  distTotalBytes: totalDistBytes,
  animationAssetFiles: newAnimFiles.length,
  animationAssetBytes: newAnimBytes,
  eagerBytesLoadedOnCatalogOrFichaOpen: {
    engineLoadedBeforeUserInteraction: loadMetrics.animationEngineLoadedBeforeClick,
  },
  ec2FichaMeasurement: loadMetrics,
};

await writeFile(path.join(outDir, "medicoes.json"), `${JSON.stringify(summary, null, 2)}\n`);

await browser.close();
await new Promise((resolve) => server.close(resolve));
console.log("Evidências geradas em:", outDir);
