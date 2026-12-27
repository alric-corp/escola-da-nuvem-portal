// Execute from the repository root after npm run build, holding browser-heavy.
import { createServer } from "node:http";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { challengePath } from "../../../frontend/aws-challenges-navigation.js";
import { challengeDefinitions } from "../../../frontend/data/aws-challenges/registry.js";
import { challengeSolutions } from "../../../frontend/data/aws-challenges/contract.js";
import { brokenWords } from "../../../tests/fixtures/aws-challenges/broken-words.mjs";
import { reviewDateLayout, v3ChallengeIds } from "../../../tests/fixtures/aws-challenges/review-date.mjs";

const [profile, out] = process.argv.slice(2);
if (!["verdana-320-texto200", "reflow-320-dpr4", "zoom-nativo-400"].includes(profile) || !out) {
  throw new Error("Informe o perfil e o diretório de saída.");
}
const native = profile === "zoom-nativo-400";
const verdana = profile === "verdana-320-texto200";
const build = path.resolve("frontend/dist");
const type = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const file = path.resolve(build, `.${pathname === "/" ? "/index.html" : pathname}`);
  try {
    if (!file.startsWith(build + path.sep)) return res.writeHead(403).end();
    const body = await readFile(file);
    res.writeHead(200, { "content-type": type[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const scratch = await mkdtemp(path.join(tmpdir(), "edn-challenges-reflow-"));
let browser, context;

try {
  await mkdir(out, { recursive: true });
  let worker;
  if (native) {
    const extension = path.join(scratch, "extension");
    await mkdir(extension);
    await writeFile(path.join(extension, "manifest.json"), JSON.stringify({
      manifest_version: 3, name: "Teste de zoom de página", version: "1.0", permissions: ["tabs"],
      background: { service_worker: "background.js" },
    }));
    await writeFile(path.join(extension, "background.js"), "chrome.runtime.onInstalled.addListener(() => {});\n");
    context = await chromium.launchPersistentContext(path.join(scratch, "profile"), {
      channel: "chromium", headless: true, viewport: null, colorScheme: "light", locale: "pt-BR",
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, "--window-size=1280,1024"],
    });
    worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker", { timeout: 7000 });
  } else {
    browser = await chromium.launch();
    context = await browser.newContext({ viewport: { width: 320, height: verdana ? 844 : 256 },
      deviceScaleFactor: verdana ? 1 : 4, colorScheme: verdana ? "dark" : "light", locale: "pt-BR" });
  }
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const page = context.pages()[0] ?? await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (verdana) {
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
  }
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const first = () => page.evaluate(() => ({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio,
    root: getComputedStyle(document.documentElement).fontSize }));
  let zoom;
  const measurements = [];
  for (const id of v3ChallengeIds) {
    const def = challengeDefinitions.get(id);
    await page.goto(`${origin}/?` + new URLSearchParams({ demo: "1", biblioteca: challengePath(id) }));
    await page.getByRole("heading", { name: def.title, exact: true }).waitFor();
    const root = page.locator("[data-challenge-root]");
    let zoomFactor;
    if (native) {
      const before = await first();
      const factor = await worker.evaluate(async (url) => {
        const tab = (await chrome.tabs.query({})).find((entry) => entry.url === url);
        await chrome.tabs.setZoomSettings(tab.id, { mode: "automatic", scope: "per-tab" });
        await chrome.tabs.setZoom(tab.id, 4);
        return chrome.tabs.getZoom(tab.id);
      }, page.url());
      await page.waitForFunction(() => innerWidth === 320);
      zoom ??= { factor, before, after: await first() };
      if (Math.abs(factor - 4) > 1e-6 || zoom.before.width !== 1280) throw new Error(JSON.stringify(zoom));
      zoomFactor = factor;
    }
    if (verdana) await page.addStyleTag({ content: ":root { --font-ui: Verdana, sans-serif; }" });
    await page.evaluate(() => document.fonts.ready);
    const phases = [];
    const inspect = async (phase) => {
      const geometry = await root.evaluate((element) => ({
        viewport: document.documentElement.clientWidth,
        page: document.documentElement.scrollWidth,
        local: [...element.querySelectorAll(".aws-challenge-facts")].filter((node) => node.getClientRects().length)
          .map((node) => ({ client: node.clientWidth, scroll: node.scrollWidth })),
      }));
      phases.push({ phase, ...geometry, fragments: await root.evaluate(brokenWords) });
    };
    await inspect("enunciado");
    for (const summary of await root.locator("details:has(.aws-challenge-facts):not([open]) > summary").all()) await summary.click();
    await root.getByText("Responder por lista", { exact: true }).click();
    await inspect("lista-e-quadros");
    for (const [slot, [option]] of Object.entries(challengeSolutions(def))) {
      await root.locator(`[data-challenge-list="${slot}"]`).selectOption(option);
    }
    await root.getByRole("button", { name: "Validar solução", exact: true }).click();
    await root.getByRole("heading", { name: "A solução atende a todos os requisitos" }).waitFor();
    const references = root.locator(".aws-challenge-review-references");
    const summary = references.locator("summary");
    await summary.scrollIntoViewIfNeeded();
    const date = await summary.evaluate(reviewDateLayout);
    await inspect("retorno");
    let fonts;
    if (verdana) {
      const { root: documentNode } = await cdp.send("DOM.getDocument");
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: documentNode.nodeId, selector: ".aws-challenge-review-date" });
      ({ fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId }));
    }
    measurements.push({ id, dimensions: await first(), date, fonts, zoomFactor, phases });
    if (verdana) {
      await references.screenshot({ path: path.join(out, `${profile}-${id}.jpg`), type: "jpeg", quality: 90 });
    }
    if (native && id === "clf-grande-migracao-aws") {
      await summary.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90 });
      await writeFile(path.join(out, `${profile}-${id}.jpg`), Buffer.from(data, "base64"));
    }
  }
  await writeFile(path.join(out, `${profile}.json`), `${JSON.stringify({ profile, zoom, measurements, errors }, null, 2)}\n`);
  if (errors.length || measurements.some(({ dimensions, date, fonts, phases }) =>
    dimensions.width !== 320 || date.rects !== 1 || !date.fits || !date.fitsSummary || !date.fitsPanel || !date.datetime ||
    (verdana && (dimensions.root !== "32px" || !fonts.some(({ familyName }) => familyName === "Verdana"))) ||
    phases.some(({ viewport, page, fragments }) => page > viewport + 1 || fragments.length > 0))) process.exitCode = 1;
} finally {
  await context?.close();
  await browser?.close();
  server.closeAllConnections();
  server.close();
  await rm(scratch, { recursive: true, force: true });
}
