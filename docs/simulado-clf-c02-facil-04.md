# CLF-C02 · Fácil · Simulado 4

O banco `clf-c02-easy-04-v1` reúne 65 questões do quarto simulado Fácil. Cada ID local corresponde ao número da questão. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 275 alternativas em português e inglês, com uma explicação geral e destaques nos dois idiomas por questão. As 275 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. As questões 55 e 57 servem como prática complementar, pois o guia lista AWS Managed Services e AWS Launch Wizard fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 11 |
| 2 | Segurança e conformidade | 21 |
| 3 | Tecnologia e serviços | 19 |
| 4 | Cobrança, preços e suporte | 14 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-04-v1/1` | AWS Cloud Architecture & Design | 1 (1.2) | D | D | Reformula o enunciado para explicitar a operação consistente e a recuperação de falhas. | Confiabilidade, Resiliência, Recuperação de falhas | [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/) |
| 2 | `clf-c02-easy-04-v1/2` | AWS Support | 4 (4.3) | BD | BD | Atualiza as alternativas para o catálogo comercial vigente e exige um TAM designado para distinguir os planos que atendem aos dois requisitos. | Technical Account Manager, Meta de resposta inicial, Enterprise Support, Unified Operations | [Comparação dos planos de suporte](https://aws.amazon.com/premiumsupport/plans/), [Planos de suporte da AWS](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) |
| 3 | `clf-c02-easy-04-v1/3` | AWS Security, Identity, & Compliance | 2 (2.3) | AB | AB | Delimita os dois métodos de acesso avaliados e evita confusão com credenciais específicas de outros serviços. | Credenciais IAM, Senha do console, Chaves de acesso | [Usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html), [Chaves de acesso do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Boas práticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 4 | `clf-c02-easy-04-v1/4` | AWS Cloud Benefits | 1 (1.1) | AB | AB | Explicita a configuração de elasticidade e qualifica a alternativa de criptografia para contemplar os padrões de cada serviço. | Elasticidade, Pagamento por uso | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Visão geral do EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Modelos de preços da AWS](https://aws.amazon.com/pricing/) |
| 5 | `clf-c02-easy-04-v1/5` | AWS Security, Identity, & Compliance | 2 (2.4) | B | B | Simplifica a frase e diferencia detecção de ameaças, descoberta de dados confidenciais e avaliação de configurações. | Detecção de ameaças, Monitoramento contínuo | [Visão geral do Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html) |
| 6 | `clf-c02-easy-04-v1/6` | AWS Cost Management | 4 (4.2) | C | C | Especifica que o alarme usa a métrica EstimatedCharges e atualiza a nomenclatura do Quick Sight. | EstimatedCharges, Alarme do AWS Billing, Monitoramento de custos | [Alarmes de cobrança estimada no CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html) |
| 7 | `clf-c02-easy-04-v1/7` | AWS Storage | 3 (3.6) | A | A | Especifica compartilhamento integrado ao S3 com cache local, pois o EFS também pode ser acessado de ambientes locais. | Armazenamento híbrido, S3 File Gateway, Cache local | [Guia do AWS Storage Gateway](https://docs.aws.amazon.com/storagegateway/), [Visão geral do Amazon S3 File Gateway](https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html) |
| 8 | `clf-c02-easy-04-v1/8` | AWS Application Integration | 3 (3.8) | DE | DE | Delimita envio de trabalho a uma fila e início assíncrono de uma execução. Atualiza os nomes de Route 53 e Step Functions. | Integração assíncrona, Filas de mensagens, Orquestração de fluxos | [Visão geral do Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html), [API StartExecution do Step Functions](https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html), [API StartSyncExecution do Step Functions](https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartSyncExecution.html) |
| 9 | `clf-c02-easy-04-v1/9` | AWS Cloud Architecture & Design | 1 (1.2) | D | D | Relaciona as alternativas ao objetivo de recuperação, com exemplos de práticas que deixam lacunas nesse cenário. | Resiliência, Isolamento de falhas, Teste de recuperação | [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/) |
| 10 | `clf-c02-easy-04-v1/10` | AWS Cloud Benefits | 1 (1.1) | C | C | Enunciado, alternativas e gabarito preservados. | Custos variáveis, Pagamento conforme o uso | [Modelos de preços da AWS](https://aws.amazon.com/pricing/), [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 11 | `clf-c02-easy-04-v1/11` | AWS Machine Learning | 3 (3.7) | B | B | Atualiza o nome para SageMaker AI e menciona o treinamento com contêiner próprio e as limitações de disponibilidade dos serviços legados. | Treinamento gerenciado, Contêiner personalizado, SageMaker AI | [Desenvolvimento de algoritmos e modelos no SageMaker AI](https://docs.aws.amazon.com/sagemaker/latest/dg/sagemaker-marketplace-develop.html) |
| 12 | `clf-c02-easy-04-v1/12` | AWS Security, Identity, & Compliance | 2 (2.2) | C | C | Delimita o cenário a uma conta e Região com o Audit Manager já ativado, pois o serviço entrou em manutenção e deixou de aceitar novas ativações. | Coleta de evidências, Controles de auditoria, Avaliações de conformidade | [Visão geral do AWS Audit Manager](https://docs.aws.amazon.com/audit-manager/latest/userguide/what-is.html), [Mudança de disponibilidade do AWS Audit Manager](https://docs.aws.amazon.com/audit-manager/latest/userguide/audit-manager-availability-change.html) |
| 13 | `clf-c02-easy-04-v1/13` | AWS Shared Responsibility Model | 2 (2.1) | A | A | Explicita criptografia em repouso, reconhece o padrão do S3 e delimita a última alternativa à rede física. | Responsabilidade compartilhada, Criptografia em repouso, Logs de fluxo da VPC | [Criptografia padrão do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-encryption.html), [Publicação de VPC Flow Logs no S3](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-s3.html) |
| 14 | `clf-c02-easy-04-v1/14` | AWS Management & Governance | 2 (2.2) | B | B | Troca a formulação genérica sobre versões pelo histórico de configuração de recursos implantados. | Inventário de recursos, Histórico de configuração, AWS Config | [Como funciona o AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/how-does-config-work.html) |
| 15 | `clf-c02-easy-04-v1/15` | AWS Global Infrastructure | 3 (3.2) | AD | AD | Delimita a pergunta à distribuição de conteúdo e ao DNS público, preservando a distinção entre serviços globais e recursos regionais. | DNS público, Pontos de presença, Serviços globais | [Visão geral do Amazon Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html), [Zonas hospedadas públicas no Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/AboutHZWorkingWith.html), [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) |
| 16 | `clf-c02-easy-04-v1/16` | AWS Support | 4 (4.3) | B | B | Usa a nomenclatura vigente do concierge de cobrança e explicita o tipo de atendimento. | Enterprise Support, Concierge de cobrança | [Comparação dos planos de suporte](https://aws.amazon.com/premiumsupport/plans/), [Plano Enterprise Support](https://aws.amazon.com/premiumsupport/plans/enterprise/) |
| 17 | `clf-c02-easy-04-v1/17` | AWS Shared Responsibility Model | 2 (2.1) | D | D | Especifica a responsabilidade pela infraestrutura física e distingue padrões de criptografia de opções configuráveis. | Segurança da nuvem, Segurança na nuvem, Infraestrutura física | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 18 | `clf-c02-easy-04-v1/18` | AWS Support | 4 (4.3) | A | A | Atualiza o plano para Business Support+ e distingue impacto significativo em produção de indisponibilidade de funções essenciais. Os prazos representam metas de primeira resposta. | Gravidade de chamados, Meta de resposta inicial, AWS Business Support+ | [Severidades e metas de resposta do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/case-management.html), [Planos do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) |
| 19 | `clf-c02-easy-04-v1/19` | AWS Security, Identity, & Compliance | 2 (2.4) | B | B | Distingue a proteção fornecida pelo Shield da distribuição centralizada de políticas pelo Firewall Manager. | Proteção contra DDoS, AWS Shield | [Como o AWS Shield protege contra DDoS](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html) |
| 20 | `clf-c02-easy-04-v1/20` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Especifica um bucket do Amazon S3 como origem para distinguir o CloudFront da CDN do Lightsail. Atualiza a nomenclatura das alternativas C e D. | Rede de entrega de conteúdo, Cache de borda, Origem S3 | [Introdução ao Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Origens do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html) |
| 21 | `clf-c02-easy-04-v1/21` | AWS Database | 3 (3.7) | A | A | Enunciado, alternativas e gabarito preservados. | Data warehouse, Consultas SQL analíticas | [O que é o Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) |
| 22 | `clf-c02-easy-04-v1/22` | AWS Networking & Content Delivery | 3 (3.1) | C | C | Especifica a implantação nativa com StackSets e distingue o provisionamento da orquestração pelo CodePipeline. Substitui o CodeStar, que foi encerrado. | Infraestrutura como código, AWS CloudFormation StackSets, Implantação em várias Regiões | [Gerenciamento de pilhas com StackSets](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html), [Serviços AWS já encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 23 | `clf-c02-easy-04-v1/23` | AWS Application Integration | 1 (1.2) | A | A | Descreve a limitação da propagação de falhas como objetivo do baixo acoplamento, sem promessa absoluta. | Baixo acoplamento, Isolamento de falhas | [Dependências com baixo acoplamento](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04-bp02.html) |
| 24 | `clf-c02-easy-04-v1/24` | AWS Security, Identity, & Compliance | 3 (3.2) | A | A | Limita a implantação a uma Região habilitada da mesma partição e distingue disponibilidade do serviço, adesão regional e requisitos de outras partições. | Regiões da AWS, Regiões de adesão opcional, Partições da AWS | [Ativação de Regiões na conta AWS](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-regions.html), [Regiões e Zonas de Disponibilidade do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) |
| 25 | `clf-c02-easy-04-v1/25` | AWS Cost Management | 4 (4.1) | A | A | Distingue a visibilidade de soquetes e núcleos do host físico de um modelo de preços e condiciona o uso aos termos da licença. | EC2 Dedicated Hosts, Licenciamento por núcleo, Visibilidade do host | [Visão geral de EC2 Dedicated Hosts](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html), [Amazon EC2 Dedicated Hosts](https://aws.amazon.com/ec2/dedicated-hosts/) |
| 26 | `clf-c02-easy-04-v1/26` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Separa a conectividade da rede local, o acesso privado ao serviço com PrivateLink e a criptografia da aplicação via TLS. Especifica endpoint de gateway no distrator porque o PrivateLink usa endpoints de interface. | AWS PrivateLink, Endpoint de interface, TLS | [Criação de um serviço no AWS PrivateLink](https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html), [Consumidores de serviços em redes locais](https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-network-access-options/options-onprem.html) |
| 27 | `clf-c02-easy-04-v1/27` | AWS Security, Identity, & Compliance | 2 (2.3) | D | D | Delimita o escopo global do IAM à partição e explicita que a Região está habilitada e as políticas já autorizam o acesso. | IAM global na partição, Políticas de acesso regional | [Resiliência e escopo global do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/disaster-recovery-resiliency.html), [Ativação de Regiões na conta AWS](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-regions.html) |
| 28 | `clf-c02-easy-04-v1/28` | AWS Storage | 3 (3.6) | AD | AD | Delimita os componentes da API de objetos e reconhece os buckets de diretório e o acesso por arquivos com o S3 Files. | Objetos do S3, Buckets, Chaves de objeto | [O que é o Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) |
| 29 | `clf-c02-easy-04-v1/29` | AWS Storage | 3 (3.6) | D | D | Especifica um sistema de arquivos independente e regional. Reconhece a montagem NFS em buckets via S3 Files e distingue o Multi-Attach em blocos do EBS. | Sistema de arquivos NFS, Amazon EFS Regional, Montagem simultânea | [Recursos de armazenamento do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/features.html), [Acesso a sistemas de arquivos do EFS](https://docs.aws.amazon.com/efs/latest/ug/accessing-fs.html) |
| 30 | `clf-c02-easy-04-v1/30` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Especifica políticas de permissões de grupos do IAM, distingue grupos do Amazon Cognito e corrige a grafia do AWS STS. | Grupos do IAM, Políticas de permissões | [Grupos de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html) |
| 31 | `clf-c02-easy-04-v1/31` | AWS Database | 3 (3.4) | A | A | Especifica o padrão de cache gerenciado pela aplicação para leituras frequentes e corrige a grafia de Amazon Redshift. | Cache em memória, Cache-aside, Leituras repetidas | [Estratégias de cache no Amazon ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html) |
| 32 | `clf-c02-easy-04-v1/32` | AWS Migration & Transfer | 1 (1.3) | D | D | Preserva a letra D e usa AWS Transform para um novo projeto. O Application Discovery Service está fechado para novos clientes desde 7 de novembro de 2025. | Descoberta de servidores, Dependências entre aplicações, Planejamento de migração | [Ferramenta de descoberta do AWS Transform](https://docs.aws.amazon.com/transform/latest/userguide/discovery-tool.html), [Descoberta, avaliação e planejamento no AWS Transform](https://docs.aws.amazon.com/transform/latest/userguide/transform-migrations-discover-assess-plan.html), [Mudança de disponibilidade do Application Discovery Service](https://docs.aws.amazon.com/application-discovery/latest/userguide/application-discovery-service-availability-change.html) |
| 33 | `clf-c02-easy-04-v1/33` | AWS Machine Learning | 3 (3.7) | A | A | Especifica o conector do SharePoint e a operação Retrieve para distinguir o Kendra da busca semântica do OpenSearch. Restringe o cenário a clientes com acesso existente ao Kendra. | Busca empresarial, Indexação do SharePoint, Recuperação de trechos | [Conector do SharePoint para Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/dg/data-source-v2-sharepoint.html), [Operação Retrieve do Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/APIReference/API_Retrieve.html), [Mudança de disponibilidade do Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html) |
| 34 | `clf-c02-easy-04-v1/34` | AWS Cloud Benefits | 1 (1.1) | A | A | Enunciado, alternativas e gabarito preservados. | Elasticidade, Ajuste à demanda | [Elasticidade para cargas variáveis](https://docs.aws.amazon.com/wellarchitected/latest/framework/sus02-bp01.html) |
| 35 | `clf-c02-easy-04-v1/35` | AWS Global Infrastructure | 3 (3.2) | C | C | Delimita a afirmação à localização de objetos em um bucket de uso geral do S3 e separa replicação entre Regiões, redundância entre zonas e arquivamento. | Região da AWS, Amazon S3, Replicação entre Regiões | [Buckets de uso geral no S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingBucket.html), [Replicação de objetos no S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html) |
| 36 | `clf-c02-easy-04-v1/36` | AWS Security, Identity, & Compliance | 2 (2.2) | B | B | Identifica a política de avaliações de segurança e concentra a questão no escopo de autorização e nas exceções à aprovação prévia. | Escopo autorizado, Governança de segurança, Política da AWS | [Política de avaliações de segurança da AWS](https://aws.amazon.com/security/penetration-testing/), [Política de uso aceitável da AWS](https://aws.amazon.com/aup/) |
| 37 | `clf-c02-easy-04-v1/37` | AWS Cloud Architecture & Design | 2 (2.1) | D | D | Enunciado, alternativas e gabarito preservados. | Pilar de Segurança, Responsabilidade compartilhada, Conformidade | [Pilar de Segurança](https://docs.aws.amazon.com/wellarchitected/latest/framework/security.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 38 | `clf-c02-easy-04-v1/38` | AWS Security, Identity, & Compliance | 4 (4.2) | DE | DE | Separa os dois requisitos complementares, reunir as contas em uma organização e configurar o compartilhamento elegível de descontos. Delimita a questão ao aproveitamento de reservas existentes. | Faturamento consolidado, Compartilhamento de descontos, Instâncias reservadas | [Compartilhamento de descontos de reservas e Savings Plans](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html), [Aplicação dos descontos de instâncias reservadas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/apply_ri.html), [Visão geral do AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html), [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 39 | `clf-c02-easy-04-v1/39` | AWS Cost Management | 4 (4.2) | C | C | Delimita a redução de custos a serviços com faixas por volume elegíveis e corrige a grafia de APIs. | Faturamento consolidado, Preços por volume, AWS Organizations | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Descontos por volume no faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html) |
| 40 | `clf-c02-easy-04-v1/40` | AWS Storage | 3 (3.6) | A | A | Explicita o sistema nativo do Windows, a integração com Active Directory e as permissões de arquivos, diferenciando o FSx de outras formas de oferecer SMB. | Compartilhamentos SMB, Permissões de arquivos, Active Directory | [Amazon FSx for Windows File Server](https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html), [Permissões NTFS com ACLs do Windows](https://docs.aws.amazon.com/fsx/latest/WindowsGuide/limit-access-file-folder.html), [Active Directory no FSx for Windows File Server](https://docs.aws.amazon.com/fsx/latest/WindowsGuide/aws-ad-integration-fsxW.html) |
| 41 | `clf-c02-easy-04-v1/41` | AWS Management & Governance | 2 (2.3) | B | B | Atualiza os nomes de Amazon Connect Customer e AWS Quick Sight e a grafia de Amazon Lightsail. | AWS Organizations, Contas-membro, Governança centralizada | [Visão geral do AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html), [Criação de contas no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/APIReference/API_CreateAccount.html) |
| 42 | `clf-c02-easy-04-v1/42` | AWS Security, Identity, & Compliance | 2 (2.3) | CD | CD | Mantém as duas características e evita o limite numérico de grupos desatualizado do comentário original. | Usuário do IAM, Grupos de usuários do IAM, Associação de usuários | [Grupos de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html) |
| 43 | `clf-c02-easy-04-v1/43` | AWS Management & Governance | 4 (4.3) | B | B | Atualiza o cenário para o Business Support+, identifica o acesso à API do AWS Health e usa o nome atual da equipe do AWS Shield. | AWS Business Support+, API do AWS Health, Eventos de integridade | [Acesso à API do AWS Health](https://docs.aws.amazon.com/health/latest/ug/health-api.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/) |
| 44 | `clf-c02-easy-04-v1/44` | AWS Security, Identity, & Compliance | 2 (2.3) | D | D | Enunciado, alternativas e gabarito preservados. | Amazon Cognito, Grupos de usuários, Identidade de aplicações | [Visão geral do Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html), [Grupos de usuários do Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools.html) |
| 45 | `clf-c02-easy-04-v1/45` | AWS Cloud Architecture & Design | 1 (1.2) | AE | AE | Contextualiza as práticas em um requisito de disponibilidade e diferencia uma instância única de uma arquitetura monolítica, que também pode ter redundância. | Isolamento de falhas, Redundância, Zonas de disponibilidade | [Pilar de Confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html), [Isolamento de falhas com várias zonas](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10-bp01.html) |
| 46 | `clf-c02-easy-04-v1/46` | AWS Security, Identity, & Compliance | 2 (2.3) | A | A | Usa o nome atual da aba de último acesso e distingue o histórico por identidade da análise em escala oferecida pelo IAM Access Analyzer. | Último acesso, Privilégio mínimo, IAM Access Analyzer | [Informações de último acesso no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_last-accessed.html), [Dados da aba de último acesso](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_last-accessed-view-data.html), [Achados do IAM Access Analyzer](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-findings.html) |
| 47 | `clf-c02-easy-04-v1/47` | AWS Cost Management | 4 (4.2) | D | D | Especifica um limite de orçamento de custos e atualiza o nome dos relatórios de uso e custos. | Orçamento de custos, Alertas de gastos, Previsão de custos | [Controle de despesas com o AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) |
| 48 | `clf-c02-easy-04-v1/48` | AWS Security, Identity, & Compliance | 2 (2.1) | DE | DE | Delimita as alternativas à infraestrutura física da AWS e ao Windows convidado de instâncias EC2 autogerenciadas. | Responsabilidade compartilhada, Sistema operacional convidado, Política de senhas | [Política de senhas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_passwords_account-policy.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) |
| 49 | `clf-c02-easy-04-v1/49` | AWS Security, Identity, & Compliance | 2 (2.2) | A | A | Identifica a operação TerminateInstances e diferencia a origem do evento de auditoria do serviço que pode usá-lo em uma investigação. | Eventos de gerenciamento, Identidade da chamada, Auditabilidade | [Registro de chamadas de API do EC2 com o CloudTrail](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitor-with-cloudtrail.html), [Operação de API TerminateInstances](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_TerminateInstances.html), [Identidade associada aos eventos do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html) |
| 50 | `clf-c02-easy-04-v1/50` | AWS Security, Identity, & Compliance | 2 (2.2) | C | C | Delimita a interrupção à operação StopInstances e distingue a identidade registrada de uma pessoa específica. | StopInstances, Evento de gerenciamento, Identidade do solicitante | [Registro de chamadas de API do EC2 com o CloudTrail](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitor-with-cloudtrail.html), [Operação de API StopInstances](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_StopInstances.html), [Identidade associada aos eventos do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html) |
| 51 | `clf-c02-easy-04-v1/51` | AWS Database | 3 (3.4) | D | D | Preserva a exigência de manter um mecanismo compatível e ressalta que a migração exige conferir versões e recursos usados pela aplicação. | Microsoft SQL Server, Amazon RDS, Migração homogênea | [Amazon RDS para Microsoft SQL Server](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_SQLServer.html), [Recursos gerenciados do Amazon RDS](https://aws.amazon.com/rds/features/), [Migração de SQL Server para Amazon RDS](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/migrate-an-on-premises-microsoft-sql-server-database-to-amazon-rds-for-sql-server.html) |
| 52 | `clf-c02-easy-04-v1/52` | AWS Shared Responsibility Model | 2 (2.1) | CD | CD | Delimita a comparação ao EC2 autogerenciado e ao RDS padrão, distinguindo o sistema operacional convidado da camada gerenciada pela AWS. | Segurança da infraestrutura, Sistema operacional convidado, Serviço de banco gerenciado | [Guia do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html), [Manutenção do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 53 | `clf-c02-easy-04-v1/53` | AWS Cloud Benefits | 1 (1.1) | AE | AE | Delimita a pergunta aos encargos da AWS como provedora de infraestrutura para aplicações gerenciadas pelo cliente. | Operação do provedor, Capacidade física | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 54 | `clf-c02-easy-04-v1/54` | AWS Cost Management | 4 (4.2) | B | B | Identifica a origem das recomendações pelo risco de desempenho modelado. Reconhece as recomendações e integrações do Trusted Advisor e do Cost Explorer. | Dimensionamento de recursos, Histórico de utilização, Risco de desempenho | [Guia do AWS Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html), [Recomendações de instâncias no Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/view-ec2-recommendations.html) |
| 55 | `clf-c02-easy-04-v1/55` | AWS Cloud Benefits | 4 (4.3) | C | C | Delimita as tarefas à oferta contratada do AWS Managed Services e sinaliza que o serviço está fora do escopo do CLF-C02. | Operação gerenciada, Escopo operacional | [Guia do AWS Managed Services](https://docs.aws.amazon.com/managedservices/latest/userguide/what-is-ams.html), [Escopo operacional do AWS Managed Services](https://docs.aws.amazon.com/managedservices/latest/userguide/ams-do-not-do.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 56 | `clf-c02-easy-04-v1/56` | AWS Management & Governance | 2 (2.2) | A | A | Identifica os grupos do CloudWatch Logs como origem das consultas e explicita a detecção de anomalias em métricas. | Consulta de logs, Grupos de logs | [Análise de logs com CloudWatch Logs Insights](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/AnalyzingLogData.html) |
| 57 | `clf-c02-easy-04-v1/57` | AWS Management & Governance | 3 (3.1) | D | D | Especifica o assistente por carga, registra a disponibilidade do App Runner e sinaliza o Launch Wizard como prática complementar. | Implantação guiada, Aplicações pré-configuradas | [AWS Launch Wizard para SQL Server](https://docs.aws.amazon.com/launchwizard/latest/userguide/launch-wizard-sql.html), [AWS Launch Wizard para SAP](https://docs.aws.amazon.com/launchwizard/latest/userguide/launch-wizard-sap.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 58 | `clf-c02-easy-04-v1/58` | AWS Cost Management | 4 (4.1) | AB | AB | Delimita o custo direto do data center físico. Custos de pessoal e desenvolvimento podem fazer parte de um TCO quando relevantes. | Custo total de propriedade, Instalações locais | [Caso de negócio com o Migration Evaluator](https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-tools/business-case-migration-evaluator.html), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 59 | `clf-c02-easy-04-v1/59` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Delimita o gerenciamento de credenciais de aplicação e distingue parâmetros do CloudFormation de referências ao Secrets Manager. | Gerenciamento de segredos, Rotação de credenciais | [Guia do AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html), [Rotação de segredos](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html) |
| 60 | `clf-c02-easy-04-v1/60` | AWS Networking & Content Delivery | 3 (3.5) | CD | CD | Distingue a sessão do usuário da VPN entre redes. Especifica desktops individuais persistentes e usa os nomes atuais dos serviços. | Desktop persistente, Túneis entre redes | [Guia do AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html), [Desktops do Amazon WorkSpaces Personal](https://docs.aws.amazon.com/workspaces/latest/adminguide/managing-wsp-personal.html) |
| 61 | `clf-c02-easy-04-v1/61` | AWS Cloud Benefits | 1 (1.1) | A | A | Enunciado, alternativas e gabarito preservados. | Elasticidade, Escalabilidade horizontal | [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 62 | `clf-c02-easy-04-v1/62` | AWS Cloud Benefits | 1 (1.1) | D | D | Compara o mesmo tipo de carga nos dois modelos e explicita controles de segurança e recuperação que ainda dependem do cliente. | Serviços gerenciados, Redução do trabalho operacional | [Guia do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 63 | `clf-c02-easy-04-v1/63` | AWS Cost Management | 4 (4.1) | CD | CD | Trata da propriedade e da operação dos servidores físicos, sem excluir do TCO custos de software e administração que variem por cenário. | Custo total de propriedade, Compra de hardware, Operação de instalações | [Caso de negócio com o Migration Evaluator](https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-tools/business-case-migration-evaluator.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Perguntas frequentes sobre o Migration Evaluator](https://aws.amazon.com/migration-evaluator/faqs/), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 64 | `clf-c02-easy-04-v1/64` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Distingue o próprio enlace da camada de VPN. O tráfego da VPN privada pode usar um Direct Connect como caminho subjacente. | Link dedicado, Rede híbrida | [Guia do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html) |
| 65 | `clf-c02-easy-04-v1/65` | AWS Cost Management | 4 (4.1) | B | B | Define demanda estável e compromisso compatível, sem tratar a opção comercial como garantia de disponibilidade. | Desconto por prazo, Instâncias reservadas | [Instâncias reservadas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

As part of its cloud architecture, a company wants its workloads to be resilient, perform correctly, consistently, and recover from errors in a timely manner. Which pillar of the AWS Well-Architected Framework are these requirements related to?

**Enunciado revisado**

A company wants its workloads to perform their intended functions consistently and recover promptly from failures. Which pillar of the AWS Well-Architected Framework addresses these requirements?

### Questão 2

**Enunciado recebido**

An organization is migrating to AWS Cloud. During the migration, the company needs consulting and guidance on its applications. Upon completion of the migration, the company requires a response within 30 minutes in the event of a business-critical system failure. Which AWS Support plans meet these requirements? (Select TWO.)

**Enunciado revisado**

A company choosing a current commercial AWS Support plan wants a designated Technical Account Manager to coordinate architectural guidance during migration. It also requires an initial human response target of 30 minutes or less for eligible business-critical outages. Which plans meet both requirements? (Select TWO.)

**Alternativa A recebida**

AWS Business Support

**Alternativa A revisada**

AWS Business Support+

**Alternativa B recebida**

AWS Enterprise On-Ramp Support

**Alternativa B revisada**

AWS Unified Operations

### Questão 3

**Enunciado recebido**

Which of the following can be assigned to an IAM user? (Select TWO.)

**Enunciado revisado**

Which two credentials can an administrator assign to an IAM user for direct password sign-in to the AWS Management Console and for signing programmatic calls to AWS APIs?

**Alternativa C recebida**

A key pair

**Alternativa C revisada**

An EC2 SSH key pair

**Alternativa E recebida**

An SSL/TLS certificate

**Alternativa E revisada**

An SSL/TLS server certificate

### Questão 4

**Enunciado recebido**

When a company moves an on-premises, internet-facing website to the AWS Cloud, what benefits does it obtain? (Select TWO.)

**Enunciado revisado**

When a company moves an internet-facing website to AWS and configures it to scale with demand, which two cloud benefits can the company use?

**Alternativa C recebida**

Data that is stored in the AWS Cloud is automatically encrypted.

**Alternativa C revisada**

Moving the site automatically encrypts all stored data in every AWS service.

### Questão 5

**Enunciado recebido**

Which AWS service monitors AWS accounts continuously for malicious activity and unauthorized behavior?

**Enunciado revisado**

Which AWS service continuously monitors AWS accounts for malicious activity and unauthorized behavior?

### Questão 6

**Enunciado recebido**

Which AWS service should be used to create a billing alarm?

**Enunciado revisado**

After enabling billing alerts, a company wants an alarm when its current EstimatedCharges metric crosses a fixed threshold. Which service creates this alarm?

**Alternativa B recebida**

Amazon QuickSight

**Alternativa B revisada**

AWS Quick Sight

### Questão 7

**Enunciado recebido**

Which AWS service enables hybrid cloud storage between on-premises and the AWS Cloud?

**Enunciado revisado**

Which AWS service lets an on-premises application access Amazon S3 through a file share with a local cache?

**Alternativa C recebida**

Amazon S3 Cross Region Replication (CRR)

**Alternativa C revisada**

Amazon S3 Cross-Region Replication (CRR)

### Questão 8

**Enunciado recebido**

Which services can be used for asynchronous integration between application components? (Select TWO.)

**Enunciado revisado**

Which two services let an application enqueue work for later processing or start a managed workflow without waiting for the processing to finish?

**Alternativa A recebida**

AWS Route 53

**Alternativa A revisada**

Amazon Route 53

**Alternativa E recebida**

Amazon Step Functions

**Alternativa E revisada**

AWS Step Functions

### Questão 9

**Enunciado recebido**

Which of the following is an architectural best practice recommended by AWS?

**Enunciado revisado**

Which architectural practice does AWS recommend for a workload that must recover when components fail?

**Alternativa A recebida**

Use manual operational processes

**Alternativa A revisada**

Handle every failure through manual intervention.

**Alternativa B recebida**

Think servers, not services

**Alternativa B revisada**

Size components for normal traffic only.

**Alternativa C recebida**

Design for success

**Alternativa C revisada**

Test only the expected successful path.

**Alternativa D recebida**

Design for failure

**Alternativa D revisada**

Design for failure.

### Questão 11

**Enunciado recebido**

What fully managed AWS service allows users to bring their own machine learning algorithms?

**Enunciado revisado**

Which managed AWS service supports training and deploying a machine learning model using the team's own algorithm packaged in a compatible container?

**Alternativa B recebida**

Amazon SageMaker

**Alternativa B revisada**

Amazon SageMaker AI

### Questão 12

**Enunciado recebido**

Which AWS service helps you continuously audit your AWS usage to simplify how you assess risk and compliance with regulations and industry standards?

**Enunciado revisado**

An AWS customer already has a service enabled in the account and Region concerned. Which enabled service can collect evidence against audit framework controls and organize it into assessments?

### Questão 13

**Enunciado recebido**

A company wants to push VPC flow logs to Amazon S3. What action is the company responsible for under the Shared Responsibility Model?

**Enunciado revisado**

A company sends VPC Flow Logs to its Amazon S3 bucket and wants to meet its own policy for encryption at rest. Which task is the company's responsibility under the AWS Shared Responsibility Model?

**Alternativa D recebida**

Managing the data in transit.

**Alternativa D revisada**

Operating the physical network used by the AWS log delivery service.

### Questão 14

**Enunciado recebido**

Which service can be used to manage configuration versions?

**Enunciado revisado**

Which AWS service can record the configuration history of supported AWS resources and show how their configurations changed over time?

### Questão 15

**Enunciado recebido**

Which AWS services are delivered globally rather than regionally? (Select TWO.)

**Enunciado revisado**

Which two AWS services deliver their core public DNS or content delivery capabilities through a global network, rather than through resources that a customer provisions in a specific AWS Region?

### Questão 16

**Enunciado recebido**

Which team is available to support AWS customers on an Enterprise support plan with account issues?

**Enunciado revisado**

Under AWS Enterprise Support, which support offering specializes in account and billing questions?

**Alternativa A recebida**

AWS Technical Support

**Alternativa A revisada**

AWS technical support engineers

**Alternativa B recebida**

AWS Concierge

**Alternativa B revisada**

AWS billing concierge

**Alternativa D recebida**

AWS Billing and Accounts

**Alternativa D revisada**

AWS Trust & Safety

### Questão 17

**Enunciado recebido**

Which statement is correct in relation to the AWS Shared Responsibility Model?

**Enunciado revisado**

Which statement correctly describes the AWS Shared Responsibility Model for AWS Cloud services?

**Alternativa A recebida**

Customers are responsible for patching storage systems

**Alternativa A revisada**

Customers patch the storage infrastructure that runs Amazon S3.

**Alternativa B recebida**

Customers are responsible for security of the cloud

**Alternativa B revisada**

Customers maintain physical access controls at AWS data centers.

**Alternativa C recebida**

AWS are responsible for encrypting customer data

**Alternativa C revisada**

AWS always selects encryption settings and keys for customer data.

**Alternativa D recebida**

AWS are responsible for the security of regions and availability zones

**Alternativa D revisada**

AWS protects the physical infrastructure in its Regions and Availability Zones.

### Questão 18

**Enunciado recebido**

A user has an AWS account with a Business-level AWS Support plan and needs assistance with handling a production service disruption.  Which action should the user take?

**Enunciado revisado**

A company with AWS Business Support+ has lost an important production function. The impact is significant, but its business-critical functions are still available. Which action matches this severity?

### Questão 19

**Enunciado recebido**

What AWS service offers managed DDoS protection?

**Enunciado revisado**

Which AWS service directly provides managed detection and mitigation of distributed denial-of-service (DDoS) events for supported applications?

### Questão 20

**Enunciado recebido**

Which service can be used to improve performance for users around the world?

**Enunciado revisado**

A company hosts website assets in an Amazon S3 bucket. Which AWS service can deliver the assets to viewers worldwide and cache them at edge locations?

**Alternativa C recebida**

AWS LightSail

**Alternativa C revisada**

Amazon Lightsail

**Alternativa D recebida**

Amazon Connect

**Alternativa D revisada**

Amazon Connect Customer

### Questão 22

**Enunciado recebido**

How can I deploy AWS Cloud infrastructure to multiple AWS Regions quickly, automatically, and reliably?

**Enunciado revisado**

A company needs to provision the same AWS infrastructure from one declarative template in several AWS Regions. Which capability creates and manages the regional stacks as a single operation?

**Alternativa B recebida**

Use AWS CodeStar to set up a continuous delivery toolchain for automated deployment.

**Alternativa B revisada**

Use an AWS CodePipeline release pipeline to orchestrate deployment stages.

**Alternativa C recebida**

Create and use an AWS CloudFormation template.

**Alternativa C revisada**

Deploy an AWS CloudFormation template using StackSets.

### Questão 23

**Alternativa A recebida**

Reduce interdependencies so a failure in one component does not cascade to other components

**Alternativa A revisada**

Reduce interdependencies and limit how far a component failure can spread

### Questão 24

**Enunciado recebido**

What does an organization need to do to move to another AWS region?

**Enunciado revisado**

A company wants to start deploying an AWS service in another Region within the same AWS partition. The destination Region is already enabled for its account and supports the service. What should the company do?

**Alternativa A recebida**

Just start deploying resources in the additional region

**Alternativa A revisada**

Select the enabled Region and deploy resources using the existing AWS account

### Questão 25

**Enunciado recebido**

Which Amazon EC2 pricing model should be used to comply with per-core software license requirements?

**Enunciado revisado**

A company's eligible software license requires it to count physical CPU cores and sockets on an EC2 host. Which EC2 option gives the company that physical host visibility?

### Questão 26

**Enunciado recebido**

An IT company requires a private, encrypted channel of communication between its on-premises data center and a VPC in the AWS Cloud.  Which AWS service or feature meets this requirement?

**Enunciado revisado**

A company already has a private network path from its data center to a consumer VPC. It needs to consume one provider-hosted TCP service through a private interface endpoint. The application establishes its own TLS session. Which AWS feature provides the connection to the provider's service?

**Alternativa C recebida**

VPC endpoints

**Alternativa C revisada**

A gateway VPC endpoint for Amazon S3 or DynamoDB

### Questão 27

**Enunciado recebido**

What does an organization need to do in Amazon IAM to enable user access to services being launched in new region?

**Enunciado revisado**

An organization starts using a supported service in another enabled AWS Region within the same partition. Existing IAM users already have permission to use that service in the destination Region. What identity provisioning is required?

**Alternativa D recebida**

Nothing, IAM is global

**Alternativa D revisada**

Reuse the existing IAM users because IAM is global within the partition

### Questão 28

**Enunciado recebido**

What are two components of Amazon S3? (Select TWO.)

**Enunciado revisado**

In the Amazon S3 object API, which two terms name the container and the stored data item? (Select TWO.)

### Questão 29

**Enunciado recebido**

Which storage type can be mounted using the NFS protocol to many EC2 instances simultaneously?

**Enunciado revisado**

A company needs a standalone managed NFS file system as its primary file store. Linux EC2 instances in multiple Availability Zones must mount the same file system simultaneously, and storage capacity must increase or decrease as files change. Which AWS service fits?

### Questão 30

**Enunciado recebido**

Which service can be used to assign a policy to a group?

**Enunciado revisado**

Which service can attach a permissions policy to a user group so its members inherit permissions for AWS resources?

**Alternativa A recebida**

AWSn STS

**Alternativa A revisada**

AWS STS

### Questão 31

**Enunciado recebido**

Which service can be added to a database to provide improved performance for some requests?

**Enunciado revisado**

An application repeatedly reads the same data from a database. Which managed AWS service can hold frequently read results in memory so the application can serve repeated requests with fewer database queries?

**Alternativa D recebida**

Amazon RedShift

**Alternativa D revisada**

Amazon Redshift

### Questão 32

**Enunciado recebido**

In which AWS service can a company collect data about the configuration, usage, and behavior of its on-premises data centers to assist in planning a migration to AWS?

**Enunciado revisado**

A company is starting a new migration project to AWS. It needs discovery of its on-premises server inventory, resource utilization, and application dependencies to plan the migration. Which AWS service provides these capabilities for the new project?

**Alternativa D recebida**

AWS Application Discovery Service

**Alternativa D revisada**

AWS Transform

### Questão 33

**Enunciado recebido**

Which AWS service uses machine learning to enable natural language search capabilities in your applications, making it easier to find the precise answer to your questions within a large set of documents?

**Enunciado revisado**

An organization has an existing entitlement to an enterprise search service and wants to query documents from its permission-controlled SharePoint repository in natural language. Which service combines a built-in SharePoint data source connector with a Retrieve operation that returns relevant passages?

**Alternativa B recebida**

Amazon ElasticSearch

**Alternativa B revisada**

Amazon OpenSearch Service

### Questão 35

**Enunciado recebido**

Which statement is true in relation to data stored within an AWS Region?

**Enunciado revisado**

A company stores objects in a general purpose Amazon S3 bucket. Which statement describes where S3 keeps those objects relative to the bucket’s selected AWS Region?

**Alternativa C recebida**

Data is not replicated outside of a region unless you configure it

**Alternativa C revisada**

Objects remain in the bucket’s Region unless explicitly transferred or replicated to another Region

### Questão 36

**Enunciado recebido**

The AWS acceptable use policy for penetration testing allows?

**Enunciado revisado**

A company is documenting the authorization rules for security assessments of its own AWS resources. Which statement reflects the AWS customer security testing policy?

**Alternativa A recebida**

AWS to perform penetration testing against customer resources without notification

**Alternativa A revisada**

Customer assessments automatically extend to the underlying AWS infrastructure

**Alternativa B recebida**

Customers to carry out security assessments or penetration tests against their AWS infrastructure without prior approval for selected services

**Alternativa B revisada**

Customers may assess eligible resources they own without prior AWS approval when the assessment stays within the policy

**Alternativa C recebida**

Authorized security assessors to perform penetration tests against any AWS customer without authorization

**Alternativa C revisada**

An assessor’s professional authorization covers resources owned by any AWS customer

**Alternativa D recebida**

Customers to carry out security assessments or penetration tests against their AWS infrastructure after obtaining authorization from AWS

**Alternativa D revisada**

Every customer security assessment requires prior AWS approval

### Questão 38

**Enunciado recebido**

An organization has multiple AWS accounts and uses a mixture of on-demand and reserved instances. One account has a considerable amount of unused reserved instances. How can the organization reduce their costs? (Select TWO.)

**Enunciado revisado**

A company has separate AWS accounts. One account has unused EC2 Reserved Instance discounts, and another runs matching On-Demand usage. Which two actions allow the company to apply the existing discounts across these accounts? (Select TWO.)

**Alternativa B recebida**

Use Spot instances instead

**Alternativa B revisada**

Move the eligible usage to Spot to consume those discounts

**Alternativa D recebida**

Setup consolidated billing between the accounts

**Alternativa D revisada**

Enable eligible Reserved Instance discount sharing for the purchasing and receiving accounts

**Alternativa E recebida**

Create an AWS Organization configuration linking the accounts

**Alternativa E revisada**

Place the accounts in the same AWS organization for consolidated billing

### Questão 39

**Enunciado recebido**

How can consolidated billing within AWS Organizations help lower overall monthly expenses?

**Enunciado revisado**

Which mechanism of consolidated billing in AWS Organizations can lower charges for services with eligible volume-based pricing tiers?

**Alternativa A recebida**

By automating the creation of new accounts through APls

**Alternativa A revisada**

By automating the creation of new accounts through APIs

### Questão 40

**Enunciado recebido**

It is necessary for a company to have access to scalable, highly reliable, and fully managed file storage that runs on the Server Message Block (SMB) protocol. Which AWS service will meet these requirements?

**Enunciado revisado**

A company needs fully managed Windows file storage that exposes SMB shares and supports Active Directory integration and Windows file permissions. Which AWS service meets these requirements?

### Questão 41

**Alternativa A recebida**

Amazon Connect

**Alternativa A revisada**

Amazon Connect Customer

**Alternativa C recebida**

AWS QuickSight

**Alternativa C revisada**

AWS Quick Sight

**Alternativa D recebida**

Amazon LightSail

**Alternativa D revisada**

Amazon Lightsail

### Questão 43

**Enunciado recebido**

AWS Business Support customers have access to which of the following?

**Enunciado revisado**

A company subscribes to AWS Business Support+. Which capability is available through this plan for integrating service and resource health events with its own tools?

**Alternativa A recebida**

AWS DDoS Response Team (DRT)

**Alternativa A revisada**

Shield Response Team (SRT)

**Alternativa C recebida**

AWS Support concierge

**Alternativa C revisada**

AWS Support Concierge

**Alternativa D recebida**

AWS technical account manager (TAM)

**Alternativa D revisada**

Designated Technical Account Manager (TAM)

### Questão 45

**Enunciado recebido**

Which of the following are architectural best practices for the AWS Cloud? (Select TWO.)

**Enunciado revisado**

A company needs a production workload to remain available if a component fails or an Availability Zone becomes unavailable. Which design practices support this goal? (Select TWO.)

**Alternativa B recebida**

Close coupling

**Alternativa B revisada**

Make components tightly coupled

**Alternativa C recebida**

Create monolithic architectures

**Alternativa C revisada**

Rely on a single instance for the entire application

### Questão 46

**Enunciado recebido**

Which feature of AWS IAM enables you to identify unnecessary permissions that have been assigned to users?

**Enunciado revisado**

An administrator is reviewing one IAM user. Which IAM console feature shows the most recent attempted access for each permitted service, helping the administrator review unused permissions?

**Alternativa A recebida**

Access Advisor

**Alternativa A revisada**

Last Accessed information in IAM

**Alternativa B recebida**

Permissions Advisor

**Alternativa B revisada**

IAM Policy Simulator

**Alternativa C recebida**

Group Advisor

**Alternativa C revisada**

IAM credential report

**Alternativa D recebida**

Role Advisor

**Alternativa D revisada**

IAM account password policy

### Questão 47

**Enunciado recebido**

Which tool can be used to create alerts when the actual or forecasted cost of AWS services exceed a certain threshold?

**Enunciado revisado**

Which AWS tool can notify a company when its actual spending or forecast spending crosses a threshold defined in a cost budget?

**Alternativa A recebida**

AWS Cost and Usage report

**Alternativa A revisada**

AWS Cost and Usage Reports

### Questão 48

**Enunciado recebido**

Which of the following security related activities are AWS customers responsible for? (Select TWO.)

**Enunciado revisado**

A company uses IAM users and manages Windows Server on Amazon EC2. Which two security activities belong to the customer in the shared responsibility model? (Select TWO.)

**Alternativa A recebida**

Installing patches on network devices

**Alternativa A revisada**

Installing patches on AWS data center network devices

**Alternativa B recebida**

Secure disposal of faulty disk drives

**Alternativa B revisada**

Secure disposal of faulty disk drives in AWS facilities

**Alternativa C recebida**

Implementing data center access controls

**Alternativa C revisada**

Implementing physical access controls in AWS data centers

**Alternativa E recebida**

Installing patches on Windows operating systems

**Alternativa E revisada**

Patching the Windows guest operating system on self-managed EC2 instances

### Questão 49

**Enunciado recebido**

A system administrator discovers that several Amazon EC2 instances have been terminated. It is the responsibility of the system administrator to identify the user or AWS API call that terminated these instances. Which AWS service should the system administrator use to meet this requirement?

**Enunciado revisado**

Several Amazon EC2 instances were terminated through the AWS API. Which service records a TerminateInstances management event and identifies the caller for the administrator?

### Questão 50

**Enunciado recebido**

When an Amazon EC2 instance is stopped, which of the following AWS services can be used to identify the user who stopped it?

**Enunciado revisado**

An Amazon EC2 instance was stopped through the AWS API. Which AWS service records the StopInstances event and the identity that made the API call?

### Questão 51

**Enunciado recebido**

An organization is migrating its application from on-premises SQL Server to AWS. As part of the migration, the company wants to reduce operational overhead, but lacks the resources to refactor the application. Which database service would MOST effectively support these requirements?

**Enunciado revisado**

A company wants to move an on-premises Microsoft SQL Server database to AWS, keep a compatible database engine, and reduce database host maintenance. Which service best meets these requirements?

### Questão 52

**Enunciado recebido**

Which actions are the responsibility of AWS, according to the AWS shared responsibility model? (Select TWO.)

**Enunciado revisado**

A company runs a self-managed workload on Amazon EC2 and a database on standard Amazon RDS. Under the AWS Shared Responsibility Model, which tasks are AWS responsibilities? (Select TWO.)

**Alternativa B recebida**

Patching the operating system on Amazon EC2 instances

**Alternativa B revisada**

Patching the guest operating system on the company's Amazon EC2 instances

**Alternativa C recebida**

Patching the operating system on Amazon RDS instances

**Alternativa C revisada**

Patching the operating system on standard Amazon RDS instances

### Questão 53

**Enunciado recebido**

Which of the following are advantages of the AWS Cloud? (Select TWO.)

**Enunciado revisado**

When a company runs its own applications in the AWS Cloud, which responsibilities does AWS take on as the infrastructure provider? (Select TWO.)

### Questão 54

**Enunciado recebido**

Which AWS service uses machine learning to analyze historical usage patterns and identify the optimal AWS resources for reducing costs and improving performance for your workloads?

**Enunciado revisado**

Which AWS service analyzes historical resource utilization to produce rightsizing recommendations with modeled performance risk for alternative Amazon EC2 instance types?

### Questão 55

**Enunciado recebido**

A company is considering migrating from on-premises to the AWS Cloud. In order to handle the workload efficiently, the IT team needs to offload this heavy lifting as much as possible. What should the IT team do to accomplish this goal?

**Enunciado revisado**

A company moving to AWS wants a managed operations offering that can take on agreed day-to-day infrastructure tasks, such as monitoring, incident response, and patching in supported environments. Which option meets this goal?

**Alternativa C recebida**

Use AWS Managed Services to provision, run, and support the company infrastructure.

**Alternativa C revisada**

Use AWS Managed Services to operate supported infrastructure within the agreed scope.

### Questão 56

**Enunciado recebido**

There is a need to perform queries and to search and analyze logs interactively within an organization. Which AWS service or feature will meet this requirement?

**Enunciado revisado**

An organization needs to run interactive queries over log groups in Amazon CloudWatch Logs. Which AWS feature meets this requirement?

**Alternativa C recebida**

Amazon CloudWatch anomaly detection.

**Alternativa C revisada**

Amazon CloudWatch metric anomaly detection.

**Alternativa D recebida**

Amazon EventBridge (Amazon CloudWatch Events).

**Alternativa D revisada**

Amazon EventBridge.

### Questão 57

**Enunciado recebido**

Which AWS service guides you through the sizing, configuration, and deployment of applications on AWS, and supports applications like SQL Server always-on and SAP on AWS?

**Enunciado revisado**

Which AWS service provides a workload-specific wizard to size, configure, and deploy supported third-party applications such as SQL Server Always On and SAP workloads on AWS?

### Questão 58

**Enunciado recebido**

Which of the following need to be included in a total cost of ownership (TCO) analysis? (Select TWO.)

**Enunciado revisado**

In an on-premises total cost of ownership (TCO) baseline, which two expenses should be counted as costs of running the physical data center? (Select TWO.)

### Questão 59

**Enunciado recebido**

When storing passwords on AWS, what is the MOST secure method?

**Enunciado revisado**

An application uses database passwords that must be encrypted, retrieved through controlled access, and rotated. Which AWS service is purpose-built for managing these credentials?

### Questão 60

**Enunciado recebido**

Remote employees need access to managed Windows virtual desktops and applications over secure networks. Which AWS services can the company use to meet these requirements? (Select TWO.)

**Enunciado revisado**

Remote employees need assigned, persistent, managed Windows desktops. Those desktops must also reach an on-premises file server over an encrypted network-to-network link between the VPC and the company network. Which two services meet these requirements? (Select TWO.)

**Alternativa B recebida**

Amazon Connect

**Alternativa B revisada**

Amazon Connect Customer

**Alternativa D recebida**

Amazon Workspaces

**Alternativa D revisada**

Amazon WorkSpaces Personal

**Alternativa E recebida**

Amazon AppStream 2.0

**Alternativa E revisada**

Amazon WorkSpaces Applications

### Questão 62

**Enunciado recebido**

What is the benefit of using fully managed services compared to deploying 3rd party software on EC2?

**Enunciado revisado**

What is a general benefit of using a fully managed AWS database service instead of installing and operating the database yourself on Amazon EC2?

**Alternativa A recebida**

You have greater control and flexibility

**Alternativa A revisada**

You always get root access to customize the database host.

**Alternativa B recebida**

Improved security

**Alternativa B revisada**

AWS takes over all application security responsibilities.

**Alternativa C recebida**

You don’t need to back-up your data

**Alternativa C revisada**

Backup planning is no longer necessary.

### Questão 63

**Enunciado recebido**

When performing a total cost of ownership (TCO) analysis between on-premises and the AWS Cloud, which factors are only relevant to on-premises deployments? (Select TWO.)

**Enunciado revisado**

A TCO comparison covers a company's own data center and an equivalent deployment on regional AWS infrastructure. Which costs relate directly to owning and operating the company's physical infrastructure? (Select TWO.)

**Alternativa D recebida**

Hardware procurement teams

**Alternativa D revisada**

Teams dedicated to procuring physical server hardware

### Questão 64

**Enunciado recebido**

An organization has an on-premises cloud and accesses their AWS Cloud over the Internet. How can they create a private hybrid cloud connection that avoids the internet?

**Enunciado revisado**

A company currently uses the public internet to reach AWS from its on-premises network. Which service supplies a dedicated network link to AWS that avoids the public internet?

**Alternativa A recebida**

AWS VPC Endpoint

**Alternativa A revisada**

VPC endpoint

**Alternativa C recebida**

AWS Managed VPN

**Alternativa C revisada**

AWS Site-to-Site VPN over the public internet

### Questão 65

**Enunciado recebido**

A company needs significant cost savings for their non-interruptible workloads on AWS. Which EC2 instance pricing model should the company select?

**Enunciado revisado**

A company has stable Amazon EC2 usage for the next year. The workload cannot tolerate Spot interruptions, and the company wants a term discount on its matching usage. Which purchasing option fits these requirements among the choices provided?

**Alternativa A recebida**

Dedicated Hosts

**Alternativa A revisada**

Dedicated Hosts at On-Demand rates

## Diagramas didáticos

**Questão 7. Compartilhamento local apoiado pelo armazenamento da AWS.**

```mermaid
flowchart LR
  App["Aplicação na rede local"] --> Share["Compartilhamento de arquivos"]
  Share --> Gateway["S3 File Gateway e cache local"]
  Gateway --> Bucket["Bucket do Amazon S3"]
