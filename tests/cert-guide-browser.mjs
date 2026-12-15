// #168: guia da certificação CLF-C02 integrado ao portal (área Simulados), com o shell real: entrada, rota direta,
// voltar/avançar, destinos sem recarregar, âncora do voucher no Guia do curso, atalhos da Jornada e do Guia do curso,
// guarda durante simulado em condições de prova e leitura a 320 px com texto a 200%. Sem rede externa nem dados reais.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath, practiceGuidePath } from "../frontend/practice-navigation.js";
import { freshPractice, practiceKey, startPractice } from "../frontend/practice.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/guia-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});

const learner = { userId: "guia-aluna", email: "estudante@example.test", roles: ["student"] };
const guideRoute = practiceGuidePath("clf-c02");
let browser, origin;

before(async () => {
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  if (server.listening) await new Promise((resolve) => server.close(resolve));
});

async function open(t, { width = 1440, height = 900, text = 1, scheme = "light", records = {}, touch = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, locale: "pt-BR", reducedMotion: "reduce", hasTouch: touch });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await ctx.close();
    assert.deepEqual(errors, []);
  });
  if (text !== 1) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * text), fixed: Math.round(13 * text) } });
  }
  await ctx.route("**/*", async (intercept) => {
    const url = new URL(intercept.request().url());
    if (url.origin !== origin) return intercept.abort();
    if (url.pathname === release + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return intercept.continue();
    if (url.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    return intercept.fulfill({ status: 404, json: { message: "Rota ausente no teste" } });
  });
  await page.addInitScript(({ records }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "guia-teste", expires: Date.now() + 86400000 }));
    for (const [key, value] of Object.entries(records)) if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
  }, { records });
  return { page, prefix: origin + release + "?" };
}

const guideHeading = (page) => page.getByRole("heading", { name: "Guia da certificação", level: 1, exact: true });
const sameDocument = (page) => page.evaluate(() => performance.timeOrigin);

test("G1: a página da certificação leva ao guia; rota direta, recarga, voltar e avançar mantêm o guia nos Simulados", async (t) => {
  const { page, prefix } = await open(t);
  await page.goto(prefix + new URLSearchParams({ simulados: "clf-c02" }));
  const entry = page.getByRole("link", { name: "Abrir o guia da certificação", exact: true });
  await entry.waitFor();
  const before = await sameDocument(page);
  await entry.click();
  await guideHeading(page).waitFor();
  assert.equal(await sameDocument(page), before, "a entrada não recarrega a página");
  // Foco no título da página nova, como nas demais telas dos Simulados.
  assert.equal(await page.evaluate(() => document.activeElement?.matches("main h1") && document.activeElement.textContent.trim()), "Guia da certificação");
  assert.equal(new URL(page.url()).searchParams.get("simulados"), guideRoute);
  assert.deepEqual((await page.locator(".practice-breadcrumbs li").allInnerTexts()).map((item) => item.trim()), ["Simulados AWS", "Cloud Practitioner", "Guia da certificação"]);
  assert.equal(await page.locator('.sidebar [aria-current="page"]').getAttribute("data-view"), "practice", "o menu marca Simulados");
  // Identidade, seis indicadores, quatro domínios com ícone e os módulos integrados.
  assert.ok(await page.locator(".cert-guide-badge").isVisible());
  assert.deepEqual(await page.locator(".cert-guide-indicators dt").allInnerTexts(), ["Nível", "Duração", "Questões", "Preço de referência", "Aprovação", "Validade"]);
  await page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
  assert.equal(await page.locator(".cert-guide-domains li").count(), 4);
  assert.equal(await page.locator(".cert-guide-domains .cert-guide-icon svg").count(), 4);
  assert.deepEqual(await page.locator(".cert-guide-module").evaluateAll((items) => items.map((item) => item.id)), ["guia-exam", "guia-scheduling", "guia-policies"]);
  // Trilha antes/depois, resultado, aprovado e não aprovado, recertificação (#171).
  assert.deepEqual(await page.locator(".cert-guide-trail a").allInnerTexts(), ["Antes da prova", "Depois da prova"]);
  for (const id of ["resultado", "resultado-aprovado", "resultado-nao-aprovado", "recertificacao"]) assert.equal(await page.locator(`#guia-policies-${id}`).count(), 1, id);
  // O link do agendamento para cancelamento aponta para a seção da #171, que agora existe.
  assert.ok(await page.locator('[data-guide-section="policies/cancelamento-e-reagendamento"]').count() > 0);
  assert.ok(await page.locator(".cert-guide-compare").first().isVisible(), "comparativo presencial × online");
  assert.ok(await page.locator("[data-guide-checklist]").first().isVisible(), "checklist");
  assert.equal(await page.locator("[data-guide-quiz]").count(), 2, "exemplos de questão");
  // Recarga, voltar e avançar.
  await page.reload();
  await guideHeading(page).waitFor();
  await page.goBack();
  await page.getByRole("link", { name: "Abrir o guia da certificação", exact: true }).waitFor();
  await page.goForward();
  await guideHeading(page).waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.matches("main h1")), true, "avançar devolve o foco ao título do guia");
  // Rota de outra certificação não oferece guia.
  await page.goto(prefix + new URLSearchParams({ simulados: "saa-c03/guia-da-certificacao" }));
  assert.equal(await page.locator(".cert-guide").count(), 0);
});

