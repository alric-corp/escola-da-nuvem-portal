import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

// Exige `npm run build` antes: os arquivos adaptive-* vêm do dist, como em produção.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/treino-teste/";
const learner = { userId: "aluna-adaptativa-teste", email: "estudante@example.test", roles: ["student"] };
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function open(t, scenario, {
  width = 1440, height = 1000, scheme = "light", zoom = 1, touch = false, query = "",
  pageOrigin = origin, adaptiveLearning,
} = {}) {
  const context = await browser.newContext({
    locale: "pt-BR", colorScheme: scheme, viewport: { width, height }, hasTouch: touch, serviceWorkers: "block",
  });
  const page = await context.newPage();
  const errors = [], outside = [], requested = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(outside, []);
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript(() => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "adaptive-teste", expires: Date.now() + 86_400_000 }));
    }
  });
  await context.route("**/*", async (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== pageOrigin) { outside.push(target.href); return intercept.abort(); }
    requested.push(target.pathname + target.search);
    if (target.pathname === prefix + "config.json") {
      return intercept.fulfill({ json: { apiUrl: pageOrigin + "/api", adaptiveLearning } });
    }
    if (target.pathname === "/api/me") return intercept.fulfill({ json: learner });
    if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
    if (pageOrigin !== origin) {
      // O navegador mantém a origem sintética; só o servidor local fornece os arquivos.
      const response = await intercept.fetch({ url: origin + target.pathname + target.search, maxRedirects: 0 });
      return intercept.fulfill({ response });
    }
    return intercept.continue();
  });
  const url = `${pageOrigin}${prefix}?jornada=clf-c02${scenario ? `&adaptiveFixture=${scenario}` : ""}${query}`;
  await page.goto(url);
  return { page, requested, url };
}

const panel = (page) => page.locator(".adaptive-v2");
const adaptiveRequests = (requested) => requested.filter((url) =>
  /\/adaptive-|\/learning-editorial\/|[?&]kind=adaptive-attempt(?:&|$)/.test(url));
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const targets = (page) => page.evaluate(() => [...document.querySelectorAll(".adaptive-v2 :is(button, select, a.text-link, .adaptive-v2-choice)")]
  .filter((node) => node.getClientRects().length).map((node) => ({ name: node.textContent.trim().slice(0, 30), h: node.getBoundingClientRect().height }))
  .filter(({ h }) => h < 43.5));
const evidence = async (page, name) => {
  if (!process.env.ADAPTIVE_UI_EVIDENCE) return;
  await mkdir(process.env.ADAPTIVE_UI_EVIDENCE, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; document.activeElement?.blur(); });
  await page.screenshot({ path: path.join(process.env.ADAPTIVE_UI_EVIDENCE, name + ".png"), animations: "disabled" });
};

test("sem fixture a Jornada não mostra o treino personalizado nem carrega seus módulos", async (t) => {
  const { page, requested } = await open(t, "");
  await page.getByRole("heading", { name: "Minha jornada de estudos", level: 1 }).waitFor();
  await page.waitForTimeout(400);
  assert.equal(await page.locator("[data-adaptive-slot], .adaptive-v2").count(), 0);
  assert.ok(!requested.some((url) => url.includes("adaptive-")));
});

test("#106 P3-1 · origem fora de loopback ignora a fixture com opt-in fechado", async (t) => {
  const pageOrigin = "https://portal.example.test";
  const { page, requested, url } = await open(t, "S01", { pageOrigin, adaptiveLearning: false });
  assert.equal(page.url(), url);
  await page.getByRole("heading", { name: "Progresso de estudos", level: 2 }).waitFor();
  await page.waitForLoadState("networkidle");
  assert.deepEqual({
    nodes: await page.locator("[data-adaptive-slot], .adaptive-v2").count(),
    requests: adaptiveRequests(requested),
  }, { nodes: 0, requests: [] });
});

