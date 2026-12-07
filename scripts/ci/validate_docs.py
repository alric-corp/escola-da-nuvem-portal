#!/usr/bin/env python3
"""Validação documental do caminho DOCS_ONLY: só o que uma mudança exclusivamente documental pode quebrar.

Confere, nos arquivos Markdown adicionados ou alterados entre a base e o candidato:
  - o checkout é o commit certificado (HEAD == GITHUB_SHA) e a classificação recalculada continua DOCS_ONLY;
  - o conteúdo é texto UTF-8 puro (sem NUL, sem shebang, tamanho limitado), ou seja, não é executável disfarçado;
  - blocos de código cercados estão fechados;
  - links relativos novos apontam para arquivos ou diretórios que existem na árvore candidata (links já quebrados na base
    são tolerados; só links NOVOS quebrados recusam).
Nenhuma suíte de aplicação, Terraform, Moto ou navegador é necessária para isso.
"""
import os
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / ".github" / "scripts"))
import ci_classify  # noqa: E402

MAX_BYTES = 1024 * 1024
FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})")
LINK = re.compile(r"(?<!\\)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+(?:\"[^\"]*\"|'[^']*'))?\s*\)")
EXTERNAL = re.compile(r"^[A-Za-z][A-Za-z0-9+.\-]*:")


def check_text(path: str, raw: bytes) -> list:
    """Conteúdo de um arquivo Markdown: texto UTF-8 puro e blocos cercados fechados."""
    errors = []
    if len(raw) > MAX_BYTES:
        errors.append(f"{path}: maior que {MAX_BYTES} bytes")
    if b"\0" in raw:
        errors.append(f"{path}: contém byte NUL (binário disfarçado de Markdown)")
    if raw.startswith(b"#!"):
        errors.append(f"{path}: começa com shebang (script disfarçado de Markdown)")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        return errors + [f"{path}: não é UTF-8 válido"]
    opener = None
    for number, line in enumerate(text.splitlines(), 1):
        match = FENCE.match(line)
        if not match:
            continue
        marker = match.group(1)
        if opener is None:
            opener = (marker[0], len(marker), number)
        elif marker[0] == opener[0] and len(marker) >= opener[1] and not line.strip().strip(marker[0]):
            opener = None
    if opener is not None:
        errors.append(f"{path}:{opener[2]}: bloco de código cercado sem fechamento")
    return errors


def relative_links(text: str) -> list:
    """Alvos de links relativos fora de blocos de código (sem âncora nem consulta)."""
    targets, opener = [], None
    for line in text.splitlines():
        match = FENCE.match(line)
        if match:
            marker = match.group(1)
            if opener is None:
                opener = marker
            elif marker[0] == opener[0] and len(marker) >= len(opener):
                opener = None
            continue
        if opener is not None:
            continue
        line = re.sub(r"`[^`]*`", "", line)
        for target in LINK.findall(line):
            if EXTERNAL.match(target) or target.startswith(("#", "/", "//")):
                continue
            target = urllib.parse.unquote(re.split(r"[#?]", target, maxsplit=1)[0])
            if target:
                targets.append(target)
    return targets


def resolve(path: str, target: str):
    """Caminho do alvo na árvore, ou None se escapar da raiz do repositório."""
    joined = os.path.normpath(os.path.join(os.path.dirname(path), target)).replace(os.sep, "/")
    return None if joined == ".." or joined.startswith("../") else joined


def exists(tree: dict, target: str) -> bool:
    return target in tree or any(name.startswith(target.rstrip("/") + "/") for name in tree)


def broken_links(path: str, text: str, tree: dict) -> set:
    broken = set()
    for target in relative_links(text):
        resolved = resolve(path, target)
        if resolved is None or not exists(tree, resolved):
            broken.add(target)
    return broken


def blob(rev: str, path: str):
    done = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=ROOT, capture_output=True)
    return done.stdout if done.returncode == 0 else None


def validate(candidate: str, expected_mode: str, base: str, tree_sha: str) -> list:
    errors = []
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    if head != candidate:
        errors.append(f"o checkout ({head}) não é o commit certificado ({candidate})")
    result, recomputed_base, recomputed_tree = ci_classify.classify_commit(candidate, ROOT)
    if expected_mode != ci_classify.DOCS_ONLY:
        errors.append(f"a classificação recebida não é DOCS_ONLY ({expected_mode!r})")
    if result.mode != ci_classify.DOCS_ONLY:
        errors.append("a classificação recalculada não é DOCS_ONLY: " + "; ".join(result.reasons))
    if (recomputed_base, recomputed_tree) != (base, tree_sha):
        errors.append("base ou árvore recalculadas divergem do recibo de classificação")
    if errors:
        return errors
    tree = ci_classify.entries_from_git(candidate, ROOT)
    base_tree = ci_classify.entries_from_git(recomputed_base, ROOT)
    for path, status in result.changed:
        if status == "D":
            continue
        raw = blob(candidate, path)
        if raw is None:
            errors.append(f"{path}: não encontrado no candidato")
            continue
        errors += check_text(path, raw)
        text = raw.decode("utf-8", errors="replace")
        before = blob(recomputed_base, path)
        previously = broken_links(path, before.decode("utf-8", errors="replace"), base_tree) if before is not None else set()
        for target in sorted(broken_links(path, text, tree) - previously):
            errors.append(f"{path}: link relativo novo para um destino que não existe: {target}")
    return errors


def main() -> int:
    candidate, mode = os.environ.get("GITHUB_SHA", ""), os.environ.get("CLASSIFIED_MODE", "")
    errors = validate(candidate, mode, os.environ.get("CLASSIFIED_BASE", ""), os.environ.get("CLASSIFIED_TREE", ""))
    result, _, _ = ci_classify.classify_commit(candidate, ROOT) if not errors else (None, None, None)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    lines = ["### Certificação DOCS_ONLY", "",
             "Suítes de aplicação **não executadas** (ausência de impacto comprovada pela allowlist documental): Backend, Terraform, "
             "Bootstrap, unitários Node, navegador, mutações da release e de interface.",
             "Validação documental **executada**: identidade do checkout, classificação recalculada, texto puro sem executáveis "
             "disfarçados, blocos de código fechados e links relativos novos.", ""]
    if result is not None:
        lines += [f"Arquivos alterados ({len(result.changed)}): " + ", ".join(f"`{p}` ({s})" for p, s in result.changed)]
    if errors:
        lines += ["", "**Recusado:**"] + [f"- {e}" for e in errors]
    print("\n".join(lines))
    if summary:
        Path(summary).open("a", encoding="utf-8").write("\n".join(lines) + "\n")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
