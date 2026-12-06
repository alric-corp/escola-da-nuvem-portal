"""Contrato dos jobs do CI do PR: nomes exatos usados pelo ruleset, pelo gate de deploy e pelos testes.

Este módulo é a única fonte dos nomes. ci.yml deve corresponder a ele (tests/release-pipeline.mjs confere), e
ci_approval.py só aprova uma tentativa cujos jobs sejam exatamente um destes dois conjuntos:

- LEGACY: os quatro checks obrigatórios em quatro jobs (CI anterior à paralelização do Frontend).
- PARALLEL: os mesmos quatro checks mais as partes obrigatórias do Frontend. O check "Frontend (Node + Playwright)"
  passa a ser o agregador, que depende de todas as partes.
"""
BACKEND = "Backend (Python + Moto)"
FRONTEND = "Frontend (Node + Playwright)"
TERRAFORM = "Terraform (fmt, validate, test)"
BOOTSTRAP = "Bootstrap do deploy do frontend (fmt, validate, test)"
CHECKS = (BACKEND, FRONTEND, TERRAFORM, BOOTSTRAP)

# Quantidades de shards. Mudar estes números exige mudar ci.yml, tests/browser-shards.json e os testes no mesmo PR.
BROWSER_SHARDS = 3
RELEASE_MUTATION_SHARDS = 3

UNIT_JOB = "Frontend: unitários e mutações de interface"
BROWSER_JOBS = tuple(f"Frontend: navegador {i}/{BROWSER_SHARDS}" for i in range(1, BROWSER_SHARDS + 1))
RELEASE_MUTATION_JOBS = tuple(
    f"Frontend: mutações da release {i}/{RELEASE_MUTATION_SHARDS}" for i in range(1, RELEASE_MUTATION_SHARDS + 1))
FRONTEND_PARTS = (UNIT_JOB, *BROWSER_JOBS, *RELEASE_MUTATION_JOBS)

# Chave do job em ci.yml -> nomes dos jobs que ela produz (a matriz gera um job por shard).
FRONTEND_PART_KEYS = {
    "frontend-unit": (UNIT_JOB,),
    "frontend-browser": BROWSER_JOBS,
    "frontend-release-mutations": RELEASE_MUTATION_JOBS,
}

LEGACY_JOBS = frozenset(CHECKS)
PARALLEL_JOBS = frozenset(CHECKS) | frozenset(FRONTEND_PARTS)
