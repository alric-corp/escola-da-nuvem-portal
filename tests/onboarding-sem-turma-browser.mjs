// #230: primeiro acesso da conta de aluno sem turma vinculada. A preparação AWS é a área principal, e o
// acompanhamento acadêmico vira um bloco secundário. Aluno com turma, instrutor e administrador seguem como antes.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../frontend/practice-content.js";
import { freshPractice, practiceKey, startPractice } from "../frontend/practice.js";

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
// pode mudar durante o teste, como quando a turma aparece depois de "Verificar novamente". `account.requestStatus` é a
// resposta do POST /api/access-request (200 grava o pedido na conta). Com `provider`, o config.json traz um provedor de
// login simulado na mesma origem, e /logout responde como a saída dele. `records` vai ao localStorage uma vez por aba,
// com a sessão `token`; `page.tokens` guarda o token de cada chamada à API, para conferir de quem ela é.
async function open(t, account, { width = 1440, height = 1000, zoom = 1, scheme = "light", hasTouch = false, cohortsDelay = 0,
  motion = "no-preference", provider = false, records = {}, token = "onboarding-teste" } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: scheme, reducedMotion: motion, viewport: { width, height }, hasTouch });
  const page = await context.newPage();
  const errors = [], outside = [];
  page.posts = [];
  page.tokens = [];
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
  // Uma vez por aba: a sessão (e os registros) não voltam sozinhos depois de "Entrar com outra conta".
  await page.addInitScript(({ records, token }) => {
    if (sessionStorage.getItem("onboarding-teste.semeado")) return;
    sessionStorage.setItem("onboarding-teste.semeado", "1");
    if (!localStorage.getItem("avanca.session"))
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: token, expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, { records, token });
  await context.route("**/*", async (intercept) => {
    const target = new URL(intercept.request().url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname.startsWith("/api/")) page.tokens.push(intercept.request().headers().authorization ?? "");
    if (target.pathname === prefix + "config.json") return intercept.fulfill({ json: provider
      ? { apiUrl: origin + "/api", authDomain: origin, userPoolClientId: "cliente-sintetico", logoutUri: origin + prefix, redirectUri: origin + prefix }
      : { apiUrl: origin + "/api" } });
    if (provider && target.pathname === "/logout") return intercept.fulfill({ contentType: "text/html", body: "<title>Saída</title><h1>Saída do provedor simulado</h1>" });
    if (target.pathname === "/api/access-request" && intercept.request().method() === "POST") {
      page.posts.push(target.pathname);
      if (account.requestStatus !== 200)
        return intercept.fulfill({ status: account.requestStatus, json: { error: "Somente e-mails institucionais confirmados podem solicitar acesso de instrutor." } });
      account.me = { ...account.me, request: { status: "pending" } };
      return intercept.fulfill({ json: { status: "pending" } });
    }
    if (target.pathname === "/api/me") return intercept.fulfill({ json: account.me });
    if (target.pathname === "/api/cohorts") {
      if (account.onCohorts) return account.onCohorts(intercept);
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

// #230: na abertura, a barra inferior não cobre a ação principal. O título usa o começo do e-mail: nomes curto e longo.
const startName = "Começar minha preparação";
const headingBoxes = (page) => page.evaluate((name) => {
  const button = [...document.querySelectorAll("main button")].find((item) => item.textContent.trim() === name);
  const nav = document.querySelector(".sidebar nav"), fixed = getComputedStyle(nav).position === "fixed";
  const rect = (element) => element.getBoundingClientRect();
  return { fixed, barTop: fixed ? rect(nav).top : innerHeight, button: rect(button).toJSON(),
    title: rect(document.querySelector("main h1")).toJSON(), lead: rect(document.querySelector("main .page-heading p")).toJSON(),
    scrollY, wide: document.documentElement.scrollWidth > innerWidth + 1,
    cut: document.querySelector("main h1").scrollHeight > document.querySelector("main h1").clientHeight + 1 };
}, startName);

test("a 320 e 390 px com texto a 200%, Começar minha preparação abre inteiro acima da barra fixa", async (t) => {
  // 720 px é a menor altura em que a barra ainda é fixa a 200%: o caso mais apertado.
  const profiles = [{ width: 320, height: 720 }, { width: 320, height: 800 }, { width: 320, height: 844, motion: "reduce" },
    { width: 360, height: 720, scheme: "dark" }, { width: 390, height: 844, scheme: "dark", hasTouch: true }, { width: 390, height: 720 }];
  for (const local of ["ana", "ana-sem-turma", "maria.eduarda.santos.oliveira"]) {
    for (const profile of profiles) {
      const page = await open(t, { me: student(local), cohorts: [] }, { ...profile, zoom: 2 });
      await ready(page);
      const label = `${local}, ${profile.width}×${profile.height}`;
      const seen = await headingBoxes(page);
      assert.ok(seen.fixed, `${label}: o caso pede a barra fixa`);
      assert.ok(seen.button.top >= 0 && seen.button.bottom <= seen.barTop + 0.5,
        `${label}: o botão vai de ${Math.round(seen.button.top)} a ${Math.round(seen.button.bottom)} px e a barra começa em ${Math.round(seen.barTop)} px`);
      assert.equal(seen.scrollY, 0, `${label}: a tela abre no topo`);
      assert.ok(!seen.wide, `${label}: rolagem horizontal`);
      assert.ok(!seen.cut, `${label}: saudação abreviada`);
      assert.ok(await page.getByText(`${local}@example.test`).first().isVisible(), `${label}: e-mail inteiro`);
      if (profile.hasTouch) {
        await academicBlock(page).waitFor();
        await page.getByRole("button", { name: startName, exact: true }).tap();
        await studyPlan(page).waitFor();
      }
    }
  }
});

test("a ação vem antes da frase de apoio só com a tela estreita para o texto; o título nunca cresce por isso", async (t) => {
  const sizes = [];
  for (const profile of [{ width: 1440 }, { width: 390, height: 844 }, { width: 320, height: 800 },
    { width: 320, height: 800, zoom: 2 }, { width: 390, height: 844, zoom: 2 }]) {
    const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, profile);
    await ready(page);
    const label = `${profile.width} px${profile.zoom ? " a 200%" : ""}`;
    const { button, lead, title } = await headingBoxes(page);
    if (profile.zoom) assert.ok(title.bottom <= button.top && button.bottom <= lead.top, `${label}: título, ação, frase`);
    else if (profile.width < 761) assert.ok(title.bottom <= lead.top && lead.bottom <= button.top, `${label}: título, frase, ação`);
    else assert.ok(button.left >= lead.right || button.top >= lead.bottom, `${label}: ação depois da frase`);
    sizes.push(await page.locator("main h1").evaluate((element) => parseFloat(getComputedStyle(element).fontSize)));
  }
  const [, at390, at320, big320, big390] = sizes;
  assert.ok(big320 >= at320 && big390 >= at390, `título menor com texto maior: ${sizes.join(", ")}`);
});

test("a 320×800 com texto a 200%, Escuro e movimento reduzido, Começar minha preparação está livre para o toque e para o teclado", async (t) => {
  const profile = { width: 320, height: 800, zoom: 2, scheme: "dark", motion: "reduce", hasTouch: true };
  for (const local of ["ana", "ana-sem-turma", "maria.eduarda.santos.oliveira"]) {
    for (const how of ["toque", "teclado"]) {
      const page = await open(t, { me: student(local), cohorts: [] }, profile);
      await ready(page);
      const start = page.getByRole("button", { name: startName, exact: true });
      // O que o dedo alcança: o centro e os quatro cantos do botão são o próprio botão, não a barra.
      const covered = await start.evaluate((button) => {
        const box = button.getBoundingClientRect();
        return [[box.width / 2, box.height / 2], [6, 6], [box.width - 6, 6], [6, box.height - 6], [box.width - 6, box.height - 6]]
          .filter(([x, y]) => !button.contains(document.elementFromPoint(box.left + x, box.top + y))).length;
      });
      assert.equal(covered, 0, `${local}: pontos do botão encobertos`);
      if (how === "toque") await start.tap();
      else {
        for (let step = 0; step < 40; step++) {
          await page.keyboard.press("Tab");
          if (await start.evaluate((button) => document.activeElement === button)) break;
        }
        assert.ok(await start.evaluate((button) => document.activeElement === button), `${local}: o Tab não chega ao botão`);
        await page.keyboard.press("Enter");
      }
      await studyPlan(page).waitFor();
    }
  }
});

test("com turma, a trilha do topo continua Meu desempenho", async (t) => {
  const page = await open(t, { me: student("aluna-com-turma"), cohorts: linked });
  await page.locator(".student-academic-nav [data-view=overview]").waitFor();
  assert.equal(await trail(page), "Meu desempenho");
});

// #230/7894949154: regressões dos fluxos verificados. Contas sintéticas e provedor de login simulado.
const exam = practiceExamById("clf-c02-easy-01-v1");
// Um simulado em modo exame em andamento, no navegador, da conta com este e-mail.
function activeExam(email) {
  const model = freshPractice(exam.id);
  assert.notEqual(startPractice(model, { mode: "exam", questionIds: [1] }, Date.now() - 60_000, () => .5), false);
  return { [practiceKey(email, exam.id)]: model };
}
const academicBlock = (page) => page.locator(".onboarding-academic");
const ready = (page) => page.getByRole("heading", { level: 2, name: "Acompanhamento acadêmico", exact: true }).waitFor();
const studyPlan = (page) => page.getByRole("region", { name: "O que estudar hoje" });

test("Entrar com outra conta: a sessão sai de fato, o provedor recebe a saída e a conta seguinte não herda nada", async (t) => {
  for (const [next, cohorts] of [["bia-com-turma", linked], ["caio-sem-turma", []]]) {
    const ana = student("ana-sem-turma");
    const account = { me: ana, cohorts: [] };
    const page = await open(t, account, { width: 390, height: 844, zoom: 2, hasTouch: true, provider: true, token: "token-ana", records: activeExam(ana.email) });
    await ready(page);
    await Promise.all([page.waitForURL((url) => url.pathname === "/logout"),
      academicBlock(page).getByRole("button", { name: "Entrar com outra conta", exact: true }).tap()]);
    const exit = new URL(page.url());
    assert.equal(exit.searchParams.get("client_id"), "cliente-sintetico", next);
    assert.equal(exit.searchParams.get("logout_uri"), origin + prefix, next);
    const stored = await page.evaluate(() => ({ session: localStorage.getItem("avanca.session"), context: localStorage.getItem("avanca.context"),
      ended: Boolean(localStorage.getItem("avanca.session-ended")) }));
    assert.deepEqual(stored, { session: null, context: null, ended: true }, next);
    // A volta do provedor é a tela pública: nada da conta anterior.
    const callsBefore = page.tokens.length;
    await page.goto(origin + prefix);
    await page.locator("h1").first().waitFor();
    assert.equal(await page.locator(".student-preparation-nav, .onboarding-academic").count(), 0, next);
    assert.doesNotMatch(await page.locator("body").innerText(), /ana-sem-turma/, next);
    assert.deepEqual(page.tokens.slice(callsBefore), [], `${next}: a tela pública chamou a API`);
    // A conta seguinte entra com outra sessão; a API responde por ela.
    account.me = student(next);
    account.cohorts = cohorts;
    await page.evaluate(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "token-seguinte", expires: Date.now() + 86_400_000 })));
    const callsAfter = page.tokens.length;
    await page.goto(origin + prefix + "?jornada=clf-c02");
    await page.locator(".study-journey").waitFor();
    await studyPlan(page).waitFor();
    assert.ok(page.tokens.length > callsAfter, next);
    assert.deepEqual([...new Set(page.tokens.slice(callsAfter))], ["Bearer token-seguinte"], next);
    assert.doesNotMatch(await page.locator("body").innerText(), /ana-sem-turma/, next);
    // O simulado em andamento era da Ana: a Jornada da conta seguinte não mostra a retomada.
    assert.equal(await studyPlan(page).getByRole("link", { name: "Retomar simulado", exact: true }).count(), 0, next);
  }
});

