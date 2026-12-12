// Navegador (#165, worker D): app real, API sintética por identidade. Cada uma das oito identidades abre a
// Jornada com o próprio token e vê só a própria trilha; nada do plano vai a storage; um GET por montagem.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { createPrescriptionStore, identities, identityByToken, tokenFor } from "./fixtures/recovery-prescription-identities.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("frontend/dist");
const prefix = "/releases/prescricao-teste/";
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
  const file = path.resolve(root, pathname.slice(prefix.length) || "index.html");
  if (!file.startsWith(root + path.sep)) return response.writeHead(403).end();
  try { response.writeHead(200, { "Content-Type": mime[path.extname(file)] ?? "application/octet-stream" }).end(await readFile(file)); }
  catch { response.writeHead(404).end(); }
});

let browser, origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

// `reply` decide a resposta do GET de prescrição; por padrão, o repositório sintético por token.
async function open(t, identity, { store = createPrescriptionStore(), reply, attempts } = {}) {
  const context = await browser.newContext({ locale: "pt-BR", viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [], outside = [], reads = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => { await context.close(); assert.deepEqual(errors, []); assert.deepEqual(outside, []); });
  await page.addInitScript((token) => {
    if (!localStorage.getItem("avanca.session")) localStorage.setItem("avanca.session", JSON.stringify({ accessToken: token, expires: Date.now() + 86_400_000 }));
  }, tokenFor(identity));
  await context.route("**/*", async (intercept) => {
    const request = intercept.request();
    const target = new URL(request.url());
    if (target.origin !== origin) { outside.push(target.href); return intercept.abort(); }
    if (target.pathname === `${prefix}config.json`) return intercept.fulfill({ json: { apiUrl: `${origin}/api`, learningSync: true } });
    if (target.pathname.startsWith("/api/")) {
      const who = identityByToken((request.headers().authorization ?? "").replace(/^Bearer\s+/i, ""));
      if (!who) return intercept.fulfill({ status: 401, json: { error: "unauthorized" } });
      if (target.pathname === "/api/me") return intercept.fulfill({ json: { userId: who.sub, email: who.email, roles: who.roles } });
      if (target.pathname === "/api/cohorts") return intercept.fulfill({ json: { cohorts: [] } });
      if (target.pathname === "/api/learning/clf-c02/progress" && target.searchParams.get("kind") === "prescription") {
        reads.push(who.sub);
        if (reply) return intercept.fulfill(await reply(who));
        const { status, body } = store.read(who.sub, { kind: "prescription", id: target.searchParams.get("id") });
        return intercept.fulfill({ status, json: body });
      }
      if (target.pathname === "/api/learning/clf-c02/progress" && request.method() === "GET") {
        if (attempts && target.searchParams.get("kind") === "attempt") return intercept.fulfill(await attempts());
        return intercept.fulfill({ json: { items: [], nextCursor: null, serverTime: Date.now() } });
      }
      return intercept.fulfill({ status: 404, json: { error: "not_found" } });
    }
    return intercept.continue();
  });
  return { page, reads };
}

const journey = () => `${origin}${prefix}?jornada=clf-c02`;
const until = async (check) => { for (let i = 0; i < 100 && !check(); i += 1) await new Promise((resolve) => setTimeout(resolve, 50)); assert.ok(check(), "condição não atingida"); };
const topics = (page) => page.locator(".recovery-topic h4").allTextContents();

test("oito identidades abrem a Jornada com a própria trilha, sem nada em storage", async (t) => {
  const seen = new Map();
  for (const identity of identities) {
    const { page, reads } = await open(t, identity);
    await page.goto(journey());
    await page.locator(".recovery-topic").first().waitFor();
    seen.set(identity.sub, (await topics(page)).join(">"));
    assert.deepEqual(reads, [identity.sub], `${identity.sub}: um GET por montagem`);
    const stored = await page.evaluate(() => JSON.stringify([...Object.entries(localStorage), ...Object.entries(sessionStorage)]));
    assert.ok(!stored.includes(identity.plan.planId), `${identity.sub}: plano fora do storage`);
  }
  assert.equal(new Set(seen.values()).size, 8, "oito trilhas distintas");
});

test("sem plano (404) a Jornada segue sem o cartão e sem erro", async (t) => {
  const { page, reads } = await open(t, identities[0], { reply: () => ({ status: 404, json: { error: "not_found" } }) });
  await page.goto(journey());
  await page.locator(".study-journey").waitFor();
  await until(() => reads.length === 1);
  await page.waitForTimeout(300);
  assert.equal(await page.locator(".recovery-topic").count(), 0);
});

test("falha 500 vira estado discreto sem trilha", async (t) => {
  const { page, reads } = await open(t, identities[1], { reply: () => ({ status: 500, json: { error: "internal" } }) });
  await page.goto(journey());
  await page.locator(".study-journey").waitFor();
  await until(() => reads.length >= 1);
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".recovery-topic").count(), 0);
  assert.equal(reads.length, 1, "sem retry em laço");
});

