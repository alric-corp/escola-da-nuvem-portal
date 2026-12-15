# CI do PR e conteúdo autorizado para deploy

O CI completo roda apenas em `pull_request` para `main` (abertura, atualização e reabertura), com os quatro checks existentes. Cada job faz checkout explícito de `github.sha` — o merge temporário do PR — e verifica `git rev-parse HEAD`. O SHA e o número do PR constam no nome desse passo, consultável pela API de jobs do GitHub.

No `push/main`, o deploy não repete as suítes: identifica o PR efetivamente integrado, consulta o CI `pull_request` mais recente do head do PR e os quatro jobs bem-sucedidos da tentativa final do run, aceitando os jobs reaproveitados de um rerun parcial legítimo quando a procedência de cada um é provada (próximo parágrafo). Confere o SHA testado registrado pelos quatro passos contra o commit Git, seus pais (base + head do PR) e a árvore do commit integrado. A árvore inteira precisa coincidir. Se a base mudou mas a árvore integral é idêntica, o gate registra explicitamente essa equivalência; mudança de conteúdo bloqueia. O SHA da branch, do merge temporário e do merge final podem diferir; igualdade de nomes ou um artefato autodeclarado não substitui essas verificações.

**Rerun parcial.** Decisão do Owner (missão de 14/12/2026, registrada na [#213](https://github.com/alric-corp/escola-da-nuvem-portal/issues/213#issuecomment-7705753584)): um rerun parcial legítimo (**Re-run failed jobs** ou **Re-run all jobs**) é aceito sem exigir que todos os jobs aprovados tenham rodado na mesma tentativa. Recusa-se resultado obsoleto, evidência de outro SHA e aprovação antiga que esconda falha posterior. O gate aceita um job reaproveitado só se: o run é o mais recente do head do PR, `completed` e `success`; o job é do mesmo run, terminou com success e consta, com o mesmo início e fim, numa tentativa anterior em que de fato executou, dentro da janela entre o início da tentativa 1 e o início da tentativa final (folga de relógio de 60 s) e sem execução posterior do mesmo job; os jobs executados e reaproveitados provam o mesmo checkout (SHA, PR, merge temporário com o head do PR como segundo pai e árvore final igual à testada); um agregador obrigatório só é reaproveitado se nenhum job de que ele depende rodou na tentativa final; a classificação rodou ou veio de tentativa com recibo idêntico. O resumo do passo do gate lista cada job reaproveitado e a tentativa de origem. O contrato de jobs, o checkout testado e o recibo de classificação continuam sendo conferidos em todos os jobs, executados ou reaproveitados, porque o GitHub não garante que um job reaproveitado testou o mesmo checkout.

Se a base mudou e a árvore integrada difere da árvore testada, o deploy recusa. Para prevenir o bloqueio, atualize o PR aberto com a `main` e aguarde o CI da combinação antes de integrar. Após o merge, siga a recuperação do runbook. [Falhas e diagnóstico do deploy](../infra/FRONTEND-RELEASES.md#falhas-e-diagnóstico)

Disparos manuais preservam inputs/aprovação externa de publicação e HEAD atual. Revisões antigas sem o novo passo podem usar exclusivamente a evidência histórica de CI `push/main` se o `ci.yml` daquela revisão realmente contém o gatilho legado. Esse caminho não autoriza a main nova sem evidência do PR. Baseline, releases antigas, hash OpenAPI e confirmação de rollback permanecem preservados.

Nenhum ruleset, environment, kill switch ou recurso AWS é alterado por esta implementação. A concorrência do deploy continua sem cancelar produção; somente CI obsoleto do mesmo PR é cancelado.

## Recorte de duração e validação

Referência saudável observada, sem reexecutar: [CI 39825458138](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/39825458138), `push/main` de `142d4fa2150cece27cdc65a29f6b358dd3d9c6c3`, 22/10/2026. Duração entre início/fim de cada job (sem fila):

| Job | Duração |
|---|---:|
| Backend | 3min31s |
| Frontend | 10min27s |
| Terraform | 2min43s |
| Bootstrap | 1min08s |

No modelo novo esses quatro jobs rodam no PR, sem a segunda execução após merge. Não se promete redução de duração de cada suíte; o deploy mantém build/validações específicas da release, OIDC, publicação, ativação e smoke. Timeouts 30/5/5 e intérpretes do PR #16 permanecem. As medições desta referência não estimam latência AWS nem o tempo futuro de cada deploy.

Testes controlados: `test_ci_pr_approval.py` cobre IDs distintos com árvore igual, primeiro merge da transição, PR/CI incorretos, quatro jobs do run final, checkouts divergentes, base/árvore diferentes, falhas HTTP, paginação, squash e recuperação histórica. `test_ci_rerun_approval.py` cobre o rerun parcial: aceita o válido (sintético e a captura real do run 49148722873) e recusa checkout de outro SHA, tentativa 1 verde com a 2 falha, sucesso antigo escondendo falha posterior, rerun em andamento, job ausente ou pendente, evidência de outro run, janela de tempo e agregador ou recibo incoerentes. O simulador executa o gate do workflow real e prova que uma árvore divergente não alcança build/OIDC/publicação. Mutações removem individualmente as guardas, sem acessar produção.

A prova depende de a API ainda conseguir ler o run, os jobs e o commit temporário testado. Ausência/expiração da evidência bloqueia, não aprova por inferência. A retenção de artefatos não participa desta decisão. Rebase/squash só é aceito quando o PR integrado, o head de origem, o merge temporário testado e a árvore integral final podem ser comprovados; ausência dessas referências não é inferida como equivalência.

Referências oficiais: [evento pull_request e GITHUB_SHA do merge temporário](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request), [API de runs](https://docs.github.com/en/rest/actions/workflow-runs) e [API de jobs/tentativas](https://docs.github.com/en/rest/actions/workflow-jobs).
