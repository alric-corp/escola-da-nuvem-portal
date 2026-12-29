// Voltar pelo navegador (#164): o foco retorna ao link usado, na mesma altura da tela e com os mesmos blocos abertos, e
// consultar um conceito não descarta a montagem do desafio. Conta e respostas sintéticas.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { freshPractice, practiceKey, startPractice } from "../frontend/practice.js";

const require = createRequire(import.meta.url);
const playwright = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const engine = process.env.ENGINE || "chromium";
const root = path.resolve(process.env.DIST || "frontend/dist");
const prefix = "/releases/contexto-teste/";
const learner = { userId: "aluna-contexto", email: "aluna-contexto@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (!url.pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try { const body = await readFile(file); response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body); }
  catch { response.writeHead(404).end(); }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await playwright[engine].launch();
});
after(async () => { await browser?.close(); server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); });

const tokenFor = (sub) => `x.${Buffer.from(JSON.stringify({ sub, token_use: "access", scope: "portal/access" })).toString("base64url")}.x`;
// Os módulos de conteúdo redesenham a página depois do título: espera a estrutura parar de mudar.
const settled = (page) => page.waitForFunction(() => {
  const size = document.querySelectorAll("main *").length, now = performance.now();
  if (window.pageSize !== size) Object.assign(window, { pageSize: size, pageSince: now });
  return now - window.pageSince > 400;
}, null, { polling: 50 });
const library = (value) => "?" + new URLSearchParams({ biblioteca: value });
async function open(t, route, { width = 1440, height = 900, text = 1, touch = false } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width, height }, hasTouch: touch, ...(engine === "firefox" ? {} : { isMobile: touch }) });
  t.after(() => context.close());
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  if (text !== 1 && engine === "chromium") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * text, fixed: 13 * text } });
  }
  await page.addInitScript((token) => {
    if (localStorage.getItem("avanca.session")) return; // recarregar mantém a sessão da vez
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: token, expires: Date.now() + 86_400_000 }));
  }, tokenFor(learner.userId));
  await context.route("**/*", (intercepted) => {
    const url = new URL(intercepted.request().url());
    if (url.origin !== origin) return intercepted.abort();
    if (url.pathname.endsWith("/config.json")) return intercepted.fulfill({ json: { apiUrl: origin + "/api", learningSync: false } });
    if (url.pathname === "/api/me") return intercepted.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return intercepted.fulfill({ json: { cohorts: [] } });
    return url.pathname.startsWith("/api/") ? intercepted.fulfill({ status: 404, json: {} }) : intercepted.continue();
  });
  await page.goto(origin + prefix + route, { waitUntil: "networkidle" }); // os módulos de conteúdo carregam depois do título
  await page.locator("main h1").first().waitFor();
  await settled(page);
  await page.evaluate(() => document.fonts.ready);
  if (text !== 1 && engine === "chromium") assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), 16 * text + "px");
  return page;
}
const place = (page) => page.evaluate(() => {
  const node = document.activeElement, box = node.getBoundingClientRect();
  return { target: node.dataset.awsLibraryPath ?? node.dataset.practiceRoute ?? (node.id || node.tagName), top: Math.round(box.top),
    visible: box.bottom > 0 && box.top < innerHeight,
    open: [...document.querySelectorAll("main details")].map((details) => Number(details.open)).join(""),
    views: [...document.querySelectorAll("main :is([data-dimension-choice], [data-diagram-step], .s3-options input):checked")].map((node) => `${node.name}=${node.value}`).join() };
});
const heading = (page) => page.locator("main h1").first().innerText();
async function leave(page, link, touch) {
  const title = await heading(page);
  await link.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await link.focus();
  const before = await place(page);
  if (touch) await link.tap(); else await page.keyboard.press("Enter");
  await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, title);
  return { ...before, title };
}
async function back(page, { title, ...before }) {
  await page.goBack();
  await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
  await page.waitForTimeout(300); // módulos e sincronização ainda podem redesenhar a página
  const now = await place(page);
  assert.ok(now.visible, JSON.stringify(now));
  assert.ok(Math.abs(now.top - before.top) <= 2, `altura ${before.top} → ${now.top}`);
  assert.deepEqual({ ...now, top: 0 }, { ...before, top: 0 });
}

