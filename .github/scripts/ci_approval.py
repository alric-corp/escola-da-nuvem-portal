"""Prova do conteúdo testado no PR integrado, sem repetir a suíte no deploy.

O SHA do merge temporário vem dos passos de checkout dos quatro jobs da mesma tentativa.
A API Git confirma pais/árvore; a API de PR confirma a integração. Nenhum artefato é autoridade.

Rerun parcial legítimo (decisão do Owner, #213): um job de sucesso de tentativa anterior do MESMO run pode ser
reaproveitado, desde que a API prove (veja `_reused_problems`) que ele é uma execução real, terminou na janela
[início da tentativa 1, início da tentativa N] e não foi superado por uma execução posterior do mesmo job.
"""
import base64
import re
from datetime import datetime, timedelta

import ci_classify
from ci_frontend_contract import (AGGREGATORS, ALWAYS_JOBS, CHECKS, CLASSIFY_JOB, DOCS_JOB, HEAVY_JOBS, HEAVY_KEYS, LEGACY_JOBS,
                                  PLACEHOLDERS, RECEIPT_RE, TARGETED_CI, docs_runs, parse_jobs, required_jobs)
from frontend_release import SHA_RE

CHECKOUT_PREFIX = "Verifica checkout testado "
CHECKOUT_RE = re.compile(r"Verifica checkout testado ([0-9a-f]{40}) do PR ([1-9][0-9]*)")
CI_PATH = ".github/workflows/ci.yml"
# IDs dos jobs em ci.yml por contrato: o workflow do checkout testado decide qual conjunto de jobs o gate exige.
SERIAL_KEYS = frozenset(("python", "node", "terraform", "cicd-bootstrap"))
CLASSIFIED_KEYS = SERIAL_KEYS | frozenset(HEAVY_KEYS) | {"classify", "docs"}
LEGACY, CLASSIFIED = "serial", "classificado"
# Folga máxima entre fim e início de um job `skipped` (o GitHub registra o fim até ~1 s antes do início).
SKIPPED_CLOCK_SKEW = timedelta(seconds=60)
# Tolerância explícita de relógio na janela de reaproveitamento (início da tentativa 1 até início da tentativa N).
REUSE_CLOCK_TOLERANCE = timedelta(seconds=60)


class ApprovalError(ValueError):
    pass


def _document(get, path, kind=dict):
    status, value = get(path)
    if status != 200 or not isinstance(value, kind):
        raise ApprovalError(f"Evidência CI/PR ilegível ({path}, HTTP {status}).")
    return value


def _pages(get, path, key=None):
    """Pagina mesmo quando a página não traz resultados; total_count é o limite da API de Actions."""
    results = []
    for page in range(1, 101):
        value = _document(get, f"{path}{'&' if '?' in path else '?'}per_page=100&page={page}", dict if key else list)
        rows = value.get(key) if key else value
        if not isinstance(rows, list):
            raise ApprovalError("Lista de evidências CI/PR inválida.")
        results.extend(rows)
        if key:
            total = value.get("total_count")
            if not isinstance(total, int) or total < 0:
                raise ApprovalError("Contagem de evidências CI/PR inválida.")
            if len(results) >= total:
                return results
        elif len(rows) < 100:
            return results
    raise ApprovalError("Paginação CI/PR excedeu o limite; não foi possível comprovar a aprovação.")


def _commit(get, repo, sha):
    if not isinstance(sha, str) or not SHA_RE.fullmatch(sha):
        raise ApprovalError("SHA do checkout testado ausente ou inválido.")
    value = _document(get, f"/repos/{repo}/git/commits/{sha}")
    tree = value.get("tree", {}).get("sha")
    parents = [p.get("sha") for p in value.get("parents", []) if isinstance(p, dict)]
    if value.get("sha") != sha or not isinstance(tree, str) or not SHA_RE.fullmatch(tree) or not all(
            isinstance(p, str) and SHA_RE.fullmatch(p) for p in parents):
        raise ApprovalError("Commit/árvore da evidência CI inválido.")
    return tree, parents


