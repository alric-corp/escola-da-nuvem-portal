// #328 (Refs #190): fluxo integrado de aprendizagem CLF-C02 em Redes e Segurança, continuidade Biblioteca → Comparador →
// Flashcards → Desafio → Treino rápido por domínio → Minha Jornada, guarda de exame ativo, isolamento entre contas e
// acessibilidade/responsividade (Claro/Escuro, 1440/390/320 px com texto a 200%, teclado, toque e movimento reduzido).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { challengeProgressKey } from "../frontend/aws-challenges-storage.js";
import { flashcardRoute } from "../frontend/aws-flashcards-navigation.js";
import { challengeSolutions } from "../frontend/data/aws-challenges/contract.js";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { practiceExams, practiceExamsFor } from "../frontend/practice-content.js";
import { practiceExamPath } from "../frontend/practice-navigation.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../frontend/practice.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = fileURLToPath(new URL("../frontend/dist", import.meta.url));
const prefix = "/releases/integrated-learning-328/";
const mime = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2",
};

const exam = practiceExams[0];
const vpcPath = "clf-c02/fundamentos/vpc-e-rotas";
const vpcTitle = "VPC, sub-redes e rotas";
const guardDutyPath = "clf-c02/comparador/guardduty-inspector-macie-security-hub";
const journeyTitle = "Minha jornada de estudos";
const networkChallenge = challengeDefinitions.get("clf-redes-conectividade");
const networkSolution = {
  rede: "vpc",
  web: "public-subnet",
  dados: "private-subnet",
  internet: "internet-gateway",
  saida: "nat-gateway",
  rotas: "route-table",
  dns: "route-53",
  sg: "security-group",
  nacl: "network-acl",
  escritorio: "site-to-site-vpn",
};

const tokenFor = (sub) => "fixture." +
  Buffer.from(JSON.stringify({ sub, token_use: "access", scope: "portal/access" })).toString("base64url") + ".fixture";

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return res.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(content);
  } catch {
    res.writeHead(404).end();
  }
});

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function openContext(t, {
  sub = "aluna-redes",
  width = 1440,
  height = 900,
  colorScheme = "light",
  hasTouch = false,
  reducedMotion = "no-preference",
  text = 1,
  records = {},
} = {}) {
  const state = { sub };
  const context = await browser.newContext({
    viewport: { width, height }, locale: "pt-BR", colorScheme, hasTouch, isMobile: hasTouch, reducedMotion,
  });
  await context.addInitScript(({ accessToken, records }) => {
    if (localStorage.getItem("avanca.session")) return;
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86_400_000 }));
    for (const [key, model] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(model));
  }, { accessToken: tokenFor(sub), records });
  const errors = [];
  const external = [];
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      external.push(url.href);
      return route.abort();
    }
    if (url.pathname.endsWith("/config.json")) {
      return route.fulfill({ json: { apiUrl: origin + "/api", learningSync: false } });
    }
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") {
      return route.fulfill({ json: { userId: state.sub, email: `${state.sub}@example.test`, roles: ["student"] } });
    }
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: { error: "Rota não simulada" } });
  });

  const newPage = async () => {
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    if (text !== 1) {
      const cdp = await context.newCDPSession(page);
      await cdp.send("Page.enable");
      await cdp.send("Page.setFontSizes", { fontSizes: { standard: Math.round(16 * text), fixed: Math.round(13 * text) } });
    }
    return page;
  };

  const page = await newPage();

  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
  });

  return {
    context,
    page,
    newPage,
    switchAccount: async (nextSub) => {
      state.sub = nextSub;
      await page.evaluate(({ accessToken }) => {
        localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86_400_000 }));
      }, { accessToken: tokenFor(nextSub) });
    },
  };
}

function completeWithErrors(model, questions, startedAt) {
  const questionIds = questions.map(({ id }) => id);
  assert.ok(startPractice(model, { mode: "study", questionIds, shuffle: false, timeLimitMinutes: null }, startedAt));
  for (const q of questions) {
    const wrong = q.options.find((opt) => !q.correct.includes(opt.id)).id;
    model.current.answers[q.id] = [wrong, ...q.correct.slice(1)];
  }
  assert.ok(finishPractice(model, startedAt + 5_000));
  return model;
}

function networkHistory(sub) {
  const now = Date.now(), day = 86_400_000;
  const first = practiceExams.find(({ id }) => id === "clf-c02-easy-05-v1");
  const second = practiceExams.find(({ id }) => id === "clf-c02-very-hard-01-v1");
  // Questões de referência principal única f:vpc-e-rotas. Três respostas completas em dois bancos.
  const firstQuestion = first.questions.find(({ id }) => id === 29);
  const secondQuestion = second.questions.find(({ id }) => id === 18);
  const firstModel = completeWithErrors(freshPractice(first.id), [firstQuestion], now - 3 * day);
  completeWithErrors(firstModel, [firstQuestion], now - day);
  const secondModel = completeWithErrors(freshPractice(second.id), [secondQuestion], now - 2 * day);
  return {
    [practiceKey(`${sub}@example.test`, first.id)]: firstModel,
    [practiceKey(`${sub}@example.test`, second.id)]: secondModel,
  };
}

const heading = (page, name) => page.getByRole("heading", { level: 1, name, exact: typeof name === "string" });

async function captureJourneyOrigin(page, { navigationAvailable = true } = {}) {
  await page.goto(`${origin}${prefix}?jornada=clf-c02`);
  await heading(page, journeyTitle).waitFor();
  await page.waitForLoadState("networkidle");
  const period = page.getByLabel("Período da análise", { exact: true });
  await period.selectOption("7");
  const link = page.locator(`[data-study-attention-topic="f:vpc-e-rotas"] a[data-study-journey-origin][data-aws-library-path="${vpcPath}"]`);
  await link.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const id = await link.getAttribute("id");
  assert.ok(id, "o ponto de retorno identifica o link real da Jornada");
  const top = await link.evaluate((element) => {
    window.scrollBy({ top: element.getBoundingClientRect().top - Math.round(innerHeight * 0.44), behavior: "instant" });
    return element.getBoundingClientRect().top;
  });
  const entryKey = await page.evaluate(() => window.navigation?.currentEntry?.key);
  assert.equal(Boolean(entryKey), navigationAvailable, "a volta contextual de várias etapas usa a entrada nativa");
  return { link, id, top, url: page.url(), entryKey };
}

