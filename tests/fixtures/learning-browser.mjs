import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { resolve, extname, sep } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const project = fileURLToPath(new URL("../..", import.meta.url));
const root = resolve(project, "frontend/dist");
const path = "/learning/clf-c02/progress";
const editorialPath = /^\/releases\/[a-f0-9]{12}-[a-f0-9]{12}\/learning-editorial\/v1\/[a-f0-9]{64}\.json$/;
const mime = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

export const learner = (subject) => ({ userId: subject, email: subject + "@example.test", roles: ["student"] });
export const token = (sub) => "fixture." +
  Buffer.from(JSON.stringify({ sub, token_use: "access", scope: "portal/access" })).toString("base64url") + ".fixture";

export async function learningFixture(t, { enabled = true, adaptive } = {}) {
  const localPython = resolve(project, ".venv/bin/python");
  const python = process.env.LEARNING_TEST_PYTHON || (existsSync(localPython) ? localPython : "python3");
  const args = ["-B", resolve(project, "tests/fixtures/learning-server.py")];
  const assets = adaptive?.assets;
  if (adaptive) {
    const directory = await mkdtemp(resolve(tmpdir(), "learning-adaptive-fixture-"));
    t.after(() => rm(directory, { force: true, recursive: true }));
    const fixturePath = resolve(directory, "adaptive.json");
    const { registry, clock, enabled: startsEnabled, generation } = adaptive;
    await writeFile(fixturePath, JSON.stringify({ registry, clock, enabled: startsEnabled, generation }), { mode: 0o600 });
    args.push("--adaptive-fixture", fixturePath);
  }
  const app = spawn(python, args, { cwd: project });
  let stderr = "";
  app.stderr.on("data", (data) => { stderr += data; });
  const lines = createInterface({ input: app.stdout });
  t.after(() => { lines.close(); app.kill(); });
  const [port] = await Promise.race([
    once(lines, "line"),
    once(app, "exit").then(() => { throw new Error("Moto fixture did not start: " + stderr); }),
  ]);
  const backend = "http://127.0.0.1:" + port;
  const audit = [];
  let origin;
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const json = (value) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(value));
    if (url.pathname === path) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      try {
        const upstream = await fetch(backend + url.pathname + url.search, {
          method: req.method, headers: { authorization: req.headers.authorization || "", "content-type": "application/json" },
          body,
        });
        return res.writeHead(upstream.status, { "content-type": "application/json" }).end(await upstream.text());
      } catch {
        // Return a gateway error once the upstream response is lost. Leaving
        // the browser connection open avoids a transparent Chromium retry.
        if (adaptive) return res.writeHead(502).end();
        return res.destroy();
      }
    }
    if (url.pathname === "/me") {
      const encoded = req.headers.authorization?.split(".")[1];
      const { sub } = JSON.parse(Buffer.from(encoded ?? "e30", "base64url").toString());
      return json(learner(sub ?? "unknown"));
    }
    if (url.pathname === "/cohorts") return json({ cohorts: [] });
    if (url.pathname === "/config.json") return json({ apiUrl: origin, learningSync: enabled });
    if (editorialPath.test(url.pathname) && assets?.has(url.pathname)) {
      return res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" })
        .end(assets.get(url.pathname));
    }
    let file;
    if (adaptive?.releases) {
      // Serve only the two fixture manifests. No fallback to dist or external endpoints.
      file = adaptive.releases.get(url.pathname);
      if (!file) return res.writeHead(404).end();
      if (url.pathname.endsWith("/config.json")) return json({ apiUrl: origin, learningSync: enabled });
    } else {
      file = resolve(root, "." + (url.pathname === "/" ? "/index.html" : url.pathname));
      if (!file.startsWith(root + sep)) return res.writeHead(403).end();
    }
    try {
      const bytes = await readFile(file);
      res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" }).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  origin = "http://127.0.0.1:" + server.address().port;
  t.after(() => { server.closeAllConnections(); server.close(); });
  const browser = await chromium.launch();
  t.after(() => browser.close());

  async function context(subject, records = {}, options = {}) {
    const browserContext = await browser.newContext({ locale: "pt-BR", ...options });
    await browserContext.addInitScript(({ subject, auth, records }) => {
      if (localStorage.getItem("learning.fixture.init")) return;
      localStorage.setItem("learning.fixture.init", "yes");
      if (subject) localStorage.setItem("avanca.session", JSON.stringify({ accessToken: auth, expires: Date.now() + 3_600_000 }));
      for (const [key, value] of Object.entries(records)) localStorage.setItem(key, JSON.stringify(value));
    }, { subject, records, auth: token(subject) });
    t.after(() => browserContext.close());
    return browserContext;
  }

  async function open(subject, suffix = "?jornada=clf-c02", records = {}, options = {}) {
    const ctx = await context(subject, records, options);
    const page = await ctx.newPage();
    page.on("pageerror", (error) => audit.push(error.message));
    await page.goto(origin + "/" + suffix);
    return { page, context: ctx };
  }

  async function api(subject, query, data) {
    const res = await fetch(backend + path + (query ? "?" + new URLSearchParams(query) : ""), {
      method: data ? "POST" : "GET",
      headers: { authorization: "Bearer " + token(subject), "content-type": "application/json" },
      body: data ? JSON.stringify(data) : undefined,
    });
    return { status: res.status, body: await res.json() };
  }

  async function control(data) {
    const res = await fetch(backend + "/__test", {
      method: data ? "POST" : "GET", body: data ? JSON.stringify(data) : undefined,
    });
    assert.equal(res.status, 200);
    return res.json();
  }

  t.after(() => assert.deepEqual(audit, []));
  return { browser, origin, context, open, api, control };
}

export async function waitFor(check, message) {
  for (let tries = 0; tries < 160; tries++) {
    const result = await check();
    if (result) return result;
    await new Promise((done) => setTimeout(done, 50));
  }
  assert.fail(message ?? "A condição de sincronização não foi observada.");
}

// Abre "Revisar alterações em conflito" e confirma que o painel abriu. Um render do portal entre o mousedown e o
// mouseup tira o resumo do documento (o painel volta ao lugar, fechado) e o Chromium não entrega o click; por isso o
// resumo só é clicado de novo enquanto o painel continuar fechado (CI do #288, run 50538404117).
export async function openSyncConflicts(page) {
  const summary = page.getByRole("region", { name: "Sincronização do progresso" })
    .getByText("Revisar alterações em conflito", { exact: true });
  for (let attempt = 0; attempt < 3; attempt++) {
    await summary.click();
    if (await summary.evaluate((element) => element.parentElement.open)) return;
  }
  assert.fail("A revisão das alterações em conflito não abriu.");
}
