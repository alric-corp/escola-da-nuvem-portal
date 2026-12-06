"""CI paralela do Frontend: o gate, o agregador e as partições recusam execução incompleta, repetida ou de outro SHA.

Sem rede e sem AWS. Os quatro checks do ruleset continuam os mesmos; o Frontend passa a ser o agregador das partes.
"""
import contextlib
import copy
import io
import importlib.util
import json
import re
import subprocess
import sys
import unittest
from pathlib import Path

from release_fixtures import CI_JOB_CLOCK, FakeGitHub, PR_HEAD, REPO, TESTED_SHA, auto_env, workflow_content
from ci_approval import CHECKOUT_PREFIX, ApprovalError, _jobs, pr_approval_problems
import ci_frontend_contract as contract

ROOT = Path(__file__).resolve().parents[2]


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


shards = load("scripts/ci/browser_shards.py", "browser_shards")
aggregate = load("scripts/ci/aggregate_frontend.py", "aggregate_frontend")


def parallel_jobs(sha=TESTED_SHA, pr=17):
    return [{**CI_JOB_CLOCK, "name": name, "status": "completed", "conclusion": "success",
             "steps": [{"name": f"{CHECKOUT_PREFIX}{sha} do PR {pr}", "conclusion": "success"}]}
            for name in sorted(contract.PARALLEL_JOBS)]


def parallel_github():
    github = FakeGitHub()
    jobs = parallel_jobs()
    github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
    github.documents["tested_workflow"] = workflow_content((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))
    return github


