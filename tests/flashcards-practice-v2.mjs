import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyFlashPresentation, day, nextFlashReview } from "../frontend/aws-flashcards.js";
import { createFlashStorage, restoreFlashSession } from "../frontend/aws-flashcards-storage.js";

const now = Date.parse("2026-12-10T12:00:00.000Z");
const record = nextFlashReview(null, "recalled", now);

test("contrato de fila: novo e vencido são revisão; não vencido, desconhecido, pendente ou relógio inválido são prática", () => {
  const cases = [
    ["cartão novo com fonte conhecida", { record: null, now }, "review"],
    ["um milissegundo antes do vencimento", { record, now: record.dueAt - 1 }, "practice"],
    ["exatamente no vencimento", { record, now: record.dueAt }, "review"],
    ["depois do vencimento", { record, now: record.dueAt + 1 }, "review"],
    ["mesmo dia da revisão", { record, now }, "practice"],
    ["fonte da agenda ainda não carregada", { record: null, now, sourceKnown: false }, "practice"],
    ["vencido com avaliação pendente ou em conflito", { record, now: record.dueAt, blocked: true }, "practice"],
    ["relógio inválido", { record: null, now: 0 }, "practice"],
    ["relógio não inteiro", { record: null, now: NaN }, "practice"],
    ["registro sem vencimento válido", { record: { dueAt: "amanhã" }, now }, "practice"],
  ];
  for (const [name, input, expected] of cases) assert.equal(classifyFlashPresentation(input), expected, name);
});

test("a classificação não altera o registro e é determinística", () => {
  const frozen = Object.freeze({ ...record });
  const before = JSON.stringify(frozen);
  const results = Array.from({ length: 3 }, () => classifyFlashPresentation({ record: frozen, now: now + day / 2 }));
  assert.deepEqual(results, ["practice", "practice", "practice"]);
  assert.equal(JSON.stringify(frozen), before);
});

test("avaliação revalida o prazo dentro do lock sem enfileirar uma prática", async () => {
  let clock = record.dueAt;
  let insideLock = record.dueAt - 1;
  const card = { id: "sintetico", version: 1 };
  const commands = [];
  const cache = new Map();
  const local = { getItem: (key) => cache.get(key) ?? null, setItem: (key, value) => cache.set(key, value) };
  // O relógio recua apenas depois da leitura exibida ao aluno, já dentro do lock.
  const locks = { request: async (_key, save) => { clock = insideLock; return save(); } };
  const sync = {
    ownerId: "conta-a", hasLoaded: () => true, pending: () => [],
    record: () => ({ version: 1, data: record }), nextVersion: () => 1,
    enqueue: (command) => { commands.push(command); return "operacao-sintetica"; },
  };
  const store = createFlashStorage({ ownerId: sync.ownerId, certificationId: "clf-c02", local, locks, sync });
  const shown = store.review(card);
  assert.equal(classifyFlashPresentation({ record: shown, now: clock }), "review");
  const practice = await store.rate(card, shown, "recalled", "pratica", () => clock);
  assert.equal(practice.status, "practice");
  assert.deepEqual(store.review(card), shown);
  assert.deepEqual(commands, []);
  assert.equal(cache.size, 0);

  insideLock = record.dueAt;
  const scheduled = await store.rate(card, shown, "recalled", "revisao", () => clock);
  assert.equal(scheduled.status, "pending");
  assert.equal(scheduled.record.count, record.count + 1);
  assert.deepEqual(commands.map(({ action }) => action), ["review"]);

  // Um token já usado é recuperado antes da elegibilidade e não gera segundo comando.
  insideLock = record.dueAt - 1;
  const again = await store.rate(card, shown, "recalled", "revisao", () => clock);
  assert.equal(again.status, "already");
  assert.equal(commands.length, 1);
});

