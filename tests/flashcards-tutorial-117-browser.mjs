import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { day, flashReviewDelay, flashReviewStage, minute, recallLabels } from "../frontend/aws-flashcards.js";

// #117 · Tutorial interativo dos Flashcards: primeiro acesso, retorno, cancelamento, teclado, sessão pausada e leitura
// em largura mínima. O exemplo fica fora do baralho: nada de avaliação, agenda, progresso ou sessão é gravado.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const dist = path.resolve("frontend/dist");
const release = "/releases/flashcards-tutorial/";
const learners = {
  a: { userId: "conta-teste-tutorial-a", email: "tutorial.a@example.test", roles: ["student"] },
  b: { userId: "conta-teste-tutorial-b", email: "tutorial.b@example.test", roles: ["student"] },
};
const evidence = process.env.AWS_FLASHCARDS_EVIDENCE;
const mime = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(release)) return response.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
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

const profiles = {
  "1440-claro": { width: 1440, height: 1000, colorScheme: "light" },
  "390-claro": { width: 390, height: 844, colorScheme: "light", touch: true },
  "390-escuro": { width: 390, height: 844, colorScheme: "dark", touch: true },
  "320-claro-200": { width: 320, height: 844, colorScheme: "light", zoom: 2, touch: true },
  "320-escuro-200": { width: 320, height: 844, colorScheme: "dark", zoom: 2, touch: true },
};
// Passo 3 (Codex OP 5, #117/7832488560): cada escolha mostra o critério da sessão (recallGuidance) no botão que ele
// descreve, antes do prazo de um cartão novo e em texto separado dele.
const criteria = {
  missed: { guidance: "Não consegui lembrar a informação principal de memória.", delay: "10 minutos" },
  hard: { guidance: "Lembrei parte do conceito ou precisei de bastante esforço e ainda tenho lacunas.", delay: "12 horas" },
  recalled: { guidance: "Recuperei os critérios centrais de memória, antes de revelar.", delay: "1 dia" },
};
const libraryUrl = () => origin + release + "?" + new URLSearchParams({ biblioteca: "clf-c02/flashcards" });
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const panel = (page) => page.locator(".flashcards-tutorial");
const invite = (page) => page.getByRole("heading", { name: "Primeira vez nos Flashcards?" });
const shortcut = (page) => button(page, "Como estudar com Flashcards");
const focused = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent.trim().slice(0, 40));
const tutorialKeys = (page) => page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith("avanca.flashcards-tutorial.")));
const stored = (page) => page.evaluate(() => JSON.stringify([
  Object.entries(localStorage).filter(([key]) => key.startsWith("avanca.flashcards.v1.")),
  Object.entries(sessionStorage).filter(([key]) => key.startsWith("avanca.flashcards.v1.")),
]));

async function open(t, { width, height, colorScheme, zoom = 1, touch = false }, learner = learners.a) {
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, hasTouch: touch });
  const errors = [], external = [], writes = [];
  context.on("page", (tab) => tab.on("pageerror", (error) => errors.push(error.message)));
  const page = await context.newPage();
  page.writes = writes;
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  if (zoom > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  await page.addInitScript(() => {
    if (!localStorage.getItem("avanca.session")) {
      localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "flashcards-tutorial", expires: Date.now() + 86400000 }));
    }
  });
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.push(url.href); return route.abort(); }
    if (route.request().method() !== "GET" && url.pathname.startsWith("/api/")) writes.push(route.request().method() + " " + url.pathname);
    if (url.pathname === release + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: learner });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [{ code: "DEMO101", canTeach: false }] } });
    return route.fulfill({ status: 404, json: { error: "Rota de teste indisponível" } });
  });
  return page;
}

async function capture(name, page) {
  if (!evidence) return;
  await mkdir(evidence, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(evidence, name + ".png"), animations: "disabled" });
}

// Sem rolagem lateral, sem palavra partida entre linhas e sem texto fora da caixa dentro do tutorial.
function measure(selector) {
  const root = document.querySelector(selector);
  const bounds = root.getBoundingClientRect();
  const broken = [], outside = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const match of node.data.matchAll(/\S+/gu)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rects = [...range.getClientRects()].filter(({ width }) => width > 0);
      if (!rects.length || node.parentElement.closest(".sr-only")) continue;
      if (new Set(rects.map(({ top }) => Math.round(top))).size > 1) broken.push(`${match[0]} (${node.parentElement.tagName.toLowerCase()})`);
      if (rects.some(({ left, right }) => left < bounds.left - 1 || right > bounds.right + 1)) outside.push(match[0]);
    }
  }
  const doc = document.documentElement;
  return { overflow: doc.scrollWidth - doc.clientWidth, broken, outside };
}

