"""Exercise the real HTTP entry point and DynamoDB transactions under Moto."""

import base64
import json
import os
import pathlib
import subprocess
import sys
import unittest
from unittest.mock import patch
from uuid import uuid4

import boto3
from botocore.exceptions import EndpointConnectionError
from moto import mock_aws
from openapi_schema_validator import OAS30Validator
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT4


ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))
import learning
from learning_store import RECEIPT_RETENTION_SECONDS, WRITE_CONTROL_KEY, decode, encode


PATH = "/learning/clf-c02/progress"
TABLE = "learning-test"
NOW = 1_800_000_000_000
BANK = "clf-c02-65-v1"


def command(kind, record_id, action, data, version=0, **extra):
    return {
        "operationId": str(uuid4()), "kind": kind, "id": record_id, "action": action,
        "expectedVersion": version, "data": data, **extra,
    }


def call(method, query=None, payload=None, subject="student-1", **claims):
    event = {
        "routeKey": f"{method} {PATH}",
        "requestContext": {"authorizer": {"jwt": {"claims": {
            "sub": subject, "token_use": "access", "scope": "openid portal/access", **claims,
        }}}},
    }
    if query is not None:
        event["queryStringParameters"] = query
    if payload is not None:
        event["body"] = json.dumps(payload)
    return event


class LearningIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        result = subprocess.run(
            ["node", "--input-type=module", "-e",
             'import {parseContract} from "./tests/contracts/openapi.mjs"; console.log(JSON.stringify(parseContract()));'],
            cwd=ROOT, check=True, capture_output=True, text=True,
        )
        cls.base = "https://portal.invalid/openapi.json"
        cls.contract = json.loads(result.stdout)
        cls.registry = Registry().with_resource(cls.base, Resource(cls.contract, DRAFT4))

    def setUp(self):
        aws = mock_aws()
        aws.start()
        self.addCleanup(aws.stop)
        self.client = boto3.client("dynamodb", region_name="us-east-1")
        self.client.create_table(
            TableName=TABLE, BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": name, "AttributeType": "S"} for name in ("pk", "sk")],
            KeySchema=[{"AttributeName": "pk", "KeyType": "HASH"}, {"AttributeName": "sk", "KeyType": "RANGE"}],
        )
        self.client.update_time_to_live(
            TableName=TABLE, TimeToLiveSpecification={"Enabled": True, "AttributeName": "expiresAtTtl"},
        )
        self.set_write_control(enabled=True, generation=1)
        self.enterContext(patch.dict(os.environ, {"LEARNING_TABLE_NAME": TABLE}))
        self.enterContext(patch("learning.dynamodb", return_value=self.client))
        self.clock = self.enterContext(patch("learning.clock_ms", return_value=NOW))

    def set_write_control(self, **fields):
        self.client.put_item(TableName=TABLE, Item=encode({**WRITE_CONTROL_KEY, **fields}))

    def schema(self, method, suffix, value):
        pointer = PATH.replace("/", "~1")
        parent = self.contract["paths"][PATH][method]
        for segment in suffix.split("/"):
            parent = parent[segment]
        ref = parent.get("$ref", f"#/paths/{pointer}/{method}/{suffix}") + "/content/application~1json/schema"
        ref = self.base + ref
        OAS30Validator({"$ref": ref}, registry=self.registry).validate(value)

    def invoke(self, event, status=200, check=True):
        result = learning.handler(event, None)
        body = json.loads(result["body"])
        self.assertEqual(result["statusCode"], status, body)
        self.assertEqual(result["headers"]["Cache-Control"], "no-store")
        if check:
            method = event["routeKey"].split(" ", 1)[0].lower()
            self.schema(method, f"responses/{status}", body)
        return body

    def post(self, cmd, status=200, *, subject="student-1", check=True):
        if status == 200 and check:
            self.schema("post", "requestBody", cmd)
        return self.invoke(call("POST", payload=cmd, subject=subject), status, check)

    def get(self, kind, record_id, status=200, **identity):
        query = {"kind": kind, "id": record_id}
        return self.invoke(call("GET", query=query, **identity), status)

    def test_identity_scope_role_and_partition_inputs(self):
        first = command("favorite", "service:s3", "set", {"active": True})
        self.post(first)
        for role in ("student", "instructor", "admin"):
            self.get("favorite", first["id"], 404, subject=role, **{"cognito:groups": [role]})
        self.assertEqual(self.post(first, subject="student-2")["version"], 1)
        self.assertEqual(self.get("favorite", first["id"])["record"]["version"], 1)
        self.invoke(call("POST", payload={**first, "userId": "student-2"}), 400)
        query = {"kind": "favorite", "userId": "student-2"}
        self.invoke(call("GET", query=query), 400)
        self.invoke(call("GET", query={"kind": "favorite"}, token_use="id"), 401)
        self.invoke(call("GET", query={"kind": "favorite"}, subject=""), 401)
        self.invoke(call("GET", query={"kind": "favorite"}, scope="openid"), 403)
        self.invoke({"routeKey": f"GET {PATH}"}, 401)

    def test_missing_or_invalid_write_control_defaults_to_paused_after_authorization(self):
        change = command("favorite", "service:s3", "set", {"active": True})
        self.client.delete_item(TableName=TABLE, Key=encode(WRITE_CONTROL_KEY))
        self.assertEqual(self.post(change, 503), {"error": "learning_writes_paused"})
        self.invoke({"routeKey": f"POST {PATH}"}, 401)
        self.invoke(call("POST", payload=change, scope="openid"), 403)
        invalid = (
            {},
            {"enabled": "true", "generation": 1},
            {"enabled": True, "generation": True},
            {"enabled": True, "generation": 0},
            {"enabled": True, "generation": "1"},
        )
        with patch.object(self.client, "transact_write_items") as transact:
            for control in invalid:
                with self.subTest(control=control):
                    self.set_write_control(**control)
                    self.assertEqual(self.post(change, 503), {"error": "learning_writes_paused"})
            transact.assert_not_called()
        self.get("favorite", change["id"], 404)

    def test_pause_keeps_reads_and_receipts_and_resumes_with_original_operation_ids(self):
        card = "recall-s3.v1"
        review = command("flashcard", card, "review", {"rating": "recalled"})
        first = self.post(review)
        change = command("flashcard", card, "review", {"rating": "hard"}, first["version"])
        initial = self.get("flashcard", card)
        self.set_write_control(enabled=False, generation=2)

        self.assertEqual(self.post(review, 503), {"error": "learning_writes_paused"})
        self.assertEqual(self.post(change, 503), {"error": "learning_writes_paused"})
        self.assertEqual(self.get("flashcard", card), initial)
        listing = self.invoke(call("GET", {"kind": "flashcard"}))
        self.assertEqual(listing["items"], [initial["record"]])

        self.set_write_control(enabled=True, generation=3)
        self.assertEqual(self.post(review), first)
        accepted = self.post(change)
        self.assertEqual(self.post(change), accepted)
        saved = self.get("flashcard", card)["record"]
        self.assertEqual((saved["version"], saved["data"]["count"]), (2, 2))

    def test_generation_change_blocks_a_transaction_admitted_before_pause_even_after_resume(self):
        transact = self.client.transact_write_items

        for resumed in (False, True):
            with self.subTest(resumed=resumed):
                generation = 10 if resumed else 1
                self.set_write_control(enabled=True, generation=generation)
                favorite = command("favorite", f"service:s3-{generation}", "set", {"active": True})

                def pause_during_call(**args):
                    self.set_write_control(enabled=False, generation=generation + 1)
                    if resumed:
                        self.set_write_control(enabled=True, generation=generation + 2)
                    return transact(**args)

                with patch.object(self.client, "transact_write_items", side_effect=pause_during_call):
                    self.assertEqual(self.post(favorite, 503), {"error": "learning_writes_paused"})
                self.get("favorite", favorite["id"], 404)
                receipt = self.client.get_item(
                    TableName=TABLE, ConsistentRead=True, Key=encode({
                        "pk": "USER#student-1#CERT#CLF-C02", "sk": f"op#{favorite['operationId']}",
                    }),
                )
                self.assertNotIn("Item", receipt)
                if not resumed:
                    self.set_write_control(enabled=True, generation=generation + 2)
                ack = self.post(favorite)
                self.assertEqual(ack["version"], 1)
                self.assertEqual(self.post(favorite), ack)

    def test_dual_device_race_allows_one_revision_and_replays_an_identical_winner(self):
        record_id = "service:s3"
        self.post(command("favorite", record_id, "set", {"active": True}))
        laptop = command("favorite", record_id, "set", {"active": False}, 1)
        mobile = command("favorite", record_id, "set", {"active": True}, 1)
        transact = self.client.transact_write_items
        winner = []

        def mobile_writes_first(**args):
            with patch.object(self.client, "transact_write_items", side_effect=transact):
                winner.append(self.post(mobile))
                return transact(**args)

        with patch.object(self.client, "transact_write_items", side_effect=mobile_writes_first):
            self.assertEqual(self.post(laptop, 409), {"error": "version_conflict", "currentVersion": 2})
        self.assertEqual(self.post(mobile), winner[0])

        # An identical in-flight retry returns the first receipt after the transaction races.
        mobile = command("favorite", record_id, "set", {"active": False}, 2)
        with patch.object(self.client, "transact_write_items", side_effect=mobile_writes_first):
            self.assertEqual(self.post(mobile), winner[-1])
        self.assertEqual(self.post({**mobile, "data": {"active": True}}, 409)["error"], "operation_id_reused")
        self.assertFalse(self.get("favorite", record_id)["record"]["data"]["active"])

    def test_favorite_and_reading_removals_survive_stale_sets_and_imports(self):
        for kind, key in (("favorite", "active"), ("reading", "studied")):
            record_id = "service:lambda"
            self.post(command(kind, record_id, "set", {key: True}))
            self.post(command(kind, record_id, "set", {key: False}, 1))
            for version in (0, 1):
                self.assertEqual(self.post(command(kind, record_id, "set", {key: True}, version), 409)["currentVersion"], 2)
            self.assertEqual(self.post(command(kind, record_id, "import", {key: True}), 409)["error"], "import_conflict")
            self.assertEqual(self.get(kind, record_id)["record"]["data"], {key: False})

    def test_journey_independent_records_and_backward_schema_protection(self):
        goal = {"schemaVersion": 1, "category": "goal", "value": {"dailyCount": 10}}
        self.post(command("journey", "practice-target", "set", goal))
        self.post(command("journey", "focus-mode", "import", {
            "schemaVersion": 1, "category": "preference", "value": True,
        }))
        self.post(command("journey", "practice-target", "set", {**goal, "schemaVersion": 2, "value": None}, 1))
        self.assertIsNone(self.get("journey", "practice-target")["record"]["data"]["value"])
        self.assertTrue(self.get("journey", "focus-mode")["record"]["data"]["value"])
        self.assertEqual(self.post(command("journey", "practice-target", "set", goal, 2), 409)["error"], "journey_schema_conflict")

    def test_journey_import_preserves_study_date_independently_of_visits_and_version_changes(self):
        key = "s:lambda"
        initial = {"studied": True, "studiedAt": NOW - 20_000, "studiedVersion": "r1",
                   "lastReadAt": NOW - 5_000}
        self.post(command("reading", key, "import", initial))
        self.assertEqual(self.post(command("reading", key, "import", initial))["outcome"], "unchanged")
        self.post(command("reading", key, "set", {"lastReadAt": NOW}, 1))
        first = {**initial, "lastReadAt": NOW}
        self.assertEqual(self.get("reading", key)["record"]["data"], first)

        self.clock.return_value = NOW + 1000
        self.post(command("reading", key, "set", {"studied": True, "studiedVersion": "r1"}, 2))
        self.assertEqual(self.get("reading", key)["record"]["data"], first)
        self.post(command("reading", key, "set", {"studied": True, "studiedVersion": "r2"}, 3))
        self.assertEqual(self.get("reading", key)["record"]["data"],
                         {**first, "studiedAt": NOW + 1000, "studiedVersion": "r2"})
        self.post(command("reading", key, "set", {"studied": False}, 4))
        self.assertEqual(self.get("reading", key)["record"]["data"], {"studied": False, "lastReadAt": NOW})
        self.post(command("reading", key, "set", {"studied": True, "studiedAt": NOW}, 5), 400)
        self.post(command("reading", key, "set", {"studied": False, "studiedVersion": "r2"}, 5), 400)
        self.post(command("reading", "f:identidades", "import", {"lastReadAt": NOW}))
        self.assertEqual(self.get("reading", "f:identidades")["record"]["data"],
                         {"studied": False, "lastReadAt": NOW})

    def test_study_goals_edit_is_atomic_and_keeps_nulls_and_the_exam_date(self):
        goals = {"flashcardsPerDay": 18, "contentsPerWeek": 4, "examsPerWeek": None, "examDate": "2028-02-29"}
        data = {"schemaVersion": 1, "category": "goal", "value": goals}
        self.post(command("journey", "study-goals", "import", data))
        self.assertEqual(self.get("journey", "study-goals")["record"]["data"], data)
        empty = {**data, "value": dict.fromkeys(goals)}
        clearing = command("journey", "study-goals", "set", empty, 1)
        self.post(clearing)
        self.assertEqual(self.get("journey", "study-goals")["record"]["data"], empty)
        self.assertEqual(self.post(command("journey", "study-goals", "set", data, 1), 409)["currentVersion"], 2)
        for key, value in (("flashcardsPerDay", 1000), ("examsPerWeek", False), ("examDate", "2027-02-29"),
                           ("examDate", "0000-01-01")):
            invalid = {**data, "value": {**goals, key: value}}
            self.post(command("journey", "study-goals", "set", invalid, 2), 400)

    def test_partial_reading_update_keeps_studied_status_and_most_recent_read_time(self):
        start = {"studied": True, "lastReadAt": NOW - 100}
        self.post(command("reading", "concept:iam", "import", start))
        self.assertEqual(self.post(command("reading", "concept:iam", "import", start))["outcome"], "unchanged")
        self.post(command("reading", "concept:iam", "set", {"lastReadAt": NOW - 1000}, 1))
        self.assertEqual(self.get("reading", "concept:iam")["record"]["data"], start)
        self.post(command("reading", "concept:iam", "set", {"studied": False, "lastReadAt": NOW}, 2))
        self.assertEqual(self.get("reading", "concept:iam")["record"]["data"], {"studied": False, "lastReadAt": NOW})

    def test_commit_followed_by_connection_loss_replays_flashcard_without_advancing_twice(self):
        card = "recall-s3.v1"
        review = command("flashcard", card, "review", {"rating": "recalled"})
        transact = self.client.transact_write_items

        def lost_receipt(**args):
            transact(**args)
            raise EndpointConnectionError(endpoint_url="https://dynamodb.invalid")

        with patch.object(self.client, "transact_write_items", side_effect=lost_receipt):
            self.post(review, 503)
        first = self.post(review)
        self.assertEqual(first["version"], 1)
        self.assertEqual(self.get("flashcard", card)["record"]["data"], {
            "rating": "recalled", "stage": 0, "reviewedAt": NOW, "dueAt": NOW + 86_400_000, "count": 1,
        })
        self.clock.return_value += 1000
        hard = command("flashcard", card, "review", {"rating": "hard"}, 1)
        self.post(hard)
        self.assertEqual(self.post(review), first)
        self.assertEqual(self.post(command("flashcard", card, "review", {"rating": "missed"}, 1), 409)["currentVersion"], 2)
        self.assertEqual(self.get("flashcard", card)["record"]["data"], {
            "rating": "hard", "stage": 0, "reviewedAt": NOW + 1000, "dueAt": NOW + 43_201_000, "count": 2,
        })

    def test_receipt_collision_rolls_back_record_write(self):
        favorite = command("favorite", "one", "set", {"active": True})
        transact = self.client.transact_write_items

        def concurrent_duplicate_id(**args):
            receipt = args["TransactItems"][1]["Put"]["Item"].copy()
            receipt["digest"] = {"S": "different-digest"}
            self.client.put_item(TableName=TABLE, Item=receipt)
            return transact(**args)

        with patch.object(self.client, "transact_write_items", side_effect=concurrent_duplicate_id):
            self.assertEqual(self.post(favorite, 409)["error"], "operation_id_reused")
        self.get("favorite", "one", 404)

    def test_retention_is_receipt_only_and_late_retry_does_not_apply_again(self):
        cmd = command("favorite", "service:s3", "set", {"active": False})
        self.post(cmd)
        partition = "USER#student-1#CERT#CLF-C02"
        receipts = self.client.query(
            TableName=TABLE, KeyConditionExpression="pk = :pk AND begins_with(sk, :prefix)",
            ExpressionAttributeValues=encode({":pk": partition, ":prefix": "op#"}),
        )["Items"]
        receipt, = map(decode, receipts)
        self.assertEqual(receipt["expiresAtTtl"], NOW // 1000 + RECEIPT_RETENTION_SECONDS)
        record = decode(self.client.get_item(
            TableName=TABLE, Key=encode({"pk": partition, "sk": "favorite#service:s3"}),
        )["Item"])
        self.assertNotIn("expiresAtTtl", record)
        self.client.delete_item(TableName=TABLE, Key=encode({"pk": partition, "sk": receipt["sk"]}))
        self.assertEqual(self.post(cmd, 409)["error"], "version_conflict")
        self.assertEqual(self.get("favorite", cmd["id"])["record"]["version"], 1)

    def test_pagination_uses_kind_prefix_keeps_removals_and_excludes_other_accounts(self):
        for name in ("a", "b", "c"):
            self.post(command("favorite", name, "set", {"active": name != "b"}))
        self.post(command("reading", "bb", "set", {"studied": True}))
        self.post(command("favorite", "bb", "set", {"active": True}), subject="other")
        p1 = self.invoke(call("GET", {"kind": "favorite", "limit": "2"}))
        self.assertEqual([record["id"] for record in p1["items"]], ["a", "b"])
        self.assertFalse(p1["items"][1]["data"]["active"])
        p2 = self.invoke(call("GET", {"kind": "favorite", "cursor": p1["nextCursor"]}))
        self.assertEqual([record["id"] for record in p2["items"]], ["c"])
        self.assertIsNone(p2["nextCursor"])
        self.invoke(call("GET", {"kind": "reading", "cursor": p1["nextCursor"]}), 400)
        self.invoke(call("GET", {"kind": "favorite", "id": "a", "limit": "20"}), 400)
        self.invoke(call("GET", {"kind": "favorite", "limit": "51"}), 400)

    def test_attempts_have_single_terminal_result_and_immutable_timing_and_bank(self):
        start = {"examId": BANK, "bankVersion": BANK, "questionIds": [2, 1],
                 "mode": "exam", "timeLimitMinutes": 90, "optionOrder": {"2": list("DCBA")}}
        self.post(command("attempt", "exam-1", "create", start))
        attempt = self.get("attempt", "exam-1")["record"]["data"]
        self.assertEqual((attempt["startedAt"], attempt["deadline"], attempt["bankVersion"]),
                         (NOW, NOW + 5_400_000, BANK))
        self.assertEqual(attempt["questionIds"], [2, 1])
        self.assertEqual(attempt["optionOrder"], {"2": list("DCBA")})
        self.post(command("attempt", "exam-1", "patch", {"answers": {"2": ["C"]}}, 1))
        self.assertEqual(self.post(command("attempt", "exam-1", "patch", {"index": 1}, 1), 409)["error"],
                         "version_conflict")
        self.post(command("attempt", "exam-1", "patch", {"deadline": NOW + 60_000}, 2), 400)
        self.assertEqual(self.post(command("attempt", "exam-1", "expire", {}, 2), 409)["error"],
                         "attempt_not_expired")
        self.clock.return_value = attempt["deadline"]
        self.assertEqual(self.post(command("attempt", "exam-1", "patch", {"answers": {"2": ["D"]}}, 2), 409)["error"],
                         "attempt_expired")
        finalize = command("attempt", "exam-1", "finalize", {}, 2)
        receipt = self.post(finalize)
        self.assertEqual(self.post(finalize), receipt)
        self.assertEqual(self.post(command("attempt", "exam-1", "finalize", {}, 3), 409)["error"], "attempt_closed")
        result = self.get("attempt", "exam-1")["record"]["data"]
        self.assertEqual((result["status"], result["completedAt"], result["deadline"]),
                         ("expired", attempt["deadline"], attempt["deadline"]))
        self.assertEqual(result["result"]["correct"], 1)
        self.assertEqual(result["result"]["wrongIds"], [1])
        self.assertEqual(len(result["result"]["domains"]), 4)

    def test_patch_replay_racing_original_at_deadline_returns_original_receipt(self):
        start = {"examId": BANK, "bankVersion": BANK, "questionIds": [2],
                 "mode": "exam", "timeLimitMinutes": 90}
        self.post(command("attempt", "race", "create", start))
        save = command("attempt", "race", "patch", {"answers": {"2": ["C"]}}, 1)
        deadline = NOW + 5_400_000
        original = []

        def original_commits_then_retry_sees_deadline():
            with patch("learning.clock_ms", return_value=deadline - 1):
                original.append(self.post(save))
            return deadline

        self.clock.side_effect = original_commits_then_retry_sees_deadline
        self.assertEqual(self.post(save), original[0])

    def test_import_histories_from_multiple_devices_and_keep_divergence_explicit(self):
        attempt = {
            "examId": BANK, "bankVersion": BANK, "questionIds": [1], "mode": "study", "timeLimitMinutes": None,
            "index": 0, "answers": {"1": ["A", "B"]}, "checked": [1], "flagged": [],
            "startedAt": NOW - 1000, "deadline": None, "completedAt": NOW - 200, "timedOut": False,
        }
        self.post(command("attempt", "legacy-laptop", "import", attempt))
        self.post(command("attempt", "legacy-phone", "import", {**attempt, "completedAt": NOW - 100}))
        self.assertEqual(self.post(command("attempt", "legacy-laptop", "import", attempt))["outcome"], "unchanged")
        actual = self.get("attempt", "legacy-laptop")["record"]["data"]
        self.assertEqual(actual["completedAt"], NOW - 200)
        self.assertEqual(actual["result"]["percent"], 100)
        self.assertEqual(actual["bankVersion"], BANK)
        self.assertEqual(self.post(command("attempt", "legacy-laptop", "import", {**attempt, "completedAt": NOW - 50}), 409)["error"],
                         "import_conflict")
        self.get("attempt", "legacy-phone", 200)
        self.get("attempt", "legacy-phone", 404, subject="another-account")

        reviewed = {"rating": "recalled", "stage": 2, "reviewedAt": NOW - 2000,
                    "dueAt": NOW - 2000 + 7 * 86_400_000, "count": 4}
        self.post(command("flashcard", "recall-s3.v1", "import", reviewed))
        self.assertEqual(self.get("flashcard", "recall-s3.v1")["record"]["data"], reviewed)
        self.post(command("flashcard", "recall-s3.v2", "review", {"rating": "hard"}))
        self.assertEqual(self.get("flashcard", "recall-s3.v1")["record"]["data"], reviewed)
        self.assertEqual(self.get("flashcard", "recall-s3.v2")["record"]["data"]["count"], 1)

    def test_active_import_preserves_original_deadline_and_identical_reimport(self):
        attempt = {
            "examId": BANK, "bankVersion": BANK, "questionIds": [1], "mode": "exam", "timeLimitMinutes": 90,
            "index": 0, "answers": {}, "checked": [], "flagged": [], "startedAt": NOW - 5_399_500,
            "deadline": NOW + 500, "completedAt": None, "timedOut": False,
        }
        self.post(command("attempt", "legacy-active", "import", attempt))
        self.clock.return_value = NOW + 500
        self.assertEqual(self.post(command("attempt", "legacy-active", "import", attempt))["outcome"], "unchanged")
        self.assertEqual(self.get("attempt", "legacy-active")["record"]["data"]["deadline"], NOW + 500)
        self.post(command("attempt", "legacy-active", "expire", {}, 1))
        saved = self.get("attempt", "legacy-active")["record"]["data"]
        self.assertEqual((saved["status"], saved["completedAt"]), ("expired", NOW + 500))

    def test_request_validation_and_decoded_payload_bound(self):
        valid = command("favorite", "service:s3", "set", {"active": False})
        errors = [
            ({**valid, "kind": []}, "invalid_kind"),
            ({**valid, "action": "review"}, "invalid_action"),
            ({**valid, "operationId": "repeatable"}, "invalid_operation_id"),
            ({**valid, "expectedVersion": False}, "invalid_version"),
            ({**valid, "data": {"active": "false"}}, "invalid_data"),
            ({**valid, "id": "part#2"}, "invalid_id"),
            (command("flashcard", "unversioned", "review", {"rating": "missed"}), "invalid_id"),
            (command("flashcard", "card.v1", "import", {
                "rating": "recalled", "stage": 0, "reviewedAt": NOW, "dueAt": NOW + 1, "count": 1,
            }), "invalid_data"),
        ]
        for cmd, error in errors:
            with self.subTest(error=error):
                self.assertEqual(self.post(cmd, 400)["error"], error)
        for body in ('{"a":1,"a":2}', '{"a":NaN}'):
            self.assertEqual(self.invoke({**call("POST"), "body": body}, 400)["error"], "invalid_json")
        self.invoke({**call("POST"), "body": "[" * 2000 + "]" * 2000}, 400)
        raw = json.dumps(valid).encode()
        self.invoke({**call("POST"), "isBase64Encoded": True, "body": base64.b64encode(raw).decode()})
        self.invoke({**call("POST"), "body": "é" * learning.MAX_PAYLOAD}, 413)
        almost = b"x" * (learning.MAX_PAYLOAD + 1)
        self.invoke({**call("POST"), "isBase64Encoded": True, "body": base64.b64encode(almost).decode()}, 413)


if __name__ == "__main__":
    unittest.main()