async function assertJourneyRestored(page, { id, top, url, entryKey }) {
  await heading(page, journeyTitle).waitFor();
  assert.equal(page.url(), url);
  assert.equal(await page.evaluate(() => window.navigation.currentEntry.key), entryKey);
  assert.equal(await page.getByLabel("Período da análise", { exact: true }).inputValue(), "7");
  await page.waitForFunction(({ id, top }) => {
    const target = document.getElementById(id);
    if (!target || document.activeElement !== target) return false;
    const box = target.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return Math.abs(box.top - top) <= 8 && target.contains(hit);
  }, { id, top }, { timeout: 5000 });
}

async function captureEvidence(page, name, visibleControl) {
  const directory = process.env.INTEGRATED_LEARNING_EVIDENCE;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await visibleControl?.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.resolve(directory, name + ".png"), animations: "disabled" });
}

async function solveChallengeById(page, challengeId) {
  const definition = challengeDefinitions.get(challengeId);
  const solutions = challengeSolutions(definition);
  const listDisclosure = page.locator("details.aws-challenge-list");
  if (!await listDisclosure.evaluate((details) => details.open)) await listDisclosure.locator(":scope > summary").click();
  for (const [slotId, [optionId]] of Object.entries(solutions)) {
    await page.locator(`#aws-challenge-list-${slotId}`).selectOption(optionId);
  }
  await page.locator("#aws-challenge-validate").click();
  await page.locator("#aws-challenge-result-title").waitFor({ state: "visible" });
}

async function solveNetworkChallenge(page) {
  const listDisclosure = page.locator("details.aws-challenge-list");
  if (!await listDisclosure.evaluate((details) => details.open)) await listDisclosure.locator(":scope > summary").click();
  for (const [slotId, optionId] of Object.entries(networkSolution)) {
    await page.locator(`#aws-challenge-list-${slotId}`).selectOption(optionId);
  }
  await page.locator("#aws-challenge-validate").click();
  await page.locator("#aws-challenge-result-title").waitFor({ state: "visible" });
}

async function startRelatedCards(page) {
  await page.getByRole("link", { name: "Ver cartões relacionados", exact: true }).click();
  await completeRelatedCards(page);
}

async function completeRelatedCards(page) {
  await heading(page, "Flashcards AWS").waitFor();
  await page.getByRole("button", { name: /^Começar (revisão|prática)$/ }).click();
  await page.getByRole("button", { name: "Revelar resposta" }).click();
  await page.getByRole("button", { name: "Lembrei", exact: true }).click();
  await page.getByRole("button", { name: "Encerrar sessão", exact: true }).click();
  await heading(page, /^Sessão (encerrada|concluída)$/).waitFor();
}

const brokenWordsIn = (page, selector) => page.locator(selector).evaluateAll((roots) => {
  const broken = [];
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.parentElement?.checkVisibility()) continue;
      for (const match of text.data.matchAll(/[^\s]+/g)) {
        let previousTop = null;
        let afterHyphen = false;
        for (let i = 0; i < match[0].length; i += 1) {
          const ch = match[0][i];
          if (ch === "-" || ch === "\u00AD") { afterHyphen = true; continue; }
          const range = document.createRange();
          range.setStart(text, match.index + i);
          range.setEnd(text, match.index + i + 1);
          const rect = [...range.getClientRects()].filter((r) => r.width > 0).at(-1);
          if (!rect) continue;
          const top = Math.round(rect.top);
          if (previousTop !== null && top !== previousTop && !afterHyphen) {
            broken.push(match[0]);
            break;
          }
          previousTop = top;
          afterHyphen = false;
        }
      }
    }
  }
  return broken.sort();
});

