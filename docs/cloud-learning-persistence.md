# Cloud Learning Persistence V1 · CLF-C02

Base da OP 2 `12f28987cb292411149b2403dd08f484bcbc1e15` (`alric-corp/main`). A branch entrega persistência e contratos de sincronização. O adaptador do navegador entra após a integração da Minha Jornada de Estudos.

## Contrato para a OP 1

Use `GET` e `POST /learning/clf-c02/progress` com o access token do portal. A conta remota é o `sub` Cognito (`/me.userId`). O cadastro legado por e-mail é lido no navegador autenticado. O OpenAPI especifica os requests, respostas e limites. [Domínio OpenAPI](../openapi/src/domains/learning.yaml) · [Schemas](../openapi/src/components/learning.yaml)

| Tipo (`kind`) | Identidade (`id`) | Operações e dados |
| --- | --- | --- |
| `attempt` | ID já usado no simulado local, ou ID estável gerado uma vez para a tentativa nova | `create`, `patch`, `finalize`, `expire`, `discard`, `import`. A versão do banco é seu `bankId` publicado e fica fixada na criação. |
| `flashcard` | `<cardId>.v<versão editorial>` | `review` recebe `{rating}`. `import` recebe `{rating, stage, reviewedAt, dueAt, count}`, com datas em milissegundos Unix. |
| `favorite` | Identidade estável do conteúdo | `set` e `import` recebem `{active: boolean}`. O valor `false` registra a remoção. |
| `reading` | Identidade estável do conteúdo | `set` aceita `studied`, `lastReadAt` ou ambos. `import` exige `studied`. `studied: false` registra a desmarcação. O horário recente preservado em `set` é monotônico. |
| `journey` | Identidade estável de uma meta ou preferência individual | `set` e `import` recebem `{schemaVersion, category, value}`. `category` é `goal` ou `preference` e `value: null` registra a remoção. |

No adaptador, derive referências de conteúdo dos identificadores editoriais, como `s:<slug>`, `f:<id>` e `c:<grupo>` usados pela Biblioteca. Concilie esses mapeamentos com as chaves finais da Jornada. A OP 1 define IDs de metas e preferências, unidades e períodos, regras para recomendações e seleção do histórico recente. A forma semântica de cada valor depende dessa implementação. O mapa provisório tem até 12 chaves e aceita somente escalares limitados. Guarde apenas os parâmetros da meta ou preferência. A API mantém um registro por meta ou preferência, com valores limitados e versionados. A recomendação diária pode ser calculada a partir dos registros sincronizados. [Referências da Biblioteca](../frontend/pages/aws-library.js)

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

Mantenha uma fila durável por conta e certificação com os estados pendente, confirmado e conflito. Envie operações dependentes do mesmo registro em ordem e preserve o UUID e o payload após timeout, falha transitória ou resposta perdida. Um recibo reentregue pode ter versão anterior à já apresentada. Aplique respostas apenas à conta que as originou e mantenha a maior versão vista por registro. Depois de 30 dias, revalide a versão atual e a intenção antes de reenviar uma operação pendente. Use Web Locks quando disponíveis para coordenar a fila entre abas. A API protege as gravações de processos e dispositivos independentes.

## O que existe na base

