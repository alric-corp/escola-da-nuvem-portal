"""Prescription (#165) through the real HTTP entry point and DynamoDB transactions under Moto.

Only synthetic subjects and content. No AWS access.
"""

import io
import json
import logging
import os
import pathlib
import sys
import unittest
from unittest.mock import patch
from uuid import uuid4

import boto3
from moto import mock_aws


ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))
import learning
import learning_prescriptions
from learning_prescriptions import CONTROL_KEY
from learning_store import WRITE_CONTROL_KEY, encode


TABLE = "learning-test"
NOW = 1_800_000_000_000
ADMIN = "synthetic-admin-1"
STUDENT = "synthetic-student-1"
OTHER = "synthetic-student-2"
RX_PATH = "/learning/clf-c02/prescriptions"
PROGRESS_PATH = "/learning/clf-c02/progress"
SECRET_TEXT = "Conteudo sintetico privado XYZ"


def plan(revision=1, topics=True):
    return {
        "schemaVersion": 1, "certification": "clf-c02", "planId": "plan-synthetic-01", "revision": revision,
        "topics": [{
            "topicId": "s3-basics", "title": SECRET_TEXT, "reason": "Revisar classes de armazenamento.",
            "estimateMinutes": 30, "steps": [{"kind": "read", "ref": "s:s3", "gap": None}],
        }] if topics else [],
    }


def body(student=STUDENT, version=0, revision=None, topics=True, operation=None, **extra):
    return {
        "operationId": operation or str(uuid4()), "studentSub": student, "expectedVersion": version,
        "plan": plan(version + 1 if revision is None else revision, topics), **extra,
    }


def event(route, subject, payload=None, query=None, groups=("admin",), raw=None, **claims):
    claim = {"sub": subject, "token_use": "access", "scope": "openid portal/access", **claims}
    if groups is not None:
        claim["cognito:groups"] = list(groups)
    result = {"routeKey": route, "requestContext": {"authorizer": {"jwt": {"claims": claim}}}}
    if payload is not None:
        result["body"] = json.dumps(payload)
    if raw is not None:
        result["body"] = raw
    if query is not None:
        result["queryStringParameters"] = query
    return result


