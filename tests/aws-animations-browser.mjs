// Testes de navegador (Playwright/Chromium) das animações interativas AWS na Biblioteca.
// Verifica carregamento sob demanda, ausência de autoplay, foco e retorno de foco, teclado,
// movimento reduzido, encerramento de timers, temas Claro/Escuro/Sistema, zero persistência
// e responsividade (Desktop, 768, 430, 390, 360, 320, texto a 200% e zoom a 400%).

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { portalMenu } from "./fixtures/student-navigation.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { challengeCatalog } from "../frontend/data/aws-challenges/catalog.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const root = fileURLToPath(new URL("../frontend/dist", import.meta.url));
const prefix = "/releases/interactive-v1/";
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});

let browser;
let origin;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function openPage(t, { width = 1440, height = 900, colorScheme = "light", reducedMotion = "no-preference", fontScale = 1, hasTouch = false, isMobile = false } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme,
    reducedMotion,
    hasTouch,
    isMobile,
    locale: "pt-BR",
  });
  const page = await context.newPage();
  const errors = [];
  const requestedPaths = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (req) => requestedPaths.push(new URL(req.url()).pathname));
  await context.route("**/*", (route) => (new URL(route.request().url()).origin === origin ? route.fallback() : route.abort()));

  if (fontScale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * fontScale), fixed: Math.round(13 * fontScale) } });
  }

  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  return { page, context, requestedPaths };
}

const libraryUrl = (route) => `${origin}${prefix}?${new URLSearchParams({ demo: "1", biblioteca: route })}`;
const fitsViewport = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test("carregamento sob demanda: abrir Biblioteca e ficha exibe prévia compacta sem baixar motor nem iniciar animação, preservando diagrama estático", async (t) => {
  const { page, requestedPaths } = await openPage(t);
  await page.goto(libraryUrl("clf-c02"));
  await page.locator("h1").first().waitFor();
  assert.equal(requestedPaths.some((p) => p.includes("aws-animations-machine.js") || p.includes("/animations/")), false);

  await page.goto(libraryUrl("clf-c02/ec2"));
  await page.locator("h1", { hasText: "Amazon EC2" }).waitFor();
  await page.locator("[data-aws-diagram-service='ec2'] .aws-diagram").waitFor();

  // Menu principal não ganha opção permanente nova; seção compacta existe junto ao diagrama estático.
  assert.equal(await page.locator(".sidebar nav").getByText(/Animações/i).count(), 0);
  const section = page.getByRole("region", { name: "Explore como funciona" });
  await section.waitFor();
  assert.equal(await page.locator("[data-aws-anim-workbench]").count(), 0);
  assert.equal(requestedPaths.some((p) => p.includes("/animations/")), false);

  // Clicar carrega apenas a experiência solicitada, pausada por padrão, e move o foco ao título da bancada.
  const openElb = section.locator('[data-aws-anim-open="elastic-load-balancing"]');
  await openElb.click();
  const workbench = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
  await workbench.waitFor();
  assert.equal(requestedPaths.some((p) => p.endsWith("/animations/elastic-load-balancing.js")), true);
  assert.equal(requestedPaths.some((p) => p.endsWith("/animations/vpc-nat-gateway.js")), false);
  assert.equal(await workbench.getByRole("button", { name: "Reproduzir" }).getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "aws-anim-heading-elastic-load-balancing");

  // Fechar encerra e devolve o foco ao botão que abriu a demonstração.
  await workbench.getByRole("button", { name: /Fechar demonstração/ }).click();
  await section.locator('[data-aws-anim-open="elastic-load-balancing"]').waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-aws-anim-open")), "elastic-load-balancing");
});

