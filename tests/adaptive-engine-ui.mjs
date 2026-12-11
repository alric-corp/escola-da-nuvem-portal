import assert from "node:assert/strict";
import { test } from "node:test";

// #106 convergência: a Product UI (controlador + view) consumindo o Selection Engine real com os vetores S00-S11.
// O adapter abaixo é só cola de teste: prévia e comando vêm do motor; a "sessão" reproduz as referências do comando.
// Prazo, correção, manifesto autoritativo e localizadores editoriais são do servidor (OP 2) e não são simulados aqui,
// exceto o relógio sintético necessário para mostrar o cronômetro.
globalThis.location ??= new URL("http://localhost/");
const { createController } = await import("../frontend/adaptive-learning-v2.js");
const { isAdapter } = await import("../frontend/adaptive-ui-adapter.js");
const { adaptiveCreateCommand, selectAdaptivePreview } = await import("../frontend/adaptive-selection.js");
const { adaptiveManifestHash } = await import("../frontend/adaptive-identity.js");
const fixtures = await import("./fixtures/adaptive-selection.mjs");

const { vectors, scenarioInput } = fixtures;
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

function engineAdapter(input, { confirmReply } = {}) {
  const sessions = new Map();
  const commands = [];
  let previews = 0, next = 1;
  const probe = (count = 10, mode = "study", timeLimitMinutes = null) =>
    selectAdaptivePreview({ ...input, count, mode, timeLimitMinutes });
  const adapter = {
    commands, sessions, previews: () => previews,
    async readiness() {
      const pv = await probe();
      const status = pv.status === "ready" ? "ready" : pv.status;
      return { status, reason: pv.reason, canStart: status === "ready", startGeneration: 1,
        sessions: [...sessions.values()].filter((s) => !s.terminal).map(({ id, mode, index, total, deadline }) => ({ id, mode, index, total, deadline })) };
    },
    async preview({ count, mode, timeLimitMinutes }) {
      previews += 1;
      return probe(count, mode, timeLimitMinutes);
    },
    async confirm(preview, { mode, timeLimitMinutes, operationId }) {
      const command = adaptiveCreateCommand(preview, { id: uuid(next), operationId, expectedStartGeneration: 1 });
      commands.push(command);
      if (confirmReply) { const reply = confirmReply(); if (reply) return reply; }
      const existing = [...sessions.values()].find((s) => s.operationId === operationId);
      if (existing) return { status: "confirmed", session: existing };
      next += 1;
      const refs = command.data.questionRefs;
      const session = { id: command.id, operationId, mode, version: 1, index: 0, total: refs.length, lang: "pt", answers: {},
        flagged: [], checked: [], startedAt: input.asOf, deadline: mode === "exam" ? input.asOf + timeLimitMinutes * 60_000 : null,
        sync: { status: "confirmed", pending: 0 }, assetState: "ok", terminal: null,
        slots: refs.map((ref, index) => ({ slot: index + 1, theme: input.catalog.topicTitles[ref.creditedTheme] ?? ref.creditedTheme, multi: false,
          ref, stem: { pt: `Questão ${ref.sourceExamId} ${ref.questionId}`, en: `Question ${ref.sourceExamId} ${ref.questionId}` },
          options: ["a", "b", "c", "d"].map((id) => ({ id, pt: `Opção ${id}`, en: `Option ${id}` })) })) };
      sessions.set(session.id, session);
      return { status: "confirmed", session };
    },
    async read(id) { return sessions.get(id) ? structuredClone(sessions.get(id)) : null; },
    async patch(id, changes, expectedVersion) {
      const s = sessions.get(id);
      if (expectedVersion !== s.version) return { status: "conflict", session: s };
      Object.assign(s, structuredClone(changes), { version: s.version + 1 });
      return { status: "saved", session: structuredClone(s) };
    },
    async check(_id, slot) { return { slot, correct: null }; },
    async finalize() { return { status: "unavailable-recoverable" }; },
    async expire() { return { status: "unavailable-recoverable" }; },
  };
  return adapter;
}

function open(input, options) {
  const adapter = engineAdapter(input, options);
  assert.ok(isAdapter(adapter));
  const controller = createController({ adapter, certificationId: "clf-c02", now: () => input.asOf });
  return { adapter, controller, ui: controller.ui, html: () => controller.html() };
}

