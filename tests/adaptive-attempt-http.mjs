import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { questionContent } from "../frontend/practice-exams/localization.js";
import { adaptiveCreateCommand, selectAdaptivePreview } from "../frontend/adaptive-selection.js";
import { identity, realQuestionFixture } from "./fixtures/adaptive-selection-integration.mjs";
import { learningFixture, waitFor } from "./fixtures/learning-browser.mjs";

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
    const data = JSON.stringify({ ...ref, stem: { pt: question.prompt, en: english.prompt }, options });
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
      const { learning } = await import("/api.js");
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

async function archivedSlot(page, record) {
  return page.evaluate(async ({ data }) => {
    const { adaptiveManifestHash } = await import("/adaptive-identity.js");
    const fields = ["sourceExamId", "bankVersion", "questionId", "editorialRevision"];
    const [ref] = data.questionRefs;
    const { releaseId, sha256 } = ref.editorialAsset;
    const response = await fetch(`/releases/${releaseId}/learning-editorial/v1/${sha256}.json`, { cache: "no-store" });
    const bytes = await response.arrayBuffer();
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (!response.ok || digest !== sha256) return { error: "asset_unavailable" };
    const question = JSON.parse(new TextDecoder().decode(bytes));
    if (!fields.every((field) => question[field] === ref[field])) return { error: "identity_mismatch" };
    const options = new Map(question.options.map((option) => [option.id, option]));
    if (options.size !== ref.optionOrder.length || !ref.optionOrder.every((id) => options.has(id))) {
      return { error: "options_mismatch" };
    }
    return {
      question: { ...question, options: ref.optionOrder.map((id) => options.get(id)) },
      manifestHash: await adaptiveManifestHash({ ...data, slots: data.questionRefs }),
    };
  }, record);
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
  assert.equal(resumed.version, ack.version);
  assert.equal(resumed.data.deadline, clock + 90 * 60_000);
  assert.ok(new Set(resumed.data.questionRefs.map(({ sourceExamId }) => sourceExamId)).size >= 2);
  assert.equal((await b.request("read", id)).status, 404);
  const asset = await archivedSlot(peer.page, resumed);
  assert.equal(asset.manifestHash, resumed.data.manifestHash);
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
