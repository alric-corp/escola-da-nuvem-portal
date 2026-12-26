// #189 (O1 · Pratique a diferença): a prática do Comparador no navegador, de 1440 a 320 px com texto a 200%.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

globalThis.location = { hostname: "portal.test", search: "", href: "https://portal.test/", pathname: "/", origin: "https://portal.test" };
const { comparisonPath, comparisons, getComparison } = await import("../frontend/aws-comparisons/index.js");
const { practiceSituations } = await import("../frontend/aws-comparisons/transfer-decisions.js");

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/comparador-pratica/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try {
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

const profiles = [
  { name: "1440-claro", width: 1440, height: 1000, colorScheme: "light" },
  { name: "1440-escuro", width: 1440, height: 1000, colorScheme: "dark" },
  { name: "390-escuro-toque", width: 390, height: 844, colorScheme: "dark", hasTouch: true },
  { name: "320-texto-200-claro-toque", width: 320, height: 800, colorScheme: "light", hasTouch: true, zoom: 2 },
  { name: "320-texto-200-escuro", width: 320, height: 800, colorScheme: "dark", zoom: 2 },
];

async function open(t, { width, height, colorScheme, hasTouch = false, zoom = 1, reducedMotion = "no-preference" }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme, hasTouch, locale: "pt-BR", reducedMotion });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  const calls = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // A prática não faz requisições: depois do carregamento, nenhuma chamada fetch ou XHR é aceita.
  page.on("request", (request) => { if (["fetch", "xhr"].includes(request.resourceType())) calls.push(request.url()); });
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.fallback();
    external.push(url.href);
    return route.abort();
  });
  if (zoom !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });
  return { page, calls };
}

async function openGroup(t, profile, id) {
  const group = getComparison(id);
  const session = await open(t, profile);
  await session.page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: comparisonPath(group) }));
  await session.page.getByRole("heading", { level: 1, name: group.title, exact: true }).waitFor();
  session.calls.length = 0;
  const practice = session.page.getByRole("region", { name: "Pratique a escolha" });
  await practice.waitFor();
  return { ...session, group, practice, situations: practiceSituations(group) };
}

const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const focusedId = (page) => page.evaluate(() => document.activeElement?.id ?? "");
const situationItem = (practice, index) => practice.locator("ol > li").nth(index);
const option = (item, id) => item.locator(`details[data-practice-option="${id}"] > summary`);

async function choose(page, profile, summary) {
  if (profile.hasTouch) return summary.tap();
  await summary.focus();
  return page.keyboard.press("Enter");
}

// Uma palavra partida aparece em mais de uma linha. Nomes compostos podem quebrar entre as palavras, e uma palavra só pode
// quebrar logo depois de um hífen, visível ou opcional (U+00AD, que o navegador mostra como hífen ao quebrar). A linha de
// cada caractere vem do último retângulo dele, porque o Chromium atribui o hífen desenhado ao caractere seguinte.
const brokenWords = (page, selector) => page.locator(selector).evaluateAll((nodes) => nodes.filter((node) => node.checkVisibility())
  .flatMap((node) => {
    const broken = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      for (const match of text.data.matchAll(/[^\s]+/g)) {
        let previousTop = null;
        let afterHyphen = false;
        for (let index = 0; index < match[0].length; index += 1) {
          const char = match[0][index];
          if (char === "-" || char === "\u00ad") { afterHyphen = true; continue; }
          const range = document.createRange();
          range.setStart(text, match.index + index);
          range.setEnd(text, match.index + index + 1);
          const rect = [...range.getClientRects()].filter((item) => item.width > 0).at(-1);
          if (!rect) continue;
          const top = Math.round(rect.top);
          if (previousTop !== null && top !== previousTop && !afterHyphen) { broken.push(match[0]); break; }
          previousTop = top;
          afterHyphen = false;
        }
      }
    }
    return broken;
  }));

