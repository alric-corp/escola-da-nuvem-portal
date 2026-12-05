import assert from "node:assert/strict";
import test from "node:test";
import { createStudyJourneyStorage, migrateStudyJourney, parseStudyGoals, studyJourneyStorageKey } from "../frontend/study-journey-storage.js";

const emptyGoals = { flashcardsPerDay: null, contentsPerWeek: null, examsPerWeek: null, examDate: null };
const empty = { contents: {}, lastViewed: null, goals: emptyGoals, goalsRevision: 0 };

function fixture() {
  const rows = new Map();
  const reservations = new Map();
  const local = {
    getItem: (key) => rows.get(key) ?? null,
    setItem: (key, value) => rows.set(key, value),
  };
  const locks = {
    request: (key, apply) => {
      const next = (reservations.get(key) ?? Promise.resolve()).then(apply);
      reservations.set(key, next.catch(() => {}));
      return next;
    },
  };
  const open = (options = {}) => createStudyJourneyStorage({
    ownerId: "account-1", certificationId: "clf-c02", clock: () => 1_000, local, locks, ...options,
  });
  return { rows, open };
}

test("metas vazias são opcionais, números e datas são validados", () => {
  assert.deepEqual(parseStudyGoals({}), emptyGoals);
  assert.deepEqual(parseStudyGoals({ flashcardsPerDay: " 18 ", contentsPerWeek: "3", examsPerWeek: 1, examDate: "2028-02-29" }), {
    flashcardsPerDay: 18, contentsPerWeek: 3, examsPerWeek: 1, examDate: "2028-02-29",
  });
  for (const examDate of ["2027-02-29", "2028-04-31", "0000-01-01", "2028-5-01"]) {
    assert.equal(parseStudyGoals({ examDate }), null);
  }
  for (const flashcardsPerDay of [0, true, [], "1.5", -1, Infinity, "1e2", 1_000]) {
    assert.equal(parseStudyGoals({ flashcardsPerDay }), null);
  }
});

test("visitas, favoritos e estudo explícito são independentes entre novas instâncias", async () => {
  const { open, rows } = fixture();
  const journey = open();
  assert.deepEqual(journey.read(), empty);
  assert.equal(journey.warning(), false);
  await journey.visit("s:s3");
  assert.deepEqual(journey.read().lastViewed, { key: "s:s3", at: 1_000 });
  assert.deepEqual(journey.read().contents, {});
  await open({ clock: () => 2_000 }).visit("s:s3");
  assert.equal(journey.read().lastViewed.at, 1_000, "re-renderizar a mesma ficha não regrava a consulta");
  await journey.setFavorite("s:s3", true);
  assert.deepEqual(journey.read().contents["s:s3"], { favorite: true, studiedAt: null });
  await journey.setStudied("s:s3", true);
  await open({ clock: () => 3_000 }).setStudied("s:s3", true);
  assert.deepEqual(open().read().contents["s:s3"], { favorite: true, studiedAt: 1_000 });
  await journey.setStudied("s:s3", false);
  assert.deepEqual(open().read().contents["s:s3"], { favorite: true, studiedAt: null });
  await journey.setFavorite("s:s3", false);
  assert.deepEqual(open().read().contents, {});
  assert.deepEqual([...rows.keys()], [journey.storageKey]);
});

test("isolamento separa contas, certificações e dados transitórios", async () => {
  const { open } = fixture();
  const primary = open();
  await primary.setStudied("f:identidades", true);
  await primary.saveGoals({ examsPerWeek: 2 }, 0);
  assert.deepEqual(open({ ownerId: "account-2" }).read(), empty);
  assert.deepEqual(open({ certificationId: "aif-c01" }).read(), empty);
  const demo = open({ memoryOnly: true });
  assert.deepEqual(demo.read(), empty);
  assert.equal(demo.warning(), true);
  await demo.setFavorite("c:armazenamento", true);
  assert.deepEqual(demo.read().contents["c:armazenamento"], { favorite: true, studiedAt: null });
  assert.equal(primary.read().contents["c:armazenamento"], undefined);
  assert.equal(studyJourneyStorageKey("account-1", "CLF-C02"), null);
  assert.notEqual(studyJourneyStorageKey("x:account", "clf-c02"), studyJourneyStorageKey("x%3Aaccount", "clf-c02"));
});