class PrescriptionIntegrationTests(unittest.TestCase):
    def setUp(self):
        aws = mock_aws()
        aws.start()
        self.addCleanup(aws.stop)
        self.client = boto3.client("dynamodb", region_name="us-east-1")
        self.client.create_table(
            TableName=TABLE, BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": n, "AttributeType": "S"} for n in ("pk", "sk")],
            KeySchema=[{"AttributeName": "pk", "KeyType": "HASH"}, {"AttributeName": "sk", "KeyType": "RANGE"}],
        )
        self.put_control(WRITE_CONTROL_KEY, enabled=True, generation=1)
        self.put_control(CONTROL_KEY, enabled=True, generation=1)
        self.enterContext(patch.dict(os.environ, {"LEARNING_TABLE_NAME": TABLE}))
        self.enterContext(patch("learning.dynamodb", return_value=self.client))
        self.enterContext(patch("learning.clock_ms", return_value=NOW))
        self.log = io.StringIO()
        handler = logging.StreamHandler(self.log)
        logging.getLogger().addHandler(handler)
        previous = logging.getLogger().level
        logging.getLogger().setLevel(logging.INFO)
        self.addCleanup(lambda: (logging.getLogger().removeHandler(handler), logging.getLogger().setLevel(previous)))

    def put_control(self, key, **fields):
        self.client.put_item(TableName=TABLE, Item=encode({**key, **fields}))

    def items(self):
        return self.client.scan(TableName=TABLE)["Items"]

    def prescription_items(self):
        return [i for i in self.items() if not i["pk"]["S"].startswith("CONTROL#")]

    def invoke(self, evt, status=200):
        result = learning.handler(evt, None)
        data = json.loads(result["body"])
        self.assertEqual(result["statusCode"], status, data)
        self.assertEqual(result["headers"]["Cache-Control"], "no-store")
        return data

    def write(self, payload=None, status=200, subject=ADMIN, **kwargs):
        return self.invoke(event(f"POST {RX_PATH}", subject, payload if payload is not None else body(), **kwargs), status)

    def read(self, subject=STUDENT, status=200, query=None, **kwargs):
        query = query if query is not None else {"kind": "prescription", "id": "current"}
        return self.invoke(event(f"GET {PROGRESS_PATH}", subject, query=query, groups=kwargs.pop("groups", ()), **kwargs), status)

    # --- happy path and response shape -------------------------------------------------

    def test_admin_write_then_student_read_with_minimal_response(self):
        ack = self.write()
        self.assertEqual(set(ack), {"operationId", "kind", "id", "version", "updatedAt", "outcome"})
        self.assertEqual((ack["kind"], ack["id"], ack["version"], ack["outcome"]), ("prescription", "current", 1, "applied"))
        record = self.read()["record"]
        self.assertEqual(set(record), {"kind", "id", "version", "updatedAt", "data"})
        self.assertEqual(record["data"], plan())
        text = json.dumps(record) + json.dumps(ack)
        for forbidden in (STUDENT, ADMIN, "author", "studentSub"):
            self.assertNotIn(forbidden, text)

    def test_other_students_and_admin_see_nothing(self):
        self.write()
        self.read(subject=OTHER, status=404)
        self.read(subject=ADMIN, status=404, groups=("admin",))

    def test_receipt_is_outside_the_student_partition(self):
        self.write()
        student_keys = [i["sk"]["S"] for i in self.items() if i["pk"]["S"] == f"USER#{STUDENT}#CERT#CLF-C02"]
        admin_keys = [i["sk"]["S"] for i in self.items() if i["pk"]["S"] == f"USER#{ADMIN}#CERT#CLF-C02"]
        self.assertEqual(student_keys, ["prescription#current"])
        self.assertEqual(len(admin_keys), 1)
        self.assertTrue(admin_keys[0].startswith("rxop#"))
        stored = [i for i in self.items() if i["pk"]["S"] == f"USER#{STUDENT}#CERT#CLF-C02"][0]
        self.assertNotIn("author", stored)
        self.assertNotIn(ADMIN, json.dumps(stored))

    def test_write_uses_only_transactions(self):
        with patch.object(self.client, "put_item", side_effect=AssertionError("isolated put_item")) as spy:
            self.write()
            self.write(body(version=1))
        spy.assert_not_called()

    # --- actor authorization ------------------------------------------------------------

    def test_only_the_admin_group_may_write(self):
        for groups in (None, (), ("student",), ("instructor",), ("administrator",), ("Admin",), ("admin-x",)):
            self.assertEqual(self.write(status=403, groups=groups), {"error": "forbidden"})
        self.write(status=403, groups=("student",), **{"custom:role": "admin"})
        self.assertEqual(self.prescription_items(), [])

    def test_group_claim_text_forms(self):
        self.write(groups=None, **{"cognito:groups": "[student admin]"})
        self.write(body(version=1), groups=None, **{"cognito:groups": "[student administrators]"}, status=403)

    def test_body_cannot_grant_roles_or_identity(self):
        for extra in ({"groups": ["admin"]}, {"author": ADMIN}, {"userId": STUDENT}, {"role": "admin"}):
            self.write(body(**extra), status=400)
        self.invoke(event(f"POST {RX_PATH}", ADMIN, body(), query={"x": "1"}), 400)
        self.assertEqual(self.prescription_items(), [])

    def test_authentication_and_scope_precede_authorization(self):
        self.write(status=401, token_use="id")
        self.write(status=401, subject="")
        self.write(status=403, scope="openid")
        self.invoke({"routeKey": f"POST {RX_PATH}"}, 401)

    def test_self_prescription_is_denied(self):
        self.assertEqual(self.write(body(student=ADMIN), status=403), {"error": "self_prescription_denied"})
        self.assertEqual(self.prescription_items(), [])

    def test_student_sub_must_be_an_opaque_subject_not_an_email(self):
        for value in ("student@example.invalid", "", "a b", "x" * 129, None, 7, ["x"]):
            self.write(body(student=value), status=400)
        self.assertEqual(self.prescription_items(), [])

    # --- default deny control -----------------------------------------------------------

    def test_missing_or_invalid_prescription_control_denies(self):
        self.client.delete_item(TableName=TABLE, Key=encode(CONTROL_KEY))
        self.assertEqual(self.write(status=403), {"error": "prescriptions_disabled"})
        for fields in ({}, {"enabled": False, "generation": 1}, {"enabled": "true", "generation": 1},
                       {"enabled": True, "generation": 0}, {"enabled": True, "generation": True}, {"enabled": True}):
            self.client.delete_item(TableName=TABLE, Key=encode(CONTROL_KEY))
            self.put_control(CONTROL_KEY, **fields)
            self.assertEqual(self.write(status=403), {"error": "prescriptions_disabled"}, fields)
        self.assertEqual(self.prescription_items(), [])

    def test_global_learning_pause_also_denies(self):
        self.put_control(WRITE_CONTROL_KEY, enabled=False, generation=2)
        self.assertEqual(self.write(status=503), {"error": "learning_writes_paused"})
        self.assertEqual(self.prescription_items(), [])

    def test_control_generation_change_during_transaction_writes_nothing(self):
        real = learning_prescriptions.PrescriptionStore.control_generation

        def stale(store):
            generation = real(store)
            self.put_control(CONTROL_KEY, enabled=True, generation=generation + 1)
            return generation
        with patch.object(learning_prescriptions.PrescriptionStore, "control_generation", stale):
            self.write(status=503)
        self.assertEqual(self.prescription_items(), [])

    def test_reading_is_not_gated_by_the_prescription_control(self):
        self.write()
        self.client.delete_item(TableName=TABLE, Key=encode(CONTROL_KEY))
        self.assertEqual(self.read()["record"]["version"], 1)

    # --- dispatch isolation -------------------------------------------------------------

    def test_progress_route_cannot_write_prescriptions(self):
        command = {"operationId": str(uuid4()), "kind": "prescription", "id": "current", "action": "set",
                   "expectedVersion": 0, "data": {"schemaVersion": 1, "category": "goal", "value": None}}
        for subject, groups in ((STUDENT, ()), (ADMIN, ("admin",))):
            self.assertEqual(self.invoke(event(f"POST {PROGRESS_PATH}", subject, command, groups=groups), 400),
                             {"error": "invalid_kind"})
        self.assertEqual(self.prescription_items(), [])

    def test_prescription_route_never_falls_into_journey_branches(self):
        journey = {"operationId": str(uuid4()), "kind": "journey", "id": "study-goals", "action": "set",
                   "expectedVersion": 0, "data": {"schemaVersion": 1, "category": "goal", "value": None}}
        self.write(journey, status=400)
        self.assertEqual(self.prescription_items(), [])

    def test_read_only_kind_rejects_listing_and_other_ids(self):
        self.write()
        for query in ({"kind": "prescription"}, {"kind": "prescription", "limit": "5"},
                      {"kind": "prescription", "id": "other"}, {"kind": "prescription", "id": "current", "limit": "5"},
                      {"kind": "prescription", "id": "current", "cursor": "v1.prescription.x"},
                      {"kind": "prescription", "id": "current", "userId": OTHER}):
            self.assertEqual(self.read(status=400, query=query)["error"].split("_")[0], "invalid", query)

    def test_unknown_routes_and_other_kinds_are_unchanged(self):
        self.assertEqual(self.invoke(event("POST /learning/clf-c02/prescriptions/x", ADMIN), 404), {"error": "not_found"})
        self.assertEqual(self.invoke(event("GET /learning/clf-c02/prescriptions", ADMIN), 404), {"error": "not_found"})
        self.read(status=400, query={"kind": "unknown", "id": "current"})

    # --- versioning, idempotency, revocation --------------------------------------------

    def test_replay_returns_the_original_receipt_without_a_second_write(self):
        payload = body()
        first = self.write(payload)
        with patch("learning.clock_ms", return_value=NOW + 5000):
            self.assertEqual(self.write(payload), first)
        self.assertEqual(self.read()["record"]["version"], 1)

    def test_reused_operation_with_other_content_conflicts(self):
        payload = body()
        self.write(payload)
        changed = {**payload, "studentSub": OTHER}
        self.assertEqual(self.write(changed, status=409), {"error": "operation_id_reused"})
        self.read(subject=OTHER, status=404)

    def test_expected_version_and_revision(self):
        self.write()
        self.assertEqual(self.write(body(version=0), status=409), {"error": "version_conflict", "currentVersion": 1})
        self.write(body(version=1, revision=1), status=400)
        self.write(body(version=1, revision=3), status=400)
        self.assertEqual(self.write(body(version=1))["version"], 2)
        self.assertEqual(self.read()["record"]["data"]["revision"], 2)

    def test_revocation_by_empty_topics_revision(self):
        self.write(body(topics=False), status=400)
        self.write()
        self.assertEqual(self.write(body(version=1, topics=False))["version"], 2)
        self.assertEqual(self.read()["record"]["data"]["topics"], [])

    def test_invalid_plans_write_nothing(self):
        for mutate in (lambda p: p.update(planId="Joao"), lambda p: p.update(extra=1),
                       lambda p: p["topics"][0].update(title="a@b.c"), lambda p: p.update(certification="saa-c03")):
            payload = body()
            mutate(payload["plan"])
            self.write(payload, status=400)
        self.assertEqual(self.prescription_items(), [])

    def test_malformed_bodies(self):
        for raw in ("{", "[]", '{"operationId":"x","operationId":"y"}', "NaN", '{"a":NaN}'):
            self.invoke(event(f"POST {RX_PATH}", ADMIN, raw=raw), 400)
        self.invoke(event(f"POST {RX_PATH}", ADMIN, raw="x" * (32 * 1024 + 1)), 413)

    # --- privacy ------------------------------------------------------------------------

    def test_logs_never_carry_subjects_or_content(self):
        self.write()
        self.write(body(student=ADMIN), status=403)
        self.write(status=403, groups=("student",))
        self.put_control(WRITE_CONTROL_KEY, enabled=False, generation=2)
        self.write(status=503)
        with patch.object(self.client, "get_item", side_effect=RuntimeError(f"{STUDENT} {SECRET_TEXT}")):
            self.write(status=500)
        output = self.log.getvalue()
        for forbidden in (STUDENT, ADMIN, SECRET_TEXT, "plan-synthetic-01"):
            self.assertNotIn(forbidden, output)


if __name__ == "__main__":
    unittest.main()
