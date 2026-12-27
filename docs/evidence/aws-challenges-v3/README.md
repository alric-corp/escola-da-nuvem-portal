# Evidências · AWS Challenges Experience V3 (30 desafios CLF-C02)

Iniciativa [#338](https://github.com/alric-corp/escola-da-nuvem-portal/issues/338) · entregas #339 a #346. Evolução do catálogo de **22 para 30 desafios conceituais interativos** alinhados ao guia oficial do exame **AWS Certified Cloud Practitioner (CLF-C02)**, preservando integralmente IDs, versões, gabaritos, rotas, primeiros destinos históricos (`challengeNewerIds`), guarda de exame ativo e histórico local dos 22 desafios anteriores.

## 1. Distribuição por domínio (30 desafios)

| Domínio oficial CLF-C02 | Antes da V3 | Novos na V3 | Total no catálogo |
| --- | ---: | ---: | ---: |
| Domínio 1 — Conceitos da nuvem | 4 | +3 | **7** |
| Domínio 2 — Segurança e conformidade | 5 | +4 | **9** |
| Domínio 3 — Tecnologia e serviços da nuvem | 10 | +0 | **10** |
| Domínio 4 — Cobrança, preços e suporte | 3 | +1 | **4** |
| **Total** | **22** | **+8** | **30** |

## 2. Matriz das 19 declarações de tarefa do guia CLF-C02

Com a entrega do `CH-V3-03` (`clf-responsavel-pelo-orcamento`, tarefa principal `1.4`), **todas as 19 tarefas oficiais** do guia CLF-C02 passam a contar com pelo menos um desafio conceitual tendo a tarefa como classificação principal, além das conexões secundárias:

| Tarefa | Declaração resumida do guia CLF-C02 | Desafios com tarefa principal | Desafios com tarefa secundária |
| --- | --- | --- | --- |
| **1.1** | Definir os benefícios da Nuvem AWS | `clf-economia-da-nuvem` | — |
| **1.2** | Identificar os princípios de design da Nuvem AWS (Well-Architected) | `clf-pilares-well-architected`, `clf-encontre-o-risco`, `clf-arquiteto-por-um-dia` | — |
| **1.3** | Entender os benefícios e as estratégias de migração para a Nuvem AWS | `clf-adocao-migracao`, `clf-grande-migracao-aws` | — |
| **1.4** | Entender os conceitos dos aspectos econômicos da nuvem | `clf-responsavel-pelo-orcamento` | `clf-economia-da-nuvem`, `clf-encontre-o-risco` |
| **2.1** | Entender o modelo de responsabilidade compartilhada da AWS | `clf-responsabilidade-compartilhada` | `clf-criptografia-chaves-segredos` |
| **2.2** | Entender os conceitos de governança, conformidade e segurança da nuvem | `clf-auditoria-governanca-conformidade`, `clf-criptografia-chaves-segredos`, `clf-dia-da-auditoria` | `clf-central-seguranca`, `clf-encontre-o-risco`, `clf-resposta-a-incidentes` |
| **2.3** | Identificar os recursos de gerenciamento de acesso da AWS | `clf-identidades-menor-privilegio`, `clf-quem-pode-acessar`, `clf-protegendo-organizacao-aws` | `clf-criptografia-chaves-segredos`, `clf-encontre-o-risco` |
| **2.4** | Identificar os componentes e recursos de segurança | `clf-central-seguranca`, `clf-resposta-a-incidentes` | `clf-auditoria-governanca-conformidade` |
| **3.1** | Definir métodos de implantação e operação na Nuvem AWS | `clf-implantacao-operacao` | — |
| **3.2** | Definir a infraestrutura global da AWS | `clf-infraestrutura-global` | `clf-encontre-o-risco` |
| **3.3** | Identificar os recursos de computação da AWS | `clf-escolha-computacao` | — |
| **3.4** | Identificar os recursos de banco de dados da AWS | `clf-escolha-bancos-de-dados` | — |
| **3.5** | Identificar os recursos de rede da AWS | `clf-redes-conectividade` | — |
| **3.6** | Identificar os recursos de armazenamento da AWS | `clf-armazenamento-custos`, `clf-armazenamento-objetos-blocos-arquivos` | `clf-encontre-o-risco` |
| **3.7** | Identificar os recursos de inteligência artificial, machine learning e analytics da AWS | `clf-dados-analytics-ia` | — |
| **3.8** | Identificar serviços de outras categorias de serviços em escopo da AWS | `clf-integracao-aplicacoes`, `clf-ferramentas-da-equipe` | — |
| **4.1** | Comparar modelos de preços da AWS | `clf-modelos-de-preco`, `clf-investigando-fatura-inesperada` | — |
| **4.2** | Reconhecer recursos para gerenciamento de faturamento, orçamento e custos | `clf-gerenciamento-financeiro` | `clf-investigando-fatura-inesperada` |
| **4.3** | Identificar recursos técnicos da AWS e opções do AWS Support | `clf-suporte-recursos` | — |

## 3. Matriz de habilidades específicas trabalhadas na V3

| Código / Issue | ID do desafio | Onda | Tarefa(s) | Habilidades e conceitos avaliados |
| --- | --- | --- | --- | --- |
| `CH-V3-01` (#339) | `clf-arquiteto-por-um-dia` | Onda A | 1.2 | Seis pilares do Well-Architected (Excelência operacional, Segurança, Confiabilidade, Eficiência de desempenho, Otimização de custos e Sustentabilidade), três desenhos com comparação antes/depois e objetivos de negócio diferentes para o mesmo desenho |
| `CH-V3-02` (#340) | `clf-grande-migracao-aws` | Onda B | 1.3 | AWS Transform MGN (Application Migration Service), AWS DMS, conversão de esquemas (AWS SCT / DMS Schema Conversion), AWS DataSync, AWS Storage Gateway e transferência de arquivos por rede ou em um local físico autorizado, com Snowball Edge e AWS Data Transfer Terminal como contexto |
| `CH-V3-03` (#341) | `clf-responsavel-pelo-orcamento` | Onda B | 1.4 | CAPEX × OPEX, custos fixos e variáveis, pagamento conforme o uso, dimensionamento adequado (right-sizing), automação, economias de escala, licença incluída × BYOL e comparação de transição e operação no mesmo horizonte |
| `CH-V3-04` (#342) | `clf-quem-pode-acessar` | Onda A | 2.3 | IAM User, IAM Group, IAM Role, IAM Policy (gerenciada pela AWS × personalizada), menor privilégio, negação implícita, Allow, Deny explícito e SCP como limite máximo em contas-membro (sem JSON) |
| `CH-V3-05` (#343) | `clf-protegendo-organizacao-aws` | Onda B | 2.3 | Proteção do usuário-raiz, MFA, AWS IAM Identity Center, federação de identidade com IdP corporativo, credenciais temporárias, roles para aplicações e roles de acesso entre contas |
| `CH-V3-06` (#344) | `clf-dia-da-auditoria` | Onda A | 2.2 | AWS Artifact (relatórios e acordos), AWS CloudTrail, AWS Config, Amazon CloudWatch, AWS Audit Manager (em configuração elegível ativa) e conformidade compartilhada por serviço, setor e Região |
| `CH-V3-07` (#345) | `clf-resposta-a-incidentes` | Onda A | 2.4 (sec. 2.2) | Sequência defensiva com AWS Trusted Advisor, Amazon Inspector, Amazon GuardDuty, AWS WAF, AWS Shield, AWS Firewall Manager, AWS Security Hub, boletins/avisos oficiais de segurança da AWS e soluções de terceiros no AWS Marketplace |
| `CH-V3-08` (#346) | `clf-investigando-fatura-inesperada` | Onda B | 4.1 (sec. 4.2) | Custos de computação EC2 em execução, armazenamento EBS/snapshots em instâncias paradas, saída para a internet, transferência entre AZs e Regiões, Savings Plans e Reserved Instances, cobrança consolidada, compartilhamento de descontos e tags de alocação de custos |

## 4. Adequação pedagógica ao nível Foundational (CLF-C02)

1. **Interpretação de necessidade de negócio em vez de implementação:** todas as posições apresentam problemas organizacionais em linguagem clara para estudantes iniciantes (incluindo pessoas em transição de carreira sem experiência prévia em TI), exigindo reconhecer a finalidade de cada serviço ou princípio e diferenciar alternativas próximas.
2. **Ausência de complexidade de nível Associate/Professional:** nenhum desafio exige escrita de código, comandos da AWS CLI, leitura ou autoria de políticas IAM em JSON, modelos Terraform/CloudFormation, cálculo de sub-redes/preços reais ou procedimentos técnicos/ofensivos de resposta a incidentes.
3. **Valores didáticos e premissas explícitas:** nos desafios econômicos e financeiros (`CH-V3-03` e `CH-V3-08`), os números usam unidades fictícias (`UM` e `UF`) com quadros comparativos expansíveis (`factTable`), demonstrando inclusive cenários em que a nuvem sob demanda **não** é mais barata que servidores próprios já amortizados.
4. **Precisão factual e ciclo de vida vigente AWS:** as opções e explicações respeitam a nomenclatura da Biblioteca do portal (com expansão automática via `serviceTitle` para `AWS DMS` e `AWS SCT`) e documentam avisos atuais da AWS (como `AWS Transform MGN`, `DMS Schema Conversion`, manutenção do `AWS Audit Manager` restrita a configurações elegíveis existentes e as condições de disponibilidade de Snowball Edge e AWS Data Transfer Terminal descritas abaixo).
5. **Neutralidade e acessibilidade equivalentes:** nenhuma cor, posição ou texto anterior à validação antecipa o gabarito; todas as montagens funcionam por arraste (mouse e toque), seleção por teclado (`Tab`, `Enter`, `Esc` com `aria-live="polite"`) e alternativa equivalente em **Responder por lista**.

### Fontes da AWS para CH-V3-02

Conferidas em 27/12/2026.

- AWS Transform MGN é o nome atual de AWS Application Migration Service e atende à migração de servidores por *rehost*. AWS DMS replica dados de bancos também entre mecanismos diferentes. O próprio AWS DMS oferece DMS Schema Conversion. O enunciado separa os cartões pela função representada em cada um. [AWS Transform MGN](https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html) · [AWS DMS](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html) · [DMS Schema Conversion](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_SchemaConversion.html) · [AWS SCT](https://docs.aws.amazon.com/SchemaConversionTool/latest/userguide/agents.html)
- AWS DataSync permite mover arquivos pela rede e com agendamento. Amazon S3 File Gateway oferece acesso SMB ou NFS a arquivos armazenados no S3, com cache local. [AWS DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html) · [Agendamento](https://docs.aws.amazon.com/datasync/latest/userguide/task-scheduling.html) · [Amazon S3 File Gateway](https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html)
- Snowball Edge Storage Optimized e Compute Optimized têm fim de suporte nas Regiões comerciais em 31/12/2026. A AWS descreve condições próprias para clientes com trabalhos ativos no AWS GovCloud e em ADC. A disponibilidade já estava restrita a clientes elegíveis existentes. AWS Data Transfer Terminal depende de elegibilidade, local disponível e reserva aprovada. No cenário, a equipe leva seus próprios dispositivos e usa a conexão do local. [Aviso do Snowball Edge](https://aws.amazon.com/snowball/) · [Mudança de disponibilidade](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) · [AWS Data Transfer Terminal](https://docs.aws.amazon.com/datatransferterminal/latest/userguide/what-is-dtt.html)
- A tarefa 1.3 avalia benefícios e estratégias de migração. A lista de serviços do exame inclui Application Migration Service, AWS DMS, AWS SCT e AWS Storage Gateway. Snowball Edge e AWS Data Transfer Terminal entram como contexto de transferência física. O desafio pede reconhecimento da finalidade dos serviços. [Tarefa 1.3](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) · [Serviços em escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html)

## 5. Inventário completo dos 30 desafios

| # | ID estável | Título | Versão | Domínio | Tarefa principal | Secundárias | Posições / layout | Onda |
| ---: | --- | --- | :---: | --- | :---: | --- | --- | --- |
| 1 | `clf-armazenamento-custos` | Armazenamento e custos | v1 | Domínio 3 | 3.6 | — | 4 (cards) | V1 (piloto) |
| 2 | `clf-integracao-aplicacoes` | Integração de aplicações | v1 | Domínio 3 | 3.8 | — | 3 (diagram) | V1 (piloto) |
| 3 | `clf-responsabilidade-compartilhada` | Quem é responsável? | v1 | Domínio 2 | 2.1 | — | 12 (cards) | V2 · Onda 1 |
| 4 | `clf-identidades-menor-privilegio` | Identidades e menor privilégio | v1 | Domínio 2 | 2.3 | — | 6 (cards) | V2 · Onda 1 |
| 5 | `clf-central-seguranca` | Central de segurança | v1 | Domínio 2 | 2.4 | 2.2 | 7 (cards) | V2 · Onda 1 |
| 6 | `clf-infraestrutura-global` | Infraestrutura global | v1 | Domínio 3 | 3.2 | — | 4 (diagram) | V2 · Onda 1 |
| 7 | `clf-escolha-computacao` | Escolha de computação | v1 | Domínio 3 | 3.3 | — | 8 (diagram) | V2 · Onda 1 |
| 8 | `clf-escolha-bancos-de-dados` | Escolha de bancos de dados | v1 | Domínio 3 | 3.4 | — | 7 (cards) | V2 · Onda 1 |
| 9 | `clf-redes-conectividade` | Redes e conectividade | v1 | Domínio 3 | 3.5 | — | 10 (cards) | V2 · Onda 1 |
| 10 | `clf-modelos-de-preco` | Modelos de preço do EC2 | v1 | Domínio 4 | 4.1 | — | 10 (cards) | V2 · Onda 1 |
| 11 | `clf-gerenciamento-financeiro` | Gerenciamento financeiro | v1 | Domínio 4 | 4.2 | — | 6 (cards) | V2 · Onda 1 |
| 12 | `clf-economia-da-nuvem` | Benefícios e economia da nuvem | v1 | Domínio 1 | 1.1 | 1.4 | 15 (diagram) | V2 · Onda 2 |
| 13 | `clf-auditoria-governanca-conformidade` | Trilha de auditoria, governança e conformidade | v1 | Domínio 2 | 2.2 | 2.4 | 4 (cards) | V2 · Onda 2 |
| 14 | `clf-armazenamento-objetos-blocos-arquivos` | Onde guardar os dados da loja? | v1 | Domínio 3 | 3.6 | — | 7 (diagram) | V2 · Onda 2 |
| 15 | `clf-suporte-recursos` | Suporte e recursos de ajuda | v1 | Domínio 4 | 4.3 | — | 8 (cards) | V2 · Onda 2 |
| 16 | `clf-pilares-well-architected` | Revisão de arquitetura da loja | v1 | Domínio 1 | 1.2 | — | 8 (cards) | V2 · Onda 3 |
| 17 | `clf-adocao-migracao` | Como preparar a adoção da nuvem? | v1 | Domínio 1 | 1.3 | — | 13 (diagram) | V2 · Onda 3 |
| 18 | `clf-criptografia-chaves-segredos` | Proteção dos dados da loja | v1 | Domínio 2 | 2.2 | 2.1, 2.3 | 9 (diagram) | V2 · Onda 3 |
| 19 | `clf-implantacao-operacao` | Implantação e operação na AWS | v1 | Domínio 3 | 3.1 | — | 7 (diagram) | V2 · Onda 3 |
| 20 | `clf-dados-analytics-ia` | Dados, Analytics e inteligência artificial | v1 | Domínio 3 | 3.7 | — | 10 (cards) | V2 · Onda 3 |
| 21 | `clf-ferramentas-da-equipe` | Serviços das equipes da loja | v1 | Domínio 3 | 3.8 | — | 11 (diagram) | V2 · Onda 3 |
| 22 | `clf-encontre-o-risco` | Encontre o risco na Livraria Ipê | v1 | Domínio 1 | 1.2 | 1.4, 2.2, 2.3, 3.2, 3.6 | 8 (diagram) | O6 (#236) |
| 23 | `clf-arquiteto-por-um-dia` | Arquiteto por um dia | v1 | Domínio 1 | 1.2 | — | 7 (diagram) | V3 · Onda A (CH-V3-01, #339) |
| 24 | `clf-quem-pode-acessar` | Quem pode acessar o quê? | v1 | Domínio 2 | 2.3 | — | 8 (diagram) | V3 · Onda A (CH-V3-04, #342) |
| 25 | `clf-dia-da-auditoria` | O dia da auditoria | v1 | Domínio 2 | 2.2 | — | 7 (diagram) | V3 · Onda A (CH-V3-06, #344) |
| 26 | `clf-resposta-a-incidentes` | Central de resposta a incidentes | v1 | Domínio 2 | 2.4 | 2.2 | 9 (diagram) | V3 · Onda A (CH-V3-07, #345) |
| 27 | `clf-grande-migracao-aws` | A grande migração para a AWS | v1 | Domínio 1 | 1.3 | — | 6 (diagram) | V3 · Onda B (CH-V3-02, #340) |
| 28 | `clf-responsavel-pelo-orcamento` | Você é o responsável pelo orçamento | v1 | Domínio 1 | 1.4 | — | 8 (diagram) | V3 · Onda B (CH-V3-03, #341) |
| 29 | `clf-protegendo-organizacao-aws` | Protegendo uma organização AWS | v1 | Domínio 2 | 2.3 | — | 7 (diagram) | V3 · Onda B (CH-V3-05, #343) |
| 30 | `clf-investigando-fatura-inesperada` | Investigando uma fatura inesperada | v1 | Domínio 4 | 4.1 | 4.2 | 8 (diagram) | V3 · Onda B (CH-V3-08, #346) |

## 6. Evidências visuais

### Galeria histórica do head `67139c8`

- **Catálogo com 30 desafios** · [Desktop 1440 Claro](catalogo-30-desktop-light.jpg) · [Mobile 390 Escuro](catalogo-30-mobile-dark.jpg)

| Desafio V3 | Desktop 1440 × 1050 (Claro) | Mobile 390 × 844 (Escuro, toque) | 320 × 844 · Texto a 200% (32 px) | Reflow emulado (320 × 256, DPR 4) |
| --- | --- | --- | --- | --- |
| `CH-V3-01` · `clf-arquiteto-por-um-dia` | [1440 Claro](clf-arquiteto-por-um-dia-1440-light.jpg) | [390 Escuro](clf-arquiteto-por-um-dia-390-dark.jpg) | [320 · 200%](clf-arquiteto-por-um-dia-320-texto200-dark.jpg) | [Reflow emulado](clf-arquiteto-por-um-dia-zoom400-light.jpg) |
| `CH-V3-02` · `clf-grande-migracao-aws` | [1440 Claro](clf-grande-migracao-aws-1440-light.jpg) | [390 Escuro](clf-grande-migracao-aws-390-dark.jpg) | [320 · 200%](clf-grande-migracao-aws-320-texto200-dark.jpg) | — |
| `CH-V3-03` · `clf-responsavel-pelo-orcamento` | [1440 Claro](clf-responsavel-pelo-orcamento-1440-light.jpg) | [390 Escuro](clf-responsavel-pelo-orcamento-390-dark.jpg) | [320 · 200%](clf-responsavel-pelo-orcamento-320-texto200-dark.jpg) | — |
| `CH-V3-04` · `clf-quem-pode-acessar` | [1440 Claro](clf-quem-pode-acessar-1440-light.jpg) | [390 Escuro](clf-quem-pode-acessar-390-dark.jpg) | [320 · 200%](clf-quem-pode-acessar-320-texto200-dark.jpg) | — |
| `CH-V3-05` · `clf-protegendo-organizacao-aws` | [1440 Claro](clf-protegendo-organizacao-aws-1440-light.jpg) | [390 Escuro](clf-protegendo-organizacao-aws-390-dark.jpg) | [320 · 200%](clf-protegendo-organizacao-aws-320-texto200-dark.jpg) | — |
| `CH-V3-06` · `clf-dia-da-auditoria` | [1440 Claro](clf-dia-da-auditoria-1440-light.jpg) | [390 Escuro](clf-dia-da-auditoria-390-dark.jpg) | [320 · 200%](clf-dia-da-auditoria-320-texto200-dark.jpg) | — |
| `CH-V3-07` · `clf-resposta-a-incidentes` | [1440 Claro](clf-resposta-a-incidentes-1440-light.jpg) | [390 Escuro](clf-resposta-a-incidentes-390-dark.jpg) | [320 · 200%](clf-resposta-a-incidentes-320-texto200-dark.jpg) | — |
| `CH-V3-08` · `clf-investigando-fatura-inesperada` | [1440 Claro](clf-investigando-fatura-inesperada-1440-light.jpg) | [390 Escuro](clf-investigando-fatura-inesperada-390-dark.jpg) | [320 · 200%](clf-investigando-fatura-inesperada-320-texto200-dark.jpg) | [Reflow emulado](clf-investigando-fatura-inesperada-zoom400-light.jpg) |

### Saneamento do #347

As capturas e o relatório JSON desta seção correspondem ao head `bf6c28b`. O [saneamento pedagógico](#8-saneamento-pedagógico-final-do-347) tem evidências próprias.

A contraprova no head `67139c8` encontrou duas caixas de texto na data de cada um dos oito desafios com Verdana, 320 CSS px e texto a 200%. O saneamento mantém cada data em uma linha no elemento `time`, permitindo que o rótulo reflua. Na primeira correção, o último algarismo avançava 4,125 px além do `summary` nesse perfil e ficava parcialmente cortado no recorte. O recuo compacto devolve essa largura à linha. O teste agora exige uma única caixa de texto para a data, contida no `summary`, no painel e no viewport, e confere `datetime`. As capturas em Verdana incluem o painel inteiro. [Contraprova independente](https://github.com/alric-corp/escola-da-nuvem-portal/issues/338#issuecomment-8124592807)

| Perfil | Largura × altura CSS | Texto e escala | Datas inteiras | Estados medidos |
| --- | --- | --- | ---: | ---: |
| Verdana | 320 × 844 | 32 px na raiz, DPR 1 e Verdana confirmada nos glifos da data | 8/8 | 24 |
| Reflow emulado | 320 × 256 | 16 px na raiz e DPR 4, viewport definido por Playwright | 8/8 | 24 |
| Zoom nativo do Chromium | 1280 × 937 → 320 × 234 | 16 px na raiz e DPR 1 → 4, zoom da aba de 100% → 400% | 8/8 | 24 |

O perfil nativo usa `chrome.tabs.setZoom(4)` e mede a escala com `chrome.tabs.getZoom()` em Chromium *headless*. A captura usa o viewport do navegador. O teste mede o enunciado, a resposta por lista com os quadros abertos e o retorno da validação. Os 72 estados ficaram sem rolagem horizontal da página nem fragmentos de palavra detectados. Quatro desafios apresentaram rolagem dentro dos quadros de dados nos três perfis. O relatório registra ambas as larguras e a lista completa de fragmentos por estado, com as células dos quadros incluídas. Quebras linguísticas em hífen ou barra seguem a regra do detector, que verifica a data por inteiro. [Medições completas](medicoes.json) · [Captura do zoom nativo](saneamento/zoom-nativo-400-clf-grande-migracao-aws.jpg)

Capturas do retorno em Verdana a 320 CSS px e texto a 200%

| Desafio | Data no retorno |
| --- | --- |
| CH-V3-01 | [Arquiteto por um dia](saneamento/verdana-320-texto200-clf-arquiteto-por-um-dia.jpg) |
| CH-V3-02 | [A grande migração](saneamento/verdana-320-texto200-clf-grande-migracao-aws.jpg) |
| CH-V3-03 | [Orçamento](saneamento/verdana-320-texto200-clf-responsavel-pelo-orcamento.jpg) |
| CH-V3-04 | [Quem pode acessar](saneamento/verdana-320-texto200-clf-quem-pode-acessar.jpg) |
| CH-V3-05 | [Organização AWS](saneamento/verdana-320-texto200-clf-protegendo-organizacao-aws.jpg) |
| CH-V3-06 | [Auditoria](saneamento/verdana-320-texto200-clf-dia-da-auditoria.jpg) |
| CH-V3-07 | [Resposta a incidentes](saneamento/verdana-320-texto200-clf-resposta-a-incidentes.jpg) |
| CH-V3-08 | [Fatura inesperada](saneamento/verdana-320-texto200-clf-investigando-fatura-inesperada.jpg) |

Os 117 resultados Playwright históricos pertencem à execução anterior. O CI do head `67139c8` registrou 117 aprovações e 2 casos opcionais pulados nas mesmas cinco suítes, no checkout `6482618`. O teste de data acrescenta um caso a esse recorte. O registro no PR associa a nova execução ao SHA e à árvore efetivamente testados. [CI histórico](https://github.com/alric-corp/escola-da-nuvem-portal/actions/runs/52121784064) · [PR #347](https://github.com/alric-corp/escola-da-nuvem-portal/pull/347)

## 7. Como reproduzir localmente

```sh
npm run build
npm test
npm run test:browser:check
node --test tests/aws-challenges-palette-browser.mjs tests/aws-challenges-names-browser.mjs tests/aws-challenges-browser.mjs tests/integrated-learning-flow-browser.mjs tests/recovery-journey-browser.mjs
```

Para repetir as medições sob a trava `browser-heavy`, use o Chromium do Playwright e um ambiente com Verdana instalada.

```sh
for perfil in verdana-320-texto200 reflow-320-dpr4 zoom-nativo-400; do
  node docs/evidence/aws-challenges-v3/verificar-reflow.mjs "$perfil" /tmp/aws-challenges-v3-reflow
done
```

> Os testes são executados sobre a distribuição estática construída (`frontend/dist`) em servidor local de loopback, com contas e dados puramente sintéticos e bloqueio de requisições externas. A avaliação com leitores de tela reais e estudantes permanece escopo da validação dedicada com usuários.

## 8. Saneamento pedagógico final do #347

O parecer independente encontrou sete P2 e seis P3 remanescentes após a revalidação de `bf6c28b`. A matriz registra o critério observável de cada correção e o teste que o exercita. Os testes dedicados verificam também as opções incorretas de cada posição. [Parecer](https://github.com/alric-corp/escola-da-nuvem-portal/issues/338#issuecomment-8124469721) · [Revalidação anterior](https://github.com/alric-corp/escola-da-nuvem-portal/issues/338#issuecomment-8124719502)

| Achado | Correção e critério de aceitação | Evidência e fonte |
| --- | --- | --- |
| #339 · P2 · Sobreposição com #140 | Sete pareceres avaliam três mudanças. Registros, fila e acervo se repetem com objetivos distintos. O mesmo desenho leva a pilares diferentes conforme a medida de sucesso. O último parecer aceita dois pilares com metas de igual peso. | [`aws-challenges-architect-for-a-day.mjs`](../../../tests/aws-challenges-architect-for-a-day.mjs) · [Pilares](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html) |
| #339 · P3 · Link e réplica em espera | O link abre as definições oficiais. O exemplo de recuperação qualifica o Multi-AZ com uma instância principal e uma réplica em espera, sem atribuir consultas de leitura à réplica. | [`aws-challenges-architect-for-a-day.mjs`](../../../tests/aws-challenges-architect-for-a-day.mjs) · [Amazon RDS Multi-AZ com uma réplica em espera](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html) |
| #341 · P2 · Gabarito nas hipóteses | As premissas aceitam mais de um parecer justificável sem anunciar os vereditos. O teste de navegador prova que o parecer inadequado só recebe marcação e justificativa depois da validação. | [`aws-challenges-budget-owner.mjs`](../../../tests/aws-challenges-budget-owner.mjs) · [`aws-challenges-browser.mjs`](../../../tests/aws-challenges-browser.mjs) · [Guia CLF-C02, tarefa 1.4](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) |
| #341 · P3 · Comparação econômica e licenciamento | O parecer final separa transição e operação em dois anos. O feedback distingue CAPEX/OPEX de custo fixo/variável e condiciona licença incluída à oferta e edição disponíveis. | [`aws-challenges-budget-owner.mjs`](../../../tests/aws-challenges-budget-owner.mjs) · [Licenças do RDS for Oracle](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Oracle.Concepts.Licensing.html) |
| #342 · P2 · SCP versus Deny explícito | A região pedida fica fora da lista de permissões da OU. A permissão de IAM existe e o caso declara a ausência de Deny explícito. O feedback diferencia essa omissão de um Deny explícito em SCP. | [`aws-challenges-who-can-access.mjs`](../../../tests/aws-challenges-who-can-access.mjs) · [Avaliação de SCPs](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html) |
| #343 · P2 · Federação, sincronização e sessões | A federação autentica com o provedor externo, a sincronização atualiza usuários e grupos e as sessões já emitidas têm validade própria. | [`aws-challenges-protecting-organization.mjs`](../../../tests/aws-challenges-protecting-organization.mjs) · [Provedores externos](https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-idp.html) · [Sessões](https://docs.aws.amazon.com/singlesignon/latest/userguide/authconcept.html) |
| #343 · P3 · Usuário-raiz e delegação | Uma SCP limita o usuário-raiz de conta-membro nas ações abrangidas. A delegação combina autorização na origem, confiança no destino e as permissões da role de destino. | [`aws-challenges-protecting-organization.mjs`](../../../tests/aws-challenges-protecting-organization.mjs) · [SCPs](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) · [Delegação entre contas](https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html) |
| #344 · P3 · Exigência auditável no S3 | O caso pede o histórico da criptografia padrão usando chaves AWS KMS. O feedback ensina a avaliação por mudança de configuração no caso, com explicação geral dos gatilhos do Config. | [`aws-challenges-audit-day.mjs`](../../../tests/aws-challenges-audit-day.mjs) · [Regra de criptografia padrão com KMS](https://docs.aws.amazon.com/config/latest/developerguide/s3-default-encryption-kms.html) · [Gatilhos do Config](https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config_components.html) |
| #345 · P2 · Trusted Advisor e plano | A empresa dispõe das verificações completas. O retorno distingue a cobertura do plano básico da cobertura integral e dá exemplos de categorias sem exigir decorar um total. | [`aws-challenges-incident-response.mjs`](../../../tests/aws-challenges-incident-response.mjs) · [Planos e verificações](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html) · [Categorias](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor-check-reference.html) |
| #345 · P2 · Exigência de solução nativa | A premissa visível exige serviços nativos nas etapas 1 a 7 antes da montagem. A consulta oficial e a contratação de parceiros continuam decisões distintas nas etapas seguintes. | [`aws-challenges-incident-response.mjs`](../../../tests/aws-challenges-incident-response.mjs) · [AWS Marketplace](https://docs.aws.amazon.com/marketplace/latest/buyerguide/what-is-marketplace.html) |
| #345 · P3 · Security Hub, CSPM e Firewall Manager | Security Hub reúne e prioriza achados. CSPM avalia controles de postura. A aplicação automática pelo Firewall Manager depende da política e abrange as contas e recursos incluídos no escopo. | [`aws-challenges-incident-response.mjs`](../../../tests/aws-challenges-incident-response.mjs) · [Security Hub e CSPM](https://docs.aws.amazon.com/securityhub/latest/userguide/what-are-securityhub-services.html) · [Escopo do Firewall Manager](https://docs.aws.amazon.com/waf/latest/developerguide/policy-scope.html) |
| #346 · P2 · Tags e conciliação | Os 140 UF sem identificação compõem os 830 UF. A ação classifica gastos futuros. A ativação retroativa se aplica a períodos em que a tag já estava no recurso. | [`aws-challenges-unexpected-invoice.mjs`](../../../tests/aws-challenges-unexpected-invoice.mjs) · [Backfill de tags](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-allocation-backfill.html) |
| #346 · P3 · Computação, tráfego e descontos | A cobrança de computação se baseia no tempo de execução medido. O tráfego depende do serviço e do trajeto. O compromisso cobre primeiro uso compatível da conta compradora, e o excedente pode atender contas elegíveis com compartilhamento ativo. | [`aws-challenges-unexpected-invoice.mjs`](../../../tests/aws-challenges-unexpected-invoice.mjs) · [Estados e cobrança de EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html#billing-by-instance-state) · [Transferência de dados](https://docs.aws.amazon.com/cur/latest/userguide/cur-data-transfers-charges.html) · [Compartilhamento de descontos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html) |

Os 22 desafios da `main` permanecem com as mesmas definições, versões, rotas e destinos históricos. O catálogo comporta 30 desafios distribuídos em 7, 9, 10 e 4, com as 19 tarefas cobertas como principais. A V3 ainda é inédita na `main` e usa `v1`. Suas oito matrizes cobrem 480 combinações em 60 posições, com 62 escolhas aceitas. O handoff registra o SHA, a árvore, o CI e a revisão independente. [Coordenação da integração](https://github.com/alric-corp/escola-da-nuvem-portal/issues/65#issuecomment-8125188245)