for (const profile of profiles) {
  test(`Shield × WAF · ${profile.name}: decidir antes da justificativa, retorno por opção e próxima situação`, async (t) => {
    const { page, calls, practice, situations } = await openGroup(t, profile, "shield-waf");
    assert.equal(await practice.locator("ol > li").count(), 3);
    assert.equal(await practice.locator("details[open]").count(), 0);
    assert.equal(await practice.locator(".aws-decision-feedback:visible").count(), 0);
    assert.deepEqual(await practice.locator(".aws-decision-count").allTextContents(), ["Situação 1 de 3", "Situação 2 de 3", "Situação 3 de 3"]);
    for (const [index, situation] of situations.entries()) {
      assert.ok((await situationItem(practice, index).locator("h3").innerText()).includes(situation.situation));
    }

    // Erro primeiro: o retorno diz que não atende, explica o motivo e mostra a pista. O foco continua na opção.
    const first = situationItem(practice, 0);
    const shield = option(first, "shield");
    await choose(page, profile, shield);
    const wrong = first.locator("details[open] .aws-decision-feedback");
    assert.equal(await wrong.getAttribute("data-result"), "incorrect");
    const wrongText = await wrong.innerText();
    assert.match(wrongText, /Não atende ao requisito\./);
    assert.ok(wrongText.includes(situations[0].options.find(({ participant }) => participant.id === "shield").feedback));
    assert.ok(wrongText.includes(`Pista decisiva: ${situations[0].clue}`));
    if (!profile.hasTouch) assert.ok(await shield.evaluate((element) => element === document.activeElement));

    // Acerto: a outra opção abre, a anterior fecha (uma por situação) e a justificativa aparece.
    await choose(page, profile, option(first, "waf"));
    assert.equal(await first.locator("details[open]").count(), 1);
    const right = first.locator("details[open] .aws-decision-feedback");
    assert.equal(await right.getAttribute("data-result"), "correct");
    assert.match(await right.innerText(), /Atende ao requisito\./);
    assert.ok((await option(first, "waf").boundingBox()).height >= 44);
    assert.equal(await situationItem(practice, 1).locator("details[open]").count(), 0);

    // Próxima situação leva o foco ao título da situação seguinte; no fim, "Rever a tabela" volta à tabela.
    await right.getByRole("link", { name: "Próxima situação" }).click();
    assert.equal(await focusedId(page), "aws-library-compare-practice-2");
    const last = situationItem(practice, 2);
    await choose(page, profile, option(last, "shield"));
    await last.locator("details[open]").getByRole("link", { name: "Rever a tabela" }).click();
    assert.equal(await focusedId(page), "aws-library-compare-table");
    assert.ok(await page.getByRole("table", { name: "Características dos participantes selecionados" }).isVisible());

    assert.ok(await fits(page));
    assert.deepEqual(await brokenWords(page, ".aws-decisions-compare :is(h3, summary, .aws-decision-feedback)"), []);
    assert.deepEqual(calls, []);
    if (process.env.AWS_PRACTICE_SCREENSHOTS) {
      await mkdir(process.env.AWS_PRACTICE_SCREENSHOTS, { recursive: true });
      await choose(page, profile, option(first, "shield"));
      await first.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(process.env.AWS_PRACTICE_SCREENSHOTS, `shield-waf-${profile.name}.jpg`), quality: 80 });
    }
  });
}

test("Armazenamento: outra resposta aceita aparece como \"Também atende\", com ícone e texto", async (t) => {
  for (const profile of [profiles[0], profiles[3]]) {
    const { page, calls, practice, situations } = await openGroup(t, profile, "armazenamento-aws");
    assert.equal(await practice.locator("ol > li").count(), 4);
    const first = situationItem(practice, 0);
    assert.equal(situations[0].answer, "efs");
    await choose(page, profile, option(first, "s3"));
    const also = first.locator("details[open] .aws-decision-feedback");
    assert.equal(await also.getAttribute("data-result"), "also");
    assert.match(await also.innerText(), /Também atende\./);
    assert.equal(await also.locator(".aws-decision-verdict svg").count(), 1);
    await choose(page, profile, option(first, "ebs"));
    assert.match(await first.locator("details[open] .aws-decision-feedback").innerText(), /Não atende ao requisito\./);
    // Cada opção mostra o ícone oficial e o nome; a prática cobre os quatro participantes, mesmo fora da seleção.
    assert.equal(await first.locator("summary .aws-icon-tile").count(), 4);
    assert.deepEqual(await first.locator("summary [lang=en]").allTextContents(), ["Amazon S3", "Amazon EBS", "Amazon EFS", "EC2 Instance Store"]);
    assert.ok(await fits(page));
    assert.deepEqual(await brokenWords(page, ".aws-decisions-compare :is(h3, summary, .aws-decision-feedback)"), []);
    assert.deepEqual(calls, []);
    if (process.env.AWS_PRACTICE_SCREENSHOTS) {
      await first.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(process.env.AWS_PRACTICE_SCREENSHOTS, `armazenamento-${profile.name}.jpg`), quality: 80 });
    }
  }
});

