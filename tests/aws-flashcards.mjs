import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { buildFlashcards, flashMatrix } from "../scripts/build-flashcards.mjs";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import { createLearningSync } from "../frontend/learning-sync.js";
import {
  cardsForMistakes, day, flashCardKey, flashcardsForTopics, flashForecast, flashSessionPlan, flashSessionSchema, flashSessionSummary, flashStateBreakdown,
  flashStats, matchingFlashcards, minute, nextFlashReview, recordFlashcardOutcome, reviewSchedule, selectFlashcards,
} from "../frontend/aws-flashcards.js";
import {
  createFlashStorage, flashReviewImports, flashStoragePrefix, mirrorConfirmedFlashReviews, restoreFlashReview, restoreFlashSession,
} from "../frontend/aws-flashcards-storage.js";

const when = Date.parse("2026-12-04T18:00:00.000Z");
const fixtureCard = { id: "teste-cartao", version: 1, category: "compute", domain: "3", refs: ["s:ec2"] };

function memoryStore() {
  const entries = new Map();
  return {
    get length() { return entries.size; },
    key: (index) => [...entries.keys()][index] ?? null,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  };
}

function serialLocks() {
  const tails = new Map();
  return {
    request(key, work) {
      const next = (tails.get(key) ?? Promise.resolve()).then(work);
      tails.set(key, next.catch(() => {}));
      return next;
    },
  };
}

const browserStore = () => ({
  ownerId: "aluna-uid", certificationId: "clf-c02",
  local: memoryStore(), session: memoryStore(), locks: serialLocks(),
});

test("o catálogo cobre cada serviço, fundamento e comparação e a matriz vem da mesma fonte", () => {
  const deck = buildFlashcards();
  const expected = { s: 111, f: 34, c: 30 };
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map((kind) => [
    kind, Object.keys(deck.references).filter((ref) => ref.startsWith(kind + ":")).length,
  ])), expected);
  assert.deepEqual(new Set(deck.cards.map(({ domain }) => domain)), new Set(["1", "2", "3", "4"]));
  assert.ok(deck.cards.length >= 200);
  assert.equal(new Set(deck.cards.map(({ id }) => id)).size, deck.cards.length);
  assert.equal(readFileSync(new URL("../docs/matriz-flashcards-clf-c02.tsv", import.meta.url), "utf8"), flashMatrix(deck));
  assert.deepEqual(deck.cards.filter(({ refs }) => refs.includes("c:ferramentas-de-transferencia")).map(({ id }) => id),
    ["svc-storage-gateway-smb-local"]);
  for (const [ref, { count, path }] of Object.entries(deck.references)) {
    assert.ok(count > 0, ref);
    assert.equal(count, deck.cards.filter(({ refs }) => refs.includes(ref)).length, ref);
    const route = resolveAwsLibraryRoute(path);
    assert.equal(route.unknown, false, ref);
    assert.equal(route.service?.slug ?? route.foundation ?? route.comparison, ref.slice(2), ref);
  }
  for (const card of deck.cards) {
    assert.ok(deck.categories.some(({ id }) => id === card.category), card.id);
    assert.equal(card.certification, "clf-c02");
    assert.ok(card.sources.every(({ url }) => new URL(url).protocol === "https:"), card.id);
    assert.ok(card.sources.length, card.id);
  }
});

test("o build rejeita textos incompletos, repetição, versões e referências inválidas", () => {
  const row = ["teste-cartao", "3.3", "definicao", "O que uma AMI descreve?",
    "A imagem para iniciar uma instância.", "Uma AMI serve de base para o EC2.", ["s:ec2"]];
  const build = (rows) => buildFlashcards(rows, { requireCoverage: false });
  assert.equal(build([row]).cards[0].version, 1);
  assert.equal(build([[...row, undefined, 2]]).cards[0].version, 2);
  assert.throws(() => build([[...row, undefined, 0]]), /metadados inválidos/);
  assert.throws(() => build([[...row, undefined, "2"]]), /metadados inválidos/);
  assert.throws(() => build([[...row.slice(0, 4), "", ...row.slice(5)]]), /Cartão incompleto/);
  assert.throws(() => build([row, row]), /ID duplicado/);
  assert.throws(() => build([row, ["outro", ...row.slice(1)]]), /Pergunta repetida/);
  assert.throws(() => build([[...row.slice(0, 6), ["s:inexistente"]]]), /canônicos inválidos/);
  assert.throws(() => build([[...row, "https://aws.amazon.com.example.org/doc"]]), /Referência oficial inválida/);
  assert.throws(() => buildFlashcards([row]), /Conteúdos sem cartão/);
});

test("lembrança avança exatamente pela progressão e permanece no teto", () => {
  let previous;
  const delays = [...reviewSchedule.stages, 90];
  for (const [i, days] of delays.entries()) {
    const actualReview = (previous?.dueAt ?? when) + i * minute;
    const review = nextFlashReview(previous, "recalled", actualReview);
    assert.equal(review.stage, Math.min(i, 6));
    assert.equal(review.reviewedAt, actualReview);
    assert.equal(review.dueAt, actualReview + days * day);
    assert.equal(review.count, i + 1);
    previous = review;
  }
  assert.deepEqual(delays, [1, 3, 7, 14, 30, 60, 90, 90]);
});

