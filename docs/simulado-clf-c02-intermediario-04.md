# CLF-C02 · Intermediário · Simulado 4

O banco `clf-c02-04-v1` tem 65 questões e 269 alternativas comentadas em português e inglês, com nove questões de seleção dupla. O portal numera as questões de 1 a 65. A matriz registra a correspondência com os números 4 a 68 do material recebido.

O tempo padrão é de 90 minutos. Cada questão tem o mesmo peso no resultado do portal. Os 1.000 pontos do material recebido ficam registrados como metadados e na matriz abaixo.

Revisão técnica em 14 de dezembro de 2026. A classificação por domínio segue o assunto avaliado em cada questão. [Guia do CLF-C02](https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)

## Distribuição por domínio

| Domínio | Questões |
| --- | ---: |
| Conceitos de nuvem | 11 |
| Segurança e conformidade | 20 |
| Tecnologia e serviços da nuvem | 23 |
| Cobrança, preços e suporte | 11 |
| **Total** | **65** |

## Ajustes no material recebido

- A questão 15 delimita a revisão às permissões públicas e entre contas. A explicação inclui a criação de um analisador de acesso externo por Região para habilitar o resumo no console do S3. [IAM Access Analyzer para Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/access-analyzer.html)
- A questão 17 especifica a entrega de conteúdo pela rede de borda. [Como o CloudFront entrega conteúdo](https://docs.aws.amazon.com/pt_br/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html)
- A questão 20 distingue os patches da infraestrutura do EC2, gerenciada pela AWS, dos patches do sistema operacional convidado, gerenciado pelo cliente. [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/)
- A questão 21 corrige a alternativa B para pagamento conforme o uso, a segunda vantagem da nuvem pedida pelo enunciado. [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html)
- A questão 50 especifica cinco horas de execução contínua em um único processo. [Limites de execução do AWS Lambda](https://docs.aws.amazon.com/pt_br/lambda/latest/dg/configuration-timeout.html)
- A questão 57 inclui excelência operacional nas verificações do Trusted Advisor. A questão 64 usa o Business Support+ na comparação e especifica o papel do gerente técnico de contas designado no Enterprise Support. [Verificações do Trusted Advisor](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/trusted-advisor-check-reference.html) · [Comparação dos planos AWS Support](https://aws.amazon.com/pt/premiumsupport/plans/)

## Matriz de revisão

Os números usados na revisão acima são os do material recebido.

| Questão no portal | Nº de origem | Tarefa CLF-C02 | Gabarito | Pontos de origem | Referências oficiais |
| ---: | ---: | --- | --- | ---: | --- |
| 1 | 4 | 3.5 | C | 15 | [Integração do Transit Gateway com o Direct Connect](https://docs.aws.amazon.com/pt_br/directconnect/latest/UserGuide/direct-connect-transit-gateways.html) · [AWS Transit Gateway](https://docs.aws.amazon.com/pt_br/vpc/latest/tgw/what-is-transit-gateway.html) |
| 2 | 5 | 2.3 | C | 15 | [Agendas de rotação do AWS Secrets Manager](https://docs.aws.amazon.com/pt_br/secretsmanager/latest/userguide/rotate-secrets_schedule.html) · [AWS Secrets Manager](https://aws.amazon.com/pt/secrets-manager/) |
| 3 | 6 | 2.2 | A | 15 | [Criptografia de volumes do Amazon EBS](https://docs.aws.amazon.com/pt_br/ebs/latest/userguide/ebs-encryption.html) · [AWS KMS: gerenciamento de chaves de criptografia](https://aws.amazon.com/pt/kms/) |
| 4 | 7 | 3.1 | A | 10 | [Console de Gerenciamento da AWS](https://aws.amazon.com/pt/console/) |
| 5 | 8 | 1.1 | C, D | 20 | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) · [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) |
| 6 | 9 | 1.1 | B | 15 | [Disponibilidade de cargas de trabalho](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/availability.html) · [Princípios de confiabilidade e recuperação](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 7 | 10 | 3.1 | B | 15 | [AWS CloudFormation: infraestrutura como código](https://aws.amazon.com/pt/cloudformation/) |
| 8 | 11 | 2.1 | B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 9 | 12 | 3.5 | B | 15 | [Roteamento e failover no Global Accelerator](https://docs.aws.amazon.com/pt_br/global-accelerator/latest/dg/introduction-how-it-works.html) · [AWS Global Accelerator](https://aws.amazon.com/pt/global-accelerator/) |
| 10 | 13 | 3.8 | B | 15 | [Amazon SQS: filas de mensagens](https://aws.amazon.com/pt/sqs/) |
| 11 | 14 | 4.2 | A, B | 15 | [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) · [Descontos e faixas de preço na cobrança consolidada](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/con-bill-blended-rates.html) |
| 12 | 15 | 2.4 | B | 15 | [Revisão de acesso externo no console do Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/access-analyzer.html) |
| 13 | 16 | 2.2 | A | 15 | [AWS Artifact: relatórios de segurança e conformidade](https://aws.amazon.com/pt/artifact/) |
| 14 | 17 | 3.5 | D | 15 | [Entrega de conteúdo web com o Amazon CloudFront](https://docs.aws.amazon.com/pt_br/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) · [Amazon CloudFront: entrega de conteúdo](https://aws.amazon.com/pt/cloudfront/) |
| 15 | 18 | 3.5 | B | 15 | [AWS Global Accelerator](https://aws.amazon.com/pt/global-accelerator/) · [Roteamento e failover no Global Accelerator](https://docs.aws.amazon.com/pt_br/global-accelerator/latest/dg/introduction-how-it-works.html) |
| 16 | 19 | 3.6 | B | 10 | [Amazon S3: armazenamento de objetos](https://aws.amazon.com/pt/s3/) · [Durabilidade dos dados no Amazon S3](https://docs.aws.amazon.com/pt_br/AmazonS3/latest/userguide/DataDurability.html) |
| 17 | 20 | 2.1 | A | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 18 | 21 | 1.1 | A, B | 20 | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/pt_br/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 19 | 22 | 3.6 | D | 15 | [AWS Storage Gateway: armazenamento híbrido](https://aws.amazon.com/pt/storagegateway/) · [Compartilhamentos e cache no Amazon S3 File Gateway](https://docs.aws.amazon.com/pt_br/filegateway/latest/files3/what-is-file-s3.html) |
| 20 | 23 | 4.2 | A | 15 | [Estimativas com AWS Pricing Calculator](https://docs.aws.amazon.com/pt_br/pricing-calculator/latest/userguide/what-is-pricing-calculator.html) |
| 21 | 24 | 3.1 | B | 15 | [AWS SDKs e ferramentas de desenvolvimento](https://docs.aws.amazon.com/pt_br/sdkref/latest/guide/overview.html) |
| 22 | 25 | 1.2 | C | 15 | [Princípios de projeto de excelência operacional](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/ops-design-principles.html) · [AWS Well-Architected Framework e seus pilares](https://aws.amazon.com/pt/architecture/well-architected/) |
| 23 | 26 | 2.3 | B | 15 | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) |
| 24 | 27 | 3.5 | C | 15 | [ACLs de rede e regras de permissão e negação](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/vpc-network-acls.html) |
| 25 | 28 | 2.2 | A | 15 | [AWS Config: configurações e histórico de recursos](https://aws.amazon.com/pt/config/) |
| 26 | 29 | 3.7 | C | 15 | [Data warehouse no Amazon Redshift Serverless](https://docs.aws.amazon.com/pt_br/redshift/latest/mgmt/working-with-serverless.html) |
| 27 | 30 | 1.4 | B, D | 20 | [Benefícios da computação em nuvem](https://aws.amazon.com/pt/what-is-cloud-computing/) · [Preços e pagamento conforme o uso](https://aws.amazon.com/pt/pricing/) |
| 28 | 31 | 2.3 | B | 10 | [Acesso entre contas com funções IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html) |
| 29 | 32 | 2.1 | D | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 30 | 33 | 3.1 | B | 15 | [Pilhas entre Regiões com o CloudFormation StackSets](https://docs.aws.amazon.com/pt_br/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html) · [AWS CloudFormation: infraestrutura como código](https://aws.amazon.com/pt/cloudformation/) |
| 31 | 34 | 1.4 | A | 15 | [Recomendações do AWS Compute Optimizer](https://aws.amazon.com/pt/compute-optimizer/) · [Princípios de otimização de custos](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/cost-dp.html) |
| 32 | 35 | 3.6 | D | 15 | [Como funciona o Tape Gateway](https://docs.aws.amazon.com/pt_br/storagegateway/latest/tgw/StorageGatewayConcepts.html) |
| 33 | 36 | 4.2 | B | 15 | [Orçamentos e alertas com AWS Budgets](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/budgets-managing-costs.html) · [Orçamentos para cobertura e utilização de reservas](https://docs.aws.amazon.com/pt_br/cost-management/latest/userguide/create-reservation-budget.html) |
| 34 | 37 | 2.1 | A, D | 20 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 35 | 38 | 2.3 | A, D | 20 | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/best-practices.html) · [Política de senhas de usuários IAM](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_credentials_passwords_account-policy.html) |
| 36 | 39 | 4.2 | C | 15 | [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 37 | 40 | 2.3 | B | 15 | [Funções do IAM para instâncias EC2](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html) · [Funções do IAM e credenciais temporárias](https://docs.aws.amazon.com/pt_br/IAM/latest/UserGuide/id_roles.html) |
| 38 | 41 | 3.6 | D | 15 | [Amazon FSx for Windows File Server](https://docs.aws.amazon.com/pt_br/fsx/latest/WindowsGuide/what-is.html) |
| 39 | 42 | 3.6 | A | 15 | [Compartilhamentos e cache no Amazon S3 File Gateway](https://docs.aws.amazon.com/pt_br/filegateway/latest/files3/what-is-file-s3.html) |
| 40 | 43 | 2.2 | A | 15 | [AWS CloudTrail: atividades da conta e chamadas de API](https://aws.amazon.com/pt/cloudtrail/) |
| 41 | 44 | 4.1 | B | 15 | [Compromissos e descontos com Savings Plans](https://docs.aws.amazon.com/pt_br/savingsplans/latest/userguide/what-is-savings-plans.html) |
| 42 | 45 | 3.7 | C | 15 | [Recomendações com Amazon Personalize](https://docs.aws.amazon.com/pt_br/personalize/latest/dg/what-is-personalize.html) |
| 43 | 46 | 1.3 | A | 15 | [Fases da transformação da nuvem no AWS CAF](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/your-cloud-transformation-journey.html) |
| 44 | 47 | 2.4 | D | 15 | [AWS WAF: firewall de aplicações web](https://aws.amazon.com/pt/waf/) · [Recursos que podem ser associados ao AWS WAF](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/how-aws-waf-works-resources.html) |
| 45 | 48 | 3.3 | A | 15 | [Criação automatizada de imagens com EC2 Image Builder](https://docs.aws.amazon.com/pt_br/imagebuilder/latest/userguide/what-is-image-builder.html) |
| 46 | 49 | 2.4 | C | 15 | [Avaliação de vulnerabilidades com Amazon Inspector](https://docs.aws.amazon.com/pt_br/inspector/latest/user/what-is-inspector.html) |
| 47 | 50 | 3.3 | D | 15 | [Computação com Amazon EC2](https://aws.amazon.com/pt/ec2/) · [Limite de tempo de execução de funções Lambda](https://docs.aws.amazon.com/pt_br/lambda/latest/dg/configuration-timeout.html) · [Ambiente e modos de execução do Lambda](https://docs.aws.amazon.com/pt_br/lambda/latest/dg/lambda-runtime-environment.html) |
| 48 | 51 | 3.5 | A | 15 | [Logs de fluxo da VPC](https://docs.aws.amazon.com/pt_br/vpc/latest/userguide/flow-logs.html) |
| 49 | 52 | 3.3 | B | 15 | [Computação com Amazon EC2](https://aws.amazon.com/pt/ec2/) |
| 50 | 53 | 2.2 | C | 15 | [AWS Organizations: gerenciamento de contas](https://aws.amazon.com/pt/organizations/) |
| 51 | 54 | 3.6 | B | 15 | [Compartilhamentos e cache no Amazon S3 File Gateway](https://docs.aws.amazon.com/pt_br/filegateway/latest/files3/what-is-file-s3.html) |
| 52 | 55 | 2.4 | A | 15 | [AWS WAF: regras contra injeção SQL](https://docs.aws.amazon.com/pt_br/waf/latest/developerguide/waf-rule-statement-type-sqli-match.html) |
| 53 | 56 | 3.1 | D | 15 | [Interface de linha de comando da AWS](https://aws.amazon.com/pt/cli/) |
| 54 | 57 | 4.3 | A | 15 | [Categorias de verificações do AWS Trusted Advisor](https://docs.aws.amazon.com/pt_br/awssupport/latest/user/trusted-advisor-check-reference.html) |
| 55 | 58 | 1.3 | B | 15 | [AWS CAF: perspectiva de operações](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/operations-perspective.html) |
| 56 | 59 | 4.1 | C, E | 20 | [Compromissos e descontos com Savings Plans](https://docs.aws.amazon.com/pt_br/savingsplans/latest/userguide/what-is-savings-plans.html) · [Instâncias reservadas do EC2](https://docs.aws.amazon.com/pt_br/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 57 | 60 | 2.1 | B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) |
| 58 | 61 | 4.2 | B, D | 20 | [Cobrança consolidada no AWS Organizations](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/consolidated-billing.html) · [AWS Organizations: gerenciamento de contas](https://aws.amazon.com/pt/organizations/) |
| 59 | 62 | 2.1 | B | 15 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/pt/compliance/shared-responsibility-model/) · [Hipervisor do AWS Nitro System](https://docs.aws.amazon.com/pt_br/whitepapers/latest/security-design-of-aws-nitro-system/the-components-of-the-nitro-system.html) |
| 60 | 63 | 1.3 | B | 15 | [AWS CAF: perspectiva de negócios](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/business-perspective.html) |
| 61 | 64 | 4.3 | A | 15 | [Comparação dos planos do AWS Support](https://aws.amazon.com/pt/premiumsupport/plans/) · [AWS Enterprise Support](https://aws.amazon.com/pt/premiumsupport/plans/enterprise/) |
| 62 | 65 | 4.1 | D | 15 | [Instâncias Spot e interrupções](https://aws.amazon.com/pt/ec2/spot/) |
| 63 | 66 | 1.3 | D, E | 20 | [AWS CAF: perspectiva de segurança](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/security-perspective.html) · [AWS CAF: perspectiva de operações](https://docs.aws.amazon.com/pt_br/whitepapers/latest/overview-aws-cloud-adoption-framework/operations-perspective.html) |
| 64 | 67 | 4.1 | C | 15 | [Tipos de AWS Savings Plans](https://docs.aws.amazon.com/pt_br/savingsplans/latest/userguide/plan-types.html) |
| 65 | 68 | 1.1 | B | 15 | [Definições do AWS Well-Architected Framework](https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/definitions.html) · [Escalonamento do EC2 por utilização de CPU](https://docs.aws.amazon.com/pt_br/autoscaling/ec2/userguide/as-scaling-target-tracking.html) |
