"""Authenticated pedagogical prescription (#165): admin-only write, student read via GET.

Isolated from learning_records.validate/transition on purpose: a prescription never
reaches the journey branch. Nothing here logs the student subject or plan content.
"""

import hashlib
import json
import re

from botocore.exceptions import ClientError

from learning_store import RECEIPT_RETENTION_SECONDS, WRITE_CONTROL_KEY, decode, encode
from learning_validation import LearningError, MAX_INTEGER, fields, integer, require, token


KIND = "prescription"
RECORD_ID = "current"
READ_ONLY_KINDS = (KIND,)
CONTROL_KEY = {"pk": "CONTROL#CLF-C02", "sk": "PRESCRIPTIONS"}
ADMIN_GROUP = "admin"
SUBJECT = r"[a-zA-Z0-9-]{1,128}"
OPERATION_ID = r"[0-9a-f]{8}-[0-9a-f]{4}-[45][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"

TOKEN = r"[a-z0-9][a-z0-9-]{0,63}"
PLAN_ID = r"plan-[a-z0-9-]{1,48}"
SAFE_TEXT = re.compile(r"[\w .,;:()/+-]+", re.UNICODE)
REF_SFC = r"[sfc]:[a-z0-9][a-z0-9-]{0,63}"
REF = {
    "read": REF_SFC, "compare": REF_SFC, "flashcards": REF_SFC, "challenge": TOKEN,
    "training": r"[a-z0-9-]{1,32}(/[a-z0-9-]{1,48}){1,2}",
}
GAP_CODES = ("no-challenge", "no-theme-filter", "no-reference")
MAX_TOPICS, MAX_STEPS, MAX_TITLE, MAX_REASON, MAX_MINUTES = 12, 8, 80, 280, 240


def admin_claim(claims):
    """True only when cognito:groups contains exactly the admin group. Fail closed."""
    value = claims.get("cognito:groups")
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except ValueError:
            # HTTP API: "[a b]" separado por espaço. Colchete extra ou vírgula não é grupo: nega.
            inner = re.fullmatch(r"\[([^\[\],]*)\]", value.strip())
            value = inner.group(1).split() if inner else []
    return isinstance(value, list) and ADMIN_GROUP in [g for g in value if isinstance(g, str)]


def safe_text(value, limit):
    return (isinstance(value, str) and 1 <= len(value) <= limit and value == value.strip()
            and SAFE_TEXT.fullmatch(value) is not None and "_" not in value)


def validate_step(step):
    fields(step, ("kind", "ref", "gap"))
    kind, ref, gap = step["kind"], step["ref"], step["gap"]
    require(isinstance(kind, str) and kind in REF, "invalid_plan")
    if gap is None:
        require(token(ref, REF[kind]), "invalid_plan")
        return
    fields(gap, ("code",))
    require(gap["code"] in GAP_CODES, "invalid_plan")
    if gap["code"] == "no-theme-filter":
        require(kind == "training" and token(ref, REF["training"]), "invalid_plan")
    else:
        require(ref is None, "invalid_plan")


def validate_topic(topic):
    fields(topic, ("topicId", "title", "reason", "estimateMinutes", "steps"))
    require(token(topic["topicId"], TOKEN) and safe_text(topic["title"], MAX_TITLE)
            and safe_text(topic["reason"], MAX_REASON), "invalid_plan")
    require(integer(topic["estimateMinutes"], 1, MAX_MINUTES), "invalid_plan")
    steps = topic["steps"]
    require(isinstance(steps, list) and 1 <= len(steps) <= MAX_STEPS, "invalid_plan")
    for step in steps:
        validate_step(step)


def validate_plan(plan):
    """Same contract as frontend/recovery-contract.js. Empty topics only revoke."""
    fields(plan, ("schemaVersion", "certification", "planId", "revision", "topics"))
    require(plan["schemaVersion"] == 1 and type(plan["schemaVersion"]) is int, "invalid_plan")
    require(plan["certification"] == "clf-c02" and token(plan["planId"], PLAN_ID), "invalid_plan")
    require(integer(plan["revision"], 1, 2_147_483_647), "invalid_plan")
    topics = plan["topics"]
    require(isinstance(topics, list) and len(topics) <= MAX_TOPICS, "invalid_plan")
    for topic in topics:
        require(isinstance(topic, dict), "invalid_plan")
        validate_topic(topic)
    ids = [topic["topicId"] for topic in topics]
    require(len(set(ids)) == len(ids), "invalid_plan")


