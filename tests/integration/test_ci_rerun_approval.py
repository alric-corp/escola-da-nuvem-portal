"""Rerun parcial do GitHub Actions: o gate aceita o reaproveitamento legítimo e recusa evidência obsoleta.

Regra (decisão do Owner, #213): jobs aprovados de uma tentativa anterior do MESMO run podem ser reaproveitados sem
repetir a suíte, desde que a API prove que cada um executou de fato antes, dentro da janela do run, sem execução
posterior que o supere, com o mesmo checkout testado e a mesma classificação. Os testes cobrem a regra com um run
sintético (uma tentativa 1 com falha e uma tentativa 2 parcial) e com a captura real do run 49148722873.
"""
import contextlib
import copy
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from release_fixtures import (FakeGitHub, PR_BASE, PR_HEAD, REPO, SHA, TESTED_SHA, TREE_SHA, auto_env, block_network,
                              ci_run_event, load_script, workflow_content)
import ci_classify  # noqa: E402 - release_fixtures põe .github/scripts no sys.path
import ci_frontend_contract as contract  # noqa: E402
from ci_approval import CHECKOUT_PREFIX, ApprovalError, _jobs, pr_approval_problems  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CLASSIFIED_WORKFLOW = workflow_content((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))
REAL = json.loads((Path(__file__).parent / "fixtures" / "ci_partial_rerun_49148722873.json").read_text(encoding="utf-8"))
check_gate = load_script("check-deploy-gate")
RECEIPT = ci_classify.receipt("FULL_CI", TESTED_SHA, PR_BASE, TREE_SHA)
FAILED_PART = contract.BROWSER_JOBS[0]
NODE = contract.FRONTEND
DAY = "2026-12-14T"
T1, T2 = DAY + "10:00:00Z", DAY + "10:10:00Z"
_restore = None


def setUpModule():
    global _restore
    _restore = block_network()


def tearDownModule():
    _restore()


def at(hhmmss):
    return DAY + hhmmss + "Z"


def make_job(name, conclusion, started, completed, attempt, sha=TESTED_SHA, run_id=81, receipt=RECEIPT):
    steps = [] if conclusion == "skipped" else [{"name": f"{CHECKOUT_PREFIX}{sha} do PR 17", "conclusion": "success"}]
    if name == contract.CLASSIFY_JOB:
        steps.append({"name": receipt, "conclusion": "success"})
    return {"name": name, "run_id": run_id, "run_attempt": attempt, "status": "completed" if conclusion else "in_progress",
            "conclusion": conclusion, "started_at": started, "completed_at": completed, "steps": steps}


def attempt_one():
    """Tentativa 1 (FULL_CI): tudo verde, exceto o navegador 1/3 e o agregador do Frontend."""
    jobs = [make_job(contract.CLASSIFY_JOB, "success", at("10:00:02"), at("10:00:12"), 1),
            make_job(contract.DOCS_JOB, "skipped", at("10:00:12"), at("10:00:12"), 1)]
    for index, name in enumerate(contract.HEAVY_JOBS):
        failed = name == FAILED_PART
        jobs.append(make_job(name, "failure" if failed else "success", at("10:00:13"),
                             at("10:05:30" if failed else f"10:03:{index:02d}"), 1))
    for index, name in enumerate(contract.CHECKS):
        failed = name == NODE
        jobs.append(make_job(name, "failure" if failed else "success", at(f"10:05:4{index}"), at(f"10:05:5{index}"), 1))
    return jobs


