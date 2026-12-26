import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { questionContent } from "../../frontend/practice-exams/localization.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../../frontend/adaptive-selection.js";
import { identity, realQuestionFixture } from "./adaptive-selection-integration.mjs";
import { learningFixture, waitFor } from "./learning-browser.mjs";
import { editorialReleases } from "./adaptive-editorial-releases.mjs";

const kind = "adaptive-attempt";
const releaseId = "aaaaaaaaaaaa-bbbbbbbbbbbb";
const clock = 1_800_000_000_000;

async function archivedPreview() {
  const { input, questions } = realQuestionFixture();
  const preview = await selectAdaptivePreview({ ...input, count: 10, mode: "exam", timeLimitMinutes: 90 });
  assert.equal(preview.offer, null);
  const { questionRefs, selection } = preview.createData;
  const assets = new Map();
  const profiles = questionRefs.map((ref) => {
    const row = input.catalog.entries.find((candidate) => identity(candidate) === identity(ref));
    const question = questions.get(identity(ref));
    const english = questionContent(question, "en");
    const options = question.options.map(({ id, text }) => ({ id, pt: text, en: english.options[id][0] }));
    const { sourceExamId, bankVersion, questionId, editorialRevision, primaryRefs } = row;
    const data = JSON.stringify({ sourceExamId, bankVersion, questionId, editorialRevision, primaryRefs,
      stem: { pt: question.prompt, en: english.prompt }, options,
      multi: question.correct.length > 1 });
    const sha256 = createHash("sha256").update(data).digest("hex");
    assets.set(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, data);
    return { ...row, available: true, gradingVersion: 1, editorialAsset: { releaseId, sha256 },
      domain: question.domain, optionOrder: options.map(({ id }) => id), correct: question.correct };
  });
  return {
    preview, assets, profiles,
    registry: { revisions: { [selection.catalogRevision]: { available: true, questions: profiles } } },
  };
}

function mutation(id, action, expectedVersion, data) {
  return { kind, id, action, operationId: randomUUID(), expectedVersion, data };
}

async function browserClient(fixture, subject) {
  const { page } = await fixture.open(subject);
  await waitFor(async () => (await page.locator("#learning-sync-status [role=status]").textContent()) === "Sincronizado");
  async function request(action, value) {
    return page.evaluate(async ({ action, value, subject, kind }) => {
      const app = document.querySelector('script[type="module"][src$="app.js"]');
      const { learning } = await import(new URL("./api.js", app.src).href);
      const options = { subject };
      try {
        if (action === "list") return { data: await learning.list(kind, value, options) };
        if (action === "read") return { data: await learning.get(kind, value, options) };
        return { data: await learning.mutate(value, options) };
      } catch (error) {
        // The existing client supplies status/code. The same-ID GET supplies
        // the confirmed record without advancing the caller's local edit.
        const reply = { status: error.status ?? null, code: error.code ?? null };
        if (action === "mutate" && error.code === "version_conflict") {
          try { reply.remoteSession = (await learning.get(kind, value.id, options)).record; }
          catch { reply.remoteSession = null; }
        }
        return reply;
      }
    }, { action, value, subject, kind });
  }
  return { page, request };
}

async function archivedSlot(page, record, index = 0) {
  return page.evaluate(async ({ data, index }) => {
    const app = document.querySelector('script[type="module"][src$="app.js"]');
    const { adaptiveManifestHash } = await import(new URL("./adaptive-identity.js", app.src).href);
    const fields = ["sourceExamId", "bankVersion", "questionId", "editorialRevision"];
    const ref = data.questionRefs[index];
    const { releaseId, sha256 } = ref.editorialAsset;
    const response = await fetch(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, { cache: "no-store" });
    const bytes = await response.arrayBuffer();
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (!response.ok || digest !== sha256) return { error: "asset_unavailable" };
    const wire = new TextDecoder().decode(bytes);
    const question = JSON.parse(wire);
    if (!fields.every((field) => question[field] === ref[field])) return { error: "identity_mismatch" };
    const options = new Map(question.options.map((option) => [option.id, option]));
    if (options.size !== question.options.length || options.size !== ref.optionOrder.length ||
        !ref.optionOrder.every((id) => options.has(id))) {
      return { error: "options_mismatch" };
    }
    return {
      wire,
      question: { ...question, options: ref.optionOrder.map((id) => options.get(id)) },
      manifestHash: await adaptiveManifestHash({ ...data, slots: data.questionRefs }),
    };
  }, { data: record.data, index });
}

