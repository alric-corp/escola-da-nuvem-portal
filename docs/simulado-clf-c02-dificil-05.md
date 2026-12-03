# CLF-C02 · Difícil · Simulado 5

O banco `clf-c02-hard-05-v1` reúne as 65 questões fornecidas para o quinto simulado Difícil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 272 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 272 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. As tarefas representam a classificação editorial pelos conceitos testados. As questões 61 e 65 foram preservadas como prática complementar. O guia do CLF-C02 lista Amazon Personalize e Amazon CodeGuru fora do escopo do exame. A questão 18 traz prática complementar sobre resiliência com AWS Fault Injection Service, que não é citado nominalmente na lista de serviços em escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 10 | 9 |
| 2 | Segurança e conformidade | 15 | 17 |
| 3 | Tecnologia e serviços | 30 | 28 |
| 4 | Cobrança, preços e suporte | 10 | 11 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-05-v1/1` | 2 (2.3) | A | A | Delimitei o escopo do IAM à conta e à partição, distingui localização física de permissões e explicitei a recomendação de credenciais temporárias. | AWS IAM, Partições da AWS, Federação, Privilégio mínimo | [Serviços globais e partições na AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/global-services.html), [Avaliação das políticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html), [Práticas recomendadas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) | Completa | Revisada |
| 2 | `clf-c02-hard-05-v1/2` | 1 (1.1) | A | A | Distingui o modelo híbrido de um ambiente totalmente local e do uso de uma nuvem exclusivamente privada. | Modelos de implantação, Nuvem híbrida, Data center local | [Modelos de implantação na nuvem AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html), [Nuvem híbrida na AWS](https://aws.amazon.com/hybrid/) | Completa | Revisada |
| 3 | `clf-c02-hard-05-v1/3` | 4 (4.1) | AC | AC | Especifiquei demanda previsível para o compromisso e ajuste direto de capacidade. A opção D descreve aumento indiscriminado, pois reduzir o tamanho de instâncias também pode reduzir gastos. | Amazon EC2 Auto Scaling, Instâncias reservadas, Dimensionamento, Otimização de custos | [Grupos do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html), [Instâncias reservadas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html), [Reservas zonais e regionais no Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-scope.html) | Completa | Revisada |
| 4 | `clf-c02-hard-05-v1/4` | 3 (3.4) | C | C | Delimitei o caso de uso a leituras repetidas e cache em memória, reconhecendo que réplicas de leitura também podem reduzir a carga no banco primário. | Amazon ElastiCache, Cache em memória, Escalabilidade de leitura | [Visão geral do Amazon ElastiCache](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html), [Réplicas de leitura no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html) | Completa | Revisada |
| 5 | `clf-c02-hard-05-v1/5` | 3 (3.5) | BC | BC | Diferenciei as políticas de decisão em DNS do encaminhamento de pacotes e do balanceamento de requisições. O roteamento DNS ponderado também pode distribuir o acesso entre endpoints. | Amazon Route 53, DNS, Verificações de integridade, Elastic Load Balancing | [Verificações de integridade do Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover.html), [Registro de domínios no Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/registrar.html), [Roteamento DNS ponderado](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html), [Visão geral do Amazon Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html) | Completa | Revisada |
| 6 | `clf-c02-hard-05-v1/6` | 3 → 2 (2.3) | C | C | Usei o nome Amazon Cognito. O cenário avalia atribuição central de acesso à equipe e login único, diferenciando serviço de identidade, controle de permissões e cliente de linha de comando. | AWS IAM Identity Center, Acesso corporativo, Login único, Conjuntos de permissões | [Visão geral do AWS IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html), [Guia do exame CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 7 | `clf-c02-hard-05-v1/7` | 3 (3.8) | C | C | Descrevi uma fila consumida de forma independente e retirei a promessa irrestrita de volume ou de entrega. Reconheci a integração entre SNS e SQS. | Amazon SQS, Mensageria assíncrona, Amazon SNS, Desacoplamento | [Filas de mensagens no Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html) | Completa | Revisada |
| 8 | `clf-c02-hard-05-v1/8` | 3 (3.3) | B | B | Diferenciei o provisionamento do ambiente gerenciado de uma aplicação do IaC genérico em pilhas. Mantive explícita a capacidade de administrar configurações do ambiente. | AWS Elastic Beanstalk, PaaS, Ambientes de aplicação, Infraestrutura como código | [Visão geral do AWS Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html), [Opções de configuração do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/command-options.html), [Tipos de computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html) | Completa | Revisada |
| 9 | `clf-c02-hard-05-v1/9` | 2 (2.4) | A | A | A opção A descreve o histórico mantido pelo AWS Config. Atualizei a explicação para os tipos de descoberta do Inspector atual, sem atribuir ao serviço a coleta genérica de telemetria do Inspector Classic. | Amazon Inspector, AWS Config, Vulnerabilidades conhecidas, Histórico de configurações | [Monitoramento de configurações com AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Visão geral do Amazon Inspector](https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html) | Completa | Revisada |
| 10 | `clf-c02-hard-05-v1/10` | 4 (4.2) | D | D | Nomeei CUR 2.0 como opção atual e distingui arquivo recorrente em S3 de análise interativa. O cenário informa que a exportação já estava ativa no período. | AWS Data Exports, CUR 2.0, AWS Cost Explorer, Faturamento | [AWS Data Exports e CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/what-is-data-exports.html), [Entrega e períodos de faturamento do CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-export-delivery.html), [Comparação de CUR e CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-migrate.html) | Completa | Revisada |
| 11 | `clf-c02-hard-05-v1/11` | 1 (1.3) | A | A | Mantive a distinção pelas mudanças permitidas no cenário. O tempo real de migração depende do ambiente. | Estratégias de migração, Rehost, Lift and shift | [Estratégias de migração para a AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html) | Completa | Revisada |
| 12 | `clf-c02-hard-05-v1/12` | 4 → 2 (2.3) | DE | DE | Especifiquei as metas de governança da empresa. Separar contas por departamento atende a esse cenário e SCPs limitam permissões máximas de contas-membro. | AWS Organizations, Service Control Policies, Contas-membro, Limites de isolamento | [Políticas de controle de serviço (SCPs)](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html), [Estratégia da AWS para múltiplas contas](https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/design-principles-for-your-multi-account-strategy.html), [Controle centralizado no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html), [Guia do exame CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 13 | `clf-c02-hard-05-v1/13` | 3 (3.6) | D | D | Diferenciei cópia incremental de retenção de backups. Registrei a restrição de disponibilidade do Snowball Edge e a finalidade de acesso híbrido do Storage Gateway. | AWS DataSync, Transferências incrementais, Armazenamento híbrido | [Visão geral do AWS DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html), [Opções de transferência de tarefas DataSync](https://docs.aws.amazon.com/datasync/latest/userguide/configure-metadata.html), [Disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) | Completa | Revisada |
| 14 | `clf-c02-hard-05-v1/14` | 3 (3.1) | B | B | O endereço do catálogo antigo aws.amazon.com/quickstart/ redireciona para a AWS Solutions Library. Atualizei a opção B ao catálogo encontrado para implantações de referência documentadas, preservando o conceito e a letra. | AWS Solutions Library, Implantações de referência, AWS Partner Solutions, AWS CloudFormation | [Catálogo AWS Solutions Library](https://aws.amazon.com/solutions/), [Exemplo de solução com implantação automatizada](https://docs.aws.amazon.com/solutions/latest/landing-zone-accelerator-on-aws/), [Referência histórica a AWS Partner Solutions e Quick Starts](https://docs.aws.amazon.com/prescriptive-guidance/latest/aws-caf-platform-perspective/further-reading.html) | Completa | Revisada |
| 15 | `clf-c02-hard-05-v1/15` | 3 (3.3) | A | A | Distingui Regiões de Zonas de Disponibilidade, especifiquei que a AMI é copiada e indiquei que a instância usa o ID da imagem na Região de destino. | Amazon EC2, Amazon Machine Image, Regiões da AWS, Snapshots do Amazon EBS | [Imagens de máquina da Amazon](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html), [Cópia de AMIs entre Regiões](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/CopyingAMIs.html) | Completa | Revisada |
| 16 | `clf-c02-hard-05-v1/16` | 1 → 3 (3.5) | AD | AD | Delimitei os benefícios ao tráfego entre destinos íntegros em múltiplas zonas e atualizei a lista de tipos de balanceadores, incluindo Gateway Load Balancer. A condição pressupõe capacidade íntegra suficiente. | Elastic Load Balancing, Tolerância a falhas, Alta disponibilidade, Zonas de Disponibilidade | [Visão geral do Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 17 | `clf-c02-hard-05-v1/17` | 3 (3.7) | D | D | Delimitei o serviço gerenciado de interfaces conversacionais, mencionei a versão Lex V2 e usei a marca Amazon SageMaker AI no distrator. | Amazon Lex V2, Chatbots, NLU, Reconhecimento de fala | [Visão geral do Amazon Lex V2](https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html) | Completa | Revisada |
| 18 | `clf-c02-hard-05-v1/18` | 3 (3.8) | B | B | Atualizado o nome para AWS Fault Injection Service e delimitado o teste à aplicação da própria empresa. A questão é complementar, pois o guia não cita o AWS FIS nominalmente na lista de serviços em escopo. | Engenharia do caos, AWS Fault Injection Service, Resiliência | [Visão geral do AWS Fault Injection Service](https://docs.aws.amazon.com/fis/latest/userguide/what-is.html), [Serviços listados no guia do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html), [Testes controlados de resiliência](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/test-reliability.html) | Completa | Revisada |
| 19 | `clf-c02-hard-05-v1/19` | 2 (2.2) | D | D | Delimitado o acesso direto a HSMs de uso exclusivo para distinguir CloudHSM de outras opções de criptografia. Padronizado Amazon GuardDuty e esclarecido o uso do KMS pelo Secrets Manager. | AWS CloudHSM, HSM, Chaves criptográficas, AWS KMS | [Módulos dedicados do AWS CloudHSM](https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html), [Armazenamento de chaves do KMS no CloudHSM](https://docs.aws.amazon.com/kms/latest/developerguide/keystore-cloudhsm.html) | Completa | Revisada |
| 20 | `clf-c02-hard-05-v1/20` | 3 (3.6) | B | B | Especificada a transição de objetos existentes no próprio bucket. A replicação pode atribuir uma classe diferente à cópia no destino. | Amazon S3, S3 Lifecycle, Classes de armazenamento, Transição de objetos | [Gerenciamento do ciclo de vida no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html), [Replicação de objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html) | Completa | Revisada |
| 21 | `clf-c02-hard-05-v1/21` | 3 → 2 (2.4) | D | D | Corrigido o objeto da inspeção para as requisições destinadas à distribuição. Padronizado Amazon GuardDuty e aplicado o domínio de Segurança e conformidade. | AWS WAF, Amazon CloudFront, Requisições HTTP e HTTPS | [Proteção de requisições HTTP e HTTPS com o AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html), [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 22 | `clf-c02-hard-05-v1/22` | 3 (3.3) | A | A | Explicitadas fila, ordem de execução e provisão de capacidade. O Fargate pode ser a infraestrutura do Batch, e o custo depende da configuração. | AWS Batch, Processamento em lote, Fila de tarefas, AWS Fargate | [Visão geral do AWS Batch](https://docs.aws.amazon.com/batch/latest/userguide/what-is-batch.html), [Capacidade sem servidores para contêineres com o AWS Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html) | Completa | Revisada |
| 23 | `clf-c02-hard-05-v1/23` | 1 (1.2) | C | C | Vinculada a pergunta à criptografia em repouso, porque automatizar controles com infraestrutura como código também segue um princípio do pilar Segurança. | Pilar Segurança, Criptografia em repouso, AWS KMS, AWS Well-Architected | [Visão geral do AWS KMS](https://docs.aws.amazon.com/kms/latest/developerguide/overview.html), [Princípios do pilar Segurança](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html) | Completa | Revisada |
| 24 | `clf-c02-hard-05-v1/24` | 3 → 4 (4.3) | B | B | Especificados os eventos públicos e retiradas a cobertura de todas as interrupções e a promessa de um fluxo de assinatura pelo painel. O guia atual recomenda EventBridge para uso programático. Usado o domínio de suporte técnico. | AWS Health Dashboard, Service health, RSS | [Painel público AWS Health e RSS](https://docs.aws.amazon.com/health/latest/ug/aws-health-dashboard-status.html), [Histórico de atualizações do AWS Health](https://docs.aws.amazon.com/health/latest/ug/doc-history.html) | Completa | Revisada |
| 25 | `clf-c02-hard-05-v1/25` | 3 (3.3) | B | B | Especificado o pacote de VPS com franquia para distinguir o Lightsail de alternativas que também podem hospedar testes. Padronizada a grafia. | Amazon Lightsail, Servidor virtual privado, Pacotes, Desenvolvimento e testes | [Visão geral do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/what-is-amazon-lightsail.html), [Pacotes e preços do Amazon Lightsail](https://aws.amazon.com/lightsail/pricing/) | Completa | Revisada |
| 26 | `clf-c02-hard-05-v1/26` | 2 (2.1) | A | A | Separados os controles da carga de trabalho EC2 e a operação da infraestrutura do DynamoDB. O cliente também administra dados e permissões no DynamoDB. | Responsabilidade compartilhada, Amazon EC2, Grupos de segurança, Amazon DynamoDB | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) | Completa | Revisada |
| 27 | `clf-c02-hard-05-v1/27` | 3 (3.5) | A | A | Esclarecido o escopo regional da VPC e a diferença entre a VPC, a Região e o posicionamento de cada sub-rede. | Amazon VPC, Região da AWS, Zona de Disponibilidade, Sub-rede | [Visão geral do Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html), [Sub-redes na VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) | Completa | Revisada |
| 28 | `clf-c02-hard-05-v1/28` | 3 (3.8) | AB | AB | Precisados os distratores sobre governança de contas, registros de chamadas de API e avisos do provedor. O CloudWatch pode monitorar desempenho e disponibilidade observados. | Amazon CloudWatch, Métricas, Desempenho de aplicações, AWS Health | [Observabilidade com o Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html), [Painel público AWS Health e RSS](https://docs.aws.amazon.com/health/latest/ug/aws-health-dashboard-status.html) | Completa | Revisada |
| 29 | `clf-c02-hard-05-v1/29` | 1 (1.2) | AE | AE | Usadas as denominações atuais dos princípios. A pergunta avalia a classificação oficial de cada princípio, mesmo quando a prática também apoia outros pilares. | AWS Well-Architected, Excelência operacional, Antecipação de falhas, Mudanças reversíveis | [Princípios do pilar Excelência operacional](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html), [Princípios do pilar Confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html) | Completa | Revisada |
| 30 | `clf-c02-hard-05-v1/30` | 4 (4.1) | BD | BD | Separadas as cobranças do volume, de snapshots e de transferências. A cobrança de IOPS depende do tipo e configuração. A nota reconhece a existência de volumes Multi-AZ. | Amazon EBS, Tipo de volume, IOPS provisionadas, Cobrança de armazenamento | [Componentes da cobrança do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-billing-usage-reports.html), [Tipos de volumes do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html), [Volumes e escopo de disponibilidade do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html) | Completa | Revisada |
| 31 | `clf-c02-hard-05-v1/31` | 3 (3.6) | A | A | Delimitado o snapshot regional padrão, pois há opções locais em casos específicos. A resolução distingue o armazenamento gerenciado em S3 da interface usada para consultar snapshots. | Snapshots regionais do Amazon EBS, Amazon S3, Restauração de volume, Zonas de Disponibilidade | [Armazenamento regional de snapshots do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html), [Visão geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) | Completa | Revisada |
| 32 | `clf-c02-hard-05-v1/32` | 2 → 3 (3.5) | B | B | Especificada a conexão física dedicada. A Site-to-Site VPN pode operar sobre Direct Connect. Usado o domínio de redes e tecnologia. | AWS Direct Connect, Conectividade híbrida, Conexão dedicada, AWS Site-to-Site VPN | [Visão geral do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 33 | `clf-c02-hard-05-v1/33` | 3 → 2 (2.4) | D | D | Precisadas a finalidade de detecção, a filtragem de tráfego e as funções de certificados TLS e do KMS. Usado o domínio de Segurança e conformidade. | Amazon GuardDuty, Detecção de ameaças, Achados de segurança | [Detecção de ameaças com o Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 34 | `clf-c02-hard-05-v1/34` | 2 (2.3) | B | B | Delimitada a emissão direta pela API do AWS STS, pois Cognito e IAM Identity Center também podem entregar credenciais temporárias. Atualizada a descrição do endpoint global. | AWS STS, Credenciais temporárias, AssumeRole, Federação de identidade | [Credenciais temporárias do AWS STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html), [Regiões e endpoints do AWS STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_region-endpoints.html) | Completa | Revisada |
| 35 | `clf-c02-hard-05-v1/35` | 1 → 3 (3.3) | B | B | O enunciado especifica a resposta a uma falha de integridade. A tarefa 3.3 abrange o Auto Scaling como recurso computacional. | EC2 Auto Scaling, Verificação de integridade, Substituição de instâncias, Tolerância a falhas | [Verificações de integridade no EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 36 | `clf-c02-hard-05-v1/36` | 4 (4.1) | A | A | Especificado o requisito de troca para outra família. A explicação separa o desconto da reserva de capacidade na modalidade zonal. | Amazon EC2, Reserved Instances, Convertible RI, Escopo zonal | [Troca de Reserved Instances Convertible](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ri-convertible-exchange.html), [Escopo regional e zonal de Reserved Instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-scope.html) | Completa | Revisada |
| 37 | `clf-c02-hard-05-v1/37` | 2 (2.4) | A | A | A pergunta explicita a negação de tráfego de entrada no nível da sub-rede, distinguindo filtragem de monitoramento. | ACL de rede, Grupo de segurança, Filtros de tráfego na sub-rede | [Listas de controle de acesso de rede](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) | Completa | Revisada |
| 38 | `clf-c02-hard-05-v1/38` | 2 (2.2) | C | C | Especifica recursos compatíveis, registro de configuração e notificação, que depende do canal de entrega configurado. | AWS Config, Histórico de configuração, Amazon SNS, Auditoria | [Visão geral do AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Notificações do AWS Config pelo Amazon SNS](https://docs.aws.amazon.com/config/latest/developerguide/notifications-for-AWS-Config.html) | Completa | Revisada |
| 39 | `clf-c02-hard-05-v1/39` | 4 → 1 (1.4) | BD | BD | Delimitado o TCO aos custos diretos da infraestrutura local. O estudo usa componentes de custo do data center, e a tarefa 1.4 cobre economia da nuvem. | Custo total de propriedade, Custos de data center, Economia da nuvem, Migração | [Caso de negócio detalhado de migração](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-migration/detailed-business-case.html), [Avaliações de migração com AWS Transform](https://docs.aws.amazon.com/transform/latest/userguide/transform-app-assessments.html), [Avaliação de custos da migração com Migration Evaluator](https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-tools/business-case-migration-evaluator.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) | Completa | Revisada |
| 40 | `clf-c02-hard-05-v1/40` | 3 (3.7) | C | C | O nome atual do serviço é Amazon SageMaker AI, e o uso de modelos próprios para tarefas variadas o distingue de serviços especializados de IA. | Amazon SageMaker AI, Aprendizado de máquina, Treinamento, Inferência | [Visão geral do Amazon SageMaker AI](https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html) | Completa | Revisada |
| 41 | `clf-c02-hard-05-v1/41` | 2 → 4 (4.3) | D | D | A classificação passa para 4.3, que abrange o Trusted Advisor como ferramenta de suporte. A explicação atualiza as categorias e registra a variação por plano. | AWS Trusted Advisor, Otimização de custos, Cotas de serviço, AWS Support | [Categorias de verificações do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/get-started-with-aws-trusted-advisor.html), [Verificações do Trusted Advisor e cobertura](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor-check-reference.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 42 | `clf-c02-hard-05-v1/42` | 2 (2.4) | C | C | A descoberta de dados do Macie foi delimitada a objetos elegíveis do S3. O resultado orienta ações de proteção sem prometer proteção automática dos dados. | Amazon Macie, Amazon S3, Descoberta de dados confidenciais, Classificação de dados | [Visão geral do Amazon Macie](https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html), [Descoberta de dados confidenciais com Amazon Macie](https://docs.aws.amazon.com/macie/latest/user/data-classification.html) | Completa | Revisada |
| 43 | `clf-c02-hard-05-v1/43` | 1 (1.1) | C | C | A redação especifica a troca de tipo de uma única instância para um tipo maior com mais recursos. | Escalabilidade vertical, Escalabilidade horizontal, Tipo de instância, Amazon EC2 | [Escalabilidade vertical e horizontal](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html), [Alteração do tipo de instância EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-resize.html) | Completa | Revisada |
| 44 | `clf-c02-hard-05-v1/44` | 4 (4.3) | D | D | A alternativa D foi atualizada para Business Support+. O enunciado estabelece o requisito de canais de atendimento e compara cobranças mínimas publicadas para novos clientes da partição comercial. | AWS Support, Business Support+, Enterprise Support, Suporte técnico | [Planos do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/), [Preço e recursos do AWS Business Support+](https://aws.amazon.com/premiumsupport/plans/business-plus/) | Completa | Revisada |
| 45 | `clf-c02-hard-05-v1/45` | 3 → 2 (2.3) | D | D | O enunciado explicita o público da aplicação. A tarefa 2.3 cobre a escolha do mecanismo de identidade e acesso. | Amazon Cognito, Grupos de usuários, Autenticação, IAM Identity Center | [Visão geral do Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html), [Grupos de usuários do Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 46 | `clf-c02-hard-05-v1/46` | 3 (3.1) | A | A | O enunciado define o papel do CDK como framework que usa constructs e gera modelos para o CloudFormation. | AWS CDK, AWS CloudFormation, Constructs, Infraestrutura como código | [Visão geral do AWS CDK](https://docs.aws.amazon.com/cdk/v2/guide/home.html), [Linguagens e constructs do AWS CDK](https://docs.aws.amazon.com/prescriptive-guidance/latest/choose-iac-tool/aws-cdk.html) | Completa | Revisada |
| 47 | `clf-c02-hard-05-v1/47` | 3 → 4 (4.1) | BC | BC | A pergunta passou a especificar uma compra nova diretamente da AWS para excluir os prazos remanescentes disponíveis em revendas. A tarefa 4.1 abrange os modelos de preço. | Reserved Instances, Amazon EC2, Prazos de compromisso, Reserved Instance Marketplace | [Compra de Reserved Instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ri-market-general.html), [Tipos de Reserved Instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-types.html), [Prazos remanescentes no Reserved Instance Marketplace](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ri-market-concepts-buying.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 48 | `clf-c02-hard-05-v1/48` | 1 (1.1) | A | A | As explicações distinguem modelos de serviço de modelos de implantação e preservam as responsabilidades do cliente sobre a aplicação. | Plataforma como serviço, Modelos de computação em nuvem, Gestão de aplicações | [Tipos de computação em nuvem](https://aws.amazon.com/types-of-cloud-computing/), [Modelos de serviço e de implantação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html) | Completa | Revisada |
| 49 | `clf-c02-hard-05-v1/49` | 1 (1.1) | AE | AE | A explicação explicita que a elasticidade funciona dentro de cotas e da disponibilidade de recursos. | Agilidade, Elasticidade, Capacidade sob demanda, Responsabilidade compartilhada | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 50 | `clf-c02-hard-05-v1/50` | 2 (2.2) | D | D | Escopo delimitado ao recurso nativo do S3. A entrega é de melhor esforço, e CloudTrail é outra opção de auditoria de chamadas de API. | Amazon S3, Registros de acesso, Auditoria de acesso, AWS CloudTrail | [Registro de acesso ao servidor do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerLogs.html), [Opções de registro no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/logging-with-S3.html) | Completa | Revisada |
| 51 | `clf-c02-hard-05-v1/51` | 4 (4.2) | C | C | Explicitado o requisito de recomendações de compra com base no uso elegível da conta, distinguindo recomendações de modelagem de cenários e alertas de orçamento. | AWS Cost Explorer, Savings Plans, Histórico de uso, Recomendações de compra | [Análise de custos no AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Recomendações de Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-recommendations.html), [Savings Plans no Cost Explorer](https://docs.aws.amazon.com/savingsplans/latest/userguide/get-started.html) | Completa | Revisada |
| 52 | `clf-c02-hard-05-v1/52` | 4 (4.2) | B | B | Especifica recursos existentes que aceitam tags em uma só conta e inclui a ativação para alocação de custos. Contas separadas são uma opção válida de governança, e compartilhar uma conta AWS não exige compartilhar credenciais. | Tags de alocação de custos, AWS Billing, Centro de custo, AWS Cost Explorer | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Ativação de tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html) | Completa | Revisada |
| 53 | `clf-c02-hard-05-v1/53` | 1 (1.2) | B | B | Transforma a resposta genérica em uma ação operacional concreta e elimina o slogan sobre servidores. A seleção de serviços gerenciados depende dos requisitos da carga. | Automação, Excelência operacional, Baixo acoplamento, Segurança | [Operações como código](https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-operations-as-code.html) | Completa | Revisada |
| 54 | `clf-c02-hard-05-v1/54` | 4 (4.1) | B | B | Distingue o incremento de cobrança por segundo do mínimo de 60 segundos e delimita a tarifa padrão do Windows Server sob demanda. | Windows Server, Amazon EC2 sob demanda, Cobrança por segundo | [Preços sob demanda do Amazon EC2](https://aws.amazon.com/ec2/pricing/on-demand/), [Modalidades de preço e faturamento do Amazon EC2](https://aws.amazon.com/ec2/pricing/) | Completa | Revisada |
| 55 | `clf-c02-hard-05-v1/55` | 2 (2.3) | D | D | Adiciona o histórico de tentativas para distinguir o Access Advisor da leitura de uma política. A documentação atual usa Last Accessed e inclui tentativas negadas, além de delimitar os tipos de política avaliados. | IAM Access Advisor, Último acesso, Privilégio mínimo, Políticas de identidade | [Revisão de permissões com o último acesso no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_last-accessed.html), [Aba Last Accessed do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_last-accessed-view-data.html) | Completa | Revisada |
| 56 | `clf-c02-hard-05-v1/56` | 3 (3.7) | C | C | A pergunta identifica a combinação de recursos do Glue, pois Athena, Redshift e EMR também podem participar de preparação ou transformação de dados. | AWS Glue, ETL, Data Catalog, Crawlers | [Integração de dados com AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html), [Data Catalog e crawlers do AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html), [Processamento com Amazon EMR Serverless](https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/emr-serverless.html) | Completa | Revisada |
| 57 | `clf-c02-hard-05-v1/57` | 3 (3.6) | A | A | Explicita a tolerância a perda de uma zona, a duração mínima, a distinção entre custo de armazenar e custo de recuperar e o requisito de acesso imediato. | Amazon S3 One Zone-IA, Cópia secundária, Acesso infrequente, Custos de armazenamento | [Classes de armazenamento do Amazon S3](https://aws.amazon.com/s3/storage-classes/), [Preços de armazenamento do Amazon S3](https://aws.amazon.com/s3/pricing/), [Prazos de recuperação de objetos arquivados](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html) | Completa | Revisada |
| 58 | `clf-c02-hard-05-v1/58` | 2 → 3 (3.8) | D | D | A tarefa 3.8 cobre a seleção do serviço de administração de nós. A explicação limita o alcance a máquinas gerenciadas que atendem aos requisitos do Systems Manager. | AWS Systems Manager, Nós gerenciados, Inventário, Gestão de patches | [Operações com o AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html), [SSM Agent e nós gerenciados](https://docs.aws.amazon.com/systems-manager/latest/userguide/ssm-agent.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 59 | `clf-c02-hard-05-v1/59` | 2 (2.1) | AD | AD | Define o escopo do EC2 e da rede da AWS. Distingue fornecimento dos mecanismos de criptografia da escolha e configuração de controles para os dados da aplicação. | Responsabilidade compartilhada, Segurança física, Rede subjacente, Amazon EC2 | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) | Completa | Revisada |
| 60 | `clf-c02-hard-05-v1/60` | 3 (3.5) | D | D | Distingue o dispositivo físico ou de software no local do recurso lógico customer gateway na AWS. O VGW é o concentrador gerenciado do lado da AWS em uma das topologias compatíveis. | AWS Site-to-Site VPN, Customer gateway, Virtual private gateway, Rede local | [Dispositivo do gateway do cliente](https://docs.aws.amazon.com/vpn/latest/s2svpn/your-cgw.html), [Componentes de uma AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html) | Completa | Revisada |
| 61 | `clf-c02-hard-05-v1/61` | 3 (3.7) | D | D | Ajusta o cenário para um serviço especializado, pois SageMaker AI também pode hospedar um recomendador desenvolvido pelo cliente. Sinaliza Personalize como conteúdo complementar fora do escopo atual. | Amazon Personalize, Recomendação de conteúdo, Histórico de interações, Machine learning | [Recomendações com Amazon Personalize](https://docs.aws.amazon.com/personalize/latest/dg/what-is-personalize.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) | Completa | Revisada |
| 62 | `clf-c02-hard-05-v1/62` | 3 (3.1) | D | D | Separa a etapa de estimativa do provisionamento e usa contas e Regiões selecionadas. A referência da API EstimateTemplateCost ainda aponta para o Simple Monthly Calculator, que foi descontinuado. A estimativa atual fica no AWS Pricing Calculator. | AWS CloudFormation, StackSets, Infraestrutura como código, AWS Pricing Calculator | [Provisionamento com AWS CloudFormation StackSets](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html), [Estimativas com AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html), [API legada de estimativa de template](https://docs.aws.amazon.com/AWSCloudFormation/latest/APIReference/API_EstimateTemplateCost.html), [Transição para o AWS Pricing Calculator](https://aws.amazon.com/blogs/aws-cloud-financial-management/create-your-personalized-cost-estimate-with-aws-pricing-calculator/) | Completa | Revisada |
| 63 | `clf-c02-hard-05-v1/63` | 3 (3.6) | D | D | Delimita a questão a volume de zona única sem Multi-Attach para preservar uma única resposta incorreta. Especifica o encerramento da instância e reconhece os volumes EBS Multi-AZ e a persistência condicionada do volume. | Amazon EBS, Volumes de zona única, Multi-Attach, Amazon EBS Multi-AZ | [Anexar um volume do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-attaching-volume.html), [Volumes Multi-AZ do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html), [Amazon EBS Multi-Attach](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html) | Completa | Revisada |
| 64 | `clf-c02-hard-05-v1/64` | 2 (2.1) | AB | AB | Delimita o modelo ao EC2 e aos controles de cada camada. Distingue a configuração do host da do convidado e explicita controles físicos da AWS e classificação de dados pelo cliente. | Responsabilidade compartilhada, Configuração, Sistema operacional do host, Sistema operacional convidado | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) | Completa | Revisada |
| 65 | `clf-c02-hard-05-v1/65` | 3 (3.8) | C | C | Mantém a resposta apenas para associações existentes, porque novas associações deixaram de ser aceitas em 7 de novembro de 2025. Identifica Reviewer, explica a alternativa atual da AWS e marca a questão como complementar fora do escopo. | Amazon CodeGuru Reviewer, Revisão de código, Associação de repositório, Amazon Q Developer | [Disponibilidade do Amazon CodeGuru Reviewer](https://docs.aws.amazon.com/codeguru/latest/reviewer-ug/codeguru-reviewer-availability-change.html), [Revisão automatizada no Amazon CodeGuru Reviewer](https://docs.aws.amazon.com/codeguru/latest/reviewer-ug/welcome.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html), [Revisão de código com Amazon Q Developer](https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/code-reviews.html) | Completa | Revisada |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

A multinational company has just moved its infrastructure to AWS Cloud and has employees traveling to different offices around the world. How should the company set the AWS accounts?

**Enunciado revisado**

Employees of a multinational company already have authorized identities in the company's AWS account. They travel between offices and need to manage resources in different AWS Regions in the same partition. What account setup does the regional scope of IAM require?

**Alternativa A recebida**

There is nothing to do, AWS Identity and Access Management (AWS IAM) is a global service

**Alternativa A revisada**

No duplicate IAM identity is needed for each Region within the same partition

**Alternativa C recebida**

Create global permissions so users can access resources from all around the world

**Alternativa C revisada**

Grant every user unrestricted access to all Regions so work travel is possible

### Questão 3

**Enunciado recebido**

A company would like to optimize Amazon Elastic Compute Cloud (Amazon EC2) costs. Which of the following actions can help with this task? (Select TWO)

**Enunciado revisado**

A company wants to lower Amazon EC2 costs while keeping a predictable baseline and handling variable demand. Which actions directly help match capacity to demand or lower the rate for eligible baseline usage? (Select two.)

**Alternativa C recebida**

Purchase Amazon EC2 Reserved instances (RIs)

**Alternativa C revisada**

Purchase Amazon EC2 Reserved Instances (RIs) for the predictable baseline

**Alternativa D recebida**

Vertically scale the EC2 instances

**Alternativa D revisada**

Increase the CPU and RAM of every EC2 instance regardless of demand

### Questão 4

**Enunciado recebido**

The IT infrastructure at a university is deployed on AWS Cloud and it's experiencing a read-intensive workload. As a Cloud Practitioner, which AWS service would you use to take the load off databases?

**Enunciado revisado**

A university runs an application on AWS that repeatedly reads the same database records. Which AWS service provides a managed in-memory cache that can serve those repeated reads and reduce load on the existing database?

### Questão 5

**Alternativa D recebida**

IP routing

**Alternativa D revisada**

Forwarding IP packets between VPC subnets

**Alternativa E recebida**

Load balancing

**Alternativa E revisada**

Receiving and load-balancing live HTTP requests across application targets

### Questão 6

**Enunciado recebido**

A corporation would like to simplify access management to multiple AWS accounts as well as facilitate AWS Single Sign-On (AWS SSO) access to its AWS accounts. As a Cloud Practitioner, which AWS service would you use for this task?

**Enunciado revisado**

A corporation wants to centrally manage its workforce's access to multiple AWS accounts and give employees a single sign-on portal. Which AWS service is designed for this task?

**Alternativa A recebida**

AWS Cognito

**Alternativa A revisada**

Amazon Cognito

### Questão 7

**Enunciado recebido**

Which AWS service can be used to send, store, and receive messages between software components at any volume to decouple application tiers?

**Enunciado revisado**

Which AWS service provides a managed queue that stores messages so software components can retrieve and process them independently, even when a consumer is temporarily offline?

### Questão 8

**Alternativa A recebida**

It is an Infrastructure as Code (IaC) that allows you to model and provision resources needed for an application

**Alternativa A revisada**

It is an infrastructure as code (IaC) service for authoring arbitrary AWS resource stacks from templates

**Alternativa D recebida**

It is a Platform as a Service (PaaS) that allows you to model and provision resources needed for an application

**Alternativa D revisada**

It is a PaaS for defining and provisioning any combination of AWS resources without an application environment

### Questão 9

**Alternativa A recebida**

Track configuration changes

**Alternativa A revisada**

Track the configuration history of supported AWS resources

### Questão 10

**Enunciado recebido**

Which AWS service can be used to view the most comprehensive billing details for the past month?

**Enunciado revisado**

A company had recurring billing exports enabled during the previous month and wants a detailed, machine-readable file of cost and usage line items delivered to Amazon S3. Which AWS option provides this export?

**Alternativa D recebida**

AWS Cost & Usage Report (AWS CUR)

**Alternativa D revisada**

AWS Data Exports with Cost and Usage Report 2.0 (CUR 2.0)

### Questão 12

**Enunciado recebido**

Which of the following are the best practices when using AWS Organizations? (Select TWO)

**Enunciado revisado**

A company uses AWS Organizations in all-features mode. Its departments need independent workload boundaries, and it wants to set centralized limits on the actions allowed in member accounts. Which practices address these requirements? (Select two.)

**Alternativa D recebida**

Restrict account privileges using Service Control Policies (SCP)

**Alternativa D revisada**

Restrict the maximum available permissions in member accounts using service control policies (SCPs)

**Alternativa E recebida**

Create AWS accounts per department

**Alternativa E revisada**

Place departmental workloads in separate AWS accounts

### Questão 13

**Enunciado recebido**

A company needs to use a secure online data transfer tool/service that can automate the ongoing transfers from on-premises systems into AWS while providing support for incremental data backups. Which AWS tool/service is an optimal fit for this requirement?

**Enunciado revisado**

A company needs a secure online service to run scheduled transfers from on-premises storage to AWS. After the initial copy, it wants the tasks to transfer only new or changed files and objects. Which AWS service meets this requirement?

### Questão 14

**Enunciado recebido**

A start-up would like to quickly deploy a popular technology on AWS. As a Cloud Practitioner, which AWS tool would you use for this task?

**Enunciado revisado**

A start-up wants to find a documented, automated reference deployment for a popular technology on AWS. Which source should the team use to look for a ready-to-deploy solution?

**Alternativa B recebida**

AWS Partner Solutions (formerly Quick Starts)

**Alternativa B revisada**

AWS Solutions Library

### Questão 15

**Enunciado recebido**

A company based in Sydney hosts its application on an Amazon Elastic Compute Cloud (Amazon EC2) instance in ap-southeast-2. They would like to deploy the same Amazon EC2 instances in eu-south-1. Which of the following AWS entities can address this use case?

**Enunciado revisado**

A company in Sydney runs an application on Amazon EC2 in ap-southeast-2. It wants to launch new instances in eu-south-1 with the same system and application image. Which AWS resource can it copy to the destination Region and launch from there?

**Alternativa C recebida**

Amazon EBS Elastic Volume snapshots

**Alternativa C revisada**

Amazon EBS volume snapshots

### Questão 16

**Enunciado recebido**

Which of the following options are the benefits of using AWS Elastic Load Balancing (ELB)? (Select TWO)

**Enunciado revisado**

Which of the following benefits does Elastic Load Balancing directly support by directing traffic to healthy application targets deployed across multiple Availability Zones? (Select two.)

**Alternativa C recebida**

Less costly

**Alternativa C revisada**

Guaranteed reduction in operating costs

**Alternativa E recebida**

Storage

**Alternativa E revisada**

Persistent storage

### Questão 17

**Enunciado recebido**

An e-commerce company would like to build a chatbot for its customer service using Natural Language Understanding (NLU). As a Cloud Practitioner, which AWS service would you use?

**Enunciado revisado**

An e-commerce company would like a managed service designed to build a customer service chatbot with voice or text and natural language understanding (NLU). Which AWS service meets this requirement?

**Alternativa A recebida**

Amazon SageMaker

**Alternativa A revisada**

Amazon SageMaker AI

### Questão 18

**Enunciado recebido**

A company is planning to implement Chaos Engineering to expose any blind spots that can disrupt the resiliency of the application.  Which AWS service will help implement this requirement with the least effort?

**Enunciado revisado**

A company wants a managed service to run controlled chaos engineering experiments on its own AWS test environment and learn how its application responds to failures. Which service meets this requirement?

**Alternativa B recebida**

AWS Fault Injection Simulator (AWS FIS)

**Alternativa B revisada**

AWS Fault Injection Service (AWS FIS)

### Questão 19

**Enunciado recebido**

Which of the following AWS services can be used to generate, use, and manage encryption keys on the AWS Cloud?

**Enunciado revisado**

Which AWS service lets a company generate, use, and manage encryption keys directly in dedicated, single-tenant hardware security modules (HSMs) on AWS?

**Alternativa A recebida**

AWS GuardDuty

**Alternativa A revisada**

Amazon GuardDuty

### Questão 20

**Enunciado recebido**

A company would like to define a set of rules to manage objects cost-effectively between Amazon Simple Storage Service (Amazon S3) storage classes. As a Cloud Practitioner, which Amazon S3 feature would you use?

**Enunciado revisado**

A company wants to set rules to transition existing Amazon S3 objects into lower-cost storage classes within the same bucket as the objects age. Which Amazon S3 feature meets this requirement?

### Questão 21

**Enunciado recebido**

Which AWS service can inspect Amazon CloudFront distributions running on any HTTP web server?

**Enunciado revisado**

Which AWS service inspects incoming HTTP and HTTPS requests and applies web traffic rules to protect an Amazon CloudFront distribution?

**Alternativa A recebida**

AWS GuardDuty

**Alternativa A revisada**

Amazon GuardDuty

### Questão 22

**Enunciado recebido**

An engineering team would like to cost-effectively run hundreds of thousands of batch computing workloads on AWS. As a Cloud Practitioner, which AWS service would you use for this task?

**Enunciado revisado**

An engineering team needs to queue and schedule hundreds of thousands of batch jobs and have a managed service provision compute capacity as the jobs are submitted. Which AWS service meets this requirement?

### Questão 23

**Enunciado recebido**

According to the AWS Well-Architected Framework, which of the following action is recommended in the Security pillar?

**Enunciado revisado**

Which action directly applies encryption at rest under the AWS Well-Architected Security pillar principle of protecting data in transit and at rest?

**Alternativa C recebida**

Use AWS Key Management Service (AWS KMS) to encrypt data

**Alternativa C revisada**

Use AWS Key Management Service (AWS KMS) to encrypt stored data

### Questão 24

**Enunciado recebido**

Which AWS service can be used to subscribe to an RSS feed to be notified of the status of all AWS service interruptions?

**Enunciado revisado**

Which public AWS dashboard shows reported service interruptions by Region and is associated with an RSS feed for AWS Health events?

### Questão 25

**Enunciado recebido**

An engineering team is new to the AWS Cloud and it would like to launch a dev/test environment with low monthly pricing. Which AWS service can address this use case?

**Enunciado revisado**

An engineering team is new to AWS and needs a small virtual private server for development and testing. Which service offers a simple monthly bundle that includes compute, SSD storage, and a data transfer allowance?

**Alternativa B recebida**

Amazon LightSail

**Alternativa B revisada**

Amazon Lightsail

### Questão 26

**Alternativa A recebida**

Firewall & networking configuration of Amazon Elastic Compute Cloud (Amazon EC2)

**Alternativa A revisada**

Configuring the firewall and network settings for Amazon EC2 workloads

**Alternativa B recebida**

Managing Amazon DynamoDB

**Alternativa B revisada**

Operating the infrastructure that runs Amazon DynamoDB

### Questão 28

**Alternativa C recebida**

Account management

**Alternativa C revisada**

Management of AWS accounts

**Alternativa D recebida**

API access

**Alternativa D revisada**

Auditing API calls as account activity events

**Alternativa E recebida**

Performance and availability of AWS services

**Alternativa E revisada**

Official public notices about AWS service interruptions

### Questão 29

**Enunciado recebido**

According to the AWS Well-Architected Framework, which of the following statements are recommendations in the Operational Excellence pillar? (Select two)

**Enunciado revisado**

Which two named design principles belong to the Operational Excellence pillar of the AWS Well-Architected Framework? (Select two)

**Alternativa B recebida**

Use serverless architectures

**Alternativa B revisada**

Build scalable architectures

**Alternativa C recebida**

Enable traceability

**Alternativa C revisada**

Maintain traceability

### Questão 30

**Enunciado recebido**

Which of the following criteria are used to calculate the charge for Amazon EBS Volumes? (Select Two)

**Enunciado revisado**

Which two factors can affect the charge for an Amazon EBS volume itself, excluding snapshots and separate data transfer charges? (Select two)

### Questão 31

**Enunciado recebido**

An organization would like to copy data across different Availability Zones (AZs) using Amazon EBS snapshots. Where are Amazon EBS snapshots stored in the AWS Cloud?

**Enunciado revisado**

An organization wants to restore an Amazon EBS volume in another Availability Zone in the same Region using a standard Regional EBS snapshot. Which service provides the underlying storage for this snapshot?

### Questão 32

**Enunciado recebido**

A company would like to create a private, high bandwidth network connection between its on-premises data centers and AWS Cloud. As a Cloud Practitioner, which of the following options would you recommend?

**Enunciado revisado**

A company needs a dedicated physical network connection with high bandwidth between its on-premises data center and AWS, bypassing the public internet. Which option provides the underlying connection?

### Questão 34

**Enunciado recebido**

Which service/tool will you use to create and provide trusted users with temporary security credentials that can control access to your AWS resources?

**Enunciado revisado**

Which AWS service exposes API operations such as AssumeRole that directly issue temporary security credentials to authorized principals?

### Questão 35

**Enunciado recebido**

Which Amazon Elastic Compute Cloud (Amazon EC2) Auto Scaling feature can help with fault tolerance?

**Enunciado revisado**

Which Amazon Elastic Compute Cloud (Amazon EC2) Auto Scaling feature restores healthy capacity after an instance fails a health check?

### Questão 36

**Enunciado recebido**

A company would like to reserve Amazon Elastic Compute Cloud (Amazon EC2) compute capacity for three years to reduce costs. The company also plans to increase their workloads during this period. As a Cloud Practitioner, which Amazon Elastic Compute Cloud (Amazon EC2) reserved instance (RI) type would you recommend?

**Enunciado revisado**

A company wants a three-year Amazon EC2 Reserved Instance discount. The team expects to change to a different instance family in the same Region during the term and wants to exchange its reservation. Which Reserved Instance type should it choose?

### Questão 37

**Enunciado recebido**

Which security control tool can be used to deny traffic from a specific IP address?

**Enunciado revisado**

Which VPC security control can explicitly deny inbound traffic from a specific source IP address at the subnet level?

### Questão 38

**Enunciado recebido**

A research lab needs to be notified in case of a configuration change for security and compliance reasons. Which AWS service can assist with this task?

**Enunciado revisado**

A research lab needs to record configuration changes for supported AWS resources and receive notifications when those recorded configurations change. Which service can assist with this task?

### Questão 39

**Enunciado recebido**

A company would like to move its infrastructure to AWS Cloud. Which of the following should be included in the Total Cost of Ownership (TCO) estimate? (Select TWO)

**Enunciado revisado**

A company is estimating the infrastructure Total Cost of Ownership (TCO) of its current data center as a baseline for a move to AWS. Which two items are direct costs of operating that data center? (Select two)

### Questão 40

**Enunciado recebido**

A data science team would like to build Machine Learning models for its projects. Which AWS service can it use?

**Enunciado revisado**

A data science team needs a managed platform to build, train, and deploy its own machine learning models across a variety of tasks. Which AWS service should it use?

**Alternativa C recebida**

Amazon SageMaker

**Alternativa C revisada**

Amazon SageMaker AI

### Questão 42

**Enunciado recebido**

A growing start-up has trouble identifying and protecting sensitive data at scale. Which AWS fully managed service can assist with this task?

**Enunciado revisado**

A growing start-up needs to discover and classify sensitive data, such as personal information, in its Amazon S3 buckets at scale. Which fully managed AWS service can help?

### Questão 43

**Enunciado recebido**

Adding more CPU/RAM to an Amazon Elastic Compute Cloud (Amazon EC2) instance represents which of the following?

**Enunciado revisado**

Changing a single Amazon Elastic Compute Cloud (Amazon EC2) instance to a larger instance type with more vCPUs and memory is an example of which concept?

### Questão 44

**Enunciado recebido**

Which of the following AWS Support plans is the MOST cost-effective when getting enhanced technical support by Cloud Support Engineers?

**Enunciado revisado**

A new customer with one account in the commercial AWS partition needs 24/7 access to Cloud Support Engineers by phone, web, and chat. Which AWS Support plan among these options meets that requirement with the lowest published minimum charge?

**Alternativa D recebida**

AWS Business Support

**Alternativa D revisada**

AWS Business Support+

### Questão 45

**Enunciado recebido**

Which AWS service allows you to quickly and easily add user sign-up, sign-in, and access control to web and mobile applications?

**Enunciado revisado**

Which AWS service provides managed user sign-up, sign-in, and access control for customers of a web or mobile application?

### Questão 46

**Enunciado recebido**

Which AWS tool/service will help you define your cloud infrastructure using popular programming languages such as Python and JavaScript?

**Enunciado revisado**

Which AWS development framework lets teams define cloud infrastructure with reusable constructs in Python or JavaScript and synthesize AWS CloudFormation templates from that code?

### Questão 47

**Enunciado recebido**

A production company with predictable usage would like to reduce the cost of its Amazon Elastic Compute Cloud (Amazon EC2) instances by using reserved instances (RI). Which of the following length terms are available for Amazon EC2 reserved instances (RI)? (Select Two)

**Enunciado revisado**

A company with predictable Amazon EC2 usage wants a Reserved Instance discount. Which term lengths are offered when purchasing a new Standard or Convertible EC2 Reserved Instance directly from AWS? (Select two)

### Questão 50

**Enunciado recebido**

A company would like to audit requests made to an Amazon Simple Storage Service (Amazon S3) bucket. As a Cloud Practitioner, which Amazon Simple Storage Service (Amazon S3) feature would you recommend addressing this use-case?

**Enunciado revisado**

A company wants native Amazon S3 server records of requests made to one of its buckets for an access audit. Which Amazon S3 feature provides those records?

**Alternativa D recebida**

Amazon Simple Storage Service (Amazon S3) Access Logs

**Alternativa D revisada**

Amazon S3 server access logging

### Questão 51

**Enunciado recebido**

A start-up would like to monitor its cost on the AWS Cloud and would like to choose an optimal Savings Plan. As a Cloud Practitioner, which AWS service would you use?

**Enunciado revisado**

A startup wants to analyze its AWS costs and get AWS Savings Plans purchase recommendations based on its own recent eligible usage. Which tool should it use?

### Questão 52

**Enunciado recebido**

A company would like to separate cost for AWS services by the department for cost allocation. Which of the following is the simplest way to achieve this task?

**Enunciado revisado**

A company runs workloads for several departments in the same AWS account. What is the simplest way to break down the costs of existing resources that support tagging by department?

**Alternativa B recebida**

Create tags for each department

**Alternativa B revisada**

Tag resources by department and activate the tag for cost allocation

### Questão 53

**Alternativa B recebida**

Automation

**Alternativa B revisada**

Automate repeatable operational tasks

**Alternativa C recebida**

Servers, not services

**Alternativa C revisada**

Prefer managing servers for every workload

### Questão 54

**Enunciado recebido**

Which of the following billing timeframes is applied when running a Windows EC2 on-demand instance?

**Enunciado revisado**

What is the billing increment for a standard Windows Server Amazon EC2 On-Demand instance, after the minimum charge for the launch?

### Questão 55

**Enunciado recebido**

Which of the following AWS Identity and Access Management (AWS IAM) Security Tools allows you to review permissions granted to an IAM user?

**Enunciado revisado**

Which IAM feature helps review the AWS services allowed by an IAM user's identity-based policies alongside the user's last recorded access attempts?

**Alternativa D recebida**

AWS Identity and Access Management (IAM) access advisor

**Alternativa D revisada**

IAM Access Advisor (Last Accessed information)

### Questão 56

**Enunciado recebido**

Which AWS serverless service allows you to prepare data for analytics?

**Enunciado revisado**

Which serverless data integration service combines a central metadata catalog, crawlers for discovering schemas, and managed extract, transform, and load (ETL) jobs?

### Questão 57

**Enunciado recebido**

A company using a hybrid cloud would like to store secondary backup copies of the on-premises data. Which Amazon S3 Storage Class would you use for a cost-optimal yet rapid access solution?

**Enunciado revisado**

A company needs to keep secondary backup copies of on-premises data for at least 30 days in objects larger than 128 KiB. It rarely reads these copies, can recreate them if an Availability Zone is lost, and needs immediate access when restoring. Which listed S3 storage class minimizes storage cost for this scenario?

### Questão 59

**Enunciado recebido**

According to the AWS Shared Responsibility Model, which of the following are the responsibilities of AWS? (Select two)

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which tasks does AWS perform for the underlying infrastructure of an Amazon EC2 workload? (Select two)

**Alternativa C recebida**

Encrypting application data

**Alternativa C revisada**

Choosing and applying encryption controls to application data

**Alternativa D recebida**

Network operability

**Alternativa D revisada**

Operating the underlying AWS network infrastructure

### Questão 60

**Enunciado recebido**

A production company would like to establish an AWS managed virtual private network (VPN) service between its on-premises network and AWS. Which item needs to be set up on the company's side?

**Enunciado revisado**

A company will use AWS Site-to-Site VPN to connect its on-premises network to a VPC. Which component must it configure on its own network to terminate the VPN tunnels?

**Alternativa D recebida**

A customer gateway

**Alternativa D revisada**

A customer gateway device

### Questão 61

**Enunciado recebido**

A media company wants to enable customized content suggestions for the users of its movie streaming platform. Which AWS service can provide these personalized recommendations based on historic data?

**Enunciado revisado**

A streaming company wants managed recommendations for movies based on user interaction history, without designing and training its own recommendation model from scratch. Which AWS service is purpose-built for this requirement?

**Alternativa C recebida**

Amazon SageMaker

**Alternativa C revisada**

Amazon SageMaker AI

### Questão 62

**Enunciado recebido**

A Cloud Practitioner would like to deploy identical resources across all AWS regions and accounts using templates while estimating costs. Which AWS service can assist with this task?

**Enunciado revisado**

A team has estimated planned costs with AWS Pricing Calculator. Which AWS service can now deploy a template for the same infrastructure across selected accounts and Regions?

**Alternativa A recebida**

Amazon LightSail

**Alternativa A revisada**

Amazon Lightsail

### Questão 63

**Enunciado recebido**

Which of the following statements is INCORRECT regarding Amazon EBS Elastic Volumes?

**Enunciado revisado**

Which statement is INCORRECT for a single-AZ Amazon EBS volume with Multi-Attach disabled?

**Alternativa A recebida**

Amazon EBS Elastic Volumes can persist data after their termination

**Alternativa A revisada**

The volume can retain data after the attached EC2 instance is terminated

**Alternativa B recebida**

Amazon EBS Elastic Volumes are bound to a specific Availability Zone (AZ)

**Alternativa B revisada**

The volume is created in a specific Availability Zone (AZ)

**Alternativa C recebida**

Amazon EBS Elastic Volumes can be mounted to one instance at a time

**Alternativa C revisada**

The volume can be attached to at most one instance at a time

**Alternativa D recebida**

Amazon EBS Elastic Volumes can be bound to several Availability Zones (AZs)

**Alternativa D revisada**

The same single-AZ volume can be attached to an instance in a different Availability Zone

### Questão 64

**Enunciado recebido**

According to the AWS Shared Responsibility Model, which of the following is both the responsibility of AWS and the customer? (Select two)

**Enunciado revisado**

For a workload running on Amazon EC2, which responsibilities apply to both AWS and the customer at their respective layers under the Shared Responsibility Model? (Select two)

**Alternativa A recebida**

Operating system (OS) configuration

**Alternativa A revisada**

Operating system configuration at the host and guest layers

**Alternativa C recebida**

Disposal of disk drives

**Alternativa C revisada**

Disposal of disk drives in AWS data centers

**Alternativa D recebida**

Customer data

**Alternativa D revisada**

Classifying customer data

### Questão 65

**Enunciado recebido**

The development team at a company manages 300 microservices and it is now trying to automate the code reviews to improve the code quality. Which tool/service is the right fit for this requirement?

**Enunciado revisado**

A development team owns hundreds of microservices. It already has active repository associations in an AWS code review tool and wants to keep using those associations to receive automated recommendations on code changes. Which option matches this existing setup?

**Alternativa C recebida**

Amazon CodeGuru

**Alternativa C revisada**

Amazon CodeGuru Reviewer

## Diagramas didáticos

**Questão 4. Cache de leituras repetidas.**

```mermaid
flowchart LR
  App["Aplicação"] --> Lookup["Consulta ao cache · ElastiCache"]
  Lookup -->|"Encontrou a entrada"| Result["Resposta à aplicação"]
  Lookup -->|"Entrada ausente"| DB["Banco de dados"]
  DB --> Update["Preencher o cache"]
  Update --> Result
