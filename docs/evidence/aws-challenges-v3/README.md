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
| `CH-V3-01` (#339) | `clf-arquiteto-por-um-dia` | Onda A | 1.2 | Seis pilares do Well-Architected (Excelência operacional, Segurança, Confiabilidade, Eficiência de desempenho, Otimização de custos e Sustentabilidade), comparações antes/depois e desambiguação pelo objetivo de negócio |
| `CH-V3-02` (#340) | `clf-grande-migracao-aws` | Onda B | 1.3 | AWS Transform MGN (Application Migration Service), AWS DMS, conversão de esquemas (AWS SCT / DMS Schema Conversion), AWS DataSync, AWS Storage Gateway e transferência física/alternativa sem banda (Snowball Edge elegível e fim de suporte comercial em 31/12/2026 / AWS Data Transfer Terminal) |
| `CH-V3-03` (#341) | `clf-responsavel-pelo-orcamento` | Onda B | 1.4 | CAPEX × OPEX, custos fixos e variáveis, pagamento conforme o uso, dimensionamento adequado (right-sizing), automação, economias de escala, licença incluída × BYOL e cenários em que a nuvem não é mais barata |
| `CH-V3-04` (#342) | `clf-quem-pode-acessar` | Onda A | 2.3 | IAM User, IAM Group, IAM Role, IAM Policy (gerenciada pela AWS × personalizada), menor privilégio, negação implícita, Allow, Deny explícito e SCP como limite máximo em contas-membro (sem JSON) |
| `CH-V3-05` (#343) | `clf-protegendo-organizacao-aws` | Onda B | 2.3 | Proteção do usuário-raiz, MFA, AWS IAM Identity Center, federação de identidade com IdP corporativo, credenciais temporárias, roles para aplicações e roles de acesso entre contas |
| `CH-V3-06` (#344) | `clf-dia-da-auditoria` | Onda A | 2.2 | AWS Artifact (relatórios e acordos), AWS CloudTrail, AWS Config, Amazon CloudWatch, AWS Audit Manager (em configuração elegível ativa) e conformidade compartilhada por serviço, setor e Região |
| `CH-V3-07` (#345) | `clf-resposta-a-incidentes` | Onda A | 2.4 (sec. 2.2) | Sequência defensiva com AWS Trusted Advisor, Amazon Inspector, Amazon GuardDuty, AWS WAF, AWS Shield, AWS Firewall Manager, AWS Security Hub, boletins/avisos oficiais de segurança da AWS e soluções de terceiros no AWS Marketplace |
| `CH-V3-08` (#346) | `clf-investigando-fatura-inesperada` | Onda B | 4.1 (sec. 4.2) | Custos de computação EC2 em execução, armazenamento EBS/snapshots em instâncias paradas, saída para a internet, transferência entre AZs e Regiões, Savings Plans e Reserved Instances, cobrança consolidada, compartilhamento de descontos e tags de alocação de custos |

## 4. Adequação pedagógica ao nível Foundational (CLF-C02)

1. **Interpretação de necessidade de negócio em vez de implementação:** todas as posições apresentam problemas organizacionais em linguagem clara para estudantes iniciantes (incluindo pessoas em transição de carreira sem experiência prévia em TI), exigindo reconhecer a finalidade de cada serviço ou princípio e diferenciar alternativas próximas.
2. **Ausência de complexidade de nível Associate/Professional:** nenhum desafio exige escrita de código, comandos da AWS CLI, leitura ou autoria de políticas IAM em JSON, modelos Terraform/CloudFormation, cálculo de sub-redes/preços reais ou procedimentos técnicos/ofensivos de resposta a incidentes.
3. **Valores didáticos e premissas explícitas:** nos desafios econômicos e financeiros (`CH-V3-03` e `CH-V3-08`), os números usam unidades fictícias (`UM` e `UF`) com quadros comparativos expansíveis (`factTable`), demonstrando inclusive cenários em que a nuvem sob demanda **não** é mais barata que servidores próprios já amortizados.
4. **Precisão factual e ciclo de vida vigente AWS:** as opções e explicações respeitam a nomenclatura da Biblioteca do portal (com expansão automática via `serviceTitle` para `AWS DMS` e `AWS SCT`) e documentam avisos atuais da AWS (como `AWS Transform MGN`, `DMS Schema Conversion`, manutenção do `AWS Audit Manager` restrita a configurações elegíveis existentes e o fim de suporte comercial do `AWS Snowball` anunciado para 31/12/2026 ao lado do `AWS Data Transfer Terminal`).
5. **Neutralidade e acessibilidade equivalentes:** nenhuma cor, posição ou texto anterior à validação antecipa o gabarito; todas as montagens funcionam por arraste (mouse e toque), seleção por teclado (`Tab`, `Enter`, `Esc` com `aria-live="polite"`) e alternativa equivalente em **Responder por lista**.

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

## 6. Evidências visuais (desktop, mobile, 320 px a 200% e zoom 400%)

- **Catálogo com 30 desafios:** [Desktop 1440 Claro](catalogo-30-desktop-light.jpg) · [Mobile 390 Escuro](catalogo-30-mobile-dark.jpg) · [Medições automatizadas](medicoes.json)

| Desafio V3 | Desktop 1440 × 1050 (Claro) | Mobile 390 × 844 (Escuro, toque) | 320 × 844 · Texto a 200% (32 px) | Reflow Zoom 400% (320 × 256, DPR 4) |
| --- | --- | --- | --- | --- |
| `CH-V3-01` · `clf-arquiteto-por-um-dia` | [1440 Claro](clf-arquiteto-por-um-dia-1440-light.jpg) | [390 Escuro](clf-arquiteto-por-um-dia-390-dark.jpg) | [320 · 200%](clf-arquiteto-por-um-dia-320-texto200-dark.jpg) | [Zoom 400%](clf-arquiteto-por-um-dia-zoom400-light.jpg) |
| `CH-V3-02` · `clf-grande-migracao-aws` | [1440 Claro](clf-grande-migracao-aws-1440-light.jpg) | [390 Escuro](clf-grande-migracao-aws-390-dark.jpg) | [320 · 200%](clf-grande-migracao-aws-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-03` · `clf-responsavel-pelo-orcamento` | [1440 Claro](clf-responsavel-pelo-orcamento-1440-light.jpg) | [390 Escuro](clf-responsavel-pelo-orcamento-390-dark.jpg) | [320 · 200%](clf-responsavel-pelo-orcamento-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-04` · `clf-quem-pode-acessar` | [1440 Claro](clf-quem-pode-acessar-1440-light.jpg) | [390 Escuro](clf-quem-pode-acessar-390-dark.jpg) | [320 · 200%](clf-quem-pode-acessar-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-05` · `clf-protegendo-organizacao-aws` | [1440 Claro](clf-protegendo-organizacao-aws-1440-light.jpg) | [390 Escuro](clf-protegendo-organizacao-aws-390-dark.jpg) | [320 · 200%](clf-protegendo-organizacao-aws-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-06` · `clf-dia-da-auditoria` | [1440 Claro](clf-dia-da-auditoria-1440-light.jpg) | [390 Escuro](clf-dia-da-auditoria-390-dark.jpg) | [320 · 200%](clf-dia-da-auditoria-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-07` · `clf-resposta-a-incidentes` | [1440 Claro](clf-resposta-a-incidentes-1440-light.jpg) | [390 Escuro](clf-resposta-a-incidentes-390-dark.jpg) | [320 · 200%](clf-resposta-a-incidentes-320-texto200-dark.jpg) | Medido em `medicoes.json` (0 overflow) |
| `CH-V3-08` · `clf-investigando-fatura-inesperada` | [1440 Claro](clf-investigando-fatura-inesperada-1440-light.jpg) | [390 Escuro](clf-investigando-fatura-inesperada-390-dark.jpg) | [320 · 200%](clf-investigando-fatura-inesperada-320-texto200-dark.jpg) | [Zoom 400%](clf-investigando-fatura-inesperada-zoom400-light.jpg) |

## 7. Como reproduzir localmente

```sh
npm run build
npm test
npm run test:browser:check
node --test tests/aws-challenges-palette-browser.mjs tests/aws-challenges-names-browser.mjs tests/aws-challenges-browser.mjs tests/integrated-learning-flow-browser.mjs tests/recovery-journey-browser.mjs
```

> Os testes são executados sobre a distribuição estática construída (`frontend/dist`) em servidor local de loopback, com contas e dados puramente sintéticos e bloqueio de requisições externas. A avaliação com leitores de tela reais e estudantes permanece escopo da validação dedicada com usuários.
