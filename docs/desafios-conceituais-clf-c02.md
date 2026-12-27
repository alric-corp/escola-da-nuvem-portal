# Desafios conceituais AWS · CLF-C02

O piloto oferece **Armazenamento e custos** (tarefa 3.6) e **Integração de aplicações** (tarefa 3.8). Ambos ficam no domínio Tecnologia e serviços da nuvem. O catálogo é acessível pela Biblioteca AWS em `?biblioteca=clf-c02/desafios`. As tarefas, fichas, fundamentos e comparações relacionados oferecem links diretos. A Jornada sugere um desafio quando a leitura recomendada ou consultada tem relação com o tema. As recomendações ficam ocultas nas telas de estudo quando há um exame ativo.

Arraste pelo ícone ou selecione uma opção e depois a posição. A paleta e a lista informam a regra de cada desafio. Peças de uso único saem das opções disponíveis ao serem posicionadas e voltam na ordem original ao serem removidas. Peças reutilizáveis continuam disponíveis em outras posições. Uma peça já posicionada pode se mover para uma posição vazia ou trocar de lugar com outra peça. Cada posição preenchida tem um botão para remoção. A lista usa a mesma montagem e mantém a escolha da própria posição visível. A validação mostra o resultado por requisito, as opções válidas, leituras e fontes. Qualquer mudança na montagem retira esse resultado até a próxima validação.

A validação editorial e conceitual compara as escolhas com as premissas do exercício. Execução da arquitetura, entrega de mensagens, custos e segurança exigem verificação própria. O histórico local registra participação por conta e certificação com ID, versão, data da última validação, requisitos atendidos nela e quantidade de validações. Para demonstrar compreensão, o aluno precisa justificar as escolhas com os requisitos e aplicar o critério em outro cenário. Na demonstração e em caso de falha no armazenamento local, o histórico fica na memória da aba.

## Armazenamento e custos · versão 1

As cinco hipóteses cobrem região e faixa, tamanho dos objetos e camadas, durabilidade/disponibilidade/perda de zona, cobrança mínima/retenção e preço de lista/custo total. O exercício assume objetos a partir de 1 MB e as três camadas de acesso automático do Intelligent-Tiering. A One Zone-IA tem os mesmos 11 noves de durabilidade projetada e guarda os objetos em uma única AZ. A cobrança mínima pela classe e a obrigação da empresa de reter dados são requisitos distintos.