test("interação por teclado, controles de cenário, visualização estática, zero persistência e limpeza de timers ao navegar", async (t) => {
  const { page } = await openPage(t);
  await page.goto(libraryUrl("clf-c02/auto-scaling"));
  await page.locator('[data-aws-anim-open="ec2-auto-scaling"]').click();
  const wb = page.locator('[data-aws-anim-workbench="ec2-auto-scaling"]');
  await wb.waitFor();

  // Teclado ArrowRight / ArrowLeft navega entre etapas e atualiza anúncio assistivo
  await page.keyboard.press("ArrowRight");
  await wb.locator(".aws-anim-step-counter", { hasText: /Etapa 2 de 8/ }).waitFor();
  assert.match(await wb.locator("[data-anim-live]").textContent(), /Etapa 2 de 8/);
  await page.keyboard.press("ArrowLeft");
  await wb.locator(".aws-anim-step-counter", { hasText: /Etapa 1 de 8/ }).waitFor();

  // Validação interativa de capacidade inválida no navegador
  await wb.getByRole("button", { name: "Diminuir Desejada" }).click();
  await wb.getByRole("alert").waitFor();
  assert.match(await wb.getByRole("alert").textContent(), /abaixo da capacidade mínima/);

  // Visualização estática equivalente
  await wb.getByRole("button", { name: "Visualização estática" }).click();
  await wb.locator("[data-anim-static-equivalent]").waitFor();
  assert.equal(await wb.getByRole("button", { name: "Reproduzir" }).count(), 0);
  await wb.getByRole("button", { name: "Voltar à simulação" }).press("ArrowRight");
  assert.equal(await wb.locator("[data-anim-static-equivalent]").count(), 1);
  await wb.getByRole("button", { name: "Voltar à simulação" }).click();

  // Iniciar reprodução e mudar de página encerra todos os timers e não grava telemetria nem storage
  await wb.getByRole("button", { name: "Reproduzir" }).click();
  assert.equal(await page.evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount()), 1);

  const timeOrigin = await page.evaluate(() => performance.timeOrigin);
  // #164: na Biblioteca, a seta da barra lateral devolve o menu do perfil, de onde se abre a Jornada.
  await (await portalMenu(page)).getByRole("button", { name: "Minha jornada de estudos" }).click();
  await wb.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin, "a navegação deve preservar o documento da aplicação");
  assert.equal(await page.evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount()), 0);
  assert.equal(
    await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].some((k) => /anim/i.test(k))),
    false,
  );

  // Route 53 alterna entre Resolução DNS e Failover e fecha com Escape devolvendo foco
  await page.goto(libraryUrl("clf-c02/route-53"));
  await page.locator('[data-aws-anim-open="route-53-dns-failover"]').click();
  const r53 = page.locator('[data-aws-anim-workbench="route-53-dns-failover"]');
  await r53.waitFor();
  await r53.getByRole("button", { name: "2. Failover baseado em DNS" }).click();
  await r53.getByRole("button", { name: "Simular falha do primário" }).click();
  await r53.getByText(/Failover DNS ativado/).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-aws-anim-open")), "route-53-dns-failover");
});

test("resposta da VPC aparece junto ao toque e leitura estática do NAT usa a largura disponível", async (t) => {
  const { page } = await openPage(t, { width: 390, height: 844, hasTouch: true });
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-internet-gateway"]').tap();
  const vpc = page.locator('[data-aws-anim-workbench="vpc-internet-gateway"]');
  const check = vpc.getByRole("button", { name: "Testar conectividade" });
  await check.tap();
  const result = vpc.locator('[data-anim-event="test-connectivity"] + .aws-anim-outcome strong');
  await result.waitFor();
  assert.match(await result.innerText(), /Conectividade bloqueada/);
  const feedback = await result.evaluate((element) => {
    const nav = document.querySelector(".sidebar nav");
    const clippingBottom = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const title = element.getBoundingClientRect();
    const trigger = element.closest(".aws-anim-outcome").previousElementSibling.getBoundingClientRect();
    return { fullFeedbackVisible: title.top >= 0 && title.bottom <= clippingBottom, fullTriggerVisible: trigger.top >= 0 && trigger.bottom <= clippingBottom };
  });
  assert.deepEqual(feedback, { fullFeedbackVisible: true, fullTriggerVisible: true });

  const enlarged = await openPage(t, { width: 320, height: 640, fontScale: 2 });
  await enlarged.page.goto(libraryUrl("clf-c02/vpc"));
  await enlarged.page.locator('[data-aws-anim-open="vpc-nat-gateway"]').click();
  const nat = enlarged.page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  // H2 (#186): o percurso só entra na leitura estática depois de testar ou pular a previsão.
  await nat.getByRole("button", { name: "Pular previsão" }).press("Enter");
  const staticToggle = nat.getByRole("button", { name: "Visualização estática" });
  await staticToggle.evaluate((element) => element.scrollIntoView({ block: "start" }));
  await staticToggle.press("Enter");
  const staticView = nat.locator("[data-anim-static-equivalent]");
  const list = staticView.getByRole("list", { name: /Resumo de estados/ });
  assert.equal(await list.getByRole("listitem").count(), 7);
  const firstRow = list.getByRole("listitem").first();
  const words = [
    [staticView.locator(".aws-anim-static-intro"), "Demonstração"],
    [firstRow.locator("dd").filter({ hasText: "Conectividade" }), "Conectividade"],
  ];
  for (const [locator, word] of words) {
    assert.equal(await locator.evaluate((element, term) => {
      const textNodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (textNodes.nextNode()) {
        const start = textNodes.currentNode.textContent.indexOf(term);
        if (start < 0) continue;
        const range = document.createRange();
        range.setStart(textNodes.currentNode, start);
        range.setEnd(textNodes.currentNode, start + term.length);
        return range.getClientRects().length;
      }
      return 0;
    }, word), 1, `A palavra ${word} cabe inteira`);
  }
  assert.equal(await fitsViewport(enlarged.page), true);
});

