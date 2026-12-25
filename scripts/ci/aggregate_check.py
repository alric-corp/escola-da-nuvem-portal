#!/usr/bin/env python3
"""Agregador de um dos quatro checks obrigatórios (nomes inalterados no ruleset).

Recebe `toJSON(needs)` em NEEDS e a chave do job em AGGREGATOR. Aprova somente se o resultado for o do modo classificado:

  FULL_CI     classificação com success; todos os jobs pesados deste check com success; validação documental `skipped`.
  TARGETED_CI classificação com success; os jobs pesados SELECIONADOS (`jobs` da classificação) com success e os demais
              `skipped`; validação documental `skipped`. A tabela modo -> jobs exigidos é `required_jobs`, do contrato.
  DOCS_ONLY   classificação com success; validação documental com success; todos os jobs pesados deste check `skipped`.

Classificação ausente, inválida ou de outro SHA, job ausente ou extra, falha, cancelamento, timeout e `skipped` no modo
errado recusam. O texto final diz o que foi e o que NÃO foi executado: teste ignorado nunca aparece como aprovado.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".github" / "scripts"))
from ci_frontend_contract import (AGGREGATORS, FULL_CI, HEAVY_KEYS, MODES, TARGETED_CI, docs_runs,  # noqa: E402
                                  parse_jobs, required_jobs)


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
    try:
        required = required_jobs(mode, selected_jobs(needs))
    except ValueError as err:
        return [f"Classificação incoerente: {err}"]
    docs_expected = "success" if docs_runs(mode) else "skipped"
    if _result(needs, "docs") != docs_expected:
        errors.append(f"docs: resultado {_result(needs, 'docs')!r}, esperado {docs_expected!r} em {mode}.")
    for key in heavy:
        heavy_expected = "success" if key in required else "skipped"
        if _result(needs, key) != heavy_expected:
            errors.append(f"{key}: resultado {_result(needs, key)!r}, esperado {heavy_expected!r} em {mode} "
                          "(falha, cancelamento, timeout e job ignorado fora do modo recusam).")
    return errors


def selected_jobs(needs) -> tuple:
    """`jobs` da classificação (chaves separadas por vírgula; vazio fora de TARGETED_CI). ValueError se inválido."""
    outputs = needs.get("classify", {}).get("outputs") if isinstance(needs.get("classify"), dict) else None
    value = outputs.get("jobs", "") if isinstance(outputs, dict) else ""
    if not isinstance(value, str):
        raise ValueError(f"jobs da classificação inválido: {value!r}")
    return parse_jobs(value)


def receipt(mode: str, aggregator: str, selected=()) -> str:
    check, heavy = AGGREGATORS[aggregator]
    required = required_jobs(mode, selected)
    names = ", ".join(name for key in heavy if key in required for name in HEAVY_KEYS[key])
    skipped = ", ".join(name for key in heavy if key not in required for name in HEAVY_KEYS[key])
    if mode == FULL_CI:
        return f"{check}: FULL_CI. Suítes obrigatórias executadas e aprovadas: {names}."
    if mode == TARGETED_CI:
        return (f"{check}: TARGETED_CI. Suítes do domínio da mudança executadas e aprovadas: {names or 'nenhuma neste check'}. "
                f"Suítes NÃO executadas (não são resultados aprovados): {skipped or 'nenhuma'}.")
    return (f"{check}: DOCS_ONLY. Validação documental executada e aprovada; ausência de impacto comprovada pela allowlist. "
            f"Suítes NÃO executadas (não são resultados aprovados): {skipped}.")


def main() -> int:
    aggregator = os.environ.get("AGGREGATOR", "")
    try:
        needs = json.loads(os.environ.get("NEEDS", ""))
    except json.JSONDecodeError:
        needs = None
    errors = problems(needs, aggregator, os.environ.get("GITHUB_SHA", ""))
    mode = needs["classify"]["outputs"]["mode"] if not errors else None
    if not errors and aggregator == "node" and "frontend-browser" in required_jobs(mode, selected_jobs(needs)):
        sys.path.insert(0, str(ROOT / "scripts" / "ci"))
        import browser_shards
        errors = browser_shards.check()
    if errors:
        print("Check recusado:\n" + "\n".join(f"- {e}" for e in errors), file=sys.stderr)
        return 1
    text = receipt(mode, aggregator, selected_jobs(needs))
    print(text)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        Path(summary).open("a", encoding="utf-8").write(text + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