test("G2: destinos abrem as áreas do portal sem recarregar, e a âncora do voucher recebe foco visível", async (t) => {
  for (const [width, height, text] of [[1440, 900, 1], [390, 844, 1], [320, 700, 2]]) {
    const id = `${width}×${height} texto ${text * 100}%`;
    const { page, prefix } = await open(t, { width, height, text });
    await page.goto(prefix + new URLSearchParams({ simulados: guideRoute }));
    await guideHeading(page).waitFor();
    const before = await sameDocument(page);
    await page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
    await page.locator('[data-guide-destination="tasks"]').first().click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get("biblioteca") === "clf-c02/tarefas");
    assert.equal(await sameDocument(page), before, `${id}: Tarefas sem recarregar`);
    await page.goBack();
    await guideHeading(page).waitFor();
    await page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
    await page.locator('[data-guide-anchor="cg-voucher"]').first().click();
    await page.waitForFunction(() => document.activeElement?.id === "cg-voucher");
    const box = await page.evaluate(() => { const rect = document.activeElement.getBoundingClientRect(); return { top: rect.top, bottom: rect.bottom, height: innerHeight }; });
    assert.ok(box.top >= 0 && box.bottom <= box.height, `${id}: título do voucher visível ${JSON.stringify(box)}`);
    assert.equal(await page.locator("#guide-tab-rules").getAttribute("aria-selected"), "true", `${id}: aba de regras`);
    assert.equal(await sameDocument(page), before, `${id}: Guia do curso sem recarregar`);
    // Atalho de volta pelo Guia do curso.
    await page.getByRole("link", { name: /Guia da certificação CLF-C02/ }).click();
    await guideHeading(page).waitFor();
  }
});

test("G3: a Jornada oferece o atalho do guia; com simulado em condições de prova, o guia não aparece nem pela URL", async (t) => {
  const { page, prefix } = await open(t);
  await page.goto(prefix + new URLSearchParams({ jornada: "clf-c02" }));
  const shortcut = page.getByRole("link", { name: /Guia da certificação: prova, agendamento/ });
  await shortcut.click();
  await guideHeading(page).waitFor();

  const [exam] = practiceExamsFor("clf-c02", "easy");
  const model = freshPractice(exam.id);
  startPractice(model, { mode: "exam" }, Date.now() - 1000);
  const guarded = await open(t, { records: { [practiceKey(learner.email, exam.id)]: model } });
  await guarded.page.goto(guarded.prefix + new URLSearchParams({ simulados: guideRoute }));
  await guideHeading(guarded.page).waitFor();
  await guarded.page.getByRole("heading", { name: "Simulado em andamento", exact: true }).waitFor();
  assert.equal(await guarded.page.locator(".cert-guide, [data-guide-quiz], [data-guide-checklist]").count(), 0, "nenhum conteúdo do guia durante a avaliação");
  const resume = guarded.page.getByRole("link", { name: "Continuar simulado", exact: true });
  assert.equal(new URL(await resume.getAttribute("href"), origin).searchParams.get("simulados"), practiceExamPath(exam));
  await guarded.page.goto(guarded.prefix + new URLSearchParams({ jornada: "clf-c02" }));
  await guarded.page.getByRole("heading", { name: "Minha jornada de estudos", level: 1 }).waitFor();
  assert.equal(await guarded.page.getByRole("link", { name: /Guia da certificação/ }).count(), 0, "sem atalho do guia durante a avaliação");
});