test("#328: fichas de EC2 e VPC conectam serviços, comparações, animações e desafios", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-ec2-privada" });
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/ec2`);
  await page.getByRole("heading", { level: 1, name: /Amazon EC2/ }).waitFor();
  await page.locator("details[data-disclosure='related'] > summary").click();
  await page.locator("details[data-disclosure='related']").getByRole("link", { name: /Amazon VPC/ }).waitFor();
  await page.locator("details[data-disclosure='related-comparisons'] > summary").click();
  await page.locator("details[data-disclosure='related-comparisons']").getByRole("link", { name: /Security Groups × Network ACLs/ }).waitFor();
  await page.locator("details[data-disclosure='related-comparisons']").getByRole("link", { name: /NAT Gateway × Internet Gateway/ }).waitFor();

  const servicePractice = page.getByRole("region", { name: "Praticar" });
  await servicePractice.getByRole("region", { name: "Treino rápido por domínio" }).waitFor();
  await servicePractice.getByRole("region", { name: "Minha jornada de estudos" }).waitFor();

  await page.goto(`${origin}${prefix}?biblioteca=${vpcPath}`);
  await heading(page, vpcTitle).waitFor();
  await page.locator("[data-aws-anim-open]").nth(1).waitFor({ state: "attached" });
  for (const title of ["NAT Gateway × Internet Gateway", "Security Groups × Network ACLs", "Gateway Endpoint × Interface Endpoint"]) {
    await page.getByRole("link", { name: new RegExp(title) }).first().waitFor();
  }
  const challengeSuggestion = page.locator("[data-aws-challenge-suggestion]");
  await challengeSuggestion.getByRole("link", { name: "Redes e conectividade" }).waitFor();

  await page.locator(".learning-continue").getByRole("button", { name: "Abrir minha Jornada de estudos", exact: true }).click();
  await heading(page, journeyTitle).waitFor();
  assert.equal(new URL(page.url()).search, "?jornada=clf-c02");
});

test("#328: o pós-Desafio aberto diretamente oferece a entrada canônica da Jornada", async (t) => {
  const { page } = await openContext(t);
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  assert.equal(await page.evaluate(() => document.activeElement?.id), "aws-challenge-result-title");

  const relatedConcepts = page.getByRole("region", { name: "Conceitos relacionados" });
  for (const path of [vpcPath, "clf-c02/fundamentos/seguranca-de-redes", "clf-c02/fundamentos/conectividade-e-dns",
    "clf-c02/comparador/direct-connect-vpn"]) {
    await relatedConcepts.locator(`a[data-aws-library-path="${path}"]`).waitFor();
  }

  const nextSteps = page.getByRole("region", { name: "Próximos passos" });
  await nextSteps.getByRole("link", { name: "Estudar com Flashcards" }).waitFor();
  await nextSteps.getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem" }).waitFor();

  assert.equal(await page.getByRole("button", { name: "Voltar à Jornada", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Abrir minha Jornada de estudos", exact: true }).press("Enter");
  await heading(page, journeyTitle).waitFor();
  assert.equal(new URL(page.url()).search, "?jornada=clf-c02");
});

test("#328: Flashcards do pós-Desafio oferecem a Jornada canônica sem Navigation API", async (t) => {
  const sub = "aluna-navegacao-legada";
  const { page } = await openContext(t, { sub, records: networkHistory(sub) });
  await page.addInitScript(() => {
    Object.defineProperty(window, "navigation", { value: undefined, configurable: true });
  });
  const source = await captureJourneyOrigin(page, { navigationAvailable: false });
  await source.link.click();
  await heading(page, vpcTitle).waitFor();
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Redes e conectividade", exact: true }).click();
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  await page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Estudar com Flashcards", exact: true }).click();
  await completeRelatedCards(page);
  const cardsUrl = page.url();
  assert.equal(new URL(cardsUrl).searchParams.get("biblioteca"), flashcardRoute("clf-c02", networkChallenge.related));
  assert.equal(await page.getByRole("button", { name: "Voltar à Jornada", exact: true }).count(), 0);
  await page.getByRole("button", { name: "Abrir minha Jornada de estudos", exact: true }).press("Enter");
  const journey = heading(page, journeyTitle);
  await journey.waitFor();
  assert.equal(page.url(), source.url);
  assert.ok(await journey.evaluate((node) => node === document.activeElement));
  await page.goBack();
  assert.equal(page.url(), cardsUrl);
});

test("#328: da Jornada ao resumo de Flashcards, o retorno restaura a leitura por teclado após mudar a largura", async (t) => {
  const sub = "aluna-jornada-cartoes";
  const { page } = await openContext(t, {
    sub, width: 320, height: 800, text: 2, colorScheme: "dark", reducedMotion: "reduce", records: networkHistory(sub),
  });
  const source = await captureJourneyOrigin(page);
  await captureEvidence(page, "01-jornada-origem-320");
  await source.link.press("Enter");
  await heading(page, vpcTitle).waitFor();
  await startRelatedCards(page);
  const topics = page.getByRole("region", { name: "Temas para reforçar" });
  await topics.getByRole("link", { name: vpcTitle, exact: true }).waitFor();
  const back = page.locator("button[data-study-journey-return]")
    .and(page.getByRole("button", { name: "Voltar à Jornada", exact: true }));
  await back.waitFor();
  await captureEvidence(page, "02-resumo-flashcards-320", back);
  await page.setViewportSize({ width: 390, height: 800 });
  assert.equal(await page.locator("html").evaluate((node) => getComputedStyle(node).fontSize), "32px");
  await back.press("Enter");
  await assertJourneyRestored(page, source);
  assert.ok(await source.link.evaluate((element) => element.matches(":focus-visible")));
  await captureEvidence(page, "03-jornada-restaurada-390");
});

test("#328: da Jornada ao Desafio e ao resultado do treino por domínio, a volta por toque alcança a origem", async (t) => {
  const sub = "aluna-jornada-treino";
  const { page } = await openContext(t, {
    sub, width: 390, height: 844, text: 2, hasTouch: true, reducedMotion: "reduce", records: networkHistory(sub),
  });
  const source = await captureJourneyOrigin(page);
  await source.link.tap();
  await heading(page, vpcTitle).waitFor();
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Redes e conectividade", exact: true }).tap();
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  await page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem", exact: true }).tap();
  await heading(page, "Treino rápido").waitFor();
  assert.equal(new URL(page.url()).searchParams.get("simulados"), "clf-c02/treino-rapido/dominio/3");
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "3");
  assert.match(await page.locator("#practice-quick-summary").textContent(), /Tecnologia e serviços da nuvem/);
  await page.getByRole("button", { name: "Iniciar treino", exact: true }).tap();
  await heading(page, "Questão 1 de 10").waitFor();
  assert.equal(await page.locator(".practice-question-context").textContent(), "Tecnologia e serviços da nuvem");
  await page.getByRole("button", { name: "Revisar e concluir tentativa", exact: true }).tap();
  await page.getByRole("button", { name: "Concluir e ver resultado", exact: true }).tap();
  await heading(page, "Resultado do treino").waitFor();
  const back = page.locator('button[data-practice-action="return-to-study-journey"]')
    .and(page.getByRole("button", { name: "Voltar à Jornada", exact: true }));
  await back.waitFor();
  await captureEvidence(page, "04-resultado-treino-390", back);
  await back.tap();
  await assertJourneyRestored(page, source);
  await captureEvidence(page, "05-jornada-apos-treino-390");
});

test("#328: a volta dos Flashcards ao Comparador mantém a seleção não padrão do #317", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-comparador" });
  const comparison = heading(page, "GuardDuty × Inspector × Macie × Security Hub");
  await page.goto(`${origin}${prefix}?biblioteca=${guardDutyPath}`);
  await comparison.waitFor();
  await page.locator('[data-aws-compare-participant="macie"]').click();
  await page.locator('[data-aws-compare-participant="security-hub"]').click();
  const selected = () => page.locator("[data-aws-compare-participant]:checked")
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.awsCompareParticipant));
  const original = page.url();
  assert.deepEqual(await selected(), ["guardduty", "inspector"]);
  await startRelatedCards(page);
  await page.getByRole("button", { name: "Voltar aos Flashcards", exact: true }).click();
  const back = page.getByRole("link", { name: /^Voltar a GuardDuty/ });
  await back.waitFor();
  assert.equal(await page.getByRole("button", { name: "Voltar à Jornada", exact: true }).count(), 0);
  await page.goBack();
  const checkReturn = async () => {
    await comparison.waitFor();
    assert.equal(page.url(), original);
    assert.deepEqual(await selected(), ["guardduty", "inspector"]);
    assert.ok(await comparison.evaluate((node) => node === document.activeElement));
  };
  await checkReturn();
  await page.goForward();
  await back.press("Enter");
  await checkReturn();
  await captureEvidence(page, "06-comparador-restaurado");
});

test("#328: Segurança (GuardDuty×Inspector×Macie×Security Hub → Central de segurança → Domínio 2) e fallbacks para domínio ou conteúdo indisponível", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-seguranca" });

  await page.goto(`${origin}${prefix}?biblioteca=${guardDutyPath}`);
  await page.getByRole("heading", { level: 1, name: "GuardDuty × Inspector × Macie × Security Hub" }).waitFor();
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Central de segurança" }).waitFor();

  const quickDomain2 = page.locator(".learning-continue").getByRole("link", { name: /Abrir treino rápido · Domínio 2/ });
  await quickDomain2.click();
  await page.getByRole("heading", { level: 1, name: "Treino rápido" }).waitFor();
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "2");
  assert.match(await page.locator("#practice-quick-summary").textContent(), /Segurança e conformidade/);

  // Fallback fail-closed para domínio inexistente na URL
  await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/99`);
  await page.getByText("Domínio não encontrado para treino rápido.").waitFor();
  assert.equal(await page.locator("#practice-shortcut-domain").count(), 0);

  // Amazon Q tem cartões, mas não tem vínculo direto no índice de questões.
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/amazon-q`);
  await heading(page, /Amazon Q/).waitFor();
  await page.getByRole("region", { name: "Estude com Flashcards" }).waitFor();
  const indexed = await page.evaluate(async () => {
    const res = await fetch("data/aws-learning/learning-index.json");
    const { content } = await res.json();
    return Object.hasOwn(content, "s:amazon-q");
  });
  assert.equal(indexed, false);
  assert.equal(await page.locator("[data-learning-quick-domain]").count(), 0);
});

test("#328: exame em outra aba oculta Próximos passos e invalida o retorno contextual", async (t) => {
  const sub = "aluna-exame-ativo";
  const { page, newPage } = await openContext(t, { sub, records: networkHistory(sub) });
  const otherTab = await newPage();
  await otherTab.goto(`${origin}${prefix}?jornada=clf-c02`);

  const source = await captureJourneyOrigin(page);
  await source.link.click();
  await heading(page, vpcTitle).waitFor();
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Redes e conectividade", exact: true }).click();
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  const nextSteps = page.getByRole("region", { name: "Próximos passos" });
  await nextSteps.waitFor();
  const back = page.getByRole("button", { name: "Voltar à Jornada", exact: true });
  const open = page.getByRole("button", { name: "Abrir minha Jornada de estudos", exact: true });
  await back.waitFor();
  await nextSteps.getByRole("link", { name: "Estudar com Flashcards", exact: true }).focus();
  await page.keyboard.press("Tab");
  const quick = nextSteps.getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem", exact: true });
  assert.ok(await quick.evaluate((element) => element === document.activeElement && element.matches(":focus-visible")));

  // Inicia um simulado em modo exame ativo na outra aba da mesma conta
  const activeExamModel = freshPractice(exam.id);
  startPractice(activeExamModel, {
    mode: "exam",
    questionIds: exam.questions.slice(0, 10).map(({ id }) => id),
    shuffle: false,
    timeLimitMinutes: exam.minutes,
  }, Date.now());

  const storageKey = practiceKey(`${sub}@example.test`, exam.id);
  await otherTab.evaluate(({ key, model }) => {
    localStorage.setItem(key, JSON.stringify(model));
  }, { key: storageKey, model: activeExamModel });

  await nextSteps.waitFor({ state: "hidden" });
  await open.waitFor();
  const review = page.getByRole("button", { name: "Revisar escolhas", exact: true });
  assert.ok(await review.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return element === document.activeElement && element.matches(":focus-visible") &&
      top >= 0 && bottom <= innerHeight && element.contains(hit);
  }), "ao ocultar o atalho focado, Revisar escolhas recebe foco visível");
  assert.equal(await back.count(), 0);
  assert.equal(await page.locator("[data-challenge-hints]:visible").count(), 0);
  assert.equal(await page.locator("[data-challenge-hints] li").count(), networkChallenge.hints.length);

  for (const path of ["clf-c02/ec2", "clf-c02/vpc", vpcPath, guardDutyPath]) {
    await otherTab.goto(`${origin}${prefix}?biblioteca=${path}`);
    const invitation = otherTab.locator('[data-study-guidance]:is([data-practice-route], :has([data-practice-route]))');
    await invitation.waitFor({ state: "attached" });
    assert.equal(await invitation.isVisible(), false, `treino oculto em ${path} durante o exame`);
  }

  for (const id of ["clf-armazenamento-custos", "clf-integracao-aplicacoes"]) {
    await otherTab.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/${id}`);
    await heading(otherTab, challengeDefinitions.get(id).title).waitFor();
    await otherTab.getByRole("button", { name: "Validar solução", exact: true }).click();
    await otherTab.locator("#aws-challenge-result-title").waitFor();
    const steps = otherTab.locator("[data-study-guidance]").filter({ hasText: "Próximos passos" });
    await steps.waitFor({ state: "attached" });
    assert.equal(await steps.isVisible(), false, `próximos passos ocultos desde a primeira validação em ${id}`);
  }

  await otherTab.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
  await heading(otherTab, "Treino rápido").waitFor();
  await otherTab.getByRole("link", { name: "Continuar simulado", exact: true })
    .or(otherTab.getByRole("button", { name: "Continuar simulado", exact: true })).waitFor();
  assert.equal(await otherTab.locator('#practice-quick-settings, [data-practice-action="launch-mode"]').count(), 0);

  // Encerra o exame na outra aba: os próximos passos voltam a ficar visíveis sem perder a validação
  await otherTab.evaluate((key) => localStorage.removeItem(key), storageKey);
  await nextSteps.waitFor();
  assert.equal(await page.locator("#aws-challenge-result-title").isVisible(), true);
  assert.equal(await back.count(), 0);
  await open.click();
  await heading(page, journeyTitle).waitFor();
  assert.equal(await source.link.evaluate((element) => element === document.activeElement), false);
});