const gate = () => { let open; const promise = new Promise((resolve) => { open = resolve; }); return { promise, open }; };
const empty = () => ({ json: { items: [], nextCursor: null, serverTime: Date.now() } });
const steps = (page) => page.locator("[data-recovery-step]").count();
const notice = (page) => page.getByText("A trilha de recuperação está indisponível agora", { exact: false }).count();

test("revogação como o handler faz (200, topics vazio): nada na tela e sem erro; reatribuição volta a trilha", async (t) => {
  const store = createPrescriptionStore();
  store.revoke(identities[0].sub);
  const first = await open(t, identities[0], { store });
  await first.page.goto(journey());
  await until(() => first.reads.length === 1);
  await first.page.waitForTimeout(400);
  assert.deepEqual([await steps(first.page), await notice(first.page)], [0, 0]);
  store.assign(identities[0].sub, identities[1].plan);
  const second = await open(t, identities[0], { store });
  await second.page.goto(journey());
  await second.page.locator(".recovery-topic").first().waitFor();
});

test("nenhum passo antes do histórico de tentativas: lento libera depois; falha segue sem recomendações e sem erro", async (t) => {
  const hold = gate();
  const slow = await open(t, identities[2], { attempts: async () => { await hold.promise; return empty(); } });
  await slow.page.goto(journey());
  await slow.page.locator(".study-journey").waitFor();
  await slow.page.waitForTimeout(700);
  assert.equal(await steps(slow.page), 0, "tentativas pendentes");
  assert.equal(slow.reads.length, 0, "sem leitura antes do histórico");
  hold.open();
  await slow.page.locator(".recovery-topic").first().waitFor();

  const failing = await open(t, identities[3], { attempts: () => ({ status: 500, json: { error: "internal" } }) });
  await failing.page.goto(journey());
  await failing.page.locator(".study-journey").waitFor();
  await failing.page.waitForTimeout(900);
  assert.deepEqual([await steps(failing.page), await notice(failing.page)], [0, 0]);
});

test("a linha de erro anuncia e o redesenho da página não a recria", async (t) => {
  const { page } = await open(t, identities[4], { reply: () => ({ status: 500, json: { error: "internal" } }) });
  await page.goto(journey());
  const line = page.locator("[data-recovery-error]");
  await line.waitFor();
  assert.equal(await line.getAttribute("role"), "status");
  await line.evaluate((node) => { node.dataset.probe = "mesmo-no"; });
  // O filtro fica em bloco recolhido: dispara a mudança direto para forçar o redesenho completo da Jornada.
  await page.locator('select[data-study-filter="mode"]').evaluate((select) => { select.value = "study"; select.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.waitForTimeout(300);
  assert.equal(await page.locator("[data-recovery-error]").count(), 1);
  assert.equal(await page.locator("[data-recovery-error]").getAttribute("data-probe"), "mesmo-no");
});
