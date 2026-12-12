"""Progress types and transitions other than exam attempts."""

from datetime import date

from learning_validation import (
    LearningError, MAX_INTEGER, MAX_TIME, fields, integer, require, token,
)


ACTIONS = {
    "attempt": ("create", "patch", "finalize", "expire", "discard", "import"),
    "adaptive-attempt": ("create", "patch", "finalize", "expire", "discard"),
    "flashcard": ("review", "import"),
    "favorite": ("set", "import"),
    "reading": ("set", "import"),
    "journey": ("set", "import"),
}
FLASHCARD_KEY = r"[a-z0-9-]{1,100}\.v[1-9][0-9]{0,9}"
RATINGS = ("missed", "hard", "recalled")
STAGES = (1, 3, 7, 14, 30, 60, 90)
DAY = 86_400_000
GOALS_ID = "study-goals"
GOAL_TARGETS = ("flashcardsPerDay", "contentsPerWeek", "examsPerWeek")
EDITORIAL_VERSION = r"[a-zA-Z0-9_.-]{1,80}"
UUID_V4 = r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"


def valid_id(kind, value):
    if kind == "adaptive-attempt":
        return token(value, UUID_V4)
    return token(value) and (kind != "flashcard" or token(value, FLASHCARD_KEY))


def review_delay(stage, rating):
    # Same schedule as frontend/aws-flashcards.js. Values are Unix milliseconds.
    if rating == "missed":
        return 600_000
    if rating == "hard":
        return DAY // 2 if stage < 0 else STAGES[stage] * (DAY // 2)
    return STAGES[stage] * DAY


def validate_flashcard(action, data):
    if action == "review":
        fields(data, ("rating",))
        require(data["rating"] in RATINGS)
        return
    fields(data, ("rating", "stage", "reviewedAt", "dueAt", "count"))
    rating, stage = data["rating"], data["stage"]
    require(rating in RATINGS and integer(stage, -1, len(STAGES) - 1))
    require(rating != "missed" or stage == -1)
    require(rating != "recalled" or stage >= 0)
    require(integer(data["reviewedAt"], 1, MAX_TIME) and integer(data["dueAt"], 1, MAX_TIME))
    require(data["dueAt"] == data["reviewedAt"] + review_delay(stage, rating))
    require(integer(data["count"], 1))


def validate_reading(action, data):
    reading_fields = ("studied", "lastReadAt", "studiedVersion")
    if action == "import":
        fields(data, optional=(*reading_fields, "studiedAt"))
        require("studied" in data or "lastReadAt" in data)
    else:
        fields(data, optional=reading_fields)
    require(bool(data))
    require("studied" not in data or type(data["studied"]) is bool)
    require("lastReadAt" not in data or integer(data["lastReadAt"], 1, MAX_TIME))
    require("studiedAt" not in data or data.get("studied") is True and integer(data["studiedAt"], 1, MAX_TIME))
    if "studiedVersion" in data:
        require(data.get("studied") is True and token(data["studiedVersion"], EDITORIAL_VERSION))
        require(action != "import" or "studiedAt" in data)


def journey_scalar(value):
    return type(value) is bool or integer(value, -2_147_483_648, 2_147_483_647) or token(
        value, r"[a-zA-Z0-9][a-zA-Z0-9._:-]{0,63}",
    )


def validate_study_goals(data):
    require(data["category"] == "goal" and data["schemaVersion"] == 1)
    goals = data["value"]
    fields(goals, (*GOAL_TARGETS, "examDate"))
    require(all(goals[key] is None or integer(goals[key], 1, 999) for key in GOAL_TARGETS))
    exam_date = goals["examDate"]
    if exam_date is not None:
        require(token(exam_date, r"[0-9]{4}-[0-9]{2}-[0-9]{2}"))
        try:
            date.fromisoformat(exam_date)
        except ValueError:
            raise LearningError(400, "invalid_exam_date") from None


def validate_journey(data, record_id):
    fields(data, ("schemaVersion", "category", "value"))
    require(integer(data["schemaVersion"], 1, 2_147_483_647))
    require(data["category"] in ("goal", "preference"))
    if record_id == GOALS_ID:
        return validate_study_goals(data)
    value = data["value"]
    if isinstance(value, dict):
        require(len(value) <= 12 and all(
            token(key, r"[a-zA-Z][a-zA-Z0-9_-]{0,31}") and journey_scalar(item)
            for key, item in value.items()
        ))
        return
    require(value is None or journey_scalar(value))


def validate(kind, action, data, record_id=None):
    if kind == "adaptive-attempt":
        import learning_adaptive
        return learning_adaptive.validate(action, data)
    if kind == "attempt":
        import learning_attempts
        return learning_attempts.validate(action, data)
    if kind == "flashcard":
        validate_flashcard(action, data)
    elif kind == "favorite":
        fields(data, ("active",))
        require(type(data["active"]) is bool)
    elif kind == "reading":
        validate_reading(action, data)
    else:
        validate_journey(data, record_id)
    return data


def transition(kind, action, data, current, now):
    if kind == "adaptive-attempt":
        import learning_adaptive
        return learning_adaptive.transition(action, data, current, now)
    if kind == "attempt":
        import learning_attempts
        return learning_attempts.transition(action, data, current, now)
    if kind == "flashcard" and action == "review":
        previous = current or {"stage": -1, "reviewedAt": 0, "count": 0}
        rating = data["rating"]
        stage = previous["stage"]
        if rating == "missed":
            stage = -1
        elif rating == "recalled":
            stage = min(len(STAGES) - 1, stage + 1)
        reviewed_at = max(now, previous["reviewedAt"])
        due_at = reviewed_at + review_delay(stage, rating)
        count = previous["count"] + 1
        if count > MAX_INTEGER or due_at > MAX_TIME:
            raise LearningError(409, "review_limit")
        return {"rating": rating, "stage": stage, "reviewedAt": reviewed_at, "dueAt": due_at, "count": count}
    if kind == "flashcard":
        # Browsers may have clock skew. Keep the legacy timestamp within a bounded margin.
        require(data["reviewedAt"] <= now + 300_000, "invalid_review_time")
    if kind == "reading":
        require(data.get("lastReadAt", 0) <= now + 300_000, "invalid_read_time")
        if action == "import":
            require(data.get("studiedAt", 0) <= now + 300_000, "invalid_study_time")
            return {"studied": False, **data}
        reading = dict(current or {"studied": False})
        if data.get("lastReadAt", 0) > reading.get("lastReadAt", 0):
            reading["lastReadAt"] = data["lastReadAt"]
        if "studied" not in data:
            return reading
        if not data["studied"]:
            reading["studied"] = False
            reading.pop("studiedAt", None)
            reading.pop("studiedVersion", None)
            return reading
        version = data.get("studiedVersion", reading.get("studiedVersion"))
        if not reading.get("studiedAt") or version != reading.get("studiedVersion"):
            reading["studiedAt"] = now
        reading["studied"] = True
        if version is not None:
            reading["studiedVersion"] = version
        return reading
    if kind == "journey" and current:
        if data["category"] != current["category"] or data["schemaVersion"] < current["schemaVersion"]:
            raise LearningError(409, "journey_schema_conflict")
    return data