test("#328: reexibir os convites do pós-Desafio preserva foco e posição em Revisar escolhas", async (t) => {
  const sub = "aluna-revisar-pos-exame";
  const { page, newPage } = await openContext(t, { sub, width: 390, height: 844, text: 2, reducedMotion: "reduce" });
  const otherTab = await newPage();
  await otherTab.goto(`${origin}${prefix}?jornada=clf-c02`);
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  const steps = page.getByRole("region", { name: "Próximos passos" });
  const flashcards = steps.getByRole("link", { name: "Estudar com Flashcards", exact: true });
  await flashcards.focus();
  await page.keyboard.press("Tab");
  const quick = steps.getByRole("link", { name: /Treino rápido/ });
  assert.ok(await quick.evaluate((link) => link === document.activeElement && link.matches(":focus-visible")));

  const model = freshPractice(exam.id);
  assert.ok(startPractice(model, { mode: "exam" }, Date.now()));
  const bankKey = practiceKey(`${sub}@example.test`, exam.id);
  await otherTab.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key: bankKey, model });
  await steps.waitFor({ state: "hidden" });
  const review = page.getByRole("button", { name: "Revisar escolhas", exact: true });
  const previous = await review.evaluate((button) => {
    const { top, bottom } = button.getBoundingClientRect();
    const reserved = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
    const safeBottom = innerHeight - reserved;
    return { top, bottom, safeBottom, focused: button === document.activeElement && button.matches(":focus-visible"),
      visible: top >= -1 && bottom <= safeBottom + 1 };
  });
  assert.ok(previous.focused && previous.visible, `posição inicial ${JSON.stringify(previous)}`);
  await captureEvidence(page, "07-foco-antes-de-reexibir-convites");

  await otherTab.evaluate((key) => localStorage.removeItem(key), bankKey);
  await steps.waitFor();
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const restored = await review.evaluate((button) => {
    const { top, bottom, left, right } = button.getBoundingClientRect();
    const reserved = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return { top, focused: button === document.activeElement && button.matches(":focus-visible"),
      visible: top >= -1 && bottom <= innerHeight - reserved + 1 && button.contains(hit) };
  });
  assert.ok(restored.focused && restored.visible, `retorno do foco ${JSON.stringify({ previous, restored })}`);
  assert.ok(Math.abs(restored.top - previous.top) <= 8, `o botão muda de ${previous.top} para ${restored.top} px`);
  await captureEvidence(page, "08-foco-apos-reexibir-convites");
});

