// node docs/evidence/onboarding-n29/medir.mjs antes|depois dist pasta-de-saída
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { freshPractice, practiceKey, startPractice } from "../../../frontend/practice.js";

const [label, dist, out] = process.argv.slice(2);
assert.ok(["antes", "depois"].includes(label) && dist && out);
await mkdir(out, { recursive: true });
const root = path.resolve(dist), origin = "http://127.0.0.1";
const browser = await chromium.launch();
const results = [];
const captures = new Set([
  "sem-320-100-claro", "sem-320-200-claro", "sem-390-100-escuro", "sem-1440-100-claro",
  "longo-320-100-claro", "longo-320-200-escuro", "tab-320-200-escuro", "academico-320-200-claro", "academico-390-200-escuro",
  "sem-1440-200-escuro", "erro-320-200-claro", "erro-390-100-escuro", "erro-1440-200-claro",
  "turma-320-100-claro", "consulta-320-200-escuro", "carregando-390-200-claro", "retomar-390-100-claro",
]);

async function measure(page, profile, selector, suffix) {
  if (selector) await page.locator(selector).waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const values = await page.evaluate(selector => {
    const nav = document.querySelector(".sidebar nav"), title = document.querySelector("main h1");
    const limit = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    const result = { largura: document.documentElement.scrollWidth, limite: Math.round(limit), rolagem: scrollY };
    if (!selector) return result;
    const action = document.querySelector(selector);
    const { top, bottom, left, right, width, height } = action.getBoundingClientRect();
    const visible = [[left + 6, top + 6], [right - 6, top + 6], [left + 6, bottom - 6], [right - 6, bottom - 6],
      [left + width / 2, top + height / 2]]
      .every(([x, y]) => action.contains(document.elementFromPoint(x, y)));
    Object.assign(result, { topo: Math.round(top), fim: Math.round(bottom), visivel: visible && top >= 0 && bottom <= limit,
      rolar: Math.ceil(Math.max(0, bottom - limit)) });
    const academic = document.querySelector("#onboarding-academic-title");
    if (academic) {
      const range = document.createRange();
      range.setStart(academic.firstChild, 0);
      range.setEnd(academic.firstChild, "Acompanhamento".length);
      result.linhasPalavra = range.getClientRects().length;
      result.corteNome = title.scrollHeight > title.clientHeight + 1;
    }
    result.seletor = !!document.querySelector("#cohort")?.getClientRects().length;
    return result;
  }, selector);
  results.push({ perfil: profile, tela: suffix, ...values });
  const capture = async name => {
    if (captures.has(name + "-" + suffix))
      await page.screenshot({ path: path.join(out, [label, name, suffix].join("-") + ".png") });
  };
  await capture(profile);
  if (profile === "sem" && captures.has("academico-" + suffix)) {
    await page.locator("#onboarding-academic-title").evaluate(node => node.scrollIntoView({ block: "center" }));
    await capture("academico");
  }
}

async function run(width, height, zoom, theme) {
  const suffix = [width, zoom * 100, theme === "dark" ? "escuro" : "claro"].join("-");
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: theme, locale: "pt-BR",
    reducedMotion: "reduce", hasTouch: width < 760 });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } });
  const code = "BRSA0267", email = "ana@example.test";
  const model = freshPractice("clf-c02-easy-01-v1");
  assert.notEqual(startPractice(model, { mode: "exam", questionIds: [1] }, Date.now() - 60000, () => .5), false);
  await page.addInitScript(({ key, model }) => {
    localStorage.setItem("avanca.session", JSON.stringify({ accessToken: "teste", expires: Date.now() + 86400000 }));
    localStorage.removeItem("avanca.context");
    if (location.search === "?retorno") localStorage.setItem(key, JSON.stringify(model));
  }, { key: practiceKey(email, model.bank), model });
  const query = Promise.withResolvers(), report = Promise.withResolvers();
  let profile;
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    assert.equal(url.origin, origin);
    const file = url.pathname;
    if (file === "/config.json") return route.fulfill({ json: { apiUrl: origin + "/api" } });
    if (file === "/api/me") return route.fulfill({ json: { userId: "teste", roles: ["student"],
      email: profile === "longo" ? "a".repeat(64) + "@example.test" : profile === "medio" ? "a".repeat(38) + "@example.test" : email } });
    if (file === "/api/cohorts") {
      if (profile === "erro") return route.abort("failed");
      if (profile === "consulta") await query.promise;
      return route.fulfill({ json: { cohorts: profile === "consulta" ? [{ code, canTeach: false }] : [] } });
    }
    if (file === "/api/cohorts/" + code + "/report") {
      await report.promise;
      return route.fulfill({ json: { student: { id: "1", name: "Ana Teste", email, status: "ok",
        completed: 0, pending: 0, activities: [] }, students: [], history: [], updatedAt: "2026-12-01T12:00:00Z" } });
    }
    if (file.startsWith("/api/")) return route.fulfill({ status: 404, json: {} });
    const asset = path.resolve(root, file.slice(1) || "index.html");
    assert.ok(asset.startsWith(root + path.sep));
    return route.fulfill({ path: asset });
  });
  try {
    for (profile of ["sem", "medio", "longo", "erro", "consulta", "retorno"]) {
      const request = profile === "consulta" && page.waitForRequest("**/api/cohorts");
      await page.goto(origin + "/?" + profile);
      if (request) {
        await request;
        await measure(page, profile, null, suffix);
        query.resolve();
        await page.locator(".student-home [role=status]").waitFor();
        await measure(page, "carregando", null, suffix);
        report.resolve();
        await measure(page, "turma", ".student-summary .primary", suffix);
      } else if (profile === "erro") {
        await measure(page, profile, "main [role=alert] [data-action=retry-boot]", suffix);
      } else {
        await measure(page, profile, ".study-onboarding-actions .primary", suffix);
        if (profile === "longo") {
          await page.keyboard.press("Tab");
          assert.ok(await page.locator(".study-onboarding-actions .primary").evaluate(button => button === document.activeElement));
          await measure(page, "tab", ".study-onboarding-actions .primary", suffix);
        }
        if (profile === "retorno") {
          await page.locator(".study-onboarding-actions .primary").click();
          const resume = page.getByRole("link", { name: "Retomar simulado", exact: true });
          await resume.waitFor();
          await measure(page, "retomar", ".study-journey-plan .button.primary", suffix);
        }
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    query.resolve();
    report.resolve();
    await page.close();
  }
}

try {
  for (const [width, height] of [[320, 720], [390, 844], [1440, 900]])
    for (const zoom of [1, 2]) for (const theme of ["light", "dark"]) await run(width, height, zoom, theme);
  await writeFile(path.join(out, label + ".json"), "[\n" + results.map(row => "  " + JSON.stringify(row)).join(",\n") + "\n]\n");
  console.log(browser.version(), results.length, "medições");
} finally {
  await browser.close();
}
