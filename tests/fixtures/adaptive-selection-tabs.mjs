// Prova opt-in de #106 sobre os pacotes sintéticos da OP 2 + controlador e adapter reais do #176.
// npm run build && node --test tests/fixtures/adaptive-selection-tabs.mjs
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { editorialReleases } from "./adaptive-editorial-releases.mjs";
import { learningFixture, token, waitFor } from "./learning-browser.mjs";

const clock = 1_800_000_000_000;
const kind = "adaptive-attempt";
const subject = "tabs-fixture";

// O relógio e os bytes editoriais são fixos. Nenhuma resposta de API é simulada no navegador.
async function resume(fixture) {
  const context = await fixture.context(subject, {
    "avanca.session": { accessToken: token(subject), expires: clock + 3_600_000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(clock);
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await waitFor(async () => (await page.locator("#learning-sync-status [role=status]").textContent()) === "Sincronizado");
  await page.evaluate(async (owner) => {
    const app = document.querySelector('script[type="module"][src$="app.js"]');
    const fromRelease = (name) => import(new URL(name, app.src).href);
    const { learning } = await fromRelease("api.js");
    const { createHttpAdapter } = await fromRelease("adaptive-ui-adapter.js");
    const { registerAdapter, mount } = await fromRelease("adaptive-learning-v2.js");
    const certificationId = "clf-c02";
    registerAdapter(createHttpAdapter({ learning, ownerId: owner, subject: owner, certificationId }));
    const slot = document.querySelector("[data-adaptive-slot]") ?? document.body.appendChild(document.createElement("section"));
    slot.setAttribute("data-adaptive-slot", "");
    await mount(slot, { owner, certificationId });
  }, subject);
  await page.locator('[data-adaptive-action="resume"]').click();
  await page.locator("#adaptive-v2-question-title").waitFor();
  return page;
}

const chosen = (page) => page.locator("[data-adaptive-field=answer]:checked").evaluateAll((xs) => xs.map((x) => x.value));
const settled = (page) => page.locator('[data-adaptive-sync]:not([data-adaptive-sync="pending"])').waitFor();

async function session(t, mode) {
  const { releases, registry, create } = await editorialReleases(t);
  const fixture = await learningFixture(t, { adaptive: { releases, registry, clock } });
  const exam = create(randomUUID(), randomUUID());
  const start = mode === "study" ? { ...exam, data: { ...exam.data, mode, timeLimitMinutes: null } } : exam;
  const { id } = start;
  assert.equal((await fixture.api(subject, null, start)).status, 200);
  const read = async () => {
    const { status, body } = await fixture.api(subject, { kind, id });
    assert.equal(status, 200);
    return body.record.data;
  };
  const initial = await read();
  assert.equal(initial.mode, mode);
  assert.equal(initial.deadline, mode === "exam" ? clock + 90 * 60_000 : null);
  const [one, two] = initial.questionRefs;
  assert.equal(one.questionId, two.questionId);
  assert.notEqual(one.sourceExamId, two.sourceExamId);

  return { fixture, read, initial };
}

async function race(t, mode, sameSlot) {
  const { fixture, read, initial } = await session(t, mode);
  const a = await resume(fixture);
  assert.equal(await a.locator("#adaptive-v2-opt-C").getAttribute("type"), "checkbox");
  await a.locator("#adaptive-v2-flag").click();
  await settled(a);
  await a.locator("#adaptive-v2-slot-2").click();
  await settled(a);
  const b = await resume(fixture);
  assert.equal(await b.locator("#adaptive-v2-slot-2").getAttribute("aria-current"), "step");
  assert.equal(await b.locator("#adaptive-v2-opt-A").getAttribute("type"), "radio");

  // A grava B numa questão de resposta única. B ainda edita a versão anterior do slot 2.
  const slot = sameSlot ? 2 : 4;
  if (!sameSlot) {
    await a.locator("#adaptive-v2-slot-4").click();
    await settled(a);
  }
  await a.locator("#adaptive-v2-opt-B").check();
  await settled(a);
  assert.deepEqual((await read()).answers, { [slot]: ["B"] });
  // Uma única ação de teclado. Repetir o clique após a troca do DOM pode reenviar o delta.
  await b.locator("#adaptive-v2-opt-A").focus();
  const [conflict] = await Promise.all([
    b.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith("/progress")),
    b.keyboard.press("Space"),
  ]);
  assert.equal(conflict.status(), 409);
  await settled(b);
  // O GET pode reposicionar o cursor. Confira o slot da intenção, não o rádio de outra questão.
  assert.match(await b.locator("#adaptive-v2-slot-2").getAttribute("data-state"), /answered/);
  if (sameSlot) assert.deepEqual(await chosen(b), ["A"]);
  const inspect = async () => {
    const current = await read();
    assert.deepEqual(current.questionRefs, initial.questionRefs);
    assert.equal(current.manifestHash, initial.manifestHash);
    assert.equal(current.deadline, initial.deadline);
    assert.deepEqual(current.flagged, [1]);
    assert.deepEqual(current.answers[slot], ["B"]);
    return current;
  };
  assert.equal((await inspect()).status, "active");
  return { b, inspect, fixture };
}

async function tryFinish(page) {
  const finish = page.locator("#adaptive-v2-finish");
  if (await finish.isDisabled()) return;
  await finish.click();
  const confirm = page.locator("#adaptive-v2-finish-confirm");
  await confirm.waitFor();
  if (await confirm.isDisabled()) return;
  const warning = await page.locator("#adaptive-v2-confirm-title").innerText();
  await confirm.click();
  await page.locator('[data-adaptive-stage="result"], [data-adaptive-stage="session"] .adaptive-v2-warning').first().waitFor();
  return warning;
}

test("#106 · sem conflito de conteúdo, a seleção remota, a marca e a intenção sobrevivem à retomada", async (t) => {
  const { b, inspect, fixture } = await race(t, "exam", false);
  await b.locator("#adaptive-v2-lang").selectOption("en");
  await settled(b);
  const after = await inspect();
  assert.deepEqual(after.answers, { 2: ["A"], 4: ["B"] });
  assert.equal(after.contentLanguage, "en");
  const next = await resume(fixture);
  for (const slot of [2, 4]) assert.equal(await next.locator("#adaptive-v2-slot-" + slot).getAttribute("data-state"), "answered");
  assert.match(await next.locator("#adaptive-v2-slot-1").getAttribute("data-state"), /flagged/);
});

test("#106 · conclusão após 409 em slots distintos preserva a contagem vista ou mantém a edição aberta", async (t) => {
  const { b, inspect } = await race(t, "exam", false);
  const warning = await tryFinish(b);
  const after = await inspect();
  if (after.status === "active") {
    assert.match(await b.locator("#adaptive-v2-slot-2").getAttribute("data-state"), /answered/);
    assert.equal(await b.locator('[data-adaptive-sync="conflict"]').count(), 1);
    return;
  }
  assert.equal(after.status, "completed");
  assert.match(warning, /8 questões estão sem resposta/);
  assert.equal(after.result.omitted, 8);
  assert.deepEqual(after.answers, { 2: ["A"], 4: ["B"] });
});

test("#106 · sem resolver duas escolhas distintas no mesmo slot, o exame não pode descartar a intenção ao concluir", async (t) => {
  const { b, inspect } = await race(t, "exam", true);
  await tryFinish(b);
  assert.equal((await inspect()).status, "active");
  assert.deepEqual(await chosen(b), ["A"]);
});

test("#106 · na prática, Verificar não pode corrigir a alternativa da outra aba", async (t) => {
  const { b, inspect } = await race(t, "study", true);
  const check = b.locator("#adaptive-v2-check");
  if (await check.isEnabled()) {
    await check.click();
    await b.locator(".adaptive-v2-feedback, .adaptive-v2-warning").waitFor();
  }
  assert.deepEqual(await chosen(b), ["A"]);
  const after = await inspect();
  assert.deepEqual({ checked: after.checked, feedback: await b.locator(".adaptive-v2-feedback").allTextContents() },
    { checked: [], feedback: [] });
});

test("#106 · escolher a alternativa já confirmada resolve a divergência sem perder o treino", async (t) => {
  const { b, inspect } = await race(t, "exam", true);
  await b.locator("#adaptive-v2-opt-B").click();
  await settled(b);
  assert.deepEqual(await chosen(b), ["B"]);
  assert.deepEqual((await inspect()).answers, { 2: ["B"] });
  await tryFinish(b);
  const remote = await inspect();
  const notices = await b.locator(".adaptive-v2-warning").allTextContents();
  assert.equal(remote.status, "completed", notices.join(" "));
});

test("#106 · duas escolhas antes do primeiro recibo pertencem à mesma edição", async (t) => {
  const { fixture, read } = await session(t, "exam");
  const page = await resume(fixture);
  // Atrasa só a entrega do primeiro recibo HTTP. O servidor já confirmou a primeira opção.
  let saved;
  const ack = Promise.withResolvers();
  await page.route("**/learning/clf-c02/progress", async (route) => {
    const response = await route.fetch();
    saved = response.status();
    await ack.promise;
    await route.fulfill({ response });
  }, { times: 1 });
  try {
    await page.locator("#adaptive-v2-opt-C").click();
    await waitFor(() => saved);
    assert.equal(saved, 200);
    assert.deepEqual((await read()).answers[1], ["C"]);
    await page.locator("#adaptive-v2-opt-D").click();
    assert.deepEqual((await chosen(page)).sort(), ["C", "D"]);
  } finally {
    ack.resolve();
  }
  const status = page.locator("[data-adaptive-sync]");
  await waitFor(async () => (await status.getAttribute("data-adaptive-sync")) === "conflict" ||
    (await read()).answers[1].length === 2);
  await settled(page);
  const { requests } = await fixture.control();
  assert.equal(requests.filter(({ status }) => status === 409).length, 0);
  assert.deepEqual({ selection: (await read()).answers[1], state: await status.getAttribute("data-adaptive-sync") },
    { selection: ["C", "D"], state: "confirmed" });
});

test("#106 · uma resposta verificada na prática não pode ganhar uma alternativa com o feedback anterior", async (t) => {
  const { fixture, read } = await session(t, "study");
  const page = await resume(fixture);
  await page.locator("#adaptive-v2-slot-2").click();
  await settled(page);
  await page.locator("#adaptive-v2-opt-B").click();
  await settled(page);
  await page.locator("#adaptive-v2-check").click();
  await page.locator('.adaptive-v2-feedback[data-correct="true"]').waitFor();
  assert.deepEqual((await read()).checked, [2]);
  const other = page.locator("#adaptive-v2-opt-A");
  if (await other.isEnabled()) {
    await other.click();
    await settled(page);
  }
  const remote = await read();
  assert.deepEqual(remote.answers[2], ["B"]);
  const correct = page.locator('.adaptive-v2-feedback[data-correct="true"]');
  assert.deepEqual({ visible: await chosen(page), correct: await correct.isVisible() },
    { visible: remote.answers[2], correct: true });
});

test("#106 · edição durante Verificar não troca a alternativa exibida com o feedback anterior", async (t) => {
  const { fixture, read } = await session(t, "study");
  const page = await resume(fixture);
  await page.locator("#adaptive-v2-slot-2").click();
  await settled(page);
  await page.locator("#adaptive-v2-opt-B").click();
  await settled(page);
  assert.deepEqual((await read()).answers, { 2: ["B"] });

  // O servidor confirma a verificação de B antes de entregar o primeiro recibo ao navegador.
  let checkStatus;
  const allowResponse = Promise.withResolvers();
  await page.route("**/learning/clf-c02/progress", async (route) => {
    const request = route.request();
    const command = request.method() === "POST" ? request.postDataJSON() : null;
    if (checkStatus || command?.action !== "patch" || !command.data.checked?.includes(2)) return route.continue();
    const response = await route.fetch();
    checkStatus = response.status();
    await allowResponse.promise;
    await route.fulfill({ response });
  });
  try {
    await page.locator("#adaptive-v2-check").click();
    assert.equal(await waitFor(() => checkStatus), 200);
    assert.deepEqual((await read()).checked, [2]);
    const other = page.locator("#adaptive-v2-opt-A");
    if (await other.isEnabled()) {
      await other.focus();
      await page.keyboard.press("Space");
      await settled(page);
    }
  } finally {
    allowResponse.resolve();
  }
  await page.locator(".adaptive-v2-feedback, .adaptive-v2-warning, fieldset.adaptive-v2-question[disabled]").first().waitFor();
  const remote = await read();
  const locked = await page.locator("#adaptive-v2-opt-A").isDisabled();
  const feedback = await page.locator(".adaptive-v2-feedback").isVisible();
  assert.deepEqual(remote.checked, [2]);
  assert.deepEqual(remote.answers[2], ["B"]);
  if (locked || feedback) assert.deepEqual(await chosen(page), remote.answers[2],
    "A resposta bloqueada ou explicada precisa coincidir com a que o servidor verificou.");
});