test("Solicitar acesso de instrutor: o pedido aceito desativa o botão e é anunciado", async (t) => {
  for (const profile of [{ width: 1440 }, { width: 390, height: 844, zoom: 2, hasTouch: true }]) {
    const account = { me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 200 };
    const page = await open(t, account, profile);
    await ready(page);
    const request = academicBlock(page).getByRole("button", { name: "Solicitar acesso de instrutor", exact: true });
    if (profile.hasTouch) await request.tap();
    else {
      await request.focus();
      await page.keyboard.press("Enter");
    }
    const sent = academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador", exact: true });
    await sent.waitFor();
    assert.equal(await sent.isDisabled(), true, `${profile.width} px`);
    assert.deepEqual(page.posts, ["/api/access-request"], `${profile.width} px`);
    await page.locator('[aria-live="polite"]').filter({ hasText: "Solicitação enviada ao administrador." }).waitFor();
  }
});

test("Solicitar acesso de instrutor: a recusa (403) é anunciada e nada muda; sem candidatura, o botão não aparece", async (t) => {
  for (const profile of [{ width: 1440 }, { width: 390, height: 844, zoom: 2, hasTouch: true }]) {
    const account = { me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 403 };
    const page = await open(t, account, profile);
    await ready(page);
    const request = academicBlock(page).getByRole("button", { name: "Solicitar acesso de instrutor", exact: true });
    if (profile.hasTouch) await request.tap();
    else {
      await request.focus();
      await page.keyboard.press("Enter");
    }
    await page.locator('[aria-live="polite"]').filter({ hasText: "Somente e-mails institucionais confirmados podem solicitar acesso de instrutor." }).waitFor();
    assert.deepEqual(page.posts, ["/api/access-request"], `${profile.width} px`);
    assert.equal(await request.isEnabled(), true, `${profile.width} px`);
    assert.equal(await academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador" }).count(), 0, `${profile.width} px`);
  }
  const page = await open(t, { me: { ...student("ana-sem-turma"), instructorCandidate: false }, cohorts: [] });
  await ready(page);
  assert.equal(await page.getByRole("button", { name: /Solicitar acesso de instrutor|Solicitação enviada/ }).count(), 0);
});

test("com um simulado em modo exame, depois de Verificar novamente a preparação leva só à retomada", async (t) => {
  for (const profile of [{ width: 1440 }, { width: 390, height: 844, zoom: 2, hasTouch: true }]) {
    const me = student("ana-sem-turma");
    const page = await open(t, { me, cohorts: [] }, { ...profile, records: activeExam(me.email) });
    await ready(page);
    const retry = academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true });
    if (profile.hasTouch) await retry.tap(); else await retry.click();
    await ready(page);
    const start = page.getByRole("button", { name: "Começar minha preparação", exact: true });
    if (profile.hasTouch) await start.tap(); else await start.click();
    await page.locator(".study-journey").waitFor();
    await studyPlan(page).getByRole("link", { name: "Retomar simulado", exact: true }).waitFor();
    assert.equal(await studyPlan(page).locator(".button.primary").count(), 1, `${profile.width} px`);
    assert.match(await studyPlan(page).innerText(), /Durante um simulado em modo exame, a Jornada mostra só a retomada\./, `${profile.width} px`);
    assert.doesNotMatch(await studyPlan(page).innerText(), /Ler conteúdo|Revisar cartões|Configurar treino/, `${profile.width} px`);
    const resume = studyPlan(page).getByRole("link", { name: "Retomar simulado", exact: true });
    if (profile.hasTouch) await resume.tap(); else await resume.press("Enter");
    await page.locator("#practice-question-title").waitFor();
  }
});

