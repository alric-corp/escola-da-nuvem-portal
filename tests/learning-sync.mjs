import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";
import test from "node:test";
import { createLearningSync } from "../frontend/learning-sync.js";

function storage() {
  const data = new Map();
  return {
    get length() { return data.size; },
    key: (index) => [...data.keys()][index],
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

async function eventually(cond) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = await cond();
    if (result) return result;
    await setTimeout(15);
  }
  assert.fail("Sync condition not reached");
}

const makeRecord = (kind, id, data, version) => ({ kind, id, data, version, updatedAt: Date.now() });
const page = (items = [], nextCursor = null) => ({ items, nextCursor, serverTime: Date.now() });
const error = (status, code) => Object.assign(new Error(code), { status, code });
const favorite = (id, active, expectedVersion = 0) => ({ kind: "favorite", id, action: "set", data: { active }, expectedVersion });
const ack = (command, version) => ({ operationId: command.operationId, kind: command.kind, id: command.id, version });

test("paginates and never reapplies an older record to the cache", async (t) => {
  let revision = 4;
  const first = makeRecord("favorite", "f:iam", { active: false }, revision);
  const second = makeRecord("favorite", "s:ec2", { active: true }, 1);
  const observed = [];
  const sync = createLearningSync({
    subject: "learner", local: storage(), online: () => true, api: {
      list(kind, cursor) {
        if (kind !== "favorite") return page();
        observed.push(cursor);
        return cursor ? page([second]) : page([{ ...first, version: revision, data: { active: revision === 3 } }], "page-2");
      },
    },
  });
  t.after(sync.stop);
  sync.start();
  await eventually(() => sync.status() === "synced");
  assert.deepEqual(sync.records("favorite"), [first, second]);
  revision = 3;
  sync.wake({ force: true });
  await eventually(() => observed.length === 4 && sync.status() === "synced");
  assert.deepEqual(sync.records("favorite"), [first, second]);
});

test("a permanent conflict stops dependent operations and preserves both intents", async (t) => {
  let online = false;
  const sent = [];
  const remote = makeRecord("favorite", "s:s3", { active: false }, 1);
  const sync = createLearningSync({
    subject: "learner", local: storage(), online: () => online, api: {
      list(kind) { return page(kind === "favorite" ? [remote] : []); },
      get() { return { record: remote }; },
      mutate(command) { sent.push(command); throw error(409, "version_conflict"); },
    },
  });
  t.after(sync.stop);
  sync.start();
  const original = sync.enqueue(favorite("s:s3", true));
  const next = sync.enqueue(favorite("s:s3", false, 1));
  assert.equal(sync.status(), "offline");
  online = true;
  sync.wake({ force: true });
  await eventually(() => sync.pending().every((entry) => entry.status === "conflict"));
  assert.equal(sent.length, 1);
  assert.deepEqual(sync.pending().map((entry) => entry.command.operationId), [original, next]);
  assert.equal(sync.discardConflict(original), true);
  assert.equal(sync.pending()[0].command.operationId, next);
});

test("an idempotent import is resumable after a partial outage and a restart", async (t) => {
  const local = storage(), sent = [], remote = new Map();
  const api = {
    list(kind) { return page([...remote.values()].filter((item) => item.kind === kind)); },
    get(kind, id) { return { record: remote.get(id) }; },
    mutate(command) {
      sent.push(command);
      if (command.id === "b" && sent.filter(({ id }) => id === "b").length === 1) throw error(503, "storage_unavailable");
      remote.set(command.id, makeRecord(command.kind, command.id, command.data, 1));
      return ack(command, 1);
    },
  };
  let stamp = Date.now();
  const once = createLearningSync({ subject: "learner", local, api, online: () => true, clock: () => stamp++ });
  t.after(once.stop);
  once.start(async () => {
    await once.importRecord("favorite", "a", { active: true });
    await once.importRecord("favorite", "b", { active: true });
  });
  await eventually(() => once.status() === "unavailable");
  assert.equal(once.pending().length, 1);
  once.stop();
  const restarted = createLearningSync({ subject: "learner", local, api, online: () => true });
  t.after(restarted.stop);
  restarted.start(async () => {
    await restarted.importRecord("favorite", "a", { active: true });
    await restarted.importRecord("favorite", "b", { active: true });
  });
  await eventually(() => restarted.status() === "synced");
  assert.deepEqual(sent.map(({ id }) => id), ["a", "b", "b"]);
  assert.deepEqual(sent[1], sent[2]);
  assert.equal(restarted.records("favorite").length, 2);
});

