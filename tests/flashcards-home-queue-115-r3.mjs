// Testes independentes (#115) da fila real do painel inicial de Flashcards.
// Só fixtures sintéticas; não dependem de UI, rede, storage nem sync.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  classifyFlashPresentation, day, defaultFlashcardPace, defaultSessionSize, flashCardKey, flashcardPaces,
  flashSessionPlan, flashReentryLimit,
  minute, nextFlashReview, recordFlashcardOutcome, reviewSchedule, selectFlashcards, sessionSizes,
} from "../frontend/aws-flashcards.js";

const now = Date.parse("2026-12-04T18:00:00.000Z");
const pad = (n) => String(n).padStart(3, "0");
const domains = ["1", "2", "3", "4"];
const categories = ["compute", "storage", "network", "security"];
const card = (n) => ({
  id: `sintetico-${pad(n)}`, version: 1, category: categories[n % 4], domain: domains[n % 4], refs: [`s:r${n}`], search: `x${n}`,
});
const cards = (count, from = 0) => Array.from({ length: count }, (_, i) => card(from + i));
const record = (dueAt, extra = {}) => ({ stage: 1, rating: "recalled", reviewedAt: dueAt - day, dueAt, count: 2, ...extra });
const progressOf = (entries) => new Map(entries);
const split = (queue, progress) => {
  const due = queue.filter((c) => progress.has(c.id));
  return { due: due.length, fresh: queue.length - due.length };
};

test("quatro tamanhos de sessão, com 20 e ritmo regular como padrões", () => {
  assert.deepEqual(sessionSizes, [10, 20, 30, 50]);
  assert.equal(defaultSessionSize, 20);
  assert.equal(defaultFlashcardPace, "regular");
  assert.deepEqual(Object.values(flashcardPaces).map(({ newLimit }) => newLimit), [5, 10, 30, null]);
});

test("tamanho inválido resulta em fila vazia", () => {
  for (const size of [0, 5, 15, 25, 40, 51, NaN, undefined, "20"])
    assert.deepEqual(selectFlashcards(cards(30), "daily", new Map(), now, size), []);
});

test("não promete 20 quando só 5 estão disponíveis", () => {
  const pool = cards(5);
  for (const size of sessionSizes) assert.equal(selectFlashcards(pool, "daily", new Map(), now, size).length, 5);
  assert.equal(selectFlashcards([], "daily", new Map(), now, 20).length, 0);
});

test("sem vencidos, o ritmo limita os novos de cada sessão, inclusive no mesmo dia", () => {
  const pool = cards(100);
  const progress = new Map();
  const light = selectFlashcards(pool, "daily", progress, now, 30, undefined, "light");
  assert.equal(light.length, 5);
  const first = selectFlashcards(pool, "daily", progress, now, 50);
  assert.equal(first.length, 10);
  for (const card of first) progress.set(card.id, nextFlashReview(null, "recalled", now));
  const second = selectFlashcards(pool, "daily", progress, now, 50);
  assert.equal(second.length, 10);
  assert.ok(second.every(({ id }) => !progress.has(id)));
  assert.equal(selectFlashcards(pool, "daily", progress, now, 50, undefined, "intensive").length, 30);
  assert.deepEqual(selectFlashcards(pool, "daily", progress, now, 50, undefined, "invalid"), second);
});

test("novos versus vencidos separados corretamente para cada tamanho", () => {
  const pool = cards(60);
  const progress = progressOf(pool.slice(0, 12).map((c, i) => [c.id, record(now - (i + 1) * minute)]));
  const expected = { 10: { due: 10, fresh: 0 }, 20: { due: 12, fresh: 8 }, 30: { due: 12, fresh: 10 }, 50: { due: 12, fresh: 10 } };
  for (const size of sessionSizes) {
    const queue = selectFlashcards(pool, "daily", progress, now, size);
    assert.deepEqual(split(queue, progress), expected[size], `tamanho ${size}`);
    assert.ok(queue.length <= size);
    assert.equal(new Set(queue.map((c) => c.id)).size, queue.length, "sem duplicatas");
  }
});

