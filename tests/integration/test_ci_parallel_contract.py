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

from release_fixtures import BASE_TREE, CI_JOB_CLOCK, SERIAL_CI_WORKFLOW, workflow_content, FakeGitHub, PR_BASE, PR_HEAD, REPO, TESTED_SHA, TREE_SHA, auto_env, tree_document
from ci_approval import CHECKOUT_PREFIX, ApprovalError, _jobs, pr_approval_problems
import ci_classify
import ci_frontend_contract as contract

ROOT = Path(__file__).resolve().parents[2]


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


shards = load("scripts/ci/browser_shards.py", "browser_shards")
aggregate = load("scripts/ci/aggregate_check.py", "aggregate_check")


def step(name, conclusion="success"):
    return {"name": name, "conclusion": conclusion}


def classified_jobs(mode, sha=TESTED_SHA, pr=17, base=PR_BASE, tree=TREE_SHA, placeholder=False):
    """Jobs de uma tentativa classificada: FULL_CI executa tudo; DOCS_ONLY executa só a validação documental."""
    def job(name, conclusion="success", steps=None):
        checkout = [step(f"{CHECKOUT_PREFIX}{sha} do PR {pr}")] if conclusion != "skipped" else []
        clock = dict(CI_JOB_CLOCK)
        if conclusion == "skipped":  # como no GitHub real: o fim de um job ignorado pode vir um instante antes do início
            clock.update(started_at="2026-12-06T22:23:24Z", completed_at="2026-12-06T22:23:23Z")
        return {**clock, "name": name, "status": "completed", "conclusion": conclusion, "steps": checkout + (steps or [])}

    full = mode == "FULL_CI"
    heavy_state, docs_state = ("success", "skipped") if full else ("skipped", "success")
    jobs = [job(name) for name in contract.CHECKS]
    jobs.append(job(contract.CLASSIFY_JOB, steps=[step(ci_classify.receipt(mode, sha, base, tree))]))
    jobs.append(job(contract.DOCS_JOB, docs_state))
    for key, names in contract.HEAVY_KEYS.items():
        if placeholder and not full and key in contract.PLACEHOLDERS:
            jobs.append(job(contract.PLACEHOLDERS[key], heavy_state))
        else:
            jobs += [job(name, heavy_state) for name in names]
    return jobs