for (const failure of ["SecurityError", "SyntaxError"]) {
  test(`#328: exame local com chave do banco ilegível bloqueia as ações de estudo (${failure})`, async (t) => {
    const sub = "aluna-exame-chave-ilegivel";
    const email = `${sub}@example.test`;
    const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(email)}`;
    const bankKey = practiceKey(email, exam.id);
    const model = freshPractice(exam.id);
    assert.ok(startPractice(model, { mode: "exam", timeLimitMinutes: exam.minutes }));
    const { page, newPage } = await openContext(t, { sub, records: { [bankKey]: model } });
    const address = origin + prefix;
    const domainTraining = address + "?simulados=clf-c02/treino-rapido/dominio/3";
    const service = address + "?biblioteca=clf-c02/ec2";

    await page.goto(domainTraining);
    await page.evaluate(({ bindingKey, sub }) => localStorage.setItem(bindingKey, sub), { bindingKey, sub });
    await page.reload();
    await heading(page, "Treino rápido").waitFor();
    const resume = page.getByRole("link", { name: "Continuar simulado", exact: true })
      .or(page.getByRole("button", { name: "Continuar simulado", exact: true }));
    await resume.waitFor();

    if (failure === "SecurityError") {
      await page.addInitScript((key) => {
        const getItem = Storage.prototype.getItem;
        Storage.prototype.getItem = function (name) {
          if (this === localStorage && name === key) throw new DOMException("Banco inacessível na fixture", "SecurityError");
          return getItem.call(this, name);
        };
      }, bankKey);
    } else {
      await page.evaluate((key) => localStorage.setItem(key, "{"), bankKey);
    }

    await page.goto(service);
    await heading(page, /Amazon EC2/).waitFor();
    await page.waitForLoadState("networkidle");
    const read = await page.evaluate(({ bindingKey, bankKey }) => {
      const sessionReadable = Boolean(localStorage.getItem("avanca.session"));
      const owner = localStorage.getItem(bindingKey);
      try {
        JSON.parse(localStorage.getItem(bankKey));
        return { sessionReadable, owner, bankError: null };
      } catch (error) {
        return { sessionReadable, owner, bankError: error.name };
      }
    }, { bindingKey, bankKey });
    assert.deepEqual(read, { sessionReadable: true, owner: sub, bankError: failure });
    const invitation = page.locator("[data-study-guidance][data-learning-quick-domain]");
    await invitation.waitFor({ state: "attached" });
    assert.equal(await invitation.isVisible(), false, "a ficha mantém o convite oculto com a leitura do banco indisponível");

    await page.goto(address + "?biblioteca=clf-c02/desafios/clf-redes-conectividade");
    await heading(page, "Redes e conectividade").waitFor();
    await solveNetworkChallenge(page);
    const nextSteps = page.locator("[data-study-guidance]").filter({ hasText: "Próximos passos" });
    await nextSteps.waitFor({ state: "attached" });
    assert.equal(await nextSteps.isVisible(), false, "o pós-Desafio mantém os próximos passos ocultos");

    await page.goto(domainTraining);
    await heading(page, "Treino rápido").waitFor();
    assert.equal(await page.locator('#practice-quick-settings, [data-practice-action="launch-mode"]').count(), 0);
    await page.locator('[data-practice-quick-wait="unavailable"]').waitFor();
    assert.equal(await resume.count(), 0);

    // A ausência de tentativa em armazenamento novamente legível deixa o treino disponível.
    await page.evaluate((key) => localStorage.removeItem(key), bankKey);
    const recovered = await newPage();
    await recovered.goto(service);
    await recovered.locator("[data-study-guidance][data-learning-quick-domain]").waitFor();
    await recovered.goto(domainTraining);
    await recovered.getByRole("button", { name: "Iniciar treino", exact: true }).waitFor();
  });
}

test("#328: o convite de Flashcards revalida o histórico ao ser acionado", async (t) => {
  const sub = "aluna-guarda-ao-acionar";
  const { page } = await openContext(t, { sub });
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  const nextSteps = page.getByRole("region", { name: "Próximos passos" });
  const flashcards = nextSteps.getByRole("link", { name: "Estudar com Flashcards", exact: true });
  await flashcards.focus();
  const challengeUrl = page.url();

  // A leitura falha na própria aba depois que o convite recebeu foco.
  await page.evaluate((key) => localStorage.setItem(key, "{"), practiceKey(`${sub}@example.test`, exam.id));
  await flashcards.press("Enter");
  assert.equal(page.url(), challengeUrl);
  await nextSteps.waitFor({ state: "hidden" });
  const review = page.getByRole("button", { name: "Revisar escolhas", exact: true });
  assert.ok(await review.evaluate((element) => element === document.activeElement));
});

test("#328: a prova na chave protegida continua na guarda quando o vínculo volta", async (t) => {
  const sub = "aluna-vinculo-recuperado";
  const email = `${sub}@example.test`;
  const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(email)}`;
  const protectedKey = `avanca.practice-sub.v1.${encodeURIComponent(sub)}.${exam.id}`;
  const legacyKey = practiceKey(email, exam.id);
  const protectedModel = freshPractice(exam.id);
  assert.ok(startPractice(protectedModel, { mode: "exam", timeLimitMinutes: null }, Date.now()));
  const legacyModel = freshPractice(exam.id);
  assert.ok(startPractice(legacyModel, { mode: "study" }, Date.now()));
  const { page } = await openContext(t, { sub, records: {
    [protectedKey]: protectedModel, [legacyKey]: legacyModel,
  } });
  const service = `${origin}${prefix}?biblioteca=clf-c02/ec2`;
  const quick = `${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`;
  await page.goto(service);
  await page.evaluate(({ bindingKey, sub }) => localStorage.setItem(bindingKey, sub), { bindingKey, sub });
  await page.reload();
  const invitation = page.locator("[data-study-guidance][data-learning-quick-domain]");
  await invitation.waitFor({ state: "attached" });
  await page.waitForLoadState("networkidle");
  assert.equal(await invitation.isVisible(), false);

  await page.goto(quick);
  const resume = page.getByRole("link", { name: "Continuar simulado", exact: true });
  await resume.waitFor();
  assert.equal(await resume.getAttribute("data-practice-result"), protectedModel.current.id);
  assert.equal(await page.locator('#practice-quick-settings, [data-practice-action="launch-mode"]').count(), 0);

  await resume.click();
  await heading(page, /Questão 1 de/).waitFor();
  await page.locator('[data-practice-action="request-finish"]').click();
  await page.locator('[data-practice-action="finish"]').click();
  const saved = await page.evaluate(({ protectedKey, legacyKey }) => ({
    protectedModel: JSON.parse(localStorage.getItem(protectedKey)),
    legacyModel: JSON.parse(localStorage.getItem(legacyKey)),
  }), { protectedKey, legacyKey });
  assert.equal(saved.protectedModel.current.id, protectedModel.current.id);
  assert.ok(saved.protectedModel.current.completedAt);
  assert.deepEqual(saved.legacyModel, legacyModel);
  await page.goto(quick);
  await page.getByRole("button", { name: "Iniciar treino", exact: true }).waitFor();
});

