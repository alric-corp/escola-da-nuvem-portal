// #328 (Refs #190): fluxo integrado de aprendizagem CLF-C02 em Redes e Segurança, continuidade Biblioteca → Comparador →
// Flashcards → Desafio → Treino rápido por domínio → Minha Jornada, guarda de exame ativo, isolamento entre contas e
// acessibilidade/responsividade (Claro/Escuro, 1440/390/320 px com texto a 200%, teclado, toque e movimento reduzido).
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { challengeDefinitions } from "../frontend/data/aws-challenges/registry.js";
import { practiceExams } from "../frontend/practice-content.js";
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
} = {}) {
  const state = { sub };
  const context = await browser.newContext({ viewport: { width, height }, locale: "pt-BR", colorScheme, hasTouch, reducedMotion });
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
  await page.goto(origin + prefix);
  await page.evaluate(({ accessToken }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86_400_000 }));
  }, { accessToken: tokenFor(state.sub) });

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

function completedAttemptFor(domainId = "3") {
  const model = freshPractice(exam.id);
  const now = Date.now() - 60_000;
  const domainQuestions = exam.questions.filter((q) => q.domain === domainId).slice(0, 4);
  const questionIds = domainQuestions.map(({ id }) => id);
  startPractice(model, { mode: "study", questionIds, shuffle: false, timeLimitMinutes: null }, now);
  for (const q of domainQuestions) {
    const wrong = q.options.find((opt) => !q.correct.includes(opt.id)).id;
    model.current.answers[q.id] = [wrong, ...q.correct.slice(1)];
  }
  finishPractice(model, now + 5_000);
  return model;
}