def partial_rerun():
    """Tentativa 2 parcial: só o navegador 1/3 e o agregador do Frontend rodam; o resto vem da tentativa 1."""
    first = attempt_one()
    jobs = []
    for job in first:
        job = copy.deepcopy(job)
        job["run_attempt"] = 2
        if job["name"] == FAILED_PART:
            job.update(conclusion="success", started_at=at("10:10:05"), completed_at=at("10:14:00"))
        elif job["name"] == NODE:
            job.update(conclusion="success", started_at=at("10:14:02"), completed_at=at("10:14:10"))
        elif job["name"] == contract.DOCS_JOB:  # como no run real: início novo, fim antigo
            job.update(started_at=at("10:10:03"))
        jobs.append(job)
    github = FakeGitHub()
    github.documents["tested_workflow"] = CLASSIFIED_WORKFLOW
    github.documents["run"].update(run_attempt=2, run_started_at=T2)
    github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
    github.documents["attempts"] = {1: {"header": {"id": 81, "run_attempt": 1, "run_started_at": T1},
                                        "jobs": {"total_count": len(first), "jobs": first}}}
    return github


def listing(github):
    return github.documents["jobs"]["jobs"]


def job_named_in(jobs, name):
    return next(j for j in jobs if j["name"] == name)


def job_named(github, name):
    return job_named_in(listing(github), name)


class PartialRerunAcceptedTests(unittest.TestCase):
    def test_valid_partial_rerun_is_accepted_and_lists_reused_jobs_with_their_attempt(self):
        github, evidence, output = partial_rerun(), {}, io.StringIO()
        with contextlib.redirect_stdout(output):
            self.assertEqual(pr_approval_problems(auto_env(GITHUB_ACTIONS="true"), github, evidence), [])
        reused = evidence["reused"]
        self.assertEqual(len(reused), len(listing(github)) - 3)  # menos o navegador 1/3, o agregador e o job ignorado
        self.assertIn(f"{contract.BACKEND_JOB}: tentativa 1", reused)
        self.assertNotIn(FAILED_PART + ": tentativa 1", reused)
        self.assertFalse(any(item.startswith((NODE, contract.DOCS_JOB)) for item in reused))
        self.assertEqual(evidence["certification"], "FULL_CI")
        self.assertIn(f"Job reaproveitado de rerun parcial: {contract.BACKEND_JOB}, tentativa 1.", output.getvalue())
        self.assertTrue(any("/attempts/1/jobs" in p for p in github.paths))

    def test_full_attempt_still_adds_nothing_to_the_evidence(self):
        github = FakeGitHub()
        evidence = {}
        self.assertEqual(pr_approval_problems(auto_env(), github, evidence), [])
        self.assertEqual(evidence, {"certification": "FULL_CI"})

    def test_gate_summary_lists_each_reused_job_and_its_attempt(self):
        with tempfile.TemporaryDirectory() as tmp:
            event_file, output_file, summary_file = Path(tmp) / "event.json", Path(tmp) / "output", Path(tmp) / "summary.md"
            event_file.write_text(json.dumps(ci_run_event()), encoding="utf-8")
            env = dict(auto_env(), GITHUB_EVENT_PATH=str(event_file), GITHUB_OUTPUT=str(output_file),
                       GITHUB_STEP_SUMMARY=str(summary_file))
            with patch.dict(os.environ, env, clear=True), contextlib.redirect_stdout(io.StringIO()):
                check_gate.main(["--stage", "repository"], env=env, get=partial_rerun())
            text = summary_file.read_text(encoding="utf-8")
        self.assertIn("CI com rerun parcial (run 81, tentativa 2)", text)
        self.assertIn(f"  - {contract.BACKEND_JOB}: tentativa 1", text)
        self.assertIn(f"  - {contract.CLASSIFY_JOB}: tentativa 1", text)

    def test_most_recent_run_of_the_head_decides(self):
        github = partial_rerun()
        older = dict(github.documents["run"], id=80, conclusion="failure")
        github.documents["runs"] = {"total_count": 2, "workflow_runs": [older, github.documents["run"]]}
        self.assertEqual(pr_approval_problems(auto_env(), github), [])
        newer = dict(github.documents["run"], id=82, conclusion="failure")
        github.documents["runs"] = {"total_count": 2, "workflow_runs": [github.documents["run"], newer]}
        wrapped = lambda path: (200, newer) if path.endswith("/actions/runs/82") else github(path)
        self.assertIn("não terminou com success", " | ".join(pr_approval_problems(auto_env(), wrapped)))

    def test_clock_tolerance_is_explicit_and_bounded(self):
        for offset, expected_ok in (("09:59:30", True), ("09:57:00", False)):
            with self.subTest(offset=offset):
                github = partial_rerun()
                # O job (e o seu registro na tentativa 1) começa antes da tentativa 1 só pela folga de relógio.
                for source in (listing(github), github.documents["attempts"][1]["jobs"]["jobs"]):
                    next(j for j in source if j["name"] == contract.BACKEND_JOB)["started_at"] = at(offset)
                errors = pr_approval_problems(auto_env(), github)
                self.assertEqual(errors == [], expected_ok, errors)


