"""Validate and transition version-pinned CLF-C02 practice attempts."""

import json
from pathlib import Path

from learning_validation import MAX_INTEGER, MAX_TIME, LearningError, integer, require, token


CATALOG = json.loads(Path(__file__).with_name("learning_exam_catalog.json").read_text(encoding="utf-8"))
MAX_QUESTIONS = 65
QUESTION_KEY = r"[1-9][0-9]{0,15}"
START_FIELDS = {"examId", "bankVersion", "mode", "questionIds", "timeLimitMinutes"}
DISPLAY_FIELDS = {"timerVisible", "contentLanguage"}
PROGRESS_FIELDS = {"index", "answers", "checked", "flagged"}
TIME_FIELDS = {"startedAt", "deadline", "completedAt", "timedOut"}


def _require(condition):
    require(condition, "invalid_attempt")


def _timestamp(value):
    return integer(value, 1, MAX_TIME)


def _question_list(value):
    _require(isinstance(value, list) and len(value) <= MAX_QUESTIONS)
    _require(all(integer(item, 1) for item in value))
    _require(len(set(value)) == len(value))


def _option_map(value):
    _require(isinstance(value, dict) and len(value) <= MAX_QUESTIONS)
    for key, items in value.items():
        _require(token(key, QUESTION_KEY) and int(key) <= MAX_INTEGER)
        _require(isinstance(items, list) and len(items) <= 6)
        _require(all(isinstance(item, str) and len(item) == 1 and item in "ABCDEF" for item in items))
        _require(len(set(items)) == len(items))


def _validate_progress(data):
    if "index" in data:
        _require(integer(data["index"], 0, MAX_QUESTIONS - 1))
    if "answers" in data:
        _option_map(data["answers"])
    for field in ("checked", "flagged"):
        if field in data:
            _question_list(data[field])
    if "timerVisible" in data:
        _require(type(data["timerVisible"]) is bool)
    if "contentLanguage" in data:
        _require(data["contentLanguage"] in ("pt-BR", "en"))


def _catalog(data):
    _require(isinstance(data["examId"], str))
    profile = CATALOG["exams"].get(data["examId"])
    _require(profile is not None and data["bankVersion"] == profile["bankVersion"])
    return profile