def _workflow(get, repo, sha):
    content = _document(get, f"/repos/{repo}/contents/{CI_PATH}?ref={sha}")
    if content.get("type") != "file" or content.get("encoding") != "base64":
        raise ApprovalError("Workflow de CI do checkout ilegível.")
    try:
        return base64.b64decode(content["content"]).decode("utf-8")
    except (KeyError, TypeError, ValueError) as err:
        raise ApprovalError("Workflow de CI do checkout inválido.") from err


def _contract(workflow):
    """Contrato de jobs declarado pelo workflow (IDs a dois espaços dentro de `jobs:`): serial ou classificado."""
    sections = re.split(r"(?m)^jobs:[ \t]*$", workflow)
    if len(sections) != 2:
        raise ApprovalError("Seção de jobs do workflow de CI inválida.")
    block = re.split(r"(?m)^[^\s#]", sections[1], maxsplit=1)[0]
    entries = re.findall(r"(?m)^  ([^\s#][^\n]*)$", block)
    keys = [re.fullmatch(r"([a-z][a-z0-9_-]*):[ \t]*(?:#.*)?", entry) for entry in entries]
    if any(key is None for key in keys):
        raise ApprovalError("Identificador de job do workflow de CI inválido.")
    ids = {key[1] for key in keys}
    if len(ids) == len(keys):
        if ids == SERIAL_KEYS:
            return LEGACY
        if ids == CLASSIFIED_KEYS:
            return CLASSIFIED
    raise ApprovalError("Contrato de jobs do workflow de CI desconhecido.")


def _timestamp(value):
    if not isinstance(value, str):
        raise ApprovalError("Horário da tentativa ou do job de CI ausente.")
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as err:
        raise ApprovalError("Horário da tentativa ou do job de CI inválido.") from err
    if parsed.tzinfo is None:
        raise ApprovalError("Horário da tentativa ou do job de CI sem fuso.")
    return parsed


def _in_attempt(job, run_id, attempt, started):
    """O job pertence a esta tentativa e começou depois do início dela (reaproveitamento de rerun parcial recusa).

    Job executado precisa terminar depois de começar. Job `skipped` não executa: o GitHub pode registrar o fim um
    instante antes do início (observado em run real): ambos precisam ser posteriores à tentativa, e o fim pode
    anteceder o início em no máximo SKIPPED_CLOCK_SKEW.
    """
    if job.get("run_id") != run_id or job.get("run_attempt") != attempt:
        return False
    begin, end = _timestamp(job.get("started_at")), _timestamp(job.get("completed_at"))
    if job.get("conclusion") == "skipped":
        return started <= begin and started <= end and begin - end <= SKIPPED_CLOCK_SKEW
    return started <= begin <= end


