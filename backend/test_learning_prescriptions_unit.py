import copy
import unittest

from learning_prescriptions import admin_claim, parse_command, validate_plan
from learning_validation import LearningError


def plan(**changes):
    value = {
        "schemaVersion": 1, "certification": "clf-c02", "planId": "plan-synthetic-01", "revision": 1,
        "topics": [{
            "topicId": "s3-basics", "title": "Fundamentos de S3", "reason": "Revisar classes de armazenamento.",
            "estimateMinutes": 30,
            "steps": [{"kind": "read", "ref": "s:s3", "gap": None},
                      {"kind": "challenge", "ref": None, "gap": {"code": "no-challenge"}}],
        }],
    }
    value.update(changes)
    return value


def command(**changes):
    value = {"operationId": "6f1c2d3e-4a5b-4c6d-8e7f-0a1b2c3d4e5f", "studentSub": "synthetic-student-1",
             "expectedVersion": 0, "plan": plan()}
    value.update(changes)
    return value


class PlanTests(unittest.TestCase):
    def rejects(self, value):
        with self.assertRaises(LearningError) as caught:
            validate_plan(value)
        self.assertEqual(caught.exception.status, 400)

    def test_valid_plan(self):
        validate_plan(plan())
        validate_plan(plan(topics=[]))

    def test_extra_and_missing_fields_are_rejected(self):
        self.rejects({**plan(), "email": "a@b.c"})
        self.rejects({k: v for k, v in plan().items() if k != "planId"})
        mutated = plan()
        mutated["topics"][0]["sub"] = "x"
        self.rejects(mutated)

    def test_formats_are_rejected(self):
        for change in ({"planId": "Joao"}, {"planId": "plan-"}, {"revision": 0}, {"revision": True},
                       {"certification": "saa-c03"}, {"schemaVersion": 2}, {"schemaVersion": True}):
            self.rejects(plan(**change))
        for field, value in (("title", "a@b"), ("reason", "x" * 281), ("title", " x"), ("estimateMinutes", 241),
                             ("topicId", "UPPER"), ("steps", [])):
            mutated = plan()
            mutated["topics"][0][field] = value
            self.rejects(mutated)
        mutated = plan(topics=plan()["topics"] * 2)
        self.rejects(mutated)

    def test_step_rules(self):
        for step in ({"kind": "read", "ref": "x:s3", "gap": None}, {"kind": "read", "ref": None, "gap": None},
                     {"kind": "read", "ref": "s:s3", "gap": {"code": "no-reference"}},
                     {"kind": "challenge", "ref": None, "gap": {"code": "other"}},
                     {"kind": "read", "ref": None, "gap": {"code": "no-theme-filter"}},
                     {"kind": "exam", "ref": "s:s3", "gap": None}):
            mutated = plan()
            mutated["topics"][0]["steps"] = [step]
            self.rejects(mutated)
        ok = plan()
        ok["topics"][0]["steps"] = [{"kind": "training", "ref": "clf-c02/treino-rapido", "gap": {"code": "no-theme-filter"}}]
        validate_plan(ok)


class CommandTests(unittest.TestCase):
    def rejects(self, value, code=None):
        with self.assertRaises(LearningError) as caught:
            parse_command(value)
        if code:
            self.assertEqual(caught.exception.payload["error"], code)

    def test_revision_must_follow_expected_version(self):
        parse_command(command())
        self.rejects(command(expectedVersion=1), "invalid_revision")
        parse_command(command(expectedVersion=1, plan=plan(revision=2)))

    def test_revocation_needs_an_existing_revision(self):
        parse_command(command(expectedVersion=1, plan=plan(revision=2, topics=[])))
        self.rejects(command(plan=plan(topics=[])), "invalid_plan")

    def test_identifiers_and_extras(self):
        self.rejects(command(operationId="x"), "invalid_operation_id")
        self.rejects(command(studentSub="a@b.com"), "invalid_student")
        self.rejects(command(studentSub=""), "invalid_student")
        self.rejects({**command(), "author": "x"})
        self.rejects(command(expectedVersion=True))
        self.rejects(copy.deepcopy({k: v for k, v in command().items() if k != "studentSub"}))


class AdminClaimTests(unittest.TestCase):
    def test_only_the_admin_group_counts(self):
        self.assertTrue(admin_claim({"cognito:groups": ["admin"]}))
        self.assertTrue(admin_claim({"cognito:groups": "[student admin]"}))
        self.assertTrue(admin_claim({"cognito:groups": '["admin"]'}))
        for value in (None, [], ["instructor"], ["student"], "administrator", "[administrators]", 1, {"admin": 1}):
            self.assertFalse(admin_claim({"cognito:groups": value}), value)
        for value in ("[a,admin]", "[[admin]", "[admin]]", "viewer,admin", "admin", "[student, admin]"):
            self.assertFalse(admin_claim({"cognito:groups": value}), value)
        self.assertFalse(admin_claim({}))
        self.assertFalse(admin_claim({"groups": ["admin"], "custom:role": "admin"}))


if __name__ == "__main__":
    unittest.main()