async function walk(page) {
  await button(page, "Começar tutorial").click();
  await button(page, "Revelar resposta").click();
  await button(page, "Continuar").click();
}

test("primeiro acesso: convite sem sessão automática, três passos, prazos reais e nada gravado", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  await invite(page).waitFor();
  assert.equal(await page.locator(".flash-session").count(), 0, "nenhuma sessão começa sozinha");
  assert.equal(await button(page, "Começar revisão").count(), 1, "o início da revisão continua disponível");
  const before = await stored(page);

  await button(page, "Começar tutorial").click();
  assert.equal(await focused(page), "flashcard-tutorial-heading");
  assert.match(await panel(page).innerText(), /Passo 1 de 3\s+Tente responder de memória/u);
  assert.equal(await page.locator(".flashcards-tutorial-answer").count(), 0, "a resposta só aparece depois de revelar");
  assert.equal(await page.getByText("Nada foi salvo", { exact: false }).count(), 0);

  await button(page, "Revelar resposta").click();
  assert.equal(await focused(page), "flashcard-tutorial-heading");
  assert.match(await panel(page).innerText(), /Passo 2 de 3\s+Revele e compare/u);
  assert.match(await panel(page).innerText(), /ideia central, não as palavras exatas/u);
  assert.equal(await page.locator(".flashcards-tutorial-answer").count(), 1);

  await button(page, "Continuar").click();
  assert.match(await panel(page).innerText(), /Passo 3 de 3\s+Avalie a sua lembrança/u);
  const choices = page.locator(".flashcards-tutorial-choice");
  assert.equal(await choices.count(), 3);
  const expected = { missed: "10 minutos", hard: "12 horas", recalled: "1 dia" };
  assert.equal(flashReviewDelay(flashReviewStage(null, "missed"), "missed"), 10 * minute);
  assert.equal(flashReviewDelay(flashReviewStage(null, "hard"), "hard"), day / 2);
  assert.equal(flashReviewDelay(flashReviewStage(null, "recalled"), "recalled"), day);
  for (const [id, label] of Object.entries(recallLabels)) {
    const choice = page.locator(`[data-value="${id}"]`);
    assert.match(await choice.innerText(), new RegExp(`Em ${expected[id]}`, "u"));
    assert.equal(await choice.getAttribute("aria-pressed"), "false");
  }

  await page.locator('[data-value="missed"]').click();
  assert.equal(await focused(page), "flashcard-tutorial-result");
  const result = await page.locator("#flashcard-tutorial-result").innerText();
  assert.match(result, /voltaria em 10 minutos/u);
  assert.match(result, /até 2 vezes para reaprendizagem/u);
  assert.match(result, /Nada foi salvo/u);
  assert.equal(await page.locator('[data-value="missed"]').getAttribute("aria-pressed"), "true");
  await page.locator('[data-value="hard"]').click();
  assert.match(await page.locator("#flashcard-tutorial-result").innerText(), /voltaria em 12 horas\. Nada foi salvo/u);
  await page.locator('[data-value="recalled"]').click();
  assert.match(await page.locator("#flashcard-tutorial-result").innerText(), /voltaria em 1 dia\. Nada foi salvo/u);

  assert.equal(await stored(page), before, "avaliação, agenda, progresso e sessão ficam intactos durante o tutorial");
  assert.deepEqual(page.writes, [], "o tutorial não escreve na API");
  await button(page, "Concluir tutorial").click();
  assert.equal(await focused(page), "flashcard-setup-heading");
  assert.equal(await invite(page).count(), 0);
  assert.equal(await stored(page), before);
  assert.equal((await tutorialKeys(page)).length, 1);
  assert.deepEqual(page.writes, []);
  await capture("tutorial-1440-claro", page);
});

test("retorno: o visto sobrevive à recarga e o atalho reabre o tutorial", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  await walk(page);
  await page.locator('[data-value="recalled"]').click();
  await button(page, "Concluir tutorial").click();
  await page.reload();
  await shortcut(page).waitFor();
  assert.equal(await invite(page).count(), 0, "o convite não volta");
  assert.equal(await panel(page).count(), 0);
  await shortcut(page).click();
  assert.equal(await focused(page), "flashcard-tutorial-heading");
  assert.match(await panel(page).innerText(), /Passo 1 de 3/u);
  assert.equal(await shortcut(page).count(), 0, "o atalho some enquanto o tutorial está aberto");
});

