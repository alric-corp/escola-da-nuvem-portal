// Fonte autenticada do plano de recuperação (#165, worker B): uma leitura por montagem, estados, descarte e privacidade.
// Só dados sintéticos; `get` é um stub do contrato GET kind=prescription&id=current.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateRecoveryPlan } from "../frontend/recovery-contract.js";
import { createRecoverySource, pageOptions } from "../frontend/recovery-source.js";
import { syntheticPlans } from "./fixtures/recovery-synthetic-plans.mjs";

globalThis.location = new URL("http://localhost/");
const { recoveryPanel } = await import("../frontend/pages/study-journey.js");

const record = (plan) => ({ record: { kind: "prescription", id: "current", version: 1, updatedAt: 1, data: plan }, serverTime: 1 });
const failure = (status) => Object.assign(new Error("falha"), { status });
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function harness(reply) {
  const calls = [];
  const changes = { count: 0 };
  const get = (kind, id, options) => {
    calls.push({ kind, id, options });
    return new Promise((resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(Object.assign(new Error("abort"), { name: "AbortError" })));
      Promise.resolve().then(() => typeof reply === "function" ? reply() : reply).then(resolve, reject);
    });
  };
  const source = createRecoverySource({ get, validate: validateRecoveryPlan, onChange: () => { changes.count += 1; } });
  return { calls, changes, source };
}
const mount = (source, extra = {}) => source.sync({ owner: "sub-a", active: true, examActive: false, ...extra });

test("lê uma vez por montagem, com tipo e id fixos, e mostra o plano", async () => {
  const { calls, source } = harness(record(syntheticPlans[0]));
  mount(source);
  assert.equal(source.view().status, "loading");
  for (let i = 0; i < 5; i += 1) mount(source);
  await tick();
  mount(source);
  assert.equal(calls.length, 1);
  assert.deepEqual([calls[0].kind, calls[0].id, calls[0].options.subject], ["prescription", "current", "sub-a"]);
  assert.equal(source.view().status, "ready");
  assert.equal(source.view().plan.planId, syntheticPlans[0].planId);
});

test("400 e 404 viram ausente; 5xx, rede e plano inválido viram erro, sempre sem nova chamada", async () => {
  for (const [reply, expected] of [[() => { throw failure(404); }, "absent"], [() => { throw failure(400); }, "absent"],
    [() => { throw failure(500); }, "error"], [() => { throw failure(503); }, "error"], [() => { throw new TypeError("network"); }, "error"],
    [() => record({ ...syntheticPlans[0], nome: "x" }), "error"], [() => ({ record: null }), "error"]]) {
    const { calls, source } = harness(reply);
    mount(source);
    await tick();
    for (let i = 0; i < 4; i += 1) { mount(source); await tick(); }
    assert.equal(source.view().status, expected);
    assert.equal(source.view().plan, null);
    assert.equal(calls.length, 1);
  }
});

test("exame ativo: nenhuma chamada e nenhum passo; leitura em voo é cancelada", async () => {
  const idle = harness(record(syntheticPlans[0]));
  mount(idle.source, { examActive: true });
  await tick();
  assert.equal(idle.calls.length, 0);
  assert.equal(idle.source.view().status, "exam");
  assert.equal(recoveryPanel(idle.source.view().plan, { contents: {}, exams: { active: [{ mode: "exam", path: "clf-c02/basico/simulado-1" }] }, state: "exam" }), "");

  const flying = harness(() => new Promise(() => {}));
  mount(flying.source);
  mount(flying.source, { examActive: true });
  assert.equal(flying.calls[0].options.signal.aborted, true);
  mount(flying.source);
  assert.equal(flying.calls.length, 1, "o exame consome a leitura da montagem");

  const loaded = harness(record(syntheticPlans[0]));
  mount(loaded.source);
  await tick();
  mount(loaded.source, { examActive: true });
  const html = recoveryPanel(loaded.source.view().plan, { contents: {}, exams: { active: [{ mode: "exam", path: "clf-c02/basico/simulado-1" }] } });
  assert.equal(loaded.calls.length, 1);
  assert.doesNotMatch(html, /data-recovery-step/);
  assert.match(html, /data-recovery-return/);
});

