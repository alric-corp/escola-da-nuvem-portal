"""Pré-condições do deploy do frontend (falha fechada). Estágios em release_gate.py.

  --stage repository   job gate: evento (push na main ou disparo manual), main, SHA esperado, HEAD atual da main,
                       CI do PR/árvore testada, operação, kill switch, environment restrito à main (verificação A, antes de qualquer
                       job do environment). Aprovado, grava operation, source e expected-main-sha nos outputs do passo:
                       os jobs seguintes usam só esses valores
  --stage environment  primeiro passo dos jobs do environment, já liberados: variables, ausência de chaves AWS
                       estáticas e o HEAD atual da main de novo (verificação B, antes de credencial ou artefato)
"""
import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from release_cli import fail, github_get, set_outputs, summary  # noqa: E402
from release_gate import (ENVIRONMENT, environment_problems, main_head_problems, repository_problems,  # noqa: E402
                          run_parameters, self_review_note)


def load_event(env: dict):
    """Evento original do runner: push no automático e origem dos inputs de aprovação no manual; ilegível recusa."""
    if not env.get("GITHUB_EVENT_PATH"):
        return {} if env.get("GITHUB_EVENT_NAME") == "workflow_dispatch" else None
    try:
        event = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
        if not isinstance(event, dict):
            return {} if env.get("GITHUB_EVENT_NAME") == "workflow_dispatch" else None
        return event
    except (OSError, ValueError):
        return {} if env.get("GITHUB_EVENT_NAME") == "workflow_dispatch" else None


def reused_lines(evidence):
    """Rerun parcial aceito: lista cada job reaproveitado e a tentativa em que ele de fato executou."""
    if not evidence.get("reused"):
        return []
    return [f"- CI com rerun parcial (run {evidence['ci_run']}): {len(evidence['reused'])} job(s) reaproveitado(s) de tentativa anterior do mesmo run"] \
        + [f"  - {item}" for item in evidence["reused"]]


def main(argv=None, env=None, get=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", choices=("repository", "environment"), required=True)
    args = parser.parse_args(argv)
    env = dict(os.environ if env is None else env)
    get = get or (lambda path: github_get(path, env))
    evidence = {}
    if args.stage == "repository":
        event = load_event(env)
        problems = repository_problems(env, get, event, evidence)
        (operation, source, expected), _ = run_parameters(env, event)
        note = ""
        if not problems:
            status, envdoc = get(f"/repos/{env['GITHUB_REPOSITORY']}/environments/{ENVIRONMENT}")
            note = self_review_note(envdoc or {})
    else:
        operation, source, expected = env.get("OPERATION", ""), env.get("SOURCE", ""), env.get("EXPECTED_MAIN_SHA", "")
        problems = environment_problems(env, operation, source) + main_head_problems(env, get)
        note = ""
    if problems:
        summary([f"### Gate ({args.stage}) recusou a execução"] + [f"- {p}" for p in problems])
        fail(" | ".join(problems))
    if args.stage == "repository":
        approval = ({"approved-release-id": env.get("APPROVED_RELEASE_ID", ""),
                     "approved-manifest-sha256": env.get("APPROVED_MANIFEST_SHA256", "")}
                    if env.get("GITHUB_EVENT_NAME") == "workflow_dispatch" else {})
        # certification: FULL_CI ou DOCS_ONLY do CI do PR integrado; vazio quando não há certificação de PR (legado manual).
        set_outputs(**{"operation": operation, "source": source, "expected-main-sha": expected,
                       "certification": evidence.get("certification", ""), **approval})
    summary([f"### Gate ({args.stage}) aprovado",
             f"- evento: `{env.get('GITHUB_EVENT_NAME')}`; operação: `{operation}`; origem: `{source}`; commit: `{env.get('GITHUB_SHA')}`",
             f"- HEAD atual da main no GitHub confirmado igual ao commit desta execução",
             f"- iniciador: `{env.get('GITHUB_ACTOR')}`"] + ([f"- {note}"] if note else []) + reused_lines(evidence))


if __name__ == "__main__":
    main()