// Todas as escolhas, válidas ou não, em todos os grupos: o retorno diz o resultado em texto e não parte palavras.
const verdicts = { correct: "Atende ao requisito.", also: "Também atende.", incorrect: "Não atende ao requisito." };
const practiceIds = ["shield-waf", "security-groups-network-acls", "computacao-elastica", "armazenamento-aws", "bancos-gerenciados",
  "direct-connect-vpn", "privatelink-transit-gateway-peering", "route-53-cloudfront-global-accelerator", "nat-internet-gateway",
  "gateway-interface-endpoint", "containers-na-aws", "backup-e-recuperacao", "ferramentas-de-custos", "modelos-de-compra",
  "analytics-aws", "guardduty-inspector-macie-security-hub", "kms-cloudhsm-secrets-manager", "mensageria-e-eventos",
  "texto-fala-e-traducao", "modelos-de-servico", "escala-elasticidade-e-agilidade", "escala-vertical-e-horizontal",
  "iam-cognito-identity-center", "cloudwatch-cloudtrail-config-x-ray", "disponibilidade-e-recuperacao",
  "capacidade-propria-sob-demanda"];
// Guarda, sem navegador: a lista é exatamente o conjunto dos grupos com prática nos dados, então nenhum grupo fica fora da medida.
test("A lista do teste a 320 px com texto a 200% tem exatamente os grupos com prática dos dados", () => {
  assert.deepEqual([...practiceIds].sort(), comparisons.filter((group) => group.practice).map(({ id }) => id).sort());
});
test("Todos os grupos com prática a 320 px com texto a 200%: cada opção abre o retorno certo, por teclado, sem palavras partidas", async (t) => {
  const profile = profiles[4];
  for (const id of practiceIds) {
    const { page, calls, practice, situations } = await openGroup(t, profile, id);
    for (const [index, situation] of situations.entries()) {
      const item = situationItem(practice, index);
      for (const [position, { participant, result }] of situation.options.entries()) {
        const summary = option(item, participant.id);
        await summary.focus();
        // Enter e Espaço abrem a opção, como em qualquer <summary>.
        await page.keyboard.press(position % 2 ? "Space" : "Enter");
        const feedback = item.locator("details[open] .aws-decision-feedback");
        assert.equal(await feedback.getAttribute("data-result"), result, `${id}/${situation.id}/${participant.id}`);
        assert.match(await feedback.innerText(), new RegExp(verdicts[result].replace(".", "\\.")), `${id}/${situation.id}/${participant.id}`);
        assert.deepEqual(await brokenWords(page, ".aws-decisions-compare details[open] :is(summary, .aws-decision-feedback)"), [], `${id}/${situation.id}/${participant.id}`);
      }
      // Depois da escolha, Tab leva à ação de avançar dentro do retorno aberto.
      await page.keyboard.press("Tab");
      const next = index + 1 < situations.length ? "Próxima situação" : "Rever a tabela";
      assert.equal(await page.evaluate(() => document.activeElement?.textContent.trim()), `${next} →`, `${id}/${situation.id}`);
    }
    // Avançar pelo teclado leva o foco ao título da próxima situação, visível na tela.
    await situationItem(practice, 0).locator("details[open]").getByRole("link", { name: "Próxima situação" }).press("Enter");
    assert.equal(await focusedId(page), "aws-library-compare-practice-2");
    const heading = await page.locator("#aws-library-compare-practice-2").boundingBox();
    assert.ok(heading.y >= 0 && heading.y < profile.height, id);
    assert.deepEqual(await brokenWords(page, ".aws-decisions-compare h3"), [], id);
    assert.ok(await fits(page), id);
    assert.deepEqual(calls, [], id);
    if (process.env.AWS_PRACTICE_SCREENSHOTS) {
      await situationItem(practice, 0).scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(process.env.AWS_PRACTICE_SCREENSHOTS, `${id}-${profile.name}.jpg`), quality: 80 });
    }
  }
});