test("movimento reduzido: Verificar novamente sem turma mantém o foco e a posição, sem rolagem animada", async (t) => {
  const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, { width: 320, height: 640, zoom: 2, motion: "reduce" });
  await ready(page);
  const retry = academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true });
  await retry.focus();
  const before = await page.evaluate(() => scrollY);
  assert.ok(before > 0, "o botão fica abaixo da primeira tela a 320 px com texto a 200%");
  // A consulta é refeita: /api/me e /api/cohorts respondem de novo.
  await Promise.all([page.waitForResponse((response) => new URL(response.url()).pathname === "/api/cohorts"), page.keyboard.press("Enter")]);
  await ready(page);
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === "Verificar novamente");
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), "auto");
  assert.equal(await page.evaluate(() => scrollY), before);
  const ring = await page.evaluate(() => {
    const active = document.activeElement, style = getComputedStyle(active), box = active.getBoundingClientRect();
    return { visible: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0, inside: box.top >= 0 && box.bottom <= innerHeight };
  });
  assert.deepEqual(ring, { visible: true, inside: true });
});

test("a 320 e 390 px com texto a 200%, Começar minha preparação recebe foco por Tab inteiro acima da barra fixa", async (t) => {
  for (const profile of [{ width: 320, height: 640 }, { width: 320, height: 800 }, { width: 390, height: 844, scheme: "dark" }]) {
    const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, { ...profile, zoom: 2 });
    await ready(page);
    const label = `${profile.width}×${profile.height}`;
    await page.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
    let reached = false;
    for (let step = 0; step < 40 && !reached; step++) {
      await page.keyboard.press("Tab");
      reached = await page.evaluate(() => document.activeElement?.textContent.trim() === "Começar minha preparação");
    }
    assert.ok(reached, `${label}: o Tab não chegou ao botão`);
    const seen = await page.evaluate(() => {
      const active = document.activeElement, box = active.getBoundingClientRect(), style = getComputedStyle(active);
      const nav = document.querySelector(".sidebar nav"), fixed = getComputedStyle(nav).position === "fixed";
      const limit = fixed ? nav.getBoundingClientRect().top : innerHeight;
      return { above: box.top >= 0 && box.bottom <= limit + 0.5, ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 };
    });
    assert.deepEqual(seen, { above: true, ring: true }, label);
    assert.ok(await fits(page), `${label}: rolagem horizontal`);
  }
});

