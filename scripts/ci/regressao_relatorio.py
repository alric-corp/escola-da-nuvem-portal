#!/usr/bin/env python3
"""Registro da regressão integral agendada (#221): falha por domínio, sem duplicar issue, mais estabilidade e duração.

Lê o resultado dos jobs de suíte (NEEDS, o `toJSON(needs)` do workflow). Falha, cancelamento ou job ignorado contam como
falha do domínio. Mantém no máximo UMA issue aberta por tipo (real ou simulação): repetição vira comentário, e uma
execução verde comenta e fecha a issue real. Só usa a biblioteca padrão e o `gh` do runner, com o GITHUB_TOKEN do job.
Fora da main (REGISTRAR diferente de "true") apenas escreve o resumo, sem tocar em issues.
"""
import json
import os
import statistics
import subprocess
import sys
from datetime import datetime

# job do workflow -> domínio exibido na issue
DOMINIOS = {
    "backend-tests": "backend",
    "frontend-unit": "frontend-unidade",
    "frontend-browser": "frontend-navegador",
    "frontend-release-mutations": "frontend-release",
    "terraform-tests": "terraform",
    "bootstrap-tests": "bootstrap",
}
TITULO_FALHA = "Regressão integral agendada: falha"
TITULO_SIMULACAO = "Regressão integral agendada: simulação de falha"
WORKFLOW = "regressao-integral.yml"
HISTORICO = 14


def dominios_com_falha(needs, simular=""):
    """Domínios cujo job não terminou com success. `simular` força um domínio e ignora o resultado real."""
    if simular:
        if simular not in DOMINIOS.values():
            raise ValueError(f"simular_dominio desconhecido: {simular!r}; use um de {', '.join(sorted(DOMINIOS.values()))}")
        return [simular]
    ausentes = set(DOMINIOS) - set(needs)
    if ausentes:
        raise ValueError(f"resultado ausente para: {', '.join(sorted(ausentes))}")
    return sorted(DOMINIOS[job] for job in DOMINIOS if needs[job].get("result") != "success")


def segundos(inicio, fim):
    """Duração entre dois instantes ISO 8601 do GitHub (sufixo Z)."""
    parse = lambda texto: datetime.fromisoformat(texto.replace("Z", "+00:00"))
    return max(0.0, (parse(fim) - parse(inicio)).total_seconds())


def minutos(valor):
    return f"{valor / 60:.1f} min"


def estabilidade(runs):
    """Resumo das últimas execuções agendadas concluídas: taxa de sucesso e duração (mediana e máxima)."""
    concluidos = [r for r in runs if r.get("conclusion") in ("success", "failure", "cancelled", "timed_out")]
    if not concluidos:
        return "Sem execuções agendadas concluídas anteriores."
    ok = sum(1 for r in concluidos if r["conclusion"] == "success")
    duracoes = [segundos(r["run_started_at"], r["updated_at"]) for r in concluidos if r.get("run_started_at") and r.get("updated_at")]
    texto = f"Últimas {len(concluidos)} execuções agendadas: {ok} verdes ({100 * ok // len(concluidos)}%), {len(concluidos) - ok} com falha."
    if duracoes:
        texto += f" Duração: mediana {minutos(statistics.median(duracoes))}, máxima {minutos(max(duracoes))}."
    return texto


def duracoes_jobs(jobs):
    """Linhas `job: duração` dos jobs de suíte concluídos da execução atual."""
    linhas = []
    for job in jobs:
        if job.get("started_at") and job.get("completed_at") and job.get("conclusion") != "skipped":
            linhas.append(f"| {job['name']} | {job['conclusion']} | {minutos(segundos(job['started_at'], job['completed_at']))} |")
    return linhas


def corpo(titulo, falhas, run_url, sha, historico, tabela):
    lista = "\n".join(f"- {d}" for d in falhas) if falhas else "- nenhum"
    jobs = "\n".join(["| Job | Resultado | Duração |", "|---|---|---|", *tabela]) if tabela else "Sem durações de jobs nesta execução."
    return (f"**{titulo}**\n\nDomínios afetados:\n{lista}\n\nExecução: {run_url}\nCommit testado: `{sha}`\n\n"
            f"{historico}\n\n{jobs}\n")