def _reused_problems(get, repo, run_id, attempt, final_start, reused, reevaluated=()):
    """Valida os jobs reaproveitados de um rerun parcial e devolve [(nome, tentativa de origem)].

    Cada job reaproveitado: (1) aparece, com o mesmo nome, início, fim e conclusão, na lista de uma tentativa anterior
    do mesmo run, onde ele de fato executou (começou depois do início daquela tentativa); (2) começou depois do início
    da tentativa 1 e terminou antes do início da tentativa N, com REUSE_CLOCK_TOLERANCE; (3) é a execução mais recente
    desse job entre as tentativas anteriores, de modo que um sucesso antigo não esconde uma falha posterior.

    `reevaluated`: jobs `skipped` reavaliados nesta tentativa. O GitHub mantém o fim antigo e grava o início novo
    (observado no run 49148722873); como não carregam evidência, basta o fim estar depois do início da tentativa 1.
    """
    if attempt <= 1:
        raise ApprovalError(f"Job reaproveitado na tentativa 1: {reused[0].get('name')}.")
    history = {}
    for number in range(1, attempt):
        header = _document(get, f"/repos/{repo}/actions/runs/{run_id}/attempts/{number}")
        if header.get("id") != run_id or header.get("run_attempt") != number:
            raise ApprovalError(f"Tentativa {number} do CI ilegível ou de outro run.")
        history[number] = (_timestamp(header.get("run_started_at")),
                           _pages(get, f"/repos/{repo}/actions/runs/{run_id}/attempts/{number}/jobs", "jobs"))
    first_start = history[1][0]
    result = []
    for job in reevaluated:
        if _timestamp(job.get("completed_at")) < first_start - REUSE_CLOCK_TOLERANCE:
            raise ApprovalError(f"Job ignorado fora da janela do run: {job.get('name')}.")
    for job in reused:
        name = job.get("name")
        begin, end = _timestamp(job.get("started_at")), _timestamp(job.get("completed_at"))
        if job.get("status") != "completed" or job.get("conclusion") not in ("success", "skipped"):
            raise ApprovalError(f"Job reaproveitado sem success: {name}.")
        if begin < first_start - REUSE_CLOCK_TOLERANCE or begin - end > SKIPPED_CLOCK_SKEW:
            raise ApprovalError(f"Job reaproveitado fora da janela do run: {name}.")
        if begin >= final_start or end > final_start + REUSE_CLOCK_TOLERANCE:
            raise ApprovalError(f"Job reaproveitado terminou depois do início da tentativa {attempt}: {name}.")
        origin, latest = None, None
        for number, (attempt_start, rows) in history.items():
            for row in rows:
                if row.get("name") != name or row.get("run_id") != run_id:
                    continue
                row_end = _timestamp(row.get("completed_at"))
                if latest is None or row_end > latest:
                    latest = row_end
                if (origin is None and row.get("started_at") == job.get("started_at")
                        and row.get("completed_at") == job.get("completed_at")
                        and row.get("conclusion") == job.get("conclusion")
                        and _timestamp(row.get("started_at")) >= attempt_start - REUSE_CLOCK_TOLERANCE):
                    origin = number
        if origin is None:
            raise ApprovalError(f"Job reaproveitado sem execução correspondente numa tentativa anterior: {name}.")
        if latest > end:
            raise ApprovalError(f"Job reaproveitado superado por execução posterior: {name}.")
        result.append((name, origin))
    return result, history


def _receipt_names(jobs):
    return {step.get("name") for job in jobs if job.get("name") == CLASSIFY_JOB
            for step in job.get("steps", []) if step.get("name", "").startswith("Recibo de classificação")}


def _legacy_manual(env, get):
    """Compatibilidade de recuperação: somente uma revisão cujo CI ainda era push/main.

    Nunca usa CI de outro SHA nem supõe que uma evidência PR ausente equivale ao modelo antigo.
    """
    repo, sha = env["GITHUB_REPOSITORY"], env["GITHUB_SHA"]
    workflow = _workflow(get, repo, sha)
    if not re.search(r"(?m)^  push:\n    branches: \[main\]\n", workflow):
        return False
    if _contract(workflow) != LEGACY:
        return False
    runs = _pages(get, f"/repos/{repo}/actions/workflows/ci.yml/runs?head_sha={sha}&event=push&status=success", "workflow_runs")
    for run in runs:
        if (run.get("head_sha") == sha and run.get("event") == "push" and run.get("head_branch") == "main"
                and str(run.get("path", "")).split("@")[0] == CI_PATH and run.get("conclusion") == "success"
                and run.get("status") == "completed" and run.get("head_repository", {}).get("full_name") == repo
                and run.get("repository", {}).get("full_name") == repo):
            _jobs(get, repo, run, legacy=True)
            if env.get("GITHUB_ACTIONS") == "true":
                print(f"CI histórico push/main: run {run['id']}, tentativa {run['run_attempt']}, commit {sha}; quatro checks success.")
            return True
    return False