async function solveNetworkChallenge(page) {
  const listDisclosure = page.locator("details.aws-challenge-list > summary");
  await listDisclosure.click();
  for (const [slotId, optionId] of Object.entries(networkSolution)) {
    await page.locator(`#aws-challenge-list-${slotId}`).selectOption(optionId);
  }
  await page.locator("#aws-challenge-validate").click();
  await page.locator("#aws-challenge-result-title").waitFor({ state: "visible" });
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

test("#328: percurso completo EC2 em sub-rede privada conecta Jornada, Biblioteca, Animação, Comparador, Flashcards, Desafio, Treino rápido no Domínio 3 e retorno à Jornada", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-ec2-privada" });
  const seeded = completedAttemptFor("3");
  await page.evaluate(({ key, model }) => {
    localStorage.setItem(key, JSON.stringify(model));
  }, { key: practiceKey("aluna-ec2-privada@example.test", exam.id), model: seeded });

  // 1. Diagnóstico na Minha jornada de estudos
  await page.goto(`${origin}${prefix}?jornada=clf-c02`);
  await page.getByRole("heading", { name: "Minha jornada de estudos", level: 1 }).waitFor();

  // 2. Ficha s:ec2 -> simetria com s:vpc, comparações de rede/segurança, treino rápido por domínio e retorno à jornada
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

  // 3. Fundamento f:vpc-e-rotas -> animações IGW/NAT, 3 comparações de rede, flashcards, desafio Redes e conectividade
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/vpc-e-rotas`);
  await page.getByRole("heading", { level: 1, name: "VPC, sub-redes e rotas" }).waitFor();
  assert.ok(await page.locator("[data-aws-anim-open]").count() >= 2, "animações IGW e NAT presentes em f:vpc-e-rotas");
  for (const title of ["NAT Gateway × Internet Gateway", "Security Groups × Network ACLs", "Gateway Endpoint × Interface Endpoint"]) {
    await page.getByRole("link", { name: new RegExp(title) }).first().waitFor();
  }
  const challengeSuggestion = page.locator("[data-aws-challenge-suggestion]");
  await challengeSuggestion.getByRole("link", { name: "Redes e conectividade" }).waitFor();

  // 4. Comparador Security Groups × Network ACLs -> Flashcards relacionados -> retorno
  await page.getByRole("link", { name: /Security Groups × Network ACLs/ }).first().click();
  await page.getByRole("heading", { level: 1, name: "Security Groups × Network ACLs" }).waitFor();
  await page.getByRole("link", { name: /Ver cartões relacionados/ }).click();
  await page.getByRole("heading", { level: 1, name: /Flashcards/ }).waitFor();
  await page.goBack();
  await page.getByRole("heading", { level: 1, name: "Security Groups × Network ACLs" }).waitFor();

  // 5. Desafio Redes e conectividade -> validação -> abertura canônica da Jornada direto do pós-Desafio validado (#241 precedência)
  await page.locator("[data-aws-challenge-suggestion]").getByRole("link", { name: "Redes e conectividade" }).click();
  await page.getByRole("heading", { level: 1, name: "Redes e conectividade" }).waitFor();
  await solveNetworkChallenge(page);
  assert.equal(await page.evaluate(() => document.activeElement?.id), "aws-challenge-result-title");

  const relatedConcepts = page.getByRole("region", { name: "Conceitos relacionados" });
  for (const label of ["VPC, sub-redes e rotas", "Security Groups e Network ACLs", "DNS e conectividade privada ou híbrida", "Direct Connect × Site-to-Site VPN"]) {
    await relatedConcepts.getByRole("link", { name: label }).waitFor();
  }

  const nextSteps = page.getByRole("region", { name: "Próximos passos" });
  await nextSteps.getByRole("link", { name: "Estudar com Flashcards" }).waitFor();
  await nextSteps.getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem" }).waitFor();

  const journeyBtn = page.getByRole("button", { name: "Abrir minha Jornada de estudos" });
  await journeyBtn.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("jornada"), "clf-c02");
  assert.equal(new URL(page.url()).searchParams.has("biblioteca"), false);

  // 6. Do pós-Desafio validado -> Treino rápido pré-filtrado no Domínio 3 (Tecnologia e serviços da nuvem) via teclado
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await page.getByRole("heading", { level: 1, name: "Redes e conectividade" }).waitFor();
  await solveNetworkChallenge(page);
  const quickLink = page.getByRole("region", { name: "Próximos passos" })
    .getByRole("link", { name: "Treino rápido · Tecnologia e serviços da nuvem" });
  await quickLink.focus();
  await page.keyboard.press("Enter");

  await page.getByRole("heading", { level: 1, name: "Treino rápido" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("simulados"), "clf-c02/treino-rapido/dominio/3");
  assert.equal(await page.locator("#practice-shortcut-domain").inputValue(), "3");
  assert.match(await page.locator("#practice-quick-summary").textContent(), /Tecnologia e serviços da nuvem/);

  // 7. Abertura direta de fundamento sem passar antes pela Jornada -> Abrir minha Jornada de estudos leva à rota canônica
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/vpc-e-rotas`);
  await page.getByRole("heading", { level: 1, name: "VPC, sub-redes e rotas" }).waitFor();
  await page.locator(".learning-continue").getByRole("button", { name: /Abrir minha Jornada de estudos/ }).click();
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("jornada"), "clf-c02");
});

test("#328: Segurança (GuardDuty×Inspector×Macie×Security Hub → Central de segurança → Domínio 2) e fallbacks para domínio ou conteúdo indisponível", async (t) => {
  const { page } = await openContext(t, { sub: "aluna-seguranca" });

  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/comparador/guardduty-inspector-macie-security-hub`);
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

  // Fallback para ficha sem questões mapeadas diretamente no learning-index (ex.: s:aurora-dsql ou similar sem vínculo)
  const unmappedSlug = await page.evaluate(async () => {
    const res = await fetch("data/aws-learning/learning-index.json");
    const { content } = await res.json();
    const { awsLibraryCertifications } = await import("./data/aws-library/index.js");
    const services = awsLibraryCertifications[0].services;
    return services.find(({ slug }) => !Object.hasOwn(content, `s:${slug}`))?.slug || "";
  });
  if (unmappedSlug) {
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/${unmappedSlug}`);
    await page.locator(".aws-library-page h1").waitFor();
    assert.equal(await page.locator("[data-learning-quick-domain]").count(), 0);
    await page.getByRole("region", { name: "Estude com Flashcards" }).waitFor();
  }
});