test("entrada compacta na Jornada, sem novo menu, e fluxo de prévia, início explícito, resposta e retomada", async (t) => {
  const { page, requested, url } = await open(t, "S01", { adaptiveLearning: false });
  const section = panel(page);
  await section.getByRole("heading", { name: "Treino personalizado", level: 2 }).waitFor();
  assert.ok(adaptiveRequests(requested).includes(prefix + "adaptive-learning-v2.js"));
  const menu = await page.getByRole("navigation", { name: "Menu principal" }).innerText();
  assert.doesNotMatch(menu, /Treino personalizado/);
  assert.equal(await section.locator("form").count(), 0);
  await section.getByRole("button", { name: "Montar treino personalizado" }).click();
  await section.getByRole("radio", { name: "20 questões" }).check();
  await section.getByRole("button", { name: "Ver prévia", exact: true }).click();
  await section.getByRole("heading", { name: "Prévia do treino de 20 questões" }).waitFor();
  assert.ok(await section.getByText("sem evidência de exposição no histórico disponível").first().isVisible());
  assert.equal(await page.evaluate(() => document.activeElement.id), "adaptive-v2-stage-title");
  assert.equal(await section.locator(".adaptive-v2-slot").count(), 0, "a prévia não inicia a sessão");
  await evidence(page, "previa-desktop-claro");
  await section.getByRole("button", { name: "Iniciar treino" }).click();
  await section.getByRole("heading", { name: "Treino personalizado · Prática" }).waitFor();
  assert.equal(await section.locator(".adaptive-v2-slot").count(), 20);
  await section.getByRole("radio", { name: /Alternativa B da questão 1/ }).check();
  await section.getByText("Alterações confirmadas na sua conta.").waitFor();
  await section.getByRole("button", { name: "Verificar resposta" }).click();
  await section.getByText("Resposta correta.").waitFor();
  await section.getByRole("button", { name: "Próxima" }).click();
  await evidence(page, "sessao-desktop-claro");
  await page.reload();
  await section.getByRole("button", { name: /Retomar treino personalizado/ }).click();
  await section.getByText("Questão 2 de 20").waitFor();
  await section.getByRole("button", { name: "Anterior" }).click();
  assert.ok(await section.getByRole("radio", { name: /Alternativa B da questão 1/ }).isChecked());
  assert.ok(url.includes("adaptiveFixture=S01"));
  await section.getByRole("button", { name: "Concluir treino" }).click();
  await section.getByText(/Concluir mesmo assim\?/).waitFor();
  await section.getByRole("button", { name: "Confirmar e concluir" }).click();
  await section.getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
  await section.getByText(/separado dos simulados completos/).waitFor();
  await evidence(page, "resultado-desktop-claro");
});

