"""HTTP API v2 entry point for private CLF-C02 progress."""

import base64
import binascii
import json
import logging
import os
import time
from functools import lru_cache

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

from learning_prescriptions import (
    READ_ONLY_KINDS, RECORD_ID as PRESCRIPTION_ID, PrescriptionStore,
    admin_claim, parse_command,
)
from learning_records import ACTIONS, valid_id, validate
from learning_store import LearningStore
from learning_validation import LearningError, fields, integer, require, token


MAX_PAYLOAD = 32 * 1024
OPERATION_ID = r"[0-9a-f]{8}-[0-9a-f]{4}-[45][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"
logger = logging.getLogger(__name__)


def clock_ms():
    return time.time_ns() // 1_000_000


@lru_cache(maxsize=1)
def dynamodb():
    return boto3.client("dynamodb", config=Config(
        connect_timeout=1, read_timeout=2, retries={"mode": "standard", "total_max_attempts": 2},
    ))


def response(status, payload):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"},
        "body": json.dumps(payload, separators=(",", ":")),
    }


def account(event):
    request = event.get("requestContext") or {}
    authorizer = request.get("authorizer") or {}
    jwt = authorizer.get("jwt") or {}
    claims = jwt.get("claims") or {}
    subject = claims.get("sub")
    if claims.get("token_use") != "access" or not token(subject, r"[a-zA-Z0-9-]{1,128}"):
        raise LearningError(401, "unauthorized")
    scope = claims.get("scope")
    if not isinstance(scope, str) or "portal/access" not in scope.split():
        raise LearningError(403, "insufficient_scope")
    return subject


def unique_fields(pairs):
    value = dict(pairs)
    if len(value) != len(pairs):
        raise ValueError("duplicate JSON fields")
    return value


def reject_constant(_):
    raise ValueError("invalid JSON constant")


def payload_from(event):
    raw = event.get("body")
    require(isinstance(raw, str), "invalid_json")
    try:
        max_length = 4 * ((MAX_PAYLOAD + 2) // 3) if event.get("isBase64Encoded") else MAX_PAYLOAD
        if len(raw) > max_length:
            raise LearningError(413, "payload_too_large")
        payload = base64.b64decode(raw, validate=True) if event.get("isBase64Encoded") else raw.encode("utf-8")
        if len(payload) > MAX_PAYLOAD:
            raise LearningError(413, "payload_too_large")
        return json.loads(payload.decode("utf-8"), object_pairs_hook=unique_fields, parse_constant=reject_constant)
    except (ValueError, UnicodeError, binascii.Error, RecursionError):
        raise LearningError(400, "invalid_json") from None


def command_from(event):
    command = payload_from(event)
    fields(command, ("kind", "id", "action", "operationId", "expectedVersion", "data"))
    kind, action, record_id = (command[key] for key in ("kind", "action", "id"))
    require(isinstance(kind, str) and kind in ACTIONS, "invalid_kind")
    require(valid_id(kind, record_id), "invalid_id")
    require(action in ACTIONS[kind], "invalid_action")
    require(token(command["operationId"], OPERATION_ID), "invalid_operation_id")
    version = command["expectedVersion"]
    require(integer(version), "invalid_version")
    if action in ("create", "import"):
        require(version == 0, "invalid_version")
    if action in ("patch", "finalize", "expire", "discard"):
        require(version > 0, "invalid_version")
    command["data"] = validate(kind, action, command["data"], record_id)
    return command


def read_progress(event, store):
    params = event.get("queryStringParameters") or {}
    fields(params, ("kind",), ("id", "limit", "cursor"))
    kind = params["kind"]
    require(isinstance(kind, str) and (kind in ACTIONS or kind in READ_ONLY_KINDS), "invalid_kind")
    if kind in READ_ONLY_KINDS:
        # Single fixed record only: no listing, no pagination, no other ids.
        require(set(params) == {"kind", "id"} and params["id"] == PRESCRIPTION_ID, "invalid_id")
    if "id" in params:
        require(valid_id(kind, params["id"]), "invalid_id")
        require("limit" not in params and "cursor" not in params, "invalid_pagination")
        record = store.read(kind, params["id"])
        return {"record": record, "serverTime": clock_ms()}
    limit = params.get("limit", "20")
    require(token(limit, r"[1-9][0-9]?") and int(limit) <= 50, "invalid_limit")
    after = None
    if "cursor" in params:
        cursor = params["cursor"]
        prefix = f"v1.{kind}."
        require(isinstance(cursor, str) and cursor.startswith(prefix), "invalid_cursor")
        after = cursor[len(prefix):]
        require(valid_id(kind, after), "invalid_cursor")
    items, cursor = store.page(kind, int(limit), after)
    page = {"items": items, "nextCursor": cursor}
    if kind == "adaptive-attempt":
        page["capabilities"] = store.adaptive_capabilities()
    return {**page, "serverTime": clock_ms()}


def write_progress(event, store):
    control = store.write_control()
    require(not event.get("queryStringParameters"), "invalid_data")
    return store.mutate(command_from(event), clock_ms, control)


def write_prescription(event, store):
    claims = event["requestContext"]["authorizer"]["jwt"]["claims"]
    if not admin_claim(claims):
        raise LearningError(403, "forbidden")
    require(not event.get("queryStringParameters"), "invalid_data")
    command = parse_command(payload_from(event))
    if command["studentSub"] == claims["sub"]:
        raise LearningError(403, "self_prescription_denied")
    return PrescriptionStore(store.client, store.table, claims["sub"]).write(command, clock_ms)


def handler(event, context):
    route = event.get("routeKey")
    if route == "GET /learning/clf-c02/progress":
        operation = read_progress
    elif route == "POST /learning/clf-c02/progress":
        operation = write_progress
    elif route == "POST /learning/clf-c02/prescriptions":
        operation = write_prescription
    else:
        return response(404, {"error": "not_found"})
    try:
        subject = account(event)
        store = LearningStore(dynamodb(), os.environ["LEARNING_TABLE_NAME"], subject)
        return response(200, operation(event, store))
    except LearningError as error:
        return response(error.status, error.payload)
    except ClientError as error:
        logger.warning("learning_storage_failure %s", error.response["Error"]["Code"])
        return response(503, {"error": "storage_unavailable"})
    except BotoCoreError as error:
        logger.warning("learning_storage_failure %s", type(error).__name__)
        return response(503, {"error": "storage_unavailable"})
    except Exception as error:
        logger.error("learning_internal_error %s", type(error).__name__)
        return response(500, {"error": "internal_error"})