def _validate_start(data, profile):
    _require(data["mode"] in ("study", "exam"))
    minutes = data["timeLimitMinutes"]
    standard = profile["minutes"]
    _require(minutes is None or type(minutes) is int and minutes in (standard, standard * 3 // 2, standard * 2))
    _question_list(data["questionIds"])
    _require(data["questionIds"] and all(str(item) in profile["questions"] for item in data["questionIds"]))

    orders = data.get("optionOrder", {})
    _option_map(orders)
    question_keys = {str(item) for item in data["questionIds"]}
    overrides = {}
    for key, order in orders.items():
        _require(key in question_keys)
        published_order = profile["questions"][key][1]
        _require(set(order) == set(published_order))
        if "".join(order) != published_order:
            overrides[key] = order
    return dict(data, optionOrder=overrides)


def _deadline(started_at, minutes):
    return None if minutes is None else started_at + minutes * 60_000


def _validate_time(data):
    started = data["startedAt"]
    deadline = data["deadline"]
    completed = data["completedAt"]
    timed_out = data["timedOut"]
    _require(_timestamp(started) and type(timed_out) is bool)
    _require(deadline is None or _timestamp(deadline))
    _require(deadline == _deadline(started, data["timeLimitMinutes"]))
    _require(completed is None or _timestamp(completed) and completed >= started)
    if timed_out:
        _require(deadline is not None and completed == deadline)
    elif completed is not None and deadline is not None:
        _require(completed < deadline)


def validate(action, data):
    """Validate request shape before any repository reads."""
    _require(isinstance(data, dict))
    fields = data.keys()
    if action in ("create", "import"):
        required = START_FIELDS | PROGRESS_FIELDS | TIME_FIELDS if action == "import" else START_FIELDS
        _require(required <= fields <= required | DISPLAY_FIELDS | {"optionOrder"})
        validated = _validate_start(data, _catalog(data))
        _validate_progress(validated)
        if action == "import":
            _validate_time(validated)
        return validated
    if action == "patch":
        _require(fields and fields <= PROGRESS_FIELDS | DISPLAY_FIELDS)
        _validate_progress(data)
        return data
    _require(action in ("finalize", "expire", "discard") and not data)
    return data


def _set_progress(current, changes, questions):
    question_ids = set(current["questionIds"])
    _require(changes.get("index", current["index"]) < len(question_ids))

    answers = current["answers"].copy()
    checked_before = set(current["checked"])
    for key, options in changes.get("answers", {}).items():
        _require(int(key) in question_ids)
        _, published_order, correct = questions[key]
        _require(set(options) <= set(published_order) and len(options) <= len(correct))
        selected = sorted(options)
        _require(int(key) not in checked_before or selected == answers.get(key, []))
        if selected:
            answers[key] = selected
        else:
            answers.pop(key, None)

    checked = set(changes.get("checked", current["checked"]))
    flagged = set(changes.get("flagged", current["flagged"]))
    _require(checked_before <= checked <= question_ids and flagged <= question_ids)
    _require(not checked or current["mode"] == "study")
    _require(all(len(answers.get(str(item), [])) == len(questions[str(item)][2]) for item in checked))
    return dict(current, **changes) | {"answers": answers, "checked": sorted(checked), "flagged": sorted(flagged)}


def _percent(correct, total):
    # Match Math.round for positive percentages, including halfway cases.
    return (correct * 200 + total) // (total * 2) if total else None


def _result(attempt, questions):
    domains = {item: {"id": item, "total": 0, "correct": 0} for item in CATALOG["domains"]}
    answered = 0
    wrong_ids = []
    for item in attempt["questionIds"]:
        domain, _, correct = questions[str(item)]
        selected = attempt["answers"].get(str(item), [])
        domains[domain]["total"] += 1
        if len(selected) == len(correct):
            answered += 1
        if "".join(selected) == correct:
            domains[domain]["correct"] += 1
        else:
            wrong_ids.append(item)
    for domain in domains.values():
        domain["percent"] = _percent(domain["correct"], domain["total"])
    total = len(attempt["questionIds"])
    correct = total - len(wrong_ids)
    return {
        "total": total, "answered": answered, "unanswered": total - answered, "correct": correct,
        "incorrect": len(wrong_ids), "percent": _percent(correct, total),
        "domains": list(domains.values()), "wrongIds": wrong_ids,
    }


def _close(attempt, now, questions):
    deadline = attempt["deadline"]
    expired = deadline is not None and now >= deadline
    return dict(
        attempt, status="expired" if expired else "completed", timedOut=expired,
        completedAt=deadline if expired else now, result=_result(attempt, questions),
    )


def transition(action, data, current, now):
    """Apply a validated request using the server clock and last stored state."""
    if action in ("create", "import"):
        profile = _catalog(data)
        _require(action == "import" or profile["available"])
        questions = profile["questions"]
        started_at = data.get("startedAt", now)
        attempt = {
            **{key: data[key] for key in START_FIELDS | {"optionOrder"}},
            "index": 0, "answers": {}, "checked": [], "flagged": [],
            "timerVisible": data.get("timerVisible", True), "contentLanguage": data.get("contentLanguage", "pt-BR"),
            "startedAt": started_at, "deadline": _deadline(started_at, data["timeLimitMinutes"]),
            "status": "active", "completedAt": None, "timedOut": False, "result": None,
        }
        if action == "create":
            return attempt

        completed_at = data["completedAt"]
        _require(started_at <= now and (completed_at is None or completed_at <= now))
        attempt = _set_progress(attempt, {key: data[key] for key in PROGRESS_FIELDS}, questions)
        if completed_at is not None:
            return _close(attempt, completed_at, questions)
        if attempt["deadline"] is not None and now >= attempt["deadline"]:
            return _close(attempt, now, questions)
        return attempt

    if current is None:
        raise LearningError(404, "attempt_not_found")
    if current["status"] != "active":
        raise LearningError(409, "attempt_closed")

    questions = _catalog(current)["questions"]
    due = current["deadline"] is not None and now >= current["deadline"]
    if action == "patch":
        if due:
            raise LearningError(409, "attempt_expired")
        return _set_progress(current, data, questions)
    if action == "expire" and not due:
        raise LearningError(409, "attempt_not_expired")
    if action == "discard" and not due:
        return dict(current, status="discarded", answers={}, checked=[], flagged=[], index=0)
    return _close(current, max(now, current["startedAt"]), questions)