const scenario = (name, count) => scenarioInput(vectors.blocks[name], count);

test("convergência: a UI exibe a prévia do motor (S01, 10 e 20) com temas, cotas e origem, sem criar nada", async () => {
  for (const count of [10, 20]) {
    const t = open(scenario("S01", count));
    await t.controller.load();
    assert.equal(t.ui.readiness.status, "ready");
    t.ui.form.count = count;
    await t.controller.dispatch("preview");
    const pv = t.ui.preview;
    const body = text(t.html());
    assert.equal(pv.status, "ready");
    assert.match(body, new RegExp(`Prévia do treino de ${count} questões`));
    for (const { title, count: n } of pv.themes) assert.ok(body.includes(`${title} ${n} quest`), `${title} ${n}`);
    const exp = vectors.blocks.S01.expected[count];
    assert.equal(pv.quotas.consolidation, exp.consolidation);
    assert.equal(pv.quotas.review, exp.reviewThemes.length);
    assert.match(body, new RegExp(`${pv.quotas.priority} questões prioritárias`));
    assert.match(body, /Análise dos seus simulados/);
    assert.match(body, /sem evidência de exposição no histórico disponível/i);
    assert.equal(t.adapter.commands.length, 0, "prévia não cria");
  }
});

test("convergência: fallback 20→10 (S03a), treino existente (S03b/c/d) e teto relaxado (S02b) chegam à UI pelo motor", async () => {
  const a = open(scenario("S03a", 20));
  await a.controller.load();
  a.ui.form.count = 20;
  await a.controller.dispatch("preview");
  assert.equal(a.ui.preview.offer, "preview-10");
  assert.match(a.html(), /id="adaptive-v2-preview-10"/);
  assert.doesNotMatch(a.html(), /id="adaptive-v2-start"/);
  await a.controller.dispatch("preview-10");
  assert.equal(a.ui.preview.effectiveCount, 10);
  assert.deepEqual(Object.values(a.ui.preview.quotas), vectors.blocks.S03a.expected.recalculate);
  assert.equal(a.adapter.commands.length, 0);
  for (const name of ["S03b", "S03c", "S03d"]) {
    const t = open(scenario(name));
    await t.controller.load();
    await t.controller.dispatch("preview");
    assert.equal(t.ui.preview.offer, "existing-training", name);
    assert.match(text(t.html()), /Ainda não há questões suficientes/, name);
    assert.doesNotMatch(t.html(), /id="adaptive-v2-start"/, name);
  }
  const d = open(scenario("S03d"));
  await d.controller.load();
  await d.controller.dispatch("preview");
  assert.match(text(d.html()), /só banco editorial/);
  const b = open(scenario("S02b"));
  await b.controller.load();
  await b.controller.dispatch("preview");
  assert.equal(b.ui.preview.themeCapRelaxed, true);
  assert.match(text(b.html()), /limite de 70% por tema foi relaxado\. Tema A concentra 9 questões \(90%\)/);
});

test("convergência: estados sem prioridade e exposição indisponível do motor mapeiam para os textos da UI e não habilitam início", async () => {
  const { model, ...rest } = scenario("S01");
  const cases = [
    [{ ...rest, model: fixtures.modelFor([], { status: "no-history" }) }, "no-priority", /Ainda não há simulados concluídos/],
    [{ ...rest, model: fixtures.modelFor([], { status: "insufficient-sample" }) }, "no-priority", /pelo menos 3 respostas completas/],
    [{ ...rest, model: fixtures.modelFor([], { status: "no-errors" }) }, "no-priority", /Nenhum tema tem erro em aberto/],
    [{ ...rest, model, reads: { traditional: rest.reads.traditional, adaptive: { status: "unavailable" } } }, "exposure-unavailable", /histórico de questões já vistas/],
  ];
  for (const [input, status, copy] of cases) {
    const t = open(input);
    await t.controller.load();
    assert.equal(t.ui.readiness.status, status);
    assert.match(text(t.html()), copy);
    assert.doesNotMatch(t.html(), /id="adaptive-v2-open"|data-adaptive-form/);
    assert.match(t.html(), /data-practice-route="clf-c02"/);
  }
});