test("cancelamento: pular e sair marcam como visto, devolvem o foco e valem só para a conta", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  const before = await stored(page);
  await button(page, "Pular").click();
  assert.equal(await focused(page), "flashcard-setup-heading");
  assert.equal(await invite(page).count(), 0);
  assert.equal(await stored(page), before);
  await page.reload();
  assert.equal(await invite(page).count(), 0);

  await shortcut(page).click();
  await button(page, "Revelar resposta").click();
  await button(page, "Sair do tutorial").click();
  assert.equal(await focused(page), "flashcard-setup-heading");
  assert.equal(await panel(page).count(), 0);
  assert.equal(await stored(page), before);
  assert.deepEqual(page.writes, []);

  const [key] = await tutorialKeys(page);
  assert.equal(key, `avanca.flashcards-tutorial.v1.${learners.a.userId}.clf-c02`, "o visto é por conta e certificação");
  assert.ok(!key.startsWith("avanca.flashcards.v1."), "a chave fica fora do prefixo das avaliações");

  const other = await open(t, profiles["1440-claro"], learners.b);
  await other.goto(libraryUrl());
  await invite(other).waitFor();
});

test("teclado: Enter e Espaço conduzem o tutorial, os atalhos da sessão não agem e o foco é visível", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  await invite(page).waitFor();
  const before = await stored(page);
  await button(page, "Começar tutorial").focus();
  await page.keyboard.press("Enter");
  assert.equal(await focused(page), "flashcard-tutorial-heading");
  await button(page, "Revelar resposta").focus();
  await page.keyboard.press("Space");
  assert.match(await panel(page).innerText(), /Passo 2 de 3/u);
  await button(page, "Continuar").focus();
  await page.keyboard.press("Enter");
  for (const key of ["1", "2", "3", "Space"]) await page.keyboard.press(key);
  assert.equal(await panel(page).locator("#flashcard-tutorial-result").count(), 0, "1 a 3 não avaliam o exemplo");
  assert.equal(await page.locator(".flash-session").count(), 0);
  await page.locator('[data-value="hard"]').focus();
  const ring = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return { width: parseFloat(style.outlineWidth), style: style.outlineStyle, shadow: style.boxShadow };
  });
  assert.ok((ring.style !== "none" && ring.width > 0) || ring.shadow !== "none", "o foco precisa ficar visível: " + JSON.stringify(ring));
  await page.keyboard.press("Enter");
  assert.equal(await focused(page), "flashcard-tutorial-result");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Concluir tutorial");
  await page.keyboard.press("Space");
  assert.equal(await focused(page), "flashcard-setup-heading");
  assert.equal(await stored(page), before);
});

test("nomes acessíveis: escolhas com nome e prazo, painel nomeado e passos como títulos", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  await walk(page);
  const tutorial = panel(page);
  assert.equal(await tutorial.getAttribute("aria-labelledby"), "flashcard-tutorial-heading");
  assert.equal(await tutorial.locator("fieldset legend").innerText(), "Como foi lembrar?");
  for (const [id, label] of Object.entries(recallLabels)) {
    const described = await page.locator(`.flashcards-tutorial-choice[data-value="${id}"]`).evaluate((node) =>
      node.getAttribute("aria-describedby").split(" ").map((ref) => document.getElementById(ref).textContent.trim()).join(" "));
    assert.equal(described, `${criteria[id].guidance} Em ${criteria[id].delay}`, label);
    assert.equal(await tutorial.getByRole("button", { name: label, exact: true }).getAttribute("data-value"), id, "o nome é o rótulo");
  }
  assert.equal(await page.locator(".flashcards-tutorial button:not([aria-pressed])").evaluateAll((nodes) =>
    nodes.filter((node) => !node.textContent.trim()).length), 0);
});

test("sessão pausada: a retomada tem prioridade, sem convite, e o atalho continua disponível", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(libraryUrl());
  await button(page, /^Começar (revisão|prática)$/).click();
  await page.locator("[data-flashcard-question]").waitFor();
  await button(page, "Pausar sessão").click();
  await page.getByRole("heading", { name: "Sessão pausada" }).waitFor();
  assert.equal(await invite(page).count(), 0);
  assert.equal(await shortcut(page).count(), 1);
  await shortcut(page).click();
  assert.equal(await panel(page).count(), 1);
  await button(page, "Sair do tutorial").click();
  await button(page, "Retomar sessão").click();
  await page.locator("[data-flashcard-question]").waitFor();
});

