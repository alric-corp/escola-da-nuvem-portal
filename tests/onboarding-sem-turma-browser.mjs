// #230: primeiro acesso da conta de aluno sem turma vinculada. A preparação AWS é a área principal, e o
// acompanhamento acadêmico vira um bloco secundário. Aluno com turma, instrutor e administrador seguem como antes.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/onboarding-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const data = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(data);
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

const student = (id) => ({ userId: id, email: `${id}@example.test`, roles: ["student"] });
const linked = [{ code: "BRSA0267", canTeach: false }];
const report = {
  student: { id: "1", name: "Ana Teste", email: "aluna-com-turma@example.test", kc: 70, lab: 100, total: 85, completed: 1,
    pending: 0, progress: 100, status: "ok", activities: [] },
  students: [], publication: { id: "p1", publishedAt: "2026-12-01T12:00:00Z", filename: "notas.csv" },
  updatedAt: "2026-12-01T12:00:00Z", updateKind: "publish", history: [],
};
const oldHeading = "Ainda não encontramos notas para esta conta";
const academicLabels = ["Meu desempenho", "Minhas atividades", "Meu histórico"];

// Conta simulada: /api/me e /api/cohorts respondem pela conta; o relatório da turma, quando houver. `account.cohorts`
// pode mudar durante o teste, como quando a turma aparece depois de "Verificar novamente".
async function open(t, account, { width = 1440, height = 1000, zoom = 1, scheme = "light", hasTouch = false, cohortsDelay = 0 } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: scheme, viewport: { width, height }, hasTouch });
  const page = await context.newPage();
  const errors = [], outside = [];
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
    if (!localStorage.getItem("avanca.session"))
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "onboarding-teste", expires: Date.now() + 86_400_000 }));
  });
  await context.route("**/*", async (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: { apiUrl: origin + "/api" } });
    if (target.pathname === "/api/me") return intercept.fulfill({ json: account.me });
    if (target.pathname === "/api/cohorts") {
      if (cohortsDelay) await new Promise((resolve) => setTimeout(resolve, cohortsDelay));
      return intercept.fulfill({ json: { cohorts: account.cohorts } });
    }
    if (/^\/api\/cohorts\/[^/]+\/report$/.test(target.pathname)) return intercept.fulfill({ json: report });
    return intercept.continue();
  });
  await page.goto(origin + prefix);
  return page;
}

const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const main = (page) => page.locator("main");
// O grupo "Minha turma": no computador, dentro do menu principal; no celular, na folha aberta pelo botão "Minha turma".
async function classDestinations(page) {
  const trigger = page.locator("#student-class-sheet-trigger");
  if (await trigger.isVisible()) {
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Minha turma", exact: true });
    await sheet.waitFor();
    return sheet;
  }
  return page.locator(".student-academic-nav");
}
// O nome de cada destino como o leitor de tela recebe: o rótulo acessível ou o texto sem as partes com aria-hidden.
const destinationNames = async (scope) => (await scope.locator("[data-view]").evaluateAll((nodes) => nodes.map((node) => {
  if (node.getAttribute("aria-label")) return node.getAttribute("aria-label");
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
  return copy.textContent.trim().replace(/\s+/g, " ");
})));

test("sem turma, a primeira tela começa pela preparação, com uma ação principal e sem tom de erro", async (t) => {
  const page = await open(t, { me: student("aluna-sem-turma"), cohorts: [] });
  await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
  await page.getByText("Sua preparação para o Cloud Practitioner já está disponível.", { exact: true }).waitFor();
  assert.equal(await main(page).locator(".button.primary").count(), 1);
  assert.equal(await main(page).locator(".button.primary").innerText(), "Começar minha preparação");
  assert.equal(await page.getByRole("heading", { name: oldHeading }).count(), 0);
  assert.equal(await page.getByRole("alert").count(), 0);
  assert.match(await page.locator(".onboarding-academic").innerText(), /aluna-sem-turma@example\.test/);
  for (const name of ["Verificar novamente", "Entrar com outra conta"])
    assert.equal(await page.locator(".onboarding-academic").getByRole("button", { name, exact: true }).count(), 1, name);
  await page.getByRole("button", { name: "Começar minha preparação", exact: true }).click();
  await page.locator(".study-journey").waitFor();
});

test("sem turma, o grupo Minha turma tem uma entrada só para o acompanhamento acadêmico, mais Guia e Feedback", async (t) => {
  for (const profile of [{ width: 1440 }, { width: 390, height: 844, hasTouch: true, scheme: "dark" }]) {
    const page = await open(t, { me: student("aluna-sem-turma"), cohorts: [] }, profile);
    await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
    const scope = await classDestinations(page);
    assert.deepEqual(await destinationNames(scope), ["Acompanhamento acadêmico", "Guia do curso", "Feedback"], `${profile.width} px`);
    const entry = scope.getByRole("button", { name: "Acompanhamento acadêmico", exact: true });
    if (profile.hasTouch) await entry.tap(); else await entry.click();
    await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
  }
});

