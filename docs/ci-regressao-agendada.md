# Regressão integral agendada (CI/CD V3, F8, #221)

Rede de segurança dos modos parciais do CI (F4, #217). Roda todas as suítes do `ci.yml` na `main`, uma vez por dia, fora
do caminho crítico dos PRs. Workflow: `.github/workflows/regressao-integral.yml`.

## O que é e o que não é

| Item | Regra |
|---|---|
| Gatilhos | `schedule` (06:17 UTC, todo dia) e `workflow_dispatch`. Nenhum `push`, `pull_request` nem `workflow_run`. |
| Check obrigatório | Não. O ruleset da `main` continua exigindo só os checks do `ci.yml`. O nome do workflow é outro. |
| Gate de deploy | Não lê esta regressão. Ela não certifica nem bloqueia publicação. |
| `ci.yml` | Não muda. |
| Permissões | `contents: read` no workflow e nos jobs de suíte. `actions: read` também em `backend-tests` (baseline do catálogo) e em `registro`, que ainda tem `issues: write`. Sem segredos, sem OIDC, sem AWS. |
| Concorrência | Grupo próprio, sem cancelar a execução em andamento. |

## Suítes

Os jobs `backend-tests`, `frontend-unit`, `frontend-browser` (3 shards), `frontend-release-mutations` (3 shards),
`terraform-tests` e `bootstrap-tests` repetem runner, contêiner, matriz, passos e comandos do `ci.yml`, sem o
classificador (sempre integral). `tests/integration/test_ci_regressao_agendada.py` compara os dois arquivos e falha se um
comando divergir. O teste compara o job inteiro (passos com `with`, `env`, `working-directory`, runner, contêiner, matriz,
timeout), menos `if`, `needs` e os nomes dos passos, e proíbe `continue-on-error` em qualquer ponto do workflow. Ao mudar um
job do `ci.yml`, o mesmo ajuste vale aqui.

Única diferença deliberada: a baseline da projeção dos simulados em `backend-tests`. No PR ela é `HEAD^1` (a base do merge).
Na regressão, `HEAD^1` seria só o commit anterior da `main`; o passo `baseline` usa o head da última execução agendada
verde, que cobre todos os commits desde então, e cai para `HEAD^1` na primeira execução, se a consulta falhar ou se o commit
não estiver no histórico. O teste confere o passo e exige que o catálogo use a baseline calculada.

## Registro de falha

O job `registro` roda sempre (`always()`) e chama `scripts/ci/regressao_relatorio.py`.

- Job com resultado diferente de `success` (falha, cancelado ou ignorado) conta como falha do domínio:
  `backend`, `frontend-unidade`, `frontend-navegador`, `frontend-release`, `terraform` ou `bootstrap`.
- Falha: abre a issue **Regressão integral agendada: falha**, com domínios, link da execução, commit testado, estabilidade e
  duração por job. Enquanto essa issue estiver aberta, falhas repetidas viram comentário nela.
- Execução verde: comenta e fecha a issue aberta.
- Só escreve em issues quando a execução é da `main`. Em outra referência, apenas o resumo da execução.
- A execução termina vermelha quando há falha, para ficar visível em Actions.

## Estabilidade e duração

O resumo de cada execução (e o corpo da issue) traz a taxa de sucesso, a duração mediana e a máxima das últimas 14 execuções
agendadas concluídas, e a duração de cada job da execução atual.

## Simulação de falha

`workflow_dispatch` com `simular_dominio` preenchido (um dos domínios acima) não roda as suítes. Registra a falha simulada
na issue **Regressão integral agendada: simulação de falha**, comenta, fecha e termina verde. Serve para provar o registro
sem tocar na issue real.

## Execução manual

Actions, Regressão integral agendada, Run workflow, na `main`, com `simular_dominio` vazio.

## Limites

- `schedule` e `workflow_dispatch` só existem para o arquivo na branch padrão: a primeira execução real é depois do merge.
- O GitHub pode atrasar ou pular execuções agendadas em horários de pico, e desativa agendamentos de repositório sem
  atividade por 60 dias.
- `tests/browser-shards.json` e o `ci.yml` são fonte única dos shards e comandos; este workflow os reutiliza por cópia.