test("convergência: a mesma semente dá a mesma prévia e o início envia o comando do motor, idêntico ao repetir após falha", async () => {
  const input = scenario("S02");
  const t = open(input, { confirmReply: (() => { let first = true; return () => (first ? (first = false, { status: "offline" }) : null); })() });
  await t.controller.load();
  await t.controller.dispatch("preview");
  const again = await selectAdaptivePreview({ ...input, count: 10 });
  assert.deepEqual(t.ui.preview.createData, again.createData);
  const ids = t.ui.preview.createData.questionRefs.map(({ sourceExamId, bankVersion, questionId }) => [sourceExamId.slice(7), bankVersion, questionId]);
  assert.deepEqual(ids, vectors.blocks.S02.expected.exactSeedOrder);
  await t.controller.dispatch("start");
  assert.equal(t.ui.stage, "preview", "offline mantém a prévia");
  await t.controller.dispatch("start");
  assert.equal(t.ui.stage, "session");
  assert.equal(t.adapter.commands.length, 2);
  assert.deepEqual(t.adapter.commands[0], t.adapter.commands[1], "mesmo id, operationId e corpo no retry");
  assert.equal(t.adapter.commands[0].kind, "adaptive-attempt");
  assert.equal(t.adapter.commands[0].data.expectedStartGeneration, 1);
  assert.equal(t.adapter.sessions.size, 1);
  assert.deepEqual(t.ui.session.slots.map(({ ref }) => ref), [...t.adapter.commands[0].data.questionRefs]);
});

test("convergência: exame com o motor oculta o tema creditado em todos os slots; prática o mostra; retomada preserva slots", async () => {
  const input = scenario("S01");
  const t = open(input);
  await t.controller.load();
  Object.assign(t.ui.form, { mode: "exam", minutes: 135 });
  await t.controller.dispatch("preview");
  assert.match(text(t.html()), /Exame · 135 minutos/);
  await t.controller.dispatch("start");
  const titles = [...new Set(t.ui.session.slots.map(({ theme }) => theme))];
  const keys = [...new Set(t.adapter.commands[0].data.questionRefs.map(({ creditedTheme }) => creditedTheme))];
  assert.ok(titles.length >= 2 && keys.length >= 2);
  for (let i = 0; i < t.ui.session.total; i += 1) {
    const html = t.html();
    for (const value of [...titles, ...keys]) assert.ok(!html.includes(value), `slot ${i + 1} expõe ${value}`);
    await t.controller.dispatch("next");
  }
  await t.controller.dispatch("field", { field: "answer", values: ["b"] });
  // Retomada em outro controlador sobre o mesmo adapter.
  const reopened = createController({ adapter: t.adapter, certificationId: "clf-c02", now: () => input.asOf });
  await reopened.load();
  await reopened.dispatch("resume", { id: t.ui.session.id });
  assert.deepEqual(reopened.ui.session.slots.map(({ ref }) => ref), t.ui.session.slots.map(({ ref }) => ref));
  assert.equal(reopened.ui.session.deadline, t.ui.session.deadline);

  const study = open(scenario("S01"));
  await study.controller.load();
  await study.controller.dispatch("preview");
  await study.controller.dispatch("start");
  assert.match(study.html(), /adaptive-v2-theme">Tema [ABC]</);
});

test("convergência: o vetor S11 do manifesto continua reprodutível com o motor integrado ao build da UI", async () => {
  const [manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount, sel, slots] = vectors.manifest.fixed;
  const [source, from, until, [fm, fd, ft], catalogRevision, policyVersion, seed] = sel;
  const manifest = { manifestVersion, gradingVersion, mode, timeLimitMinutes, effectiveCount,
    selection: { source, from, until, filters: { mode: fm, difficulty: fd, type: ft }, catalogRevision, policyVersion, seed },
    slots: slots.map(([sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme, optionOrder, releaseId, sha256]) =>
      ({ sourceExamId, bankVersion, questionId, editorialRevision, creditedTheme, optionOrder, editorialAsset: { releaseId, sha256 } })) };
  assert.equal(await adaptiveManifestHash(manifest), vectors.manifest.expectedManifestHash.normal);
});
