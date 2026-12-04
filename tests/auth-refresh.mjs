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

test("refresh revogado limpa sessão", async () => {
  store(expired);
  globalThis.fetch = async () => ({ ok: false, status: 400 });
  assert.equal(await validSession(config), null);
  assert.equal(session(), null);
});

test("logout durante renovação não reabre sessão", async () => {
  store(expired);
  let complete;
  globalThis.fetch = () => new Promise((resolve) => { complete = resolve; });
  const request = validSession(config);
  clearSession();
  complete({ ok: true, json: async () => ({ access_token: "late", expires_in: 900 }) });
  assert.equal(await request, null);
  assert.equal(session(), null);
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
    localStorage.setItem("avanca.oauth", JSON.stringify({ created: Date.now(), state: "state", nonce: "nonce", verifier: "verifier", ...study }));
    assert.deepEqual(await callback(config), expected);
    assert.equal(localStorage.getItem("avanca.oauth"), null);
  }
});
