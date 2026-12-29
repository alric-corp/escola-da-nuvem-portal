// #237 (O8, fatia 3): capturas e medidas das práticas de classes do S3 e de estratégias de migração, antes e depois,
// com o mesmo roteiro e sessão sintética.
// Uso, na raiz do repositório: node docs/evidence/o8-s3-migracao-237/medir.mjs <frontend/dist> <antes|depois>
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../../../frontend/practice-content.js";
import { freshPractice, practiceKey, startPractice } from "../../../frontend/practice.js";

const [dist, label] = process.argv.slice(2);
if (!dist || !["antes", "depois"].includes(label)) throw new Error("Uso: medir.mjs <frontend/dist> <antes|depois>");
const root = path.resolve(dist);
const out = path.dirname(new URL(import.meta.url).pathname);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const prefix = "/releases/o8-evidencia/";
const learner = { userId: "aluna-o8", email: "estudante-o8@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!url.pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch();

const exam = practiceExamById("clf-c02-easy-01-v1");
function activeExam() {
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam", questionIds: [1] }, Date.now() - 60_000, () => .5);
  return { [practiceKey(learner.email, exam.id)]: model };
}

async function open({ width, zoom = 1, scheme = "light", records = {} }) {
  // Com texto a 200%, a seção inteira precisa caber na janela desde o início: se o Playwright redimensiona a janela para
  // capturar o elemento, a fonte ampliada se perde e o recorte sai em branco.
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height: zoom > 1 ? 11_000 : 900 }, colorScheme: scheme, reducedMotion: "reduce" });
  const page = await context.newPage();
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript((records) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "o8", expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, records);
  await context.route("**/*", (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== origin) return intercept.abort();
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    if (target.pathname.startsWith("/api/")) return intercept.fulfill({ status: 404, json: { message: "Rota ausente na evidência" } });
    return intercept.continue();
  });
  return { context, page };
}

const views = {
  "1440-claro": { width: 1440 }, "390-claro": { width: 390 }, "320-200-escuro": { width: 320, zoom: 2, scheme: "dark" },
};
const measure = (page) => page.locator('section[aria-labelledby="aws-library-foundation-practice"]').evaluate((section) => ({
  alturaDaPratica: Math.round(section.getBoundingClientRect().height),
  rolagemHorizontal: document.documentElement.scrollWidth > innerWidth + 1,
  resumosAVista: [...section.querySelectorAll("summary")].filter((node) => node.checkVisibility()).map((node) => node.textContent.trim()),
  menorAlturaDeResumo: Math.round(Math.min(Infinity, ...[...section.querySelectorAll("summary")].filter((node) => node.checkVisibility())
    .map((node) => node.getBoundingClientRect().height))) || null,
  blocosDaGuarda: section.querySelectorAll("[data-challenge-hints]").length,
  blocosDaGuardaOcultos: section.querySelectorAll("[data-challenge-hints][hidden]").length,
  botoesAVista: [...section.querySelectorAll("button")].filter((node) => node.checkVisibility()).length,
}));

const results = {};
for (const [short, topicId] of [["s3", "classes-do-s3"], ["7rs", "estrategias-de-migracao"]]) {
  const url = origin + prefix + "?" + new URLSearchParams({ biblioteca: "clf-c02/fundamentos/" + topicId });
  const shot = async (name, options, prepare) => {
    const { context, page } = await open(options);
    await page.goto(url);
    const section = page.locator('section[aria-labelledby="aws-library-foundation-practice"]');
    await section.locator(".aws-decision").last().waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);
    if (prepare) await prepare(page, section);
    results[`${short}-${name}`] = await measure(page);
    // Barras fixas do app (topo no celular e navegação inferior) ficariam por cima do recorte da seção.
    await page.addStyleTag({ content: "*{position:static!important}.sr-only{position:absolute!important}" });
    await section.screenshot({ path: path.join(out, `${label}-${short}-${name}.jpg`), type: "jpeg", quality: 62 });
    const rootSize = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    if (rootSize !== `${16 * (options.zoom ?? 1)}px`) throw new Error(`${short}-${name}: fonte ${rootSize} depois da captura`);
    await context.close();
  };
  for (const [name, options] of Object.entries(views)) await shot(name, options);
  await shot("exame-ativo-1440-claro", { width: 1440, records: activeExam() });
  if (label !== "depois") continue;
  await shot("caso-aberto-1440-claro", { width: 1440 }, async (page, section) => {
    await section.getByText("Ver um caso resolvido", { exact: true }).click();
  });
  await shot("pistas-e-retorno-390-escuro", { width: 390, scheme: "dark" }, async (page, section) => {
    const first = section.locator(".aws-decision").first();
    await first.getByText("Pista 1 de 2", { exact: true }).click();
    await first.getByText("Pista 2 de 2", { exact: true }).click();
    await first.locator("input[type=radio]").first().check();
    await first.getByRole("button", { name: "Verificar resposta" }).click();
  });
}

const file = path.join(out, "medicoes.json");
const previous = await readFile(file, "utf8").then(JSON.parse, () => ({}));
await writeFile(file, JSON.stringify({ ...previous, [label]: results }, null, 1) + "\n");
await browser.close();
await new Promise((resolve) => server.close(resolve));
console.log(label, Object.keys(results).length, "capturas");
