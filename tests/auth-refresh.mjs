import assert from "node:assert/strict";
import test from "node:test";
import { callback, validSession, clearSession, session } from "../frontend/auth.js";

const data = new Map();
globalThis.localStorage = { getItem: (k) => data.get(k) || null,
  setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
const config = { authDomain: "https://auth.example.test", userPoolClientId: "client" };
const expired = { accessToken: "old", refreshToken: "refresh", expires: Date.now() - 1000 };
const store = (value) => localStorage.setItem("avanca.session", JSON.stringify(value));

test("renova uma única vez para chamadas simultâneas", async () => {
  store({ ...expired, appearanceOwner: "aluno@example.test" });
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls++;
    assert.equal(String(url), "https://auth.example.test/oauth2/token");
    assert.equal(options.body.get("grant_type"), "refresh_token");
    assert.equal(options.body.get("refresh_token"), "refresh");
    return { ok: true, json: async () => ({ access_token: "new", expires_in: 900 }) };
  };
  const results = await Promise.all([validSession(config), validSession(config)]);
  assert.equal(calls, 1);
  assert.equal(results[0].accessToken, "new");
  assert.equal(results[1].accessToken, "new");
  assert.equal(session().refreshToken, "refresh");
  assert.equal(session().appearanceOwner, "aluno@example.test");
});

test("não renova token ainda válido", async () => {
  store({ ...expired, expires: Date.now() + 600000 });
  globalThis.fetch = () => { throw new Error("Não deve chamar rede"); };
  assert.equal((await validSession(config)).accessToken, "old");
});

test("falha temporária preserva sessão para tentar novamente", async () => {
  store(expired);
  globalThis.fetch = async () => ({ ok: false, status: 503 });
  await assert.rejects(validSession(config), /renovar/);
  assert.equal(session().refreshToken, "refresh");
});

test("uma falha de cliente no endpoint OAuth preserva o refresh token", async () => {
  store(expired);
  globalThis.fetch = async () => Response.json({ error: "invalid_client" }, { status: 400 });
  await assert.rejects(validSession(config), /renovar/);
  assert.deepEqual(session(), expired);
});

test("rede, timeout, 429 e resposta inválida preservam a sessão e permitem nova tentativa", async () => {
  for (const failure of [
    new TypeError("Failed to fetch"),
    new DOMException("Timeout", "TimeoutError"),
    new Response("", { status: 429 }),
    new Response("<html> indisponível </html>", { status: 400 }),
    Response.json({ access_token: "incompleto" }),
  ]) {
    store(expired);
    globalThis.fetch = async () => {
      if (failure instanceof Error) throw failure;
      return failure;
    };
    await assert.rejects(validSession(config), /renovar/);
    assert.deepEqual(session(), expired);
    globalThis.fetch = async () => Response.json({ access_token: "novo", expires_in: 900 });
    assert.equal((await validSession(config)).accessToken, "novo");
  }
});

test("refresh revogado limpa sessão", async () => {
  store(expired);
  globalThis.fetch = async () => Response.json({ error: "invalid_grant" }, { status: 400 });
  assert.equal(await validSession(config), null);
  assert.equal(session(), null);
});

test("logout durante renovação não reabre sessão", async () => {
  store(expired);
  let complete;
  globalThis.fetch = () => new Promise((resolve) => { complete = resolve; });
  const request = validSession(config);
  await clearSession();
  complete({ ok: true, json: async () => ({ access_token: "late", expires_in: 900 }) });
  assert.equal(await request, null);
  assert.equal(session(), null);
});

test("resposta atrasada de uma renovação preserva a conta nova ou o token renovado em outra aba", async () => {
  for (const code of [200, 400]) {
    const begin = { ...expired, sessionId: "original" };
    const reply = code === 200
      ? () => Response.json({ access_token: "atrasado", expires_in: 900 })
      : () => Response.json({ error: "invalid_grant" }, { status: code });
    for (const other of [false, true]) {
      store(begin);
      let complete;
      globalThis.fetch = () => new Promise((resolve) => { complete = resolve; });
      const pending = validSession(config);
      const newer = {
        ...begin, accessToken: "atual", expires: Date.now() + 600_000,
        ...(other ? { sessionId: "outra-conta", refreshToken: "outro-refresh" } : {}),
      };
      store(newer);
      complete(reply());
      if (other) await assert.rejects(pending, { name: "AbortError" });
      else assert.deepEqual(await pending, newer);
      assert.deepEqual(session(), newer);
    }
  }
});

test("retoma detalhe da Biblioteca após login e preserva a retomada dos Simulados", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({
    id_token: `test.${btoa(JSON.stringify({ nonce: "nonce", aud: "client" }))}.test`,
    access_token: "access", refresh_token: "refresh", expires_in: 900,
  }) }));
  globalThis.location = { search: "?code=code&state=state", pathname: "/" };
  globalThis.history = { replaceState() {} };
  t.after(() => { delete globalThis.location; delete globalThis.history; });
  for (const [study, expected] of [
    [{ libraryPath: "clf-c02/ec2", practicePath: null }, { libraryPath: "clf-c02/ec2" }],
    [{ practicePath: "clf-c02" }, "clf-c02"],
  ]) {
    data.clear();
    localStorage.setItem("avanca.oauth", JSON.stringify({ created: Date.now(), state: "state", nonce: "nonce", verifier: "verifier", ...study }));
    assert.deepEqual(await callback(config), expected);
    assert.equal(localStorage.getItem("avanca.oauth"), null);
  }
});

test("um callback OAuth atrasado preserva a conta nova ou o logout após a troca de conta", async (t) => {
  globalThis.location = { search: "?code=code&state=state", pathname: "/" };
  globalThis.history = { replaceState() {} };
  t.after(() => { delete globalThis.location; delete globalThis.history; });
  let complete, started;
  t.mock.method(globalThis, "fetch", () => new Promise((resolve) => {
    complete = resolve;
    started();
  }));
  for (const signOut of [false, true]) {
    data.clear();
    localStorage.setItem("avanca.oauth", JSON.stringify({
      created: Date.now(), state: "state", nonce: "nonce", verifier: "verifier", generation: null,
    }));
    const sent = new Promise((resolve) => { started = resolve; });
    const exchange = callback(config);
    await Promise.race([sent, exchange]);
    const other = { ...expired, accessToken: "outra-conta", refreshToken: "outra-renovacao", sessionId: "outro-login" };
    store(other);
    if (signOut) await clearSession();
    complete(Response.json({
      id_token: "test." + btoa(JSON.stringify({ nonce: "nonce", aud: "client" })) + ".test",
      access_token: "atrasado", refresh_token: "refresh", expires_in: 900,
    }));
    await assert.rejects(exchange, /sessão mudou/);
    assert.deepEqual(session(), signOut ? null : other);
  }
});