test("dificuldade encurta o intervalo sem promoção e um lapso volta à recuperação", () => {
  const freshHard = nextFlashReview(null, "hard", when);
  assert.deepEqual(freshHard, { stage: -1, rating: "hard", reviewedAt: when, dueAt: when + 12 * 60 * minute, count: 1 });
  const first = nextFlashReview(null, "recalled", when);
  const promoted = nextFlashReview(first, "recalled", first.dueAt);
  const difficult = nextFlashReview(promoted, "hard", promoted.dueAt + day);
  assert.equal(difficult.stage, promoted.stage);
  assert.equal(difficult.dueAt - difficult.reviewedAt, 1.5 * day);
  const miss = nextFlashReview(difficult, "missed", difficult.dueAt);
  const missAgain = nextFlashReview(miss, "missed", miss.dueAt);
  for (const record of [miss, missAgain]) {
    assert.equal(record.stage, -1);
    assert.equal(record.dueAt - record.reviewedAt, 10 * minute);
  }
  assert.equal(missAgain.count, difficult.count + 2);
  const recall = nextFlashReview(missAgain, "recalled", missAgain.dueAt);
  assert.equal(recall.stage, 0);
  assert.equal(recall.dueAt - recall.reviewedAt, day);
  assert.equal(nextFlashReview(null, "outro", when), null);
  assert.equal(nextFlashReview(null, "recalled", 0), null);
});

test("timestamps atravessam a virada do dia e um relógio atrasado preserva a última revisão", () => {
  const closeToMidnight = Date.parse("2026-12-04T23:55:00-03:00");
  const missed = nextFlashReview(null, "missed", closeToMidnight);
  assert.equal(missed.dueAt, Date.parse("2026-12-05T00:05:00-03:00"));
  const rollback = nextFlashReview(missed, "recalled", closeToMidnight - day);
  assert.equal(rollback.reviewedAt, missed.reviewedAt);
  assert.equal(rollback.dueAt, missed.reviewedAt + day);

  const localMidnight = new Date(2026, 11, 5).getTime();
  const early = [{ id: "ontem" }, { id: "hoje" }, { id: "novo" }];
  const progress = new Map([
    ["ontem", { reviewedAt: localMidnight - 1, dueAt: localMidnight }],
    ["hoje", { reviewedAt: localMidnight, dueAt: localMidnight + day }],
  ]);
  assert.deepEqual(flashStats(early, progress, localMidnight), {
    newCards: 1, today: 1, due: 1, upcoming: [localMidnight + day],
  });
});

test("a fila diária serve o vencido, limita cartões novos e alterna quando há variedade próxima", () => {
  const many = Array.from({ length: 22 }, (_, i) => ({
    id: "cartao-" + String(i).padStart(2, "0"),
    domain: i === 2 ? "4" : "3", category: i === 2 ? "financial" : "storage",
  }));
  const progress = new Map(many.slice(0, 5).map(({ id }, i) => [id, { dueAt: when - 5 + i }]));
  progress.set(many[5].id, { dueAt: when + minute });
  const daily = selectFlashcards(many, "daily", progress, when, 20);
  assert.equal(daily.length, 15);
  assert.equal(daily[0], many[0]);
  assert.equal(daily[1], many[2]);
  assert.deepEqual(new Set(daily.slice(0, 5)), new Set(many.slice(0, 5)));
  assert.ok(daily.slice(5).every(({ id }) => !progress.has(id)));
  assert.ok(!daily.includes(many[5]));
  assert.equal(selectFlashcards(many, "free", progress, when, 10).length, 10);
  assert.equal(selectFlashcards(many, "free", progress, when, 30).length, 22);
  assert.deepEqual(selectFlashcards(many, "daily", progress, when, 11), []);
});

test("filtros da Biblioteca e dificuldades usam vínculos canônicos sem duplicar um erro por cartão", () => {
  const sample = [
    { id: "z", category: "compute", domain: "3", search: "Amazon EC2 máquinas", refs: ["s:ec2", "f:computacao-na-aws"] },
    { id: "a", category: "financial", domain: "4", search: "Cobrança EC2", refs: ["s:ec2", "f:modelos-de-compra"] },
    { id: "b", category: "storage", domain: "3", search: "Objetos em bucket", refs: ["s:s3"] },
  ];
  const wrongQuestions = new Map([
    ["bank-v1/123", ["s:ec2", "f:computacao-na-aws", "s:ec2"]],
    ["bank-v1/124", ["f:computacao-na-aws"]],
  ]);
  const misses = cardsForMistakes(sample, wrongQuestions);
  const noneReviewed = new Map();
  assert.deepEqual([...misses], [["z", 2], ["a", 1]]);
  const mistakes = matchingFlashcards(sample, { mode: "mistakes" }, misses);
  assert.deepEqual(selectFlashcards(mistakes, "mistakes", noneReviewed, when, 10, misses), sample.slice(0, 2));
  assert.equal(noneReviewed.size, 0);
  assert.deepEqual(matchingFlashcards(sample, { mode: "related", refs: ["s:ec2", "f:computacao-na-aws"] }, misses), sample.slice(0, 2));
  assert.deepEqual(matchingFlashcards(sample, { mode: "category", category: "storage" }, misses), [sample[2]]);
  assert.deepEqual(matchingFlashcards(sample, { mode: "domain", domain: "4" }, misses), [sample[1]]);
  assert.deepEqual(matchingFlashcards(sample, { mode: "free", query: "maquinas ec2", category: "compute", domain: "3" }, misses), [sample[0]]);
});

test("duas abas serializam avaliações, detectam visão antiga e repetem uma confirmação sem contar duas vezes", async () => {
  const options = browserStore();
  const first = createFlashStorage(options);
  const second = createFlashStorage({ ...options, session: memoryStore() });
  const before = first.review(fixtureCard);
  const now = () => when;
  const results = await Promise.all([
    first.rate(fixtureCard, before, "recalled", "operacao-1", now),
    second.rate(fixtureCard, before, "hard", "operacao-2", now),
  ]);
  assert.deepEqual(results.map(({ status }) => status), ["saved", "stale"]);
  const latest = second.review(fixtureCard);
  assert.equal(latest.count, 1);
  assert.equal(latest.rating, "recalled");
  assert.equal((await first.rate(fixtureCard, before, "recalled", "operacao-1", now)).status, "already");
  assert.equal(first.review(fixtureCard).count, 1);
  const updated = await second.rate(fixtureCard, latest, "hard", "operacao-3", () => when + day);
  assert.equal(updated.status, "saved");
  assert.equal(first.review(fixtureCard).count, 2);
});