test("operações concorrentes preservam sinalizações e impedem regressão de metas e última consulta", async () => {
  const { open } = fixture();
  const a = open();
  const b = open({ clock: () => 2_000 });
  const oldGoals = a.read().goalsRevision;
  await Promise.all([a.setFavorite("s:ec2", true), b.setStudied("s:ec2", true), a.setStudied("c:armazenamento", true)]);
  assert.deepEqual(b.read().contents, {
    "s:ec2": { favorite: true, studiedAt: 2_000 },
    "c:armazenamento": { favorite: false, studiedAt: 1_000 },
  });
  await Promise.all([b.visit("f:infraestrutura-global"), a.visit("s:ec2")]);
  assert.deepEqual(a.read().lastViewed, { key: "f:infraestrutura-global", at: 2_000 });
  await b.saveGoals({ flashcardsPerDay: 12 }, oldGoals);
  const stale = await a.saveGoals({ flashcardsPerDay: 6 }, oldGoals);
  assert.equal(stale.status, "stale");
  assert.equal(stale.snapshot.goals.flashcardsPerDay, 12);
  assert.equal(stale.snapshot.goalsRevision, 1);
  await a.saveGoals({ flashcardsPerDay: "", contentsPerWeek: 3 }, stale.snapshot.goalsRevision);
  assert.deepEqual(b.read().goals, { ...emptyGoals, contentsPerWeek: 3 });
});

test("versão editorial explícita invalida apenas a marcação de estudo daquele conteúdo", async () => {
  const { open } = fixture();
  const original = open({ contentVersions: new Map([["s:ec2", "r1"]]) });
  await original.setStudied("s:ec2", true);
  await original.setFavorite("s:ec2", true);
  await original.setStudied("s:s3", true);
  const revised = open({ clock: () => 2_000, contentVersions: new Map([["s:ec2", "r2"]]) });
  assert.deepEqual(revised.read().contents, {
    "s:ec2": { favorite: true, studiedAt: null },
    "s:s3": { favorite: false, studiedAt: 1_000 },
  });
  await revised.setStudied("s:ec2", true);
  assert.deepEqual(revised.read().contents["s:ec2"], { favorite: true, studiedAt: 2_000 });
  assert.deepEqual(original.read().contents["s:ec2"], { favorite: true, studiedAt: null });
});

test("dados inválidos são descartados e o conteúdo válido continua editável", async () => {
  const { open, rows } = fixture();
  const journey = open();
  rows.set(journey.storageKey, "{broken");
  assert.deepEqual(journey.read(), empty);
  rows.set(journey.storageKey, JSON.stringify({ schema: 2, goals: { examsPerWeek: 2 } }));
  assert.deepEqual(journey.read(), empty);
  rows.set(journey.storageKey, JSON.stringify({
    schema: 1, lastViewed: { key: "./outro", at: 1_000 },
    contents: { "s:s3": { favorite: true, studiedAt: "2" }, "s:": { favorite: true }, "wrong": {} },
    goals: { examsPerWeek: "many" }, goalsRevision: -1,
  }));
  assert.deepEqual(journey.read(), { ...empty, contents: { "s:s3": { favorite: true, studiedAt: null } } });
  assert.equal((await journey.setFavorite("__proto__", true)).status, "invalid");
  assert.equal((await journey.setStudied("s:s3", "true")).status, "invalid");
  assert.equal((await journey.visit("https://example.com")).status, "invalid");
  await journey.setStudied("s:s3", true);
  assert.deepEqual(open().read().contents["s:s3"], { favorite: true, studiedAt: 1_000 });
});

