// Captura e medição do guia no shell real do portal (build + API fictícia, sem AWS nem dados reais).
// Uso, na raiz do repositório: DIST=frontend/dist OUT=<pasta> LABEL=depois node docs/evidence/cert-guide-v2-168/medir.mjs
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const dist = path.resolve(process.env.DIST ?? "frontend/dist");
const out = path.resolve(process.env.OUT ?? "test-results/cert-guide-v2");
const label = process.env.LABEL ?? "depois";
const release = "/releases/medicao/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

// Dúvida → seção que a responde em cada versão ("antes" é a main 2c4e1b61, sem atalhos de dúvidas).
const doubts = [
  ["Voucher", "scheduling-agendamento", "scheduling-voucher"],
  ["Como agendar", "scheduling-agendamento", "scheduling-agendamento"],
  ["Data e horário", "scheduling-agendamento", "scheduling-data-e-horario"],
  ["Documentos", "scheduling-documentacao-e-idiomas", "scheduling-documentacao-e-idiomas"],
  ["Requisitos da prova online", "scheduling-preparo-onvue", "scheduling-preparo-onvue"],
  ["Check-in", "scheduling-check-in-onvue", "scheduling-check-in-onvue"],
  ["Remarcar ou cancelar", "policies-cancelamento-e-reagendamento", "policies-cancelamento-e-reagendamento"],
  ["Resultado", "policies-resultado", "policies-resultado"],
  ["Passei: e agora?", "policies-resultado-aprovado", "policies-resultado-aprovado"],
  ["Não passei: e agora?", "policies-resultado-nao-aprovado", "policies-resultado-nao-aprovado"],
];

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (!pathname.startsWith(release)) return res.writeHead(404).end();
  const file = path.resolve(dist, pathname.slice(release.length) || "index.html");
  try { res.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
await mkdir(out, { recursive: true });

async function open({ width = 1440, height = 900, text = 1, scheme = "light", role = "student" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, locale: "pt-BR", reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (text !== 1) {
    const session = await context.newCDPSession(page);
    await session.send("Page.enable");
    await session.send("Page.setFontSizes", { fontSizes: { standard: 16 * text, fixed: 13 * text } });
  }
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === `${release}config.json`) return route.fulfill({ json: { apiUrl: `${origin}/api` } });
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/me") return route.fulfill({ json: { userId: "medicao", email: "estudante@example.test", roles: [role] } });
    if (url.pathname === "/api/cohorts") return route.fulfill({ json: { cohorts: [] } });
    return route.fulfill({ status: 404, json: {} });
  });
  await page.addInitScript(() => localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "medicao", expires: Date.now() + 86_400_000 })));
  await page.goto(`${origin}${release}?${new URLSearchParams({ simulados: "clf-c02/guia-da-certificacao" })}`);
  await page.locator(".cert-guide").waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, context, errors };
}

