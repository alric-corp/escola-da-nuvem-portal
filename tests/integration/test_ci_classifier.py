"""Classificação DOCS_ONLY/FULL_CI pela diferença real de árvores e validação documental. Sem rede e sem AWS."""
import ast
import importlib.util
import json
import os
import posixpath
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from release_fixtures import SCRIPTS  # noqa: F401  (coloca .github/scripts no sys.path)
import ci_classify as cc

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("validate_docs", ROOT / "scripts/ci/validate_docs.py")
vd = importlib.util.module_from_spec(spec)
sys.modules["validate_docs"] = vd
spec.loader.exec_module(vd)


def blobs(**files):
    return {path.replace("__", "/"): ("100644", "blob", sha) for path, sha in files.items()}


def entries(files: dict, **special):
    """files: {caminho: conteúdo}; special: {caminho: (modo, tipo)} para exceções."""
    out = {path: ("100644", "blob", format(abs(hash(content)) % 10**12, "012d").ljust(40, "0")) for path, content in files.items()}
    for path, (mode, kind) in special.items():
        out[path] = (mode, kind, "e" * 40)
    return out


BASE = {"README.md": "a", "AGENTS.md": "a", "docs/guia.md": "a", "frontend/app.js": "a", "infra/main.tf": "a",
        ".github/workflows/ci.yml": "a", ".github/scripts/ci_classify.py": "a", "docs/imagem.png": "a"}


def change(**edits):
    files = dict(BASE)
    for path, content in edits.items():
        key = path.replace("__", "/")
        if content is None:
            files.pop(key)
        else:
            files[key] = content
    return files


class AllowlistTests(unittest.TestCase):
    def test_allowed_and_refused_paths(self):
        good = ["README.md", "AGENTS.md", "docs/a.md", "docs/sub/dir/b.md", "docs/com espaço (1).md", "docs/ação.md"]
        bad = ["readme.md", "README.MD", "docs/a.MD", "docs/a.markdown", "docs/a.md.js", "docs/.md", "docs/a.png", "docs/x.json",
               "docs", "docs/", "docs//a.md", "docs/../frontend/app.js", "docs/./a.md", "/docs/a.md", "doc/a.md", "Docs/a.md",
               "tests/README.md", "infra/README.md", "frontend/README.md", "openapi/README.md", "sub/README.md", "sub/AGENTS.md",
               "docs/a\\b.md", "docs/a\nb.md", "docs/.git/x.md", "docs/.github/x.md", "frontend/docs/a.md", "CLAUDE.md", "", None]
        for path in good:
            self.assertTrue(cc.allowed_path(path), path)
        for path in bad:
            self.assertFalse(cc.allowed_path(path), repr(path))


class ClassifyEntriesTests(unittest.TestCase):
    def classify(self, **edits):
        return cc.classify_entries(entries(BASE), entries(change(**edits)))

    def test_1_readme_only_is_docs_only(self):
        self.assertEqual(self.classify(**{"README.md": "novo"}).mode, cc.DOCS_ONLY)

    def test_2_agents_only_is_docs_only(self):
        self.assertEqual(self.classify(**{"AGENTS.md": "novo"}).mode, cc.DOCS_ONLY)

    def test_3_markdown_in_docs_is_docs_only_including_add_and_remove(self):
        self.assertEqual(self.classify(**{"docs__guia.md": "novo"}).mode, cc.DOCS_ONLY)
        self.assertEqual(self.classify(**{"docs__novo.md": "x"}).mode, cc.DOCS_ONLY)
        self.assertEqual(self.classify(**{"docs__guia.md": None}).mode, cc.DOCS_ONLY)
        result = self.classify(**{"docs__guia.md": "novo", "README.md": "novo", "AGENTS.md": "novo"})
        self.assertEqual(result.mode, cc.DOCS_ONLY)
        self.assertEqual(len(result.changed), 3)

    def test_4_markdown_plus_javascript_is_full(self):
        self.assertEqual(self.classify(**{"README.md": "n", "frontend__app.js": "n"}).mode, cc.FULL_CI)

    def test_5_markdown_plus_terraform_is_full(self):
        self.assertEqual(self.classify(**{"README.md": "n", "infra__main.tf": "n"}).mode, cc.FULL_CI)

    def test_6_workflow_change_is_full(self):
        self.assertEqual(self.classify(**{".github__workflows__ci.yml": "n"}).mode, cc.FULL_CI)
        self.assertEqual(self.classify(**{".github__workflows__ci.yml": "n", "README.md": "n"}).mode, cc.FULL_CI)

    def test_7_classifier_change_is_full(self):
        self.assertEqual(self.classify(**{".github__scripts__ci_classify.py": "n"}).mode, cc.FULL_CI)
        self.assertEqual(self.classify(**{".github__scripts__ci_classify.py": "n", "docs__guia.md": "n"}).mode, cc.FULL_CI)

    def test_8_unknown_files_are_full(self):
        for path in ("docs__novo.json", "docs__img.png", "LICENSE", "tests__README.md", "docs__x.md.sh", "docs__a.MD", "novo.txt"):
            with self.subTest(path=path):
                self.assertEqual(self.classify(**{path: "x"}).mode, cc.FULL_CI)

    def test_9_rename_of_code_to_markdown_is_full(self):
        # Sem detecção de rename: o código removido continua sendo uma alteração fora da allowlist.
        head = dict(BASE)
        head.pop("frontend/app.js")
        head["docs/app.md"] = "a"
        result = cc.classify_entries(entries(BASE), entries(head))
        self.assertEqual(result.mode, cc.FULL_CI)
        self.assertIn(("frontend/app.js", "D"), result.changed)
        self.assertIn(("docs/app.md", "A"), result.changed)

    def test_type_and_permission_changes_are_full(self):
        for special in ({"README.md": ("120000", "blob")}, {"README.md": ("100755", "blob")}, {"docs/guia.md": ("160000", "commit")},
                        {"docs/novo.md": ("120000", "blob")}):
            with self.subTest(special=special):
                head = entries(BASE, **special)
                self.assertEqual(cc.classify_entries(entries(BASE), head).mode, cc.FULL_CI)
        base_exec = entries(BASE, **{"README.md": ("100755", "blob")})
        self.assertEqual(cc.classify_entries(base_exec, entries(BASE)).mode, cc.FULL_CI, "perder o bit executável também é FULL_CI")

    def test_no_difference_or_truncated_listing_is_full(self):
        self.assertEqual(cc.classify_entries(entries(BASE), entries(BASE)).mode, cc.FULL_CI)
        self.assertEqual(cc.classify_entries(entries(BASE), entries(change(**{"README.md": "n"})), truncated=True).mode, cc.FULL_CI)

    def test_api_tree_parsing_is_fail_closed(self):
        ok = {"truncated": False, "tree": [{"path": "a.md", "mode": "100644", "type": "blob", "sha": "1" * 40},
                                           {"path": "docs", "mode": "040000", "type": "tree", "sha": "2" * 40}]}
        self.assertEqual(cc.entries_from_api(ok), ({"a.md": ("100644", "blob", "1" * 40)}, False))
        for bad in ({"tree": ok["tree"]}, {"truncated": True, "tree": ok["tree"]}, {"truncated": False}, {"truncated": False, "tree": [{"path": 1}]}, []):
            with self.subTest(bad=bad):
                self.assertTrue(cc.entries_from_api(bad)[1])