test("outra conta, certificação e versão têm progresso independente e uma revisão reload usa o registro persistido", async () => {
  const options = browserStore();
  const storage = createFlashStorage(options);
  const now = () => when;
  await storage.rate(fixtureCard, null, "recalled", "operacao", now);
  const reloaded = createFlashStorage(options);
  assert.equal(reloaded.review(fixtureCard).version, 1);
  assert.equal(reloaded.review(fixtureCard).reviewedAt, when);
  assert.equal(createFlashStorage({ ...options, ownerId: "outra-aluna" }).review(fixtureCard), null);
  assert.equal(createFlashStorage({ ...options, certificationId: "outro-exame" }).review(fixtureCard), null);
  const nextVersion = { ...fixtureCard, version: 2 };
  assert.equal(reloaded.review(nextVersion), null);
  assert.equal((await reloaded.rate(nextVersion, null, "recalled", "operacao-nova", now)).record.count, 1);
  assert.equal(storage.review(fixtureCard).token, "operacao");
  const sameVersion = { ...fixtureCard, question: "Ajuste editorial sem mudança de sentido" };
  assert.equal(storage.review(sameVersion).count, 1);
});

test("sessões são recuperadas na aba, validadas e rejeitam cartões de versões incompatíveis", () => {
  const options = browserStore();
  const active = createFlashStorage(options);
  const queue = [flashCardKey(fixtureCard)];
  const known = new Map([[queue[0], fixtureCard]]);
  const session = { schema: 1, id: "sessao-teste", focus: true, queue, outcomes: ["recalled"], finished: false };
  active.saveSession(session);
  assert.deepEqual(createFlashStorage(options).loadSession(known), { ...session, schema: flashSessionSchema, reentries: [] });
  assert.equal(createFlashStorage({ ...options, session: memoryStore() }).loadSession(known), null);
  assert.equal(createFlashStorage({ ...options, ownerId: "outro-uid" }).loadSession(known), null);
  assert.equal(createFlashStorage({ ...options, certificationId: "outro-exame" }).loadSession(known), null);
  const revisedCard = { ...fixtureCard, version: 2 };
  const newRevision = new Map([[flashCardKey(revisedCard), revisedCard]]);
  assert.equal(createFlashStorage(options).loadSession(newRevision), null);
  assert.equal(restoreFlashSession(JSON.stringify({ ...session, queue: [...queue, ...queue] }), known), null);
  assert.equal(restoreFlashSession(JSON.stringify({ ...session, outcomes: ["invalid"] }), known), null);
  active.saveSession(null);
  assert.equal(createFlashStorage(options).loadSession(known), null);
});

test("#350: sessão de 50 cartões retoma a fila e aceita a sessão legada de 30", () => {
  const options = browserStore();
  const active = createFlashStorage(options);
  const keys = Array.from({ length: 51 }, (_, i) => `cartao-${i + 1}.v1`);
  const known = new Map(keys.map((key) => [key, {}]));
  const outcomes = Array(30).fill("recalled");
  const session = { schema: flashSessionSchema, id: "sessao-intensiva", queue: keys.slice(0, 50), outcomes,
    practice: [keys[30]], focus: false, finished: false, reentries: [] };
  active.saveSession(session);
  const restored = createFlashStorage(options).loadSession(known);
  assert.deepEqual(restored, session);
  assert.deepEqual(flashSessionPlan(restored).next, { key: keys[30], attempt: 0 });
  assert.equal(flashSessionPlan(restored).remaining, 20);
  assert.equal(restoreFlashSession(JSON.stringify({ ...session, queue: keys }), known), null);

  const legacy = { schema: 1, id: "sessao-legada", queue: keys.slice(0, 30), outcomes: outcomes.slice(0, 5),
    focus: true, finished: false };
  active.saveSession(legacy);
  assert.deepEqual(createFlashStorage(options).loadSession(known), { ...legacy, schema: flashSessionSchema, reentries: [] });
});

function replaySession(ratings, count) {
  const queue = Array.from({ length: count }, (_, i) => `cartao-${i + 1}.v1`);
  const session = { schema: flashSessionSchema, id: "reaprender", queue, outcomes: [], practice: [],
    focus: true, finished: false, reentries: [] };
  const visits = [];
  for (const rating of ratings) {
    const { next } = flashSessionPlan(session);
    assert.ok(next, "a sessão encerrou antes do último caso esperado");
    visits.push([queue.indexOf(next.key) + 1, next.attempt]);
    recordFlashcardOutcome(session, next, rating);
  }
  return { session, visits, plan: flashSessionPlan(session) };
}

test("o retorno espera três cartões distintos e antecipa para o fim das filas curtas", () => {
  const orders = [[1, 1], [1, 2, 1], [1, 2, 3, 1], [1, 2, 3, 4, 1], [1, 2, 3, 4, 1, 5]];
  for (const [index, order] of orders.entries()) {
    const { session, visits, plan } = replaySession(["missed", ...order.slice(1).map(() => "recalled")], index + 1);
    assert.deepEqual(visits.map(([id]) => id), order);
    assert.equal(session.outcomes.length, index + 1, "o retorno não duplica a primeira avaliação");
    assert.equal(session.reentries[0].after, Math.min(index + 1, 4));
    assert.deepEqual(plan, { next: null, remaining: 0, exhausted: 0 });
  }
});

test("lembrança parcial mantém a reaprendizagem e só Lembrei recupera antes da cota", () => {
  for (const [ratings, attempts, exhausted] of [
    [["recalled"], [0], 0],
    [["hard"], [0], 0],
    [["missed", "recalled"], [0, 1], 0],
    [["missed", "hard", "recalled"], [0, 1, 2], 0],
    [["missed", "missed", "missed"], [0, 1, 2], 1],
    [["missed", "hard", "hard"], [0, 1, 2], 1],
  ]) {
    const { visits, plan } = replaySession(ratings, 1);
    assert.deepEqual(visits.map(([, attempt]) => attempt), attempts);
    assert.deepEqual(plan, { next: null, remaining: 0, exhausted });
  }
});