test("#350: 274 cartões com um atrasado, por ritmo e tamanho", () => {
  const pool = cards(274);
  const progress = new Map([[pool[0].id, record(now - day)]]);
  const expected = { light: [6, 6, 6, 6], regular: [10, 11, 11, 11], intensive: [10, 20, 30, 31], free: [10, 20, 30, 50] };
  for (const [pace, sizes] of Object.entries(expected)) {
    for (const [index, size] of sessionSizes.entries()) {
      const mode = pace === "free" ? "free" : "daily";
      const queue = selectFlashcards(pool, mode, progress, now, size, undefined, pace);
      assert.equal(queue.length, sizes[index], `${pace} / ${size}`);
      assert.equal(new Set(queue).size, queue.length);
      if (mode === "daily") {
        assert.equal(queue[0], pool[0]);
        assert.deepEqual(split(queue, progress), { due: 1, fresh: sizes[index] - 1 });
      }
    }
  }
});

test("#350: sem novos, só vencidos entram; vencidos preenchem a sessão antes dos novos", () => {
  const pool = cards(60);
  const progress = new Map(pool.map((card, index) => [card.id, record(index < 2 ? now - day : now + day)]));
  assert.deepEqual(selectFlashcards(pool, "daily", progress, now, 50, undefined, "intensive"), pool.slice(0, 2));
  for (const card of pool.slice(2, 55)) progress.set(card.id, record(now - day));
  for (const card of pool.slice(55)) progress.delete(card.id);
  const queue = selectFlashcards(pool, "daily", progress, now, 50, undefined, "intensive");
  assert.deepEqual(split(queue, progress), { due: 50, fresh: 0 });
});

test("novos preenchem só o espaço restante do tamanho", () => {
  const pool = cards(40);
  const progress = progressOf(pool.slice(0, 8).map((c) => [c.id, record(now - minute)]));
  const queue = selectFlashcards(pool, "daily", progress, now, 10);
  assert.deepEqual(split(queue, progress), { due: 8, fresh: 2 });
});

test("vencimento é inclusivo em dueAt === now e exclui dueAt === now + 1", () => {
  const [a, b, c] = cards(3);
  const progress = progressOf([[a.id, record(now)], [b.id, record(now + 1)]]);
  const queue = selectFlashcards([a, b, c], "daily", progress, now, 10);
  assert.deepEqual(queue.map((x) => x.id), [a.id, c.id]);
});

test("cartões futuros não entram na fila diária nem na contagem", () => {
  const pool = cards(6);
  const progress = progressOf(pool.map((c) => [c.id, record(now + day)]));
  assert.deepEqual(selectFlashcards(pool, "daily", progress, now, 20), []);
});

test("vencidos ordenados do mais atrasado ao menos, com desempate estável por id", () => {
  const pool = cards(6);
  const progress = progressOf([
    [pool[0].id, record(now - 5 * minute)], [pool[1].id, record(now - 9 * minute)],
    [pool[2].id, record(now - 5 * minute)], [pool[3].id, record(now - 1 * minute)],
  ]);
  const queue = selectFlashcards(pool, "daily", progress, now, 10).filter((c) => progress.has(c.id));
  const same = queue.filter((c) => progress.get(c.id).dueAt === now - 5 * minute).map((c) => c.id);
  assert.equal(queue[0].id, pool[1].id);
  assert.deepEqual(same, [pool[0].id, pool[2].id].sort());
});