class RepoCase(unittest.TestCase):
    """Repositório Git temporário com o commit base; os testes de Git e de impacto herdam dele."""

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self._tmp.name)
        self.git("init", "-q", "-b", "main")
        for path, content in (("README.md", "a\n"), ("AGENTS.md", "a\n"), ("docs/guia.md", "a\n"), ("frontend/app.js", "a\n"),
                              (".github/scripts/ci_classify.py", "a\n")):
            self.write(path, content)
        self.commit("base")
        self.base = self.head()

    def tearDown(self):
        self._tmp.cleanup()

    def git(self, *args):
        env = {**{k: v for k, v in os.environ.items() if not k.startswith("GIT_")}, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@t",
               "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@t"}
        return subprocess.run(["git", *args], cwd=self.dir, capture_output=True, text=True, check=True, env=env).stdout.strip()

    def write(self, path, content):
        target = self.dir / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content)

    def commit(self, message):
        self.git("add", "-A")
        self.git("commit", "-q", "--allow-empty", "-m", message)

    def head(self):
        return self.git("rev-parse", "HEAD")

    def merge_candidate(self, branch_work):
        """Cria o commit de merge temporário de um PR (primeiro pai = base) como o GitHub faz."""
        self.git("checkout", "-q", "-b", "pr", self.base)
        branch_work()
        self.git("checkout", "-q", "-b", "merge", self.base)
        self.git("merge", "--no-ff", "-q", "-m", "merge", "pr")
        return self.head()


class GitRepositoryTests(RepoCase):
    """Repositório Git real: o diff vem das árvores, inclusive em PR com vários commits."""

    def mode(self, candidate):
        result, base, tree = cc.classify_commit(candidate, self.dir)
        return result.mode

    def test_docs_only_merge_commit(self):
        def work():
            self.write("README.md", "b\n")
            self.commit("doc")
        sha = self.merge_candidate(work)
        result, base, tree = cc.classify_commit(sha, self.dir)
        self.assertEqual((result.mode, base), (cc.DOCS_ONLY, self.base))
        self.assertEqual(tree, self.git("rev-parse", f"{sha}^{{tree}}"))

    def test_multi_commit_pr_is_judged_by_the_whole_tree_diff_not_the_last_commit(self):
        def work():
            self.write("frontend/app.js", "b\n")
            self.commit("código")
            self.write("README.md", "b\n")
            self.commit("só documentação por último")
        self.assertEqual(self.mode(self.merge_candidate(work)), cc.FULL_CI)

    def test_code_reverted_inside_the_pr_leaves_a_docs_only_tree_diff(self):
        def work():
            self.write("frontend/app.js", "b\n")
            self.commit("código")
            self.write("frontend/app.js", "a\n")
            self.write("README.md", "b\n")
            self.commit("reverte")
        self.assertEqual(self.mode(self.merge_candidate(work)), cc.DOCS_ONLY)

    def test_real_rename_symlink_and_exec_bit_are_full(self):
        def rename():
            self.git("mv", "frontend/app.js", "docs/app.md")
            self.commit("renomeia")
        self.assertEqual(self.mode(self.merge_candidate(rename)), cc.FULL_CI)
        self.git("checkout", "-q", "main")
        self.git("branch", "-q", "-D", "pr", "merge")

        def symlink():
            (self.dir / "README.md").unlink()
            (self.dir / "README.md").symlink_to("frontend/app.js")
            self.commit("link")
        self.assertEqual(self.mode(self.merge_candidate(symlink)), cc.FULL_CI)
        self.git("checkout", "-q", "main")
        self.git("branch", "-q", "-D", "pr", "merge")

        def executable():
            (self.dir / "docs/guia.md").chmod(0o755)
            self.commit("chmod")
        self.assertEqual(self.mode(self.merge_candidate(executable)), cc.FULL_CI)

    def test_incomplete_history_and_bad_input_are_full(self):
        self.assertEqual(self.mode(self.base), cc.FULL_CI, "commit raiz sem pai")
        self.assertEqual(self.mode("0" * 40), cc.FULL_CI)
        self.assertEqual(self.mode("não é sha"), cc.FULL_CI)
        sha = self.merge_candidate(lambda: (self.write("README.md", "b\n"), self.commit("doc")))
        shallow = self.dir / "shallow"
        subprocess.run(["git", "clone", "-q", "--depth", "1", f"file://{self.dir}", str(shallow), "--branch", "merge"], check=True,
                       capture_output=True)
        result, _, _ = cc.classify_commit(sha, shallow)
        self.assertEqual(result.mode, cc.FULL_CI, "histórico raso não permite provar o diff")

    def test_cli_prints_outputs_and_falls_back_to_full_on_error(self):
        sha = self.merge_candidate(lambda: (self.write("README.md", "b\n"), self.commit("doc")))
        done = subprocess.run([sys.executable, "-B", str(SCRIPTS / "ci_classify.py"), sha], cwd=self.dir, capture_output=True, text=True)
        self.assertIn("mode=DOCS_ONLY", done.stdout.splitlines())
        self.assertIn(f"base={self.base}", done.stdout.splitlines())
        done = subprocess.run([sys.executable, "-B", str(SCRIPTS / "ci_classify.py"), "x"], cwd=self.dir, capture_output=True, text=True)
        self.assertIn("mode=FULL_CI", done.stdout.splitlines())