for (const [name, profile] of Object.entries(profiles).filter(([name]) => name !== "1440-claro")) {
  test(`leitura em ${name}: sem rolagem lateral, sem palavra partida e escolhas de 56 px ou mais`, async (t) => {
    const page = await open(t, profile);
    await page.goto(libraryUrl());
    await invite(page).waitFor();
    assert.equal(await shortcut(page).count(), 0, "só há um convite na primeira visita");
    for (const selector of [".flashcards-tutorial-invite", ".flashcards-hero .aws-library-hero-copy"]) {
      const result = await page.evaluate(measure, selector);
      assert.deepEqual(result, { overflow: 0, broken: [], outside: [] }, selector);
    }
    await capture(`tutorial-convite-${name}`, page);
    await walk(page);
    await page.locator('[data-value="missed"]').click();
    const result = await page.evaluate(measure, ".flashcards-tutorial");
    assert.deepEqual(result, { overflow: 0, broken: [], outside: [] });
    for (const choice of await page.locator(".flashcards-tutorial-choice").all()) {
      assert.ok((await choice.boundingBox()).height >= 56);
    }
    await capture(`tutorial-passo3-${name}`, page);
  });
}

test("demonstração: o visto dura só a página e não grava no navegador", async (t) => {
  const page = await open(t, profiles["1440-claro"]);
  await page.goto(origin + release + "?" + new URLSearchParams({ demo: "1", biblioteca: "clf-c02/flashcards" }));
  await invite(page).waitFor();
  await button(page, "Pular").click();
  await page.locator("#flashcard-modes-toggle").click();
  await button(page, /^Estudar por categoria/u).click();
  await page.getByRole("heading", { name: "Estudar por categoria" }).waitFor();
  assert.equal(await invite(page).count(), 0, "o visto vale enquanto a página está aberta");
  assert.deepEqual(await tutorialKeys(page), []);
});

// Correção do passo 3. Falha na main cfd2f31c, em que as escolhas tinham só rótulo e prazo. A 320 e 390 px com texto a
// 200%, em Claro e em Escuro (este com movimento reduzido), por teclado e por toque: cada escolha mostra o critério no
// próprio botão, visível e sem nada por cima, antes do prazo; o leitor de tela recebe o rótulo como nome, e o critério
// e o prazo como descrição. O exemplo continua sem gravar avaliação e sem mudar a agenda.
const criterionProfiles = {
  "320-claro-200": profiles["320-claro-200"],
  "320-escuro-200-movimento-reduzido": { ...profiles["320-escuro-200"], reducedMotion: "reduce" },
  "390-claro-200": { ...profiles["390-claro"], zoom: 2 },
  "390-escuro-200-movimento-reduzido": { ...profiles["390-escuro"], zoom: 2, reducedMotion: "reduce" },
};

// Critério e prazo de uma escolha: no botão, separados e nessa ordem; o critério dentro da janela e desobstruído.
function criterion(node) {
  const id = node.dataset.value;
  const [guidance, delay] = ["guidance", "delay"].map((part) => document.getElementById(`flashcard-tutorial-${part}-${id}`));
  if (!guidance || !delay) return { guidance: guidance?.textContent.trim(), delay: delay?.textContent.trim() };
  const [box, text, due] = [node, guidance, delay].map((element) => element.getBoundingClientRect());
  const within = (rect) => rect.left >= box.left - 1 && rect.right <= box.right + 1 && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1;
  const hit = document.elementFromPoint(text.left + text.width / 2, text.top + text.height / 2);
  return {
    guidance: guidance.textContent.trim(),
    delay: delay.textContent.trim(),
    inside: node.contains(guidance) && node.contains(delay) && within(text) && within(due),
    separate: !guidance.contains(delay) && !delay.contains(guidance) && text.bottom <= due.top + 1,
    visible: text.width > 0 && text.top >= 0 && text.bottom <= innerHeight && text.left >= 0 && text.right <= innerWidth
      && getComputedStyle(guidance).visibility === "visible" && guidance.contains(hit),
  };
}