| Área | Comportamento observado |
| --- | --- |
| Conta e autorização | Cognito usa OAuth authorization code com PKCE no navegador. O JWT authorizer da HTTP API confere emissor e audiência do app client. A Lambda acadêmica Python `portal.handler` exige access token com `portal/access` e e-mail verificado. Ela usa `sub` para vínculos e retorna `/me.userId`. O pre-token trigger inclui claims de e-mail e a rota acadêmica tem fallback para UserInfo. [Terraform da API](../infra/terraform/api.tf) · [Autenticação da Lambda](../backend/portal.py) · [OAuth no navegador](../frontend/auth.js) |
| Dados acadêmicos | A tabela principal usa `PK` e `SK`, modo sob demanda, PITR e TTL `expiresAt` para registros temporários. O repositório consulta chaves como `USER#<sub>` e `COHORT#<turma>`. O caminho legado de descoberta de turmas tem Scan. Snapshots acadêmicos completos ficam no S3 privado. [Terraform do armazenamento](../infra/terraform/storage.tf) · [Repositório acadêmico](../backend/repository.py) |
| API e infraestrutura | Terraform produz as rotas HTTP a partir do bundle `openapi/portal.yaml`. As fontes editáveis ficam em `openapi/src/`. O empacotamento existente usa ZIP de Python. A região `us-east-1` consta na descrição de produção e nas variáveis Terraform. [OpenAPI modular](../openapi/README.md) · [Implantação existente](../infra/DEPLOYMENT.md) |
| Simulados | Cada simulado guarda uma tentativa atual e até 20 conclusões no `localStorage`, usando o e-mail normalizado. A ordem das questões, o prazo absoluto, as respostas e as marcações são persistidos. A ordem das alternativas vem do banco. O resultado é recalculado ao consultar o histórico. O registro legado tem o ID do simulado, sem versão de release separada. O código consulta a gravação mais recente antes da expiração, com outras edições mantidas em memória por aba e gravadas sem Web Lock. [Motor](../frontend/practice.js) · [Persistência no navegador](../frontend/handlers/practice.js) |
| Flashcards | Uma revisão por cartão e versão editorial fica no `localStorage` pelo `sub`, contendo avaliação, estágio, datas, contador e token da revisão. O token e Web Locks por chave evitam gravações desatualizadas no mesmo navegador. Sem Web Locks, a avaliação usa memória. A fila de uma sessão fica em `sessionStorage` da aba. O painel reage a eventos de armazenamento, foco e atualização periódica. Nenhum TTL de revisão é aplicado pelo código. [Persistência de Flashcards](../frontend/aws-flashcards-storage.js) · [Eventos entre abas](../frontend/app.js) |
| Jornada e Biblioteca | A base contém catálogo e navegação da Biblioteca, com vínculos editoriais à aprendizagem integrada. O armazenamento de metas, favoritos e leitura da OP 1 ainda precisa ser conciliado. [Página da Biblioteca](../frontend/pages/aws-library.js) |

## Arquitetura e modelo DynamoDB

O portal usa o API Gateway HTTP e o mesmo authorizer Cognito. As duas operações de progresso apontam para uma Lambda Python 3.13 dedicada, com 256 MiB ARM64. A Lambda deriva a partição de `sub` do contexto JWT e exige `token_use=access` e o escopo `portal/access`. Um instrutor ou administrador autenticado só alcança a partição de sua própria conta. O navegador usa o bearer token já existente. O papel da Lambda permite `GetItem`, `Query` e as ações de escrita condicional necessárias para transações na tabela de progresso, além da escrita em seu grupo de logs. [Terraform da persistência](../infra/terraform/learning.tf)