class GitHub:
    """Fino invólucro do `gh`: argv em lista, sem shell. Os testes trocam esta classe por um dublê."""

    def __init__(self, repo):
        self.repo = repo

    def api(self, caminho, metodo="GET", campos=None):
        argv = ["gh", "api", "-X", metodo, f"repos/{self.repo}/{caminho}"]
        for chave, valor in (campos or {}).items():
            argv += ["-f", f"{chave}={valor}"]
        saida = subprocess.run(argv, check=True, capture_output=True, text=True, timeout=60).stdout
        return json.loads(saida) if saida.strip() else None


def issue_aberta(gh, titulo):
    """Issue aberta de título exato (pull requests também aparecem na API de issues e são ignorados)."""
    pagina = 1
    while True:
        itens = gh.api(f"issues?state=open&per_page=100&page={pagina}")
        for item in itens:
            if item["title"] == titulo and "pull_request" not in item:
                return item["number"]
        if len(itens) < 100:
            return None
        pagina += 1


def registrar(gh, falhas, simulacao, run_url, sha, historico, tabela):
    """Cria a issue ou comenta na aberta; em execução verde, comenta e fecha a issue real. Devolve o que fez."""
    titulo = TITULO_SIMULACAO if simulacao else TITULO_FALHA
    numero = issue_aberta(gh, titulo)
    if falhas:
        texto = corpo(titulo, falhas, run_url, sha, historico, tabela)
        if numero is None:
            numero = gh.api("issues", "POST", {"title": titulo, "body": texto})["number"]
            acao = f"issue #{numero} aberta"
        else:
            gh.api(f"issues/{numero}/comments", "POST", {"body": f"Nova falha.\n\n{texto}"})
            acao = f"comentário na issue #{numero}"
        if simulacao:  # a simulação prova o registro e não deixa issue aberta
            gh.api(f"issues/{numero}/comments", "POST", {"body": "Simulação concluída: registro comprovado. Fechada automaticamente."})
            gh.api(f"issues/{numero}", "PATCH", {"state": "closed", "state_reason": "completed"})
            acao += " e fechada (simulação)"
        return acao
    if numero is not None:
        gh.api(f"issues/{numero}/comments", "POST", {"body": f"Regressão integral verde de novo.\n\nExecução: {run_url}\nCommit testado: `{sha}`\n\n{historico}"})
        gh.api(f"issues/{numero}", "PATCH", {"state": "closed", "state_reason": "completed"})
        return f"issue #{numero} fechada (execução verde)"
    return "verde, sem issue aberta"


def main(env=None, gh=None):
    env = os.environ if env is None else env
    repo = env["GITHUB_REPOSITORY"]
    gh = gh or GitHub(repo)
    simular = env.get("SIMULAR_DOMINIO", "").strip()
    falhas = dominios_com_falha(json.loads(env["NEEDS"]), simular)
    run_id = env.get("GITHUB_RUN_ID", "0")
    run_url = f"{env.get('GITHUB_SERVER_URL', 'https://github.com')}/{repo}/actions/runs/{run_id}"
    sha = env.get("GITHUB_SHA", "")
    historico = estabilidade(gh.api(f"actions/workflows/{WORKFLOW}/runs?event=schedule&status=completed&per_page={HISTORICO}")["workflow_runs"])
    tabela = [] if simular else duracoes_jobs(gh.api(f"actions/runs/{run_id}/jobs?per_page=100")["jobs"])
    resumo = corpo("Regressão integral" + (" (simulação)" if simular else ""), falhas, run_url, sha, historico, tabela)
    if env.get("GITHUB_STEP_SUMMARY"):
        with open(env["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as arquivo:
            arquivo.write(resumo)
    print(resumo)
    if env.get("REGISTRAR") != "true":
        print("Fora da main: sem escrita em issues.")
    else:
        print(registrar(gh, falhas, bool(simular), run_url, sha, historico, tabela))
    # A falha da regressão fica visível no run; a simulação é um sucesso do registro.
    return 1 if falhas and not simular else 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except ValueError as erro:
        print(f"Erro: {erro}", file=sys.stderr)
        sys.exit(2)