CLASSIFIED_WORKFLOW = workflow_content((ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8"))


def classified_github(mode, **options):
    """Tentativa classificada cujo checkout testado tem o ci.yml real deste repositório."""
    github = FakeGitHub()
    github.documents["tested_workflow"] = CLASSIFIED_WORKFLOW
    jobs = classified_jobs(mode, **options)
    github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
    return github


class RulesetContractTests(unittest.TestCase):
    """Os quatro checks obrigatórios do ruleset são exatamente os nomes do contrato, na mesma ordem e sem outros."""

    def test_ruleset_requires_exactly_the_contract_checks(self):
        ruleset = json.loads((ROOT / ".github/rulesets/main.json").read_text(encoding="utf-8"))
        rules = [rule for rule in ruleset["rules"] if rule["type"] == "required_status_checks"]
        self.assertEqual(len(rules), 1)
        required = rules[0]["parameters"]["required_status_checks"]
        self.assertEqual(tuple(check["context"] for check in required), contract.CHECKS)
        self.assertEqual(len(contract.CHECKS), 4)
        self.assertEqual(len(set(contract.CHECKS)), 4)


class ClassifiedGateTests(unittest.TestCase):
    def test_contract_has_four_unchanged_checks_and_classified_parts(self):
        self.assertEqual(len(contract.CHECKS), 4)
        self.assertEqual(len(contract.HEAVY_JOBS), 3 + 1 + contract.BROWSER_SHARDS + contract.RELEASE_MUTATION_SHARDS)
        self.assertEqual(set(contract.AGGREGATORS), {"python", "node", "terraform", "cicd-bootstrap"})
        self.assertEqual({name for name, _ in contract.AGGREGATORS.values()}, set(contract.CHECKS))

    def test_full_ci_with_every_suite_and_docs_skipped_is_approved(self):
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("FULL_CI")), [])

    def test_docs_only_with_docs_validation_and_skipped_suites_is_approved_for_both_matrix_namings(self):
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("DOCS_ONLY")), [])
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("DOCS_ONLY", placeholder=True)), [])

    def test_legacy_four_job_run_is_still_accepted_with_the_same_guarantees(self):
        self.assertEqual(pr_approval_problems(auto_env(), FakeGitHub()), [])

    def refused(self, github, fragment=""):
        with self.assertRaises(ApprovalError):
            _jobs(github, REPO, github.documents["run"], pr_number=17)
        errors = " | ".join(pr_approval_problems(auto_env(), github))
        self.assertTrue(errors)
        self.assertIn(fragment, errors)

    def replace_jobs(self, github, jobs):
        github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}

    def test_missing_part_in_full_ci_is_refused(self):
        for name in contract.HEAVY_JOBS + tuple(contract.CHECKS) + (contract.CLASSIFY_JOB, contract.DOCS_JOB):
            with self.subTest(missing=name):
                github = classified_github("FULL_CI")
                self.replace_jobs(github, [j for j in github.documents["jobs"]["jobs"] if j["name"] != name])
                self.refused(github)

    def test_duplicated_shard_replacing_another_or_repeated_job_is_refused(self):
        github = classified_github("FULL_CI")
        jobs = github.documents["jobs"]["jobs"]
        next(j for j in jobs if j["name"] == contract.BROWSER_JOBS[1])["name"] = contract.BROWSER_JOBS[0]
        self.refused(github)
        github = classified_github("FULL_CI")
        github.documents["jobs"]["jobs"].append(copy.deepcopy(github.documents["jobs"]["jobs"][0]))
        self.refused(github)
        github = classified_github("DOCS_ONLY")  # repetição de um job ignorado: só a checagem de nomes repetidos recusa
        github.documents["jobs"]["jobs"].append(copy.deepcopy(next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BACKEND_JOB)))
        self.refused(github, "repetido")

    def test_unknown_job_is_refused_in_both_modes(self):
        for mode in ("FULL_CI", "DOCS_ONLY"):
            github = classified_github(mode)
            extra = copy.deepcopy(github.documents["jobs"]["jobs"][0])
            extra["name"] = "Job de terceiros"
            github.documents["jobs"]["jobs"].append(extra)
            self.refused(github)

    def test_failed_cancelled_timed_out_skipped_or_unfinished_required_jobs_are_refused(self):
        required = (contract.BROWSER_JOBS[0], contract.RELEASE_MUTATION_JOBS[-1], contract.UNIT_JOB, contract.BACKEND_JOB,
                    contract.TERRAFORM_JOB, contract.BOOTSTRAP_JOB, contract.FRONTEND, contract.CLASSIFY_JOB)
        for conclusion in ("failure", "cancelled", "timed_out", "skipped", "neutral", None):
            for name in required:
                with self.subTest(conclusion=conclusion, job=name):
                    github = classified_github("FULL_CI")
                    next(j for j in github.documents["jobs"]["jobs"] if j["name"] == name)["conclusion"] = conclusion
                    self.refused(github)
        github = classified_github("FULL_CI")
        github.documents["jobs"]["jobs"][2]["status"] = "in_progress"
        self.refused(github)

    def test_docs_only_with_an_executed_suite_or_without_validation_is_refused(self):
        github = classified_github("DOCS_ONLY")
        next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BACKEND_JOB).update(CI_JOB_CLOCK, conclusion="success")
        self.refused(github, "DOCS_ONLY")
        for conclusion in ("skipped", "failure", "cancelled"):
            github = classified_github("DOCS_ONLY")
            next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.DOCS_JOB)["conclusion"] = conclusion
            self.refused(github)

    def test_full_ci_with_documentation_job_executed_or_matrix_placeholder_is_refused(self):
        github = classified_github("FULL_CI")
        next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.DOCS_JOB)["conclusion"] = "success"
        self.refused(github)
        github = classified_github("FULL_CI")
        jobs = [j for j in github.documents["jobs"]["jobs"] if j["name"] not in contract.BROWSER_JOBS]
        jobs.append({"name": contract.BROWSER_PLACEHOLDER, "status": "completed", "conclusion": "skipped", "steps": []})
        self.replace_jobs(github, jobs)
        self.refused(github)

    def test_docs_only_with_partial_matrix_is_refused(self):
        github = classified_github("DOCS_ONLY")
        self.replace_jobs(github, [j for j in github.documents["jobs"]["jobs"] if j["name"] != contract.BROWSER_JOBS[2]])
        self.refused(github)
        github = classified_github("DOCS_ONLY", placeholder=True)
        extra = copy.deepcopy(next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BROWSER_JOBS[0])) \
            if any(j["name"] == contract.BROWSER_JOBS[0] for j in github.documents["jobs"]["jobs"]) else \
            {"name": contract.BROWSER_JOBS[0], "status": "completed", "conclusion": "skipped", "steps": []}
        github.documents["jobs"]["jobs"].append(extra)
        self.refused(github)

    def test_missing_invalid_or_repeated_classification_receipt_prevents_certification(self):
        for mutate in (lambda steps: steps.clear(), lambda steps: steps.append(copy.deepcopy(steps[-1])),
                       lambda steps: steps[-1].update(name="Recibo de classificação: modo=TALVEZ candidato=" + TESTED_SHA),
                       lambda steps: steps[-1].update(name="Recibo de classificação: modo=DOCS_ONLY"),
                       lambda steps: steps[-1].update(conclusion="failure")):
            with self.subTest():
                github = classified_github("FULL_CI")
                classify = next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.CLASSIFY_JOB)
                steps = classify["steps"][1:]
                mutate(steps)
                classify["steps"] = classify["steps"][:1] + steps
                self.refused(github)

    def test_receipt_for_another_candidate_base_or_tree_is_refused(self):
        for kwargs in ({"sha": PR_HEAD}, {"base": "9" * 40}, {"tree": "8" * 40}):
            with self.subTest(kwargs=kwargs):
                github = classified_github("FULL_CI")
                classify = next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.CLASSIFY_JOB)
                other = {"sha": TESTED_SHA, "base": PR_BASE, "tree": TREE_SHA, **kwargs}
                classify["steps"][-1]["name"] = ci_classify.receipt("FULL_CI", other["sha"], other["base"], other["tree"])
                self.assertIn("recibo", " | ".join(pr_approval_problems(auto_env(), github)))

    def test_result_of_another_sha_or_pr_in_any_executed_job_is_refused(self):
        for name in contract.HEAVY_JOBS + tuple(contract.CHECKS):
            for sha, pr in ((PR_HEAD, 17), (TESTED_SHA, 18)):
                with self.subTest(job=name, sha=sha, pr=pr):
                    github = classified_github("FULL_CI")
                    job = next(j for j in github.documents["jobs"]["jobs"] if j["name"] == name)
                    job["steps"][0]["name"] = f"{CHECKOUT_PREFIX}{sha} do PR {pr}"
                    # Mensagem exata: outra checagem posterior não pode mascarar a ausência desta (ordem do set).
                    self.refused(github, "mesmo checkout" if pr == 17 else "outro PR")

    def test_executed_job_without_one_successful_verified_checkout_is_refused(self):
        for mutate in (lambda j: j.update(steps=[]), lambda j: j["steps"][0].update(conclusion="failure"),
                       lambda j: j["steps"].append(copy.deepcopy(j["steps"][0]))):
            with self.subTest():
                github = classified_github("FULL_CI")
                mutate(next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BROWSER_JOBS[2]))
                self.refused(github)

    def test_other_tree_than_the_certified_one_still_refuses_publication(self):
        for mode in ("FULL_CI", "DOCS_ONLY"):
            github = classified_github(mode)
            github.documents["final"]["tree"]["sha"] = "9" * 40
            self.assertIn("árvore integrada", " | ".join(pr_approval_problems(auto_env(), github)))

    def test_reused_job_without_a_matching_earlier_execution_is_refused(self):
        # Rerun parcial real (47708905690, tentativa 2): jobs não reexecutados vêm com run_attempt=2, mas começaram
        # antes do início da tentativa. Pela decisão do Owner (#213) o reaproveitamento é aceito só com procedência:
        # o job precisa constar, igual, numa tentativa anterior (test_ci_rerun_approval.py cobre o aceite). Aqui a
        # tentativa 1 NÃO tem esse sucesso (o job falhou nela), então o horário antigo é só evidência obsoleta.
        for mode, name in (("FULL_CI", contract.BROWSER_JOBS[0]), ("FULL_CI", contract.FRONTEND), ("DOCS_ONLY", contract.DOCS_JOB),
                           ("DOCS_ONLY", contract.BACKEND_JOB)):
            with self.subTest(mode=mode, job=name):
                github = classified_github(mode)
                github.documents["run"]["run_attempt"] = 2
                for job in github.documents["jobs"]["jobs"]:
                    job["run_attempt"] = 2
                next(j for j in github.documents["jobs"]["jobs"] if j["name"] == name).update(
                    started_at="2026-12-06T22:14:56Z", completed_at="2026-12-06T22:19:26Z")
                earlier = copy.deepcopy(github.documents["jobs"]["jobs"])
                for job in earlier:
                    job["run_attempt"] = 1
                next(j for j in earlier if j["name"] == name)["conclusion"] = "failure"
                github.documents["attempts"] = {1: {"header": {"id": 81, "run_attempt": 1, "run_started_at": "2026-12-06T22:14:54Z"},
                                                    "jobs": {"total_count": len(earlier), "jobs": earlier}}}
                self.refused(github, "execução correspondente")

    def test_reuse_in_the_first_attempt_is_refused(self):
        for mode in ("FULL_CI", "DOCS_ONLY"):
            with self.subTest(mode=mode):
                github = classified_github(mode)
                next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.BACKEND_JOB).update(
                    started_at="2026-12-06T22:14:56Z", completed_at="2026-12-06T22:19:26Z")
                self.refused(github, "tentativa 1")

    def test_job_of_another_run_or_attempt_or_without_clock_is_refused(self):
        for change in ({"run_id": 80}, {"run_attempt": 2}, {"started_at": None}, {"completed_at": "ontem"},
                       {"started_at": "2026-12-06T22:30:00Z"}):
            with self.subTest(change=change):
                github = classified_github("FULL_CI")
                github.documents["jobs"]["jobs"][3].update(change)
                self.refused(github)
        github = classified_github("FULL_CI")
        github.documents["run"]["run_started_at"] = None
        self.refused(github)

    def test_skipped_job_with_end_before_start_is_accepted_like_github_reports_it(self):
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("DOCS_ONLY")), [])
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("FULL_CI")), [])
        github = classified_github("FULL_CI")  # fim muito anterior ao início não é a folga do GitHub
        next(j for j in github.documents["jobs"]["jobs"] if j["name"] == contract.DOCS_JOB).update(
            started_at="2026-12-06T22:29:27Z", completed_at="2026-12-06T22:23:24Z")
        self.refused(github, "tentativa")

    def test_serial_results_cannot_certify_a_classified_checkout_nor_the_reverse(self):
        github = FakeGitHub()  # quatro jobs, mas o checkout testado declara o workflow classificado
        github.documents["tested_workflow"] = CLASSIFIED_WORKFLOW
        self.refused(github, "workflow do checkout")
        github = classified_github("FULL_CI")
        github.documents["tested_workflow"] = workflow_content(SERIAL_CI_WORKFLOW)
        self.refused(github, "workflow do checkout")

    def test_unreadable_or_unknown_checkout_workflow_is_refused(self):
        for document in ({"type": "dir"}, {"type": "file", "encoding": "utf-8", "content": "x"},
                         workflow_content("jobs:\n  python:\n  node:\n"), workflow_content("on: push\n"),
                         workflow_content(SERIAL_CI_WORKFLOW + "  python:\n")):
            with self.subTest(document=str(document)[:40]):
                github = classified_github("FULL_CI")
                github.documents["tested_workflow"] = document
                self.refused(github)

    def test_old_sha_results_are_not_reused_for_another_head(self):
        github = classified_github("FULL_CI")
        github.documents["run"]["head_sha"] = "5" * 40
        self.assertTrue(pr_approval_problems(auto_env(), github))

    def docs_github(self, tested_tree, final_base_tree=None):
        github = classified_github("DOCS_ONLY")
        github.documents["trees"][TREE_SHA] = tested_tree
        return github

    def test_docs_only_claim_is_reclassified_from_the_trusted_tree_diff(self):
        base = github = classified_github("DOCS_ONLY").documents["trees"][BASE_TREE]
        cases = {
            "código": {"README.md": "c3" * 20, "frontend/app.js": "d4" * 20},
            "classificador": {"README.md": "c3" * 20, "frontend/app.js": "b2" * 20, ".github/scripts/ci_classify.py": "e5" * 20},
            "workflow": {"README.md": "c3" * 20, "frontend/app.js": "b2" * 20, ".github/workflows/ci.yml": "e5" * 20},
            "arquivo desconhecido": {"README.md": "c3" * 20, "frontend/app.js": "b2" * 20, "LICENSE": "e5" * 20},
        }
        for label, files in cases.items():
            with self.subTest(label=label):
                github = self.docs_github(tree_document(**files))
                self.assertIn("não é só documental", " | ".join(pr_approval_problems(auto_env(), github)))
        self.assertEqual(pr_approval_problems(auto_env(), self.docs_github(tree_document(**{"README.md": "c3" * 20, "frontend/app.js": "b2" * 20}))), [])
        self.assertTrue(base)

    def test_docs_only_with_truncated_or_unreadable_trees_is_refused(self):
        for broken in ({"truncated": True, "tree": []}, {"tree": []}):
            github = self.docs_github(broken)
            self.assertTrue(pr_approval_problems(auto_env(), github))
        github = classified_github("DOCS_ONLY")
        del github.documents["trees"][BASE_TREE]
        self.assertTrue(pr_approval_problems(auto_env(), github))

    def test_docs_only_is_validated_again_in_the_integration_context(self):
        github = classified_github("DOCS_ONLY")
        other_base, other_tree = "7" * 40, "6" * 40
        github.documents["final"]["parents"][0]["sha"] = other_base
        original = github.__call__

        def call(path):
            if path.endswith("/git/commits/" + other_base):
                return 200, {"sha": other_base, "tree": {"sha": other_tree}, "parents": []}
            if "/git/trees/" + other_tree in path:
                return 200, tree_document(**{"README.md": "a1" * 20, "frontend/app.js": "ff" * 20})
            return original(path)
        # Primeiro pai do commit integrado com código diferente: a árvore final é a mesma, mas contra esta base o diff não é documental.
        errors = pr_approval_problems(auto_env(), call)
        self.assertIn("integrada", " | ".join(errors))

    def test_docs_only_receipt_is_refused_when_the_tested_diff_was_not_documental(self):
        # A base avançou com o mesmo código: contra a base nova o diff é só documental, mas o checkout TESTADO
        # (contra a base antiga) trazia código. Um recibo DOCS_ONLY desse checkout não pode certificar nada.
        github = classified_github("DOCS_ONLY")
        github.documents["trees"][TREE_SHA] = tree_document(**{"README.md": "c3" * 20, "frontend/app.js": "d4" * 20})
        other_base, other_tree = "7" * 40, "6" * 40
        github.documents["final"]["parents"][0]["sha"] = other_base
        original = github.__call__

        def call(path):
            if path.endswith("/git/commits/" + other_base):
                return 200, {"sha": other_base, "tree": {"sha": other_tree}, "parents": []}
            if "/git/trees/" + other_tree in path:
                return 200, tree_document(**{"README.md": "a1" * 20, "frontend/app.js": "d4" * 20})
            return original(path)
        self.assertIn("testada", " | ".join(pr_approval_problems(auto_env(), call)))

    def test_gate_reports_the_certification_mode_for_selective_cd(self):
        for mode in ("FULL_CI", "DOCS_ONLY"):
            evidence = {}
            self.assertEqual(pr_approval_problems(auto_env(), classified_github(mode), evidence), [])
            self.assertEqual(evidence, {"certification": mode})
        evidence = {}
        self.assertEqual(pr_approval_problems(auto_env(), FakeGitHub(), evidence), [])
        self.assertEqual(evidence, {"certification": "FULL_CI"}, "contrato histórico de quatro jobs executa as suítes")
        evidence = {}
        github = classified_github("DOCS_ONLY")
        github.documents["final"]["tree"]["sha"] = "9" * 40
        self.assertTrue(pr_approval_problems(auto_env(), github, evidence))
        self.assertEqual(evidence, {}, "recusa não informa modo")

    def test_full_ci_is_always_allowed_even_for_documentation_only_diffs(self):
        self.assertEqual(pr_approval_problems(auto_env(), classified_github("FULL_CI")), [])