function assertPublicEditorial(wire) {
  // Check the response before any UI projection, including nested options and both languages.
  assert.doesNotMatch(wire, /"(?:correct|explanation|domain|gradingVersion|_gradingFingerprint|optionOrder)"\s*:/i);
  assert.doesNotMatch(wire, /Explicação n[12] |Explanation n[12] /i);
}

function assertActiveExam(data) {
  assert.equal(data.mode, "exam");
  assert.equal(data.status, "active");
  assert.equal(data.result, null);
  assert.deepEqual(data.checks, {});
  assert.doesNotMatch(JSON.stringify(data), /"(?:correct|explanation|_gradingFingerprint)"\s*:/i);
}

test("adaptive wire through the real browser API, Lambda and Moto preserves confirmed state", async (t) => {
  const { preview, registry, profiles, assets } = await archivedPreview();
  const fixture = await learningFixture(t, { adaptive: { registry, assets, clock } });
  const [a, peer, b] = await Promise.all([browserClient(fixture, "adaptive-a"), browserClient(fixture, "adaptive-a"),
    browserClient(fixture, "adaptive-b")]);

  const page = (await a.request("list", null)).data;
  assert.deepEqual(page.capabilities, { canStart: true, startGeneration: 1 });
  const id = randomUUID();
  const start = adaptiveCreateCommand(preview, { id, operationId: randomUUID(), expectedStartGeneration: 1 });
  await fixture.control({ fault: { mode: "after", remaining: 1, when: { operationId: start.operationId } } });
  const interrupted = await a.request("mutate", start);
  assert.equal(interrupted.status, 502);
  const requests = (await fixture.control()).requests.filter(({ operationId }) => operationId === start.operationId);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].status, 200);
  const ack = (await a.request("mutate", start)).data;
  assert.equal(ack.operationId, start.operationId);
  assert.equal(ack.version, 1);

  const resumed = (await peer.request("read", id)).data.record;
  assertActiveExam(resumed.data);
  assert.equal(resumed.version, ack.version);
  assert.equal(resumed.data.deadline, clock + 90 * 60_000);
  assert.ok(new Set(resumed.data.questionRefs.map(({ sourceExamId }) => sourceExamId)).size >= 2);
  assert.equal((await b.request("read", id)).status, 404);
  const asset = await archivedSlot(peer.page, resumed);
  assert.equal(asset.manifestHash, resumed.data.manifestHash);
  assertPublicEditorial(asset.wire);
  assert.equal(asset.question.multi, profiles[0].correct.length > 1);
  assert.ok(asset.question.stem.pt && asset.question.stem.en);
  assert.deepEqual(asset.question.options.map(({ id }) => id), resumed.data.questionRefs[0].optionOrder);

  const write = mutation(id, "patch", 1, { answers: { 1: profiles[0].correct } });
  assert.equal((await a.request("mutate", write)).data.version, 2);
  const localEdit = mutation(id, "patch", 1, { flagged: [2] });
  const conflict = await peer.request("mutate", localEdit);
  assert.equal(conflict.status, 409);
  assert.equal(conflict.code, "version_conflict");
  assert.equal(conflict.remoteSession.version, 2);
  assert.equal(conflict.remoteSession.data.manifestHash, resumed.data.manifestHash);
  assert.deepEqual(conflict.remoteSession.data.answers[1], [...profiles[0].correct].sort());
  assert.deepEqual(conflict.remoteSession.data.flagged, []);
  assert.equal(localEdit.expectedVersion, 1);

  // An explicit reapplication of the compatible delta leaves the remote answer intact.
  const reconciled = mutation(id, "patch", conflict.remoteSession.version, localEdit.data);
  assert.equal((await peer.request("mutate", reconciled)).data.version, 3);
  await fixture.control({ adaptiveStartEnabled: false, advance: 90 * 60_000 });
  assert.equal((await peer.request("list", null)).data.capabilities.canStart, false);
  const lateStart = adaptiveCreateCommand(preview, { id: randomUUID(), operationId: randomUUID(), expectedStartGeneration: 1 });
  assert.equal((await peer.request("mutate", lateStart)).code, "adaptive_start_suspended");
  assert.deepEqual((await peer.request("mutate", start)).data, ack);
  assert.equal((await a.request("mutate", mutation(id, "patch", 3, { index: 2 }))).code, "attempt_expired");
  const expire = mutation(id, "expire", 3, {});
  const terminal = (await a.request("mutate", expire)).data;
  assert.equal(terminal.version, 4);
  assert.deepEqual((await peer.request("mutate", expire)).data, terminal);
  const result = (await peer.request("read", id)).data.record;
  assert.equal(result.data.status, "expired");
  assert.equal(result.data.completedAt, resumed.data.deadline);
  assert.equal(result.data.result.correct, 1);
  assert.equal(result.data.result.omitted, 9);
  assert.deepEqual(result.data.flagged, [2]);
  const legacy = await fixture.api("adaptive-a", { kind: "attempt" });
  assert.equal(legacy.status, 200);
  assert.deepEqual(legacy.body.items, []);
  assert.equal(legacy.body.capabilities, undefined);

  const [{ editorialAsset }] = result.data.questionRefs;
  assets.set(`/releases/${editorialAsset.releaseId}/learning-editorial/v1/${editorialAsset.sha256}.json`, "{}");
  assert.deepEqual(await archivedSlot(peer.page, result), { error: "asset_unavailable" });
  assert.equal((await peer.request("read", id)).data.record.data.result.correct, 1);
});