test("esquecer todos os cartões termina com no máximo três passagens por identidade", () => {
  for (const count of [1, 2, 3, 4, 5, 30]) {
    const { session, visits, plan } = replaySession(Array(count * 3).fill("missed"), count);
    for (let id = 1; id <= count; id++) {
      assert.deepEqual(visits.filter(([key]) => key === id).map(([, attempt]) => attempt), [0, 1, 2]);
    }
    assert.equal(session.outcomes.length, count);
    assert.deepEqual(plan, { next: null, remaining: 0, exhausted: count });
  }
});

test("sessão v2 recarrega os retornos e recusa a terceira reentrada, a identidade estranha e o retorno após recuperação", () => {
  const { session } = replaySession(["missed", "hard"], 1);
  const [key] = session.queue;
  const known = new Map([[key, {}]]);
  const restore = (value) => restoreFlashSession(JSON.stringify(value), known);
  const restored = restore(session);
  assert.deepEqual(restored, session);
  assert.deepEqual(flashSessionPlan(restored).next, { key, attempt: 2 });
  const [first] = session.reentries;
  assert.equal(restore({ ...session, reentries: [first, first, first] }), null);
  assert.equal(restore({ ...session, reentries: [{ ...first, key: "estranho.v1" }] }), null);
  assert.equal(restore({ ...session, reentries: [{ ...first, rating: "recalled" }, first] }), null);
  assert.equal(restore({ ...session, reentries: [{ ...first, after: 0 }] }), null);
});

test("storage corrompido ou indisponível mantém a sessão de estudo utilizável", async () => {
  const options = browserStore();
  const key = flashStoragePrefix(options.ownerId, options.certificationId) + "." + flashCardKey(fixtureCard);
  options.local.setItem(key, "{corrompido");
  const broken = createFlashStorage(options);
  assert.equal(broken.review(fixtureCard), null);
  assert.equal(broken.hasLocalProgress([fixtureCard]), true, "chave lida, mesmo sem um registro válido");
  const result = await broken.rate(fixtureCard, null, "missed", "reparo", () => when);
  assert.equal(result.status, "saved");
  assert.equal(restoreFlashReview(options.local.getItem(key), 2), null);
  assert.equal(restoreFlashReview(JSON.stringify({ ...result.record, dueAt: when + 1 }), 1), null);
  assert.equal(restoreFlashReview(JSON.stringify({ ...result.record, stage: 0 }), 1), null);

  const unavailable = { getItem() { throw new Error("quota"); }, setItem() { throw new Error("quota"); } };
  const temporary = createFlashStorage({ ...options, local: unavailable, session: unavailable });
  assert.equal(temporary.review(fixtureCard), null);
  assert.equal(temporary.loadSession(new Map()), null);
  assert.deepEqual(temporary.warning(), { progress: true, session: true });
  assert.equal(temporary.hasLocalProgress([fixtureCard]), false, "falha de leitura não equivale a ausência de avaliação");
  assert.equal((await temporary.rate(fixtureCard, null, "recalled", "temporaria", () => when)).status, "saved");
  assert.equal(temporary.review(fixtureCard).count, 1);
  const demo = createFlashStorage({ ...options, memoryOnly: true });
  assert.equal(demo.hasLocalProgress([fixtureCard]), true, "progresso deliberadamente iniciado em memória");
  const noLocks = createFlashStorage({ ...options, locks: null });
  assert.equal(noLocks.warning().progress, true);
  assert.equal(noLocks.hasLocalProgress([fixtureCard]), false);
  await noLocks.rate(fixtureCard, null, "hard", "sem-lock", () => when);
  assert.equal(noLocks.review(fixtureCard).rating, "hard");
  assert.equal(broken.review(fixtureCard).rating, "missed");
});

function flashSync(ownerId) {
  const entries = new Map();
  const queue = [];
  const sync = {
    ownerId,
    entries,
    queue,
    hasLoaded: () => true,
    records: () => [...entries.values()],
    record: (kind, id) => entries.get(id),
    pending: (kind, id) => queue.filter(({ command }) => command.kind === kind && command.id === id),
    nextVersion(kind, id) {
      const version = this.record(kind, id)?.version ?? 0;
      const tail = this.pending(kind, id).findLast(({ status }) => status !== "conflict");
      return Math.max(version, tail ? tail.command.expectedVersion + 1 : 0);
    },
    enqueue(command, options = {}) {
      queue.push({ command, optimistic: options.optimistic, status: "queued" });
      return "queued-op";
    },
    async importRecord(kind, id, data) {
      this.enqueue({ kind, id, action: "import", expectedVersion: 0, data });
    },
  };
  return sync;
}

test("importa revisões antigas por sub e versão e mantém cópias divergentes na projeção local", async () => {
  const options = browserStore();
  const { local, locks, ownerId, certificationId } = options;
  const prefix = flashStoragePrefix(ownerId, certificationId);
  const id = flashCardKey(fixtureCard);
  const data = nextFlashReview(null, "hard", when);
  const record = { schema: 1, version: 1, token: "legado", ...data };
  local.setItem(`${prefix}.${id}`, JSON.stringify(record));
  const previousId = "cartao-editorial-antigo.v2";
  local.setItem(`${prefix}.${previousId}`, JSON.stringify({ ...record, version: 2 }));
  local.setItem(`${prefix}.quebrado.v1`, "{");
  local.setItem(`${prefix}.session`, "legado");
  local.setItem(`${flashStoragePrefix("outra-conta", certificationId)}.${id}`, JSON.stringify(record));

  assert.deepEqual(flashReviewImports(options), [id, previousId].map((id) => ({ kind: "flashcard", id, data })));

  const sync = flashSync(ownerId);
  const confirmed = nextFlashReview(null, "recalled", when + 200);
  sync.entries.set(id, { id, version: 2, data: confirmed });
  sync.entries.set(previousId, { id: previousId, version: 1, data });
  mirrorConfirmedFlashReviews(sync, { local, locks, certificationId });
  await locks.request(`${prefix}.${id}`, () => {});
  await locks.request(`${prefix}.${previousId}`, () => {});
  assert.deepEqual(JSON.parse(local.getItem(`${prefix}.${id}`)), record);
  assert.equal(JSON.parse(local.getItem(`${prefix}.${previousId}`)).remoteRevision, 1);
  assert.deepEqual(flashReviewImports(options), [{ kind: "flashcard", id, data }]);
  assert.deepEqual(createFlashStorage({ ...options, sync }).review(fixtureCard), {
    schema: 1, version: 1, token: "remote-2", remoteRevision: 2, ...confirmed,
  });
});

