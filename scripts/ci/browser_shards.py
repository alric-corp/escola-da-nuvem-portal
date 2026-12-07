#!/usr/bin/env python3
"""Particiona os testes de navegador em shards independentes e prova que nenhum arquivo foi omitido ou repetido.

A lista completa continua sendo a de `npm run test:browser` (package.json). tests/browser-shards.json divide essa lista
em N shards balanceados por duração (campo weights, segundos). A composição normal executa cada arquivo exatamente uma vez.

  browser_shards.py check            confere o manifesto contra package.json e contra os arquivos do disco
  browser_shards.py files N          imprime os arquivos do shard N (1..N)
  browser_shards.py run N            roda `node --test` por arquivo do shard e exige pelo menos um teste aprovado, sem falhas
  browser_shards.py rebalance FILE   recalcula os shards a partir de um JSON {arquivo: segundos} (mantém a contagem)

Stdlib apenas: roda no Python 3.13 do Backend e no Python 3.12 dos jobs do Frontend.
"""
import concurrent.futures
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".github" / "scripts"))
from ci_frontend_contract import BROWSER_SHARDS  # noqa: E402

MANIFEST = ROOT / "tests" / "browser-shards.json"
# Mesma concorrência do padrão do Node (núcleos - 1) num runner de 4 vCPU; explícita para não variar com o runner.
DEFAULT_CONCURRENCY = "3"


def package_files(root: Path = ROOT) -> list[str]:
    script = json.loads((root / "package.json").read_text(encoding="utf-8"))["scripts"]["test:browser"]
    return re.findall(r"tests/[\w.-]+\.mjs", script.split("node --test", 1)[1])


def disk_files(root: Path = ROOT) -> set[str]:
    found = {f"tests/{p.name}" for p in (root / "tests").glob("*.mjs") if p.name.endswith("-browser.mjs") or p.name == "browser.mjs"}
    return found


def load(path: Path = MANIFEST) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def problems(manifest: dict, files: list[str], on_disk: set[str], expected_shards: int = BROWSER_SHARDS) -> list[str]:
    """Falha fechada: qualquer divergência entre as três listas é um problema."""
    errors = []
    if len(files) != len(set(files)):
        errors.append("package.json repete um arquivo em test:browser.")
    if set(files) != on_disk:
        errors.append(f"test:browser e o disco divergem: só no disco {sorted(on_disk - set(files))}, só no script {sorted(set(files) - on_disk)}.")
    shards = manifest.get("shards")
    if not isinstance(shards, list) or manifest.get("shard_count") != len(shards) or len(shards) != expected_shards:
        errors.append(f"O manifesto precisa ter exatamente {expected_shards} shards e shard_count coerente.")
        return errors
    flat = [f for shard in shards for f in shard]
    if any(not shard for shard in shards):
        errors.append("Há shard vazio.")
    duplicated = sorted({f for f in flat if flat.count(f) > 1})
    if duplicated:
        errors.append(f"Arquivo em mais de um shard (ou repetido): {duplicated}.")
    missing, unknown = sorted(set(files) - set(flat)), sorted(set(flat) - set(files))
    if missing:
        errors.append(f"Arquivo de navegador omitido da distribuição: {missing}.")
    if unknown:
        errors.append(f"Arquivo do manifesto fora de test:browser: {unknown}.")
    weights = manifest.get("weights", {})
    if set(weights) != set(files) or any(not isinstance(v, (int, float)) or v <= 0 for v in weights.values()):
        errors.append("weights precisa ter um peso positivo para cada arquivo de test:browser.")
    return errors


def partition(weights: dict[str, float], count: int) -> list[list[str]]:
    """Maior peso primeiro, sempre no shard mais leve (LPT). Desempate estável pelo nome."""
    shards, loads = [[] for _ in range(count)], [0.0] * count
    for name, weight in sorted(weights.items(), key=lambda item: (-item[1], item[0])):
        target = min(range(count), key=lambda i: (loads[i], i))
        shards[target].append(name)
        loads[target] += weight
    return [sorted(shard) for shard in shards]


def check() -> list[str]:
    return problems(load(), package_files(), disk_files())


TESTS_RE = re.compile(r"^ℹ tests (\d+)$", re.M)
PASS_RE = re.compile(r"^ℹ pass (\d+)$", re.M)
FAIL_RE = re.compile(r"^ℹ (fail|cancelled) (\d+)$", re.M)


