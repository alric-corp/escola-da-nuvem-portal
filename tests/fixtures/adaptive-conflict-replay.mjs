import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as settleWrites } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { asOf } from "./adaptive-selection.mjs";
import { createAdaptiveTestAdapter, identity, realQuestionFixture } from "./adaptive-selection-integration.mjs";

// Execução dirigida: node --test tests/fixtures/adaptive-conflict-replay.mjs.
// ADAPTIVE_CONTROLLER_MODULE aceita o caminho do controlador de outro checkout.
globalThis.location ??= new URL("http://localhost/");
const target = process.env.ADAPTIVE_CONTROLLER_MODULE;
const { createController } = await import(target ? pathToFileURL(target).href : "../../frontend/adaptive-learning-v2.js");

async function openTwoTabs({ otherSlot = false, conflictRead = "legacy" } = {}) {
  const { input, questions } = realQuestionFixture();
  let timestamp = asOf;
  const now = () => timestamp;
  const transport = createAdaptiveTestAdapter({ questions, now });
  const confirmed = transport.bind(input);
  const controllerFor = (adapter) => createController({ adapter, certificationId: input.certificationId, now });

  const first = controllerFor(confirmed);
  await first.dispatch("field", { field: "mode", value: "exam" });
  await first.dispatch("preview");
  await first.dispatch("start");
  const { id, deadline } = first.ui.session;
  const { questionRefs } = transport.starts[0].data;
  const approvedSlots = structuredClone(first.ui.session.slots);
  assert.ok(new Set(questionRefs.map(({ sourceExamId }) => sourceExamId)).size >= 2);
  assert.equal(new Set(questionRefs.map(identity)).size, questionRefs.length);
  const firstSlot = approvedSlots[0].slot;
  const correct = questions.get(identity(questionRefs[0])).correct.slice();
  const alternative = approvedSlots[0].options.find(({ id }) => !correct.includes(id)).id;
  const divergentAnswer = [...correct.slice(0, -1), alternative];

  if (otherSlot) {
    await first.dispatch("goto", { index: 1 });
    await settleWrites();
  }
  const writesFromSecond = [];
  const second = controllerFor({
    ...confirmed,
    async patch(id, progress, expectedVersion) {
      const reply = await confirmed.patch(id, progress, expectedVersion);
      writesFromSecond.push({ status: reply.status, expectedVersion, session: reply.session });
      if (reply.status === "conflict" && conflictRead !== "legacy") {
        const remoteSession = conflictRead === "available" ? await confirmed.read(id) : null;
        return { status: "conflict", remoteSession };
      }
      return reply;
    },
  });
  await second.dispatch("resume", { id });
  assert.equal(second.ui.session.index, otherSlot ? 1 : 0);
  if (otherSlot) await first.dispatch("goto", { index: 0 });
  await first.dispatch("field", { field: "answer", values: correct });
  await first.dispatch("flag");
  await settleWrites();
  const committed = await confirmed.read(id);
  assert.deepEqual(committed.answers[firstSlot], correct);
  assert.ok(committed.flagged.includes(firstSlot));
  return {
    firstSlot, secondSlot: approvedSlots[1].slot, correct, divergentAnswer, second, id, deadline, approvedSlots,
    confirmed, writesFromSecond, committed, controllerFor, transport, input,
    advance: (ms) => { timestamp += ms; },
  };
}

function assertConfirmedAnswerInEveryWrite({ firstSlot, correct, writesFromSecond }) {
  for (const { status, session } of writesFromSecond) {
    if (status !== "saved") continue;
    assert.deepEqual(session.answers[firstSlot], correct);
    assert.ok(session.flagged.includes(firstSlot));
  }
}

