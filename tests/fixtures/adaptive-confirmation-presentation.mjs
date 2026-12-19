// #106 · Prova opt-in com #172, prova editorial da OP 2 e o controlador e adapter reais do #176.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { editorialReleases } from "./adaptive-editorial-releases.mjs";
import { learningFixture, token, waitFor } from "./learning-browser.mjs";

const clock = 1_800_000_000_000;
const kind = "adaptive-attempt";
const subject = "adaptive-confirmation-fixture";

async function mount(fixture) {
  const context = await fixture.context(subject, {
    "avanca.session": { accessToken: token(subject), expires: clock + 3_600_000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.clock.setFixedTime(clock);
  await page.goto(fixture.origin + "/?jornada=clf-c02");
  await page.locator("#learning-sync-status").getByRole("status").filter({ hasText: /^Sincronizado$/ }).waitFor();
  await page.evaluate(async (ownerId) => {
    const app = document.querySelector('script[type="module"][src$="app.js"]');
    const fromRelease = (file) => import(new URL(file, app.src).href);
    const { learning } = await fromRelease("api.js");
    const { createHttpAdapter } = await fromRelease("adaptive-ui-adapter.js");
    const { mount, registerAdapter } = await fromRelease("adaptive-learning-v2.js");
    const certificationId = "clf-c02";
    const slot = document.querySelector("[data-adaptive-slot]") ?? document.body.appendChild(document.createElement("section"));
    slot.setAttribute("data-adaptive-slot", "");
    registerAdapter(createHttpAdapter({ learning, ownerId, subject: ownerId, certificationId }));
    await mount(slot, { owner: ownerId, certificationId });
  }, subject);
  await page.locator('[data-adaptive-action="resume"]').click();
  await page.locator("#adaptive-v2-question-title").waitFor();
  return page;
}

test("#106 · a confirmação torna revisável a resposta alterada fora da questão atual", async (t) => {
  const { releases, registry, create } = await editorialReleases(t);
  const fixture = await learningFixture(t, { adaptive: { releases, registry, clock } });
  const creation = create(randomUUID(), randomUUID());
  const { id } = creation;
  const write = (expectedVersion, data) => fixture.api(subject, null, {
    action: "patch", kind, id, operationId: randomUUID(), expectedVersion, data,
  });
  const read = async () => {
    const { status, body } = await fixture.api(subject, { kind, id });
    assert.equal(status, 200);
    return body.record;
  };
  assert.equal((await fixture.api(subject, null, creation)).status, 200);
  assert.equal((await write(1, { answers: { 2: ["B"] }, flagged: [1] })).status, 200);

  const page = await mount(fixture);
  const slot = page.locator("#adaptive-v2-slot-2");
  const finish = page.locator("#adaptive-v2-finish");
  const confirm = page.locator("#adaptive-v2-finish-confirm");
  const prompt = page.locator("#adaptive-v2-confirm-title");
  const panel = page.locator("[data-adaptive-stage=session]");
  const reviewText = async () => (await panel.locator(
    '.adaptive-v2-confirm, .adaptive-v2-warning, [role="alert"], [role="status"]'
  ).allTextContents()).join("\n");
  assert.equal(await page.locator("#adaptive-v2-slot-1").getAttribute("aria-current"), "step");

  const original = await read();
  await finish.click();
  assert.match(await prompt.innerText(), /^9 questões/);
  const formerLabel = await slot.getAttribute("aria-label");
  const formerText = await reviewText();

  // A outra sessão grava uma resposta diferente sem alterar a contagem nem a questão exibida no primeiro navegador.
  assert.equal((await write(original.version, { answers: { 2: ["A"] } })).status, 200);
  const changed = await read();
  await confirm.click();
  await waitFor(async () => await slot.getAttribute("aria-current") === "step" ||
    await reviewText() !== formerText || !(await confirm.isVisible()));
  assert.equal((await read()).data.status, "active");

  const current = await slot.getAttribute("aria-current");
  const label = await slot.getAttribute("aria-label");
  const text = await reviewText();
  const indicatedByLabel = label !== formerLabel && /alterada|revisar|mudou/i.test(label ?? "");
  const indicatedInReview = /quest(?:ão|ões)\s*2\b/i.test(text);
  assert.ok(current === "step" || indicatedByLabel || indicatedInReview,
    "A questão 2 precisa aparecer ou ser identificada na revisão, mesmo com a mesma contagem de omissões.");

  // A identificação também deve levar à resposta confirmada. Depois da revisão há uma nova decisão de concluir.
  if (await slot.getAttribute("aria-current") !== "step") await slot.click();
  await page.locator("#adaptive-v2-opt-A:checked").waitFor();
  assert.equal(await page.locator("#adaptive-v2-opt-B").isChecked(), false);
  if (!(await confirm.isVisible())) await finish.click();
  await confirm.click();
  await page.locator('[data-adaptive-stage="result"]').waitFor();

  const terminal = (await read()).data;
  assert.equal(terminal.status, "completed");
  assert.equal(terminal.result.omitted, 9);
  assert.deepEqual(terminal.answers, { 2: ["A"] });
  assert.deepEqual(terminal.flagged, [1]);
  assert.deepEqual(terminal.questionRefs, changed.data.questionRefs);
  assert.equal(terminal.deadline, changed.data.deadline);
  assert.equal(terminal.manifestHash, changed.data.manifestHash);
});