test("fila é determinística, independe da ordem do pool no desempate e não muta entradas", () => {
  const pool = cards(25);
  const progress = progressOf(pool.slice(0, 10).map((c) => [c.id, record(now - minute)]));
  const snapshot = JSON.stringify([...progress]);
  const poolSnapshot = JSON.stringify(pool);
  const a = selectFlashcards(pool, "daily", progress, now, 20).map((c) => c.id);
  const b = selectFlashcards(pool, "daily", progress, now, 20).map((c) => c.id);
  assert.deepEqual(a, b);
  assert.equal(JSON.stringify([...progress]), snapshot, "progresso intacto");
  assert.equal(JSON.stringify(pool), poolSnapshot, "pool intacto");
});

test("a contagem prévia coincide com a fila efetiva e com o plano inicial da sessão", () => {
  const pool = cards(50);
  const progress = progressOf(pool.slice(0, 7).map((c) => [c.id, record(now - minute)]));
  for (const size of sessionSizes) {
    const queue = selectFlashcards(pool, "daily", progress, now, size);
    const plan = flashSessionPlan({ queue: queue.map(flashCardKey), outcomes: [], reentries: [] });
    assert.equal(plan.remaining, queue.length);
    assert.equal(plan.next.key, flashCardKey(queue[0]));
    assert.equal(plan.next.attempt, 0);
    assert.equal(plan.exhausted, 0);
  }
});

test("fila vazia produz plano sem próximo cartão", () => {
  assert.deepEqual(flashSessionPlan({ queue: [], outcomes: [], reentries: [] }), { next: null, remaining: 0, exhausted: 0 });
});

test("reaprendizagem (reentrada) não infla a contagem de novos nem a fila inicial", () => {
  const pool = cards(30);
  const queue = selectFlashcards(pool, "daily", new Map(), now, 20).map(flashCardKey);
  const before = flashSessionPlan({ queue, outcomes: [], reentries: [] });
  const afterMiss = flashSessionPlan({ queue, outcomes: ["missed"], reentries: [] });
  assert.equal(before.remaining, queue.length);
  // O errado volta uma vez à fila: restantes = não vistos + 1 pendente; o tamanho original da fila não muda.
  assert.equal(afterMiss.remaining, queue.length - 1 + 1);
  assert.equal(queue.length, 10);
  assert.equal(new Set(queue).size, queue.length);
});

test("reentradas respeitam o limite e não criam cartões fora da fila", () => {
  const queue = ["a.v1", "b.v1", "c.v1", "d.v1", "e.v1"];
  const session = { outcomes: [], reentries: [] };
  const miss = { key: "a.v1", attempt: 0 };
  recordFlashcardOutcome(session, miss, "missed");
  for (const rating of ["missed", "missed", "missed"]) {
    const plan = flashSessionPlan({ queue, ...session });
    const target = plan.next;
    if (target.key !== "a.v1") {
      recordFlashcardOutcome(session, target, "recalled");
      continue;
    }
    recordFlashcardOutcome(session, target, rating);
  }
  let plan = flashSessionPlan({ queue, ...session });
  let guard = 0;
  while (plan.next && guard++ < 50) {
    recordFlashcardOutcome(session, plan.next, "recalled");
    plan = flashSessionPlan({ queue, ...session });
  }
  assert.equal(plan.next, null);
  assert.equal(plan.remaining, 0);
  assert.ok(plan.exhausted <= 1);
  assert.equal(flashReentryLimit, 2);
  const keys = new Set(queue);
  assert.ok(session.reentries.every((r) => keys.has(r.key)));
  assert.ok(session.reentries.filter((r) => r.key === "a.v1").length <= flashReentryLimit);
});

test("hard na primeira passagem não reentra; hard em reentrada reentra", () => {
  const queue = ["a.v1", "b.v1"];
  assert.equal(flashSessionPlan({ queue, outcomes: ["hard"], reentries: [] }).remaining, 1);
  const again = flashSessionPlan({ queue, outcomes: ["missed"], reentries: [{ after: 1, key: "a.v1", rating: "hard" }] });
  assert.equal(again.remaining, 2, "b restante + a pendente de nova tentativa");
});

