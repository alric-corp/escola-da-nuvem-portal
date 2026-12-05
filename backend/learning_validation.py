"""Validation primitives for the CLF-C02 learning progress API."""

import re


MAX_TIME = 8_640_000_000_000_000
MAX_INTEGER = 9_007_199_254_740_991
ID_PATTERN = r"[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}"


class LearningError(Exception):
    def __init__(self, status, code, **details):
        super().__init__(code)
        self.status = status
        self.payload = {"error": code, **details}


def require(condition, code="invalid_data"):
    if not condition:
        raise LearningError(400, code)


def fields(value, required=(), optional=()):
    require(isinstance(value, dict))
    keys = value.keys()
    require(keys >= set(required) and keys <= set(required) | set(optional))


def integer(value, minimum=0, maximum=MAX_INTEGER):
    return type(value) is int and minimum <= value <= maximum


def token(value, pattern=ID_PATTERN):
    return isinstance(value, str) and re.fullmatch(pattern, value, flags=re.ASCII) is not None
