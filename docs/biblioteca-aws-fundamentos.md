# Fundamentos do CLF-C02

Abra **Biblioteca AWS** no portal e escolha **Fundamentos** para estudar conceitos por domínio. Os filtros de domínio e a busca por título, termo inglês, sigla ou alias ajudam a localizar a página canônica. A área **Serviços AWS** continua acessível no mesmo menu interno e inclui resultados de fundamentos na busca. Cada vínculo das fichas conduz à explicação conceitual correspondente.

- Em desenvolvimento, abra `?demo=1&biblioteca=clf-c02/fundamentos`.
- Compartilhe um fundamento pelo endereço `?biblioteca=clf-c02/fundamentos/responsabilidade-compartilhada`. O mesmo padrão aceita qualquer identificador de fundamento.
- O catálogo de serviços usa `?biblioteca=clf-c02` e suas 111 fichas mantêm URLs como `?biblioteca=clf-c02/ec2`. [Biblioteca de serviços](biblioteca-aws.md)

## Escopo didático

São **34 fundamentos**, **221 vínculos entre fundamentos e fichas de serviço** e **34 visuais didáticos**, distribuídos em 27 tabelas e 7 fluxos. As contagens de cada domínio incluem os fundamentos associados às suas tarefas. Um fundamento transversal pode entrar na contagem de dois domínios com a mesma página canônica.

A matriz usa a versão **1.3** do guia CLF-C02, publicada em **29 de outubro de 2026** e consultada em **4 de dezembro de 2026**. Os percentuais ao lado de cada domínio representam a distribuição oficial dos domínios no conteúdo pontuado. A matriz registra os conhecimentos e as habilidades do guia apoiados pelos capítulos e por fichas representativas. Os exemplos do guia são não exaustivos. [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html) · [Revisões](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html) · [Tecnologias e conceitos](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-technologies-concepts.html)

## Matriz de cobertura por tarefa

Os identificadores da coluna **Fundamentos** são os sufixos das rotas de fundamento. A coluna **Fichas de serviço** mostra os slugs das fichas que ajudam a estudar o objetivo. A relação completa está nos dados do catálogo.

### Domínio 1 · Conceitos da nuvem · 24%

7 fundamentos canônicos. [Tarefas oficiais do domínio 1](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html)

| Tarefa | Conhecimentos e habilidades abordados | Fundamentos | Fichas de serviço |
| --- | --- | --- | --- |
| **1.1** Definir os benefícios da nuvem AWS | Valor da nuvem e seis benefícios, agilidade, alcance global, alta disponibilidade, elasticidade, escalabilidade e modelos de implantação e serviço. | `beneficios-da-nuvem`, `elasticidade-e-resiliencia`, `modelos-de-nuvem` | `ec2`, `s3`, `cloudfront`, `auto-scaling`, `outposts` |
| **1.2** Identificar princípios de arquitetura da nuvem AWS | Seis pilares do Well-Architected e decisões de arquitetura para operação, resiliência, segurança, desempenho, custo e sustentabilidade. | `elasticidade-e-resiliencia`, `well-architected` | `well-architected-tool`, `cloudwatch`, `config`, `compute-optimizer` |
| **1.3** Entender benefícios e estratégias de migração para a nuvem AWS | Seis perspectivas e stakeholders do AWS CAF, benefícios da adoção, 7 Rs e caminhos de migração, como replicação e conversão de bancos. | `aws-caf`, `estrategias-de-migracao` | `control-tower`, `migration-evaluator`, `migration-hub`, `transform-mgn`, `dms`, `schema-conversion-tool` |
| **1.4** Entender os conceitos de economia da nuvem | CapEx, OpEx, custos fixos e variáveis, TCO local e na nuvem, escala econômica, rightsizing, automação, BYOL e licença incluída. | `economia-da-nuvem` | `compute-optimizer`, `cloudwatch`, `cloudformation`, `license-manager`, `cost-explorer` |

### Domínio 2 · Segurança e conformidade · 30%

7 fundamentos canônicos. [Tarefas oficiais do domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html)