def parse_command(command):
    fields(command, ("operationId", "studentSub", "expectedVersion", "plan"))
    require(token(command["operationId"], OPERATION_ID), "invalid_operation_id")
    require(token(command["studentSub"], SUBJECT), "invalid_student")
    require(integer(command["expectedVersion"], 0, MAX_INTEGER - 1), "invalid_version")
    validate_plan(command["plan"])
    plan, version = command["plan"], command["expectedVersion"]
    require(plan["revision"] == version + 1, "invalid_revision")
    # Revoking needs something to revoke; the first revision must carry content.
    require(plan["topics"] or version > 0, "invalid_plan")
    return command


class PrescriptionStore:
    def __init__(self, client, table, admin_sub):
        self.client, self.table = client, table
        self.admin_pk = f"USER#{admin_sub}#CERT#CLF-C02"

    def _get(self, key):
        result = self.client.get_item(TableName=self.table, Key=encode(key), ConsistentRead=True)
        return decode(result["Item"]) if "Item" in result else None

    def control_generation(self):
        control = self._get(CONTROL_KEY) or {}
        generation = control.get("generation")
        if control.get("enabled") is not True or not integer(generation, 1):
            raise LearningError(403, "prescriptions_disabled")
        return generation

    def _receipt(self, operation_sk, digest):
        item = self._get({"pk": self.admin_pk, "sk": operation_sk})
        if not item:
            return None
        if item["digest"] != digest:
            raise LearningError(409, "operation_id_reused")
        return item["ack"]

    def write(self, command, clock):
        student_pk = f"USER#{command['studentSub']}#CERT#CLF-C02"
        record_key = {"pk": student_pk, "sk": f"{KIND}#{RECORD_ID}"}
        operation_sk = f"rxop#{command['operationId']}"
        digest = hashlib.sha256(json.dumps(command, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
        replay = self._receipt(operation_sk, digest)
        if replay is not None:
            return replay
        generation = self.control_generation()
        learning_control = self._get(WRITE_CONTROL_KEY) or {}
        if learning_control.get("enabled") is not True or not integer(learning_control.get("generation"), 1):
            raise LearningError(503, "learning_writes_paused")
        write_generation = learning_control["generation"]

        current = self._get(record_key)
        version = current["version"] if current else 0
        if version != command["expectedVersion"]:
            raise LearningError(409, "version_conflict", currentVersion=version)
        now = clock()
        updated_at = max(now, current["updatedAt"] if current else 0)
        plan = command["plan"]
        record = {**record_key, "kind": KIND, "id": RECORD_ID, "version": version + 1,
                  "updatedAt": updated_at, "data": plan}
        put = {"TableName": self.table, "Item": encode(record)}
        if current:
            put.update(ConditionExpression="version = :version",
                       ExpressionAttributeValues=encode({":version": version}))
        else:
            put["ConditionExpression"] = "attribute_not_exists(pk)"
        ack = {"operationId": command["operationId"], "kind": KIND, "id": RECORD_ID,
               "version": version + 1, "updatedAt": updated_at, "outcome": "applied"}
        # Receipt lives in the admin's own partition (never the student's).
        receipt = {"pk": self.admin_pk, "sk": operation_sk, "digest": digest, "ack": ack,
                   "expiresAtTtl": now // 1000 + RECEIPT_RETENTION_SECONDS}

        def check(key, generation_value):
            return {"ConditionCheck": {
                "TableName": self.table, "Key": encode(key),
                "ConditionExpression": "#enabled = :enabled AND #generation = :generation",
                "ExpressionAttributeNames": {"#enabled": "enabled", "#generation": "generation"},
                "ExpressionAttributeValues": encode({":enabled": True, ":generation": generation_value}),
            }}
        try:
            self.client.transact_write_items(TransactItems=[
                {"Put": put},
                {"Put": {"TableName": self.table, "Item": encode(receipt),
                         "ConditionExpression": "attribute_not_exists(pk)"}},
                check(CONTROL_KEY, generation),
                check(WRITE_CONTROL_KEY, write_generation),
            ])
        except ClientError as error:
            if error.response["Error"]["Code"] not in ("TransactionCanceledException", "TransactionConflictException"):
                raise
            replay = self._receipt(operation_sk, digest)
            if replay is not None:
                return replay
            latest = self._get(record_key)
            latest_version = latest["version"] if latest else 0
            if latest_version != version:
                raise LearningError(409, "version_conflict", currentVersion=latest_version) from None
            raise LearningError(503, "storage_unavailable") from None
        return ack
