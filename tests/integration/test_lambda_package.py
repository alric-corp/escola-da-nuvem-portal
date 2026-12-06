"""Pacotes das Lambdas: o ZIP real do provider archive só contém o runtime e nunca testes ou resíduos locais.

Fica aqui, e não em backend/, para não entrar no pacote. A parte estática roda em qualquer lugar; a parte com o
provider real exige terraform (EQ_REQUIRE_TERRAFORM=1 transforma a ausência em falha, como no CI).
"""
import ast
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests" / "contracts"))
from package_guard import forbidden_entries  # noqa: E402

BACKEND = ROOT / "backend"
HANDLERS = {"portal", "auth_trigger", "automatic_reminders", "canvas_sync", "delivery"}
API_TF = (ROOT / "infra" / "terraform" / "api.tf").read_text()
LEARNING_TF = (ROOT / "infra" / "terraform-learning" / "learning.tf").read_text()


def allowlist(text, name):
    block = re.search(name + r"\s*=\s*toset\(\[(.*?)\]\)", text, re.S).group(1)
    return set(re.findall(r'"([^"]+)"', block))


def local_imports(module):
    tree = ast.parse((BACKEND / (module + ".py")).read_text())
    names = set()
    for node in ast.walk(tree):  # inclui imports tardios dentro de funções
        if isinstance(node, ast.Import):
            names.update(a.name.split(".")[0] for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
            names.add(node.module.split(".")[0])
    return {n for n in names if (BACKEND / (n + ".py")).is_file()}


def closure(roots):
    seen, todo = set(), list(roots)
    while todo:
        module = todo.pop()
        if module not in seen:
            seen.add(module)
            todo.extend(local_imports(module))
    return seen


class AllowlistTests(unittest.TestCase):
    def test_identity_allowlist_covers_runtime_closure_and_nothing_else(self):
        listed = allowlist(API_TF, "identity_package_files")
        self.assertEqual({m + ".py" for m in closure(HANDLERS)}, listed)

    def test_identity_allowlist_has_no_tests_or_learning_modules(self):
        listed = allowlist(API_TF, "identity_package_files")
        self.assertEqual([], forbidden_entries(listed))
        self.assertFalse([f for f in listed if f.startswith("learning")])
        for f in listed:
            self.assertTrue((BACKEND / f).is_file(), f)

    def test_learning_allowlist_is_isolated_from_academic_modules(self):
        listed = allowlist(LEARNING_TF, "learning_package_files")
        self.assertEqual([], forbidden_entries(listed))
        self.assertEqual({m + ".py" for m in closure({"learning"})} | {"learning_exam_catalog.json"}, listed)

    def test_every_backend_module_is_classified(self):
        classified = allowlist(API_TF, "identity_package_files") | allowlist(LEARNING_TF, "learning_package_files")
        extra = {p.name for p in BACKEND.iterdir() if p.is_file() and not p.name.startswith("test_")} - classified
        self.assertEqual(set(), extra, "Módulo novo em backend/: inclua-o na allowlist de um pacote ou mova-o.")

    def test_guard_rejects_known_bad_entries(self):
        bad = ["test_x.py", "tests/a.py", "__pycache__/a.cpython-313.pyc", ".pytest_cache/v/cache/lastfailed",
               ".env", ".env.local", "x/credentials", "alunos.csv", "terraform.tfstate", "a.tfvars", "node_modules/a.js"]
        self.assertEqual(sorted(bad), forbidden_entries(bad + ["portal.py", "learning_exam_catalog.json"]))


@unittest.skipUnless(shutil.which("terraform") or os.environ.get("EQ_REQUIRE_TERRAFORM"), "terraform ausente")
class RealArchiveTests(unittest.TestCase):
    """Constrói o ZIP com o provider archive real, em cópia descartável, com lixo sintético no source dir."""

    JUNK = {
        "test_zz_synthetic.py": "x = 1\n", "tests/test_inner.py": "x = 1\n", "__pycache__/portal.cpython-313.pyc": "x",
        ".pytest_cache/v/cache/lastfailed": "{}", ".env": "SECRET=1\n", "credentials": "x", "alunos.csv": "a,b\n",
        "notes.tmp": "x", "portal-config.json": "{}", "terraform.tfvars": "a=1\n", "learning_zz_new.py": "x = 1\n",
    }

    @classmethod
    def setUpClass(cls):
        if not shutil.which("terraform"):
            raise AssertionError("EQ_REQUIRE_TERRAFORM=1 mas terraform não está no PATH")
        source = ROOT / "infra" / "terraform"
        providers = source / ".terraform" / "providers"
        cls.tmp = tempfile.TemporaryDirectory(prefix="eq-pkg-")
        project = pathlib.Path(cls.tmp.name)
        module = project / "infra" / "terraform"
        (module / "tests").mkdir(parents=True)
        for path in source.iterdir():
            if path.is_file() and (path.suffix in (".tf", ".json", ".tftpl") or path.name == ".terraform.lock.hcl") \
                    and not path.name.endswith(".tfvars.json"):
                shutil.copyfile(path, module / path.name)
        shutil.copytree(BACKEND, project / "backend", ignore=shutil.ignore_patterns("__pycache__", ".pytest_cache"))
        shutil.copytree(ROOT / "openapi", project / "openapi")
        (project / "frontend").symlink_to(ROOT / "frontend", target_is_directory=True)
        for name, content in cls.JUNK.items():
            target = project / "backend" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content)
        header = (source / "tests" / "routes.tftest.hcl").read_text().split('\nrun "', 1)[0]
        header = header.replace('mock_provider "archive" {}\n', "")  # provider archive REAL
        (module / "tests" / "pkg.tftest.hcl").write_text(header + '\nrun "package" {\n  command = plan\n}\n')
        env = {k: v for k, v in os.environ.items() if not k.startswith(("AWS_", "TF_VAR_", "TF_CLI_ARGS"))}
        env.update(AWS_EC2_METADATA_DISABLED="true", TF_IN_AUTOMATION="true", TF_INPUT="false")
        if providers.is_dir():
            (module / ".terraform").mkdir()
            (module / ".terraform" / "providers").symlink_to(providers.resolve(), target_is_directory=True)
        else:
            subprocess.run(["terraform", "-chdir=" + str(module), "init", "-backend=false", "-no-color"],
                           env=env, check=True, capture_output=True, timeout=300)
        result = subprocess.run(["terraform", "-chdir=" + str(module), "test", "-no-color"], env=env, text=True,
                                capture_output=True, timeout=300)
        assert result.returncode == 0, result.stdout + result.stderr
        cls.names = zipfile.ZipFile(module / ".build" / "identity.zip").namelist()

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_synthetic_junk_never_enters_the_zip(self):
        self.assertEqual([], forbidden_entries(self.names))
        for name in self.JUNK:
            self.assertNotIn(name, self.names)
        self.assertFalse([n for n in self.names if n.startswith("learning") or "/" in n])

    def test_runtime_modules_remain_in_the_zip(self):
        self.assertEqual(sorted(allowlist(API_TF, "identity_package_files")), sorted(self.names))
        for module in closure(HANDLERS):
            self.assertIn(module + ".py", self.names)


if __name__ == "__main__":
    unittest.main()
