# CLF-C02 · Intermediário · Simulado 6

O banco `clf-c02-06-v1` tem 65 questões, oito de seleção dupla, e 268 alternativas comentadas em português e inglês. A matriz relaciona a numeração de 1 a 65 do portal com os números 4 a 68 do material recebido.

O tempo padrão é de 90 minutos. Cada questão tem o mesmo peso no resultado do portal. Os 1.000 pontos do material recebido ficam registrados como metadados e na matriz abaixo.

Revisão técnica em 14 de dezembro de 2026. A classificação por domínio segue o assunto avaliado em cada questão. [Guia do CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)

## Distribuição por domínio

| Domínio | Questões |
| --- | ---: |
| Conceitos de nuvem | 12 |
| Segurança e conformidade | 19 |
| Tecnologia e serviços da nuvem | 16 |
| Cobrança, preços e suporte | 18 |
| **Total** | **65** |

## Ajustes no material recebido

Os números desta seção correspondem ao material recebido.

- A questão 7 identifica as visualizações de integridade da conta e de integridade pública dos serviços no AWS Health Dashboard. [Histórico do AWS Health](https://docs.aws.amazon.com/pt_br/health/latest/ug/doc-history.html)
- As questões 12, 24 e 66 especificam as responsabilidades do cliente pela configuração da criptografia padrão do EBS e pela atualização do sistema operacional convidado no EC2. [Criptografia padrão do EBS](https://docs.aws.amazon.com/pt_br/ebs/latest/userguide/encryption-by-default.html) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/)
- As questões 17 e 27 atualizam a nomenclatura dos planos de suporte e distinguem o concierge de faturamento do planejamento de eventos com AWS Countdown. [Comparação dos planos AWS Support](https://aws.amazon.com/pt/premiumsupport/plans/) · [AWS Countdown no Enterprise Support](https://aws.amazon.com/pt/premiumsupport/plans/enterprise/)
- A questão 18 situa o editor visual do AWS Infrastructure Composer no AWS Toolkit para Visual Studio Code. A questão 29 registra a disponibilidade do Timestream for LiveAnalytics para clientes que já usam o serviço. [Disponibilidade do Infrastructure Composer](https://docs.aws.amazon.com/pt_br/infrastructure-composer/latest/dg/infrastructure-composer-end-of-support.html) · [Disponibilidade do Timestream for LiveAnalytics](https://docs.aws.amazon.com/pt_br/timestream/latest/developerguide/AmazonTimestreamForLiveAnalytics-availability-change.html)
- A questão 34 delimita a cobrança após franquias e créditos do AWS Free Tier a uma conta no plano pago, com tarifas padrão conforme o uso. [Oferta e planos do AWS Free Tier](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/free-tier.html)
- As questões 39 e 45 contextualizam historicamente as ofertas de transporte físico do AWS Snowmobile e da AWS Snow Family. [Serviços descontinuados](https://docs.aws.amazon.com/pt_br/general/latest/gr/full_shutdown_services.html) · [Aviso de encerramento do AWS Snowball](https://aws.amazon.com/pt/snowball/)
- A questão 56 especifica que o relatório é por conta e cobre usuários do IAM. A questão 59 trata as descobertas de PII em objetos elegíveis do S3, com notificações encaminhadas por integração. [Relatório de credenciais do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_getting-report.html) · [Descoberta automática de dados confidenciais no Macie](https://docs.aws.amazon.com/pt_br/macie/latest/user/discovery-asdd.html)

## Matriz de revisão

| Questão no portal | Nº de origem | Tarefa CLF-C02 | Gabarito | Pontos de origem | Referências oficiais |
| ---: | ---: | --- | ---: | ---: | --- |
| 1 | 4 | 2.4 | C | 15 | [AWS Shield: proteção contra DDoS](https://aws.amazon.com/pt/shield/) |
| 2 | 5 | 1.3 | C | 15 | [Migration Evaluator: avaliação da migração](https://aws.amazon.com/pt/migration-evaluator/) |
| 3 | 6 | 4.2 | C | 15 | [AWS Organizations: gerenciamento de contas](https://aws.amazon.com/pt/organizations/) · [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 4 | 7 | 4.3 | D, E | 20 | [Histórico e nomes das visões do AWS Health](https://docs.aws.amazon.com/pt_br/health/latest/ug/doc-history.html) · [Status público dos serviços no AWS Health Dashboard](https://docs.aws.amazon.com/pt_br/health/latest/ug/aws-health-dashboard-status.html) |
| 5 | 8 | 3.4 | B | 15 | [Migração de bancos para o Amazon RDS com AWS DMS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/USER_DMS_migration.html) · [AWS DMS: migração de bancos de dados](https://aws.amazon.com/pt/dms/) |
| 6 | 9 | 4.2 | D | 10 | [Recomendações do AWS Compute Optimizer](https://aws.amazon.com/pt/compute-optimizer/) |
| 7 | 10 | 2.4 | C | 15 | [Amazon Macie: identificação de dados sensíveis](https://aws.amazon.com/pt/macie/) · [Identificadores de dados gerenciados no Amazon Macie](https://docs.aws.amazon.com/pt_br/macie/latest/user/managed-data-identifiers.html) |
| 8 | 11 | 4.1 | A | 15 | [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) · [Instâncias EC2 sob demanda](https://aws.amazon.com/pt/ec2/pricing/on-demand/) |
| 9 | 12 | 2.1 | B | 15 | [Criptografia por padrão dos volumes do Amazon EBS](https://docs.aws.amazon.com/pt_br/ebs/latest/userguide/encryption-by-default.html) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 10 | 13 | 2.2 | B | 15 | [AWS CloudTrail: atividades da conta e chamadas de API](https://aws.amazon.com/pt/cloudtrail/) |
| 11 | 14 | 2.1 | C | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 12 | 15 | 2.3 | B | 15 | [Análise de acesso a recursos com IAM Access Analyzer](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/what-is-access-analyzer.html) |
| 13 | 16 | 3.3 | D | 15 | [Computação com Amazon EC2](https://aws.amazon.com/pt/ec2/) · [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 14 | 17 | 4.3 | B | 15 | [Comparação dos planos do AWS Support](https://aws.amazon.com/pt/premiumsupport/plans/) · [Planos de AWS Support e disponibilidade](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/aws-support-plans.html) |
| 15 | 18 | 3.1 | C | 15 | [Infrastructure Composer no AWS Toolkit e encerramento do console independente](https://docs.aws.amazon.com/pt_br/infrastructure-composer/latest/dg/infrastructure-composer-end-of-support.html) |
| 16 | 19 | 4.3 | D | 15 | [Catálogo de software do AWS Marketplace](https://aws.amazon.com/pt/marketplace/) |
| 17 | 20 | 2.1 | C | 10 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 18 | 21 | 3.7 | B | 15 | [Redshift Spectrum: consultas ao data lake S3](https://docs.aws.amazon.com/pt_br/redshift/latest/dg/c-using-spectrum.html) · [Análise de dados semiestruturados com Amazon Redshift](https://docs.aws.amazon.com/pt_br/redshift/latest/dg/super-overview.html) |
| 19 | 22 | 2.1 | A, D | 20 | [Responsabilidade compartilhada para serviços gerenciados](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/sec-shared-responsibility.html) · [Endpoints e isolamento de rede do DynamoDB](https://docs.aws.amazon.com/pt_br/amazondynamodb/latest/developerguide/network-isolation.html) |
| 20 | 23 | 3.5 | C | 10 | [DNS e Amazon Route 53](https://aws.amazon.com/pt/route53/) |
| 21 | 24 | 2.1 | B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 22 | 25 | 2.2 | C | 15 | [AWS CloudTrail: atividades da conta e chamadas de API](https://aws.amazon.com/pt/cloudtrail/) · [Campos do registro de eventos do CloudTrail](https://docs.aws.amazon.com/pt_br/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) |
| 23 | 26 | 4.1 | A | 15 | [Instâncias EC2 sob demanda](https://aws.amazon.com/pt/ec2/pricing/on-demand/) |
| 24 | 27 | 4.3 | B | 15 | [Planos de AWS Support e disponibilidade](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/aws-support-plans.html) · [Programas de suporte para lançamentos e eventos na AWS](https://aws.amazon.com/pt/premiumsupport/technology-and-programs/) · [Planejamento de eventos com AWS Countdown Premium](https://aws.amazon.com/pt/premiumsupport/aws-countdown/) |
| 25 | 28 | 4.2 | B | 15 | [AWS Organizations: gerenciamento de contas](https://aws.amazon.com/pt/organizations/) · [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 26 | 29 | 3.4 | A | 15 | [Amazon Timestream para séries temporais](https://docs.aws.amazon.com/pt_br/timestream/latest/developerguide/what-is-timestream.html) · [Disponibilidade do Amazon Timestream for LiveAnalytics](https://docs.aws.amazon.com/pt_br/timestream/latest/developerguide/AmazonTimestreamForLiveAnalytics-availability-change.html) |
| 27 | 30 | 4.1 | B | 15 | [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 28 | 31 | 4.1 | B | 15 | [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/storage-class-intro.html) |
| 29 | 32 | 3.1 | C | 15 | [AWS Cloud Development Kit](https://docs.aws.amazon.com/pt_br/cdk/v2/guide/home.html) |
| 30 | 33 | 3.6 | A | 15 | [Como funciona o Tape Gateway](https://docs.aws.amazon.com/pt_br/storagegateway/latest/tgw/StorageGatewayConcepts.html) · [AWS Storage Gateway: armazenamento híbrido](https://aws.amazon.com/pt/storagegateway/) |
| 31 | 34 | 4.2 | C | 15 | [Plano gratuito e plano pago da AWS](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/free-tier-plans.html) · [Acompanhamento do uso do AWS Free Tier](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/tracking-free-tier-usage.html) |
| 32 | 35 | 1.3 | C | 15 | [AWS CAF: perspectiva de operações](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/operations-perspective.html) |
| 33 | 36 | 4.2 | D | 15 | [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 34 | 37 | 1.2 | B | 15 | [Princípios de confiabilidade e recuperação](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 35 | 38 | 3.7 | C | 15 | [Integração e ETL gerenciados com AWS Glue](https://docs.aws.amazon.com/pt_br/glue/latest/dg/what-is-glue.html) |
| 36 | 39 | 1.3 | B | 15 | [Ferramentas de migração e transporte físico com o AWS Snowmobile](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-data-migration-services/aws-managed-migration-tools.html) · [Serviços AWS descontinuados](https://docs.aws.amazon.com/pt_br/general/latest/gr/full_shutdown_services.html) |
| 37 | 40 | 4.2 | A | 15 | [Orçamentos e alertas com AWS Budgets](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/budgets-managing-costs.html) |
| 38 | 41 | 4.1 | B | 15 | [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 39 | 42 | 4.1 | C | 15 | [Compromissos e descontos com Savings Plans](https://docs.aws.amazon.com/pt_br/savingsplans/latest/userguide/what-is-savings-plans.html) |
| 40 | 43 | 1.2 | B, D | 20 | [AWS Well-Architected Framework e seus pilares](https://aws.amazon.com/pt/architecture/well-architected/) |
| 41 | 44 | 3.5 | A | 15 | [Origens personalizadas e Amazon EC2 no CloudFront](https://docs.aws.amazon.com/pt_br/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html) · [Amazon CloudFront: entrega de conteúdo](https://aws.amazon.com/pt/cloudfront/) |
| 42 | 45 | 1.3 | D | 15 | [Dispositivos AWS Snow Family para coleta e transferência offline](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/migration-services.html) · [AWS Snowball e encerramento regional de suporte](https://aws.amazon.com/pt/snowball/) · [Migração de dados e disponibilidade dos dispositivos Snow](https://docs.aws.amazon.com/pt_br/whitepapers/latest/amazon-emr-migration-guide/data-migration.html) |
| 43 | 46 | 1.1 | D, E | 20 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) · [Infraestrutura global da AWS](https://aws.amazon.com/pt/about-aws/global-infrastructure/) |
| 44 | 47 | 4.1 | D | 15 | [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 45 | 48 | 3.6 | A | 15 | [Ciclo de vida de objetos no S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) · [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/storage-class-intro.html) |
| 46 | 49 | 1.1 | A | 15 | [Infraestrutura global da AWS](https://aws.amazon.com/pt/about-aws/global-infrastructure/) · [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 47 | 50 | 1.2 | C | 15 | [Princípios de excelência operacional](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/oe-design-principles.html) |
| 48 | 51 | 3.3 | D | 15 | [Computação sem servidor na AWS](https://aws.amazon.com/pt/serverless/) · [Responsabilidade compartilhada no AWS Lambda](https://docs.aws.amazon.com/pt_br/whitepapers/latest/security-overview-aws-lambda/the-shared-responsibility-model.html) |
| 49 | 52 | 2.3 | C | 15 | [Credenciais de segurança temporárias do AWS STS](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_temp.html) |
| 50 | 53 | 2.4 | C | 15 | [AWS WAF: regras contra injeção SQL](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/waf-rule-statement-type-sqli-match.html) · [Registro de solicitações de ACLs web do AWS WAF](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/logging.html) |
| 51 | 54 | 4.1 | D | 15 | [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 52 | 55 | 2.1 | A, D | 20 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 53 | 56 | 2.3 | B | 15 | [Relatório de credenciais do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_getting-report.html) |
| 54 | 57 | 2.4 | B | 15 | [Painel de descobertas do AWS Security Hub CSPM](https://docs.aws.amazon.com/pt_br/securityhub/latest/userguide/dashboard.html) |
| 55 | 58 | 1.2 | C | 15 | [Princípios de excelência operacional](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/oe-design-principles.html) · [AWS Well-Architected Framework e seus pilares](https://aws.amazon.com/pt/architecture/well-architected/) |
| 56 | 59 | 2.4 | A | 15 | [Descoberta automatizada de dados confidenciais com Amazon Macie](https://docs.aws.amazon.com/pt_br/macie/latest/user/discovery-asdd-how-it-works.html) · [Eventos de descobertas do Macie no EventBridge](https://docs.aws.amazon.com/pt_br/macie/latest/user/findings-monitor-events-eventbridge.html) |
| 57 | 60 | 2.2 | B | 15 | [Download dos relatórios do AWS Artifact](https://docs.aws.amazon.com/pt_br/artifact/latest/ug/downloading-documents.html) |
| 58 | 61 | 2.3 | C | 15 | [Relatório de credenciais do IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_getting-report.html) |
| 59 | 62 | 3.5 | B | 15 | [Grupos de segurança](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-security-groups.html) |
| 60 | 63 | 3.3 | B | 15 | [Instâncias de computação acelerada do Amazon EC2](https://docs.aws.amazon.com/pt_br/ec2/latest/instancetypes/ac.html) · [Categorias de instâncias do Amazon EC2](https://docs.aws.amazon.com/pt_br/ec2/latest/instancetypes/instance-types.html) |
| 61 | 64 | 3.5 | A, C | 20 | [ACLs de rede e regras de permissão e negação](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-network-acls.html) · [Ordem e avaliação de regras das ACLs de rede](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/nacl-rules.html) |
| 62 | 65 | 1.3 | C, E | 20 | [AWS CAF: perspectiva de Plataforma](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/platform-perspective.html) · [Integração e entrega contínuas no AWS CAF](https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/aws-caf-platform-perspective/ci-cd.html) |
| 63 | 66 | 2.1 | B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) · [Manutenção de instâncias do Amazon RDS](https://docs.aws.amazon.com/pt_br/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html) |
| 64 | 67 | 3.6 | D | 15 | [Elegibilidade e níveis do S3 Intelligent-Tiering](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/intelligent-tiering-overview.html) · [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/storage-class-intro.html) |
| 65 | 68 | 1.3 | B, D | 20 | [AWS CAF: perspectiva de segurança](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/security-perspective.html) · [AWS CAF: perspectiva de operações](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/operations-perspective.html) |
