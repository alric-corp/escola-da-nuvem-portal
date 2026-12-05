import unittest

from learning_records import DAY, transition, validate


class FlashcardScheduleTests(unittest.TestCase):
    def test_recall_progression_hard_and_missed_follow_existing_schedule(self):
        now = 1_800_000_000_000
        current = transition("flashcard", "review", {"rating": "hard"}, None, now)
        self.assertEqual((current["stage"], current["dueAt"]), (-1, now + DAY // 2))
        for count, days in enumerate((1, 3, 7, 14, 30, 60, 90, 90), start=2):
            now += 1000
            current = transition("flashcard", "review", {"rating": "recalled"}, current, now)
            self.assertEqual(current, {
                "rating": "recalled", "stage": min(count - 2, 6), "count": count,
                "reviewedAt": now, "dueAt": now + DAY * days,
            })
            self.assertEqual(validate("flashcard", "import", current), current)
        hard = transition("flashcard", "review", {"rating": "hard"}, current, now - 1)
        self.assertEqual((hard["stage"], hard["reviewedAt"], hard["dueAt"]), (6, now, now + 45 * DAY))
        missed = transition("flashcard", "review", {"rating": "missed"}, hard, now)
        self.assertEqual((missed["stage"], missed["dueAt"]), (-1, now + 600_000))