test("duas abas: outra edição após o conflito conserva a resposta e a marcação confirmadas", async () => {
  const f = await openTwoTabs({ otherSlot: true });
  await f.second.dispatch("flag");
  await settleWrites();
  assert.equal(f.writesFromSecond[0].status, "conflict", "a aba B deve partir de uma versão antiga");
  assert.ok(f.writesFromSecond[0].expectedVersion < f.committed.version);
  assert.deepEqual((await f.confirmed.read(f.id)).answers[f.firstSlot], f.correct);

  await f.second.dispatch("field", { field: "lang", value: "en" });
  await settleWrites();
  const saved = await f.confirmed.read(f.id);
  assert.deepEqual(saved.answers[f.firstSlot], f.correct, "trocar o idioma na aba B apagou a resposta confirmada na aba A");
  assert.ok(saved.flagged.includes(f.firstSlot), "a gravação da aba B apagou a marcação confirmada na aba A");
  assert.ok(saved.flagged.includes(f.secondSlot) ||
    (f.second.ui.session.flagged.includes(f.secondSlot) && f.second.ui.session.sync.status !== "confirmed"),
  "a marcação em outro slot deve estar confirmada ou continuar pendente na aba B");
  assertConfirmedAnswerInEveryWrite(f);
  assert.equal(saved.deadline, f.deadline);
  assert.equal(f.transport.starts.length, 1);

  f.advance(5 * 60_000);
  const resumed = f.controllerFor(f.transport.bind(f.input));
  await resumed.dispatch("resume", { id: f.id });
  assert.equal(resumed.ui.session.deadline, f.deadline);
  assert.equal(resumed.tick(), "1:25:00");
  assert.deepEqual(resumed.ui.session.slots, f.approvedSlots);
  assert.deepEqual(resumed.ui.session.answers[f.firstSlot], f.correct);

  const otherAccount = f.controllerFor(f.transport.bind({ ...f.input, ownerId: "other-fixture-learner" }));
  await otherAccount.load();
  assert.deepEqual(otherAccount.ui.readiness.sessions, []);
  await otherAccount.dispatch("resume", { id: f.id });
  assert.equal(otherAccount.ui.session, null);
});

test("duas abas: uma edição diferente no mesmo slot exige resolução antes de substituir a resposta confirmada", async () => {
  const f = await openTwoTabs();
  await f.second.dispatch("field", { field: "answer", values: f.divergentAnswer });
  await settleWrites();
  assert.equal(f.writesFromSecond[0].status, "conflict");
  assert.deepEqual((await f.confirmed.read(f.id)).answers[f.firstSlot], f.correct);
  assert.notEqual(f.second.ui.session.sync.status, "confirmed", "a resposta divergente ainda precisa de resolução");

  await f.second.dispatch("field", { field: "lang", value: "en" });
  await settleWrites();
  const saved = await f.confirmed.read(f.id);
  assert.deepEqual(saved.answers[f.firstSlot], f.correct,
    "uma ação em outro campo publicou a resposta divergente sem resolução");
  assert.ok(saved.flagged.includes(f.firstSlot));
  assert.equal(saved.deadline, f.deadline);
  assert.notEqual(f.second.ui.session.sync.status, "confirmed", "a divergência não pode desaparecer como se tivesse sido confirmada");
  assert.deepEqual(f.second.ui.session.answers[f.firstSlot], f.divergentAnswer,
    "a projeção da aba B deve continuar mostrando sua resposta pendente");
  assertConfirmedAnswerInEveryWrite(f);
});

test("conflito: sem a leitura de confirmação, a aba não regrava a versão obsoleta", async () => {
  const f = await openTwoTabs({ otherSlot: true, conflictRead: "unavailable" });
  await f.second.dispatch("flag");
  await settleWrites();
  assert.deepEqual(f.writesFromSecond.map(({ status }) => status), ["conflict"]);

  await f.second.dispatch("field", { field: "lang", value: "en" });
  await settleWrites();
  assert.deepEqual(f.writesFromSecond.map(({ status }) => status), ["conflict"],
    "a aba B voltou a gravar sem obter o snapshot confirmado");
  assert.ok(f.second.ui.session.flagged.includes(f.secondSlot), "a marcação ainda está pendente na aba B");
  assert.deepEqual(await f.confirmed.read(f.id), f.committed);
});

test("conflito: remoteSession e intenção local ficam separados quando a leitura confirma outra versão", async () => {
  const f = await openTwoTabs({ otherSlot: true, conflictRead: "available" });
  await f.second.dispatch("flag");
  await settleWrites();
  assert.equal(f.writesFromSecond[0].status, "conflict");
  await f.second.dispatch("field", { field: "lang", value: "en" });
  await settleWrites();

  assert.ok(f.writesFromSecond.slice(1).every(({ expectedVersion }) => expectedVersion >= f.committed.version),
    "qualquer nova gravação exige conciliar a revisão confirmada");
  assertConfirmedAnswerInEveryWrite(f);
  const saved = await f.confirmed.read(f.id);
  assert.deepEqual(saved.answers[f.firstSlot], f.correct);
  assert.ok(saved.flagged.includes(f.firstSlot));
  assert.ok(saved.flagged.includes(f.secondSlot) || f.second.ui.session.flagged.includes(f.secondSlot),
    "a leitura canônica preserva a intenção de marcar outro slot");
});