test("confirma revisão pendente com o horário aplicado pelo servidor e preserva a avaliação após recarga", async () => {
  const options = browserStore();
  const { local, locks, ownerId, certificationId } = options;
  const id = flashCardKey(fixtureCard);
  const key = `${flashStoragePrefix(ownerId, certificationId)}.${id}`;
  const sync = flashSync(ownerId);
  const first = createFlashStorage({ ...options, sync });
  const secondTab = createFlashStorage({ ...options, sync, session: memoryStore() });
  const token = "sessao-avaliacao-0";

  const pending = await first.rate(fixtureCard, null, "recalled", token, () => when);
  assert.equal(pending.status, "pending");
  assert.equal(pending.record.dueAt, when + day);
  assert.equal(local.getItem(key), null, "a cópia compatível só deve ser gravada depois de confirmar");
  assert.equal(secondTab.review(fixtureCard).count, 1);
  assert.equal((await secondTab.rate(fixtureCard, null, "hard", "noutra-aba")).status, "stale");
  assert.equal((await first.rate(fixtureCard, null, "recalled", token)).status, "already");
  assert.equal(sync.queue.length, 1);

  const applied = nextFlashReview(null, "recalled", when + 2000);
  sync.entries.set(id, { id, version: 1, data: applied });
  sync.queue.length = 0;
  mirrorConfirmedFlashReviews(sync, { local, locks, certificationId });
  await locks.request(key, () => {});

  const reloaded = createFlashStorage({ ...options, sync });
  const confirmed = reloaded.confirmation(fixtureCard, token);
  assert.equal(confirmed.status, "confirmed");
  assert.equal(confirmed.record.dueAt, when + 2000 + day);
  assert.equal(reloaded.recoveredRating(fixtureCard, token), "recalled");
  assert.equal((await reloaded.rate(fixtureCard, null, "recalled", token)).status, "already");
  assert.equal(sync.queue.length, 0);
  assert.equal(createFlashStorage(options).review(fixtureCard).dueAt, applied.dueAt);
  assert.equal(createFlashStorage({ ...options, ownerId: "outra-conta", sync }).review(fixtureCard), null);
});

test("envia estado inicial legado antes da avaliação e mantém o vencedor remoto quando há conflito", async () => {
  const options = browserStore();
  const localOnly = createFlashStorage(options);
  const legacy = await localOnly.rate(fixtureCard, null, "recalled", "legado", () => when);
  const sync = flashSync(options.ownerId);
  const storage = createFlashStorage({ ...options, sync });
  const token = "revisao-segunda";
  const rated = await storage.rate(fixtureCard, storage.review(fixtureCard), "recalled", token, () => when + day + 1);
  assert.equal(rated.record.count, 2);
  assert.deepEqual(sync.queue.map(({ command }) => [command.expectedVersion, command.action]), [[0, "import"], [1, "review"]]);
  const competing = nextFlashReview(null, "missed", when + 3000);
  const id = flashCardKey(fixtureCard);
  sync.entries.set(id, { id, version: 1, data: competing });
  for (const entry of sync.queue) entry.status = "conflict";
  assert.equal(storage.confirmation(fixtureCard, token).status, "conflict");
  assert.equal(storage.review(fixtureCard).rating, "missed");
  assert.deepEqual(localOnly.review(fixtureCard), legacy.record);
});

test("mantém a revisão revelada como pré-condição enquanto prepara a importação", async () => {
  const options = browserStore();
  const localOnly = createFlashStorage(options);
  await localOnly.rate(fixtureCard, null, "recalled", "legado", () => when);
  const sync = flashSync(options.ownerId);
  const id = flashCardKey(fixtureCard);
  sync.importRecord = async () => {
    sync.entries.set(id, { id, version: 1, data: nextFlashReview(null, "missed", when + 2000) });
  };
  const storage = createFlashStorage({ ...options, sync });
  const rated = await storage.rate(fixtureCard, storage.review(fixtureCard), "recalled", "aba-antiga", () => when + day + 1);
  assert.equal(rated.status, "stale");
  assert.equal(sync.queue.length, 0);
  assert.equal(storage.review(fixtureCard).rating, "missed");
});

test("o adaptador real repete a avaliação inteira após perda do recibo e usa a agenda retornada", async (t) => {
  const options = browserStore();
  const appliedAt = when + 4000;
  const attempts = [];
  let saved = null;
  const sync = createLearningSync({
    subject: options.ownerId, local: options.local, locks: { request: async (_, options, work) => work({}) },
    online: () => true, clock: () => when, random: () => 0,
    api: {
      list: async () => ({ items: [], nextCursor: null, serverTime: appliedAt }),
      get: async () => ({ record: saved, serverTime: appliedAt }),
      mutate: async (command) => {
        attempts.push(structuredClone(command));
        if (!saved) {
          saved = { kind: command.kind, id: command.id, version: 1, updatedAt: appliedAt,
            data: nextFlashReview(null, command.data.rating, appliedAt) };
          throw new Error("resposta perdida depois de gravar");
        }
        assert.deepEqual(command, attempts[0]);
        return { operationId: command.operationId, kind: command.kind, id: command.id, version: 1 };
      },
    },
  });
  t.after(() => sync.stop());
  const until = async (predicate) => {
    for (let left = 100; left > 0 && !predicate(); left--) await sleep(10);
    assert.ok(predicate());
  };
  const store = createFlashStorage({ ...options, sync });
  sync.start();
  await until(() => sync.hasLoaded("flashcard"));
  const token = "sessao-falha-0";
  const provisional = await store.rate(fixtureCard, null, "recalled", token, () => when);
  assert.equal(provisional.status, "pending");
  await until(() => sync.status() === "unavailable");
  assert.equal(store.confirmation(fixtureCard, token).status, "pending");

  sync.wake({ force: true });
  await until(() => sync.status() === "synced");
  assert.equal(attempts.length, 2);
  assert.equal(store.confirmation(fixtureCard, token).status, "confirmed");
  assert.equal(store.review(fixtureCard).count, 1);
  assert.equal(store.review(fixtureCard).dueAt, appliedAt + day);
});