// #103: a falha recorrente da VPC por toque (CI do #101 e do #104) vinha do diagrama da ficha, carregado sob demanda e
// inserido acima da demonstração depois que o botão já estava na tela (2139 px a 390 px). O módulo do diagrama fica
// retido aqui de propósito, para que o atraso da CI vire condição fixa do teste.
test("a ficha espera o diagrama: o toque em Abrir demonstração acerta o botão, que não muda de lugar quando o diagrama chega", async (t) => {
  const { page } = await openPage(t, { width: 390, height: 844, hasTouch: true });
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route(/\/pages\/aws-library-diagrams\.js/, async (route) => { await held; await route.continue(); });
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator(".aws-library-service-detail h1").waitFor();
  assert.equal(await page.locator(".aws-library-editorial").isHidden(), true, "sem o diagrama, nada que viria abaixo dele aparece");
  assert.equal(await page.locator('[data-aws-anim-open="vpc-internet-gateway"]').isVisible(), false);
  assert.equal(await page.getByRole("status").filter({ hasText: "Carregando ficha…" }).isVisible(), true);

  release();
  const opener = page.locator('[data-aws-anim-open="vpc-internet-gateway"]');
  await opener.waitFor();
  assert.equal(await page.locator("[data-aws-diagram-service] figure").count(), 1, "o botão só aparece com o diagrama já no lugar");
  await opener.scrollIntoViewIfNeeded();
  const before = await opener.evaluate((element) => Math.round(element.getBoundingClientRect().top));
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await opener.evaluate((element) => Math.round(element.getBoundingClientRect().top)), before, "o botão fica onde estava");
  await opener.tap();
  await page.locator('[data-aws-anim-workbench="vpc-internet-gateway"]').getByRole("button", { name: "Testar conectividade" }).waitFor();

  // Se o diagrama não carregar, a ficha aparece inteira, sem ele, em vez de ficar presa no carregamento.
  const failed = await openPage(t, { width: 390, height: 844, hasTouch: true });
  await failed.page.route(/\/pages\/aws-library-diagrams\.js/, (route) => route.abort());
  await failed.page.goto(libraryUrl("clf-c02/vpc"));
  await failed.page.locator('[data-aws-anim-open="vpc-internet-gateway"]').waitFor();
  assert.equal(await failed.page.locator("[data-aws-diagram-pending]").count(), 0);
  assert.equal(await failed.page.locator("[data-aws-diagram-service] figure").count(), 0);
  // Um novo desenho da mesma ficha (aqui, a troca de fragmento) também não volta a esconder o corpo.
  await failed.page.evaluate(() => { location.hash = "aws-library-analogy"; });
  await failed.page.waitForFunction(() => document.activeElement?.id === "aws-library-analogy");
  assert.equal(await failed.page.locator('[data-aws-anim-open="vpc-internet-gateway"]').isVisible(), true);
});