test("rollback N+1 → N reads an unseen bilingual revision and closes it against the cumulative backend", async (t) => {
  const { releases, registry, previous, current, pointTo, create } = await editorialReleases(t);
  const fixture = await learningFixture(t, { adaptive: { registry, releases, clock } });
  const releaseOf = (client) => client.page.locator('meta[name="portal-release"]').getAttribute("content");
  const author = await browserClient(fixture, "rollback-a");
  assert.equal(await releaseOf(author), current);
  const start = create(randomUUID(), randomUUID());
  const { id } = start;
  const receipt = (await author.request("mutate", start)).data;
  assert.equal(receipt.version, 1);
  const first = mutation(id, "patch", 1, { answers: { 2: ["B"] }, index: 1, flagged: [1] });
  assert.equal((await author.request("mutate", first)).data.version, 2);
  const active = (await author.request("read", id)).data.record;
  assert.equal(active.data.deadline, clock + 90 * 60_000);

  await fixture.control({ adaptiveStartEnabled: false, advance: 30_000 });
  assert.deepEqual((await author.request("list", null)).data.capabilities, { canStart: false, startGeneration: 2 });
  pointTo(previous);
  const reader = await browserClient(fixture, "rollback-a");
  assert.equal(await releaseOf(reader), previous);
  const refused = await author.request("mutate", create(randomUUID(), randomUUID()));
  assert.deepEqual(refused, { status: 409, code: "adaptive_start_suspended" });
  assert.deepEqual((await reader.request("mutate", start)).data, receipt);
  const resumed = (await reader.request("read", id)).data.record;
  assert.deepEqual(resumed, active);
  assertActiveExam(resumed.data);
  assert.equal(resumed.data.questionRefs.length, 10);
  const indexWire = await reader.page.evaluate(async (releaseId) => {
    const response = await fetch(`/releases/${releaseId}/learning-editorial/v1/catalog.json`, { cache: "no-store" });
    if (!response.ok) throw new Error("Missing editorial index");
    return response.text();
  }, current);
  assertPublicEditorial(indexWire);
  const { catalogRevision } = resumed.data.selection;
  const entries = registry.revisions[catalogRevision].questions.map(
    ({ sourceExamId, bankId, bankVersion, questionId, editorialRevision, primaryRefs, available }) =>
      ({ sourceExamId, bankId, bankVersion, questionId, editorialRevision, primaryRefs, available }));
  assert.deepEqual(JSON.parse(indexWire), { catalogRevision, entries });
  const firstPath = "/releases/" + current + "/learning-editorial/v1/" +
    resumed.data.questionRefs[0].editorialAsset.sha256 + ".json";
  const original = releases.get(firstPath);
  assert.ok(original);
  releases.delete(firstPath);
  assert.deepEqual(await archivedSlot(reader.page, resumed), { error: "asset_unavailable" });
  assert.deepEqual((await reader.request("read", id)).data.record, active);
  releases.set(firstPath, original);
  for (const [index, ref] of resumed.data.questionRefs.entries()) {
    assert.equal(ref.editorialAsset.releaseId, current);
    const path = "/learning-editorial/v1/" + ref.editorialAsset.sha256 + ".json";
    assert.equal(releases.has("/releases/" + previous + path), false);
    const { question, manifestHash, wire } = await archivedSlot(reader.page, resumed, index);
    assert.equal(manifestHash, resumed.data.manifestHash);
    assertPublicEditorial(wire);
    assert.match(question.stem.pt, /^Enunciado n2 /);
    assert.match(question.stem.en, /^Question n2 /);
    const key = `${ref.bankVersion} / ${entries[index].bankId} / ${ref.questionId}`;
    assert.deepEqual(question.stem, { pt: `Enunciado ${key}`, en: `Question ${key}` });
    assert.ok(!Object.hasOwn(question, "explanation"));
    assert.deepEqual(question.primaryRefs, entries[index].primaryRefs);
    assert.deepEqual(question.options.map(({ id }) => id), start.data.optionOrder[index + 1]);
    assert.ok(question.options.every(({ pt, en }) => pt && en));
    for (const option of question.options) {
      assert.deepEqual(option, { id: option.id, pt: `Opção ${option.id}`, en: `Option ${option.id}` });
    }
    assert.equal(question.multi, registry.revisions["catalog-n2"].questions[index].correct.length > 1);
    assert.ok(!Object.hasOwn(question, "correct"));
  }

  const update = mutation(id, "patch", 2, { answers: { 1: ["C", "D"] }, contentLanguage: "en" });
  assert.equal((await reader.request("mutate", update)).data.version, 3);
  const close = mutation(id, "finalize", 3, {});
  const terminal = (await reader.request("mutate", close)).data;
  assert.equal(terminal.version, 4);
  assert.deepEqual((await author.request("mutate", close)).data, terminal);
  const { data } = (await reader.request("read", id)).data.record;
  assert.equal(data.manifestHash, active.data.manifestHash);
  assert.equal(data.deadline, active.data.deadline);
  assert.equal(data.status, "completed");
  assert.equal(data.contentLanguage, "en");
  assert.deepEqual(data.flagged, [1]);
  assert.deepEqual(data.answers, { 1: ["C", "D"], 2: ["B"] });
  assert.equal(data.result.correct, 2);
  assert.equal(data.result.omitted, 8);
  assert.equal((await fixture.api("rollback-b", { kind, id })).status, 404);
});
