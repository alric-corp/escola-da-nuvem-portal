# Evidências — Aprendizagem Integrada V2 · Continuidade Pedagógica CLF-C02 (`#361`)

- **Issue:** `#361` (Refs `#190`, `#328`)
- **Autoria** · Gemini Carbon (Argon OP 1) iniciou os vínculos e os testes. Codex OP 9 preservou os 23 arquivos no commit `7decb86e` e concluiu a integração na N29.
- **Arquitetura e ADR:** [arquitetura-aprendizagem-integrada-clf-c02.md](../../arquitetura-aprendizagem-integrada-clf-c02.md) · [adr-aprendizagem-integrada-clf-c02.md](../../adr-aprendizagem-integrada-clf-c02.md)
- **Suítes de regressão:** [tests/integrated-learning-flow.mjs](../../../tests/integrated-learning-flow.mjs) · [tests/integrated-learning-flow-browser.mjs](../../../tests/integrated-learning-flow-browser.mjs)

---

## 1. Inventário de partida

O trabalho começou em `2c4e1b61`. A base da comparação é `main@c9aba186f03b46c603ab4fbc08fd9efac517b3dc`, com a volta dos Flashcards (#363) e o laboratório Well-Architected (#359). Os dois PRs mantiveram os totais abaixo.

Após a publicação da Onda 1 (`#328` / PR `#335`) e da expansão V3 dos Desafios (`#338` / PR `#347`), o portal contava com **175 referências canônicas** (`111` serviços `s:`, `34` fundamentos `f:` e `30` comparações `c:`), **339 Flashcards** (`175/175` referências cobertas), **30 desafios conceituais** (`63` montagens válidas em `13` desafios de uso único e `17` reutilizáveis) e **24 simulados** (`1.560` questões).

A auditoria completa das 175 referências identificou quatro grupos de lacunas reais de continuidade pedagógica:

1. **5 fundamentos sem desafio relacionado (`challengeForReference === undefined`):**
   - `f:beneficios-da-nuvem` (Domínio 1 · Tarefa `1.1`)
   - `f:elasticidade-e-resiliencia` (Domínio 1/3 · Tarefas `1.1`, `1.2`, `3.2`, `3.3`)
   - `f:bancos-e-cache` (Domínio 3 · Tarefa `3.4`)
   - `f:analytics-e-ia` (Domínio 3 · Tarefa `3.7`)
   - `f:machine-learning-e-ia` (Domínio 3 · Tarefa `3.7`)
2. **4 comparações diretamente exercitadas por cenários existentes, porém sem vínculo de desafio:**
   - `c:escala-elasticidade-e-agilidade` → exercitada nas posições de elasticidade, escalabilidade e agilidade de `clf-economia-da-nuvem`
   - `c:containers-na-aws` → exercitada nas posições de orquestração (`ECS` × `EKS`) e capacidade (`Fargate`) de `clf-escolha-computacao`
   - `c:bancos-gerenciados` → exercitada nas posições relacionais e NoSQL (`RDS`, `Aurora`, `DynamoDB`) de `clf-escolha-bancos-de-dados`
   - `c:analytics-aws` → exercitada na estação de Analytics (`Athena`, `Redshift`, `Glue`) de `clf-dados-analytics-ia`
3. **5 serviços da Biblioteca sem nenhum fundamento vinculado (`fundamentalsForService(slug) === []`):**
   - `s:api-gateway` (`essencial`, Tarefas `3.3` e `3.8`)
   - `s:directory-service` (Tarefa `2.3`)
   - `s:ram` (Tarefa `2.2`)
   - `s:service-catalog` (Tarefas `2.2` e `3.1`)
   - `s:service-quotas` (Tarefas `3.1` e `4.3`)
4. **Pontes ausentes entre Fundamentos/Serviços e Comparador (`comparisonsForReference === []`) nos Domínios 1, 2, 3 e 4:**
   - No Domínio 2, `6/7` fundamentos de segurança, identidade, criptografia, auditoria e governança não listavam suas comparações dedicadas em `network-security.js`.
   - Em Armazenamento (Percurso C), `s:fsx` não alcançava `c:armazenamento-aws`.
   - Em Migração (Percurso D), `f:aws-caf`, `s:schema-conversion-tool`, `s:application-discovery-service`, `s:migration-hub` e `s:migration-evaluator` não alcançavam `c:estrategias-de-migracao` (e `s:schema-conversion-tool` não constava em `c:ferramentas-de-transferencia`).
   - Em Custos (Percurso E), `f:cobranca-e-custos`, `s:organizations` e `s:compute-optimizer` não alcançavam `c:ferramentas-de-custos`, e `c:modelos-de-compra` não listava `s:fargate`, `s:lambda` nem `f:cobranca-e-custos` (apesar de Compute Savings Plans cobrir EC2, Fargate e Lambda).

---

## 2. Comparação de Métricas Antes e Depois

### 2.1 Indicadores Gerais do Grafo Canônico

| Métrica auditada | Antes (`main`) | Depois (`#361`) | Delta |
|---|---:|---:|---:|
| Referências canônicas totais (`s:` + `f:` + `c:`) | `175` | `175` | `0` |
| Referências com **Desafios** relacionados (`challengeForReference`) | `131 / 175` (`74,9%`) | `140 / 175` (`80,0%`) | **`+9`** |
| — Serviços com desafio relacionado | `82 / 111` (`73,9%`) | `82 / 111` (`73,9%`) | `0` |
| — Fundamentos com desafio relacionado | `29 / 34` (`85,3%`) | `34 / 34` (`100,0%`) | **`+5`** |
| — Comparações com desafio relacionado | `20 / 30` (`66,7%`) | `24 / 30` (`80,0%`) | **`+4`** |
| Referências com **Flashcards** relacionados (`339` cartões) | `175 / 175` (`100,0%`) | `175 / 175` (`100,0%`) | `0` |
| Referências com **Questões de simulado** ativas (`24` bancos / `1.560` questões) | `171 / 175` (`97,7%`) | `171 / 175` (`97,7%`) | `0` |
| Serviços conectados a pelo menos um **Fundamento** | `106 / 111` (`95,5%`) | `111 / 111` (`100,0%`) | **`+5`** |
| Serviços conectados a pelo menos uma **Comparação** | `58 / 111` (`52,3%`) | `65 / 111` (`58,6%`) | **`+7`** |
| Fundamentos conectados a pelo menos uma **Comparação** | `21 / 34` (`61,8%`) | `29 / 34` (`85,3%`) | **`+8`** |
| Referências com animações | 16 / 175 | 16 / 175 | 0 |
| Referências com fluxo visual, esquema ou diagrama | 170 / 175 | 170 / 175 | 0 |
| Vínculos de desafios em `related` | 200 | 210 | +10 |
| Fichas de aprofundamento em `relatedRefs` do Comparador | 39 | 62 | +23 |
| Ligações de fundamento para serviço | 221 | 229 | +8 |
| Ligações direcionadas entre serviços | 385 | 393 | +8 |
| Destinos inválidos ou repetidos dentro de uma lista | 0 | 0 | 0 |
| Coincidências históricas entre participante e aprofundamento | 2 | 2 | 0 |

**Como contar.** Cada referência entra uma vez por recurso na primeira parte da tabela. Uma referência pode levar a vários desafios. As linhas de vínculos contam cada ligação, inclusive a volta entre serviços. A comparação de `challengeForReference` preserva os 131 primeiros destinos de desafio, 79 cobertos pelas duas fixtures históricas e 52 pelo complemento da #361. O teste também verifica a ordem da lista plural de elasticidade.

No Comparador, os participantes e o algoritmo de ordenação continuam iguais. A lista de `s:storage-gateway` passa a oferecer Armazenamento antes de Transferência. A de `s:dms` oferece os 7 Rs antes de Transferência. Duas fichas já apareciam tanto em participantes quanto em aprofundamento, `f:economia-da-nuvem` em `c:capacidade-propria-sob-demanda` e `f:estrategias-de-migracao` em `c:ferramentas-de-transferencia`. Em cada caso, `comparisonsForReference` devolve um único destino.

As cinco animações somam 24 ligações para 5 serviços, 6 fundamentos e 5 comparações. A contagem visual inclui exemplos de fluxo dos 111 serviços (58 também com diagrama), o campo `visual` dos 34 fundamentos e a união de fluxos ou diagramas em 25 comparações. A tabela de comparação por si só fica fora dessa conta.

### 2.2 Cobertura das 19 Declarações de Tarefa do Guia CLF-C02

O denominador de cada linha vem de `coverage[0].tasks` nos catálogos. Uma ficha pode tratar de várias tarefas. A coluna “mesma tarefa” exige que a referência esteja em `related` de um desafio listado por `challengesForTask`, inclusive tarefas secundárias. A coluna “algum desafio” inclui relações transversais. Por exemplo, o novo convite de elasticidade em Computação reforça também 1.2 e 3.2, sem criar prática específica dessas duas tarefas.

| Tarefa CLF-C02 | Referências | Com algum desafio | Com desafio da mesma tarefa | Desafios da tarefa (prefixo `clf-`) |
|---|---:|---:|---:|---|
| **1.1** — Benefícios da nuvem AWS | 8 | 3 → 6 | 0 → 3 | `economia-da-nuvem` |
| **1.2** — Pilares do AWS Well-Architected | 6 | 3 → 5 | 2 → 2 | `arquiteto-por-um-dia`, `encontre-o-risco`, `pilares-well-architected` |
| **1.3** — Migração e adoção da nuvem (AWS CAF / 7 Rs) | 10 | 8 → 8 | 7 → 7 | `adocao-migracao`, `grande-migracao-aws` |
| **1.4** — Aspectos econômicos da nuvem | 3 | 3 → 3 | 3 → 3 | `economia-da-nuvem`, `encontre-o-risco`, `responsavel-pelo-orcamento` |
| **2.1** — Modelo de responsabilidade compartilhada | 4 | 4 → 4 | 3 → 3 | `criptografia-chaves-segredos`, `responsabilidade-compartilhada` |
| **2.2** — Governança, conformidade e proteção de dados | 12 | 10 → 10 | 9 → 9 | `auditoria-governanca-conformidade`, `central-seguranca`, `criptografia-chaves-segredos`, `dia-da-auditoria`, `encontre-o-risco`, `resposta-a-incidentes` |
| **2.3** — Gerenciamento de identidade e acesso | 10 | 8 → 8 | 8 → 8 | `criptografia-chaves-segredos`, `encontre-o-risco`, `identidades-menor-privilegio`, `protegendo-organizacao-aws`, `quem-pode-acessar` |
| **2.4** — Componentes e recursos de segurança | 20 | 17 → 17 | 11 → 11 | `auditoria-governanca-conformidade`, `central-seguranca`, `resposta-a-incidentes` |
| **3.1** — Implantação e operação na AWS | 14 | 11 → 11 | 5 → 5 | `implantacao-operacao` |
| **3.2** — Infraestrutura global da AWS | 11 | 6 → 9 | 6 → 6 | `encontre-o-risco`, `infraestrutura-global` |
| **3.3** — Recursos de computação da AWS | 19 | 10 → 13 | 9 → 11 | `escolha-computacao` |
| **3.4** — Recursos de banco de dados da AWS | 12 | 8 → 10 | 4 → 6 | `escolha-bancos-de-dados` |
| **3.5** — Recursos de rede da AWS | 20 | 13 → 13 | 10 → 10 | `redes-conectividade` |
| **3.6** — Recursos de armazenamento da AWS | 16 | 14 → 14 | 12 → 12 | `armazenamento-custos`, `armazenamento-objetos-blocos-arquivos`, `encontre-o-risco` |
| **3.7** — Recursos de IA/ML e Analytics da AWS | 20 | 10 → 13 | 10 → 13 | `dados-analytics-ia` |
| **3.8** — Integração de aplicações e outros casos de uso | 20 | 20 → 20 | 17 → 17 | `integracao-aplicacoes`, `ferramentas-da-equipe` |
| **4.1** — Modelos de preços da AWS | 5 | 5 → 5 | 4 → 4 | `investigando-fatura-inesperada`, `modelos-de-preco` |
| **4.2** — Gerenciamento de cobrança, orçamento e custos | 10 | 10 → 10 | 7 → 7 | `gerenciamento-financeiro`, `investigando-fatura-inesperada` |
| **4.3** — Recursos técnicos e opções do AWS Support | 7 | 7 → 7 | 4 → 4 | `suporte-recursos` |

### 2.3 Cobertura por Categoria (Serviços e Comparador)

| Categoria de Serviços (111) | Total | Com Desafio (Antes → Depois) | Com Fundamento (Antes → Depois) | Com Comparação (Antes → Depois) |
|---|---:|---:|---:|---:|
| `compute` | `5` | `1 → 1` | `5 → 5` | `2 → 2` |
| `serverless` | `2` | `2 → 2` | `2 → 2` | `2 → 2` |
| `containers` | `3` | `2 → 2` | `3 → 3` | `3 → 3` |
| `storage` | `8` | `7 → 7` | `8 → 8` | `7 → 8` |
| `database` | `6` | `4 → 4` | `6 → 6` | `3 → 3` |
| `networking` | `11` | `6 → 6` | `10 → 11` | `8 → 8` |
| `security` | `18` | `13 → 13` | `16 → 18` | `12 → 12` |
| `management` | `16` | `13 → 13` | `14 → 16` | `4 → 6` |
| `financial` | `4` | `4 → 4` | `4 → 4` | `3 → 3` |
| `integration` | `4` | `4 → 4` | `4 → 4` | `4 → 4` |
| `analytics` | `7` | `5 → 5` | `7 → 7` | `4 → 4` |
| `machine-learning` | `9` | `5 → 5` | `9 → 9` | `3 → 3` |
| `migration` | `6` | `4 → 4` | `6 → 6` | `2 → 6` |
| `developer-tools` / `frontend` / `iot` / `business` / `end-user` / `support` | `12` | `12 → 12` | `12 → 12` | `1 → 1` |

| Categoria do Comparador (30) | Total | Com Desafio (Antes → Depois) |
|---|---:|---:|
| `computacao` | `2` | `1 → 2` (`100%`) |
| `armazenamento` | `4` | `3 → 3` (`75%`) |
| `bancos-de-dados` | `2` | `1 → 2` (`100%`) |
| `redes` | `6` | `4 → 4` (`67%`) |
| `seguranca` | `5` | `5 → 5` (`100%`) |
| `integracao` | `1` | `1 → 1` (`100%`) |
| `finops` | `2` | `2 → 2` (`100%`) |
| `analytics` | `1` | `0 → 1` (`100%`) |
| `inteligencia-artificial` | `1` | `0 → 0` (`0%` — prática O1 + Flashcards) |
| `conceitos` | `6` | `3 → 4` (`67%`) |

---

## 3. O que se aprende em cada nova ligação

### 3.1 Dez ligações com quatro [desafios](../../../frontend/data/aws-challenges/catalog.js)

| Desafio e tarefa | Decisão praticada |
|---|---|
| `clf-economia-da-nuvem` · 1.1 e 1.4 | Em `f:beneficios-da-nuvem`, a loja avalia a economia de escala e o custo da capacidade ociosa. Em `f:elasticidade-e-resiliencia`, ela precisa absorver o pico e continuar vendendo se uma zona falhar. Em `c:escala-elasticidade-e-agilidade`, crescer, reduzir a capacidade após a campanha e abrir um ambiente de teste em minutos são decisões distintas. [Vantagens da nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| `clf-escolha-computacao` · 3.3 | Em `f:elasticidade-e-resiliencia`, o [balanceador](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) distribui tráfego entre destinos saudáveis e o [Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) ajusta a frota EC2. Em `c:containers-na-aws`, a equipe escolhe ECS em vez de EKS porque dispensa Kubernetes. Usa Fargate para executar os [contêineres](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-container-service.html) sem gerenciar servidores. |
| `clf-escolha-bancos-de-dados` · 3.4 | `c:bancos-gerenciados` separa pedidos relacionais em RDS ou Aurora de carrinhos consultados por chave em DynamoDB. `f:bancos-e-cache` acrescenta o [cache de leituras repetidas](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html) e preserva o [banco principal](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/databases-on-aws-how-to-choose.html) como fonte dos dados da loja. |
| `clf-dados-analytics-ia` · 3.7 | `f:analytics-e-ia` organiza o fluxo dos eventos até os painéis. `c:analytics-aws` exercita [consulta em Athena, preparo em Glue e análise recorrente em Redshift](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/analytics.html). EMR só participa da comparação. `f:machine-learning-e-ia` distingue [treinar um modelo próprio](https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html) de usar capacidades prontas, como reconhecer imagens. |

`f:elasticidade-e-resiliencia` participa de dois cenários. Por isso, as dez ligações alcançam nove referências novas. O primeiro destino individual é Computação. A lista completa segue a ordem do catálogo, Economia e Computação.

### 3.2 Aprofundamento pelo [Comparador](../../../frontend/aws-comparisons/index.js)

As fichas em `relatedRefs` explicam decisões próximas à comparação. Os participantes da tabela permanecem os mesmos.

| Comparação | Por que consultar as fichas |
|---|---|
| `c:armazenamento-aws` | Depois de identificar a interface exigida pela aplicação, `s:fsx` explora [sistemas de arquivos gerenciados](https://aws.amazon.com/fsx/) e `s:storage-gateway` mostra como manter [acesso local a armazenamento na nuvem](https://docs.aws.amazon.com/storagegateway/). |
| `c:estrategias-de-migracao` | `f:aws-caf` situa a [preparação da organização](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html) antes de escolher um dos [7 Rs](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html) por carga. `s:application-discovery-service` revela [dependências](https://docs.aws.amazon.com/application-discovery/latest/userguide/what-is-appdiscovery.html), `s:migration-evaluator` estima a [viabilidade econômica](https://aws.amazon.com/migration-evaluator/) e `s:migration-hub` permite [acompanhar cada migração](https://docs.aws.amazon.com/migrationhub/latest/ug/whatishub.html). [Discovery](https://docs.aws.amazon.com/application-discovery/latest/userguide/application-discovery-service-availability-change.html) e [Migration Hub](https://docs.aws.amazon.com/mhj/latest/userguide/migrationhub-availability-change.html) permanecem como contexto para clientes existentes. |
| `c:estrategias-de-migracao` e `c:ferramentas-de-transferencia` | Ao mudar a plataforma de um banco, `s:dms` mostra como [mover e sincronizar registros](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html). Se o mecanismo mudar, `s:schema-conversion-tool` explica a [conversão de tabelas e procedimentos](https://docs.aws.amazon.com/SchemaConversionTool/latest/userguide/CHAP_Welcome.html). Essa etapa também esclarece o limite de uma simples transferência. DMS já constava na segunda comparação. |
| `c:ferramentas-de-custos` | `f:cobranca-e-custos` distingue [estimar](https://docs.aws.amazon.com/cost-management/latest/userguide/pricing-calculator.html), [analisar](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [alertar](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) e [exportar detalhes](https://docs.aws.amazon.com/cur/latest/userguide/what-is-cur.html). `s:organizations` explica a [fatura consolidada](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html). Após investigar o gasto, `s:compute-optimizer` orienta o [dimensionamento pelo uso](https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html). |
| `c:modelos-de-compra` | `f:cobranca-e-custos` ajuda a avaliar o compromisso por hora. `s:fargate` e `s:lambda` mostram onde o desconto de [Compute Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html) pode continuar valendo ao sair do EC2. |
| `c:guardduty-inspector-macie-security-hub` e `c:shield-waf` | `f:protecao-e-deteccao` diferencia ameaças, vulnerabilidades e dados sensíveis reunidos como [achados no Security Hub](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html). Na segunda comparação, esse fundamento e `f:seguranca-de-redes` orientam a escolha entre [mitigar DDoS e filtrar requisições web](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html). |
| `c:iam-cognito-identity-center` | `f:identidades-e-permissoes` pergunta quem pode agir sobre os recursos. `f:credenciais-e-federacao` distingue o acesso da [equipe às contas](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html) do acesso de [usuários ao aplicativo](https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html). |
| `c:kms-cloudhsm-secrets-manager` | `f:criptografia` separa a gestão de [chaves](https://docs.aws.amazon.com/kms/latest/developerguide/overview.html), o controle de [hardware criptográfico](https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html) e a rotação de [segredos da aplicação](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html). |
| `c:cloudwatch-cloudtrail-config-x-ray` | `f:auditoria-e-observabilidade` distingue um sintoma operacional de uma [ação registrada no CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html). `f:governanca-e-conformidade` usa o [histórico do Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html) para verificar como o recurso estava configurado. |

### 3.3 Fundamentos e fichas de serviço

- **Aplicações.** Em `f:containers-e-serverless`, `s:api-gateway` expõe a função por HTTP. Em `f:integracao-e-eventos`, mostra como uma [requisição chega à função como evento](https://docs.aws.amazon.com/lambda/latest/dg/services-apigateway.html). A dupla `s:api-gateway` ↔ `s:lambda` permite seguir a requisição nos dois sentidos.
- **Identidade.** Em `f:credenciais-e-federacao`, `s:directory-service` mostra como [conectar o diretório corporativo ao IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/connectonpremad.html). A equipe ainda precisa de permissões para acessar recursos.
- **Governança.** Em `f:governanca-e-conformidade`, `s:ram` ↔ `s:organizations` explica o [compartilhamento de recursos entre contas](https://docs.aws.amazon.com/ram/latest/userguide/what-is.html), mantendo a propriedade na origem. `s:service-catalog` delimita quais produtos a organização aprova. Em `f:operacao-da-aws`, o aluno acompanha o [provisionamento desses produtos](https://docs.aws.amazon.com/servicecatalog/latest/adminguide/introduction.html).
- **Operação e suporte.** Com `s:service-quotas`, `f:operacao-da-aws` trata da cota a conferir antes de ampliar a frota e `f:suporte-aws` mostra quando o [pedido de aumento segue para análise do suporte](https://docs.aws.amazon.com/servicequotas/latest/userguide/request-quota-increase.html).
- **Computação e bancos.** `s:ec2` ↔ `s:auto-scaling` separa [uma instância da frota ajustável](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html). `s:dynamodb` ↔ `s:aurora` contrasta [acesso por chave e consultas relacionais](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/databases-on-aws-how-to-choose.html). `s:dynamodb` ↔ `s:elasticache` distingue o carrinho persistente do [cache recriável](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html) do cenário.
- **Migração.** `s:transform-mgn` ↔ `s:schema-conversion-tool` distingue [replicar o servidor para EC2](https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html) de [adaptar o esquema ao novo mecanismo](https://docs.aws.amazon.com/SchemaConversionTool/latest/userguide/CHAP_Welcome.html), decisões exercitadas em `clf-grande-migracao-aws`.
- **Custos.** `s:organizations` ↔ `s:cost-explorer` liga a fatura consolidada à [análise de gastos das contas vinculadas](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-access.html), conforme o acesso disponível.

---


## 4. Percursos no navegador

Cada conta sintética segue os links da ficha ao Comparador, monta uma solução correta e abre os Flashcards do desafio. Após avaliar um cartão e encerrar a sessão, o aluno volta ao desafio com o resultado preservado, abre o treino de dez questões, confere o domínio da primeira questão e conclui a tentativa. Pelo menu principal, abre Minha Jornada e confere o treino concluído e a data da próxima revisão. A conclusão sem respostas testa o registro do treino, sem medir aprendizagem.

| Percurso | Fundamento → serviço → comparação | Desafio | Treino | Janela e interação |
|---|---|---|---|---|
| A · Computação | `containers-e-serverless` → Fargate → `containers-na-aws` | `clf-escolha-computacao` | D3 | 1440 px, teclado, claro |
| B · Bancos | `bancos-e-cache` → DynamoDB → `bancos-gerenciados` | `clf-escolha-bancos-de-dados` | D3 | 390 px, toque, claro |
| C · Armazenamento | `tipos-de-armazenamento` → FSx → `armazenamento-aws` | `clf-armazenamento-objetos-blocos-arquivos` | D3 | 320 px, teclado, escuro |
| D · Migração | `estrategias-de-migracao` → SCT → `estrategias-de-migracao` | `clf-adocao-migracao` | D1 | 320 px, teclado, escuro |
| E · Custos | `cobranca-e-custos` → Organizations → `ferramentas-de-custos` | `clf-investigando-fatura-inesperada` | D4 | 390 px, toque, claro |

Todos usam Chromium, texto a 200% e movimento reduzido. Os controles de ação usam Enter ou toque e a montagem usa os seletores da lista acessível. Os testes verificam largura, foco e destino do treino. A começa pela ficha do API Gateway. A suíte também verifica a suspensão das sugestões com exame em outra aba, o isolamento de contas e a retomada de uma Jornada que deu origem à navegação. A alternativa de migração via `c:ferramentas-de-transferencia` e `clf-grande-migracao-aws` tem cobertura contratual.

---

## 5. Referências Mantidas sem Desafio por Critério Pedagógico (`35 / 175`)

Para evitar cobertura artificial, **nenhuma referência foi associada apenas por compartilhar categoria ou domínio**:

- **6 comparações sem desafio (`100%` contam com Prática de decisão O1 e Flashcards):**
  - `c:modelos-de-servico` (`IaaS × PaaS × SaaS`), `c:escala-vertical-e-horizontal` (`Scale up × Scale out`), `c:backup-e-recuperacao` (`AWS Backup × Elastic Disaster Recovery`), `c:privatelink-transit-gateway-peering`, `c:gateway-interface-endpoint` (invariante expresso da `#165`) e `c:texto-fala-e-traducao` (`Polly × Transcribe × Translate`, onde apenas Polly participa de `clf-dados-analytics-ia`).
- **29 serviços sem desafio (`100%` contam com Fundamentos e Flashcards):**
  - Serviços sem uma escolha correta específica nos 30 cenários atuais, ainda que apareçam como contexto ou distrator (por exemplo, Client VPN) — `lightsail`, `batch`, `elastic-beanstalk`, `outposts`, `elastic-disaster-recovery`, `documentdb`, `neptune`, `api-gateway`, `client-vpn`, `privatelink`, `transit-gateway`, `vpn`, `cognito`, `detective`, `macie`, `cloudhsm`, `ram`, `ecr`, `control-tower`, `service-catalog`, `service-quotas`, `emr`, `opensearch`, `amazon-q`, `textract`, `transcribe`, `translate`, `application-discovery-service` e `migration-hub`.

### Outras lacunas

- **Questões.** As quatro referências sem questão ativa são `s:amazon-q`, `s:textract`, `s:workspaces-secure-browser` e `c:capacidade-propria-sob-demanda`. O portal mantém o treino por domínio somente quando há base para o convite.
- **Comparações.** Restam 46 serviços e 5 fundamentos sem comparação. Os fundamentos são `well-architected`, `operacao-da-aws`, `servicos-por-caso-de-uso`, `suporte-aws` e `orientacao-e-parceiros`. A existência de um serviço no mesmo domínio não basta para indicar uma comparação.
- **Recursos visuais.** As comparações `classes-do-s3`, `bancos-gerenciados`, `ferramentas-de-custos`, `modelos-de-compra` e `capacidade-propria-sob-demanda` ficam fora da contagem de diagramas e fluxos. As 159 referências sem animação continuam com seus recursos próprios.

## 6. Reprodução

Na base e na branch, execute o build com as dependências do arquivo de bloqueio. Na branch, execute também as suítes de contrato e navegação.

```sh
npm ci
npm run build
npm test
node --test tests/integrated-learning-flow-browser.mjs
```

Os arquivos gerados de Flashcards (`deck.json`, `references.json`, `schedule.json`) e o `learning-index.json` são idênticos byte a byte aos de `c9aba186`. A agenda conserva o SHA-256 `3b3670b89ba93bad14b717a3e05c96b1ce1966682bc51232c8dc8679d192c77d`. As 63 montagens se dividem em 21 de uso único e 42 reutilizáveis. A suíte `tests/aws-challenges-palette.mjs` executa as combinações. A mudança na trilha de recuperação de bancos se limita à expectativa e à massa sintética de testes. A #165 permanece inativa.
