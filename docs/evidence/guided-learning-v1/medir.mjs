// Execute na raiz com o build pronto. Exemplo: node docs/evidence/guided-learning-v1/medir.mjs frontend/dist depois
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { practiceExamById } from "../../../frontend/practice-content.js";
import { finishPractice, freshPractice, practiceKey, startPractice } from "../../../frontend/practice.js";
import { token } from "../../../tests/fixtures/learning-browser.mjs";

const [dist, phase] = process.argv.slice(2);
assert.ok(dist && ["antes", "depois"].includes(phase), "Informe a pasta do build e a fase (antes ou depois).");
const root = path.resolve(dist);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const origin = "http://127.0.0.1", prefix = "/releases/jornada/";
const learner = { userId: "aluna-sintetica", email: "estudante@example.test", roles: ["student"] };
const now = Date.parse("2026-12-29T15:00:00Z");
const exam = practiceExamById("clf-c02-easy-01-v1");

function seed(profile) {
  if (profile === "iniciante") return {};
  const model = freshPractice(exam.id);
  if (profile === "dificuldade" || profile === "exame") {
    const question = exam.questions.find(({ id }) => id === 12);
    const when = now - 30 * 3_600_000;
    assert.ok(startPractice(model, { mode: "study", questionIds: [12] }, when - 60_000));
    model.current.answers[12] = [question.options.find(({ id }) => !question.correct.includes(id)).id];
    finishPractice(model, when);
  }
  if (profile === "retomada" || profile === "exame") {
    assert.ok(startPractice(model, { mode: profile === "exame" ? "exam" : "study" }, now - 60_000, () => .5));
    model.current.index = 6;
  }
  return { [practiceKey(learner.email, exam.id)]: model };
}

// Todo o tráfego termina no Playwright. Somente os arquivos locais e as respostas sintéticas são servidos.
async function serve(route) {
  const url = new URL(route.request().url());
  if (url.origin !== origin || route.request().method() !== "GET") return route.abort();
  if (url.pathname === prefix + "config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
  if (url.pathname === "/api/me") return route.fulfill({ json: learner });
  if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
  const file = path.resolve(root, url.pathname.slice(prefix.length) || "index.html");
  if (!url.pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return route.abort();
  return route.fulfill({ path: file });
}

const shots = new Set(["iniciante-390-100-claro", "dificuldade-390-100-escuro", "retomada-390-100-claro",
  "exame-390-100-escuro", "dificuldade-1440-100-claro", "iniciante-320-200-escuro"]);
const browser = await chromium.launch();
async function followAction(page, plan, profile, touch, name) {
  const action = plan.locator("#study-journey-next-action");
  await page.getByRole("heading", { level: 1, name: "Minha jornada de estudos" }).focus();
  await page.keyboard.press("Tab");
  assert.ok(await action.evaluate((a) => document.activeElement === a && a.matches(":focus-visible") &&
    getComputedStyle(a).outlineStyle !== "none"), name);
  if (touch) await action.tap();
  else await page.keyboard.press("Enter");
  if (profile === "iniciante" || profile === "dificuldade") {
    const title = profile === "iniciante" ? /computação em nuvem/i : /Responsabilidade compartilhada/;
    await page.getByRole("heading", { level: 1, name: title }).waitFor();
    const back = page.getByRole("button", { name: "Voltar à Jornada", exact: true });
    if (touch) await back.tap();
    else await back.press("Enter");
    await action.waitFor();
    await page.waitForFunction(() => {
      const target = document.activeElement;
      const { top, bottom } = target.getBoundingClientRect();
      return target.id === "study-journey-next-action" && top >= 0 && bottom <= innerHeight;
    });
  } else {
    await page.getByRole("heading", { level: 1, name: "Questão 7 de 65", exact: true }).waitFor();
    if (profile === "exame") assert.equal(await page.locator("#practice-check-answer").count(), 0, name);
  }
}

async function measure(profile, width, height, size, colorScheme) {
  const context = await browser.newContext({ locale: "pt-BR", timezoneId: "America/Sao_Paulo", colorScheme,
    viewport: { width, height }, hasTouch: width <= 768, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.setFixedTime(now);
  if (size === 200) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Page.enable");
    await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
  }
  await page.addInitScript(({ records, accessToken }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken, expires: Date.now() + 86_400_000 }));
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
  }, { records: seed(profile), accessToken: token(learner.userId) });
  await page.route("**/*", serve);
  await page.goto(origin + prefix + "?jornada=clf-c02", { waitUntil: "networkidle" });
  const plan = page.getByRole("region", { name: "O que estudar hoje" });
  await plan.locator("#study-journey-next-action").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const result = await plan.evaluate((region) => {
    const root = document.documentElement;
    const nav = document.querySelector(".sidebar nav");
    const limit = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const action = region.querySelector("#study-journey-next-action");
    const box = action.getBoundingClientRect();
    const visible = (selector) => [...region.querySelectorAll(selector)].filter((node) => node.checkVisibility()).length;
    const preceding = [...region.closest(".study-journey").querySelectorAll("a[href]")].filter((link) =>
      link.checkVisibility() && (action.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_PRECEDING)).length;
    return {
      theme: root.dataset.theme, font: getComputedStyle(root).fontSize, state: region.dataset.studyJourneyQueue,
      y: Math.round(box.top + scrollY), scroll: Math.max(0, Math.ceil(box.bottom + scrollY - limit)),
      primary: visible(".button.primary"), other: visible("a:not(.primary)"), preceding,
      overflow: Math.max(0, root.scrollWidth - innerWidth),
    };
  });
  const theme = colorScheme === "light" ? "claro" : "escuro";
  const name = [profile, width, size, theme].join("-");
  assert.equal(result.font, size === 200 ? "32px" : "16px", name);
  assert.equal(result.theme, colorScheme, name);
  assert.equal(result.state, profile === "exame" ? "exam" : "ready", name);
  assert.equal(result.primary, 1, name);
  assert.equal(result.overflow, 0, name);
  if (phase === "depois") assert.equal(result.preceding, 0, name);
  if (shots.has(name)) {
    // Somente após medir, aumente a altura para capturar a região sem a barra inferior sobreposta.
    await page.setViewportSize({ width, height: 4000 });
    await plan.screenshot({ path: path.join(import.meta.dirname, phase + "-" + name + ".png") });
    await page.setViewportSize({ width, height });
  }
  if (phase === "depois") await followAction(page, plan, profile, width <= 768, name);
  await context.close();
  assert.deepEqual(errors, [], name);
  return [profile, width, height, size, theme, result.y, result.scroll, result.primary, result.other, result.overflow, result.preceding];
}

const rows = [["perfil", "largura", "altura", "texto_pct", "tema", "y_px", "rolagem_px", "primarias", "outros_links",
  "excesso_horizontal_px", "links_antes_da_acao"]];
try {
  for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1440, 900]]) {
    for (const size of [100, 200]) for (const scheme of ["light", "dark"]) {
      rows.push(...await Promise.all(["iniciante", "dificuldade", "retomada", "exame"].map((profile) =>
        measure(profile, width, height, size, scheme))));
    }
  }
} finally {
  await browser.close();
}
await writeFile(path.join(import.meta.dirname, phase + ".json"), "[\n  " + rows.map((row) => JSON.stringify(row)).join(",\n  ") + "\n]\n");
console.table(rows.filter(([, width, , size, theme]) => width === 390 && size === 100 && theme === "claro"));
