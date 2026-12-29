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
// À vista: dentro do conteúdo (perder o foco para o corpo da página não conta) e sem nada por cima.
const place = (page) => page.evaluate(() => {
  const node = document.activeElement, box = node.getBoundingClientRect(), line = node.getClientRects()[0] ?? box;
  const y = (Math.max(line.top, 0) + Math.min(line.bottom, innerHeight)) / 2;
  const over = document.elementFromPoint(line.left + line.width / 2, y);
  return { target: node.dataset.awsLibraryPath ?? node.dataset.practiceRoute ?? (node.id || node.tagName), top: Math.round(box.top),
    visible: Boolean(node.closest("main")) && node !== node.closest("main") && box.bottom > 0 && box.top < innerHeight && node.contains(over),
    open: [...document.querySelectorAll("main details")].map((details) => Number(details.open)).join(""),
    views: [...document.querySelectorAll("main :is([data-dimension-choice], [data-diagram-step], .s3-options input):checked")].map((node) => `${node.name}=${node.value}`).join() };
});
const heading = (page) => page.locator("main h1").first().innerText();
async function leave(page, link, touch) {
  const title = await heading(page);
  await link.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await link.focus();
  const before = await place(page);
  // A altura que vale é a do clique: a página ainda pode se mover entre a leitura acima e o toque.
  await link.evaluate((node) => node.addEventListener("click", () => { window.usedAt = Math.round(node.getBoundingClientRect().top); }, { capture: true, once: true }));
  if (touch) await link.tap(); else await page.keyboard.press("Enter");
  await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, title);
  return { ...before, top: await page.evaluate(() => window.usedAt), title };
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

  // O conteúdo da ficha chega depois da volta e redesenha a página. O foco fica no link de origem ou, se o estudante já
  // andou com o teclado, no controle que ele escolheu: Enter não pode abrir outra página.
  // Quem rolou a página ou clicou fora dos controles também não é puxado de volta.
  for (const [name, { reload = false, moves = 0, act, width = 1440 }] of [["sem intervenção, no link de origem", {}],
    ["um Tab depois, no controle escolhido", { moves: 1 }], ["dois Tabs depois, no controle escolhido", { moves: 2 }],
    ["um Tab depois, no celular, no controle escolhido", { moves: 1, width: 390 }],
    ["um Tab depois, após recarregar, no controle escolhido", { reload: true, moves: 1 }],
    ["depois de rolar, a rolagem fica", { act: "scroll", width: 390 }], ["depois de clicar fora, sem foco em link", { act: "blur" }]])
    test(`voltar enquanto a página ainda carrega mantém o foco quando o conteúdo chega: ${name}`, async (t) => {
      const page = await open(t, challenge, { width, height: width === 390 ? 700 : 900 });
      await validate(page);
      let release;
      const hold = async () => {
        const held = new Promise((resolve) => { release = resolve; });
        await page.route("**/pages/aws-fundamentals.js", async (route) => { await held; await route.continue().catch(() => {}); });
      };
      t.after(() => release());
      await hold();
      const scenario = await heading(page);
      await concept(page).click();
      await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, scenario);
      const before = await leave(page, page.locator('main a[data-aws-library-path^="clf-c02/desafios/"]').locator("visible=true").first());
      if (reload) {
        release();
        await page.unroute("**/pages/aws-fundamentals.js");
        await hold();
        await page.reload({ waitUntil: "commit" });
        await page.waitForFunction((text) => ![undefined, text].includes(document.querySelector("main h1")?.innerText), before.title);
        await settled(page);
      }
      await page.goBack();
      await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, before.title);
      await page.waitForTimeout(100);
      // No macOS, o WebKit só para nos links com Alt.
      for (let move = 0; move < moves; move += 1) await page.keyboard.press(engine === "webkit" ? "Alt+Tab" : "Tab");
      const focused = () => page.evaluate(() => {
        const node = document.activeElement;
        return { text: node.innerText.trim(), href: node.href };
      });
      if (act === "blur") await page.locator("main h1").click();
      if (act === "scroll") await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      const chosen = await focused(), { top } = await place(page), scroll = await page.evaluate(() => scrollY);
      if (act === "scroll") assert.ok(top < 0, `a origem saiu da tela: ${top}`);
      if (act !== "blur") assert.ok(chosen.href, "o foco está num link");
      const size = await page.locator("main *").count();
      release();
      await page.waitForFunction((count) => document.querySelectorAll("main *").length > count + 50, size);
      await settled(page);
      const now = await place(page);
      if (act === "blur") return assert.equal((await focused()).href, undefined);
      assert.deepEqual(await focused(), chosen);
      if (act === "scroll") return assert.ok(Math.abs(await page.evaluate(() => scrollY) - scroll) <= 2, "a página rolou sozinha");
      assert.ok(now.visible, JSON.stringify(now));
      if (moves) assert.ok(Math.abs(now.top - top) <= 2, `altura ${top} → ${now.top}`);
      else assert.equal(now.target, before.target);
      await page.keyboard.press("Enter");
      await page.waitForFunction((href) => location.href === href, chosen.href);
    });

  for (const [name, skip] of [["sair pelo menu e voltar mantém a leitura no lugar, com o foco à vista", false],
    ["«Pular para o conteúdo», sair pelo menu e voltar deixa o foco à vista", true]]) test(name, async (t) => {
    const page = await open(t, library("clf-c02/fundamentos"));
    if (skip) {
      await page.locator(".skip-link").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => location.hash === "#main-content");
    }
    await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" }));
    const title = await heading(page);
    await page.locator(".sidebar nav").getByText("Flashcards", { exact: true }).first().click();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, title);
    await page.goBack();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
    await page.waitForTimeout(300);
    const now = await place(page), scroll = await page.evaluate(() => scrollY);
    // Com fragmento, o Chromium recomeça do topo e foca o destino dele, como no próprio «Pular para o conteúdo».
    if (skip && now.target === "main-content") return assert.equal(scroll, 0);
    assert.ok(Math.abs(scroll - 1500) <= 2, `a leitura saiu do lugar: ${scroll}`);
    assert.ok(now.visible, JSON.stringify(now));
  });

  // Um diagrama pode tomar a tela do celular; com texto a 200%, o meio da tela pode cair num vão entre cartões.
  for (const [name, route, tops, only, screen] of [
    ["ficha de um serviço", library("clf-c02/s3"), [700, 1100, 1500, 2100], "figure", {}],
    ["ficha de um fundamento", library("clf-c02/fundamentos/vpc-e-rotas"), [700, 1058, 1411, 2100], "", {}],
    ["níveis do simulado, texto a 200%", "?simulados=clf-c02", [620, 1240, 1860], "p, li", { width: 320, height: 800, text: 2 }]])
    test(`sair pelo menu do celular e voltar mantém a leitura no lugar, com o foco à vista: ${name}`, async (t) => {
      const page = await open(t, route, { width: 390, height: 844, touch: true, ...screen }), title = await heading(page);
      let reached = 0;
      for (const top of tops) {
        await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), top);
        const menu = page.locator("#library-menu-toggle");
        if (await menu.isVisible()) {
          await menu.tap();
          await page.locator("#library-navigation").getByText("Flashcards", { exact: true }).first().tap();
        } else await page.locator(".sidebar nav").getByText(/^Biblioteca/).first().tap();
        await page.waitForFunction((text) => document.querySelector("main h1")?.innerText !== text, title);
        await page.goBack();
        await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
        await page.waitForTimeout(300);
        const now = await page.evaluate((only) => {
          const node = document.activeElement, box = node.getBoundingClientRect();
          return { scroll: scrollY, focus: Boolean(node.closest("main")) && !node.matches("main") && box.bottom > 0 && box.top < innerHeight,
            reached: Boolean(only) && node.matches(only) };
        }, only);
        assert.ok(Math.abs(now.scroll - top) <= 2, `a leitura saiu do lugar: ${top} → ${now.scroll}`);
        assert.ok(now.focus, `foco fora da tela em ${top}`);
        reached += Number(now.reached);
      }
      // O texto a 200% só vale no Chromium; nos outros, a página tem outra altura.
      if (only && (!screen.text || engine === "chromium")) assert.ok(reached, `uma das posições leva o foco a ${only}`);
    });

  // Com fragmento no endereço, o navegador ainda rola a página depois do portal: vale a leitura ao fim da rolagem.
  for (const [name, fragment, width] of [["«Pular para o conteúdo»", "#main-content", 1440], ["«Pular para o conteúdo», a 390px", "#main-content", 390],
    ["uma seção da ficha", "#aws-library-architecture", 1440]])
    test(`com ${name} no endereço, Voltar e Avançar mantêm o foco à vista no link usado`, async (t) => {
      const page = await open(t, library("clf-c02/s3"), { width, height: width === 390 ? 844 : 900 }), start = page.url();
      if (fragment === "#main-content") {
        await page.locator(".skip-link").focus();
        await page.keyboard.press("Enter");
      } else await page.goto(start + fragment);
      await page.waitForFunction((hash) => location.hash === hash, fragment);
      const before = await leave(page, page.locator('main a[data-aws-library-path="clf-c02/s3-glacier"]').last());
      await back(page, before);
      await page.goBack();
      await page.waitForFunction((address) => location.href === address, start);
      await page.waitForTimeout(300);
      await page.goForward();
      await page.waitForFunction((address) => location.href === address, start + fragment);
      await page.waitForTimeout(600);
      const now = await place(page);
      assert.equal(now.target, before.target);
      assert.ok(now.visible, JSON.stringify(now));
    });

  test("no Guia, um link interno usado antes não tira o foco da origem", async (t) => {
    const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844, touch: true });
    await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
    await page.locator('.cert-guide a[href^="#guia-"]').last().click();
    await page.waitForFunction(() => location.hash);
    await back(page, await leave(page, page.locator('.cert-guide a[data-guide-destination="library"]').first(), true));
  });

  test("no Guia, vale a saída mais recente: um link interno usado depois não volta ao link da Biblioteca", async (t) => {
    const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844, touch: true });
    const links = page.locator('.cert-guide a[href^="#guia-"]'), first = await links.last().getAttribute("href");
    for (const start of [null, first]) {
      await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
      if (start) {
        await links.last().click();
        await page.waitForFunction((hash) => location.hash === hash, start);
      }
      const url = page.url(), outside = page.locator('.cert-guide a[data-guide-destination="library"]').first();
      await back(page, await leave(page, outside, true));
      const used = links.locator("visible=true").first(), href = await used.getAttribute("href");
      assert.notEqual(href, start);
      await used.click();
      await page.waitForFunction((hash) => location.hash === hash, href);
      await page.goBack();
      await page.waitForFunction((address) => location.href === address, url);
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), href);
      assert.ok((await place(page)).visible);
      // E o inverso: a volta do link interno, já usada, não disputa com a saída seguinte.
      await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
      await back(page, await leave(page, page.locator(".cert-guide a[data-practice-route]").locator("visible=true").first(), true));
      // Também por um link que não é do Guia, como o da trilha.
      await used.click();
      await page.waitForFunction((hash) => location.hash === hash, href);
      await page.goBack();
      await page.waitForFunction((address) => location.href === address, url);
      await page.waitForTimeout(300);
      await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
      await back(page, await leave(page, page.locator("main a[data-practice-route]:not(.cert-guide *)").locator("visible=true").first(), true));
    }
  });

  test("no Guia, a saída volta à altura exata e, sem a origem na memória, vale a que o Guia gravou", async (t) => {
    const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844 });
    await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
    const outside = page.locator('.cert-guide a[data-guide-destination="library"]').first(), title = await heading(page);
    await outside.evaluate((node) => {
      node.scrollIntoView({ block: "center", behavior: "instant" });
      scrollBy({ top: 200, behavior: "instant" }); // fora do centro, para onde o Guia o levaria
      node.focus({ preventScroll: true });
    });
    const before = await place(page);
    await page.keyboard.press("Enter");
    const at = (text, same) => page.waitForFunction(([text, same]) => (document.querySelector("main h1")?.innerText === text) === same, [text, same]);
    await at(title, false);
    await back(page, { ...before, title });
    await page.goForward();
    await at(title, false);
    await settled(page);
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    // Na primeira volta o Guia ainda vai carregar; na segunda, ele já atende.
    for (const step of ["goBack", "goForward", "goBack"]) {
      await page[step]();
      await at(title, step === "goBack");
      await settled(page);
    }
    const now = await place(page);
    assert.equal(now.target, before.target);
    assert.ok(now.visible, JSON.stringify(now));
  });

  // O Guia reserva o resumo da seção para quem chegou a ela pelo endereço, e Avançar leva sempre à seção.
  for (const destination of ["library", "practice"])
    test(`no Guia, quem sai da seção do próprio endereço volta ao resumo dela, e Avançar também: ${destination}`, async (t) => {
      const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844 });
      const title = await heading(page), start = page.url(), shortcut = page.locator('[data-guide-answer="policies/resultado-nao-aprovado"]').first();
      const onSummary = async () => {
        await page.waitForTimeout(300); // de uma entrada do Guia a outra a página não muda de tamanho
        assert.ok((await place(page)).visible);
        assert.ok(await page.evaluate(() => document.activeElement.matches("summary") &&
          document.activeElement.closest(".cert-guide-section").id === location.hash.slice(1)), "o foco está no resumo da seção");
      };
      await shortcut.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => location.hash === "#guia-policies-resultado-nao-aprovado");
      const section = page.url();
      await leave(page, page.locator(`#guia-policies-resultado-nao-aprovado [data-guide-destination="${destination}"]`).first());
      await page.goBack();
      await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
      await onSummary();
      await page.goBack();
      await page.waitForFunction((address) => location.href === address, start);
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.guideAnswer), "policies/resultado-nao-aprovado");
      await page.goForward();
      await page.waitForFunction((address) => location.href === address, section);
      await onSummary();
      const expanded = await page.evaluate(() => document.activeElement.parentElement.open);
      await page.keyboard.press("Enter");
      await page.waitForFunction((was) => document.activeElement.parentElement.open !== was, expanded);
      assert.equal(page.url(), section);
    });

  test("no Guia, a saída por outra seção volta ao link, mas Avançar leva à seção do endereço", async (t) => {
    const page = await open(t, "?simulados=clf-c02/guia-da-certificacao", { width: 390, height: 844 }), start = page.url();
    await page.locator('.cert-guide a[href^="#guia-"]').locator("visible=true").first().click();
    await page.waitForFunction(() => location.hash);
    const section = page.url();
    await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
    const outside = page.locator('.cert-guide-section [data-guide-destination="library"]').locator("visible=true").last();
    assert.ok(await outside.evaluate((node) => node.closest(".cert-guide-section").id !== location.hash.slice(1)));
    await back(page, await leave(page, outside));
    await page.goBack();
    await page.waitForFunction((address) => location.href === address, start);
    await page.waitForTimeout(300);
    await page.goForward();
    await page.waitForFunction((address) => location.href === address, section);
    await page.waitForTimeout(300);
    assert.ok(await page.evaluate(() => document.getElementById(location.hash.slice(1)).contains(document.activeElement)), "o foco está na seção do endereço");
    assert.ok((await place(page)).visible);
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

  for (const [name, path, link] of [
    ["lista de fundamentos", "clf-c02/fundamentos", (page) => page.locator('main a[data-aws-library-path*="fundamentos/"]').locator("visible=true").last()],
    ...[["fundamento, pelos Flashcards", "clf-c02/fundamentos/vpc-e-rotas"],
      ["Comparador, pelos Flashcards", "clf-c02/comparador/guardduty-inspector-macie-security-hub"]]
      .map(([title, path]) => [title, path, (page) => page.getByRole("link", { name: "Ver cartões relacionados" })]),
  ]) test(`sem a origem na memória, após recarregar, o foco continua à vista: ${name}`, async (t) => {
    const page = await open(t, library(path));
    const { title } = await leave(page, link(page));
    await settled(page);
    await page.reload({ waitUntil: "commit" });
    await page.waitForFunction((text) => ![undefined, text].includes(document.querySelector("main h1")?.innerText), title);
    await settled(page);
    await page.evaluate(() => {
      window.moves = [];
      document.addEventListener("focusin", ({ target }) => { if (!target.matches("h1")) window.moves.push(target.innerText.slice(0, 40)); });
    });
    await page.goBack();
    await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
    await settled(page);
    const now = await place(page), moves = await page.evaluate(() => window.moves);
    assert.ok(now.visible, JSON.stringify(now));
    // Um salto por um título provisório seria anunciado à toa pelo leitor de tela.
    assert.ok(moves.length <= 1, `o foco passou por ${moves.join(" → ")}`);
  });
});