test("#328: reabrir a prova não gravada conserva a guarda compartilhada do laboratório", async (t) => {
  const sub = "aluna-guarda-em-memoria";
  const email = `${sub}@example.test`;
  const [first, second] = practiceExamsFor("clf-c02", "easy");
  const firstKey = practiceKey(email, first.id);
  const bindingKey = `avanca.practice-owner.v1.${encodeURIComponent(email)}`;
  const labPath = "clf-c02/fundamentos/well-architected";
  const { page } = await openContext(t, { sub });
  const visit = (params) => page.evaluate((query) => {
    history.pushState({}, "", query);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, "?" + new URLSearchParams(params));
  const bank = (exam) => visit({ simulados: practiceExamPath(exam) });
  const action = (name) => page.locator(`[data-practice-action="${name}"]`).click();
  const lab = page.locator('details[data-wa-case="A01"]');
  const verify = lab.getByRole("button", { name: "Verificar decisão", exact: true });

  await page.goto(origin + prefix + "?simulados=" + practiceExamPath(first));
  await page.locator('.practice-page [data-practice-action="setup"]').waitFor();
  await page.evaluate(({ firstKey, bindingKey, sub }) => {
    const setItem = Storage.prototype.setItem;
    const getItem = Storage.prototype.getItem;
    localStorage.setItem(bindingKey, sub);
    window.denyExam = true;
    Storage.prototype.getItem = function (name) {
      if (this === localStorage && name === bindingKey && window.denyBinding) {
        throw new DOMException("Vínculo indisponível", "SecurityError");
      }
      return getItem.call(this, name);
    };
    Storage.prototype.setItem = function (name, value) {
      if (this === localStorage && name === firstKey && window.denyExam) {
        window.examWriteDenied = true;
        throw new DOMException("Gravação indisponível", "QuotaExceededError");
      }
      return setItem.call(this, name, value);
    };
  }, { firstKey, bindingKey, sub });
  await action("setup");
  await action("start");
  assert.equal(await page.evaluate(() => window.examWriteDenied), true);
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), firstKey), null);

  await bank(second);
  await action("setup");
  await page.locator("#practice-mode-study").check();
  await action("start");
  const secondKey = practiceKey(email, second.id);
  assert.equal(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).current.mode, secondKey), "study");

  await bank(first);
  const canResume = await page.getByRole("button", { name: "Continuar simulado", exact: true }).isVisible();
  await visit({ biblioteca: labPath });
  await lab.waitFor();
  await lab.getByRole("radio").first().check();
  assert.equal(await verify.isVisible(), false, "reabrir o banco não libera a verificação do laboratório");
  await lab.locator("[data-aws-decision-check]").evaluate((node) => node.click());
  assert.equal(await lab.locator("[data-wa-after]").isVisible(), false);
  assert.equal(canResume, true, "o banco original oferece retomar sua própria prova");

  await page.evaluate(() => { window.denyBinding = true; });
  await bank(second);
  await page.locator('.practice-page [data-practice-action="setup"]').waitFor();
  await page.evaluate(() => { window.denyBinding = false; });
  await visit({ biblioteca: labPath });
  await lab.waitFor();
  await lab.getByRole("radio").first().check();
  assert.equal(await verify.isVisible(), false, "recuperar o vínculo após mudar de banco mantém a prova em memória");
  await lab.locator("[data-aws-decision-check]").evaluate((node) => node.click());
  assert.equal(await lab.locator("[data-wa-after]").isVisible(), false);

  await page.evaluate(() => { window.denyExam = false; });
  await bank(first);
  await action("resume");
  await action("request-finish");
  await action("finish");
  await visit({ biblioteca: labPath });
  await verify.waitFor();
});

