# CLF-C02 · Difícil · Simulado 3

O banco `clf-c02-hard-03-v1` reúne as 65 questões fornecidas para o terceiro simulado Difícil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 278 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 278 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. As tarefas representam a classificação editorial pelos conceitos testados. A questão 5 foi preservada como prática complementar, pois a AWS lista o CodeDeploy fora do escopo do CLF-C02. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 9 | 5 |
| 2 | Segurança e conformidade | 15 | 12 |
| 3 | Tecnologia e serviços | 32 | 34 |
| 4 | Cobrança, preços e suporte | 9 | 14 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-03-v1/1` | 3 (3.3) | C | C | Ajustei a redação sobre contêineres Docker e especifiquei a capacidade EC2 autogerenciada. Corrigi as explicações sobre o plano de controle gerenciado do ECS e o suporte a imagens de contêiner no Lambda. | Amazon ECS, Amazon ECR, AWS Fargate, AWS Lambda | [Tipos de execução e capacidade do Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/capacity-launch-type-comparison.html), [Imagens de contêiner para funções Lambda](https://docs.aws.amazon.com/lambda/latest/dg/images-create.html) | Completa | Revisada |
| 2 | `clf-c02-hard-03-v1/2` | 2 → 4 (4.3) | AD | AD | Remapeei para a tarefa 4.3, que associa Trusted Advisor à otimização de custos. Atualizei a lista de categorias para incluir Excelência operacional e mantive Limites de serviço, nome usado pelo guia para verificações de cotas. | AWS Trusted Advisor, Otimização de custos, Cotas de serviço | [Categorias de verificações do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/get-started-with-aws-trusted-advisor.html#view-check-categories), [Guia do exame CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 3 | `clf-c02-hard-03-v1/3` | 2 (2.2) | BE | BE | Especifiquei as duas proteções comparadas, pois Redshift e a criação de EFS pelo console também podem aplicar criptografia por padrão. Mantive o gabarito e distingui a criptografia em repouso do tráfego em trânsito. | Amazon S3, AWS Storage Gateway, Criptografia em repouso, Criptografia em trânsito | [Criptografia padrão de objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-encryption.html), [Criptografia no AWS Storage Gateway](https://docs.aws.amazon.com/storagegateway/latest/vgw/encryption.html), [Mudanças de segurança padrão do Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/behavior-changes.html), [Criptografia em repouso no Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/encryption-at-rest.html) | Completa | Revisada |
| 4 | `clf-c02-hard-03-v1/4` | 3 (3.2) | AB | AB | Delimitei a questão a serviços com escopo regional para suas cargas padrão e sem escopo global separado. A redação original também admitia WAF, que pode operar nos dois escopos. | Amazon Rekognition, AWS Lambda, AWS WAF, AWS IAM, Amazon CloudFront, Regiões da AWS | [Endpoints regionais do Amazon Rekognition](https://docs.aws.amazon.com/general/latest/gr/rekognition.html), [Endpoints regionais do AWS Lambda](https://docs.aws.amazon.com/general/latest/gr/lambda-service.html), [Escopos global e regional do AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/how-aws-waf-works-resources.html) | Completa | Revisada |
| 5 | `clf-c02-hard-03-v1/5` | 3 (3.8) | B | B | Acrescentei a execução direta por agente para distinguir a ação de implantação da orquestração do CodePipeline e a hospedagem Git do CodeCommit. Mantive a resposta original e sinalizei que o guia atual lista o CodeDeploy fora do escopo do CLF-C02. | AWS CodeDeploy, AWS CodePipeline, AWS CodeCommit, AWS CloudFormation | [Implantações com o AWS CodeDeploy](https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html), [Serviços fora do escopo do exame CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html), [Fluxos de entrega no AWS CodePipeline](https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html), [Repositórios Git no AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/welcome.html) | Completa | Revisada |
| 6 | `clf-c02-hard-03-v1/6` | 2 (2.1) | C | C | Delimitei o cenário ao runtime gerenciado e a alternativa D à rede da própria AWS. O cliente continua responsável pelas opções de rede da sua função e pelos componentes que fornece. | AWS Lambda, Responsabilidade compartilhada, Versões de funções, Runtimes gerenciados | [Versões de funções AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html), [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Atualizações de runtimes no AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/runtimes-update.html), [Acesso do AWS Lambda à VPC do cliente](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html) | Completa | Revisada |
| 7 | `clf-c02-hard-03-v1/7` | 4 (4.1) | D | D | Vinculei o percentual à página oficial de preços de Reserved Instances do EC2 e ao desconto máximo anunciado. O valor de 75% mencionado na explicação da questão 13 foi removido. | Amazon EC2 Reserved Instances, Amazon EC2 Spot Instances, Preços On-Demand | [Preços de Reserved Instances do Amazon EC2](https://aws.amazon.com/ec2/pricing/reserved-instances/pricing/), [Capacidade Spot do Amazon EC2](https://aws.amazon.com/ec2/spot/) | Completa | Revisada |
| 8 | `clf-c02-hard-03-v1/8` | 1 → 2 (2.4) | B | B | Corrigi o nome do serviço para AWS WAF e remapeei para a tarefa 2.4, que lista o WAF entre os serviços de segurança. | AWS WAF, Correspondência geográfica, AWS Shield | [Correspondência geográfica no AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-geo-match.html), [Guia do exame CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 9 | `clf-c02-hard-03-v1/9` | 4 (4.2) | C | C | Enunciado, alternativas e gabarito preservados. | Amazon CloudWatch, Métricas de cobrança, us-east-1 | [Métricas de cobrança no Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html) | Completa | Revisada |
| 10 | `clf-c02-hard-03-v1/10` | 3 (3.6) | C | C | Especifiquei o endpoint de site intencionalmente público, a página inicial, a falha de permissão e as configurações que admitem a política de acesso público pretendida. A indisponibilidade genérica poderia ter diversas causas, incluindo configurações de acesso público e erros de hospedagem. | Amazon S3, Hospedagem de site estático, Política de bucket, SSE-S3 | [Permissões para hospedagem de site no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteAccessPermissionsReqd.html), [Endpoints de site do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteEndpoints.html) | Completa | Revisada |
| 11 | `clf-c02-hard-03-v1/11` | 3 (3.2) | A | A | Esclareci que o CloudFormation pode provisionar a infraestrutura de destino e que o AWS DMS atende à parte de bancos de dados. A migração completa depende dos serviços e das cargas envolvidos. | Regiões da AWS, Migração entre regiões, AWS CloudFormation, AWS DMS | [Regiões e zonas de disponibilidade na AWS](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html), [Cópia de AMIs entre regiões](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/CopyingAMIs.html), [Provisionamento com o AWS CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html), [Migração de bancos com o AWS DMS](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html) | Completa | Revisada |
| 12 | `clf-c02-hard-03-v1/12` | 3 → 2 (2.3) | A | A | Delimitei a política à lista explícita de ações em uma instrução baseada em identidade. A gramática permite NotAction em outras instruções. Remapeei para a tarefa 2.3, sobre gerenciamento de acesso. | AWS IAM, Políticas baseadas em identidade, Effect, Action, NotAction | [Gramática das políticas JSON do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_grammar.html), [Elemento Action em políticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_action.html), [Guia do exame CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 13 | `clf-c02-hard-03-v1/13` | 4 (4.1) | C | C | Delimitei a comparação ao preço de capacidade ociosa e à ausência de compromisso de prazo. Removi a garantia de que instâncias On-Demand nunca são interrompidas e o percentual de RI que divergia da questão 7. | Amazon EC2 Spot Instances, Amazon EC2 Reserved Instances, Capacidade ociosa, Preços On-Demand | [Capacidade Spot do Amazon EC2](https://aws.amazon.com/ec2/spot/), [Preços On-Demand do Amazon EC2](https://aws.amazon.com/ec2/pricing/on-demand/), [Preços de Reserved Instances do Amazon EC2](https://aws.amazon.com/ec2/pricing/reserved-instances/pricing/) | Completa | Revisada |
| 14 | `clf-c02-hard-03-v1/14` | 1 (1.1) | C | C | Enunciado, alternativas e gabarito preservados. | Agilidade, Elasticidade, Benefícios da nuvem | [Benefícios da computação em nuvem](https://aws.amazon.com/what-is-cloud-computing/) | Completa | Revisada |
| 15 | `clf-c02-hard-03-v1/15` | 1 (1.2) | C | C | Identifiquei o tópico operações como código, associado explicitamente ao pilar Excelência operacional. | AWS Well-Architected Framework, Excelência operacional, Infraestrutura como código | [Operações como código no AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/prepare.html), [Pilares do AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html) | Completa | Revisada |
| 16 | `clf-c02-hard-03-v1/16` | 3 (3.6) | C | C | Distingui a classe dedicada Glacier Flexible Retrieval das camadas opcionais de arquivo do Intelligent-Tiering. Delimitei a recuperação sem tarifa à modalidade em massa. | Amazon S3 Glacier Flexible Retrieval, S3 Intelligent-Tiering, Classes de armazenamento S3, Recuperação em massa | [Classes de armazenamento S3 Glacier](https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html), [Opções de recuperação de arquivos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html), [Camadas da classe S3 Intelligent-Tiering](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html) | Completa | Revisada |
| 17 | `clf-c02-hard-03-v1/17` | 3 (3.7) | A | A | Delimitei a alternativa D à posição de articulações do corpo inteiro. O Rekognition fornece orientação facial, que a formulação genérica poderia confundir com estimativa de pose de corpo inteiro. | Amazon Rekognition, Detecção de rótulos, Análise facial | [Rótulos para objetos e cenas do Amazon Rekognition](https://docs.aws.amazon.com/rekognition/latest/dg/labels.html), [Orientação de rosto no Amazon Rekognition](https://docs.aws.amazon.com/rekognition/latest/dg/faces-detect-images.html) | Completa | Revisada |
| 18 | `clf-c02-hard-03-v1/18` | 3 (3.4) | D | D | Acrescentado o contexto de armazenamento em memória e da diferença entre DynamoDB e o cache opcional DAX. | Amazon ElastiCache, In-memory data store, Database caching | [Amazon ElastiCache](https://aws.amazon.com/elasticache/) | Completa | Revisada |
| 19 | `clf-c02-hard-03-v1/19` | 3 (3.3) | B | B | Enunciado limitado ao destino direto da notificação de evento de criação de objeto, pois uma integração indireta via EventBridge pode acionar uma tarefa do ECS. | Amazon S3 event notifications, AWS Lambda, Amazon SQS, Amazon EventBridge | [Usar o Lambda com o S3](https://docs.aws.amazon.com/lambda/latest/dg/with-s3.html), [Destinos de notificações de eventos do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-how-to-event-types-and-destinations.html) | Completa | Revisada |
| 20 | `clf-c02-hard-03-v1/20` | 1 (1.1) | C | C | Gabarito mantido e modelos diferenciados pelo nível de abstração. | Cloud service models, SaaS, PaaS, IaaS, FaaS | [Tipos de computação em nuvem](https://aws.amazon.com/types-of-cloud-computing/) | Completa | Revisada |
| 21 | `clf-c02-hard-03-v1/21` | 1 → 4 (4.3) | A | A | Identificado o AWS Knowledge Center no AWS re:Post e reenquadrada a questão na tarefa 4.3, sobre recursos técnicos e opções de suporte. | AWS Knowledge Center, AWS re:Post, Technical support resources | [Obter suporte no Console de Gerenciamento](https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/getting-support.html), [Recursos técnicos e opções do AWS Support no guia CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 22 | `clf-c02-hard-03-v1/22` | 2 (2.1) | B | B | Enunciado esclarece a proteção padrão automática. A AWS opera os serviços gerenciados e o cliente decide quais recursos adicionais contratar e como configurá-los. | Shared Responsibility Model, AWS Shield Standard, AWS Shield Advanced, AWS WAF | [AWS Shield](https://aws.amazon.com/shield/), [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) | Completa | Revisada |
| 23 | `clf-c02-hard-03-v1/23` | 3 (3.6) | A | A | Critério ajustado para disponibilidade de projeto. A documentação contabiliza o Glacier Flexible Retrieval após a restauração e distingue essa medida do SLA. | Amazon S3 storage classes, Designed availability, Availability Zones, Archive retrieval | [Comparação das classes de armazenamento do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html) | Completa | Revisada |
| 24 | `clf-c02-hard-03-v1/24` | 1 → 3 (3.5) | A | A | Enunciado explicita o concentrador e dispensa malha completa. Reenquadramento na tarefa 3.5, que trata de redes. | AWS Transit Gateway, VPC peering, Hybrid connectivity | [O que é um gateway de trânsito](https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html) | Completa | Revisada |
| 25 | `clf-c02-hard-03-v1/25` | 3 (3.6) | D | D | Atualizado o nome da classe para EFS IA, explicita-se o tipo Regional e a frequência de acesso nos arquivos de auditoria. | Amazon EFS, EFS Infrequent Access, EFS Regional, EFS One Zone | [Classes de armazenamento e tipos de sistema de arquivos do EFS](https://docs.aws.amazon.com/efs/latest/ug/features.html) | Completa | Revisada |
| 26 | `clf-c02-hard-03-v1/26` | 3 (3.6) | B | B | Especificada a exclusão sem ID de versão, pois a exclusão permanente de uma versão específica e regras de ciclo de vida podem remover a cópia que seria recuperada. | Amazon S3 Versioning, Delete markers, Object recovery, S3 Lifecycle | [Versionamento do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html), [Exclusão de versões de objetos](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DeletingObjectVersions.html) | Completa | Revisada |
| 27 | `clf-c02-hard-03-v1/27` | 3 (3.5) | D | D | Gabarito mantido. A explicação descreve a resposta de DNS e a dependência de verificações de integridade. | Amazon Route 53, Failover routing, DNS health checks, Active-passive | [Políticas de roteamento do Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html), [Roteamento de failover](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-failover.html) | Completa | Revisada |
| 28 | `clf-c02-hard-03-v1/28` | 1 (1.3) | D | D | Gabarito mantido com referência à capacidade formal do framework. | AWS Cloud Adoption Framework, Business perspective, Strategy management | [Perspectiva de Negócios do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/business-perspective.html), [Capacidades fundamentais do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html) | Completa | Revisada |
| 29 | `clf-c02-hard-03-v1/29` | 4 (4.2) | CDF | CDF | Enunciado esclarece que a seleção é restrita às alternativas. A documentação lista também a categoria Savings Plans. | AWS Budgets, Cost budget, Usage budget, Reservation budget, Savings Plans budget | [Tipos de orçamento do AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/custom-budgets.html) | Completa | Revisada |
| 30 | `clf-c02-hard-03-v1/30` | 4 (4.2) | D | D | Exige pagadores independentes para eliminar a ambiguidade causada por unidades de faturamento, que permitem faturas separadas em uma organização com pagador comum. | AWS Billing, Consolidated billing, AWS Organizations, AWS Invoice Configuration, Payer account | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Visualizar as faturas da AWS](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/getting-viewing-bill.html), [Preferências de fatura e unidades de faturamento](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/invoice-configuration.html) | Completa | Revisada |
| 31 | `clf-c02-hard-03-v1/31` | 3 (3.3) | B | B | Gabarito mantido. A explicação distingue a imagem de origem dos demais parâmetros de inicialização. | Amazon EC2, Amazon Machine Image, Block device mapping, Amazon EBS | [Imagens de máquina da Amazon](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html) | Completa | Revisada |
| 32 | `clf-c02-hard-03-v1/32` | 2 (2.1) | BE | BE | Distrator sobre acesso de funcionários da AWS foi limitado aos controles da infraestrutura operada pela AWS. Atualização do sistema operacional especifica o SO convidado. | Shared Responsibility Model, Guest operating system, Amazon EC2, AWS IAM | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Boas práticas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) | Completa | Revisada |
| 33 | `clf-c02-hard-03-v1/33` | 3 (3.7) | C | C | A questão pressupõe acesso existente, pois a AWS fechou o Amazon Kendra a novos clientes em 30 de julho de 2026. A alteração mantém o gabarito do cenário e leva em conta o ciclo de vida do serviço. | Amazon Kendra, Enterprise search, Document indexing, Amazon Bedrock Knowledge Bases | [O que é o Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/dg/what-is-kendra.html), [Disponibilidade do Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html) | Completa | Revisada |
| 34 | `clf-c02-hard-03-v1/34` | 3 (3.3) | AB | AB | Removida a duplicidade entre a alternativa B e o antigo distrator C, que descreviam redução no número de instâncias. O novo distrator trata do limite mínimo. | Amazon EC2 Auto Scaling, Scale out, Scale in, Desired capacity, Horizontal scaling | [Grupos do EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-groups.html), [Escalabilidade dinâmica do EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scale-based-on-demand.html) | Completa | Revisada |
| 35 | `clf-c02-hard-03-v1/35` | 4 (4.1) | BE | BE | As opções B e E especificam a camada padrão de snapshots e o volume de dados acessados no EFS. A opção C explicita a diferença entre a capacidade provisionada do volume e os blocos armazenados nos snapshots. | Amazon EBS, Amazon EFS, AWS Backup, Snapshots incrementais | [Funcionamento dos snapshots do EBS](https://docs.aws.amazon.com/ebs/latest/userguide/how_snapshots_work.html), [Preços de snapshots no nível Archive](https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-archive-pricing.html), [Preços do Amazon EFS](https://aws.amazon.com/efs/pricing/) | Completa | Revisada |
| 36 | `clf-c02-hard-03-v1/36` | 3 (3.4) | C | C | O enunciado especifica uma réplica voltada a consultas na mesma região. A justificativa registra que réplicas entre regiões também podem apoiar a recuperação de desastres. | Amazon RDS, Read Replicas, Multi-AZ, Recuperação de desastre | [Réplicas de leitura no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html), [Réplicas do RDS entre regiões](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.XRgn.html), [Instância RDS Multi-AZ com um standby](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html) | Completa | Revisada |
| 37 | `clf-c02-hard-03-v1/37` | 4 (4.2) | B | B | A opção B identifica o CUR 2.0, a versão recomendada pela AWS. A explicação diferencia a granularidade dos dados da cadência de entrega. | AWS Data Exports, CUR 2.0, AWS Cost Explorer, AWS Budgets, AWS Pricing Calculator | [AWS Data Exports e CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/what-is-data-exports.html), [Granularidade e configuração das exportações](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-data-query.html), [Entrega de exportações no Amazon S3](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-export-delivery.html) | Completa | Revisada |
| 38 | `clf-c02-hard-03-v1/38` | 2 (2.1) | DE | DE | A opção A esclarece o escopo da configuração e torna explícito que o controle atravessa camadas da AWS e do cliente. | Responsabilidade compartilhada, Amazon EC2, Amazon S3 | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) | Completa | Revisada |
| 39 | `clf-c02-hard-03-v1/39` | 2 (2.3) | D | D | A antiga opção B usava soft token como se fosse distinto de autenticador virtual. A nova opção explica a diferença com uma passkey. O enunciado especifica o código temporário exigido. | AWS IAM, MFA, TOTP, Passkeys e chaves de segurança | [Tipos de MFA no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) | Completa | Revisada |
| 40 | `clf-c02-hard-03-v1/40` | 3 (3.5) | D | D | A grafia de AWS CloudFormation foi corrigida e a explicação diferencia a CDN do endpoint de transferência do S3. | Amazon CloudFront, Amazon S3, CDN, S3 Transfer Acceleration | [Distribuição de conteúdo no CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Transfer Acceleration para buckets S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html), [O que é AWS CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html) | Completa | Revisada |
| 41 | `clf-c02-hard-03-v1/41` | 3 (3.6) | CD | CD | O enunciado delimita as opções nativas de armazenamento em blocos para o EC2. O item sobre ECS reconhece que suas tarefas podem usar volumes EBS. | Armazenamento em blocos, EC2 Instance Store, Amazon EBS, Amazon EFS, Amazon S3 | [Armazenamento de instância do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html), [Volumes de bloco do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html), [Volumes do Amazon EBS em tarefas do Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ebs-volumes.html) | Completa | Revisada |
| 42 | `clf-c02-hard-03-v1/42` | 3 (3.3) | B | B | A explicação explicita que, ao copiar uma AMI, a cópia recebe outro identificador na região de destino. | Amazon EC2, Amazon Machine Image, Escopo regional | [Imagens de máquina da Amazon](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html), [Copiar uma AMI](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/CopyingAMIs.html) | Completa | Revisada |
| 43 | `clf-c02-hard-03-v1/43` | 2 → 3 (3.5) | D | D | A pergunta foi para o domínio 3 por tratar de conectividade e especifica a ausência de internet gateway ou NAT gateway. A explicação distingue os dois tipos aplicáveis ao S3. | Amazon VPC, Amazon S3, Gateway endpoint, AWS PrivateLink | [Gateway endpoints para o Amazon S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html), [AWS PrivateLink para Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/privatelink-interface-endpoints.html), [Guia CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 44 | `clf-c02-hard-03-v1/44` | 3 → 4 (4.1) | BE | BE | A pergunta foi para o domínio 4 por avaliar preços. O arredondamento obsoleto de 100 ms foi substituído pelo de 1 ms, com memória e arquitetura no cálculo de computação. | AWS Lambda, Precificação sob demanda, GB-segundos | [Preços do AWS Lambda](https://aws.amazon.com/lambda/pricing/), [Guia CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 45 | `clf-c02-hard-03-v1/45` | 2 → 4 (4.3) | C | C | O AWS Health Dashboard é tema explícito do domínio 4, tarefa 4.3, do guia CLF-C02. A explicação especifica que o painel fornece orientação sobre a ação. | AWS Health, Saúde da conta, Amazon EBS | [Eventos da conta no painel do AWS Health](https://docs.aws.amazon.com/health/latest/ug/aws-health-account-views.html), [Guia CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 46 | `clf-c02-hard-03-v1/46` | 3 (3.2) | A | A | O enunciado especifica a perda de uma zona em uma arquitetura de região única. Várias instâncias na mesma zona podem cobrir falhas isoladas. | Amazon EC2, Regiões da AWS, Zonas de disponibilidade, Alta disponibilidade | [Regiões e zonas para o Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) | Completa | Revisada |
| 47 | `clf-c02-hard-03-v1/47` | 3 (3.8) | B | B | O enunciado exige que a empresa já possa solicitar um dispositivo. A opção B usa o nome do dispositivo, cuja venda a novos clientes foi encerrada em novembro de 2025. | AWS Snowball Edge, Transferência offline, Migração de dados | [O que é AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html), [Histórico de disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/doc-history.html) | Completa | Revisada |
| 48 | `clf-c02-hard-03-v1/48` | 2 (2.3) | CE | CE | As opções C e E seguem a orientação atual de usar MFA para pessoas e atualizar chaves de longo prazo quando necessário. Credenciais temporárias têm preferência. | AWS IAM, Privilégio mínimo, MFA, Credenciais temporárias | [Boas práticas de segurança no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Tipos de MFA no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) | Completa | Revisada |
| 49 | `clf-c02-hard-03-v1/49` | 2 (2.2) | D | D | O enunciado explicita que a dispensa de autorização prévia depende da política da AWS, da elegibilidade e da titularidade das cargas de trabalho. | Política de testes de segurança da AWS, Serviços elegíveis, Amazon Inspector | [Política de testes de segurança na AWS](https://aws.amazon.com/security/penetration-testing/), [Política de testes de carga e estresse na AWS](https://aws.amazon.com/ec2/testing/) | Completa | Revisada |
| 50 | `clf-c02-hard-03-v1/50` | 3 (3.6) | A | A | O enunciado delimita o cache aos discos locais e aceita a perda de dados em uma parada. O EBS também pode atender a casos de cache, dependendo dos requisitos. | EC2 Instance Store, Amazon EBS, Cache, Armazenamento temporário | [Armazenamento de instância do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html), [Volumes de bloco do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html) | Completa | Revisada |
| 51 | `clf-c02-hard-03-v1/51` | 3 (3.6) | D | D | O enunciado esclarece que se trata de novos objetos e de esforço operacional. A explicação registra o versionamento obrigatório nos dois buckets e a solução para objetos existentes. | Amazon S3, S3 Cross-Region Replication, S3 Same-Region Replication, S3 Versioning | [Replicação de objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html), [Requisitos da replicação no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html) | Completa | Revisada |
| 52 | `clf-c02-hard-03-v1/52` | 3 (3.5) | BE | BE | Distingue o retorno de conexões rastreadas pelo grupo de segurança e explicita que a primeira regra correspondente determina o resultado na ACL da sub-rede. | Grupos de segurança, ACL de rede, Stateful, Stateless | [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html), [Rastreamento de conexões em grupos de segurança](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html), [ACLs de rede da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) | Completa | Revisada |
| 53 | `clf-c02-hard-03-v1/53` | 2 → 1 (1.3) | CD | CD | Restringe a pergunta a um cliente apto a usar Snowball Edge, fechado a novos clientes desde 7 de novembro de 2025. Classifica o item pela seleção de serviços de migração. | Migração de dados, AWS DMS, AWS Snowball Edge, Conectividade híbrida | [Introdução ao AWS DMS](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html), [Transferência de dados com AWS Snowball](https://aws.amazon.com/snowball/), [Disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html) | Completa | Revisada |
| 54 | `clf-c02-hard-03-v1/54` | 3 (3.4) | C | C | Especifica data warehouse gerenciado para distinguir o serviço projetado para OLAP do uso eventual de SQL analítico em outros bancos. | Amazon Redshift, Data warehouse, OLAP, SQL | [Amazon Redshift como data warehouse](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) | Completa | Revisada |
| 55 | `clf-c02-hard-03-v1/55` | 2 → 3 (3.8) | D | D | Especifica a coleta de arquivos de log sem código de envio próprio. A questão avalia a escolha de serviço de monitoramento de servidores locais e de instâncias EC2. | Amazon CloudWatch Logs, Agente do CloudWatch, AWS CloudTrail, Nuvem híbrida | [Coleta com o agente do CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html), [Introdução ao CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 56 | `clf-c02-hard-03-v1/56` | 3 (3.6) | D | D | Explicita que são objetos raramente recuperados, permite a espera da restauração em massa e pede menor custo de armazenamento, preservando a distinção com o Glacier Flexible Retrieval e o Tape Gateway. | Classes do Amazon S3, S3 Glacier Deep Archive, Retenção, Restauração de objetos | [Classes de armazenamento do Amazon S3](https://aws.amazon.com/s3/storage-classes/), [Prazos de restauração de objetos arquivados](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html) | Completa | Revisada |
| 57 | `clf-c02-hard-03-v1/57` | 3 (3.6) | A | A | Diferencia a localização dos dados do EFS Regional da origem dos clientes NFS. O acesso entre VPCs e Regiões tem pré-requisitos de conectividade e montagem. | Amazon EFS Regional, Montagem NFS, Conectividade privada, Zonas de Disponibilidade | [Destinos de montagem do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/accessing-fs.html), [Montar EFS a partir de outra VPC ou Região](https://docs.aws.amazon.com/efs/latest/ug/mount-fs-different-vpc.html) | Completa | Revisada |
| 58 | `clf-c02-hard-03-v1/58` | 2 (2.4) | D | D | Esclarece que o GuardDuty detecta e gera findings, sem generalizar a detecção para prevenção automática. | Amazon GuardDuty, Detecção de ameaças, Telemetria, Findings | [Detecção de ameaças com Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html) | Completa | Revisada |
| 59 | `clf-c02-hard-03-v1/59` | 4 (4.3) | A | A | Atualiza a alternativa com o nome Business Support+ e explica que a proteção de custos depende da elegibilidade dos recursos e dos encargos. | AWS Shield Advanced, Proteção contra DDoS, Créditos de cobrança, Planos de suporte | [Preços e benefícios do AWS Shield Advanced](https://aws.amazon.com/shield/pricing/), [Proteção contra DDoS com AWS Shield](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html) | Completa | Revisada |
| 60 | `clf-c02-hard-03-v1/60` | 1 → 3 (3.2) | A | A | Classifica pelo objetivo da prova sobre Regiões, Zonas de Disponibilidade e infraestrutura global. | Infraestrutura global da AWS, Região AWS, Zonas de Disponibilidade, Amazon VPC | [Regiões e Zonas de Disponibilidade](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 61 | `clf-c02-hard-03-v1/61` | 3 (3.5) | CE | CE | Delimita a terminação diretamente na VPC para justificar o VGW. AWS também oferece outras opções de terminação, como Transit Gateway e Cloud WAN. | AWS Site-to-Site VPN, Virtual private gateway, Customer gateway, Conectividade híbrida | [Componentes de uma AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html) | Completa | Revisada |
| 62 | `clf-c02-hard-03-v1/62` | 3 (3.2) | BC | BC | Define alta disponibilidade pelo armazenamento em múltiplas zonas na configuração padrão. Distingue EFS Regional, EFS One Zone e a modalidade EBS Multi-AZ. | Alta disponibilidade, Zonas de Disponibilidade, Amazon EFS Regional, Amazon DynamoDB, Amazon EBS Multi-AZ | [Classes Regionais e One Zone do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/features.html), [Introdução ao Amazon DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html), [Volumes Amazon EBS Multi-AZ](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html) | Completa | Revisada |
| 63 | `clf-c02-hard-03-v1/63` | 1 → 4 (4.2) | AE | AE | Substitui a promessa de cobrir todas as instâncias sem configuração por recomendações nativas em conta habilitada. Usa as verificações e os pré-requisitos atuais e classifica a questão em gerenciamento de custos. | AWS Cost Explorer, AWS Trusted Advisor, Dimensionamento de instâncias, Otimização de custos | [Recomendações de dimensionamento no Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-rightsizing.html), [Verificações de custo do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 64 | `clf-c02-hard-03-v1/64` | 2 (2.2) | B | B | Limita a cobertura aos tipos de recurso que têm registro configurado e distingue estado do recurso em AWS Config de ações registradas pelo CloudTrail. | AWS Config, Histórico de configuração, Conformidade, AWS CloudTrail | [Configurações de recursos registradas pelo AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html) | Completa | Revisada |
| 65 | `clf-c02-hard-03-v1/65` | 4 (4.2) | BC | BC | Limita a ativação separada às tags que exigem ativação manual e explica a exceção awsApplication. Distingue a regra por recurso da possibilidade de vários valores em recursos diferentes. | Tags de alocação de custos, AWS Billing, AWS Cost Explorer, Ativação de tags | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Estratégias para tags de recursos](https://docs.aws.amazon.com/tag-editor/latest/userguide/best-practices-and-strats.html), [Tags de alocação geradas pela AWS](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/aws-tags.html), [Ativação de tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html) | Completa | Revisada |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

A startup runs its proprietary application on docker containers. As a Cloud Practitioner, which AWS service would you recommend so that the startup can run containers and still have access to the underlying servers?

**Enunciado revisado**

A startup runs its proprietary application in Docker containers. As a Cloud Practitioner, which AWS service would you recommend so that the startup can run containers and still have access to the underlying servers?

### Questão 3

**Enunciado recebido**

Which of the following AWS services have data encryption automatically enabled? (Select two)?

**Enunciado revisado**

Which two AWS services provide the following built-in protections for their respective resources: automatic server-side encryption at rest for newly uploaded bucket objects, and encryption in transit between a hybrid storage gateway and AWS storage? (Select two)

### Questão 4

**Enunciado recebido**

Which of the following AWS services are regional in scope? (Select two)

**Enunciado revisado**

For their standard workloads, which two of these services use regional endpoints and offer no separate global scope for their own resources? (Select two)

### Questão 5

**Enunciado recebido**

Which AWS service can be used to automate code deployment to Amazon Elastic Compute Cloud (Amazon EC2) instances as well as on-premises instances?

**Enunciado revisado**

Which AWS service can be used to automate code deployment directly to Amazon Elastic Compute Cloud (Amazon EC2) instances as well as on-premises instances using a deployment agent?

### Questão 6

**Enunciado recebido**

Under the AWS Shared Responsibility Model, which of the following is the responsibility of a customer regarding AWS Lambda?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which task belongs to a customer deploying an AWS Lambda function using an AWS-managed runtime?

**Alternativa D recebida**

Configure networking infrastructure for the AWS Lambda functions

**Alternativa D revisada**

Configure the underlying AWS-managed networking infrastructure for AWS Lambda

### Questão 7

**Enunciado recebido**

Compared to the on-demand instance prices, what is the highest possible discount offered for reserved instances (RI)?

**Enunciado revisado**

What maximum discount does the Amazon EC2 Reserved Instances pricing page advertise compared with On-Demand Instance pricing? (Choose the percentage.)

### Questão 8

**Alternativa B recebida**

Amazon WAF

**Alternativa B revisada**

AWS WAF

### Questão 10

**Enunciado recebido**

An IT company has deployed a static website on Amazon Simple Storage Service (Amazon S3), but the website is still inaccessible. As a Cloud Practioner, which of the following solutions would you suggest to address this issue?

**Enunciado revisado**

An IT company has configured the Amazon S3 website endpoint for a site intended for public access and uploaded the index page using SSE-S3. The website returns Access Denied for that page. The account and bucket settings permit the intended public access policy. Which change addresses the issue?

### Questão 12

**Enunciado recebido**

AWS Identity and Access Management (AWS IAM) policies are written as JSON documents. Which of the following are mandatory elements of an IAM policy?

**Enunciado revisado**

In a JSON statement of an AWS IAM identity-based permissions policy, the applicable operations are listed explicitly, without using NotAction. Which pair of elements must the statement contain?

### Questão 13

**Enunciado recebido**

A research group wants to provision an Amazon Elastic Compute Cloud (Amazon EC2) instance for a flexible application that can be interrupted. As a Cloud Practitioner, which of the following would you recommend as the MOST cost-optimal option?

**Enunciado revisado**

A research group wants to provision an Amazon Elastic Compute Cloud (Amazon EC2) instance for a flexible application that can be interrupted. Which purchasing option offers discounted spare capacity for this workload without a term commitment?

### Questão 15

**Enunciado recebido**

Which pillar of the AWS Well-Architected Framework recommends maintaining infrastructure as code (IaC)?

**Enunciado revisado**

Which pillar of the AWS Well-Architected Framework treats operations as code and recommends using infrastructure as code (IaC) to make operations repeatable?

### Questão 16

**Enunciado recebido**

As a Cloud Practitioner, which Amazon Simple Storage Service (Amazon S3) storage class would you recommend for data archival?

**Enunciado revisado**

Which Amazon S3 storage class should you select explicitly for rarely accessed archives that can wait for an asynchronous restore and need a bulk retrieval option, without automatic tiering?

### Questão 17

**Alternativa D recebida**

Human pose detection

**Alternativa D revisada**

Detect full-body skeletal joint positions in a photo

### Questão 19

**Enunciado recebido**

Which AWS service can be used to execute code triggered by new files being uploaded to Amazon Simple Storage Service (Amazon S3)?

**Enunciado revisado**

Which AWS service can directly receive an Amazon Simple Storage Service (Amazon S3) event notification when a new object is uploaded and execute your code without managing servers?

### Questão 21

**Enunciado recebido**

A development team is looking for a forum where the most frequent questions and requests from AWS customers are listed along with AWS provided solutions.  Which AWS forum/service can be used for troubleshooting an issue or checking for a solution?

**Enunciado revisado**

A development team wants to troubleshoot a technical issue by reading AWS-authored articles that answer frequently asked customer questions. Where can the team find those articles?

**Alternativa A recebida**

AWS Knowledge Center

**Alternativa A revisada**

AWS Knowledge Center on AWS re:Post

### Questão 22

**Enunciado recebido**

As per the AWS Shared Responsibility Model, Security and Compliance is a shared responsibility between AWS and the customer. Which of the following security services/utilities falls under the purview of AWS under the AWS Shared Responsibility Model?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which AWS offering provides baseline protection against common DDoS attacks automatically, without a customer subscription or custom traffic rules?

### Questão 23

**Enunciado recebido**

Which Amazon Simple Storage Service (Amazon S3) storage class offers the lowest availability?

**Enunciado revisado**

Which of the following Amazon Simple Storage Service (Amazon S3) storage classes has the lowest designed availability, according to the AWS storage class comparison?

### Questão 24

**Enunciado recebido**

An organization maintains separate Amazon Virtual Private Clouds (Amazon VPC) for each of its departments. With expanding business, the organization now wants to connect all Amazon Virtual Private Clouds (Amazon VPC) for better departmental collaboration. Which AWS service will help the organization tackle the issue effectively?

**Enunciado revisado**

An organization maintains separate Amazon Virtual Private Clouds (Amazon VPCs) for its departments. As the company grows, it wants to connect the VPCs through a central routing hub that avoids a full mesh of connections. Which AWS service meets this requirement?

### Questão 25

**Enunciado recebido**

Which of the following use cases is best suited for Amazon EFS Standard-Infrequent Access (EFS Standard-IA) storage class?

**Enunciado revisado**

Which of the following use cases is best suited for the EFS Infrequent Access (EFS IA) storage class on an Amazon EFS Regional file system?

**Alternativa D recebida**

Storing files in an accessible location to satisfy audit requirements

**Alternativa D revisada**

Storing infrequently accessed files in a readily accessible location to satisfy audit requirements

### Questão 26

**Enunciado recebido**

Which of the following is the best way to protect your data from accidental deletion on Amazon S3?

**Enunciado revisado**

Which Amazon S3 feature lets you recover an object after an accidental delete that did not specify a version ID?

### Questão 29

**Enunciado recebido**

Which budget types can be created under AWS Budgets (Select three)?

**Enunciado revisado**

Which of the following are budget types that can be created in AWS Budgets? (Select three)

### Questão 30

**Enunciado recebido**

An e-commerce company uses AWS Cloud and would like to receive separate invoices for development and production environments. As a Cloud Practioner, which of the following solutions would you recommend for this use-case?

**Enunciado revisado**

An e-commerce company wants development and production to be billed independently, with a separate payer and invoice for each environment. The company can manage AWS accounts without a shared payer. Which option meets these requirements?

**Alternativa D recebida**

Create separate AWS accounts for development and production environments to receive separate invoices

**Alternativa D revisada**

Create separate, independently billed AWS accounts for development and production to receive separate invoices

### Questão 32

**Alternativa A recebida**

Ensuring AWS employees cannot access customer data

**Alternativa A revisada**

Managing AWS personnel access controls for the underlying AWS-operated infrastructure

**Alternativa B recebida**

Operating system patches and updates of an Amazon Elastic Compute Cloud (Amazon EC2) instance

**Alternativa B revisada**

Patching and updating the guest operating system of an Amazon Elastic Compute Cloud (Amazon EC2) instance

### Questão 33

**Enunciado recebido**

A leading research firm needs to access information available in old patents and documents (such as PDFs, Text Files, Word documents, etc) present in its huge knowledge base. The firm is looking for a powerful search tool that can dig into these knowledge resources and return the most relevant files/documents. Which of the following is the correct service to address this requirement?

**Enunciado revisado**

A research firm with existing access to all listed services needs a managed enterprise search index for its collection of patents and documents, including PDFs, text files, and Word documents. Which AWS service is designed to index those documents and return relevant results?

### Questão 34

**Enunciado recebido**

Which of the following statements are CORRECT about the AWS Auto Scaling group? (Select two)

**Enunciado revisado**

Which statements are correct about an Amazon EC2 Auto Scaling group configured with a dynamic scaling policy that adjusts the number of instances? (Select two)

**Alternativa C recebida**

Auto Scaling group scales down and reduces the number of Amazon EC2 instances to match a decrease in demand

**Alternativa C revisada**

The group can scale in below its configured minimum capacity whenever demand drops

### Questão 35

**Alternativa B recebida**

Amazon Elastic Block Store (Amazon EBS) Snapshots are stored incrementally, which means you are billed only for the changed blocks stored

**Alternativa B revisada**

In the standard tier, after the first Amazon EBS snapshot, subsequent snapshots of the same volume are incremental and add storage charges for new or changed blocks.

**Alternativa C recebida**

Amazon Elastic Block Store (Amazon EBS) Snapshot storage pricing is based on the amount of space your data consumes in Amazon Elastic Block Store (Amazon EBS)

**Alternativa C revisada**

Amazon EBS snapshot storage charges always equal the rate charged for the volume’s currently provisioned capacity.

**Alternativa E recebida**

You will pay a fee each time you read from or write data stored on the Amazon Elastic File System (Amazon EFS) - Infrequent Access storage class

**Alternativa E revisada**

Reads and writes to data in the Amazon EFS Infrequent Access storage class incur a data access charge.

### Questão 36

**Enunciado recebido**

What is the primary benefit of deploying an Amazon Relational Database Service (Amazon RDS) database in a Read Replica configuration?

**Enunciado revisado**

What is the primary benefit of deploying an Amazon Relational Database Service (Amazon RDS) read replica to offload read traffic from the primary database in the same AWS Region?

### Questão 37

**Alternativa B recebida**

AWS Cost & Usage Report (AWS CUR)

**Alternativa B revisada**

AWS Cost and Usage Report 2.0 (CUR 2.0) through AWS Data Exports

### Questão 38

**Alternativa A recebida**

Configuration Management is the responsibility of the customer

**Alternativa A revisada**

Configuration management, including configuration of AWS infrastructure devices, is exclusively the customer's responsibility.

### Questão 39

**Enunciado recebido**

A financial services enterprise plans to enable Multi-Factor Authentication (MFA) for its employees. For ease of travel, they prefer not to use any physical devices to implement Multi-Factor Authentication (MFA). Which of the below options is best suited for this use case?

**Enunciado revisado**

A financial services enterprise plans to enable multi-factor authentication (MFA) for IAM users. Its employees need to generate six-digit time-based codes in an existing smartphone app without carrying a separate hardware token. Which option meets these requirements?

**Alternativa B recebida**

Soft Token Multi-Factor Authentication (MFA) device

**Alternativa B revisada**

Passkey

### Questão 40

**Alternativa C recebida**

Use Amazon CloudFormation to improve the performance of your website

**Alternativa C revisada**

Use AWS CloudFormation to improve the performance of your website

### Questão 41

**Enunciado recebido**

Which of the following AWS services offer block-level storage? (Select two)

**Enunciado revisado**

Which of the following AWS storage options provide block devices directly to Amazon EC2 instances? (Select two)

### Questão 43

**Enunciado recebido**

Which AWS service will you use to privately connect your virtual private cloud (VPC) to Amazon Simple Storage Service (Amazon S3)?

**Enunciado revisado**

Which AWS networking resource connects workloads in a VPC privately to Amazon S3 without requiring an internet gateway or a NAT gateway?

### Questão 44

**Enunciado recebido**

AWS Lambda pricing is based on which of the following criteria? (Select two)

**Enunciado revisado**

Which of the following criteria are used to price standard on-demand AWS Lambda invocations? (Select two)

### Questão 46

**Enunciado recebido**

Which of the following improves the availability for a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances?

**Enunciado revisado**

How can a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances remain available during the loss of one Availability Zone while staying in a single AWS Region?

### Questão 47

**Enunciado recebido**

Which AWS service will you use if you have to move large volumes of on-premises data to AWS Cloud from a remote location with limited bandwidth?

**Enunciado revisado**

A company that is already eligible to order AWS devices for offline data migration needs to move a large volume of on-premises data to AWS. The remote site has too little bandwidth to meet the deadline. Which option lets the company ship an AWS device containing the data?

**Alternativa B recebida**

AWS Snowball

**Alternativa B revisada**

AWS Snowball Edge

### Questão 48

**Alternativa C recebida**

Rotate credentials regularly

**Alternativa C revisada**

Update IAM user access keys when needed for use cases that require long-term credentials.

**Alternativa E recebida**

Enable multi-factor authentication (MFA) for all users

**Alternativa E revisada**

Require multi-factor authentication (MFA) for human users.

### Questão 49

**Enunciado recebido**

A cyber-security agency uses AWS Cloud and wants to carry out security assessments on its own AWS infrastructure without any prior approval from AWS. Which of the following describes/facilitates this practice?

**Enunciado revisado**

Under the AWS customer security testing policy, which term describes a customer-led security assessment of its own workloads on eligible AWS services without prior approval from AWS?

### Questão 50

**Enunciado recebido**

A research lab wants to optimize the caching capabilities for its scientific computations application running on Amazon Elastic Compute Cloud (Amazon EC2) instances. Which Amazon Elastic Compute Cloud (Amazon EC2) storage option is best suited for this use-case?

**Enunciado revisado**

A research lab runs scientific computations on Amazon EC2 instances and wants a rebuildable cache on disks physically attached to the host. The cached data does not need to survive an instance stop or termination. Which storage option fits?

### Questão 51

**Enunciado recebido**

A financial services company must meet compliance requirements that mandate storing multiple copies of data in geographically distant locations. As the company uses Amazon Simple Storage Service (Amazon S3) as its main storage service, which of the following represents the MOST resource-efficient solution for this use-case?

**Enunciado revisado**

A financial services company stores data in Amazon S3 and must keep copies in two specified AWS Regions. The company wants newly written eligible objects to replicate automatically without managing custom copy jobs. Which option meets these requirements with the least operational effort?

### Questão 53

**Enunciado recebido**

Which of the following AWS services specialize in data migration from on-premises to AWS Cloud? (Select two)

**Enunciado revisado**

A company that can already order AWS devices for offline data transfer needs to migrate databases and bulk data from its on-premises environment to AWS. Which services specialize in these migrations? (Select two)

### Questão 54

**Enunciado recebido**

Which AWS service can be used for online analytical processing?

**Enunciado revisado**

Which AWS service is designed as a managed data warehouse for online analytical processing (OLAP) with complex SQL queries over large datasets?

### Questão 55

**Enunciado recebido**

An IT company has a hybrid cloud architecture and it wants to centralize the server logs for its Amazon Elastic Compute Cloud (Amazon EC2) instances and on-premises servers. Which of the following is the MOST effective for this use-case?

**Enunciado revisado**

An IT company wants to centralize server and application log files from its Amazon EC2 instances and on-premises servers without maintaining custom forwarding code. Which option is the MOST effective?

### Questão 56

**Enunciado recebido**

A medical device company is looking for a durable and cost-effective way of storing their historic data. Due to compliance requirements, the data must be stored for 10 years. Which AWS Storage solution will you suggest?

**Enunciado revisado**

A medical device company needs to retain historical objects for 10 years. The data is rarely retrieved, and a restore taking up to 48 hours is acceptable. Which option provides the lowest-cost Amazon S3 storage class for this workload?

### Questão 57

**Enunciado recebido**

Which of the following statements is correct regarding the Amazon Elastic File System (Amazon EFS) storage service?

**Enunciado revisado**

Which statement describes where Amazon EC2 instances can access a Regional Amazon EFS file system when the required private network connectivity and mount settings are in place?

### Questão 59

**Alternativa D recebida**

AWS Shield Advanced is a free service for AWS Business Support plan

**Alternativa D revisada**

AWS Shield Advanced is a free service for the AWS Business Support+ plan

### Questão 61

**Enunciado recebido**

Which of the following are components of an AWS Site-to-Site VPN? (Select two)

**Enunciado revisado**

Which of the following are components of an AWS Site-to-Site VPN that terminates directly on a VPC? (Select two)

### Questão 62

**Enunciado recebido**

Which AWS services/features support High Availability by default? (Select two)

**Enunciado revisado**

Which options provide built-in high availability by storing data across multiple Availability Zones in their standard configurations? (Select two)

### Questão 63

**Enunciado recebido**

An IT company is on a cost-optimization spree and wants to identify all Amazon Elastic Compute Cloud (Amazon EC2) instances that are under-utilized. Which AWS services can be used off-the-shelf to address this use-case without needing any manual configurations? (Select two)

**Enunciado revisado**

A company wants built-in recommendations for underused Amazon EC2 instances. Its account has the required support and cost optimization features enabled. Which tools can surface these recommendations without building custom metric analysis? (Select two)

### Questão 65

**Alternativa C recebida**

You must activate both AWS generated tags and user-defined tags separately before they can appear in Cost Explorer or on a cost allocation report

**Alternativa C revisada**

For tags that require manual activation, AWS-generated tags and user-defined tags are activated separately before they appear in Cost Explorer or a cost allocation report

## Diagramas didáticos

**Questão 19. Execução automática após o envio de um objeto.**

```mermaid
flowchart LR
  Upload["Novo objeto"] --> Bucket["Bucket S3"]
  Bucket -->|"Notificação de criação"| Function["Função Lambda"]
  Function --> Result["Processamento do objeto"]
