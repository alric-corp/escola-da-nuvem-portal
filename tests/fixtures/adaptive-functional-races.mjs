// #106 · duas corridas dirigidas. Usar a composição do #176 com #172 e a prova editorial da OP 2.
// npm run build && node --test tests/fixtures/adaptive-functional-races.mjs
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

  return { fixture, read, initial, id };
}



async function recordOf(fixture, id) {
  const { status, body } = await fixture.api(subject, { kind, id });
  assert.equal(status, 200);
  return body.record;
}

async function seed(fixture, id, data) {
  const result = await fixture.api(subject, null, {
    kind, id, action: "patch", operationId: randomUUID(), expectedVersion: 1, data,
  });
  assert.equal(result.status, 200);
}

async function uiProgress(page) {
  return page.evaluate(() => ({
    slot: document.querySelector(".adaptive-v2-slot[aria-current=step]")?.textContent,
    answer: [...document.querySelectorAll("[data-adaptive-field=answer]:checked")].map((input) => input.value),
    focus: document.activeElement?.id,
    flagged: document.querySelector("#adaptive-v2-flag")?.getAttribute("aria-pressed") === "true",
    confirm: Boolean(document.querySelector("#adaptive-v2-finish-confirm")),
    notice: document.querySelector(".adaptive-v2-warning")?.textContent ?? "",
  }));
}

test("A1 · o cursor da outra aba não equivale a ter revisado a questão inicialmente fora da tela", async (t) => {
  const { fixture, id } = await session(t, "exam");
  await seed(fixture, id, { answers: { 2: ["B"] }, flagged: [1] });
  const a = await resume(fixture);
  const b = await resume(fixture);
  assert.equal((await uiProgress(a)).slot, "1");
  await a.locator("#adaptive-v2-finish").click();
  const originalDialog = a.locator("#adaptive-v2-confirm-title");
  assert.match(await originalDialog.innerText(), /^9 questões/);
  assert.equal(await originalDialog.evaluate((el) => el === document.activeElement), true);

  await b.locator("#adaptive-v2-slot-2").click();
  await settled(b);
  await b.locator("#adaptive-v2-opt-A").click();
  await settled(b);
  const remote = await recordOf(fixture, id);
  assert.deepEqual([remote.data.index, remote.data.answers, remote.data.flagged], [1, { 2: ["A"] }, [1]]);

  await a.locator("#adaptive-v2-finish-confirm").click();
  await a.locator(".adaptive-v2-warning").waitFor();
  const view = await uiProgress(a);
  const following = await recordOf(fixture, id);
  assert.equal(following.data.status, "active");
  assert.equal(following.data.deadline, remote.data.deadline);
  assert.equal(following.data.manifestHash, remote.data.manifestHash);
  assert.deepEqual([view.slot, view.answer], ["2", ["A"]]);
  const offered = { confirm: view.confirm, focus: view.focus, identifies: /questão 2/i.test(view.notice) };
  assert.deepEqual(offered, { confirm: false, focus: "adaptive-v2-question-title", identifies: true },
    "Uma questão que estava fora da tela deve ser nomeada e focada antes de uma nova confirmação.");
});

