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
  // Identidade, seis indicadores, quatro domínios com ícone, dúvidas frequentes e as cinco etapas.
  assert.ok(await page.locator(".cert-guide-badge").isVisible());
  assert.deepEqual(await page.locator(".cert-guide-indicators dt").allInnerTexts(), ["Nível", "Duração", "Questões", "Preço de referência", "Aprovação", "Validade"]);
  await page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
  assert.equal(await page.locator(".cert-guide-domains li").count(), 4);
  assert.equal(await page.locator(".cert-guide-domains .cert-guide-icon svg").count(), 4);
  assert.deepEqual(await page.locator(".cert-guide-stage").evaluateAll((items) => items.map((item) => item.id)),
    ["guia-entender", "guia-agendar", "guia-preparar", "guia-realizar", "guia-depois"]);
  assert.equal(await page.locator("[data-guide-answer]").count(), 10);
  // Trilha das etapas (antes, no dia e depois), resultado, aprovado e não aprovado, recertificação (#171).
  assert.deepEqual(await page.locator(".cert-guide-trail a").allInnerTexts(), ["Entender", "Agendar", "Preparar", "Fazer a prova", "Depois"]);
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

test("G6: o link direto e a recarga revelam a seção do Guia sem acrescentar entradas ao histórico", async (t) => {
  const { page, prefix } = await open(t, { width: 390, height: 844, touch: true });
  const guide = prefix + new URLSearchParams({ simulados: guideRoute });
  const expectSection = async (tab, id) => {
    await tab.locator(`#${id} > details > summary:focus`).waitFor();
    assert.ok(await tab.locator(`#${id} .cert-guide-section-body`).isVisible());
    assert.equal(new URL(tab.url()).hash, "#" + id);
  };
  await page.goto(guide);
  const voucher = page.locator('[data-guide-answer="scheduling/voucher"]');
  await voucher.tap();
  await expectSection(page, "guia-scheduling-voucher");
  const entries = await page.evaluate(() => history.length);
  await page.reload();
  await expectSection(page, "guia-scheduling-voucher");
  assert.equal(await page.evaluate(() => history.length), entries);
  // Ao voltar, o foco retorna ao atalho usado. Ao recarregar, vale o fragmento da URL.
  const documents = page.locator('[data-guide-answer="scheduling/documentacao-e-idiomas"]');
  await documents.tap();
  await expectSection(page, "guia-scheduling-documentacao-e-idiomas");
  await page.goBack();
  await page.locator('[data-guide-answer="scheduling/documentacao-e-idiomas"]:focus').waitFor();
  assert.equal(new URL(page.url()).hash, "#guia-scheduling-voucher");
  await page.reload();
  await expectSection(page, "guia-scheduling-voucher");
  await page.goBack();
  await page.locator('[data-guide-answer="scheduling/voucher"]:focus').waitFor();
  // A entrada intermediária é destino ao avançar e origem ao voltar.
  await page.goForward();
  await expectSection(page, "guia-scheduling-voucher");
  await page.goForward();
  await expectSection(page, "guia-scheduling-documentacao-e-idiomas");
  assert.equal(await page.evaluate(() => history.length), entries + 1);

  const tab = await page.context().newPage();
  await tab.goto(guide + "#guia-exam-formatos");
  await expectSection(tab, "guia-exam-formatos");
  await tab.goto(guide + "#guia-inexistente");
  await tab.locator("main h1:focus").waitFor();
  assert.equal(await tab.locator(".cert-guide-stage[open]").count(), 1);
});