test("com turma, o menu e o painel continuam como antes, sem lampejo do menu de quem não tem turma", async (t) => {
  const page = await open(t, { me: student("aluna-com-turma"), cohorts: linked }, { cohortsDelay: 600 });
  // Enquanto a lista de turmas não chega, a entrada única de quem não tem turma não pode aparecer.
  const seen = await page.evaluate(() => new Promise((resolve) => {
    let found = false;
    const check = () => { if ([...document.querySelectorAll("[data-view]")].some((node) => node.textContent.includes("Acompanhamento acadêmico"))) found = true; };
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    check();
    setTimeout(() => { observer.disconnect(); resolve(found); }, 1500);
  }));
  assert.equal(seen, false, "o menu de quem não tem turma apareceu para quem tem turma");
  const scope = await classDestinations(page);
  for (const name of academicLabels) assert.equal(await scope.getByRole("button", { name, exact: true }).count(), 1, name);
  assert.equal(await scope.getByRole("button", { name: "Acompanhamento acadêmico", exact: true }).count(), 0);
  assert.equal(await page.locator(".onboarding").count(), 0);
});

test("instrutor e administrador sem turma continuam com o primeiro acesso de antes", async (t) => {
  for (const role of ["instructor", "admin"]) {
    const page = await open(t, { me: { userId: role, email: `${role}@example.test`, roles: [role] }, cohorts: [] });
    await page.getByRole("heading", { name: oldHeading }).waitFor();
    assert.equal(await page.locator(".onboarding-academic").count(), 0, role);
    assert.equal(await main(page).getByRole("button", { name: "Começar minha preparação", exact: true }).count(), 0, role);
  }
});

test("Verificar novamente: quando a turma aparece, a conta passa ao menu e ao painel de quem tem turma", async (t) => {
  const account = { me: student("aluna-com-turma"), cohorts: [] };
  const page = await open(t, account);
  await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
  account.cohorts = linked;
  await page.locator(".onboarding-academic").getByRole("button", { name: "Verificar novamente", exact: true }).click();
  await page.locator(".onboarding").waitFor({ state: "detached" });
  const scope = await classDestinations(page);
  for (const name of academicLabels) assert.equal(await scope.getByRole("button", { name, exact: true }).count(), 1, name);
});

test("a 320 px com texto a 200%, nos dois temas, a página cabe na tela e funciona por teclado e por toque", async (t) => {
  for (const scheme of ["light", "dark"]) {
    const page = await open(t, { me: student("aluna-sem-turma"), cohorts: [] }, { width: 320, height: 800, zoom: 2, scheme, hasTouch: scheme === "dark" });
    await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
    assert.ok(await fits(page), `${scheme}: rolagem horizontal`);
    const start = page.getByRole("button", { name: "Começar minha preparação", exact: true });
    if (scheme === "dark") await start.tap();
    else {
      await start.focus();
      await page.keyboard.press("Enter");
    }
    await page.locator(".study-journey").waitFor();
  }
});

// #230/7904217347: com texto a 200%, os botões do primeiro acesso ficam dentro do painel, com e sem candidatura a
// instrutor, antes e depois do pedido. A regra antiga (`white-space: nowrap` sem limite de largura) alargava a página.
async function buttonsFit(page) {
  return page.evaluate(() => ({
    page: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    buttons: [...document.querySelectorAll(".onboarding .button")].map((button) => {
      const panel = button.closest(".panel").getBoundingClientRect(), box = button.getBoundingClientRect();
      return { name: button.textContent.trim(), inPanel: box.left >= panel.left - 1 && box.right <= panel.right + 1,
        textInside: button.scrollWidth <= button.clientWidth + 1 };
    }),
  }));
}
function assertFits(result, label) {
  assert.ok(result.page, `${label}: rolagem horizontal`);
  assert.ok(result.buttons.length >= 2, `${label}: botões do painel`);
  for (const button of result.buttons) {
    assert.ok(button.inPanel, `${label}: «${button.name}» passa da borda do painel`);
    assert.ok(button.textInside, `${label}: o texto de «${button.name}» passa da caixa do botão`);
  }
}