| Tarefa | Conhecimentos e habilidades abordados | Fundamentos | Fichas de serviço |
| --- | --- | --- | --- |
| **2.1** Entender o modelo de responsabilidade compartilhada | Responsabilidades da AWS e do cliente, controles herdados, compartilhados e específicos do cliente, e como a divisão muda entre EC2, RDS, Lambda e S3. | `responsabilidade-compartilhada` | `ec2`, `rds`, `lambda`, `s3`, `iam` |
| **2.2** Entender segurança, governança e conformidade na nuvem AWS | Governança, evidência de conformidade por serviço e local, criptografia, chaves KMS, monitoramento, auditoria, relatórios de acesso e controles de proteção. | `criptografia`, `governanca-e-conformidade`, `auditoria-e-observabilidade`, `protecao-e-deteccao` | `artifact`, `organizations`, `config`, `cloudtrail`, `cloudwatch`, `kms`, `s3`, `iam`, `inspector`, `guardduty`, `shield`, `security-hub` |
| **2.3** Identificar recursos de gerenciamento de acesso | Root, MFA, autenticação e autorização, usuários, grupos, roles, políticas, menor privilégio, federação, acesso programático e armazenamento de segredos. | `identidades-e-permissoes`, `credenciais-e-federacao` | `iam`, `iam-identity-center`, `secrets-manager`, `systems-manager`, `organizations`, `cognito` |
| **2.4** Identificar componentes e recursos de segurança | Detecção de ameaças, vulnerabilidades, dados sensíveis, proteção web e DDoS, postura, orientação oficial e ferramentas de terceiros. | `auditoria-e-observabilidade`, `protecao-e-deteccao`, `seguranca-de-redes` | `guardduty`, `inspector`, `macie`, `security-hub`, `waf`, `shield`, `firewall-manager`, `marketplace`, `trusted-advisor` |

### Domínio 3 · Tecnologia e serviços da nuvem · 34%

15 fundamentos canônicos. [Tarefas oficiais do domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html)

| Tarefa | Conhecimentos e habilidades abordados | Fundamentos | Fichas de serviço |
| --- | --- | --- | --- |
| **3.1** Definir formas de implantar e operar na nuvem AWS | Modelos de implantação e escolha entre console, CLI, SDK, API e IaC para operações manuais ou repetíveis. | `modelos-de-nuvem`, `operacao-da-aws` | `management-console`, `cli`, `cloudformation`, `codepipeline`, `outposts`, `direct-connect` |
| **3.2** Definir a infraestrutura global da AWS | Relação entre Regiões, AZs, data centers e edge, alta disponibilidade, latência, soberania e recuperação Multi-AZ ou Multi-Region com RTO e RPO. | `elasticidade-e-resiliencia`, `infraestrutura-global`, `multi-az-e-recuperacao` | `ec2`, `vpc`, `cloudfront`, `route-53`, `rds`, `backup`, `elastic-disaster-recovery` |
| **3.3** Identificar serviços AWS de computação | Máquinas virtuais e AMIs, famílias EC2, contêineres, ECS e EKS, Lambda e Fargate, balanceamento de carga e Auto Scaling. | `elasticidade-e-resiliencia`, `computacao-na-aws`, `containers-e-serverless` | `ec2`, `auto-scaling`, `ecr`, `ecs`, `eks`, `fargate`, `lambda` |
| **3.4** Identificar serviços AWS de banco de dados | Bancos SQL e NoSQL, modalidades gerenciadas e autogerenciadas, cache, disponibilidade e réplicas, migração e conversão de esquema. | `estrategias-de-migracao`, `bancos-e-cache` | `ec2`, `rds`, `aurora`, `dynamodb`, `documentdb`, `elasticache`, `dms`, `schema-conversion-tool` |
| **3.5** Identificar serviços AWS de redes | VPC, sub-redes, CIDR, rotas, gateways, controle por SG e NACL, avaliação de exposição, DNS e conectividade privada ou híbrida. | `vpc-e-rotas`, `seguranca-de-redes`, `conectividade-e-dns` | `vpc`, `inspector`, `route-53`, `vpn`, `direct-connect`, `privatelink`, `transit-gateway` |
| **3.6** Identificar serviços AWS de armazenamento | Blocos, arquivos, objetos, Instance Store, cache de arquivos híbrido, classes S3, Intelligent-Tiering, ciclo de vida, backup e recuperação. | `multi-az-e-recuperacao`, `tipos-de-armazenamento`, `classes-do-s3` | `ec2`, `ebs`, `efs`, `fsx`, `s3`, `s3-glacier`, `storage-gateway`, `backup`, `elastic-disaster-recovery` |
| **3.7** Identificar serviços AWS de IA, machine learning e analytics | Data lake e data warehouse, ETL, lote e streaming, noções de modelos e IA generativa e seleção de capacidades de IA e analytics. | `analytics-e-ia`, `machine-learning-e-ia` | `glue`, `kinesis`, `athena`, `redshift`, `quick`, `sagemaker-ai`, `lex`, `polly`, `transcribe`, `comprehend`, `amazon-q` |
| **3.8** Identificar serviços AWS das demais categorias em escopo | Mensagens e eventos, atendimento, e-mail, suporte, ferramentas de desenvolvimento, computação para usuários finais, frontend e IoT. | `operacao-da-aws`, `integracao-e-eventos`, `servicos-por-caso-de-uso` | `sqs`, `sns`, `eventbridge`, `step-functions`, `connect`, `ses`, `aws-support`, `codebuild`, `codepipeline`, `x-ray`, `workspaces-applications`, `workspaces`, `workspaces-secure-browser`, `amplify`, `iot-core` |