def run_file(file: str, root: Path = ROOT) -> dict:
    """Um processo `node --test` por arquivo: o código de saída, a contagem e a duração pertencem a esse arquivo."""
    started = time.monotonic()
    done = subprocess.run(["node", "--test", "--test-reporter=spec", file], cwd=root, capture_output=True, text=True, errors="replace")
    output = done.stdout + done.stderr
    counted = TESTS_RE.findall(output)
    passed = PASS_RE.findall(output)
    return {"file": file, "code": done.returncode, "tests": int(counted[-1]) if counted else 0,
            "passed": int(passed[-1]) if passed else 0,
            "failed": sum(int(n) for _, n in FAIL_RE.findall(output)), "seconds": time.monotonic() - started, "output": output}


def verdict(result: dict) -> str | None:
    """Motivo da recusa de um arquivo, ou None quando há aprovações e nenhuma falha."""
    if result["code"]:
        return f"saiu com código {result['code']}"
    if result["failed"]:
        return f"{result['failed']} teste(s) falharam ou foram cancelados"
    if result["tests"] < 1:
        return "não executou nenhum teste"
    if result["passed"] < 1:
        return "não teve nenhum teste aprovado"
    return None


def run(index: int) -> int:
    errors = check()
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    manifest = load()
    files = sorted(manifest["shards"][index - 1], key=lambda f: (-manifest["weights"][f], f))
    concurrency = int(os.environ.get("CI_BROWSER_CONCURRENCY", DEFAULT_CONCURRENCY))
    print(f"Shard {index}/{BROWSER_SHARDS}: {len(files)} arquivos, concorrência {concurrency}", flush=True)
    results, started = [], time.monotonic()
    with concurrent.futures.ThreadPoolExecutor(max_workers=concurrency) as pool:
        for result in pool.map(run_file, files):
            reason = verdict(result)
            print(f"::group::{'FALHOU' if reason else 'ok'} {result['file']} ({result['seconds']:.1f}s, {result['tests']} testes)")
            print(result["output"].rstrip())
            print("::endgroup::", flush=True)
            results.append(result)
    elapsed = time.monotonic() - started
    ran = [r["file"] for r in results]
    refused = {r["file"]: verdict(r) for r in results if verdict(r)}
    if sorted(ran) != sorted(files) or len(ran) != len(set(ran)):
        refused["(shard)"] = "arquivos executados diferem dos do shard ou se repetem"
    lines = [f"| {r['file']} | {r['tests']} | {r['seconds']:.1f} | {'FALHOU' if r['file'] in refused else 'ok'} |"
             for r in sorted(results, key=lambda r: -r["seconds"])]
    table = "\n".join([f"### Navegador, shard {index}/{BROWSER_SHARDS}: {len(files)} arquivos em {elapsed:.0f}s", "",
                       "| Arquivo | Testes | Duração (s, com concorrência) | Resultado |", "|---|---|---|---|", *lines])
    print(table)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as handle:
            handle.write(table + "\n")
    for name, reason in refused.items():
        print(f"RECUSADO {name}: {reason}", file=sys.stderr)
    return 1 if refused else 0


def main(argv: list[str]) -> int:
    command = argv[1] if len(argv) > 1 else ""
    if command == "check" and len(argv) == 2:
        errors = check()
        print("\n".join(errors) if errors else f"OK: {len(package_files())} arquivos em {BROWSER_SHARDS} shards, cada um exatamente uma vez.")
        return 1 if errors else 0
    if command in ("files", "run") and len(argv) == 3 and argv[2].isdigit() and 1 <= int(argv[2]) <= BROWSER_SHARDS:
        if command == "run":
            return run(int(argv[2]))
        errors = check()
        if errors:
            print("\n".join(errors), file=sys.stderr)
            return 1
        print("\n".join(load()["shards"][int(argv[2]) - 1]))
        return 0
    if command == "rebalance" and len(argv) == 3:
        weights = json.loads(Path(argv[2]).read_text(encoding="utf-8"))
        files = package_files()
        previous = load()["weights"] if MANIFEST.exists() else {}
        merged = {name: float(weights.get(name, previous.get(name, 1.0))) for name in files}
        manifest = {"shard_count": BROWSER_SHARDS, "weights": {k: round(v, 1) for k, v in merged.items()},
                    "shards": partition(merged, BROWSER_SHARDS)}
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        loads = [sum(merged[f] for f in shard) for shard in manifest["shards"]]
        print("Carga por shard (s):", [round(v, 1) for v in loads])
        return 0
    print(__doc__, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