// #230 (D5): o foco depois das ações do primeiro acesso. O controle acionado some ou fica desativado durante o redesenho;
// o foco não pode cair no corpo da página. Perfis: computador por teclado, 320 px e 390 px com texto a 200% nos dois temas.
const focusProfiles = [
  { width: 1440, key: "Enter" },
  { width: 320, height: 800, zoom: 2, key: "Space" },
  { width: 390, height: 844, zoom: 2, scheme: "dark", key: "Enter", motion: "reduce" },
  { width: 320, height: 640, zoom: 2, scheme: "dark", hasTouch: true },
];
const profileName = (profile) => `${profile.width} px${profile.zoom ? " a 200%" : ""}, ${profile.hasTouch ? "toque" : profile.key}`;
// Aciona o controle como o perfil faria: toque, ou foco e tecla.
async function activate(page, control, profile) {
  if (profile.hasTouch) return control.tap();
  await control.focus();
  await page.keyboard.press(profile.key);
}
// O que tem o foco, se está inteiro acima da barra fixa e se o anel aparece.
const focusState = (page) => page.evaluate(() => {
  const active = document.activeElement, box = active.getBoundingClientRect(), style = getComputedStyle(active);
  const nav = document.querySelector(".sidebar nav");
  const limit = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
  return { on: active === document.body ? "body" : active.matches("main h1") ? "título da página"
      : active.id || active.dataset.action || active.tagName,
    visible: box.top >= -1 && box.top < limit, box: `topo ${Math.round(box.top)} px, área visível até ${Math.round(limit)} px`,
    ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 };
});
async function assertFocus(page, expected, profile) {
  await page.waitForFunction(() => document.activeElement !== document.body, null, { timeout: 4000 }).catch(() => {});
  const state = await focusState(page);
  assert.equal(state.on, expected, profileName(profile));
  assert.ok(state.visible, `${profileName(profile)}: o foco fica fora da área visível (${state.box})`);
  if (!profile.hasTouch) assert.ok(state.ring, `${profileName(profile)}: sem anel de foco depois do teclado`);
}