```

**Questão 22. Implantação do mesmo modelo em várias Regiões.**

```mermaid
flowchart LR
  Template["Modelo do CloudFormation"] --> Set["Conjunto de pilhas"]
  Set --> Region1["Pilha na Região A"]
  Set --> Region2["Pilha na Região B"]
```

**Questão 26. Consumo privado de um serviço a partir de uma rede local.**

```mermaid
flowchart LR
  Client["Cliente na rede local"] --> Connection["Conectividade privada existente"]
  Connection --> Endpoint["Endpoint de interface na VPC consumidora"]
  Endpoint --> Service["Serviço do provedor via AWS PrivateLink"]
```

**Questão 49. Auditoria do encerramento de instâncias EC2.**

```mermaid
flowchart LR
  Principal["Identidade que executa a ação"] --> API["Solicitação TerminateInstances"]
  API --> EC2["Amazon EC2"]
  API --> Trail["Evento de gerenciamento no AWS CloudTrail"]
```

**Questão 60. Sessão do desktop e acesso a arquivos locais.**

```mermaid
flowchart LR
  User["Usuário remoto"] --> Desktop["Desktop no WorkSpaces Personal"]
  Desktop --> Tunnel["VPN Site-to-Site entre a VPC e a rede local"]
  Tunnel --> Files["Servidor de arquivos local"]
```
