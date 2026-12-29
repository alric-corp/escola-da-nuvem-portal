# Evidências — Aprendizagem Integrada V2 · Continuidade Pedagógica CLF-C02 (`#361`)

- **Issue:** `#361` (Refs `#190`, `#328`)
- **Operação:** `Argon OP 1`
- **Arquitetura e ADR:** [arquitetura-aprendizagem-integrada-clf-c02.md](../../arquitetura-aprendizagem-integrada-clf-c02.md) · [adr-aprendizagem-integrada-clf-c02.md](../../adr-aprendizagem-integrada-clf-c02.md)
- **Suítes de regressão:** [tests/integrated-learning-flow.mjs](../../../tests/integrated-learning-flow.mjs) · [tests/integrated-learning-flow-browser.mjs](../../../tests/integrated-learning-flow-browser.mjs)

---

## 1. Diagnóstico da Situação Anterior (`main@2c4e1b61fcf7`)

Após a publicação da Onda 1 (`#328` / PR `#335`) e da expansão V3 dos Desafios (`#338` / PR `#347`), o portal contava com **175 referências canônicas** (`111` serviços `s:`, `34` fundamentos `f:` e `30` comparações `c:`), **339 Flashcards** (`175/175` referências cobertas), **30 desafios conceituais** (`63` montagens válidas; `13` de uso único e `17` reutilizáveis) e **24 simulados** (`1.560` questões).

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
   - No Domínio 2, `5/6` fundamentos de segurança, identidade, criptografia, auditoria e governança não listavam suas comparações dedicadas em `network-security.js`.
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
| Primeiros destinos pré-existentes alterados (`regressões`) | — | `0 / 131` | **`0`** |
| Links inválidos ou duplicados nos catálogos | `0` | `0` | `0` |

### 2.2 Cobertura das 19 Declarações de Tarefa do Guia CLF-C02

| Domínio / Tarefa CLF-C02 | Desafios da tarefa | Referências da tarefa com desafio (Antes → Depois) |
|---|---|---:|
| **1.1** — Benefícios da nuvem AWS | `clf-economia-da-nuvem` | `3 / 8` → **`6 / 8`** |
| **1.2** — Pilares do AWS Well-Architected | `clf-pilares-well-architected`, `clf-encontre-o-risco`, `clf-arquiteto-por-um-dia` | `3 / 6` → **`5 / 6`** |
| **1.3** — Migração e adoção da nuvem (AWS CAF / 7 Rs) | `clf-adocao-migracao`, `clf-grande-migracao-aws` | `8 / 10` → `8 / 10` |
| **1.4** — Aspectos econômicos da nuvem | `clf-economia-da-nuvem`, `clf-encontre-o-risco`, `clf-responsavel-pelo-orcamento` | `3 / 3` → `3 / 3` |
| **2.1** — Modelo de responsabilidade compartilhada | `clf-responsabilidade-compartilhada`, `clf-criptografia-chaves-segredos` | `4 / 4` → `4 / 4` |
| **2.2** — Governança, conformidade e proteção de dados | `clf-auditoria-governanca-conformidade`, `clf-criptografia-chaves-segredos`, `clf-dia-da-auditoria`, `clf-central-seguranca`, `clf-encontre-o-risco`, `clf-resposta-a-incidentes` | `10 / 12` → `10 / 12` |
| **2.3** — Gerenciamento de identidade e acesso | `clf-identidades-menor-privilegio`, `clf-quem-pode-acessar`, `clf-protegendo-organizacao-aws`, `clf-criptografia-chaves-segredos`, `clf-encontre-o-risco` | `8 / 10` → `8 / 10` |
| **2.4** — Componentes e recursos de segurança | `clf-central-seguranca`, `clf-resposta-a-incidentes`, `clf-auditoria-governanca-conformidade` | `17 / 20` → `17 / 20` |
| **3.1** — Implantação e operação na AWS | `clf-implantacao-operacao` | `11 / 14` → `11 / 14` |
| **3.2** — Infraestrutura global da AWS | `clf-infraestrutura-global`, `clf-encontre-o-risco` | `6 / 11` → **`9 / 11`** |
| **3.3** — Recursos de computação da AWS | `clf-escolha-computacao` | `10 / 19` → **`13 / 19`** |
| **3.4** — Recursos de banco de dados da AWS | `clf-escolha-bancos-de-dados` | `8 / 12` → **`10 / 12`** |
| **3.5** — Recursos de rede da AWS | `clf-redes-conectividade` | `13 / 20` → `13 / 20` |
| **3.6** — Recursos de armazenamento da AWS | `clf-armazenamento-custos`, `clf-armazenamento-objetos-blocos-arquivos`, `clf-encontre-o-risco` | `14 / 16` → `14 / 16` |
| **3.7** — Recursos de IA/ML e Analytics da AWS | `clf-dados-analytics-ia` | `10 / 20` → **`13 / 20`** |
| **3.8** — Integração de aplicações e outros casos de uso | `clf-integracao-aplicacoes`, `clf-ferramentas-da-equipe` | `20 / 20` → `20 / 20` |
| **4.1** — Modelos de preços da AWS | `clf-modelos-de-preco`, `clf-investigando-fatura-inesperada` | `5 / 5` → `5 / 5` |
| **4.2** — Gerenciamento de cobrança, orçamento e custos | `clf-gerenciamento-financeiro`, `clf-investigando-fatura-inesperada` | `10 / 10` → `10 / 10` |
| **4.3** — Recursos técnicos e opções do AWS Support | `clf-suporte-recursos` | `7 / 7` → `7 / 7` |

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

