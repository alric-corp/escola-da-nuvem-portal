"""Guarda compartilhada dos pacotes das Lambdas: o que nunca pode estar em um ZIP e o que o runtime exige."""
import fnmatch
import re

# Nomes (basename ou componente de caminho) proibidos em qualquer artefato.
FORBIDDEN_PATTERNS = (
    "test_*", "*_test.py", "tests", "test", "__pycache__", "*.pyc", "*.pyo", ".pytest_cache", ".mypy_cache",
    ".ruff_cache", ".coverage", "coverage", "htmlcov", ".git", ".github", ".venv", "venv", "node_modules",
    ".terraform", ".build", "*.tfstate*", "*.tfvars", "*.tfvars.json", ".env", ".env.*", "*.pem", "*.key",
    "credentials", "credentials.*", "*.csv", "*.log", "*.tmp", "*.bak", "*.swp", "*~", ".DS_Store",
    "portal-config.json", "backend.hcl", "package.json", "package-lock.json", "requirements*.txt",
)
FORBIDDEN_RE = re.compile("|".join(fnmatch.translate(p) for p in FORBIDDEN_PATTERNS))


def forbidden_entries(names):
    """Entradas de ZIP cujo caminho contém um componente proibido."""
    return sorted(n for n in names if any(FORBIDDEN_RE.fullmatch(part) for part in n.strip("/").split("/")))


if __name__ == "__main__":
    import sys
    import zipfile
    bad = False
    for archive in sys.argv[1:]:
        with zipfile.ZipFile(archive) as z:
            found = forbidden_entries(z.namelist())
        for name in found:
            print(f"{archive}: entrada proibida: {name}", file=sys.stderr)
        bad = bad or bool(found)
    sys.exit(1 if bad else 0)