def _classified_problem(jobs):
    """Contrato classificado: devolve (modo, recibo) ou levanta ApprovalError.

    Os quatro checks e a classificação precisam ter success. Os jobs pesados exigidos pelo modo (`required_jobs`, do
    contrato; em TARGETED_CI, os do `jobs=` do recibo) têm success e todos os outros estão skipped (matriz ignorada
    inteira aparece com o nome do modelo, sem expandir). A validação documental tem success só em DOCS_ONLY.
    Nome desconhecido ou repetido recusa.
    """
    by_name = {}
    for job in jobs:
        name = job.get("name")
        if name in by_name and name not in PLACEHOLDERS.values():
            raise ApprovalError(f"Job repetido no CI: {name}.")
        by_name.setdefault(name, []).append(job)
    unknown = set(by_name) - ALWAYS_JOBS - {DOCS_JOB} - set(HEAVY_JOBS) - set(PLACEHOLDERS.values())
    if unknown or not ALWAYS_JOBS <= set(by_name) or DOCS_JOB not in by_name:
        raise ApprovalError("O CI não contém exatamente os checks obrigatórios, a classificação e as partes da mesma tentativa.")
    receipt_job = by_name[CLASSIFY_JOB][0]
    steps = [step for step in receipt_job.get("steps", []) if step.get("name", "").startswith("Recibo de classificação")]
    receipts = [RECEIPT_RE.fullmatch(step.get("name", "")) for step in steps]
    if len(steps) != 1 or not receipts[0] or steps[0].get("conclusion") != "success":
        raise ApprovalError("Recibo de classificação ausente ou repetido.")
    mode = receipts[0][1]
    try:
        required = required_jobs(mode, parse_jobs(receipts[0][5] or ""))
    except ValueError as err:
        raise ApprovalError(f"Recibo de classificação incoerente: {err}") from err
    ran = {name: [j.get("conclusion") for j in group] for name, group in by_name.items()}
    for name in ALWAYS_JOBS:
        if ran[name] != ["success"]:
            raise ApprovalError(f"Check ou classificação sem success: {name}.")
    docs_state = "success" if docs_runs(mode) else "skipped"
    if ran[DOCS_JOB] != [docs_state]:
        raise ApprovalError(f"Validação documental com resultado incompatível com {mode}.")
    for key, names in HEAVY_KEYS.items():
        expanded = [n for n in names if n in by_name]
        placeholder = PLACEHOLDERS.get(key)
        if key in required:
            # Job exigido pelo modo executado, um por nome esperado, cada um com success.
            if len(expanded) != len(names) or placeholder in by_name or any(ran[n] != ["success"] for n in names):
                raise ApprovalError(f"Parte obrigatória ausente, repetida ou sem success em {mode}: {key}.")
        else:
            seen = expanded + ([placeholder] if placeholder in by_name else [])
            if not seen or (expanded and placeholder in by_name) or (expanded and len(expanded) != len(names)):
                raise ApprovalError(f"Parte fora do modo {mode} ausente ou incompleta: {key}.")
            if any(c != "skipped" for n in seen for c in ran[n]):
                raise ApprovalError(f"Suíte pesada fora do modo {mode} executada ou sem o resultado skipped: {key}.")
    return mode, receipts[0]