test("prática: modo livre inclui cartões não vencidos, mas a classificação os marca como prática", () => {
  const pool = cards(12);
  const progress = progressOf(pool.slice(0, 6).map((c) => [c.id, record(now + 3 * day)]));
  const queue = selectFlashcards(pool, "free", progress, now, 20);
  assert.equal(queue.length, 12);
  const kinds = queue.map((c) => classifyFlashPresentation({ record: progress.get(c.id), now }));
  assert.equal(kinds.filter((k) => k === "practice").length, 6);
  assert.equal(kinds.filter((k) => k === "review").length, 6);
  // A fila diária equivalente não contém prática alguma.
  const daily = selectFlashcards(pool, "daily", progress, now, 20);
  assert.ok(daily.every((c) => classifyFlashPresentation({ record: progress.get(c.id), now }) === "review"));
  assert.equal(daily.length, 6, "os 6 novos cabem no ritmo regular");
});

test("modo livre usa o tamanho escolhido como único teto do conjunto elegível", () => {
  const pool = cards(70);
  for (const size of sessionSizes) assert.equal(selectFlashcards(pool, "free", new Map(), now, size).length, size);
  assert.equal(selectFlashcards(pool.slice(0, 40), "free", new Map(), now, 50).length, 40);
});

test("modo mistakes ordena por erros e respeita o limite", () => {
  const pool = cards(15);
  const misses = new Map(pool.map((c, i) => [c.id, i]));
  const queue = selectFlashcards(pool, "mistakes", new Map(), now, 10, misses);
  assert.equal(queue.length, 10);
  assert.equal(queue[0].id, pool[14].id);
  assert.ok(!queue.some((c) => c.id === pool[0].id));
});

test("classificação: fonte desconhecida, bloqueio, relógio inválido e futuro são prática", () => {
  const due = record(now - minute);
  assert.equal(classifyFlashPresentation({ record: due, now }), "review");
  assert.equal(classifyFlashPresentation({ record: undefined, now }), "review");
  assert.equal(classifyFlashPresentation({ record: due, now, sourceKnown: false }), "practice");
  assert.equal(classifyFlashPresentation({ record: due, now, blocked: true }), "practice");
  assert.equal(classifyFlashPresentation({ record: undefined, now, blocked: true }), "practice");
  for (const bad of [0, -1, NaN, 1.5]) assert.equal(classifyFlashPresentation({ record: due, now: bad }), "practice");
  assert.equal(classifyFlashPresentation({ record: record(now + 1), now }), "practice");
  assert.equal(classifyFlashPresentation({ record: { dueAt: "x" }, now }), "practice");
});

test("preservação dos campos de agendamento: seleção e classificação não alteram registros", () => {
  const pool = cards(8);
  const entries = pool.slice(0, 4).map((c, i) => [c.id, record(now - (i + 1) * minute, { count: i + 1 })]);
  const progress = progressOf(entries);
  const before = JSON.stringify(entries);
  selectFlashcards(pool, "daily", progress, now, 10);
  selectFlashcards(pool, "free", progress, now, 10);
  for (const c of pool) classifyFlashPresentation({ record: progress.get(c.id), now });
  assert.equal(JSON.stringify([...progress]), before);
  for (const [, r] of progress) assert.deepEqual(Object.keys(r).sort(), ["count", "dueAt", "rating", "reviewedAt", "stage"]);
});

test("nextFlashReview não muta o registro anterior e só avança em avaliação válida", () => {
  const previous = record(now - minute);
  const frozen = Object.freeze({ ...previous });
  const next = nextFlashReview(frozen, "recalled", now);
  assert.equal(next.count, previous.count + 1);
  assert.equal(next.stage, previous.stage + 1);
  assert.ok(next.dueAt > now);
  assert.deepEqual(frozen, previous);
  assert.equal(nextFlashReview(frozen, "invalido", now), null);
  assert.equal(nextFlashReview(frozen, "recalled", 0), null);
  assert.equal(nextFlashReview(null, "missed", now).dueAt, now + reviewSchedule.relearn);
});