test("G4: no shell, a 320 px com texto a 200%, o guia cabe sem palavra partida; exemplos e checklist não gravam nada", async (t) => {
  for (const scheme of ["light", "dark"]) {
    const { page, prefix } = await open(t, { width: 320, height: 700, text: 2, scheme });
    await page.goto(prefix + new URLSearchParams({ simulados: guideRoute }));
    await guideHeading(page).waitFor();
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    await page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
    const quiz = page.locator("[data-guide-quiz]").first();
    await quiz.locator("input").nth(1).check();
    assert.equal(await page.locator("[data-feedback]:visible").count(), 0, `${scheme}: explicação só depois de confirmar`);
    await quiz.getByRole("button", { name: "Confirmar", exact: true }).click();
    assert.equal(await quiz.locator("[data-feedback]:visible").count(), 4);
    const box = page.locator("[data-guide-checklist] input").first();
    await box.focus();
    await page.keyboard.press("Space");
    assert.equal(await box.isChecked(), true);
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), keys, `${scheme}: nada gravado`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${scheme}: sem rolagem horizontal`);
    const split = await page.evaluate(() => {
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
    });
    assert.deepEqual(split, [], `${scheme}: palavras partidas`);
  }
});

// Achado da Codex OP 4 (#170 → #171): partindo de tudo recolhido, "Consultar cancelamento e reagendamento" abria só o
// módulo de Políticas; o detalhe de destino ficava fechado e o foco no corpo da página. Agora o destino abre e recebe o
// foco, os demais detalhes continuam fechados, e Voltar devolve o foco ao link acionado (com Agendamento aberto).
test("G5: link interno abre e foca o detalhe de destino; voltar devolve o foco ao link, por clique, toque e teclado", async (t) => {
  const profiles = [
    { label: "clique 1440", options: {}, activate: (link) => link.click() },
    { label: "toque 390", options: { width: 390, height: 844, touch: true }, activate: (link) => link.tap() },
    { label: "teclado 320 Escuro 200%", options: { width: 320, height: 844, scheme: "dark", text: 2 }, activate: async (link) => { await link.focus(); await link.press("Enter"); } },
  ];
  for (const { label, options, activate } of profiles) {
    await t.test(label, async (t) => {
      const { page, prefix } = await open(t, options);
      await page.goto(prefix + new URLSearchParams({ simulados: guideRoute }));
      await guideHeading(page).waitFor();
      if (options.text) assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px", "texto a 200%");
      const before = await sameDocument(page);
      // Abre só o caminho até o link: módulo Agendamento e a seção que o contém.
      const link = page.locator('[data-guide-section="policies/cancelamento-e-reagendamento"]');
      await page.locator("#guia-scheduling > summary").click();
      await page.evaluate(() => {
        const link = document.querySelector('[data-guide-section="policies/cancelamento-e-reagendamento"]');
        for (let details = link.closest("details"); details; details = details.parentElement?.closest("details")) details.open = true;
      });
      assert.equal(await page.evaluate(() => document.querySelector("#guia-policies").open), false, `${label}: Políticas começa recolhido`);
      await activate(link);
      const target = page.locator("#guia-policies-cancelamento-e-reagendamento");
      await page.waitForFunction(() => document.activeElement?.closest("#guia-policies-cancelamento-e-reagendamento"));
      const state = await page.evaluate(() => {
        const section = document.querySelector("#guia-policies-cancelamento-e-reagendamento");
        const details = section.querySelector(":scope > details");
        const body = section.querySelector(".cert-guide-section-body");
        const others = [...document.querySelectorAll("#guia-policies .cert-guide-section > details")].filter((item) => item !== details && item.open).length;
        return { module: document.querySelector("#guia-policies").open, open: details?.open ?? true, focusSummary: document.activeElement === (details?.querySelector(":scope > summary") ?? section.querySelector("h4")),
          bodyVisible: body.getBoundingClientRect().height > 0 && body.checkVisibility(), others, hash: location.hash };
      });
      assert.deepEqual(state, { module: true, open: true, focusSummary: true, bodyVisible: true, others: 0, hash: "#guia-policies-cancelamento-e-reagendamento" }, label);
      assert.ok(await target.locator("h4").isVisible(), `${label}: título do destino visível`);
      assert.equal(await sameDocument(page), before, `${label}: sem recarregar`);
      // Voltar: Agendamento e a seção de origem abertos, foco no link acionado e visível.
      await page.goBack();
      await page.waitForFunction(() => document.activeElement?.matches('[data-guide-section="policies/cancelamento-e-reagendamento"]'));
      assert.ok(await link.isVisible(), `${label}: link de origem visível`);
      assert.equal(await page.evaluate(() => document.querySelector("#guia-scheduling").open), true, `${label}: Agendamento aberto`);
      assert.equal(new URL(page.url()).hash, "", `${label}: voltar sai do fragmento`);
      // Avançar: o destino volta aberto e focado.
      await page.goForward();
      await page.waitForFunction(() => document.activeElement?.closest("#guia-policies-cancelamento-e-reagendamento"));
      assert.equal(await sameDocument(page), before, `${label}: voltar e avançar sem recarregar`);
    });
  }
});