def _jobs(get, repo, run, *, pr_number=None, legacy=False):
    """Devolve (checkout testado, recibo de classificação ou None). Dois contratos exatos de jobs: o histórico e o classificado."""
    run_id, attempt = run.get("id"), run.get("run_attempt")
    if not isinstance(run_id, int) or not isinstance(attempt, int) or run_id <= 0 or attempt <= 0:
        raise ApprovalError("Identidade/tentativa do CI inválida.")
    attempt_started = _timestamp(run.get("run_started_at"))
    jobs = _pages(get, f"/repos/{repo}/actions/runs/{run_id}/attempts/{attempt}/jobs", "jobs")
    # Job de outro run ou de outra tentativa recusa. Job desta tentativa que começou antes dela é reaproveitado de
    # um rerun parcial e precisa passar por _reused_problems; o resto executou na tentativa.
    executed_jobs, reused_jobs, reevaluated = [], [], []
    for job in jobs:
        if (job.get("run_id"), job.get("run_attempt")) != (run_id, attempt):
            raise ApprovalError(f"Job de outro run ou de outra tentativa de CI: {job.get('name')}.")
        if _in_attempt(job, run_id, attempt, attempt_started):
            executed_jobs.append(job)
        elif attempt > 1 and job.get("conclusion") == "skipped" and _timestamp(job.get("started_at")) >= attempt_started:
            reevaluated.append(job)
        else:
            reused_jobs.append(job)
    reused = []
    if reused_jobs or reevaluated:
        reused, history = _reused_problems(get, repo, run_id, attempt, attempt_started, reused_jobs, reevaluated)
    names = [job.get("name") for job in jobs]
    receipt = None
    if len(names) == len(LEGACY_JOBS) and set(names) == LEGACY_JOBS:
        executed, shape = jobs, LEGACY
    else:
        _, receipt = _classified_problem(jobs)
        executed, shape = [job for job in jobs if job.get("conclusion") != "skipped"], CLASSIFIED
        if reused:
            _aggregators_and_receipt(executed_jobs, reused_jobs, reused, history, jobs)
    tested = set()
    for job in executed:
        if job.get("status") != "completed" or job.get("conclusion") != "success":
            raise ApprovalError(f"Check ou parte obrigatória sem success: {job.get('name')}.")
        if legacy:
            continue
        steps = [s for s in job.get("steps", []) if s.get("name", "").startswith(CHECKOUT_PREFIX)]
        if len(steps) != 1 or steps[0].get("conclusion") != "success":
            raise ApprovalError(f"Checkout efetivamente testado não comprovado: {job.get('name')}.")
        match = CHECKOUT_RE.fullmatch(steps[0]["name"])
        if not match or int(match[2]) != pr_number:
            raise ApprovalError("O checkout pertence a outro PR ou não identifica o PR testado.")
        tested.add(match[1])
    if not legacy and len(tested) != 1:
        raise ApprovalError("Os jobs obrigatórios não testaram o mesmo checkout.")
    tested_sha = next(iter(tested)) if tested else None
    # O workflow do checkout testado define o contrato exigido; o formato dos resultados não pode escolhê-lo.
    if not legacy and _contract(_workflow(get, repo, tested_sha)) != shape:
        raise ApprovalError("O CI não contém exatamente os jobs exigidos pelo workflow do checkout testado.")
    return tested_sha, receipt, reused


def _aggregators_and_receipt(executed_jobs, reused_jobs, reused, history, jobs):
    """Regras do rerun parcial no contrato classificado.

    Um agregador obrigatório só pode ser reaproveitado se nenhum job de que ele depende rodou na tentativa final
    (senão ele aprovaria um resultado que já mudou); um rerun parcial real reexecuta só o agregador do que falhou.
    Os jobs reaproveitados vêm de uma classificação com recibo idêntico ao da classificação final.
    """
    ran = {job.get("name") for job in executed_jobs}
    reused_names = {job.get("name") for job in reused_jobs}
    for check, deps in AGGREGATORS.values():
        parts = {name for key in deps for name in HEAVY_KEYS[key]} | {PLACEHOLDERS[k] for k in deps if k in PLACEHOLDERS}
        if check in reused_names and parts & ran:
            raise ApprovalError(f"Agregador reaproveitado com job reexecutado na tentativa final: {check}.")
    final = _receipt_names(jobs)
    for _, origin in reused:
        if _receipt_names(history[origin][1]) != final:
            raise ApprovalError("O recibo de classificação da tentativa de origem difere do da tentativa final.")


def _tree_entries(get, repo, tree_sha):
    value = _document(get, f"/repos/{repo}/git/trees/{tree_sha}?recursive=1")
    entries, truncated = ci_classify.entries_from_api(value)
    if truncated:
        raise ApprovalError("Árvore Git truncada ou ilegível; a classificação documental não pode ser provada.")
    return entries