describe("montagem do desafio", { concurrency: 3 }, () => {
  for (const [width, height] of [[320, 800], [390, 844]])
    test(`sair pelo menu e voltar mantém o foco acima da barra do desafio ou nela, ${width}px a 200%`, async (t) => {
      const page = await open(t, challenge, { width, height, text: 2, touch: true });
      const title = await heading(page);
      // A posição cabe na janela, mas fica sob as ações fixas ao voltar.
      await page.locator('[data-challenge-slot="saida"]').evaluate((slot) => {
        const bar = document.querySelector(".aws-challenge-controls");
        slot.scrollIntoView({ block: "center", behavior: "instant" });
        scrollBy({ top: slot.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom + 10, behavior: "instant" });
      });
      await page.locator("#library-menu-toggle").tap();
      await page.locator("#library-navigation").getByText("Flashcards", { exact: true }).first().tap();
      await page.getByRole("heading", { level: 1, name: "Flashcards AWS" }).waitFor();
      await settled(page);
      await page.goBack();
      await page.waitForFunction((text) => document.querySelector("main h1")?.innerText === text, title);
      await settled(page);
      const now = await place(page);
      assert.ok(now.visible, JSON.stringify(now));
    });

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

  // Só 20 entradas ficam na memória. Nem repetir a saída da mesma página nem seguir por outro caminho, que faz o
  // navegador descartar as entradas à frente, pode gastar esse limite.
  for (const [name, turns, whole] of [["repetir a saída da mesma página", 25, false], ["seguir por mais uma ficha a cada vez", 22, true]])
    test(`${name} não gasta o limite: a montagem volta depois de ${turns} idas e vindas`, async (t) => {
      const page = await open(t, library("clf-c02/desafios/clf-armazenamento-custos"));
      await page.locator("details.aws-challenge-list > summary").click();
      for (const slot of await page.locator("[data-challenge-list]").all()) await slot.selectOption("standard");
      await page.locator("#aws-challenge-validate").click();
      await result(page).waitFor();
      const filled = await board(page), text = await result(page).innerText();
      const service = page.locator("[data-challenge-result]").locator('a[data-aws-library-path="clf-c02/s3"]').first();
      const next = page.locator('main a[data-aws-library-path="clf-c02/s3-glacier"]').last();
      const title = (value, same = true) => page.waitForFunction(([value, same]) =>
        (document.querySelector("main h1")?.innerText === value) === same, [value, same]);
      const before = await leave(page, service);
      await settled(page);
      const topic = await heading(page);
      for (let turn = 1; turn <= turns; turn += 1) {
        await next.click();
        await title(topic, false);
        if (whole) {
          const second = await heading(page);
          await page.locator('main a[data-aws-library-path="clf-c02/backup"]').last().click();
          await title(second, false);
          await page.goBack();
          await title(second);
        }
        await page.goBack();
        await title(topic);
      }
      await back(page, before);
      assert.deepEqual(await board(page), filled);
      assert.equal(await result(page).innerText(), text);
    });

  test("ir e voltar entre o Guia e a Biblioteca não gasta o limite: a montagem, mais atrás, volta depois de 22 vezes", async (t) => {
    const page = await open(t, challenge);
    await validate(page);
    const before = await leave(page, concept(page));
    await settled(page);
    const topic = await heading(page), at = (text) => page.waitForFunction((value) => document.querySelector("main h1")?.innerText === value, text);
    // O Guia não tem link nesta ficha: um link igual aos do portal, no conteúdo, abre a página pelo mesmo caminho.
    await page.evaluate(() => {
      const link = Object.assign(document.createElement("a"), { href: "?simulados=clf-c02/guia-da-certificacao", id: "abre-guia", textContent: "Guia" });
      link.dataset.practiceRoute = "clf-c02/guia-da-certificacao";
      document.querySelector("main h1").after(link);
    });
    await page.locator("#abre-guia").click();
    await at("Guia da certificação");
    await page.evaluate(() => document.querySelectorAll(".cert-guide details").forEach((details) => { details.open = true; }));
    for (let turn = 0; turn < 22; turn += 1) {
      await page.locator('.cert-guide a[data-guide-destination="library"]').first().click();
      await page.waitForFunction(() => !document.querySelector(".cert-guide"));
      await page.goBack();
      await at("Guia da certificação");
    }
    await page.goBack();
    await at(topic);
    await back(page, before);
    assert.deepEqual(await board(page), choices);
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
