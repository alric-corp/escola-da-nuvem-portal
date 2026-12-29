// Casca global do produto (piloto visual, 3ª iteração; docs/design-visual.md), com API fictícia. Nunca acessa AWS,
// Cognito ou Canvas. Cobre o que a casca promete em todas as telas e papéis (aluno, instrutor, admin): sem moldura de
// foco no <main> e mesmo destino de foco (C7.1), marca de referência no item ativo, fonte do sistema só na casca,
// topo compacto, cabeçalho e barra inferior do celular mais baixos, foco nunca atrás da barra e nada fora da tela.
import assert from "node:assert/strict";
import { academicButton, selectAcademic } from "./fixtures/student-navigation.mjs";
import { brokenWords } from "./fixtures/aws-challenges/broken-words.mjs";
import { after, before, test } from "node:test";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    res.setHeader("Content-Type", ({ ".js": "text/javascript", ".json": "application/json", ".html": "text/html", ".css": "text/css", ".png": "image/png" })[path.extname(file)] || "application/octet-stream");
    res.end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});

const canvas = (n) => `https://awsrestart.instructure.com/courses/4436/modules/items/${n}`;
const act = (id, name, kind, state, percent = null) => ({ id, name, kind, state, percent, score: percent, points: "100", active: state !== "unreleased",
  needsReview: state === "completed" && percent != null && percent < (kind === "kc" ? 70 : 95), module: "Linux", moduleOrder: 7,
  canvasUrl: ["pending", "completed"].includes(state) ? canvas(9100 + Number(id.slice(1))) : null, releasedAt: "2026-09-07T12:00:00Z" });
const activities = [
  act("a1", "226-LX-KC - Uma introdução ao Linux", "kc", "completed", 60),
  act("a2", "227--Lab - Linha de comando do Linux", "lab", "completed", 88.5),
  act("a3", "225--Lab - Introdução ao Linux", "lab", "completed", 100),
  act("a4", "254-NF- KC Introdução à rede", "kc", "pending"),
  act("a5", "255--Lab - Sub-redes e tabelas de rotas", "lab", "completed", 97),
];
const student = { id: "1", name: "Maria Teste", email: "maria@example.test", kc: 60, lab: 95.17, total: 77.6, completed: 4, pending: 1, progress: 80, status: "attention", activities };
const history = [
  { publishedAt: "2026-10-09T21:00:00Z", current: true, kc: 60, lab: 95.17, total: 77.6, changes: null },
  { publishedAt: "2026-10-02T21:00:00Z", current: false, kc: 55, lab: 92, total: 73.5, changes: null },
];
const report = { cohort: "BRSA0267", publication: { id: "p1", publishedAt: "2026-10-09T21:00:00Z" }, updatedAt: "2026-10-09T21:00:00Z",
  updateKind: "canvas", thresholds: { kc: 70, lab: 95 }, student, history, focus: { activityIds: [], version: null } };
const ROLES = { student: ["student"], instructor: ["instructor"], admin: ["admin", "instructor"] };
// Telas por papel: [botão do menu (nome acessível), título h1 esperado].
const VIEWS = {
  student: [["Meu desempenho", "Bom ter você aqui, Maria."], ["Minhas atividades", "Minhas atividades"], ["Meu histórico", "Meu histórico"], ["Feedback", "Ajude a melhorar a plataforma"], ["Guia do curso", "Guia do curso"]],
  // O Feedback do instrutor (pelo rodapé) fica fora do piloto: é onde a fonte da casca não vem também da regra da tela (as telas
  // expandidas dão a fonte do sistema ao .layout inteiro), então só ela prova a regra da casca (seção 29). Até a Expansão 5 era
  // "Atualizar notas"; na Expansão 6, "Lembretes".
  instructor: [["Painel do instrutor", "Painel da BRSA0267"], ["Publicações da turma", "Publicações da turma"], ["Atualizar notas", "Atualizar notas da BRSA0267"], ["Lembretes", "Lembretes por e-mail"],
    ["Enviar feedback", "Ajude a melhorar a plataforma"], ["Guia do curso", "Guia do curso"]],
  admin: [["Painel do instrutor", "Painel da BRSA0267"]],
};

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
});

async function open({ role = "student", width = 1440, height = 900, touch = false, text = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch });
  const page = await context.newPage();
  // Texto ampliado pelas preferências do navegador (como em shell-a11y-browser.mjs): a fonte padrão muda, a raiz acompanha.
  if (text !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * text), fixed: Math.round(13 * text) } });
  }
  const errors = [], external = [];
  // Pedidos à API em andamento: idle() espera todos terminarem e a tela redesenhar (a carga de uma tela redesenha a página
  // inteira, inclusive o link "Pular para o conteúdo").
  let inflight = 0, waiters = [];
  const api = (request) => new URL(request.url()).pathname.startsWith("/api/");
  page.on("request", (request) => { if (api(request)) inflight++; });
  const finished = (request) => { if (api(request) && --inflight === 0) waiters.splice(0).forEach((resolve) => resolve()); };
  page.on("requestfinished", finished);
  page.on("requestfailed", finished);
  const idle = async () => {
    if (inflight) await new Promise((resolve) => waiters.push(resolve));
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "test", expires: Date.now() + 3600000 })));
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (url.pathname === "/config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const endpoint = url.pathname.slice(4);
    if (endpoint === "/me") return route.fulfill({ json: { roles: ROLES[role], email: `${role}@example.test` } });
    if (endpoint === "/cohorts") return route.fulfill({ json: { cohorts: [{ code: "BRSA0267", canTeach: role !== "student", autoSync: true }] } });
    if (endpoint.endsWith("/report")) return route.fulfill({ json: role === "student" ? report : { ...report, students: [student], activities } });
    if (endpoint === "/feedback") return route.fulfill({ json: { items: [], nextCursor: null } });
    if (endpoint.endsWith("/reminder-settings")) return route.fulfill({ json: { enabled: true, ready: true, sender: `${role}@example.test`, reason: "Remetente confirmado." } });
    throw new Error("endpoint não simulado: " + endpoint);
  });
  await page.goto(origin);
  await page.locator(".layout .page-heading h1").waitFor();
  return { context, page, errors, external, idle };
}
async function go(page, label, title) {
  await selectAcademic(page, label);
  await page.getByRole("heading", { name: title, level: 1 }).waitFor();
}

test("S1: o <main> não ganha moldura de foco em nenhuma tela; o destino do foco (C7.1) continua o mesmo", async () => {
  for (const role of ["student", "instructor"]) {
    const { context, page, errors, idle } = await open({ role });
    // Começa pela segunda tela: Enter no item da tela atual não troca de tela (o foco fica no botão, como antes).
    for (const [label, title] of [...VIEWS[role].slice(1), VIEWS[role][0]]) {
      // Troca de tela pelo teclado: foco no h1 da tela (C7.1), como antes.
      await (await academicButton(page, label)).focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: title, level: 1 }).waitFor();
      // Com a carga da tela terminada: se ela chegasse com o foco em "Pular para o conteúdo", o render recriaria o link e o foco
      // iria ao <body> (regra de foco do render(), C7.1, registrada à parte) — era a instabilidade deste teste em Lembretes e no
      // Feedback, reproduzida de forma determinística nos dois builds.
      await idle();
      assert.deepEqual(await page.evaluate(() => [document.activeElement.tagName, document.activeElement.textContent.trim()]), ["H1", title], `${role}: ${label}`);
      // Pular para o conteúdo → <main>, sem a moldura do navegador; o próximo Tab mostra o contorno de 3 px.
      await page.locator(".skip-link").focus();
      await page.keyboard.press("Enter");
      const main = await page.evaluate(() => [document.activeElement.id, getComputedStyle(document.activeElement).outlineStyle]);
      assert.deepEqual(main, ["main-content", "none"], `${role}: ${label}`);
      await page.keyboard.press("Tab");
      assert.deepEqual(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth]; }), ["solid", "3px"], `${role}: ${label}`);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test("S2: o item ativo do menu leva a marca de referência (régua + triângulo), no desktop e no celular", async () => {
  for (const width of [1440, 390]) {
    const { context, page } = await open({ width });
    for (const [label, title] of VIEWS.student) {
      await go(page, label, title);
      // Leitura numa chamada só: locator.evaluateAll consulta e avalia em duas, e o Feedback redesenha quando a lista
      // chega; no meio, os itens consultados ficavam desanexados (getComputedStyle vazio) e o teste falhava sem defeito.
      const marks = await page.evaluate(() => [...document.querySelectorAll(".sidebar nav .nav-item")].filter((node) => node.getClientRects().length).map((el) => {
        const rule = getComputedStyle(el, "::before"), tip = getComputedStyle(el, "::after");
        return { current: el.getAttribute("aria-current") === "page", rule: rule.content !== "none" && rule.display !== "none", tip: tip.content !== "none" && tip.display !== "none", color: rule.backgroundColor };
      }));
      assert.equal(marks.filter((m) => m.current).length, 1, `um item atual em ${label}`);
      for (const m of marks) {
        assert.equal(m.rule && m.tip, m.current, `marca só no item atual (${label}, ${width}px): ${JSON.stringify(m)}`);
        if (m.current) assert.equal(m.color, "rgb(0, 175, 232)", "marca no ciano da navegação");
      }
    }
    await context.close();
  }
});

