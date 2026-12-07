"""Classificação DOCS_ONLY/FULL_CI pela diferença real de árvores e validação documental. Sem rede e sem AWS."""
import importlib.util
import os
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


class GitRepositoryTests(unittest.TestCase):
    """Repositório Git real: o diff vem das árvores, inclusive em PR com vários commits."""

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


if __name__ == "__main__":
    unittest.main()
