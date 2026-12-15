import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { adaptiveCreateCommand } from "../../frontend/adaptive-selection.js";

export async function editorialReleases(t) {
  const directory = await mkdtemp(join(tmpdir(), "adaptive-releases-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const project = fileURLToPath(new URL("../..", import.meta.url));
  const local = join(project, ".venv/bin/python");
  const python = process.env.LEARNING_TEST_PYTHON || (existsSync(local) ? local : "python3");
  const { stdout } = await promisify(execFile)(python,
    ["-B", "tests/integration/adaptive_editorial_fixture.py", directory], { cwd: project });
  const { manifests, registry } = JSON.parse(stdout);
  const releases = new Map();
  const file = (id, path) => join(directory, "releases", id, path);
  for (const [id, hash] of Object.entries(manifests)) {
    const body = await readFile(file(id, "manifest.json"));
    assert.equal(createHash("sha256").update(body).digest("hex"), hash);
    for (const { path } of JSON.parse(body).files) releases.set("/releases/" + id + "/" + path, file(id, path));
  }
  const { revisions } = registry;
  const previous = revisions["catalog-n1"].questions[0].editorialAsset.releaseId;
  const current = revisions["catalog-n2"].questions[0].editorialAsset.releaseId;
  assert.notEqual(current, previous);
  const pointTo = (id) => {
    releases.set("/", file(id, "pointer.html"));
    releases.set("/logo.png", file(id, "logo.png"));
  };
  pointTo(current);

  // Only public references and display order enter the client request.
  const questionRefs = revisions["catalog-n2"].questions.map(
    ({ sourceExamId, bankVersion, questionId, editorialRevision }) =>
      ({ sourceExamId, bankVersion, questionId, editorialRevision }));
  const createData = {
    manifestVersion: 1, mode: "exam", timeLimitMinutes: 90, requestedCount: 10, questionRefs,
    optionOrder: Object.fromEntries(questionRefs.map((_, i) => [i + 1, ["D", "A", "C", "B"]])),
    selection: {
      source: "local-analytics", from: 1_799_913_600_000, until: 1_800_000_000_000,
      filters: { mode: "all", difficulty: "all", type: "training" },
      catalogRevision: "catalog-n2", policyVersion: "clf-adaptive-selection/1",
    },
  };
  const create = (id, operationId) => adaptiveCreateCommand({ status: "ready", offer: null, createData },
    { id, operationId, expectedStartGeneration: 1 });
  return { releases, registry, previous, current, pointTo, create };
}
