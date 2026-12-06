"""Job build: decide PUBLISH, NO_DEPLOY ou recusa (Selective CD) depois de construir e validar a release, sem AWS.

Grava o output `publish` (true/false) e explica a decisão no resumo; na recusa, falha o job e nada é publicado.
Ver publication_need.py.
"""
import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publication_need import NO_DEPLOY, REFUSED, decide  # noqa: E402
from release_cli import fail, github_get, http_fetch, set_outputs, summary  # noqa: E402


def main(argv=None, env=None, fetch=None, get=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release-dir", type=Path, required=True)
    args = parser.parse_args(argv)
    env = dict(os.environ if env is None else env)
    try:
        built = json.loads((args.release_dir / "manifest.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        built = {}
    try:
        pointer = (args.release_dir / "pointer.html").read_bytes()
    except OSError:
        pointer = b""
    decision, reasons = decide(env, built, fetch or http_fetch, get or (lambda path: github_get(path, env)), pointer)
    if decision == REFUSED:
        summary(["### Deploy recusado pelo Selective CD"] + [f"- {reason}" for reason in reasons])
        fail(" | ".join(reasons))
    set_outputs(publish="false" if decision == NO_DEPLOY else "true", decision=decision)
    title = ("### NO_DEPLOY: nenhuma publicação necessária" if decision == NO_DEPLOY
             else "### PUBLISH: a release construída segue para publicação")
    summary([title] + [f"- {reason}" for reason in reasons])
    return decision


if __name__ == "__main__":
    main()