test("D5: quando a turma aparece depois de Verificar novamente, o foco vai ao título da página", async (t) => {
  for (const profile of focusProfiles) {
    const account = { me: student("aluna-com-turma"), cohorts: [] };
    const page = await open(t, account, profile);
    await ready(page);
    account.cohorts = linked;
    await activate(page, academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true }), profile);
    await page.locator(".onboarding").waitFor({ state: "detached" });
    await assertFocus(page, "título da página", profile);
    await page.keyboard.press("Tab");
    assert.notEqual((await focusState(page)).on, "body", `${profileName(profile)}: o Tab seguinte sai do título`);
  }
});

test("D5: depois do pedido de instrutor aceito, o foco fica no bloco Acompanhamento acadêmico", async (t) => {
  for (const profile of focusProfiles) {
    const account = { me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 200 };
    const page = await open(t, account, profile);
    await ready(page);
    await activate(page, academicBlock(page).getByRole("button", { name: "Solicitar acesso de instrutor", exact: true }), profile);
    await academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor();
    await assertFocus(page, "onboarding-academic-title", profile);
    assert.deepEqual(page.posts, ["/api/access-request"], profileName(profile));
    await page.keyboard.press("Tab");
    assert.equal((await focusState(page)).on, "retry-boot", `${profileName(profile)}: o Tab segue dentro do bloco`);
  }
});

test("D5: na recusa (403) o foco volta ao botão do pedido, que permite tentar de novo", async (t) => {
  for (const profile of focusProfiles) {
    const account = { me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 403 };
    const page = await open(t, account, profile);
    await ready(page);
    const request = academicBlock(page).getByRole("button", { name: "Solicitar acesso de instrutor", exact: true });
    await activate(page, request, profile);
    await page.locator('[aria-live="polite"]').filter({ hasText: "Somente e-mails institucionais confirmados" }).waitFor();
    await assertFocus(page, "request", profile);
    if (profile.hasTouch) continue;
    await Promise.all([page.waitForResponse((response) => new URL(response.url()).pathname === "/api/access-request"), page.keyboard.press(profile.key)]);
    assert.equal(page.posts.length, 2, profileName(profile));
  }
});

test("D5: se Verificar novamente falhar, o foco vai à nova tentativa; quando ela funciona, volta ao bloco", async (t) => {
  for (const profile of focusProfiles.filter((item) => !item.hasTouch)) {
    const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, profile);
    await ready(page);
    let failures = 1;
    await page.route("**/api/cohorts", (intercept) => (failures-- > 0
      ? intercept.fulfill({ status: 500, json: { error: "Falha sintética ao consultar as turmas." } })
      : intercept.fallback()));
    await activate(page, academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true }), profile);
    await page.getByText("Falha sintética ao consultar as turmas.").first().waitFor();
    await assertFocus(page, "retry-boot", profile);
    await page.keyboard.press(profile.key);
    await ready(page);
    await assertFocus(page, "retry-boot", profile);
  }
});

test("D5: quem move o foco durante a verificação não é puxado de volta", async (t) => {
  const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, { width: 1440, cohortsDelay: 600 });
  await ready(page);
  const retry = academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true });
  await retry.focus();
  const answered = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/cohorts");
  await page.keyboard.press("Enter");
  await academicBlock(page).getByRole("button", { name: "Entrar com outra conta", exact: true }).focus();
  await answered;
  await ready(page);
  await page.waitForTimeout(100);
  assert.equal((await focusState(page)).on, "switch-account");
});

// Acionar sem dar foco ao botão é o que o Safari faz no clique e no toque.
const clickWithoutFocus = (locator) => locator.evaluate((button) => { document.activeElement?.blur(); button.click(); });