test("S3: casca e títulos usam Inter com fallback local em todas as telas", async () => {
  for (const role of ["student", "instructor", "admin"]) {
    const { context, page } = await open({ role });
    for (const [label, title] of VIEWS[role]) {
      await go(page, label, title);
      const fonts = await page.evaluate(() => Object.fromEntries([".sidebar", ".topline", ".main-footer"].map((s) => [s, getComputedStyle(document.querySelector(s)).fontFamily])));
      for (const [part, family] of Object.entries(fonts)) assert.match(family, /^Inter, system-ui/, `${role} · ${label} · ${part}`);
      // Cada texto da casca, não só os contêineres (regras antigas davam monoespaçada a rótulos). Monoespaçada só em
      // códigos: o seletor da turma e as iniciais da conta.
      const odd = await page.evaluate(() => [...document.querySelectorAll(".sidebar *, .topline *, .main-footer *")]
        .filter((el) => el.getClientRects().length && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !el.matches("#cohort, #cohort *, .avatar"))
        .filter((el) => !/^Inter, system-ui/.test(getComputedStyle(el).fontFamily)).map((el) => `${el.className || el.tagName}: ${getComputedStyle(el).fontFamily.split(",")[0]}`));
      assert.deepEqual(odd, [], `${role} · ${label}: textos da casca fora da pilha tipográfica do portal`);
      // Os títulos e a casca usam a mesma fonte, inclusive nas telas anteriores à expansão.
      assert.match(await page.evaluate(() => getComputedStyle(document.querySelector(".page-heading h1")).fontFamily), /^Inter, system-ui/, `conteúdo de ${label}`);
    }
    await context.close();
  }
});

test("S4: no desktop o topo é uma linha compacta (contexto à esquerda, sessão à direita)", async () => {
  for (const role of ["student", "instructor"]) {
    const { context, page } = await open({ role });
    for (const [label, title] of VIEWS[role]) {
      await go(page, label, title);
      const top = await page.evaluate(() => {
        const bar = document.querySelector(".topline").getBoundingClientRect(), a = document.querySelector(".location-context").getBoundingClientRect(), b = document.querySelector(".session-context").getBoundingClientRect();
        return { height: Math.round(bar.height), sameRow: Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= 8, contextRow: (() => {
          const span = document.querySelector(".location-context > span").getBoundingClientRect(), strong = document.querySelector(".location-context strong").getBoundingClientRect();
          return Math.abs((span.top + span.bottom) / 2 - (strong.top + strong.bottom) / 2) <= 6; })() };
      });
      assert.ok(top.height <= 64, `${role} · ${label}: topo com ${top.height}px`);
      assert.ok(top.sameRow && top.contextRow, `${role} · ${label}: turma, tela e sessão numa linha`);
    }
    await context.close();
  }
});

test("S5: no celular o cabeçalho é baixo e o Sair tem área de toque de 44 px", async () => {
  for (const [width, height] of [[390, 844], [320, 640]]) {
    const { context, page } = await open({ width, height });
    const header = await page.evaluate(() => {
      const bar = document.querySelector(".sidebar").getBoundingClientRect(), logo = document.querySelector(".brand-logo").getBoundingClientRect(), out = document.querySelector('[data-action="logout"]').getBoundingClientRect();
      return { height: Math.round(bar.height), logo: Math.round(logo.height), out: [Math.round(out.width), Math.round(out.height)] };
    });
    assert.ok(header.height <= 64, `cabeçalho com ${header.height}px em ${width}px`);
    // O logo (PNG com o nome dentro do círculo) não desce de 48 px para continuar legível; quem limita é a faixa.
    assert.ok(header.logo >= 44 && header.logo <= 48, `logo com ${header.logo}px em ${width}px`);
    assert.ok(header.out.every((n) => n >= 44), `Sair com ${header.out.join("×")} em ${width}px`);
    assert.ok(await page.locator("#cohort").isVisible());
    assert.equal(await page.locator("#cohort").inputValue(), "BRSA0267");
    await context.close();
  }
});

test("S6: aluno tem cinco destinos numa linha e admin usa menu no fluxo sem cobrir conteúdo", async () => {
  for (const role of ["student", "admin"]) for (const [width, height] of [[390, 844], [320, 640]]) {
    const { context, page } = await open({ role, width, height });
    const nav = await page.locator(".sidebar nav").evaluate((el) => {
      const r = el.getBoundingClientRect(), fade = getComputedStyle(el, "::before"), s = getComputedStyle(el);
      const visible = [...el.querySelectorAll(".nav-item")].filter((item) => item.getClientRects().length);
      return { height: Math.round(r.height), position: s.position, overlay: fade.content !== "none" && fade.content !== "normal", border: s.borderTopWidth,
        rows: new Set(visible.map((i) => Math.round(i.getBoundingClientRect().top))).size,
        items: visible.map((i) => { const b = i.getBoundingClientRect(); return b.height >= 44 && b.left >= 0 && b.right <= innerWidth; }) };
    });
    assert.equal(nav.position, role === "student" ? "fixed" : "static");
    assert.equal(nav.rows, role === "student" ? 1 : 3, `${role}: linhas da barra em ${width}px`);
    assert.equal(nav.items.length, role === "student" ? 5 : 10);
    assert.ok(nav.height <= (role === "student" ? 120 : 180), `${role}: barra com ${nav.height}px em ${width}px`);
    assert.ok(!nav.overlay && nav.border === "1px", `${role}: borda nítida, sem camada sobre o conteúdo em ${width}px`);
    assert.ok(nav.items.every(Boolean), `${role}: itens com 44 px e dentro da tela em ${width}px`);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    const gap = await page.evaluate(() => document.querySelector(".sidebar nav").getBoundingClientRect().top - document.querySelector(".main-footer").getBoundingClientRect().bottom);
    if (role === "student") assert.ok(gap >= 0, `${role}: rodapé acima da barra em ${width}px`);
    else assert.ok(await page.evaluate(() => document.querySelector(".sidebar nav").getBoundingClientRect().bottom <= document.querySelector("#main-content").getBoundingClientRect().top + 1), "menu do admin no fluxo, antes do conteúdo");
    await context.close();
  }
});

test("S7: em todas as telas do aluno, o foco pelo teclado nunca fica atrás da barra inferior", async () => {
  for (const [width, height] of [[390, 844], [320, 640]]) {
    const { context, page } = await open({ width, height });
    for (const [label, title] of VIEWS.student) {
      await go(page, label, title);
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator("#main-content").focus();
      const hidden = [];
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press("Tab");
        const spot = await page.evaluate(() => { const a = document.activeElement; if (!a.closest(".main")) return null;
          const r = a.getBoundingClientRect(), nav = document.querySelector(".sidebar nav").getBoundingClientRect();
          return { text: (a.textContent || a.id || a.name).trim().slice(0, 30), ok: r.top >= 0 && (a.matches('[role="tabpanel"]') && r.height > nav.top ? r.top + (parseFloat(getComputedStyle(a).lineHeight) || parseFloat(getComputedStyle(a).fontSize) * 1.5) <= nav.top + 0.5 : r.bottom <= nav.top + 0.5) }; });
        if (!spot) break;
        if (!spot.ok) hidden.push(spot.text);
      }
      assert.deepEqual(hidden, [], `${label} em ${width}px`);
    }
    await context.close();
  }
});

