# CI inteligente: classificação, paralelização e Selective CD

Este documento descreve a certificação dos PRs no workflow `CI` e a decisão de publicação do workflow `Deploy do frontend`.
Os nomes dos jobs vêm de `.github/scripts/ci_frontend_contract.py`. O contrato é conferido por `tests/release-pipeline.mjs`,
`tests/integration/test_ci_parallel_contract.py`, `tests/integration/test_ci_classifier.py` e `tests/integration/test_publication_need.py`.
A regressão integral diária, fora do caminho dos PRs, está em [ci-regressao-agendada.md](ci-regressao-agendada.md).

## Os quatro checks obrigatórios

O ruleset continua exigindo os mesmos quatro nomes:

| Check obrigatório | Job (agregador) | Jobs de que depende |
|---|---|---|
| `Backend (Python + Moto)` | `python` | `backend-tests` |
| `Frontend (Node + Playwright)` | `node` | `frontend-unit`, `frontend-browser` (3 shards), `frontend-release-mutations` (3 shards) |
| `Terraform (fmt, validate, test)` | `terraform` | `terraform-tests` |
| `Bootstrap do deploy do frontend (fmt, validate, test)` | `cicd-bootstrap` | `bootstrap-tests` |

Cada agregador depende também de `classify` e `docs`, roda com `if: always()` e executa `scripts/ci/aggregate_check.py`.
Sem `always()`, um job falho ou cancelado deixaria o agregador `skipped`, e o GitHub trata `skipped` como check satisfeito.

O agregador só aprova o resultado compatível com o modo classificado:

| Modo | `classify` | `docs` | Suítes do check |
|---|---|---|---|
| `FULL_CI` | success | skipped | todas com success |
| `TARGETED_CI` | success | skipped | as selecionadas pelo classificador com success, as demais skipped |
| `DOCS_ONLY` | success | success | todas skipped |

