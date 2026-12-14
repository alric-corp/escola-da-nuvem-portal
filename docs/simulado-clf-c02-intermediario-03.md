# CLF-C02 · Intermediário · Simulado 3

O banco `clf-c02-03-v1` tem 65 questões, sendo 11 de múltipla seleção, e 271 alternativas comentadas em português e inglês. O tempo padrão é de 90 minutos. Cada questão tem o mesmo peso no resultado do portal. Os 1.000 pontos do material recebido ficam registrados como metadados e na matriz abaixo.

Revisão técnica em 14 de dezembro de 2026. A classificação por domínio segue o assunto avaliado em cada questão. [Guia do CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)

## Distribuição por domínio

| Domínio | Questões |
| --- | ---: |
| Conceitos de nuvem | 10 |
| Segurança e conformidade | 20 |
| Tecnologia e serviços da nuvem | 21 |
| Cobrança, preços e suporte | 14 |
| **Total** | **65** |

## Ajustes de redação e atualização

- A questão 1 delimita a cobrança por GB numa importação padrão do Snowball Edge. A resolução distingue a transferência para o S3 da tarifa do dispositivo e registra o anúncio de encerramento nas Regiões comerciais. [Preços do Snowball](https://aws.amazon.com/pt/snowball/pricing/) · [Aviso de encerramento do Snowball](https://aws.amazon.com/pt/snowball/)
- A questão 2 especifica vulnerabilidades de software e exposição de rede nas instâncias EC2. [Verificações do Amazon Inspector no EC2](https://docs.aws.amazon.com/pt_br/inspector/latest/user/scanning-ec2.html)
- As questões 16 e 20 distinguem o modelo de compra, a recuperação de capacidade Spot e a disponibilidade da aplicação. [Opções de compra do Amazon EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/instance-purchasing-options.html)
- As questões 14, 28 e 64 incluem os nomes atuais de AWS Quick Sight, Amazon Q Developer em aplicativos de chat e Amazon WorkSpaces applications junto aos nomes usados no material recebido. [AWS Quick Sight](https://aws.amazon.com/pt/quick/quicksight/) · [Amazon Q Developer em aplicativos de chat](https://docs.aws.amazon.com/pt_br/chatbot/latest/adminguide/what-is.html) · [Amazon WorkSpaces applications](https://aws.amazon.com/pt/workspaces/applications/)
- A questão 32 delimita a identificação das chaves usadas para acesso programático e comenta o uso recomendado de credenciais temporárias. [Credenciais e autenticação da AWS CLI](https://docs.aws.amazon.com/pt_br/cli/latest/userguide/cli-chap-authentication.html)
- A questão 60 pede o horário e a identidade registrados na chamada que solicitou o encerramento da instância. [Registro de chamadas de API do EC2 com CloudTrail](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/monitor-with-cloudtrail.html)

## Matriz de revisão

| Questão | Tarefa CLF-C02 | Gabarito | Pontos de origem | Referências oficiais |
| ---: | --- | --- | ---: | --- |
| 1 | 4.1 | C | 15 | [Preços do AWS Snowball](https://aws.amazon.com/pt/snowball/pricing/) · [AWS Snowball e encerramento do suporte](https://aws.amazon.com/pt/snowball/) · [Histórico de disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/pt_br/snowball/latest/developer-guide/doc-history.html) |
| 2 | 2.2 | B | 15 | [Verificação de instâncias EC2 com o Amazon Inspector](https://docs.aws.amazon.com/pt_br/inspector/latest/user/scanning-ec2.html) |
| 3 | 3.6 | B | 15 | [Compartilhamentos e cache no Amazon S3 File Gateway](https://docs.aws.amazon.com/pt_br/filegateway/latest/files3/what-is-file-s3.html) |
| 4 | 2.3 | C | 15 | [Funções do IAM para instâncias EC2](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html) · [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 5 | 2.1 | C | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) · [Segurança no Amazon DynamoDB](https://docs.aws.amazon.com/pt_br/amazondynamodb/latest/developerguide/security.html) |
| 6 | 1.3 | C | 15 | [Capacidades do AWS Cloud Adoption Framework](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html) · [AWS CAF: perspectiva de governança](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/governance-perspective.html) |
| 7 | 3.3 | C | 15 | [AWS Fargate: computação sem servidor para contêineres](https://aws.amazon.com/pt/fargate/) |
| 8 | 2.1 | C | 10 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 9 | 4.2 | A, E | 20 | [Recomendações de redimensionamento do Cost Explorer](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/ce-rightsizing.html) · [Recomendações do AWS Compute Optimizer](https://aws.amazon.com/pt/compute-optimizer/) |
| 10 | 4.3 | C, D | 20 | [Verificações do AWS Trusted Advisor](https://aws.amazon.com/pt/premiumsupport/technology/trusted-advisor/) · [Trusted Advisor: verificações de segurança](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/security-checks.html) |
| 11 | 1.1 | A | 10 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 12 | 3.1 | B | 15 | [AWS Service Catalog](https://aws.amazon.com/pt/servicecatalog/) · [Produtos e portfólios do AWS Service Catalog](https://docs.aws.amazon.com/pt_br/servicecatalog/latest/adminguide/introduction.html) |
| 13 | 4.2 | C | 15 | [Análise de custos com Cost Explorer](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/ce-what-is.html) |
| 14 | 3.7 | A, D | 15 | [Catalogação e ETL com o AWS Glue](https://docs.aws.amazon.com/pt_br/glue/latest/dg/what-is-glue.html) · [Amazon QuickSight: business intelligence](https://aws.amazon.com/pt/quick/quicksight/) |
| 15 | 4.3 | B | 15 | [Serviços de consultoria da AWS Professional Services](https://aws.amazon.com/pt/professional-services/) |
| 16 | 4.1 | D | 15 | [Instâncias EC2 sob demanda](https://aws.amazon.com/pt/ec2/pricing/on-demand/) |
| 17 | 3.1 | B | 15 | [Implantações com AWS Elastic Beanstalk](https://aws.amazon.com/pt/elasticbeanstalk/) |
| 18 | 3.6 | B | 15 | [Versionamento de objetos no S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/Versioning.html) |
| 19 | 3.1 | D | 15 | [AWS CloudFormation: infraestrutura como código](https://aws.amazon.com/pt/cloudformation/) |
| 20 | 4.1 | B | 15 | [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 21 | 3.5 | A | 15 | [AWS Direct Connect](https://aws.amazon.com/pt/directconnect/) |
| 22 | 3.2 | B | 15 | [Infraestrutura global da AWS](https://aws.amazon.com/pt/about-aws/global-infrastructure/) · [Regiões e zonas de disponibilidade](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) |
| 23 | 1.2 | B | 15 | [Princípios de segurança](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/sec-design.html) |
| 24 | 3.5 | B | 15 | [Gateways de internet da VPC](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/VPC_Internet_Gateway.html) |
| 25 | 1.2 | D | 15 | [Confiabilidade: dependências com acoplamento fraco](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/rel_prevent_interaction_failure_loosely_coupled_system.html) |
| 26 | 2.3 | C | 15 | [Relatório de credenciais do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_getting-report.html) |
| 27 | 4.2 | B, D | 20 | [Orçamentos e alertas com AWS Budgets](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/budgets-managing-costs.html) · [Alarmes de cobrança no Amazon CloudWatch](https://docs.aws.amazon.com/pt_br/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html) |
| 28 | 2.4 | D | 15 | [AWS Knowledge Center no guia de Segurança e conformidade do CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) |
| 29 | 2.1 | A, B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 30 | 1.2 | B, E | 15 | [AWS Well-Architected Framework e seus pilares](https://aws.amazon.com/pt/architecture/well-architected/) |
| 31 | 3.8 | A | 15 | [Notificações para usuários com Amazon SNS](https://docs.aws.amazon.com/pt_br/sns/latest/dg/sns-user-notifications.html) |
| 32 | 2.3 | B | 15 | [Chaves de acesso do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_access-keys.html) · [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 33 | 4.1 | B | 15 | [Capacidade EC2 Sob Demanda e Spot no AWS Batch](https://docs.aws.amazon.com/pt_br/batch/latest/userguide/bestpractice5.html) · [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 34 | 1.1 | A, C | 20 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 35 | 2.4 | A | 15 | [AWS WAF: regras contra injeção SQL](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/waf-rule-statement-type-sqli-match.html) |
| 36 | 2.3 | C | 15 | [Recursos analisados pelo IAM Access Analyzer](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/access-analyzer-resources.html) |
| 37 | 2.2 | B | 15 | [AWS Artifact: relatórios de segurança e conformidade](https://aws.amazon.com/pt/artifact/) |
| 38 | 1.4 | A | 15 | [Opções de licenciamento na AWS](https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/migration-microsoft-workloads-aws/licensing-microsoft-workloads.html) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 39 | 2.3 | C | 15 | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 40 | 1.1 | B, E | 20 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 41 | 2.2 | A | 15 | [AWS CloudTrail: atividades da conta e chamadas de API](https://aws.amazon.com/pt/cloudtrail/) |
| 42 | 2.1 | A | 15 | [Responsabilidade compartilhada e segurança no AWS Lambda](https://docs.aws.amazon.com/pt_br/lambda/latest/dg/lambda-security.html) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 43 | 3.7 | B | 15 | [Amazon Athena: consultas SQL](https://aws.amazon.com/pt/athena/) · [Preços do Amazon Athena](https://aws.amazon.com/pt/athena/pricing/) |
| 44 | 4.2 | C | 15 | [Faturamento e preços do AWS Organizations](https://docs.aws.amazon.com/pt_br/organizations/latest/userguide/pricing.html) |
| 45 | 1.3 | C | 15 | [AWS CAF: perspectiva de pessoas](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/people-perspective.html) |
| 46 | 4.1 | C, D | 15 | [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) · [Compromissos e descontos com Savings Plans](https://docs.aws.amazon.com/pt_br/savingsplans/latest/userguide/what-is-savings-plans.html) |
| 47 | 3.2 | C | 15 | [Regiões e zonas de disponibilidade do Amazon RDS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/Concepts.RegionsAndAvailabilityZones.html) · [Regiões e zonas de disponibilidade](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) |
| 48 | 4.2 | B | 15 | [Estimativas com AWS Pricing Calculator](https://docs.aws.amazon.com/pt_br/pricing-calculator/latest/userguide/what-is-pricing-calculator.html) |
| 49 | 3.5 | A | 15 | [Amazon CloudFront: entrega de conteúdo](https://aws.amazon.com/pt/cloudfront/) |
| 50 | 1.4 | C | 15 | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 51 | 3.1 | C | 15 | [AWS Cloud Development Kit](https://docs.aws.amazon.com/pt_br/cdk/v2/guide/home.html) · [AWS CloudFormation: infraestrutura como código](https://aws.amazon.com/pt/cloudformation/) |
| 52 | 2.3 | C | 15 | [Credenciais de segurança temporárias do AWS STS](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_temp.html) · [Permissões de credenciais temporárias](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_temp_control-access.html) |
| 53 | 2.4 | A | 15 | [AWS Security Finding Format no Security Hub CSPM](https://docs.aws.amazon.com/pt_br/securityhub/latest/userguide/securityhub-findings-format.html) |
| 54 | 4.1 | B | 15 | [Introdução ao IAM e custos de uso](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/getting-started.html) · [Visão geral do IAM Access Analyzer](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/what-is-access-analyzer.html) |
| 55 | 3.4 | C | 15 | [Capacidade sob demanda do DynamoDB](https://docs.aws.amazon.com/pt_br/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html) · [Amazon DynamoDB: banco de dados NoSQL](https://aws.amazon.com/pt/dynamodb/) |
| 56 | 2.1 | C | 15 | [Identidade e acesso no DynamoDB](https://docs.aws.amazon.com/pt_br/amazondynamodb/latest/developerguide/security-iam.html) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 57 | 4.1 | C | 15 | [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 58 | 2.4 | A | 15 | [Amazon Macie: identificação de dados sensíveis](https://aws.amazon.com/pt/macie/) |
| 59 | 3.5 | A, C | 20 | [Grupos de segurança](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-security-groups.html) · [ACLs de rede e regras de permissão e negação](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-network-acls.html) |
| 60 | 2.2 | B | 15 | [Chamadas de API do EC2 registradas no CloudTrail](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/monitor-with-cloudtrail.html) |
| 61 | 3.4 | D | 15 | [Amazon Aurora: banco de dados relacional](https://aws.amazon.com/pt/rds/aurora/) |
| 62 | 3.1 | C | 15 | [AWS Outposts: infraestrutura AWS no local](https://aws.amazon.com/pt/outposts/) |
| 63 | 3.4 | C | 15 | [PostgreSQL gerenciado no Amazon RDS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html) |
| 64 | 3.8 | B, C | 20 | [Streaming com Amazon WorkSpaces applications](https://aws.amazon.com/pt/workspaces/applications/) · [Desktops virtuais com Amazon WorkSpaces](https://aws.amazon.com/pt/workspaces-family/workspaces/) |
| 65 | 2.4 | A | 15 | [Trusted Advisor: verificações de segurança](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/security-checks.html) |