class DocsValidationTests(unittest.TestCase):
    def test_pure_utf8_text_passes(self):
        self.assertEqual(vd.check_text("a.md", "# Título\n\n```sh\necho ok\n```\nação\n".encode()), [])

    def test_disguised_executables_and_binary_are_refused(self):
        for raw, fragment in ((b"#!/bin/sh\necho x\n", "shebang"), (b"ok\0binario", "NUL"), (b"\xff\xfe\x00", "NUL"),
                              (b"\xc3(", "UTF-8"), (b"x" * (vd.MAX_BYTES + 1), "maior")):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, " ".join(vd.check_text("a.md", raw)))

    def test_unclosed_code_fence_is_refused_and_closed_ones_pass(self):
        self.assertTrue(vd.check_text("a.md", b"```sh\necho\n"))
        self.assertTrue(vd.check_text("a.md", b"~~~\nx\n"))
        self.assertEqual(vd.check_text("a.md", b"````md\n```\ninterno\n```\n````\n"), [])

    def test_relative_links_ignore_external_anchor_and_code(self):
        text = "[a](https://x.y) [b](#ancora) [c](mailto:a@b) [d](outro.md#sec) [e](../README.md)\n`[x](nao.md)`\n```\n[y](nao2.md)\n```\n"
        self.assertEqual(vd.relative_links(text), ["outro.md", "../README.md"])

    def test_only_new_broken_links_refuse(self):
        tree = {"docs/a.md": 1, "README.md": 1, "docs/sub/b.md": 1}
        self.assertEqual(vd.broken_links("docs/a.md", "[ok](sub/b.md) [dir](sub) [raiz](../README.md)", tree), set())
        self.assertEqual(vd.broken_links("docs/a.md", "[x](nao-existe.md)", tree), {"nao-existe.md"})
        self.assertEqual(vd.broken_links("docs/a.md", "[fora](../../x.md)", tree), {"../../x.md"})
        self.assertEqual(vd.broken_links("docs/a.md", "[esc](%2E%2E/%2E%2E/x.md)", tree), {"../../x.md"})


# ---------------------------------------------------------------------------------------------------------------------
# F3 (#216): classificação por impacto, às escuras. Nada disto muda a saída padrão nem os nomes que o gate importa.
# ---------------------------------------------------------------------------------------------------------------------
LINE_RE = re.compile(r"^[a-z_]+=[^\s]*$")
FRONT = ("frontend-unit", "frontend-browser")
CRITICAL = {name for name, domain in cc.DOMAINS.items() if domain.jobs is None}


def tracked_tree():
    """Árvore real do checkout testado (todo arquivo rastreado), como a varredura da main exige."""
    return cc.entries_from_git("HEAD", ROOT)


TREE = tracked_tree()


def touch(*paths, add=(), remove=(), special=None):
    """Árvore candidata: cada caminho de `paths` com conteúdo novo; `add` novos; `remove` removidos."""
    head = dict(TREE)
    for path in paths:
        assert path in head, f"{path} não é rastreado na main"
        head[path] = ("100644", "blob", "f" * 40)
    for path in add:
        head[path] = ("100644", "blob", "f" * 40)
    for path in remove:
        head.pop(path)
    for path, entry in (special or {}).items():
        head[path] = entry
    return head


def impact(*paths, **kwargs):
    return cc.classify_impact(TREE, touch(*paths, **kwargs))


def first(domain, pattern=""):
    return next(path for path in sorted(TREE) if cc.domain_of(path) == domain and pattern in path)


def paths_of(domain):
    return [path for path in sorted(TREE) if cc.domain_of(path) == domain]


