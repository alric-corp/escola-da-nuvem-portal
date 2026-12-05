# Cloud Learning Persistence V1 · CLF-C02

A integração Full Stack parte da `main` em `d54a62540eec3ce237a911c5b2bdfb2b21ca37f8`, que contém a Jornada do PR #43, e reutiliza a fundação de persistência de `60c70439c00340b75d68e82f391110b4f6744a61`. A API sincroniza o progresso CLF-C02 da conta confirmada no portal.

## Contrato integrado

Use `GET` e `POST /learning/clf-c02/progress` com o access token do portal. A conta remota é o `sub` Cognito (`/me.userId`). O cadastro legado por e-mail é lido no navegador autenticado. O OpenAPI especifica os requests, respostas e limites. [Domínio OpenAPI](../openapi/src/domains/learning.yaml) · [Schemas](../openapi/src/components/learning.yaml)

| Tipo (`kind`) | Identidade (`id`) | Operações e dados |
| --- | --- | --- |
| `attempt` | ID já usado no simulado local, ou ID estável gerado uma vez para a tentativa nova | `create`, `patch`, `finalize`, `expire`, `discard`, `import`. A versão do banco é seu `bankId` publicado e fica fixada na criação. |
| `flashcard` | `<cardId>.v<versão editorial>` | `review` recebe `{rating}`. `import` recebe `{rating, stage, reviewedAt, dueAt, count}`, com datas em milissegundos Unix. |
| `favorite` | Identidade estável do conteúdo | `set` e `import` recebem `{active: boolean}`. O valor `false` registra a remoção. |
| `reading` | Identidade estável do conteúdo | `set` aceita `studied`, `studiedVersion` e `lastReadAt`. O servidor define `studiedAt` ao marcar uma conclusão ou substituir a versão editorial. `studied: false` apaga a data e a versão da marcação e mantém a consulta. `import` preserva datas e versões válidas. |
| `journey` | `study-goals` para o formulário da Jornada | `set` e `import` recebem `{schemaVersion: 1, category: 'goal', value}`. `value` contém `flashcardsPerDay`, `contentsPerWeek`, `examsPerWeek` e `examDate`. Limpar um campo grava `null`. Os quatro campos são atualizados juntos sob a revisão do formulário. |

A Jornada reutiliza as referências editoriais `s:<slug>`, `f:<id>` e `c:<grupo>` e seu repositório local original. O indicador semanal usa `studiedAt`, e a lista de leitura usa `lastReadAt`. Abrir uma ficha altera somente a última consulta. Uma versão semântica nova pode invalidar a marcação antiga sem alterar favorito ou última consulta. Registros booleanos do contrato anterior permanecem legíveis e uma marcação sem data fica fora dos totais semanais. A versão atual preserva os indicadores, as recomendações e as três metas numéricas de 1 a 999, além da data ISO local da certificação. [Jornada e regras de cálculo](minha-jornada-estudos-clf-c02.md)

Para ler um registro, envie `?kind=flashcard&id=...`. A resposta contém `record` e `serverTime`. Para listar, envie `?kind=flashcard&limit=20` e repasse `nextCursor` na próxima chamada. O padrão é 20 e o máximo, 50. Cada página entrega `items`, `nextCursor` e `serverTime`. Um cursor nulo encerra a lista. Cada registro tem `kind`, `id`, `version`, `updatedAt` e `data`. A paginação é posicional por tipo e cada página tem leitura forte. Uma sequência de páginas pode incluir mudanças concorrentes. Recarregue as páginas para detectar inserções anteriores ao cursor e aplique respostas por versão de registro.

Toda gravação usa JSON UTF-8 com até 32 KiB. Gere um UUID v4 ou v5 em minúsculas para cada intenção, conserve-o junto ao payload e use `expectedVersion: 0` para criação ou importação. Atualizações usam a última versão lida do registro. Este pedido cria um favorito.

```json
{
  "operationId": "e18cd06f-0581-4142-a881-dd89782f7af7",
  "kind": "favorite",
  "id": "s:ec2",
  "action": "set",
  "expectedVersion": 0,
  "data": { "active": true }
}
```

