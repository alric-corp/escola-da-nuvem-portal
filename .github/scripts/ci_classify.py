"""Classificação determinística de uma mudança: DOCS_ONLY ou FULL_CI.

A entrada é a diferença real entre duas ÁRVORES Git (base e candidata), nunca título, branch, labels ou o último commit.
DOCS_ONLY só quando todo caminho que difere está na allowlist documental e nenhuma entrada envolvida muda de tipo,
permissão ou é link simbólico. Qualquer dúvida, erro, histórico incompleto ou arquivo desconhecido é FULL_CI.

Allowlist (comprovadamente sem leitura em runtime, build, teste, empacotamento ou infraestrutura; ver docs/ci-paralelizacao.md):
README.md e AGENTS.md na raiz e docs/**/*.md. Nada fora disso, nem outros .md, é seguro por presunção.

O mesmo código roda no CI (a partir da base, não do PR) e no gate de deploy (a partir da API de árvores do GitHub).
"""
import re
import subprocess
import sys
from typing import NamedTuple

DOCS_ONLY = "DOCS_ONLY"
FULL_CI = "FULL_CI"
ROOT_FILES = frozenset({"README.md", "AGENTS.md"})
SHA_RE = re.compile(r"[0-9a-f]{40}")
# Caracteres permitidos no caminho documental; qualquer outro (espaço de controle, barra invertida, ..) vai para FULL_CI.
SAFE_PATH = re.compile(r"[\w.\- /+@()]+")
REGULAR_FILE = ("100644", "blob")


class Classification(NamedTuple):
    mode: str
    reasons: tuple
    changed: tuple  # (caminho, status) com status A (adicionado), M, D ou T (tipo/permissão)


def allowed_path(path: str) -> bool:
    """README.md/AGENTS.md na raiz ou Markdown (.md minúsculo) dentro de docs/, sem tricks de caminho."""
    if not isinstance(path, str) or not SAFE_PATH.fullmatch(path) or path.startswith("/") or path.endswith("/"):
        return False
    parts = path.split("/")
    if any(part in ("", ".", "..") or part.startswith(".git") for part in parts):
        return False
    if path in ROOT_FILES:
        return True
    return parts[0] == "docs" and len(parts) >= 2 and path.endswith(".md") and len(parts[-1]) > len(".md")


def classify_entries(base: dict, head: dict, *, truncated: bool = False) -> Classification:
    """base/head: {caminho: (modo, tipo, sha_do_objeto)}. Sem rename: renomear código para .md aparece como remoção + adição."""
    if truncated:
        return Classification(FULL_CI, ("lista de arquivos truncada ou incompleta",), ())
    changed, reasons = [], []
    for path in sorted(set(base) | set(head)):
        old, new = base.get(path), head.get(path)
        if old == new:
            continue
        status = "A" if old is None else "D" if new is None else ("T" if old[:2] != new[:2] else "M")
        changed.append((path, status))
        if not allowed_path(path):
            reasons.append(f"fora da allowlist documental: {path}")
            continue
        for entry in (old, new):
            if entry is not None and tuple(entry[:2]) != REGULAR_FILE:
                reasons.append(f"tipo ou permissão não documental em {path}: {entry[0]} {entry[1]}")
                break
    if not changed:
        reasons.append("nenhuma diferença entre base e candidata; nada a classificar como documental")
    return Classification(FULL_CI if reasons else DOCS_ONLY, tuple(reasons), tuple(changed))


def entries_from_git(rev: str, cwd=None) -> dict:
    """Árvore completa de um commit via `git ls-tree -r -z`; formato <modo> <tipo> <sha>\\t<caminho>."""
    out = subprocess.run(["git", "ls-tree", "-r", "-z", "--full-tree", rev], cwd=cwd, capture_output=True, check=True).stdout
    entries = {}
    for record in filter(None, out.split(b"\0")):
        meta, _, raw = record.partition(b"\t")
        mode, kind, sha = meta.decode("ascii").split(" ")
        entries[raw.decode("utf-8", errors="surrogateescape")] = (mode, kind, sha)
    return entries


def entries_from_api(tree: dict):
    """Resposta de GET /git/trees/{sha}?recursive=1 -> (entradas, truncada)."""
    items = tree.get("tree") if isinstance(tree, dict) else None
    if not isinstance(items, list) or tree.get("truncated") is not False:
        return {}, True
    entries = {}
    for item in items:
        if not isinstance(item, dict) or not all(isinstance(item.get(k), str) for k in ("path", "mode", "type", "sha")):
            return {}, True
        if item["type"] != "tree":  # diretórios não têm conteúdo próprio
            entries[item["path"]] = (item["mode"], item["type"], item["sha"])
    return entries, False


def classify_commit(candidate: str, cwd=None) -> tuple:
    """Classifica o commit candidato contra o primeiro pai. Devolve (Classification, base, árvore). Erro => FULL_CI."""
    try:
        if not SHA_RE.fullmatch(candidate):
            raise ValueError("SHA candidato inválido")
        parents = subprocess.run(["git", "rev-list", "--parents", "-n", "1", candidate], cwd=cwd, capture_output=True,
                                 text=True, check=True).stdout.split()[1:]
        if len(parents) not in (1, 2):
            raise ValueError(f"commit candidato com {len(parents)} pais")
        base = parents[0]
        tree = subprocess.run(["git", "rev-parse", f"{candidate}^{{tree}}"], cwd=cwd, capture_output=True, text=True,
                              check=True).stdout.strip()
        return classify_entries(entries_from_git(base, cwd), entries_from_git(candidate, cwd)), base, tree
    except (subprocess.CalledProcessError, ValueError, IndexError, UnicodeError, OSError) as err:
        return Classification(FULL_CI, (f"classificação impossível: {err}",), ()), "", ""


def receipt(mode: str, candidate: str, base: str, tree: str) -> str:
    """Texto do recibo, usado como nome de passo: o gate de deploy o lê e o confere de novo."""
    return f"Recibo de classificação: modo={mode} candidato={candidate} base={base} arvore={tree}"


RECEIPT_RE = re.compile(r"Recibo de classificação: modo=(DOCS_ONLY|FULL_CI) candidato=([0-9a-f]{40}) base=([0-9a-f]{40}|) arvore=([0-9a-f]{40}|)")


def main(argv) -> int:
    if len(argv) != 2:
        print("uso: ci_classify.py <sha_candidato>", file=sys.stderr)
        return 2
    result, base, tree = classify_commit(argv[1])
    print(f"mode={result.mode}")
    print(f"base={base}")
    print(f"tree={tree}")
    print(f"changed={len(result.changed)}")
    for path, status in result.changed:
        print(f"::notice::{status} {path}", file=sys.stderr)
    for reason in result.reasons:
        print(f"::notice::{result.mode}: {reason}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
