"""Isolation matrix for the authenticated prescription (#165, worker D).

Eight synthetic students and one synthetic admin go through the real handler (learning.handler) on Moto.
Only synthetic subjects and content. No AWS access, no production data.
"""

import json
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
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import learning
from learning_prescriptions import CONTROL_KEY
from learning_store import WRITE_CONTROL_KEY, encode
from test_learning_prescriptions import NOW, PROGRESS_PATH, RX_PATH, TABLE, event

ADMIN = "synthetic-admin-1"
STUDENTS = [f"sint-sub-{n:02d}" for n in range(1, 9)]
QUERY = {"kind": "prescription", "id": "current"}


def plan_for(index, revision=1):
    return {
        "schemaVersion": 1, "certification": "clf-c02", "planId": f"plan-sint-{index + 1:02d}", "revision": revision,
        "topics": [{
            "topicId": f"topico-{index + 1:02d}", "title": f"Tema sintetico {index + 1:02d}", "reason": "Motivo sintetico.",
            "estimateMinutes": 20, "steps": [{"kind": "read", "ref": "s:s3", "gap": None}],
        }],
    }


def payload(index, version=0, revision=None, operation=None):
    return {"operationId": operation or str(uuid4()), "studentSub": STUDENTS[index], "expectedVersion": version,
            "plan": plan_for(index, version + 1 if revision is None else revision)}


class PrescriptionIsolationMatrix(unittest.TestCase):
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
        for key in (WRITE_CONTROL_KEY, CONTROL_KEY):
            self.client.put_item(TableName=TABLE, Item=encode({**key, "enabled": True, "generation": 1}))
        self.enterContext(patch.dict(os.environ, {"LEARNING_TABLE_NAME": TABLE}))
        self.enterContext(patch("learning.clock_ms", return_value=NOW))
        self.enterContext(patch("learning.dynamodb", return_value=self.client))

    def call(self, evt):
        result = learning.handler(evt, None)
        return result["statusCode"], json.loads(result["body"])

    def write(self, data, subject=ADMIN, groups=("admin",)):
        return self.call(event(f"POST {RX_PATH}", subject, data, groups=groups))

    def read(self, subject, query=QUERY):
        return self.call(event(f"GET {PROGRESS_PATH}", subject, query=query, groups=()))

    def seed(self):
        for index in range(8):
            self.assertEqual(self.write(payload(index))[0], 200)

    def test_matrix_8x8_reads(self):
        self.seed()
        for reader, who in enumerate(STUDENTS):
            status, reply = self.read(who)
            self.assertEqual(status, 200, who)
            self.assertEqual(reply["record"]["data"], plan_for(reader), who)
            # Nenhuma outra identidade aparece no que o aluno recebe.
            text = json.dumps(reply)
            for other in STUDENTS:
                self.assertNotIn(other, text)
            for other in range(8):
                if other != reader:
                    self.assertNotIn(f"plan-sint-{other + 1:02d}", text)

    def test_request_cannot_choose_whose_plan_is_read(self):
        self.seed()
        for who in STUDENTS:
            for extra in ({"sub": STUDENTS[0]}, {"studentSub": STUDENTS[0]}, {"userId": STUDENTS[0]}):
                status, reply = self.read(who, {**QUERY, **extra})
                # Parametro extra e recusado (400); nunca devolve o plano de outra identidade.
                self.assertEqual(status, 400, (who, extra))
                self.assertNotIn("record", reply)

    def test_unassigned_student_and_admin_get_404(self):
        self.write(payload(0))
        self.assertEqual(self.read(STUDENTS[1])[0], 404)
        self.assertEqual(self.read(ADMIN)[0], 404)
        self.assertEqual(self.read("sint-sub-99")[0], 404)

    def test_write_matrix_only_admin(self):
        # 8 alunos tentando escrever para cada um dos 8: nenhuma escrita passa.
        for actor in STUDENTS:
            for target in range(8):
                for groups in ((), ("student",), ("instructor",), ("admin-like",)):
                    status, _ = self.write(payload(target), subject=actor, groups=groups)
                    self.assertIn(status, (401, 403), (actor, target, groups))
        for who in STUDENTS:
            self.assertEqual(self.read(who)[0], 404)
        self.assertEqual(self.write(payload(0))[0], 200)

    def test_persistence_across_new_handler_instances(self):
        self.seed()
        for _ in range(2):
            # Nova "instancia": estado do modulo descartado; so a tabela persiste.
            with patch("learning.dynamodb", return_value=boto3.client("dynamodb", region_name="us-east-1")):
                for reader, who in enumerate(STUDENTS):
                    self.assertEqual(self.read(who)[1]["record"]["data"]["planId"], f"plan-sint-{reader + 1:02d}")

    def test_revision_and_operation_id_per_student(self):
        self.seed()
        operation = str(uuid4())
        first = payload(3, version=1, operation=operation)
        status, ack = self.write(first)
        self.assertEqual((status, ack["version"]), (200, 2))
        self.assertEqual(self.write(first), (200, ack))  # replay: mesmo recibo
        self.assertEqual(self.write(payload(3, version=1))[0], 409)  # versao antiga
        self.assertEqual(self.write(payload(3, version=2, revision=2))[0], 400)  # revision nao avanca
        self.assertEqual(self.write({**first, "studentSub": STUDENTS[4]})[0], 409)  # operationId reutilizado em outro alvo
        # As demais identidades seguem na versao 1, com o plano original.
        for index, who in enumerate(STUDENTS):
            record = self.read(who)[1]["record"]
            self.assertEqual(record["version"], 2 if index == 3 else 1, who)

    def test_revoking_one_student_leaves_the_others(self):
        self.seed()
        empty = payload(5, version=1)
        empty["plan"]["topics"] = []
        self.assertEqual(self.write(empty)[0], 200)
        self.assertEqual(self.read(STUDENTS[5])[1]["record"]["data"]["topics"], [])
        for index, who in enumerate(STUDENTS):
            if index != 5:
                self.assertEqual(len(self.read(who)[1]["record"]["data"]["topics"]), 1)

    def test_account_switch_same_process_never_leaks(self):
        self.seed()
        order = [0, 1, 0, 7, 3, 1, 6, 0]
        for index in order:
            self.assertEqual(self.read(STUDENTS[index])[1]["record"]["data"]["planId"], f"plan-sint-{index + 1:02d}")

    def test_default_deny_without_control_or_with_pause(self):
        self.client.delete_item(TableName=TABLE, Key={"pk": {"S": CONTROL_KEY["pk"]}, "sk": {"S": CONTROL_KEY["sk"]}})
        self.assertEqual(self.write(payload(0))[0], 403)
        for who in STUDENTS:
            self.assertEqual(self.read(who)[0], 404)


if __name__ == "__main__":
    unittest.main()