A tabela dedicada Standard sob demanda separa o volume, os acessos IAM e o ciclo de vida educacionais dos dados de notas, turmas e publicações. Na tabela acadêmica, prefixos poderiam separar os itens logicamente e reaproveitar recursos. Backups e restaurações abrangeriam os dois conjuntos e a superfície de permissões cresceria. O volume previsto cabe numa tabela regional sob demanda com PITR, sem índices adicionais. Os limites de API e o armazenamento por entidade mantêm os itens abaixo do limite DynamoDB de 400 KiB. [Limites do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Constraints.html#limits-items)

| pk | sk | Conteúdo |
| --- | --- | --- |
| `USER#<sub>#CERT#CLF-C02` | `attempt#<id>` | Tentativa, prazo e referência imutável ao banco, mais resultado quando terminal |
| mesma partição | `flashcard#<cardId>.v<versão>` | Última avaliação, estágio, datas e total para a versão editorial |
| mesma partição | `favorite#<id>`, `reading#<id>` | Estado individual do conteúdo, incluindo remoções e desmarcações |
| mesma partição | `journey#<id>` | Meta ou preferência com versão da forma dos dados |
| mesma partição | `op#<operationId>` | Digest canônico da operação, recibo e TTL |

`GetItem` consulta uma chave completa. `Query` combina partição e prefixo de tipo, com paginação e leitura forte. Por operação, uma transação condiciona o novo registro à revisão esperada e grava o recibo com o digest do pedido. Uma criação usa condição de ausência. Enquanto o recibo existir, o reenvio válido devolve a confirmação original. Reuso do UUID com outro pedido resulta em conflito. Se a transação falhar, nenhum dos dois itens é confirmado. Os tombstones continuam participando do controle de versões e impedem que uma criação antiga faça reaparecer um favorito.

Os itens guardam IDs, parâmetros, estado e agregados. Enunciados, alternativas, explicações, diagramas e conteúdo integral continuam nas releases versionadas. A projeção de correção dos simulados nasce do catálogo desse mesmo código, no ZIP da Lambda, e contém os IDs de questões e alternativas, gabarito, domínio e duração. O gerador e o CI verificam a imutabilidade da correção, da ordem de opções e da duração sob um ID existente. O CI também compara o catálogo com o da branch de base. Publique outro ID ao alterar esses campos e mantenha o banco anterior acessível. [Gerador da projeção](../scripts/build-learning-exam-catalog.mjs) · [Política de versões](simulados-clf-c02.md)

## Concorrência de simulados e Flashcards

Em `attempt/create`, envie `examId`, `bankVersion`, `mode` (`study` ou `exam`), `questionIds` ordenados e `timeLimitMinutes` (`90`, `135`, `180` ou `null` nos bancos atuais). `optionOrder` pode fixar a permutação por questão. Quando omitido, vale a ordem da publicação. `timerVisible` e `contentLanguage` (`pt-BR` ou `en`) são opcionais. O servidor fixa `startedAt` e `deadline` no início. Em tentativas novas com prazo, confirme a criação antes de exibir o relógio remoto. Após ficar offline, sincronize alterações pendentes com a revisão conhecida. Respostas ainda pendentes na expiração ficam disponíveis localmente para o aluno, sujeitas à rejeição pela API. Esses campos, a versão e as ordens ficam imutáveis. O adaptador conserva o prazo retornado e pode usar `serverTime` como referência para exibir o contador.

Em `attempt/patch`, envie apenas os campos alterados entre `index` (a partir de zero), `answers`, `checked`, `flagged`, `timerVisible` e `contentLanguage`. `answers` substitui as seleções apenas das questões enviadas e `[]` limpa a seleção daquela questão. `checked` e `flagged` são conjuntos completos. Uma resposta já conferida em prática fica bloqueada. A API valida a versão e o prazo no servidor antes de admitir a gravação. Uma operação admitida antes do prazo pode ter sua confirmação entregue depois dele.

`finalize`, `expire` e `discard` usam dados vazios. A edição vencida retorna conflito. `expire` antes do prazo retorna conflito. A leitura entrega o estado persistido e `serverTime`. Ao receber uma tentativa ativa cujo prazo já passou, o adaptador pode enviar `expire` com a versão observada. Uma finalização após o prazo usa as respostas já confirmadas, carimba a conclusão no prazo original e grava o resultado no mesmo item. Uma tentativa terminal rejeita novas alterações. O resultado contém totais, percentual, IDs de erros e desempenho por domínio, calculados com o banco fixado. A lista de tentativas é a base do histórico. Ordene por `completedAt` na apresentação. IDs distintos podem representar tentativas independentes do mesmo simulado. Se dois dispositivos iniciarem IDs diferentes, exponha a escolha de retomada sem misturar respostas.

Em `flashcard/review`, avaliações `missed`, `hard` e `recalled` preservam o algoritmo atual. O servidor calcula o estado no momento da aplicação, inclusive para avaliações pendentes reenviadas depois de ficar offline, e impede a regressão do horário em relação à revisão anterior. `missed` volta a −1 e agenda dez minutos. `hard` mantém o estágio e agenda metade do intervalo, com doze horas no estágio −1. `recalled` avança pelos intervalos de 1, 3, 7, 14, 30, 60 e 90 dias, até o último estágio. O recibo e a revisão condicional impedem que a mesma avaliação avance duas vezes. [Algoritmo existente](../frontend/aws-flashcards.js)

## Importação de dados do navegador

1. Depois de confirmar `/me`, leia somente os espaços locais da conta atual. Use o e-mail verificado normalizado para simulados e o `sub` para Flashcards. Pause em demonstração, visualização como aluno ou quando a origem da chave for incerta. O e-mail legado não comprova por si só a propriedade de dados em navegador compartilhado ou após reatribuição de e-mail. Preserve esses dados localmente até confirmar a origem. Guarde a fila pendente sob `sub`, inclusive ao trocar de conta.
2. Para simulados, leia `avanca.practice.<email codificado>` no `clf-c02-65-v1` e a variante `.exam.<examId codificado>` nos demais. Extraia `current` e `history`, valide e una cópias idênticas pelo ID. Na mesma importação, priorize o snapshot concluído sobre o rascunho da mesma tentativa. Derive `bankVersion` do banco publicado que corresponde ao ID legado. Resolva as antigas omissões de `timeLimitMinutes` como 90 para prazo não nulo e `null` para prazo nulo. Preserve início, prazo, respostas, ordem, conclusão e sinal de expiração. Reproduza a ordem legada das alternativas pelo banco correspondente. O resultado é reconstruído com o catálogo fixado. Um banco desconhecido exige manter o original local e identificar a revisão antes de insistir na importação.
3. Para Flashcards, leia `avanca.flashcards.v1.<sub codificado>.<certificação codificada>.<cardId>.v<versão>`. Preserve as versões antigas ainda disponíveis no navegador, incluindo `reviewedAt`, `dueAt`, estágio e contador. Converta o payload para o esquema remoto e valide o intervalo de revisão. A fila transitória de uma sessão fica local.
4. Envie `import` por entidade, com `expectedVersion: 0`, UUID estável no diário local e confirmação por entidade. Em conta vazia, IDs distintos de dispositivos diferentes formam a união dos históricos. Um registro equivalente confirma a importação sem duplicá-lo. Diferenças no mesmo ID retornam conflito e permanecem acessíveis no dispositivo. Preserve o original até receber confirmação e conferir o registro remoto. Uma importação parcial mantém os registros locais pendentes.
5. Favoritos, leitura e metas entram pelo mesmo fluxo quando a OP 1 publicar suas chaves. O adaptador deve preservar remoções conhecidas, inclusive quando o aparelho remoto já gravou um tombstone. Para divergências, mostre local e remoto lado a lado. Horário e contador ajudam a entender a diferença. A decisão de reaplicar uma intenção exige a versão atual e uma ação explícita. Uma tentativa terminal conserva seu resultado. Se dois snapshots concluídos divergirem, mantenha a cópia local disponível para revisão ou exportação e preserve o ID original. Uma avaliação divergente de Flashcard conserva o agendamento remoto até uma nova avaliação legítima.

`attempt/import` aceita os campos de criação mais `index`, `answers`, `checked`, `flagged`, `startedAt`, `deadline`, `completedAt` e `timedOut`. Um prazo legado precisa coincidir com o início e a duração registrados. Uma tentativa importada ainda ativa cujo prazo já passou torna-se expirada pelo relógio do servidor. Um histórico concluído preserva datas válidas. Registros externos só entram na partição do próprio solicitante.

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

- 200 GET, 300 POST e 80 preflights CORS atendidos pelo HTTP API, com 500 invocações Lambda de 100 ms e 256 MiB cada.
- 200 páginas de até 24 KiB com 6 RRU fortes cada, mais duas leituras de até 4 KiB por POST (estado e recibo). Total de 1.800 RRU.
- 240 atualizações de estado de até 1 KiB e 60 de até 4 KiB, com recibos de até 1 KiB. Cada transação duplica as unidades de cada escrita. Total de `240×4 + 60×10 = 1.560 WRU`. Conflitos e retries podem acrescentar consumo. [Capacidade de transações](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html#transaction-apis-capacity-management)
- 1 MiB médio de armazenamento por aluno, já contando a massa retida e os recibos ativos. PITR usa o mesmo volume médio. A hipótese cresce com o histórico e a frequência de gravações.
- 1 KiB de log Lambda por invocação e 0,25 KiB de log API por requisição. Armazenamento constante aproximado pela ingestão mensal × 20% após compressão × 14/30 dias.
- 24 KiB em cada resposta GET e 1 KiB em cada POST. A transferência faturada pode cair com a franquia compartilhada de internet. [Franquia de saída da AWS](https://aws.amazon.com/about-aws/global-infrastructure/global-network/faqs/)

| Alunos | API Gateway | Lambda | Leituras | Escritas | Armazenamento | PITR | Logs | Saída | Total/mês |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 50 | 0,029 | 0,013 | 0,011 | 0,049 | 0,012 | 0,010 | 0,015 | 0,022 | **0,16** |
| 100 | 0,058 | 0,027 | 0,023 | 0,098 | 0,024 | 0,020 | 0,031 | 0,044 | **0,32** |
| 500 | 0,290 | 0,133 | 0,113 | 0,488 | 0,122 | 0,098 | 0,155 | 0,219 | **1,62** |
| 1.000 | 0,580 | 0,267 | 0,225 | 0,975 | 0,244 | 0,195 | 0,309 | 0,438 | **3,23** |

Totais arredondados após a soma. O mês de importação depende da quantidade de registros locais e dos conflitos entre dispositivos. Cada registro importado segue a mesma cobrança de gravação da operação regular. O custo de backups inclui PITR contínuo. Restauração eventual tem cobrança separada de US$ 0,15 por GiB na mesma região. [Preços de backup e restauração](https://aws.amazon.com/dynamodb/pricing/)