O recibo traz `operationId`, `kind`, `id`, `version`, `updatedAt` e `outcome` (`applied` ou `unchanged`). Use-o para confirmar a fila e consulte o registro quando a interface precisar do estado calculado. Erros de validação exigem corrigir o payload. Trate `401` como sessão inválida, `403` como sessão sem escopo, `404` como registro ausente, `409` como conflito e `413` como excesso de tamanho. Em `409`, consulte o código de erro e, quando presente, `currentVersion`. Para conflitos, leia o estado atual, apresente divergências relevantes e crie outra operação após conciliar a intenção com a versão lida.

O adaptador usa chaves `avanca.learning-sync.v1.<sub>.clf-c02` no armazenamento do navegador para manter revisões confirmadas, fila e confirmações de migração. Ele pagina na abertura, atualiza após reconexão, ao voltar à aba com intervalo de 45 segundos ou sob solicitação, e consulta o registro individual após receber o recibo. Registros e recibos antigos não reduzem a versão observada. As operações dependentes do mesmo item aguardam a revisão anterior. O retry usa espera exponencial com variação, mantendo UUID e payload originais diante de uma falha ambígua. Um conflito explícito deixa o rascunho disponível. A visita que muda apenas `lastReadAt` pode ser reaplicada com a revisão atual, e o simulado pode reaplicar uma edição isolada comprovadamente compatível com as respostas e marcações remotas. A fila de uma conta permanece local ao sair. O transporte cancela a requisição e compara o `sub` confirmado com o do token antes de enviar. [Adaptador](../frontend/learning-sync.js) · [Transporte](../frontend/api.js)

## O que existe na base

| Área | Comportamento observado |
| --- | --- |
| Conta e autorização | Cognito usa OAuth authorization code com PKCE no navegador. O JWT authorizer da HTTP API confere emissor e audiência do app client. A Lambda acadêmica Python `portal.handler` exige access token com `portal/access` e e-mail verificado. Ela usa `sub` para vínculos e retorna `/me.userId`. O pre-token trigger inclui claims de e-mail e a rota acadêmica tem fallback para UserInfo. [Terraform da API](../infra/terraform/api.tf) · [Autenticação da Lambda](../backend/portal.py) · [OAuth no navegador](../frontend/auth.js) |
| Dados acadêmicos | A tabela principal usa `PK` e `SK`, modo sob demanda, PITR e TTL `expiresAt` para registros temporários. O repositório consulta chaves como `USER#<sub>` e `COHORT#<turma>`. O caminho legado de descoberta de turmas tem Scan. Snapshots acadêmicos completos ficam no S3 privado. [Terraform do armazenamento](../infra/terraform/storage.tf) · [Repositório acadêmico](../backend/repository.py) |
| API e infraestrutura | Terraform produz as rotas HTTP a partir do bundle `openapi/portal.yaml`. As fontes editáveis ficam em `openapi/src/`. O empacotamento existente usa ZIP de Python. A região `us-east-1` consta na descrição de produção e nas variáveis Terraform. [OpenAPI modular](../openapi/README.md) · [Implantação existente](../infra/DEPLOYMENT.md) |
| Simulados | Cada simulado guarda uma tentativa atual e até 20 conclusões no `localStorage`, usando o e-mail normalizado. A ordem das questões, o prazo absoluto, as respostas e as marcações são persistidos. A ordem das alternativas vem do banco. O resultado é recalculado ao consultar o histórico. O registro legado tem o ID do simulado, sem versão de release separada. O código consulta a gravação mais recente antes da expiração, com outras edições mantidas em memória por aba e gravadas sem Web Lock. [Motor](../frontend/practice.js) · [Persistência no navegador](../frontend/handlers/practice.js) |
| Flashcards | Uma revisão por cartão e versão editorial fica no `localStorage` pelo `sub`, contendo avaliação, estágio, datas, contador e token da revisão. O token e Web Locks por chave evitam gravações desatualizadas no mesmo navegador. Sem Web Locks, a avaliação usa memória. A fila de uma sessão fica em `sessionStorage` da aba. O painel reage a eventos de armazenamento, foco e atualização periódica. Nenhum TTL de revisão é aplicado pelo código. [Persistência de Flashcards](../frontend/aws-flashcards-storage.js) · [Eventos entre abas](../frontend/app.js) |
| Jornada e Biblioteca | O PR #43 introduziu favoritos, data e versão de estudo, última consulta, metas e revisão do formulário em `avanca.study-journey.v1:<sub codificado>:clf-c02`. O cálculo de metas e recomendações continua na Jornada. [Persistência local da Jornada](../frontend/study-journey-storage.js) |

