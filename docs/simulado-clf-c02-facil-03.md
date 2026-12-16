# CLF-C02 · Fácil · Simulado 3

O banco `clf-c02-easy-03-v1` reúne 65 questões do terceiro simulado Fácil. Cada ID local corresponde ao número da questão. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 268 alternativas em português e inglês, com uma explicação geral e destaques nos dois idiomas por questão. As 268 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. As questões 45 e 51 servem como prática complementar, pois o guia lista AWS AppConfig e Amazon MemoryDB para Redis OSS fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 10 |
| 2 | Segurança e conformidade | 20 |
| 3 | Tecnologia e serviços | 24 |
| 4 | Cobrança, preços e suporte | 11 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-03-v1/1` | AWS Shared Responsibility Model | 2 (2.1) | D | D | Explicita o uso de licenças próprias em instâncias do EC2 autogerenciadas e distingue o custo operacional direto dos valores cobrados pelo serviço da AWS. | Responsabilidade compartilhada, Licenças próprias | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Guia do AWS License Manager](https://docs.aws.amazon.com/license-manager/latest/userguide/license-manager.html) |
| 2 | `clf-c02-easy-03-v1/2` | AWS Networking & Content Delivery | 3 (3.5) | D | D | Enunciado, alternativas e gabarito preservados. | Fluxos IP, Interfaces de rede | [Logs de fluxo da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html) |
| 3 | `clf-c02-easy-03-v1/3` | AWS Cost Management | 4 (4.1) | DE | DE | Delimita a pergunta a nós reservados ou capacidade de processamento reservada em configurações compatíveis. Distingue essas opções dos compromissos de gasto dos Savings Plans. | Nós reservados, Capacidade de leitura e gravação | [Nós reservados do Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/purchase-reserved-node-instance.html), [Capacidade reservada do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/reserved-capacity.html), [Tipos de Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html) |
| 4 | `clf-c02-easy-03-v1/4` | AWS Management & Governance | 3 (3.8) | A | A | Distingue o encaminhamento do evento da execução do fluxo e atualiza os nomes das alternativas. | Mudança de estado do EC2, Regra e destino | [Eventos de mudança de estado do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instance-state-changes.html), [Destinos do EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-targets.html) |
| 5 | `clf-c02-easy-03-v1/5` | AWS Cost Management | 4 (4.1) | AE | AE | Especifica Amazon EC2 e a condição de escopo zonal para a reserva de capacidade. Distingue o desconto para uso compatível das opções de locação e de cancelamento. | Desconto sobre uso, Reserva zonal | [Escopo regional ou zonal da reserva](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-scope.html), [Instâncias reservadas do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) |
| 6 | `clf-c02-easy-03-v1/6` | AWS Cost Management | 4 (4.1) | B | B | Define a reserva de capacidade e o aproveitamento de um compromisso já contratado como requisitos. Explica que um compromisso por hora pode custar mais para uso esporádico e que reservar capacidade não garante continuidade da aplicação. | Reserva de capacidade, Compromisso por hora | [Reservas de capacidade do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html), [Preços e faturamento de reservas de capacidade](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/capacity-reservations-pricing-billing.html) |
| 7 | `clf-c02-easy-03-v1/7` | AWS Security, Identity, & Compliance | 2 (2.3) | D | D | Especifica autenticação de clientes externos no aplicativo próprio. Atualiza o nome IAM Identity Center e reconhece que ele também oferece suporte a SAML para acesso da força de trabalho. | Identidade para clientes, Federação SAML | [Provedores SAML em grupos de usuários do Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-saml-idp.html) |
| 8 | `clf-c02-easy-03-v1/8` | AWS Shared Responsibility Model | 2 (2.1) | AE | AE | Delimita a infraestrutura operada pela AWS e o tráfego entre zonas. Distingue a criptografia automática do S3 da escolha de uma chave gerenciada pelo cliente. | Segurança da nuvem, Controles do cliente | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) |
| 9 | `clf-c02-easy-03-v1/9` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Especifica que a entidade é uma identidade assumida pelo serviço para obter credenciais temporárias. Políticas também podem conceder acesso direto a um principal de serviço em recursos compatíveis. | Funções para serviços, Credenciais temporárias | [Funções do IAM para serviços da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-service.html), [Credenciais temporárias do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html) |
| 10 | `clf-c02-easy-03-v1/10` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Enunciado, alternativas e gabarito preservados. | Rede de distribuição de conteúdo, Localizações de borda | [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html) |
| 11 | `clf-c02-easy-03-v1/11` | AWS Security, Identity, & Compliance | 2 (2.3) | A | A | Especifica a análise de políticas e o limite de confiança. A alternativa B usa o nome atual do serviço. | Análise de acesso externo, Zona de confiança | [Guia do IAM Access Analyzer](https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html) |
| 12 | `clf-c02-easy-03-v1/12` | AWS Cloud Architecture & Design | 1 (1.2) | A | A | Usa a formulação atual de automação segura e especifica procedimentos operacionais, pois práticas de infraestrutura como código também apoiam outros pilares. | Operações como código, Automação segura | [Princípios de excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html) |
| 13 | `clf-c02-easy-03-v1/13` | AWS Management & Governance | 3 (3.8) | B | B | Pede especificamente uma fila para consumo assíncrono. O SNS também permite desacoplamento por publicação e assinatura. | Fila gerenciada, Desacoplamento assíncrono | [Guia do Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html) |
| 14 | `clf-c02-easy-03-v1/14` | AWS Management & Governance | 3 (3.1) | A | A | A pergunta usa métricas de recursos compatíveis para orientar decisões de capacidade e custo. Evita prometer cobertura de todos os recursos e redução automática de custos. | Métricas operacionais, Dimensionamento | [Guia do Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html) |
| 15 | `clf-c02-easy-03-v1/15` | AWS Cloud Architecture & Design | 1 (1.1) | A | A | Define o benefício pela variação de capacidade nos dois sentidos conforme a demanda. O dimensionamento vertical é uma forma de alterar a capacidade de um recurso individual. | Elasticidade, Capacidade sob demanda | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 16 | `clf-c02-easy-03-v1/16` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Especifica roteamento centralizado entre redes. O PrivateLink pode atender serviços entre Regiões, mas seu escopo difere do roteamento entre redes associadas. Atualiza o nome da alternativa D. | Roteamento centralizado, Peering entre Regiões | [Guia do AWS Transit Gateway](https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html), [Peering entre gateways de trânsito](https://docs.aws.amazon.com/vpc/latest/tgw/tgw-peering.html), [Direct Connect com gateways de trânsito](https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-transit-gateways.html) |
| 17 | `clf-c02-easy-03-v1/17` | AWS Security, Identity, & Compliance | 2 (2.2) | D | D | Enunciado, alternativas e gabarito preservados. | Relatórios de conformidade, Evidências de auditoria | [Guia do AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 18 | `clf-c02-easy-03-v1/18` | AWS Machine Learning | 3 (3.7) | A | A | O enunciado pede uma capacidade de análise específica. A explicação original citava o Elastic Transcoder, serviço já encerrado. | Detecção de objetos, Rótulos de imagens | [Detecção de rótulos em imagens](https://docs.aws.amazon.com/rekognition/latest/dg/labels-detect-labels-image.html), [Serviços AWS já encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 19 | `clf-c02-easy-03-v1/19` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | A pergunta exige uma permissão aprovada dentro dos limites existentes e identifica a política gerenciada pelo cliente como o recurso para concedê-la. | Política gerenciada pelo cliente, Privilégio mínimo | [Criação de políticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create.html), [Políticas gerenciadas e políticas em linha](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_managed-vs-inline.html), [Práticas recomendadas de IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 20 | `clf-c02-easy-03-v1/20` | AWS Cost Management | 4 (4.1) | A | A | O enunciado especifica o uso de computação Linux sob demanda padrão e separa a duração computacional de cobranças como armazenamento ou licenças. | Cobrança por segundo, Tempo da instância em execução | [Instâncias sob demanda do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-on-demand-instances.html), [Preços sob demanda do Amazon EC2](https://aws.amazon.com/ec2/pricing/on-demand/) |
| 21 | `clf-c02-easy-03-v1/21` | AWS Cost Management | 4 (4.2) | A | A | A pergunta mantém os recursos no escopo atual de faturamento, delimita o uso de tags aos recursos compatíveis e inclui a ativação da chave de alocação de custos. | Tags de alocação de custos, Agrupamento por unidade | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Tags de alocação de custos definidas pelo usuário](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/custom-tags.html), [Filtros do AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html) |
| 22 | `clf-c02-easy-03-v1/22` | AWS Management & Governance | 3 (3.1) | DE | DE | Delimita o tipo de automação à implantação declarativa de pilhas e ao provisionamento nativo de ambientes gerenciados. O Lambda também pode executar tarefas de automação. | Infraestrutura como código, Implantação de aplicações | [O que é AWS CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html), [O que é AWS Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html) |
| 23 | `clf-c02-easy-03-v1/23` | AWS Cloud Architecture & Design | 3 (3.2) | D | D | Especifica que o componente é geográfico, corrige a grafia de Lightsail e usa o Lambda como distrator de computação no lugar da marca de consumo Amazon Alexa. | Regiões da AWS, Infraestrutura global | [Regiões e Zonas de Disponibilidade](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) |
| 24 | `clf-c02-easy-03-v1/24` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | A pergunta identifica o serviço responsável pela operação nativa, pois o CloudFormation já oferece um recurso que provisiona contas ao chamar essa operação. Atualiza o nome de Amazon Connect Customer e expande IAM. | Conta-membro, Automação do AWS Organizations | [Criação de uma conta-membro no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_accounts_create.html) |
| 25 | `clf-c02-easy-03-v1/25` | AWS Storage | 3 (3.6) | D | D | O enunciado especifica que o S3 é o destino de armazenamento, sem atribuir ao serviço a orquestração de backups. O FSx for Lustre aparece apenas como distrator e está fora do escopo oficial. | Armazenamento de objetos, Classes de arquivamento | [O que é Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Classes de armazenamento do Amazon S3](https://aws.amazon.com/s3/storage-classes/), [Serviços fora do escopo do exame CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 26 | `clf-c02-easy-03-v1/26` | AWS Cloud Architecture & Design | 3 (3.1) | B | B | Limita o Cloud9 a clientes que já têm acesso ao serviço. Substitui o CodeStar, já encerrado, pelo CodePipeline. | IDE no navegador, Serviço disponível a clientes existentes | [O que é AWS Cloud9](https://docs.aws.amazon.com/cloud9/latest/user-guide/welcome.html), [Serviços da AWS em manutenção](https://docs.aws.amazon.com/general/latest/gr/maintenance_services.html), [Serviços AWS já encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 27 | `clf-c02-easy-03-v1/27` | AWS Cloud Benefits | 1 (1.1) | A | A | Enunciado, alternativas e gabarito preservados. | Despesas variáveis, Consumo sob demanda | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 28 | `clf-c02-easy-03-v1/28` | AWS Database | 3 (3.4) | A | A | Troca o requisito genérico de banco por cache em memória, menciona os mecanismos atuais e evita transformar a latência em garantia universal. | Cache em memória, Latência de leitura | [O que é Amazon ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html), [Mecanismos do Amazon ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/engine-versions.html), [Escalabilidade do ElastiCache Serverless](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Scaling-serverless.html) |
| 29 | `clf-c02-easy-03-v1/29` | AWS Compute | 4 (4.1) | C | C | A pergunta focaliza custos de superdimensionamento. A resposta associa a escolha de tamanho às métricas disponíveis e aos requisitos de desempenho. | Dimensionamento adequado, Métricas de utilização | [Recomendações de instâncias EC2 no Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/view-ec2-recommendations.html) |
| 30 | `clf-c02-easy-03-v1/30` | AWS Management & Governance | 4 (4.2) | D | D | O enunciado delimita a avaliação ao uso elegível por volume no faturamento consolidado, sem prometer desconto fixo em todos os serviços. | Faturamento consolidado, Faixas de preço por volume | [Faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Descontos por volume no faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html) |
| 31 | `clf-c02-easy-03-v1/31` | AWS Networking & Content Delivery | 3 (3.5) | D | D | O enunciado delimita o objetivo defensivo a uma negação explícita de entrada na sub-rede. Os grupos de segurança usam regras de permissão. | ACL de rede, Negação explícita, Escopo de sub-rede | [Controle de tráfego da sub-rede com ACLs de rede](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) |
| 32 | `clf-c02-easy-03-v1/32` | AWS Analytics | 3 (3.8) | CE | CE | Distingue o armazenamento local do Amplify DataStore da Gen 1 dos recursos GraphQL do AppSync. Reconhece que o API Gateway também oferece comunicação em tempo real via WebSocket. | Armazenamento local offline, API GraphQL, Sincronização de dados | [Arquitetura offline com Amplify DataStore](https://aws.amazon.com/blogs/mobile/aws-appsync-offline-reference-architecture/), [Atualizações em tempo real com assinaturas do AppSync](https://docs.aws.amazon.com/appsync/latest/devguide/aws-appsync-real-time-data.html), [Versionamento e sincronização de dados no AppSync](https://docs.aws.amazon.com/appsync/latest/devguide/conflict-detection-and-sync.html) |
| 33 | `clf-c02-easy-03-v1/33` | AWS Security, Identity, & Compliance | 2 (2.4) | D | D | Descreve detecção e geração de descobertas, com cobertura condicionada às contas e Regiões habilitadas, e distingue a investigação com o Detective. | Detecção de ameaças, Descobertas de segurança, Administração multi-conta | [O que é Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html), [Contas do GuardDuty no AWS Organizations](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_organizations.html) |
| 34 | `clf-c02-easy-03-v1/34` | AWS Security, Identity, & Compliance | 2 (2.3) | A | A | Identifica o tipo de assinatura, explica o token de sessão das credenciais temporárias e especifica que o par de chaves distrator é para acesso SSH. | Assinatura de solicitações, Credenciais temporárias | [Chaves de acesso do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Assinatura de solicitações de API da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html), [Uso de credenciais temporárias](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html) |
| 35 | `clf-c02-easy-03-v1/35` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Enunciado, alternativas e gabarito preservados. | Amazon CloudFront, Amazon S3, Cache em localizações de borda | [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Origens para distribuições do CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html), [Restrição de acesso a uma origem do S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html) |
| 36 | `clf-c02-easy-03-v1/36` | AWS Security, Identity, & Compliance | 2 (2.3) | D | D | Especifica credenciais de longo prazo, pois sessões que assumem funções do IAM também recebem um par de chaves temporárias. | Usuário do IAM, Credenciais de longo prazo, Credenciais temporárias | [Chaves de acesso para usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Práticas recomendadas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 37 | `clf-c02-easy-03-v1/37` | AWS Management & Governance | 2 (2.3) | D | D | Distingue o limite central aplicado a uma unidade organizacional das políticas do IAM que concedem ou restringem acesso. | AWS Organizations, SCP, Limite de permissões | [Políticas de controle de serviço no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) |
| 38 | `clf-c02-easy-03-v1/38` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Explicita o público externo e atualiza o nome do IAM Identity Center. A justificativa reconhece que o IAM também permite federação para acesso a recursos da AWS. | Amazon Cognito, Grupo de usuários, Login com identidade social | [Provedores sociais em grupos de usuários do Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-social-idp.html) |
| 39 | `clf-c02-easy-03-v1/39` | AWS Cost Management | 4 (4.2) | C | C | Especifica a modelagem de uso planejado e separa o painel de visão geral do estimador atualmente disponível no console. | AWS Pricing Calculator, Estimativa de custos, Cenário de uso futuro | [Visão geral da AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html), [AWS Pricing Calculator no console](https://docs.aws.amazon.com/cost-management/latest/userguide/pc-getting-started.html) |
| 40 | `clf-c02-easy-03-v1/40` | AWS Cloud Benefits | 1 (1.1) | B | B | Vincula a capacidade ao aumento e à queda da demanda, sem pressupor recursos ilimitados. | Elasticidade, Demanda, Capacidade provisionada | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Escalabilidade automática da carga de trabalho](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel07-bp01.html) |
| 41 | `clf-c02-easy-03-v1/41` | AWS Management & Governance | 3 (3.1) | B | B | Substitui o AWS OpsWorks, que foi encerrado, e delimita o enunciado aos runbooks do Systems Manager. | AWS Systems Manager, Runbook de automação, Operação de recursos | [Visão geral do AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html), [Automação com AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-automation.html), [Serviços da AWS encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 42 | `clf-c02-easy-03-v1/42` | AWS Compute | 3 (3.3) | D | D | Identifica a reposição de instâncias que falham nas verificações de integridade como mecanismo de resiliência e usa o modelo de execução atual. | Amazon EC2 Auto Scaling, Verificações de integridade, Capacidade desejada | [Verificações de integridade em grupos do Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html), [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 43 | `clf-c02-easy-03-v1/43` | AWS Cost Management | 4 (4.1) | B | B | Delimita a comparação ao uso estável e às opções apresentadas, sem prometer o menor preço em todos os cenários. | Instâncias Reservadas Standard, Compromisso anual, Uso previsível | [Instâncias reservadas do Amazon EC2](https://aws.amazon.com/ec2/pricing/reserved-instances/), [Classes Standard e Convertible para reservas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-types.html) |
| 44 | `clf-c02-easy-03-v1/44` | AWS Networking & Content Delivery | 3 (3.5) | C | C | Distingue a função do gateway dos requisitos adicionais de rotas, endereçamento e regras de acesso do recurso público. | Gateway de internet, Sub-rede pública, VPC | [Gateway de internet para uma VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html), [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) |
| 45 | `clf-c02-easy-03-v1/45` | AWS Cloud Architecture & Design | 3 (3.1) | A | A | Explicita a integração da aplicação e troca o AWS CodeStar, que foi encerrado. O guia CLF-C02 lista AWS AppConfig fora do escopo. | AWS AppConfig, Validação da configuração, Implantação gradual | [Visão geral do AWS AppConfig](https://docs.aws.amazon.com/appconfig/latest/userguide/), [AWS AppConfig Agent](https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-agent.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html), [Serviços da AWS encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 46 | `clf-c02-easy-03-v1/46` | AWS Security, Identity, & Compliance | 2 (2.2) | B | B | Corrige o nome AWS CloudTrail e distingue o histórico de eventos do histórico de configurações. | AWS Config, Inventário de recursos, Histórico de configurações | [Visão geral do AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Gravador de configuração do AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/stop-start-recorder.html) |
| 47 | `clf-c02-easy-03-v1/47` | AWS Database | 3 (3.4) | D | D | Delimita o escopo a instâncias padrão do RDS e evita generalizar o efeito das alterações de escala. | Amazon RDS, Banco de dados gerenciado, Sistema operacional | [Visão geral do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html), [Recursos do Amazon RDS](https://aws.amazon.com/rds/features/) |
| 48 | `clf-c02-easy-03-v1/48` | AWS Networking & Content Delivery | 3 (3.5) | CE | CE | Delimita a associação à distribuição de conteúdo e à proteção na camada de infraestrutura, mantendo as duas funções distintas. | Amazon CloudFront, AWS Shield, Locais de borda | [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Resiliência a DDoS com CloudFront](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/cloudfront.html), [Proteção DDoS com AWS Shield](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html) |
| 49 | `clf-c02-easy-03-v1/49` | AWS Shared Responsibility Model | 2 (2.1) | C | C | Especifica a configuração de grupos de segurança da carga, diferenciando-a dos controles da infraestrutura física. | Responsabilidade compartilhada, Grupo de segurança, Segurança na nuvem | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) |
| 50 | `clf-c02-easy-03-v1/50` | AWS Support | 4 (4.3) | A | A | Apresenta o TAM como benefício do Enterprise Support sem atribuir exclusividade e identifica a meta de acionamento em cinco minutos do Unified Operations. | AWS Enterprise Support, Gerente técnico de contas, AWS Unified Operations | [Benefícios do AWS Enterprise Support](https://docs.aws.amazon.com/awssupport/latest/user/enterprise-support-sign-up.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/), [Benefícios do AWS Unified Operations](https://docs.aws.amazon.com/awssupport/latest/user/unified-operations-benefits.html) |
| 51 | `clf-c02-easy-03-v1/51` | AWS Database | 3 (3.4) | D | D | Especifica o banco primário durável, atualiza os mecanismos e distingue o uso de cache do item 28. O guia CLF-C02 lista o MemoryDB para Redis OSS fora do escopo. | Amazon MemoryDB, Banco primário em memória, Durabilidade | [Visão geral do Amazon MemoryDB](https://docs.aws.amazon.com/memorydb/latest/devguide/), [Recursos de desempenho e durabilidade do MemoryDB](https://docs.aws.amazon.com/memorydb/latest/devguide/servicename-feature-overview.html), [Mecanismos Valkey e Redis OSS no MemoryDB](https://docs.aws.amazon.com/memorydb/latest/devguide/engine-versions.html), [Comparação do Amazon MemoryDB e do ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/related-services-choose-between-memorydb-and-redis.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 52 | `clf-c02-easy-03-v1/52` | AWS Cloud Benefits | 1 (1.1) | D | D | Enunciado, alternativas e gabarito preservados. | Alta disponibilidade, Redundância | [Princípios de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html), [Objetivos de disponibilidade e recuperação](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-availability-and-recovery-objectives.html) |
| 53 | `clf-c02-easy-03-v1/53` | AWS Cloud Architecture & Design | 1 (1.2) | C | C | Explicita a recuperação por verificações de integridade e substituição, com os nomes dos princípios do Well-Architected. | Recuperação automática, Verificações de integridade | [Princípios de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html), [Auto Scaling com Elastic Load Balancing](https://docs.aws.amazon.com/autoscaling/ec2/userguide/autoscaling-load-balancer.html), [Resiliência do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/disaster-recovery-resiliency.html) |
| 54 | `clf-c02-easy-03-v1/54` | AWS Security, Identity, & Compliance | 2 (2.4) | A | A | Enunciado, alternativas e gabarito preservados. | Detecção de ameaças, Achados de segurança | [Guia do Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html) |
| 55 | `clf-c02-easy-03-v1/55` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Distingue a contratação de um enlace dedicado da camada de túneis IPsec e atualiza os nomes dos serviços. | Enlace dedicado, Conectividade híbrida | [Guia do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html) |
| 56 | `clf-c02-easy-03-v1/56` | AWS Cloud Architecture & Design | 3 (3.2) | D | D | Esclarece que a energia redundante é da zona e que a rede de baixa latência interliga zonas da mesma Região. | Isolamento de falhas, Zonas de Disponibilidade | [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) |
| 57 | `clf-c02-easy-03-v1/57` | AWS Management & Governance | 2 (2.4) | C | C | Avalia uma verificação de regras para portas selecionadas e usa o nome oficial Amazon CloudWatch Logs. | Revisão de grupos de segurança, Acesso irrestrito | [Verificação de portas com acesso irrestrito](https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html#security-groups-specific-ports-unrestricted) |
| 58 | `clf-c02-easy-03-v1/58` | AWS Compute | 4 (4.1) | C | C | Atualiza a AMI para Amazon Linux 2023 e explicita computação sob demanda, distinguindo a tarifa apresentada da granularidade de cobrança. | Cobrança por segundo, Instância sob demanda | [Preços do Amazon EC2 sob demanda](https://aws.amazon.com/ec2/pricing/on-demand/), [Guia do Amazon Linux 2023](https://docs.aws.amazon.com/linux/al2023/ug/what-is-amazon-linux.html) |
| 59 | `clf-c02-easy-03-v1/59` | Não informado | 1 (1.1) | AE | AE | O material recebido não traz área temática para esta questão. As alternativas distinguem redução de custos de manutenção no ambiente migrado e implantação regional automática. | Planejamento de capacidade, Infraestrutura física | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 60 | `clf-c02-easy-03-v1/60` | AWS Security, Identity, & Compliance | 2 (2.2) | A | A | A pergunta trata de obter relatórios já publicados e registra que alguns podem exigir a aceitação de termos. | Relatórios de conformidade, Acesso sob demanda | [Guia do AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 61 | `clf-c02-easy-03-v1/61` | AWS Security, Identity, & Compliance | 2 (2.3) | D | D | Delimita o grupo como mecanismo de atribuição por associação de usuários do IAM e registra a preferência por federação para novos acessos humanos. | Grupos de usuários do IAM, Políticas de permissões | [Grupos de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html), [Boas práticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 62 | `clf-c02-easy-03-v1/62` | AWS Management & Governance | 2 (2.2) | D | D | Especifica a origem dos eventos de auditoria e distingue o CloudTrail do CloudWatch, que pode receber cópias dos registros. | Auditoria de APIs, Identidade nos eventos | [Guia do AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html), [Identidade nos eventos do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html) |
| 63 | `clf-c02-easy-03-v1/63` | AWS Cost Management | 1 (1.4) | A | A | Delimita a vantagem ao provisionamento de computação sob demanda e qualifica a cobrança de tráfego e licenças. | Capacidade sob demanda, Custos de recursos ociosos | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 64 | `clf-c02-easy-03-v1/64` | AWS Cloud Benefits | 1 (1.1) | AE | AE | Enunciado reescrito para pedir as vantagens ligadas a alcance global e a custo unitário, o que o distingue do enunciado da questão 59. Alternativas e gabarito preservados. | Alcance global, Economias de escala | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) |
| 65 | `clf-c02-easy-03-v1/65` | AWS Migration & Transfer | 1 (1.3) | A | A | Substitui o Snowmobile descontinuado por um cenário atual de migração incremental pela rede com AWS DataSync. Conserva a letra A e registra o texto original. | Migração de dados, Transferência incremental, Verificação de integridade | [Guia do AWS DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html), [Verificação de integridade no AWS DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/configure-data-verification-options.html), [Modos de transferência do AWS DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/configure-metadata.html#task-option-transfer-mode), [Serviços descontinuados pela AWS](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html), [Arquitetura do DataSync com Direct Connect](https://docs.aws.amazon.com/datasync/latest/userguide/direct-connect-architecture.html) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

After an organization has migrated several servers into AWS, they are unsure as to what they must directly manage themselves. Which cost is the company's direct responsibility?

**Enunciado revisado**

A company migrates self-managed servers to Amazon EC2 and brings its own application software licenses. Which cost does the company manage directly?

### Questão 3

**Enunciado recebido**

To gain greater discounts, which services can be reserved? (Select TWO.)

**Enunciado revisado**

Which AWS services offer service-specific reserved nodes or reserved throughput that can lower the cost of steady usage? (Select TWO.)

**Alternativa D recebida**

Amazon RedShift

**Alternativa D revisada**

Amazon Redshift

### Questão 4

**Alternativa B recebida**

Amazon Connect

**Alternativa B revisada**

Amazon Connect Customer

**Alternativa D recebida**

Amazon SageMaker

**Alternativa D revisada**

Amazon SageMaker AI

### Questão 5

**Enunciado recebido**

What are the benefits of using reserved instances? (Select TWO.)

**Enunciado revisado**

Which benefits do Amazon EC2 Reserved Instances offer for matching usage? (Select TWO.)

**Alternativa A recebida**

Reserve capacity

**Alternativa A revisada**

Reserve capacity when the reservation has zonal scope.

**Alternativa B recebida**

More flexibility

**Alternativa B revisada**

Cancel the commitment whenever demand falls.

**Alternativa C recebida**

Uses dedicated hardware

**Alternativa C revisada**

Automatically get dedicated hardware.

### Questão 6

**Enunciado recebido**

A company has a mission critical Linux-based application. The application must run every Monday from 6 AM until 10pm. As the application is critical, it cannot be interrupted. Which Amazon EC2 instance purchasing option meets these requirements MOST cost-effectively?

**Enunciado revisado**

A mission-critical Linux application runs every Monday from 6 AM to 10 PM. Before each run, the company needs to hold capacity in a specific Availability Zone and already has an eligible Savings Plan with unused commitment during the run. Which option meets both requirements?

### Questão 7

**Enunciado recebido**

A company currently uses a Security Assertion Markup Language (SAML) based application to log in to third-party business applications and would like to have this hosted in AWS using managed services. Which AWS service will meet this requirement?

**Enunciado revisado**

A company is building a web application for external customers. It needs managed user sign-in that accepts assertions from those customers' existing SAML 2.0 identity providers. Which AWS service should it use?

**Alternativa C recebida**

AWS Single Sign-On.

**Alternativa C revisada**

AWS IAM Identity Center.

### Questão 8

**Alternativa A recebida**

Scanning AWS service endpoints for vulnerabilities.

**Alternativa A revisada**

Assessing AWS-operated service endpoints for vulnerabilities.

**Alternativa C recebida**

Enabling encryption on an Amazon S3 bucket.

**Alternativa C revisada**

Choosing a customer-managed encryption key for an Amazon S3 bucket.

**Alternativa E recebida**

Encrypting traffic on the AWS backbone between global and regional AWS facilities.

**Alternativa E revisada**

Encrypting traffic on the AWS network between Availability Zones in an AWS Region.

### Questão 9

**Enunciado recebido**

Which IAM entity can be used for assigning permissions to AWS services?

**Enunciado revisado**

Which IAM identity can an AWS service assume to obtain temporary credentials and perform authorized actions on your behalf?

### Questão 11

**Enunciado recebido**

Are there any AWS services or features that will identify and search for externally shared AWS resources?

**Enunciado revisado**

Which AWS feature analyzes resource policies to identify supported AWS resources shared outside the selected account or organization?

**Alternativa B recebida**

Amazon OpenSearch Service (Amazon Elasticsearch Service).

**Alternativa B revisada**

Amazon OpenSearch Service.

### Questão 12

**Enunciado recebido**

Which pillar of the AWS Well-Architected Framework includes the design principle of defining workloads, applications, and infrastructure as code (IaC)?

**Enunciado revisado**

Which pillar of the AWS Well-Architected Framework recommends defining workload operations as code so procedures can be automated safely and consistently?

### Questão 13

**Enunciado recebido**

What AWS service decouples application components so that they can run independently?

**Enunciado revisado**

Which AWS service provides a managed queue that buffers work until application consumers retrieve it and process it at their own pace?

### Questão 14

**Enunciado recebido**

A company needs to optimize costs and resource usage through monitoring of operational health for all resources running on AWS. Which AWS service will meet these requirements?

**Enunciado revisado**

A company wants to monitor the operational health and utilization of supported AWS resources and use usage metrics to inform sizing and cost decisions. Which AWS service meets these requirements?

### Questão 15

**Enunciado recebido**

Which of the below is an example of an architectural benefit of moving to the cloud?

**Enunciado revisado**

Which cloud architecture benefit lets a workload add and release capacity as its demand rises and falls?

### Questão 16

**Enunciado recebido**

AWS Direct Connect is used by a company that wants to establish connectivity across multiple AWS Regions using VPCs. Which AWS service or feature should the company use to meet these requirements?

**Enunciado revisado**

A company uses AWS Direct Connect and needs a central routing hub in each of two AWS Regions. Each hub must route between multiple VPCs and the on-premises network, and the hubs must connect to one another. Which AWS service should the company use?

**Alternativa D recebida**

Amazon Connect

**Alternativa D revisada**

Amazon Connect Customer

### Questão 18

**Enunciado recebido**

What are the benefits of using Amazon Rekognition with image files?

**Enunciado revisado**

Which task can Amazon Rekognition perform on image files?

### Questão 19

**Enunciado recebido**

A company has been using an AWS managed IAM policy for granting permissions to users but needs to add some permissions.  How can this be achieved?

**Enunciado revisado**

A company uses an AWS managed IAM policy for a group of users. An approved task requires an additional permission within existing organizational guardrails. How can the company grant it?

**Alternativa B recebida**

Create a custom IAM policy.

**Alternativa B revisada**

Create and attach a customer managed IAM policy.

### Questão 20

**Enunciado recebido**

You have been running an on-demand Amazon EC2 instance running Linux for 4hrs, 5 minutes and 6 seconds. How much time will you be billed for?

**Enunciado revisado**

A standard On-Demand Linux EC2 instance ran for 4 hours, 5 minutes, and 6 seconds. What duration is billed for the instance compute usage?

**Alternativa A recebida**

4hrs, 5mins, and 6 seconds

**Alternativa A revisada**

4 hours, 5 minutes, and 6 seconds

**Alternativa B recebida**

4hrs, 6mins

**Alternativa B revisada**

4 hours and 6 minutes

**Alternativa C recebida**

4hrs

**Alternativa C revisada**

4 hours

**Alternativa D recebida**

5hrs

**Alternativa D revisada**

5 hours

### Questão 21

**Enunciado recebido**

A company has 50 different business units and requires that each business unit's billing information is viewed separately.  What should a cloud practitioner recommend?

**Enunciado revisado**

A company wants to report costs separately for 50 business units whose separately assigned AWS resources are already in one billing scope. Which approach identifies the costs of taggable resources without moving them to new accounts, networks, or Regions?

**Alternativa A recebida**

Tag each business unit's resources, then filter by unit in Cost Explorer.

**Alternativa A revisada**

Tag resources by business unit, activate the cost allocation tag, and filter by it in Cost Explorer.

### Questão 22

**Enunciado recebido**

Which AWS tools can be used for automation? (Select TWO.)

**Enunciado revisado**

Which two services natively automate deployment by provisioning a stack from a declarative template or by creating a managed platform environment from application code? (Select TWO.)

### Questão 23

**Enunciado recebido**

AWS Global Infrastructure consists of which of the following components?

**Enunciado revisado**

Which of the following is a physical geographic component of AWS Global Infrastructure?

**Alternativa B recebida**

Amazon LightSail

**Alternativa B revisada**

Amazon Lightsail

**Alternativa C recebida**

Amazon Alexa

**Alternativa C revisada**

AWS Lambda

### Questão 24

**Enunciado recebido**

Which service can be used to easily create multiple accounts?

**Enunciado revisado**

Which AWS service owns the CreateAccount operation that creates member accounts in an existing AWS organization?

**Alternativa A recebida**

Amazon Connect

**Alternativa A revisada**

Amazon Connect Customer

**Alternativa D recebida**

AWS IAM

**Alternativa D revisada**

AWS Identity and Access Management (IAM)

### Questão 25

**Enunciado recebido**

A company requires a single service which can manage their backup and restore requirements, their data lakes, and archives all in one place.  Which AWS service is suitable for all these use cases?

**Enunciado revisado**

A company needs one object storage service to hold backup copies, data lake objects, and long-term archives. Which AWS service meets all three storage needs?

### Questão 26

**Enunciado recebido**

Which AWS service provides a cloud-based integrated development environment (IDE) that lets you write, run, and debug your code with just a browser, without needing to install any software or configure servers?

**Enunciado revisado**

An AWS customer already has access to a browser-based integrated development environment from AWS. Which service provides that IDE for editing, running, and debugging code through a browser?

**Alternativa A recebida**

AWS CodeStar

**Alternativa A revisada**

AWS CodePipeline

### Questão 28

**Enunciado recebido**

An IT company has deployed its infrastructure on the AWS cloud. There must be a database that supports reads with a latency of under a millisecond for critical applications.  Which AWS service will meet this requirement?

**Enunciado revisado**

An application needs a managed in-memory cache for frequently read data, with typical read latency under one millisecond in a supported configuration. Which AWS service is designed for this?

### Questão 29

**Enunciado recebido**

An organization moves a workload to Amazon EC2 instances on AWS. Cost-effectiveness is the key to running the workload properly in the Cloud.  What can the company do to meet this requirement?

**Enunciado revisado**

An organization has moved a workload to Amazon EC2. It wants to reduce the cost of overprovisioned instances while continuing to meet the workload’s performance requirements. What should it do first?

**Alternativa C recebida**

Rightsize all the EC2 instances that are used in the deployment

**Alternativa C revisada**

Right-size the EC2 instances based on measured utilization.

### Questão 30

**Enunciado recebido**

A company has many different business units all using the same AWS services to manage their different applications.  Which AWS service or tool can the company use to receive volume discounts across multiple AWS accounts?

**Enunciado revisado**

Several business units use separate AWS accounts and consume the same service with volume-based pricing tiers. Which service can aggregate eligible usage across accounts for consolidated billing?

### Questão 31

**Enunciado recebido**

How can a user block a suspicious IP address from connecting to an Amazon EC2 instance?

**Enunciado revisado**

An administrator needs an explicit deny for inbound traffic from a suspicious source IP at the boundary of the subnet hosting an Amazon EC2 instance. Which control supports that policy?

### Questão 32

**Enunciado recebido**

Which AWS services facilitate building secure and scalable mobile and web applications, offering features such as real-time updates and offline functionalities? (Select TWO.)

**Enunciado revisado**

A mobile team needs client-side data storage while offline and a managed GraphQL API with real-time subscriptions and data synchronization when connected. Which pair provides the complementary client and backend capabilities? (Select TWO.)

### Questão 33

**Enunciado recebido**

An organization recently migrated to AWS and wants to enable intelligent threat protection and continuous monitoring across all its accounts.  Which AWS service should the company use to achieve this goal?

**Enunciado revisado**

An organization wants continuous monitoring for potential threats and security findings across its configured AWS member accounts and Regions. Which AWS service should it enable for this purpose?

### Questão 34

**Enunciado recebido**

Which authentication method is used to authenticate programmatic calls to AWS services?

**Enunciado revisado**

Which credentials are used to sign programmatic AWS API requests with AWS Signature Version 4?

**Alternativa D recebida**

Key pair

**Alternativa D revisada**

Amazon EC2 SSH key pair

### Questão 36

**Enunciado recebido**

Which IAM entity is associated with an access key ID and secret access key?

**Enunciado revisado**

Which IAM identity can have a long-term access key consisting of an access key ID and a secret access key?

### Questão 37

**Enunciado recebido**

Which AWS service or feature can be used to restrict the individual API actions that users and roles in each member account can access?

**Enunciado revisado**

Which AWS service can centrally set the maximum permissions for users and roles in member accounts by applying a policy to an organizational unit?

### Questão 38

**Enunciado recebido**

A new web application is being developed by a company. Logging into the application through a social identity provider is a must have requirement for the company. Which AWS service will meet these requirements?

**Enunciado revisado**

A company is building a customer-facing web application. It needs a managed user directory that lets customers sign in with a social identity provider. Which AWS service meets this requirement?

**Alternativa B recebida**

AWS Single Sign-On.

**Alternativa B revisada**

AWS IAM Identity Center.

### Questão 39

**Enunciado recebido**

An organization is considering implementing a new workload in the AWS Cloud. However, the company first wants to forecast costs. Which tool should the company use to estimate the cost of the workload?

**Enunciado revisado**

A company is planning a new AWS workload that it has not deployed yet. Which AWS tool can estimate its cost from proposed service configurations and usage?

**Alternativa A recebida**

AWS Billing and Cost Management dashboard.

**Alternativa A revisada**

AWS Billing and Cost Management overview dashboard.

**Alternativa D recebida**

Cost Explorer.

**Alternativa D revisada**

AWS Cost Explorer.

### Questão 40

**Enunciado recebido**

It is important for users to have access to as many resources as they need. Also, the user needs the ability to scale up and down quickly. These capabilities are described by which AWS Cloud benefit?

**Enunciado revisado**

An application must quickly add capacity when demand rises and release it when demand falls. Which AWS Cloud benefit describes this capability?

### Questão 41

**Enunciado recebido**

Which service allows an organization to view operational data from multiple AWS services through a unified user interface and automate operational tasks?

**Enunciado revisado**

Which AWS service combines an operational view of managed resources with Automation runbooks for recurring maintenance tasks?

**Alternativa A recebida**

AWS OpsWorks

**Alternativa A revisada**

AWS CloudFormation

### Questão 42

**Enunciado recebido**

How does Amazon EC2 Auto Scaling help with resiliency?

**Enunciado revisado**

An EC2 instance in an Auto Scaling group becomes unhealthy. How can EC2 Auto Scaling help maintain the group's desired capacity?

**Alternativa D recebida**

By launching and terminating instances as needed

**Alternativa D revisada**

By terminating unhealthy instances and launching replacements

### Questão 43

**Enunciado recebido**

Which Amazon EC2 pricing model is the most cost-effective for an always-up, right-sized database server running a project that will last 1 year?

**Enunciado revisado**

A right-sized EC2 database server will run continuously for a one-year project. Its instance configuration will stay stable, and the workload cannot tolerate Spot interruptions. Of these options, which is designed to offer the higher discount for stable, committed usage?

### Questão 44

**Enunciado recebido**

Which AWS service or VPC component allows inbound traffic from the internet to access a VPC?

**Enunciado revisado**

Which VPC component connects a VPC directly to the public internet so correctly configured public resources can receive incoming internet traffic?

### Questão 45

**Enunciado recebido**

Which AWS service helps you deploy application configuration changes with features like validation checks and timely deployment while avoiding the need to write additional code or restart application services?

**Enunciado revisado**

An application is already integrated to retrieve configuration at runtime. Which AWS service can validate configuration changes and deploy them gradually without requiring the application to restart for each compatible change?

**Alternativa B recebida**

AWS CodeStar

**Alternativa B revisada**

AWS CodePipeline

### Questão 46

**Alternativa A recebida**

Create an Amazon CloudTrail trail

**Alternativa A revisada**

Create an AWS CloudTrail trail

### Questão 47

**Enunciado recebido**

What is a benefit of moving an on-premises database to Amazon Relational Database Service (RDS)?

**Enunciado revisado**

What operational benefit does a company gain by moving a supported database to a standard Amazon RDS DB instance?

**Alternativa B recebida**

You can scale vertically without downtime

**Alternativa B revisada**

Every DB instance class change happens without downtime

**Alternativa D recebida**

There is no need to manage operating systems

**Alternativa D revisada**

AWS manages the operating system of the database instance

### Questão 48

**Enunciado recebido**

Which AWS services are associated with Edge Locations? (Select TWO.)

**Enunciado revisado**

Which two AWS services together provide delivery of website content from edge locations and help protect the distribution from infrastructure-layer DDoS attacks? (Select TWO.)

### Questão 49

**Enunciado recebido**

Under the AWS shared responsibility model, which of the following is an example of customer responsibility in the AWS Cloud?

**Enunciado revisado**

Under the AWS shared responsibility model, which task is an example of customer responsibility when deploying a workload on EC2?

**Alternativa C recebida**

Firewall conﬁguration

**Alternativa C revisada**

Configuring security group rules for the workload

### Questão 50

**Enunciado recebido**

What is a specific benefit of an Enterprise Support plan?

**Enunciado revisado**

Which of the following is an included benefit of an AWS Enterprise Support plan?

**Alternativa A recebida**

Included Technical Account Manager

**Alternativa A revisada**

A designated Technical Account Manager

**Alternativa B recebida**

Included Cloud Support Associate

**Alternativa B revisada**

A Cloud Support Associate assigned as the account's proactive technical lead

**Alternativa C recebida**

Included AWS Solutions Architect

**Alternativa C revisada**

A dedicated full-time AWS Solutions Architect embedded in the customer's team

**Alternativa D recebida**

Included Technical Support Manager

**Alternativa D revisada**

A five-minute engagement objective for AWS Incident Management Engineers

### Questão 51

**Enunciado recebido**

Which AWS service supports an in-memory data structure store, compatible with Redis, that delivers sub-millisecond latency for use cases such as caching, session stores, and real-time analytics?

**Enunciado revisado**

Which AWS service provides a durable primary database in memory that supports Valkey or Redis OSS and is designed for microsecond read latency?

### Questão 53

**Enunciado recebido**

An ecommerce company is using Auto Scaling groups to manage a group of web servers running on Amazon EC2 and are additionally placed behind an Elastic Load balancer. This architecture follows which AWS Well-Architected Framework best practice?

**Enunciado revisado**

An ecommerce company uses an Amazon EC2 Auto Scaling group across multiple Availability Zones behind an Elastic Load Balancer. The group replaces unhealthy instances, and the load balancer directs requests to healthy targets. Which AWS Well-Architected principle does this illustrate?

**Alternativa A recebida**

Think parallel

**Alternativa A revisada**

Run experiments more often.

**Alternativa B recebida**

Decouple infrastructure components

**Alternativa B revisada**

Implement loosely coupled dependencies.

**Alternativa C recebida**

Design for failure

**Alternativa C revisada**

Automatically recover from failure.

**Alternativa D recebida**

Secure the workload

**Alternativa D revisada**

Protect data in transit and at rest.

### Questão 55

**Enunciado recebido**

A company plans to connect their on-premises data center to the AWS Cloud and requires consistent bandwidth and performance. Which AWS service should the company choose?

**Enunciado revisado**

A company needs a dedicated link from its on-premises data center to AWS with predictable bandwidth and a path that avoids the public internet. Which AWS service supplies the link?

**Alternativa C recebida**

Amazon Connect

**Alternativa C revisada**

Amazon Connect Customer

**Alternativa D recebida**

AWS VPN

**Alternativa D revisada**

AWS Site-to-Site VPN

### Questão 56

**Alternativa D recebida**

The AWS infrastructure consists of isolated AWS Regions with independent Availability Zones that are connected with low-latency networking and redundant power supplies.

**Alternativa D revisada**

AWS Regions contain physically separate Availability Zones with redundant power. The zones within a Region are connected by low-latency networks.

### Questão 57

**Enunciado recebido**

A user needs a quick way to determine if any Amazon EC2 instances have ports that allow unrestricted access. Which AWS service will support this requirement?

**Enunciado revisado**

Which AWS service provides a built-in best-practice check that flags security groups allowing unrestricted access to selected ports on Amazon EC2?

**Alternativa D recebida**

AWS CloudWatch Logs

**Alternativa D revisada**

Amazon CloudWatch Logs

### Questão 58

**Enunciado recebido**

An Amazon EC2 instance running the Amazon Linux 2 AMI is billed in what increment?

**Enunciado revisado**

In what increment is compute usage billed for an On-Demand EC2 instance running the standard Amazon Linux 2023 AMI?

### Questão 59

**Alternativa D recebida**

Users do not need to deploy applications globally.

**Alternativa D revisada**

AWS deploys every workload to multiple Regions automatically.

**Alternativa E recebida**

Users can stop spending money on the maintenance of data centers.

**Alternativa E revisada**

Users can stop paying to maintain the data centers for workloads moved to AWS.

### Questão 60

**Enunciado recebido**

A manager is planning to migrate applications to the AWS Cloud and needs to obtain AWS compliance reports. How can these reports be generated?

**Enunciado revisado**

A manager is planning to migrate applications to the AWS Cloud and needs to obtain AWS compliance reports. How can the manager access the published reports on demand?

### Questão 61

**Enunciado recebido**

Which IAM entity can be used for assigning permissions to multiple users?

**Enunciado revisado**

A company still uses individual IAM users for a legacy workflow. Which IAM entity lets the administrator attach a permissions policy once so that multiple member users receive it?

**Alternativa A recebida**

IAM Role

**Alternativa A revisada**

IAM role

**Alternativa C recebida**

IAM User

**Alternativa C revisada**

IAM user

**Alternativa D recebida**

IAM Group

**Alternativa D revisada**

IAM group

### Questão 62

**Enunciado recebido**

Which AWS service can be used to track the activity of users on AWS?

**Enunciado revisado**

Which AWS service produces audit events that record who made supported AWS API calls, which actions they took, and when?

### Questão 63

**Enunciado recebido**

Your CTO wants to move to cloud. What cost advantages are there to moving to cloud?

**Enunciado revisado**

A CTO is evaluating a move to the cloud. Which option describes a cost advantage of provisioning compute resources on demand?

### Questão 65

**Enunciado recebido**

Which service can be used to cost-effectively move exabytes of data into AWS?

**Enunciado revisado**

A company has dedicated network connectivity to AWS. It needs a managed service to copy files from its on-premises file system to Amazon S3, verify data integrity, and copy only changed data on later transfers. Which service should it use?

**Alternativa A recebida**

AWS Snowmobile

**Alternativa A revisada**

AWS DataSync

**Alternativa D recebida**

AWS Snowball

**Alternativa D revisada**

AWS Snowball Edge

## Diagramas didáticos

**Questão 4. Evento de mudança de estado do EC2 inicia um fluxo de trabalho.**

```mermaid
flowchart LR
  EC2["Instância EC2"] -->|"Mudança de estado"| EventBridge["Regra no Amazon EventBridge"]
  EventBridge --> Steps["Fluxo no AWS Step Functions"]