## 3. Novos Vínculos Implementados e Justificativa Pedagógica

### 3.1 Desafios Conceituais ([frontend/data/aws-challenges/catalog.js](../../../frontend/data/aws-challenges/catalog.js))
- **`clf-economia-da-nuvem`** (`1.1`, secundária `1.4`): adicionados `f:beneficios-da-nuvem`, `f:elasticidade-e-resiliencia` e `c:escala-elasticidade-e-agilidade` — o desafio exercita nominalmente os seis benefícios da nuvem e diferencia elasticidade, escalabilidade, agilidade e alta disponibilidade.
- **`clf-escolha-computacao`** (`3.3`): adicionados `f:elasticidade-e-resiliencia` e `c:containers-na-aws` — o desafio exercita ELB + EC2 Auto Scaling em variações de campanha e contrasta ECS, EKS e Fargate; mantém `clf-escolha-computacao` como primeiro destino de `f:elasticidade-e-resiliencia` em conformidade com o plano `elb-autoscaling` (`#165`).
- **`clf-escolha-bancos-de-dados`** (`3.4`): adicionados `f:bancos-e-cache` e `c:bancos-gerenciados` — o desafio pratica diretamente RDS, Aurora, DynamoDB, ElastiCache, banco autogerenciado em EC2, DMS e SCT (atualizando a trilha sintética `bancos-gerenciados` em `tests/fixtures/recovery-synthetic-plans.mjs`).
- **`clf-dados-analytics-ia`** (`3.7`): adicionados `f:analytics-e-ia`, `f:machine-learning-e-ia` e `c:analytics-aws` — as duas estações do desafio exercitam Athena, Kinesis, Glue, Redshift e QuickSight (Analytics) e SageMaker AI, Rekognition, Comprehend, Lex e Polly (IA/ML).

### 3.2 Pontes no Comparador, Fundamentos e Serviços ([frontend/aws-comparisons/index.js](../../../frontend/aws-comparisons/index.js))
- **Armazenamento (`c:armazenamento-aws`):** `relatedRefs` ampliado com `s:fsx` e `s:storage-gateway`.
- **Migração (`c:estrategias-de-migracao` e `c:ferramentas-de-transferencia`):** `c:estrategias-de-migracao` conectado a `f:aws-caf`, `s:dms`, `s:schema-conversion-tool`, `s:application-discovery-service`, `s:migration-hub` e `s:migration-evaluator`; `c:ferramentas-de-transferencia` conectado a `s:schema-conversion-tool`.
- **FinOps e Custos (`c:ferramentas-de-custos` e `c:modelos-de-compra`):** `c:ferramentas-de-custos` conectado a `f:cobranca-e-custos`, `s:organizations` e `s:compute-optimizer`; `c:modelos-de-compra` conectado a `s:fargate`, `s:lambda` e `f:cobranca-e-custos`.
- **Segurança e Governança (`network-security.js`):** adicionadas pontes bidirecionais com `f:protecao-e-deteccao`, `f:seguranca-de-redes`, `f:identidades-e-permissoes`, `f:credenciais-e-federacao`, `f:criptografia`, `f:auditoria-e-observabilidade` e `f:governanca-e-conformidade`.
- **Serviços antes sem fundamento e simetrias de `relatedServices`:** `s:api-gateway` → `f:containers-e-serverless` e `f:integracao-e-eventos` (+ `s:lambda.relatedServices`); `s:directory-service` → `f:credenciais-e-federacao`; `s:ram` → `f:governanca-e-conformidade` (+ `s:organizations.relatedServices`); `s:service-catalog` → `f:governanca-e-conformidade` e `f:operacao-da-aws`; `s:service-quotas` → `f:operacao-da-aws` e `f:suporte-aws`; `s:ec2` → `s:auto-scaling`; `s:dynamodb` → `s:aurora` e `s:elasticache`; `s:schema-conversion-tool` → `s:transform-mgn`; `s:organizations` → `s:cost-explorer`.

