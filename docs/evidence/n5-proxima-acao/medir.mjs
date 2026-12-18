// N5 (#65): capturas e medidas de «O que estudar hoje» antes e depois, com o mesmo roteiro e dados sintéticos.
// Uso, na raiz do repositório: node docs/evidence/n5-proxima-acao/medir.mjs <frontend/dist> <antes|depois>
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../../../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../../../frontend/practice.js";

const [dist, label] = process.argv.slice(2);
const root = path.resolve(dist);
const out = path.dirname(new URL(import.meta.url).pathname);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const prefix = "/releases/n5-evidencia/";
const learner = { userId: "aluna-n5", email: "estudante-n5@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!url.pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return response.writeHead(404).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;

const exam = practiceExamById("clf-c02-easy-01-v1");
const wrongOf = (id) => { const q = exam.questions.find((item) => item.id === id); return q.options.find(({ id: o }) => !q.correct.includes(o)).id; };
function seed(activeExam) {
  const now = Date.now(), model = freshPractice(exam.id);
  startPractice(model, { mode: "study", questionIds: [12], shuffle: false }, now - 30 * 3_600_000 - 60_000);
  model.current.answers[12] = [wrongOf(12)];
  finishPractice(model, now - 30 * 3_600_000);
  if (activeExam) startPractice(model, { mode: "exam", questionIds: [1] }, now - 60_000, () => .5);
  return { [practiceKey(learner.email, exam.id)]: model };
}

const browser = await chromium.launch();
const results = {};
for (const [name, { width, zoom = 1, scheme = "light", activeExam = false }] of Object.entries({
  "1440-claro": { width: 1440 }, "390-claro": { width: 390 }, "320-200-escuro": { width: 320, zoom: 2, scheme: "dark" },
  "exame-ativo-1440": { width: 1440, activeExam: true },
})) {
  // Altura folgada: a fila inteira cabe na janela e a captura não depende de rolagem nem da barra inferior fixa.
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height: zoom > 1 ? 4000 : 1400 }, colorScheme: scheme });
  const page = await context.newPage();
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript((records) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "n5", expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, seed(activeExam));
  await context.route("**/*", (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== origin) return intercept.abort();
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.continue();
  });
  await page.goto(origin + prefix + "?jornada=clf-c02");
  const plan = page.getByRole("region", { name: "O que estudar hoje" });
  await plan.waitFor();
  await page.waitForTimeout(1500); // índice de temas e módulos tardios
  results[name] = await plan.evaluate((section) => {
    const visible = (node) => node.checkVisibility();
    return {
      primaryButtons: [...section.querySelectorAll(".button.primary")].filter(visible).length,
      visibleLinks: [...section.querySelectorAll("a")].filter(visible).map((link) => link.textContent.trim()),
      height: Math.round(section.getBoundingClientRect().height),
      horizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
      overflowing: [...document.querySelectorAll("body *")].filter((node) => node.checkVisibility() &&
        node.getBoundingClientRect().right > innerWidth + 1).slice(0, 5)
        .map((node) => `${node.tagName.toLowerCase()}.${node.className} «${node.textContent.trim().slice(0, 40)}» (direita ${Math.round(node.getBoundingClientRect().right)} px)`),
    };
  });
  await plan.screenshot({ path: path.join(out, `${label}-${name}.png`) });
  await context.close();
}
await browser.close();
server.close();
const file = path.join(out, "medicoes.json");
let all = {};
try { all = JSON.parse(await readFile(file, "utf8")); } catch {}
all[label] = results;
await writeFile(file, JSON.stringify(all, null, 2) + "\n");
console.log(JSON.stringify(results, null, 1));
