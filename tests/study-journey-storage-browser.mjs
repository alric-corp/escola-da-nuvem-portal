import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { studyJourneyStorageKey } from "../frontend/study-journey-storage.js";
import { leaveLibrary } from "./fixtures/student-navigation.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/jornada-storage-teste/";
const journeyPath = release + "?jornada=clf-c02";
const accounts = {
  first: { userId: "jornada-conta-1", email: "aluna.jornada@example.test", roles: ["student"] },
  second: { userId: "jornada-conta-2", email: "outra.jornada@example.test", roles: ["student"] },
};
const key = studyJourneyStorageKey(accounts.first.userId, "clf-c02");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch { response.writeHead(404).end(); }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const libraryUrl = (route) => origin + release + "?" + new URLSearchParams({ biblioteca: route });
const pageTitle = (page) => page.getByRole("heading", { level: 1, name: "Minha jornada de estudos", exact: true });
const mark = (page, action, pressed) => page.locator(`[data-study-reading="${action}"]${pressed == null ? "" : `[aria-pressed="${pressed}"]`}`);
const dashboard = (page) => page.getByRole("region", { name: "Biblioteca AWS", exact: true });
const goal = (page) => page.getByRole("spinbutton", { name: "Flashcards por dia" });
const save = (page) => page.getByRole("button", { name: "Salvar metas", exact: true });
const persisted = (page) => page.evaluate((storageKey) => JSON.parse(localStorage.getItem(storageKey)), key);

async function open(t, { blocked = false } = {}) {
  const context = await browser.newContext({ locale: "pt-BR" });
  const errors = [], external = [];
  context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  await context.addInitScript(({ blocked }) => {
    if (location.protocol !== "http:") return;
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "first", expires: Date.now() + 86_400_000 }));
    }
    if (blocked) {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith("avanca.study-journey.")) throw new Error("Falha local simulada");
        return original.call(this, key, value);
      };
    }
  }, { blocked });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const token = route.request().headers().authorization?.split(" ").at(-1);
    if (url.pathname === "/api/me") return route.fulfill({ json: accounts[token] || accounts.first });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
  });
  return { page: await context.newPage(), context };
}

test("Favoritos e leitura explícita acompanham outra aba, sobrevivem a reload e são isolados por conta", async (t) => {
  const { page, context } = await open(t);
  const sqs = "clf-c02/sqs";
  await page.goto(libraryUrl(sqs));
  await mark(page, "studied", false).waitFor();
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.lastViewed?.key === "s:sqs", key);
  assert.deepEqual((await persisted(page)).contents, {});
  const other = await context.newPage();
  await other.goto(libraryUrl(sqs));
  await mark(other, "favorite", false).waitFor();

  await Promise.all([mark(page, "favorite").press("Enter"), mark(other, "studied").click()]);
  for (const tab of [page, other]) {
    await mark(tab, "favorite", true).waitFor();
    await mark(tab, "studied", true).waitFor();
  }
  await other.reload();
  await mark(other, "studied", true).waitFor();
  await page.goto(origin + journeyPath);
  await pageTitle(page).waitFor();
  await dashboard(page).getByText("Favoritos (1)", { exact: true }).waitFor();

  // Troca a sessão na mesma origem e recarrega a aplicação como outra conta.
  await other.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({
    accessToken: "second", expires: Date.now() + 86_400_000,
  })));
  await other.goto(libraryUrl(sqs));
  await mark(other, "favorite", false).waitFor();
  await mark(other, "studied", false).waitFor();
  assert.equal((await persisted(other)).contents["s:sqs"].favorite, true);
});

test("Metas compartilham o progresso entre abas e rejeitam a gravação de um rascunho desatualizado", async (t) => {
  const { page, context } = await open(t);
  await page.goto(origin + journeyPath);
  await page.getByText("Editar metas", { exact: true }).click();
  await goal(page).waitFor();
  const other = await context.newPage();
  await other.goto(origin + journeyPath);
  await other.getByText("Editar metas", { exact: true }).click();
  await goal(other).waitFor();
  await goal(page).fill("18");
  await save(page).click();
  await other.waitForFunction(() => document.querySelector('[name="flashcardsPerDay"]')?.value === "18");
  assert.equal((await persisted(page)).goals.flashcardsPerDay, 18);
  await other.reload();
  await other.waitForFunction(() => document.querySelector('[name="flashcardsPerDay"]')?.value === "18");
  await other.getByText("Editar metas", { exact: true }).click();
  await goal(other).fill("12");
  await goal(page).fill("20");
  await save(page).click();
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.goals.flashcardsPerDay === 20, key);
  assert.equal(await goal(other).inputValue(), "12");
  await save(other).click();
  await other.getByText(/As metas mudaram em outra aba/).waitFor();
  assert.equal(await goal(other).inputValue(), "20");
  await goal(other).fill("");
  await save(other).click();
  await page.waitForFunction(() => document.querySelector('[name="flashcardsPerDay"]')?.value === "");
  assert.equal((await persisted(page)).goals.flashcardsPerDay, null);
});

test("Bloqueio da gravação mantém marcações durante a sessão e avisa que ficam na aba", async (t) => {
  const { page, context } = await open(t, { blocked: true });
  const sqs = "clf-c02/sqs";
  await page.goto(libraryUrl(sqs));
  await mark(page, "studied", false).waitFor();
  await mark(page, "studied").click();
  await mark(page, "studied", true).waitFor();
  await leaveLibrary(page);
  await page.getByRole("button", { name: "Minha jornada de estudos", exact: true }).click();
  await pageTitle(page).waitFor();
  await page.getByText(/O armazenamento da jornada está indisponível/).waitFor();
  assert.equal(await persisted(page), null);

  const other = await context.newPage();
  await other.goto(libraryUrl(sqs));
  await mark(other, "studied", false).waitFor();
});