test("S8: nenhum papel tem rolagem lateral ou item de menu fora da tela, de 320 a 1440 px", async () => {
  for (const role of ["student", "instructor", "admin"]) for (const width of [320, 390, 768, 1440]) {
    const { context, page, errors, external } = await open({ role, width });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${role} em ${width}px`);
    assert.ok(await page.locator(".sidebar nav .nav-item").evaluateAll((els) => els.every((el) => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1; })), `${role}: menu em ${width}px`);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
  }
});

// #164: navegação contextual da Biblioteca AWS. A sincronização de aprendizagem responde indisponível: o teste é da casca.
const LIBRARY_AREAS = [["Serviços", "clf-c02/categorias"], ["Fundamentos", "clf-c02/fundamentos"], ["Comparador", "clf-c02/comparador"],
  ["Flashcards", "clf-c02/flashcards"], ["Desafios", "clf-c02/desafios"]];
async function openLibrary(options) {
  const opened = await open(options);
  await opened.context.route("**/api/learning/**", (route) => route.fulfill({ status: 503, json: { message: "Sincronização indisponível no teste." } }));
  return opened;
}
const libraryPath = (page) => page.evaluate(() => new URLSearchParams(location.search).get("biblioteca"));
const sidebarCurrent = (page) => page.evaluate(() => [...document.querySelectorAll('.sidebar [aria-current="page"], #library-navigation [aria-current="page"]')]
  .map((node) => node.getAttribute("aria-label") || node.textContent.trim()));
async function waitLibrary(page, path) {
  await page.waitForFunction((expected) => new URLSearchParams(location.search).get("biblioteca") === expected, path);
  await page.locator(".aws-library-page h1").waitFor();
}
const PROFILE_ITEMS = { student: "Minha jornada de estudos", instructor: "Atualizar notas", admin: "Turmas e acessos" };

test("S9 (#164): na Biblioteca, a barra lateral mostra as cinco áreas com o item ativo pela rota, e a seta restaura o menu do perfil", async () => {
  for (const role of ["student", "instructor", "admin"]) {
    const { context, page, errors, external } = await openLibrary({ role });
    await page.getByRole("navigation", { name: "Menu principal" }).getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
    await waitLibrary(page, "certificacoes");
    const nav = page.getByRole("navigation", { name: "Biblioteca AWS" });
    assert.equal(await page.getByRole("navigation", { name: "Menu principal" }).count(), 0, `${role}: o menu do portal sai da barra lateral`);
    assert.deepEqual((await nav.getByRole("link").allTextContents()).map((text) => text.trim()), LIBRARY_AREAS.map(([name]) => name), role);
    assert.deepEqual(await sidebarCurrent(page), [], `${role}: a lista de certificações não marca nenhuma área`);
    // Cada área navega para a rota existente; o item ativo acompanha e o foco vai ao título, como em toda troca de página.
    for (const [name, path] of LIBRARY_AREAS) {
      await nav.getByRole("link", { name, exact: true }).click();
      await waitLibrary(page, path);
      assert.deepEqual(await sidebarCurrent(page), [name], `${role}: ${path}`);
      assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1", `${role}: foco em ${path}`);
      assert.equal(await nav.getByRole("link", { name, exact: true }).getAttribute("href"), `/?biblioteca=${encodeURIComponent(path)}`);
    }
    // Voltar e avançar do navegador: o item ativo sai da rota, não de estado da tela.
    await page.goBack();
    await waitLibrary(page, "clf-c02/flashcards");
    assert.deepEqual(await sidebarCurrent(page), ["Flashcards"], `${role}: voltar`);
    await page.goForward();
    await waitLibrary(page, "clf-c02/desafios");
    assert.deepEqual(await sidebarCurrent(page), ["Desafios"], `${role}: avançar`);
    // A seta troca só o menu: endereço, histórico e conteúdo continuam; o foco vai ao item da Biblioteca no menu do perfil.
    const [url, length, title] = [page.url(), await page.evaluate(() => history.length), await page.locator(".aws-library-page h1").textContent()];
    await nav.getByRole("button", { name: "Voltar ao menu principal" }).click();
    const main = page.getByRole("navigation", { name: "Menu principal" });
    await main.waitFor();
    assert.equal(page.url(), url, `${role}: a rota não muda`);
    assert.equal(await page.evaluate(() => history.length), length, `${role}: o histórico não muda`);
    assert.equal(await page.locator(".aws-library-page h1").textContent(), title);
    assert.ok(await main.getByRole("button", { name: PROFILE_ITEMS[role], exact: true }).isVisible(), `${role}: menu do próprio perfil`);
    if (role === "student") assert.equal(await main.getByRole("button", { name: "Atualizar notas" }).count(), 0);
    if (role === "instructor") assert.equal(await main.getByRole("button", { name: "Turmas e acessos" }).count(), 0);
    assert.deepEqual(await page.evaluate(() => [document.activeElement.dataset.view, document.activeElement.getAttribute("aria-current")]), ["aws-library", "page"], role);
    // Reabrir a Biblioteca segue a rota existente do menu (lista de certificações) e devolve o menu contextual.
    await main.getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
    await waitLibrary(page, "certificacoes");
    assert.ok(await nav.isVisible(), `${role}: contexto de volta`);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
  }
});

test("S10 (#164): links diretos e recarga abrem o contexto com a área correta; voltar para fora da Biblioteca restaura a tela do perfil", async () => {
  const { context, page, errors } = await openLibrary({ role: "instructor" });
  for (const [path, name] of [["clf-c02/comparador/estrategias-de-migracao/rehost,relocate", "Comparador"], ["clf-c02/fundamentos/criptografia", "Fundamentos"],
    ["clf-c02/s3", "Serviços"], ["clf-c02/tarefas", "Serviços"], ["clf-c02/flashcards", "Flashcards"], ["clf-c02/desafios", "Desafios"]]) {
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent(path)}`);
    await waitLibrary(page, path);
    assert.deepEqual(await sidebarCurrent(page), [name], path);
    await page.reload();
    await waitLibrary(page, path);
    assert.deepEqual(await sidebarCurrent(page), [name], `recarga de ${path}`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test("S10b (#164): voltar do navegador para fora da Biblioteca restaura a tela anterior do perfil, mesmo com o menu contextual na barra", async () => {
  const { context, page, errors } = await openLibrary({ role: "instructor" });
  await go(page, "Publicações da turma", "Publicações da turma");
  await page.getByRole("navigation", { name: "Menu principal" }).getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
  await waitLibrary(page, "certificacoes");
  await page.goBack();
  await page.getByRole("heading", { name: "Publicações da turma", level: 1 }).waitFor();
  assert.equal(await libraryPath(page), null);
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.sidebar [aria-current="page"]')].map((node) => node.dataset.view)), ["history"]);
  assert.deepEqual(errors, []);
  await context.close();
});

test("S11 (#164): no celular, a barra inferior abre a gaveta da Biblioteca por toque e teclado, com Escape, foco preso e retorno do foco", async () => {
  for (const role of ["student", "instructor"]) for (const width of [390, 320]) {
    const { context, page, errors } = await openLibrary({ role, width, height: 800, touch: true });
    await page.locator(".sidebar nav").getByRole("button", { name: "Biblioteca AWS", exact: true }).tap();
    await waitLibrary(page, "certificacoes");
    const toggle = page.locator("#library-menu-toggle");
    const label = `${role} ${width}px`;
    await toggle.waitFor();
    // Fechada, a barra mostra só o botão da gaveta; as áreas não ficam escondidas atrás de rolagem lateral.
    assert.ok(await toggle.isVisible(), label);
    assert.equal(await page.locator(".sidebar nav a:visible, .sidebar nav [data-library-main-menu]:visible").count(), 0, label);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, label);
    // Toque: abre com o foco no "Fechar menu"; as cinco áreas e a seta ficam na gaveta.
    await toggle.tap();
    const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
    await dialog.waitFor();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Fechar menu");
    assert.deepEqual((await dialog.getByRole("link").allTextContents()).map((text) => text.trim()), LIBRARY_AREAS.map(([name]) => name));
    for (const link of await dialog.getByRole("link").all()) {
      const box = await link.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width && box.height >= 44, `${label}: área de toque e largura`);
    }
    // Teclado: Tab circula dentro da gaveta; Escape fecha e devolve o foco ao botão.
    await page.keyboard.press("Shift+Tab");
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Desafios", `${label}: Shift+Tab no primeiro vai ao último`);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Fechar menu", `${label}: Tab no último volta ao primeiro`);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    // O evento close do dialog chega numa tarefa seguinte ao fechamento.
    await page.waitForFunction(() => document.getElementById("library-menu-toggle").getAttribute("aria-expanded") === "false");
    assert.deepEqual(await page.evaluate(() => [document.activeElement.id, document.activeElement.getAttribute("aria-expanded")]), ["library-menu-toggle", "false"], label);
    assert.equal(await page.locator(".sidebar [data-library-items] a").count(), 5, `${label}: as áreas voltam à barra`);
    // Teclado: Enter abre; um link da gaveta navega, fecha a gaveta e leva o foco ao título.
    await toggle.focus();
    await page.keyboard.press("Enter");
    await dialog.waitFor();
    await dialog.getByRole("link", { name: "Fundamentos", exact: true }).press("Enter");
    await waitLibrary(page, "clf-c02/fundamentos");
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1", label);
    assert.deepEqual(await sidebarCurrent(page), ["Fundamentos"], label);
    assert.match(await toggle.textContent(), /Menu da Biblioteca\s*Fundamentos/, `${label}: a barra diz a área atual`);
    // A seta na gaveta devolve a barra inferior do perfil, sem mudar a rota.
    const url = page.url();
    await toggle.tap();
    await dialog.getByRole("button", { name: "Voltar ao menu principal" }).tap();
    await page.getByRole("navigation", { name: "Menu principal" }).waitFor();
    assert.equal(page.url(), url, label);
    assert.equal(await page.locator("#library-menu-toggle").count(), 0, label);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.view), "aws-library", label);
    assert.ok(await page.locator(".sidebar nav").getByRole("button", { name: PROFILE_ITEMS[role], exact: true }).count(), label);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test("S11b (#371): em 390 px, Fundamentos abre sem gaveta na capa e logo após a busca do CLF-C02", async (t) => {
  const { context, page, errors } = await openLibrary({ width: 390, height: 844, touch: true });
  t.after(() => context.close());
  const library = page.locator(".aws-library-page");
  const link = library.getByRole("link", { name: "Fundamentos", exact: true });
  const path = "clf-c02/fundamentos";
  const topic = `${path}/elasticidade-e-resiliencia`;
  // Três toques desde o menu do aluno, sem abrir a gaveta nem digitar uma busca.
  await page.locator(".sidebar nav").getByRole("button", { name: "Biblioteca AWS", exact: true }).tap();
  await waitLibrary(page, "certificacoes");
  assert.equal(await link.getAttribute("href"), `/?biblioteca=${encodeURIComponent(path)}`);
  await link.tap();
  await waitLibrary(page, path);
  const card = library.locator(`#aws-foundations-results a[data-aws-library-path="${topic}"]`);
  await card.getByText(/alta disponibilidade/i).tap();
  await waitLibrary(page, topic);
  await library.getByRole("region", { name: "Serviços relacionados" }).getByRole("link", { name: /Amazon EC2/ }).tap();
  await waitLibrary(page, "clf-c02/ec2");
  await page.goBack();
  await waitLibrary(page, topic);
  assert.deepEqual(await sidebarCurrent(page), ["Fundamentos"]);

  await page.goto(`${origin}/?biblioteca=clf-c02`);
  const search = library.locator("#aws-library-search");
  await search.fill("alta disponibilidade");
  await library.locator(`#aws-library-results a[data-aws-library-path="${topic}"]`).waitFor();
  await search.press("Tab");
  assert.ok(await link.evaluate((node) => node.matches(":focus-visible")));
  const spot = await focusSpot(page);
  assert.ok(spot.whole && spot.outline);
  await page.keyboard.press("Enter");
  await waitLibrary(page, path);
  const filter = library.locator("#aws-foundations-search");
  await filter.fill("CIDR");
  await card.waitFor({ state: "detached" });
  await filter.fill("alta disponibilidade");
  await card.waitFor();
  assert.deepEqual(errors, []);
});

test("S12 (#164): a gaveta aberta fecha ao passar para o desktop e as áreas voltam à barra lateral", async () => {
  const { context, page, errors } = await openLibrary({ role: "student", width: 390, height: 800 });
  await page.locator(".sidebar nav").getByRole("button", { name: "Biblioteca AWS", exact: true }).click();
  await waitLibrary(page, "certificacoes");
  await page.locator("#library-menu-toggle").click();
  await page.getByRole("dialog", { name: "Menu da Biblioteca" }).waitFor();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("dialog", { name: "Menu da Biblioteca" }).waitFor({ state: "hidden" });
  const nav = page.locator(".sidebar").getByRole("navigation", { name: "Biblioteca AWS" });
  assert.deepEqual((await nav.getByRole("link").allTextContents()).map((text) => text.trim()), LIBRARY_AREAS.map(([name]) => name));
  assert.ok(await nav.getByRole("link", { name: "Comparador", exact: true }).isVisible());
  assert.equal(await page.locator("#library-menu-toggle").isVisible(), false);
  assert.deepEqual(errors, []);
  await context.close();
});

// QA-164-01 (Codex OP 1): ao fechar a gaveta pela mudança de largura, o foco vai ao mesmo item na barra lateral; se
// estava no "Fechar menu", vai à área ativa. Nunca fica no corpo da página.
// Estado da gaveta e do foco, para o diagnóstico quando o foco não volta depois do fechamento por largura.
const drawerState = (page) => page.evaluate(() => {
  const dialog = document.querySelector("#library-navigation"), items = document.querySelector("[data-library-items]");
  return { active: document.activeElement?.tagName, open: dialog?.open, returnValue: dialog?.returnValue, itemsIn: items?.closest("dialog") ? "gaveta" : items?.closest(".sidebar") ? "barra" : "fora",
    display: items && getComputedStyle(items).display, width: innerWidth, expanded: document.querySelector("#library-menu-toggle")?.getAttribute("aria-expanded") };
});
async function waitFocusBack(page, id, timeout = 5000) {
  const ok = await page.waitForFunction(() => document.activeElement && document.activeElement !== document.body, null, { timeout }).then(() => true, () => false);
  assert.ok(ok, `${id}: foco no corpo da página; ${JSON.stringify(await drawerState(page))}`);
}

test("S12b (#164): a gaveta fechada por mudança de largura leva o foco ao mesmo item na barra lateral", async () => {
  const cases = [["Fundamentos", '[data-aws-library-path="clf-c02/fundamentos"]', '[data-aws-library-path="clf-c02/fundamentos"]'],
    ["Voltar ao menu principal", "[data-library-main-menu]", "[data-library-main-menu]"],
    ["Fechar menu", "[data-library-menu-close]", '[aria-current="page"]']];
  for (const role of ["student", "instructor"]) for (const width of [768, 1280]) for (const [name, start, expected] of cases) {
    const id = `${role} 390 → ${width}, foco em ${name}`;
    const { context, page, errors } = await openLibrary({ role, width: 390, height: 800 });
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent("clf-c02/comparador")}`);
    await page.locator(".aws-library-page h1").waitFor();
    await page.locator("#library-menu-toggle").focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
    await dialog.waitFor();
    for (let i = 0; i < 12 && !(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start)); i++) await page.keyboard.press("Tab");
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start), true, `${id}: foco inicial`);
    await page.setViewportSize({ width, height: 800 });
    await dialog.waitFor({ state: "hidden" });
    await waitFocusBack(page, id);
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`.sidebar [data-library-items] ${s}`), expected), true, id);
    assert.equal(await page.evaluate(() => document.activeElement.getClientRects().length > 0), true, `${id}: item visível`);
    assert.equal(await page.locator("#library-menu-toggle").getAttribute("aria-expanded"), "false", id);
    assert.equal(await page.evaluate(() => new URLSearchParams(location.search).get("biblioteca")), "clf-c02/comparador", id);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

// Reteste do QA-164-01: com a página rolada e o texto a 200%, o item que recebe o foco depois do fechamento por largura
// fica inteiro dentro da área visível (a barra lateral pode estar no fluxo da página, e não fixa).
// Ordem de eventos variável na mudança de largura: o navegador pode tirar o foco da gaveta (o item deixa de ser exibido)
// antes de o shell fechá-la. O destino é o último item focado na gaveta, e não o corpo da página.
test("S12d (#164): se o foco sai da gaveta antes do fechamento por largura, o último item focado nela recebe o foco", async () => {
  for (const role of ["student", "instructor"]) for (const [name, start, expected] of [
    ["Fundamentos", '[data-aws-library-path="clf-c02/fundamentos"]', '[data-aws-library-path="clf-c02/fundamentos"]'],
    ["Voltar ao menu principal", "[data-library-main-menu]", "[data-library-main-menu]"]]) {
    const id = `${role}, foco em ${name}`;
    const { context, page, errors } = await openLibrary({ role, width: 390, height: 800 });
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent("clf-c02/comparador")}`);
    await page.locator(".aws-library-page h1").waitFor();
    // Corrida do teste (achado 7656521554): o módulo do Comparador chega depois da primeira pintura e redesenha a página.
    // Se o render cair entre o blur() e a leitura da pré-condição, ele reabre a gaveta e devolve o foco ao último item —
    // comportamento correto do produto, que S13 e S12e cobrem. A gaveta só abre depois do módulo renderizado e da rede
    // ociosa, e o blur() e a pré-condição são lidos na mesma avaliação.
    await page.locator(".aws-compare-catalog-section").first().waitFor();
    await page.waitForLoadState("networkidle");
    await page.locator("#library-menu-toggle").focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
    await dialog.waitFor();
    for (let i = 0; i < 12 && !(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start)); i++) await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => { document.activeElement.blur(); return document.activeElement === document.body; }), true, `${id}: foco fora da gaveta`);
    await page.setViewportSize({ width: 1280, height: 800 });
    await dialog.waitFor({ state: "hidden" });
    await waitFocusBack(page, id);
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`.sidebar [data-library-items] ${s}`), expected), true, id);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