test("G7: Voltar da Biblioteca ou Jornada mantém o caminho pelos atalhos do Guia", async (t) => {
  for (const destination of ["library", "journey"]) {
    const { page, prefix } = await open(t, { width: 390, height: 844 });
    // Exercita também o retorno em navegadores sem a Navigation API.
    if (destination === "journey") await page.addInitScript(() => Object.defineProperty(window, "navigation", { value: undefined }));
    await page.goto(prefix + new URLSearchParams({ simulados: guideRoute }));
    const voucher = '[data-guide-answer="scheduling/voucher"]';
    const result = '[data-guide-answer="policies/resultado-nao-aprovado"]';
    const section = "#guia-policies-resultado-nao-aprovado";
    if (destination === "journey") await page.locator(voucher).press("Enter");
    await page.locator(result).press("Enter");
    await page.locator(`${section} [data-guide-destination="${destination}"]`).click();
    await page.locator(".cert-guide").waitFor({ state: "detached" });
    const entries = await page.evaluate(() => history.length);
    await page.goBack();
    await page.locator(`${section} > details > summary:focus`).waitFor();
    if (destination === "journey") {
      await page.reload();
      await page.locator(`${section} > details > summary:focus`).waitFor();
    }
    await page.goBack();
    await page.locator(result + ":focus").waitFor();
    assert.ok(await page.locator(result).evaluate((link) => {
      const box = link.getBoundingClientRect();
      return box.top >= 0 && box.bottom <= innerHeight && link.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    }), "o atalho de origem está visível e descoberto no segundo Voltar");
    if (destination === "journey") {
      await page.goBack();
      await page.locator(voucher + ":focus").waitFor();
      await page.goForward();
      await page.locator("#guia-scheduling-voucher > details > summary:focus").waitFor();
    }
    await page.goForward();
    await page.locator(`${section} > details > summary:focus`).waitFor();
    assert.equal(await page.evaluate(() => history.length), entries);
  }
});

