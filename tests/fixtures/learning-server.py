"""Loopback-only Playwright fixture exercising learning.handler with Moto."""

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


PATH = "/learning/clf-c02/progress"
TABLE = "playwright-learning"
GATE = Lock()
FAULTS = []
REQUESTS = []
clock_offset = 0
write_generation = 0


def set_writes(enabled):
    global write_generation
    write_generation += 1
    client.put_item(TableName=TABLE, Item=encode({
        **WRITE_CONTROL_KEY, "enabled": enabled, "generation": write_generation,
    }))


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
                    data = json.loads(raw)
                    if "fault" in data:
                        FAULTS.append(data["fault"])
                    if "advance" in data:
                        clock_offset += data["advance"]
                    if "writesEnabled" in data:
                        set_writes(data["writesEnabled"])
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
    with mock_aws():
        os.environ["AWS_DEFAULT_REGION"] = "us-east-1"
        os.environ["LEARNING_TABLE_NAME"] = TABLE
        client = boto3.client("dynamodb")
        client.create_table(
            TableName=TABLE, BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": name, "AttributeType": "S"} for name in ("pk", "sk")],
            KeySchema=[{"AttributeName": "pk", "KeyType": "HASH"}, {"AttributeName": "sk", "KeyType": "RANGE"}],
        )
        set_writes(True)
        learning.clock_ms = lambda: time.time_ns() // 1_000_000 + clock_offset
        server = ThreadingHTTPServer(("127.0.0.1", 0), Server)
        print(server.server_port, flush=True)
        server.serve_forever()
