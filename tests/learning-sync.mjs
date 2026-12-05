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

for (const [kind, id, action, first, second] of [
  ["favorite", "s:s3", "set", { active: true }, { active: false }],
  ["reading", "s:s3", "set", { studied: true }, { studied: false }],
  ["journey", "study-goals", "set", { schemaVersion: 1, category: "goal", value: { contentsPerWeek: 3 } },
    { schemaVersion: 1, category: "goal", value: { contentsPerWeek: 5 } }],
  ["flashcard", "fc-iam.v1", "review", { rating: "recalled" }, { rating: "missed" }],
]) {
  test(`${kind}: o recibo do predecessor libera a operação dependente na revisão prevista`, async (t) => {
    let online = true;
    let remote = makeRecord(kind, id, {}, 1);
    const sent = [];
    const sync = createLearningSync({
      subject: "learner", local: storage(), online: () => online,
      api: {
        list: (requestedKind) => page(requestedKind === kind ? [remote] : []),
        get: () => ({ record: remote }),
        mutate(command) {
          sent.push(command);
          assert.equal(command.expectedVersion, remote.version);
          remote = makeRecord(kind, id, command.data, remote.version + 1);
          return ack(command, remote.version);
        },
      },
    });
    t.after(sync.stop);
    sync.start();
    await eventually(() => sync.status() === "synced");
    online = false;
    const parent = sync.enqueue({ kind, id, action, expectedVersion: sync.nextVersion(kind, id), data: first });
    const child = sync.enqueue({ kind, id, action, expectedVersion: sync.nextVersion(kind, id), data: second });
    assert.equal(sync.pending(kind, id)[1].afterOperationId, parent);
    online = true;
    sync.wake({ force: true });
    await eventually(() => sync.status() === "synced" && sent.length === 2);
    assert.deepEqual(sent.map(({ operationId }) => operationId), [parent, child]);
    assert.deepEqual(remote.data, second);
  });

  test(`${kind}: a revisão concorrente não libera a operação dependente nem altera sua intenção`, async (t) => {
    let online = true;
    let remote = makeRecord(kind, id, {}, 1);
    const sent = [];
    const sync = createLearningSync({
      subject: "learner", local: storage(), online: () => online,
      api: {
        list: (requestedKind) => page(requestedKind === kind ? [remote] : []),
        get: () => ({ record: remote }),
        mutate(command) {
          sent.push(command);
          if (command.expectedVersion !== remote.version) throw error(409, "version_conflict");
          remote = makeRecord(kind, id, command.data, remote.version + 1);
          return ack(command, remote.version);
        },
      },
    });
    t.after(sync.stop);
    sync.start();
    await eventually(() => sync.status() === "synced");
    online = false;
    const parent = sync.enqueue({ kind, id, action, expectedVersion: sync.nextVersion(kind, id), data: first });
    sync.enqueue({ kind, id, action, expectedVersion: sync.nextVersion(kind, id), data: second });
    const original = sync.pending(kind, id)[1].command;
    const winner = makeRecord(kind, id, { aNewerDevice: true }, 2);
    remote = winner;
    online = true;
    sync.wake({ force: true });
    await eventually(() => sync.pending(kind, id).every(({ status }) => status === "conflict"));
    assert.equal(sync.discardConflict(parent), true);
    assert.deepEqual(sent.map(({ operationId }) => operationId), [parent]);
    assert.deepEqual(remote, winner);
    assert.deepEqual(sync.pending(kind, id)[0].command, original);
    assert.equal(sync.pending(kind, id)[0].reason, "dependency_conflict");
  });
}

test("um slot de predecessor ausente não confirma a operação, nem após reiniciar a fila", async (t) => {
  const local = storage();
  const first = createLearningSync({ subject: "learner", local, online: () => false, api: {} });
  t.after(first.stop);
  first.enqueue(favorite("s:s3", true));
  const original = first.enqueue(favorite("s:s3", false, 1));
  local.removeItem(first.pending("favorite", "s:s3")[1].after);
  first.stop();
  const received = [];
  const second = createLearningSync({ subject: "learner", local, online: () => true, api: {
    list: () => page(),
    mutate(command) { received.push(command); },
  } });
  t.after(second.stop);
  second.start();
  await eventually(() => second.pending()[0]?.status === "conflict");
  assert.equal(second.pending()[0].command.operationId, original);
  assert.equal(second.pending()[0].reason, "dependency_conflict");
  assert.deepEqual(received, []);
});