class ImpactDomainTests(unittest.TestCase):
    """Positivos e negativos da classificação por impacto, sobre a árvore real da main."""

    def test_docs_only_stays_docs_only_without_jobs(self):
        result = impact("README.md", "docs/README.md")
        self.assertEqual((result.mode, result.jobs), (cc.DOCS_ONLY, ()))

    def test_question_bank_selects_only_its_domain_jobs(self):
        for path in (first("questions", "practice-exams/"), first("questions", "practice-exams/localization")):
            with self.subTest(path=path):
                result = impact(path)
                self.assertEqual((result.mode, result.jobs), (cc.TARGETED_CI, ("backend-tests", *FRONT)))

    def test_flashcards_challenges_and_library_select_only_frontend_jobs(self):
        for domain in ("flashcards", "challenges", "library"):
            for path in (first(domain, "data/"), first(domain)):
                with self.subTest(domain=domain, path=path):
                    result = impact(path)
                    self.assertEqual((result.mode, result.jobs), (cc.TARGETED_CI, FRONT))

    def test_isolated_educational_change_never_selects_unrelated_suites(self):
        """Prova exaustiva: nenhum arquivo dos domínios educacionais seleciona Terraform, Bootstrap ou mutações da release."""
        unrelated = {"terraform-tests", "bootstrap-tests", "frontend-release-mutations"}
        for domain in ("questions", "flashcards", "challenges", "library"):
            files = paths_of(domain)
            self.assertTrue(files, domain)
            for path in files:
                result = impact(path)
                self.assertEqual(result.mode, cc.TARGETED_CI, path)
                self.assertFalse(unrelated & set(result.jobs), path)
                if domain != "questions":
                    self.assertNotIn("backend-tests", result.jobs, path)

    def test_a_new_educational_file_and_a_removed_one_are_targeted_too(self):
        added = impact(add=["frontend/data/aws-flashcards/novo-deck.js"])
        self.assertEqual((added.mode, added.jobs), (cc.TARGETED_CI, FRONT))
        removed = impact(remove=[first("flashcards", "data/")])
        self.assertEqual((removed.mode, removed.jobs), (cc.TARGETED_CI, FRONT))

    def test_new_file_type_inside_content_is_not_content(self):
        for path in ("frontend/data/aws-flashcards/dados.bin", "frontend/data/aws-challenges/x.wasm"):
            self.assertEqual(cc.domain_of(path), "frontend_core", path)
        self.assertEqual(impact(add=["frontend/data/aws-flashcards/dados.bin"]).jobs,
                         ("backend-tests", *FRONT, "frontend-release-mutations"))

    def test_shared_frontend_selects_frontend_and_release_jobs_only(self):
        result = impact("frontend/ui.js")
        self.assertEqual((result.mode, result.jobs), (cc.TARGETED_CI, ("backend-tests", *FRONT, "frontend-release-mutations")))
        self.assertEqual(impact("tests/practice.mjs").jobs, FRONT)

    def test_backend_selects_backend_and_the_lambda_package_job(self):
        self.assertEqual(impact("backend/grades.py").jobs, ("backend-tests", "terraform-tests"))

    def test_terraform_selects_the_terraform_job_and_the_package_test_of_the_backend_job(self):
        """test_lambda_package.py (backend-tests e terraform-tests) copia infra/terraform e lê api.tf e learning.tf."""
        self.assertEqual(impact("infra/terraform/monitoring.tf").jobs, ("backend-tests", "terraform-tests"))
        self.assertEqual(impact("infra/terraform-learning/variables.tf").jobs, ("backend-tests", "terraform-tests"))

    def test_critical_domains_are_full_ci(self):
        cases = {
            "auth": ["backend/identity.py", "backend/auth_trigger.py", "backend/derived_access.py", "frontend/auth.js",
                     "infra/terraform/auth.tf", "frontend/handlers/access.js", "tests/auth-refresh.mjs"],
            "ci_cd": [".github/workflows/ci.yml", ".github/scripts/ci_approval.py", ".github/actions/setup-deploy-python/action.yml",
                      "scripts/ci/aggregate_check.py", "tests/contracts/release_mutations.py", "infra/cicd-bootstrap/main.tf"],
            "dependencies": ["package.json", "package-lock.json", "requirements-dev.txt", ".github/requirements-deploy.txt"],
            "classifier": [".github/scripts/ci_classify.py", "tests/integration/test_ci_classifier.py"],
            "api_contract": ["openapi/portal.yaml", "scripts/bundle_openapi.mjs"],
        }
        for domain, paths in cases.items():
            for path in paths:
                with self.subTest(path=path):
                    self.assertIn(path, TREE)
                    result = impact(path)
                    self.assertEqual((result.mode, result.jobs), (cc.FULL_CI, ()), path)
                    self.assertEqual(cc.domain_of(path), domain, path)

    def test_the_classifier_change_is_full_even_next_to_documents(self):
        self.assertEqual(impact(".github/scripts/ci_classify.py", "README.md").mode, cc.FULL_CI)

    def test_mixed_domains_give_the_union(self):
        result = impact(first("flashcards", "data/"), "infra/terraform/monitoring.tf")
        self.assertEqual((result.mode, result.jobs), (cc.TARGETED_CI, ("backend-tests", *FRONT, "terraform-tests")))
        result = impact(first("questions", "practice-exams/"), "backend/grades.py", "frontend/ui.js")
        self.assertEqual(result.jobs, ("backend-tests", *FRONT, "frontend-release-mutations", "terraform-tests"))

    def test_documents_next_to_content_add_no_jobs(self):
        self.assertEqual(impact(first("library", "data/"), "docs/README.md").jobs, FRONT)

    def test_critical_next_to_content_is_full(self):
        self.assertEqual(impact(first("flashcards", "data/"), "package.json").mode, cc.FULL_CI)

    def test_unknown_files_and_new_top_level_directories_are_full(self):
        for path in ("novo_topo/arquivo.py", "scripts/build-flashcards.mjs", "docs/evidence/qualquer.png", "tests/live_accounts.py",
                     "frontend/../etc/passwd", "frontend/a b\n.js", "Makefile"):
            with self.subTest(path=path):
                result = impact(add=[path])
                self.assertEqual((result.mode, result.jobs), (cc.FULL_CI, ()), path)

    def test_special_entries_and_empty_or_truncated_input_are_full(self):
        path = first("flashcards", "data/")
        for special in (("120000", "blob"), ("100755", "blob"), ("160000", "commit")):
            with self.subTest(special=special):
                self.assertEqual(impact(special={path: (*special, "e" * 40)}).mode, cc.FULL_CI)
        self.assertEqual(cc.classify_impact(TREE, dict(TREE)).mode, cc.FULL_CI)
        self.assertEqual(cc.classify_impact(TREE, touch(path), truncated=True).mode, cc.FULL_CI)

    def test_dependencies_ripple_to_dependents_without_widening_the_jobs(self):
        self.assertTrue({"flashcards", "challenges", "frontend_core", "frontend_tests"} <= cc.impacted_domains({"library"}))
        self.assertNotIn("backend", cc.impacted_domains({"questions"}))
        # O dependente recebe só o jobs de ondulação: o frontend compartilhado não puxa as mutações da release por causa de conteúdo.
        self.assertNotIn("frontend-release-mutations", impact(first("library", "data/")).jobs)

    def test_domain_table_is_consistent(self):
        for name, domain in cc.DOMAINS.items():
            self.assertTrue(set(domain.depends_on) <= set(cc.DOMAINS), name)
            self.assertTrue(set(domain.jobs or ()) <= set(cc.ALL_JOBS), name)
            self.assertTrue(set(domain.ripple or ()) <= set(cc.ALL_JOBS), name)
            self.assertEqual(domain.jobs is None, domain.ripple is None, name)
            if domain.jobs is None:
                self.assertEqual(domain.depends_on, (), name)
        self.assertTrue({domain for _, domain in cc.RULES} <= set(cc.DOMAINS))
        self.assertEqual(CRITICAL, {"classifier", "ci_cd", "dependencies", "auth", "api_contract"})
        self.assertNotIn("bootstrap-tests", {job for d in cc.DOMAINS.values() for job in (d.jobs or ())})


IMPORT_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\.{1,2}/[^'"]+)['"]""")
PY_IMPORT_RE = re.compile(r"^\s*(?:from|import)\s+([A-Za-z_]\w*)", re.M)


def import_edges():
    """(arquivo, alvo) de todo import relativo em frontend/ e tests/ (JS) e entre módulos de backend/ (Python)."""
    edges = []
    for path in TREE:
        if path.endswith((".js", ".mjs")) and path.startswith(("frontend/", "tests/")):
            text = (ROOT / path).read_text(encoding="utf-8")
            for target in IMPORT_RE.findall(text):
                edges.append((path, posixpath.normpath(posixpath.join(posixpath.dirname(path), target.split("?")[0]))))
        elif path.startswith("backend/") and path.endswith(".py"):
            for module in PY_IMPORT_RE.findall((ROOT / path).read_text(encoding="utf-8")):
                if f"backend/{module}.py" in TREE:
                    edges.append((path, f"backend/{module}.py"))
    return edges


def undeclared(edges):
    """Imports que cruzam domínio sem declaração. Origem ou alvo em domínio crítico é ignorado: mudar qualquer um já dá FULL_CI."""
    found = []
    for source, target in edges:
        a, b = cc.domain_of(source), cc.domain_of(target)
        if a != b and a in cc.DOMAINS and b in cc.DOMAINS and cc.DOMAINS[a].jobs is not None and cc.DOMAINS[b].jobs is not None \
                and b not in cc.DOMAINS[a].depends_on:
            found.append(f"{source} ({a}) importa {target} ({b}) sem declarar a dependência")
    return found


def uncommented(text):
    """Remove linhas de comentário (// # * /*) e docstrings de uma linha: citar um caminho não é lê-lo."""
    kept = []
    for line in text.splitlines():
        stripped = line.lstrip()
        if stripped.startswith(("//", "#", "*", "/*")) or (stripped.startswith(('"""', "'''")) and stripped.endswith(('"""', "'''"))):
            continue
        kept.append(line)
    return "\n".join(kept)


def jobs_by_ci_yml():
    """Chave de job -> texto do bloco dele em ci.yml: quais testes e scripts cada job executa."""
    text = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
    blocks = re.split(r"\n  (?=[a-z][\w-]*:\n    name:)", text)
    return {block.split(":", 1)[0].strip(): block for block in blocks if block.split(":", 1)[0].strip() in cc.ALL_JOBS}


