"""Exercise adaptive attempts through the learning HTTP handler and DynamoDB under Moto."""

import copy
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import test_learning as http
import test_learning_prescriptions as prescriptions
import learning_adaptive
from learning_store import encode
from learning_validation import MAX_INTEGER, MAX_TIME
from test_lambda_package import LEARNING_TF, allowlist, forbidden_entries


KIND = "adaptive-attempt"
START_GENERATION = 7
CATALOG_REVISION = "catalog-n1"
RELEASE_ID = "0123456789ab-fedcba987654"
THEME = "f:tema-a"
NOW = http.NOW


def editorial_questions():
    rows = []
    for question_id in range(1, 11):
        for bank_index, bank in enumerate(("a", "b")):
            rows.append({
                "sourceExamId": f"source-{bank}",
                "bankId": f"bank-{bank}",
                "bankVersion": "v1",
                "questionId": question_id,
                "editorialRevision": f"{question_id * 2 + bank_index:064x}",
                "available": True,
                "primaryRefs": [THEME],
                "editorialAsset": {"releaseId": RELEASE_ID, "sha256": f"{question_id + bank_index * 10:064x}"},
                "gradingVersion": 1,
                "domain": str(bank_index + 1),
                "optionOrder": list("ABCD"),
                "correct": list("AB" if bank == "a" else "B"),
            })
    return rows


def ref(row):
    return {
        **{key: row[key] for key in ("sourceExamId", "bankVersion", "questionId", "editorialRevision")},
        "creditedTheme": THEME,
    }


def selector(code, value):
    result = subprocess.run(
        ["node", "--input-type=module", "-e",
         'import {readFileSync} from "node:fs";'
         'import {adaptiveCreateCommand} from "./frontend/adaptive-selection.js";'
         'import {adaptiveManifestHash,indexAdaptiveCatalog} from "./frontend/adaptive-identity.js";'
         'import {readAdaptiveExposure} from "./frontend/adaptive-exposure.js";'
         'const input = JSON.parse(readFileSync(0, "utf8"));' + code],
        cwd=http.ROOT, check=True, capture_output=True, text=True, input=json.dumps(value),
    )
    return json.loads(result.stdout)


class LearningCatalogPackageTests(unittest.TestCase):
    def test_cold_start_from_local_lambda_archive(self):
        # Use the packaged modules and bank identities, with synthetic grading material only.
        files = allowlist(LEARNING_TF, "learning_package_files")
        self.assertFalse(forbidden_entries(files))
        catalog = "learning_exam_catalog.json"
        backend = http.ROOT / "backend"
        banks = json.loads((backend / catalog).read_bytes())["exams"]
        self.assertEqual(len(banks), 24)
        traditional = {"domains": list("1234"), "exams": {
            bank: {"bankVersion": bank, "available": True, "minutes": 90,
                   "questions": {str(q): ["1", "ABCD", "B"] for q in range(1, 66)}}
            for bank in banks
        }}
        cases = {
            "missing": None,
            "truncated": b'{"domains":[',
            "invalid-json": b'{"exams":!}',
            "encoding": b'\xff',
            "root": b'[]',
            "domains": b'{"domains":["1","1","3","4"],"exams":{}}',
            "duplicate": b'{"domains":[],"domains":["1","2","3","4"],"exams":{"a":{}}}',
            "adaptive": json.dumps(dict(traditional, adaptive=[])).encode(),
            "duplicate-adaptive": json.dumps(traditional).encode()[:-1] + b',"adaptive":{"revisions":{},"revisions":{}}}',
            "traditional": json.dumps(traditional).encode(),
        }
        for case, body in cases.items():
            with self.subTest(case=case), tempfile.TemporaryDirectory() as tmp:
                archive = Path(tmp) / "learning.zip"
                with zipfile.ZipFile(archive, "w") as package:
                    for name in sorted(files - {catalog}):
                        package.write(backend / name, name)
                    if body is not None:
                        package.writestr(catalog, body)
                with zipfile.ZipFile(archive) as package:
                    self.assertEqual(set(package.namelist()), files if body is not None else files - {catalog})
                result = subprocess.run(
                    [sys.executable, "-I", "-B", str(Path(__file__).with_name("learning_catalog_probe.py")), case],
                    cwd=tmp, text=True, capture_output=True, timeout=60,
                )
                self.assertEqual(result.returncode, 0, result.stderr)