test("uma visita rebaseada é uma nova operação e não libera as dependências da operação rejeitada", async (t) => {
  let online = true;
  let remote = makeRecord("reading", "s:s3", { studied: true, studiedVersion: "r1", lastReadAt: 100 }, 1);
  const sent = [];
  const sync = createLearningSync({ subject: "learner", local: storage(), online: () => online, api: {
    list: (kind) => page(kind === "reading" ? [remote] : []),
    get: () => ({ record: remote }),
    mutate(command) {
      sent.push(command);
      if (command.expectedVersion !== remote.version) throw error(409, "version_conflict");
      remote = makeRecord(command.kind, command.id, { ...remote.data, ...command.data }, remote.version + 1);
      return ack(command, remote.version);
    },
  } });
  t.after(sync.stop);
  sync.start();
  await eventually(() => sync.status() === "synced");
  online = false;
  const visit = sync.enqueue({ kind: "reading", id: "s:s3", action: "set", expectedVersion: 1, data: { lastReadAt: 300 } });
  const mark = sync.enqueue({ kind: "reading", id: "s:s3", action: "set", expectedVersion: 2, data: { studied: false } });
  remote = makeRecord("reading", "s:s3", { studied: true, studiedVersion: "r2", lastReadAt: 200 }, 2);
  online = true;
  sync.wake({ force: true });
  await eventually(() => remote.version === 3 && sync.pending().length === 1);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].operationId, visit);
  assert.notEqual(sent[1].operationId, visit);
  assert.equal(sync.pending()[0].command.operationId, mark);
  assert.equal(sync.pending()[0].reason, "dependency_conflict");
  assert.deepEqual(remote.data, { studied: true, studiedVersion: "r2", lastReadAt: 300 });
});

test("um predecessor removido por outra aba entre projeção e admissão deixa o comando em conflito", async (t) => {
  const local = storage();
  let online = true;
  let remote = makeRecord("reading", "s:s3", { studied: true, studiedVersion: "r1", lastReadAt: 100 }, 1);
  const sent = [];
  const sync = createLearningSync({
    subject: "learner", local, online: () => online,
    api: {
      list: (kind) => page(kind === "reading" ? [remote] : []),
      get: () => ({ record: remote }),
      mutate(command) { sent.push(command); },
    },
  });
  t.after(sync.stop);
  sync.start();
  await eventually(() => sync.status() === "synced");
  online = false;
  const parent = sync.enqueue({ kind: "reading", id: "s:s3", action: "set", expectedVersion: 1, data: { lastReadAt: 200 } });
  const expected = sync.nextVersion("reading", "s:s3");
  assert.equal(expected, 2);
  local.removeItem(local.key(0));
  const winner = makeRecord("reading", "s:s3", { studied: true, studiedVersion: "r2", lastReadAt: 300 }, 2);
  remote = winner;
  const pending = sync.enqueue({ kind: "reading", id: "s:s3", action: "set", expectedVersion: expected, data: { studied: false } });
  assert.notEqual(parent, pending);
  online = true;
  sync.wake({ force: true });
  await eventually(() => sync.record("reading", "s:s3")?.version === 2);
  assert.equal(sync.pending()[0].reason, "dependency_conflict");
  assert.equal(sync.pending()[0].command.operationId, pending);
  assert.deepEqual(sync.pending()[0].command.data, { studied: false });
  assert.deepEqual(sent, []);
  assert.deepEqual(remote, winner);
});

test("uma revisão projetada não escolhe arbitrariamente entre dois predecessores de abas concorrentes", async (t) => {
  const local = storage();
  const sync = createLearningSync({ subject: "learner", local, online: () => false, api: {} });
  t.after(sync.stop);
  sync.enqueue(favorite("s:ec2", true));
  sync.enqueue(favorite("s:ec2", false));
  assert.equal(sync.nextVersion("favorite", "s:ec2"), 1);
  const dependent = sync.enqueue(favorite("s:ec2", true, 1));
  const saved = sync.pending("favorite", "s:ec2").find(({ command }) => command.operationId === dependent);
  assert.equal(saved.status, "conflict");
  assert.equal(saved.reason, "dependency_conflict");
  assert.equal(saved.after, undefined);
});

test("um UUID substituído no mesmo slot não toma o lugar do predecessor que a aba observou", (t) => {
  const local = storage();
  const sync = createLearningSync({ subject: "learner", local, online: () => false, api: {} });
  t.after(sync.stop);
  const original = sync.enqueue(favorite("s:ec2", true));
  const slot = local.key(0);
  const record = JSON.parse(local.getItem(slot));
  record.command = { ...record.command, operationId: crypto.randomUUID(), data: { active: false } };
  local.setItem(slot, JSON.stringify(record));
  const dependent = sync.enqueue(favorite("s:ec2", true, 1));
  const saved = sync.pending("favorite", "s:ec2").find(({ command }) => command.operationId === dependent);
  assert.notEqual(record.command.operationId, original);
  assert.equal(saved.status, "conflict");
  assert.equal(saved.reason, "dependency_conflict");
});
