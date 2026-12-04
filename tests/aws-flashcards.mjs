import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildFlashcards, flashMatrix } from "../scripts/build-flashcards.mjs";
import { resolveAwsLibraryRoute } from "../frontend/aws-library-navigation.js";
import {
  cardsForMistakes, day, flashCardKey, flashStats, matchingFlashcards, minute, nextFlashReview, reviewSchedule, selectFlashcards,
} from "../frontend/aws-flashcards.js";
import {
  createFlashStorage, flashStoragePrefix, restoreFlashReview, restoreFlashSession,
} from "../frontend/aws-flashcards-storage.js";

const when = Date.parse("2026-12-04T18:00:00.000Z");
const fixtureCard = { id: "teste-cartao", version: 1, category: "compute", domain: "3", refs: ["s:ec2"] };

function memoryStore() {
  const entries = new Map();
  return {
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
  const expected = { s: 111, f: 34, c: 28 };
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map((kind) => [
    kind, Object.keys(deck.references).filter((ref) => ref.startsWith(kind + ":")).length,
  ])), expected);
  assert.deepEqual(new Set(deck.cards.map(({ domain }) => domain)), new Set(["1", "2", "3", "4"]));
  assert.ok(deck.cards.length >= 200);
  assert.equal(new Set(deck.cards.map(({ id }) => id)).size, deck.cards.length);
  assert.equal(readFileSync(new URL("../docs/matriz-flashcards-clf-c02.tsv", import.meta.url), "utf8"), flashMatrix(deck));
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
  assert.equal(daily.length, 10);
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
  assert.deepEqual(createFlashStorage(options).loadSession(known), session);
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

test("storage corrompido ou indisponível mantém a sessão de estudo utilizável", async () => {
  const options = browserStore();
  const key = flashStoragePrefix(options.ownerId, options.certificationId) + "." + flashCardKey(fixtureCard);
  options.local.setItem(key, "{corrompido");
  const broken = createFlashStorage(options);
  assert.equal(broken.review(fixtureCard), null);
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
  assert.equal((await temporary.rate(fixtureCard, null, "recalled", "temporaria", () => when)).status, "saved");
  assert.equal(temporary.review(fixtureCard).count, 1);
  const noLocks = createFlashStorage({ ...options, locks: null });
  assert.equal(noLocks.warning().progress, true);
  await noLocks.rate(fixtureCard, null, "hard", "sem-lock", () => when);
  assert.equal(noLocks.review(fixtureCard).rating, "hard");
  assert.equal(broken.review(fixtureCard).rating, "missed");
});