test("a sessão guarda só chaves de prática da própria fila", () => {
  const cards = new Map([["a.v1", {}], ["b.v1", {}]]);
  const base = { schema: 1, id: "s1", focus: true, finished: false, queue: ["a.v1", "b.v1"], outcomes: [] };
  assert.deepEqual(restoreFlashSession(JSON.stringify({ ...base, practice: ["a.v1"] }), cards).practice, ["a.v1"]);
  assert.ok(restoreFlashSession(JSON.stringify(base), cards), "sessão anterior sem a lista continua válida");
  assert.equal(restoreFlashSession(JSON.stringify({ ...base, practice: ["x.v1"] }), cards), null);
  assert.equal(restoreFlashSession(JSON.stringify({ ...base, practice: "a.v1" }), cards), null);
});

test("a sessão de prática de uma conta não aparece em outra conta do mesmo navegador", () => {
  const memory = () => {
    const entries = new Map();
    return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value),
      removeItem: (key) => entries.delete(key), key: (i) => [...entries.keys()][i] ?? null, get length() { return entries.size; } };
  };
  const local = memory(), session = memory(), locks = { request: (_key, work) => Promise.resolve().then(work) };
  const cards = new Map([["a.v1", {}]]);
  const open = (ownerId) => createFlashStorage({ ownerId, certificationId: "clf-c02", local, session, locks });
  open("conta-a").saveSession({ schema: 1, id: "s1", focus: true, finished: false, queue: ["a.v1"], outcomes: [], practice: ["a.v1"] });
  assert.deepEqual(open("conta-a").loadSession(cards).practice, ["a.v1"]);
  assert.equal(open("conta-b").loadSession(cards), null);
});

test("rate revalida a elegibilidade dentro do lock: um milissegundo antes do vencimento não enfileira nada", async () => {
  const entries = new Map();
  const local = { getItem: (k) => entries.get(k) ?? null, setItem: (k, v) => entries.set(k, v), removeItem: (k) => entries.delete(k),
    key: (i) => [...entries.keys()][i] ?? null, get length() { return entries.size; } };
  const card = { id: "teste-cartao", version: 1 };
  const base = nextFlashReview(null, "recalled", now);
  const confirmed = { version: 1, data: { rating: base.rating, stage: base.stage, reviewedAt: base.reviewedAt, dueAt: base.dueAt, count: base.count } };
  const calls = { enqueue: [], imports: [] };
  const sync = {
    ownerId: "conta-a", hasLoaded: () => true, pending: () => [], nextVersion: () => 1,
    record: (_kind, id) => (id === "teste-cartao.v1" ? confirmed : undefined), records: () => [], enqueue: (...args) => { calls.enqueue.push(args); return "op"; },
    importRecord: async (...args) => { calls.imports.push(args); },
  };
  // Lock controlado: a avaliação só roda quando o teste libera, e o relógio é lido dentro dele.
  let release; const gate = new Promise((done) => { release = done; });
  const locks = { request: async (_key, work) => { await gate; return work(); } };
  let clockReads = 0;
  const store = createFlashStorage({ ownerId: "conta-a", certificationId: "clf-c02", local, session: local, locks, sync });
  const expected = store.review(card);
  const pending = store.rate(card, expected, "recalled", "tok-1", () => { clockReads++; return confirmed.data.dueAt - 1; });
  assert.equal(clockReads, 0, "o relógio não é lido antes do lock");
  release();
  const result = await pending;
  assert.equal(result.status, "practice");
  assert.equal(clockReads, 1);
  assert.deepEqual(calls, { enqueue: [], imports: [] });
  assert.deepEqual({ ...store.review(card) }, { ...expected });

  // No vencimento exato a mesma chamada é revisão e enfileira um comando.
  const due = await store.rate(card, store.review(card), "recalled", "tok-2", () => confirmed.data.dueAt);
  assert.equal(due.status, "pending");
  assert.equal(calls.enqueue.length, 1);

  // Fonte não carregada: prática, sem comando.
  sync.hasLoaded = () => false;
  const unknown = await store.rate({ id: "outro", version: 1 }, null, "recalled", "tok-3", () => now);
  assert.equal(unknown.status, "practice");
  assert.equal(calls.enqueue.length, 1);
});