```

**Questão 24. Conectividade centralizada das VPCs.**

```mermaid
flowchart LR
  A["VPC do departamento A"] --- TGW["AWS Transit Gateway"]
  B["VPC do departamento B"] --- TGW
  TGW --- C["VPC do departamento C"]
  TGW --- D["VPC do departamento D"]
```

**Questão 36. Réplica de leitura no Amazon RDS.**

```mermaid
flowchart LR
  App["Aplicação"]
  App -->|"Gravações"| Primary["Instância primária"]
  Primary -->|"Replicação assíncrona"| Replica["Read Replica"]
  App -->|"Consultas de leitura"| Replica
```

**Questão 51. Replicação do Amazon S3 entre Regiões.**

```mermaid
flowchart LR
  subgraph RegionA["Região AWS A"]
    Source["Bucket de origem versionado"]
  end
  subgraph RegionB["Região AWS B"]
    Target["Bucket de destino versionado"]
  end
  Source -->|"Replicação assíncrona de objetos elegíveis"| Target
```

**Questão 55. Coleta de logs de servidores em nuvem híbrida.**

```mermaid
flowchart LR
  EC2["Amazon EC2 com agente CloudWatch"] --> Logs["Amazon CloudWatch Logs"]
  OnPrem["Servidor local com agente CloudWatch"] --> Logs
  Logs --> Search["Busca e análise de logs"]
```
