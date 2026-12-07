#!/usr/bin/env python3
"""Agregador de um dos quatro checks obrigatórios (nomes inalterados no ruleset).

Recebe `toJSON(needs)` em NEEDS e a chave do job em AGGREGATOR. Aprova somente se o resultado for o do modo classificado:

  FULL_CI    classificação com success; todos os jobs pesados deste check com success; validação documental `skipped`.
  DOCS_ONLY  classificação com success; validação documental com success; todos os jobs pesados deste check `skipped`.

Classificação ausente, inválida ou de outro SHA, job ausente ou extra, falha, cancelamento, timeout e `skipped` no modo
errado recusam. O texto final diz o que foi e o que NÃO foi executado: teste ignorado nunca aparece como aprovado.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".github" / "scripts"))
from ci_frontend_contract import AGGREGATORS, HEAVY_KEYS  # noqa: E402

MODES = ("FULL_CI", "DOCS_ONLY")


def _result(needs: dict, key: str):
    entry = needs.get(key)
    return entry.get("result") if isinstance(entry, dict) else None


def problems(needs, aggregator: str, sha: str = "") -> list:
    if aggregator not in AGGREGATORS:
        return [f"Agregador desconhecido: {aggregator!r}."]
    if not isinstance(needs, dict):
        return ["NEEDS não é um objeto JSON."]
    heavy = AGGREGATORS[aggregator][1]
    expected = {"classify", "docs", *heavy}
    errors = [f"Job obrigatório ausente: {key}." for key in sorted(expected - set(needs))]
    errors += [f"Job inesperado: {key}." for key in sorted(set(needs) - expected)]
    if errors:
        return errors
    outputs = needs.get("classify", {}).get("outputs") if isinstance(needs.get("classify"), dict) else None
    mode = outputs.get("mode") if isinstance(outputs, dict) else None
    if _result(needs, "classify") != "success":
        errors.append(f"classify: resultado {_result(needs, 'classify')!r}, esperado 'success'.")
    if mode not in MODES:
        errors.append(f"Classificação ausente ou inválida: {mode!r}.")
    if sha and outputs and outputs.get("sha") != sha:
        errors.append("A classificação pertence a outro SHA.")
    if errors:
        return errors
    docs_expected, heavy_expected = ("skipped", "success") if mode == "FULL_CI" else ("success", "skipped")
    if _result(needs, "docs") != docs_expected:
        errors.append(f"docs: resultado {_result(needs, 'docs')!r}, esperado {docs_expected!r} em {mode}.")
    for key in heavy:
        if _result(needs, key) != heavy_expected:
            errors.append(f"{key}: resultado {_result(needs, key)!r}, esperado {heavy_expected!r} em {mode} "
                          "(falha, cancelamento, timeout e job ignorado fora do modo recusam).")
    return errors


def receipt(mode: str, aggregator: str) -> str:
    check, heavy = AGGREGATORS[aggregator]
    names = ", ".join(name for key in heavy for name in HEAVY_KEYS[key])
    if mode == "FULL_CI":
        return f"{check}: FULL_CI. Suítes obrigatórias executadas e aprovadas: {names}."
    return (f"{check}: DOCS_ONLY. Validação documental executada e aprovada; ausência de impacto comprovada pela allowlist. "
            f"Suítes NÃO executadas (não são resultados aprovados): {names}.")


def main() -> int:
    aggregator = os.environ.get("AGGREGATOR", "")
    try:
        needs = json.loads(os.environ.get("NEEDS", ""))
    except json.JSONDecodeError:
        needs = None
    errors = problems(needs, aggregator, os.environ.get("GITHUB_SHA", ""))
    mode = needs["classify"]["outputs"]["mode"] if not errors else None
    if not errors and mode == "FULL_CI" and aggregator == "node":
        sys.path.insert(0, str(ROOT / "scripts" / "ci"))
        import browser_shards
        errors = browser_shards.check()
    if errors:
        print("Check recusado:\n" + "\n".join(f"- {e}" for e in errors), file=sys.stderr)
        return 1
    text = receipt(mode, aggregator)
    print(text)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        Path(summary).open("a", encoding="utf-8").write(text + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
