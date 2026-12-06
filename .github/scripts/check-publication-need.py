"""Job build: decide PUBLISH ou NO_DEPLOY (Selective CD) depois de construir e validar a release, sem AWS.

Grava o output `publish` (true/false) e explica a decisão no resumo. Ver publication_need.py.
"""
import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publication_need import NO_DEPLOY, decide  # noqa: E402
from release_cli import github_get, http_fetch, set_outputs, summary  # noqa: E402


def main(argv=None, env=None, fetch=None, get=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release-dir", type=Path, required=True)
    args = parser.parse_args(argv)
    env = dict(os.environ if env is None else env)
    try:
        built = json.loads((args.release_dir / "manifest.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        built = {}
    decision, reasons = decide(env, built, fetch or http_fetch, get or (lambda path: github_get(path, env)))
    set_outputs(publish="false" if decision == NO_DEPLOY else "true", decision=decision)
    title = ("### NO_DEPLOY: nenhuma publicação necessária" if decision == NO_DEPLOY
             else "### PUBLISH: a release construída segue para publicação")
    summary([title] + [f"- {reason}" for reason in reasons])
    return decision


if __name__ == "__main__":
    main()