const shot = (page, name, options = {}) => page.screenshot({ path: path.join(out, `${label}-${name}.jpg`), type: "jpeg", quality: 70, animations: "disabled", ...options });
const openAll = (page) => page.locator(".cert-guide details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
const results = { label, profiles: [] };

// A base tem oito perfis. Os de 768 px e os de instrutor foram acrescentados na medição do candidato.
const profiles = [
  { name: "1440-claro", width: 1440, height: 900 },
  { name: "1440-escuro", width: 1440, height: 900, scheme: "dark" },
  { name: "390-claro", width: 390, height: 844 },
  { name: "390-escuro", width: 390, height: 844, scheme: "dark" },
  { name: "320-claro", width: 320, height: 700 },
  { name: "320-claro-200", width: 320, height: 700, text: 2 },
  { name: "320-escuro-200", width: 320, height: 700, text: 2, scheme: "dark" },
  { name: "1440-claro-200", width: 1440, height: 900, text: 2 },
];
if (label !== "antes") profiles.push(
  { name: "768-claro", width: 768, height: 1024 },
  { name: "768-escuro-200", width: 768, height: 1024, text: 2, scheme: "dark" },
  { name: "1440-claro-instrutor", width: 1440, height: 900, role: "instructor" },
  { name: "390-claro-instrutor", width: 390, height: 844, role: "instructor" },
);
for (const profile of profiles) {
  const { page, context, errors } = await open(profile);
  const initial = await page.evaluate(({ doubts, label }) => {
    const guide = document.querySelector(".cert-guide");
    const top = guide.getBoundingClientRect().top;
    const closed = (section) => {
      let count = 0;
      const own = section.querySelector(":scope > details");
      if (own && !own.open) count += 1;
      for (let node = section.parentElement?.closest("details"); node; node = node.parentElement?.closest("details")) if (!node.open) count += 1;
      return count;
    };
    return {
      ...(label === "antes" ? {} : {
        stages: document.querySelectorAll(".cert-guide-stage").length,
        shortcuts: document.querySelectorAll("[data-guide-answer]").length,
      }),
      guideHeight: Math.round(guide.getBoundingClientRect().height),
      doubts: doubts.map(([doubt, before, after]) => {
        const id = `guia-${label === "antes" ? before : after}`;
        const section = document.getElementById(id);
        const shortcut = document.querySelector(`[data-guide-answer="${(after).replace("-", "/")}"]`);
        return { doubt, section: id, closedDisclosures: closed(section), shortcutTop: shortcut ? Math.round(shortcut.getBoundingClientRect().top - top) : null };
      }),
    };
  }, { doubts, label });
  await openAll(page);
  const opened = await page.evaluate((label) => {
    const visible = (el) => el.checkVisibility() && el.getBoundingClientRect().height > 0;
    const summaries = [...document.querySelectorAll(".cert-guide-section > details > summary")];
    const targets = [...document.querySelectorAll(".cert-guide summary, .cert-guide-link a, .cert-guide-link button, .cert-guide-answers a, .cert-guide-trail a, .cert-guide-checklist label")].filter(visible);
    // Contraste WCAG do texto da ação principal sobre o fundo dela.
    const luminance = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => v / 255)
      .map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrasts = [...document.querySelectorAll("[data-primary] > a, [data-primary] > button")].filter(visible).map((el) => {
      const style = getComputedStyle(el);
      const [light, dark] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
      return (light + 0.05) / (dark + 0.05);
    });
    return {
      ...(label === "antes" ? {} : {
        primaryActions: contrasts.length,
        primaryContrast: contrasts.length ? Math.round(Math.min(...contrasts) * 100) / 100 : null,
      }),
      fontSize: getComputedStyle(document.documentElement).fontSize,
      guideHeightAllOpen: Math.round(document.querySelector(".cert-guide").getBoundingClientRect().height),
      overflow: document.documentElement.scrollWidth - innerWidth,
      sectionSummaries: summaries.length,
      sectionSummariesWithIndicator: summaries.filter((el) => getComputedStyle(el).display === "list-item" || !["none", "normal"].includes(getComputedStyle(el, "::after").content)).length,
      smallestTarget: Math.round(Math.min(...targets.map((el) => el.getBoundingClientRect().height))),
      maxPrimaryPerSection: Math.max(...[...document.querySelectorAll(".cert-guide-section")].map((el) => el.querySelectorAll("[data-primary]").length)),
      storageKeys: Object.keys(localStorage).concat(Object.keys(sessionStorage)).sort(),
    };
  }, label);
  results.profiles.push({ ...profile, ...initial, ...opened, pageErrors: errors });
  await context.close();
}

