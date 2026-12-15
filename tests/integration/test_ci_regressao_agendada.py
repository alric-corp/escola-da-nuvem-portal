"""Regressão integral agendada (#221): contrato do workflow e do registro de falhas.

Sem rede e sem AWS. O workflow regressao-integral.yml roda todas as suítes do ci.yml fora do caminho crítico dos PRs. Os
testes recusam: gatilho de PR ou push, permissão de escrita fora do job de registro, divergência de comandos em relação
ao ci.yml, e issue duplicada a cada falha repetida. Cada contrato tem um mutante, rodado um por vez com timeout curto.
"""
import contextlib
import importlib.util
import io
import json
import re
import signal
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github/workflows/regressao-integral.yml"
SCRIPT = ROOT / "scripts/ci/regressao_relatorio.py"
SUITES = ["backend-tests", "frontend-unit", "frontend-browser", "frontend-release-mutations", "terraform-tests", "bootstrap-tests"]
MUTANT_TIMEOUT = 10


def parse_yaml(text):
    """YAML como objeto, pelo parser do Playwright fixado (o mesmo de test_frontend_release_head.py); o CI não instala PyYAML."""
    script = ("import bundle from 'playwright-core/lib/utilsBundle'; import { readFileSync } from 'node:fs';"
              "process.stdout.write(JSON.stringify(bundle.yaml.parse(readFileSync(0, 'utf8'))));")
    saida = subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, input=text, capture_output=True, text=True, check=True, timeout=60)
    return json.loads(saida.stdout)


def triggers(doc):
    return doc.get("on")


def commands(job):
    return [step.get("run") or step.get("uses") for step in job["steps"] if "run" in step or "uses" in step]


def workflow_violations(text, ci_text, ruleset_text):
    """Violações do contrato do workflow (lista vazia = contrato cumprido)."""
    doc, ci = parse_yaml(text), parse_yaml(ci_text)
    problems = []
    on = triggers(doc) or {}
    if set(on) != {"schedule", "workflow_dispatch"}:
        problems.append(f"gatilhos devem ser só schedule e workflow_dispatch: {sorted(map(str, on))}")
    crons = [item.get("cron", "") for item in on.get("schedule") or []]
    if len(crons) != 1 or not re.fullmatch(r"\d{1,2} \d{1,2} \* \* \*", crons[0]):
        problems.append(f"agenda diária única esperada: {crons}")
    if doc.get("permissions") != {"contents": "read"}:
        problems.append(f"permissões do workflow: {doc.get('permissions')}")
    if re.search(r"secrets\.|id-token|pull_request_target|configure-aws-credentials", text):
        problems.append("segredo, OIDC ou pull_request_target no workflow")
    concurrency = doc.get("concurrency") or {}
    if concurrency.get("cancel-in-progress") is not False or not concurrency.get("group"):
        problems.append("concorrência própria sem cancelar a execução em andamento")
    if doc.get("name") == ci.get("name"):
        problems.append("o nome do workflow não pode repetir o do CI dos PRs")
    jobs = doc["jobs"]
    if set(jobs) != set(SUITES) | {"registro"}:
        problems.append(f"jobs inesperados: {sorted(jobs)}")
    for name in SUITES:
        job, original = jobs.get(name), ci["jobs"][name]
        if job is None:
            continue
        if "permissions" in job or "needs" in job or "simular_dominio" not in str(job.get("if")):
            problems.append(f"{name}: sem permissions/needs e com a guarda da simulação")
        if commands(job) != commands(original):
            problems.append(f"{name}: passos diferentes do ci.yml")
        for chave in ("runs-on", "container", "strategy", "timeout-minutes", "defaults"):
            if job.get(chave) != original.get(chave):
                problems.append(f"{name}: {chave} diferente do ci.yml")
    registro = jobs.get("registro") or {}
    if registro.get("permissions") != {"contents": "read", "actions": "read", "issues": "write"}:
        problems.append(f"permissões do registro: {registro.get('permissions')}")
    if "always()" not in str(registro.get("if")) or set(registro.get("needs") or []) != set(SUITES):
        problems.append("registro precisa de always() e de todas as suítes")
    env = (registro.get("steps") or [{}])[-1].get("env", {})
    if "toJSON(needs)" not in str(env.get("NEEDS", "")) or "refs/heads/main" not in str(env.get("REGISTRAR", "")):
        problems.append("registro sem NEEDS ou sem a guarda da main")
    if "regressao_relatorio.py" not in str((registro.get("steps") or [{}])[-1].get("run")):
        problems.append("registro não executa o script")
    for name, job in jobs.items():
        if name != "registro" and "write" in json.dumps(job.get("permissions", {})):
            problems.append(f"{name}: escrita fora do registro")
    ruleset = ruleset_text
    for job_name in [doc["name"], registro.get("name", "?")]:
        if job_name in ruleset:
            problems.append(f"{job_name} não pode ser check obrigatório")
    if triggers(ci) != {"pull_request": {"branches": ["main"], "types": ["opened", "synchronize", "reopened"]}}:
        problems.append("o ci.yml dos PRs mudou de gatilho")
    return problems