test("sair da Jornada, logout e troca de sub descartam o plano; remontar lê de novo", async () => {
  const { calls, source } = harness(record(syntheticPlans[0]));
  mount(source);
  await tick();
  source.sync({ owner: "sub-a", active: false });
  assert.deepEqual(source.view(), { status: "idle", plan: null });
  mount(source);
  await tick();
  assert.equal(calls.length, 2);
  source.sync({ owner: "sub-b", active: true });
  assert.equal(source.view().plan, null);
  await tick();
  assert.equal(calls.length, 3);
  assert.equal(calls[2].options.subject, "sub-b");
  source.reset();
  assert.deepEqual(source.view(), { status: "idle", plan: null });
});

test("resposta atrasada de outra conta não reabre o plano", async () => {
  let release;
  const calls = [];
  const get = (kind, id, options) => new Promise((resolve) => { calls.push(options); release = () => resolve(record(syntheticPlans[0])); });
  const source = createRecoverySource({ get, validate: validateRecoveryPlan });
  mount(source);
  const late = release;
  source.sync({ owner: "sub-b", active: true });
  late();
  await tick();
  assert.equal(calls[0].signal.aborted, true);
  assert.equal(calls[0].current(), false);
  assert.equal(source.view().plan, null);
  assert.equal(source.view().status, "loading");
});

test("carregando e erro têm linha discreta; ausente não mostra nada; plano usa o cartão da trilha", () => {
  const exams = { active: [] };
  assert.match(recoveryPanel(undefined, { contents: {}, exams, state: "loading" }), /role="status"/);
  assert.match(recoveryPanel(undefined, { contents: {}, exams, state: "error" }), /indisponível/);
  for (const state of ["absent", "idle", "exam", undefined]) assert.equal(recoveryPanel(undefined, { contents: {}, exams, state }), "");
  const options = pageOptions({ status: "ready", plan: syntheticPlans[0] }, { contents: {}, versions: new Map([["f:x", "v1"]]) });
  assert.deepEqual(options.recoveryVersions, { "f:x": "v1" });
  assert.match(recoveryPanel(options.recoveryPlan, { contents: options.recoveryContents, exams, versions: options.recoveryVersions }), /data-recovery-step/);
});