test("D5: se nada muda, a verificação não rola a página nem leva o foco ao título", async (t) => {
  const profile = { width: 320, height: 800, zoom: 2, cohortsDelay: 600 };
  for (const way of ["tecla", "sem foco no botão"]) {
    const page = await open(t, { me: student("ana-sem-turma"), cohorts: [] }, profile);
    await ready(page);
    const retry = academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true });
    await retry.scrollIntoViewIfNeeded();
    const answered = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/cohorts");
    if (way === "tecla") { await retry.focus(); await page.keyboard.press("Enter"); }
    else await clickWithoutFocus(retry);
    // Quem volta ao começo da página enquanto a consulta não responde fica onde está.
    await page.evaluate(() => scrollTo(0, 0));
    await answered;
    await ready(page);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => scrollY), 0, `${way}: a página foi rolada de volta`);
    assert.equal((await focusState(page)).on, way === "tecla" ? "retry-boot" : "body", way);
  }
});

test("D5: quem rola a página durante a consulta não é levado de volta quando a resposta chega", async (t) => {
  const cases = [
    { name: "Verificar novamente", path: "**/api/cohorts", answer: (intercept) => intercept.fulfill({ status: 500, json: { error: "Falha sintética ao consultar as turmas." } }),
      done: (page) => page.getByText("Falha sintética ao consultar as turmas.").first().waitFor() },
    { name: "Solicitar acesso de instrutor", path: "**/api/access-request", answer: (intercept) => intercept.fallback(),
      done: (page) => page.getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor() },
  ];
  for (const { name, path: route, answer, done } of cases) {
    const account = { me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 200 };
    const page = await open(t, account, { width: 320, height: 800, zoom: 2 });
    await ready(page);
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await page.route(route, async (intercept) => { await held; await answer(intercept); });
    const control = academicBlock(page).getByRole("button", { name, exact: true });
    await control.focus();
    await page.keyboard.press("Enter");
    // Com a resposta retida, a pessoa volta ao começo da página com a roda do mouse.
    await page.mouse.move(160, 300);
    await page.mouse.wheel(0, -20000);
    await page.waitForFunction(() => scrollY === 0);
    release();
    await done(page);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => scrollY), 0, `${name}: a página foi rolada de volta`);
  }
});

const instructorCandidate = () => ({ me: { ...student("dani-candidata"), instructorCandidate: true, request: null }, cohorts: [], requestStatus: 200 });
const requestButton = (page) => academicBlock(page).getByRole("button", { name: "Solicitar acesso de instrutor", exact: true });

for (const resource of ["me", "cohorts"]) {
  test(`D5: pedido aceito e falha tardia em ${resource} deixam o foco na nova tentativa`, async (t) => {
    for (const profile of focusProfiles.slice(0, 2)) {
      const page = await open(t, instructorCandidate(), profile);
      await ready(page);
      await page.route(`**/api/${resource}`, (intercept) => intercept.fulfill({
        status: 500, json: { error: "Falha sintética ao atualizar a conta." },
      }), { times: 1 });
      await activate(page, requestButton(page), profile);
      const error = main(page).getByRole("alert").filter({ hasText: "Falha sintética ao atualizar a conta." });
      await error.waitFor();
      assert.equal(await main(page).getByRole("heading", { level: 1 }).count(), 0);
      await assertFocus(page, "retry-boot", profile);
      await page.keyboard.press(profile.key);
      await academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor();
      assert.deepEqual(page.posts, ["/api/access-request"]);
    }
  });
}

test("D5: turma encontrada e relatório com erro deixam o foco na nova tentativa do relatório", async (t) => {
  for (const profile of [...focusProfiles.slice(0, 2), { width: 320, height: 720, zoom: 2, hasTouch: true }]) {
    const account = { me: student("aluna-com-turma"), cohorts: [] };
    const page = await open(t, account, profile);
    await ready(page);
    account.cohorts = linked;
    await page.route("**/api/cohorts/*/report", (intercept) => intercept.fulfill({
      status: 500, json: { error: "Falha sintética no relatório." },
    }), { times: 1 });
    await activate(page, academicBlock(page).getByRole("button", { name: "Verificar novamente", exact: true }), profile);
    const error = main(page).getByRole("alert").filter({ hasText: "Falha sintética no relatório." });
    await error.waitFor();
    assert.equal(await main(page).getByRole("heading", { level: 1 }).count(), 0);
    assert.ok(await page.locator("#cohort").isVisible());
    assert.equal(await page.locator("#cohort").inputValue(), linked[0].code);
    await assertFocus(page, "refresh-report", profile);
    if (profile.hasTouch) await error.getByRole("button", { name: "Tentar novamente" }).tap();
    else await page.keyboard.press(profile.key);
    await main(page).getByRole("heading", { level: 1 }).waitFor();
  }
});

