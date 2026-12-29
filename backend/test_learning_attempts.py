import unittest
from unittest.mock import patch

from learning_attempts import load_catalog, transition, validate
from learning_validation import LearningError


EXAM = "clf-c02-65-v1"
START = 1_800_000_000_000
DEADLINE = START + 90 * 60_000


def creation(**changes):
    return {
        "examId": EXAM, "bankVersion": EXAM, "mode": "study", "questionIds": [2, 1, 4],
        "timeLimitMinutes": 90, **changes,
    }


def legacy(**changes):
    return creation(
        index=1, answers={"1": ["B", "A"], "2": []}, checked=[1], flagged=[4, 2],
        startedAt=START, deadline=DEADLINE, completedAt=None, timedOut=False,
    ) | changes


def apply(action, data, current=None, now=START):
    return transition(action, validate(action, data), current, now)


class LearningAttemptTests(unittest.TestCase):
    def assert_error(self, status, code, action, data, current=None, now=START):
        with self.assertRaises(LearningError) as raised:
            apply(action, data, current, now)
        self.assertEqual((raised.exception.status, raised.exception.payload["error"]), (status, code))

    def test_catalog_versions_and_attempt_defaults(self):
        created = apply("create", creation(optionOrder={"1": ["E", "D", "C", "B", "A"], "2": list("ABCD")}))
        self.assertEqual(created["bankVersion"], EXAM)
        self.assertEqual(created["questionIds"], [2, 1, 4])
        self.assertEqual(created["optionOrder"], {"1": ["E", "D", "C", "B", "A"]})
        self.assertEqual((created["startedAt"], created["deadline"], created["completedAt"]), (START, DEADLINE, None))
        self.assertEqual((created["status"], created["timedOut"], created["result"]), ("active", False, None))
        no_timer = apply("create", creation(timeLimitMinutes=None, timerVisible=False, contentLanguage="en"))
        self.assertIsNone(no_timer["deadline"])
        self.assertFalse(no_timer["timerVisible"])
        self.assertEqual(no_timer["contentLanguage"], "en")


    def test_retired_bank_replays_can_validate_and_history_can_be_graded(self):
        current = apply("create", creation())
        with patch.dict(load_catalog()["exams"][EXAM], {"available": False}):
            # Request validation runs before the persisted idempotency receipt lookup.
            self.assertEqual(validate("create", creation())["bankVersion"], EXAM)
            self.assert_error(400, "invalid_attempt", "create", creation())
            self.assertEqual(apply("finalize", {}, current)["status"], "completed")
            self.assertEqual(apply("import", legacy(completedAt=START))["result"]["correct"], 1)

    def test_only_requested_profiles_are_required_and_persisted_references_are_retryable(self):
        current = apply("create", creation())
        profile = {"bankVersion": EXAM, "available": True, "minutes": 90, "questions": {
            "1": ["1", "ABCD", "A"], "2": ["2", "ABCD", "B"], "4": ["4", "ABCD", "X"],
        }}
        with patch("learning_attempts.load_catalog", return_value={"exams": {EXAM: profile}}):
            self.assert_error(503, "storage_unavailable", "create", creation())
            self.assert_error(503, "storage_unavailable", "finalize", {}, current)
            del profile["questions"]["4"]
            self.assert_error(400, "invalid_attempt", "create", creation())
            self.assert_error(503, "storage_unavailable", "finalize", {}, current)
            profile["questions"]["4"] = ["4", "ABCD", "D"]
            profile["questions"]["5"] = None
            self.assertEqual(apply("finalize", {}, current)["status"], "completed")

    def test_invalid_creation_inputs(self):
        for update in (
            {"examId": []}, {"bankVersion": "not-in-release"}, {"mode": "other"}, {"questionIds": []},
            {"questionIds": [1, 1]}, {"questionIds": [True]}, {"questionIds": [66]}, {"questionIds": [1] * 66},
            {"optionOrder": {"1": ["A", "B"]}}, {"optionOrder": {"3": list("ABCDE")}},
            {"optionOrder": {"01": list("ABCDE")}}, {"timeLimitMinutes": True}, {"timeLimitMinutes": 91},
            {"timerVisible": 1}, {"startedAt": START}, {"deadline": DEADLINE}, {"result": {}},
        ):
            with self.subTest(update=update):
                self.assert_error(400, "invalid_attempt", "create", creation(**update))

    def test_patch_preserves_timing_and_merges_only_named_answers(self):
        current = apply("create", creation())
        current = apply("patch", {"answers": {"1": ["A"], "2": ["C"]}, "flagged": [4, 2]}, current, START + 1)
        newer = apply("patch", {"index": 2, "answers": {"1": ["B", "A"]}, "checked": [1]}, current, START + 2)
        self.assertEqual(newer["answers"], {"1": ["A", "B"], "2": ["C"]})
        self.assertEqual(newer["flagged"], [2, 4])
        self.assertEqual(newer["index"], 2)
        self.assertEqual((newer["startedAt"], newer["deadline"], newer["optionOrder"]), (START, DEADLINE, {}))
        self.assertEqual(current["answers"], {"1": ["A"], "2": ["C"]})
        newer = apply("patch", {"answers": {"2": []}, "flagged": []}, newer, START + 3)
        self.assertEqual(newer["answers"], {"1": ["A", "B"]})
        self.assertEqual(newer["flagged"], [])
        self.assert_error(400, "invalid_attempt", "patch", {"checked": []}, newer)
        self.assert_error(400, "invalid_attempt", "patch", {"answers": {"1": ["D", "E"]}}, newer)

    def test_invalid_progress_and_correction(self):
        active = apply("create", creation())
        for patch in (
            {}, {"index": 3}, {"index": -1}, {"index": True}, {"answers": {"2": ["A", "B"]}},
            {"answers": {"2": ["E"]}}, {"answers": {"2": ["C", "C"]}}, {"answers": {"03": ["A"]}},
            {"answers": {"3": ["A"]}}, {"answers": {"2": [1]}}, {"flagged": [3]}, {"checked": [1]},
            {"contentLanguage": "other"}, {"questionIds": [1]}, {"completedAt": START},
        ):
            with self.subTest(patch=patch):
                self.assert_error(400, "invalid_attempt", "patch", patch, active)
        exam = apply("create", creation(mode="exam"))
        self.assert_error(400, "invalid_attempt", "patch", {"answers": {"2": ["C"]}, "checked": [2]}, exam)

    def test_finalize_scores_once_and_returns_domain_detail(self):
        current = apply("create", creation())
        current = apply("patch", {"answers": {"2": ["C"], "1": ["A"], "4": ["D"]}}, current, START + 1)
        completed = apply("finalize", {}, current, START + 2)
        self.assertEqual((completed["status"], completed["completedAt"], completed["timedOut"]), ("completed", START + 2, False))
        self.assertEqual(completed["result"], {
            "total": 3, "answered": 2, "unanswered": 1, "correct": 1, "incorrect": 2, "percent": 33,
            "domains": [
                {"id": "1", "total": 2, "correct": 0, "percent": 0},
                {"id": "2", "total": 0, "correct": 0, "percent": None},
                {"id": "3", "total": 0, "correct": 0, "percent": None},
                {"id": "4", "total": 1, "correct": 1, "percent": 100},
            ],
            "wrongIds": [1, 4],
        })
        for action, data in (("patch", {"index": 0}), ("finalize", {}), ("expire", {}), ("discard", {})):
            self.assert_error(409, "attempt_closed", action, data, completed, DEADLINE)

    def test_expiry_uses_saved_answers_and_original_deadline(self):
        current = apply("create", creation())
        current = apply("patch", {"answers": {"2": ["C"]}}, current, DEADLINE - 1)
        self.assert_error(409, "attempt_not_expired", "expire", {}, current, DEADLINE - 1)
        self.assert_error(409, "attempt_expired", "patch", {"answers": {"4": ["A"]}}, current, DEADLINE)
        self.assert_error(400, "invalid_attempt", "finalize", {"answers": {"4": ["A"]}}, current, DEADLINE)
        at_deadline = apply("expire", {}, current, DEADLINE)
        self.assertEqual(at_deadline, apply("finalize", {}, current, DEADLINE + 100))
        self.assertEqual(at_deadline, apply("discard", {}, current, DEADLINE + 100))
        self.assertEqual((at_deadline["status"], at_deadline["completedAt"], at_deadline["timedOut"]), ("expired", DEADLINE, True))
        self.assertEqual(at_deadline["result"]["correct"], 1)
        self.assert_error(409, "attempt_closed", "patch", {"index": 2}, at_deadline, DEADLINE + 100)

    def test_discard_erases_answers_and_prevents_reopening(self):
        current = apply("create", creation())
        current = apply("patch", {"answers": {"2": ["C"]}, "flagged": [4]}, current, START + 1)
        discarded = apply("discard", {}, current, START + 2)
        self.assertEqual((discarded["status"], discarded["answers"], discarded["flagged"]), ("discarded", {}, []))
        self.assertIsNone(discarded["completedAt"])
        self.assertIsNone(discarded["result"])
        self.assert_error(409, "attempt_closed", "patch", {"index": 0}, discarded)

    def test_import_preserves_legacy_timestamps_and_selected_questions(self):
        history = apply("import", legacy(completedAt=START + 30, contentLanguage="en"), now=DEADLINE + 100)
        self.assertEqual(history["status"], "completed")
        self.assertEqual((history["startedAt"], history["deadline"], history["completedAt"]), (START, DEADLINE, START + 30))
        self.assertEqual(history["answers"], {"1": ["A", "B"]})
        self.assertEqual(history["questionIds"], [2, 1, 4])
        self.assertEqual(history["flagged"], [2, 4])
        self.assertEqual(history["checked"], [1])
        self.assertEqual(history["contentLanguage"], "en")
        self.assertEqual(history["result"]["correct"], 1)
        active = apply("import", legacy(), now=DEADLINE - 1)
        self.assertEqual(active["status"], "active")
        expired = apply("import", legacy(), now=DEADLINE)
        self.assertEqual(expired["status"], "expired")
        self.assertEqual(expired, apply("import", legacy(completedAt=DEADLINE, timedOut=True), now=DEADLINE + 1))
        untimed = apply("import", legacy(timeLimitMinutes=None, deadline=None), now=DEADLINE * 2)
        self.assertEqual(untimed["status"], "active")

    def test_invalid_import_timing_and_results(self):
        for update in (
            {"startedAt": START + 1, "deadline": DEADLINE + 1},
            {"deadline": DEADLINE + 1}, {"deadline": False}, {"completedAt": START - 1},
            {"completedAt": START + 1}, {"completedAt": DEADLINE},
            {"completedAt": None, "timedOut": True}, {"result": {"correct": 65}},
        ):
            with self.subTest(update=update):
                self.assert_error(400, "invalid_attempt", "import", legacy(**update))

    def test_missing_attempt(self):
        self.assert_error(404, "attempt_not_found", "finalize", {})