async function assertWholeWords(locator, description) {
  const { measured, fragments, overflow } = await locator.evaluate((root) => {
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = new Range();
    const bounds = root.getBoundingClientRect();
    let measured = 0;
    const fragments = [];
    const overflow = [];
    while (texts.nextNode()) {
      const text = texts.currentNode;
      if (!text.parentElement.getClientRects().length) continue;
      const pattern = text.parentElement.closest("code") ? /\S+/gu : /(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?|\p{L}[\p{L}\p{M}\p{N}]+/gu;
      for (const token of text.textContent.matchAll(pattern)) {
        range.setStart(text, token.index);
        range.setEnd(text, token.index + token[0].length);
        const rects = [...range.getClientRects()];
        const lines = new Set(rects.map((rect) => Math.round(rect.top))).size;
        if (lines > 0) measured++;
        if (lines > 1) fragments.push(token[0]);
        if (rects.some((rect) => rect.left < bounds.left - 2 || rect.right > bounds.right + 2)) overflow.push(token[0]);
      }
    }
    return { measured, fragments, overflow };
  });
  assert.ok(measured > 0, `${description}: havia conteúdo visível para medir`);
  assert.deepEqual(fragments, [], `${description}: palavras e endereços devem caber inteiros`);
  assert.deepEqual(overflow, [], `${description}: texto deve caber na área de leitura`);
}

async function assertVisibleFocus(locator, description) {
  const focus = await locator.evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    const nav = document.querySelector(".sidebar nav");
    const limit = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const center = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return {
      focused: document.activeElement === element,
      visible: left >= 0 && right <= innerWidth && top >= 0 && bottom <= limit && element.contains(center),
    };
  });
  assert.deepEqual(focus, { focused: true, visible: true }, description);
}

async function openEnlargedNat(t, reducedMotion = "reduce") {
  const { page } = await openPage(t, {
    width: 320, height: 844, fontScale: 2, isMobile: true, hasTouch: true, colorScheme: "dark", reducedMotion,
  });
  await page.goto(libraryUrl("clf-c02/vpc"));
  const opener = page.locator('[data-aws-anim-open="vpc-nat-gateway"]');
  await opener.tap();
  const nat = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await nat.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(await page.evaluate(() => [
    innerWidth, getComputedStyle(document.documentElement).fontSize, document.documentElement.dataset.theme,
  ]), [320, "32px", "dark"]);
  return { page, nat, opener };
}

test("NAT a 320 px, Escuro e texto a 200% mantém texto e IPs íntegros e o foco visível ao alterar condições", async (t) => {
  const { page, nat } = await openEnlargedNat(t);
  const inspector = nat.getByRole("region", { name: "Inspeção de endereços IP" });
  const explanation = nat.getByRole("region", { name: "Explicação da etapa atual" });
  for (let index = 0; index < 7; index++) {
    await nat.locator(`[data-anim-step="${index}"]`).press("Enter");
    await assertWholeWords(explanation, `Explicações da etapa ${index + 1}`);
    await assertWholeWords(inspector, `Inspetor IP da etapa ${index + 1}`);
    assert.ok(await fitsViewport(page), `Etapa ${index + 1} não deve alargar a página`);
  }
  const ipLiterals = await inspector.locator(".aws-anim-address").allTextContents();
  assert.ok(ipLiterals.includes("198.51.100.42"));
  assert.ok(ipLiterals.every((value) => /^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$/.test(value)));

  const feedback = nat.locator(".aws-anim-experiment :is(.aws-anim-outcome, .aws-anim-alert)");
  const actions = [
    ["simulate-unsolicited", /Ação indisponível/],
    ["send-outbound", /NAT|saída/i],
    ["toggle-nat", /rota.*privada/i],
    ["toggle-private-route", /[Cc]onfigura|saída/],
    ["send-outbound", /[Ss]aída|[Rr]equisição/],
    ["observe-response", /[Rr]esposta legítima/],
    ["simulate-unsolicited", /[Cc]onexão externa não solicitada/],
  ];
  for (const input of ["Enter", "toque"]) {
    await nat.locator('[data-anim-step="0"]').press("Enter");
    for (const [eventId, expected] of actions) {
      const button = nat.locator(`[data-anim-event="${eventId}"]`);
      if (input === "Enter") await button.press("Enter");
      else await button.tap();
      assert.match(await feedback.innerText(), expected);
      await assertWholeWords(feedback, `${input} / ${eventId}`);
      await assertVisibleFocus(button, `controle ${eventId} após ${input}`);
      assert.ok(await fitsViewport(page));
    }
  }
});