for (const key of ["Tab", "Shift+Tab", "ArrowUp"]) {
  test(`D5: ${key} durante a atualização após o pedido mantém o foco visível e a rolagem`, async (t) => {
    const page = await open(t, instructorCandidate(), { width: 320, height: 800, zoom: 2, motion: "reduce" });
    await ready(page);
    const response = Promise.withResolvers();
    await page.route("**/api/me", async (intercept) => {
      await response.promise;
      await intercept.fallback();
    });
    try {
      const started = page.waitForRequest("**/api/me");
      await requestButton(page).focus();
      await page.keyboard.press("Enter");
      await started;
      assert.equal((await focusState(page)).on, "body");
      const scrollBeforeKey = await page.evaluate(() => scrollY);
      const scrolled = key === "ArrowUp" ? page.evaluate(() => new Promise((resolve) => {
        document.addEventListener("scrollend", () => resolve(true), { once: true });
        setTimeout(() => resolve(false), 1500);
      })) : null;
      await page.keyboard.press(key);
      if (scrolled) assert.ok(await scrolled, "a seta deve rolar a página antes da resposta");
      const skip = page.locator(".skip-link");
      if (key === "Tab") assert.ok(await skip.evaluate((node) => node === document.activeElement), "Tab chegou ao atalho durante a espera");
      const before = await page.evaluate(() => scrollY);
      if (scrolled) assert.ok(before < scrollBeforeKey);
      response.resolve();
      await academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor();
      const state = await focusState(page);
      assert.ok(await skip.evaluate((node) => node === document.activeElement), `${key}: o foco ficou em ${state.on}, em vez do atalho`);
      assert.ok(state.visible && state.ring, `${key}: o foco no atalho deve estar visível (${state.box})`);
      assert.equal(await page.evaluate(() => scrollY), before, `${key}: a posição de rolagem deve ser preservada`);
    } finally {
      response.resolve();
    }
  });
}

test("D5: se o pedido de instrutor falha (erro do servidor ou da rede), o foco volta ao botão, que permite tentar de novo", async (t) => {
  const failures = [
    { name: "erro 500", answer: (intercept) => intercept.fulfill({ status: 500, json: { error: "Falha sintética no pedido." } }) },
    { name: "rede indisponível", answer: (intercept) => intercept.abort() },
  ];
  for (const { name, answer } of failures) for (const profile of focusProfiles) {
    const page = await open(t, instructorCandidate(), profile);
    await ready(page);
    let remaining = 1;
    await page.route("**/api/access-request", (intercept) => (remaining-- > 0 ? answer(intercept) : intercept.fallback()));
    await activate(page, requestButton(page), profile);
    await page.locator("[aria-live]").filter({ hasText: /Falha sintética no pedido|Failed to fetch/ }).first().waitFor();
    await assertFocus(page, "request", profile);
    assert.ok(await requestButton(page).isEnabled(), `${name}, ${profileName(profile)}: o botão volta a funcionar`);
    if (profile.hasTouch) await requestButton(page).tap();
    else await page.keyboard.press(profile.key);
    await academicBlock(page).getByRole("button", { name: "Solicitação enviada ao administrador", exact: true }).waitFor();
    await assertFocus(page, "onboarding-academic-title", profile);
  }
});

test("D5: quem navega enquanto o pedido de instrutor espera resposta mantém o foco e a posição, aceito ou não", async (t) => {
  for (const status of [200, 403, 500]) {
    const account = instructorCandidate();
    const page = await open(t, account, { width: 320, height: 800, zoom: 2 });
    await ready(page);
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await page.route("**/api/access-request", async (intercept) => {
      await held;
      if (status === 200) return intercept.fallback();
      return intercept.fulfill({ status, json: { error: "Falha sintética no pedido." } });
    });
    await requestButton(page).focus();
    await page.keyboard.press("Enter");
    // Com a resposta retida, a pessoa vai a outro controle e volta ao começo da página.
    const other = academicBlock(page).getByRole("button", { name: "Entrar com outra conta", exact: true });
    await other.focus();
    await page.mouse.move(160, 300);
    await page.mouse.wheel(0, -20000);
    await page.waitForFunction(() => scrollY === 0);
    const answered = page.waitForResponse((response) => new URL(response.url()).pathname === "/api/access-request");
    release();
    await answered;
    await page.waitForTimeout(300);
    assert.equal((await focusState(page)).on, "switch-account", `resposta ${status}: o foco saiu de onde a pessoa estava`);
    assert.equal(await page.evaluate(() => scrollY), 0, `resposta ${status}: a página foi rolada de volta`);
  }
});

