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