def test_jobs(test_files):
    """Job(s) que executam cada arquivo de teste: listas de npm test, blocos do ci.yml, descoberta por diretório e,
    para módulos auxiliares, a união dos jobs de quem os importa."""
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    unit = set(re.findall(r"tests/[\w./-]+\.mjs", package["scripts"]["test"]))
    browser = set(re.findall(r"tests/[\w./-]+\.mjs", package["scripts"]["test:browser"]))
    blocks = jobs_by_ci_yml()
    jobs = {}
    for path in test_files:
        found = set()
        if path in unit:
            found.add("frontend-unit")
        if path in browser:
            found.add("frontend-browser")
        if path.startswith("backend/test_") or (path.startswith("tests/integration/test_") and path.endswith(".py")):
            found.add("backend-tests")
        found.update(key for key, block in blocks.items() if path in block)
        jobs[path] = found
    texts = {path: uncommented((ROOT / path).read_text(encoding="utf-8", errors="replace")) for path in test_files}
    for _ in range(3):  # auxiliares herdam os jobs de quem os importa (fecho curto, sem ciclos longos)
        for path in test_files:
            if jobs[path]:
                continue
            name = posixpath.basename(path)
            suffix = "/".join(path.split("/")[-2:])
            for other in test_files:
                if other == path or not jobs[other]:
                    continue
                if name.endswith((".mjs", ".js")):
                    near = posixpath.dirname(other) == posixpath.dirname(path) and "./" + name in texts[other]
                    hit = near or ("/" + suffix) in texts[other] or ('"' + suffix) in texts[other]
                else:  # módulo Python importado pelo nome
                    hit = re.search(r"\b(?:from|import)\s+" + re.escape(name.rsplit(".", 1)[0]) + r"\b", texts[other])
                if hit:
                    jobs[path] = jobs[path] | jobs[other]
    return jobs, texts


def reads_of(text, tracked):
    """Arquivos rastreados que o texto do teste cita fora de comentários: caminho completo, ou nome citado mais a pasta."""
    names = [posixpath.basename(path) for path in tracked]
    found = set()
    for path in tracked:
        name = posixpath.basename(path)
        if path in text:
            found.add(path)
        elif len(name) >= 6 and names.count(name) == 1 and re.search(r"[\"'`]" + re.escape(name) + r"[\"'`]", text) \
                and posixpath.basename(posixpath.dirname(path)) in text:  # nome ambíguo (variables.tf, main.tf...) não prova leitura
            found.add(path)
    return found


# Leituras que não são dependência de dado: o teste só usa o arquivo como exemplo executável. Cada uma com o porquê.
EXEMPT_READS = {
    ("tests/integration/release_fixtures.py", "README.md"): "README.md só dá nome a uma entrada de árvore sintética; nada é lido",
    ("tests/integration/test_ci_parallel_contract.py", "README.md"): "README.md só dá nome a entradas de árvores sintéticas",
    ("tests/integration/test_ci_parallel_contract.py", "tests/notice.mjs"):
        "run_file() executa notice.mjs só como arquivo de exemplo; se ele quebrar, o frontend-unit já roda (frontend_tests)",
}


# Arquivos que implementam autenticação e autorização (regra da #213: FULL_CI). Fonte da lista: leitura do código em #217/P2.
AUTHORIZATION_FILES = (
    "backend/portal.py",  # can_teach/admin: 403 por turma, aprovação e revogação de instrutor
    "backend/learning.py",  # account(): token_use, sub e escopo portal/access (401/403)
    "backend/learning_prescriptions.py",  # admin_claim: cognito:groups
    "backend/automatic_reminders.py",  # ManualAuthorization: escopo, estado e validade da autorização manual
    "infra/terraform/api.tf",  # authorizer JWT, escopos por rota, políticas IAM da API e permissão da Lambda
    "infra/terraform/automatic-reminders.tf", "infra/terraform/canvas-sync.tf", "infra/terraform/reminders.tf",
    "infra/terraform/manual-recovery.tf",  # políticas IAM e permissões de invocação
    "infra/terraform/storage.tf", "infra/terraform/cdn.tf",  # políticas de bucket
    "infra/terraform-learning/learning.tf", "infra/terraform-learning/portal.tf",  # authorizer/escopo e IAM do aprendizado
    "frontend/api.js",  # transporte autenticado: contexto de sessão, 401 e renovação (pendência da OP 4, #217/7834378534)
    "frontend/app.js",  # shell: sujeito autenticado x sincronização, troca de conta entre abas, callback e expiração (P2, #217/7868908906)
    "frontend/handlers/study-journey.js",  # guarda de identidade da Jornada: sessionSubject() e stillCurrent (P2, #217/7874020901)
)
# Marcadores que, num arquivo de código de produção, indicam que ele aplica acesso. A varredura abaixo falha se algum
# arquivo com marcador ficar fora do domínio crítico (arquivo novo ou movido não escapa do FULL_CI por omissão do mapa).
AUTHORIZATION_MARKERS = re.compile(
    r'resource "aws_(?:iam_role_policy|iam_policy|lambda_permission|s3_bucket_policy|apigatewayv2_authorizer|cognito_\w+)"'
    r'|authorization_scopes|cognito:groups|"insufficient_scope"|requestContext.{0,40}authorizer')