const challenge = library("clf-c02/desafios/clf-redes-conectividade");
const choices = { rede: "vpc", web: "private-subnet", dados: "public-subnet", internet: "nat-gateway", saida: "internet-gateway",
  rotas: "route-table", dns: "route-53", sg: "network-acl", nacl: "security-group", escritorio: "site-to-site-vpn" };
const solution = { ...choices, web: "public-subnet", dados: "private-subnet", internet: "internet-gateway", saida: "nat-gateway",
  sg: "security-group", nacl: "network-acl" };
const board = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-challenge-list]")]
  .map((node) => [node.dataset.challengeList, node.value]).filter(([, value]) => value)));
const result = (page) => page.locator("#aws-challenge-result-title");
async function validate(page) {
  await page.locator("details.aws-challenge-list > summary").click();
  for (const [slot, option] of Object.entries(choices)) await page.locator(`#aws-challenge-list-${slot}`).selectOption(option);
  await page.locator("#aws-challenge-validate").click();
  await result(page).waitFor();
}
const concept = (page) => page.locator("[data-challenge-result]").getByRole("link", { name: "VPC, sub-redes e rotas" }).first();
const activeExam = () => {
  const id = "clf-c02-easy-01-v1", entry = freshPractice(id);
  assert.ok(startPractice(entry, { questionIds: [43, 45, 1], mode: "exam", shuffle: false }, Date.now() - 60_000, () => .5));
  return [practiceKey(learner.email, id), JSON.stringify(entry)];
};