### Domínio 4 · Cobrança, preços e suporte · 12%

5 fundamentos canônicos. [Tarefas oficiais do domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html)

| Tarefa | Conhecimentos e habilidades abordados | Fundamentos | Fichas de serviço |
| --- | --- | --- | --- |
| **4.1** Comparar modelos de preços da AWS | Compra de computação, compromisso de gasto, reserva de capacidade, flexibilidade e compartilhamento de RI, isolamento físico, transferência e camadas de armazenamento. | `modelos-de-compra`, `cobranca-e-custos` | `ec2`, `fargate`, `lambda`, `organizations`, `ebs`, `s3`, `s3-glacier` |
| **4.2** Entender recursos de cobrança, orçamento e gestão de custos | Cobrança consolidada, créditos, tags de alocação, previsões, alertas, estimativas, relatórios de uso e recomendações de custo. | `cobranca-e-custos`, `ferramentas-de-custos` | `organizations`, `cost-explorer`, `budgets`, `cost-and-usage-reports`, `compute-optimizer`, `trusted-advisor` |
| **4.3** Identificar recursos técnicos e opções do AWS Support | Planos vigentes e transições, Support Center, Health, Trusted Advisor, recursos oficiais, parceiros e Marketplace, assistência técnica e relato de abuso. | `ferramentas-de-custos`, `suporte-aws`, `orientacao-e-parceiros` | `aws-support`, `health-dashboard`, `trusted-advisor`, `marketplace`, `organizations` |

## Manutenção

- `frontend/data/aws-library/clf-c02/fundamentals/domains.js` concentra os nomes dos domínios, pesos, tarefas e versão do guia.
- `domain-1.js` a `domain-4.js` guardam os tópicos ordenados no domínio principal. Cada tópico declara tarefas, palavras-chave, referências, visuais e vínculos por identificador.
- `fundamentals/index.js` monta o catálogo, a busca e os vínculos reversos. Para associar uma ficha a um fundamento, use seu slug em `services` na página canônica do fundamento. O link reverso na ficha é derivado dessa mesma relação.
- A Biblioteca carrega os módulos de Fundamentos ao ser aberta. Busca e filtros ficam em memória durante a sessão de navegação. O catálogo é conteúdo estático versionado, sem persistência de progresso.
- O PR da Biblioteca de serviços ainda estava aberto durante a preparação. O trabalho foi isolado em `feat/biblioteca-aws-fundamentos-clf-c02` a partir do SHA validado `bc4fb3bf6527345c88658ee3b8afddbbdf954f14`. A integração da Biblioteca de serviços precede a atualização da base, o PR de Fundamentos e seus checks contra a `main`. [PR #36](https://github.com/alric-corp/escola-da-nuvem-portal/pull/36)

## Criptografia do Amazon S3 (#108)

O fundamento `criptografia` tem a seção **Explore os métodos**, logo depois do exemplo visual, e a prática **Pratique a escolha**, com seis cenários.

- **Exploração:** trânsito e repouso aparecem como controles complementares. Um seletor nativo mostra os cinco métodos do S3 (criptografia do lado do cliente, SSE-S3, SSE-KMS, SSE-C e DSSE-KMS). Para cada um, a ficha mostra o percurso do objeto, quem cifra, quem gerencia a chave e quantas camadas de criptografia os dados recebem. Também indica se o método é essencial na CLF-C02 ou aprofundamento. A tabela comparativa fica no bloco recolhido "Aprofundar".
- **Arquivos:** os textos ficam em `frontend/data/aws-library/visual/encryption-methods.js`, conferidos contra as fontes oficiais em 11/12/2026. O componente fica em `frontend/aws-encryption-explorer.js` e os cenários na entrada `criptografia` de `decisions.js`.
- **Sem JavaScript:** a troca de painel é feita só com CSS (`:has()`). Sem esse suporte, os cinco painéis aparecem em sequência.
- **Data de revisão:** um fundamento pode declarar `reviewedAt` próprio quando é revisado depois do guia. Os demais continuam com a data do guia.
- **Fora do escopo:** o Comparador não tem grupo para esses métodos, que são opções de um único serviço. Rotas, identificador, progresso e vínculos não mudam.
- **Evidências:** [docs/evidence/clf-s3-encryption-108](evidence/clf-s3-encryption-108/README.md).

## Evidências visuais

- [Catálogo de Fundamentos no desktop](images/biblioteca-aws-fundamentos/catalogo-desktop.png)
- [Catálogo de Fundamentos no celular](images/biblioteca-aws-fundamentos/catalogo-mobile.png)
- [Responsabilidade compartilhada no desktop](images/biblioteca-aws-fundamentos/responsabilidade-compartilhada-desktop.png)
- [VPC e rotas no celular](images/biblioteca-aws-fundamentos/vpc-mobile.png)