test("o plano não vai a storage, cache nem ao bundle; o handler não cria rota nem motor paralelo", () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const source = read("frontend/recovery-source.js");
  assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|caches\b|document\.cookie|fetch\(|XMLHttpRequest|import\.meta|location/);
  const handler = read("frontend/handlers/study-journey.js");
  assert.equal(handler.match(/learning\.get/g)?.length, 1);
  assert.doesNotMatch(handler, /learning\.(list|mutate)|fetch\(|recovery-synthetic|fixtures\//);
  assert.doesNotMatch(read("scripts/build_frontend.py"), /recovery-synthetic/);
});

// --- Correções das revisões do head 2e3ef3b5 (#165): revogação, guarda do histórico, anúncio do erro ---

const revocation = (extra = {}) => ({ schemaVersion: 1, certification: "clf-c02", planId: "plan-sint-01", revision: 2, topics: [], ...extra });
const wire = (data, extra = {}) => ({ record: { kind: "prescription", id: "current", version: 2, updatedAt: 1, data, ...extra }, serverTime: 1 });

test("revogação válida (200 com topics vazio) vira ausente, sem erro e sem nada na tela", async () => {
  const { source, calls } = harness(wire(revocation()));
  mount(source);
  await tick();
  assert.deepEqual([source.view().status, source.view().plan], ["absent", null]);
  assert.equal(recoveryPanel(source.view().plan, { contents: {}, exams: { active: [] }, state: source.view().status }), "");
  mount(source);
  await tick();
  assert.equal(calls.length, 1);
});

test("registro malformado continua erro: kind errado com topics vazio, topics nulo, ausente ou de outro tipo, campo extra", async () => {
  const { topics, ...semTopics } = revocation();
  for (const reply of [wire(revocation(), { kind: "journey" }), wire(revocation(), { id: "other" }), wire(revocation({ topics: null })), wire(semTopics),
    wire(revocation({ topics: {} })), wire(revocation({ topics: "" })), wire(revocation({ extra: 1 })), wire(revocation({ revision: 0 })),
    wire(revocation({ schemaVersion: 2 })), wire(revocation({ certification: "saa" })), wire(revocation({ planId: "" })), wire([])]) {
    const { source } = harness(reply);
    mount(source);
    await tick();
    assert.equal(source.view().status, "error", JSON.stringify(reply.record).slice(0, 90));
    assert.equal(source.view().plan, null);
  }
});

test("reatribuição depois da revogação: remontagens com revisões 1, 2 e 3 dão trilha, ausente, trilha", async () => {
  const replies = [record(syntheticPlans[0]), wire(revocation()), record({ ...syntheticPlans[1], revision: 3 })];
  let index = 0;
  const { source } = harness(() => replies[index++]);
  const seen = [];
  for (let round = 0; round < 3; round += 1) {
    mount(source);
    await tick();
    seen.push(source.view().status);
    source.reset();
  }
  assert.deepEqual(seen, ["ready", "absent", "ready"]);
});

test("histórico pendente: só carregando e nenhuma leitura; confirmado: lê e mostra; falha: sem recomendações e sem leitura", async () => {
  const { source, calls } = harness(record(syntheticPlans[0]));
  mount(source, { history: "pending" });
  await tick();
  assert.deepEqual([source.view().status, source.view().plan, calls.length], ["loading", null, 0]);
  mount(source, { history: "ready" });
  assert.equal(source.view().status, "loading");
  await tick();
  assert.deepEqual([source.view().status, calls.length], ["ready", 1]);

  const failed = harness(record(syntheticPlans[0]));
  mount(failed.source, { history: "failed" });
  await tick();
  assert.deepEqual([failed.source.view().status, failed.source.view().plan, failed.calls.length], ["absent", null, 0]);
  mount(failed.source, { history: "ready" }); // a leitura de tentativas voltou: a trilha segue
  await tick();
  assert.equal(failed.source.view().status, "ready");
});

test("tentativas lentas com prescrição rápida: o plano lido nunca aparece antes do histórico", async () => {
  const { source } = harness(record(syntheticPlans[0]));
  mount(source, { history: "ready" });
  await tick();
  assert.equal(source.view().status, "ready");
  mount(source, { history: "pending" }); // a leitura de tentativas voltou a ficar pendente
  assert.deepEqual([source.view().status, source.view().plan], ["loading", null]);
  mount(source, { history: "failed" });
  assert.deepEqual([source.view().status, source.view().plan], ["absent", null]);
});

test("exame confirmado mostra só a pausa; exame iniciado depois de a trilha aparecer tira os passos", async () => {
  const { source } = harness(record(syntheticPlans[0]));
  mount(source, { history: "ready" });
  await tick();
  assert.equal(source.view().status, "ready");
  mount(source, { history: "ready", examActive: true });
  const html = recoveryPanel(source.view().plan, { contents: {}, exams: { active: [{ mode: "exam", path: "clf-c02/basico/simulado-1" }] }, state: source.view().status });
  assert.equal(source.view().status, "exam");
  assert.doesNotMatch(html, /data-recovery-step/);
  assert.match(html, /data-recovery-return/);
});

test("troca de conta com tentativas pendentes descarta o plano e não lê antes do histórico da nova conta", async () => {
  const { source, calls } = harness(record(syntheticPlans[0]));
  mount(source, { history: "ready" });
  await tick();
  assert.equal(source.view().status, "ready");
  source.sync({ owner: "sub-b", active: true, examActive: false, history: "pending" });
  assert.deepEqual([source.view().status, source.view().plan, calls.length], ["loading", null, 1]);
  source.sync({ owner: "sub-b", active: true, examActive: false, history: "ready" });
  await tick();
  assert.deepEqual([calls.length, calls[1].options.subject], [2, "sub-b"]);
});

test("a linha de erro anuncia (role=status) e a de carregando também; ausente e exame não mostram nada", () => {
  const exams = { active: [] };
  assert.match(recoveryPanel(undefined, { contents: {}, exams, state: "error" }), /<p [^>]*role="status"[^>]*data-recovery-error/);
  assert.match(recoveryPanel(undefined, { contents: {}, exams, state: "loading" }), /role="status"/);
});