class ParallelGateTests(unittest.TestCase):
    def test_contract_has_the_four_required_checks_and_the_expected_parts(self):
        self.assertEqual(len(contract.CHECKS), 4)
        self.assertIn(contract.FRONTEND, contract.CHECKS)
        self.assertEqual(len(contract.FRONTEND_PARTS), 1 + contract.BROWSER_SHARDS + contract.RELEASE_MUTATION_SHARDS)
        self.assertEqual(len(contract.PARALLEL_JOBS), len(contract.CHECKS) + len(contract.FRONTEND_PARTS))
        self.assertNotIn(contract.FRONTEND, contract.FRONTEND_PARTS)

    def test_complete_parallel_run_with_the_same_checkout_and_tree_is_approved(self):
        self.assertEqual(pr_approval_problems(auto_env(), parallel_github()), [])

    def test_legacy_four_job_run_is_still_accepted_with_the_same_guarantees(self):
        self.assertEqual(pr_approval_problems(auto_env(), FakeGitHub()), [])

    def test_serial_results_cannot_certify_a_parallel_checkout(self):
        github = parallel_github()
        github.documents["jobs"] = FakeGitHub().documents["jobs"]
        self.refused(github)

    def test_reused_job_reported_as_current_attempt_is_refused(self):
        github = parallel_github()
        github.documents["run"]["run_attempt"] = 2
        for job in github.documents["jobs"]["jobs"]:
            job["run_attempt"] = 2
        self.assertEqual(pr_approval_problems(auto_env(), github), [])
        # Re-run failed jobs reapresenta jobs já aprovados com run_attempt=2.
        github.documents["jobs"]["jobs"][0].update(
            started_at="2026-12-06T22:14:56Z", completed_at="2026-12-06T22:19:26Z")
        self.assertIn("Job não executado nesta tentativa", " | ".join(pr_approval_problems(auto_env(), github)))

    def test_unknown_workflow_or_missing_execution_time_is_refused(self):
        for job_fields in ({"started_at": None}, {"started_at": "2026-12-06T22:24:00"},
                           {"completed_at": "2026-12-06T22:23:22Z"}, {"run_attempt": 2}, {"run_id": 999}):
            with self.subTest(job_fields=job_fields):
                github = parallel_github()
                github.documents["jobs"]["jobs"][0].update(job_fields)
                self.refused(github)
        github = parallel_github()
        github.documents["tested_workflow"] = workflow_content("jobs:\n  unknown:\n")
        self.refused(github)

    def refused(self, github):
        with self.assertRaises(ApprovalError):
            _jobs(github, REPO, github.documents["run"], pr_number=17)
        self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_missing_shard_or_part_is_refused(self):
        for name in contract.FRONTEND_PARTS:
            with self.subTest(missing=name):
                github = parallel_github()
                jobs = [j for j in github.documents["jobs"]["jobs"] if j["name"] != name]
                github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
                self.refused(github)

    def test_missing_aggregator_or_any_required_check_is_refused(self):
        for name in contract.CHECKS:
            with self.subTest(missing=name):
                github = parallel_github()
                jobs = [j for j in github.documents["jobs"]["jobs"] if j["name"] != name]
                github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
                self.refused(github)

    def test_duplicated_shard_replacing_another_is_refused(self):
        github = parallel_github()
        jobs = github.documents["jobs"]["jobs"]
        names = [j["name"] for j in jobs]
        jobs[names.index(contract.BROWSER_JOBS[1])]["name"] = contract.BROWSER_JOBS[0]
        self.refused(github)

    def test_extra_unknown_job_and_mixed_legacy_parallel_sets_are_refused(self):
        github = parallel_github()
        github.documents["jobs"]["jobs"].append(copy.deepcopy(github.documents["jobs"]["jobs"][0]))
        github.documents["jobs"]["jobs"][-1]["name"] = "Job de terceiros"
        self.refused(github)
        github = parallel_github()  # todos os nomes presentes e um job repetido: só o tamanho exato recusa
        github.documents["jobs"]["jobs"].append(copy.deepcopy(github.documents["jobs"]["jobs"][0]))
        self.refused(github)
        github = parallel_github()
        jobs = [j for j in github.documents["jobs"]["jobs"] if j["name"] in contract.CHECKS or j["name"] == contract.UNIT_JOB]
        github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
        self.refused(github)

    def test_failed_cancelled_timed_out_skipped_or_unfinished_parts_are_refused(self):
        for conclusion in ("failure", "cancelled", "timed_out", "skipped", "neutral", None):
            for name in (contract.BROWSER_JOBS[0], contract.RELEASE_MUTATION_JOBS[-1], contract.UNIT_JOB, contract.FRONTEND):
                with self.subTest(conclusion=conclusion, job=name):
                    github = parallel_github()
                    job = next(j for j in github.documents["jobs"]["jobs"] if j["name"] == name)
                    job["conclusion"] = conclusion
                    self.refused(github)
        github = parallel_github()
        github.documents["jobs"]["jobs"][3]["status"] = "in_progress"
        self.refused(github)

    def test_result_of_another_sha_or_pr_in_any_part_is_refused(self):
        for name in contract.FRONTEND_PARTS:
            for sha, pr in ((PR_HEAD, 17), (TESTED_SHA, 18)):
                with self.subTest(job=name, sha=sha, pr=pr):
                    github = parallel_github()
                    job = next(j for j in github.documents["jobs"]["jobs"] if j["name"] == name)
                    job["steps"][0]["name"] = f"{CHECKOUT_PREFIX}{sha} do PR {pr}"
                    self.refused(github)

    def test_part_without_a_successful_verified_checkout_is_refused(self):
        for mutate in (lambda j: j.update(steps=[]), lambda j: j["steps"][0].update(conclusion="failure"),
                       lambda j: j["steps"].append(copy.deepcopy(j["steps"][0]))):
            with self.subTest():
                github = parallel_github()
                mutate(next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BROWSER_JOBS[2]))
                self.refused(github)

    def test_other_tree_than_the_certified_one_is_still_refused_with_parallel_jobs(self):
        github = parallel_github()
        github.documents["final"]["tree"]["sha"] = "9" * 40
        errors = pr_approval_problems(auto_env(), github)
        self.assertIn("árvore integrada", " | ".join(errors))

    def test_old_sha_results_are_not_reused_for_another_head(self):
        github = parallel_github()
        github.documents["run"]["head_sha"] = "5" * 40
        self.assertTrue(pr_approval_problems(auto_env(), github))