test("limite de erro: missed volta em 10 min e entra de novo na fila diária após o prazo", () => {
  const [c] = cards(1);
  const missed = nextFlashReview(null, "missed", now);
  const none = selectFlashcards([c], "daily", progressOf([[c.id, missed]]), now + 9 * minute, 10);
  const back = selectFlashcards([c], "daily", progressOf([[c.id, missed]]), now + 10 * minute, 10);
  assert.equal(none.length, 0);
  assert.equal(back.length, 1);
});

// ---------------------------------------------------------------------------
// CONTRATO DA ENTREGA FUTURA (#115). Estes testes DEVEM FALHAR na main e90fc283 porque o painel
// "Começar revisão" ainda não existe. Verificam o código-fonte da função home() de
// frontend/pages/aws-flashcards.js (sem DOM). Falha esperada na main: asserções de rótulo, frase de
// contagem e tamanho recolhido. Ao integrar a #115 devem passar sem alterar as expectativas.
// ---------------------------------------------------------------------------
const pageSource = readFileSync(new URL("../frontend/pages/aws-flashcards.js", import.meta.url), "utf8");
const homeStart = pageSource.indexOf("function home(");
const homeEnd = pageSource.indexOf("\nfunction recordMessage(");
const homeSource = pageSource.slice(homeStart, homeEnd);
const setupSource = pageSource.slice(pageSource.indexOf("function setup("), homeStart);
const panelSource = homeSource + setupSource;

test("contrato #115: localização do código do painel inicial", () => {
  assert.ok(homeStart > 0 && homeEnd > homeStart, "home() não encontrada");
});

test("contrato #115: ação principal única 'Começar revisão' que inicia a sessão", () => {
  assert.match(panelSource, /Começar revisão/u, "falta o rótulo 'Começar revisão'");
  // QA-115-04 (OP 5): uma fila só de prática usa "Começar prática"; o início continua com uma única ação primária,
  // cujo rótulo vem de startLabel ("Começar revisão" na revisão diária). Ajuste proposto pela autora, sujeito ao Kiro.
  assert.match(panelSource, /startLabel = [^;]*"Começar prática" : "Começar revisão"/u);
  assert.match(panelSource, /button\(\s*"start",\s*startLabel,\s*"primary"/u);
  assert.equal((panelSource.match(/"primary"/gu) ?? []).length, 2,
    "painel deve ter uma ação primária de início, além da de retomar sessão pausada");
});

test("contrato #115: frase com contagem real de revisões e novos da próxima fila", () => {
  assert.match(panelSource, /plural\([^)]*,\s*"revisão",\s*"revisões"\)/u, "falta contagem de revisões");
  assert.match(panelSource, /plural\([^)]*,\s*"novo",\s*"novos"\)|plural\([^)]*,\s*"cartão novo",\s*"cartões novos"\)/u,
    "falta contagem de novos");
});

test("contrato #115: contagem prévia usa selectFlashcards (a mesma fila efetiva)", () => {
  assert.match(pageSource, /selectFlashcards\(/u);
  assert.doesNotMatch(homeSource, /stats\.due\s*\+\s*stats\.newCards/u, "contagem não pode ser soma de estatísticas brutas");
});

test("contrato #115: tamanho 10/20/30/50 recolhido em <details>", () => {
  const sizeIndex = homeSource.indexOf('selectField("size"');
  assert.ok(sizeIndex > 0);
  const before = homeSource.slice(0, sizeIndex);
  assert.ok(before.lastIndexOf("<details") > before.lastIndexOf("</details>"), "seletor de tamanho deve estar dentro de <details>");
});

test("contrato #115: prática antecipada e diferença de contagem com reentradas explicadas", () => {
  assert.match(panelSource, /reentrad|reaprendizagem/iu);
  assert.match(panelSource, /não (alter|inflam|cont)/iu);
});