test("logout abandons an in-flight receipt and keeps the original outbox separate", async (t) => {
  const local = storage();
  let deliver;
  const api = {
    list: () => page(),
    mutate(command) { return new Promise((resolve) => { deliver = () => resolve(ack(command, 1)); }); },
  };
  const user = createLearningSync({ subject: "old", local, api, online: () => true });
  t.after(user.stop);
  user.start();
  const uuid = user.enqueue(favorite("s:ec2", true));
  await eventually(() => deliver);
  user.stop();
  const other = createLearningSync({ subject: "other", local, api, online: () => true });
  t.after(other.stop);
  other.start();
  deliver();
  await eventually(() => other.status() === "synced");
  assert.deepEqual(other.pending(), []);
  assert.deepEqual(other.records("favorite"), []);
  const original = createLearningSync({ subject: "old", local, api, online: () => true });
  t.after(original.stop);
  assert.equal(original.pending()[0].command.operationId, uuid);
  assert.equal(original.pending()[0].status, "queued");
});

test("only a visit patch is automatically rebased from an explicitly rejected stale revision", async (t) => {
  let remote = makeRecord("reading", "f:iam", { studied: true, studiedAt: 100, studiedVersion: 1 }, 1);
  const sent = [];
  const sync = createLearningSync({
    subject: "learner", local: storage(), online: () => true, api: {
      list(kind) { return page(kind === "reading" ? [remote] : []); },
      get() { return { record: remote }; },
      mutate(command) {
        sent.push(command);
        if (command.expectedVersion !== remote.version) throw error(409, "version_conflict");
        remote = makeRecord(command.kind, command.id, { ...remote.data, ...command.data }, remote.version + 1);
        return ack(command, remote.version);
      },
    },
  });
  t.after(sync.stop);
  sync.start();
  sync.enqueue({ kind: "reading", id: "f:iam", action: "set", data: { lastReadAt: 200 }, expectedVersion: 0 });
  await eventually(() => remote.version === 2 && sync.status() === "synced");
  assert.equal(sent.length, 2);
  assert.notEqual(sent[0].operationId, sent[1].operationId);
  assert.deepEqual(remote.data, { studied: true, studiedAt: 100, studiedVersion: 1, lastReadAt: 200 });
});

test("successful unrelated writes do not imply a rejected local admission was synchronized", async (t) => {
  const local = storage(), set = local.setItem;
  let rejectOnce = true;
  local.setItem = (key, value) => {
    if (key.includes(".queue.") && rejectOnce) {
      rejectOnce = false;
      throw new Error("quota");
    }
    set(key, value);
  };
  const sync = createLearningSync({ subject: "learner", local, online: () => true, api: {
    list: () => page(),
    mutate: (command) => ack(command, 1),
    get: () => ({ record: makeRecord("favorite", "b", { active: true }, 1) }),
  } });
  t.after(sync.stop);
  sync.start();
  assert.equal(sync.enqueue(favorite("a", true)), null);
  assert.ok(sync.enqueue(favorite("b", true)));
  await eventually(() => sync.record("favorite", "b") && sync.pending().length === 0);
  assert.equal(sync.status(), "unavailable");
});

test("server time remains monotonic if the browser wall clock is changed", async (t) => {
  let wall = 1_800_000_000_000, monotonic = 10;
  const sync = createLearningSync({ subject: "learner", local: storage(), online: () => true,
    clock: () => wall, monotonic: () => monotonic,
    api: { list: () => ({ ...page(), serverTime: 1_700_000_000_000 }) } });
  t.after(sync.stop);
  sync.start();
  await eventually(() => sync.status() === "synced");
  wall += 86_400_000;
  monotonic += 50;
  assert.equal(sync.now(), 1_700_000_000_050);
});