Preços de lista em **US$/GB-mês**, na região **us-east-1 (Norte da Virgínia)**, conferidos em **05/12/2026**. Standard e Frequent Access do Intelligent-Tiering usam a primeira faixa (até 50 TB/mês). As demais classes e camadas mostradas usam sua tarifa única na região. A fatura pode incluir requisições, recuperação de dados, transferências, monitoramento e exclusão antecipada. [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/) · [Tabela regional do S3](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json) · [Tabela regional do Deep Archive](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3GlacierDeepArchive/current/us-east-1/index.json) · [AWS Pricing Calculator](https://calculator.aws/).

| Classe | US$/GB-mês | Zonas | Disponibilidade projetada | Mínimo cobrado |
| --- | ---: | --- | --- | --- |
| Standard | 0,023 | 3+ | 99,99% | Nenhum |
| Intelligent-Tiering | 0,023 / 0,0125 / 0,004 nas três camadas automáticas | 3+ | 99,9% | Nenhum |
| Standard-IA | 0,0125 | 3+ | 99,9% | 30 dias |
| One Zone-IA | 0,010 | 1 | 99,5% | 30 dias |
| Glacier Instant Retrieval | 0,004 | 3+ | 99,9% | 90 dias |
| Glacier Flexible Retrieval | 0,0036 | 3+ | 99,99% após restauração | 90 dias |
| Glacier Deep Archive | 0,00099 | 3+ | 99,99% após restauração | 180 dias |

O pacote editorial chamava as 12 horas de prazo máximo. A versão implementada usa **12 horas como limite comparativo para a duração típica da restauração padrão**, em pedidos pequenos. O tempo real pode variar. A Glacier Flexible Retrieval também passa nesse requisito (padrão de 3 a 5 horas, tipicamente) e falha no critério de preço. O Deep Archive em lote tem duração típica de até 48 horas. Essa correção de redação aparece na premissa, no requisito e no feedback e mantém os vereditos do doc. 09 §2.4. [Comparação das classes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html) · [Opções e tempos de restauração](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html) · [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html).

Na matriz, **Aceita** significa que todos os requisitos foram atendidos. As outras células indicam os requisitos que falharam. **AZ** corresponde à perda física de uma zona, **mínimo** à duração mínima cobrada, **taxa** à cobrança por GB recuperado, **ajuste** à mudança automática de camada, **monitoramento** à taxa por objeto e **preço** ao preço de lista de armazenamento. **Leitura** e **disponibilidade** aparecem como critérios distintos.

| Conjunto | Standard | Intelligent-Tiering | Standard-IA | One Zone-IA | Glacier Instant | Glacier Flexible | Glacier Deep Archive |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fotos dos produtos | Aceita | Disponibilidade | Disponibilidade, mínimo, taxa | AZ, disponibilidade, mínimo, taxa | Disponibilidade, mínimo, taxa | Leitura, disponibilidade, mínimo, taxa | Leitura, disponibilidade, mínimo, taxa |
| Arquivos de um projeto novo | Ajuste | Aceita | Mínimo, taxa, ajuste | AZ, mínimo, taxa, ajuste | Mínimo, taxa, ajuste | Leitura, mínimo, taxa, ajuste | Leitura, mínimo, taxa, ajuste |
| Relatórios trimestrais | Preço | Monitoramento | Aceita | AZ | Aceita | Leitura | Leitura |
| Documentos fiscais | Preço | Monitoramento, preço | Preço | AZ, preço | Preço | Preço | Aceita |

Para os relatórios, o Intelligent-Tiering oferece preço de armazenamento abaixo do Standard nas camadas automáticas e falha devido ao monitoramento. Standard-IA e Glacier Instant Retrieval atendem aos requisitos. A AWS indica economia de até 68% no **armazenamento** da Glacier Instant Retrieval em relação à Standard-IA para acesso trimestral. A cobrança por recuperação difere entre as duas. [Classes e padrões de acesso](https://aws.amazon.com/s3/storage-classes/).

## Integração de aplicações · versão 1

Os requisitos R1 a R5 tratam de entrega de cópias aos três consumidores, publicação única e assíncrona, inclusão de um consumidor sem alterar o produtor nem um fluxo central, retenção com consumo pelo estoque após uma indisponibilidade de até três dias e processamento sem administrar servidores. A solução aceita SNS ou EventBridge na distribuição, SQS na retenção e Lambda no processamento. Na matriz, **Papel** indica que o serviço por si só não exerce a função da posição.

| Posição | SNS | SQS | EventBridge | Step Functions | Lambda | EC2 | API Gateway |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Distribuição de eventos | Aceita | R1, R3 | Aceita | R3 | R3 | R3 | R1, R2, R3 |
| Retenção em fila | R4 | Aceita | R4 | Papel | Papel | Papel | Papel |
| Processamento | Papel | Papel | Papel | Papel | Aceita | R5 | Papel |

A seção opcional após validar explica tópico e assinaturas do SNS, barramento, regra e destinos do EventBridge, políticas de envio na fila, retenção e consumo pelo Lambda. A entrega com retentativas e uma DLQ de distribuição operam antes da fila que o estoque consome. Uma DLQ do SQS pode lidar com falhas de processamento depois da entrega. A permissão `kms:Decrypt` do consumidor se aplica ao SSE-KMS. O SSE-SQS usa chaves gerenciadas pelo próprio SQS. [Retentativas do SNS](https://docs.aws.amazon.com/sns/latest/dg/sns-message-delivery-retries.html) · [Retentativas do EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html) · [Configuração do Lambda com SQS](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html) · [Criptografia do SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-server-side-encryption.html).

## Atualização editorial e testes

- As definições e o catálogo estão em [frontend/data/aws-challenges](../frontend/data/aws-challenges/). Cada definição registra as hipóteses, requisitos visíveis, posições e layout, ícones, regras, explicações, referências e data da revisão. Os layouts declaram cartões ou um fluxo com ramificações.
- [O motor](../frontend/aws-challenges.js) compara fatos declarados ou avaliações por papel. [A interação](../frontend/aws-challenges-interaction.js) usa o mesmo estado para ponteiro, teclado e lista. Os ícones vêm do catálogo AWS do portal.
- Ao revisar um fato, confronte a fonte AWS, o cenário, a regra, a matriz neste documento e a expectativa independente no teste. Uma mudança nas respostas válidas exige nova versão editorial. A chave de histórico inclui a versão e preserva o registro anterior sob sua chave original.
- `npm test` cobre as 49 células, os motivos e as alternativas. `npm run test:browser` cobre os fluxos com Chromium, entradas contextuais e visão de 320 px com texto a 200%. A [pasta de evidências](evidence/aws-challenges-clf-c02/) reúne as capturas e o comando para repetir a auditoria axe. O piloto foi testado com teclado e automação de acessibilidade. A validação com leitores de tela e participantes ainda está pendente.