```

**Questão 13. Fila entre o produtor e os consumidores.**

```mermaid
flowchart LR
  Producer["Aplicação produtora"] -->|"Envia mensagens"| SQS["Fila do Amazon SQS"]
  SQS -->|"Consumidor busca mensagens"| Worker1["Processador 1"]
  SQS -->|"Consumidor busca mensagens"| Worker2["Processador 2"]
```

**Questão 16. Roteamento entre redes locais e VPCs em duas Regiões.**

```mermaid
flowchart LR
  Local["Rede local"] --> DX["Direct Connect e Direct Connect Gateway"]
  DX --> TGWA["Transit Gateway na Região A"]
  TGWA --> VPCA["VPCs na Região A"]
  TGWA <-->|"Peering entre Regiões"| TGWB["Transit Gateway na Região B"]
  TGWB --> VPCB["VPCs na Região B"]
```

**Questão 53. Verificações de integridade e reposição de capacidade.**

```mermaid
flowchart LR
  LB["Elastic Load Balancing"] -->|"Tráfego"| Healthy["Instâncias íntegras"]
  Instance["Instância com falha"] -->|"Verificação de integridade"| ASG["Grupo do EC2 Auto Scaling"]
  ASG -->|"Substituição"| New["Nova instância"]
```

**Questão 65. Cópias incrementais de arquivos locais para o Amazon S3.**

```mermaid
flowchart LR
  Files["Sistema de arquivos local"] --> Sync["AWS DataSync"]
  Sync -->|"Transferência e verificação"| Bucket["Bucket do Amazon S3"]
```
