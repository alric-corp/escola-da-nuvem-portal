"""Selective CD: NO_DEPLOY só com conteúdo publicável idêntico ao da release ativa. Sem AWS e sem rede."""
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

from release_fixtures import REPO, SHA, load_script
import frontend_release as fr
from publication_need import EQUIVALENCE_KEYS, NO_DEPLOY, PUBLISH, REFUSED, decide
from test_frontend_release_head import AUTOMATIC, Run, load_workflow
from release_fixtures import FakeGitHub

ORIGIN = "https://portal.example.test"
ACTIVE_SHA = "a1" * 20
API = {"routes": ["GET /me"], "openapi_sha256": "0" * 64}


ASSETS = {}


def manifest(source_sha, app=b"console.log(1)", config=b'{"apiUrl": "https://api.example.test"}', builder="b" * 64):
    assets = {"index.html": b"<html><head></head><body></body></html>", "app.js": app, "config.json": config, "logo.png": b"png"}
    ASSETS[source_sha] = assets
    core = fr.manifest_core("modern", source_sha, assets, builder, API)
    rid, digest = fr.release_id_for(core)
    return dict(core, release_id=rid, content_digest=digest, pointer={"sha256": "c" * 64, "md5": "d" * 32, "size": 1})


class Public:
    """Domínio público simulado: raiz com o ponteiro da release ativa e o manifesto dela."""

    def __init__(self, active, root_status=200, manifest_status=200, raw=None, damaged=()):
        self.active, self.root_status, self.manifest_status, self.raw, self.urls = active, root_status, manifest_status, raw, []
        self.damaged = set(damaged)

    def __call__(self, url):
        self.urls.append(url)
        if url == f"{ORIGIN}/":
            body = f'<html><head><meta name="portal-release" content="{self.active["release_id"]}" /></head></html>'.encode()
            return self.root_status, {}, body
        if url == f"{ORIGIN}/releases/{self.active['release_id']}/manifest.json":
            return self.manifest_status, {}, self.raw if self.raw is not None else json.dumps(self.active).encode()
        prefix = f"{ORIGIN}/releases/{self.active['release_id']}/"
        assets = ASSETS[self.active["source_sha"]]
        if url.startswith(prefix) and url[len(prefix):] in assets:
            name = url[len(prefix):]
            body = b"corrompido" if name in self.damaged else assets[name]
            return 200, {"content-type": fr.MIME[name[name.rindex("."):]]}, body
        if url == f"{ORIGIN}/logo.png":
            return 200, {}, b"png"
        return 404, {}, b""


def compare(status="ahead", http=200):
    paths = []

    def get(path):
        paths.append(path)
        return (http, {"status": status}) if path == f"/repos/{REPO}/compare/{ACTIVE_SHA}...{SHA}" else (404, None)
    get.paths = paths
    return get


def env(**overrides):
    base = {"GITHUB_EVENT_NAME": "push", "OPERATION": "deploy", "GITHUB_SHA": SHA, "GITHUB_REPOSITORY": REPO, "PUBLIC_ORIGIN": ORIGIN,
            "CERTIFICATION": "DOCS_ONLY"}
    base.update(overrides)
    return {k: v for k, v in base.items() if v is not None}