// #189 (6b e 7): com `practiceAt`, "Pratique a escolha" leva à prática que já existe na ficha do fundamento.
const linkedPractices = [
  { id: "estrategias-de-migracao", ficha: "Estratégias de migração e os 7 Rs", practice: "Pratique a decisão" },
  { id: "classes-do-s3", ficha: "Classes de armazenamento e ciclo de vida do S3", practice: "Qual classe você usaria?" },
];
test("practiceAt: a seção leva à prática da ficha do fundamento, de 1440 px a 320 px com texto a 200%", async (t) => {
  for (const { id, ficha, practice } of linkedPractices) {
    const group = getComparison(id);
    for (const profile of [profiles[0], profiles[3]]) {
      const { page, calls } = await open(t, profile);
      await page.goto(origin + prefix + "?" + new URLSearchParams({ demo: "1", biblioteca: comparisonPath(group) }));
      await page.getByRole("heading", { level: 1, name: group.title, exact: true }).waitFor();
      calls.length = 0;
      const region = page.getByRole("region", { name: "Pratique a escolha" });
      await region.waitFor();
      assert.equal(await region.locator("details").count(), 0, `${id}/${profile.name}`);
      assert.deepEqual(await brokenWords(page, 'section[aria-labelledby="aws-library-compare-scenarios"]'), [], `${id}/${profile.name}`);
      assert.ok(await fits(page), `${id}/${profile.name}`);
      assert.deepEqual(calls, [], `${id}/${profile.name}`);
      const link = region.getByRole("link", { name: `Praticar na ficha ${ficha}`, exact: true });
      await (profile.hasTouch ? link.tap() : link.click());
      await page.getByRole("heading", { level: 1, name: ficha, exact: true }).waitFor();
      // O índice da ficha tem a entrada da prática. No celular, ele fica recolhido.
      const compact = page.locator(".aws-library-index-compact > summary");
      if (await compact.isVisible()) await (profile.hasTouch ? compact.tap() : compact.click());
      const entry = page.locator('a[data-aws-library-section="aws-library-foundation-practice"]').filter({ visible: true }).first();
      assert.equal(await entry.textContent(), practice, `${id}/${profile.name}`);
      await (profile.hasTouch ? entry.tap() : entry.click());
      await page.getByRole("region", { name: practice }).waitFor();
    }
  }
});

test("Sem o script da página, as situações e as justificativas continuam legíveis", async (t) => {
  const { page, practice, situations } = await openGroup(t, profiles[2], "bancos-gerenciados");
  // Simula a falha dos manipuladores da página: nenhum clique chega aos scripts. A abertura do <details> é nativa.
  await page.evaluate(() => window.addEventListener("click", (event) => event.stopImmediatePropagation(), true));
  const first = situationItem(practice, 0);
  await option(first, situations[0].answer).click();
  const feedback = first.locator("details[open] .aws-decision-feedback");
  assert.ok(await feedback.isVisible());
  assert.ok((await feedback.innerText()).includes(situations[0].clue));
  // O vínculo "Próxima situação" continua sendo uma âncora comum para a situação seguinte.
  await feedback.getByRole("link", { name: "Próxima situação" }).click();
  assert.equal(new URL(page.url()).hash, "#aws-library-compare-practice-2");
});

test("Movimento reduzido: a prática não depende de animação", async (t) => {
  const { page, practice } = await openGroup(t, { ...profiles[0], reducedMotion: "reduce" }, "shield-waf");
  const first = situationItem(practice, 0);
  await option(first, "waf").click();
  const motion = await first.locator("details[open]").evaluate((details) => [details, ...details.querySelectorAll("*")]
    .map((node) => getComputedStyle(node)).filter((style) => parseFloat(style.transitionDuration) > 0 || style.animationName !== "none").length);
  assert.equal(motion, 0);
});
