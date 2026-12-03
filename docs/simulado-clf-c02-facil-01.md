# CLF-C02 · Fácil · Simulado 1

O banco `clf-c02-easy-01-v1` reúne as 65 questões fornecidas para o primeiro simulado Fácil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 275 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 275 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. As questões 52 e 55 servem como prática complementar, pois o guia lista Amazon MSK e AWS Data Exchange fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 11 |
| 2 | Segurança e conformidade | 17 |
| 3 | Tecnologia e serviços | 26 |
| 4 | Cobrança, preços e suporte | 11 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-01-v1/1` | AWS Cost Management | 4 (4.2) | C | C | O enunciado agora mantém os projetos na mesma conta e a explicação distingue aplicação de tags de ativação para cobrança. | Cost allocation tags, Project cost allocation, AWS Cost Explorer | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Ativação de tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html) |
| 2 | `clf-c02-easy-01-v1/2` | AWS Security, Identity, & Compliance | 2 (2.2) | D | D | Enunciado, alternativas e gabarito preservados. | AWS Artifact, Compliance reports, AWS agreements | [Relatórios e acordos no AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 3 | `clf-c02-easy-01-v1/3` | AWS Cost Management | 4 (4.2) | C | C | O enunciado agora pede análise histórica com agrupamento por serviço, separando Cost Explorer de Budgets. | AWS Cost Explorer, Cost and usage trends, AWS Budgets | [O que é o AWS Cost Explorer?](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html) |
| 4 | `clf-c02-easy-01-v1/4` | AWS Compute | 3 (3.4) | D | D | Foram explicitados o acesso ao sistema operacional e a manutenção do mecanismo. A grafia Amazon Redshift foi normalizada. | Self-managed relational databases, Amazon EC2, Guest operating system | [O que é o Amazon EC2?](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 5 | `clf-c02-easy-01-v1/5` | AWS Management & Governance | 4 (4.2) | BC | BC | A alternativa B descreve a consolidação de cobranças na conta de gerenciamento sem prometer um único documento fiscal. O enunciado informa que não há unidades de fatura separadas. | AWS Organizations, Consolidated billing, Tiered pricing, Invoice units | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Preferências de faturamento e unidades de fatura](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/invoice-configuration.html), [Faixas de preços no faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/con-bill-blended-rates.html) |
| 6 | `clf-c02-easy-01-v1/6` | AWS Networking & Content Delivery | 3 (3.5) | C | C | A presença de uma sub-rede e capacidade do EC2 no local diferencia Outposts de conectividade dedicada. A nomenclatura atual identifica WorkSpaces Personal para desktops persistentes e Amazon Connect Customer para o contact center. | AWS Outposts, Hybrid deployment, Outpost subnet | [Como funciona o AWS Outposts](https://docs.aws.amazon.com/outposts/latest/userguide/how-outposts-works.html) |
| 7 | `clf-c02-easy-01-v1/7` | AWS Management & Governance | 2 (2.2) | CE | CE | O enunciado explicita métricas de utilização e auditoria de chamadas às APIs da AWS. O nome do contact center foi atualizado para Amazon Connect Customer. | Amazon CloudWatch, AWS CloudTrail, Cloud monitoring, API audit | [O que é o Amazon CloudWatch?](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html), [Métricas do Amazon EC2 no CloudWatch](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/viewing_metrics_with_cloudwatch.html), [O que é o AWS CloudTrail?](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html) |
| 8 | `clf-c02-easy-01-v1/8` | AWS Security, Identity, & Compliance | 2 (2.4) | C | C | O enunciado descreve descoberta e geração de findings. A explicação descreve o papel do Macie na identificação de dados confidenciais. | Amazon Macie, Sensitive data discovery, Amazon S3 | [O que é o Amazon Macie?](https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html), [Descoberta de dados confidenciais no Amazon S3](https://docs.aws.amazon.com/macie/latest/user/data-classification.html) |
| 9 | `clf-c02-easy-01-v1/9` | AWS Developer Tools | 3 (3.1) | B | B | O enunciado explicita que o CDK usa linguagens de programação e gera modelos do CloudFormation. A explicação indica a disponibilidade atual do CodeGuru Reviewer. | AWS CDK, Infrastructure as code, AWS CloudFormation | [O que é o AWS CDK?](https://docs.aws.amazon.com/cdk/v2/guide/home.html) |
| 10 | `clf-c02-easy-01-v1/10` | AWS Management & Governance | 2 (2.2) | C | C | A redação foi corrigida para indicar uma instância e as métricas de uso de CPU e tráfego de rede. | Amazon CloudWatch, Amazon EC2 metrics, CloudWatch alarms | [O que é o Amazon CloudWatch?](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html), [Métricas do Amazon EC2 no CloudWatch](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/viewing_metrics_with_cloudwatch.html) |
| 11 | `clf-c02-easy-01-v1/11` | AWS Cost Management | 4 (4.1) | B | B | O enunciado diferencia isolamento físico da visibilidade de hardware e do controle de alocação disponíveis em Dedicated Hosts. | Amazon EC2 Dedicated Hosts, Dedicated Instances, Bring Your Own License | [Amazon EC2 Dedicated Hosts](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html) |
| 12 | `clf-c02-easy-01-v1/12` | AWS Shared Responsibility Model | 2 (2.1) | B | B | A redação delimita a infraestrutura física das Zonas de Disponibilidade e identifica o gerenciamento de patches como controle compartilhado. | Shared responsibility model, Security of the cloud, Availability Zones | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) |
| 13 | `clf-c02-easy-01-v1/13` | AWS Cost Management | 4 (4.1) | C | C | O enunciado pede troca de família na mesma região durante o prazo. Isso distingue a classe conversível do escopo de uma reserva e de modificações de tamanho. | Convertible Reserved Instances, EC2 purchasing options, Reservation scope | [Troca de instâncias reservadas conversíveis](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ri-convertible-exchange.html) |
| 14 | `clf-c02-easy-01-v1/14` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Enunciado, alternativas e gabarito preservados. | Amazon VPC, Availability Zones, Subnets | [O que é uma Amazon VPC?](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html), [Sub-redes de uma VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) |
| 15 | `clf-c02-easy-01-v1/15` | AWS Compute | 3 (3.3) | B | B | A resposta agora exige uma política de escalabilidade e várias Zonas de Disponibilidade. O enunciado explicita as metas de elasticidade e disponibilidade. | Amazon EC2 Auto Scaling, Elastic Load Balancing, Multi-AZ availability | [O que é o Amazon EC2 Auto Scaling?](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [O que é Elastic Load Balancing?](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) |
| 16 | `clf-c02-easy-01-v1/16` | AWS Developer Tools | 3 (3.1) | A | A | A finalidade dos SDKs continua sendo acesso programático em aplicações. O CodeDeploy permanece como distrator e a explicação registra que ele está fora do escopo oficial. | AWS SDKs, Programmatic access, AWS APIs | [Visão geral de SDKs e ferramentas da AWS](https://docs.aws.amazon.com/sdkref/latest/guide/overview.html) |
| 17 | `clf-c02-easy-01-v1/17` | AWS Database | 3 (3.4) | BE | BE | O enunciado fala de uma instância padrão do RDS e as explicações descrevem retenção de backup e manutenção do serviço. | Amazon RDS, Automated backups, Database software patching | [Backups automatizados do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html), [Manutenção de instâncias do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html), [O que é o Amazon RDS?](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html) |
| 18 | `clf-c02-easy-01-v1/18` | AWS Security, Identity, & Compliance | 2 (2.3) | A | A | O enunciado explicita a assinatura de chamadas e a explicação prioriza credenciais temporárias obtidas por federação ou função. | Credenciais temporárias, AWS CLI, IAM Identity Center | [Chaves de acesso](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Credenciais temporárias do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html), [Práticas recomendadas de IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 19 | `clf-c02-easy-01-v1/19` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Enunciado, alternativas e gabarito preservados. | Principal, Política de bucket, Amazon S3 | [Elemento Principal em políticas IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html), [Políticas de bucket do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-policies.html) |
| 20 | `clf-c02-easy-01-v1/20` | AWS Networking & Content Delivery | 2 (2.4) | D | D | A pergunta delimita a camada de aplicação e especifica regras defensivas do AWS WAF. A explicação distingue essa mitigação da cobertura do AWS Shield. | AWS WAF, AWS Shield, Mitigação de DDoS | [Limitação de taxa com AWS WAF](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/aws-waf-rate-based-rules.html), [Proteção com AWS Shield](https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html) |
| 21 | `clf-c02-easy-01-v1/21` | AWS Cloud Architecture & Design | 1 (1.2) | CE | CE | A alternativa C conserva operações como código e usa o princípio atual de automação segura. Corrigido erro de digitação no enunciado. | Excelência operacional, Automação segura, Testes de falha | [Princípios da excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html), [Pilares do AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html) |
| 22 | `clf-c02-easy-01-v1/22` | AWS Compute | 1 (1.3) | A | A | O requisito de preservar código e arquitetura identifica rehost, e a capacidade dimensionada pela demanda evita confundir o caso com refatoração. | Rehost, Right-sizing, Amazon EC2 | [Estratégias de migração](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html), [Seleção de tipos, tamanhos e quantidade de recursos](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/select-the-correct-resource-type-size-and-number.html) |
| 23 | `clf-c02-easy-01-v1/23` | AWS Compute | 3 (3.4) | D | D | O requisito de PostgreSQL preserva o objetivo do acesso ao sistema operacional e distingue RDS padrão de RDS Custom. | PostgreSQL, Amazon EC2, Amazon RDS Custom | [Conceitos do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html), [Acesso e responsabilidades no RDS Custom](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-custom.html) |
| 24 | `clf-c02-easy-01-v1/24` | AWS Compute | 3 (3.6) | B | B | Enunciado, alternativas e gabarito preservados. | Volume raiz, Amazon EBS, AMI | [Volumes raiz do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/RootDeviceStorage.html), [Amazon Machine Images](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html) |
| 25 | `clf-c02-easy-01-v1/25` | AWS Cloud Architecture & Design | 3 (3.2) | A | A | A alternativa C original também distribuía instâncias em várias zonas e satisfazia a pergunta. Ela agora usa uma só zona para manter A como única resposta. | Alta disponibilidade, Elastic Load Balancing, Zonas de disponibilidade | [Resiliência em várias zonas de disponibilidade](https://docs.aws.amazon.com/autoscaling/ec2/userguide/disaster-recovery-resiliency.html), [Como funciona o Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html) |
| 26 | `clf-c02-easy-01-v1/26` | AWS Compute | 3 (3.3) | B | B | As alternativas A e D usam os nomes atuais de WorkSpaces Applications e AWS Systems Manager. | Amazon Machine Image, Amazon EC2, Imagem de inicialização | [Amazon Machine Images](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html), [Amazon WorkSpaces Applications](https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html), [AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html) |
| 27 | `clf-c02-easy-01-v1/27` | AWS Management & Governance | 4 (4.3) | B | B | As verificações integradas de boas práticas por categoria identificam Trusted Advisor e distinguem recursos de observabilidade e otimização específicos. | AWS Trusted Advisor, Verificações de boas práticas, Recomendações de desempenho | [Recomendações do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/get-started-with-aws-trusted-advisor.html) |
| 28 | `clf-c02-easy-01-v1/28` | AWS Application Integration | 3 (3.8) | C | C | Enunciado, alternativas e gabarito preservados. | AWS Step Functions, Workflow Studio, Máquinas de estados | [Orquestração com AWS Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html), [Step Functions Workflow Studio](https://docs.aws.amazon.com/step-functions/latest/dg/workflow-studio.html), [Detalhes de execução do Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-view-execution-details.html) |
| 29 | `clf-c02-easy-01-v1/29` | AWS Cloud Benefits | 1 (1.4) | A | A | A pergunta passou a avaliar demanda agregada e custo unitário, sem presumir reduções contínuas ou garantidas nos preços. | Economia de escala, Custos variáveis, Economia da nuvem | [Economia de escala e vantagens da nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 30 | `clf-c02-easy-01-v1/30` | AWS Cloud Architecture & Design | 1 (1.2) | B | B | O enunciado especifica failover automático de banco para distinguir a capacidade de recuperação do RDS do provisionamento de infraestrutura por templates. | Confiabilidade, Amazon RDS Multi-AZ, Failover | [Failover de uma instância Multi-AZ do RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html), [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/reliability.html) |
| 31 | `clf-c02-easy-01-v1/31` | AWS Management & Governance | 3 (3.7) | B | B | O enunciado identifica busca gerenciada com índices de texto e filtros por campos, distinguindo o OpenSearch Service de serviços de computação genéricos. | Amazon OpenSearch Service, Busca de texto, Índices | [Visão geral do Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) |
| 32 | `clf-c02-easy-01-v1/32` | AWS Compute | 3 (3.3) | AD | AD | Enunciado, alternativas e gabarito preservados. | AWS Batch, AWS Elastic Beanstalk, Serviços de computação | [Processamento em lote com AWS Batch](https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html), [Serviços no escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html), [Implantação de aplicativos com Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html) |
| 33 | `clf-c02-easy-01-v1/33` | AWS Compute | 3 (3.3) | B | B | O enunciado explicita que a carga pode ser repartida em unidades independentes, condição que permite escalar o processamento em paralelo. | Escalabilidade horizontal, Processamento paralelo, Amazon EC2 | [Adaptação de capacidade à demanda](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel07-bp03.html), [Trabalhos paralelos em lote](https://docs.aws.amazon.com/batch/latest/userguide/array_jobs.html) |
| 34 | `clf-c02-easy-01-v1/34` | AWS Cloud Benefits | 2 (2.1) | DE | DE | A pergunta especifica RDS padrão com backups habilitados e identifica em quais condições a AWS executa as tarefas operacionais do banco. | Responsabilidade compartilhada, Amazon RDS, Backups e manutenção | [Manutenção de instâncias Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html), [Visão geral do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html), [Backups automatizados do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html), [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 35 | `clf-c02-easy-01-v1/35` | AWS Database | 3 (3.4) | B | B | Enunciado, alternativas e gabarito preservados. | Amazon Aurora, Compatibilidade com MySQL, Backup automático, Escalabilidade | [Visão geral do Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html), [Backups automáticos do Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Managing.Backups.html) |
| 36 | `clf-c02-easy-01-v1/36` | AWS Security, Identity, & Compliance | 2 (2.4) | A | A | Especifica a integração que protege o tráfego de um site com servidor externo à AWS, por meio do CloudFront e de uma origem personalizada. | AWS WAF, Amazon CloudFront, Origem personalizada, Filtro HTTP | [Recursos protegidos pelo AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html), [Origens personalizadas no Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html) |
| 37 | `clf-c02-easy-01-v1/37` | AWS Security, Identity, & Compliance | 2 (2.3) | AC | AC | Delimita a pergunta a contas independentes e substitui exemplos antigos por operações que a AWS ainda reserva ao usuário raiz. As permissões documentadas também admitem identidades do IAM para atualizar o nome da conta ou mudar o plano de suporte. | Usuário raiz, Conta AWS independente, AWS Organizations | [Tarefas que exigem credenciais do usuário raiz](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html#root-user-tasks), [Alteração da senha do usuário raiz](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-password.html), [Operações e permissões para alterar o nome da conta](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-update-acct-name.html), [Permissões para alterar planos de suporte](https://docs.aws.amazon.com/awssupport/latest/user/security-support-plans.html) |
| 38 | `clf-c02-easy-01-v1/38` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Reflete a preferência oficial por credenciais temporárias e a atualização de chaves de longo prazo quando necessário. Delimita o caso a uma aplicação que ainda depende da chave. | Chave de acesso do IAM, Credenciais temporárias, Funções do IAM | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Atualização de chaves de acesso de longo prazo](https://docs.aws.amazon.com/IAM/latest/UserGuide/id-credentials-access-keys-update.html) |
| 39 | `clf-c02-easy-01-v1/39` | AWS Cloud Benefits | 1 (1.1) | AD | AD | Enunciado, alternativas e gabarito preservados. | Agilidade, Provisionamento sob demanda, Capacidade de computação | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 40 | `clf-c02-easy-01-v1/40` | AWS Cloud Architecture & Design | 1 (1.2) | AE | AE | Delimita o enunciado à confiabilidade e ao impacto de falhas. O AWS Well-Architected apresenta essas opções como práticas recomendadas de confiabilidade. | AWS Well-Architected, Confiabilidade, Baixo acoplamento, Ponto único de falha | [Dependências com baixo acoplamento](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04-bp02.html), [Implantação em múltiplas localidades](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10-bp01.html) |
| 41 | `clf-c02-easy-01-v1/41` | AWS Shared Responsibility Model | 2 (2.1) | D | D | Enunciado, alternativas e gabarito preservados. | Responsabilidade compartilhada, Segurança da nuvem, Amazon EC2 | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 42 | `clf-c02-easy-01-v1/42` | AWS Cost Management | 4 (4.2) | A | A | Inclui a etapa necessária de ativação da tag e esclarece que o Cost Explorer também pode agrupar custos pela tag já ativada. | Tags de alocação de custos, Custo por departamento, Billing and Cost Management | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Ativação de tags criadas pelo usuário](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html), [Relatórios de custos e uso da AWS](https://docs.aws.amazon.com/cur/latest/userguide/what-is-cur.html) |
| 43 | `clf-c02-easy-01-v1/43` | AWS Cost Management | 4 (4.3) | A | A | Delimita a pergunta à verificação nomeada do Trusted Advisor, porque o Cost Explorer também oferece recomendações de dimensionamento para EC2. Usa a verificação atual em vez da verificação legada de baixa utilização. | AWS Trusted Advisor, Otimização de custos, Instâncias EC2 subutilizadas | [Visão geral do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html), [Verificações de otimização de custo do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html) |
| 44 | `clf-c02-easy-01-v1/44` | AWS Cloud Benefits | 1 (1.1) | C | C | Enunciado, alternativas e gabarito preservados. | Elasticidade, Capacidade sob demanda, Recursos subutilizados | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 45 | `clf-c02-easy-01-v1/45` | AWS Application Integration | 3 (3.8) | B | B | Corrige o inglês e explicita fanout, sem prometer simultaneidade estrita ou uma entrega única por assinante. | Amazon SNS, Fanout, Publicação e assinatura, Entrega push | [Visão geral do Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/welcome.html), [Distribuição de mensagens do SNS para filas do SQS](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html) |
| 46 | `clf-c02-easy-01-v1/46` | AWS Cloud Architecture & Design | 4 (4.3) | B | B | Usa o catálogo atual para arquiteturas e implantações. O endereço antigo de AWS Partner Solutions redireciona para a AWS Solutions Library. | AWS Solutions Library, Arquitetura de referência, Guias de implementação | [Biblioteca de soluções da AWS](https://aws.amazon.com/solutions/), [Exemplo de guia de implementação de uma solução da AWS](https://docs.aws.amazon.com/solutions/latest/dynamic-image-transformation-for-amazon-cloudfront/solution-overview.html) |
| 47 | `clf-c02-easy-01-v1/47` | AWS Security, Identity, & Compliance | 2 (2.2) | CD | CD | Corrige a expressão inglesa para principle of least privilege. | Privilégio mínimo, Criptografia em repouso, Criptografia em trânsito, Segurança de aplicações | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Proteção de dados em repouso](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec08.html) |
| 48 | `clf-c02-easy-01-v1/48` | AWS Cost Management | 4 (4.2) | B | B | Enunciado, alternativas e gabarito preservados. | AWS Budgets, Limite de custo, Previsão de uso, Notificações | [Gerenciamento de custos com o AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) |
| 49 | `clf-c02-easy-01-v1/49` | AWS Storage | 3 (3.6) | C | C | Especifica volume total e distingue a capacidade agregada da cota individual de cada objeto, sem congelar o valor da cota. | Amazon S3, Armazenamento de objetos, Capacidade total | [Perguntas frequentes sobre capacidade e objetos do Amazon S3](https://aws.amazon.com/s3/faqs/), [Envio de objetos ao Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html) |
| 50 | `clf-c02-easy-01-v1/50` | AWS Compute | 3 (3.3) | A | A | Especifica um evento único com data conhecida e usa o termo oficial scheduled action. | Amazon EC2 Auto Scaling, Escalabilidade programada, Capacidade desejada | [Criação de uma ação programada no EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/scheduled-scaling-create-scheduled-action.html) |
| 51 | `clf-c02-easy-01-v1/51` | AWS Database | 3 (3.4) | B | B | Especifica failover automático de banco após uma falha da instância primária, distinguindo proteção do volume e recuperação de uma instância EC2. | Amazon RDS for PostgreSQL, Multi-AZ, Failover automático, Alta disponibilidade | [Instância do RDS Multi-AZ com reserva](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html), [Failover de instâncias do RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html) |
| 52 | `clf-c02-easy-01-v1/52` | AWS Application Integration | 3 (3.7) | A | A | Especifica Kinesis Data Streams e sinaliza o Amazon MSK como conteúdo complementar fora do escopo explícito do CLF-C02. | Apache Kafka, Streaming gerenciado | [Guia do Amazon MSK](https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 53 | `clf-c02-easy-01-v1/53` | AWS Networking & Content Delivery | 3 (3.5) | CD | CD | Distingue cache na CDN de roteamento TCP/UDP e registra a descontinuação do Snowcone. | Redes de borda, Roteamento global | [Guia do AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html), [Guia do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) |
| 54 | `clf-c02-easy-01-v1/54` | AWS Management & Governance | 4 (4.3) | B | B | Delimita a avaliação da proximidade do limite e distingue a solicitação de aumento pelo Service Quotas. | Cotas de serviço, Trusted Advisor | [Verificações de cotas do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/service-limits.html), [Cotas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-resource-limits.html) |
| 55 | `clf-c02-easy-01-v1/55` | AWS Analytics | 3 (3.7) | D | D | Usa o nome oficial Amazon Redshift e sinaliza AWS Data Exchange como conteúdo complementar fora do escopo explícito do CLF-C02. | Produtos de dados, Assinatura de fontes de terceiros | [Guia do AWS Data Exchange](https://docs.aws.amazon.com/data-exchange/latest/userguide/what-is.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 56 | `clf-c02-easy-01-v1/56` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Esclarece a finalidade de assinatura e recomenda credenciais temporárias quando apropriado. | Chaves de acesso, Acesso programático | [Chaves de acesso do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Boas práticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 57 | `clf-c02-easy-01-v1/57` | AWS Cloud Benefits | 1 (1.1) | D | D | Substitui a alternativa sobre solicitar hardware especializado, pois a AWS oferece opções com hardware especializado. | Pagamento conforme o uso, Compromissos opcionais | [Modelo de preços da AWS](https://aws.amazon.com/pricing/) |
| 58 | `clf-c02-easy-01-v1/58` | AWS Security, Identity, & Compliance | 2 (2.3) | CD | CD | Distingue política de grupo de vínculo direto de uma função e descreve uma prática de senha compartilhada inequivocamente inadequada. | Privilégio mínimo, Autenticação multifator | [Boas práticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 59 | `clf-c02-easy-01-v1/59` | AWS Cloud Benefits | 1 (1.1) | AE | AE | Enunciado, alternativas e gabarito preservados. | Agilidade, Alcance geográfico | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 60 | `clf-c02-easy-01-v1/60` | AWS Developer Tools | 3 (3.8) | B | B | Corrige o nome AWS CodeDeploy e confirma que o CodeCommit voltou a aceitar novos clientes. | Git, Controle de versões | [Guia do AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/welcome.html), [Histórico do AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/history.html) |
| 61 | `clf-c02-easy-01-v1/61` | AWS Compute | 2 (2.1) | C | C | Delimita o sistema operacional convidado e distingue a atualização de imagens e dependências. | Sistema operacional convidado, Responsabilidade compartilhada | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Guia do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) |
| 62 | `clf-c02-easy-01-v1/62` | AWS Cloud Architecture & Design | 1 (1.2) | A | A | Torna explícita a independência dos serviços, pois dividir uma aplicação em microsserviços não garante baixo acoplamento por si só. | Baixo acoplamento, Microsserviços | [Dependências com baixo acoplamento](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04-bp02.html) |
| 63 | `clf-c02-easy-01-v1/63` | AWS Management & Governance | 3 (3.1) | AE | AE | Delimita o assistente e os modelos declarativos de criação direta, pois um runbook do Systems Manager pode chamar APIs. | Criação de cluster, Infraestrutura como código | [Recursos do ElastiCache no CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/AWS_ElastiCache.html), [Criação de clusters do Amazon ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Clusters.Prepare.html) |
| 64 | `clf-c02-easy-01-v1/64` | AWS Cloud Architecture & Design | 1 (1.1) | AD | AD | Enunciado, alternativas e gabarito preservados. | Agilidade, Experimentação | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 65 | `clf-c02-easy-01-v1/65` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Especifica a entrega por uma rede global de borda para distinguir a CDN de melhorias de desempenho na origem. | Rede de distribuição de conteúdo, Localizações de borda | [Guia do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

What can a Cloud Practitioner use to categorize and track AWS costs by project?

**Enunciado revisado**

How can a Cloud Practitioner group and track AWS spending by project for resources already in the same account?

### Questão 3

**Enunciado recebido**

A Cloud Practitioner needs a tool that can assist with viewing and managing AWS costs and usage over time. Which tool should the Cloud Practitioner use?

**Enunciado revisado**

A Cloud Practitioner needs to visualize historical AWS costs and usage over time and group the results by service. Which tool should they use?

### Questão 4

**Enunciado recebido**

A company plans to deploy a relational database on AWS. The IT department will perform database administration. Which service should the company use?

**Enunciado revisado**

A company wants to install its own relational database engine on AWS. Its IT department must administer the guest operating system and install and patch the database software. Which service should it use?

**Alternativa C recebida**

Amazon RedShift

**Alternativa C revisada**

Amazon Redshift

### Questão 5

**Enunciado recebido**

A company has multiple AWS accounts and is using AWS Organizations with consolidated billing. Which advantages will they benefit from? (Select TWO.)

**Enunciado revisado**

A company uses AWS Organizations with consolidated billing and has not configured separate invoice units. Which benefits can it receive? (Select two.)

**Alternativa B recebida**

They will receive one bill for the accounts in the Organization.

**Alternativa B revisada**

The management account receives consolidated billing for member account charges.

### Questão 6

**Enunciado recebido**

A company is deploying an application on Amazon EC2 that requires low-latency access to application components in an on-premises data center. Which AWS service or resource can the company use to extend their existing VPC to the on-premises data center?

**Enunciado revisado**

A company wants to create a subnet of its existing AWS VPC at its on-premises data center and run supported Amazon EC2 workloads there for low-latency access to local systems. Which AWS service enables this?

**Alternativa B recebida**

Amazon Workspaces

**Alternativa B revisada**

Amazon WorkSpaces Personal

**Alternativa D recebida**

Amazon Connect

**Alternativa D revisada**

Amazon Connect Customer

### Questão 7

**Enunciado recebido**

Which AWS services can a company use to gather information about activity in their AWS account? (Select TWO.)

**Enunciado revisado**

A company needs one AWS service to collect resource utilization metrics and another to record AWS API activity for auditing. Which services meet these needs? (Select two.)

**Alternativa B recebida**

Amazon Connect

**Alternativa B revisada**

Amazon Connect Customer

### Questão 8

**Enunciado recebido**

Which AWS service can a company use to discover and protect sensitive data that is stored in Amazon S3 buckets.

**Enunciado revisado**

Which AWS service can discover sensitive data in Amazon S3 objects and report findings, for example when it finds personally identifiable information?

### Questão 9

**Enunciado recebido**

Which AWS service can a team use to deploy infrastructure on AWS using familiar programming languages?

**Enunciado revisado**

Which AWS tool can a team use to define cloud infrastructure in a language such as Python or TypeScript and synthesize AWS CloudFormation templates?

### Questão 10

**Enunciado recebido**

A Cloud Practitioner needs to monitor a new Amazon EC2 instances CPU and network utilization. Which AWS service should be used?

**Enunciado revisado**

A Cloud Practitioner needs to monitor CPU utilization and network traffic for a new Amazon EC2 instance. Which AWS service should they use?

### Questão 11

**Enunciado recebido**

A company is deploying a new workload and software licensing requirements dictate that the workload must be run on a specific, physical server. Which Amazon EC2 instance deployment option should be used?

**Enunciado revisado**

A company’s software license requires it to track physical sockets and cores and control placement on a specific physical server. Which Amazon EC2 option meets this requirement?

### Questão 12

**Enunciado recebido**

Which of the following is a sole responsibility of AWS?

**Enunciado revisado**

Under the AWS shared responsibility model, which task is solely AWS’s responsibility?

**Alternativa B recebida**

Availability Zone management

**Alternativa B revisada**

Managing the physical infrastructure of Availability Zones

### Questão 13

**Enunciado recebido**

A company plans to use reserved instances to get discounted pricing for Amazon EC2 instances. The company may need to change the EC2 instance type during the one year period. Which instance purchasing option is the MOST cost-effective for this use case?

**Enunciado revisado**

A company wants a one-year Amazon EC2 Reserved Instance and may need to exchange it for a different instance family in the same Region during the term. Which Reserved Instance option offers that flexibility?

### Questão 15

**Enunciado recebido**

A company is launching a new website which is expected to have highly variable levels of traffic. The website will run on Amazon EC2 and must be highly available. What is the MOST cost-effective approach?

**Enunciado revisado**

A website on Amazon EC2 expects variable traffic. The company wants capacity to adjust automatically to traffic and the site to remain available if one Availability Zone fails. Which approach meets both requirements?

**Alternativa B recebida**

Create an Amazon EC2 Auto Scaling group and configure an Elastic Load Balancer.

**Alternativa B revisada**

Configure an EC2 Auto Scaling group with a scaling policy and a load balancer across multiple Availability Zones.

### Questão 17

**Enunciado recebido**

Which benefits can a company gain by deploying a relational database on Amazon RDS instead of Amazon EC2? (Select TWO.)

**Enunciado revisado**

Which database maintenance tasks can a company delegate to AWS by running a relational database on a standard Amazon RDS DB instance instead of managing it on Amazon EC2? (Select two.)

### Questão 18

**Enunciado recebido**

Which type of credential should a Cloud Practitioner use for programmatic access to AWS resources from the AWS CLI/API?

**Enunciado revisado**

Which type of credential should a Cloud Practitioner use to sign programmatic requests to AWS from the AWS CLI or API?

### Questão 20

**Enunciado recebido**

What is one method of protecting against distributed denial of service (DDoS) attacks in the AWS Cloud?

**Enunciado revisado**

Which action can directly help mitigate an application-layer DDoS request flood against a website on AWS?

**Alternativa D recebida**

Configure a firewall in front of resources.

**Alternativa D revisada**

Configure AWS WAF rate-based rules on a supported resource in front of the website.

### Questão 21

**Enunciado recebido**

A company is designing a new a service that must align with the operational excellence pillar of the AWS Well-Architected Framework. Which design principles should the company follow? (Select TWO.)

**Enunciado revisado**

A company is designing a new service that must align with the operational excellence pillar of the AWS Well-Architected Framework. Which design principles should the company follow? (Select TWO.)

**Alternativa C recebida**

Perform operations as code.

**Alternativa C revisada**

Safely automate where possible by defining operations as code.

### Questão 22

**Enunciado recebido**

A company is planning to move a number of legacy applications to the AWS Cloud. The solution must be cost-effective. Which approach should the company take?

**Enunciado revisado**

A company plans to move several legacy server applications to the AWS Cloud without changing their code or architecture. Which approach keeps the migration cost-effective and sizes compute capacity to each application?

### Questão 23

**Enunciado recebido**

A company is planning to deploy an application with a relational database on AWS. The application layer requires access to the database instance’s operating system in order to run scripts. The company prefer to keep management overhead to a minimum. Which deployment should be used for the database?

**Enunciado revisado**

A company plans to deploy a PostgreSQL application on AWS. Its application team must log in to the database instance’s operating system to run custom scripts. Which deployment satisfies this requirement with the least management overhead among the available options?

**Alternativa A recebida**

Amazon RDS

**Alternativa A revisada**

Standard Amazon RDS for PostgreSQL

### Questão 25

**Alternativa C recebida**

Launch the instances as EC2 Reserved Instances in the same AWS Region, but in different Availability Zones.

**Alternativa C revisada**

Launch the instances as EC2 Reserved Instances in the same Availability Zone.

### Questão 26

**Alternativa A recebida**

Amazon AppStream 2.0

**Alternativa A revisada**

Amazon WorkSpaces Applications

**Alternativa D recebida**

Amazon EC2 Systems Manager

**Alternativa D revisada**

AWS Systems Manager

### Questão 27

**Enunciado recebido**

Which AWS Cloud service provides recommendations on how to optimize performance for AWS services?

**Enunciado revisado**

Which AWS service evaluates account resources using built-in best-practice checks and recommends improvements, including in the performance category?

### Questão 29

**Enunciado recebido**

AWS are able to continually reduce their pricing due to:

**Enunciado revisado**

Which cloud economics principle helps AWS achieve a lower cost per unit by aggregating demand across many customers?

### Questão 30

**Enunciado recebido**

Which of the following deployments involves the reliability pillar of the AWS Well-Architected Framework?

**Enunciado revisado**

Which deployment illustrates the reliability pillar of the AWS Well-Architected Framework by automatically failing over a database to another Availability Zone?

### Questão 31

**Enunciado recebido**

A startup is developing a web application where users can find articles based on various criteria such as keywords, authors, or topics. They seek an AWS service that can handle this function efficiently. Which service should they use?

**Enunciado revisado**

A startup is building a web application where users must find articles by keyword and filter results by author or topic. Which managed AWS service provides the search indexes and queries needed for this feature?

### Questão 33

**Enunciado recebido**

A company runs a batch job on an Amazon EC2 instance and it takes 6 hours to complete. The workload is expected to double in volume each month with a proportional increase in processing time. What is the most efficient cloud architecture to address the growing workload?

**Enunciado revisado**

A company runs a batch job on one EC2 instance and it takes 6 hours to complete. The input volume is expected to double each month. The job can be split into independent units that can run at the same time. Which architecture best accommodates continued growth by adding processing capacity as needed?

### Questão 34

**Enunciado recebido**

When running applications in the AWS Cloud, which common tasks can AWS manage on behalf of their customers? (Select TWO.)

**Enunciado revisado**

When an application uses standard Amazon RDS with automated backups enabled, which database operations can AWS perform on the customer’s behalf? (Select TWO.)

### Questão 36

**Enunciado recebido**

Which AWS service or feature can assist with protecting a website that is hosted outside of AWS?

**Enunciado revisado**

A company serves a website through Amazon CloudFront and keeps its web server outside AWS. Which AWS service can inspect and filter incoming HTTP requests at the distribution?

### Questão 37

**Enunciado recebido**

Which tasks require the use of the AWS account root user? (Select TWO.)

**Enunciado revisado**

Which tasks require the AWS account root user for a standalone AWS account? (Select TWO.)

**Alternativa A recebida**

Changing AWS Support plans.

**Alternativa A revisada**

Changing the root user password.

**Alternativa C recebida**

Changing the account name.

**Alternativa C revisada**

Closing the standalone AWS account.

**Alternativa D recebida**

Changing payment currency.

**Alternativa D revisada**

Creating an IAM role.

### Questão 38

**Enunciado recebido**

What is the best practice for managing AWS IAM access keys?

**Enunciado revisado**

An application temporarily needs an IAM user access key because its environment cannot use temporary credentials yet. How should the company manage this long-term key?

**Alternativa B recebida**

AWS rotate access keys on a schedule.

**Alternativa B revisada**

AWS automatically rotates the IAM user access key.

**Alternativa C recebida**

Customers should rotate access keys regularly.

**Alternativa C revisada**

Protect and monitor the key, update it when needed, and switch to temporary credentials when possible.

**Alternativa D recebida**

Never use access keys, always use IAM roles.

**Alternativa D revisada**

Immediately remove the key without updating how the application authenticates.

### Questão 40

**Enunciado recebido**

Which design principles are enabled by the AWS Cloud to improve the operation of workloads? (Select TWO.)

**Enunciado revisado**

Which AWS Well-Architected reliability practices limit the impact of a component failure and help workloads remain available? (Select TWO.)

### Questão 42

**Alternativa A recebida**

Create tags by department on the instances and then run a cost allocation report.

**Alternativa A revisada**

Tag instances by department, activate the cost allocation tag, and group costs by it in a billing report.

### Questão 43

**Enunciado recebido**

A user needs to identify underutilized Amazon EC2 instances to reduce costs. Which AWS service or feature will meet this requirement?

**Enunciado revisado**

A user wants to identify underutilized Amazon EC2 instances. Which service lists a built-in check named Amazon EC2 cost optimization recommendations for instances?

### Questão 45

**Enunciado recebido**

A company needs to publish messages to a thousands of subscribers simultaneously using a push mechanism. Which AWS service should the company use?

**Enunciado revisado**

A company needs to publish each message once and use push delivery to fan it out to thousands of subscribers. Which AWS service should the company use?

### Questão 46

**Enunciado recebido**

Which resource should a new user on AWS use to get help with deploying popular technologies based on AWS best practices, including architecture and deployment instructions?

**Enunciado revisado**

Which AWS catalog should a new user browse for deployable solutions with reference architectures and implementation guides based on AWS best practices?

**Alternativa B recebida**

AWS Partner Solutions

**Alternativa B revisada**

AWS Solutions Library

### Questão 47

**Alternativa C recebida**

Limit access privileges according to the principal of least privilege.

**Alternativa C revisada**

Limit access privileges according to the principle of least privilege.

### Questão 49

**Enunciado recebido**

How much data can a company store in the Amazon S3 service?

**Enunciado revisado**

How much data can a company store in total in Amazon S3?

### Questão 50

**Enunciado recebido**

A Cloud Practitioner anticipates an increase in application traffic at a future date and time when a sales event will take place. How can the Cloud Practitioner configure Amazon EC2 Auto Scaling to ensure the right number of Amazon EC2 instances are available ahead of the event?

**Enunciado revisado**

A one-time sales event has a known date and start time. Traffic is expected to increase during the event. How can a Cloud Practitioner use Amazon EC2 Auto Scaling to increase the number of EC2 instances ahead of the event?

**Alternativa A recebida**

Configure a scheduled scaling policy.

**Alternativa A revisada**

Configure a one-time scheduled scaling action.

### Questão 51

**Enunciado recebido**

An application uses a PostgreSQL database running on a single Amazon EC2 instance. A Cloud Practitioner has been asked to increase the availability of the database so there is automatic recovery in the case of a failure. Which tasks can the Cloud Practitioner take to meet this requirement?

**Enunciado revisado**

An application uses a PostgreSQL database running on a single Amazon EC2 instance. A Cloud Practitioner needs to increase database availability and enable automatic failover if the primary database instance fails. Which action meets this requirement?

### Questão 52

**Alternativa C recebida**

Amazon Kinesis

**Alternativa C revisada**

Amazon Kinesis Data Streams

### Questão 54

**Enunciado recebido**

Which of the following will help a user determine if they need to request an Amazon EC2 service limit increase?

**Enunciado revisado**

Which of these tools includes checks that compare supported Amazon EC2 quota usage with current limits and can flag that a quota increase may be needed?

### Questão 55

**Alternativa B recebida**

AWS Redshift

**Alternativa B revisada**

Amazon Redshift

### Questão 56

**Alternativa B recebida**

Making programmatic calls to AWS from AWS APIs.

**Alternativa B revisada**

Signing programmatic requests to AWS APIs.

### Questão 57

**Alternativa C recebida**

Customers can request specialized hardware.

**Alternativa C revisada**

Customers must purchase specialized hardware before using AWS compute.

### Questão 58

**Alternativa B recebida**

Disable password policies and management console access.

**Alternativa B revisada**

Let employees sign in with shared passwords and no password policy.

**Alternativa E recebida**

Create IAM Roles and apply them to IAM groups.

**Alternativa E revisada**

Create IAM roles and attach them to IAM groups.

### Questão 60

**Alternativa D recebida**

Amazon CodeDeploy

**Alternativa D revisada**

AWS CodeDeploy

### Questão 61

**Enunciado recebido**

Customers using AWS services must patch operating systems on which of the following services?

**Enunciado revisado**

For which AWS service must the customer patch the guest operating system of the virtual machine running their workload?

### Questão 62

**Enunciado recebido**

A company is migrating a monolithic application that does not scale well into the cloud and refactoring it into a microservices architecture. Which best practice of the AWS Well-Architected Framework does this plan relate to?

**Enunciado revisado**

A company is refactoring a monolithic application into microservices that can be updated and scaled independently. Which best practice of the AWS Well-Architected Framework does this plan relate to?

**Alternativa B recebida**

Manage change in automation.

**Alternativa B revisada**

Manage changes through automation.

### Questão 63

**Enunciado recebido**

Which of the following can an AWS customer use to launch a new ElastiCache cluster? (Select TWO.)

**Enunciado revisado**

Which two options provide a direct, documented way to create an Amazon ElastiCache cluster through a supported console or an infrastructure template? (Select TWO.)

### Questão 65

**Enunciado recebido**

A website has a global customer base and users have reported poor performance when connecting to the site. Which AWS service will improve the customer experience by reducing latency?

**Enunciado revisado**

A website has a global customer base and users have reported poor performance when connecting to the site. Which AWS service delivers website content through a global edge network to reduce latency for geographically dispersed users?

## Diagramas didáticos

**Questão 15. Distribuição de tráfego e ajuste de capacidade em duas zonas.**

```mermaid
flowchart LR
  Viewers["Usuários"] --> ELB["Elastic Load Balancing"]
  ELB --> AZ1["Instâncias EC2 na zona A"]
  ELB --> AZ2["Instâncias EC2 na zona B"]
  ASG["Grupo do EC2 Auto Scaling"] --> AZ1
  ASG --> AZ2