class AggregatorTests(unittest.TestCase):
    @staticmethod
    def needs(mode, aggregator="node", sha=TESTED_SHA):
        heavy = contract.AGGREGATORS[aggregator][1]
        full = mode == "FULL_CI"
        result = {"classify": {"result": "success", "outputs": {"mode": mode, "sha": sha, "base": PR_BASE, "tree": TREE_SHA}},
                  "docs": {"result": "skipped" if full else "success"}}
        result.update({key: {"result": "success" if full else "skipped"} for key in heavy})
        return result

    def test_each_aggregator_passes_for_the_compatible_result_of_each_mode(self):
        for aggregator in contract.AGGREGATORS:
            for mode in ("FULL_CI", "DOCS_ONLY"):
                with self.subTest(aggregator=aggregator, mode=mode):
                    self.assertEqual(aggregate.problems(self.needs(mode, aggregator), aggregator, TESTED_SHA), [])

    def test_wrong_result_for_the_mode_fails(self):
        allowed = {"FULL_CI": {"classify": "success", "docs": "skipped", "heavy": "success"},
                   "DOCS_ONLY": {"classify": "success", "docs": "success", "heavy": "skipped"}}
        results = ("success", "failure", "cancelled", "skipped", "timed_out", None, "SUCCESS")
        for aggregator, (_, heavy) in contract.AGGREGATORS.items():
            for mode, ok in allowed.items():
                for key in ("classify", "docs", *heavy):
                    for result in results:
                        if result == ok["heavy" if key in heavy else key]:
                            continue
                        with self.subTest(aggregator=aggregator, mode=mode, key=key, result=result):
                            needs = self.needs(mode, aggregator)
                            needs[key]["result"] = result
                            self.assertTrue(aggregate.problems(needs, aggregator, TESTED_SHA))

    def test_missing_extra_or_invalid_classification_fails(self):
        needs = self.needs("FULL_CI")
        for key in needs:
            self.assertIn(f"ausente: {key}", " ".join(aggregate.problems({k: v for k, v in needs.items() if k != key}, "node", TESTED_SHA)))
        self.assertTrue(aggregate.problems({**needs, "extra": {"result": "success"}}, "node", TESTED_SHA))
        for mode in (None, "", "MAYBE", "docs_only"):
            bad = self.needs("DOCS_ONLY")  # resultados de DOCS_ONLY com um modo inválido não podem passar
            bad["classify"]["outputs"]["mode"] = mode
            self.assertTrue(aggregate.problems(bad, "node", TESTED_SHA), mode)
            bad = self.needs("FULL_CI")
            bad["classify"]["outputs"]["mode"] = mode
            self.assertTrue(aggregate.problems(bad, "node", TESTED_SHA), mode)
        bad = self.needs("FULL_CI")
        del bad["classify"]["outputs"]
        self.assertTrue(aggregate.problems(bad, "node", TESTED_SHA))
        self.assertTrue(aggregate.problems(self.needs("FULL_CI", sha=PR_HEAD), "node", TESTED_SHA), "classificação de outro SHA")
        self.assertTrue(aggregate.problems(None, "node"))
        self.assertTrue(aggregate.problems(needs, "inexistente"))
        self.assertTrue(aggregate.problems({key: "success" for key in needs}, "node"))

    def test_receipt_says_what_ran_and_what_did_not(self):
        full = aggregate.receipt("FULL_CI", "node")
        docs = aggregate.receipt("DOCS_ONLY", "node")
        self.assertIn("executadas e aprovadas", full)
        self.assertIn(contract.UNIT_JOB, full)
        self.assertIn("NÃO executadas", docs)
        self.assertIn("não são resultados aprovados", docs)
        self.assertNotIn("executadas e aprovadas", docs)

    def test_workflow_gives_every_required_check_an_always_aggregator_that_needs_everything(self):
        text = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
        for key, (name, heavy) in contract.AGGREGATORS.items():
            start = text.index(f"\n  {key}:\n    name: {name}\n")
            job = text[start:text.index("\n  ", start + 5 + len(key)) if False else len(text)]
            job = job[:job.index("\n\n", 10)] if "\n\n" in job[10:] else job
            self.assertIn("if: ${{ always() }}", job)
            self.assertIn("needs: [" + ", ".join(["classify", "docs", *heavy]) + "]", job)
            self.assertIn(f"AGGREGATOR: {key}", job)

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
        self.assertTrue(shards.verdict({**ok, "passed": 0}), "arquivo só com testes pulados não certifica nada")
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
