// V1.1 P2-199-1 (#186): mede e captura as 15 combinações (5 modelos x 3 perfis) antes e depois da correção.
// Uso, na raiz do repositório: node docs/evidence/v1-1-p2-199-1/medir.mjs frontend/dist <antes|depois>
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const [distArg, phase] = process.argv.slice(2);
if (!distArg || !["antes", "depois"].includes(phase)) {
  console.error("Uso: node docs/evidence/v1-1-p2-199-1/medir.mjs <dist> <antes|depois>");
  process.exit(1);
}

const root = path.resolve(distArg);
const outDir = path.dirname(new URL(import.meta.url).pathname);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");

const prefix = "/releases/v11-evidencia/";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const rel = url.pathname.slice(prefix.length) || "index.html";
  const file = path.resolve(root, rel);
  if (!url.pathname.startsWith(prefix) || (!file.startsWith(root + path.sep) && file !== path.join(root, "index.html"))) {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch {
    res.writeHead(404).end();
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const releaseBase = `http://127.0.0.1:${server.address().port}${prefix}`;

const MODELS = [
  { id: "elastic-load-balancing", route: "clf-c02/ec2" },
  { id: "ec2-auto-scaling", route: "clf-c02/auto-scaling" },
  { id: "route-53-dns-failover", route: "clf-c02/route-53" },
  { id: "vpc-internet-gateway", route: "clf-c02/vpc" },
  { id: "vpc-nat-gateway", route: "clf-c02/vpc" },
];

const VIEWPORTS = [
  { label: "1440-claro", width: 1440, height: 900, scheme: "light", fontScale: 1, hasTouch: false },
  { label: "390-200-escuro", width: 390, height: 844, scheme: "dark", fontScale: 2, hasTouch: true },
  { label: "320-200-claro", width: 320, height: 800, scheme: "light", fontScale: 2, hasTouch: true },
];

const shots = new Set([
  "1440-claro/elastic-load-balancing",
  "390-200-escuro/vpc-nat-gateway",
  "320-200-claro/ec2-auto-scaling",
]);

const browser = await chromium.launch({ headless: true });
const existingPath = path.join(outDir, "medicoes.json");
const doc = existsSync(existingPath) ? JSON.parse(await readFile(existingPath, "utf8")) : {};
const records = [];
let staticCheck = null;

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: vp.scheme,
      hasTouch: vp.hasTouch,
      isMobile: vp.hasTouch,
      locale: "pt-BR",
    });
    const page = await context.newPage();
    if (vp.fontScale !== 1) {
      const cdp = await context.newCDPSession(page);
      await cdp.send("Page.enable");
      await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * vp.fontScale), fixed: Math.round(13 * vp.fontScale) } });
    }

    for (const { id, route } of MODELS) {
      await page.goto(`${releaseBase}?demo=1&biblioteca=${encodeURIComponent(route)}`);
      const opener = page.locator(`[data-aws-anim-open="${id}"]`);
      await opener.waitFor();
      await opener.press("Enter");
      const wb = page.locator(`[data-aws-anim-workbench="${id}"]`);
      await wb.locator("[data-anim-prediction] fieldset").waitFor();
      await page.evaluate(() => document.fonts.ready);

      await wb.locator('[data-anim-prediction] input[type="radio"]').first().check();
      await wb.locator("[data-prediction-test]").press("Enter");
      await wb.locator("[data-prediction-result]").waitFor();

      const afterTest = await wb.evaluate((node) => {
        const box = (sel) => {
          const el = node.querySelector(sel);
          if (!el || el.hidden) return null;
          const r = el.getBoundingClientRect();
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) };
        };
        const svg = node.querySelector(".aws-anim-svg-scroll");
        const sr = svg.getBoundingClientRect();
        const vis = Math.max(0, Math.min(window.innerHeight, sr.bottom) - Math.max(0, sr.top));
        const header = node.querySelector(".aws-anim-header").getBoundingClientRect();
        const active = document.activeElement;
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          activeTag: active?.tagName || null,
          activeText: active?.textContent?.trim()?.slice(0, 60) || null,
          introHeight: box("[data-anim-introduction]")?.height ?? 0,
          offsetHeaderToSvg: Math.round(sr.top - header.bottom),
          svgTop: Math.round(sr.top),
          svgHeight: Math.round(sr.height),
          svgPercentInViewport: sr.height ? Math.round((vis / sr.height) * 100) : 0,
          hasObserveButton: !!node.querySelector("[data-prediction-observe]"),
        };
      });

      const shotKey = `${vp.label}/${id}`;
      if (shots.has(shotKey)) {
        await page.screenshot({ path: path.join(outDir, `${phase}-${vp.label}-${id}.jpg`), type: "jpeg", quality: 82 });
      }

      let afterObserve = null;
      const observeBtn = wb.locator("[data-prediction-observe]");
      if (await observeBtn.count()) {
        const btnBox = await observeBtn.boundingBox();
        if (vp.hasTouch) await observeBtn.tap();
        else await observeBtn.press("Enter");
        afterObserve = await wb.evaluate((node, btnHeight) => {
          const svg = node.querySelector(".aws-anim-svg-scroll");
          const sr = svg.getBoundingClientRect();
          const vis = Math.max(0, Math.min(window.innerHeight, sr.bottom) - Math.max(0, sr.top));
          const style = getComputedStyle(svg);
          return {
            observeButtonHeight: btnHeight,
            focusedSvg: document.activeElement === svg,
            svgTop: Math.round(sr.top),
            svgBottom: Math.round(sr.bottom),
            svgPercentInViewport: sr.height ? Math.round((vis / sr.height) * 100) : 0,
            scrollFits: document.documentElement.scrollWidth <= window.innerWidth,
            outline: `${style.outlineWidth} ${style.outlineStyle}`,
          };
        }, Math.round(btnBox.height));
        if (shots.has(shotKey)) {
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.label}-${id}-observacao.jpg`), type: "jpeg", quality: 82 });
        }
      }

      records.push({ viewport: vp.label, model: id, afterTest, afterObserve });
    }
    await context.close();
  }

  if (phase === "depois") {
    const context = await browser.newContext({
      viewport: { width: 320, height: 800 },
      colorScheme: "dark",
      reducedMotion: "reduce",
      hasTouch: true,
      isMobile: true,
      locale: "pt-BR",
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
    await page.goto(`${releaseBase}?demo=1&biblioteca=${encodeURIComponent("clf-c02/ec2")}`);
    await page.locator('[data-aws-anim-open="elastic-load-balancing"]').tap();
    const wb = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
    await wb.locator('[data-anim-prediction] input[type="radio"]').first().tap();
    await wb.locator("[data-prediction-test]").tap();
    const observeBtn = wb.locator("[data-prediction-observe]");
    const labelInteractive = await observeBtn.innerText();
    await wb.locator('[data-anim-cmd="toggle-static"]').tap();
    const labelStatic = await observeBtn.innerText();
    await observeBtn.tap();
    const staticFocus = await wb.evaluate(() => {
      const title = document.querySelector(".aws-anim-static-title");
      const intro = document.querySelector(".aws-anim-static-intro");
      return {
        focusedStaticTitle: document.activeElement === title,
        title: title.textContent.trim(),
        introFollowsTitle: title.nextElementSibling === intro,
        top: Math.round(title.getBoundingClientRect().top),
        introTop: Math.round(intro.getBoundingClientRect().top),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });
    await page.screenshot({ path: path.join(outDir, "depois-320-200-escuro-estatico.jpg"), type: "jpeg", quality: 82 });
    staticCheck = { labelInteractive, labelStatic, staticFocus };
    await context.close();
  }

  doc[phase] = { combinations: records.length, records, ...(staticCheck ? { staticCheck } : {}) };
  await writeFile(existingPath, JSON.stringify(doc, null, 2) + "\n", "utf8");
  console.log(`EVIDENCE_${phase.toUpperCase()}_OK`, records.length);
} finally {
  await browser.close();
  server.close();
}