test("A2 · leitura retardada de Verificar preserva outra edição que já recebeu recibo", async (t) => {
  const { fixture, id } = await session(t, "study");
  await seed(fixture, id, { index: 1, answers: { 2: ["B"] }, flagged: [1] });
  const page = await resume(fixture);
  assert.deepEqual((await uiProgress(page)).answer, ["B"]);
  let verifying = false;
  let heldRead = false;
  let verified;
  const release = Promise.withResolvers();
  await page.route("**/learning/clf-c02/progress**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST") {
      const command = request.postDataJSON();
      if (command?.kind === kind && command?.action === "patch" && command.data.checked?.includes(2)) verifying = true;
      return route.continue();
    }
    if (!verifying || heldRead || url.searchParams.get("id") !== id) return route.continue();
    heldRead = true;
    const answer = await route.fetch();
    ({ record: verified } = await answer.json());
    await release.promise;
    await route.fulfill({ response: answer });
  });

  await page.locator("#adaptive-v2-check").click();
  try {
    await waitFor(() => verified, "A leitura HTTP de Verificar deve chegar à sonda.");
    assert.deepEqual([verified.data.answers, verified.data.checked], [{ 2: ["B"] }, [2]]);
    assert.equal(await page.locator("#adaptive-v2-opt-A").isDisabled(), true);
    assert.match(await page.locator("#adaptive-v2-check").innerText(), /Verificando/);

    await page.locator("#adaptive-v2-slot-4").click();
    await settled(page);
    await page.locator("#adaptive-v2-opt-B").click();
    await settled(page);
    await page.locator("#adaptive-v2-flag").click();
    await settled(page);
    const newer = await recordOf(fixture, id);
    assert.ok(newer.version > verified.version);
    assert.deepEqual([newer.data.index, newer.data.answers, newer.data.flagged, newer.data.checked],
      [3, { 2: ["B"], 4: ["B"] }, [1, 4], [2]]);
    const view = await uiProgress(page);
    assert.deepEqual([view.slot, view.answer, view.flagged], ["4", ["B"], true]);
  } finally {
    release.resolve();
  }

  await page.getByRole("button", { name: "Verificar resposta", exact: true }).waitFor();
  const view = await uiProgress(page);
  const remote = await recordOf(fixture, id);
  assert.deepEqual([remote.data.index, remote.data.answers, remote.data.flagged, remote.data.checked],
    [3, { 2: ["B"], 4: ["B"] }, [1, 4], [2]]);
  assert.deepEqual([view.slot, view.answer, view.flagged], ["4", ["B"], true],
    "O GET anterior de Verificar não deve substituir uma edição já confirmada.");
});

test("#106 · alteração na questão aberta continua revisável quando a outra aba navega para longe", async (t) => {
  const { fixture, id } = await session(t, "exam");
  await seed(fixture, id, { index: 1, answers: { 2: ["B"] }, flagged: [1] });
  const a = await resume(fixture);
  const b = await resume(fixture);
  const visibleAtStart = await uiProgress(a);
  assert.deepEqual([visibleAtStart.slot, visibleAtStart.answer], ["2", ["B"]]);
  await a.locator("#adaptive-v2-finish").press("Enter");
  const prompt = a.locator("#adaptive-v2-confirm-title");
  assert.match(await prompt.innerText(), /^9 questões/);
  assert.equal(await prompt.evaluate((element) => element === document.activeElement), true);

  await b.locator("#adaptive-v2-opt-A").press("Space");
  await settled(b);
  await b.locator("#adaptive-v2-slot-4").press("Enter");
  await settled(b);
  const peer = await recordOf(fixture, id);
  assert.deepEqual([peer.data.index, peer.data.answers], [3, { 2: ["A"] }]);

  const confirm = a.locator("#adaptive-v2-finish-confirm");
  await confirm.press("Enter");
  await a.locator(".adaptive-v2-warning").waitFor();
  const reviewed = await uiProgress(a);
  const after = await recordOf(fixture, id);
  assert.equal(after.data.status, "active");
  assert.equal(after.data.deadline, peer.data.deadline);
  assert.deepEqual([reviewed.slot, reviewed.answer], ["2", ["A"]],
    "A nova confirmação precisa deixar a resposta alterada disponível na questão que estava aberta.");

  if (!(await confirm.isVisible())) await a.locator("#adaptive-v2-finish").press("Enter");
  await confirm.press("Enter");
  await a.locator('[data-adaptive-stage="result"]').waitFor();
  const { data } = await recordOf(fixture, id);
  assert.deepEqual([data.status, data.answers, data.flagged], ["completed", { 2: ["A"] }, [1]]);
  assert.equal(data.deadline, peer.data.deadline);
  assert.equal(data.manifestHash, peer.data.manifestHash);
});