describe("voltar pelo navegador", { concurrency: 3 }, () => {
  for (const [name, route, view] of [
    ["lista de fundamentos, por teclado", library("clf-c02/fundamentos")],
    ["lista do Comparador, por toque a 390px", library("clf-c02/comparador"), { width: 390, height: 844, touch: true }],
    ["lista de Desafios, a 320px com texto a 200%", library("clf-c02/desafios"), { width: 320, height: 800, text: 2, touch: true }],
    ["ficha de um serviço", library("clf-c02/s3")],
    ["Guia da certificação", "?simulados=clf-c02/guia-da-certificacao"],
  ]) test(`foco, altura e blocos abertos: ${name}`, async (t) => {
    const page = await open(t, route, view);
    // Abertos só os blocos com link para a Biblioteca: é uma combinação diferente da que a página usa ao abrir.
    await page.evaluate(() => document.querySelectorAll("main details").forEach((details) => {
      details.open = Boolean(details.querySelector("a[data-aws-library-path]"));
    }));
    const link = page.locator('main a[data-aws-library-path]:not([target="_blank"]):not([data-aws-library-path*="flashcards"])')
      .locator("visible=true").last();
    const scrolled = await link.evaluate((node) => Math.round(node.getBoundingClientRect().top + scrollY - innerHeight / 2));
    assert.ok(scrolled > 300, `a origem precisa estar abaixo da primeira tela (${scrolled})`);
    const before = await leave(page, link, view?.touch);
    await back(page, before);
  });

  test("a busca da lista continua aplicada, e avançar e voltar de novo mantém a origem", async (t) => {
    const page = await open(t, library("clf-c02/fundamentos"));
    const search = page.locator('main input[type="search"]').first();
    await search.fill("rede");
    const links = page.locator('main a[data-aws-library-path*="fundamentos/"]').locator("visible=true");
    await page.waitForFunction(() => document.querySelectorAll('main a[data-aws-library-path*="fundamentos/"]').length < 12);
    const count = await links.count(), before = await leave(page, links.last());
    await back(page, before);
    assert.equal(await search.inputValue(), "rede");
    assert.equal(await links.count(), count);
    await page.goForward();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, before.title);
    await back(page, before);
  });

  for (const [name, path, view, prepare, link] of [
    ["dimensão do Comparador, a 390px", "clf-c02/comparador/classes-do-s3", { width: 390, height: 844, touch: true },
      (page) => page.getByRole("radio", { name: "Todas as dimensões" }).check(), (page) => page.locator('main a[data-aws-library-path^="clf-c02/comparador/"]').last()],
    ["dimensão do Comparador, a 390px com texto a 200%", "clf-c02/comparador/classes-do-s3", { width: 390, height: 844, text: 2, touch: true },
      (page) => page.getByRole("radio", { name: "Todas as dimensões" }).check(), (page) => page.locator('main a[data-aws-library-path^="clf-c02/comparador/"]').last()],
    ...[["S3", "clf-c02/s3"], ["VPC", "clf-c02/fundamentos/vpc-e-rotas"]].map(([title, path]) =>
      [`índice da ficha ${title} na volta dos Flashcards, a 320px com texto a 200%`, path, { width: 320, height: 800, text: 2, touch: true },
        (page) => page.locator("main details > summary").filter({ hasText: /^Nest[ae] (ficha|fundamento)/ }).click(),
        (page) => page.getByRole("link", { name: "Ver cartões relacionados" })]),
  ]) test(`${name} continua como estava`, async (t) => {
    const page = await open(t, library(path), view);
    await prepare(page);
    const before = await leave(page, link(page), true);
    await back(page, before);
  });

  test("a página encurta porque o retorno do exercício some: a origem volta à mesma altura", async (t) => {
    const page = await open(t, library("clf-c02/fundamentos/criptografia"), { width: 390, height: 844, touch: true });
    const decisions = page.locator(".aws-decision");
    const size = await page.evaluate(() => document.documentElement.scrollHeight);
    for (const decision of await decisions.all()) {
      await decision.locator('input[type="radio"]').first().check();
      await decision.locator("[data-aws-decision-check]").click();
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight) > size + 100, "o retorno precisa aumentar a página");
    await back(page, await leave(page, page.locator('main a[data-aws-library-path^="clf-c02/"]').locator("visible=true").last(), true));
  });

  test("sair pelo menu e voltar mantém a leitura no lugar, com o foco à vista", async (t) => {
    const page = await open(t, library("clf-c02/fundamentos"));
    await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" }));
    const title = await heading(page);
    await page.locator(".sidebar nav").getByText("Flashcards", { exact: true }).first().click();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, title);
    await page.goBack();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
    await page.waitForTimeout(300);
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - 1500) <= 2);
    const now = await place(page);
    assert.ok(now.visible, JSON.stringify(now));
  });

  test("no Guia, um link interno usado antes não tira o foco da origem", async (t) => {
    const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844, touch: true });
    await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
    await page.locator('.cert-guide a[href^="#guia-"]').last().click();
    await page.waitForFunction(() => location.hash);
    await back(page, await leave(page, page.locator('.cert-guide a[data-guide-destination="library"]').first(), true));
  });

  test("Jornada → Guia → link interno → voltar duas vezes devolve o foco ao link da Jornada", async (t) => {
    const page = await open(t, "?jornada=clf-c02", { width: 390, height: 844, touch: true });
    const link = page.locator('main a[data-practice-route="clf-c02/guia-da-certificacao"]').locator("visible=true").last();
    const before = await leave(page, link, true), guide = page.url();
    await page.locator('.cert-guide a[href^="#guia-"]').locator("visible=true").first().click();
    await page.waitForFunction(() => location.hash);
    await page.goBack();
    await page.waitForFunction((url) => location.href === url, guide);
    await back(page, before);
  });

  test("sem a origem na memória, após recarregar, o foco continua à vista", async (t) => {
    const page = await open(t, library("clf-c02/fundamentos"));
    const { title } = await leave(page, page.locator('main a[data-aws-library-path*="fundamentos/"]').locator("visible=true").last());
    await settled(page);
    await page.reload({ waitUntil: "commit" });
    await page.waitForFunction((text) => ![undefined, text].includes(document.querySelector("main h1")?.innerText), title);
    await page.goBack();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
    await settled(page);
    const now = await place(page);
    assert.ok(now.visible, JSON.stringify(now));
  });
});