def load_module(source):
    spec = importlib.util.spec_from_loader("regressao_relatorio_teste", loader=None)
    module = importlib.util.module_from_spec(spec)
    exec(compile(source, str(SCRIPT), "exec"), module.__dict__)
    return module


class FakeGH:
    def __init__(self, issues=(), runs=()):
        self.issues = [dict(item) for item in issues]
        self.runs = list(runs)
        self.writes = []

    def api(self, caminho, metodo="GET", campos=None):
        if metodo == "GET" and caminho.startswith("issues?"):
            return [{"number": i["number"], "title": i["title"], **({"pull_request": {}} if i.get("pr") else {})} for i in self.issues if i["state"] == "open"]
        if metodo == "GET" and "/runs?" in caminho:
            return {"workflow_runs": self.runs}
        if metodo == "GET" and caminho.endswith("/jobs?per_page=100"):
            return {"jobs": [{"name": "Backend", "conclusion": "success", "started_at": "2026-12-15T06:17:00Z", "completed_at": "2026-12-15T06:27:00Z"}]}
        self.writes.append((metodo, caminho, campos))
        if metodo == "POST" and caminho == "issues":
            numero = 100 + len(self.issues)
            self.issues.append({"number": numero, "title": campos["title"], "state": "open"})
            return {"number": numero}
        if metodo == "PATCH":
            numero = int(caminho.split("/")[1])
            for item in self.issues:
                if item["number"] == numero:
                    item["state"] = campos["state"]
        return {}


def needs(**resultados):
    base = {job: {"result": "success"} for job in ("backend-tests", "frontend-unit", "frontend-browser", "frontend-release-mutations", "terraform-tests", "bootstrap-tests")}
    for job, resultado in resultados.items():
        base[job.replace("_", "-")] = {"result": resultado}
    return json.dumps(base)


def env(**extra):
    return {"GITHUB_REPOSITORY": "o/r", "GITHUB_RUN_ID": "9", "GITHUB_SHA": "a" * 40, "REGISTRAR": "true", "NEEDS": needs(), **extra}


