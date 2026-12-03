# CLF-C02 · Difícil · Simulado 6

O banco `clf-c02-hard-06-v1` reúne as 65 questões fornecidas para o sexto simulado Difícil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 275 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 275 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. As tarefas representam a classificação editorial pelos conceitos testados. As questões 17, 21 e 40 foram preservadas como prática complementar. O guia do CLF-C02 lista AWS Elemental MediaConvert, AWS CodeArtifact e AWS Wavelength fora do escopo do exame. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 14 | 6 |
| 2 | Segurança e conformidade | 12 | 17 |
| 3 | Tecnologia e serviços | 32 | 34 |
| 4 | Cobrança, preços e suporte | 7 | 8 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-06-v1/1` | 4 (4.3) | CE | CE | Atualizei os benefícios para os planos atuais e mantive C e E. O TAM designado está disponível também no Unified Operations. O enunciado usa o Basic Support e diferencia o AWS Countdown Premium do suporte geral. | AWS Support, Gerente técnico de conta, AWS Trusted Advisor, AWS Countdown | [Benefícios do Enterprise Support](https://docs.aws.amazon.com/awssupport/latest/user/enterprise-support-sign-up.html), [Equipe do AWS Unified Operations](https://docs.aws.amazon.com/awssupport/latest/user/unified-operations-team.html), [Comparação de planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/), [Verificações do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html), [Planos do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) | Completa | Revisada |
| 2 | `clf-c02-hard-06-v1/2` | 3 (3.1) | A | A | Atualizei o catálogo para AWS Solutions Library e distingui o local para descobrir implantações prontas do motor que provisiona os recursos. Padronizei o nome do recurso de visualização AWS Quick Sight. | AWS Solutions Library, Implantação de referência, AWS CloudFormation | [Catálogo AWS Solutions Library](https://aws.amazon.com/solutions/), [Exemplo de solução com guia de implantação](https://docs.aws.amazon.com/solutions/latest/landing-zone-accelerator-on-aws/) | Completa | Revisada |
| 3 | `clf-c02-hard-06-v1/3` | 3 (3.3) | B | B | Separei previsão de demanda de ajuste reativo. Especifiquei a métrica de mensagens pendentes por instância, adequada para acompanhamento de meta. | Amazon EC2 Auto Scaling, Escalabilidade preditiva, Acompanhamento de meta | [Escalabilidade preditiva no Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html) | Completa | Revisada |
| 4 | `clf-c02-hard-06-v1/4` | 3 (3.8) | A | A | Delimitei o caso a quem já possui um dispositivo Snowball Edge compatível, conforme a disponibilidade atual. Atualizei AppStream 2.0 para Amazon WorkSpaces Applications. | AWS OpsHub, AWS Snowball Edge, Transferência de dados | [Gerenciamento de dispositivos com AWS OpsHub](https://docs.aws.amazon.com/snowball/latest/developer-guide/aws-opshub.html), [Disponibilidade do AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) | Completa | Revisada |
| 5 | `clf-c02-hard-06-v1/5` | 3 (3.3) | AE | AE | Substituí a promessa genérica de não precisar conhecer a infraestrutura por benefícios verificáveis. Incluí a camada de ambientes de trabalho e a escalabilidade dos ambientes com balanceamento de carga. | AWS Elastic Beanstalk, Implantação gerenciada, Ambientes web e de trabalho, Preços | [Introdução ao Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html), [Preços do AWS Elastic Beanstalk](https://aws.amazon.com/elasticbeanstalk/pricing/), [Ambientes de trabalho do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features-managing-env-tiers.html) | Completa | Revisada |
| 6 | `clf-c02-hard-06-v1/6` | 4 (4.2) | C | C | Especifiquei o uso de histórico de cobrança, para distinguir a previsão de uma estimativa de arquitetura. A janela de 12 meses é um requisito do cenário. | AWS Cost Explorer, Previsão de gastos, Histórico de custos | [Análise de custos e uso no Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Previsões no Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-forecast.html) | Completa | Revisada |
| 7 | `clf-c02-hard-06-v1/7` | 3 (3.4) | A | A | Preservei a pergunta e o gabarito. Os comentários agora descrevem os modelos de dados e o papel do Neptune Database sem números de dimensionamento desnecessários. | Amazon Neptune, Grafos de conhecimento, Modelos de dados | [Visão geral do Amazon Neptune](https://docs.aws.amazon.com/neptune/latest/userguide/intro.html) | Completa | Revisada |
| 8 | `clf-c02-hard-06-v1/8` | 3 (3.5) | A | A | Especifiquei transporte dedicado sem depender da internet pública. A criptografia pode ser usada em conexões compatíveis, por exemplo com MACsec, e o VPN pode complementar o Direct Connect. | AWS Direct Connect, Conectividade híbrida, VPN Site-to-Site, MACsec | [Visão geral do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [MACsec no AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/MACsec.html) | Completa | Revisada |
| 9 | `clf-c02-hard-06-v1/9` | 3 (3.6) | B | B | Delimitei a escolha a um sistema de arquivos primário independente de um bucket do S3. O Amazon S3 Files oferece acesso NFS a objetos em buckets, e o EBS Multi-Attach continua oferecendo acesso em blocos. | Amazon EFS, NFS, Armazenamento compartilhado, Amazon S3 Files | [Visão geral do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [Recursos e classes do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/features.html), [Visão geral do Amazon S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files.html) | Completa | Revisada |
| 10 | `clf-c02-hard-06-v1/10` | 1 (1.2) | A | A | Acrescentei tolerância ao tempo de restauração, porque apenas o RPO de algumas horas não define a estratégia. O comentário diferencia o RPO do RTO. | Recuperação de desastres, Backup e restauração, RPO, RTO | [Estratégias de recuperação de desastres](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) | Completa | Revisada |
| 11 | `clf-c02-hard-06-v1/11` | 2 (2.4) | CE | CE | Restringi a pergunta às regras de tráfego de rede da VPC. O S3 também pode usar CIDR em condições de políticas, o que não é o mecanismo perguntado. | CIDR, Grupos de segurança, ACLs de rede | [Regras de grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html), [ACLs de rede da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) | Completa | Revisada |
| 12 | `clf-c02-hard-06-v1/12` | 3 (3.3) | D | D | Especifiquei o pipeline nativo de imagens e a dependência de fluxos locais compatíveis. Padronizei os nomes oficiais do AWS Systems Manager e do EC2 Image Builder. | EC2 Image Builder, Imagens de máquina, AMIs, Pipeline de imagens | [Visão geral do EC2 Image Builder](https://docs.aws.amazon.com/imagebuilder/latest/userguide/what-is-image-builder.html), [Criação e distribuição de imagens com EC2 Image Builder](https://docs.aws.amazon.com/imagebuilder/latest/userguide/how-image-builder-works.html) | Completa | Revisada |
| 13 | `clf-c02-hard-06-v1/13` | 3 → 2 (2.2) | B | B | Especifiquei o principal que chamou a API, que também pode ser uma sessão de função. Reclassifiquei para segurança e conformidade pelo objetivo de auditoria. | AWS CloudTrail, Auditoria, Principal do IAM, Grupo de segurança | [Visão geral do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html), [Identidade de quem origina o evento no CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 14 | `clf-c02-hard-06-v1/14` | 1 (1.1) | DE | DE | Explicitei dois objetivos diferentes: reduzir o tempo de provisionamento inicial e ajustar automaticamente a capacidade após o lançamento. | Agilidade, Elasticidade, Vantagens da nuvem | [Elasticidade e agilidade da nuvem](https://aws.amazon.com/what-is-cloud-computing/), [Escalabilidade preditiva no Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 15 | `clf-c02-hard-06-v1/15` | 1 → 4 (4.3) | B | B | Identifiquei diagramas e padrões de referência como artefatos procurados. Reclassifiquei para identificação de recursos técnicos no guia oficial. | AWS Architecture Center, Arquiteturas de referência, Padrões de projeto | [AWS Architecture Center](https://aws.amazon.com/architecture/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 16 | `clf-c02-hard-06-v1/16` | 1 (1.1) | C | C | Especifiquei uma aplicação pronta e diferenciei a manutenção do software de configurações, acessos e dados que continuam sob controle do cliente. | SaaS, PaaS, IaaS, Modelos de serviço em nuvem | [Modelos de serviços em nuvem](https://aws.amazon.com/types-of-cloud-computing/) | Completa | Revisada |
| 17 | `clf-c02-hard-06-v1/17` | 3 (3.7) | C | C | Atualizei a alternativa C para AWS Elemental MediaConvert, indicado pela AWS para substituir o Amazon Elastic Transcoder, encerrado em 13 de novembro de 2025. O cenário especifica transcodificação de arquivos de vídeo para um novo fluxo. A questão passa a ser prática complementar porque o MediaConvert consta expressamente fora do escopo atual do CLF-C02. | AWS Elemental MediaConvert, Transcodificação de vídeo, Amazon S3, Fim de suporte | [Visão geral do AWS Elemental MediaConvert](https://docs.aws.amazon.com/mediaconvert/latest/ug/what-is.html), [Encerramento do Amazon Elastic Transcoder](https://aws.amazon.com/blogs/media/support-for-amazon-elastic-transcoder-ending-soon/), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) | Completa | Revisada |
| 18 | `clf-c02-hard-06-v1/18` | 1 → 3 (3.8) | B | B | O WorkSpaces é provisionado em Regiões compatíveis, embora o acesso dos usuários possa ocorrer a partir de vários locais. O enunciado foi corrigido para avaliar a modalidade de desktop dedicado WorkSpaces Personal. | Amazon WorkSpaces Personal, Desktop como serviço, Regiões da AWS | [Visão geral do Amazon WorkSpaces](https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html), [Acesso a desktops WorkSpaces pelo navegador](https://docs.aws.amazon.com/workspaces/latest/userguide/amazon-workspaces-web-access.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 19 | `clf-c02-hard-06-v1/19` | 3 (3.8) | C | C | Substituída a promessa de capacidade ilimitada por uma frota crescente, sujeita às cotas do serviço. Device Gateway é um componente do AWS IoT Core. | AWS IoT Core, IoT, MQTT, Broker de mensagens | [Visão geral do AWS IoT Core](https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html), [Protocolos do AWS IoT Core](https://docs.aws.amazon.com/iot/latest/developerguide/protocols.html), [Regiões e cotas do AWS IoT Core](https://docs.aws.amazon.com/general/latest/gr/iot-core.html) | Completa | Revisada |
| 20 | `clf-c02-hard-06-v1/20` | 3 (3.4) | A | A | O requisito de cache compatível com a API do DynamoDB para leituras repetidas com consistência eventual distingue DAX de ElastiCache e de cache HTTP. | DynamoDB Accelerator, Cache em memória, Consistência eventual | [Amazon DynamoDB Accelerator](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html), [Comportamento do cache DynamoDB Accelerator](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.concepts.html), [Consistência de leituras no DynamoDB Accelerator](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html) | Completa | Revisada |
| 21 | `clf-c02-hard-06-v1/21` | 3 (3.8) | A | A | O CodeArtifact permanece como resposta e está explicitamente fora do escopo no guia do CLF-C02. A explicação registra o encerramento do CodeStar e distingue repositório de pacotes, Git e serviço de build. | AWS CodeArtifact, Dependências de software, Repositório de pacotes | [Visão geral do AWS CodeArtifact](https://docs.aws.amazon.com/codeartifact/latest/ug/welcome.html), [AWS CodeArtifact com Maven](https://docs.aws.amazon.com/codeartifact/latest/ug/using-maven.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html), [Serviços encerrados, incluindo AWS CodeStar](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) | Completa | Revisada |
| 22 | `clf-c02-hard-06-v1/22` | 3 (3.8) | AB | AB | As alternativas certas especificam a verificação da capacidade mínima do grupo e a origem das métricas exibidas. A resolução explica a diferença entre verificações do ELB e do EC2. | Elastic Beanstalk, Verificações de integridade, Amazon CloudWatch, Elastic Load Balancing | [Relatório básico do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.healthstatus.html), [Relatório aprimorado do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/health-enhanced.html) | Completa | Revisada |
| 23 | `clf-c02-hard-06-v1/23` | 3 (3.6) | C | C | Foram explicitadas as leituras raras, a tolerância ao prazo de restauração e a comparação da tarifa de armazenamento. O prazo de recuperação varia conforme a modalidade solicitada. | Arquivamento de longo prazo, Classe de armazenamento, Restauração de objetos | [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Opções de restauração de arquivos do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html) | Completa | Revisada |
| 24 | `clf-c02-hard-06-v1/24` | 3 (3.4) | D | D | O cenário explicita a preservação do modelo relacional e da interface MySQL. A resolução considera a versão e os recursos do mecanismo em vez de prometer compatibilidade irrestrita. | Amazon Aurora, MySQL, Banco de dados relacional | [Visão geral do Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html), [Versões do Amazon Aurora MySQL](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.Updates.html) | Completa | Revisada |
| 25 | `clf-c02-hard-06-v1/25` | 3 (3.2) | BD | BD | Especificadas Regiões padrão e a proteção dos enlaces de infraestrutura entre AZs. A resolução distingue criptografia de enlace de proteções de aplicação como TLS. As alternativas também esclarecem a hierarquia entre AZ e Região. | Região, Zona de Disponibilidade, Criptografia de enlace | [Regiões e Zonas de Disponibilidade](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Camadas de criptografia na rede da AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/encryption-best-practices/encryption-strategy-in-aws.html), [Isolamento de falhas entre Zonas de Disponibilidade](https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html) | Completa | Revisada |
| 26 | `clf-c02-hard-06-v1/26` | 3 (3.8) | B | B | Registrados o encerramento do CodeStar em julho de 2024 e a retomada da disponibilidade do CodeCommit para novos clientes em novembro de 2025. | AWS CodeCommit, Git, Controle de versão | [Controle de versão Git com AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/welcome.html), [Histórico de disponibilidade do AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/history.html), [Serviços encerrados, incluindo AWS CodeStar](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) | Completa | Revisada |
| 27 | `clf-c02-hard-06-v1/27` | 2 (2.2) | D | D | O cenário passa a avaliar variações na taxa de chamadas de API em relação a um padrão aprendido. O CloudTrail Insights não compara a contagem de recursos com um limite fixo definido pelo cliente. | AWS CloudTrail Insights, Eventos de gerenciamento, Taxa de chamadas de API | [Detecção de anomalias com CloudTrail Insights](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html), [Consulta aos eventos do CloudTrail Insights](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-insights-events-console.html) | Completa | Revisada |
| 28 | `clf-c02-hard-06-v1/28` | 3 (3.7) | A | A | A questão agora pede a ingestão e a leitura independente de registros, função do serviço de fluxo. EMR e Redshift também podem processar ou consumir dados de streaming. | Amazon Kinesis Data Streams, Ingestão de eventos, Consumidores independentes | [Ingestão de eventos com Amazon Kinesis Data Streams](https://docs.aws.amazon.com/streams/latest/dev/introduction.html), [Consumidores independentes do Amazon Kinesis Data Streams](https://docs.aws.amazon.com/streams/latest/dev/enhanced-consumers.html), [Ingestão de streaming no Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-streaming-ingestion.html) | Completa | Revisada |
| 29 | `clf-c02-hard-06-v1/29` | 2 (2.4) | C | C | A conexão com estado e a associação às interfaces da instância distinguem grupos de segurança de ACLs da sub-rede. | Grupo de segurança, Interface de rede, Filtro com estado, ACL de rede | [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) | Completa | Revisada |
| 30 | `clf-c02-hard-06-v1/30` | 2 (2.3) | BD | BD | O distrator C foi delimitado à falsa delegação por MFA. A resolução mantém MFA para a entrada raiz e indica credenciais temporárias e privilégio mínimo como práticas apropriadas. | AWS IAM, Funções entre contas, Privilégio mínimo, Autenticação multifator | [Práticas recomendadas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Funções do AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html), [Autenticação multifator no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) | Completa | Revisada |
| 31 | `clf-c02-hard-06-v1/31` | 3 (3.4) | BD | BD | Enunciado, alternativas e gabarito preservados. | NoSQL, Banco de grafos, Banco de documentos | [Banco de grafos Amazon Neptune](https://docs.aws.amazon.com/neptune/latest/userguide/intro.html), [Bancos de dados NoSQL na AWS](https://aws.amazon.com/nosql/), [Banco de documentos Amazon DocumentDB](https://docs.aws.amazon.com/documentdb/latest/devguide/what-is.html) | Completa | Revisada |
| 32 | `clf-c02-hard-06-v1/32` | 1 → 3 (3.8) | A | A | Atualizado o nome Amazon WorkSpaces Applications. A publicação de aplicativos individuais distingue o serviço de desktops dedicados no WorkSpaces Personal, que também pode oferecer acesso pelo navegador. | Amazon WorkSpaces Applications, Streaming de aplicativos, Amazon WorkSpaces Personal | [Transmissão de aplicativos com WorkSpaces Applications](https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html), [Histórico do Amazon WorkSpaces Applications](https://docs.aws.amazon.com/appstream2/latest/developerguide/doc-history.html), [Visão geral do Amazon WorkSpaces](https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html) | Completa | Revisada |
| 33 | `clf-c02-hard-06-v1/33` | 3 (3.8) | C | C | O enunciado distingue um grupo de recursos definido por consulta das tags usadas como critério e dos grupos de contas gerenciados pelo AWS Organizations. | AWS Resource Groups, Tags, Automação operacional | [Introdução ao AWS Resource Groups](https://docs.aws.amazon.com/ARG/latest/userguide/gettingstarted.html) | Completa | Revisada |
| 34 | `clf-c02-hard-06-v1/34` | 2 (2.4) | D | D | Nomeada a oferta de postura AWS Security Hub CSPM e esclarecido o papel do AWS Security Hub. O enunciado pede detecção direta de ameaças usando sinais de atividade. | Amazon GuardDuty, Detecção de ameaças, Achados de segurança | [Detecção de ameaças com Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html), [Avaliação de postura com AWS Security Hub CSPM](https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html) | Completa | Revisada |
| 35 | `clf-c02-hard-06-v1/35` | 3 (3.5) | C | C | Diferencia a criação de uma rede isolada da conectividade a serviços, das políticas de firewall e da resolução de nomes. | Amazon VPC, Rede virtual, Sub-redes | [Visão geral do Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | Completa | Revisada |
| 36 | `clf-c02-hard-06-v1/36` | 3 (3.8) | B | B | Delimita o caso ao consumo independente e à exclusão de cada mensagem após o processamento. A retenção tem prazo, a entrega pode ser repetida e tópicos SNS FIFO podem arquivar e reproduzir mensagens. | Amazon SQS, Fila de mensagens, Acoplamento reduzido, Retenção | [Visão geral do Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html), [Tempo limite de visibilidade do SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html), [Cotas e retenção de mensagens no SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html) | Completa | Revisada |
| 37 | `clf-c02-hard-06-v1/37` | 1 → 4 (4.3) | A | A | Usa o nome atual da equipe, o canal oficial e o domínio 4.3. O caso avalia encaminhamento de suspeitas de abuso, e a alternativa B menciona um cargo de forma genérica. | AWS Trust & Safety, Denúncia de abuso, Canais de suporte | [Canal oficial para relatar suspeita de abuso de recursos AWS](https://aws.amazon.com/security/vulnerability-reporting/), [Recebimento de denúncias pela equipe AWS Trust & Safety](https://docs.aws.amazon.com/abuse-signal/latest/userguide/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 38 | `clf-c02-hard-06-v1/38` | 1 (1.1) | C | C | Separa o ajuste dinâmico de capacidade de um dimensionamento pontual. O pico diário explica a aquisição e a devolução de recursos. | Elasticidade, Demanda variável, Escalabilidade horizontal, Dimensionamento | [Agilidade e elasticidade na nuvem](https://aws.amazon.com/what-is-cloud-computing/), [Capacidade sob demanda na nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 39 | `clf-c02-hard-06-v1/39` | 4 (4.1) | BE | BE | Distingue ausência de tarifa de orquestração de serviços gratuitos. A cobrança de IPv4 público abrange endereços ociosos e em uso. | AWS Auto Scaling, AWS Elastic Beanstalk, Preço dos serviços, IPv4 público | [Preços do AWS Elastic Beanstalk](https://aws.amazon.com/elasticbeanstalk/pricing/), [Preços do AWS Auto Scaling](https://aws.amazon.com/autoscaling/pricing/), [Preços de IPv4 público do Amazon VPC](https://aws.amazon.com/vpc/pricing/) | Completa | Revisada |
| 40 | `clf-c02-hard-06-v1/40` | 3 (3.2) | D | D | Delimita a rede a operadoras participantes e evita prometer uma latência fixa. Marca o Wavelength como prática complementar fora do escopo oficial. | AWS Wavelength, Rede de operadora, Computação na borda, Baixa latência | [Visão geral do AWS Wavelength](https://docs.aws.amazon.com/wavelength/latest/developerguide/what-is-wavelength.html), [Lista oficial de serviços fora do escopo da prova CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) | Completa | Revisada |
| 41 | `clf-c02-hard-06-v1/41` | 2 (2.3) | AC | AC | Distingue limites de permissões de concessões. Usa a terminologia atual de controles e preserva a responsabilidade do cliente pela operação das cargas. | AWS Control Tower, SCP, Landing zone, Permissões | [Políticas de controle de serviço no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html), [Visão geral do AWS Control Tower](https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html), [Controles do AWS Control Tower](https://docs.aws.amazon.com/controltower/latest/controlreference/controls.html) | Completa | Revisada |
| 42 | `clf-c02-hard-06-v1/42` | 4 (4.3) | AE | AE | Remove a contagem antiga de planos. As alternativas distinguem atendimento humano personalizado de recursos de autoatendimento, suporte a conta e cobrança e informações de integridade. | AWS Basic Support, AWS Health Dashboard, Suporte de conta e cobrança | [Suporte de conta e cobrança](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/billing-get-answers.html), [Planos de suporte da AWS](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Visão geral do AWS Health](https://docs.aws.amazon.com/health/latest/ug/what-is-aws-health.html), [Comparação de planos de suporte da AWS](https://aws.amazon.com/premiumsupport/plans/) | Completa | Revisada |
| 43 | `clf-c02-hard-06-v1/43` | 1 → 2 (2.1) | D | D | Delimita a responsabilidade às atualizações do sistema convidado em uma instância EC2 provisionada diretamente. Todos os serviços da lista deixam responsabilidades específicas com o cliente. | Responsabilidade compartilhada, Amazon EC2, Sistema operacional convidado | [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html), [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 44 | `clf-c02-hard-06-v1/44` | 3 (3.7) | C | C | Delimita o uso do Forecast a clientes existentes e mantém o conteúdo como estudo de séries temporais. A orientação atual do Kendra também distingue clientes existentes. | Amazon Forecast, Séries temporais, Previsão de demanda | [Visão geral e disponibilidade do Amazon Forecast](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.html), [Domínio de tráfego web do Amazon Forecast](https://docs.aws.amazon.com/forecast/latest/dg/webtraffic-domain.html), [Mudança de disponibilidade do Amazon Kendra](https://docs.aws.amazon.com/kendra/latest/dg/kendra-availability-change.html) | Completa | Revisada |
| 45 | `clf-c02-hard-06-v1/45` | 3 (3.3) | B | B | Especifica memória como gargalo e pergunta pela categoria, evitando depender de uma geração ou arquitetura de processador. | Amazon EC2, Instâncias otimizadas para memória, Cache em memória | [Instâncias do EC2 otimizadas para memória](https://docs.aws.amazon.com/ec2/latest/instancetypes/mo.html), [Categorias de instâncias do Amazon EC2](https://docs.aws.amazon.com/ec2/latest/instancetypes/instance-types.html) | Completa | Revisada |
| 46 | `clf-c02-hard-06-v1/46` | 2 (2.4) | A | A | Usa a terminologia atual do KMS. O requisito de chave visível na conta com auditoria distingue chaves gerenciadas pela AWS das chaves de propriedade da AWS. | AWS KMS, Chaves gerenciadas pela AWS, Chaves de propriedade da AWS, AWS CloudTrail | [Tipos de chaves no AWS KMS](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html), [Auditoria do AWS KMS com o CloudTrail](https://docs.aws.amazon.com/kms/latest/developerguide/logging-using-cloudtrail.html), [Criptografia em repouso do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/EncryptionAtRest.html) | Completa | Revisada |
| 47 | `clf-c02-hard-06-v1/47` | 2 (2.1) | AD | AD | Especifica o EC2 ao atribuir ao cliente as atualizações do sistema convidado. Reconhece os padrões de proteção do S3 e preserva a atribuição das permissões ao cliente. | Responsabilidade compartilhada, Controles compartilhados, Treinamento, Atualizações de segurança | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) | Completa | Revisada |
| 48 | `clf-c02-hard-06-v1/48` | 1 → 2 (2.1) | D | D | Delimita o runtime gerenciado no modo Auto e distingue a infraestrutura de rede da conectividade que o cliente pode configurar na função. | AWS Lambda, Dependências, Runtime gerenciado, Responsabilidade compartilhada | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Responsabilidade por atualizações de runtime do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/runtime-management-configure-settings.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 49 | `clf-c02-hard-06-v1/49` | 3 (3.6) | B | B | Define o critério como movimentação automática para objetos elegíveis e corrige a contagem para três camadas automáticas e duas opcionais. | S3 Intelligent-Tiering, Padrões de acesso variáveis, Camadas de armazenamento | [Funcionamento do S3 Intelligent-Tiering](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html), [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/) | Completa | Revisada |
| 50 | `clf-c02-hard-06-v1/50` | 3 → 4 (4.2) | B | B | Delimita a alocação a recursos etiquetáveis e cobranças elegíveis. Registra que os relatórios consomem tags ativadas e que custos compartilhados ou não etiquetáveis podem exigir outra regra. | Tags de alocação de custos, AWS Billing and Cost Management, Departamentos e projetos | [Tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [Ativação de tags de alocação de custos](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 51 | `clf-c02-hard-06-v1/51` | 3 (3.7) | C | C | Usa a marca AWS Quick Sight anunciada em novembro de 2026 e limita o acesso aos clientes compatíveis. Atualiza a alternativa D para Amazon SageMaker AI. | AWS Quick Sight, Inteligência de negócios, Painéis interativos | [Painéis e relatórios no AWS Quick Sight](https://docs.aws.amazon.com/quick/latest/userguide/working-with-dashboards.html), [Mudança de nome para AWS Quick e AWS Quick Sight](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) | Completa | Revisada |
| 52 | `clf-c02-hard-06-v1/52` | 4 (4.1) | A | A | Delimita a pergunta aos planos que cobrem EC2. O guia atual também lista Database Savings Plans e SageMaker AI Savings Plans, usados como alternativas para outros tipos de carga. | Compute Savings Plans, EC2 Instance Savings Plans, Amazon EC2, Compromisso de gasto | [Tipos de Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/plan-types.html) | Completa | Revisada |
| 53 | `clf-c02-hard-06-v1/53` | 1 → 3 (3.2) | BD | BD | Delimita os critérios aos requisitos de localização e latência. Proximidade é uma pista, e a comparação pode usar latência medida. Classifica pela tarefa da prova sobre escolha da Região. | Regiões AWS, Residência de dados, Latência, Zonas de Disponibilidade | [Proteção e residência de dados na AWS](https://aws.amazon.com/compliance/data-protection/), [Regiões e Zonas de Disponibilidade](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Escolha de local conforme os requisitos de rede](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf04-bp06.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 54 | `clf-c02-hard-06-v1/54` | 3 → 2 (2.2) | B | B | Especifica estado e histórico de recursos cujo registro já estava ativo. A tarefa de auditoria distingue AWS Config dos eventos de atividade de usuário registrados pelo CloudTrail. | AWS Config, Histórico de configuração, AWS CloudTrail, Auditoria | [Registro de configurações com AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Registro de tipos de recurso no AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/stop-start-recorder.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 55 | `clf-c02-hard-06-v1/55` | 3 → 2 (2.3) | BC | BC | Limita o enunciado ao login direto de um usuário IAM existente e mantém as letras. A recomendação atual para pessoas é federação com credenciais temporárias e MFA. | Usuário do IAM, Console de Gerenciamento da AWS, MFA, Credenciais temporárias | [Login no console com usuário do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_sign-in.html), [Autenticação multifator no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html), [Boas práticas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 56 | `clf-c02-hard-06-v1/56` | 1 (1.2) | D | D | Explicita desempenho como o objetivo da seleção de recursos, pois o pilar Otimização de custos também pode recomendar dimensionamento. Usa a versão atual do guia do pilar. | AWS Well-Architected Framework, Eficiência de desempenho, Seleção de recursos | [Pilar Eficiência de desempenho](https://docs.aws.amazon.com/wellarchitected/latest/framework/performance-efficiency.html) | Completa | Revisada |
| 57 | `clf-c02-hard-06-v1/57` | 2 (2.4) | C | C | Usa a nomenclatura atual de pacote de proteção (web ACL), distingue associação direta e especifica APIs REST do API Gateway e GraphQL do AppSync. A resposta é um subconjunto de recursos compatíveis. | AWS WAF, Pacote de proteção (web ACL), Amazon CloudFront, Recursos regionais | [Recursos que aceitam proteção do AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-associating-aws-resource.html), [Proteção do AWS WAF no Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/distribution-web-awswaf.html) | Completa | Revisada |
| 58 | `clf-c02-hard-06-v1/58` | 3 (3.3) | C | C | Especifica que a imagem pronta reduz instalação inicial. A hospedagem por blueprint não elimina as responsabilidades de manutenção da instância nem da aplicação. | Amazon Lightsail, WordPress, Blueprint, Servidor virtual | [Blueprint WordPress do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-launch-and-configure-wordpress.html), [Visão geral do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/what-is-amazon-lightsail.html) | Completa | Revisada |
| 59 | `clf-c02-hard-06-v1/59` | 1 (1.2) | C | C | Inclui Sustentabilidade entre os seis pilares e distingue o questionário de revisão das verificações do Trusted Advisor e da orientação humana do TAM. | AWS Well-Architected Tool, AWS Well-Architected Framework, Revisão de arquitetura, Lentes | [Visão geral do AWS Well-Architected Tool](https://docs.aws.amazon.com/wellarchitected/latest/userguide/tool.html), [Visão geral do AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html) | Completa | Revisada |
| 60 | `clf-c02-hard-06-v1/60` | 2 (2.2) | B | B | Delimita o padrão ao histórico e às novas trilhas. Reconhece a categoria de atividade de rede oferecida pelo serviço atual. | AWS CloudTrail, Eventos de gerenciamento, Eventos de dados, CloudTrail Insights | [Histórico de eventos do AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html), [Tipos de evento do AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html#cloudtrail-concepts-events) | Completa | Revisada |
| 61 | `clf-c02-hard-06-v1/61` | 4 → 3 (3.6) | B | B | Substitui o CloudEndure Disaster Recovery pelo AWS Elastic Disaster Recovery na mesma alternativa. CloudEndure foi encerrado em setembro de 2025 fora das Regiões da China. A tarefa 3.6 abrange o serviço de recuperação na categoria de armazenamento do guia do exame. | AWS Elastic Disaster Recovery, Replicação contínua, Recuperação de servidores, Amazon EC2 | [Visão geral do AWS Elastic Disaster Recovery](https://docs.aws.amazon.com/drs/latest/userguide/what-is-drs.html), [Origens compatíveis e encerramento do CloudEndure Disaster Recovery](https://docs.aws.amazon.com/drs/latest/userguide/FAQ.html) | Completa | Revisada |
| 62 | `clf-c02-hard-06-v1/62` | 1 → 3 (3.2) | D | D | Classifica pelo uso de infraestrutura híbrida e local, conforme a tarefa de infraestrutura global. A explicação delimita aos serviços disponíveis na configuração Outposts escolhida. | AWS Outposts, Nuvem híbrida, Infraestrutura no local, Baixa latência | [Visão geral do AWS Outposts](https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 63 | `clf-c02-hard-06-v1/63` | 4 → 3 (3.5) | CD | CD | Identifica o cache como recurso de APIs REST e a integração direta com Kinesis Data Streams. Como a pergunta testa principalmente capacidades e integrações, foi classificada como tecnologia e serviços. | Amazon API Gateway, Integração com AWS Lambda, Amazon Kinesis Data Streams, Cache de API REST | [Integração de API REST com Lambda](https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-integrations.html), [Visão geral do Amazon API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html), [Integração de API REST com Kinesis Data Streams](https://docs.aws.amazon.com/apigateway/latest/developerguide/integrating-api-with-aws-services-kinesis.html), [Preços do Amazon API Gateway](https://aws.amazon.com/api-gateway/pricing/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 64 | `clf-c02-hard-06-v1/64` | 2 (2.2) | C | C | A explicação recebida descrevia criptografia em repouso, enquanto o enunciado falava em trânsito. A revisão delimita a criptografia no servidor para dados gravados no S3 e protege a distinção com o CloudWatch Logs, que também criptografa dados em repouso. | Criptografia em repouso, Amazon S3, AWS CloudTrail, S3 File Gateway | [Criptografia dos logs do AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/data-protection.html), [Criptografia padrão de novos objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-encryption.html), [Criptografia de objetos gravados pelo S3 File Gateway](https://docs.aws.amazon.com/filegateway/latest/files3/encrypt-objects-stored-by-file-gateway-in-amazon-s3.html) | Completa | Revisada |
| 65 | `clf-c02-hard-06-v1/65` | 2 (2.4) | B | B | Delimita ao pacote principal e à coleta de achados de contas que usam GuardDuty. Reconhece os pacotes opcionais e dispensa a afirmação antiga de uma espera universal de 48 horas. | Amazon Detective, Grafo de comportamento, Amazon GuardDuty, Registros de fluxo da VPC | [Fontes de dados do Amazon Detective](https://docs.aws.amazon.com/detective/latest/userguide/detective-source-data-about.html), [Registros de fluxo da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html), [Visão geral do Amazon GuardDuty](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html) | Completa | Revisada |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

Which of the following statements are correct regarding the AWS Support Plans? (Select two)

**Enunciado revisado**

Which statements describe the current AWS Support plans and their included benefits? (Select two)

**Alternativa A recebida**

Contextual guidance based on customer use-case, is available only for the AWS Enterprise support plan

**Alternativa A revisada**

Contextual guidance is available only to AWS Enterprise Support customers

**Alternativa B recebida**

Infrastructure Event Management is included for free for AWS Business Support and AWS Enterprise Support plans and can be extended to AWS Developer Support plan for an additional fee

**Alternativa B revisada**

Basic Support includes AWS Countdown Premium for critical events at no additional charge

**Alternativa C recebida**

A designated Technical Account Manager is available only for AWS Enterprise Support plan

**Alternativa C revisada**

AWS Enterprise Support includes a designated Technical Account Manager

**Alternativa D recebida**

AWS Concierge service is available for the AWS Business Support and AWS Enterprise Support plans

**Alternativa D revisada**

Business Support+ and Enterprise Support both include the same dedicated billing concierge benefit

**Alternativa E recebida**

Both Basic and AWS Developer Support plans have access to the core Trusted Advisor checks only

**Alternativa E revisada**

Basic Support includes core Trusted Advisor checks

### Questão 2

**Enunciado recebido**

A financial consulting company is looking for automated reference deployments, that will speed up the process of deploying its financial solutions on AWS Cloud. The reference deployment should be able to deploy most of the well-known functions of financial services and leave space for customizations, if necessary.  Which AWS service will help achieve this requirement?

**Enunciado revisado**

A financial consulting company wants a documented, automated reference deployment for its AWS solution. It needs a catalog where it can find a packaged architecture, deployment templates, and implementation guidance that it can adapt. Which AWS resource should it consult?

**Alternativa A recebida**

AWS Partner Solutions(formerly Quick Starts)

**Alternativa A revisada**

AWS Solutions Library

**Alternativa C recebida**

Amazon Quicksight

**Alternativa C revisada**

AWS Quick Sight

### Questão 3

**Alternativa D recebida**

To help configure a CloudWatch Amazon Simple Queue Service (Amazon SQS) metric like ApproximateNumberOfMessagesVisible for scaling the group based on the value of the metric

**Alternativa D revisada**

To scale the group reactively based on the current Amazon SQS backlog per instance

### Questão 4

**Enunciado recebido**

Which of the following services/tools offers a user-friendly graphical user interface to manage AWS Snowball devices without a need for command-line interface or REST APIs?

**Enunciado revisado**

An organization already has a supported AWS Snowball Edge device. Which AWS application provides a graphical interface for managing the device and copying files locally?

**Alternativa C recebida**

AppStream 2.0

**Alternativa C revisada**

Amazon WorkSpaces Applications

### Questão 5

**Alternativa A recebida**

With AWS Elastic Beanstalk, you can quickly deploy and manage applications in the AWS Cloud without having to learn about the infrastructure that runs those applications

**Alternativa A revisada**

Elastic Beanstalk can deploy and manage applications while automating the provisioning of environment resources

**Alternativa B recebida**

AWS Elastic Beanstalk supports web applications built on different languages. But, AWS Elastic Beanstalk cannot be used for deploying non-web applications

**Alternativa B revisada**

Elastic Beanstalk offers web environments only and has no worker environment tier

**Alternativa D recebida**

AWS Elastic Beanstalk automates the details of capacity provisioning, load balancing, and application deployment, creating an environment that runs a version of your application. However, auto-scaling functionality cannot be automated using AWS Elastic Beanstalk

**Alternativa D revisada**

Elastic Beanstalk can provision resources and deploy an application, but it cannot automate scaling of its load-balanced environment

### Questão 6

**Enunciado recebido**

Which tool/service will help you get a forecast of your spending for the next 12 months?

**Enunciado revisado**

Which AWS tool can use sufficient historical billing data to forecast account spending over the next 12 months?

### Questão 8

**Enunciado recebido**

A company wants to establish a private, dedicated connection between AWS and its on-premises data center. Which AWS service is the right choice for this requirement?

**Enunciado revisado**

A company wants a dedicated network connection from its on-premises data center to AWS that does not depend on the public internet for the transport path. Which AWS service meets this requirement?

### Questão 9

**Enunciado recebido**

An e-commerce company has its on-premises data storage on an NFS file system that is accessed in parallel by multiple applications. The company is looking at moving the applications and data stores to AWS Cloud.  Which storage service should the company use to move their files to AWS Cloud seamlessly if the application is hosted on Amazon Elastic Compute Cloud (Amazon EC2) instances?

**Enunciado revisado**

An e-commerce company is moving applications and files from an on-premises NFS system to Amazon EC2. The applications must concurrently mount a managed, shared Linux file system that provides primary file storage without using an S3 bucket as its data store. Which AWS storage service should it select?

### Questão 10

**Enunciado recebido**

A university provides access to AWS services for its students to submit their research data for analysis. The university is looking at the most cost-effective approach for recovering from disasters and it can tolerate data loss of a few hours.  Which disaster recovery strategy is well-suited for this use case?

**Enunciado revisado**

A university wants a low-cost disaster recovery strategy for its research application. It can tolerate losing a few hours of data and can wait for infrastructure to be rebuilt and data to be restored during recovery. Which strategy best fits?

### Questão 11

**Enunciado recebido**

A Cloud Practitioner wants to use CIDR block notation when providing an IP address range. Which of the following AWS network services/utilities allow this feature? (Select two)

**Enunciado revisado**

Which VPC network controls accept CIDR blocks as sources or destinations in their inbound and outbound traffic rules? (Select two)

### Questão 12

**Enunciado recebido**

A company is looking at a service/tool to automate and minimize the time spent on keeping the server images up-to-date. These server images are used by Amazon Elastic Compute Cloud (Amazon EC2) instances as well as the on-premises systems.  Which AWS service will help achieve the company's need?

**Enunciado revisado**

A company needs a managed pipeline to build, test, and distribute updated server images for Amazon EC2 and compatible on-premises virtual machine workflows. Which AWS service should the company use?

**Alternativa A recebida**

AWS Systems Manager (Amazon Simple Systems Manager (SSM))

**Alternativa A revisada**

AWS Systems Manager

**Alternativa D recebida**

Amazon EC2 Image Builder

**Alternativa D revisada**

EC2 Image Builder

### Questão 13

**Enunciado recebido**

A Security Group has been changed in an AWS account and the manager of the account has asked you to find out the details of the user who changed it. As a Cloud Practitioner, which AWS service will you use to fetch the necessary information?

**Enunciado revisado**

A manager needs to identify the IAM principal that made a recent API call to change a security group in an AWS account. Which AWS service records the relevant event and identity?

### Questão 14

**Enunciado recebido**

An organization in the US plans to launch a new product line and needs additional IT infrastructure to support the workload. They want a solution that enables rapid deployment of resources and minimizes setup time. Which advantages of cloud computing can help the organization achieve this goal? (Select two)

**Enunciado revisado**

An organization plans to launch a product in one AWS Region. It needs to provision its initial environment quickly and have capacity adjust automatically as demand changes. Which cloud advantages directly meet these needs? (Select two)

### Questão 15

**Enunciado recebido**

As an AWS Cloud Practitioner, you have been tasked to find examples of AWS Cloud solution designs.  Which service/feature would you recommend?

**Enunciado revisado**

An AWS Cloud Practitioner wants to browse AWS reference architecture diagrams and design patterns for cloud solutions. Which AWS resource is designed for this purpose?

### Questão 16

**Enunciado recebido**

A company provides you with a completed product that is run and managed by the company itself. As a customer, you only use the product without worrying about maintaining or managing the product.  Which cloud computing model does this kind of product belong to?

**Enunciado revisado**

A provider operates a finished application. Customers use the application without maintaining its underlying software or infrastructure. Which cloud service model describes this arrangement?

### Questão 17

**Enunciado recebido**

A company stores all its media files in Amazon Simple Storage Service (Amazon S3) which is accessed by an application hosted on Amazon EC2 instances. The company wants to convert these media files into formats that users can playback on mobile devices.  Which AWS service/tool helps you achieve this requirement?

**Enunciado revisado**

A company stores video files in Amazon S3 and needs a managed service to transcode them into formats for playback on mobile devices. Which AWS service should it use for a new workflow?

**Alternativa C recebida**

Amazon Elastic Transcoder

**Alternativa C revisada**

AWS Elemental MediaConvert

### Questão 18

**Enunciado recebido**

Which of the following AWS services is delivered globally rather than regionally?

**Enunciado revisado**

Which AWS service provides managed, individual cloud desktops that employees can access from supported devices in different locations?

**Alternativa B recebida**

Amazon WorkSpaces

**Alternativa B revisada**

Amazon WorkSpaces Personal

### Questão 19

**Enunciado recebido**

Which AWS service allows you to connect any number of IoT devices to the cloud without requiring you to provision or manage servers?

**Enunciado revisado**

Which AWS service provides a managed message broker for connecting a growing fleet of IoT devices to the cloud without provisioning servers?

### Questão 20

**Enunciado recebido**

A weather-tracking application is built using Amazon DynamoDB. The performance of the application has been consistently good. But lately, the team has realized that during holidays and travel seasons, the load on the application is high and the read requests consume most of the database resources, thereby drastically increasing the overall application latency.  Which feature/service will help resolve this issue?

**Enunciado revisado**

A weather application uses DynamoDB. Seasonal traffic spikes lead to repeated reads of the same items. The application accepts eventually consistent results. Which managed, DynamoDB API-compatible cache can reduce read latency and ease the read load on the table?

### Questão 22

**Alternativa A recebida**

The AWS Elastic Beanstalk health monitoring can determine that the environment's Auto Scaling group is available and has a minimum of at least one instance

**Alternativa A revisada**

Basic health checks can verify that the environment’s Auto Scaling group is available and has a minimum size of at least one instance

**Alternativa B recebida**

With basic health reporting, the AWS Elastic Beanstalk service does not publish any metrics to Amazon CloudWatch

**Alternativa B revisada**

With basic health reporting, the environment resources publish the CloudWatch metrics shown in the monitoring graphs

### Questão 23

**Enunciado recebido**

A financial services company needs to retain its data for 10 years to meet compliance norms. Which Amazon Simple Storage Service (Amazon S3) storage class is the best fit for this use case considering that the data has to be stored at a minimal cost?

**Enunciado revisado**

A financial services company must retain data for 10 years. The data is rarely read, and restoration can take hours. Among these options, which Amazon S3 storage class is designed to minimize the storage charge for this archive?

### Questão 24

**Enunciado recebido**

A company is planning to move their traditional CRM application running on MySQL to an AWS database service. Which database service is the right fit for this requirement?

**Enunciado revisado**

A company wants to migrate a traditional MySQL CRM application to a managed AWS database while keeping its relational data model and MySQL-compatible interface. Which service fits?

### Questão 25

**Enunciado recebido**

Which of the following statements are true about AWS Regions and Availability Zones (AZ)? (Select two)

**Enunciado revisado**

Which statements describe the standard AWS Region and Availability Zone infrastructure? (Select two)

**Alternativa A recebida**

An Availability Zone (AZ) is a physical location where AWS clusters the data centers

**Alternativa A revisada**

An Availability Zone (AZ) contains multiple standard AWS Regions

**Alternativa B recebida**

All traffic between Availability Zones (AZ) is encrypted

**Alternativa B revisada**

AWS encrypts traffic on the AWS-managed network links between Availability Zones

**Alternativa C recebida**

AWS calls each group of logical data centers as AWS Regions

**Alternativa C revisada**

A standard AWS Region and an Availability Zone are the same infrastructure boundary

**Alternativa D recebida**

Each AWS Region consists of multiple, isolated, and physically separate Availability Zones (AZ) within a geographic area

**Alternativa D revisada**

A standard AWS Region consists of multiple isolated and physically separate Availability Zones in a geographic area

**Alternativa E recebida**

Traffic between Availability Zones (AZ) is not encrypted by default, but can be configured from AWS console

**Alternativa E revisada**

Customers must enable inter-AZ link encryption in the AWS console

### Questão 27

**Enunciado recebido**

A company has defined a baseline that mentions the number of AWS resources to be used for different stages of application testing. However, the company realized that employees are not adhering to the guidelines and provisioning additional resources via API calls, resulting in higher testing costs.  Which AWS service will help the company raise alarms whenever the baseline resource numbers are crossed?

**Enunciado revisado**

A company wants to detect bursts of resource provisioning in its test AWS account. Which feature generates an event when the rate of write management API calls deviates significantly from a baseline learned from the account’s past activity?

### Questão 28

**Enunciado recebido**

A company is looking at real-time processing of streaming big data for their ad-tech platform. Which of the following AWS services is the right choice for this requirement?

**Enunciado revisado**

An ad-tech platform wants a managed stream to ingest events continuously from many producers. Multiple independent consumers must be able to process the same records in near real time. Which service provides the stream?

### Questão 29

**Enunciado recebido**

Which of the following will help you control the incoming traffic to an Amazon EC2 instance?

**Enunciado revisado**

Which VPC feature applies a stateful firewall to an Amazon EC2 instance’s network interfaces to control inbound traffic?

### Questão 30

**Alternativa C recebida**

Enable AWS Multi-Factor Authentication (AWS MFA) on your AWS root user account. MFA helps give root access to multiple users without actually sharing the root user login credentials

**Alternativa C revisada**

Use root user MFA as a way to delegate root access to multiple employees

### Questão 32

**Enunciado recebido**

A company is looking for ways to make its desktop applications available to the employees from browsers on their devices/laptops. Which AWS service will help achieve this requirement without having to procure servers or maintain infrastructure?

**Enunciado revisado**

A company wants employees to stream selected existing desktop applications through supported web browsers. It wants to publish those applications individually instead of assigning each employee a dedicated virtual desktop. Which managed service is designed for this use case?

**Alternativa A recebida**

Amazon AppStream 2.0

**Alternativa A revisada**

Amazon WorkSpaces Applications (formerly Amazon AppStream 2.0)

**Alternativa C recebida**

Amazon WorkSpaces

**Alternativa C revisada**

Amazon WorkSpaces Personal

### Questão 33

**Enunciado recebido**

Which feature/functionality will help you organize your AWS resources, manage and automate tasks on large numbers of resources at a time?

**Enunciado revisado**

Which AWS feature can maintain a query-based group of related resources in an account so that supported management tools can act on the group?

### Questão 34

**Enunciado recebido**

Which of the following AWS services can be used to continuously monitor both malicious activities as well as unauthorized behavior to protect your AWS accounts and workloads?

**Enunciado revisado**

Which AWS service continuously analyzes telemetry such as CloudTrail management events, VPC flow data, and DNS activity to produce threat findings for unusual or potentially malicious behavior?

**Alternativa A recebida**

AWS Security Hub

**Alternativa A revisada**

AWS Security Hub CSPM

### Questão 36

**Enunciado recebido**

An e-commerce application sends out messages to a downstream application whenever an order is created. The downstream application processes the messages and updates its own systems. Currently, the two applications directly communicate with each other. Which service will you use to decouple this architecture, without any communication loss between the two systems?

**Enunciado revisado**

An e-commerce application emits a message for every new order. A downstream application can be temporarily unavailable and needs to pull pending messages individually and delete them after processing. Which AWS service is the best fit?

### Questão 37

**Enunciado recebido**

As part of log analysis, you have realized that one or more AWS-owned IP addresses are being used for port scanning your on-premises server. Which service/team should you connect to resolve this issue?

**Enunciado revisado**

Your on-premises monitoring indicates suspected abusive activity originating from AWS resources. Which AWS team handles reports about suspected abuse of AWS resources?

**Alternativa A recebida**

Contact AWS Abuse team

**Alternativa A revisada**

Contact the AWS Trust & Safety team

**Alternativa B recebida**

Reach out to Werner Vogels, the CTO of Amazon, with the details of the incident

**Alternativa B revisada**

Contact an Amazon executive directly

### Questão 38

**Enunciado recebido**

Historically, IT departments had to over-provision for peak demand. IT professionals may bring this legacy mindset to the table when they build their cloud infrastructure leading to over-provisioned resources and unnecessary costs. Right-sizing of resources is necessary to reduce infrastructure costs while still using cloud functionality optimally. Which feature of the AWS Cloud refers to right-sizing the resources?

**Enunciado revisado**

A workload needs more capacity during a daily peak and releases extra capacity as demand falls. Which cloud characteristic describes this ability to match capacity to changing demand?

### Questão 39

**Enunciado recebido**

Which of the following AWS services are offered free of cost? (Select two)

**Enunciado revisado**

Which AWS services have no separate service charge for their orchestration features, while underlying resources and monitoring can still be billed? (Select two)

**Alternativa A recebida**

Amazon CloudWatch facilitated detailed monitoring of EC2 instances

**Alternativa A revisada**

Amazon CloudWatch detailed monitoring for EC2 instances

**Alternativa C recebida**

An Elastic IP address, which is chargeable as long as it is associated with an EC2 instance

**Alternativa C revisada**

An Elastic IP address allocated to your account

### Questão 40

**Enunciado recebido**

A gaming company needs compute and storage services close to edge locations in order to ensure ultra-low latency for end-users and devices that connect through mobile networks. Which AWS service is the best fit for this requirement?

**Enunciado revisado**

A gaming company wants to run compute and storage in a participating mobile carrier’s network, near players connected through that carrier, to minimize network latency. Which AWS offering is designed for this requirement?

### Questão 41

**Alternativa A recebida**

Service Control Policies (SCPs) are a type of organization policy that you can use to manage permissions in your organization

**Alternativa A revisada**

Service control policies (SCPs) set maximum available permissions for applicable principals in member accounts

**Alternativa B recebida**

Service Control Policies (SCPs), by default, affect all the users in the AWS Organization. They have to be configured to effect only the member accounts, if needed

**Alternativa B revisada**

Service control policies (SCPs) constrain every principal in the organization, including principals in the management account

**Alternativa C recebida**

AWS Control Tower is an AWS native service providing a pre-defined set of blueprints and guardrails to help customers implement a landing zone for new AWS accounts

**Alternativa C revisada**

AWS Control Tower helps implement a multi-account landing zone and supports standardized accounts and predefined controls

**Alternativa D recebida**

AWS Control Tower helps you deploy a multi-account AWS environment and operate it with day-to-day reminders and recommendations

**Alternativa D revisada**

AWS Control Tower takes responsibility for operating the applications in the accounts in its landing zone

**Alternativa E recebida**

Service Control Policies (SCPs) can help grant permissions to the accounts in your organization

**Alternativa E revisada**

Service control policies (SCPs) can directly grant permissions to principals in member accounts

### Questão 42

**Enunciado recebido**

AWS Support offers five support plans for its customers. Which of the following features are covered as part of the AWS Basic Support Plan? (Select two)

**Enunciado revisado**

Which two features are included with AWS Basic Support? (Select two)

**Alternativa B recebida**

Client-side diagnostic tools

**Alternativa B revisada**

Personalized troubleshooting of a production application by an AWS support engineer

**Alternativa C recebida**

Infrastructure event management

**Alternativa C revisada**

A planned infrastructure event engagement with AWS technical specialists

**Alternativa D recebida**

Use-case guidance – What AWS products, features, and services to use for best supporting your specific needs

**Alternativa D revisada**

Personalized architecture guidance from an AWS support engineer for a specific workload

**Alternativa E recebida**

Service health checks

**Alternativa E revisada**

Service health information through the AWS Health Dashboard

### Questão 43

**Enunciado recebido**

Per the AWS Shared Responsibility Model, management of which of the following AWS services is the responsibility of the customer?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which option leaves the customer responsible for managing and patching the guest operating system on an instance that they provision directly?

**Alternativa C recebida**

AWS Elastic Beanstalk

**Alternativa C revisada**

An AWS Elastic Beanstalk environment using a managed platform

**Alternativa D recebida**

Amazon Elastic Compute Cloud (Amazon EC2)

**Alternativa D revisada**

An Amazon Elastic Compute Cloud (Amazon EC2) instance provisioned directly by the customer

### Questão 44

**Enunciado recebido**

Which of the following use-cases can be solved using the Amazon Forecast service?

**Enunciado revisado**

An existing Amazon Forecast customer is evaluating uses for the service. Which workload fits its time-series forecasting capability?

### Questão 45

**Enunciado recebido**

A company is moving its on-premises application to AWS Cloud. The application uses in-memory caches for running custom workloads. Which Amazon Elastic Compute Cloud (Amazon EC2) instance type is the right choice for the given requirement?

**Enunciado revisado**

A company is moving a custom application to Amazon EC2. Its in-memory cache holds a large active data set, and RAM capacity is the main resource constraint. Which EC2 instance category is the best fit?

### Questão 46

**Enunciado recebido**

Which of the following is the least effort way to encrypt data for AWS services only in your AWS account using AWS Key Management Service (KMS)?

**Enunciado revisado**

A company wants to encrypt a DynamoDB table at rest with a KMS key in its account whose use can be audited with CloudTrail, with minimal key administration. Which option meets these requirements?

**Alternativa A recebida**

Use AWS managed master keys that are automatically created in your account for each service

**Alternativa A revisada**

Use the AWS managed KMS key provided by the integrated service

**Alternativa B recebida**

Use AWS owned CMK in the service you wish to use encryption

**Alternativa B revisada**

Use an AWS owned KMS key

**Alternativa C recebida**

Create your own customer managed keys (CMKs) in AWS KMS

**Alternativa C revisada**

Create and maintain a customer managed KMS key

**Alternativa D recebida**

Use AWS KMS APIs to encrypt data within your own application by using the AWS Encryption SDK

**Alternativa D revisada**

Change the application to encrypt data with the AWS Encryption SDK and a KMS key

### Questão 47

**Enunciado recebido**

Which of the following statements are true about AWS Shared Responsibility Model? (Select two)

**Enunciado revisado**

Which of the following statements are true about the AWS Shared Responsibility Model for employee training, patching, and security configuration? (Select two)

**Alternativa B recebida**

AWS maintains the configuration of its infrastructure devices and is responsible for configuring the guest operating systems, databases, and applications

**Alternativa B revisada**

AWS configures the guest operating systems and applications that customers run on their EC2 instances

**Alternativa C recebida**

Amazon Elastic Compute Cloud (Amazon EC2) is categorized as Infrastructure as a Service (IaaS) and hence AWS will perform all of the necessary security configuration and management tasks

**Alternativa C revisada**

AWS performs all security configuration for EC2 because the service is Infrastructure as a Service (IaaS)

**Alternativa D recebida**

AWS is responsible for patching and fixing flaws within the infrastructure, but customers are responsible for patching their guest operating system and applications

**Alternativa D revisada**

AWS patches its infrastructure, and EC2 customers patch their guest operating systems and installed applications

**Alternativa E recebida**

For abstracted services, such as Amazon S3, AWS operates the infrastructure layer, the operating system, platforms, encryption options, and appropriate permissions for accessing the S3 resources

**Alternativa E revisada**

AWS chooses all access permissions and data protection settings for a customer’s S3 buckets

### Questão 48

**Enunciado recebido**

Which of the following is the responsibility of the customer when running applications using AWS Lambda?

**Enunciado revisado**

For an AWS Lambda function that uses a supported AWS-managed runtime in Auto update mode, which responsibility belongs to the customer?

**Alternativa A recebida**

Configuring the networking infrastructure for the Lambda service

**Alternativa A revisada**

Operating the underlying networking infrastructure for the Lambda service

**Alternativa B recebida**

Updating the operating system and runtime environment for Lambda functions

**Alternativa B revisada**

Updating the host operating system and applying automatic patches to the AWS-managed runtime

### Questão 49

**Enunciado recebido**

A media company uses Amazon Simple Storage Service (Amazon S3) for storing all its data. Which storage class should it consider for cost-optimal storage of the data that has random access patterns?

**Enunciado revisado**

A media company stores objects larger than 128 KB with changing and unpredictable access patterns. Which listed Amazon S3 storage class can automatically move those objects among access tiers as their access patterns change?

### Questão 50

**Enunciado recebido**

An organization is looking to break down its AWS spending so that each department and project can be accurately charged for the resources they consume. Which AWS feature or service is the best fit for this use-case?

**Enunciado revisado**

An organization needs to label taggable AWS resources with their department and project so that eligible usage appears under those business dimensions in billing reports. Which feature should it use?

### Questão 51

**Enunciado recebido**

An e-commerce company needs to generate custom reports and graphs every week for analyzing the product sales data. The company is looking at a tool/service that will help them analyze this data using interactive dashboards with minimal effort. The dashboards also need to be accessible from any device. Which AWS tool/service will you recommend for this use-case?

**Enunciado revisado**

An e-commerce company wants to share weekly sales reports and interactive dashboards with business users on supported devices. Which AWS option is designed for authoring and sharing those visualizations with minimal infrastructure management?

**Alternativa C recebida**

Amazon Quicksight

**Alternativa C revisada**

AWS Quick Sight

**Alternativa D recebida**

Amazon SageMaker

**Alternativa D revisada**

Amazon SageMaker AI

### Questão 52

**Enunciado recebido**

As part of a flexible pricing model, AWS offers two types of Savings Plans. Which of the following are the Savings Plans from AWS?

**Enunciado revisado**

Which pair of AWS Savings Plans can both apply to eligible Amazon EC2 instance usage?

**Alternativa B recebida**

Instance Savings Plans, Storage Savings Plans

**Alternativa B revisada**

Database Savings Plans, SageMaker AI Savings Plans

### Questão 53

**Enunciado recebido**

Which of the following points have to be considered when choosing an AWS Region for a service? (Select two)

**Enunciado revisado**

A team is selecting an AWS Region and must comply with data location requirements and minimize latency for its primary users. Which two factors are directly relevant to that decision? (Select two)

**Alternativa A recebida**

The AWS Region with high availability index should be considered for your business

**Alternativa A revisada**

Choose a Region using a single AWS regional availability index

**Alternativa B recebida**

Compliance and Data Residency guidelines of the AWS Region should match your business requirements

**Alternativa B revisada**

Choose a Region that meets the business's compliance and data residency requirements

**Alternativa C recebida**

The AWS Region should have 5G networks, to seamlessly access the breadth of AWS services in the region

**Alternativa C revisada**

Require a local 5G network as a condition for accessing AWS services in the Region

**Alternativa D recebida**

AWS Region chosen should be geographically closer to the user base that utilizes the hosted AWS services

**Alternativa D revisada**

Consider the geographic proximity and network latency to the main user base

**Alternativa E recebida**

The AWS Region chosen should have all its Availability Zones (AZ) within 100 Kms radius, to keep latency low for hosted applications

**Alternativa E revisada**

Require every pair of Availability Zones to be within a 100 km radius to choose the Region

### Questão 54

**Enunciado recebido**

A team manager needs data about the changes that have taken place for AWS resources in his account during the past two weeks. Which AWS service can help get this data?

**Enunciado revisado**

A manager needs to compare how supported AWS resources were configured at different points during the past two weeks. Which service provides a configuration history for resources that were recorded during that time?

### Questão 55

**Enunciado recebido**

As a Cloud Practitioner, which of the following credentials would you recommend for signing in to the AWS Management Console to meet security best practices? (Select two)

**Enunciado revisado**

An existing IAM user signs in directly to the AWS Management Console using a password and a registered MFA device. Which credentials or factors are used for this sign-in? (Select two)

### Questão 56

**Enunciado recebido**

Which pillar of AWS Well-Architected Framework focuses on using IT and computing resources efficiently, while considering the right resource types and sizes based on workload requirements?

**Enunciado revisado**

Which AWS Well-Architected Framework pillar focuses on selecting resource types and sizes that efficiently meet a workload's performance requirements?

### Questão 57

**Enunciado recebido**

AWS Web Application Firewall (AWS WAF) can be deployed on which of the following services?

**Enunciado revisado**

Which option lists only resource types that directly support an AWS WAF protection pack (web ACL)?

**Alternativa A recebida**

Application Load Balancer, Amazon Elastic Compute Cloud (Amazon EC2), Amazon API Gateway

**Alternativa A revisada**

Application Load Balancer, an Amazon EC2 instance, and an Amazon API Gateway REST API

**Alternativa B recebida**

Amazon CloudFront, Amazon Elastic Compute Cloud (Amazon EC2), Amazon API Gateway, Application Load Balancer

**Alternativa B revisada**

Amazon CloudFront, an Amazon EC2 instance, an Amazon API Gateway REST API, and Application Load Balancer

**Alternativa C recebida**

Amazon CloudFront, Application Load Balancer, Amazon API Gateway, AWS AppSync

**Alternativa C revisada**

Amazon CloudFront, Application Load Balancer, an Amazon API Gateway REST API, and an AWS AppSync GraphQL API

**Alternativa D recebida**

AWS AppSync, Amazon CloudFront, Application Load Balancer, Amazon Elastic Compute Cloud (Amazon EC2)

**Alternativa D revisada**

An AWS AppSync GraphQL API, Amazon CloudFront, Application Load Balancer, and an Amazon EC2 instance

### Questão 58

**Enunciado recebido**

A blogging company is looking at an easy to use solution to host WordPress blogs. The company needs a cost-effective, readily available solution without the need to manage the configurations for servers or the databases. Which AWS service will help you achieve this functionality?

**Enunciado revisado**

A blogging company wants a low-cost virtual server bundle with a preconfigured WordPress image, so the team can start a blog without first installing WordPress and its dependencies manually. Which AWS service offers this option?

### Questão 60

**Enunciado recebido**

By default, which of the following events are logged by AWS CloudTrail?

**Enunciado revisado**

Which event category is recorded by default in AWS CloudTrail Event history and included by default when a new trail is created?

### Questão 61

**Enunciado recebido**

A healthcare company wants to implement a continuous replication based disaster recovery mechanism and provide fast, reliable recovery of physical, virtual, and cloud-based servers into AWS Cloud. Which of the following represents the best-fit solution for this use case?

**Enunciado revisado**

A healthcare company wants an AWS service to continuously replicate compatible physical servers and virtual machines from its data center and other cloud platforms, so it can recover them on Amazon EC2 after a disruption. Which service is designed for this purpose?

**Alternativa B recebida**

CloudEndure Disaster Recovery

**Alternativa B revisada**

AWS Elastic Disaster Recovery (AWS DRS)

### Questão 63

**Enunciado recebido**

Which of the following statements are correct regarding Amazon API Gateway? (Select two)

**Enunciado revisado**

Which statements about the integrations, API types, and caching features of Amazon API Gateway are correct? (Select two)

**Alternativa B recebida**

If an API response is served by the cached data, it is not considered an API call for billing purposes

**Alternativa B revisada**

API Gateway does not count a request for billing if it serves the result from its REST API cache

**Alternativa C recebida**

Amazon API Gateway can call an AWS Lambda function to create the front door of a serverless application

**Alternativa C revisada**

Amazon API Gateway can invoke an AWS Lambda function as the backend of a serverless application

**Alternativa D recebida**

API Gateway can be configured to send data directly to Amazon Kinesis Data Stream

**Alternativa D revisada**

A REST API in API Gateway can send records directly to Amazon Kinesis Data Streams through an AWS service integration

### Questão 64

**Enunciado recebido**

Due to regulatory guidelines, a company needs to encrypt data as it passes through the different layers of its AWS architecture. The company is reviewing the capabilities of the various AWS services and their encryption options. Which of the below services are encrypted by default and need no user intervention to enable encryption?

**Enunciado revisado**

Which option lists three cases where new data written to Amazon S3 receives server-side encryption at rest by default?

**Alternativa A recebida**

AWS Storage Gateway, Application Load Balancer (ALB), Amazon CloudFront

**Alternativa A revisada**

S3 File Gateway objects, HTTPS traffic to an ALB listener, and viewer traffic to CloudFront

**Alternativa B recebida**

Amazon CloudWatch logs, Application Load Balancer (ALB), Amazon S3 Glacier

**Alternativa B revisada**

CloudWatch Logs log groups, HTTP traffic to an ALB listener, and objects in an S3 Glacier storage class

**Alternativa C recebida**

AWS CloudTrail Logs, Amazon S3 Glacier, AWS Storage Gateway

**Alternativa C revisada**

CloudTrail trail logs delivered to S3, objects in S3 Glacier storage classes, and objects stored in S3 by S3 File Gateway

**Alternativa D recebida**

AWS Organizations, Amazon EC2, AWS CloudTrail Logs

**Alternativa D revisada**

AWS Organizations policies, new Amazon EBS volumes, and CloudTrail trail logs delivered to S3

### Questão 65

**Enunciado recebido**

Which of the following data sources are used by Amazon Detective to analyze events and identify potential security issues?

**Enunciado revisado**

Which sources are in the Amazon Detective core data package for building a behavior graph, assuming applicable accounts are enrolled in GuardDuty?

## Diagramas didáticos

**Questão 3. Escalonamento preditivo em um padrão recorrente.**

```mermaid
flowchart LR
  History["Histórico de tráfego e capacidade"] --> Forecast["Previsão de demanda"]
  Forecast --> Schedule["Programação de capacidade do grupo"]
  Schedule --> Capacity["Instâncias disponíveis antes do pico"]
