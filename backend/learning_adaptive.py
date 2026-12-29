"""Transition CLF-C02 adaptive attempts against an immutable editorial registry."""

import hashlib
import json

from learning_attempts import (
    DOMAINS, DISPLAY_FIELDS, EXAM_MINUTES, PROGRESS_FIELDS, CatalogUnavailable, _deadline, _option_map,
    _percent, _set_progress, _validate_progress, load_catalog,
)
from learning_validation import LearningError, MAX_TIME, integer, require, token


UNAVAILABLE = "adaptive_grading_unavailable"
MANIFEST_VERSION = 1
GRADING_VERSION = 1
POLICY_VERSION = "clf-adaptive-selection/1"
START_FIELDS = {
    "manifestVersion", "expectedStartGeneration", "mode", "timeLimitMinutes",
    "requestedCount", "questionRefs", "selection",
}
REFERENCE_FIELDS = {"sourceExamId", "bankVersion", "questionId", "editorialRevision"}
SELECTION_FIELDS = {"source", "from", "until", "filters", "catalogRevision", "policyVersion"}
MAX_QUESTIONS = 20
REFERENCE_PATTERN = r"[sfc]:[a-z0-9]+(?:-[a-z0-9]+)*"
HASH_PATTERN = r"[0-9a-f]{64}"
RELEASE_PATTERN = r"[0-9a-f]{12}-[0-9a-f]{12}"


def _require(condition):
    require(condition, "invalid_adaptive_attempt")


def _fields(value, required, optional=()):
    _require(isinstance(value, dict) and required <= value.keys() <= required | set(optional))


def _valid_reference(value):
    return isinstance(value, str) and len(value) <= 128 and token(value, REFERENCE_PATTERN)


def _valid_identity(reference):
    return (
        token(reference.get("sourceExamId"))
        and token(reference.get("bankVersion"))
        and integer(reference.get("questionId"), 1)
        and token(reference.get("editorialRevision"), HASH_PATTERN)
    )


def _validate_selection(selection):
    _fields(selection, SELECTION_FIELDS, {"seed"})
    _require(selection["source"] == "local-analytics" and selection["policyVersion"] == POLICY_VERSION)
    _require(token(selection["catalogRevision"]))
    _require(integer(selection["from"], 1, MAX_TIME) and integer(selection["until"], 1, MAX_TIME))
    _require(selection["from"] < selection["until"])
    _require("seed" not in selection or token(selection["seed"], r"[0-9a-f]{32}"))
    filters = selection["filters"]
    _fields(filters, {"mode", "difficulty", "type"})
    _require(filters["mode"] in ("all", "study", "exam"))
    _require(filters["difficulty"] in ("all", "easy", "intermediate", "hard", "very-hard"))
    _require(filters["type"] in ("all", "complete", "training"))


def _attempt_validation(check, *args):
    try:
        return check(*args)
    except LearningError as error:
        if error.payload["error"] != "invalid_attempt":
            raise
        raise LearningError(400, "invalid_adaptive_attempt") from None


def _validate_slot_map(value, count):
    _attempt_validation(_option_map, value)
    _require(all(int(key) <= count and options for key, options in value.items()))


def _validate_create(data):
    _fields(data, START_FIELDS, DISPLAY_FIELDS | {"optionOrder"})
    _require(integer(data["manifestVersion"], MANIFEST_VERSION, MANIFEST_VERSION))
    _require(integer(data["expectedStartGeneration"], 1))
    count = data["requestedCount"]
    _require(type(count) is int and count in (10, 20))
    mode, minutes = data["mode"], data["timeLimitMinutes"]
    _require(
        mode == "study" and minutes is None
        or mode == "exam" and type(minutes) is int and minutes in EXAM_MINUTES
    )
    refs = data["questionRefs"]
    _require(isinstance(refs, list) and len(refs) == count)
    for ref in refs:
        _fields(ref, REFERENCE_FIELDS, {"creditedTheme"})
        _require(_valid_identity(ref))
        _require("creditedTheme" not in ref or _valid_reference(ref["creditedTheme"]))
    _validate_selection(data["selection"])
    if "optionOrder" in data:
        _validate_slot_map(data["optionOrder"], count)
    _attempt_validation(_validate_progress, data)


def validate(action, data):
    """Validate shape without resolving any data that could change before a replay."""
    if action == "create":
        _validate_create(data)
    elif action == "patch":
        _fields(data, set(), PROGRESS_FIELDS | DISPLAY_FIELDS)
        _require(bool(data))
        _attempt_validation(_validate_progress, data)
        _require(data.get("index", 0) < MAX_QUESTIONS)
        _require(all(int(key) <= MAX_QUESTIONS for key in data.get("answers", {})))
        _require(all(slot <= MAX_QUESTIONS for field in ("checked", "flagged") for slot in data.get(field, [])))
    else:
        _require(action in ("finalize", "expire", "discard") and isinstance(data, dict) and not data)
    return data


