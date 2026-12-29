"""Run once per extracted learning ZIP, with a fresh interpreter and Moto."""

import json
import subprocess
import sys
import unittest
import zipfile
from pathlib import Path


CASE = sys.argv[1]
RUNTIME = Path.cwd() / "runtime"
with zipfile.ZipFile("learning.zip") as archive:
    RUNTIME.mkdir()
    archive.extractall(RUNTIME)
CATALOG = RUNTIME / "learning_exam_catalog.json"
catalog_reads = []


def observe(event, args):
    if event == "open" and args[0] == str(CATALOG) and args[1] == "r":
        catalog_reads.append(event)


sys.addaudithook(observe)
sys.path.insert(0, str(RUNTIME))
import learning

if {"learning_adaptive", "learning_attempts"} & sys.modules.keys():
    raise AssertionError("Attempt modules imported during handler initialization")

# Load the test helpers only after the handler. They normally prepend the checkout's
# backend to sys.path, so bind all remaining runtime modules to the archive first.
import learning_adaptive
import learning_attempts

sys.path.append(str(Path(__file__).resolve().parent))
import test_learning as http
import test_learning_adaptive as adaptive
import test_learning_prescriptions as rx
from learning_store import encode


class CatalogProbe(unittest.TestCase):
    setUpClass = classmethod(http.LearningIntegrationTests.setUpClass.__func__)
    setUp = http.LearningIntegrationTests.setUp
    set_write_control = http.LearningIntegrationTests.set_write_control
    schema = http.LearningIntegrationTests.schema
    invoke = http.LearningIntegrationTests.invoke
    post = http.LearningIntegrationTests.post
    get = http.LearningIntegrationTests.get
    control = adaptive.LearningAdaptiveIntegrationTests.control
    create = adaptive.LearningAdaptiveIntegrationTests.create
    change = adaptive.LearningAdaptiveIntegrationTests.change
    page = adaptive.LearningAdaptiveIntegrationTests.page
    assert_no_receipt_or_record = adaptive.LearningAdaptiveIntegrationTests.assert_no_receipt_or_record

    def test_handler(self):
        self.assertIs(http.learning, learning)
        for path in RUNTIME.glob("*.py"):
            self.assertEqual(Path(sys.modules[path.stem].__file__), path)
        self.rows = adaptive.editorial_questions()
        start = self.create()
        self.independent_operations(start)
        self.assertFalse(catalog_reads)
        self.control()
        self.assertEqual(self.page()["capabilities"], {"canStart": False, "startGeneration": adaptive.START_GENERATION})
        if CASE == "traditional":
            self.assertEqual(self.post(start, 409)["error"], "adaptive_catalog_conflict")
        else:
            self.assertEqual(self.post(start, 503)["error"], "adaptive_grading_unavailable")
        self.assert_no_receipt_or_record(start)
        self.traditional_attempts()
        self.recover(start)

    def independent_operations(self, start):
        favorite = http.command("favorite", "s3", "set", {"active": True})
        ack = self.post(favorite)
        self.assertEqual(self.post(favorite), ack)
        self.assertTrue(self.get("favorite", "s3")["record"]["data"]["active"])
        self.post(http.command("reading", "s3", "set", {"studied": True}))
        for kind in ("attempt", "reading", "flashcard"):
            self.invoke(http.call("GET", {"kind": kind}))
        self.client.put_item(TableName=http.TABLE, Item=encode({
            "pk": "USER#student-1#CERT#CLF-C02", "sk": "prescription#current",
            "kind": "prescription", "id": "current", "version": 1, "updatedAt": http.NOW, "data": rx.plan(),
        }))
        self.assertEqual(self.get("prescription", "current")["record"]["data"], rx.plan())
        self.get("prescription", "current", 404, subject="student-2")
        event = rx.event(f"POST {rx.RX_PATH}", rx.ADMIN, payload=rx.body(student="student-1"))
        self.assertEqual(self.invoke(event, 403, check=False)["error"], "prescriptions_disabled")
        self.assertFalse(self.page()["capabilities"]["canStart"])
        self.assertEqual(self.post(start, 409)["error"], "adaptive_start_suspended")
        self.assertEqual(self.post(self.create(count=9), 400)["error"], "invalid_adaptive_attempt")

    def traditional_attempts(self):
        def create(bank):
            return http.command("attempt", bank, "create", {
                "examId": bank, "bankVersion": bank, "mode": "exam",
                "questionIds": list(range(1, 66)), "timeLimitMinutes": 90,
            })

        if CASE not in ("traditional", "adaptive", "duplicate-adaptive"):
            self.assertEqual(self.post(create(http.BANK), 503)["error"], "storage_unavailable")
            self.get("attempt", http.BANK, 404)
            return
        for bank in json.loads(CATALOG.read_bytes())["exams"]:
            self.post(create(bank))
            self.post(http.command("attempt", bank, "patch", {"answers": {"1": ["B"]}}, 1))
            self.post(http.command("attempt", bank, "finalize", {}, 2))
            result = self.get("attempt", bank)["record"]["data"]["result"]
            self.assertEqual((result["total"], result["correct"]), (65, 1))
        if CASE == "adaptive":
            self.traditional_history(create(http.BANK))
        if CASE == "traditional":
            self.traditional_rollback(create(http.BANK))

    def traditional_rollback(self, start):
        start["id"] = "rollback"
        original = CATALOG.read_bytes()
        ack = self.post(start)
        active = self.get("attempt", start["id"])["record"]
        deadline = active["data"]["deadline"]
        for missing in ("bank", "version", "question"):
            with self.subTest(missing=missing):
                catalog = json.loads(original)
                bank = catalog["exams"][http.BANK]
                if missing == "bank":
                    del catalog["exams"][http.BANK]
                elif missing == "version":
                    bank["bankVersion"] = "older-version"
                else:
                    del bank["questions"]["65"]
                CATALOG.write_text(json.dumps(catalog), encoding="utf-8")
                self.assertEqual(self.post(start), ack)
                self.assertEqual(self.post(http.command("attempt", "new", "create", start["data"]), 400),
                                 {"error": "invalid_attempt"})
                for action in ("patch", "finalize", "expire", "discard"):
                    self.clock.return_value = deadline if action in ("expire", "discard") else http.NOW
                    data = {"answers": {"65": ["B"]}} if action == "patch" else {}
                    with self.subTest(action=action):
                        command = http.command("attempt", start["id"], action, data, 1)
                        self.assertEqual(self.post(command, 400), {"error": "invalid_attempt"})
                self.clock.return_value = http.NOW
                self.assertEqual(self.get("attempt", start["id"])["record"], active)
                if missing == "question":
                    self.sync_after_rollback(start["id"])
        # Losing the file itself is transient. Retry the same expiry after restoring the archive.
        CATALOG.unlink()
        self.assertEqual(self.post(start), ack)
        self.clock.return_value = deadline
        expire = http.command("attempt", start["id"], "expire", {}, 1)
        self.assertEqual(self.post(expire, 503), {"error": "storage_unavailable"})
        self.assertEqual(self.get("attempt", start["id"])["record"], active)
        CATALOG.write_bytes(original)
        self.clock.return_value = deadline + 1000
        closed = self.post(expire)
        self.assertEqual(self.post(expire), closed)
        self.assertEqual(self.get("attempt", start["id"])["record"]["data"]["completedAt"], deadline)
        self.clock.return_value = http.NOW

    def sync_after_rollback(self, attempt_id):
        for kind, field, version in (("favorite", "active", 2), ("reading", "studied", 3)):
            for expected in range(version):
                self.post(http.command(kind, "s:queue", "set", {field: False}, expected))
        # Relay the client's requests directly to the packaged handler, without network access.
        script = Path(__file__).with_name("learning_sync_rollback.mjs")
        with subprocess.Popen(["node", str(script), attempt_id], stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, text=True) as client:
            for line in client.stdout:
                response = learning.handler(http.call(**json.loads(line)), None)
                print(json.dumps(response), file=client.stdin, flush=True)
            self.assertEqual(client.wait(timeout=5), 0)
        for kind, field, version in (("favorite", "active", 3), ("reading", "studied", 4)):
            record = self.get(kind, "s:queue")["record"]
            self.assertEqual(record["version"], version)
            self.assertTrue(record["data"][field])

    def traditional_history(self, start):
        start["id"] = "pending"
        ack = self.post(start)
        history = dict(start["data"], index=0, answers={"1": ["B"]}, checked=[], flagged=[],
                       startedAt=http.NOW - 1000, deadline=http.NOW - 1000 + 5_400_000,
                       completedAt=http.NOW, timedOut=False)
        self.post(http.command("attempt", "history", "import", history))
        saved = self.get("attempt", "history")["record"]
        retry = http.command("attempt", "history", "import", history)
        original = CATALOG.read_bytes()
        CATALOG.unlink()
        self.assertEqual(self.post(start), ack)
        self.assertEqual(self.post(retry, 503)["error"], "storage_unavailable")
        self.assertEqual(self.get("attempt", "history")["record"], saved)
        self.assertEqual(self.post(http.command("attempt", "pending", "expire", {}, 1), 409)["error"],
                         "attempt_not_expired")
        self.post(http.command("attempt", "pending", "discard", {}, 1))
        CATALOG.write_bytes(original)
        self.assertEqual(self.post(retry)["outcome"], "unchanged")
        self.assertEqual(self.get("attempt", "history")["record"], saved)

    def recover(self, start):
        kind = adaptive.KIND
        revision = {"available": True, "questions": self.rows}
        valid = json.dumps({"domains": list("1234"), "adaptive": {"revisions": {adaptive.CATALOG_REVISION: revision}}})
        CATALOG.write_text(valid, encoding="utf-8")
        reads = len(catalog_reads)
        self.assertTrue(self.page()["capabilities"]["canStart"])
        receipt = self.post(start)
        self.post(self.change(start, "patch", {"answers": {"1": ["A", "B"]}}))
        active = self.get(kind, start["id"])["record"]
        self.assertEqual(len(catalog_reads), reads + 1)
        # Replacement can preserve the file size. A warm worker must not use stale grading data.
        replacement = CATALOG.with_suffix(".new")
        replacement.write_text(valid.replace(adaptive.RELEASE_ID, "a" * 12 + "-" + "b" * 12), encoding="utf-8")
        replacement.replace(CATALOG)
        self.assertEqual(self.post(self.change(start, "finalize", {}, 2), 503)["error"],
                         "adaptive_grading_unavailable")
        CATALOG.write_text("{", encoding="utf-8")
        page = self.page()
        self.assertFalse(page["capabilities"]["canStart"])
        self.assertEqual(page["items"], [active])
        self.assertEqual(self.post(start), receipt)
        self.assertEqual(self.post(self.change(start, "expire", {}, 2), 409)["error"], "attempt_not_expired")
        self.clock.return_value = deadline = active["data"]["deadline"]
        expire = self.change(start, "expire", {}, 2)
        self.assertEqual(self.post(expire, 503)["error"], "adaptive_grading_unavailable")
        self.assertEqual(self.get(kind, start["id"])["record"], active)
        self.get(kind, start["id"], 404, subject="student-2")
        self.clock.return_value += 60_000
        CATALOG.write_text(valid, encoding="utf-8")
        self.control(admit=False)
        closed = self.post(expire)
        self.assertEqual(self.post(expire), closed)
        CATALOG.unlink()
        record = self.get(kind, start["id"])["record"]
        self.assertEqual(record["data"]["completedAt"], deadline)
        self.assertEqual(record["data"]["result"]["correct"], 1)
        self.assertEqual(record["data"]["manifestHash"], active["data"]["manifestHash"])
        self.assertEqual(self.post(expire), closed)


if __name__ == "__main__":
    unittest.main(argv=[__file__])