```

**Questão 10. Recuperação a partir de backups.**

```mermaid
flowchart LR
  Primary["Dados e configuração da carga"] --> Copy["Backups no local de recuperação"]
  Disaster["Interrupção"] --> Restore["Restaurar dados e reprovisionar recursos"]
  Copy --> Restore
  Restore --> Service["Carga disponível novamente"]
```

**Questão 28. Ingestão de eventos e processamento contínuo.**

```mermaid
flowchart LR
  Producers["Produtores de eventos"] --> Stream["Amazon Kinesis Data Streams"]
  Stream --> Analytics["Consumidor de métricas"]
  Stream --> Processing["Consumidor de transformação"]
```

**Questão 54. Histórico de estado e histórico de atividade.**

```mermaid
flowchart LR
  Action["Mudança em um recurso"] --> Trail["CloudTrail · operação e identidade"]
  Action --> Config["AWS Config · configuração registrada"]
  Config --> History["Histórico de estados do recurso"]
```

**Questão 61. Replicação contínua para recuperação de servidores.**

```mermaid
flowchart LR
  Source["Servidores de origem compatíveis"]
  Source -->|"Replicação em blocos"| Staging["Área de preparação na AWS"]
  Staging -->|"Teste ou recuperação"| Recovery["Instâncias de recuperação no EC2"]
```