// CI #349: um render chega com a gaveta aberta já na largura de desktop, antes de o shell fechá-la. O render a fecha e
// não consegue reabri-la (o botão móvel some); o foco segue como no fechamento por largura. Ordem forçada: matchMedia
// mantém o shell "móvel" depois da troca para 1280 px, e o módulo do Comparador, retido, provoca o render.
test("S12e (#164): render com a gaveta aberta já no desktop leva o foco ao mesmo item na barra lateral", async () => {
  for (const [name, start, expected, blur] of [
    ["Fundamentos", '[data-aws-library-path="clf-c02/fundamentos"]', '[data-aws-library-path="clf-c02/fundamentos"]', false],
    ["Fundamentos, foco já fora da gaveta", '[data-aws-library-path="clf-c02/fundamentos"]', '[data-aws-library-path="clf-c02/fundamentos"]', true],
    ["Fechar menu", "[data-library-menu-close]", '[aria-current="page"]', false]]) {
    const id = `foco em ${name}`;
    const { context, page, errors } = await openLibrary({ role: "student", width: 390, height: 800 });
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query) => window.__forceMobile && query === "(max-width: 760px)" ? { ...original(query), matches: true, media: query } : original(query);
    });
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await context.route("**/pages/aws-comparisons.js", async (route) => { await held; await route.fallback(); });
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent("clf-c02/comparador")}`);
    await page.locator(".aws-library-page h1").waitFor();
    await page.locator("#library-menu-toggle").focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
    await dialog.waitFor();
    for (let i = 0; i < 12 && !(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start)); i++) await page.keyboard.press("Tab");
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start), true, `${id}: foco inicial`);
    if (blur) await page.evaluate(() => document.activeElement.blur());
    await page.evaluate(() => { window.__forceMobile = true; document.querySelector(".sidebar").dataset.before = "1"; });
    await page.setViewportSize({ width: 1280, height: 800 });
    assert.equal(await page.evaluate(() => document.querySelector("#library-navigation").open), true, `${id}: gaveta ainda aberta`);
    const reply = page.waitForResponse((response) => response.url().endsWith("/pages/aws-comparisons.js"));
    release();
    await reply;
    await page.waitForFunction(() => !document.querySelector(".sidebar")?.dataset.before);
    await page.evaluate(() => { window.__forceMobile = false; });
    await waitFocusBack(page, id);
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`.sidebar [data-library-items] ${s}`), expected), true, `${id}: ${JSON.stringify(await drawerState(page))}`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test("S12c (#164): depois do fechamento por largura, o item focado fica inteiro na área visível, com a página rolada e texto ampliado", async () => {
  const cases = [["Fundamentos", '[data-aws-library-path="clf-c02/fundamentos"]', '[data-aws-library-path="clf-c02/fundamentos"]'],
    ["Desafios", '[data-aws-library-path="clf-c02/desafios"]', '[data-aws-library-path="clf-c02/desafios"]'],
    ["Voltar ao menu principal", "[data-library-main-menu]", "[data-library-main-menu]"],
    ["Fechar menu", "[data-library-menu-close]", '[aria-current="page"]']];
  // Combinações em que a barra lateral volta ao fluxo da página (data-sidebar="rola"), com texto normal e a 200%.
  const sizes = [[768, 1024, 2], [1024, 600, 2], [1280, 600, 1]];
  for (const role of ["student", "instructor"]) for (const [width, height, text] of sizes) for (const [name, start, expected] of cases) {
    const id = `${role} 390 → ${width}×${height}, texto ${text * 100}%, foco em ${name}`;
    const { context, page, errors } = await openLibrary({ role, width: 390, height: 844, text });
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent("clf-c02/comparador")}`);
    await page.locator(".aws-library-page h1").waitFor();
    // O conteúdo da área chega depois: rola só quando a página já tem altura para isso, e confirma a rolagem.
    await page.waitForFunction(() => document.documentElement.scrollHeight > innerHeight * 2);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => scrollY > 0);
    await page.locator("#library-menu-toggle").focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu da Biblioteca" });
    await dialog.waitFor();
    for (let i = 0; i < 12 && !(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start)); i++) await page.keyboard.press("Tab");
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`#library-navigation ${s}`), start), true, `${id}: foco inicial`);
    await page.setViewportSize({ width, height });
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction((s) => document.activeElement?.matches(`.sidebar [data-library-items] ${s}`), expected);
    // A barra cresce quando os itens voltam e o shell a reposiciona em seguida: mede depois que o layout assenta.
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate((s) => document.activeElement?.matches(`.sidebar [data-library-items] ${s}`), expected), true, `${id}: foco mantido`);
    const box = await page.evaluate(() => {
      const rect = document.activeElement.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, height: innerHeight, width: innerWidth };
    });
    assert.ok(box.top >= 0 && box.bottom <= box.height && box.left >= 0 && box.right <= box.width, `${id}: ${JSON.stringify(box)}`);
    // Foco vindo do teclado: o contorno aparece (:focus-visible) e não é recortado por um contêiner com rolagem.
    assert.equal(await page.evaluate(() => document.activeElement.matches(":focus-visible")), true, `${id}: contorno de foco`);
    assert.equal(await page.evaluate(() => new URLSearchParams(location.search).get("biblioteca")), "clf-c02/comparador", id);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