class PartialRerunRefusedTests(unittest.TestCase):
    def refused(self, github, fragment):
        with self.assertRaises(ApprovalError):
            _jobs(github, REPO, github.documents["run"], pr_number=17)
        self.assertIn(fragment, " | ".join(pr_approval_problems(auto_env(), github)))

    def test_reused_job_with_checkout_of_another_sha_is_refused(self):
        github = partial_rerun()
        job_named(github, contract.BACKEND_JOB)["steps"][0]["name"] = f"{CHECKOUT_PREFIX}{PR_HEAD} do PR 17"
        self.refused(github, "mesmo checkout")

    def test_reused_job_with_checkout_of_another_pr_is_refused(self):
        github = partial_rerun()
        job_named(github, contract.BACKEND_JOB)["steps"][0]["name"] = f"{CHECKOUT_PREFIX}{TESTED_SHA} do PR 18"
        self.refused(github, "outro PR")

    def test_attempt_one_green_and_attempt_two_failed_is_refused(self):
        github = partial_rerun()
        job_named(github, FAILED_PART).update(conclusion="failure")
        job_named(github, NODE).update(conclusion="failure")
        github.documents["run"]["conclusion"] = "failure"
        self.assertIn("não terminou com success", " | ".join(pr_approval_problems(auto_env(), github)))
        github.documents["run"]["conclusion"] = "success"  # nem um run declarado verde esconde o job com falha
        self.refused(github, "sem success")

    def test_old_success_cannot_hide_a_later_failure_of_the_same_job(self):
        # Tentativa 1 verde, tentativa 2 com falha, tentativa 3 que lista o sucesso antigo como reaproveitado.
        github = partial_rerun()
        first = github.documents["attempts"][1]["jobs"]["jobs"]
        old = next(j for j in first if j["name"] == contract.BACKEND_JOB)
        second = copy.deepcopy(first)
        for job in second:
            job["run_attempt"] = 2
        next(j for j in second if j["name"] == contract.BACKEND_JOB).update(
            conclusion="failure", started_at=at("10:10:05"), completed_at=at("10:12:00"))
        github.documents["attempts"][2] = {"header": {"id": 81, "run_attempt": 2, "run_started_at": T2},
                                           "jobs": {"total_count": len(second), "jobs": second}}
        github.documents["run"].update(run_attempt=3, run_started_at=DAY + "10:20:00Z")
        third = copy.deepcopy(listing(github))
        for job in third:
            job["run_attempt"] = 3
        next(j for j in third if j["name"] == contract.BACKEND_JOB).update(
            started_at=old["started_at"], completed_at=old["completed_at"])
        next(j for j in third if j["name"] == contract.DOCS_JOB)["started_at"] = at("10:20:03")
        github.documents["jobs"] = {"total_count": len(third), "jobs": third}
        self.refused(github, "superado por execução posterior")

    def test_rerun_in_progress_is_refused(self):
        github = partial_rerun()
        github.documents["run"].update(status="in_progress", conclusion=None)
        self.assertIn("não terminou com success", " | ".join(pr_approval_problems(auto_env(), github)))
        github = partial_rerun()
        job_named(github, NODE).update(status="in_progress", conclusion=None, completed_at=None)
        self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_missing_pending_or_queued_job_is_refused(self):
        for name in (contract.BACKEND_JOB, FAILED_PART, NODE, contract.CLASSIFY_JOB):
            with self.subTest(missing=name):
                github = partial_rerun()
                github.documents["jobs"] = {"total_count": 15, "jobs": [j for j in listing(github) if j["name"] != name]}
                self.refused(github, "obrigatóri")
        for status in ("queued", "in_progress", "waiting"):
            with self.subTest(pending=status):
                github = partial_rerun()
                job_named(github, contract.BACKEND_JOB).update(status=status, conclusion=None)
                self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_failed_cancelled_or_unknown_reused_job_is_refused(self):
        for conclusion in ("failure", "cancelled", "timed_out", "neutral", None):
            with self.subTest(conclusion=conclusion):
                github = partial_rerun()
                job_named(github, contract.TERRAFORM_JOB)["conclusion"] = conclusion
                self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_evidence_from_another_run_or_fabricated_timing_is_refused(self):
        github = partial_rerun()
        job_named(github, contract.BACKEND_JOB)["run_id"] = 80
        self.refused(github, "outro run")
        github = partial_rerun()
        job_named(github, contract.BACKEND_JOB)["run_attempt"] = 1
        self.refused(github, "outra tentativa")
        github = partial_rerun()  # sem execução correspondente numa tentativa anterior
        job_named(github, contract.BACKEND_JOB).update(started_at=at("10:00:20"), completed_at=at("10:01:00"))
        self.refused(github, "sem execução correspondente")
        github = partial_rerun()  # a tentativa anterior é de outro run
        github.documents["attempts"][1]["header"]["id"] = 80
        github.documents["attempts"][1]["jobs"]["jobs"][0]["run_id"] = 80
        self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_reused_job_outside_the_run_window_is_refused(self):
        github = partial_rerun()  # terminou depois do início da tentativa 2
        for source in (listing(github), github.documents["attempts"][1]["jobs"]["jobs"]):
            next(j for j in source if j["name"] == contract.BACKEND_JOB)["completed_at"] = at("10:12:00")
        self.refused(github, "depois do início da tentativa 2")
        github = partial_rerun()  # começou antes do run existir
        for source in (listing(github), github.documents["attempts"][1]["jobs"]["jobs"]):
            next(j for j in source if j["name"] == contract.BACKEND_JOB)["started_at"] = at("09:00:00")
        self.refused(github, "fora da janela")

    def test_reuse_in_the_first_attempt_is_refused(self):
        github = FakeGitHub()
        github.documents["run"]["run_started_at"] = "2026-12-06T22:40:00Z"  # todos os jobs começaram antes da tentativa 1
        self.assertIn("tentativa 1", " | ".join(pr_approval_problems(auto_env(), github)))

    def test_reused_aggregator_with_a_part_rerun_in_the_final_attempt_is_refused(self):
        github = partial_rerun()
        first = github.documents["attempts"][1]["jobs"]["jobs"]
        node = next(j for j in first if j["name"] == NODE)
        node.update(conclusion="success", completed_at=at("10:05:59"))
        job_named(github, NODE).update(conclusion="success", started_at=node["started_at"], completed_at=node["completed_at"])
        self.refused(github, "Agregador reaproveitado")

    def test_classification_receipt_must_be_identical_between_attempts(self):
        github = partial_rerun()
        other = ci_classify.receipt("FULL_CI", TESTED_SHA, PR_BASE, "9" * 40)
        next(j for j in github.documents["attempts"][1]["jobs"]["jobs"] if j["name"] == contract.CLASSIFY_JOB)["steps"][-1]["name"] = other
        self.refused(github, "recibo de classificação da tentativa de origem")

    def test_wrong_head_or_tested_tree_still_refused_after_a_partial_rerun(self):
        github = partial_rerun()
        github.documents["final"]["tree"]["sha"] = "9" * 40
        self.assertIn("árvore integrada", " | ".join(pr_approval_problems(auto_env(), github)))
        github = partial_rerun()
        github.documents["run"]["head_sha"] = SHA
        self.assertTrue(pr_approval_problems(auto_env(), github))