class DecisionTests(unittest.TestCase):
    def test_13_docs_only_commit_over_an_equivalent_active_release_is_no_deploy(self):
        active, built = manifest(ACTIVE_SHA), manifest(SHA)
        self.assertNotEqual(active["release_id"], built["release_id"], "o SHA de origem muda o id, não o conteúdo")
        for certification in ("DOCS_ONLY", "FULL_CI"):
            with self.subTest(certification=certification):
                decision, reasons = decide(env(CERTIFICATION=certification), built, Public(active), compare())
                self.assertEqual(decision, NO_DEPLOY, reasons)
        self.assertEqual(decide(env(), built, Public(active), compare("identical"))[0], NO_DEPLOY)

    def test_12_docs_commit_after_a_refused_functional_deploy_never_publishes_the_uncertified_change(self):
        # A release ativa é anterior à alteração funcional cujo deploy foi recusado; o build atual já a contém.
        active = manifest(ACTIVE_SHA, app=b"console.log('antes')")
        built = manifest(SHA, app=b"console.log('alteracao funcional pendente')")
        decision, reasons = decide(env(CERTIFICATION="DOCS_ONLY"), built, Public(active), compare())
        self.assertEqual(decision, REFUSED, "certificação só documental não leva código novo à produção")
        self.assertIn("files", " ".join(reasons))
        self.assertIn("FULL_CI", " ".join(reasons), "a recusa diz como recuperar")
        # A recuperação não fica oculta: um commit com FULL_CI (que testa a árvore inteira) publica a pendência.
        self.assertEqual(decide(env(CERTIFICATION="FULL_CI"), built, Public(active), compare())[0], PUBLISH)

    def test_damaged_served_bytes_republish_the_same_certified_content(self):
        active, built = manifest(ACTIVE_SHA), manifest(SHA)
        for certification in ("DOCS_ONLY", "FULL_CI"):
            with self.subTest(certification=certification):
                decision, reasons = decide(env(CERTIFICATION=certification), built, Public(active, damaged={"app.js"}), compare())
                self.assertEqual(decision, PUBLISH, reasons)
                self.assertIn("bytes servidos", " ".join(reasons))

    def test_missing_or_invalid_certification_refuses_the_automatic_deploy(self):
        active, built = manifest(ACTIVE_SHA), manifest(SHA)
        for certification in (None, "", "LEGACY", "docs_only"):
            with self.subTest(certification=certification):
                self.assertEqual(decide(env(CERTIFICATION=certification), built, Public(active), compare())[0], REFUSED)

    def test_every_publishable_input_difference_publishes_only_with_full_ci(self):
        variants = {"files": dict(app=b"outro"), "config": dict(config=b'{"apiUrl": "https://outra.example.test"}'),
                    "builder_sha256": dict(builder="e" * 64)}
        for key, change in variants.items():
            for certification, expected in (("FULL_CI", PUBLISH), ("DOCS_ONLY", REFUSED)):
                with self.subTest(key=key, certification=certification):
                    decision, reasons = decide(env(CERTIFICATION=certification), manifest(SHA, **change), Public(manifest(ACTIVE_SHA)), compare())
                    self.assertEqual(decision, expected)
                    self.assertIn(key, " ".join(reasons))
        self.assertEqual(set(EQUIVALENCE_KEYS) | {"source_sha"}, {"schema", "mode", "source_sha", "builder_sha256", "files", "config",
                                                                   "document_relative", "api"}, "o núcleo inteiro do manifesto")

    def test_manual_operations_always_publish(self):
        active, built = manifest(ACTIVE_SHA), manifest(SHA)
        for overrides in ({"GITHUB_EVENT_NAME": "workflow_dispatch"}, {"OPERATION": "publish"}, {"OPERATION": "prepare"}):
            with self.subTest(overrides=overrides):
                public = Public(active)
                self.assertEqual(decide(env(**overrides), built, public, compare())[0], PUBLISH)
                self.assertEqual(public.urls, [], "sem leitura pública fora do deploy automático")

    def test_unreadable_or_untrusted_active_release_publishes(self):
        active, built = manifest(ACTIVE_SHA), manifest(SHA)
        tampered = dict(active, files=[])
        legacy = {"release_id": "x"}
        cases = {
            "raiz HTTP 503": (Public(active, root_status=503), compare()),
            "manifesto HTTP 403": (Public(active, manifest_status=403), compare()),
            "manifesto não JSON": (Public(active, raw=b"<html>"), compare()),
            "manifesto adulterado": (Public(active, raw=json.dumps(tampered).encode()), compare()),
            # Mesmo núcleo do build, mas digest forjado: só a validação de integridade recusa.
            "digest forjado": (Public(active, raw=json.dumps(dict(active, content_digest="f" * 64)).encode()), compare()),
            "origem divergente do histórico": (Public(active), compare("diverged")),
            "origem à frente do commit": (Public(active), compare("behind")),
            "compare ilegível": (Public(active), compare(http=404)),
        }
        def offline(url):
            raise OSError("rede indisponível")
        for certification, expected in (("FULL_CI", PUBLISH), ("DOCS_ONLY", REFUSED)):
            full = env(CERTIFICATION=certification)
            for label, (public, get) in cases.items():
                with self.subTest(label=label, certification=certification):
                    public.urls.clear()
                    self.assertEqual(decide(full, built, public, get)[0], expected)
            for label, decision in (("origem insegura", decide(env(CERTIFICATION=certification, PUBLIC_ORIGIN="http://inseguro.test"), built, Public(active), compare())),
                                    ("build de outro commit", decide(full, dict(built, source_sha=ACTIVE_SHA), Public(active), compare())),
                                    ("build vazio", decide(full, {}, Public(active), compare())),
                                    ("build legado", decide(full, legacy, Public(active), compare())),
                                    ("rede indisponível", decide(full, built, offline, compare()))):
                with self.subTest(label=label, certification=certification):
                    self.assertEqual(decision[0], expected)

    def test_legacy_flat_root_publishes(self):
        def flat(url):
            return 200, {}, b"<html><head></head></html>"
        self.assertEqual(decide(env(CERTIFICATION="FULL_CI"), manifest(SHA), flat, compare())[0], PUBLISH)
        self.assertEqual(decide(env(), manifest(SHA), flat, compare())[0], REFUSED)

    def test_cli_writes_the_output_and_summary(self):
        cli = load_script("check-publication-need")
        with tempfile.TemporaryDirectory() as tmp:
            release = Path(tmp)
            (release / "manifest.json").write_text(json.dumps(manifest(SHA)), encoding="utf-8")
            output, summary = release / "out", release / "summary.md"
            import os
            previous = {k: os.environ.get(k) for k in ("GITHUB_OUTPUT", "GITHUB_STEP_SUMMARY")}
            os.environ.update(GITHUB_OUTPUT=str(output), GITHUB_STEP_SUMMARY=str(summary))
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    decision = cli.main(["--release-dir", str(release)], env=env(), fetch=Public(manifest(ACTIVE_SHA)), get=compare())
                    self.assertEqual(decision, NO_DEPLOY)
                    self.assertIn("publish=false", output.read_text())
                    output.write_text("")
                    cli.main(["--release-dir", str(release / "inexistente")], env=env(CERTIFICATION="FULL_CI"),
                             fetch=Public(manifest(ACTIVE_SHA)), get=compare())
                    self.assertIn("publish=true", output.read_text())
                    output.write_text("")
                    with self.assertRaises(SystemExit) as refused, contextlib.redirect_stderr(io.StringIO()):
                        cli.main(["--release-dir", str(release / "inexistente")], env=env(), fetch=Public(manifest(ACTIVE_SHA)), get=compare())
                    self.assertEqual(refused.exception.code, 1)
                    self.assertNotIn("publish=", output.read_text(), "recusa não grava output que libere o publish")
            finally:
                for key, value in previous.items():
                    if value is None:
                        os.environ.pop(key, None)
                    else:
                        os.environ[key] = value
            self.assertIn("NO_DEPLOY", summary.read_text())


class WorkflowNoDeployTests(unittest.TestCase):
    def run_automatic(self, publish):
        workflow, results = load_workflow(), []
        with tempfile.TemporaryDirectory() as tmp:
            run = Run(workflow, AUTOMATIC, FakeGitHub(), tmp)
            run.publish = publish
            for job, spec in workflow["jobs"].items():
                if run.selected(spec.get("if")):
                    ok, executed, _ = run.run_job(job)
                    results.append((job, ok, executed))
        return results

    def test_no_deploy_skips_publication_activation_invalidation_and_credentials(self):
        results = self.run_automatic("false")
        self.assertEqual([job for job, _, _ in results], ["gate", "build"])
        self.assertFalse(any("configure-aws-credentials" in step for _, _, executed in results for step in executed))

    def test_publish_decision_or_missing_output_keeps_the_previous_flow(self):
        for publish in ("true", "", "FALSE"):
            with self.subTest(publish=publish):
                self.assertEqual([job for job, _, _ in self.run_automatic(publish)], ["gate", "build", "publish"])


if __name__ == "__main__":
    unittest.main()