// #164 fatia 2: a barra horizontal "Áreas do …" saiu das páginas da Biblioteca. As cinco opções ficam só no menu
// contextual, com a área ativa pela rota, a seta de retorno, breadcrumbs, busca e filtros preservados.
test("S14 (#164): sem barra horizontal de áreas; as cinco opções, a área ativa, a seta, breadcrumbs, busca e filtros continuam", async () => {
  const { context, page, errors } = await openLibrary({ role: "student" });
  const routes = [
    ["clf-c02/categorias", "Serviços", { search: true, filters: true, ready: "#aws-library-search" }],
    ["clf-c02/s3", "Serviços", { breadcrumbs: true }],
    ["clf-c02/fundamentos", "Fundamentos", { search: true, ready: "#aws-foundations-search" }],
    ["clf-c02/fundamentos/classes-do-s3", "Fundamentos", { breadcrumbs: true }],
    ["clf-c02/comparador", "Comparador", { ready: ".aws-compare-catalog-section" }],
    ["clf-c02/flashcards", "Flashcards", {}],
    ["clf-c02/desafios", "Desafios", { ready: ".aws-challenge-catalog article" }],
  ];
  for (const [route, active, expect] of routes) {
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent(route)}`);
    await page.locator(".aws-library-page h1").first().waitFor();
    // Os módulos da página chegam depois da primeira pintura (import dinâmico); a leitura vale para o render final.
    await page.waitForLoadState("networkidle");
    if (expect.ready) await page.locator(expect.ready).first().waitFor();
    await page.waitForFunction(() => document.querySelectorAll(".sidebar [data-library-items] a.nav-item").length === 5);
    const state = await page.evaluate(() => ({
      horizontal: document.querySelectorAll(".aws-library-study-nav, .aws-library-page nav[aria-label^='Áreas do']").length,
      // Nenhum outro conjunto de links para as cinco áreas no conteúdo da página.
      contentAreas: [...document.querySelectorAll("#main-content nav")].filter((nav) =>
        ["/categorias", "/fundamentos", "/comparador", "/flashcards", "/desafios"].every((suffix) => nav.querySelector(`a[data-aws-library-path$="${suffix}"]`))).length,
      sidebar: [...document.querySelectorAll(".sidebar [data-library-items] a.nav-item")].map((link) => link.textContent.trim()),
      current: document.querySelector('.sidebar [data-library-items] [aria-current="page"]')?.textContent.trim(),
      back: !!document.querySelector(".sidebar [data-library-items] [data-library-main-menu]"),
      breadcrumbs: !!document.querySelector(".aws-library-page .aws-library-breadcrumbs"),
      search: !!document.querySelector('.aws-library-page input[type="search"]'),
      filters: !!document.querySelector(".aws-library-page [data-aws-discovery-filter], .aws-library-page .aws-library-filters"),
    }));
    assert.equal(state.horizontal, 0, `${route}: barra horizontal`);
    assert.equal(state.contentAreas, 0, `${route}: áreas repetidas no conteúdo`);
    assert.deepEqual(state.sidebar, ["Serviços", "Fundamentos", "Comparador", "Flashcards", "Desafios"], route);
    assert.equal(state.current, active, `${route}: área ativa`);
    assert.equal(state.back, true, `${route}: seta de retorno`);
    if (expect.breadcrumbs) assert.equal(state.breadcrumbs, true, `${route}: breadcrumbs`);
    if (expect.search) assert.equal(state.search, true, `${route}: busca`);
    if (expect.filters) assert.equal(state.filters, true, `${route}: filtros`);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test("S13 (#164): um render no meio da navegação pelo teclado (o módulo do Comparador que chega depois) mantém o foco na seta e no link da Biblioteca", async () => {
  for (const selector of ["[data-library-main-menu]", '[aria-current="page"]']) {
    const { context, page, errors } = await openLibrary({ role: "instructor" });
    let release;
    const held = new Promise((resolve) => { release = resolve; });
    await context.route("**/pages/aws-comparisons.js", async (route) => { await held; await route.fallback(); });
    await page.goto(`${origin}/?biblioteca=${encodeURIComponent("clf-c02/comparador")}`);
    await page.locator(".aws-library-page h1").waitFor();
    const target = page.locator(`.sidebar [data-library-items] ${selector}`);
    await target.focus();
    await page.evaluate(() => { document.querySelector(".sidebar").dataset.before = "1"; });
    const reply = page.waitForResponse((response) => response.url().endsWith("/pages/aws-comparisons.js"));
    release();
    await reply;
    await page.waitForFunction(() => !document.querySelector(".sidebar")?.dataset.before);
    assert.equal(await page.evaluate((s) => document.activeElement.matches(`.sidebar [data-library-items] ${s}`), selector), true,
      `${selector}: o foco continua no mesmo item depois do render`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

// UX-3 (#65, #164), variante B. (1) No celular, o botão "Menu da Biblioteca" ocupa a barra inteira: a grade de duas a quatro
// colunas dos menus curtos o espremia na primeira coluna. (2) Com a barra inferior fixa, o título que recebe o foco ao abrir
// a tela (C7.1) fica inteiro acima dela; antes, só o menu no fluxo revelava o título (na main, a ficha da Biblioteca a
// 390×844 com texto a 200% abria com o título focado sob a barra).
const UX3_PAGES = [["Jornada", "?jornada=clf-c02"], ["Simulados", "?simulados=clf-c02"], ["Ficha da Biblioteca", "?biblioteca=clf-c02%2Fec2"],
  ["Flashcards", "?biblioteca=clf-c02%2Fflashcards"]];
async function ux3Page(page, query) {
  await page.goto(`${origin}/${query}`);
  await page.locator("main h1").first().waitFor();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
// Título focado, inteiro na janela e acima da barra quando ela está fixa; sem rolagem manual.
const titleSpot = (page) => page.evaluate(() => {
  const nav = document.querySelector(".sidebar nav"), fixed = getComputedStyle(nav).position === "fixed", h1 = document.querySelector("main h1").getBoundingClientRect();
  const limit = fixed ? nav.getBoundingClientRect().top : innerHeight;
  return { mode: document.documentElement.dataset.bottomNav, fixed, active: document.activeElement.tagName, top: Math.round(h1.top), bottom: Math.round(h1.bottom), limit: Math.round(limit),
    whole: h1.top >= -0.5 && h1.bottom <= limit + 0.5, overflowX: document.documentElement.scrollWidth - innerWidth };
});

test("S15 (UX-3): no celular, o botão da gaveta da Biblioteca ocupa a barra inteira, e a barra fica com a altura da barra do aluno", async () => {
  for (const o of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 390, height: 844, text: 2 }]) {
    const { context, page, errors } = await openLibrary({ role: "student", ...o });
    const id = `${o.width}×${o.height}${o.text ? ` texto ${o.text * 100}%` : ""}`;
    await ux3Page(page, UX3_PAGES[0][1]);
    const student = await page.locator(".sidebar nav").evaluate((nav) => nav.getBoundingClientRect().height);
    await ux3Page(page, UX3_PAGES[3][1]);
    const m = await page.evaluate(() => {
      const nav = document.querySelector(".sidebar nav"), s = getComputedStyle(nav), b = nav.getBoundingClientRect(), t = document.querySelector("#library-menu-toggle").getBoundingClientRect();
      return { inner: [b.left + parseFloat(s.paddingLeft), b.right - parseFloat(s.paddingRight)], toggle: [t.left, t.right], height: b.height, toggleHeight: t.height };
    });
    assert.ok(m.toggle[0] <= m.inner[0] + 0.5 && m.toggle[1] >= m.inner[1] - 0.5, `${id}: botão em ${m.toggle.map(Math.round)}, barra em ${m.inner.map(Math.round)}`);
    assert.ok(m.toggleHeight >= 44, `${id}: área de toque`);
    // Com texto normal, rótulo e área atual cabem numa linha: a barra tem a altura da barra do aluno.
    if (!o.text) assert.ok(Math.abs(m.height - student) <= 1, `${id}: barra da Biblioteca com ${Math.round(m.height)} px (aluno: ${Math.round(student)} px)`);
    assert.deepEqual(await page.locator(".sidebar").evaluate(brokenWords), [], `${id}: palavras partidas na casca`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

test("S16 (UX-3): com a barra inferior fixa, o título focado ao abrir a tela fica inteiro acima dela; o modo do menu do aluno não muda", async () => {
  // Modo esperado do menu do aluno (Jornada e Simulados), igual ao da main; a Biblioteca segue a medida do próprio botão.
  for (const o of [{ width: 390, height: 844, text: 2, scheme: "light", student: "fixa" }, { width: 320, height: 640, text: 2, scheme: "dark", student: "fluxo" },
    { width: 320, height: 568, text: 2, scheme: "dark", student: "fluxo" }, { width: 568, height: 320, scheme: "light", student: "fixa" }, { width: 320, height: 640, scheme: "light", student: "fixa" }]) {
    const { context, page, errors, external } = await openLibrary({ role: "student", width: o.width, height: o.height, text: o.text });
    await page.emulateMedia({ colorScheme: o.scheme });
    const id = `${o.width}×${o.height}${o.text ? ` texto ${o.text * 100}%` : ""} ${o.scheme}`;
    for (const [name, query] of UX3_PAGES) {
      await ux3Page(page, query);
      const m = await titleSpot(page), label = `${id} · ${name}`;
      if (["Jornada", "Simulados"].includes(name)) assert.equal(m.mode, o.student, `${label}: modo do menu do aluno`);
      assert.ok(m.active === "H1" && m.whole, `${label}: título focado em ${m.top}–${m.bottom} px, limite ${m.limit} px (${m.mode})`);
      assert.equal(m.overflowX, 0, `${label}: rolagem lateral`);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
  }
});

test("S17 (UX-3): navegar dentro da Biblioteca (link e gaveta) e percorrer a ficha pelo Tab nunca deixam o foco sob a barra fixa", async () => {
  for (const o of [{ width: 320, height: 640, text: 2, scheme: "dark" }, { width: 390, height: 844, text: 2, scheme: "light" }]) {
    const { context, page, errors } = await openLibrary({ role: "student", width: o.width, height: o.height, text: o.text });
    await page.emulateMedia({ colorScheme: o.scheme });
    const id = `${o.width}×${o.height} texto ${o.text * 100}% ${o.scheme}`;
    // Link no conteúdo: da categoria Computação para a ficha do EC2 (o título vem depois de cinco linhas de breadcrumbs).
    await ux3Page(page, "?biblioteca=clf-c02%2Fcategorias%2Fcompute");
    await page.locator('main a[data-aws-library-path="clf-c02/ec2"]').first().click();
    await waitLibrary(page, "clf-c02/ec2");
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    let spot = await titleSpot(page);
    assert.ok(spot.fixed && spot.active === "H1" && spot.whole, `${id} · EC2 pelo link: título focado em ${spot.top}–${spot.bottom} px, barra em ${spot.limit} px`);
    // CI 50601312414: com o módulo do diagrama atrasado, o corpo da ficha seguia oculto ("Carregando ficha…") e o Tab ia
    // direto ao seletor de Aparência no rodapé; o corpo aparecia em seguida acima dele e o empurrava para fora da janela.
    // O percurso pelo Tab começa com o corpo da ficha já exibido.
    await page.locator("main [data-aws-diagram-pending]").waitFor({ state: "detached" });
    // Tab pelo conteúdo da ficha: cada controle focado fica inteiro acima da barra, com contorno.
    const hidden = [];
    let seen = 0;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const f = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a.closest(".main")) return null;
        const r = a.getBoundingClientRect(), bar = document.querySelector(".sidebar nav").getBoundingClientRect();
        return { name: (a.textContent || a.id).trim().slice(0, 30), ok: r.top >= 0 && r.bottom <= bar.top + 0.5 && parseFloat(getComputedStyle(a).outlineWidth) >= 2 };
      });
      if (!f) continue;
      seen++;
      if (!f.ok) hidden.push(f.name);
    }
    assert.ok(seen >= 10, `${id}: controles percorridos: ${seen}`);
    assert.deepEqual(hidden, [], `${id}: foco sob a barra ou sem contorno`);
    // Gaveta: o título da nova área recebe o foco e fica inteiro acima da barra.
    await page.locator("#library-menu-toggle").click();
    await page.getByRole("dialog", { name: "Menu da Biblioteca" }).getByRole("link", { name: "Flashcards", exact: true }).click();
    await waitLibrary(page, "clf-c02/flashcards");
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    spot = await titleSpot(page);
    assert.ok(spot.fixed && spot.active === "H1" && spot.whole, `${id} · Flashcards pela gaveta: título focado em ${spot.top}–${spot.bottom} px, barra em ${spot.limit} px`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});

// #304 (achado do #281, P3 2): com o módulo do diagrama atrasado, o corpo da ficha fica oculto ("Carregando ficha…",
// #103) e o Tab passa por ela até o seletor de Aparência, no rodapé. Quando o corpo aparece acima, o seletor continua
// focado e precisa continuar à vista, inteiro acima da barra inferior quando ela é fixa (WCAG 2.4.11). Sem foco depois
// do corpo, a ficha não rola.
const DIAGRAMS_MODULE = "**/pages/aws-library-diagrams.js";
// Retém o módulo do diagrama até release(). Os demais módulos da ficha (fundamentos, Comparador, aprendizado) também
// crescem o corpo; release() só solta o diagrama depois que eles chegaram, para o teste medir só o efeito do diagrama.
async function holdDiagrams(page) {
  let open, inflight = 0;
  const held = new Promise((resolve) => { open = resolve; });
  const other = (request) => !request.url().endsWith("/pages/aws-library-diagrams.js");
  page.on("request", (request) => { if (other(request)) inflight++; });
  const done = (request) => { if (other(request)) inflight--; };
  page.on("requestfinished", done);
  page.on("requestfailed", done);
  await page.route(DIAGRAMS_MODULE, async (route) => { await held; await route.continue(); });
  const settled = async () => {
    for (let quiet = 0; quiet < 2;) {
      await settleFrames(page);
      quiet = inflight ? 0 : quiet + 1;
    }
  };
  return Object.assign(async () => { await settled(); open(); }, { settled });
}
const settleFrames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const focusSpot = (page) => page.evaluate(() => {
  const nav = document.querySelector(".sidebar nav"), fixed = getComputedStyle(nav).position === "fixed", a = document.activeElement;
  const limit = fixed ? nav.getBoundingClientRect().top : innerHeight, r = a.getBoundingClientRect();
  return { id: a.id, tag: a.tagName, top: Math.round(r.top), bottom: Math.round(r.bottom), limit: Math.round(limit), fixed,
    whole: r.top >= -0.5 && r.bottom <= limit + 0.5, outline: parseFloat(getComputedStyle(a).outlineWidth) >= 2, scrollY: Math.round(scrollY) };
});
// Com o corpo oculto, o Tab sai do contexto da ficha direto para o rodapé.
async function tabToAppearance(page) {
  for (let i = 0; i < 15 && await page.evaluate(() => document.activeElement.id) !== "appearance"; i++) await page.keyboard.press("Tab");
}
// A rolagem da roda é assíncrona: espera começar e, depois, parar por dez leituras seguidas.
async function wheel(page, dy) {
  const start = await page.evaluate(() => scrollY), { width, height } = page.viewportSize();
  await page.mouse.move(width / 2, height / 3);
  await page.mouse.wheel(0, dy);
  await page.waitForFunction((from) => scrollY !== from, start);
  for (let last = NaN, still = 0; still < 10;) {
    await settleFrames(page);
    const now = await page.evaluate(() => scrollY);
    still = now === last ? still + 1 : 0;
    last = now;
  }
}

test("S18 (#304): com o diagrama atrasado, o controle focado no rodapé continua à vista e acima da barra quando o corpo da ficha aparece", async () => {
  // Em 360×760 e 1024×491, o próprio Tab rola a página e para com até 0,5 px de arredondamento no recuo. Com "gap", a
  // pessoa rola um pouco, e o controle fica entre o recuo e o limite: inteiro à vista, também é acompanhado.
  for (const o of [{ width: 320, height: 640, text: 2, scheme: "dark" }, { width: 320, height: 800, text: 2, scheme: "light" },
    { width: 390, height: 844, text: 2, scheme: "light" }, { width: 1440, height: 900, scheme: "dark" },
    { width: 360, height: 760, scheme: "light" }, { width: 1024, height: 491, scheme: "dark" },
    { width: 320, height: 640, text: 2, scheme: "light", gap: true }]) {
    const { context, page, errors, external } = await openLibrary({ role: "student", width: o.width, height: o.height, text: o.text });
    await page.emulateMedia({ colorScheme: o.scheme });
    const id = `${o.width}×${o.height} texto ${(o.text ?? 1) * 100}% ${o.scheme}${o.gap ? ", entre o recuo e o limite" : ""}`;
    const release = await holdDiagrams(page);
    await page.goto(`${origin}/?biblioteca=clf-c02%2Fec2`);
    await page.locator("main [data-aws-diagram-pending]").waitFor();
    await tabToAppearance(page);
    let spot = await focusSpot(page);
    if (o.gap) {
      await release.settled();
      await wheel(page, spot.bottom - (spot.limit - 4));
      spot = await focusSpot(page);
      assert.ok(spot.bottom > spot.limit - 10, `${id}: seletor em ${spot.top}–${spot.bottom} px, limite ${spot.limit} px`);
    }
    assert.equal(spot.id, "appearance", `${id}: o Tab chega ao seletor de Aparência com o corpo oculto`);
    assert.ok(spot.whole, `${id}: o seletor começa à vista (${spot.top}–${spot.bottom} px, limite ${spot.limit} px)`);
    await release();
    await page.locator("main [data-aws-diagram-pending]").waitFor({ state: "detached" });
    await settleFrames(page);
    spot = await focusSpot(page);
    assert.equal(spot.id, "appearance", `${id}: o foco não muda de lugar`);
    assert.ok(spot.whole && spot.outline, `${id}: seletor focado em ${spot.top}–${spot.bottom} px, limite ${spot.limit} px (barra ${spot.fixed ? "fixa" : "no fluxo"}), contorno ${spot.outline}`);
    assert.equal(await page.locator("main .aws-library-editorial").isVisible(), true, `${id}: corpo da ficha exibido`);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
  }
  // Sem foco depois do corpo: o título focado ao abrir (UX-3) continua focado, e a ficha não rola.
  for (const o of [{ width: 390, height: 844, text: 2, scheme: "light" }, { width: 1440, height: 900, scheme: "dark" }]) {
    const { context, page, errors } = await openLibrary({ role: "student", width: o.width, height: o.height, text: o.text });
    await page.emulateMedia({ colorScheme: o.scheme });
    const id = `${o.width}×${o.height} texto ${(o.text ?? 1) * 100}% ${o.scheme}`;
    const release = await holdDiagrams(page);
    await page.goto(`${origin}/?biblioteca=clf-c02%2Fec2`);
    await page.locator("main [data-aws-diagram-pending]").waitFor();
    await settleFrames(page);
    const before = await focusSpot(page);
    assert.equal(before.tag, "H1", `${id}: título focado ao abrir a ficha`);
    await release();
    await page.locator("main [data-aws-diagram-pending]").waitFor({ state: "detached" });
    await settleFrames(page);
    const now = await focusSpot(page);
    assert.deepEqual([now.tag, now.scrollY], [before.tag, before.scrollY], `${id}: sem foco no rodapé, a ficha não rola`);
    assert.deepEqual(errors, []);
    await context.close();
  }
  // Com fragmento no endereço, o foco vai ao destino quando o corpo aparece, e a página não passa antes pelo rodapé.
  const { context, page, errors } = await openLibrary({ role: "student", width: 390, height: 844 });
  const release = await holdDiagrams(page);
  await page.goto(`${origin}/?biblioteca=clf-c02%2Fec2#aws-library-pitfalls`);
  await page.locator("main [data-aws-diagram-pending]").waitFor();
  await tabToAppearance(page);
  await page.evaluate(() => { window.followed = 0; document.activeElement.scrollIntoView = () => { window.followed++; }; });
  assert.equal((await focusSpot(page)).id, "appearance", "fragmento: foco no rodapé antes da soltura");
  await release();
  await page.locator("main [data-aws-diagram-pending]").waitFor({ state: "detached" });
  await settleFrames(page);
  assert.equal((await focusSpot(page)).id, "aws-library-pitfalls", "fragmento: o foco vai ao destino");
  assert.equal(await page.evaluate(() => window.followed), 0, "fragmento: a página não acompanha o controle que perdeu o foco");
  assert.deepEqual(errors, []);
  await context.close();
});