class GuardIsolationTests(unittest.TestCase):
    """Cada guarda da procedência de um job reaproveitado tem o seu teste: nenhuma cobre a outra."""

    def earlier_row(self, github, name=contract.BACKEND_JOB):
        return next(j for j in github.documents["attempts"][1]["jobs"]["jobs"] if j["name"] == name)

    def assert_refused(self, github, fragment):
        self.assertIn(fragment, " | ".join(pr_approval_problems(auto_env(), github)))

    def test_control_the_unmodified_scenario_is_accepted(self):
        self.assertEqual(pr_approval_problems(auto_env(), partial_rerun()), [])

    def test_earlier_attempt_header_must_be_of_the_same_run(self):
        github = partial_rerun()
        github.documents["attempts"][1]["header"]["id"] = 80
        self.assert_refused(github, "ilegível ou de outro run")

    def test_earlier_attempt_header_must_carry_its_own_attempt_number(self):
        github = partial_rerun()
        github.documents["attempts"][1]["header"]["run_attempt"] = 2
        self.assert_refused(github, "ilegível ou de outro run")

    def test_reevaluated_skipped_job_must_end_inside_the_run_window(self):
        github = partial_rerun()  # fim 30 s antes da tentativa 1: dentro da folga
        job_named(github, contract.DOCS_JOB)["completed_at"] = at("09:59:30")
        self.assertEqual(pr_approval_problems(auto_env(), github), [])
        github = partial_rerun()  # fim 10 min antes: resultado de outro run
        job_named(github, contract.DOCS_JOB)["completed_at"] = at("09:50:00")
        self.assert_refused(github, "Job ignorado fora da janela")

    def test_origin_row_must_have_the_same_start(self):
        github = partial_rerun()
        self.earlier_row(github)["started_at"] = at("10:00:14")
        self.assert_refused(github, "sem execução correspondente")

    def test_origin_row_must_have_the_same_end(self):
        github = partial_rerun()  # fim anterior ao do job listado: a regra do "mais recente" não o pega
        self.earlier_row(github)["completed_at"] = at("10:02:30")
        self.assertLess(self.earlier_row(github)["completed_at"], job_named(github, contract.BACKEND_JOB)["completed_at"])
        self.assert_refused(github, "sem execução correspondente")

    def test_origin_row_must_have_the_same_conclusion(self):
        github = partial_rerun()
        self.earlier_row(github)["conclusion"] = "skipped"
        self.assert_refused(github, "sem execução correspondente")

    def test_origin_row_must_belong_to_the_same_run(self):
        github = partial_rerun()
        self.earlier_row(github)["run_id"] = 80
        self.assert_refused(github, "sem execução correspondente")

    def three_attempts(self, backend_in_first):
        """Tentativa 3 que reaproveita o Backend. Na tentativa 2 ele aparece como reaproveitado (início antes da 2)."""
        github = partial_rerun()
        second = copy.deepcopy(listing(github))
        first = github.documents["attempts"][1]["jobs"]["jobs"]
        if not backend_in_first:
            first[:] = [j for j in first if j["name"] != contract.BACKEND_JOB]
        github.documents["attempts"][2] = {"header": {"id": 81, "run_attempt": 2, "run_started_at": T2},
                                           "jobs": {"total_count": len(second), "jobs": second}}
        github.documents["run"].update(run_attempt=3, run_started_at=DAY + "10:20:00Z")
        third = copy.deepcopy(second)
        for job in third:
            job["run_attempt"] = 3
        job_named_in(third, contract.DOCS_JOB)["started_at"] = at("10:20:03")
        github.documents["jobs"] = {"total_count": len(third), "jobs": third}
        return github

    def test_control_three_attempts_with_the_real_origin_are_accepted(self):
        self.assertEqual(pr_approval_problems(auto_env(), self.three_attempts(True)), [])

    def test_origin_row_must_have_actually_executed_in_its_attempt(self):
        # O único registro do Backend está na tentativa 2, onde ele já era reaproveitado (começou antes dela).
        # Um reaproveitamento anterior não é execução: sem origem real, a evidência é recusada.
        self.assert_refused(self.three_attempts(False), "sem execução correspondente")