test("Reiniciar volta ao primeiro quadro e o pedido de confirmação preserva a configuração ao cancelar", async (t) => {
  const { page, nat, opener } = await openEnlargedNat(t, "no-preference");
  const restart = nat.getByRole("button", { name: "Reiniciar", exact: true });
  const confirmation = nat.getByRole("group", { name: "Reiniciar cenário?" });
  const keep = confirmation.getByRole("button", { name: "Manter configuração" });
  const confirm = confirmation.getByRole("button", { name: "Confirmar reinício" });
  const natToggle = nat.locator('[data-anim-event="toggle-nat"]');
  const playback = nat.locator('[data-anim-cmd="toggle-play"]');
  const speed = nat.getByRole("combobox", { name: "Velocidade da animação" });
  const displayedStep = nat.locator(".aws-anim-step-counter");
  const position = async () => nat.locator("[data-anim-packets] > g").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("transform")));
  const firstPlaybackFrame = () => nat.evaluate((root) => {
    root.querySelector('[data-anim-cmd="toggle-play"]').click();
    const transforms = [...root.querySelectorAll("[data-anim-packets] > g")].map((node) => node.getAttribute("transform"));
    root.querySelector('[data-anim-cmd="toggle-play"]').click();
    return transforms;
  });
  const timers = () => page.evaluate(async () => (await import("./aws-animations-timeline.js")).activeTimelineCount());
  const initial = await position();
  const firstFrame = await firstPlaybackFrame();
  assert.ok(initial.length > 0 && firstFrame.length > 0);
  assert.equal(await nat.getByRole("button", { name: /reiniciar/i }).count(), 1);

  await speed.selectOption("0.5");
  await nat.locator('[data-anim-step="3"]').press("Enter");
  await playback.press("Enter");
  assert.equal(await playback.getAttribute("aria-pressed"), "true");
  assert.equal(await timers(), 1);
  await restart.press("Enter");
  assert.equal(await confirmation.count(), 0, "etapa, reprodução e velocidade não são configuração de cenário");
  assert.match(await displayedStep.innerText(), /^Etapa 1 de 7/);
  assert.equal(await playback.getAttribute("aria-pressed"), "false");
  assert.equal(await timers(), 0);
  assert.deepEqual(await position(), initial);
  assert.equal(await speed.inputValue(), "0.5");
  await assertWholeWords(nat.locator(".aws-anim-restart-note"), "Aviso do reinício em NAT");
  await assertVisibleFocus(restart, "reinício direto mantém foco");

  await natToggle.press("Enter");
  assert.equal(await natToggle.getAttribute("aria-pressed"), "true");
  await restart.press("Enter");
  await assertVisibleFocus(keep, "a opção de preservar recebe foco ao abrir");
  await assertWholeWords(confirmation, "Confirmação de reinício em NAT");
  await page.keyboard.press("Tab");
  await assertVisibleFocus(confirm, "Tab chega à ação de confirmação");
  await page.keyboard.press("Shift+Tab");
  await assertVisibleFocus(keep, "Shift+Tab volta à ação de preservar");
  await page.keyboard.press("Enter");
  assert.equal(await confirmation.count(), 0);
  assert.equal(await natToggle.getAttribute("aria-pressed"), "true");
  await assertVisibleFocus(restart, "cancelar mantém o foco no acionador");

  await restart.press("Enter");
  await page.keyboard.press("Escape");
  assert.equal(await confirmation.count(), 0);
  assert.equal(await natToggle.getAttribute("aria-pressed"), "true");
  await assertVisibleFocus(restart, "Escape cancela a confirmação antes de fechar a demonstração");

  await restart.tap();
  await confirm.tap();
  assert.match(await displayedStep.innerText(), /^Etapa 1 de 7/);
  assert.equal(await natToggle.getAttribute("aria-pressed"), "false");
  assert.equal(await playback.getAttribute("aria-pressed"), "false");
  assert.equal(await timers(), 0);
  assert.deepEqual(await position(), initial);
  assert.deepEqual(await firstPlaybackFrame(), firstFrame);
  await assertVisibleFocus(restart, "reinício por toque cancela a reprodução e devolve foco");
  await page.keyboard.press("Escape");
  await nat.waitFor({ state: "detached" });
  await assertVisibleFocus(opener, "Escape fecha a demonstração e volta ao acionador");
});