test("#328: Conta A → Conta B → Conta A preserva validação do desafio e histórico de treino por conta", async (t) => {
  const sub = "conta-isolada-a";
  const questions = exam.questions.filter(({ domain }) => domain === "3");
  assert.ok(questions.length >= 20);
  const seededA = completeWithErrors(freshPractice(exam.id), questions, Date.now() - 60_000);
  const { page, switchAccount } = await openContext(t, {
    sub, records: { [practiceKey(`${sub}@example.test`, exam.id)]: seededA },
  });
  const openCatalog = async () => {
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios`);
    return page.locator(".aws-challenge-catalog-card").filter({ hasText: "Redes e conectividade" });
  };
  const checkQuickHistory = async (novelty) => {
    await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
    await heading(page, "Treino rápido").waitFor();
    await page.getByText("Escolher banco", { exact: true }).click();
    await page.locator("#practice-shortcut-bank").selectOption(exam.id);
    await page.locator("#practice-shortcut-limit").selectOption("20");
    await page.locator("#practice-quick-summary").getByText(novelty, { exact: true }).waitFor();
  };

  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await heading(page, "Redes e conectividade").waitFor();
  await solveNetworkChallenge(page);
  const progressKey = challengeProgressKey(sub, "clf-c02", networkChallenge);
  await page.waitForFunction((key) => JSON.parse(localStorage.getItem(key))?.attempts === 1, progressKey);
  await (await openCatalog()).getByText(/1 validação\./).waitFor();
  await checkQuickHistory("0 inéditas e 20 respondidas anteriormente.");

  await switchAccount("conta-isolada-b");
  await (await openCatalog()).getByText("Ainda sem validação.").waitFor();
  await checkQuickHistory("Todas inéditas no histórico disponível.");

  await switchAccount(sub);
  await (await openCatalog()).getByText(/1 validação\./).waitFor();
  await checkQuickHistory("0 inéditas e 20 respondidas anteriormente.");
});

test("#328: Claro/Escuro, toque, movimento reduzido e 1440/390/320 px com texto a 200% sem rolagem horizontal nem palavras partidas", async (t) => {
  const profiles = [
    { width: 1440, height: 900, colorScheme: "light", hasTouch: false, reducedMotion: "no-preference", text: 1 },
    { width: 390, height: 844, colorScheme: "dark", hasTouch: true, reducedMotion: "reduce", text: 2 },
    { width: 320, height: 800, colorScheme: "light", hasTouch: true, reducedMotion: "reduce", text: 2 },
    { width: 320, height: 800, colorScheme: "dark", hasTouch: true, reducedMotion: "no-preference", text: 2 },
  ];

  for (const [idx, profile] of profiles.entries()) {
    const { page } = await openContext(t, { sub: `aluna-a11y-${idx}`, ...profile });
    const label = `${profile.width}px/${profile.colorScheme}/text=${profile.text}`;

    // Ficha de serviço s:ec2
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/ec2`);
    await page.getByRole("heading", { level: 1, name: /Amazon EC2/ }).waitFor();
    await page.getByRole("region", { name: "Treino rápido por domínio" }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `ec2 overflow ${label}`);
    assert.deepEqual(await brokenWordsIn(page, ".aws-service-practice"), [], `ec2 palavras ${label}`);

    // Fundamento f:vpc-e-rotas
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/vpc-e-rotas`);
    await heading(page, vpcTitle).waitFor();
    await page.locator(".learning-continue").waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `vpc-e-rotas overflow ${label}`);
    assert.deepEqual(await brokenWordsIn(page, ".learning-continue"), [], `vpc-e-rotas palavras ${label}`);
    for (const box of await page.locator(".learning-continue :is(a, button)").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
      assert.ok(box >= 43.5, `alvo >= 44px em .learning-continue (${box}) ${label}`);
    }

    // Desafio validado clf-redes-conectividade
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
    await page.getByRole("heading", { level: 1, name: "Redes e conectividade" }).waitFor();
    await solveNetworkChallenge(page);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `desafio overflow ${label}`);
    for (const box of await page.locator("[aria-labelledby='aws-challenge-next'] :is(a, button), .aws-challenge-result > .aws-challenge-actions :is(a, button)")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
      assert.ok(box >= 43.5, `alvo >= 44px no pós-desafio (${box}) ${label}`);
    }

    // Treino rápido pré-filtrado no Domínio 3
    await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
    await page.getByRole("heading", { level: 1, name: "Treino rápido" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `treino-rapido overflow ${label}`);
  }
});

test("#361: Percurso A (Computação) navega por teclado de Fundamento → Serviço → Comparador → Desafio → Flashcards → Treino rápido", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-percurso-a-computacao", width: 1440, height: 900 });

  // Ficha s:api-gateway (antes órfã de fundamentos) agora expõe seus dois fundamentos relacionados.
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/api-gateway`);
  await heading(page, /Amazon API Gateway/).waitFor();
  await page.locator("details[data-disclosure='related'] > summary").click();
  const apiRelated = page.locator("details[data-disclosure='related']");
  await apiRelated.locator('a[data-aws-library-path="clf-c02/fundamentos/containers-e-serverless"]').press("Enter");

  // 1. Fundamento f:containers-e-serverless → 2. Serviço s:fargate
  await heading(page, "Contêineres, orquestração e serverless").waitFor();
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Escolha de computação", exact: true }).waitFor();
  await page.locator('#aws-library-foundation-services ~ ul a[data-aws-library-path="clf-c02/fargate"], a[data-aws-library-path="clf-c02/fargate"]').first().click();

  // 2. Serviço s:fargate → 3. Comparador c:containers-na-aws
  await heading(page, /AWS Fargate/).waitFor();
  await page.locator("details[data-disclosure='related-comparisons'] > summary").click();
  await page.locator("details[data-disclosure='related-comparisons']")
    .getByRole("link", { name: /ECS × EKS × Fargate × ECR/ }).press("Enter");

  // 3. Comparador c:containers-na-aws (novo vínculo Onda 2) → 4. Desafio clf-escolha-computacao
  await heading(page, "ECS × EKS × Fargate × ECR").waitFor();
  const computeChallengeLink = page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Escolha de computação", exact: true });
  await computeChallengeLink.waitFor();
  await computeChallengeLink.press("Enter");

  // 4. Desafio clf-escolha-computacao → 5. Flashcards → 6. Treino rápido Domínio 3
  await heading(page, "Escolha de computação").waitFor();
  await solveChallengeById(page, "clf-escolha-computacao");
  const relatedConcepts = page.getByRole("region", { name: "Conceitos relacionados" });
  await relatedConcepts.locator('a[data-aws-library-path="clf-c02/comparador/containers-na-aws"]').waitFor();
  await relatedConcepts.locator('a[data-aws-library-path="clf-c02/fundamentos/elasticidade-e-resiliencia"]').waitFor();

  const nextSteps = page.getByRole("region", { name: "Próximos passos" });
  const quickHref = await nextSteps.getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem", exact: true }).getAttribute("href");
  assert.equal(quickHref, "/?simulados=clf-c02%2Ftreino-rapido%2Fdominio%2F3");
  await nextSteps.getByRole("link", { name: "Estudar com Flashcards", exact: true }).press("Enter");
  await completeRelatedCards(page);

  await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
  await heading(page, "Treino rápido").waitFor();
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "3");
});