class RealPartialRerunTests(unittest.TestCase):
    """Run 49148722873 (PR 194): a tentativa 2 reexecutou só o navegador 1/3, o 3/3 e o agregador do Frontend."""
    PR, TESTED = 194, "4fe79b8fb1309298b58eb085727a019b063df178"

    def api(self, fixture=None):
        data = fixture or REAL["attempts"]
        run_id = data["2"]["run"]["id"]

        def get(path):
            if "/contents/.github/workflows/ci.yml" in path:
                return 200, CLASSIFIED_WORKFLOW
            for number, attempt in data.items():
                if path.endswith(f"/actions/runs/{run_id}/attempts/{number}"):
                    return 200, attempt["run"]
                if f"/attempts/{number}/jobs?" in path:
                    return 200, attempt["jobs"]
            raise AssertionError(path)
        return get

    def test_real_partial_rerun_is_accepted_with_reused_jobs_from_attempt_one(self):
        reused = _jobs(self.api(), REPO, REAL["attempts"]["2"]["run"], pr_number=self.PR)[2]
        names = dict(reused)
        self.assertEqual(set(names.values()), {1})
        self.assertEqual(names[contract.CLASSIFY_JOB], 1)
        self.assertEqual(names[contract.BACKEND], 1)
        self.assertNotIn(NODE, names)
        self.assertNotIn(contract.BROWSER_JOBS[0], names)
        self.assertNotIn(contract.DOCS_JOB, names)  # ignorado e reavaliado na tentativa 2
        self.assertEqual(len(names), 12)

    def test_real_run_refuses_a_reused_job_that_ran_on_another_checkout(self):
        data = copy.deepcopy(REAL["attempts"])
        job = next(j for j in data["2"]["jobs"]["jobs"] if j["name"] == contract.BACKEND_JOB)
        job["steps"][0]["name"] = job["steps"][0]["name"].replace(self.TESTED, PR_HEAD)
        with self.assertRaises(ApprovalError):
            _jobs(self.api(data), REPO, data["2"]["run"], pr_number=self.PR)

    def test_real_run_refuses_a_reused_job_failed_in_the_attempt_it_came_from_and_a_stale_clock(self):
        data = copy.deepcopy(REAL["attempts"])  # o navegador 2/3 reaproveitado deixa de bater com a tentativa 1
        next(j for j in data["1"]["jobs"]["jobs"] if j["name"] == contract.BROWSER_JOBS[1])["conclusion"] = "failure"
        with self.assertRaises(ApprovalError):
            _jobs(self.api(data), REPO, data["2"]["run"], pr_number=self.PR)
        data = copy.deepcopy(REAL["attempts"])
        data["2"]["run"]["run_started_at"] = "2026-12-13T18:50:00Z"  # a tentativa 2 começaria antes do fim de jobs que ela diz reaproveitar
        with self.assertRaises(ApprovalError):
            _jobs(self.api(data), REPO, data["2"]["run"], pr_number=self.PR)


if __name__ == "__main__":
    unittest.main()