## Arquitetura e modelo DynamoDB

O portal usa o API Gateway HTTP e o mesmo authorizer Cognito. As duas operações de progresso apontam para uma Lambda Python 3.13 dedicada, com 256 MiB ARM64. A Lambda deriva a partição de `sub` do contexto JWT e exige `token_use=access` e o escopo `portal/access`. Um instrutor ou administrador autenticado só alcança a partição de sua própria conta. O navegador usa o bearer token já existente. O papel da Lambda permite `GetItem`, `Query` e as ações de escrita condicional necessárias para transações na tabela de progresso, além da escrita em seu grupo de logs. [Terraform da persistência](../infra/terraform-learning/)

A tabela dedicada Standard sob demanda separa o volume, os acessos IAM e o ciclo de vida educacionais dos dados de notas, turmas e publicações. Na tabela acadêmica, prefixos poderiam separar os itens logicamente e reaproveitar recursos. Backups e restaurações abrangeriam os dois conjuntos e a superfície de permissões cresceria. O volume previsto cabe numa tabela regional sob demanda com PITR, sem índices adicionais. Os limites de API e o armazenamento por entidade mantêm os itens abaixo do limite DynamoDB de 400 KiB. [Limites do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Constraints.html#limits-items)

| pk | sk | Conteúdo |
| --- | --- | --- |
| `USER#<sub>#CERT#CLF-C02` | `attempt#<id>` | Tentativa, prazo e referência imutável ao banco, mais resultado quando terminal |
| mesma partição | `flashcard#<cardId>.v<versão>` | Última avaliação, estágio, datas e total para a versão editorial |
| mesma partição | `favorite#<id>`, `reading#<id>` | Estado individual do conteúdo, incluindo remoções e desmarcações |
| mesma partição | `journey#<id>` | Meta ou preferência com versão da forma dos dados |
| mesma partição | `op#<operationId>` | Digest canônico da operação, recibo e TTL |
| `CONTROL#CLF-C02` | `WRITES` | Controle operacional com `enabled` e `generation`, acessível somente na operação da infraestrutura |

`GetItem` consulta uma chave completa. `Query` combina partição e prefixo de tipo, com paginação e leitura forte. Por operação, uma transação condiciona o novo registro à revisão esperada e grava o recibo com o digest do pedido. Uma criação usa condição de ausência. Enquanto o recibo existir, o reenvio válido devolve a confirmação original. Reuso do UUID com outro pedido resulta em conflito. Se a transação falhar, nenhum dos dois itens é confirmado. Os tombstones continuam participando do controle de versões e impedem que uma criação antiga faça reaparecer um favorito.

Na fila, uma operação dependente guarda o identificador do predecessor. Ela só segue depois do recibo do próprio predecessor na revisão prevista. Descartar ou substituir uma operação rejeitada conserva as dependências em conflito. Uma revisão lida pode justificar reenviar uma consulta de leitura que só avança `lastReadAt`, mas esse reenvio é uma nova operação. As alterações que dependiam da consulta rejeitada conservam seu UUID, payload e revisão original para conciliação.

Os itens guardam IDs, parâmetros, estado e agregados. Enunciados, alternativas, explicações, diagramas e conteúdo integral continuam nas releases versionadas. A projeção de correção dos simulados nasce do catálogo desse mesmo código, no ZIP da Lambda, e contém os IDs de questões e alternativas, gabarito, domínio e duração. O gerador e o CI verificam a imutabilidade da correção, da ordem de opções e da duração sob um ID existente. O CI também compara o catálogo com o da branch de base. Publique outro ID ao alterar esses campos e mantenha o banco anterior acessível. [Gerador da projeção](../scripts/build-learning-exam-catalog.mjs) · [Política de versões](simulados-clf-c02.md)

## Concorrência de simulados e Flashcards

Em `attempt/create`, envie `examId`, `bankVersion`, `mode` (`study` ou `exam`), `questionIds` ordenados e `timeLimitMinutes` (`90`, `135`, `180` ou `null` nos bancos atuais). `optionOrder` pode fixar a permutação por questão. Quando omitido, vale a ordem da publicação. `timerVisible` e `contentLanguage` (`pt-BR` ou `en`) são opcionais. O servidor fixa `startedAt` e `deadline` no início. Em tentativas novas com prazo, confirme a criação antes de exibir o relógio remoto. Após ficar offline, sincronize alterações pendentes com a revisão conhecida. Respostas ainda pendentes na expiração ficam disponíveis localmente para o aluno, sujeitas à rejeição pela API. Esses campos, a versão e as ordens ficam imutáveis. O adaptador conserva o prazo retornado e pode usar `serverTime` como referência para exibir o contador.

Em `attempt/patch`, envie apenas os campos alterados entre `index` (a partir de zero), `answers`, `checked`, `flagged`, `timerVisible` e `contentLanguage`. `answers` substitui as seleções apenas das questões enviadas e `[]` limpa a seleção daquela questão. `checked` e `flagged` são conjuntos completos. Uma resposta já conferida em prática fica bloqueada. A API valida a versão e o prazo no servidor antes de admitir a gravação. Uma operação admitida antes do prazo pode ter sua confirmação entregue depois dele.

`finalize`, `expire` e `discard` usam dados vazios. A edição vencida retorna conflito. `expire` antes do prazo retorna conflito. A leitura entrega o estado persistido e `serverTime`. Ao receber uma tentativa ativa cujo prazo já passou, o adaptador pode enviar `expire` com a versão observada. Uma finalização após o prazo usa as respostas já confirmadas, carimba a conclusão no prazo original e grava o resultado no mesmo item. Uma tentativa terminal rejeita novas alterações. O resultado contém totais, percentual, IDs de erros e desempenho por domínio, calculados com o banco fixado. A lista de tentativas é a base do histórico. Ordene por `completedAt` na apresentação. IDs distintos podem representar tentativas independentes do mesmo simulado. Se dois dispositivos iniciarem IDs diferentes, exponha a escolha de retomada sem misturar respostas.

Na reconexão após o prazo, o cliente pode concluir a tentativa na revisão remota ainda ativa após conferir o relógio do servidor. O encerramento usa um comando vazio e mantém as respostas atrasadas em conflito para consulta. O resultado mostra apenas o que foi confirmado na tentativa remota. A projeção editável usa uma cópia separada do estado remoto e dos dados da fila, preservando a comparação entre as respostas locais rejeitadas e o registro confirmado.

Em `flashcard/review`, avaliações `missed`, `hard` e `recalled` preservam o algoritmo atual. O servidor calcula o estado no momento da aplicação, inclusive para avaliações pendentes reenviadas depois de ficar offline, e impede a regressão do horário em relação à revisão anterior. `missed` volta a −1 e agenda dez minutos. `hard` mantém o estágio e agenda metade do intervalo, com doze horas no estágio −1. `recalled` avança pelos intervalos de 1, 3, 7, 14, 30, 60 e 90 dias, até o último estágio. O recibo e a revisão condicional impedem que a mesma avaliação avance duas vezes. [Algoritmo existente](../frontend/aws-flashcards.js)

## Importação de dados do navegador

1. O adaptador confirma `/me` e usa o `sub` nas chaves de Flashcards e Jornada. Para o histórico de simulados legado por e-mail, o aluno confirma a origem no navegador e a vincula ao `sub` sob Web Lock. Origem incerta ou vínculo a outro `sub` mantém a importação pausada. A sessão de demonstração e a visualização administrativa ficam fora desse fluxo.
2. Para simulados, leia `avanca.practice.<email codificado>` no `clf-c02-65-v1` e a variante `.exam.<examId codificado>` nos demais. Extraia `current` e `history`, valide e una cópias idênticas pelo ID. Na mesma importação, priorize o snapshot concluído sobre o rascunho da mesma tentativa. Derive `bankVersion` do banco publicado que corresponde ao ID legado. Resolva as antigas omissões de `timeLimitMinutes` como 90 para prazo não nulo e `null` para prazo nulo. Preserve início, prazo, respostas, ordem, conclusão e sinal de expiração. Reproduza a ordem legada das alternativas pelo banco correspondente. O resultado é reconstruído com o catálogo fixado. Um banco desconhecido exige manter o original local e identificar a revisão antes de insistir na importação.
3. Para Flashcards, leia `avanca.flashcards.v1.<sub codificado>.<certificação codificada>.<cardId>.v<versão>`. Preserve as versões antigas ainda disponíveis no navegador, incluindo `reviewedAt`, `dueAt`, estágio e contador. Converta o payload para o esquema remoto e valide o intervalo de revisão. A fila transitória de uma sessão fica local.
4. Envie `import` por entidade, com `expectedVersion: 0`, UUID estável no diário local e confirmação por entidade. Em conta vazia, IDs distintos de dispositivos diferentes formam a união dos históricos. Um registro equivalente confirma a importação sem duplicá-lo. Diferenças no mesmo ID retornam conflito e permanecem acessíveis no dispositivo. Preserve o original até receber confirmação e conferir o registro remoto. Uma importação parcial mantém os registros locais pendentes.
5. Jornada e Biblioteca importam marcadores positivos, desmarcações registradas explicitamente, a última consulta disponível e o formulário com revisão local maior que zero. A ausência de uma chave não gera uma remoção. Uma remoção já sincronizada prevalece sobre uma cópia antiga. A revisão de conflitos permite adotar o estado sincronizado explicitamente. Tentativas concluídas conservam o resultado associado ao ID, e uma avaliação divergente de Flashcard preserva o agendamento confirmado até uma nova avaliação legítima.

`attempt/import` aceita os campos de criação mais `index`, `answers`, `checked`, `flagged`, `startedAt`, `deadline`, `completedAt` e `timedOut`. Um prazo legado precisa coincidir com o início e a duração registrados. Uma tentativa importada ainda ativa cujo prazo já passou torna-se expirada pelo relógio do servidor. Um histórico concluído preserva datas válidas. Registros externos só entram na partição do próprio solicitante.


## Procedimento de implantação e ativação

A aprendizagem tem uma raiz Terraform e state próprios no backend S3 existente. O plano isolado usa a HTTP API, o stage `$default` e o authorizer Cognito existentes como dependências verificadas de leitura. Ele gerencia os dez recursos de aprendizagem. O plano acadêmico continua disponível para reconciliar ACM, SES e pacotes Lambda em uma revisão separada. [Escopo, dependências e plano Terraform](learning-terraform.md)

1. Confirme a conta, a região, a revisão aprovada e o backend da raiz de aprendizagem. Revise o plano completo dessa raiz com dez criações, zero alterações nos recursos existentes e zero exclusões. Guarde o binário do plano em armazenamento privado.
2. Após autorização do Owner, aplique somente o plano isolado revisado. Confira tabela, PITR, Lambda, integração e as duas rotas com JWT e `portal/access`. Verifique a recusa de chamadas anônimas. A API começa com gravações pausadas enquanto o item de controle estiver ausente.
3. Depois que a correção de sessão do [PR #45](https://github.com/alric-corp/escola-da-nuvem-portal/pull/45) estiver incorporada à release aprovada, faça o QA com duas contas sintéticas, em contextos independentes. Encerre fluxos OAuth antigos e recarregue as abas de teste antes dos novos logins. Habilite as gravações da API no momento autorizado e valide a sincronização, a retomada após expiração e a pausa com uma aba já aberta.
4. Após o QA do backend e autorização da ativação geral, defina `"learningSync": true` em `FRONTEND_CONFIG_JSON` no fluxo versionado. Use `allow_config_change`, aprove o manifesto e verifique a release ativa. A migração é por conta e mantém os dados locais até confirmar cada gravação. [Runbook de releases](../infra/FRONTEND-RELEASES.md)

## Pausa e retomada de gravações

O backend consulta o item `CONTROL#CLF-C02` com `sk=WRITES` em modo consistente antes de admitir um POST autenticado. Um controle ausente, inválido ou desativado resulta em `503 learning_writes_paused`. O GET continua disponível. O navegador mantém a operação na fila e trata a pausa como indisponibilidade temporária. Cada transação de gravação verifica `enabled` e a geração lida na admissão. Uma alteração da geração corta as gravações que ainda não foram confirmadas, mesmo se a API voltar a aceitar escritas logo em seguida. Gravações já confirmadas e respostas de recibos já admitidas podem chegar ao cliente depois da pausa. [Isolamento das transações DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html#transaction-isolation)

O operador precisa de acesso a `GetItem`, `PutItem` e `UpdateItem` na chave de controle da tabela de aprendizagem. A função de runtime consulta esse item e inclui a condição na transação, enquanto as gravações do controle pertencem à operação autorizada. Use o nome da tabela confirmado no plano e a região da implantação. Para inicializar um item ainda ausente, crie-o com geração 1 e bloqueio de sobrescrita.

```sh
learning_table=restart-portal-prod-learning
learning_control='{"pk":{"S":"CONTROL#CLF-C02"},"sk":{"S":"WRITES"}}'

aws dynamodb put-item --region us-east-1 --table-name "$learning_table"   --item '{"pk":{"S":"CONTROL#CLF-C02"},"sk":{"S":"WRITES"},"enabled":{"BOOL":false},"generation":{"N":"1"}}'   --condition-expression 'attribute_not_exists(pk)'
```

Para pausar ou retomar, informe a geração observada e escolha `false` ou `true` conforme a operação autorizada. Em caso de disputa da geração, releia o item e confira a intenção antes de repetir.

```sh
learning_generation=$(aws dynamodb get-item --region us-east-1 --table-name "$learning_table"   --key "$learning_control" --consistent-read --query 'Item.generation.N' --output text)
learning_enabled=false
learning_values=$(jq -cn --arg expected "$learning_generation" --argjson enabled "$learning_enabled"   '{":expected":{N:$expected},":enabled":{BOOL:$enabled},":one":{N:"1"}}')

aws dynamodb update-item --region us-east-1 --table-name "$learning_table" --key "$learning_control"   --expression-attribute-names '{"#enabled":"enabled","#generation":"generation"}'   --expression-attribute-values "$learning_values"   --condition-expression '#generation = :expected'   --update-expression 'SET #enabled = :enabled, #generation = #generation + :one'   --return-values ALL_NEW
```

Registre a nova geração e confirme a leitura consistente do item. Com uma conta sintética autenticada, envie `{}` pela rota POST e confirme `503 learning_writes_paused` durante a pausa. O mesmo corpo, com as gravações habilitadas, resulta em erro de validação antes de gravar. Na retomada, confira um comando válido dessa conta e seu reenvio com o mesmo UUID. Conserve tokens e dados pessoais fora das evidências.

Para rollback, confirme primeiro a pausa na API. Em seguida, publique a configuração anterior com `learningSync` omitido ou falso ou reative a release compatível pelo workflow. As abas com a release anterior permanecem sujeitas à pausa do backend. A tabela, o PITR, as versões de bancos e as chaves locais preservam as operações para a retomada pelos mesmos UUIDs. O histórico exclusivamente remoto pode ficar temporariamente oculto na interface local. [Runbook de releases](../infra/FRONTEND-RELEASES.md)

## Operação offline e evidências

A interface exibe processamento, pendências, desconexão, indisponibilidade ou conflito. As alterações são registradas enquanto os recursos da página e o armazenamento estão acessíveis. Login, conteúdo ainda não carregado e confirmação de um novo prazo remoto dependem de conexão. Um simulado pode começar explicitamente neste navegador e ser promovido com o prazo original ou enviado após concluir. A promoção pausa a edição local enquanto a versão remota é confirmada. Em tentativas já remotas, respostas que chegarem após a expiração ficam pendentes de conciliação. Uma avaliação offline de Flashcard é provisória até receber o agendamento calculado pelo servidor.

Os testes Playwright usam contextos com armazenamentos independentes e compartilham o handler real de aprendizagem em uma instância local do Moto. Exercitam retomada, concorrência, conta nova, legado local, migração repetida, progresso remoto, paginação, perda de resposta após commit e troca de conta. Os testes unitários completam a cobertura de importação parcial, respostas fora de ordem e logout com requisição pendente. O plano de leitura consultou a AWS. A execução das rotas produtivas é verificada na etapa de implantação aprovada. [Jornada](../tests/learning-journey-browser.mjs) · [Simulados](../tests/learning-practice-browser.mjs) · [Flashcards](../tests/learning-sync-flashcards-browser.mjs) · [Isolamento](../tests/learning-sync-browser.mjs)

## Retenção, exclusão e recuperação

A tabela de progresso usa a criptografia padrão em repouso com chave de propriedade da AWS, proteção contra exclusão e PITR de 35 dias. O TTL `expiresAtTtl` aplica-se apenas a recibos, por 30 dias. O DynamoDB exclui recibos vencidos de forma assíncrona. O replay continua enquanto o recibo existir. Depois da exclusão, a comparação de versões ainda protege gravações antigas. Tentativas, resultados, avaliações e estados de remoção permanecem disponíveis enquanto a conta mantém os dados educacionais. A interface pode mostrar uma lista curta de leituras usando as datas dos registros. Modos de retenção que removam tombstones exigirão rever a estratégia de importação. [Criptografia](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/encryption.usagenotes.html) · [TTL](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) · [PITR](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Point-in-time-recovery.html)

Para excluir os dados de uma conta, a operação autorizada de infraestrutura deve confirmar o `sub`, impedir novas sessões e revogar as existentes. Aguarde a validade dos access tokens já emitidos (15 minutos no cliente atual) e a drenagem das requisições. O JWT validado por assinatura pode continuar válido até expirar após a revogação Cognito. Consulte pela chave de partição exata e exclua apenas os itens retornados, reprocessando falhas transitórias e verificando com leitura forte que a partição ficou vazia. Preserve o registro da solicitação de exclusão fora dos logs da API. Se houver restauração PITR para outra tabela dentro da janela, reaplique as exclusões concluídas antes de liberar essa tabela a clientes. Uma conta que continuará ativa exige coordenar os dispositivos para impedir reimportação do estado excluído. [Validade do cliente Cognito](../infra/terraform/auth.tf) · [Revogação de JWT](https://docs.aws.amazon.com/cognito/latest/developerguide/token-revocation.html)

A V1 oferece remoções por registro nas operações normais. A exclusão integral é operacional. Os logs padrão da Lambda e os logs técnicos da API retêm 14 dias. A Lambda exclui tokens, e-mails, respostas, avaliações e conteúdo de metas dos registros de diagnóstico.

## Estimativa incremental mensal

Preços de lista para `us-east-1` (N. Virginia), consultados em 4 de dezembro de 2026. Valores em USD, antes de créditos, franquias e tributos. A estimativa aplica as tarifas a uma carga hipotética, sem chamadas à infraestrutura do portal.

| Serviço | Preço unitário |
| --- | --- |
| HTTP API | US$ 1,00 por milhão de unidades, na faixa inicial. Os requests modelados ficam abaixo de 512 KiB. [Preços API Gateway](https://aws.amazon.com/api-gateway/pricing/) · [Lista regional oficial](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonApiGateway/current/us-east-1/index.json) |
| Lambda ARM64 | US$ 0,20 por milhão de invocações e US$ 0,0000133334 por GB-s. [Preços Lambda](https://aws.amazon.com/lambda/pricing/) |
| DynamoDB Standard on demand | US$ 0,125 por milhão de RRU, US$ 0,625 por milhão de WRU, US$ 0,25 por GiB-mês de tabela e US$ 0,20 por GiB-mês de PITR. [Preços DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/) |
| CloudWatch Logs | US$ 0,50 por GiB ingerido na faixa inicial e US$ 0,03 por GiB-mês armazenado. [Tarifa regional de ingestão Lambda](https://aws.amazon.com/about-aws/whats-new/2025/05/amazon-cloudwatch-tiered-pricing-additional-destinations-aws-lambda-logs/) · [CloudWatch Logs](https://aws.amazon.com/cloudwatch/pricing/) |
| Transferência da API à internet | US$ 0,09 por GiB, na primeira faixa paga. [Exemplo API Gateway em N. Virginia](https://aws.amazon.com/api-gateway/pricing/#Pricing_Examples) |

Hipóteses por aluno ativo em 20 dias de estudo no mês

- 200 GET de listagem, 300 GET de confirmação, 300 POST e 80 preflights CORS atendidos pelo HTTP API, com 800 invocações Lambda de 100 ms e 256 MiB cada.
- 200 páginas de até 24 KiB com 6 RRU fortes cada, mais duas leituras de até 4 KiB por POST (estado e recibo). Uma leitura de até 4 KiB confirma cada POST. Total de 2.100 RRU.
- 240 atualizações de estado de até 1 KiB e 60 de até 4 KiB, com recibos de até 1 KiB. Cada transação duplica as unidades de cada escrita. Total de `240×4 + 60×10 = 1.560 WRU`. Conflitos e retries podem acrescentar consumo. [Capacidade de transações](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html#transaction-apis-capacity-management)
- 1 MiB médio de armazenamento por aluno, já contando a massa retida e os recibos ativos. PITR usa o mesmo volume médio. A hipótese cresce com o histórico e a frequência de gravações.
- 1 KiB de log Lambda por invocação e 0,25 KiB de log API por requisição. Armazenamento constante aproximado pela ingestão mensal × 20% após compressão × 14/30 dias.
- 24 KiB por listagem e 1 KiB por resposta de confirmação ou POST. A transferência faturada pode cair com a franquia compartilhada de internet. [Franquia de saída da AWS](https://aws.amazon.com/about-aws/global-infrastructure/global-network/faqs/)

| Alunos | API Gateway | Lambda | Leituras | Escritas | Armazenamento | PITR | Logs | Saída | Total/mês |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 50 | 0,044 | 0,021 | 0,013 | 0,049 | 0,012 | 0,010 | 0,024 | 0,023 | **0,20** |
| 100 | 0,088 | 0,043 | 0,026 | 0,097 | 0,024 | 0,020 | 0,049 | 0,046 | **0,39** |
| 500 | 0,440 | 0,213 | 0,131 | 0,487 | 0,122 | 0,098 | 0,245 | 0,232 | **1,97** |
| 1.000 | 0,880 | 0,427 | 0,263 | 0,975 | 0,244 | 0,195 | 0,489 | 0,463 | **3,94** |

Totais arredondados após a soma. O mês de importação depende da quantidade de registros locais e dos conflitos entre dispositivos. Cada registro importado segue a mesma cobrança de gravação da operação regular. O custo de backups inclui PITR contínuo. Restauração eventual tem cobrança separada de US$ 0,15 por GiB na mesma região. [Preços de backup e restauração](https://aws.amazon.com/dynamodb/pricing/)

### Impacto incremental da pausa

Uma mutação nova e bem-sucedida acrescenta uma leitura consistente e uma verificação transacional do item de controle, totalizando três unidades adicionais para um item de até 4 KiB. Com a tarifa de US-East (N. Virginia) de US$ 0,125 por milhão de unidades de leitura, o acréscimo de DynamoDB é US$ 0,375 por milhão de mutações novas. No cenário de 1.000 alunos com 300 mutações novas por aluno ao mês, são aproximadamente US$ 0,11 além da estimativa acima. Uma requisição barrada ou um replay de recibo faz somente a nova leitura inicial do controle. Retries ainda consomem tráfego de API e Lambda conforme o uso. O segundo state armazena um pequeno objeto versionado no bucket S3 já existente. [Preços do DynamoDB](https://aws.amazon.com/dynamodb/pricing/#on-demand-pricing)
