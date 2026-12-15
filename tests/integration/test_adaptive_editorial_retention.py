"""Offline regression for the cumulative learning archive and an in-flight N → N+1 upgrade."""
import copy
import importlib
import sys
import tempfile
import unittest
import zipfile
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch

import adaptive_editorial_fixture as fixture
import test_learning as http
import test_learning_adaptive as adaptive


@contextmanager
def packaged_handler(folder, client, clock):
    # A cold import must actually resolve the packaged catalog and modules, not the checkout's.
    with patch.dict(sys.modules), patch.object(sys, "path", [str(folder), *sys.path]):
        for name in fixture.FILES:
            if name.endswith(".py"):
                sys.modules.pop(name[:-3], None)
        runtime = importlib.import_module("learning")
        for name in fixture.FILES:
            if name.endswith(".py") and Path(importlib.import_module(name[:-3]).__file__) != folder / name:
                raise AssertionError(f"Module did not load from the archive: {name}")
        with (patch.object(http, "learning", runtime),
              patch.object(runtime, "dynamodb", return_value=client),
              patch.object(runtime, "clock_ms", clock)):
            yield


class AdaptiveRetentionTests(unittest.TestCase):
    set_write_control = http.LearningIntegrationTests.set_write_control
    schema = http.LearningIntegrationTests.schema
    invoke = http.LearningIntegrationTests.invoke
    post = http.LearningIntegrationTests.post
    get = http.LearningIntegrationTests.get
    control = adaptive.LearningAdaptiveIntegrationTests.control
    create = adaptive.LearningAdaptiveIntegrationTests.create
    change = adaptive.LearningAdaptiveIntegrationTests.change

    @classmethod
    def setUpClass(cls):
        http.LearningIntegrationTests.setUpClass.__func__(cls)
        cls.work = Path(cls.enterClassContext(tempfile.TemporaryDirectory())).resolve()
        cls.approvals, cls.old, cls.current = fixture.prepare(cls.work)
        for edition in ("n1", "n2"):
            with zipfile.ZipFile(cls.work / f"{edition}.zip") as package:
                package.extractall(cls.work / edition)

    def test_cumulative_catalog_retains_old_profiles_and_rejects_rewrites(self):
        for case, reason, mutate in (
            ("dropped catalog", "previous catalog", lambda r, q: r.pop("catalog-n1")),
            ("dropped row", "previous catalog", lambda r, q: r["catalog-n1"]["questions"].pop()),
            ("rewritten key", "previous catalog", lambda r, q: r["catalog-n1"]["questions"][0].update(correct=["C", "D"])),
            ("duplicate", "duplicate profile", lambda r, q: r["catalog-n2"]["questions"].append(q)),
            ("answer", "content and grading", lambda r, q: q.update(correct=["A", "B"])),
            ("identity", "content and grading", lambda r, q: q.update(questionId=23)),
            ("revision", "content and grading", lambda r, q: q.update(editorialRevision="0" * 64)),
            ("options", "content and grading", lambda r, q: q["optionOrder"].pop()),
            ("release", "unknown release", lambda r, q: q["editorialAsset"].update(releaseId="untrusted")),
            ("digest", "missing asset", lambda r, q: q["editorialAsset"].update(sha256="0" * 64)),
        ):
            candidate = copy.deepcopy(self.current)
            mutate(candidate, candidate["catalog-n2"]["questions"][0])
            with self.subTest(case=case), self.assertRaisesRegex(ValueError, reason):
                fixture.attest(self.work, candidate, self.approvals, self.old)

    def test_approved_manifest_and_original_asset_bytes_are_both_required(self):
        locator = self.old["catalog-n1"]["questions"][0]["editorialAsset"]
        release_id = locator["releaseId"]
        wrong = {**self.approvals, release_id: "0" * 64}
        with self.assertRaisesRegex(ValueError, "manifest not approved"):
            fixture.attest(self.work, self.current, wrong, self.old)
        asset = self.work / "releases" / release_id / fixture.EDITORIAL / (locator["sha256"] + ".json")
        original = asset.read_bytes()
        self.addCleanup(asset.write_bytes, original)
        asset.write_bytes(original + b" ")
        with self.assertRaises(fixture.fr.ReleaseError):
            fixture.attest(self.work, self.current, self.approvals, self.old)

    def test_upgrade_preserves_checks_results_and_receipts_before_and_after_start_suspension(self):
        http.LearningIntegrationTests.setUp(self)
        self.control()
        self.rows = self.old["catalog-n1"]["questions"]
        baseline, pending = (self.create(mode="study", minutes=None) for _ in range(2))
        with packaged_handler(self.work / "n1", self.client, self.clock):
            for start in (baseline, pending):
                created = self.post(start)
                self.post(self.change(start, "patch", {"answers": {"1": ["A", "B"]}, "checked": [1]}))
            before = self.get(adaptive.KIND, pending["id"])["record"]
            self.assertEqual(before["data"]["checks"], {"1": {"correct": True}})
            self.post(self.change(baseline, "finalize", {}, 2))
            expected = self.get(adaptive.KIND, baseline["id"])["record"]["data"]
            self.assertEqual(expected["result"]["correct"], 1)

        with packaged_handler(self.work / "n2", self.client, self.clock):
            retired = self.create(mode="study", minutes=None)
            self.assertEqual(self.post(retired, 409)["error"], "adaptive_catalog_conflict")
            self.assertEqual(self.get(adaptive.KIND, pending["id"])["record"], before)
            self.control(admit=False, start=adaptive.START_GENERATION + 1)
            self.assertEqual(self.post(pending), created)
            close = self.change(pending, "finalize", {}, 2)
            receipt = self.post(close)
            self.assertEqual(receipt["version"], 3)
            self.assertEqual(self.post(close), receipt)
            self.assertEqual(self.get(adaptive.KIND, pending["id"])["record"]["data"], expected)
            self.get(adaptive.KIND, pending["id"], 404, subject="student-2")

    def test_non_cumulative_backend_cannot_expire_a_newer_exam_and_repair_keeps_the_deadline(self):
        http.LearningIntegrationTests.setUp(self)
        self.control()
        self.rows = self.current["catalog-n2"]["questions"]
        start = self.create()
        start["data"]["selection"]["catalogRevision"] = "catalog-n2"
        with packaged_handler(self.work / "n2", self.client, self.clock):
            self.post(start)
            self.post(self.change(start, "patch", {"answers": {"1": ["C", "D"]}}))
            active = self.get(adaptive.KIND, start["id"])["record"]
        deadline = active["data"]["deadline"]
        self.control(admit=False, start=adaptive.START_GENERATION + 1)
        self.clock.return_value = deadline
        expire = self.change(start, "expire", {}, 2)
        # Negative control only. The operational rollback target is the frontend, never a lossy ZIP.
        with packaged_handler(self.work / "n1", self.client, self.clock):
            self.assertEqual(self.post(expire, 503)["error"], "adaptive_grading_unavailable")
            self.assertEqual(self.get(adaptive.KIND, start["id"])["record"], active)
        self.clock.return_value += 60_000
        with packaged_handler(self.work / "n2", self.client, self.clock):
            receipt = self.post(expire)
            self.assertEqual(self.post(expire), receipt)
            terminal = self.get(adaptive.KIND, start["id"])["record"]
            self.assertEqual(terminal["version"], 3)
            data = terminal["data"]
            self.assertEqual(data["completedAt"], deadline)
            self.assertEqual(data["status"], "expired")
            self.assertEqual(data["result"]["correct"], 1)
            self.assertEqual(data["manifestHash"], active["data"]["manifestHash"])
