"""Regressão do veredito do shard a partir do reporter real do Node."""
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "ci"))
import browser_shards  # noqa: E402


class BrowserExecutionTests(unittest.TestCase):
    def run_spec(self, cases):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "example-browser.mjs").write_text(
                "import test from 'node:test';\n" + cases,
                encoding="utf-8",
            )
            return browser_shards.run_file("example-browser.mjs", root)

    def test_refuses_a_file_with_all_cases_skipped(self):
        result = self.run_spec("test('opt-in', { skip: true }, () => {});\n")
        self.assertEqual(result["code"], 0, result["output"])
        self.assertEqual(result["tests"], 1)
        self.assertIsNotNone(browser_shards.verdict(result))

    def test_accepts_a_file_with_a_passing_case_and_an_optional_skip(self):
        result = self.run_spec(
            "test('required', () => {});\n"
            "test('opt-in', { skip: true }, () => {});\n"
        )
        self.assertEqual(result["tests"], 2, result["output"])
        self.assertIsNone(browser_shards.verdict(result))