test("falhas de leitura, escrita e ausência de Web Locks mantêm estado em memória sem sobrescrever dados", async () => {
  const { open } = fixture();
  const fail = () => { throw new Error("storage blocked"); };
  const privateWindow = open({ local: { getItem: fail } });
  assert.deepEqual(privateWindow.read(), empty);
  assert.equal(privateWindow.warning(), true);
  await privateWindow.setFavorite("s:s3", true);
  assert.equal(privateWindow.read().contents["s:s3"].favorite, true);

  const full = open({ local: { getItem: () => null, setItem: fail } });
  await full.setStudied("s:s3", true);
  assert.equal(full.warning(), true);
  assert.equal(full.read().contents["s:s3"].studiedAt, 1_000);

  const persistent = open();
  await persistent.setFavorite("s:ec2", true);
  const noLock = open({ locks: null });
  assert.equal(noLock.warning(), true);
  assert.equal(noLock.read().contents["s:ec2"].favorite, true);
  await noLock.setStudied("s:ec2", true);
  assert.equal(noLock.read().contents["s:ec2"].studiedAt, 1_000);
  assert.equal(persistent.read().contents["s:ec2"].studiedAt, null);
});

function remoteFixture() {
  const previous = new Map(), pending = [], imports = [];
  const record = (kind, id) => previous.get(kind + ":" + id);
  const sync = {
    subject: "account-1",
    certification: "clf-c02",
    records: (kind) => [...previous.values()].filter((item) => item.kind === kind),
    record,
    pending: (kind) => pending.filter(({ command }) => command.kind === kind),
    nextVersion: (kind, id) => (record(kind, id)?.version ?? 0) +
      pending.filter(({ command, status }) => command.kind === kind && command.id === id && status === "queued").length,
    enqueue: (command, { optimistic } = {}) => {
      pending.push({ command, optimistic, status: "queued" });
      return "pending";
    },
    importRecord: async (kind, id, data) => imports.push({ kind, id, data }),
  };
  return { sync, pending, imports,
    adopt: (kind, id, version, data) => previous.set(kind + ":" + id, { kind, id, version, data }) };
}

test("progresso remoto mantém data, versão e última consulta independentes e respeita remoções", async () => {
  const { rows, open } = fixture();
  const { sync, adopt, pending } = remoteFixture();
  const key = "f:identidades";
  adopt("reading", key, 2, { studied: true, studiedAt: 500, studiedVersion: "r1", lastReadAt: 800 });
  adopt("favorite", key, 2, { active: false });
  const initial = open({ local: null, sync, contentVersions: new Map([[key, "r1"]]) });
  assert.deepEqual(initial.read().contents[key], { favorite: false, studiedAt: 500 });
  assert.deepEqual(initial.read().lastViewed, { key, at: 800 });

  const revised = open({ sync, contentVersions: new Map([[key, "r2"]]) });
  assert.equal(revised.read().contents[key], undefined);
  await revised.visit(key);
  assert.equal(revised.read().contents[key], undefined);
  await revised.setStudied(key, true);
  assert.deepEqual(pending.map(({ command }) => [command.expectedVersion, command.data]), [
    [2, { lastReadAt: 1000 }],
    [3, { studied: true, studiedVersion: "r2" }],
  ]);
  assert.equal(revised.read().contents[key].studiedAt, 1000);
  adopt("reading", key, 4, { studied: true, studiedAt: 1010, studiedVersion: "r2", lastReadAt: 1000 });
  assert.equal(revised.read().contents[key].studiedAt, 1010);

  await revised.setStudied(key, false);
  assert.equal(revised.read().contents[key], undefined);
  adopt("reading", key, 6, { studied: false, lastReadAt: 1000 });
  assert.equal(revised.read().contents[key], undefined);
  assert.equal(JSON.parse(rows.get(revised.storageKey)).contents[key], undefined);
});

test("edição de metas captura a revisão remota, respeita o formulário e aceita a remoção", async () => {
  const { open } = fixture();
  const { sync, adopt, pending } = remoteFixture();
  const data = (value) => ({ schemaVersion: 1, category: "goal", value });
  const id = "study-goals";
  adopt("journey", id, 2, data({ ...emptyGoals, contentsPerWeek: 3, examDate: "2028-02-29" }));
  const store = open({ sync });
  const before = store.read();
  assert.equal(before.goals.examDate, "2028-02-29");
  adopt("journey", id, 3, data({ ...before.goals, examsPerWeek: 2 }));
  assert.equal((await store.saveGoals({ examsPerWeek: 5 }, before.goalsRevision)).status, "stale");
  assert.deepEqual(pending, []);
  await store.saveGoals(emptyGoals, store.read().goalsRevision);
  assert.equal(pending[0].command.expectedVersion, 3);
  assert.deepEqual(pending[0].command.data, data(emptyGoals));
  assert.deepEqual(store.read().goals, emptyGoals);
});