test("G8: Voltar para uma seção aberta à mão recupera o controle que levou a outra área", async (t) => {
  const { page, prefix } = await open(t, { width: 390, height: 844, touch: true });
  const guide = prefix + new URLSearchParams({ simulados: guideRoute });
  for (const [section, destination, fragment = ""] of [
    ["exam-dominios", "tasks"], ["exam-estrategia", "practice"], ["scheduling-voucher", "course-guide"],
    ["policies-resultado-nao-aprovado", "library"], ["policies-resultado-nao-aprovado", "practice"],
    ["policies-resultado-nao-aprovado", "journey"],
    ["exam-dominios", "tasks", "#guia-exam-formatos"],
  ]) {
    await page.goto(guide + fragment);
    await guideHeading(page).waitFor();
    if (fragment) await page.locator(fragment + " > details > summary:focus").waitFor();
    const details = page.locator(`#guia-${section} > details`);
    const stage = page.locator(".cert-guide-stage").filter({ has: details });
    if (!await stage.evaluate((item) => item.open)) await stage.locator(":scope > summary").tap();
    await details.locator(":scope > summary").tap();
    const selector = `#guia-${section} [data-guide-destination="${destination}"]`;
    await page.locator(selector).tap();
    await page.locator(".cert-guide").waitFor({ state: "detached" });
    const target = page.url();
    const entries = await page.evaluate(() => history.length);
    await page.goBack();
    await guideHeading(page).waitFor();
    await page.locator(selector + ":focus").waitFor();
    assert.ok(await page.locator(selector).evaluate((control) => {
      const box = control.getBoundingClientRect();
      return control.checkVisibility() && control.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    }), selector);
    assert.equal(page.url(), guide + fragment);
    await page.goForward();
    await page.locator(".cert-guide").waitFor({ state: "detached" });
    assert.equal(page.url(), target);
    assert.equal(await page.evaluate(() => history.length), entries);
  }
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

// Achado da Codex OP 4 (#170 → #171): "Consultar cancelamento e reagendamento" abria só o cartão; o detalhe de destino
// ficava fechado e o foco no corpo da página. O destino abre e recebe o foco, os demais detalhes continuam fechados, e
// Voltar devolve o foco ao link acionado. O mesmo vale para os atalhos de dúvidas, cujo destino está numa etapa recolhida.
const jumps = [
  { name: "link entre seções", link: '[data-guide-section="policies/cancelamento-e-reagendamento"]', from: "#guia-agendar",
    stage: "guia-agendar", target: "guia-policies-cancelamento-e-reagendamento" },
  { name: "dúvida frequente", link: '[data-guide-answer="policies/resultado-aprovado"]', from: null,
    stage: "guia-depois", target: "guia-policies-resultado-aprovado" },
  { name: "link para outra etapa", link: '[data-guide-section="exam/formatos"]', from: "#guia-realizar",
    stage: "guia-entender", target: "guia-exam-formatos", closeFirst: "#guia-entender" },
];

test("G5: link interno abre e foca o detalhe de destino; voltar devolve o foco ao link, por clique, toque e teclado", async (t) => {
  const profiles = [
    { label: "clique 1440", options: {}, activate: (link) => link.click() },
    { label: "toque 390", options: { width: 390, height: 844, touch: true }, activate: (link) => link.tap() },
    { label: "teclado 320 Escuro 200%", options: { width: 320, height: 844, scheme: "dark", text: 2 }, activate: async (link) => { await link.focus(); await link.press("Enter"); } },
  ];
  for (const { label, options, activate } of profiles) {
    for (const jump of jumps) {
      const id = `${label} · ${jump.name}`;
      await t.test(id, async (t) => {
        const { page, prefix } = await open(t, options);
        await page.goto(prefix + new URLSearchParams({ simulados: guideRoute }));
        await guideHeading(page).waitFor();
        if (options.text) assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px", "texto a 200%");
        const before = await sameDocument(page);
        // Abre só o caminho até o link: a etapa e a seção que o contém.
        const link = page.locator(jump.link);
        if (jump.from) {
          await page.locator(`${jump.from} > summary`).click();
          await page.evaluate((selector) => {
            for (let details = document.querySelector(selector).closest("details"); details; details = details.parentElement?.closest("details")) details.open = true;
          }, jump.link);
        }
        if (jump.closeFirst) await page.evaluate((selector) => { document.querySelector(selector).open = false; }, jump.closeFirst);
        const startsClosed = await page.evaluate(({ stage, target }) => !document.getElementById(stage).open ||
          !document.querySelector(`#${target} > details`).open, jump);
        assert.ok(startsClosed, `${id}: o destino começa recolhido`);
        await activate(link);
        await page.waitForFunction((target) => document.activeElement?.closest(`#${target}`), jump.target);
        const state = await page.evaluate(({ stage, target }) => {
          const section = document.getElementById(target);
          const details = section.querySelector(":scope > details");
          const body = section.querySelector(".cert-guide-section-body");
          const others = [...document.querySelectorAll(`#${stage} .cert-guide-section > details`)].filter((item) => item !== details && item.open).length;
          const focus = document.activeElement.getBoundingClientRect();
          return { stage: document.getElementById(stage).open, open: details.open, focusSummary: document.activeElement === details.querySelector(":scope > summary"),
            bodyVisible: body.getBoundingClientRect().height > 0 && body.checkVisibility(), others, hash: location.hash,
            uncovered: document.activeElement.contains(document.elementFromPoint(focus.left + focus.width / 2, focus.top + focus.height / 2)) };
        }, jump);
        assert.deepEqual(state, { stage: true, open: true, focusSummary: true, bodyVisible: true, others: 0, hash: `#${jump.target}`, uncovered: true }, id);
        assert.equal(await sameDocument(page), before, `${id}: sem recarregar`);
        // Voltar: a origem reaberta, foco no link acionado e visível.
        await page.goBack();
        await page.waitForFunction((selector) => document.activeElement?.matches(selector), jump.link);
        assert.ok(await link.isVisible(), `${id}: link de origem visível`);
        assert.equal(new URL(page.url()).hash, "", `${id}: voltar sai do fragmento`);
        // Avançar: o destino volta aberto e focado.
        await page.goForward();
        await page.waitForFunction((target) => document.activeElement?.closest(`#${target}`), jump.target);
        assert.equal(await sameDocument(page), before, `${id}: voltar e avançar sem recarregar`);
      });
    }
  }
});
