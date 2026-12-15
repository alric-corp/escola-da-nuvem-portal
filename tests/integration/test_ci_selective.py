"""F4 (#217): CI seletivo. Os modos da F3 ligados aos jobs, aos agregadores e ao gate.

Sem rede e sem AWS. Cobre a tabela modo -> jobs (só em ci_frontend_contract.py), o agregador, o gate que recalcula os jobs
exigidos pela árvore e o passo `classify` do ci.yml executado de verdade num repositório Git temporário.
"""
import contextlib
import io
import json
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from release_fixtures import BASE_TREE, PR_BASE, TESTED_SHA, TREE_SHA, auto_env, tree_document  # isto ajusta o sys.path
import ci_classify
import ci_frontend_contract as contract
from ci_approval import pr_approval_problems
import test_ci_parallel_contract as parallel

aggregate, classified_github, classified_jobs = parallel.aggregate, parallel.classified_github, parallel.classified_jobs

ROOT = Path(__file__).resolve().parents[2]
FRONT = ("frontend-unit", "frontend-browser")
FLASH = "frontend/data/aws-flashcards/cards.js"
CI_YML = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")


class ContractTableTests(unittest.TestCase):
    def test_table_rows(self):
        self.assertEqual(contract.required_jobs("FULL_CI"), frozenset(contract.HEAVY_KEYS))
        self.assertEqual(contract.required_jobs("DOCS_ONLY"), frozenset())
        self.assertEqual(contract.required_jobs("TARGETED_CI", FRONT), frozenset(FRONT))
        self.assertTrue(contract.docs_runs("DOCS_ONLY"))
        self.assertFalse(contract.docs_runs("TARGETED_CI") or contract.docs_runs("FULL_CI"))

    def test_incoherent_combinations_raise(self):
        for mode, selected in (("TARGETED_CI", ()), ("TARGETED_CI", ("nope",)), ("TARGETED_CI", ("frontend-unit",) * 2),
                               ("FULL_CI", FRONT), ("DOCS_ONLY", FRONT), ("OUTRO", ())):
            with self.subTest(mode=mode, selected=selected), self.assertRaises(ValueError):
                contract.required_jobs(mode, selected)

    def test_parse_jobs(self):
        self.assertEqual(contract.parse_jobs(""), ())
        self.assertEqual(contract.parse_jobs("frontend-unit,backend-tests"), ("frontend-unit", "backend-tests"))
        for bad in ("nope", "frontend-unit,frontend-unit", "frontend-unit,"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                contract.parse_jobs(bad)

    def test_classifier_job_ids_are_the_contract_keys(self):
        self.assertEqual(set(ci_classify.ALL_JOBS), set(contract.HEAVY_KEYS))
        self.assertEqual(ci_classify.TARGETED_CI, contract.TARGETED_CI)
        self.assertEqual(set(contract.MODES), {ci_classify.FULL_CI, ci_classify.DOCS_ONLY, ci_classify.TARGETED_CI})

    def test_receipt_regex_accepts_jobs_only_as_a_suffix(self):
        base = f"Recibo de classificação: modo=TARGETED_CI candidato={'a' * 40} base={'b' * 40} arvore={'c' * 40}"
        self.assertEqual(contract.RECEIPT_RE.fullmatch(base + " jobs=frontend-unit,frontend-browser")[5], "frontend-unit,frontend-browser")
        self.assertIsNone(contract.RECEIPT_RE.fullmatch(base)[5])
        self.assertIsNone(contract.RECEIPT_RE.fullmatch(base + " jobs=A"))
        self.assertIsNone(contract.RECEIPT_RE.fullmatch(base.replace("TARGETED_CI", "OUTRO")))


class TargetedAggregatorTests(unittest.TestCase):
    @staticmethod
    def needs(selected, aggregator="node", sha=TESTED_SHA):
        heavy = contract.AGGREGATORS[aggregator][1]
        result = {"classify": {"result": "success", "outputs": {"mode": "TARGETED_CI", "jobs": ",".join(selected), "sha": sha,
                                                                  "base": PR_BASE, "tree": TREE_SHA}},
                  "docs": {"result": "skipped"}}
        result.update({key: {"result": "success" if key in selected else "skipped"} for key in heavy})
        return result

    def test_every_aggregator_passes_for_any_selection_and_reports_in_all_modes(self):
        for aggregator in contract.AGGREGATORS:
            for selected in (FRONT, ("backend-tests", "terraform-tests"), ("frontend-unit",), tuple(contract.HEAVY_KEYS)):
                with self.subTest(aggregator=aggregator, selected=selected):
                    self.assertEqual(aggregate.problems(self.needs(selected, aggregator), aggregator, TESTED_SHA), [])

    def test_selected_job_not_success_or_unselected_job_executed_is_refused(self):
        for result in ("skipped", "failure", "cancelled", None):
            needs = self.needs(FRONT)
            needs["frontend-browser"] = {"result": result}
            self.assertTrue(aggregate.problems(needs, "node", TESTED_SHA), result)
        needs = self.needs(("frontend-unit",))
        needs["frontend-browser"] = {"result": "success"}
        self.assertTrue(aggregate.problems(needs, "node", TESTED_SHA))

    def test_jobs_must_be_valid_and_only_for_targeted(self):
        for jobs in ("nope", "", "frontend-unit,frontend-unit"):
            needs = self.needs(FRONT)
            needs["classify"]["outputs"]["jobs"] = jobs
            self.assertTrue(aggregate.problems(needs, "node", TESTED_SHA), jobs)
        for mode in ("FULL_CI", "DOCS_ONLY"):
            needs = parallel.AggregatorTests.needs(mode)
            needs["classify"]["outputs"]["jobs"] = "frontend-unit"
            self.assertTrue(aggregate.problems(needs, "node", TESTED_SHA), mode)

    def test_receipt_lists_what_ran_and_what_did_not(self):
        text = aggregate.receipt("TARGETED_CI", "node", ("frontend-unit",))
        self.assertIn("aprovadas: Frontend: unitários e mutações de interface", text)
        self.assertIn("NÃO executadas", text)
        self.assertIn(contract.BROWSER_JOBS[0], text.split("NÃO executadas")[1])
        self.assertIn("nenhuma neste check", aggregate.receipt("TARGETED_CI", "python", ("frontend-unit",)))


def base_files():
    """Arquivos da árvore base do fixture ({caminho: sha}), sem repetir caminhos documentais neste teste."""
    return {item["path"]: item["sha"] for item in classified_github("FULL_CI").documents["trees"][BASE_TREE]["tree"]}


def targeted_github(selected, files, ran=None):
    """Tentativa TARGETED_CI: o recibo lista `selected`; a árvore testada acrescenta `files` à base; `ran` = jobs com success."""
    ran = tuple(selected) if ran is None else ran
    github = classified_github("FULL_CI")
    jobs = classified_jobs("FULL_CI")
    for job in jobs:
        for step in job["steps"]:
            if step["name"].startswith("Recibo de classificação"):
                step["name"] = re.sub(r"modo=FULL_CI", "modo=TARGETED_CI", step["name"]) + " jobs=" + ",".join(selected)
    names_ran = {name for key in ran for name in contract.HEAVY_KEYS[key]}
    for job in jobs:
        if job["name"] in contract.HEAVY_JOBS:
            job["conclusion"] = "success" if job["name"] in names_ran else "skipped"
            if job["conclusion"] == "skipped":
                job["steps"] = []
                job.update(started_at="2026-12-06T22:23:24Z", completed_at="2026-12-06T22:23:23Z")
    github.documents["jobs"] = {"total_count": len(jobs), "jobs": jobs}
    github.documents["trees"][TREE_SHA] = tree_document(**{**base_files(), **{f: "c3" * 20 for f in files}})
    return github


class TargetedGateTests(unittest.TestCase):
    def problems(self, github):
        return " | ".join(pr_approval_problems(auto_env(), github))

    def test_content_change_with_its_domain_jobs_is_approved_and_certifies_publication(self):
        evidence = {}
        github = targeted_github(FRONT, [FLASH])
        self.assertEqual(pr_approval_problems(auto_env(), github, evidence), [])
        self.assertEqual(evidence["certification"], "FULL_CI")

    def test_partial_receipt_missing_a_job_the_tree_requires_is_refused(self):
        for label, selected, files in (
            ("job pesado fora do domínio", ("frontend-unit",), [FLASH]),
            ("recibo vazio de browser", ("frontend-browser",), [FLASH]),
            ("arquivo em dois domínios", FRONT, [FLASH, "backend/portal.py"]),
            ("leitura cruzada (rotas lidas pelo openapi)", ("backend-tests", "terraform-tests"), ["backend/portal.py"]),
        ):
            with self.subTest(label=label):
                self.assertIn("não cobre", self.problems(targeted_github(selected, files)))

    def test_critical_or_unknown_files_never_pass_as_targeted(self):
        for path in (".github/workflows/ci.yml", ".github/scripts/ci_classify.py", "package.json", "frontend/auth.js",
                     "openapi/api.yaml", "arquivo-desconhecido.bin"):
            with self.subTest(path=path):
                self.assertIn("não cobre", self.problems(targeted_github(FRONT, [FLASH, path])))

    def test_selected_job_that_did_not_succeed_or_extra_executed_job_is_refused(self):
        self.assertTrue(self.problems(targeted_github(FRONT, [FLASH], ran=("frontend-unit",))))
        self.assertTrue(self.problems(targeted_github(("frontend-unit",), [FLASH], ran=FRONT)))

    def test_invalid_receipts_are_refused(self):
        for jobs in ("nope", "frontend-unit,frontend-unit", ""):
            github = targeted_github(FRONT, [FLASH])
            for job in github.documents["jobs"]["jobs"]:
                for step in job["steps"]:
                    if step["name"].startswith("Recibo de classificação"):
                        step["name"] = step["name"].split(" jobs=")[0] + (f" jobs={jobs}" if jobs else "")
            with self.subTest(jobs=jobs):
                self.assertTrue(self.problems(github))
        github = classified_github("FULL_CI")  # jobs= em FULL_CI
        for job in github.documents["jobs"]["jobs"]:
            for step in job["steps"]:
                if step["name"].startswith("Recibo de classificação"):
                    step["name"] += " jobs=frontend-unit"
        self.assertTrue(self.problems(github))

    def test_integration_context_is_recomputed_against_the_integrated_base(self):
        github = targeted_github(FRONT, [FLASH])
        other_base, other_tree = "7" * 40, "6" * 40
        github.documents["final"]["parents"][0]["sha"] = other_base
        original = github.__call__

        def call(path):
            if path.endswith("/git/commits/" + other_base):
                return 200, {"sha": other_base, "tree": {"sha": other_tree}, "parents": []}
            if "/git/trees/" + other_tree in path:  # contra esta base, o diff também toca o backend
                return 200, tree_document(**{**base_files(), "backend/portal.py": "d4" * 20})
            return original(path)
        self.assertIn("integrada", " | ".join(pr_approval_problems(auto_env(), call)))

    def test_tested_context_is_recomputed_even_when_the_integrated_base_would_cover(self):
        # Contra a base TESTADA o diff toca o backend; contra a base da integração só o conteúdo. O recibo só do frontend
        # cobre a integração, mas não o que foi de fato testado: recusa pela árvore testada.
        github = targeted_github(FRONT, [FLASH, "backend/portal.py"])
        other_base, other_tree = "7" * 40, "6" * 40
        github.documents["final"]["parents"][0]["sha"] = other_base
        original = github.__call__

        def call(path):
            if path.endswith("/git/commits/" + other_base):
                return 200, {"sha": other_base, "tree": {"sha": other_tree}, "parents": []}
            if "/git/trees/" + other_tree in path:
                return 200, tree_document(**{**base_files(), "backend/portal.py": "c3" * 20})
            return original(path)
        self.assertIn("testada", " | ".join(pr_approval_problems(auto_env(), call)))

    def test_truncated_tree_is_refused(self):
        github = targeted_github(FRONT, [FLASH])
        github.documents["trees"][TREE_SHA] = {"truncated": True, "tree": []}
        self.assertTrue(self.problems(github))


class BrowserShardsInTargetedTests(unittest.TestCase):
    """Lacuna apontada na revisão do #247: `browser_shards.check()` precisa rodar no agregador sempre que o job do navegador é exigido."""

    def run_main(self, needs, check):
        env = {"AGGREGATOR": "node", "NEEDS": json.dumps(needs), "GITHUB_SHA": TESTED_SHA}
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.dict(os.environ, env), mock.patch.object(parallel.shards, "check", check) as patched, \
                contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = aggregate.main()
        return code, patched.call_count, err.getvalue()

    def test_distribution_error_refuses_targeted_with_browser_job(self):
        code, calls, err = self.run_main(TargetedAggregatorTests.needs(FRONT), mock.Mock(return_value=["shard fora do manifesto"]))
        self.assertEqual((code, calls), (1, 1))
        self.assertIn("shard fora do manifesto", err)

    def test_targeted_without_browser_job_does_not_need_the_distribution_check(self):
        code, calls, _ = self.run_main(TargetedAggregatorTests.needs(("frontend-unit",)), mock.Mock(return_value=["x"]))
        self.assertEqual((code, calls), (0, 0))

    def test_full_ci_and_clean_targeted_still_check_and_pass(self):
        for needs in (parallel.AggregatorTests.needs("FULL_CI"), TargetedAggregatorTests.needs(FRONT)):
            code, calls, _ = self.run_main(needs, mock.Mock(return_value=[]))
            self.assertEqual((code, calls), (0, 1))


class ScheduledRegressionStaysFullTests(unittest.TestCase):
    """Invariante: a regressão agendada (#221) roda todas as suítes e não depende da classificação nem dos modos seletivos."""

    def test_scheduled_workflow_ignores_the_selective_modes(self):
        text = (ROOT / ".github/workflows/regressao-integral.yml").read_text(encoding="utf-8")
        for forbidden in ("TARGETED_CI", "classify", "--impact", "outputs.jobs", "ci_classify", "continue-on-error: true"):
            self.assertNotIn(forbidden, text, forbidden)
        for key in contract.HEAVY_KEYS:
            block = re.search(rf"(?m)^  {re.escape(key)}:\n(?:(?!^  \S).*\n)*", text)
            self.assertIsNotNone(block, f"a regressão agendada perdeu a suíte {key}")
            self.assertNotIn("needs:", block[0], key)
            self.assertNotRegex(block[0], r"(?m)^    if: (?!\$\{\{ !inputs\.simular_dominio \}\}$)", key)


class ClassifyStepTests(unittest.TestCase):
    """O passo `classify` do ci.yml, executado de verdade contra um repositório Git temporário."""

    @staticmethod
    def script():
        block = CI_YML.split("        run: |\n          base_script=", 1)[1].split('      - name: "Recibo de classificação', 1)[0]
        return "base_script=" + "\n".join(line[10:] if line.startswith(" " * 10) else line for line in block.split("\n"))

    def run_step(self, changes, base_files=None, classifier=None):
        with tempfile.TemporaryDirectory() as tmp:
            repo, git = Path(tmp) / "r", ["git", "-c", "user.name=t", "-c", "user.email=t@t", "-C", str(Path(tmp) / "r")]
            subprocess.run(["git", "init", "-q", str(repo)], check=True)
            files = {".github/scripts/ci_classify.py": classifier if classifier is not None else
                     (ROOT / ".github/scripts/ci_classify.py").read_text(encoding="utf-8"),
                     "docs/base.md": "x", "frontend/app.js": "x", **(base_files or {})}
            for path, text in files.items():
                (repo / path).parent.mkdir(parents=True, exist_ok=True)
                (repo / path).write_text(text, encoding="utf-8")
            subprocess.run(git + ["add", "-A"], check=True)
            subprocess.run(git + ["commit", "-q", "-m", "base"], check=True)
            for path, text in changes.items():
                (repo / path).parent.mkdir(parents=True, exist_ok=True)
                (repo / path).write_text(text, encoding="utf-8")
            subprocess.run(git + ["add", "-A"], check=True)
            subprocess.run(git + ["commit", "-q", "-m", "change"], check=True)
            sha = subprocess.run(git + ["rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
            output = Path(tmp) / "out"
            output.write_text("")
            env = {**os.environ, "GITHUB_SHA": sha, "RUNNER_TEMP": tmp, "GITHUB_OUTPUT": str(output)}
            done = subprocess.run(["bash", "-eo", "pipefail", "-c", self.script()], cwd=repo, env=env, capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)
            lines = output.read_text().splitlines()
            self.assertEqual(sum(line.startswith("mode=") for line in lines), 1, lines)
            return dict(line.split("=", 1) for line in lines)

    def test_neighbouring_inputs(self):
        flash = {FLASH: "export default [];"}
        cases = {
            "só conteúdo": (flash, "TARGETED_CI", "frontend-unit,frontend-browser"),
            "só docs": ({"docs/guia.md": "x"}, "DOCS_ONLY", ""),
            "só testes de navegador": ({"tests/aws-flashcards-x.mjs": "x"}, "TARGETED_CI", "frontend-unit,frontend-browser"),
            "workflow": ({".github/workflows/ci.yml": "x"}, "FULL_CI", ""),
            "package.json": ({"package.json": "{}"}, "FULL_CI", ""),
            "arquivo desconhecido": ({"LICENSE": "x"}, "FULL_CI", ""),
            "conteúdo e workflow (dois domínios)": ({**flash, ".github/workflows/ci.yml": "x"}, "FULL_CI", ""),
            "conteúdo e backend (dois domínios)": ({**flash, "backend/portal.py": "x"}, "TARGETED_CI",
                                                    "backend-tests,frontend-unit,frontend-browser,terraform-tests"),
            "docs e conteúdo": ({**flash, "docs/guia.md": "x"}, "TARGETED_CI", "frontend-unit,frontend-browser"),
        }
        for label, (changes, mode, jobs) in cases.items():
            with self.subTest(label=label):
                out = self.run_step(changes)
                self.assertEqual((out["mode"], out["jobs"]), (mode, jobs), out)
                self.assertRegex(out["base"], r"[0-9a-f]{40}")

    def test_old_or_incoherent_classifier_falls_back_to_full_ci(self):
        old = (ROOT / ".github/scripts/ci_classify.py").read_text(encoding="utf-8").replace('"--impact"', '"--nada"')
        out = self.run_step({FLASH: "x"}, classifier="import sys\nprint('mode=FULL_CI')\n")
        self.assertEqual((out["mode"], out["jobs"]), ("FULL_CI", ""))
        for fake in ("mode=FULL_CI\nbase={b}\ntree={b}\nchanged=1\nimpact=DOCS_ONLY\n",
                     "mode=DOCS_ONLY\nbase={b}\ntree={b}\nchanged=1\nimpact=TARGETED_CI\njobs=frontend-unit\n",
                     "mode=FULL_CI\nbase={b}\ntree={b}\nchanged=1\nimpact=TARGETED_CI\n",
                     "mode=FULL_CI\nbase={b}\ntree={b}\nchanged=1\nimpact=FULL_CI\njobs=backend-tests\n",
                     "mode=FULL_CI\nbase={b}\ntree={b}\nchanged=1\nimpact=OUTRO\n",
                     "mode=FULL_CI\nbase={b}\ntree={b}\nchanged=1\nimpact=FULL_CI\nimpact=FULL_CI\n"):
            with self.subTest(fake=fake):
                program = "print(" + repr(fake.format(b="a" * 40)) + ", end='')\n"
                out = self.run_step({FLASH: "x"}, classifier=program)
                self.assertEqual((out["mode"], out["jobs"]), ("FULL_CI", ""))
        self.assertTrue(old)

    def test_a_pr_cannot_classify_itself_with_its_own_classifier(self):
        # O classificador alterado pelo PR não é o executado: o da base vale e a mudança do classificador é FULL_CI.
        out = self.run_step({".github/scripts/ci_classify.py": "print('mode=DOCS_ONLY')\n"})
        self.assertEqual(out["mode"], "FULL_CI")


class WorkflowWiringTests(unittest.TestCase):
    def test_every_heavy_job_has_the_selective_condition_and_aggregators_stay_always(self):
        for key in contract.HEAVY_KEYS:
            block = re.search(rf"(?m)^  {re.escape(key)}:\n(?:(?!^  \S).*\n)*", CI_YML)[0]
            self.assertIn(f"contains(format(',{{0}},', needs.classify.outputs.jobs), ',{key},')", block, key)
            self.assertIn("needs.classify.outputs.mode == 'FULL_CI'", block, key)
        self.assertEqual(CI_YML.count("if: ${{ always() }}"), 4)
        # O recibo (nome do passo) carrega a seleção só quando existe, para o gate recalcular e comparar.
        self.assertIn("format(' jobs={0}', steps.classify.outputs.jobs)", CI_YML)

    def test_no_new_job_and_the_mode_table_lives_only_in_the_contract(self):
        ids = re.findall(r"(?m)^  ([a-z][a-z0-9_-]*):\s*(?:#.*)?$", CI_YML.split("\njobs:\n", 1)[1])
        self.assertEqual(set(ids), {"classify", "docs", *contract.HEAVY_KEYS, *contract.AGGREGATORS})
        for path in ("scripts/ci/aggregate_check.py", ".github/scripts/ci_approval.py"):
            text = (ROOT / path).read_text(encoding="utf-8")
            self.assertNotIn("MODE_JOBS", text)
            self.assertIn("required_jobs", text)


if __name__ == "__main__":
    unittest.main()
