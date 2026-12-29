"""Loopback-only Playwright fixture exercising learning.handler with Moto."""

import argparse
import base64
import json
import os
import pathlib
import socket
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock
from urllib.parse import parse_qsl, urlsplit

import boto3
from moto import mock_aws

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "backend"))
import learning
from learning_store import WRITE_CONTROL_KEY, encode
from learning_validation import MAX_TIME, integer


PATH = "/learning/clf-c02/progress"
TABLE = "playwright-learning"
GATE = Lock()
FAULTS = []
REQUESTS = []
clock_offset = 0
write_control = {**WRITE_CONTROL_KEY, "generation": 0}
adaptive_fixture = False


def configure_adaptive(path):
    import learning_adaptive

    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("Invalid adaptive test fixture")
    registry = data.get("registry")
    enabled = data.get("enabled", True)
    generation = data.get("generation", 1)
    clock = data.get("clock")
    if (not isinstance(registry, dict) or not isinstance(registry.get("revisions"), dict)
            or type(enabled) is not bool or not integer(generation, 1)
            or clock is not None and not integer(clock, 1, MAX_TIME)):
        raise ValueError("Invalid adaptive test fixture")
    learning_adaptive.load_catalog = lambda error: {"adaptive": registry}
    write_control.update(adaptiveStartEnabled=enabled, adaptiveStartGeneration=generation)
    return clock


def update_write_control(data):
    next_control = dict(write_control)
    if "writesEnabled" in data:
        enabled = data["writesEnabled"]
        if type(enabled) is not bool:
            raise ValueError("Invalid global test write control")
        next_control.update(enabled=enabled, generation=write_control["generation"] + 1)
    if "adaptiveStartEnabled" in data:
        enabled = data["adaptiveStartEnabled"]
        generation = data.get("adaptiveStartGeneration", write_control.get("adaptiveStartGeneration", 0) + 1)
        if not adaptive_fixture or type(enabled) is not bool or not integer(generation, 1):
            raise ValueError("Invalid adaptive test start control")
        next_control.update(adaptiveStartEnabled=enabled, adaptiveStartGeneration=generation)
    if next_control != write_control:
        client.put_item(TableName=TABLE, Item=encode(next_control))
        write_control.update(next_control)


def add_fault(fault):
    if (not isinstance(fault, dict) or fault.get("mode") not in ("before", "after")
            or not integer(fault.get("remaining"), 1, 1000) or not isinstance(fault.get("when"), dict)):
        raise ValueError("Invalid loopback fault")
    FAULTS[:] = [active for active in FAULTS if active["remaining"] > 0]
    FAULTS.append(fault)


class Server(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def result(self, status, body):
        payload = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(payload)))
        self.end_headers()
        try:
            self.wfile.write(payload)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def dispatch(self):
        global clock_offset
        url = urlsplit(self.path)
        raw = self.rfile.read(int(self.headers.get("content-length", 0))).decode()
        if url.path == "/__test":
            with GATE:
                if self.command == "POST":
                    try:
                        data = json.loads(raw)
                        if not isinstance(data, dict) or type(data.get("advance", 0)) is not int:
                            raise ValueError("Invalid test control command")
                        if "fault" in data:
                            add_fault(data["fault"])
                        update_write_control(data)
                        clock_offset += data.get("advance", 0)
                    except (TypeError, ValueError):
                        self.result(400, {"error": "invalid_test_control"})
                        return
                self.result(200, {"requests": REQUESTS})
            return
        if url.path != PATH:
            self.result(404, {"error": "not_found"})
            return
        try:
            _, encoded, suffix = self.headers["Authorization"].split(".")
            if suffix != "fixture":
                raise ValueError()
            claims = json.loads(base64.urlsafe_b64decode(encoded + "=" * (-len(encoded) % 4)))
        except (AttributeError, KeyError, ValueError):
            claims = {}
        query = dict(parse_qsl(url.query))
        # Exercise the actual cursor path even for small datasets.
        if "limit" in query:
            query["limit"] = "2"
        event = {
            "routeKey": f"{self.command} {PATH}",
            "requestContext": {"authorizer": {"jwt": {"claims": claims}}},
            "queryStringParameters": query,
            "body": raw,
        }
        data = json.loads(raw) if raw else {}
        entry = {
            "method": self.command, "sub": claims.get("sub"), "kind": data.get("kind", query.get("kind")),
            "action": data.get("action"), "operationId": data.get("operationId"), "cursor": query.get("cursor"),
            "id": data.get("id", query.get("id")), "expectedVersion": data.get("expectedVersion"),
        }
        with GATE:
            for fault in FAULTS:
                if fault["remaining"] > 0 and all(entry.get(k) == v for k, v in fault["when"].items()):
                    fault["remaining"] -= 1
                    break
            else:
                fault = None
            if fault and fault["mode"] == "before":
                status, body = 503, {"error": "storage_unavailable"}
            else:
                result = learning.handler(event, None)
                status, body = result["statusCode"], json.loads(result["body"])
            REQUESTS.append({**entry, "status": status, "error": body.get("error")})
        if fault and fault["mode"] == "after":
            try:
                self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            self.close_connection = True
            return
        self.result(status, body)

    do_GET = dispatch
    do_POST = dispatch


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--adaptive-fixture", type=pathlib.Path)
    args = parser.parse_args()
    with mock_aws():
        os.environ["AWS_DEFAULT_REGION"] = "us-east-1"
        os.environ["LEARNING_TABLE_NAME"] = TABLE
        client = boto3.client("dynamodb")
        client.create_table(
            TableName=TABLE, BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": name, "AttributeType": "S"} for name in ("pk", "sk")],
            KeySchema=[{"AttributeName": "pk", "KeyType": "HASH"}, {"AttributeName": "sk", "KeyType": "RANGE"}],
        )
        adaptive_fixture = args.adaptive_fixture is not None
        fixed_clock = configure_adaptive(args.adaptive_fixture) if adaptive_fixture else None
        update_write_control({"writesEnabled": True})
        learning.clock_ms = lambda: (fixed_clock if fixed_clock is not None else time.time_ns() // 1_000_000) + clock_offset
        server = ThreadingHTTPServer(("127.0.0.1", 0), Server)
        print(server.server_port, flush=True)
        server.serve_forever()