test("categoria, NAT e Desafios funcionam juntos em 320 px, Escuro e texto a 200%", async (t) => {
  const { page, context } = await openPage(t, {
    width: 320,
    height: 844,
    colorScheme: "light",
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
  });
  const category = "clf-c02/categorias/networking";
  const currentPath = () => new URL(page.url()).searchParams.get("biblioteca");
  await page.goto(libraryUrl("clf-c02"));
  await page.locator(`a[data-aws-library-path="${category}"]`).press("Enter");
  assert.equal(currentPath(), category);
  await page.locator('#aws-library-results [data-aws-discovery-ref="s:vpc"]').tap();
  assert.equal(currentPath(), "clf-c02/vpc");
  const breadcrumbs = page.getByRole("navigation", { name: "Caminho na Biblioteca AWS" });
  assert.equal(await breadcrumbs.locator(`a[data-aws-library-path="${category}"]`).count(), 1);

  await page.getByRole("combobox", { name: "Aparência" }).selectOption("dark");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  await page.locator('[data-aws-anim-open="vpc-nat-gateway"]').tap();
  const nat = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await nat.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(await page.evaluate(() => [
    innerWidth, document.documentElement.scrollWidth,
    getComputedStyle(document.documentElement).fontSize, document.documentElement.dataset.theme,
  ]), [320, 320, "32px", "dark"]);
  assert.ok(await nat.getByRole("button", { name: "Reproduzir" }).isDisabled());

  await nat.getByRole("button", { name: "Pular previsão" }).press("Enter");
  await nat.getByRole("button", { name: "Visualização estática" }).press("Enter");
  const alternative = nat.locator("[data-anim-static-equivalent]");
  assert.equal(await alternative.locator(".aws-anim-static-states > li").count(), 7);
  assert.equal(await alternative.locator(".aws-anim-static-steps > li").count(), 7);
  assert.equal(await alternative.locator(".aws-anim-static-path").getByRole("table").count(), 0);
  for (const group of ["intro", "states", "steps"]) {
    await assertWholeWords(alternative.locator(`.aws-anim-static-${group}`), `Equivalente estático / ${group}`);
  }
  assert.ok(await fitsViewport(page));
  await nat.getByRole("button", { name: "Voltar à simulação" }).press("Enter");

  const tableFor = (subnet) => nat.getByRole("region", { name: `Tabela de rotas — Sub-rede ${subnet}` }).getByRole("table");
  const publicTable = tableFor("pública (10.0.1.0/24)");
  const privateTable = tableFor("privada (10.0.2.0/24)");
  for (const [index, routesInUse] of [
    [0, [[], []]],
    [2, [[], ["0.0.0.0/0 nat-publico"]]],
    [3, [["0.0.0.0/0 igw-exemplo"], ["0.0.0.0/0 nat-publico"]]],
    [5, [[], []]],
  ]) {
    await nat.locator(`[data-anim-step="${index}"]`).press("Enter");
    for (const [table, active] of [[publicTable, routesInUse[0]], [privateTable, routesInUse[1]]]) {
      assert.equal(await table.evaluate((node) => getComputedStyle(node).fontSize), "28px");
      await assertWholeWords(table.locator("tbody"), `Simulação / etapa ${index + 1}`);
      assert.ok(await table.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
      assert.deepEqual(await table.getByRole("columnheader").allTextContents(), ["Destino", "Alvo", "Estado"]);
      assert.equal(await table.getByRole("cell", { name: "10.0.0.0/16", exact: true }).count(), 1);
      assert.deepEqual(await table.getByRole("row", { name: /Usada nesta etapa/ }).evaluateAll((rows) => rows.map(
        (row) => [...row.querySelectorAll("code")].map((code) => code.textContent).join(" "),
      )), active);
    }
    assert.ok(await fitsViewport(page));
  }
  assert.equal(await nat.getByRole("table", { name: /^Tabela de rotas — Sub-rede/ }).count(), 2);

  await page.keyboard.press("Escape");
  await nat.waitFor({ state: "detached" });
  // #164 fatia 2: no celular, as áreas ficam na gaveta do "Menu da Biblioteca".
  await page.locator("#library-menu-toggle").press("Enter");
  await page.getByRole("dialog", { name: "Menu da Biblioteca" }).getByRole("link", { name: "Desafios", exact: true }).press("Enter");
  await page.locator(".aws-challenge-catalog article").first().waitFor();
  assert.equal(await page.locator(".aws-challenge-catalog article").count(), challengeCatalog.length);
  assert.equal(currentPath(), "clf-c02/desafios");
});

test("alternar leitura estática por teclado mantém o controle focado na área visível a 320 px e 200%", async (t) => {
  const { page } = await openPage(t, { width: 320, height: 640, fontScale: 2 });
  await page.goto(libraryUrl("clf-c02/auto-scaling"));
  await page.locator('[data-aws-anim-open="ec2-auto-scaling"]').click();
  const toggle = page.locator('[data-anim-cmd="toggle-static"]');
  await toggle.evaluate((element) => element.scrollIntoView({ block: "start" }));
  for (const showStatic of [true, false]) {
    await toggle.press("Enter");
    assert.equal(await toggle.getAttribute("aria-pressed"), String(showStatic));
    assert.equal(await toggle.evaluate((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      const navHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bottom-nav-height")) || 0;
      return element === document.activeElement && top >= 0 && bottom <= innerHeight - navHeight;
    }), true, `Controle focado visível na leitura estática: ${showStatic}`);
  }
});

test("topologia focada mantém a posição e o foco ao avançar e ao reduzir movimento", async (t) => {
  const { page } = await openPage(t, { width: 320, height: 640 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  await page.locator('[data-aws-anim-open="elastic-load-balancing"]').click();
  const wb = page.locator('[data-aws-anim-workbench="elastic-load-balancing"]');
  await wb.getByRole("button", { name: "Reproduzir" }).press("Enter");
  const diagram = wb.getByRole("region", { name: /Topologia interativa/ });
  await diagram.focus();
  const position = await diagram.evaluate((node) => {
    node.scrollLeft = 100;
    return node.scrollLeft;
  });
  assert.ok(position > 0);
  await wb.locator(".aws-anim-step-counter").filter({ hasText: /Etapa 2 de 4/ }).waitFor();
  assert.equal(await diagram.evaluate((node, scroll) => node === document.activeElement && node.scrollLeft === scroll, position), true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await wb.getByText(/Movimento reduzido ativo/).waitFor();
  assert.equal(await diagram.evaluate((node, scroll) => node === document.activeElement && node.scrollLeft === scroll, position), true);
});

test("abrir por teclado mostra o título focado em 320 px com texto a 200%", async (t) => {
  const { page } = await openPage(t, { width: 320, height: 640, fontScale: 2 });
  await page.goto(libraryUrl("clf-c02/ec2"));
  const opener = page.locator('[data-aws-anim-open="ec2-auto-scaling"]');
  await opener.waitFor(); // #103: o corpo da ficha aparece com o diagrama, depois do título.
  await opener.press("Enter");
  const heading = page.locator("#aws-anim-heading-ec2-auto-scaling");
  await heading.waitFor();
  assert.equal(await heading.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    return document.activeElement === node && bounds.top >= 0 && bounds.bottom < innerHeight;
  }), true);
});

test("falha ao baixar o módulo preserva a leitura e informa como recuperar a demonstração", async (t) => {
  const { page } = await openPage(t);
  await page.route("**/pages/aws-animations.js", (route) => route.abort());
  await page.goto(libraryUrl("clf-c02/ec2"));
  const opener = page.locator('[data-aws-anim-open="elastic-load-balancing"]');
  await opener.waitFor(); // #103: o corpo da ficha aparece com o diagrama, depois do título.
  await opener.press("Enter");
  await page.getByRole("alert").getByText(/Recarregue a página para tentar novamente/).waitFor();
  assert.equal(await opener.evaluate((node) => node === document.activeElement), true);
  assert.equal(await page.getByRole("heading", { name: "O que é", exact: true }).count(), 1);
  assert.equal(await page.locator("[data-aws-anim-workbench]").count(), 0);
});

test("movimento reduzido, temas Claro/Escuro/Sistema e variantes oficiais Dark nos ícones", async (t) => {
  const { page } = await openPage(t, { colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto(libraryUrl("clf-c02/vpc"));
  await page.locator('[data-aws-anim-open="vpc-nat-gateway"]').click();
  const wb = page.locator('[data-aws-anim-workbench="vpc-nat-gateway"]');
  await wb.waitFor();
  await wb.getByText(/Movimento reduzido ativo/).waitFor();
  assert.ok(await wb.getByRole("button", { name: "Reproduzir" }).isDisabled());
  await wb.getByRole("button", { name: "Próxima etapa" }).press("Enter");
  assert.match(await wb.locator(".aws-anim-step-counter").innerText(), /Etapa 2 de 7/);

  // No tema escuro, o nó com ícone geral (internet / client) exibe a variante resources-dark oficial
  const visibleIcon = () => wb.locator('.aws-anim-node[data-node-id="ext-service"]').evaluate((node) => {
    const imgs = [...node.querySelectorAll("image")];
    const light = imgs.find((el) => el.getAttribute("href")?.includes("/resources/internet.svg"));
    const dark = imgs.find((el) => el.getAttribute("href")?.includes("/resources-dark/internet.svg"));
    if (!light || !dark) return "missing";
    return [light, dark].filter((el) => getComputedStyle(el).display !== "none").map((el) => el === dark ? "dark" : "light").join(",");
  });
  assert.equal(await visibleIcon(), "dark");

  // Alternar aparência pelo rodapé (Claro, Escuro, Sistema) mantém integridade visual
  for (const [label, theme] of [["Claro", "light"], ["Sistema", "dark"], ["Escuro", "dark"]]) {
    await page.getByRole("combobox", { name: "Aparência" }).selectOption({ label });
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
    assert.equal(await visibleIcon(), theme);
    assert.ok(await fitsViewport(page));
  }
});

test("responsividade sem rolagem horizontal da página em Desktop, Tablet, 430, 390, 360, 320, texto a 200% e zoom a 400%", async (t) => {
  const viewports = [
    { width: 1440, height: 900, fontScale: 1, label: "desktop-1440" },
    { width: 768, height: 1024, fontScale: 1, label: "tablet-768" },
    { width: 430, height: 932, fontScale: 1, label: "mobile-430" },
    { width: 390, height: 844, fontScale: 1, label: "mobile-390" },
    { width: 360, height: 800, fontScale: 1, label: "mobile-360" },
    { width: 320, height: 800, fontScale: 1, label: "mobile-320" },
    { width: 320, height: 800, fontScale: 2, label: "320-texto-200" },
  ];

  const routesAndDemos = [
    ["clf-c02/ec2", "elastic-load-balancing"],
    ["clf-c02/auto-scaling", "ec2-auto-scaling"],
    ["clf-c02/route-53", "route-53-dns-failover"],
    ["clf-c02/vpc", "vpc-internet-gateway"],
    ["clf-c02/vpc", "vpc-nat-gateway"],
    ["clf-c02/fundamentos/vpc-e-rotas", "vpc-internet-gateway"],
    ["clf-c02/comparador/nat-internet-gateway", "vpc-nat-gateway"],
  ];

  for (const vp of viewports) {
    const { page } = await openPage(t, { width: vp.width, height: vp.height, colorScheme: vp.fontScale === 2 ? "dark" : "light", fontScale: vp.fontScale });
    for (const [route, animId] of routesAndDemos) {
      await page.goto(libraryUrl(route));
      const trigger = page.locator(`[data-aws-anim-open="${animId}"]`);
      await trigger.waitFor();
      await trigger.click();
      await page.locator(`[data-aws-anim-workbench="${animId}"]`).waitFor();
      assert.equal(await fitsViewport(page), true, `${vp.label} em ${route} (${animId})`);
    }
  }

  // Zoom real de navegador a 400% conforme WCAG 1.4.10 Reflow (monitor 1280×1024 a 400% = 320×256 CSS px, DPR 4)
  const zoomContext = await browser.newContext({ viewport: { width: 320, height: 256 }, deviceScaleFactor: 4, locale: "pt-BR" });
  const zoomPage = await zoomContext.newPage();
  await zoomContext.route("**/*", (route) => (new URL(route.request().url()).origin === origin ? route.fallback() : route.abort()));
  await zoomPage.goto(libraryUrl("clf-c02/vpc"));
  await zoomPage.locator('[data-aws-anim-open="vpc-internet-gateway"]').click();
  await zoomPage.locator('[data-aws-anim-workbench="vpc-internet-gateway"]').waitFor();
  assert.equal(await fitsViewport(zoomPage), true, "zoom a 400% (WCAG 1.4.10)");
  await zoomContext.close();
});
