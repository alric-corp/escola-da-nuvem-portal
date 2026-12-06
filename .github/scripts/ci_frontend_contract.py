"""Contrato dos jobs do CI do PR: nomes exatos usados pelo ruleset, pelo gate de deploy e pelos testes.

Fonte única dos nomes. ci.yml deve corresponder a ele (tests/release-pipeline.mjs confere) e ci_approval.py só aprova
uma tentativa cujos jobs sejam exatamente um destes contratos:

- LEGACY: quatro jobs, cada um com os testes (CI anterior à classificação e à paralelização).
- CLASSIFICADO: os quatro checks obrigatórios são AGREGADORES (nomes inalterados). Um job de classificação decide
  FULL_CI ou DOCS_ONLY. Em FULL_CI rodam os jobs pesados (Backend, Terraform, Bootstrap, Frontend em partes) e a
  validação documental fica `skipped`. Em DOCS_ONLY roda só a validação documental e todos os jobs pesados ficam `skipped`.
  Um agregador só aprova com o resultado compatível com o modo, e o gate de deploy confere o mesmo, de novo, pela árvore.
"""
BACKEND = "Backend (Python + Moto)"
FRONTEND = "Frontend (Node + Playwright)"
TERRAFORM = "Terraform (fmt, validate, test)"
BOOTSTRAP = "Bootstrap do deploy do frontend (fmt, validate, test)"
CHECKS = (BACKEND, FRONTEND, TERRAFORM, BOOTSTRAP)

# Quantidades de shards. Mudar estes números exige mudar ci.yml, tests/browser-shards.json e os testes no mesmo PR.
BROWSER_SHARDS = 3
RELEASE_MUTATION_SHARDS = 3

CLASSIFY_JOB = "CI: classificação da mudança"
DOCS_JOB = "CI: validação documental"
BACKEND_JOB = "Backend: testes completos"
TERRAFORM_JOB = "Terraform: testes completos"
BOOTSTRAP_JOB = "Bootstrap: testes completos"
UNIT_JOB = "Frontend: unitários e mutações de interface"
BROWSER_JOBS = tuple(f"Frontend: navegador {i}/{BROWSER_SHARDS}" for i in range(1, BROWSER_SHARDS + 1))
RELEASE_MUTATION_JOBS = tuple(
    f"Frontend: mutações da release {i}/{RELEASE_MUTATION_SHARDS}" for i in range(1, RELEASE_MUTATION_SHARDS + 1))
# Nome que o GitHub dá a um job de matriz ignorado (`if` falso antes da expansão): o modelo sem expandir.
BROWSER_PLACEHOLDER = "Frontend: navegador ${{ matrix.shard }}/3"
RELEASE_PLACEHOLDER = "Frontend: mutações da release ${{ matrix.shard }}/3"

# Chave do job em ci.yml -> nomes que ela produz quando EXECUTA (a matriz gera um job por shard).
HEAVY_KEYS = {
    "backend-tests": (BACKEND_JOB,),
    "terraform-tests": (TERRAFORM_JOB,),
    "bootstrap-tests": (BOOTSTRAP_JOB,),
    "frontend-unit": (UNIT_JOB,),
    "frontend-browser": BROWSER_JOBS,
    "frontend-release-mutations": RELEASE_MUTATION_JOBS,
}
# Chave -> placeholder quando uma matriz é ignorada por inteiro.
PLACEHOLDERS = {"frontend-browser": BROWSER_PLACEHOLDER, "frontend-release-mutations": RELEASE_PLACEHOLDER}
# Chave do agregador (job obrigatório) -> nome do check e jobs pesados de que depende.
AGGREGATORS = {
    "python": (BACKEND, ("backend-tests",)),
    "node": (FRONTEND, ("frontend-unit", "frontend-browser", "frontend-release-mutations")),
    "terraform": (TERRAFORM, ("terraform-tests",)),
    "cicd-bootstrap": (BOOTSTRAP, ("bootstrap-tests",)),
}
FRONTEND_PART_KEYS = {k: HEAVY_KEYS[k] for k in AGGREGATORS["node"][1]}

HEAVY_JOBS = tuple(name for names in HEAVY_KEYS.values() for name in names)
LEGACY_JOBS = frozenset(CHECKS)
# Jobs que existem sempre, com sucesso, em qualquer modo.
ALWAYS_JOBS = frozenset(CHECKS) | {CLASSIFY_JOB}