class AuthorizationIsFullCiTests(unittest.TestCase):
    """P2 do parecer HOLD da OP 4 no #247: nenhuma alteração isolada em código de autenticação/autorização é parcial."""

    def test_each_authorization_file_alone_is_full_ci_in_the_auth_domain(self):
        for path in AUTHORIZATION_FILES:
            with self.subTest(path=path):
                self.assertIn(path, TREE)
                self.assertEqual(cc.domain_of(path), "auth")
                result = impact(path)
                self.assertEqual((result.mode, result.jobs), (cc.FULL_CI, ()))

    def test_authorization_next_to_content_or_docs_is_full(self):
        for path in AUTHORIZATION_FILES:
            with self.subTest(path=path):
                self.assertEqual(impact(path, first("flashcards", "data/"), "README.md").mode, cc.FULL_CI)

    def test_deleting_or_changing_the_type_of_an_authorization_file_is_full(self):
        self.assertEqual(impact(remove=["backend/learning.py"]).mode, cc.FULL_CI)
        for special in (("120000", "blob"), ("100755", "blob")):
            self.assertEqual(impact(special={"infra/terraform/api.tf": (*special, "e" * 40)}).mode, cc.FULL_CI)

    def test_fail_closed_when_the_candidate_cannot_be_classified(self):
        result, base, _tree = cc.classify_commit("0" * 40, ROOT)
        self.assertEqual((result.mode, base), (cc.FULL_CI, ""))
        self.assertEqual(cc.impact_commit("not-a-sha", ROOT).mode, cc.FULL_CI)
        self.assertEqual(cc.classify_impact(TREE, touch("backend/portal.py"), truncated=True).mode, cc.FULL_CI)

    def test_no_production_file_that_enforces_access_is_left_outside_the_critical_domain(self):
        scanned, outside = 0, []
        for path in sorted(TREE):
            if not (path.endswith((".tf", ".py")) and path.startswith(("backend/", "infra/terraform"))):
                continue
            if "/tests/" in path or posixpath.basename(path).startswith("test_"):
                continue
            scanned += 1
            if AUTHORIZATION_MARKERS.search((ROOT / path).read_text(encoding="utf-8")) and cc.domain_of(path) not in CRITICAL:
                outside.append(path)
        self.assertGreater(scanned, 30)
        self.assertEqual(outside, [], "arquivo que aplica acesso fora de um domínio crítico: adicione ao mapa (auth)")

    def test_content_and_common_backend_stay_partial_next_to_the_authenticated_transport(self):
        """Controle da OP 4: o fechamento de frontend/api.js não pode puxar conteúdo nem backend comum para FULL_CI."""
        self.assertEqual(impact("frontend/ui.js").mode, cc.TARGETED_CI)
        self.assertEqual(impact("backend/grades.py").jobs, ("backend-tests", "terraform-tests"))
        self.assertEqual(impact(first("flashcards", "data/")).jobs, FRONT)
        self.assertEqual(impact("README.md").mode, cc.DOCS_ONLY)
        self.assertEqual(impact("frontend/api.js", "README.md").mode, cc.FULL_CI)

    def test_every_frontend_module_that_uses_the_session_api_is_critical(self):
        """Quem chama as funções de sessão de auth.js (auth.js e api.js hoje; app.js não chama, mas é crítico por outro motivo) tem de ser crítico; arquivo novo acusa."""
        calls = re.compile(r"\b(?:validSession|discardSession|clearSession)\(")
        outside = [p for p in sorted(TREE) if p.startswith("frontend/") and p.endswith(".js")
                   and calls.search((ROOT / p).read_text(encoding="utf-8")) and cc.domain_of(p) not in CRITICAL]
        self.assertEqual(outside, [])

    def test_the_shell_is_full_ci_alone_and_mixed_while_the_ui_stays_partial(self):
        """P2 da OP 4 (#217/7868908906): frontend/app.js liga identidade e sincronização; frontend/ui.js segue como controle parcial."""
        self.assertEqual(cc.domain_of("frontend/app.js"), "auth")
        self.assertEqual(cc.domain_of("frontend/ui.js"), "frontend_core")
        for combo in ((), ("README.md",), ("docs/README.md", "README.md"), (first("flashcards", "data/"),),
                      (first("questions", "practice-exams/"),), ("frontend/ui.js",), ("frontend/ui.js", "README.md", first("library", "data/")),
                      ("backend/grades.py", "frontend/ui.js")):
            with self.subTest(combo=combo):
                self.assertEqual(impact("frontend/app.js", *combo).mode, cc.FULL_CI)
                self.assertEqual(impact("frontend/app.js", *combo).jobs, ())
        self.assertEqual(impact(remove=["frontend/app.js"]).mode, cc.FULL_CI)
        self.assertEqual(impact(special={"frontend/app.js": ("120000", "blob", "e" * 40)}).mode, cc.FULL_CI)
        self.assertEqual(impact("frontend/ui.js").mode, cc.TARGETED_CI)
        self.assertEqual(impact("frontend/ui.js", "README.md").mode, cc.TARGETED_CI)

    def test_the_journey_handler_is_full_ci_alone_and_mixed_while_the_ui_stays_partial(self):
        """P2 da OP 4 (#217/7874020901): o handler da Jornada compara sujeito e dono do contexto; ui.js segue parcial."""
        handler = "frontend/handlers/study-journey.js"
        self.assertEqual(cc.domain_of(handler), "auth")
        for combo in ((), ("README.md",), ("docs/README.md", "README.md"), (first("flashcards", "data/"),),
                      (first("questions", "practice-exams/"),), ("frontend/ui.js",), ("frontend/ui.js", "README.md", first("library", "data/")),
                      ("backend/grades.py", "frontend/ui.js"), ("frontend/app.js",)):
            with self.subTest(combo=combo):
                self.assertEqual(impact(handler, *combo).mode, cc.FULL_CI)
                self.assertEqual(impact(handler, *combo).jobs, ())
        self.assertEqual(impact(remove=[handler]).mode, cc.FULL_CI)
        self.assertEqual(impact("README.md", remove=[handler]).mode, cc.FULL_CI)
        self.assertEqual(impact(special={handler: ("120000", "blob", "e" * 40)}).mode, cc.FULL_CI)
        self.assertEqual(impact("README.md", special={handler: ("120000", "blob", "e" * 40)}).mode, cc.FULL_CI)
        self.assertEqual(impact("frontend/ui.js").mode, cc.TARGETED_CI)
        self.assertEqual(impact("frontend/ui.js", "README.md").mode, cc.TARGETED_CI)

    def test_every_frontend_module_that_reads_the_session_subject_is_critical(self):
        """Varredura ampliada (OP 4, #217/7874020901): sessionSubject() e sameSession() também identificam o sujeito."""
        calls = re.compile(r"\b(?:sessionSubject|sameSession|validSession|discardSession|clearSession)\(")
        outside = [p for p in sorted(TREE) if p.startswith("frontend/") and p.endswith(".js")
                   and calls.search((ROOT / p).read_text(encoding="utf-8")) and cc.domain_of(p) not in CRITICAL]
        self.assertEqual(outside, [])

    def test_the_sweep_detects_a_file_outside_the_map(self):
        self.assertTrue(AUTHORIZATION_MARKERS.search('resource "aws_iam_role_policy" "x" {}'))
        self.assertTrue(AUTHORIZATION_MARKERS.search('if "portal/access" not in s: raise E("insufficient_scope")'))
        self.assertFalse(AUTHORIZATION_MARKERS.search("def total(a, b):\n    return a + b\n"))