```

**Questão 28. Orquestração de um fluxo de trabalho.**

```mermaid
flowchart LR
  SF["AWS Step Functions"] --> Validate["Validar a entrada"]
  Validate --> Process["Executar o processamento"]
  Process --> Result["Registrar o resultado"]
```

**Questão 30. Failover de uma implantação de banco de dados Multi-AZ com uma instância em espera.**

```mermaid
flowchart LR
  App["Aplicação"] --> Endpoint["Endpoint do Amazon RDS"]
  Endpoint --> Primary["Instância primária na zona A"]
  Primary -->|"Replicação síncrona"| Standby["Instância em espera na zona B"]
  Endpoint -. "Após failover" .-> Standby
```

**Questão 45. Distribuição de uma publicação por um tópico do Amazon SNS.**

```mermaid
flowchart LR
  Publisher["Publicador"] --> Topic["Tópico do Amazon SNS"]
  Topic --> Sub1["Assinante 1"]
  Topic --> Sub2["Assinante 2"]
  Topic --> Sub3["Assinante 3"]
```

**Questão 53. Redução de latência pela rede de borda em duas arquiteturas.**

```mermaid
flowchart LR
  Web["Solicitação web"] --> CDN["CloudFront"]
  CDN -->|"Busca quando necessário"| Origin["Origem web"]
  Client["Cliente TCP ou UDP"] --> GA["Global Accelerator"]
  GA -->|"Rede global da AWS"| Regional["Endpoint regional compatível"]
```