test("teclado: abrir, escolher e iniciar apenas com Tab, setas, Enter e Espaço", async (t) => {
  const { page } = await open(t, "S01");
  const section = panel(page);
  await section.getByRole("button", { name: "Montar treino personalizado" }).focus();
  await page.keyboard.press("Enter");
  await section.getByRole("radio", { name: "10 questões" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.ok(await section.getByRole("radio", { name: "20 questões" }).isChecked());
  assert.equal(await page.evaluate(() => document.activeElement.id), "adaptive-v2-count-20", "o foco acompanha a seleção depois do render");
  await section.getByRole("radio", { name: "Exame" }).focus();
  await page.keyboard.press("Space");
  await section.getByLabel("Duração do exame").selectOption("135");
  await section.getByRole("button", { name: "Ver prévia", exact: true }).focus();
  await page.keyboard.press("Enter");
  await section.getByText("Exame · 135 minutos").waitFor();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "adaptive-v2-start");
  await page.keyboard.press("Enter");
  await section.locator("[data-adaptive-timer]").waitFor();
  assert.match(await section.locator("[data-adaptive-timer]").innerText(), /^2:(14|15):\d\d$/);
  assert.equal(await section.getByRole("button", { name: "Verificar resposta" }).count(), 0);
  const visible = await section.innerText();
  assert.doesNotMatch(visible, /Segurança e conformidade|Tecnologia e serviços de nuvem|Cobrança, preços e suporte|Conceitos de nuvem/);
  assert.equal(await section.locator(".adaptive-v2-theme").count(), 0);
});

test("exame: o tempo encerrado leva ao resultado com as respostas confirmadas", async (t) => {
  const { page } = await open(t, "S01", { query: "&adaptiveExamMs=2500" });
  const section = panel(page);
  await section.getByRole("button", { name: "Montar treino personalizado" }).click();
  await section.getByRole("radio", { name: "Exame" }).check();
  await section.getByRole("button", { name: "Ver prévia", exact: true }).click();
  await section.getByRole("button", { name: "Iniciar treino" }).click();
  await section.getByRole("radio", { name: /Alternativa B da questão 1/ }).check();
  await section.getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor({ timeout: 8000 });
  await section.getByText("O tempo do exame terminou.").waitFor();
  await section.getByText(/Acertos\s*1 de 10 questões/).waitFor();
});

test("estados de sincronização, vazios e indisponíveis são legíveis e não habilitam o início", async (t) => {
  const offline = await open(t, "S01", { query: "&adaptiveSync=offline" });
  let section = panel(offline.page);
  await section.getByRole("button", { name: "Montar treino personalizado" }).click();
  await section.getByRole("button", { name: "Ver prévia", exact: true }).click();
  await section.getByRole("button", { name: "Iniciar treino" }).click();
  await section.getByRole("radio", { name: /Alternativa B da questão 1/ }).check();
  await section.locator('[data-adaptive-sync="offline"]').waitFor();
  assert.ok(await section.getByRole("radio", { name: /Alternativa B da questão 1/ }).isChecked());
  assert.ok(await section.getByText(/Sem conexão\. Suas respostas ficam neste navegador/).isVisible());

  for (const [name, text] of [["S00", /pelo menos 3 respostas completas/], ["S04", /histórico de questões já vistas/], ["legacy", /ainda não está disponível/]]) {
    const { page } = await open(t, name);
    section = panel(page);
    await section.getByText(text).waitFor();
    assert.equal(await section.getByRole("button", { name: "Montar treino personalizado" }).count(), 0, name);
    assert.ok(await section.getByRole("link", { name: "Abrir o treino existente" }).isVisible(), name);
  }
  const small = await open(t, "S03d");
  section = panel(small.page);
  await section.getByRole("button", { name: "Montar treino personalizado" }).click();
  await section.getByRole("button", { name: "Ver prévia", exact: true }).click();
  await section.getByText("Ainda não há questões suficientes").waitFor();
  assert.equal(await section.getByRole("button", { name: "Iniciar treino" }).count(), 0);
});

test("rollback com revisão indisponível bloqueia a edição e permite concluir", async (t) => {
  const { page } = await open(t, "S11");
  const section = panel(page);
  await section.getByRole("button", { name: /Retomar treino personalizado/ }).click();
  await section.getByRole("alert").getByText(/conteúdo exato desta questão não está disponível/).waitFor();
  assert.equal(await section.getByRole("radio").count(), 0);
  await section.getByRole("button", { name: "Concluir treino" }).click();
  await section.getByRole("button", { name: "Confirmar e concluir" }).click();
  await section.getByRole("heading", { name: "Resultado do treino personalizado" }).waitFor();
});

for (const [label, options] of [
  ["1440 claro", { width: 1440 }],
  ["390 escuro", { width: 390, height: 800, scheme: "dark", touch: true }],
  ["320 claro", { width: 320, height: 700, touch: true }],
  ["320 escuro texto 200%", { width: 320, height: 700, scheme: "dark", zoom: 2, touch: true }],
]) {
  test(`layout ${label}: sem rolagem horizontal, alvos de 44 px e foco visível`, async (t) => {
    const { page } = await open(t, "S02b", options);
    const section = panel(page);
    const suffix = label.replaceAll(" ", "-");
    await section.getByRole("button", { name: "Montar treino personalizado" }).click();
    assert.deepEqual(await targets(page), [], "formulário");
    await section.getByRole("button", { name: "Ver prévia", exact: true }).click();
    await section.getByRole("heading", { name: /Prévia do treino/ }).waitFor();
    assert.ok(await section.getByText(/limite de 70% por tema foi relaxado/).isVisible());
    assert.ok(await fits(page), "prévia");
    assert.ok(await page.locator(".adaptive-v2-facts dd").first().evaluate((n) => parseFloat(getComputedStyle(n).fontSize) <= 18 * (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16)), "fatos em corpo de texto");
    assert.deepEqual(await targets(page), [], "prévia");
    await evidence(page, `previa-${suffix}`);
    await section.getByRole("button", { name: "Iniciar treino" }).click();
    await section.getByRole("heading", { name: "Treino personalizado · Prática" }).waitFor();
    assert.ok(await fits(page), "sessão");
    assert.deepEqual(await targets(page), [], "sessão");
    await section.getByRole("radio", { name: /Alternativa B/ }).first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return { tag: document.activeElement.tagName, type: document.activeElement.type, style: style.outlineStyle, width: style.outlineWidth, shadow: style.boxShadow };
    });
    assert.ok(outline.style !== "none" && parseFloat(outline.width) >= 2, `foco visível ${JSON.stringify(outline)}`);
    await evidence(page, `sessao-${suffix}`);
  });
}