// Nome e descrição calculados pelo Chromium, como chegam ao leitor de tela.
async function accessible(page, selector) {
  const cdp = await page.context().newCDPSession(page);
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { nodes: [node] } = await cdp.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
  await cdp.detach();
  return { name: node.name?.value, description: node.description?.value };
}

// center: no toque, o botão vai ao centro da janela, longe da barra inferior; no teclado, vale a rolagem do foco.
async function shows(page, id, { center }) {
  const selector = `.flashcards-tutorial-choice[data-value="${id}"]`;
  if (center) await page.locator(selector).evaluate((node) => node.scrollIntoView({ block: "center" }));
  const { guidance, delay } = criteria[id];
  assert.deepEqual(await page.locator(selector).evaluate(criterion), { guidance, delay: `Em ${delay}`, inside: true, separate: true, visible: true }, id);
  assert.deepEqual(await accessible(page, selector), { name: recallLabels[id], description: `${guidance} Em ${delay}` }, id);
}

async function chosen(page, id) {
  assert.equal(await focused(page), "flashcard-tutorial-result");
  assert.match(await page.locator("#flashcard-tutorial-result").innerText(), new RegExp(`voltaria em ${criteria[id].delay}\\.[\\s\\S]*Nada foi salvo`, "u"));
  assert.deepEqual(await page.locator(".flashcards-tutorial-choice").evaluateAll((nodes) => nodes.map((node) => [node.dataset.value, node.getAttribute("aria-pressed")])),
    Object.keys(recallLabels).map((value) => [value, String(value === id)]));
  await shows(page, id, { center: true });
}

for (const [name, profile] of Object.entries(criterionProfiles)) {
  for (const mode of ["teclado", "toque"]) {
    test(`passo 3 em ${name}, por ${mode}: cada escolha mostra o critério no botão e preserva o prazo`, async (t) => {
      const page = await open(t, profile);
      if (profile.reducedMotion) await page.emulateMedia({ reducedMotion: profile.reducedMotion });
      await page.goto(libraryUrl());
      await invite(page).waitFor();
      assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.documentElement).fontSize, matchMedia("(prefers-reduced-motion: reduce)").matches]),
        ["32px", Boolean(profile.reducedMotion)], "texto a 200% e preferência de movimento");
      assert.deepEqual(Object.keys(criteria), Object.keys(recallLabels));
      const ids = Object.keys(recallLabels);
      const before = await stored(page);
      if (mode === "teclado") {
        await button(page, "Começar tutorial").focus();
        await page.keyboard.press("Enter");
        for (const label of ["Revelar resposta", "Continuar"]) {
          await page.keyboard.press("Tab");
          assert.equal(await focused(page), label);
          await page.keyboard.press("Enter");
        }
        // Tab percorre as escolhas na ordem, e o foco traz cada botão, com o critério, para a janela.
        for (const id of ids) {
          await page.keyboard.press("Tab");
          assert.equal(await page.evaluate(() => document.activeElement.dataset.value), id);
          await shows(page, id, { center: false });
        }
        // Espaço e Enter escolhem; do resultado, Shift+Tab volta às escolhas anteriores.
        for (const [step, id] of [...ids].reverse().entries()) {
          for (let back = step ? ids.length - ids.indexOf(id) : 0; back > 0; back--) await page.keyboard.press("Shift+Tab");
          assert.equal(await page.evaluate(() => document.activeElement.dataset.value), id);
          await shows(page, id, { center: false });
          await page.keyboard.press(step % 2 ? "Enter" : "Space");
          await chosen(page, id);
        }
      } else {
        for (const label of ["Começar tutorial", "Revelar resposta", "Continuar"]) await button(page, label).tap();
        for (const id of ids) await shows(page, id, { center: true });
        for (const id of ids) {
          await page.locator(`.flashcards-tutorial-choice[data-value="${id}"]`).tap();
          await chosen(page, id);
        }
      }
      assert.match(await panel(page).innerText(), /Pense no que você lembrou antes de revelar/u);
      assert.deepEqual(await page.evaluate(measure, ".flashcards-tutorial-choices"), { overflow: 0, broken: [], outside: [] });
      for (const choice of await page.locator(".flashcards-tutorial-choice").all()) assert.ok((await choice.boundingBox()).height >= 56);
      await capture(`tutorial-passo3-criterio-${name}-${mode}`, page);
      assert.equal(await stored(page), before, "o exemplo não grava avaliação nem muda a agenda");
      assert.deepEqual(page.writes, [], "o tutorial não escreve na API");
    });
  }
}