// Percurso por Tab: todo controle do guia recebe foco com contorno visível e sem ficar atrás da barra fixa. Enter abre uma
// seção recolhida e Espaço marca um item do checklist.
// Só o candidato tem a seção de voucher e medições de teclado.
const keyboard = [];
const keyboardProfiles = label === "antes" ? [] : profiles.filter(({ name }) => ["1440-claro", "390-claro", "320-escuro-200"].includes(name));
for (const { name, ...options } of keyboardProfiles) {
  const { page, context } = await open(options);
  await openAll(page);
  const total = await page.evaluate(() => [...document.querySelectorAll(".cert-guide :is(summary, a[href], button, input)")]
    .filter((el) => el.checkVisibility() && !el.disabled).length);
  await page.locator(".cert-guide").evaluate((el) => { el.tabIndex = -1; el.focus(); });
  const seen = { focused: 0, withoutOutline: [], covered: [] };
  for (let step = 0; step < total + 40; step += 1) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el?.closest(".cert-guide")) return null;
      const style = getComputedStyle(el);
      const box = [...el.getClientRects()][0];
      const hit = document.elementFromPoint(box.left + Math.min(box.width / 2, 8), box.top + box.height / 2);
      return { name: `${el.tagName} ${(el.textContent || el.value).trim().slice(0, 30)}`, outline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
        covered: !(hit && (el === hit || el.contains(hit) || el.closest("label")?.contains(hit))) };
    });
    if (!state) break;
    seen.focused += 1;
    if (!state.outline) seen.withoutOutline.push(state.name);
    if (state.covered) seen.covered.push(state.name);
  }
  // Teclado nos controles de revelação e no checklist.
  const summary = page.locator("#guia-scheduling-voucher > details > summary");
  await summary.evaluate((el) => { el.parentElement.open = false; el.focus(); });
  await page.keyboard.press("Enter");
  const enterOpens = await summary.evaluate((el) => el.parentElement.open);
  const box = page.locator(".cert-guide-checklist input").first();
  await box.focus();
  await page.keyboard.press("Space");
  keyboard.push({ name, controls: total, ...seen, enterOpens, spaceChecks: await box.isChecked(),
    checklistCount: await page.locator(".cert-guide-checklist-count").innerText() });
  await context.close();
}
if (keyboard.length) results.keyboard = keyboard;

// Capturas do estado inicial em páginas próprias: a de página inteira zera o tamanho de fonte emulado pelo navegador.
for (const [name, options, fullPage] of [
  ["1440-claro", { width: 1440, height: 900 }, false],
  ["390-claro", { width: 390, height: 844 }, false],
  ["390-claro-pagina", { width: 390, height: 844 }, true],
  ["390-escuro", { width: 390, height: 844, scheme: "dark" }, false],
  ["320-escuro-200", { width: 320, height: 700, text: 2, scheme: "dark" }, false],
]) {
  const { page, context } = await open(options);
  await shot(page, `${name}-inicial`, { fullPage });
  await context.close();
}

// Recortes com o conteúdo aberto para revisão visual.
for (const [name, options, ids] of [
  ["390-claro", { width: 390, height: 844 }, label === "antes" ? ["guia-scheduling-agendamento", "guia-scheduling-preparo-onvue"] : ["guia-scheduling-data-e-horario", "guia-scheduling-documentacao-e-idiomas"]],
  ["1440-escuro", { width: 1440, height: 900, scheme: "dark" }, label === "antes" ? ["guia-scheduling-modalidades", "guia-exam-pontuacao"] : ["guia-scheduling-modalidades", "guia-exam-pontuacao"]],
  ["1440-claro", { width: 1440, height: 900 }, label === "antes" ? ["guia-scheduling-agendamento"] : ["guia-scheduling-agendamento", "guia-scheduling-check-in-onvue"]],
]) {
  const { page, context } = await open(options);
  await openAll(page);
  for (const id of ids) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await shot(page, `${name}-${id.replace("guia-", "")}`);
  }
  await context.close();
}

await browser.close();
await new Promise((resolve) => server.close(resolve));
await writeFile(path.join(out, `medicoes-${label}.json`), `${JSON.stringify(results, null, 2)}\n`);
for (const profile of results.profiles) {
  console.log(label, profile.name, "fonte", profile.fontSize, "altura", profile.guideHeight, "→", profile.guideHeightAllOpen, "overflow", profile.overflow, "ind", `${profile.sectionSummariesWithIndicator}/${profile.sectionSummaries}`, "alvo", profile.smallestTarget, "prim", profile.maxPrimaryPerSection, "contraste", profile.primaryContrast ?? "-", "erros", profile.pageErrors.length, "etapas", profile.stages ?? "-", "atalhos", profile.shortcuts ?? "-", profile.storageKeys.join(","));
}
for (const entry of keyboard) console.log(label, "teclado", JSON.stringify({ ...entry, withoutOutline: entry.withoutOutline.slice(0, 5), covered: entry.covered.slice(0, 5) }));
console.log(label, "390 dúvidas:", results.profiles.find(({ name }) => name === "390-claro").doubts.map((d) => `${d.doubt}=${d.closedDisclosures}/${d.shortcutTop ?? "-"}`).join(" | "));