class AggregatorTests(unittest.TestCase):
    ok = {key: {"result": "success", "outputs": {}} for key in contract.FRONTEND_PART_KEYS}

    def test_all_parts_with_success_pass(self):
        self.assertEqual(aggregate.problems(self.ok), [])

    def test_missing_extra_or_non_success_parts_fail(self):
        for result in ("failure", "cancelled", "skipped", "timed_out", None, "SUCCESS"):
            for key in self.ok:
                with self.subTest(key=key, result=result):
                    needs = copy.deepcopy(self.ok)
                    needs[key]["result"] = result
                    self.assertTrue(aggregate.problems(needs))
        for key in self.ok:
            needs = {k: v for k, v in self.ok.items() if k != key}
            self.assertTrue(aggregate.problems(needs), key)
        self.assertTrue(aggregate.problems({**self.ok, "extra": {"result": "success"}}))
        self.assertTrue(aggregate.problems(None))
        self.assertTrue(aggregate.problems({key: "success" for key in self.ok}))

    def test_workflow_aggregator_job_runs_always_and_needs_every_part(self):
        text = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
        job = text[text.index("\n  node:\n"):text.index("\n  terraform:\n")]
        self.assertIn("if: ${{ always() }}", job)
        self.assertIn("needs: [frontend-unit, frontend-browser, frontend-release-mutations]", job)
        self.assertEqual(set(contract.FRONTEND_PART_KEYS), {"frontend-unit", "frontend-browser", "frontend-release-mutations"})

    def test_no_build_artifact_is_shared_between_jobs(self):
        text = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
        self.assertNotRegex(text, r"(upload|download)-artifact")
        self.assertNotRegex(text, r"actions/cache@")


class BrowserShardTests(unittest.TestCase):
    def setUp(self):
        self.files = shards.package_files()
        self.manifest = json.loads((ROOT / "tests/browser-shards.json").read_text(encoding="utf-8"))
        self.disk = shards.disk_files()

    def problems(self, manifest=None, files=None, disk=None):
        return shards.problems(manifest or self.manifest, files or self.files, disk if disk is not None else self.disk)

    def test_real_manifest_runs_every_browser_file_exactly_once(self):
        self.assertEqual(self.problems(), [])
        flat = [f for shard in self.manifest["shards"] for f in shard]
        self.assertEqual(sorted(flat), sorted(self.files))
        self.assertEqual(len(flat), len(set(flat)))
        self.assertGreaterEqual(len(self.files), 58)

    def test_every_browser_file_on_disk_is_in_the_script_and_the_manifest(self):
        self.assertEqual(self.disk, set(self.files))

    def test_test_omitted_from_the_distribution_is_refused(self):
        manifest = copy.deepcopy(self.manifest)
        removed = manifest["shards"][0].pop()
        errors = self.problems(manifest)
        self.assertIn(removed, " ".join(errors))
        self.assertIn("omitido", " ".join(errors))

    def test_duplicate_shard_membership_unknown_file_and_wrong_counts_are_refused(self):
        manifest = copy.deepcopy(self.manifest)
        manifest["shards"][1].append(manifest["shards"][0][0])
        self.assertIn("mais de um shard", " ".join(self.problems(manifest)))
        manifest = copy.deepcopy(self.manifest)
        manifest["shards"][0].append("tests/inexistente-browser.mjs")
        self.assertIn("fora de test:browser", " ".join(self.problems(manifest)))
        manifest = copy.deepcopy(self.manifest)
        manifest["shards"].pop()
        self.assertTrue(self.problems(manifest))
        manifest = copy.deepcopy(self.manifest)
        manifest["shard_count"] += 1
        self.assertTrue(self.problems(manifest))
        manifest = copy.deepcopy(self.manifest)
        manifest["shards"][2] = []
        self.assertTrue(self.problems(manifest))

    def test_new_browser_file_not_listed_in_the_script_or_the_shards_is_refused(self):
        self.assertIn("divergem", " ".join(self.problems(disk=self.disk | {"tests/novo-browser.mjs"})))
        self.assertIn("repete", " ".join(self.problems(files=self.files + [self.files[0]])))

    def test_weights_must_cover_every_file(self):
        manifest = copy.deepcopy(self.manifest)
        manifest["weights"].pop(self.files[0])
        self.assertIn("weights", " ".join(self.problems(manifest)))

    def test_partition_is_deterministic_balanced_and_complete(self):
        weights = self.manifest["weights"]
        first = shards.partition(weights, contract.BROWSER_SHARDS)
        self.assertEqual(first, shards.partition(weights, contract.BROWSER_SHARDS))
        self.assertEqual(sorted(f for s in first for f in s), sorted(weights))
        loads = [sum(weights[f] for f in shard) for shard in first]
        self.assertLess(max(loads) - min(loads), max(weights.values()) + 1e-9)

    def test_a_file_with_failure_no_tests_or_nonzero_exit_is_refused(self):
        ok = {"code": 0, "tests": 3, "passed": 3, "failed": 0}
        self.assertIsNone(shards.verdict(ok))
        self.assertTrue(shards.verdict({**ok, "code": 1}))
        self.assertTrue(shards.verdict({**ok, "failed": 1}))
        self.assertTrue(shards.verdict({**ok, "tests": 0}))

    def test_run_file_counts_the_tests_of_that_file_only(self):
        result = shards.run_file("tests/notice.mjs")
        self.assertIsNone(shards.verdict(result), result["output"][-500:])
        self.assertGreaterEqual(result["tests"], 1)
        self.assertTrue(shards.verdict(shards.run_file("tests/inexistente-browser.mjs")))