class DataReadsTests(unittest.TestCase):
    """Teste que lê arquivo de outro domínio como dado (readFileSync, read_text, extração de rotas, Terraform, OpenAPI) sem
    importar: o mapa de importações não vê isso. Quando o arquivo lido muda, o job do teste precisa estar no impacto."""

    def test_the_op7_false_negative_is_a_permanent_negative_case(self):
        """Mudar rota em backend/portal.py ou learning.py quebrava tests/openapi.mjs (frontend-unit), mas o impacto o dispensava."""
        for path in ("backend/portal.py", "backend/learning.py", "infra/terraform/api.tf"):
            with self.subTest(path=path):
                result = impact(path)
                # Desde o P2 do #247 estes arquivos são código de autorização: FULL_CI roda todos os jobs, frontend-unit incluso.
                self.assertEqual((result.mode, result.jobs), (cc.FULL_CI, ()))
        self.assertNotIn("frontend-unit", impact("backend/grades.py").jobs, "o escopo da leitura é só o que o teste lê")

    def test_a_document_read_by_a_test_is_never_docs_only(self):
        """OP7 P3: docs/flashcards-clf-c02.md está no padrão docs/**/*.md, mas tests/flashcards-editorial-v2.mjs (npm test) o lê."""
        path = "docs/flashcards-clf-c02.md"
        self.assertIn(path, TREE)
        self.assertIn(path, cc.TEST_READ_DOCS)
        self.assertFalse(cc.allowed_path(path))
        self.assertEqual(cc.classify_entries(TREE, touch(path)).mode, cc.FULL_CI, "o mode= de hoje exige a validação do teste")
        result = impact(path)
        self.assertEqual((result.mode, result.jobs), (cc.TARGETED_CI, FRONT))
        self.assertIn("frontend-unit", result.jobs)
        # Outros documentos continuam DOCS_ONLY; só os lidos por teste saem da allowlist.
        for other in ("docs/README.md", "README.md", "AGENTS.md", "docs/arquitetura.md"):
            self.assertEqual(impact(other).mode, cc.DOCS_ONLY, other)
        self.assertEqual(impact(path, "README.md").mode, cc.TARGETED_CI)

    def test_every_test_that_reads_a_file_runs_when_that_file_changes(self):
        test_files = [p for p in sorted(TREE) if p.endswith((".py", ".mjs", ".js")) and (p.startswith("tests/") or p.startswith("backend/test_"))
                      and cc.domain_of(p) != "classifier"]  # o guarda do mapa lê a árvore inteira; ver HANDOFF (F4)
        jobs, texts = test_jobs(test_files)
        tracked = [p for p in sorted(TREE) if not p.startswith("docs/") or cc.allowed_path(p)]
        self.assertGreater(sum(1 for found in jobs.values() if found), 150, "a varredura precisa achar o job de quase todo teste")
        misses = []
        checked = 0
        for test in test_files:
            if not jobs[test]:
                continue
            for read in sorted(reads_of(texts[test], tracked) - {test}):
                if (test, read) in EXEMPT_READS:
                    continue
                checked += 1
                legacy = cc.classify_entries(TREE, touch(read))
                self.assertNotEqual(legacy.mode, cc.DOCS_ONLY, f"{test} lê {read}: o mode= de hoje não pode ser DOCS_ONLY")
                result = impact(read)
                self.assertNotEqual(result.mode, cc.DOCS_ONLY, f"{test} lê {read}: o --impact não pode ser DOCS_ONLY")
                if result.mode == cc.TARGETED_CI and not jobs[test] <= set(result.jobs):
                    misses.append(f"{test} {sorted(jobs[test])} lê {read} ({cc.domain_of(read)}), impacto {list(result.jobs)}")
        self.assertGreater(checked, 300, "a varredura precisa enxergar as leituras")
        self.assertEqual(misses, [])

    def test_the_scan_catches_a_missing_read_declaration(self):
        """Sem a entrada de READS o varredor acusaria o caso do OP7: prova de que ele detecta a classe."""
        text = uncommented((ROOT / "tests/openapi.mjs").read_text(encoding="utf-8"))
        self.assertIn("backend/portal.py", reads_of(text, sorted(TREE)))
        self.assertNotIn("backend/portal.py", reads_of(uncommented("// backend/portal.py::_report\n"), sorted(TREE)))
        original = cc.READS
        try:
            cc.READS = ()
            result = impact("backend/portal.py")
        finally:
            cc.READS = original
        self.assertNotIn("frontend-unit", result.jobs)


class ImportBoundaryTests(unittest.TestCase):
    def test_real_imports_never_cross_a_domain_without_declaration(self):
        edges = import_edges()
        self.assertGreater(len(edges), 500, "a varredura de imports precisa enxergar o código")
        self.assertEqual(undeclared(edges), [])

    def test_the_boundary_check_fails_on_an_undeclared_import(self):
        fake = [(first("flashcards", "data/"), first("questions", "practice-exams/")),
                ("backend/grades.py", first("library", "data/"))]
        self.assertEqual(len(undeclared(fake)), 2)
        declared = [(first("flashcards", "data/"), first("library", "data/"))]
        self.assertEqual(undeclared(declared), [])


class TreeSweepTests(unittest.TestCase):
    def test_every_tracked_file_has_one_domain_or_falls_in_full_ci(self):
        unknown = []
        for path in TREE:
            domain = cc.domain_of(path)
            self.assertIn(domain, {*cc.DOMAINS, cc.UNKNOWN}, path)
            if domain == cc.UNKNOWN:
                unknown.append(path)
        self.assertGreater(len(unknown), 0)
        for path in unknown:
            self.assertEqual(impact(path).mode, cc.FULL_CI, path)

    def test_every_tracked_file_alone_classifies_without_error_and_critical_means_full(self):
        for path in TREE:
            result = impact(path)
            self.assertIn(result.mode, (cc.DOCS_ONLY, cc.TARGETED_CI, cc.FULL_CI), path)
            if cc.domain_of(path) in CRITICAL or cc.domain_of(path) == cc.UNKNOWN:
                self.assertEqual(result.mode, cc.FULL_CI, path)
            if result.mode == cc.TARGETED_CI:
                self.assertTrue(result.jobs and set(result.jobs) <= set(cc.ALL_JOBS), path)
            else:
                self.assertEqual(result.jobs, (), path)

    def test_top_level_entries_are_mapped_or_known_unmapped(self):
        """Um diretório de topo novo sem regra cai em FULL_CI (coberto acima); esta lista só torna a mudança visível."""
        tops = {path.split("/")[0] for path in TREE}
        mapped = {path.split("/")[0] for path in TREE if cc.domain_of(path) != cc.UNKNOWN}
        self.assertTrue({"backend", "frontend", "infra", "tests", ".github", "docs", "scripts", "openapi"} <= mapped)
        self.assertEqual(sorted(tops - mapped), [])


