# Releases do frontend pelo GitHub Actions

Publicação versionada do frontend: releases imutáveis em `releases/<id>/` e um `index.html` ponteiro na raiz. O workflow [`deploy-frontend.yml`](../.github/workflows/deploy-frontend.yml) publica **automaticamente** cada push na `main` cuja árvore foi aprovada no CI do PR integrado e oferece operações manuais para recuperação.

**Estado verificado em 21/10/2026 (Brasília): ativo.** A `main` após o PR #13, `c62f924033b6ea44cd09c4c1094b1a88610d2fa3`, passou os quatro checks no [CI 39692747676](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/39692747676) e foi publicada/ativada pelo [deploy automático 39694238148](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/39694238148), release `c62f924033b6-b17c56bb10be`, com invalidação concluída e smoke público aprovado. `FRONTEND_DEPLOY_ENABLED=true` foi confirmado nessa verificação. Isso comprova a entrega estática, sem substituir QA autenticado real.

Este é o runbook vigente do frontend. Os [pré-requisitos](#pré-requisitos-uma-vez-pelo-owner) e a [migração da C7.3](#primeira-publicação-migração-da-c73) já foram cumpridos no ambiente atual; seus procedimentos iniciais permanecem como referência. O script [`scripts/deploy_frontend.sh`](../scripts/deploy_frontend.sh) é legado e não integra o fluxo normal de releases.

O contrato está em [`.github/scripts/frontend_release.py`](../.github/scripts/frontend_release.py); a role, em [`cicd-bootstrap/`](cicd-bootstrap/README.md).

## Por que releases

No layout plano, um navegador com o `index.html` ou módulos em cache pode combinar arquivos de versões diferentes. Um import nomeado que não existe mais impede o portal de abrir (P2, [docs/arquitetura.md](../docs/arquitetura.md#deploy-seguro-de-módulos)).

Na release:
- todo JS e CSS vem de `releases/<id>/`;
- a config é lida relativa ao módulo (`new URL("./config.json", import.meta.url)`);
- o documento continua em `/`, e com ele o callback do Cognito, `?turma=` e `location.pathname`;
- uma página aberta segue inteira na própria release, porque nenhuma release é sobrescrita ou apagada.

```
/index.html                     ponteiro (no-cache); único objeto reescrito, sempre com If-Match
/config.json, /logo.png         raiz legada: lidos pela baseline e pelo logo; a pipeline nunca escreve neles
/app.js, /pages/... (legado)    layout plano C7.3, preservado
/releases/<sha12>-<content12>/  release imutável: assets, [config.json], pointer.html, manifest.json
```

O `release_id` amarra commit, assets, config, rotas da API e builder. A baseline C7.3 (`1daab31`, fixada em [`.github/release/baseline.json`](../.github/release/baseline.json)) sempre gera `1daab314413e-59ca26f6e38c`.

## Deploy automático

```
PR para main (opened, synchronize, reopened)
  → CI completo: backend, integração, frontend/navegador, Terraform, bootstrap e mutações (quatro checks)
  → merge → push/main → Deploy do frontend, operação deploy:
      gate     sem AWS: PR efetivamente integrado, CI do PR + quatro jobs success da mesma tentativa,
               checkout Git testado e árvore integral equivalente ao merge final, HEAD atual, kill switch,
               environment restrito à main
      build    environment production, sem AWS: empacota, valida offline, contra o publicado e no Chromium
      publish  environment production, OIDC: revalida o pacote, publica releases/<id>/ (If-None-Match), ativa
               (index.html com If-Match), invalida / e /index.html, espera a conclusão e faz o smoke público
```

O resumo do job `publish` separa três estados:
- **invalidação solicitada**: o ID aparece no log e, se a espera estourar, na mensagem de erro;
- **invalidação concluída**: o status `Completed` foi lido no CloudFront;
- **publicação verificada**: o smoke confirmou no domínio público que a raiz serve o ponteiro da release e que cada arquivo tem os bytes e o MIME do manifesto.

O artefato `activation-<run>-<tentativa>` guarda o registro: release ativa, anterior, ETags, invalidação e smoke.

O gate ou o build impedem a publicação quando:
- o CI fica vermelho ou é cancelado;
- não há um PR integrado correspondente e CI pertinente, ou a combinação de base/head não foi testada;
- a `main` avança antes de uma escrita. O commit mais novo tem o próprio deploy;
- o kill switch está desligado;
- a config do environment difere da publicada. É preciso um `deploy` manual com `allow_config_change`.

A ativação também recusa o layout legado sem a migração inicial e uma release anterior à ativa. Nesses casos, os objetos podem já estar publicados em `releases/<id>/`, mas a release permanece inativa; não confundir publicação com ativação.

Concorrência: uma execução por vez (`frontend-production`), e uma execução em andamento nunca é cancelada. Entre as pendentes, o GitHub mantém só a mais nova: uma pendente mais antiga, inclusive um rollback manual, é cancelada se outro deploy entrar na fila.

## Operações manuais

Disparadas em Actions → *Deploy do frontend* → *Run workflow*, na `main`, com `expected_main_sha` igual ao SHA revisado. Se a `main` avançar antes da primeira escrita, a execução é recusada sem alterar nada: dispare de novo com o SHA atual (veja [Revalidação do HEAD da main](#revalidação-do-head-da-main)).

| `operation` | Faz | AWS |
|---|---|---|
| `prepare` (padrão) | Empacota e valida (offline, contra o publicado por HTTPS e no Chromium); artefato `release-<id>` | não |
| `verify` | Claims do token OIDC (sem o JWT) e leituras com a role; com `s3_probe`, sonda em `releases/_probe/<run>/` | leitura (sonda: escrita só no prefixo da sonda) |
| `publish` | `build` sem credencial, depois `publish` com OIDC: `releases/<id>/` com If-None-Match. **Não ativa** | escrita em `releases/` |
| `activate` | Ponteiro com If-Match, invalidação de `/` e `/index.html`, espera, smoke e registro | `index.html` e invalidação |
| `rollback` | Igual a `activate`, com as proteções de rollback | idem |
| `deploy` | O mesmo do automático: `publish` e, no mesmo job, a ativação da release recém-publicada (só para frente) | `releases/`, `index.html` e invalidação |

`source=baseline` só vale em `prepare`, `publish` e `deploy`. As operações `publish`, `activate`, `rollback` e `deploy`, inclusive o deploy automático, exigem aprovação da variable de repositório `FRONTEND_DEPLOY_ENABLED=true` no gate (kill switch).

### Aprovação do pacote nas publicações manuais da main

Em `workflow_dispatch` com `operation=publish` ou `deploy` e `source=main`, preencher também:

- `approved_release_id`: o ID completo do artefato previamente preparado e revisado;
- `approved_manifest_sha256`: SHA-256 completo dos **bytes** de `manifest.json` desse artefato.

Primeiro execute `prepare/source=main`, baixe o artefato e revise seu conteúdo. Calcule o hash com
`shasum -a 256 manifest.json`, sem reformatar o JSON. O hash do ZIP não substitui o hash do manifesto.
Os inputs são opcionais na interface porque `prepare`, `verify`, ativação e rollback não os exigem;
publicação/deploy manuais da main recusam valores ausentes, malformados ou divergentes.

O gate verifica os inputs e sua origem. Depois da construção e novamente após baixar o artefato,
antes do OIDC, a pipeline confere source SHA completo, mode `modern`, ID recalculado/produzido/aprovado
e hash do manifesto. O publicador reconfere o evento original do runner e a aprovação dos mesmos bytes
em memória que serão enviados, imediatamente antes do primeiro `PutObject`, preservando a guarda de HEAD.
Não existe input para dispensar essa validação. Uma recusa produz zero chamadas de `PutObject`.

O automático (`push/main`) continua sem inputs de aprovação humana: aceita a evidência do CI
`pull_request` do PR efetivamente integrado. O workflow do checkout testado define se o gate espera os quatro
jobs do CI serial histórico ou o contrato classificado (ver [docs/ci-paralelizacao.md](../docs/ci-paralelizacao.md)).
Cada job listado precisa ter sido executado na tentativa final ou ser reaproveitado de uma tentativa anterior do mesmo run
com procedência provada (rerun parcial legítimo, regra em [docs/ci-pr-evidence.md](../docs/ci-pr-evidence.md)). Após uma falha,
**Re-run failed jobs** e **Re-run all jobs** servem; resultado obsoleto ou de outro SHA é recusado.
Cada checkout é explicitamente `github.sha` (merge temporário), verificado por `git rev-parse HEAD`;
a API de jobs registra SHA e número do PR no nome desse passo. O gate cruza isso com o commit Git (pais base/head)
e a árvore inteira do merge final. SHA da branch, merge temporário e merge final podem diferir.

Se a base mudou e a árvore integral é idêntica, o gate registra a equivalência. Se o conteúdo integrado
difere da árvore testada, o deploy bloqueia. Para evitar a recusa, atualize o PR aberto com a `main`
depois de outros merges, aguarde os quatro checks no novo checkout e confira a base antes de integrar.
A concorrência do CI cancela somente execuções ultrapassadas do mesmo PR.

Operações manuais mantêm suas aprovações e a prova do PR. Para uma revisão histórica cujo `ci.yml`
ainda declarava `push/main`, aceita-se o CI histórico desse SHA com os quatro jobs success; a main
nova não pode usar essa compatibilidade para dispensar evidência. Baseline, releases antigas e rollback
continuam preservados. Detalhes e limitações em [CI e evidência do PR](../docs/ci-pr-evidence.md).
`source=baseline` continua preso a `baseline.json`; não pode publicar um pacote moderno.

No fluxo manual de publicação da main, qualquer novo commit exige uma nova preparação e revisão: source SHA, Release ID, manifesto e
ponteiro mudam. Compare os hashes/tamanhos/MIME/cache de cada asset,
configuração, imports, caminhos e rotas com a referência histórica. Separe essas verificações das mudanças
de identidade e ponteiro; não presuma equivalência. Essa aprovação do pacote não habilita o kill switch nem comprova QA autenticado.
O deploy automático segue o CI verde sem essa preparação ou aprovação manual.

### Revalidação do HEAD da main

O HEAD atual de `refs/heads/main` é lido na API do GitHub (`GET /repos/{repo}/git/ref/heads/main`, com o `GITHUB_TOKEN` do job e `contents: read`). Ele precisa ser igual, nos 40 hex, ao `GITHUB_SHA` e ao SHA esperado (o `expected_main_sha` no manual, o commit integrado no automático):

| Verificação | Quando | Onde |
|---|---|---|
| A | No job `gate`, antes de qualquer job do environment | `check-deploy-gate.py --stage repository` |
| B | No primeiro passo de cada job do environment, depois da fila e da concorrência, e antes de artefato, dependência ou OIDC. No `publish`, é independente da verificação do `build` | `check-deploy-gate.py --stage environment` |
| C | Imediatamente antes da primeira escrita AWS: primeiro objeto da release, `index.html` ou invalidação, sonda | `main_head_guard` em `publish-release.py`, `activate-release.py`, `rollback-release.py` e `verify-access.py` |

Qualquer resposta que não prove a igualdade recusa a execução:
- HEAD diferente;
- HTTP diferente de 200 (401, 403, 404, 429 e 5xx);
- token ausente, rede ou timeout;
- JSON inválido;
- referência diferente de `refs/heads/main`;
- SHA ausente ou malformado.

**Janela residual:** entre a resposta da verificação C e a escrita no S3 (frações de segundo a poucos segundos) não há atomicidade possível. Uma integração na `main` exatamente nesse intervalo não é detectada. A release que seguir é a do commit verificado, íntegra e imutável, e o deploy seguinte, do novo HEAD, a substitui. As escritas condicionais (`If-None-Match` e `If-Match`) e a concorrência `frontend-production` continuam valendo.

## Pré-requisitos (uma vez, pelo owner)

**Configuração inicial já concluída no ambiente atual.** Esta lista documenta o contrato e o provisionamento inicial; não recrie a role, o environment ou o ruleset para cada merge. O estado dos settings deve ser conferido antes de intervenções operacionais, sem desabilitar o automático como etapa rotineira.

1. **Environment `production`**, configurado pela interface do GitHub, conforme a política de deploy automático:
   - *deployment branches and tags*: *Selected branches and tags*, só a regra `main`, do tipo branch. **Obrigatório**: o gate recusa um environment ausente, sem restrição, com outra branch, com curinga ou com tag. Sem o environment, o GitHub o criaria sem restrição no primeiro job; o gate, que roda antes, recusa;
   - *required reviewers*: **desativado**; sem timer de espera nem regras customizadas de aprovação de deployment. O deploy segue automaticamente o merge aprovado no CI do PR;
   - *prevent self-review* não se aplica sem revisores. A restrição de branch e environment também está na trust da role (`ref` = `refs/heads/main` e environment `production`) e no gate.
2. **Variables do environment**:
   - `AWS_ROLE_ARN`, `AWS_REGION`, `FRONTEND_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`;
   - `PUBLIC_ORIGIN`: `https://<domínio>`, sem barra final;
   - `FRONTEND_CONFIG_JSON`: `terraform output -json frontend_config`, numa linha.

   **Nenhum secret AWS**: o gate falha se `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` ou `AWS_SESSION_TOKEN` existirem.
3. **Bootstrap da role**, localmente e com credencial administrativa, conforme [cicd-bootstrap/README.md](cicd-bootstrap/README.md). O plan esperado é **2 to add** (role e policy inline). O state fica numa chave própria. A role nunca acessa state, e o workflow nunca roda Terraform. A trust não restringe o evento: o deploy automático (`push`) e o manual (`workflow_dispatch`) produzem o mesmo `sub` (environment `production`) e o mesmo `ref` (`refs/heads/main`).
4. **Kill switch**: a variable de repositório `FRONTEND_DEPLOY_ENABLED`. Fica `false` até a migração e depois `true`, que liga o deploy automático. Volta a `false` para congelar os deploys.
5. **Proteção da `main`**: PR obrigatório e somente os quatro checks do CI como critério de merge, sem aprovação humana ou Code Owners. Use o [ruleset mínimo abaixo](#governança-da-main-repositório-público).

Quem tem escrita no repositório integra na `main` e, com isso, publica; também pode disparar as operações manuais quando o kill switch está ligado. Quem é admin pode ainda ligar o kill switch e alterar o environment. Mantenha esse grupo restrito.

## Governança da main (repositório público)

**Decisão vigente de 19/10/2026:** toda alteração entra por Pull Request. A aprovação dos status checks do CI é o único critério obrigatório de merge. Não exigir aprovação humana, Code Owners ou aprovação manual de deployment. Esta decisão substitui recomendações anteriores de revisão humana obrigatória para merge ou deployment. O deploy automático após o merge aprovado no CI do PR permanece sujeito aos gates técnicos de segurança e aos pré-requisitos de ativação.

O arquivo [`.github/rulesets/main.json`](../.github/rulesets/main.json) é a definição versionada do ruleset; adicionar o arquivo ao Git não configura o GitHub. Na verificação de 21/10/2026, o ruleset `25416927` estava ativo e sem bypass, o environment `production` restrito à branch `main` e o automático habilitado. **Histórico:** no preflight de 19/10/2026, a `main` ainda estava sem proteção/ruleset e não havia environment nem variable `FRONTEND_DEPLOY_ENABLED`. A configuração inicial abaixo já foi concluída; esta revisão documental não altera settings, visibilidade, AWS ou kill switch.

Configuração mínima:

- Enforcement **Active**, alvo somente `refs/heads/main`, sem atores de bypass (inclusive administradores e integrações).
- **Require a pull request before merging**; **0** aprovações. Desativar Code Owners, aprovação do último push, descarte de aprovações e resolução obrigatória de conversas.
- **Require status checks to pass**, com os quatro nomes exatos abaixo e origem **GitHub Actions** (`integration_id=15368`, confirmado na API). Não marcar *Require branches to be up to date before merging*: não há esse critério adicional na decisão.
- Bloquear exclusão e force push para preservar a `main` e seu histórico. Não exigir assinaturas, histórico linear, merge queue ou deployments bem-sucedidos.

| Status check obrigatório (nome exato) | Job em `ci.yml` |
|---|---|
| `Backend (Python + Moto)` | `python` (agregador de `backend-tests`) |
| `Frontend (Node + Playwright)` | `node` (agregador de `frontend-unit`, `frontend-browser` e `frontend-release-mutations`) |
| `Terraform (fmt, validate, test)` | `terraform` (agregador de `terraform-tests`) |
| `Bootstrap do deploy do frontend (fmt, validate, test)` | `cicd-bootstrap` (agregador de `bootstrap-tests`) |

Todos são jobs do workflow **CI**, executados em `pull_request` (inclusive Draft e fork), sem filtros de paths/branches nem `continue-on-error`. Os quatro checks são agregadores (`needs` e `if: always()`, para que falha ou cancelamento de uma parte nunca vire "skipped"). Um job de classificação decide `FULL_CI` (suítes completas, com shards) ou `DOCS_ONLY` (só validação documental); o gate de deploy exige todas as partes do modo na mesma tentativa e reclassifica `DOCS_ONLY` pela árvore. O deploy automático pula a publicação (`NO_DEPLOY`) quando o conteúdo construído é idêntico ao da release ativa (ver [docs/ci-paralelizacao.md](../docs/ci-paralelizacao.md)).

Não usar `[skip ci]` nem adicionar filtros de caminhos ao CI obrigatório: um workflow ignorado pode deixar checks permanentemente pendentes, como explica a [documentação do GitHub](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks). Se os jobs forem renomeados, atualizar o ruleset junto e confirmar os novos contextos num PR antes de exigi-los. As [regras de status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#require-status-checks-to-pass-before-merging) permitem fixar a origem no app GitHub Actions.

No repositório público, o CI de PR usa somente `contents: read`, sem credenciais AWS, OIDC ou secrets de produção. Contribuições de forks seguem as permissões e eventual liberação de execução do GitHub Actions para contribuidores externos; isso não é aprovação de merge ou deployment. Não usar `pull_request_target` para executar código do PR com privilégios. O deploy automático inicia em `push/main` e exige pela API um PR integrado correspondente, seus quatro checks e o checkout testado com árvore integral equivalente ao merge final. Não executa código de PR com credenciais. OIDC restrito ao environment/branch, IAM de menor privilégio, rejeição de chaves estáticas e falha fechada continuam obrigatórios.

### Checklist de configuração inicial (já concluída)

**Referência da configuração inicial, já concluída; não repetir antes dos próximos merges.** Na implantação inicial, o administrador configurou a governança nesta ordem, mantendo a publicação desabilitada até a validação e migração. Arquivos versionados não aplicam settings; estes passos não são necessários ao deploy normal:

1. **Variable do repositório:** Settings → Secrets and variables → Actions → **Variables** → New repository variable. Nome exato `FRONTEND_DEPLOY_ENABLED`, valor literal `false` (minúsculo, sem aspas). Se já existir, editar para `false`. Salvar. Esta variable precisa estar no **repositório**, pois o job `gate` não usa environment; não criar uma cópia de mesmo nome em `production`.
2. **Environment:** Settings → Environments → New environment → nome `production` → Configure environment. Em *Deployment branches and tags*, selecionar **Selected branches and tags**; Add deployment branch or tag rule → Ref type **Branch**, Name pattern **main** → Add rule. Manter somente essa regra, sem tags ou curingas; não usar *Protected branches only*. Deixar **Required reviewers** desmarcado, sem revisores, *Wait timer* ou regras customizadas de aprovação. Salvar as regras. Não cadastrar secrets AWS permanentes. As variables de runtime listadas nos pré-requisitos podem continuar pendentes enquanto o kill switch estiver `false`.
3. **Ruleset:** Settings → Rules → Rulesets → New ruleset → **Import a ruleset** → selecionar [`.github/rulesets/main.json`](../.github/rulesets/main.json) desta branch. Conferir nome `main: PR e CI`, alvo branch `main` (`refs/heads/main`), enforcement **Active** e bypass list vazia. Confirmar PR obrigatório, **0** aprovações, Code Owners/último push/resolução obrigatória de conversas desativados e os **quatro nomes exatos da tabela**, com origem **GitHub Actions**. Deixar *Require branches to be up to date*, deployments obrigatórios, assinaturas, histórico linear e merge queue desativados. Manter bloqueio de exclusão/force push. Salvar e reabrir para conferir o estado persistido e eventuais regras herdadas que adicionem aprovações.

O fluxo de importação é descrito em [Managing rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository); a distinção entre branch e tag está em [Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

Na integração inicial, a variable foi mantida em `false` para que o CI da `main` pudesse concluir com o deploy recusado no gate, antes de OIDC ou escrita AWS, até os GOs de bootstrap e migração. Esse bloqueio não era um check obrigatório de merge. Hoje o fluxo normal mantém o automático habilitado e exige os quatro checks; o bootstrap, o estado Draft daquela preparação e a migração inicial não são etapas de cada PR.

### P-SC1: dependências antes de credenciais

Os jobs `publish` (incluindo o deploy automático), `verify` e `activate` (incluindo rollback) executam [`setup-deploy-python`](../.github/actions/setup-deploy-python/action.yml) depois do gate de environment e **antes** de solicitar token OIDC ou assumir a role. A composite cria um venv novo, sem pacotes globais, e instala [`requirements-deploy.txt`](../.github/requirements-deploy.txt): boto3 e as seis dependências transitivas, todos com versão exata e SHA-256 de wheel conferido nos metadados do PyPI. `--require-hashes`, `--only-binary=:all:`, índice explícito e pip em modo isolado impedem dependências não verificadas e execução de builds de sdists, conforme [Secure installs do pip](https://pip.pypa.io/en/stable/topics/secure-installs/).

O instalador recusa credenciais AWS já disponíveis, roda `pip check` e só adiciona o venv ao `GITHUB_PATH` depois do sucesso. Qualquer falha interrompe o job antes de autenticação. As composites `publish-release` e `activate-release` usam esse intérprete e não instalam dependências nem executam `setup-python` após OIDC; no deploy, a mesma instalação serve à publicação e à ativação. O CI cobre a ordem real no YAML, as composites transitivas e recusas com pip real sobre wheels sintéticos locais. O job Backend ainda executa a mesma composite sobre o lock real e importa o runtime instalado no Linux, com apenas `contents: read`, sem credenciais. A verificação de hashes fixa os bytes revisados; atualizar versões exige revisar e atualizar os hashes junto do lock.

## Primeira publicação: migração da C7.3

**Etapa única já concluída.** A sequência abaixo preserva a referência da migração do layout plano para releases versionadas; não é um procedimento de atualização do portal atual, que já serve uma release moderna. Não repetir sonda, publicação ou ativação da baseline como parte de um merge normal.

1. `prepare`, source `baseline`: conferir o id `1daab314413e-59ca26f6e38c`, a equivalência com os 30 arquivos publicados e o Chromium.
2. `verify`: conferir as claims reais e decidir sobre `trusted_job_workflow_ref` num apply revisado (V1). O `event_name` do deploy automático é `push`, e a trust não o restringe.
3. Kill switch ligado, depois `verify` com `s3_probe=true` (V2). O esperado:
   - passos 1 e 4: `AccessDenied`;
   - passo 2: `200`;
   - passos 3 e 5: `PreconditionFailed`;
   - `index.html` intacto.
4. `deploy`, source `baseline`. Ou, em duas execuções, `publish` com source `baseline` e depois `activate` com `release_id=1daab314413e-59ca26f6e38c` e `expected_active_release=legacy`. A partir do legado só a baseline é aceita, e só se o `index.html` publicado for o da C7.3.
5. Conferir o portal.
6. Após a migração, todo push integrado na `main` com evidência do CI do PR e gates satisfeitos publica a `main`. A primeira publicação moderna substituiu a baseline. Uma operação manual atual com `source=main` deve seguir a [aprovação do pacote](#aprovação-do-pacote-nas-publicações-manuais-da-main); um re-run automático exige que o commit da execução ainda seja o HEAD.

## Rollback

`rollback`, com:
- `release_id=<anterior>`;
- `expected_active_release=<ativa>`;
- `confirm_release_id=<anterior>`, quando os contratos OpenAPI das duas releases diferem.

A pipeline recusa:
- release ausente ou adulterada;
- alvo abaixo do piso `1daab31`;
- alvo fora da first-parent da `main`;
- alvo posterior à ativa (para isso, use `activate`);
- alvo que usa rota da API ausente na release ativa;
- rollback a partir do legado.

A inclusão de rotas é necessária, mas não suficiente: payloads, autenticação e semântica dependem da revisão de quem dispara o rollback.

**O rollback vale até o próximo push na `main`**: o deploy automático seguinte ativa o commit novo, para frente a partir da release ativa. Para manter a versão anterior até a correção chegar à `main`:
1. desligue o kill switch logo depois do rollback. O deploy automático passa a ser recusado no gate;
2. religue-o depois do merge da correção, rodando `deploy` com source `main` ou esperando o próximo push.

Como o GitHub mantém só a pendente mais nova, evite integrar na `main` enquanto um rollback espera na fila.

A volta da baseline ao **layout plano** não passa pela pipeline. O procedimento é administrativo: restaurar o `index.html` legado (preservado no versionamento do bucket) com If-Match e invalidar `/` e `/index.html`.

## Falhas e diagnóstico

Acompanhe em Actions → *Deploy do frontend*: uma execução por push integrado na `main`, com evento `push`, sem repetir o CI. O resumo de cada job diz o que foi aprovado ou recusado.

- **No gate ou no primeiro passo de um job**: o motivo está listado e nada mudou. Exemplos: CI vermelho, kill switch, `main` avançada, environment ou variables ausentes, chave AWS estática.
- **Árvore integrada diferente do checkout testado**: abra um novo PR a partir da `main` atual com a correção pertinente e aguarde os quatro checks. Quando esse PR for integrado, o deploy terá evidência de CI para a versão combinada. A tentativa anterior continuará bloqueada, pois o merge e o checkout testado já foram registrados.
- **No `build`**: validação offline, contra o publicado ou no Chromium. Nada mudou.
- **Na publicação**: `AccessDenied` aponta para a role ou a policy; conflito, para um objeto existente com conteúdo diferente. Nada é sobrescrito, e o `index.html` não muda.
- **Na ativação, antes da gravação do `index.html`**: o resumo diz "recusado; nada foi alterado".
- **Depois da gravação**: o job sai com código 3. O resumo traz "ATENÇÃO: falha depois da ativação" e o artefato `activation-<run>-<tentativa>` traz o registro (`smoke`, `recovery`, `error`). **Não há rollback automático.** Diagnosticar e então escolher uma saída:
  - reativar a mesma release, que refaz só a invalidação e o smoke;
  - fazer o rollback indicado no registro.

Falha transitória com o commit ainda no HEAD: depois de conferir o estado real da tentativa anterior, pode-se usar *Re-run failed jobs*. Essa opção repete os jobs falhos e seus dependentes, não os jobs já aprovados ([GitHub Docs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)). O gate só roda novamente se estiver incluído na reexecução; os jobs reexecutados refazem suas próprias validações de environment/HEAD e a publicação reconhece objetos idênticos. O kill switch é lido no gate do repositório: colocá-lo em `false` não cancela jobs que já passaram por ele nem garante que esse gate será repetido em um re-run parcial.

Verificação manual no CloudFront:
- `curl -sI https://<domínio>/` deve trazer `cache-control: no-cache`;
- o `index.html` (`curl -s https://<domínio>/`) aponta para `releases/<id>/`, o mesmo `<id>` do resumo do job;
- `curl -sI https://<domínio>/releases/<id>/app.js` deve trazer `cache-control: public, max-age=31536000, immutable`.

## Mudanças no contrato da API

O frontend é publicado automaticamente; o backend (Terraform em `infra/terraform`) não. Um PR que muda `openapi/portal.yaml`, as rotas de `api.tf` e o frontend juntos precisa do backend aplicado **antes** do merge, ou do kill switch desligado até o apply. Senão o frontend novo chama rotas que ainda não existem (CORS ou erro de rede).

## O que a pipeline nunca faz

- Publicar sem evidência do PR integrado e do conteúdo testado, fora da `main`, diretamente de um PR ou fork, ou sem aprovação do kill switch no gate.
- Publicar no manual sem o SHA confirmado.
- Ativar no `publish` manual: só o `deploy` ativa, e só a release que acabou de publicar, para frente.
- Usar chaves AWS permanentes.
- Sobrescrever ou apagar releases.
- Escrever fora de `releases/` e de `index.html`.
- Usar `s3 sync --delete` ou invalidar `/*`.
- Fazer rollback automático.
- Alterar `/config.json` ou o layout legado.

## Validação local (sem AWS)

```sh
npm test                                        # inclui tests/release-pipeline.mjs
npm run test:browser                            # inclui tests/release-cache-browser.mjs
python -m unittest discover -s tests/integration   # test_frontend_release_* (moto, rede bloqueada)
python tests/contracts/release_mutations.py     # 69 mutações; precisa de moto e Chromium
cd infra/cicd-bootstrap && terraform init -backend=false && terraform test && python3 ../../tests/contracts/bootstrap_mutations.py
```

Os testes da baseline extraem `1daab31` do Git, então o checkout precisa do histórico completo. O índice das suítes está em [tests/README.md](../tests/README.md).