def script_problems(mod):
    """Cenários do registro. Lista vazia = comportamento correto."""
    problems = []
    saida = contextlib.redirect_stdout(io.StringIO())
    saida.__enter__()

    def esperar(condicao, texto):
        if not condicao:
            problems.append(texto)

    gh = FakeGH()
    esperar(mod.main(env(NEEDS=needs()), gh) == 0 and not gh.writes, "execução verde não escreve")
    gh = FakeGH()
    esperar(mod.main(env(NEEDS=needs(terraform_tests="failure", frontend_browser="cancelled")), gh) == 1, "falha deve sair com 1")
    criada = [w for w in gh.writes if w[1] == "issues"]
    esperar(len(criada) == 1 and "frontend-navegador" in criada[0][2]["body"] and "terraform" in criada[0][2]["body"], "issue com os domínios afetados")
    mod.main(env(NEEDS=needs(terraform_tests="failure")), gh)
    esperar(len([w for w in gh.writes if w[1] == "issues"]) == 1 and any("/comments" in w[1] for w in gh.writes), "falha repetida comenta e não abre outra issue")
    mod.main(env(), gh)
    esperar(all(i["state"] == "closed" for i in gh.issues), "execução verde fecha a issue real")
    esperar(mod.dominios_com_falha(json.loads(needs(backend_tests="skipped"))) == ["backend"], "job ignorado conta como falha")
    gh = FakeGH(issues=[{"number": 5, "title": mod.TITULO_FALHA, "state": "open", "pr": True}])
    mod.main(env(NEEDS=needs(backend_tests="failure")), gh)
    esperar(any(w[1] == "issues" for w in gh.writes), "pull request de mesmo título não conta como issue")
    gh = FakeGH()
    esperar(mod.main(env(NEEDS=needs(), SIMULAR_DOMINIO="bootstrap"), gh) == 0, "simulação sai com 0")
    esperar(any(w[1] == "issues" and w[2]["title"] == mod.TITULO_SIMULACAO for w in gh.writes) and all(i["state"] == "closed" for i in gh.issues), "simulação registra e fecha na issue própria")
    gh = FakeGH()
    mod.main(env(NEEDS=needs(backend_tests="failure"), REGISTRAR="false"), gh)
    esperar(not gh.writes, "fora da main não escreve em issues")
    try:
        mod.main(env(SIMULAR_DOMINIO="nada"), FakeGH())
        problems.append("domínio de simulação desconhecido deve falhar")
    except ValueError:
        pass
    runs = [{"conclusion": "success", "run_started_at": "2026-12-14T06:17:00Z", "updated_at": "2026-12-14T07:17:00Z"},
            {"conclusion": "failure", "run_started_at": "2026-12-13T06:17:00Z", "updated_at": "2026-12-13T06:47:00Z"}]
    texto = mod.estabilidade(runs)
    esperar("1 verdes (50%)" in texto and "mediana 45.0 min" in texto and "máxima 60.0 min" in texto, f"estabilidade e duração: {texto}")
    saida.__exit__(None, None, None)
    return problems


class WorkflowContractTests(unittest.TestCase):
    def setUp(self):
        self.text = WORKFLOW.read_text(encoding="utf-8")
        self.ci = (ROOT / ".github/workflows/ci.yml").read_text(encoding="utf-8")
        self.ruleset = (ROOT / ".github/rulesets/main.json").read_text(encoding="utf-8")

    def test_workflow_meets_contract(self):
        self.assertEqual(workflow_violations(self.text, self.ci, self.ruleset), [])

    def test_ci_suites_all_covered(self):
        ci_jobs = {name for name, job in parse_yaml(self.ci)["jobs"].items() if "container" in job or name in SUITES}
        self.assertTrue(set(SUITES) <= ci_jobs)
        heavy = {name for name, job in parse_yaml(self.ci)["jobs"].items() if "FULL_CI" in str(job.get("if", ""))}
        self.assertEqual(heavy, set(SUITES))

    def test_workflow_mutants_are_killed_one_at_a_time(self):
        def sub(antigo, novo):
            def mutar(texto):
                self.assertIn(antigo, texto)
                return texto.replace(antigo, novo, 1)
            return mutar

        mutantes = {
            "gatilho_pull_request": sub("on:\n  schedule:", "on:\n  pull_request:\n  schedule:"),
            "gatilho_push": sub("  workflow_dispatch:\n    inputs:", "  push:\n  workflow_dispatch:\n    inputs:"),
            "gatilho_workflow_run": sub("  workflow_dispatch:\n    inputs:", "  workflow_run:\n  workflow_dispatch:\n    inputs:"),
            "sem_agenda": sub('    - cron: "17 6 * * *"', "    - cron: \"17 6 * * 1\""),
            "permissao_global_escrita": sub("permissions:\n  contents: read\n\njobs:", "permissions:\n  contents: write\n\njobs:"),
            "registro_sem_issues": sub("      issues: write\n", ""),
            "registro_com_pull_requests": sub("      issues: write\n", "      issues: write\n      pull-requests: write\n"),
            "suite_com_escrita": sub("  backend-tests:\n    name:", "  backend-tests:\n    permissions:\n      issues: write\n    name:"),
            "registro_sem_always": sub("    if: ${{ always() }}", "    if: ${{ success() }}"),
            "registro_sem_guarda_main": sub("${{ github.ref == 'refs/heads/main' }}", "true"),
            "cancela_em_andamento": sub("cancel-in-progress: false", "cancel-in-progress: true"),
            "mesmo_nome_do_ci": sub("name: Regressão integral agendada", "name: CI"),
            "segredo": sub("GH_TOKEN: ${{ github.token }}", "GH_TOKEN: ${{ secrets.TOKEN }}"),
            "suite_removida": sub("  bootstrap-tests:", "  bootstrap-removido:"),
            "comando_divergente": sub("run: python -m unittest discover -s backend", "run: python -m unittest discover -s backend -k nada"),
            "imagem_divergente": sub("options: --user 1001", "options: --user 0"),
            "sem_guarda_simulacao": sub("  frontend-unit:\n    name: \"Frontend: unitários e mutações de interface\"\n    if: ${{ !inputs.simular_dominio }}", "  frontend-unit:\n    name: \"Frontend: unitários e mutações de interface\""),
            "suite_depende_de_job": sub("  terraform-tests:\n    name: \"Terraform: testes completos\"\n", "  terraform-tests:\n    name: \"Terraform: testes completos\"\n    needs: backend-tests\n"),
        }
        for nome, mutar in mutantes.items():
            with self.subTest(mutante=nome):
                self.assertNotEqual(workflow_violations(mutar(self.text), self.ci, self.ruleset), [], f"mutante sobrevivente: {nome}")

    def test_ci_and_ruleset_mutants_are_killed(self):
        self.assertNotEqual(workflow_violations(self.text, self.ci.replace("  pull_request:", "  push:\n  pull_request:", 1), self.ruleset), [])
        self.assertNotEqual(workflow_violations(self.text, self.ci, self.ruleset + "Regressão integral agendada"), [])
        self.assertNotEqual(workflow_violations(self.text, self.ci, self.ruleset + "Regressão: registro, estabilidade e duração"), [])