def _docs_only_or_raise(get, repo, base_commit, head_tree, context):
    """Reclassifica pela árvore, com o classificador do próprio gate (da main), sem confiar no que o CI informou."""
    base_tree, _ = _commit(get, repo, base_commit)
    result = ci_classify.classify_entries(_tree_entries(get, repo, base_tree), _tree_entries(get, repo, head_tree))
    if result.mode != ci_classify.DOCS_ONLY:
        raise ApprovalError(f"O CI classificou DOCS_ONLY, mas a árvore {context} não é só documental: "
                            + "; ".join(result.reasons[:3]))
    return result


def _targeted_covered_or_raise(get, repo, base_commit, tree, ran, context):
    """Recibo parcial: reclassifica por IMPACTO pela árvore (classificador do gate, da main) e exige que os jobs
    exigidos sejam subconjunto dos que rodaram com success. Um job pesado fora da seleção recusa."""
    base_tree, _ = _commit(get, repo, base_commit)
    impact = ci_classify.classify_impact(_tree_entries(get, repo, base_tree), _tree_entries(get, repo, tree))
    missing = required_jobs(impact.mode, impact.jobs) - ran
    if missing:
        raise ApprovalError(f"O recibo TARGETED_CI não cobre a árvore {context}: pelo impacto ({impact.mode}) faltam "
                            f"{', '.join(sorted(missing))}. " + "; ".join(impact.reasons[:3]))