`TARGETED_CI` (F4, #217) usa a classificação por impacto do `ci_classify.py --impact`: seleciona **jobs inteiros** por domínio
(`jobs=` do classificador, nunca arquivos dentro de um shard). O passo `classify` roda o classificador da base com `--impact` e cai
em `FULL_CI` se a opção não existir, a saída for incoerente (por exemplo `jobs=` fora de `TARGETED_CI`) ou houver qualquer erro.
Impacto desconhecido, autenticação, CI/CD, dependências, contrato da API e o próprio classificador dão `FULL_CI`. A tabela modo →
jobs exigidos (`required_jobs`) fica só em `.github/scripts/ci_frontend_contract.py`; o agregador, o gate e os testes a importam.
Em "autenticação" entram os arquivos que **aplicam** acesso, por arquivo inteiro: `backend/portal.py`, `backend/learning.py`,
`backend/learning_prescriptions.py`, `backend/automatic_reminders.py`, `frontend/api.js` (transporte autenticado), `frontend/app.js` (shell: vínculo entre identidade e sincronização, troca de conta, callback e expiração), `frontend/handlers/study-journey.js` (guarda de identidade da Jornada: compara o sujeito autenticado com o dono do contexto antes de ler ou gravar), o authorizer, as políticas IAM e as de bucket em
`infra/terraform/` e `infra/terraform-learning/` (lista no domínio `auth` do mapa; `AuthorizationIsFullCiTests` varre o código
atrás de arquivo novo com marcador de acesso fora do mapa).
Nenhum job foi criado: mudaram só as condições `if` das suítes. Os quatro checks obrigatórios continuam reportando em todos os
modos, porque os agregadores rodam com `always()` e aceitam `skipped` só nas suítes fora da seleção.

O recibo de classificação (nome do passo) leva `jobs=<chaves>` só em `TARGETED_CI`. O gate de deploy **recalcula** os jobs
exigidos pela árvore testada e pela integrada (classificador da main, `classify_impact`) e exige que sejam subconjunto dos que
rodaram com success: um recibo parcial sem um job pesado que a árvore exige é recusado. Quando cobre, o gate certifica a
publicação como `FULL_CI` para o Selective CD (o modo real aparece no log do gate); `DOCS_ONLY` continua só documental.
A regressão integral agendada ([ci-regressao-agendada.md](ci-regressao-agendada.md)) cobre o que um modo parcial não roda.

Qualquer outra combinação recusa: classificação ausente, inválida ou de outro SHA, job ausente ou extra, falha, cancelamento,
timeout ou `skipped` fora do modo. O resumo do agregador diz o que foi executado. Em `DOCS_ONLY` ele lista as suítes
**não executadas** e afirma que elas não são resultados aprovados.

## Classificação (`DOCS_ONLY` ou `FULL_CI`)

O job `classify` compara a árvore Git completa do commit de merge testado com a do primeiro pai (a base). Ele não usa
título, branch, labels, conventional commit nem o último commit. A comparação inclui adições, remoções, mudanças de modo
e de tipo. Renomear é tratado como remoção mais adição: renomear código para `.md` continua `FULL_CI`, porque o arquivo
removido está fora da allowlist.

O script executado é o da **base** (`git show HEAD^1:.github/scripts/ci_classify.py`), nunca o do PR. Um PR que altere
o classificador é classificado pelo classificador anterior e cai em `FULL_CI`, porque `.github/**` está fora da
allowlist. Sem o script na base, ou em qualquer erro, o modo é `FULL_CI`.

`DOCS_ONLY` exige que **todo** caminho alterado esteja na allowlist e seja um arquivo regular `100644`:

- `README.md` e `AGENTS.md` na raiz;
- `docs/**/*.md` (extensão `.md` minúscula), exceto os documentos que algum teste lê, listados em `TEST_READ_DOCS` no
  classificador (hoje só `docs/flashcards-clf-c02.md`, lido por `tests/flashcards-editorial-v2.mjs`): esses dão `FULL_CI`.

Qualquer outro arquivo é `FULL_CI`: outros `.md` (`tests/README.md`, `infra/*.md`, `frontend/README.md`), arquivos não
Markdown dentro de `docs/` (imagens, JSON, `.drawio`, `.tsv`, evidências), links simbólicos, bit executável, submódulos,
caminhos com `..`, `.git` ou caracteres de controle, diferença vazia, histórico raso e lista truncada.

### Por que a allowlist é segura

A independência foi verificada no código em 06/12/2026:

- Nenhum script de build, empacotamento ou workflow lê `README.md`, `AGENTS.md` ou `docs/**/*.md`, e nenhum teste os lê,
  com uma exceção: `tests/flashcards-editorial-v2.mjs` (`npm test`) lê `docs/flashcards-clf-c02.md` e confere contagens, por
  isso esse arquivo está fora da allowlist (`TEST_READ_DOCS`). `DataReadsTests`, em `tests/integration/test_ci_classifier.py`,
  varre os testes atrás de documentos lidos e falha se algum sair como `DOCS_ONLY`. As menções a `docs/design-visual.md`
  em `frontend/**` e `tests/**` são comentários. `scripts/build-aws-library-matrix.mjs` cita
  `docs/biblioteca-aws-visual-v3.md` só em comentário.
- `scripts/capture-interactive-animations.mjs` **grava** em `docs/evidence/` e não roda na CI. Por isso `docs/evidence/**`
  só entra na allowlist quando o arquivo é `.md`.
- `tests/architecture.mjs` varre `tests/`, não `docs/`. `tests/integration/test_hygiene.py` varre `*.py`.
- Os pacotes das Lambdas usam allowlists explícitas em `infra/terraform/api.tf` e na raiz de aprendizagem.
- O frontend publicado é construído de `frontend/` por `scripts/build_frontend.py`. Nenhum arquivo da allowlist entra na release.

Um arquivo novo que passe a ler documentação precisa tirar o caminho da allowlist no mesmo PR, e esse PR é `FULL_CI`.

### Validação documental (`docs`)

Em `DOCS_ONLY`, só o job `docs` roda, sem Node, Python de teste, Chromium, Playwright, Moto ou Terraform. Ele:

1. confere que o checkout é o commit certificado;
2. recalcula a classificação e exige o mesmo modo, a mesma base e a mesma árvore do recibo;
3. recusa arquivo com byte NUL, shebang, UTF-8 inválido ou maior que 1 MiB (executável ou binário disfarçado);
4. recusa bloco de código cercado sem fechamento;
5. recusa link relativo **novo** para destino inexistente. Links que já estavam quebrados na base são tolerados.

## Prova no gate de deploy

`.github/scripts/ci_approval.py` (versão da `main`, no workflow de deploy) aceita dois contratos exatos de jobs no
run final: o histórico, com quatro jobs, e o classificado. O contrato exigido vem do `ci.yml` do checkout
testado (IDs dos jobs), nunca do formato dos resultados. Decisão do Owner (missão de 14/12/2026, registrada na [#213](https://github.com/alric-corp/escola-da-nuvem-portal/issues/213#issuecomment-7705753584)): um rerun parcial legítimo (**Re-run failed jobs** ou **Re-run all jobs**) é aceito sem exigir que todos os jobs aprovados tenham rodado na mesma tentativa. Recusa-se resultado obsoleto, evidência de outro SHA e aprovação antiga que esconda falha posterior. O gate aceita um job reaproveitado só se: o run é o mais recente do head do PR, `completed` e `success`; o job é do mesmo run, terminou com success e consta, com o mesmo início e fim, numa tentativa anterior em que de fato executou, dentro da janela entre o início da tentativa 1 e o início da tentativa final (folga de relógio de 60 s) e sem execução posterior do mesmo job; os jobs executados e reaproveitados provam o mesmo checkout (SHA, PR, merge temporário com o head do PR como segundo pai e árvore final igual à testada); um agregador obrigatório só é reaproveitado se nenhum job de que ele depende rodou na tentativa final; a classificação rodou ou veio de tentativa com recibo idêntico. O resumo do passo do gate lista cada job reaproveitado e a tentativa de origem.
Um job ignorado pode ter o fim registrado um instante antes do início, ou o fim antigo com início novo (run 49148722873), como o GitHub reporta. No classificado:

- cada job executado precisa ter um único passo de checkout verificado com success, do mesmo SHA e do mesmo PR;
- o passo `Recibo de classificação: modo=… candidato=… base=… arvore=…` precisa existir uma vez, com success, e
  corresponder ao checkout testado, ao primeiro pai dele e à árvore dele;
- em `FULL_CI`, todos os jobs pesados e todos os shards têm success, e a validação documental está `skipped`;
- em `DOCS_ONLY`, a validação documental tem success e todos os jobs pesados estão `skipped`. O gate **reclassifica**
  com o classificador da `main`, pela API de árvores do GitHub: o checkout testado contra a base testada e o commit
  integrado contra o seu primeiro pai. Se a base avançou e o diff integrado não for só documental, o deploy é recusado.

As garantias anteriores continuam: árvore integrada idêntica à testada, tentativa única, PR integrado único, HEAD atual
da `main` relido três vezes e concorrência sem cancelamento em produção.

## Paralelização da certificação completa

| Job | Conteúdo | Runner |
|---|---|---|
| `backend-tests` | backend, integração com Moto, mutações do claim e da autorização manual, runtime do deploy | Python 3.13 |
| `frontend-unit` | OpenAPI, distribuição dos shards, `npm test`, mutações de leituras obsoletas e de lifecycle | Ubuntu 24.04, Node 22 |
| `frontend-browser` ×3 | `npm run build` e os arquivos do shard (`tests/browser-shards.json`) | Ubuntu 24.04, Node 22, Python 3.12 |
| `frontend-release-mutations` ×3 | `release_mutations.py --shard N/3` | Ubuntu 24.04, Node 22, Python 3.12 |
| `terraform-tests` | fmt, validate, test, mutações e pacotes das Lambdas | Terraform 1.15.8 |
| `bootstrap-tests` | fmt, validate, test e mutações da trust e da policy | Terraform 1.15.8 |

Todos fazem o checkout do mesmo `github.sha` com a verificação do SHA. Os jobs que leem a baseline `1daab31` mantêm
`fetch-depth: 0`. Nenhum artefato de build é compartilhado entre jobs: cada shard de navegador roda o próprio build do
mesmo checkout, o que elimina o risco de reutilizar um build de outra revisão. Os caches são somente os do
`setup-node` (`~/.npm`, chave pelo `package-lock.json`) e do `setup-python` (pip, chave por `requirements-dev.txt`), sem
credenciais, state ou configuração produtiva.

### Shards de navegador

`tests/browser-shards.json` divide os 58 arquivos de `npm run test:browser` em 3 shards balanceados pela duração medida
de cada arquivo (maior primeiro, no shard mais leve). `scripts/ci/browser_shards.py check` recusa arquivo omitido,
repetido, desconhecido, fora do disco ou sem peso. Esta checagem roda em `frontend-unit` e no agregador `node`.
`browser_shards.py run N` executa um processo `node --test` por arquivo, com até 3 em paralelo, e recusa arquivo com
código de saída diferente de zero, teste falho ou cancelado, ou nenhum teste executado.

Os arquivos não compartilham porta (todos usam `listen(0)`), backend Moto (um processo por teste) nem diretório
temporário fixo, exceto as capturas opcionais em `os.tmpdir()/avanca-preview`, que só existem com as variáveis de
evidência ligadas.

Para recalcular os pesos a partir de um JSON `{arquivo: segundos}` medido na CI, sem mudar a quantidade de shards:
`python3 scripts/ci/browser_shards.py rebalance pesos.json`.

### Shards das mutações da release

`release_mutations.py --shard I/N` seleciona uma partição determinística dos 142 mutantes (92 anteriores, 3 deles reapontados para
as novas linhas, e 50 novos da classificação, dos agregadores, do gate e do Selective CD). Cada mutante cai em exatamente um shard, e
`--list` mostra a seleção sem executar nada. Cada shard cria o próprio clone temporário e confere, no fim, que
`git status --porcelain --untracked-files=all` do checkout não mudou. Mutante sobrevivente continua saindo com código
diferente de zero.

## Selective CD

O deploy automático (push na `main`) continua passando pelo gate e pelo build sem credenciais. O gate informa o modo de
certificação do PR integrado (`certification`: `FULL_CI` ou `DOCS_ONLY`). Depois de construir e validar a release,
`.github/scripts/check-publication-need.py` compara o núcleo do manifesto construído com o da release **ativa**, lida no
domínio público (ponteiro na raiz e `releases/<id>/manifest.json`, validado pela integridade do próprio manifesto). O
núcleo inclui arquivos, `config.json` gerado das variables do environment, builder, dependências da raiz e contrato da
API, sem o SHA de origem. O HTML raiz (`pointer.html`, fora de `files`) também é comparado, sem a identidade versionada
da release. Antes disso, confere-se que a raiz e `/index.html` servem exatamente o ponteiro atestado pelo manifesto
ativo. A origem da release ativa precisa ser ancestral do commit (API `compare`). Com núcleo idêntico,
os bytes servidos também são conferidos: o ponteiro é relido e cada arquivo é baixado.

| Certificação | Núcleo idêntico e bytes íntegros | Núcleo idêntico, bytes danificados | Conteúdo diferente ou sem prova |
|---|---|---|---|
| `FULL_CI` | `NO_DEPLOY` | publica (republica o mesmo conteúdo) | publica, como antes |
| `DOCS_ONLY` | `NO_DEPLOY` | publica (republica o mesmo conteúdo) | **recusa** o deploy |
| ausente ou inválida | recusa | recusa | recusa |

Em `NO_DEPLOY`, o job `publish` é pulado: não há credencial OIDC, envio, ativação nem invalidação. Disparos manuais
(`prepare`, `verify`, `publish`, `activate`, `rollback`, `deploy`) não mudam.

Uma árvore certificada só pela documentação nunca leva código novo à produção. Se uma alteração funcional foi integrada e
o deploy dela foi recusado (por exemplo, por árvore diferente da testada), o commit documental seguinte também é
recusado. A mensagem pede uma integração com `FULL_CI`, que testa a árvore inteira, ou o procedimento manual de
publicação. A recuperação pendente continua visível.

Limitações conhecidas:

- Mudanças só no pipeline de publicação (`publish-release.py`, `activate-release`, `deploy-frontend.yml`) não alteram o
  manifesto. Com conteúdo idêntico, não publicam, e a nova lógica de publicação só roda na próxima mudança de conteúdo.
- O ponteiro público é lido com `Cache-Control: no-cache`. Toda ativação espera a invalidação de `/` e `/index.html`
  terminar antes de concluir, e a concorrência `frontend-production` serializa os deploys. A leitura reflete, portanto,
  a última ativação concluída. Uma ativação cuja invalidação falhou já termina com erro e pede recuperação.
- No `FULL_CI`, os agregadores e o `ci.yml` vêm do PR, como antes desta mudança. O gate de deploy (versão da `main`)
  continua exigindo cada job pelo nome e pela conclusão. Mudanças em `.github/**` e `scripts/ci/**` dependem de revisão.

## Comandos locais

| Verificação | Comando |
|---|---|
| Classificar um commit de merge local | `python3 .github/scripts/ci_classify.py <sha>` |
| Distribuição dos shards de navegador | `npm run test:browser:check` |
| Um shard de navegador | `npm run test:browser:shard -- N` |
| Lista completa de navegador | `npm run test:browser` |
| Mutações da release, um shard | `python tests/contracts/release_mutations.py --shard N/3` |
| Mutações da release, nomes do shard | `python tests/contracts/release_mutations.py --list --shard N/3` |
| Contratos da CI e do Selective CD | `python -m unittest discover -s tests/integration -p "test_ci_*.py"` e `-p test_publication_need.py` |
| Workflow | `actionlint .github/workflows/ci.yml .github/workflows/deploy-frontend.yml` |
