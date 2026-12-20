"""Guard traditional and adaptive catalog history during JSON regeneration."""

from copy import deepcopy
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[2]
CATALOG = Path("backend/learning_exam_catalog.json")
GENERATOR = Path("scripts/build-learning-exam-catalog.mjs")
REVISION = "fixture-n1"
PROFILE = {
    "sourceExamId": "synthetic-source",
    "bankId": "synthetic-bank",
    "bankVersion": "v1",
    "questionId": 1,
    "editorialRevision": "a" * 64,
    "available": True,
    "primaryRefs": ["f:fundamentos"],
    "editorialAsset": {"releaseId": "0123456789ab-fedcba987654", "sha256": "b" * 64},
    "gradingVersion": 1,
    "domain": "1",
    "optionOrder": ["A", "B"],
    "correct": ["B"],
}


class LearningExamCatalogTests(unittest.TestCase):
    def setUp(self):
        self.project = Path(self.enterContext(TemporaryDirectory(prefix="learning-catalog-")))
        self.path = self.project / CATALOG
        self.path.parent.mkdir()
        (self.project / GENERATOR).parent.mkdir()
        shutil.copyfile(ROOT / CATALOG, self.path)
        shutil.copyfile(ROOT / GENERATOR, self.project / GENERATOR)
        (self.project / "frontend").symlink_to(ROOT / "frontend", target_is_directory=True)

    def catalog(self):
        return json.loads(self.path.read_text(encoding="utf-8"))

    def save(self, catalog):
        self.path.write_text(json.dumps(catalog), encoding="utf-8")

    def run_generator(self, *args, error=None):
        result = subprocess.run(
            ["node", str(GENERATOR), *args], cwd=self.project, capture_output=True, text=True,
        )
        if error is None:
            self.assertEqual(result.returncode, 0, result.stderr)
        else:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(error, result.stderr)

    def commit_baseline(self):
        def git(*args):
            subprocess.run(
                ["git", "-c", "core.hooksPath=/dev/null", *args],
                check=True, cwd=self.project, capture_output=True,
            )

        git("init", "-q")
        git("add", str(CATALOG))
        git("-c", "user.name=Codex", "-c", "user.email=codex@openai.com", "-c", "commit.gpgsign=false",
            "commit", "--author=Codex <codex@openai.com>", "-qm", "Synthetic catalog baseline")

    def fixture(self):
        catalog = self.catalog()
        revisions = catalog.setdefault("adaptive", {}).setdefault("revisions", {})
        revisions[REVISION] = {"available": True, "questions": [deepcopy(PROFILE)]}
        return catalog

    def test_current_catalog_is_byte_stable(self):
        unchanged = self.path.read_bytes()
        self.run_generator()
        self.assertEqual(self.path.read_bytes(), unchanged)
        self.run_generator("--check")

    def test_regeneration_keeps_the_adaptive_section(self):
        original = self.fixture()
        self.save(original)
        self.run_generator()
        self.assertEqual(self.catalog(), original)
        first_build = self.path.read_bytes()
        self.run_generator()
        self.assertEqual(self.path.read_bytes(), first_build)
        self.run_generator("--check")

    def test_retiring_a_revision_keeps_its_profiles_and_allows_a_new_revision(self):
        catalog = self.fixture()
        self.save(catalog)
        self.commit_baseline()
        revisions = catalog["adaptive"]["revisions"]
        revisions[REVISION]["available"] = False
        revisions["fixture-n2"] = {"available": True, "questions": [{**PROFILE, "bankVersion": "v2"}]}
        self.save(catalog)
        self.run_generator("--baseline", "HEAD")
        self.run_generator("--check", "--baseline", "HEAD")
        self.assertEqual(self.catalog()["adaptive"], catalog["adaptive"])

    def test_baseline_rejects_changes_to_a_retired_revision(self):
        original = self.fixture()
        original["adaptive"]["revisions"][REVISION]["available"] = False
        self.save(original)
        self.commit_baseline()
        for change in ("section", "revision", "question", "scoring", "asset"):
            with self.subTest(change=change):
                catalog = deepcopy(original)
                revisions = catalog["adaptive"]["revisions"]
                questions = revisions[REVISION]["questions"]
                if change == "section":
                    del catalog["adaptive"]
                elif change == "revision":
                    del revisions[REVISION]
                elif change == "question":
                    questions.clear()
                elif change == "scoring":
                    questions[0]["correct"] = ["A"]
                else:
                    questions[0]["editorialAsset"]["sha256"] = "c" * 64
                self.save(catalog)
                unchanged = self.path.read_bytes()
                self.run_generator("--baseline", "HEAD", error=f"revisão editorial adaptativa {REVISION}")
                self.assertEqual(self.path.read_bytes(), unchanged)

    def test_malformed_adaptive_section_fails_before_writing(self):
        original = self.catalog()
        original["adaptive"] = {"revisions": []}
        self.save(original)
        unchanged = self.path.read_bytes()
        self.run_generator(error="adaptive.revisions")
        self.assertEqual(self.path.read_bytes(), unchanged)
