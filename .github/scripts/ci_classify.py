"""Classificação determinística de uma mudança: DOCS_ONLY ou FULL_CI.

A entrada é a diferença real entre duas ÁRVORES Git (base e candidata), nunca título, branch, labels ou o último commit.
DOCS_ONLY só quando todo caminho que difere está na allowlist documental e nenhuma entrada envolvida muda de tipo,
permissão ou é link simbólico. Qualquer dúvida, erro, histórico incompleto ou arquivo desconhecido é FULL_CI.

Allowlist (comprovadamente sem leitura em runtime, build, teste, empacotamento ou infraestrutura; ver docs/ci-paralelizacao.md):
README.md e AGENTS.md na raiz e docs/**/*.md, menos os documentos que algum teste lê (TEST_READ_DOCS). Nada fora disso,
nem outros .md, é seguro por presunção.

O mesmo código roda no CI (a partir da base, não do PR) e no gate de deploy (a partir da API de árvores do GitHub).

Classificação por impacto (F3, #216), ainda às escuras: só sai com `--impact` e não altera a saída padrão. Modos DOCS_ONLY,
TARGETED_CI (jobs inteiros por domínio, nunca arquivos dentro de um shard) e FULL_CI. O mapa de domínios fica neste arquivo,
porque o CI executa só uma cópia isolada dele vinda da base: sem módulo irmão e sem import além da biblioteca padrão.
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
# Documentos do padrão acima que um teste LÊ e confere (tests/flashcards-editorial-v2.mjs, no npm test): uma edição só
# neles não pode pular o teste, então saem da allowlist (FULL_CI hoje; TARGETED_CI com --impact). Um teste varre os demais.
TEST_READ_DOCS = frozenset({"docs/flashcards-clf-c02.md"})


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
    if path in TEST_READ_DOCS:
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


# ---------------------------------------------------------------------------------------------------------------------
# Classificação por impacto (F3). Funções novas ao lado das anteriores; nada acima muda de comportamento.
# ---------------------------------------------------------------------------------------------------------------------
TARGETED_CI = "TARGETED_CI"

# Chaves dos jobs pesados em .github/workflows/ci.yml (a F4 liga estes ids; os nomes dos quatro checks não mudam).
BACKEND_TESTS, TERRAFORM_TESTS, BOOTSTRAP_TESTS = "backend-tests", "terraform-tests", "bootstrap-tests"
FRONTEND_UNIT, FRONTEND_BROWSER, FRONTEND_RELEASE = "frontend-unit", "frontend-browser", "frontend-release-mutations"
ALL_JOBS = (BACKEND_TESTS, FRONTEND_UNIT, FRONTEND_BROWSER, FRONTEND_RELEASE, TERRAFORM_TESTS, BOOTSTRAP_TESTS)
_FRONT = (FRONTEND_UNIT, FRONTEND_BROWSER)


class Domain(NamedTuple):
    jobs: object  # jobs exigidos quando um arquivo do próprio domínio muda; None = FULL_CI (domínio crítico)
    ripple: object  # jobs exigidos quando só uma dependência do domínio muda; None = não propaga
    depends_on: tuple  # domínios que o código deste domínio importa ou lê (declarado; um teste confere os imports reais)


# Domínio -> jobs exigidos. Um domínio crítico (jobs=None) dá FULL_CI e não recebe impacto por dependência.
# O Bootstrap só roda em FULL_CI: o domínio dele é crítico (CI/CD), então nenhuma união de domínios pede todos os jobs.
# shortcut: a dependência declarada vale por domínio, não por arquivo; refinar por arquivo quando a F8 mostrar que é preciso.
DOMAINS = {
    "docs": Domain((), (), ()),
    # Críticos: FULL_CI.
    "classifier": Domain(None, None, ()),
    "ci_cd": Domain(None, None, ()),
    "dependencies": Domain(None, None, ()),
    "auth": Domain(None, None, ()),
    "api_contract": Domain(None, None, ()),
    # Conteúdo educacional: jobs do domínio, nunca Terraform, Bootstrap, backend (exceto bancos) nem mutações da release.
    # O banco de questões também alimenta a projeção da correção, conferida no job do backend (build-learning-exam-catalog --check).
    "questions": Domain((BACKEND_TESTS, *_FRONT), _FRONT, ("frontend_core",)),
    "flashcards": Domain(_FRONT, _FRONT, ("library", "frontend_core", "frontend_tests")),
    "challenges": Domain(_FRONT, _FRONT, ("library", "flashcards", "frontend_core", "frontend_tests")),
    "library": Domain(_FRONT, _FRONT, ("challenges", "flashcards", "frontend_core")),
    # Frontend compartilhado: a release monta o diretório inteiro, então o backend (fixtures de release) e as mutações entram.
    "frontend_core": Domain((BACKEND_TESTS, *_FRONT, FRONTEND_RELEASE), _FRONT, ("questions", "flashcards", "challenges", "library")),
    "frontend_tests": Domain(_FRONT, _FRONT, ("frontend_core", "questions", "flashcards", "challenges", "library")),
    # O backend vai no ZIP das Lambdas, conferido pelo job do Terraform.
    "backend": Domain((BACKEND_TESTS, TERRAFORM_TESTS), (BACKEND_TESTS, TERRAFORM_TESTS), ()),
    # test_lambda_package.py copia infra/terraform e lê api.tf e learning.tf; roda nos jobs do backend e do Terraform.
    "terraform": Domain((BACKEND_TESTS, TERRAFORM_TESTS), (BACKEND_TESTS, TERRAFORM_TESTS), ()),
}

# Arquivos que testes de OUTRO domínio leem como dado (sem importar): quando mudam, o job desses testes também roda.
# Fonte: tests/openapi.mjs (job frontend-unit) extrai as rotas de backend/portal.py e backend/learning.py por
# tests/contracts/backend_routes.py e lê infra/terraform/api.tf. Um teste confere por varredura que não falta nenhuma leitura.
READS = tuple((re.compile(pattern), jobs) for pattern, jobs in (
    (r"^backend/(?:portal|learning)\.py$|^infra/terraform/api\.tf$", (FRONTEND_UNIT,)),
))

# Primeiro padrão que casa vence; sem casamento o arquivo é desconhecido (FULL_CI). Críticos primeiro.
# O padrão de cada domínio usa extensão explícita nos dados de conteúdo: tipo de arquivo novo cai no frontend compartilhado.
_EDU_EXT = r"\.(?:js|css)$"
RULES = tuple((re.compile(pattern), domain) for pattern, domain in (
    (r"^\.github/scripts/ci_classify\.py$|^tests/integration/test_ci_classifier\.py$", "classifier"),
    (r"^package(?:-lock)?\.json$|(?:^|/)requirements[^/]*$|^infra/.*\.terraform\.lock\.hcl$", "dependencies"),
    (r"^\.github/|^scripts/ci/|^tests/contracts/(?!openapi)|^\.gitignore$|^infra/(?:cicd-bootstrap|bootstrap)/"
     r"|^scripts/(?:build_frontend\.py|deploy_frontend\.sh)$|^tests/(?:release-pipeline|release-cache-browser)\.mjs$"
     r"|^tests/browser-shards\.json$|^tests/integration/(?:test_ci_|release_fixtures|test_frontend_|test_publication_)", "ci_cd"),
    (r"^backend/(?:auth_trigger|identity|derived_access|test_identity)\.py$|^frontend/(?:auth|api|app)\.js$"
     r"|^frontend/(?:handlers|pages)/(?:access|signup-confirmation)\.js$|^frontend/handlers/study-journey\.js$|^infra/terraform/(?:auth|auth-trigger)\.tf$"
     r"|^infra/terraform/(?:cognito-branding\.json|verification-email\.html\.tftpl)$"
     r"|^tests/(?:auth-refresh|admin-access[\w-]*|signup-confirmation-browser|login-clock-browser)\.mjs$"
     r"|^tests/integration/test_derived_access\.py$|^scripts/(?:migrate|benchmark)_derived_access\.py$"
     # Código que APLICA acesso (P2 do #247): autorização por turma/escopo/grupo, authorizer JWT, políticas IAM ou de bucket e
     # frontend/api.js (transporte autenticado: contexto de sessão, 401 e renovação) e frontend/app.js (shell: vínculo entre
     # sujeito autenticado e sincronização, troca de conta entre abas, callback de login e expiração no bootstrap) e
     # frontend/handlers/study-journey.js (guarda de identidade da Jornada: sessionSubject() e stillCurrent antes de ler ou gravar).
     # shortcut: vale por arquivo inteiro, não por trecho; refinar quando houver um mapa de funções de acesso.
     r"|^backend/(?:portal|learning|learning_prescriptions|automatic_reminders)\.py$"
     r"|^infra/terraform/(?:api|automatic-reminders|canvas-sync|reminders|manual-recovery|storage|cdn)\.tf$"
     r"|^infra/terraform-learning/(?:learning|portal)\.tf$", "auth"),
    (r"^openapi/|^scripts/(?:bundle_openapi|openapi_offline)\.mjs$|^tests/(?:openapi[\w-]*\.mjs|contracts/openapi[\w-]*\.mjs)$"
     r"|^tests/integration/test_(?:api_routes|report_schemas)\.py$", "api_contract"),
    (r"^frontend/practice-exams/.+" + _EDU_EXT + r"", "questions"),
    (r"^docs/flashcards-clf-c02\.md$|^frontend/data/aws-flashcards/.+" + _EDU_EXT + r"|^frontend/aws-flashcards[\w-]*\.(?:js|css)$"
     r"|^frontend/pages/(?:aws-flashcards|flashcard-links)\.js$"
     r"|^tests/(?:aws-flashcards|flashcards-)[\w-]*\.mjs$|^tests/learning-sync-flashcards-browser\.mjs$", "flashcards"),
    (r"^frontend/data/aws-challenges/.+" + _EDU_EXT + r"|^frontend/aws-challenges[\w-]*\.(?:js|css)$"
     r"|^frontend/pages/aws-challenges\.js$|^tests/aws-challenges[\w-]*\.mjs$|^tests/fixtures/aws-challenges/", "challenges"),
    (r"^frontend/data/aws-library/.+" + _EDU_EXT + r"|^frontend/aws-library[\w-]*\.(?:js|css)$|^frontend/aws-comparisons/.+\.js$"
     r"|^frontend/pages/aws-(?:library[\w-]*|comparisons)\.js$|^tests/aws-(?:library|comparisons)[\w-]*\.mjs$", "library"),
    (r"^tests/[^/]+\.(?:mjs|js)$|^tests/fixtures/", "frontend_tests"),
    (r"^frontend/", "frontend_core"),
    (r"^backend/|^tests/benchmarks/|^scripts/benchmark_[\w]+\.(?:py|mjs)$|^tests/integration/test_[\w]+\.py$", "backend"),
    (r"^infra/terraform(?:-learning)?/", "terraform"),
))
UNKNOWN = "unknown"


class Impact(NamedTuple):
    mode: str  # DOCS_ONLY, TARGETED_CI ou FULL_CI
    jobs: tuple  # chaves de job em ALL_JOBS, ordem fixa; vazio em DOCS_ONLY e em FULL_CI (FULL_CI roda todos)
    reasons: tuple
    domains: tuple  # domínios tocados diretamente


def domain_of(path: str) -> str:
    """Domínio de um caminho: documental só pela allowlist; depois o primeiro padrão que casa; senão UNKNOWN."""
    if allowed_path(path):
        return "docs"
    if not isinstance(path, str) or not SAFE_PATH.fullmatch(path) or any(p in ("", ".", "..") for p in path.split("/")):
        return UNKNOWN
    for pattern, domain in RULES:
        if pattern.search(path):
            return domain
    return UNKNOWN


def impacted_domains(touched) -> set:
    """Domínios tocados mais todo domínio que depende deles, direta ou indiretamente (fecho reverso, com ciclos)."""
    seen, queue = set(touched), list(touched)
    while queue:
        current = queue.pop()
        for name, domain in DOMAINS.items():
            if current in domain.depends_on and name not in seen and domain.ripple is not None:
                seen.add(name)
                queue.append(name)
    return seen


def classify_impact(base: dict, head: dict, *, truncated: bool = False) -> Impact:
    """Mesma entrada de classify_entries. Qualquer dúvida, arquivo desconhecido ou domínio crítico dá FULL_CI."""
    legacy = classify_entries(base, head, truncated=truncated)
    if legacy.mode == DOCS_ONLY:
        return Impact(DOCS_ONLY, (), (), ("docs",))
    if not legacy.changed:
        return Impact(FULL_CI, (), legacy.reasons, ())
    reasons, touched = [], set()
    for path, _status in legacy.changed:
        domain = domain_of(path)
        touched.add(domain)
        if domain == UNKNOWN:
            reasons.append(f"impacto desconhecido: {path}")
        elif DOMAINS[domain].jobs is None:
            reasons.append(f"domínio crítico {domain}: {path}")
    for path in sorted(set(base) | set(head)):  # tipo ou permissão fora do comum em qualquer mudança é FULL_CI
        for entry in (base.get(path), head.get(path)):
            if base.get(path) != head.get(path) and entry is not None and tuple(entry[:2]) != REGULAR_FILE:
                reasons.append(f"tipo ou permissão especial em {path}: {entry[0]} {entry[1]}")
                break
    if reasons:
        return Impact(FULL_CI, (), tuple(reasons), tuple(sorted(touched)))
    jobs = set()
    for name in impacted_domains(touched):
        domain = DOMAINS[name]
        jobs.update(domain.jobs if name in touched else domain.ripple)
    for path, _status in legacy.changed:
        for pattern, extra in READS:
            if pattern.search(path):
                jobs.update(extra)
    return Impact(TARGETED_CI, tuple(job for job in ALL_JOBS if job in jobs), (), tuple(sorted(touched)))


def impact_commit(candidate: str, cwd=None) -> Impact:
    """Impacto do commit candidato contra o primeiro pai, pelas árvores. Qualquer erro dá FULL_CI."""
    legacy, base, _tree = classify_commit(candidate, cwd)
    if not base:
        return Impact(FULL_CI, (), legacy.reasons, ())
    try:
        return classify_impact(entries_from_git(base, cwd), entries_from_git(candidate, cwd))
    except (subprocess.CalledProcessError, ValueError, UnicodeError, OSError) as err:
        return Impact(FULL_CI, (), (f"classificação de impacto impossível: {err}",), ())


def main(argv) -> int:
    impact = "--impact" in argv[1:]
    argv = [arg for arg in argv if arg != "--impact"]
    if len(argv) != 2:
        print("uso: ci_classify.py <sha_candidato>", file=sys.stderr)
        return 2
    result, base, tree = classify_commit(argv[1])
    print(f"mode={result.mode}")
    print(f"base={base}")
    print(f"tree={tree}")
    print(f"changed={len(result.changed)}")
    if impact:  # só com a flag: uma linha impact= (e jobs=), nunca outro mode=
        found = impact_commit(argv[1])
        print(f"impact={found.mode}")
        if found.jobs:
            print(f"jobs={','.join(found.jobs)}")
        for reason in found.reasons:
            print(f"::notice::{found.mode}: {reason}", file=sys.stderr)
    for path, status in result.changed:
        print(f"::notice::{status} {path}", file=sys.stderr)
    for reason in result.reasons:
        print(f"::notice::{result.mode}: {reason}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
