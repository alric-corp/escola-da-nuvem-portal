# CLF-C02 · Intermediário · Simulado 5

O banco `clf-c02-05-v1` tem 65 questões, seis de seleção dupla, e 266 alternativas comentadas em português e inglês. A matriz relaciona a numeração de 1 a 65 do portal com os números 4 a 68 do material recebido.

O tempo padrão é de 90 minutos. Cada questão tem o mesmo peso no resultado do portal. Os 1.000 pontos do material recebido ficam registrados como metadados e na matriz abaixo.

Revisão técnica em 14 de dezembro de 2026. A classificação por domínio segue o assunto avaliado em cada questão. [Guia do CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)

## Distribuição por domínio

| Domínio | Questões |
| --- | ---: |
| Conceitos de nuvem | 12 |
| Segurança e conformidade | 19 |
| Tecnologia e serviços da nuvem | 27 |
| Cobrança, preços e suporte | 7 |
| **Total** | **65** |

## Ajustes no material recebido

Os números desta seção correspondem ao material recebido.

- A questão 7 explicita que a tarefa de 12 horas exige execução contínua. A questão 23 trata o prazo de recuperação como objetivo e explica a variação do tempo de failover em uma implantação Multi-AZ. [Opções de compra do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/instance-purchasing-options.html) · [Failover do Amazon RDS Multi-AZ](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html)
- As questões 14 e 48 apresentam os cenários com AWS Snowmobile e AWS Snowball Edge em contexto histórico. [Serviços descontinuados](https://docs.aws.amazon.com/pt_br/general/latest/gr/full_shutdown_services.html) · [Aviso de encerramento do AWS Snowball](https://aws.amazon.com/pt/snowball/)
- A questão 15 atualiza AppStream 2.0 para Amazon WorkSpaces applications. As questões 27 e 58 usam AWS Quick Sight junto ao nome pelo qual o recurso aparecia no material recebido. A questão 58 identifica o CUR 2.0 como opção de exportação recorrente. [Amazon WorkSpaces applications](https://aws.amazon.com/pt/workspaces/applications/) · [Renomeação do AWS Quick](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) · [AWS Data Exports](https://docs.aws.amazon.com/pt_br/cur/latest/userguide/what-is-data-exports.html)
- A questão 22 recomenda acesso administrativo federado para tarefas rotineiras e MFA para a identidade raiz com credenciais ativas. A questão 37 limita a rotação ao caso em que chaves de acesso de longo prazo ainda são necessárias. [Práticas para o usuário raiz](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/root-user-best-practices.html) · [Práticas de segurança do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html)
- A questão 35 usa o escaneamento contínuo do Amazon Inspector. A questão 36 delimita o uso do Application Discovery Service a um projeto existente e registra a orientação da AWS para novos projetos. [Visão geral do Amazon Inspector](https://docs.aws.amazon.com/pt_br/inspector/latest/user/what-is-inspector.html) · [Mudança de disponibilidade do Application Discovery Service](https://docs.aws.amazon.com/pt_br/application-discovery/latest/userguide/application-discovery-service-availability-change.html)
- A questão 40 substitui “preços pré-pagos” por “pagamento conforme o uso” para representar a troca de investimento inicial fixo por custos variáveis. [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html)

## Matriz de revisão

| Questão no portal | Nº de origem | Tarefa CLF-C02 | Gabarito | Pontos de origem | Referências oficiais |
| ---: | ---: | --- | ---: | ---: | --- |
| 1 | 4 | 1.2 | A, C | 20 | [Amazon SQS: filas de mensagens](https://aws.amazon.com/pt/sqs/) · [AWS Step Functions: orquestração de workflows](https://aws.amazon.com/pt/step-functions/) · [Confiabilidade: dependências com acoplamento fraco](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/rel_prevent_interaction_failure_loosely_coupled_system.html) |
| 2 | 5 | 4.2 | B | 15 | [Orçamentos e alertas com AWS Budgets](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/budgets-managing-costs.html) |
| 3 | 6 | 3.6 | A | 15 | [S3 Transfer Acceleration](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/transfer-acceleration.html) |
| 4 | 7 | 4.1 | B | 15 | [Instâncias EC2 sob demanda](https://aws.amazon.com/pt/ec2/pricing/on-demand/) · [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) · [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 5 | 8 | 1.3 | B | 15 | [Fases de transformação do AWS CAF](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/your-cloud-transformation-journey.html) |
| 6 | 9 | 2.1 | C | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 7 | 10 | 3.2 | D | 15 | [Infraestrutura global da AWS](https://aws.amazon.com/pt/about-aws/global-infrastructure/) · [Regiões e zonas de disponibilidade](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) |
| 8 | 11 | 1.3 | D | 15 | [Estratégias de migração para a AWS](https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html) |
| 9 | 12 | 2.3 | C | 15 | [Chaves de acesso do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_access-keys.html) · [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 10 | 13 | 3.2 | A | 15 | [Regiões e zonas de disponibilidade](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) · [Infraestrutura global da AWS](https://aws.amazon.com/pt/about-aws/global-infrastructure/) |
| 11 | 14 | 1.3 | D | 15 | [Lançamento histórico e capacidade do AWS Snowmobile](https://aws.amazon.com/pt/blogs/aws/aws-snowmobile-move-exabytes-of-data-to-the-cloud-in-weeks/) · [Serviços AWS descontinuados](https://docs.aws.amazon.com/pt_br/general/latest/gr/full_shutdown_services.html) |
| 12 | 15 | 3.8 | B | 15 | [Streaming de aplicativos com Amazon WorkSpaces applications](https://aws.amazon.com/pt/workspaces/applications/) |
| 13 | 16 | 3.6 | D | 15 | [Amazon S3: armazenamento de objetos](https://aws.amazon.com/pt/s3/) · [Amazon Athena: consultas SQL](https://aws.amazon.com/pt/athena/) |
| 14 | 17 | 2.2 | D | 15 | [AWS CloudTrail: atividades da conta e chamadas de API](https://aws.amazon.com/pt/cloudtrail/) |
| 15 | 18 | 2.1 | D | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 16 | 19 | 3.3 | B | 15 | [Amazon EC2 Auto Scaling](https://aws.amazon.com/pt/ec2/autoscaling/) |
| 17 | 20 | 2.3 | C | 15 | [AWS Secrets Manager](https://aws.amazon.com/pt/secrets-manager/) · [Armazenamento e rotação de segredos com AWS Secrets Manager](https://docs.aws.amazon.com/pt_br/secretsmanager/latest/userguide/intro.html) |
| 18 | 21 | 2.4 | C | 15 | [Amazon Macie: identificação de dados sensíveis](https://aws.amazon.com/pt/macie/) · [Identificadores de dados gerenciados no Amazon Macie](https://docs.aws.amazon.com/pt_br/macie/latest/user/managed-data-identifiers.html) |
| 19 | 22 | 2.3 | D, E | 20 | [Práticas recomendadas para o usuário-raiz](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/root-user-best-practices.html) · [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) · [Autenticação multifator no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_mfa.html) |
| 20 | 23 | 3.4 | C | 15 | [Failover de instância Multi-AZ do Amazon RDS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html) · [Amazon RDS: bancos de dados relacionais gerenciados](https://aws.amazon.com/pt/rds/) |
| 21 | 24 | 2.1 | D | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) · [Criptografia em trânsito no Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingEncryptionInTransit.html) |
| 22 | 25 | 1.2 | D | 15 | [Pilar de Confiabilidade do Well-Architected Framework](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/reliability.html) · [Princípios de confiabilidade e recuperação](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 23 | 26 | 2.3 | B | 15 | [Recursos com suporte no IAM Access Analyzer](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/access-analyzer-resources.html) |
| 24 | 27 | 3.7 | D | 15 | [Amazon QuickSight: business intelligence](https://aws.amazon.com/pt/quick/quicksight/) · [Detecção de anomalias no AWS Quick Sight](https://docs.aws.amazon.com/pt_br/quick/latest/userguide/anomaly-detection.html) · [Atualização do nome do AWS Quick Sight](https://aws.amazon.com/pt/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) |
| 25 | 28 | 1.1 | C | 15 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 26 | 29 | 2.3 | A | 15 | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) · [Controle de acesso no Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/access-control-overview.html) |
| 27 | 30 | 1.1 | B | 15 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 28 | 31 | 4.3 | D | 15 | [AWS Health Dashboard](https://aws.amazon.com/pt/premiumsupport/technology/aws-health-dashboard/) |
| 29 | 32 | 3.5 | D | 15 | [Logs de fluxo da VPC](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/flow-logs.html) |
| 30 | 33 | 2.1 | C | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 31 | 34 | 2.2 | A | 15 | [AWS Artifact: relatórios de segurança e conformidade](https://aws.amazon.com/pt/artifact/) |
| 32 | 35 | 2.4 | C | 15 | [Verificação de instâncias EC2 com Amazon Inspector](https://docs.aws.amazon.com/pt_br/inspector/latest/user/scanning-ec2.html) · [Amazon Inspector Classic e seu fim de suporte](https://docs.aws.amazon.com/pt_br/inspector/v1/userguide/inspector_introduction.html) |
| 33 | 36 | 1.3 | D | 15 | [Dados coletados pelo AWS Application Discovery Agent](https://docs.aws.amazon.com/pt_br/application-discovery/latest/userguide/discovery-agent.html) · [Application Discovery Service e disponibilidade](https://docs.aws.amazon.com/pt_br/application-discovery/latest/userguide/what-is-appdiscovery.html) |
| 34 | 37 | 2.3 | D | 15 | [Auditoria e rotação de credenciais](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/sec02-bp05.html) · [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 35 | 38 | 1.3 | B | 15 | [Avaliação da prontidão para migração](https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/migration-readiness/welcome.html) · [Capacidades do AWS Cloud Adoption Framework](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html) |
| 36 | 39 | 3.6 | D | 15 | [Amazon S3 e armazenamento de objetos](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/Welcome.html) |
| 37 | 40 | 1.4 | D | 15 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) · [Preços e pagamento conforme o uso](https://aws.amazon.com/pt/pricing/) |
| 38 | 41 | 3.5 | A, D | 20 | [AWS Site-to-Site VPN e gateways](https://docs.aws.amazon.com/pt_br/vpn/latest/s2svpn/VPC_VPN.html) · [AWS Direct Connect](https://aws.amazon.com/pt/directconnect/) |
| 39 | 42 | 3.4 | A | 15 | [Amazon DynamoDB: banco de dados NoSQL](https://aws.amazon.com/pt/dynamodb/) |
| 40 | 43 | 3.5 | B | 10 | [Grupos de segurança](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-security-groups.html) |
| 41 | 44 | 3.1 | A | 15 | [AWS CloudFormation: infraestrutura como código](https://aws.amazon.com/pt/cloudformation/) |
| 42 | 45 | 3.8 | A | 15 | [Filas FIFO do Amazon SQS](https://docs.aws.amazon.com/pt_br/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fifo-queues.html) |
| 43 | 46 | 3.1 | A | 15 | [AWS CloudShell e acesso pelo console](https://docs.aws.amazon.com/pt_br/cloudshell/latest/userguide/welcome.html) |
| 44 | 47 | 3.4 | B, E | 20 | [Banco PostgreSQL no Amazon RDS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html) · [Amazon Aurora compatível com PostgreSQL](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/AuroraUserGuide/Aurora.AuroraPostgreSQL.html) |
| 45 | 48 | 3.6 | A | 15 | [Computação local com AWS Snowball Edge](https://docs.aws.amazon.com/pt_br/snowball/latest/developer-guide/whatisedge.html) · [Disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/pt_br/snowball/latest/developer-guide/snowball-edge-availability-change.html) |
| 46 | 49 | 2.3 | D | 15 | [Funções do IAM para instâncias EC2](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html) · [Permissões do IAM para Amazon SNS](https://docs.aws.amazon.com/pt_br/sns/latest/dg/sns-using-identity-based-policies.html) |
| 47 | 50 | 3.1 | C | 15 | [Implantações com AWS Elastic Beanstalk](https://aws.amazon.com/pt/elasticbeanstalk/) |
| 48 | 51 | 3.5 | C | 15 | [Entrega de conteúdo com o Amazon CloudFront](https://docs.aws.amazon.com/pt_br/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) |
| 49 | 52 | 4.3 | A | 15 | [AWS Marketplace para compradores](https://docs.aws.amazon.com/pt_br/marketplace/latest/buyerguide/what-is-marketplace.html) |
| 50 | 53 | 3.6 | C | 15 | [Amazon FSx for Windows File Server](https://docs.aws.amazon.com/pt_br/fsx/latest/WindowsGuide/what-is.html) |
| 51 | 54 | 2.4 | D | 15 | [Políticas de grupos de segurança no AWS Firewall Manager](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/security-group-policies.html) |
| 52 | 55 | 3.5 | C | 15 | [Gateways NAT](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-nat-gateway.html) |
| 53 | 56 | 2.3 | A | 15 | [Geração de políticas a partir de atividade com IAM Access Analyzer](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/access-analyzer-policy-generation.html) |
| 54 | 57 | 4.3 | A | 15 | [Rede de Parceiros da AWS](https://aws.amazon.com/pt/partners/) |
| 55 | 58 | 4.2 | A | 15 | [Exportações de dados de cobrança da AWS e CUR 2.0](https://docs.aws.amazon.com/pt_br/cur/latest/userguide/what-is-data-exports.html) · [Migração do CUR para o CUR 2.0 no AWS Data Exports](https://docs.aws.amazon.com/pt_br/cur/latest/userguide/dataexports-migrate.html) |
| 56 | 59 | 3.6 | C | 15 | [AWS Storage Gateway: armazenamento híbrido](https://aws.amazon.com/pt/storagegateway/) · [Volumes em cache no AWS Storage Gateway](https://docs.aws.amazon.com/pt_br/storagegateway/latest/vgw/WhatIsStorageGateway.html) |
| 57 | 60 | 3.3 | C | 15 | [AWS Batch: ambientes EC2 e Fargate](https://docs.aws.amazon.com/pt_br/batch/latest/userguide/batch_components.html) |
| 58 | 61 | 3.3 | A | 15 | [Amazon EC2 Auto Scaling](https://aws.amazon.com/pt/ec2/autoscaling/) |
| 59 | 62 | 1.1 | A, D | 20 | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 60 | 63 | 2.4 | D | 15 | [Proteção de aplicações com AWS WAF e AWS Shield](https://docs.aws.amazon.com/pt_br/decision-guides/latest/decision-guides/waf-or-shield.html) · [Inspeção contínua e mitigação automática do AWS Shield](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/ddos-event-mitigation-logic-continuous-inspection.html) |
| 61 | 64 | 3.1 | A | 15 | [AWS Cloud Development Kit](https://docs.aws.amazon.com/pt_br/cdk/v2/guide/home.html) |
| 62 | 65 | 4.1 | C | 15 | [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 63 | 66 | 3.5 | A | 15 | [Grupos de segurança](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-security-groups.html) |
| 64 | 67 | 1.1 | C | 15 | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 65 | 68 | 2.2 | C, E | 20 | [Criptografia no lado do servidor SSE-S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingServerSideEncryption.html) · [Criptografia no lado do servidor SSE-KMS](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/UsingKMSEncryption.html) |