// #230 · N29. A faixa útil termina onde começa o menu fixo, não no fim do viewport.
for (const zoom of [1, 2]) {
  test(`primeiro acesso a ${zoom * 100}%: nome integral, ação acessível e título acadêmico sem partir palavras`, async (t) => {
    for (const profile of [{ width: 320, height: 720 }, { width: 390, height: 844, scheme: "dark" }, { width: 1440 }]) {
      const page = await open(t, { me: student("a".repeat(64)), cohorts: [] }, { ...profile, zoom, motion: "reduce" });
      await ready(page);
      await page.evaluate(() => document.fonts.ready);
      const label = `${profile.width}px`;
      const initial = await headingBoxes(page);
      // O foco inicial pode rolar até o título inteiro quando o texto está ampliado.
      assert.ok(initial.title.top >= 0 && initial.title.bottom <= initial.barTop + 1, `${label}: título fora da área útil`);
      assert.ok(!initial.wide && !initial.cut, `${label}: saudação cortada ou rolagem lateral`);
      if (zoom === 1) {
        assert.equal(initial.scrollY, 0, label);
        assert.ok(initial.button.top >= 0 && initial.button.bottom <= initial.barTop, `${label}: botão fora da primeira tela`);
      } else {
        await page.keyboard.press("Tab");
        assert.ok(await page.getByRole("button", { name: startName }).evaluate((button) => button === document.activeElement), label);
        const scrolled = await headingBoxes(page);
        assert.ok(scrolled.button.top >= 0 && scrolled.button.bottom <= scrolled.barTop, `${label}: botão não alcançável`);
      }
      const lines = await page.locator("#onboarding-academic-title").evaluate((title) => {
        const range = document.createRange();
        range.setStart(title.firstChild, 0);
        range.setEnd(title.firstChild, "Acompanhamento".length);
        return range.getClientRects().length;
      });
      assert.equal(lines, 1, `${label}: Acompanhamento quebrado`);
      assertFits(await buttonsFit(page), label);
    }
  });
}

test("consulta inicial de turma em curso não antecipa ausência de matrícula", { timeout: 30000 }, async (t) => {
  const started = Promise.withResolvers(), resume = Promise.withResolvers();
  const account = { me: student("ana"), cohorts: linked, onCohorts: async (route) => {
    started.resolve();
    await resume.promise;
    await route.fulfill({ json: { cohorts: linked } });
  } };
  const page = await open(t, account, { width: 320, height: 720, zoom: 2 });
  try {
    await started.promise;
    assert.equal(await page.locator(".onboarding, [role=alert], #cohort").count(), 0);
  } finally {
    resume.resolve();
  }
  await page.locator(".student-home .student-summary:not(.summary-sketch)").waitFor();
  assert.equal(await page.locator("#cohort").inputValue(), linked[0].code);
});

for (const hasTouch of [false, true]) {
  test(`falha de rede na matrícula e nova tentativa por ${hasTouch ? "toque" : "teclado"} preservam a turma`, async (t) => {
    const profile = { width: 320, height: 720, zoom: 2, motion: "reduce", hasTouch, key: "Enter" };
    const account = { me: student("ana"), cohorts: linked, onCohorts: (route) => route.abort("failed") };
    const page = await open(t, account, profile);
    const retry = main(page).getByRole("alert").getByRole("button", { name: "Tentar novamente" });
    await retry.waitFor();
    assert.equal(await academicBlock(page).count(), 0);
    assert.equal(await page.locator("#cohort").isVisible(), false, "uma falha não confirma Sem turma");
    assert.ok(await fits(page));
    assert.ok(await retry.evaluate((button) => {
      const box = button.getBoundingClientRect(), panel = button.closest("[role=alert]").getBoundingClientRect();
      const nav = document.querySelector(".sidebar nav");
      const limit = getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
      return box.top >= 0 && box.bottom <= limit && box.left >= panel.left && box.right <= panel.right &&
        button.scrollWidth <= button.clientWidth;
    }));
    // Contraprova isolada do seletor CSS no mesmo alerta, agora com opção real.
    const option = page.locator("#cohort option");
    await option.evaluate((node, code) => node.value = code, linked[0].code);
    assert.ok(await page.locator("#cohort").isVisible());
    await option.evaluate((node) => node.removeAttribute("value"));
    delete account.onCohorts;
    await activate(page, retry, profile);
    await page.locator(".student-summary [data-view=activities]").waitFor();
    assert.equal(await page.locator("#cohort").inputValue(), linked[0].code);
    assert.ok(await page.locator("#cohort").isVisible());
    assert.equal(await main(page).getByRole("alert").count(), 0);
    assert.equal(await academicBlock(page).count(), 0);
    await activate(page, page.locator(".student-preparation-nav [data-view=study-journey]"), profile);
    await studyPlan(page).waitFor();
  });
}

test("apenas o erro de matrícula com seletor vazio do aluno retira o seletor", async (t) => {
  for (const role of ["instructor", "admin"]) {
    const me = { ...student(role), roles: [role] };
    const page = await open(t, { me, onCohorts: (route) => route.abort("failed") });
    await main(page).getByRole("alert").waitFor();
    assert.ok(await page.locator("#cohort").isVisible(), role);
  }
  const page = await open(t, { me: student("ana"), cohorts: [] });
  await ready(page);
  assert.ok(await page.locator("#cohort").isVisible());
  assert.equal(await page.locator("#cohort option:checked").innerText(), "Sem turma");
});