// #304 (P2 da revisão): quem rola a ficha durante "Carregando ficha…" não é levado de volta ao controle ou ao título
// focado, e um foco no <main>, de um clique em área vazia, não move a página.
test("S19 (#304): com o diagrama atrasado, a ficha fica onde a pessoa rolou quando o corpo aparece", async () => {
  const cases = [
    { width: 844, height: 390, focus: "H1", scroll: 1 }, { width: 320, height: 640, text: 2, focus: "H1", scroll: 1 },
    { width: 1280, height: 720, text: 2, focus: "H1", scroll: 1 },
    { width: 390, height: 844, focus: "MAIN", scroll: 0 },
    { width: 320, height: 640, text: 2, focus: "SELECT", scroll: -1 }, { width: 844, height: 390, focus: "SELECT", scroll: -1 },
    { width: 320, height: 640, text: 2, focus: "SELECT", cut: true },
  ];
  const moved = [];
  await Promise.all(cases.map(async (o) => {
    const { context, page, errors, external } = await openLibrary({ role: "student", width: o.width, height: o.height, text: o.text });
    const id = `${o.width}×${o.height} texto ${(o.text ?? 1) * 100}%, foco em ${o.focus}${o.cut ? " cortado pela barra" : ""}`;
    const release = await holdDiagrams(page);
    await page.goto(`${origin}/?biblioteca=clf-c02%2Fec2`);
    await page.locator("main [data-aws-diagram-pending]").waitFor();
    await release.settled();
    if (o.focus === "MAIN") {
      // Canto do <main> sem texto nem controle: o clique leva o foco ao próprio <main> (tabindex="-1").
      const spot = await page.evaluate(() => {
        const main = document.querySelector(".main"), box = main.getBoundingClientRect();
        for (let y = Math.max(box.top, 0) + 2; y < innerHeight / 2; y += 4) if (document.elementFromPoint(box.left + 3, y) === main) return { x: box.left + 3, y };
        return null;
      });
      assert.ok(spot, `${id}: há área vazia no <main>`);
      await page.mouse.click(spot.x, spot.y);
    }
    if (o.focus === "SELECT") await tabToAppearance(page);
    if (o.scroll) await wheel(page, o.scroll * 5000);
    if (o.cut) {
      // A pessoa rola até a barra inferior fixa cobrir metade do controle, que continua dentro da janela.
      const spot = await focusSpot(page);
      await wheel(page, spot.bottom - spot.limit - (spot.bottom - spot.top) / 2);
      const { top, bottom, limit, fixed } = await focusSpot(page);
      assert.ok(fixed && top < limit && bottom > limit && bottom < o.height, `${id}: ${top}–${bottom} px, barra em ${limit} px`);
    }
    const before = await focusSpot(page);
    assert.equal(before.tag, o.focus, `${id}: foco antes da soltura`);
    if (o.scroll || o.cut) assert.equal(before.whole, false, `${id}: a rolagem tirou o foco da vista (${before.top}–${before.bottom} px)`);
    await release();
    await page.locator("main [data-aws-diagram-pending]").waitFor({ state: "detached" });
    await settleFrames(page);
    const now = await focusSpot(page);
    assert.equal(now.tag, o.focus, `${id}: o foco não muda de lugar`);
    if (Math.abs(now.scrollY - before.scrollY) > 8) moved.push(`${id}: de ${before.scrollY} para ${now.scrollY} px`);
    assert.equal(await page.locator("main .aws-library-editorial").isVisible(), true, `${id}: corpo da ficha exibido`);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    await context.close();
  }));
  assert.deepEqual(moved, [], "a página não anda quando o corpo aparece");
});