```

**Questão 7. Fila entre componentes da aplicação.**

```mermaid
flowchart LR
  Producer["Componente produtor"] --> Queue["Fila do Amazon SQS"]
  Consumer["Componente consumidor"] -->|"Busca mensagens quando está pronto"| Queue
  Queue -->|"Entrega da mensagem"| Consumer
```

**Questão 13. Transferências recorrentes da rede local.**

```mermaid
flowchart LR
  NAS["Armazenamento no data center local"] --> Task["Tarefa do AWS DataSync"]
  Task -->|"Itens alterados em execuções posteriores"| Destination["Destino de armazenamento na AWS"]
```

**Questão 15. Cópia de uma imagem entre Regiões.**

```mermaid
flowchart LR
  subgraph Origin["Região ap-southeast-2"]
    Original["AMI de origem"]
  end
  subgraph Destination["Região eu-south-1"]
    Regional["AMI regional · novo ID"]
    Regional --> Instance["Novas instâncias EC2"]
  end
  Original -->|"Cópia da AMI"| Regional
```

**Questão 56. Catálogo e preparação de dados.**

```mermaid
flowchart LR
  Input["Fontes de dados"] --> Crawler["Crawler do AWS Glue"]
  Crawler -->|"Esquema e metadados"| Catalog["AWS Glue Data Catalog"]
  Input --> Job["Job de ETL do AWS Glue"]
  Catalog --> Job
  Job --> Output["Dados preparados para análise"]
```