class MutationShardTests(unittest.TestCase):
    @staticmethod
    def listing(*args):
        done = subprocess.run([sys.executable, "-B", "tests/contracts/release_mutations.py", "--list", *args],
                              cwd=ROOT, capture_output=True, text=True, check=True)
        return done.stdout.split()

    def test_every_mutant_runs_in_exactly_one_shard_for_every_shard_count(self):
        everything = self.listing()
        self.assertGreaterEqual(len(everything), 92)
        self.assertEqual(len(everything), len(set(everything)))
        for count in (1, 2, 3, 4, 7):
            with self.subTest(shards=count):
                parts = [self.listing("--shard", f"{i}/{count}") for i in range(1, count + 1)]
                flat = [name for part in parts for name in part]
                self.assertEqual(sorted(flat), sorted(everything))
                self.assertEqual(len(flat), len(set(flat)))
                self.assertTrue(all(parts))

    def test_configured_shard_count_in_ci_matches_the_contract(self):
        text = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
        self.assertIn(f"--shard ${{{{ matrix.shard }}}}/{contract.RELEASE_MUTATION_SHARDS}", text)
        self.assertEqual(re.findall(r"shard: \[([\d, ]+)\]", text),
                         [", ".join(map(str, range(1, n + 1))) for n in (contract.BROWSER_SHARDS, contract.RELEASE_MUTATION_SHARDS)])

    def test_invalid_shard_arguments_are_refused(self):
        for arg in ("0/3", "4/3", "a/b", "1/0", "1-3"):
            with self.subTest(arg=arg):
                done = subprocess.run([sys.executable, "-B", "tests/contracts/release_mutations.py", "--list", "--shard", arg],
                                      cwd=ROOT, capture_output=True, text=True)
                self.assertNotEqual(done.returncode, 0)

    def test_surviving_mutant_fails_the_shard(self):
        module = load("tests/contracts/release_mutations.py", "release_mutations_under_test")
        import shutil
        import tempfile
        case = module.select(module.CASES, 1, len(module.CASES))[0]

        def fake_clone(work):
            clone = work / "clone"
            for name in {c[1] for c in module.CASES}:
                (clone / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(ROOT / name, clone / name)
            return clone

        module.make_clone = fake_clone
        module.run_suite = lambda clone, suite, target: (0, False, True, "teste não falhou")
        with contextlib.redirect_stdout(io.StringIO()), self.assertRaisesRegex(RuntimeError, "sobrevivente"):
            module.run(1, len(module.CASES))
        self.assertTrue(case[0])


if __name__ == "__main__":
    unittest.main()