def pr_approval_problems(env, get, evidence=None):
    """Falha fechada; dados do evento não escolhem CI, PR, tree ou dispensam a verificação."""
    repo, sha = env["GITHUB_REPOSITORY"], env["GITHUB_SHA"]
    try:
        candidates = _pages(get, f"/repos/{repo}/commits/{sha}/pulls")
        prs = []
        for candidate in candidates:
            if not isinstance(candidate, dict) or not isinstance(candidate.get("number"), int):
                raise ApprovalError("Associação de PR inválida.")
            pr = _document(get, f"/repos/{repo}/pulls/{candidate['number']}")
            if pr.get("number") != candidate["number"]:
                raise ApprovalError("Identidade do PR diverge da associação do commit.")
            if (pr.get("merged") is True and pr.get("merge_commit_sha") == sha
                    and pr.get("base", {}).get("ref") == "main"
                    and pr.get("base", {}).get("repo", {}).get("full_name") == repo):
                prs.append(pr)
        if len(prs) != 1:
            raise ApprovalError("O commit precisa corresponder exatamente a um PR integrado na main.")
        pr = prs[0]
        head = pr.get("head", {}).get("sha")
        if not isinstance(head, str) or not SHA_RE.fullmatch(head):
            raise ApprovalError("Head do PR integrado inválido.")
        runs = _pages(get, f"/repos/{repo}/actions/workflows/ci.yml/runs?head_sha={head}&event=pull_request", "workflow_runs")
        matching = [r for r in runs if (r.get("head_sha") == head and r.get("event") == "pull_request"
                    and str(r.get("path", "")).split("@")[0] == CI_PATH
                    and r.get("repository", {}).get("full_name") == repo
                    and r.get("head_repository", {}).get("full_name") == pr.get("head", {}).get("repo", {}).get("full_name"))]
        if not matching:
            raise ApprovalError("CI pull_request pertinente não encontrado para o head integrado.")
        # O run mais recente do head decide (maior id); um verde antigo não esconde a falha atual.
        latest = max(matching, key=lambda r: r["id"] if isinstance(r.get("id"), int) else 0)
        run = _document(get, f"/repos/{repo}/actions/runs/{latest['id']}")
        if (run.get("id") != latest["id"] or run.get("head_sha") != head or run.get("event") != "pull_request"
                or str(run.get("path", "")).split("@")[0] != CI_PATH
                or run.get("repository", {}).get("full_name") != repo
                or run.get("head_repository", {}).get("full_name") != pr.get("head", {}).get("repo", {}).get("full_name")
                or run.get("status") != "completed" or run.get("conclusion") != "success"):
            raise ApprovalError("CI do PR integrado não terminou com success.")
        associated = run.get("pull_requests", [])
        if not isinstance(associated, list) or (associated and not any(
                isinstance(item, dict) and item.get("number") == pr["number"]
                and item.get("head", {}).get("sha") == head for item in associated)):
            raise ApprovalError("O CI está associado a outro PR/head.")
        # Depois do merge a API pode esvaziar pull_requests; o número no passo usa o contexto do evento do runner.
        tested_sha, receipt, reused = _jobs(get, repo, run, pr_number=pr["number"])
        tested_tree, tested_parents = _commit(get, repo, tested_sha)
        final_tree, final_parents = _commit(get, repo, sha)
        if receipt is not None and (receipt[2] != tested_sha or receipt[3] != (tested_parents[0] if tested_parents else "")
                                    or receipt[4] != tested_tree):
            raise ApprovalError("O recibo de classificação não corresponde ao checkout, à base e à árvore testados.")
        if len(tested_parents) != 2 or tested_parents[1] != head:
            raise ApprovalError("O checkout testado não é o merge temporário do head deste PR.")
        if len(final_parents) not in (1, 2) or (len(final_parents) == 2 and final_parents[1] != head):
            raise ApprovalError("Pais do commit integrado incompatíveis com o PR.")
        base_changed = final_parents[0] != tested_parents[0]
        if final_tree != tested_tree:
            reason = "A base mudou entre teste e integração. " if base_changed else ""
            raise ApprovalError(
                f"{reason}A árvore integrada do PR #{pr['number']} difere do checkout testado. "
                "Abra um novo PR a partir da main atual e aguarde os quatro checks antes de integrar."
            )
        if receipt is not None and receipt[1] == ci_classify.DOCS_ONLY:
            # A exceção à certificação integral vale só com ausência de impacto comprovada: reclassifica o checkout
            # testado e, de novo, a integração (commit final contra o seu primeiro pai).
            _docs_only_or_raise(get, repo, tested_parents[0], tested_tree, "testada")
            _docs_only_or_raise(get, repo, final_parents[0], final_tree, "integrada")
        if receipt is not None and receipt[1] == TARGETED_CI:
            ran = required_jobs(TARGETED_CI, parse_jobs(receipt[5]))
            _targeted_covered_or_raise(get, repo, tested_parents[0], tested_tree, ran, "testada")
            _targeted_covered_or_raise(get, repo, final_parents[0], final_tree, ran, "integrada")
        if evidence is not None:
            if reused:  # só um rerun parcial acrescenta chaves; a tentativa integral mantém só a certificação
                evidence["ci_run"] = f"{run['id']}, tentativa {run['run_attempt']}"
                evidence["reused"] = [f"{name}: tentativa {origin}" for name, origin in reused]
            # Modo da certificação: o Selective CD só aceita publicar com DOCS_ONLY o conteúdo da release ativa.
            # TARGETED_CI chega aqui só depois de _targeted_covered_or_raise: os jobs exigidos pela árvore rodaram com
            # success, então certifica como FULL_CI para o Selective CD (o modo real aparece no log do gate).
            evidence["certification"] = ci_classify.DOCS_ONLY if receipt is not None and receipt[1] == ci_classify.DOCS_ONLY \
                else ci_classify.FULL_CI
        if env.get("GITHUB_ACTIONS") == "true":
            if base_changed:
                print("A base avançou; equivalência comprovada pela árvore Git integral idêntica, sem repetir a suíte.")
            print(f"CI do PR #{pr['number']}: run {run['id']}, tentativa {run['run_attempt']}; "
                  f"quatro checks success; modo {receipt[1] if receipt is not None else 'serial'}; "
                  f"checkout {tested_sha}; árvore {tested_tree}; integrado {sha}.")
            for name, origin in reused:
                print(f"Job reaproveitado de rerun parcial: {name}, tentativa {origin}.")
        return []
    except (ApprovalError, KeyError, TypeError, AttributeError) as err:
        if env.get("GITHUB_EVENT_NAME") == "workflow_dispatch":
            try:
                if _legacy_manual(env, get):
                    return []
            except (ApprovalError, KeyError, TypeError, AttributeError):
                pass
        return [f"Aprovação CI do PR recusada: {err}"]