def manifest_hash(attempt):
    """Hash the same immutable JSON tuple as adaptiveManifestHash in the client."""
    selection = attempt["selection"]
    filters = selection["filters"]
    slots = [
        [
            slot["sourceExamId"], slot["bankVersion"], slot["questionId"], slot["editorialRevision"],
            slot.get("creditedTheme"), slot["optionOrder"], slot["editorialAsset"]["releaseId"],
            slot["editorialAsset"]["sha256"],
        ]
        for slot in attempt["questionRefs"]
    ]
    manifest = [
        attempt["manifestVersion"], attempt["gradingVersion"], attempt["mode"], attempt["timeLimitMinutes"],
        attempt["effectiveCount"],
        [
            selection["source"], selection["from"], selection["until"],
            [filters["mode"], filters["difficulty"], filters["type"]],
            selection["catalogRevision"], selection["policyVersion"], selection.get("seed"),
        ],
        slots,
    ]
    return hashlib.sha256(json.dumps(manifest, separators=(",", ":"), ensure_ascii=True).encode("utf-8")).hexdigest()


def _profile_key(ref):
    return ref["sourceExamId"], ref["bankVersion"], ref["questionId"], ref["editorialRevision"]


def _option_ids(value):
    return (
        isinstance(value, list) and 0 < len(value) <= 6
        and all(isinstance(option, str) and len(option) == 1 and option in "ABCDEF" for option in value)
        and len(set(value)) == len(value)
    )


def _valid_profile(profile):
    asset = profile.get("editorialAsset")
    order, correct = profile.get("optionOrder"), profile.get("correct")
    primary = profile.get("primaryRefs")
    return (
        type(profile.get("available")) is bool and token(profile.get("bankId"))
        and ("bankLineage" not in profile or token(profile["bankLineage"]))
        and ("lineage" not in profile or token(profile["lineage"]))
        and integer(profile.get("gradingVersion"), GRADING_VERSION, GRADING_VERSION)
        and profile.get("domain") in DOMAINS
        and isinstance(primary, list) and all(_valid_reference(ref) for ref in primary)
        and isinstance(asset, dict) and asset.keys() == {"releaseId", "sha256"}
        and token(asset["releaseId"], RELEASE_PATTERN) and token(asset["sha256"], HASH_PATTERN)
        and _option_ids(order) and _option_ids(correct) and set(correct) <= set(order)
    )


def _revisions():
    catalog = load_catalog(UNAVAILABLE)
    if "adaptive" not in catalog:
        # Traditional-only packages legitimately have no editorial revisions.
        if not isinstance(catalog.get("exams"), dict) or not catalog["exams"]:
            raise CatalogUnavailable(UNAVAILABLE)
        return {}
    registry = catalog["adaptive"]
    if not isinstance(registry, dict) or not isinstance(registry.get("revisions"), dict):
        raise CatalogUnavailable(UNAVAILABLE)
    return registry["revisions"]


def _profiles(revision, required=None):
    if not (isinstance(revision, dict) and type(revision.get("available")) is bool
            and isinstance(revision.get("questions"), list)):
        raise CatalogUnavailable(UNAVAILABLE)
    profiles = {}
    for profile in revision["questions"]:
        if not isinstance(profile, dict) or not _valid_identity(profile):
            if required is not None:
                continue
            raise CatalogUnavailable(UNAVAILABLE)
        key = _profile_key(profile)
        if required is not None and key not in required:
            continue
        if key in profiles or not _valid_profile(profile):
            raise CatalogUnavailable(UNAVAILABLE)
        profiles[key] = profile
    return profiles


def _catalog(catalog_revision, required=None):
    """Resolve only the pinned revision, including rows retired from new starts."""
    revisions = _revisions()
    if catalog_revision not in revisions:
        return False, {}
    revision = revisions[catalog_revision]
    profiles = _profiles(revision, required)
    return revision["available"], profiles


def has_published_questions():
    """An open start control is usable only with a published editorial revision."""
    try:
        revisions = _revisions()
    except CatalogUnavailable:
        return False
    for key, revision in revisions.items():
        if not token(key) or not isinstance(revision, dict) or revision.get("available") is not True:
            continue
        try:
            profiles = _profiles(revision)
        except CatalogUnavailable:
            continue
        if any(profile["available"] for profile in profiles.values()):
            return True
    return False


def _grading_question(profile):
    return profile["domain"], profile["optionOrder"], sorted(profile["correct"])


def _grading_fingerprint(questions):
    profile = [[domain, sorted(options), correct] for domain, options, correct in questions]
    return hashlib.sha256(json.dumps(profile, separators=(",", ":")).encode()).hexdigest()