class ReportScriptTests(unittest.TestCase):
    def setUp(self):
        self.source = SCRIPT.read_text(encoding="utf-8")

    def test_script_behaviour(self):
        self.assertEqual(script_problems(load_module(self.source)), [])

    def test_script_mutants_are_killed_one_at_a_time_with_short_timeout(self):
        mutantes = {
            "duplica_issue": ('            if item["title"] == titulo and "pull_request" not in item:', "            if False:"),
            "nao_fecha_no_verde": ('        gh.api(f"issues/{numero}", "PATCH", {"state": "closed", "state_reason": "completed"})\n        return f"issue #{numero} fechada', '        return f"issue #{numero} fechada'),
            "pr_conta_como_issue": ('if item["title"] == titulo and "pull_request" not in item', 'if item["title"] == titulo'),
            "skipped_vale_sucesso": ('needs[job].get("result") != "success"', 'needs[job].get("result") not in ("success", "skipped")'),
            "escreve_fora_da_main": ('if env.get("REGISTRAR") != "true":', 'if False:'),
            "simulacao_na_issue_real": ("titulo = TITULO_SIMULACAO if simulacao else TITULO_FALHA", "titulo = TITULO_FALHA"),
            "simulacao_nao_fecha": ('        if simulacao:  # a simulação', '        if False:  # a simulação'),
            "simulacao_sai_com_erro": ("return 1 if falhas and not simular else 0", "return 1 if falhas else 0"),
            "falha_sai_com_zero": ("return 1 if falhas and not simular else 0", "return 0"),
            "dominio_desconhecido_aceito": ('        if simular not in DOMINIOS.values():', "        if False:"),
            "sem_dominios_no_corpo": ('lista = "\\n".join(f"- {d}" for d in falhas) if falhas else "- nenhum"', 'lista = "- nenhum"'),
            "mediana_vira_maxima": ("statistics.median(duracoes)", "max(duracoes)"),
        }

        def estouro(*_):
            raise TimeoutError

        signal.signal(signal.SIGALRM, estouro)
        for nome, (antigo, novo) in mutantes.items():
            with self.subTest(mutante=nome):
                self.assertIn(antigo, self.source)
                signal.alarm(MUTANT_TIMEOUT)
                try:
                    achados = script_problems(load_module(self.source.replace(antigo, novo, 1)))
                except (TimeoutError, ValueError, KeyError, TypeError):
                    achados = ["quebrou ou estourou o tempo"]
                finally:
                    signal.alarm(0)
                self.assertNotEqual(achados, [], f"mutante sobrevivente: {nome}")


if __name__ == "__main__":
    unittest.main()