// #119 · Previsão de 14 dias: fronteiras dos dias, conciliação, duplicidade, registros inválidos e dia de 23 horas.
test("flashForecast separa disponíveis, cada dia da janela e o que vem depois, sem contar duas vezes", () => {
  const now = new Date(2026, 5, 10, 15, 0).getTime();
  const midnight = (offset) => new Date(2026, 5, 10 + offset).getTime();
  const cards = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "sem-registro"].map((id) => ({ id }));
  const at = (dueAt) => ({ dueAt });
  const progress = new Map([
    ["a", at(now - day)], ["b", at(now)], ["c", at(now + minute)], ["d", at(midnight(1) - 1)],
    ["e", at(midnight(1))], ["f", at(midnight(14) - 1)], ["g", at(midnight(14))], ["h", at(Number.NaN)], ["i", at(now + 60 * day)],
  ]);
  const forecast = flashForecast([...cards, cards[0]], progress, now);
  assert.equal(forecast.days.length, 14);
  assert.deepEqual(forecast.days.map(({ count }) => count), [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.equal(forecast.days[0].start, midnight(0));
  assert.deepEqual([forecast.due, forecast.later, forecast.scheduled], [2, 2, 8]);
  assert.equal(forecast.due + forecast.days.reduce((sum, { count }) => sum + count, 0) + forecast.later, forecast.scheduled);
  assert.deepEqual(flashForecast(cards, new Map(), now), { due: 0, days: forecast.days.map(({ start }) => ({ start, count: 0 })), later: 0, scheduled: 0 });
});

test("flashForecast não muda a agenda recebida", () => {
  const progress = new Map([["a", { dueAt: 5_000_000_000_000, stage: 1 }]]);
  const before = JSON.stringify([...progress]);
  flashForecast([{ id: "a" }], progress, 1_700_000_000_000);
  assert.equal(JSON.stringify([...progress]), before);
});

// #119 (complemento) · Estados da agenda por domínio, atrasados e resumo da sessão. Leituras puras sobre a agenda atual:
// nenhum prazo é recalculado e nada é gravado. Datas no calendário local, como em flashForecast; dados sintéticos.
const stateClock = new Date(2026, 11, 16, 10, 0).getTime();
const stateLocal = (date, hours, minutes = 0, seconds = 0) => new Date(2026, 11, date, hours, minutes, seconds).getTime();
const stateDomains = [{ id: "1", name: "Conceitos de nuvem" }, { id: "3", name: "Tecnologia" }];
const stateCards = [
  { id: "a", version: 1, domain: "1" }, { id: "b", version: 1, domain: "1" },
  { id: "c", version: 2, domain: "3" }, { id: "d", version: 1, domain: "3" },
];
const stateRecord = (dueAt) => ({ stage: 0, rating: "recalled", reviewedAt: dueAt - day, dueAt, count: 1 });
const forecastDays = (forecast) => forecast.days.reduce((total, { count }) => total + count, 0);
const reconcileForecast = (forecast) => assert.equal(forecast.due + forecastDays(forecast) + forecast.later, forecast.scheduled);
const agendaSnapshot = (value) => JSON.stringify([...value]);

test("#119 cartão único: a primeira avaliação vira uma revisão amanhã, contada uma vez em cada leitura", () => {
  const progress = new Map([["a", nextFlashReview(null, "recalled", stateClock)]]);
  const forecast = flashForecast(stateCards, progress, stateClock);
  assert.deepEqual([forecast.due, forecast.later, forecast.scheduled, forecast.days[1].count], [0, 0, 1, 1]);
  reconcileForecast(forecast);
  const { total, domains } = flashStateBreakdown(stateCards, progress, stateClock, stateDomains);
  assert.deepEqual(total, { newCards: 3, due: 0, overdue: 0, scheduled: 1 });
  assert.deepEqual(domains.map(({ id, name, newCards, scheduled }) => [id, name, newCards, scheduled]),
    [["1", "Conceitos de nuvem", 1, 1], ["3", "Tecnologia", 2, 0]]);
  const session = { queue: ["a.v1"], outcomes: [], reentries: [], practice: [] };
  recordFlashcardOutcome(session, { key: "a.v1", attempt: 0 }, "recalled");
  const summary = flashSessionSummary(session);
  assert.deepEqual([summary.reviewed, summary.practiced, summary.reentries, summary.remaining], [1, 0, 0, 0]);
});

test("#119 reentrada: a reapresentação fica à parte e não conta o cartão duas vezes", () => {
  const session = { queue: ["a.v1", "b.v1", "c.v2", "d.v1"], outcomes: [], reentries: [], practice: [] };
  for (const [visit, rating] of [[{ key: "a.v1", attempt: 0 }, "missed"], [{ key: "b.v1", attempt: 0 }, "recalled"],
    [{ key: "c.v2", attempt: 0 }, "hard"], [{ key: "d.v1", attempt: 0 }, "recalled"], [{ key: "a.v1", attempt: 1 }, "recalled"]]) {
    recordFlashcardOutcome(session, visit, rating);
  }
  const summary = flashSessionSummary(session);
  assert.deepEqual([summary.reviewed, summary.reentries], [4, 1]);
  assert.deepEqual(summary.ratings, { missed: 1, hard: 1, recalled: 2 }, "só a primeira avaliação de cada cartão");
  assert.deepEqual(summary.reviewedKeys, ["a.v1", "b.v1", "c.v2", "d.v1"]);
  assert.deepEqual(summary.practicedKeys, []);
  const { remaining, exhausted } = flashSessionPlan(session);
  assert.deepEqual([summary.remaining, summary.exhausted], [remaining, exhausted]);
});

test("#119 prática antecipada: conta como prática, fora das revisões, e não muda a agenda nem a previsão", () => {
  const progress = new Map([["a", nextFlashReview(null, "recalled", stateClock - 2 * 60 * minute)]]);
  const before = agendaSnapshot(progress);
  const session = { queue: ["a.v1", "b.v1", "c.v2"], outcomes: ["recalled", "recalled", null], reentries: [], practice: ["a.v1"] };
  const summary = flashSessionSummary(session);
  assert.deepEqual([summary.reviewed, summary.practiced, summary.otherTab], [1, 1, true]);
  assert.deepEqual([summary.reviewedKeys, summary.practicedKeys], [["b.v1"], ["a.v1"]], "avaliado em outra aba não entra nas chaves");
  assert.deepEqual(summary.ratings, { missed: 0, hard: 0, recalled: 1 });
  assert.equal(agendaSnapshot(progress), before);
  assert.equal(flashForecast(stateCards, progress, stateClock).days[1].count, 1);
});

test("#119 atrasados: data anterior a hoje fica separada dos que vencem hoje, sem sair de «disponível»", () => {
  const progress = new Map([
    ["a", stateRecord(stateLocal(14, 9))], ["b", stateRecord(stateLocal(15, 23, 59, 59))],
    ["c", stateRecord(stateClock)], ["d", stateRecord(stateLocal(16, 22))],
  ]);
  const forecast = flashForecast(stateCards, progress, stateClock);
  assert.deepEqual([forecast.due, forecast.days[0].count], [3, 1]);
  reconcileForecast(forecast);
  const { total, domains } = flashStateBreakdown(stateCards, progress, stateClock, stateDomains);
  assert.equal(total.due, forecast.due, "mesma agenda e relógio: as duas leituras concordam");
  assert.deepEqual(total, { newCards: 0, due: 3, overdue: 2, scheduled: 1 });
  assert.deepEqual(domains.map(({ due, overdue, scheduled }) => [due, overdue, scheduled]), [[2, 2, 0], [1, 0, 1]]);
});

test("#119 virada do dia: depois da meia-noite, o que vencia ontem passa a atrasado e a janela anda um dia", () => {
  const progress = new Map([["a", stateRecord(stateLocal(16, 9))], ["b", stateRecord(stateLocal(30, 8))]]);
  const before = agendaSnapshot(progress);
  const [late, early] = [stateLocal(16, 23, 59), stateLocal(17, 0, 1)];
  const evening = flashForecast(stateCards, progress, late);
  const morning = flashForecast(stateCards, progress, early);
  assert.deepEqual([evening.due, evening.later], [1, 1]);
  assert.deepEqual([morning.due, morning.later, morning.days[13].count], [1, 0, 1]);
  reconcileForecast(evening);
  reconcileForecast(morning);
  assert.equal(flashStateBreakdown(stateCards, progress, late, stateDomains).total.overdue, 0);
  assert.equal(flashStateBreakdown(stateCards, progress, early, stateDomains).total.overdue, 1);
  assert.equal(agendaSnapshot(progress), before);
});

test("#119 agenda ausente: nenhum cartão agendado, todos novos; a previsão não inventa dias", () => {
  const forecast = flashForecast(stateCards, new Map(), stateClock);
  assert.deepEqual([forecast.scheduled, forecast.due, forecastDays(forecast), forecast.later], [0, 0, 0, 0]);
  const { total, domains } = flashStateBreakdown(stateCards, new Map(), stateClock, stateDomains);
  assert.deepEqual(total, { newCards: 4, due: 0, overdue: 0, scheduled: 0 });
  assert.deepEqual(domains.map(({ newCards }) => newCards), [2, 2]);
});

function stateSync({ loaded, records = [], pending = [] }) {
  return {
    ownerId: "aluno-sintetico",
    hasLoaded: () => loaded,
    records: () => records,
    record: (kind, id) => records.find((record) => record.id === id),
    pending: (kind, id) => pending.filter(({ command }) => id === undefined || command.id === id),
  };
}
const stateStore = (sync) => createFlashStorage({ ownerId: "aluno-sintetico", certificationId: "clf-c02", memoryOnly: false, sync });

test("#119 sincronização indisponível: sem a agenda confirmada lida, o estado é «carregando», sem contagem", () => {
  const agenda = stateStore(stateSync({ loaded: false })).confirmedAgenda(stateCards);
  assert.equal(agenda.loading, true);
  assert.equal(agenda.progress.size, 0, "nada confirmado ainda: a página não conta (nem zero) enquanto loading");
});

test("#119 zero demonstrado: agenda confirmada lida e vazia; pendências e conflitos ficam fora dos estados confirmados", () => {
  const data = nextFlashReview(null, "recalled", stateClock);
  const command = (card) => ({ kind: "flashcard", id: flashCardKey(card), action: "review", expectedVersion: 0 });
  const pending = [
    { command: command(stateCards[0]), status: "queued", optimistic: data },
    { command: command(stateCards[2]), status: "conflict", optimistic: data },
  ];
  const agenda = stateStore(stateSync({ loaded: true, pending })).confirmedAgenda(stateCards);
  assert.deepEqual([agenda.loading, agenda.progress.size, agenda.pending, agenda.conflicts], [false, 0, 1, 1]);
  const forecast = flashForecast(stateCards, agenda.progress, stateClock);
  assert.deepEqual([forecast.scheduled, forecastDays(forecast)], [0, 0]);
  const { total } = flashStateBreakdown(stateCards, agenda.progress, stateClock, stateDomains);
  assert.deepEqual(total, { newCards: 4, due: 0, overdue: 0, scheduled: 0 }, "pendente não vira agendado antes de confirmar");
});

test("#119 cartão repetido: cada cartão conta uma vez, e os estados somam o baralho por domínio", () => {
  const progress = new Map([["a", nextFlashReview(null, "hard", stateClock - day)], ["c", nextFlashReview(null, "recalled", stateClock)],
    ["d", { dueAt: Number.NaN }]]);
  const { total, domains } = flashStateBreakdown([...stateCards, stateCards[0]], progress, stateClock, stateDomains);
  assert.deepEqual(total, { newCards: 2, due: 1, overdue: 1, scheduled: 1 }, "registro sem prazo válido não é agendado");
  assert.equal(total.newCards + total.due + total.scheduled, stateCards.length);
  for (const domain of domains) assert.equal(domain.newCards + domain.due + domain.scheduled, 2);
  assert.equal(flashForecast([...stateCards, stateCards[2]], progress, stateClock).scheduled, 2);
});

const topicsForCards = {
  status: "ready",
  topics: [
    { key: "f:primeiro", rank: 2 },
    { key: "c:melhorado", rank: null },
    { key: "s:segundo", rank: 1 },
    { key: "f:sem-cartao", rank: 3 },
  ],
};
const recommendationCards = [
  { id: "compartilhado", version: 2, certification: "clf-c02", refs: ["f:primeiro", "s:segundo"] },
  { id: "compartilhado", version: 1, certification: "clf-c02", refs: ["f:sem-cartao"] },
  { id: "outro-catalogo", version: 1, certification: "aif-c01", refs: ["f:primeiro"] },
  { id: "futuro", version: 1, certification: "clf-c02", refs: ["s:segundo"] },
  { id: "novo", version: 2, certification: "clf-c02", refs: ["f:primeiro"] },
  { id: "fora-do-ranking", version: 1, certification: "clf-c02", refs: ["c:melhorado"] },
];
const recommendationProgress = new Map([
  ["compartilhado", { version: 2, dueAt: stateClock }],
  ["futuro", { version: 1, dueAt: stateClock + 1 }],
  ["novo", { version: 1, dueAt: stateClock - day }],
]);
const recommend = (options, analytics = topicsForCards) =>
  flashcardsForTopics(analytics, { certificationId: "clf-c02", cards: recommendationCards, now: stateClock, ...options });

test("#120 respeita a ordem de temas, mantém lacunas e conta a união pelo ID vigente", () => {
  const originalAgenda = agendaSnapshot(recommendationProgress);
  const plan = recommend({ progress: recommendationProgress });
  assert.deepEqual([...plan.topics], [
    ["f:primeiro", { cards: 2, newCards: 1, due: 1 }],
    ["s:segundo", { cards: 2, newCards: 0, due: 1 }],
    ["f:sem-cartao", { cards: 0, newCards: 0, due: 0 }],
  ]);
  assert.deepEqual(plan.total, { cards: 3, newCards: 1, due: 1 });
  assert.equal(plan.agendaStatus, "ready");
  assert.equal(agendaSnapshot(recommendationProgress), originalAgenda);
});

test("#120 usa a agenda confirmada da conta mesmo quando há avaliações locais pendentes", () => {
  const pendingLocal = new Map([["compartilhado", { version: 2, dueAt: stateClock + day }]]);
  const confirmed = { loading: false, pending: 1, progress: recommendationProgress };
  const accountA = recommend({ agenda: confirmed, progress: pendingLocal, syncStatus: "offline" });
  assert.deepEqual(accountA.total, { cards: 3, newCards: 1, due: 1 });
  const accountB = recommend({ agenda: { loading: false, progress: new Map() } });
  assert.deepEqual(accountB.total, { cards: 3, newCards: 3, due: 0 });
  assert.deepEqual(recommend({ agenda: confirmed, progress: pendingLocal }), accountA);
});

test("#120 separa carregamento, indisponibilidade, zero conhecido e análise sem amostra", () => {
  const agenda = { loading: true, progress: new Map() };
  const loading = recommend({ agenda, progress: recommendationProgress, syncStatus: "syncing" });
  assert.equal(loading.agendaStatus, "loading");
  assert.deepEqual(loading.total, { cards: 3, newCards: null, due: null });
  assert.deepEqual(loading.topics.get("f:sem-cartao"), { cards: 0, newCards: null, due: null });
  const unavailable = recommend({ agenda, syncStatus: "unavailable" });
  assert.equal(unavailable.agendaStatus, "unavailable");
  assert.deepEqual(unavailable.total, loading.total);
  assert.equal(recommend({}).agendaStatus, "unavailable");
  assert.deepEqual(recommend({ cards: [], progress: new Map() }).total, { cards: 0, newCards: 0, due: 0 });
  assert.equal(recommend({}, { status: "insufficient-sample", topics: topicsForCards.topics }), null);
  assert.equal(recommend({ cards: [{ id: "legado", version: 1, certification: "clf-c02" }], progress: new Map() }), null);
});

test("#120 o índice leve publicado preserva os vínculos canônicos e omite conteúdo editorial", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "flashcards-120-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const builder = fileURLToPath(new URL("../scripts/build-flashcards.mjs", import.meta.url));
  execFileSync(process.execPath, [builder, directory]);
  const { cards } = JSON.parse(readFileSync(join(directory, "deck.json"), "utf8"));
  const schedule = JSON.parse(readFileSync(join(directory, "schedule.json"), "utf8"));
  assert.deepEqual(schedule, cards.map(({ id, version, certification, domain, refs }) => ({ id, version, certification, domain, refs })));
});
