#!/usr/bin/env python3
"""Agregador do check obrigatório "Frontend (Node + Playwright)".

Recebe `toJSON(needs)` em NEEDS. Só aprova se existirem exatamente os jobs obrigatórios do Frontend, cada um com
resultado `success`. Job ausente, extra, falho, cancelado, expirado ou ignorado (`skipped`) recusa. O job de matriz
só tem `success` se todos os seus shards terminaram com success; a contagem exata de shards é conferida pelo manifesto
(scripts/ci/browser_shards.py check) e, no deploy, pelo gate (.github/scripts/ci_approval.py).
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".github" / "scripts"))
from ci_frontend_contract import FRONTEND_PART_KEYS  # noqa: E402


def problems(needs) -> list[str]:
    if not isinstance(needs, dict):
        return ["NEEDS não é um objeto JSON."]
    errors = []
    expected = set(FRONTEND_PART_KEYS)
    for key in sorted(expected - set(needs)):
        errors.append(f"Job obrigatório ausente: {key}.")
    for key in sorted(set(needs) - expected):
        errors.append(f"Job inesperado: {key}.")
    for key in sorted(expected & set(needs)):
        result = needs[key].get("result") if isinstance(needs[key], dict) else None
        if result != "success":
            errors.append(f"{key}: resultado {result!r}, esperado 'success' (falha, cancelamento, timeout e skipped recusam).")
    return errors


def main() -> int:
    try:
        needs = json.loads(os.environ.get("NEEDS", ""))
    except json.JSONDecodeError:
        needs = None
    errors = problems(needs)
    if not errors:
        sys.path.insert(0, str(ROOT / "scripts" / "ci"))
        import browser_shards
        errors = browser_shards.check()
    if errors:
        print("Frontend recusado:\n" + "\n".join(f"- {e}" for e in errors), file=sys.stderr)
        return 1
    print("Frontend aprovado: unitários, mutações de interface, shards de navegador e mutações da release com success.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