---

## 4. Percursos Representativos Validados (A a E)

| Percurso | Sequência validada (rotas e controles existentes) |
|---|---|
| **A — Computação** | `f:containers-e-serverless` (ou `f:computacao-na-aws` / `f:elasticidade-e-resiliencia`) → `s:fargate` / `s:ec2` / `s:lambda` / `s:ecs` / `s:eks` → `c:containers-na-aws` / `c:computacao-elastica` → `clf-escolha-computacao` → Flashcards relacionados → `clf-c02/treino-rapido/dominio/3` |
| **B — Bancos de dados** | `f:bancos-e-cache` → `s:rds` / `s:aurora` / `s:dynamodb` → `c:bancos-gerenciados` → `clf-escolha-bancos-de-dados` → Flashcards relacionados → `clf-c02/treino-rapido/dominio/3` |
| **C — Armazenamento** | `f:tipos-de-armazenamento` → `s:s3` / `s:ebs` / `s:efs` / `s:fsx` → `c:armazenamento-aws` → `clf-armazenamento-objetos-blocos-arquivos` → Flashcards relacionados → `clf-c02/treino-rapido/dominio/3` |
| **D — Migração** | `f:estrategias-de-migracao` / `f:aws-caf` → `s:transform-mgn` / `s:dms` / `s:schema-conversion-tool` → `c:estrategias-de-migracao` / `c:ferramentas-de-transferencia` → `clf-adocao-migracao` / `clf-grande-migracao-aws` → Revisão (Flashcards + `clf-c02/treino-rapido/dominio/1`) |
| **E — Custos** | `f:cobranca-e-custos` / `f:modelos-de-compra` / `f:ferramentas-de-custos` → `s:ec2` / `s:organizations` / `s:cost-explorer` / `s:budgets` → `c:modelos-de-compra` / `c:ferramentas-de-custos` → `clf-investigando-fatura-inesperada` / `clf-modelos-de-preco` / `clf-gerenciamento-financeiro` → Flashcards relacionados → `clf-c02/treino-rapido/dominio/4` |

---

## 5. Referências Mantidas sem Desafio por Critério Pedagógico (`35 / 175`)

Para evitar cobertura artificial, **nenhuma referência foi associada apenas por compartilhar categoria ou domínio**:

- **6 comparações sem desafio (`100%` contam com Prática de decisão O1 e Flashcards):**
  - `c:modelos-de-servico` (`IaaS × PaaS × SaaS`), `c:escala-vertical-e-horizontal` (`Scale up × Scale out`), `c:backup-e-recuperacao` (`AWS Backup × Elastic Disaster Recovery`), `c:privatelink-transit-gateway-peering`, `c:gateway-interface-endpoint` (invariante expresso da `#165`) e `c:texto-fala-e-traducao` (`Polly × Transcribe × Translate`, onde apenas Polly participa de `clf-dados-analytics-ia`).
- **29 serviços sem desafio (`100%` contam com Fundamentos e Flashcards):**
  - Serviços que não constituem peça ou resposta avaliada nos 30 cenários atuais: `lightsail`, `batch`, `elastic-beanstalk`, `outposts`, `elastic-disaster-recovery`, `documentdb`, `neptune`, `api-gateway`, `client-vpn`, `privatelink`, `transit-gateway`, `vpn`, `cognito`, `detective`, `macie`, `cloudhsm`, `ram`, `ecr`, `control-tower`, `service-catalog`, `service-quotas`, `emr`, `opensearch`, `amazon-q`, `textract`, `transcribe`, `translate`, `application-discovery-service` e `migration-hub`.