class LearningAdaptiveIntegrationTests(unittest.TestCase):
    # Share the real HTTP, Moto and OpenAPI setup with the legacy suite without inheriting its test cases.
    setUpClass = classmethod(http.LearningIntegrationTests.setUpClass.__func__)
    set_write_control = http.LearningIntegrationTests.set_write_control
    schema = http.LearningIntegrationTests.schema
    invoke = http.LearningIntegrationTests.invoke
    post = http.LearningIntegrationTests.post
    get = http.LearningIntegrationTests.get

    def setUp(self):
        http.LearningIntegrationTests.setUp(self)
        self.rows = editorial_questions()
        self.editorial_registry = {"revisions": {CATALOG_REVISION: {"available": True, "questions": self.rows}}}
        self.enterContext(patch.object(learning_adaptive, "load_catalog",
                                       return_value={"adaptive": self.editorial_registry}))
        self.control()

    def control(self, enabled=True, generation=1, admit=True, start=START_GENERATION):
        self.set_write_control(
            enabled=enabled, generation=generation, adaptiveStartEnabled=admit, adaptiveStartGeneration=start,
        )

    def create(self, *, count=10, mode="exam", minutes=90, **changes):
        return http.command(KIND, str(uuid4()), "create", {
            "manifestVersion": 1,
            "expectedStartGeneration": START_GENERATION,
            "mode": mode,
            "timeLimitMinutes": minutes,
            "requestedCount": count,
            "questionRefs": [ref(row) for row in self.rows[:count]],
            "selection": {
                "source": "local-analytics", "from": NOW - 86_400_000, "until": NOW,
                "filters": {"mode": "all", "difficulty": "all", "type": "training"},
                "catalogRevision": CATALOG_REVISION, "policyVersion": "clf-adaptive-selection/1",
                "seed": "108642fabadb5242743a9f07cee0ac00",
            },
            **changes,
        })

    def page(self, **params):
        return self.invoke(http.call("GET", {"kind": KIND, **params}))

    def change(self, start, action, data, version=1):
        return http.command(KIND, start["id"], action, data, version)

    def assert_no_receipt_or_record(self, start):
        self.get(KIND, start["id"], 404)
        receipt = self.client.get_item(TableName=http.TABLE, ConsistentRead=True, Key=encode({
            "pk": "USER#student-1#CERT#CLF-C02", "sk": f"op#{start['operationId']}",
        }))
        self.assertNotIn("Item", receipt)

    def test_capabilities_are_v2_only_and_incomplete_control_fails_closed(self):
        command = self.create()
        self.assertEqual(self.page()["capabilities"], {"canStart": True, "startGeneration": START_GENERATION})
        legacy = self.invoke(http.call("GET", {"kind": "attempt"}))
        self.assertNotIn("capabilities", legacy)
        for control, expected_start in (
            ({}, None),
            ({"adaptiveStartEnabled": "true", "adaptiveStartGeneration": 7}, 7),
            ({"adaptiveStartEnabled": True, "adaptiveStartGeneration": True}, None),
            ({"adaptiveStartEnabled": True, "adaptiveStartGeneration": 0}, None),
        ):
            with self.subTest(control=control):
                self.set_write_control(enabled=True, generation=1, **control)
                self.assertEqual(self.page()["capabilities"], {"canStart": False, "startGeneration": expected_start})
                self.assertEqual(self.post(command, 409)["error"], "adaptive_start_suspended")
                self.assert_no_receipt_or_record(command)
        self.control(enabled=False, generation=2)
        self.assertFalse(self.page()["capabilities"]["canStart"])
        self.assertEqual(self.post(command, 503)["error"], "learning_writes_paused")
        self.invoke(http.call("GET", {"kind": KIND}, scope="openid"), 403)
        self.invoke(http.call("POST", payload=command, token_use="id"), 401)

    def test_start_capability_requires_published_editorial_questions(self):
        start = self.create()
        registries = {
            "missing": {"revisions": {}},
            "retired": {"revisions": {CATALOG_REVISION: {"available": False, "questions": self.rows}}},
            "empty": {"revisions": {CATALOG_REVISION: {"available": True, "questions": []}}},
            "unavailable": {"revisions": {CATALOG_REVISION: {"available": True, "questions": [
                {**row, "available": False} for row in self.rows
            ]}}},
        }
        for label, registry in registries.items():
            with self.subTest(registry=label), patch.dict(self.editorial_registry, registry):
                self.assertEqual(self.page()["capabilities"], {
                    "canStart": False, "startGeneration": START_GENERATION,
                })
                self.assertEqual(self.post(start, 409)["error"], "adaptive_catalog_conflict")
                self.assert_no_receipt_or_record(start)

        self.assertTrue(self.page()["capabilities"]["canStart"])
        self.assertEqual(self.post(start)["version"], 1)

    def test_corrupt_revision_is_not_a_catalog_conflict_or_a_valid_partial_revision(self):
        start = self.create()
        for bad in (None, {}, {"revisions": []}, {"revisions": {CATALOG_REVISION: None}}):
            with self.subTest(registry=bad), patch.object(learning_adaptive, "load_catalog",
                                                         return_value={"adaptive": bad}):
                self.assertFalse(self.page()["capabilities"]["canStart"])
                self.assertEqual(self.post(start, 503)["error"], "adaptive_grading_unavailable")
                self.assert_no_receipt_or_record(start)
        revision = self.editorial_registry["revisions"][CATALOG_REVISION]
        for error in ({"available": 1}, {"questions": {}}, {"questions": [None]},
                      {"questions": [*self.rows, self.rows[0]]}, {"questions": [{"available": True}]},
                      {"questions": [dict(self.rows[0], correct=["Z"]), *self.rows[1:]]}):
            with self.subTest(error=error), patch.dict(revision, error):
                self.assertFalse(self.page()["capabilities"]["canStart"])
                self.assertEqual(self.post(start, 503)["error"], "adaptive_grading_unavailable")
                self.assert_no_receipt_or_record(start)
        # An unrelated damaged revision does not poison a valid one.
        self.editorial_registry["revisions"]["catalog-old"] = {"available": True, "questions": [None]}
        self.assertTrue(self.page()["capabilities"]["canStart"])
        self.assertEqual(self.post(start)["version"], 1)

    def test_existing_attempt_requires_only_its_exact_profiles(self):
        start = self.create(count=10)
        self.post(start)
        close = self.change(start, "finalize", {})
        with patch.dict(self.rows[-1], correct=["Z"]):
            self.assertFalse(self.page()["capabilities"]["canStart"])
            with patch.dict(self.rows[0], correct=["Z"]):
                self.assertEqual(self.post(close, 503)["error"], "adaptive_grading_unavailable")
            self.assertEqual(self.post(close)["version"], 2)

    def test_suspending_adaptive_starts_preserves_traditional_attempts_and_prescriptions(self):
        traditional = []
        for bank in (http.BANK, "clf-c02-03-v1"):
            command = http.command("attempt", "traditional-" + bank, "create", {
                "examId": bank, "bankVersion": bank, "mode": "exam",
                "questionIds": [1, 2], "timeLimitMinutes": 90,
            })
            ack = self.post(command)
            traditional.append((command, ack, self.get("attempt", command["id"])))

        rx = prescriptions.event(
            f"POST {prescriptions.RX_PATH}", prescriptions.ADMIN,
            payload=prescriptions.body(student="student-1"),
        )
        self.assertEqual(self.invoke(rx, 403, check=False), {"error": "prescriptions_disabled"})
        self.client.put_item(TableName=http.TABLE, Item=encode({
            **prescriptions.CONTROL_KEY, "enabled": True, "generation": 1,
        }))
        ack = self.invoke(rx, check=False)
        self.assertEqual(self.invoke(rx, check=False), ack)
        assigned = self.get("prescription", "current")

        exam = self.create()
        study = self.create(mode="study", minutes=None)
        exam_ack = self.post(exam)
        self.post(study)
        answer = {"1": self.rows[0]["correct"]}
        patch_study = self.change(study, "patch", {"answers": answer})
        saved = self.post(patch_study)
        self.assertEqual(self.post(patch_study), saved)
        self.assertEqual(self.post(self.change(study, "patch", {"index": 1}), 409)["error"], "version_conflict")
        self.get(KIND, exam["id"], 404, subject="student-2")
        self.get("prescription", "current", 404, subject="student-2")

        self.control(admit=False, start=START_GENERATION + 1)
        self.editorial_registry["revisions"][CATALOG_REVISION]["available"] = False
        self.assertFalse(self.page()["capabilities"]["canStart"])
        self.assertEqual(self.post(exam), exam_ack)
        self.assertEqual(self.get(KIND, study["id"])["record"]["data"]["answers"], answer)
        self.assertEqual(self.get("prescription", "current"), assigned)
        for command, ack, snapshot in traditional:
            self.assertEqual(self.post(command), ack)
            self.assertEqual(self.get("attempt", command["id"]), snapshot)

        finish = self.change(study, "finalize", {}, version=saved["version"])
        self.assertEqual(self.post(finish)["version"], 3)
        self.assertEqual(self.get(KIND, study["id"])["record"]["data"]["result"]["correct"], 1)
        expiration = self.change(exam, "expire", {})
        self.assertEqual(self.post(expiration, 409)["error"], "attempt_not_expired")
        deadline = self.get(KIND, exam["id"])["record"]["data"]["deadline"]
        self.clock.return_value = deadline
        expired = self.post(expiration)
        self.assertEqual(self.post(expiration), expired)
        result = self.get(KIND, exam["id"])["record"]["data"]
        self.assertEqual((result["status"], result["completedAt"]), ("expired", deadline))

    def test_js_selector_command_and_python_manifest_agree_for_twenty_slots(self):
        start = self.create(count=20, minutes=135, optionOrder={"1": list("DCBA")}, contentLanguage="en")
        create_data = {key: value for key, value in start["data"].items() if key != "expectedStartGeneration"}
        command = selector(
            'console.log(JSON.stringify(adaptiveCreateCommand('
            '{status:"ready",offer:null,createData:input.createData},input.ids)));',
            {"createData": create_data, "ids": {
                "id": start["id"], "operationId": start["operationId"], "expectedStartGeneration": START_GENERATION,
            }},
        )
        self.assertEqual(command, start)
        self.assertLess(len(json.dumps(command).encode()), 32 * 1024)
        ack = self.post(command)
        state = self.get(KIND, start["id"])["record"]["data"]
        self.assertEqual((ack["version"], state["startedAt"], state["deadline"]), (1, NOW, NOW + 135 * 60_000))
        self.assertEqual((state["requestedCount"], state["effectiveCount"], state["contentLanguage"]), (20, 20, "en"))
        slots = state["questionRefs"]
        self.assertEqual([slot["slot"] for slot in slots], list(range(1, 21)))
        self.assertEqual([slot["questionId"] for slot in slots[:2]], [1, 1])
        self.assertEqual([slot["sourceExamId"] for slot in slots[:2]], ["source-a", "source-b"])
        self.assertEqual([slot["optionOrder"] for slot in slots[:2]], [list("DCBA"), list("ABCD")])
        self.assertEqual([slot["editorialAsset"] for slot in slots], [row["editorialAsset"] for row in self.rows])
        self.assertIsNone(state["result"])
        self.assertEqual(state["checks"], {})
        browser_hash = selector(
            "console.log(JSON.stringify(await adaptiveManifestHash({...input, slots:input.questionRefs})));", state,
        )
        self.assertEqual(state["manifestHash"], browser_hash)

    def test_maximum_create_fields_fit_existing_payload_and_item_limits(self):
        revision_id = "v" * 128
        widest_theme = "f:" + "x" * 126
        for row in self.rows:
            row.update(
                sourceExamId=row["sourceExamId"].ljust(128, "x"),
                bankVersion="b" * 128,
                questionId=MAX_INTEGER - row["questionId"],
                primaryRefs=[widest_theme],
                optionOrder=list("ABCDEF"),
            )
        self.editorial_registry["revisions"][revision_id] = {"available": True, "questions": self.rows}
        self.control(start=MAX_INTEGER)
        start = self.create(
            count=20, minutes=180, expectedStartGeneration=MAX_INTEGER, timerVisible=False, contentLanguage="pt-BR",
            optionOrder={str(slot): list("FEDCBA") for slot in range(1, 21)},
            questionRefs=[dict(ref(row), creditedTheme=widest_theme) for row in self.rows],
        )
        start["data"]["selection"].update({"from": MAX_TIME - 1, "until": MAX_TIME, "catalogRevision": revision_id})
        raw = json.dumps(start)
        self.assertLess(len(raw.encode()), 32 * 1024)
        self.post(start)
        record = self.client.get_item(TableName=http.TABLE, ConsistentRead=True, Key=encode({
            "pk": "USER#student-1#CERT#CLF-C02", "sk": f"{KIND}#{start['id']}",
        }))["Item"]
        self.assertLess(len(json.dumps(record).encode()), 400 * 1024)

    def test_claims_about_catalog_and_identity_are_checked_before_admission(self):
        short = self.create()
        short["data"]["questionRefs"].pop()
        self.assertEqual(self.post(short, 400)["error"], "invalid_adaptive_attempt")

        canonical_duplicate = self.create()
        alias = dict(self.rows[0], sourceExamId="source-a-alias")
        self.rows.append(alias)
        canonical_duplicate["data"]["questionRefs"][1] = ref(alias)

        same_bank = self.create(questionRefs=[ref(row) for row in self.rows[:20:2]])
        unstated_theme = self.create()
        unstated_theme["data"]["questionRefs"][0]["creditedTheme"] = "f:another"
        unrecognized_revision = self.create()
        unrecognized_revision["data"]["selection"]["catalogRevision"] = "catalog-future"
        replaced_editorial = self.create()
        replaced_editorial["data"]["questionRefs"][0]["editorialRevision"] = "e" * 64

        for start in (canonical_duplicate, same_bank, unstated_theme, unrecognized_revision, replaced_editorial):
            with self.subTest(start=start["id"]):
                self.assertEqual(self.post(start, 409)["error"], "adaptive_catalog_conflict")
                self.assert_no_receipt_or_record(start)

        injection = self.create()
        injection["data"]["questionRefs"][0]["editorialAsset"] = self.rows[0]["editorialAsset"]
        self.assertEqual(self.post(injection, 400)["error"], "invalid_adaptive_attempt")
        self.assert_no_receipt_or_record(injection)

        shared_lineage = [dict(row, bankLineage="same-editorial-bank") for row in self.rows]
        revision = self.editorial_registry["revisions"][CATALOG_REVISION]
        with patch.dict(revision, questions=shared_lineage):
            start = self.create()
            self.assertEqual(self.post(start, 409)["error"], "adaptive_catalog_conflict")
            self.assert_no_receipt_or_record(start)

    def test_transition_fence_preserves_replay_and_rejects_a_stale_start_without_a_receipt(self):
        accepted = self.create()
        receipt = self.post(accepted)
        start = self.create()
        transact = self.client.transact_write_items

        def suspend_then_reopen(**args):
            self.control(admit=False, start=8)
            self.control(start=9)
            return transact(**args)

        with patch.object(self.client, "transact_write_items", side_effect=suspend_then_reopen):
            self.assertEqual(self.post(start, 409)["error"], "adaptive_start_suspended")
        self.assert_no_receipt_or_record(start)
        self.assertEqual(self.post(start, 409)["error"], "adaptive_start_suspended")

        self.control(admit=False, start=10)
        self.assertEqual(self.post(accepted), receipt)
        changed = copy.deepcopy(accepted)
        changed["data"]["selection"]["seed"] = "b" * 32
        self.assertEqual(self.post(changed, 409)["error"], "operation_id_reused")
        self.control(enabled=False, generation=2, admit=False, start=10)
        self.assertEqual(self.post(accepted, 503)["error"], "learning_writes_paused")
        self.control(generation=3, admit=False, start=10)
        self.assertEqual(self.post(accepted), receipt)

    def test_identical_inflight_start_returns_committed_receipt_after_adaptive_start_closes(self):
        start = self.create()
        transact = self.client.transact_write_items
        receipts = []

        def duplicate_commits_before_suspension(**args):
            with patch.object(self.client, "transact_write_items", side_effect=transact):
                receipts.append(self.post(start))
            self.control(admit=False, start=8)
            return transact(**args)

        with patch.object(self.client, "transact_write_items", side_effect=duplicate_commits_before_suspension):
            self.assertEqual(self.post(start), receipts[0])
        self.assertEqual(self.post(start), receipts[0])
        self.assertEqual(self.get(KIND, start["id"])["record"]["version"], 1)

    def test_losing_device_reads_confirmed_progress_and_does_not_overwrite_it(self):
        start = self.create()
        self.post(start)
        winner = self.change(start, "patch", {"answers": {"1": ["A", "B"]}, "flagged": [1]})
        loser = self.change(start, "patch", {"answers": {"1": []}, "flagged": [2]})
        transact = self.client.transact_write_items
        receipts = []

        def winner_commits_first(**args):
            with patch.object(self.client, "transact_write_items", side_effect=transact):
                receipts.append(self.post(winner))
            return transact(**args)

        with patch.object(self.client, "transact_write_items", side_effect=winner_commits_first):
            conflict = self.post(loser, 409)
        self.assertEqual(conflict, {"error": "version_conflict", "currentVersion": 2})
        self.assertEqual(self.post(winner), receipts[0])
        confirmed = self.get(KIND, start["id"])["record"]
        self.assertEqual(confirmed["version"], conflict["currentVersion"])
        self.assertEqual(confirmed["data"]["answers"], {"1": ["A", "B"]})
        self.assertEqual(confirmed["data"]["flagged"], [1])
        self.get(KIND, start["id"], 404, subject="different-account", **{"cognito:groups": ["admin"]})
        self.post(loser, 409, subject="different-account")
        self.get(KIND, start["id"], 404, subject="different-account")

    def test_prefix_and_cursor_separate_legacy_from_adaptive_records(self):
        starts = [self.create(), self.create()]
        for start in starts:
            self.post(start)
        self.post(self.create(), subject="different-account")
        traditional = http.command("attempt", starts[0]["id"], "create", {
            "examId": http.BANK, "bankVersion": http.BANK, "mode": "study", "timeLimitMinutes": None,
            "questionIds": [2],
        })
        self.post(traditional)
        first = self.page(limit="1")
        second = self.page(cursor=first["nextCursor"])
        listed = first["items"] + second["items"]
        self.assertEqual([record["id"] for record in listed], sorted(start["id"] for start in starts))
        self.assertEqual({record["kind"] for record in listed}, {KIND})
        self.assertIsNone(second["nextCursor"])
        self.invoke(http.call("GET", {"kind": "attempt", "cursor": first["nextCursor"]}), 400)
        old_page = self.invoke(http.call("GET", {"kind": "attempt"}))
        self.assertEqual(old_page["items"], [self.get("attempt", traditional["id"])["record"]])
        self.assertNotIn("capabilities", old_page)

    def test_confirmed_http_records_feed_selector_exposure_across_banks(self):
        start = self.create()
        self.post(start)
        self.post(self.change(start, "patch", {"answers": {"1": ["A", "B"]}}))
        traditional_attempt = http.command("attempt", str(uuid4()), "create", {
            "examId": http.BANK, "bankVersion": http.BANK, "mode": "study", "timeLimitMinutes": None,
            "questionIds": [2],
        })
        self.post(traditional_attempt)
        traditional = self.invoke(http.call("GET", {"kind": "attempt"}))
        adaptive = self.page()
        legacy_index = dict(self.rows[0], sourceExamId=http.BANK, bankVersion=http.BANK,
                            bankId="bank-traditional", questionId=2)
        exposure = selector("""
            const ownerId = "student-1", certificationId = "clf-c02";
            const scoped = (page) => ({ownerId, certificationId, status:"ready", records:page.items});
            const catalog = indexAdaptiveCatalog({catalogRevision:input.revision, entries:input.entries});
            const output = readAdaptiveExposure({ownerId, certificationId, catalog,
              reads:{traditional:scoped(input.traditional), adaptive:scoped(input.adaptive)}});
            console.log(JSON.stringify(output));
        """, {"revision": CATALOG_REVISION, "entries": [*self.rows, legacy_index],
              "traditional": traditional, "adaptive": adaptive})
        self.assertEqual({key: exposure[key] for key in ("status", "observed", "possible", "unresolved")},
                         {"status": "ready", "observed": 1, "possible": 10, "unresolved": 0})

    def test_clock_and_grading_use_confirmed_snapshot_and_original_deadline(self):
        start = self.create()
        self.post(start)
        initial = self.get(KIND, start["id"])["record"]["data"]
        change = self.change(start, "patch", {"answers": {"1": ["A", "B"], "2": ["C"], "3": ["A"]}, "index": 2})
        self.clock.return_value = initial["deadline"] - 1
        ack = self.post(change)
        self.assertEqual(self.post(self.change(start, "expire", {}, 2), 409)["error"], "attempt_not_expired")
        self.assertEqual(self.post(self.change(start, "patch", {"checked": [1]}, 2), 400)["error"],
                         "invalid_adaptive_attempt")
        self.clock.return_value = initial["deadline"]
        self.assertEqual(self.post(change), ack)
        late = self.change(start, "patch", {"answers": {"3": ["A", "B"]}}, 2)
        self.assertEqual(self.post(late, 409)["error"], "attempt_expired")
        expire = self.change(start, "expire", {}, 2)
        terminal_ack = self.post(expire)
        self.assertEqual(self.post(expire), terminal_ack)
        terminal = self.get(KIND, start["id"])["record"]["data"]
        self.assertEqual((terminal["status"], terminal["completedAt"], terminal["deadline"], terminal["timedOut"]),
                         ("expired", initial["deadline"], initial["deadline"], True))
        self.assertEqual(terminal["manifestHash"], initial["manifestHash"])
        result = terminal["result"]
        keys = ("total", "answered", "incomplete", "correct", "incorrect", "partial", "omitted", "percent")
        self.assertEqual([result[key] for key in keys], [10, 2, 8, 1, 1, 1, 7, 10])
        self.assertEqual([row["outcome"] for row in result["slots"][:4]], ["correct", "incorrect", "partial", "omitted"])
        self.assertEqual(sum(domain["total"] for domain in result["domains"]), 10)
        self.assertEqual(self.post(self.change(start, "finalize", {}, 3), 409)["error"], "attempt_closed")

    def test_practice_and_retained_editorial_profile_after_retirement(self):
        start = self.create(mode="study", minutes=None)
        started = self.post(start)
        active = self.get(KIND, start["id"])["record"]["data"]
        self.assertIsNone(active["deadline"])
        self.rows[0]["available"] = False
        self.editorial_registry["revisions"][CATALOG_REVISION]["available"] = False
        self.assertEqual(self.post(start), started)
        self.assertEqual(self.post(self.create(), 409)["error"], "adaptive_catalog_conflict")
        incomplete = self.change(start, "patch", {"answers": {"1": ["A"]}, "checked": [1]})
        self.assertEqual(self.post(incomplete, 400)["error"], "invalid_adaptive_attempt")
        self.post(self.change(start, "patch", {"answers": {"1": ["A", "B"]}, "checked": [1]}))
        self.assertEqual(self.get(KIND, start["id"])["record"]["data"]["checks"], {"1": {"correct": True}})
        self.assertEqual(self.post(self.change(start, "patch", {"answers": {"1": ["C", "D"]}}, 2), 400)["error"],
                         "invalid_adaptive_attempt")
        finalize = self.change(start, "finalize", {}, 2)
        retained = self.editorial_registry["revisions"].pop(CATALOG_REVISION)
        self.assertEqual(self.post(finalize, 503)["error"], "adaptive_grading_unavailable")
        self.assertEqual(self.get(KIND, start["id"])["record"]["version"], 2)
        self.editorial_registry["revisions"][CATALOG_REVISION] = retained
        with patch.dict(self.rows[0]["editorialAsset"], sha256="e" * 64):
            self.assertEqual(self.post(finalize, 503)["error"], "adaptive_grading_unavailable")
            self.assertEqual(self.get(KIND, start["id"])["record"]["version"], 2)
        self.post(finalize)
        terminal = self.get(KIND, start["id"])["record"]["data"]
        self.assertEqual((terminal["status"], terminal["result"]["correct"]), ("completed", 1))
        self.assertEqual(terminal["manifestHash"], active["manifestHash"])
        del self.editorial_registry["revisions"][CATALOG_REVISION]
        self.assertEqual(self.get(KIND, start["id"])["record"]["data"], terminal)

    def test_divergent_grading_profile_cannot_change_a_checked_result_under_same_manifest(self):
        first, second = (self.create(mode="study", minutes=None) for _ in range(2))
        for start in (first, second):
            self.post(start)
            self.post(self.change(start, "patch", {"answers": {"1": ["A", "B"]}, "checked": [1]}))
        checked = self.get(KIND, second["id"])["record"]
        self.assertEqual(checked["data"]["checks"], {"1": {"correct": True}})

        retained = {"available": False, "questions": copy.deepcopy(self.rows)}
        latest = {"available": True, "questions": [dict(row, bankVersion="v2") for row in self.rows]}
        next_registry = {"revisions": {CATALOG_REVISION: retained, "catalog-n2": latest}}
        finalize = self.change(second, "finalize", {}, 2)
        with patch.dict(self.editorial_registry, next_registry):
            self.post(self.change(first, "finalize", {}, 2))
            first_result = self.get(KIND, first["id"])["record"]["data"]
            self.assertEqual(first_result["manifestHash"], checked["data"]["manifestHash"])
            self.assertEqual(first_result["result"]["correct"], 1)
            with patch.dict(retained["questions"][0], correct=["C", "D"]):
                self.assertEqual(self.post(finalize, 503)["error"], "adaptive_grading_unavailable")
                detail = self.get(KIND, second["id"])
                self.assertEqual(detail["record"], checked)
                self.assertEqual(detail["record"]["version"], 2)
                self.assertNotIn('"_gradingFingerprint"', json.dumps(detail))
                self.assertNotIn('"_gradingFingerprint"', json.dumps(self.page()))

        # Roll back to the exact original registry and retry the same command.
        finalized = self.post(finalize)
        self.assertEqual(finalized["version"], 3)
        self.assertEqual(self.post(finalize), finalized)
        second_result = self.get(KIND, second["id"])["record"]["data"]
        self.assertEqual(second_result, first_result)


if __name__ == "__main__":
    unittest.main()