describe("montagem do desafio", { concurrency: 3 }, () => {
  for (const [exit, title, link] of [["um conceito", "VPC, sub-redes e rotas", concept],
    ["Flashcards", "Flashcards AWS", (page) => page.locator("[data-challenge-result]").getByRole("link", { name: "Estudar com Flashcards" })]])
    test(`consultar ${exit} e voltar mantém montagem e resultado, que seguem editáveis`, async (t) => {
      const page = await open(t, challenge);
      await validate(page);
      const text = await result(page).innerText();
      await link(page).click();
      await page.getByRole("heading", { level: 1, name: title }).waitFor();
      await page.goBack();
      await result(page).waitFor();
      assert.deepEqual(await board(page), choices);
      assert.equal(await result(page).innerText(), text);
      // Peças de uso único: esvaziar antes de trocar, como o aluno faz.
      const changed = Object.keys(solution).filter((slot) => solution[slot] !== choices[slot]);
      for (const slot of changed) await page.locator(`#aws-challenge-list-${slot}`).selectOption("");
      for (const slot of changed) await page.locator(`#aws-challenge-list-${slot}`).selectOption(solution[slot]);
      await page.locator("#aws-challenge-validate").click();
      await page.waitForFunction((previous) => document.querySelector("#aws-challenge-result-title")?.innerText !== previous, text);
      assert.match(await result(page).innerText(), /atende a todos os requisitos/);
    });

  test("a montagem fica na sua entrada do histórico: outro desafio e uma nova abertura começam vazios", async (t) => {
    const page = await open(t, challenge);
    await validate(page);
    await page.locator("main a").filter({ hasText: "Voltar aos desafios" }).first().click();
    for (const id of ["clf-integracao-aplicacoes", "clf-redes-conectividade"]) {
      await page.locator(`main a[data-aws-library-path="clf-c02/desafios/${id}"]`).first().click();
      await page.locator(`[data-challenge-root="${id}"]`).waitFor();
      assert.deepEqual(await board(page), {});
      await page.goBack();
      await page.locator("[data-challenge-root]").waitFor({ state: "detached" });
    }
    await page.goBack();
    await result(page).waitFor();
    assert.deepEqual(await board(page), choices);
  });

  test("repetir a saída da mesma página não gasta o limite: a montagem volta depois de 25 idas e vindas", async (t) => {
    const page = await open(t, library("clf-c02/desafios/clf-armazenamento-custos"));
    await page.locator("details.aws-challenge-list > summary").click();
    const slots = await page.locator("[data-challenge-list]").all();
    for (const slot of slots) await slot.selectOption("standard");
    await page.locator("#aws-challenge-validate").click();
    await result(page).waitFor();
    const filled = await board(page), text = await result(page).innerText();
    const before = await leave(page, page.locator("[data-challenge-result]").locator('a[data-aws-library-path="clf-c02/s3"]').first());
    await settled(page);
    const next = page.locator('main a[data-aws-library-path="clf-c02/s3-glacier"]').last();
    const service = await heading(page);
    for (let turn = 0; turn < 25; turn += 1) {
      await next.click();
      await page.waitForFunction((title) => document.querySelector("main h1")?.innerText !== title, service);
      await page.goBack();
      await page.waitForFunction((title) => document.querySelector("main h1")?.innerText === title, service);
    }
    await back(page, before);
    assert.deepEqual(await board(page), filled);
    assert.equal(await result(page).innerText(), text);
  });

  for (const [name, change, title = true] of [
    ["exame iniciado", () => activeExam()],
    ["histórico ilegível", () => [activeExam()[0], "{"]],
    ["outra conta na sessão", () => ["avanca.session", JSON.stringify({ accessToken: tokenFor("outra-aluna"), expires: Date.now() + 86_400_000 })], false],
  ]) test(`${name}: o desafio volta vazio`, async (t) => {
    const page = await open(t, challenge);
    await validate(page);
    await concept(page).click();
    await page.getByRole("heading", { level: 1, name: "VPC, sub-redes e rotas" }).waitFor();
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), change());
    await page.goBack();
    await page.locator("#aws-challenge-validate").waitFor();
    await page.waitForTimeout(300);
    assert.deepEqual(await board(page), {});
    assert.equal(await result(page).count(), 0);
    const { target, visible } = await place(page);
    if (title) assert.equal(target, "H1");
    assert.ok(visible, "sem a origem na página, o foco precisa continuar à vista");
  });
});