test("#328: proteção durante simulado em modo exame ativo oculta Próximos passos do desafio entre abas e restaura ao encerrar", async (t) => {
  const { page, newPage } = await openContext(t, { sub: "aluna-exame-ativo" });
  const otherTab = await newPage();
  await otherTab.goto(`${origin}${prefix}?jornada=clf-c02`);

  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await page.getByRole("heading", { level: 1, name: "Redes e conectividade" }).waitFor();
  await solveNetworkChallenge(page);
  await page.getByRole("region", { name: "Próximos passos" }).waitFor({ state: "visible" });

  // Inicia um simulado em modo exame ativo na outra aba da mesma conta
  const activeExamModel = freshPractice(exam.id);
  startPractice(activeExamModel, {
    mode: "exam",
    questionIds: exam.questions.slice(0, 10).map(({ id }) => id),
    shuffle: false,
    timeLimitMinutes: 90,
  }, Date.now());

  const storageKey = practiceKey("aluna-exame-ativo@example.test", exam.id);
  await otherTab.evaluate(({ key, model }) => {
    localStorage.setItem(key, JSON.stringify(model));
  }, { key: storageKey, model: activeExamModel });

  await page.getByRole("region", { name: "Próximos passos" }).waitFor({ state: "hidden" });
  assert.equal(await page.locator("[data-challenge-hints]:visible").count(), 0);
  assert.equal(await page.locator("[data-challenge-hints] li").count(), networkChallenge.hints.length);

  // Encerra o exame na outra aba: os próximos passos voltam a ficar visíveis sem perder a validação
  await otherTab.evaluate((key) => localStorage.removeItem(key), storageKey);
  await page.getByRole("region", { name: "Próximos passos" }).waitFor({ state: "visible" });
  assert.equal(await page.locator("#aws-challenge-result-title").isVisible(), true);
});

test("#328: isolamento estrito entre contas (Conta A → Conta B) não compartilha validação de desafio nem histórico de treino", async (t) => {
  const { page, switchAccount } = await openContext(t, { sub: "conta-isolada-a" });

  // Conta A valida o desafio e possui histórico de simulado
  const seededA = completedAttemptFor("3");
  await page.evaluate(({ key, model }) => {
    localStorage.setItem(key, JSON.stringify(model));
  }, { key: practiceKey("conta-isolada-a@example.test", exam.id), model: seededA });

  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios/clf-redes-conectividade`);
  await page.getByRole("heading", { level: 1, name: "Redes e conectividade" }).waitFor();
  await solveNetworkChallenge(page);

  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios`);
  const cardA = page.locator(".aws-challenge-catalog-card").filter({ hasText: "Redes e conectividade" });
  await cardA.getByText(/1 validação\./).waitFor();

  // Troca para Conta B no mesmo navegador
  await switchAccount("conta-isolada-b");
  await page.goto(`${origin}${prefix}?biblioteca=clf-c02/desafios`);
  const cardB = page.locator(".aws-challenge-catalog-card").filter({ hasText: "Redes e conectividade" });
  await cardB.getByText("Ainda sem validação.").waitFor();

  await page.goto(`${origin}${prefix}?simulados=clf-c02/treino-rapido/dominio/3`);
  await page.getByRole("heading", { level: 1, name: "Treino rápido" }).waitFor();
  await page.locator("#practice-quick-summary").getByText("Todas inéditas no histórico disponível.").waitFor();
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
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `ec2 overflow ${label}`);
    assert.deepEqual(await brokenWordsIn(page, ".aws-service-practice"), [], `ec2 palavras ${label}`);

    // Fundamento f:vpc-e-rotas
    await page.goto(`${origin}${prefix}?biblioteca=clf-c02/fundamentos/vpc-e-rotas`);
    await page.getByRole("heading", { level: 1, name: "VPC, sub-redes e rotas" }).waitFor();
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
