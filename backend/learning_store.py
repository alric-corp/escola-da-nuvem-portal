"""Scoped DynamoDB access and atomic mutation receipts for learning progress."""

import hashlib
import json
from decimal import Decimal

from boto3.dynamodb.types import TypeDeserializer, TypeSerializer
from botocore.exceptions import ClientError

from learning_records import transition
from learning_validation import LearningError, MAX_INTEGER, integer


RECEIPT_RETENTION_SECONDS = 30 * 24 * 60 * 60
WRITE_CONTROL_KEY = {"pk": "CONTROL#CLF-C02", "sk": "WRITES"}
_serial = TypeSerializer()
_deserial = TypeDeserializer()


def encode(item):
    return {key: _serial.serialize(value) for key, value in item.items()}


def json_value(value):
    if isinstance(value, Decimal):
        return int(value) if value == int(value) else float(value)
    if isinstance(value, dict):
        return {key: json_value(item) for key, item in value.items()}
    if isinstance(value, list):
        return [json_value(item) for item in value]
    return value


def decode(item):
    return json_value({key: _deserial.deserialize(value) for key, value in item.items()})


def public(record):
    return {key: record[key] for key in ("kind", "id", "version", "updatedAt", "data")}


class LearningStore:
    def __init__(self, client, table, subject):
        self.client = client
        self.table = table
        self.pk = f"USER#{subject}#CERT#CLF-C02"

    def _key(self, sk):
        return {"pk": self.pk, "sk": sk}

    def _get(self, sk):
        result = self.client.get_item(TableName=self.table, Key=encode(self._key(sk)), ConsistentRead=True)
        return decode(result["Item"]) if "Item" in result else None

    def write_generation(self):
        result = self.client.get_item(
            TableName=self.table, Key=encode(WRITE_CONTROL_KEY), ConsistentRead=True,
        )
        control = decode(result.get("Item", {}))
        generation = control.get("generation")
        if control.get("enabled") is not True or not integer(generation, 1):
            raise LearningError(503, "learning_writes_paused")
        return generation

    def read(self, kind, record_id):
        record = self._get(f"{kind}#{record_id}")
        if not record:
            raise LearningError(404, "record_not_found")
        return public(record)

    def page(self, kind, limit, after):
        prefix = f"{kind}#"
        params = {
            "TableName": self.table,
            "KeyConditionExpression": "pk = :pk AND begins_with(sk, :prefix)",
            "ExpressionAttributeValues": encode({":pk": self.pk, ":prefix": prefix}),
            "ConsistentRead": True,
            "Limit": limit,
        }
        if after is not None:
            params["ExclusiveStartKey"] = encode(self._key(prefix + after))
        result = self.client.query(**params)
        end = result.get("LastEvaluatedKey")
        cursor = f"v1.{kind}.{end['sk']['S'][len(prefix):]}" if end else None
        return [public(decode(record)) for record in result["Items"]], cursor

    def _receipt(self, sk, digest):
        item = self._get(sk)
        if not item:
            return None
        if item["digest"] != digest:
            raise LearningError(409, "operation_id_reused")
        return item["ack"]

    def mutate(self, command, clock, generation):
        kind, record_id, action = (command[key] for key in ("kind", "id", "action"))
        operation_id = command["operationId"]
        operation_sk = f"op#{operation_id}"
        record_sk = f"{kind}#{record_id}"
        digest = hashlib.sha256(json.dumps(command, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
        replay = self._receipt(operation_sk, digest)
        if replay is not None:
            return replay

        current = self._get(record_sk)
        now = clock()
        version = current["version"] if current else 0
        data = command["data"]
        if current and action == "import":
            # Re-run the same conversion at the record's write time so that an imported
            # active attempt does not turn into a divergent history as time passes.
            try:
                candidate = transition(kind, action, data, None, current["updatedAt"])
            except LearningError:
                candidate = None
            if candidate != current["data"]:
                replay = self._receipt(operation_sk, digest)
                if replay is not None:
                    return replay
                raise LearningError(409, "import_conflict", currentVersion=version)
            record_write = {"ConditionCheck": {
                "TableName": self.table,
                "Key": encode(self._key(record_sk)),
                "ConditionExpression": "version = :version",
                "ExpressionAttributeValues": encode({":version": version}),
            }}
            updated_at, outcome = current["updatedAt"], "unchanged"
        else:
            if version != command["expectedVersion"]:
                replay = self._receipt(operation_sk, digest)
                if replay is not None:
                    return replay
                raise LearningError(409, "version_conflict", currentVersion=version)
            if version == MAX_INTEGER:
                raise LearningError(409, "version_limit")
            updated_at, outcome = max(now, current["updatedAt"] if current else 0), "applied"
            try:
                next_data = transition(kind, action, data, current["data"] if current else None, updated_at)
            except LearningError:
                # A concurrent identical write may have committed between the
                # first receipt read and this state check (e.g. at a deadline).
                replay = self._receipt(operation_sk, digest)
                if replay is not None:
                    return replay
                raise
            record = {
                **self._key(record_sk), "kind": kind, "id": record_id, "version": version + 1,
                "updatedAt": updated_at, "data": next_data,
            }
            statement = {"TableName": self.table, "Item": encode(record)}
            if current:
                statement.update(
                    ConditionExpression="version = :version",
                    ExpressionAttributeValues=encode({":version": version}),
                )
            else:
                statement["ConditionExpression"] = "attribute_not_exists(pk)"
            record_write = {"Put": statement}

        ack = {
            "operationId": operation_id, "kind": kind, "id": record_id,
            "version": version + 1 if outcome == "applied" else version,
            "updatedAt": updated_at, "outcome": outcome,
        }
        receipt = {
            **self._key(operation_sk), "digest": digest, "ack": ack,
            "expiresAtTtl": now // 1000 + RECEIPT_RETENTION_SECONDS,
        }
        # Serialize every new commit with operator changes. A request admitted by an
        # earlier generation cannot write after a pause, including after a quick resume.
        control_check = {"ConditionCheck": {
            "TableName": self.table,
            "Key": encode(WRITE_CONTROL_KEY),
            "ConditionExpression": "#enabled = :enabled AND #generation = :generation",
            "ExpressionAttributeNames": {"#enabled": "enabled", "#generation": "generation"},
            "ExpressionAttributeValues": encode({":enabled": True, ":generation": generation}),
        }}
        try:
            self.client.transact_write_items(TransactItems=[record_write, {"Put": {
                "TableName": self.table,
                "Item": encode(receipt),
                "ConditionExpression": "attribute_not_exists(pk)",
            }}, control_check])
        except ClientError as error:
            if error.response["Error"]["Code"] not in ("TransactionCanceledException", "TransactionConflictException"):
                raise
            if self.write_generation() != generation:
                raise LearningError(503, "learning_writes_paused") from None
            replay = self._receipt(operation_sk, digest)
            if replay is not None:
                return replay
            latest = self._get(record_sk)
            latest_version = latest["version"] if latest else 0
            if latest_version != version:
                code = "import_conflict" if action == "import" else "version_conflict"
                raise LearningError(409, code, currentVersion=latest_version) from None
            # DynamoDB can reject a transaction while a concurrent transaction is
            # still in flight. The client retries the same command and operation ID.
            raise LearningError(503, "storage_unavailable") from None
        return ack
