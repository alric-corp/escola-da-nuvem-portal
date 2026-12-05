import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { after, test } from "node:test";
import { chromium } from "playwright";

const root = resolve("frontend/dist");
const mime = { ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".html": "text/html" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
  if (!file.startsWith(root + sep)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = "http://127.0.0.1:" + server.address().port;
const config = { apiUrl: origin + "/api", authDomain: origin, userPoolClientId: "client", redirectUri: origin + "/", scopes: ["openid"] };
const browser = await chromium.launch();
after(async () => {
  await browser.close();
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
});

const login = (page) => page.getByRole("button", { name: "Entrar no meu portal" });
const authorized = (page) => page.getByRole("heading", { name: "Ainda não encontramos notas para esta conta" });
const retry = (page) => page.locator('[data-action="retry-boot"]');
const savedSession = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("avanca.session")));
const jwt = (claims) => "fixture." + Buffer.from(JSON.stringify(claims)).toString("base64url") + ".fixture";

async function tabs(t, { session, configResponse = (route) => route.fulfill({ json: config }), me }) {
  const context = await browser.newContext();
  t.after(() => context.close());
  await context.route(origin + "/config.json", configResponse);
  await context.route(origin + "/api/cohorts", (route) => route.fulfill({ json: { cohorts: [] } }));
  await context.route(origin + "/api/me", me ?? ((route) => route.fulfill({
    json: { email: "aluna@example.test", roles: ["student"], userId: "aluna" },
  })));
  const first = await context.newPage();
  if (session) {
    await context.route(origin + "/seed", (route) => route.fulfill({ body: "seed", contentType: "text/html" }));
    await first.goto(origin + "/seed");
    await first.evaluate((saved) => localStorage.setItem("avanca.session", JSON.stringify(saved)), session);
  }
  return { context, first };
}

test("duas abas retomam com uma renovação; após suspensão, o token é renovado antes da consulta", { timeout: 20_000 }, async (t) => {
  let rejected = 0, refreshes = 0, release;
  const bothRejected = new Promise((done) => { release = done; });
  const { context, first } = await tabs(t, {
    session: { accessToken: "velho", refreshToken: "refresh", expires: Date.now() + 900_000 },
    me: (route) => {
      if (route.request().headers().authorization === "Bearer velho") {
        if (++rejected === 2) release();
        return route.fulfill({ status: 401, json: { message: "Unauthorized" } });
      }
      return route.fulfill({ json: { email: "aluna@example.test", roles: ["student"], userId: "aluna" } });
    },
  });
  await context.route(origin + "/oauth2/token", async (route) => {
    refreshes++;
    assert.equal(new URLSearchParams(route.request().postData()).get("grant_type"), "refresh_token");
    await bothRejected;
    await route.fulfill({ json: { access_token: "novo-" + refreshes, expires_in: 900 } });
  });
  const second = await context.newPage();
  await first.clock.install({ time: Date.now() });
  await Promise.all([first.goto(origin), second.goto(origin)]);
  await Promise.all([authorized(first).waitFor({ timeout: 6000 }), authorized(second).waitFor({ timeout: 6000 })]);
  assert.equal(rejected, 2);
  assert.equal(refreshes, 1);
  assert.equal((await savedSession(second)).accessToken, "novo-1");

  await first.clock.fastForward(16 * 60_000);
  await retry(first).click();
  await first.waitForFunction(() => JSON.parse(localStorage.getItem("avanca.session"))?.accessToken === "novo-2");
  await authorized(first).waitFor();
  assert.equal(refreshes, 2);
  assert.equal(rejected, 2);
});

test("configuração indisponível no boot preserva a sessão e permite retomar pelo botão de nova tentativa", { timeout: 15_000 }, async (t) => {
  let loads = 0;
  const saved = { accessToken: "acesso", refreshToken: "refresh", expires: Date.now() + 900_000 };
  const { first } = await tabs(t, {
    session: saved,
    configResponse: (route) => ++loads === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: config }),
  });
  await first.goto(origin);
  await first.getByText("Não foi possível carregar a configuração do portal.", { exact: true }).waitFor({ timeout: 5000 });
  assert.deepEqual(await savedSession(first), saved);
  await retry(first).click();
  await authorized(first).waitFor();
  assert.equal(loads, 2);
  assert.equal((await savedSession(first)).refreshToken, saved.refreshToken);
});

test("dois logins em abas independentes preservam state, nonce e PKCE de cada retorno", { timeout: 20_000 }, async (t) => {
  const { context, first } = await tabs(t, {});
  const second = await context.newPage();
  await context.route(origin + "/oauth2/authorize?**", (route) => route.fulfill({ status: 204 }));
  await Promise.all([first.goto(origin), second.goto(origin)]);
  async function authorize(page) {
    const result = page.waitForRequest((req) => new URL(req.url()).pathname === "/oauth2/authorize");
    await login(page).click();
    return new URL((await result).url()).searchParams;
  }
  const firstFlow = await authorize(first), secondFlow = await authorize(second);
  assert.notEqual(firstFlow.get("state"), secondFlow.get("state"));
  const flows = { first: firstFlow, second: secondFlow };
  const exchanged = [];
  await context.route(origin + "/oauth2/token", (route) => {
    const body = new URLSearchParams(route.request().postData());
    const code = body.get("code"), flow = flows[code];
    const challenge = createHash("sha256").update(body.get("code_verifier")).digest("base64url");
    assert.equal(challenge, flow.get("code_challenge"));
    assert.equal(flow.get("code_challenge_method"), "S256");
    assert.equal(body.get("grant_type"), "authorization_code");
    exchanged.push(code);
    return route.fulfill({ json: { access_token: "acesso-" + code, expires_in: 900, refresh_token: "refresh-" + code,
      id_token: jwt({ aud: "client", nonce: flow.get("nonce") }) } });
  });
  for (const [page, code, flow] of [[first, "first", firstFlow], [second, "second", secondFlow]]) {
    await page.goto(origin + "/?" + new URLSearchParams({ code, state: flow.get("state") }));
    await authorized(page).waitFor({ timeout: 6000 });
  }
  assert.deepEqual(exchanged, ["first", "second"]);
});
