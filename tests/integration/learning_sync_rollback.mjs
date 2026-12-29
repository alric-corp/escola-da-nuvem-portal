// The Python probe runs the extracted Lambda under Moto and replies to each request on stdin.
import assert from "node:assert/strict";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { createLearningSync } from "../../frontend/learning-sync.js";

const input = createInterface({ input: process.stdin });
const replies = input[Symbol.asyncIterator]();
const writes = [];
async function request(event) {
  console.log(JSON.stringify(event));
  const { statusCode, body } = JSON.parse((await replies.next()).value);
  const result = JSON.parse(body);
  if (event.payload) writes.push([event.payload.kind, event.payload.expectedVersion, statusCode]);
  if (statusCode !== 200) throw Object.assign(new Error(result.error), { status: statusCode, code: result.error });
  return result;
}

const storage = new Map();
const sync = createLearningSync({
  subject: "student-1", online: () => true, random: () => 0,
  local: {
    get length() { return storage.size; },
    key: (i) => [...storage.keys()][i],
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  },
  api: {
    list: (kind, cursor) => request({ method: "GET", query: { kind, cursor } }),
    get: (kind, id) => request({ method: "GET", query: { kind, id } }),
    mutate: (payload) => request({ method: "POST", payload }),
  },
});

async function until(condition) {
  for (let i = 0; i < 500; i++) {
    if (condition()) return;
    await delay(10);
  }
  assert.fail("Learning sync did not settle");
}

try {
  sync.start();
  await until(() => sync.status() === "synced");
  sync.enqueue({ kind: "attempt", id: process.argv[2], action: "patch", data: { index: 1 }, expectedVersion: 1 });
  sync.enqueue({ kind: "reading", id: "s:queue", action: "set", data: { studied: true }, expectedVersion: 3 });
  sync.enqueue({ kind: "favorite", id: "s:queue", action: "set", data: { active: true }, expectedVersion: 2 });
  await until(() => sync.pending().length === 1 || writes.length >= 2 && sync.status() === "unavailable");
  assert.deepEqual(writes, [["attempt", 1, 400], ["favorite", 2, 200], ["reading", 3, 200]]);
  assert.equal(sync.status(), "conflict");
  assert.equal(sync.pending("attempt")[0].reason, "invalid_attempt");
  assert.equal(sync.record("favorite", "s:queue").version, 3);
  assert.equal(sync.record("reading", "s:queue").version, 4);
} finally {
  sync.stop();
  input.close();
}