class ImpactCliTests(RepoCase):
    """Executa uma cópia ISOLADA do arquivo, como o CI (git show HEAD^1:... > $RUNNER_TEMP/...), em repositório real."""

    def run_cli(self, sha, *flags, script=None):
        return subprocess.run([sys.executable, "-B", str(script or self.isolated), *flags, sha], cwd=self.dir,
                              capture_output=True, text=True)

    def setUp(self):
        super().setUp()
        self.solo = tempfile.TemporaryDirectory()
        self.isolated = Path(self.solo.name) / "ci_classify_base.py"
        self.isolated.write_bytes((SCRIPTS / "ci_classify.py").read_bytes())
        self.assertEqual(os.listdir(self.solo.name), ["ci_classify_base.py"], "nada ao lado da cópia isolada")

    def tearDown(self):
        self.solo.cleanup()
        super().tearDown()

    def candidate(self, *edits):
        def work():
            for path, content in edits:
                self.write(path, content)
            self.commit("pr")
        return self.merge_candidate(work)

    def test_isolated_copy_classifies_with_the_impact_flag(self):
        sha = self.candidate(("frontend/data/aws-flashcards/novo.js", "export default [];\n"))
        done = self.run_cli(sha, "--impact")
        self.assertEqual(done.returncode, 0, done.stderr)
        lines = done.stdout.splitlines()
        self.assertEqual([line for line in lines if line.startswith("impact=")], ["impact=TARGETED_CI"])
        self.assertEqual([line for line in lines if line.startswith("jobs=")], ["jobs=frontend-unit,frontend-browser"])
        self.assertIn("mode=FULL_CI", lines)
        self.assertNotIn("Traceback", done.stderr)

    def test_the_script_imports_only_the_standard_library(self):
        tree = ast.parse((SCRIPTS / "ci_classify.py").read_text(encoding="utf-8"))
        modules = {alias.name.split(".")[0] for node in ast.walk(tree) if isinstance(node, ast.Import) for alias in node.names}
        modules |= {node.module.split(".")[0] for node in ast.walk(tree) if isinstance(node, ast.ImportFrom)}
        self.assertTrue(all(node.level == 0 for node in ast.walk(tree) if isinstance(node, ast.ImportFrom)))
        self.assertEqual(sorted(modules - set(sys.stdlib_module_names)), [])

    def test_default_output_is_unchanged_and_the_flag_only_appends_lines(self):
        cases = {
            "docs": [("README.md", "novo\n")],
            "targeted": [("frontend/data/aws-flashcards/novo.js", "x\n")],
            "full": [("frontend/app.js", "novo\n")],
            "critical": [(".github/scripts/ci_classify.py", "novo\n")],
        }
        for name, edits in cases.items():
            with self.subTest(name=name):
                sha = self.candidate(*edits)
                self.git("checkout", "-q", "main")
                self.git("branch", "-q", "-D", "pr", "merge")
                default = self.run_cli(sha)
                with_flag = self.run_cli(sha, "--impact")
                self.assertEqual(default.returncode, 0)
                lines = default.stdout.splitlines()
                self.assertEqual([line.split("=")[0] for line in lines], ["mode", "base", "tree", "changed"])
                self.assertTrue(all(LINE_RE.match(line) for line in lines))
                self.assertNotIn("impact", default.stdout)
                extra = [line for line in with_flag.stdout.splitlines() if line.startswith(("impact=", "jobs="))]
                self.assertEqual([line for line in with_flag.stdout.splitlines() if line not in extra], lines)
                self.assertEqual(sum(line.startswith("mode=") for line in with_flag.stdout.splitlines()), 1)
                self.assertTrue(all(LINE_RE.match(line) for line in with_flag.stdout.splitlines()))
                legacy_notices = [line for line in default.stderr.splitlines()]
                self.assertEqual([line for line in with_flag.stderr.splitlines() if line in legacy_notices], legacy_notices)

    def test_default_output_matches_the_legacy_format_byte_for_byte(self):
        sha = self.candidate(("docs/guia.md", "novo\n"))
        result, base, tree = cc.classify_commit(sha, self.dir)
        expected = f"mode={result.mode}\nbase={base}\ntree={tree}\nchanged={len(result.changed)}\n"
        done = self.run_cli(sha)
        self.assertEqual(done.stdout, expected)
        self.assertEqual(done.stderr, "::notice::M docs/guia.md\n")
        self.assertEqual(self.run_cli(sha, "--impact").stdout, expected + "impact=DOCS_ONLY\n")

    def test_bad_input_with_the_flag_is_full_and_never_a_second_mode_line(self):
        done = self.run_cli("x", "--impact")
        self.assertEqual(done.returncode, 0)
        lines = done.stdout.splitlines()
        self.assertEqual(sum(line.startswith("mode=") for line in lines), 1)
        self.assertIn("mode=FULL_CI", lines)
        self.assertIn("impact=FULL_CI", lines)
        self.assertFalse(any(line.startswith("jobs=") for line in lines))
        self.assertEqual(self.run_cli("--impact", script=self.isolated).returncode, 2)

    def test_flag_position_does_not_matter(self):
        sha = self.candidate(("backend/grades.py", "x = 1\n"))
        done = subprocess.run([sys.executable, "-B", str(self.isolated), sha, "--impact"], cwd=self.dir, capture_output=True, text=True)
        self.assertIn("impact=TARGETED_CI", done.stdout.splitlines())
        self.assertIn("jobs=backend-tests,terraform-tests", done.stdout.splitlines())


class GateImportContractTests(unittest.TestCase):
    """O gate (ci_approval.py) importa ci_classify da main e usa estes nomes: continuam iguais."""

    def run_py(self, code):
        env = {key: value for key, value in os.environ.items() if key != "PYTHONPATH"}
        return subprocess.run([sys.executable, "-B", "-c", code], capture_output=True, text=True, env=env, cwd=tempfile.gettempdir())

    def test_module_imports_as_the_gate_does_and_keeps_its_names(self):
        done = self.run_py(
            f"import sys; sys.path.insert(0, {str(SCRIPTS)!r}); import ci_approval; c = ci_approval.ci_classify;"
            "assert (c.DOCS_ONLY, c.FULL_CI) == ('DOCS_ONLY', 'FULL_CI');"
            "assert all(callable(getattr(c, n)) for n in ('classify_entries', 'entries_from_api', 'receipt', 'classify_commit'));"
            "print(c.receipt('DOCS_ONLY', 'a' * 40, 'b' * 40, 'c' * 40))")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(done.stdout.strip(), f"Recibo de classificação: modo=DOCS_ONLY candidato={'a' * 40} base={'b' * 40} arvore={'c' * 40}")

    def test_receipt_contract_is_unchanged(self):
        for mode in (cc.DOCS_ONLY, cc.FULL_CI):
            self.assertTrue(cc.RECEIPT_RE.fullmatch(cc.receipt(mode, "a" * 40, "b" * 40, "c" * 40)), mode)
        self.assertEqual(cc.RECEIPT_RE.fullmatch(cc.receipt(cc.FULL_CI, "a" * 40, "", "")).groups(), ("FULL_CI", "a" * 40, "", ""))
        self.assertIsNone(cc.RECEIPT_RE.fullmatch(cc.receipt(cc.TARGETED_CI, "a" * 40, "b" * 40, "c" * 40)),
                          "o recibo do gate só aceita DOCS_ONLY e FULL_CI até a F5")
        self.assertEqual((cc.DOCS_ONLY, cc.FULL_CI), ("DOCS_ONLY", "FULL_CI"))


if __name__ == "__main__":
    unittest.main()