test("#361: Percurso B (Bancos de dados) navega por toque em 390 px com texto a 200% sem rolagem horizontal", async (t) => {
  const { page } = await openContext(t, {
    sub: "aluna-percurso-b-bancos", width: 390, height: 844, text: 2, hasTouch: true, reducedMotion: "reduce",
  });

  // 1. Fundamento f:bancos-e-cache (novo vínculo Onda 2 → Escolha de bancos de dados)
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/bancos-e-cache`);
  await heading(page, "Bancos de dados, cache e réplicas").waitFor();
  await page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Escolha de bancos de dados", exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  // 2. Serviço s:dynamodb
  await page.locator('a[data-aws-library-path="clf-c02/dynamodb"]').first().tap();
  await heading(page, /Amazon DynamoDB/).waitFor();
  await page.locator("details[data-disclosure='related'] > summary").tap();
  await page.locator("details[data-disclosure='related']").locator('a[data-aws-library-path="clf-c02/aurora"]').waitFor();
  await page.locator("details[data-disclosure='related']").locator('a[data-aws-library-path="clf-c02/elasticache"]').waitFor();

  // 3. Comparação pertinente c:bancos-gerenciados (novo vínculo Onda 2 → Escolha de bancos de dados)
  await page.locator("details[data-disclosure='related-comparisons'] > summary").tap();
  await page.locator("details[data-disclosure='related-comparisons']")
    .getByRole("link", { name: /RDS × Aurora × DynamoDB/ }).tap();
  await heading(page, "RDS × Aurora × DynamoDB").waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  // 4. Desafio clf-escolha-bancos-de-dados → 5. Flashcards → 6. Treino rápido Domínio 3
  await page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Escolha de bancos de dados", exact: true }).tap();
  await heading(page, "Escolha de bancos de dados").waitFor();
  await solveChallengeById(page, "clf-escolha-bancos-de-dados");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  const relatedConcepts = page.getByRole("region", { name: "Conceitos relacionados" });
  await relatedConcepts.locator('a[data-aws-library-path="clf-c02/fundamentos/bancos-e-cache"]').waitFor();
  await relatedConcepts.locator('a[data-aws-library-path="clf-c02/comparador/bancos-gerenciados"]').waitFor();

  await page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Estudar com Flashcards", exact: true }).tap();
  await completeRelatedCards(page);

  await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
  await heading(page, "Treino rápido").waitFor();
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "3");
});

test("#361: Percursos C (Armazenamento), D (Migração), E (Custos) e Analytics/Economia respeitam 320 px e guarda de exame", async (t) => {
  const sub = "aluna-percursos-cde";
  const { page, newPage } = await openContext(t, { sub, width: 320, height: 800, text: 2, reducedMotion: "reduce" });

  // Percurso C — Armazenamento: f:tipos-de-armazenamento → s:fsx → c:armazenamento-aws → clf-armazenamento-objetos-blocos-arquivos
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/tipos-de-armazenamento`);
  await heading(page, "Blocos, arquivos e objetos").waitFor();
  await page.locator('a[data-aws-library-path="clf-c02/fsx"]').first().click();
  await heading(page, /Amazon FSx/).waitFor();
  await page.locator("details[data-disclosure='related-comparisons'] > summary").click();
  await page.locator("details[data-disclosure='related-comparisons']")
    .getByRole("link", { name: /S3 × EBS × EFS × Instance Store/ }).click();
  await heading(page, "S3 × EBS × EFS × Instance Store").waitFor();
  await page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Onde guardar os dados da loja?", exact: true }).click();
  await heading(page, "Onde guardar os dados da loja?").waitFor();
  await solveChallengeById(page, "clf-armazenamento-objetos-blocos-arquivos");
  await page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem", exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  // Percurso D — Migração: f:estrategias-de-migracao → s:schema-conversion-tool → c:estrategias-de-migracao → clf-adocao-migracao → Revisão (Domínio 1)
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/estrategias-de-migracao`);
  await heading(page, "Estratégias de migração e os 7 Rs").waitFor();
  await page.locator('a[data-aws-library-path="clf-c02/schema-conversion-tool"]').first().click();
  await heading(page, /AWS SCT/).waitFor();
  await page.locator("details[data-disclosure='related-comparisons'] > summary").click();
  const sctComparisons = page.locator("details[data-disclosure='related-comparisons']");
  await sctComparisons.getByRole("link", { name: /Ferramentas de migração e transferência/ }).waitFor();
  await sctComparisons.getByRole("link", { name: /Os 7 Rs de migração/ }).click();
  await heading(page, "Os 7 Rs de migração").waitFor();
  await page.locator('a[data-aws-library-path="clf-c02/fundamentos/aws-caf"]').waitFor();
  await page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Como preparar a adoção da nuvem?", exact: true }).click();
  await heading(page, "Como preparar a adoção da nuvem?").waitFor();
  await solveChallengeById(page, "clf-adocao-migracao");
  await page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Treino rápido · Conceitos da nuvem", exact: true }).click();
  await heading(page, "Treino rápido").waitFor();
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "1");

  // Percurso E — Custos: f:cobranca-e-custos → s:organizations → c:ferramentas-de-custos / c:modelos-de-compra → clf-investigando-fatura-inesperada → Domínio 4
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/cobranca-e-custos`);
  await heading(page, "Cobrança, transferência e alocação de custos").waitFor();
  await page.getByRole("link", { name: /Budgets × Cost Explorer × Pricing Calculator × CUR/ }).waitFor();
  await page.getByRole("link", { name: /On-Demand × Reserved Instances × Spot × Savings Plans/ }).waitFor();
  await page.locator('a[data-aws-library-path="clf-c02/organizations"]').first().click();
  await heading(page, /AWS Organizations/).waitFor();
  await page.locator("details[data-disclosure='related-comparisons'] > summary").click();
  await page.locator("details[data-disclosure='related-comparisons']")
    .getByRole("link", { name: /Budgets × Cost Explorer × Pricing Calculator × CUR/ }).click();
  await heading(page, "Budgets × Cost Explorer × Pricing Calculator × CUR").waitFor();
  await page.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Investigando uma fatura inesperada", exact: true }).click();
  await heading(page, "Investigando uma fatura inesperada").waitFor();
  await solveChallengeById(page, "clf-investigando-fatura-inesperada");
  const costSteps = page.getByRole("region", { name: "Próximos passos" });
  await costSteps.getByRole("link", { name: "Estudar com Flashcards", exact: true }).waitFor();
  await costSteps.getByRole("link", { name: "Treino rápido · Cobrança, preços e suporte", exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  // Novos vínculos de Domínio 1 (Benefícios) e Domínio 3 (Analytics/IA) + guarda de exame ativo em aba paralela
  const otherTab = await newPage();
  await otherTab.goto(`${origin}${prefix}?biblioteca=clf-c02/comparador/analytics-aws`);
  await heading(otherTab, "Athena × Redshift × Glue × EMR").waitFor();
  await otherTab.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Dados, Analytics e inteligência artificial", exact: true }).waitFor();
  assert.equal(await otherTab.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

  const activeExamModel = freshPractice(exam.id);
  assert.ok(startPractice(activeExamModel, { mode: "exam", timeLimitMinutes: exam.minutes }, Date.now()));
  const bankKey = practiceKey(`${sub}@example.test`, exam.id);
  await otherTab.evaluate(({ key, model }) => localStorage.setItem(key, JSON.stringify(model)), { key: bankKey, model: activeExamModel });

  await costSteps.waitFor({ state: "hidden" });
  await otherTab.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/beneficios-da-nuvem`);
  await heading(otherTab, "O que é computação em nuvem").waitFor();
  await otherTab.locator("[data-aws-challenge-suggestion]")
    .getByRole("link", { name: "Benefícios e economia da nuvem", exact: true }).waitFor();
  const quickLink = otherTab.locator('[data-study-guidance][data-practice-route]');
  await quickLink.waitFor({ state: "attached" });
  assert.equal(await quickLink.isVisible(), false, "convite de treino rápido oculto durante exame ativo");
});