test("a 320 e 390 px com texto a 200%, os botões do primeiro acesso cabem no painel, antes e depois do pedido de instrutor", async (t) => {
  const profiles = [{ width: 320, height: 640, zoom: 2 }, { width: 320, height: 800, zoom: 2, scheme: "dark" },
    { width: 390, height: 844, zoom: 2, hasTouch: true }, { width: 320, height: 640 }];
  for (const candidate of [false, true]) for (const profile of profiles) {
    const label = `${candidate ? "candidata" : "sem candidatura"}, ${profile.width}×${profile.height} a ${(profile.zoom ?? 1) * 100}%`;
    const account = { me: { ...student("aluna-sem-turma"), instructorCandidate: candidate }, cohorts: [] };
    const page = await open(t, account, profile);
    const posts = [];
    await page.route("**/api/access-request", (intercept) => {
      posts.push(intercept.request().method());
      account.me = { ...account.me, request: { status: "pending" } };
      return intercept.fulfill({ json: { status: "pending" } });
    });
    await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
    assertFits(await buttonsFit(page), `${label}, antes`);
    const request = page.locator(".onboarding [data-action=request]");
    assert.equal(await request.count(), candidate ? 1 : 0, label);
    if (!candidate) continue;
    // Por teclado: o botão focado fica inteiro na largura da tela, com o anel de foco visível.
    await page.locator(".onboarding [data-action=switch-account]").focus();
    await page.keyboard.press("Tab");
    const focused = await request.evaluate((button) => {
      const box = button.getBoundingClientRect(), style = getComputedStyle(button);
      return { active: document.activeElement === button, inside: box.left >= -1 && box.right <= innerWidth + 1,
        ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 };
    });
    assert.deepEqual(focused, { active: true, inside: true, ring: true }, `${label}: foco no botão de instrutor`);
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor();
    assert.deepEqual(posts, ["POST"], label);
    assertFits(await buttonsFit(page), `${label}, depois`);
  }
});

test("a 1440 px, a regra do primeiro acesso não muda o tamanho dos botões", async (t) => {
  const page = await open(t, { me: { ...student("aluna-sem-turma"), instructorCandidate: true }, cohorts: [] });
  await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
  const sizes = () => page.locator(".onboarding .button").evaluateAll((buttons) => buttons.map((button) => {
    const box = button.getBoundingClientRect();
    return [button.textContent.trim(), Math.round(box.width), Math.round(box.height)];
  }));
  const current = await sizes();
  assert.equal(current.length, 3);
  // Controle: o mesmo painel com a regra global de botão, sem o limite do primeiro acesso.
  await page.addStyleTag({ content: ".onboarding .button { max-width: none; white-space: nowrap; }" });
  assert.deepEqual(current, await sizes());
  assert.ok(await fits(page));
});

const trail = (page) => page.locator(".location-context strong").innerText();
const preparation = ["Minha jornada de estudos", "Biblioteca AWS", "Simulados AWS", "Flashcards"];

test("sem turma, a trilha do topo diz Acompanhamento acadêmico e o rótulo do menu cabe na barra lateral", async (t) => {
  const page = await open(t, { me: student("aluna-sem-turma"), cohorts: [] }, { width: 1440 });
  await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
  assert.equal(await trail(page), "Acompanhamento acadêmico");
  const item = page.locator(".student-academic-nav [data-view=overview]");
  assert.equal(await item.locator(".nav-label").innerText(), "Acompanhamento");
  assert.equal(await item.getAttribute("aria-label"), "Acompanhamento acadêmico");
  const inside = await item.evaluate((node) => {
    const bar = node.closest("nav").getBoundingClientRect(), box = node.getBoundingClientRect();
    return box.left >= bar.left - 1 && box.right <= bar.right + 1 && node.scrollWidth <= node.clientWidth + 1;
  });
  assert.ok(inside, "o item ativo passa da barra lateral");
});

test("sem turma, Jornada, Biblioteca, Simulados e Flashcards têm acesso direto na tela, em cada largura", async (t) => {
  for (const profile of [{ width: 1440 }, { width: 1024 }, { width: 390, height: 844, hasTouch: true }, { width: 320, height: 800, zoom: 2 }]) {
    const page = await open(t, { me: student("aluna-sem-turma"), cohorts: [] }, profile);
    await page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
    const group = page.locator(".student-preparation-nav");
    assert.deepEqual(await destinationNames(group), preparation, `${profile.width} px`);
    for (const name of preparation) assert.ok(await group.getByRole("button", { name, exact: true }).isVisible(), `${profile.width} px: ${name}`);
    assert.ok(await fits(page), `${profile.width} px: rolagem horizontal`);
  }
});

test("com turma, a trilha do topo continua Meu desempenho", async (t) => {
  const page = await open(t, { me: student("aluna-com-turma"), cohorts: linked });
  await page.locator(".student-academic-nav [data-view=overview]").waitFor();
  assert.equal(await trail(page), "Meu desempenho");
});