def _create(data, now):
    available, profiles = _catalog(data["selection"]["catalogRevision"])
    if not available:
        raise LearningError(409, "adaptive_catalog_conflict")

    slots, orders = [], {}
    questions = []
    banks, identities, lineages = set(), set(), set()
    for slot, ref in enumerate(data["questionRefs"], 1):
        profile = profiles.get(_profile_key(ref))
        if not profile or profile.get("available") is not True:
            raise LearningError(409, "adaptive_catalog_conflict")
        canonical = (profile["bankId"], ref["bankVersion"], ref["questionId"])
        lineage = profile.get("lineage")
        order = data.get("optionOrder", {}).get(str(slot), profile["optionOrder"])
        if (
            canonical in identities or lineage in lineages
            or set(order) != set(profile["optionOrder"])
            or "creditedTheme" in ref and ref["creditedTheme"] not in profile["primaryRefs"]
        ):
            raise LearningError(409, "adaptive_catalog_conflict")
        identities.add(canonical)
        if lineage:
            lineages.add(lineage)
        banks.add(profile.get("bankLineage", profile["bankId"]))
        orders[str(slot)] = list(order)
        slots.append(dict(ref, slot=slot, optionOrder=list(order), editorialAsset=dict(profile["editorialAsset"])))
        questions.append(_grading_question(profile))
    if len(banks) < 2:
        raise LearningError(409, "adaptive_catalog_conflict")

    attempt = {
        "manifestVersion": MANIFEST_VERSION, "gradingVersion": GRADING_VERSION,
        "requestedCount": data["requestedCount"], "effectiveCount": len(slots),
        "mode": data["mode"], "timeLimitMinutes": data["timeLimitMinutes"],
        "selection": data["selection"], "questionRefs": slots, "optionOrder": orders,
        "index": 0, "answers": {}, "checked": [], "flagged": [], "checks": {},
        "timerVisible": data.get("timerVisible", True), "contentLanguage": data.get("contentLanguage", "pt-BR"),
        "startedAt": now, "deadline": _deadline(now, data["timeLimitMinutes"]),
        "status": "active", "completedAt": None, "timedOut": False, "result": None,
        "_gradingFingerprint": _grading_fingerprint(questions),
    }
    return dict(attempt, manifestHash=manifest_hash(attempt))


def _grading_questions(attempt):
    # Retained attempts depend only on the exact keys pinned by their manifest.
    required = {_profile_key(slot) for slot in attempt["questionRefs"]}
    _, profiles = _catalog(attempt["selection"]["catalogRevision"], required)
    questions = {}
    for slot in attempt["questionRefs"]:
        profile = profiles.get(_profile_key(slot))
        if (
            not profile or profile["gradingVersion"] != attempt["gradingVersion"]
            or profile["editorialAsset"] != slot["editorialAsset"]
            or set(profile["optionOrder"]) != set(slot["optionOrder"])
        ):
            raise CatalogUnavailable(UNAVAILABLE)
        questions[str(slot["slot"])] = _grading_question(profile)
    if _grading_fingerprint(questions.values()) != attempt.get("_gradingFingerprint"):
        raise CatalogUnavailable(UNAVAILABLE)
    return questions


def _patch(current, data, questions):
    # The traditional validator already checks incremental answers and monotonic practice checks.
    attempt = dict(current, questionIds=[slot["slot"] for slot in current["questionRefs"]])
    updated = _attempt_validation(_set_progress, attempt, data, questions)
    del updated["questionIds"]
    updated["checks"] = {
        str(slot): {"correct": updated["answers"][str(slot)] == questions[str(slot)][2]}
        for slot in updated["checked"]
    }
    return updated


def _result(attempt, questions):
    domains = {key: {"id": key, "total": 0, "correct": 0} for key in DOMAINS}
    counts = dict(correct=0, incorrect=0, partial=0, omitted=0)
    outcomes = []
    for item in attempt["questionRefs"]:
        slot = item["slot"]
        domain, _, correct = questions[str(slot)]
        selected = attempt["answers"].get(str(slot), [])
        if not selected:
            outcome = "omitted"
        elif len(selected) < len(correct):
            outcome = "partial"
        elif selected == correct:
            outcome = "correct"
            domains[domain]["correct"] += 1
        else:
            outcome = "incorrect"
        counts[outcome] += 1
        domains[domain]["total"] += 1
        outcomes.append({"slot": slot, "outcome": outcome})
    for domain in domains.values():
        domain["percent"] = _percent(domain["correct"], domain["total"])
    total = len(attempt["questionRefs"])
    return {
        "total": total, **counts, "answered": counts["correct"] + counts["incorrect"],
        "incomplete": counts["partial"] + counts["omitted"], "percent": _percent(counts["correct"], total),
        "domains": list(domains.values()), "slots": outcomes,
    }


def transition(action, data, current, now):
    """Use only the persisted revision and the server clock to advance an attempt."""
    if action == "create":
        return _create(data, now)
    if current is None:
        raise LearningError(404, "attempt_not_found")
    if current["status"] != "active":
        raise LearningError(409, "attempt_closed")
    deadline = current["deadline"]
    due = deadline is not None and now >= deadline
    if action == "patch":
        if due:
            raise LearningError(409, "attempt_expired")
        return _patch(current, data, _grading_questions(current))
    if action == "expire" and not due:
        raise LearningError(409, "attempt_not_expired")
    if action == "discard" and not due:
        return dict(current, status="discarded", answers={}, checked=[], flagged=[], checks={}, index=0)
    return dict(
        current, status="expired" if due else "completed", timedOut=due,
        completedAt=deadline if due else max(now, current["startedAt"]),
        result=_result(current, _grading_questions(current)),
    )