test("migra somente a conta atual, preserva versão e não converte ausências em remoções", async () => {
  const { rows, open } = fixture();
  const { sync, imports } = remoteFixture();
  const legacy = {
    schema: 1,
    contents: {
      "s:ec2": { favorite: false, studiedAt: 500, studiedVersion: "r1" },
      "s:lambda": { favorite: true },
      "s:s3": { favorite: true },
      "c:arquitetura": { favorite: true },
    },
    goals: { ...emptyGoals, examDate: "2028-02-29" },
    goalsRevision: 3,
    lastViewed: { key: "s:s3", at: 800 },
    remoteWrites: { "favorite:c:arquitetura": true },
  };
  const storage = { getItem: (key) => rows.get(key) };
  rows.set(open().storageKey, JSON.stringify(legacy));
  rows.set(open({ ownerId: "other" }).storageKey, JSON.stringify({
    ...legacy, contents: { "f:privado": { favorite: true } },
  }));
  await migrateStudyJourney(sync, storage);
  assert.deepEqual(imports, [
    { kind: "favorite", id: "s:lambda", data: { active: true } },
    { kind: "favorite", id: "s:s3", data: { active: true } },
    { kind: "reading", id: "s:ec2", data: { studied: true, studiedAt: 500, studiedVersion: "r1" } },
    { kind: "reading", id: "s:s3", data: { lastReadAt: 800 } },
    { kind: "journey", id: "study-goals", data: { schemaVersion: 1, category: "goal", value: legacy.goals } },
  ]);
  assert.deepEqual(JSON.parse(rows.get(open().storageKey)), legacy);
});

test("após desativar a sincronização, uma desmarcação explícita fica disponível para conciliação", async () => {
  const { rows, open } = fixture();
  const { sync, imports } = remoteFixture();
  const enabled = open({ sync });
  await enabled.setFavorite("s:sqs", true);
  await enabled.setStudied("s:sqs", true);
  const disabled = open();
  await disabled.setFavorite("s:sqs", false);
  await disabled.setStudied("s:sqs", false);
  assert.equal(disabled.read().contents["s:sqs"], undefined);

  await migrateStudyJourney(sync, { getItem: (key) => rows.get(key) });
  assert.deepEqual(imports, [
    { kind: "favorite", id: "s:sqs", data: { active: false } },
    { kind: "reading", id: "s:sqs", data: { studied: false } },
  ]);
});

test("fila indisponível registra apenas o fallback local e preserva a remoção já confirmada", async () => {
  const { rows, open } = fixture();
  const { sync, adopt, pending } = remoteFixture();
  sync.enqueue = () => null;
  const key = "s:sqs";
  adopt("favorite", key, 2, { active: false });
  adopt("reading", key, 2, { studied: false });
  const store = open({ sync });

  assert.equal((await store.setFavorite(key, true)).status, "local-only");
  assert.equal((await store.setStudied(key, true)).status, "local-only");
  assert.equal((await store.visit(key)).status, "local-only");
  assert.equal((await store.saveGoals({ examsPerWeek: 4 }, store.read().goalsRevision)).status, "local-only");
  assert.equal(store.read().contents[key], undefined, "remoções remotas continuam valendo");
  assert.deepEqual(pending, []);
  const fallback = JSON.parse(rows.get(store.storageKey));
  assert.equal(fallback.contents[key].favorite, true);
  assert.equal(fallback.contents[key].studiedAt, 1000);
  assert.equal(fallback.goals.examsPerWeek, 4);
  assert.deepEqual(fallback.lastViewed, { key, at: 1000 });
});
