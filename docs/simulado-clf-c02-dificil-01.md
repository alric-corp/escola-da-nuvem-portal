# CLF-C02 · Difícil · Simulado 1

O banco `clf-c02-hard-01-v1` reúne as 65 questões selecionadas pelo Owner. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. O motor sorteia a ordem durante a tentativa conforme a configuração existente.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 280 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 280 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A dificuldade é definida na associação do banco ao simulado. As ilustrações abaixo foram elaboradas para este registro.

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 18 | 13 |
| 2 | Segurança e conformidade | 15 | 16 |
| 3 | Tecnologia e serviços | 22 | 25 |
| 4 | Cobrança, preços e suporte | 10 | 11 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-01-v1/1` | 3 (3.6) | D | D | A explicação explicita que a escolha vale para dados de trabalho recuperáveis e tipos de instância compatíveis. A ausência de cobrança separada não significa que esse tipo de instância tenha o menor preço em toda configuração. | Amazon EC2, EC2 Instance Store, Armazenamento em blocos, Tolerância a falhas | [Armazenamento temporário de instância no EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html) | Completa | Revisada |
| 2 | `clf-c02-hard-01-v1/2` | 1 (1.3) | CD | CD | Enunciado, alternativas e gabarito preservados. | AWS Cloud Adoption Framework, Perspectiva de plataforma, Engenharia de plataforma, Governança | [Perspectiva de plataforma no AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/platform-perspective.html) | Completa | Revisada |
| 3 | `clf-c02-hard-01-v1/3` | 4 (4.1) | D | D | O enunciado original pedia a opção mais econômica sem especificar duração de uso ou critério. A revisão fixa operação contínua de três anos e um único compromisso, mantendo as quatro alternativas e D. A explicação dispensa os percentuais antigos e não presume que uma RI regional reserve capacidade. | Amazon EC2, Standard Reserved Instances, Pagamento antecipado, Custo efetivo | [Comparação de preços de RIs do EC2](https://aws.amazon.com/ec2/pricing/reserved-instances/pricing/), [Cobrança de instâncias reservadas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts-reserved-instances-application.html) | Completa | Revisada |
| 4 | `clf-c02-hard-01-v1/4` | 3 (3.7) | C | C | Enunciado, alternativas e gabarito preservados. | Amazon Transcribe, Amazon Polly, Amazon Translate, Reconhecimento de fala, Síntese de voz | [Reconhecimento de fala com Amazon Transcribe](https://docs.aws.amazon.com/transcribe/latest/dg/what-is.html), [Síntese de voz com Amazon Polly](https://docs.aws.amazon.com/polly/latest/dg/what-is.html) | Completa | Revisada |
| 5 | `clf-c02-hard-01-v1/5` | 2 → 4 (4.1) | D | D | O enunciado agora especifica que compartilhar significa aplicar desconto a uso elegível de outra conta. Isso corrige a ideia de transferir a instância ou a capacidade adquirida. A tarefa 4.1 do guia CLF-C02 cita explicitamente o comportamento de RIs no Organizations, por isso o domínio foi corrigido de Segurança e Conformidade (2) para Faturamento, Preços e Suporte (4). | AWS Organizations, Faturamento consolidado, Amazon EC2, Compartilhamento de descontos de RIs | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Compartilhamento de descontos de RIs](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 6 | `clf-c02-hard-01-v1/6` | 2 (2.2) | B | B | Enunciado, alternativas e gabarito preservados. | AWS Artifact, HIPAA, Business Associate Addendum, Conformidade | [Relatórios e contratos no AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html), [Gerenciamento de contratos no AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/managing-agreements.html) | Completa | Revisada |
| 7 | `clf-c02-hard-01-v1/7` | 3 (3.2) | CD | CD | Na alternativa A, «no mínimo duas» também seria verdadeira quando o mínimo é três. A revisão usa «exatamente duas» e situa a pergunta na visão geral oficial, que distingue a composição física da quantidade de AZs acessíveis a uma conta. | Região AWS, Zona de Disponibilidade, Data center, Edge location | [Infraestrutura global, Regiões e Zonas de Disponibilidade](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) | Completa | Revisada |
| 8 | `clf-c02-hard-01-v1/8` | 1 → 3 (3.5) | AD | AD | O domínio foi corrigido de Conceitos de Nuvem (1) para Tecnologia e Serviços de Nuvem (3). A tarefa 3.5 do guia CLF-C02 descreve os componentes de uma VPC, incluindo grupos de segurança e gateways. | Amazon VPC, NAT gateway, Instância NAT, Grupo de segurança, Network ACL | [Comparação entre NAT gateway e instância NAT](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-comparison.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html), [Regras de grupos de segurança](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html) | Completa | Revisada |
| 9 | `clf-c02-hard-01-v1/9` | 3 (3.6) | C | C | O enunciado especifica um sistema de arquivos de rede para centenas de clientes, sem bucket associado. O EBS Multi-Attach atende a até 16 instâncias Nitro compatíveis na mesma AZ. O S3 Express One Zone admite acréscimos a objetos em buckets de diretório. O S3 Files permite acesso compartilhado via NFS e requer um bucket associado. O EFS atende ao requisito de um sistema de arquivos autônomo. | Amazon EFS, EBS Multi-Attach, S3 Express One Zone, Amazon S3 Files, NFS | [Introdução ao Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [Limites do EBS Multi-Attach](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html), [Inclusão de dados em objetos de buckets de diretório](https://docs.aws.amazon.com/AmazonS3/latest/userguide/directory-buckets-objects-append.html), [Amazon S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files.html) | Completa | Revisada |
| 10 | `clf-c02-hard-01-v1/10` | 4 (4.1) | BDF | BDF | O enunciado agora delimita os três modelos de reserva. A documentação de preços do DocumentDB indica Database Savings Plans, e um guia prescritivo da AWS usa a expressão Reserved Instances para o serviço. Delimitar os modelos elimina a ambiguidade sem alterar o conjunto de serviços, o gabarito BDF ou a quantidade de respostas. | Amazon EC2, Amazon RDS, Amazon DynamoDB, Instâncias Reservadas, Capacidade provisionada, Savings Plans | [Instâncias de banco de dados reservadas no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html), [Capacidade provisionada reservada no DynamoDB](https://aws.amazon.com/dynamodb/pricing/), [Prazo e opções de pagamento de RIs do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html), [Cobrança de instâncias reservadas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts-reserved-instances-application.html), [Introdução ao Amazon DocumentDB](https://docs.aws.amazon.com/documentdb/latest/devguide/what-is.html) | Completa | Revisada |
| 11 | `clf-c02-hard-01-v1/11` | 2 (2.2) | B | B | Enunciado, alternativas e gabarito preservados. | AWS Shield Standard, AWS Shield Advanced, AWS WAF, Proteção contra DDoS | [Proteção automática do AWS Shield Standard](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-standard-summary.html) | Completa | Revisada |
| 12 | `clf-c02-hard-01-v1/12` | 3 (3.8) | C | C | A explicação distingue o serviço X-Ray dos SDKs e do daemon legados. A documentação anuncia manutenção desses componentes e recomenda OpenTelemetry para instrumentação. | AWS X-Ray, Microsserviços, Rastreamento distribuído, OpenTelemetry, Serverless | [Rastreamento distribuído com AWS X-Ray](https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html), [Ciclo de suporte do SDK e daemon X-Ray](https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-daemon-timeline.html) | Completa | Revisada |
| 13 | `clf-c02-hard-01-v1/13` | 1 (1.1) | AC | AC | Enunciado, alternativas e gabarito preservados. | Despesa de capital, Despesa variável, Elasticidade, Capacidade sob demanda, Agilidade | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 14 | `clf-c02-hard-01-v1/14` | 3 (3.4) | C | C | A explicação separa a aplicação pela AWS da opção de o cliente escolher ou antecipar a janela em casos elegíveis. | Amazon Aurora, Amazon RDS, Responsabilidade compartilhada, Janelas de manutenção | [Manutenção do sistema operacional no Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/USER_UpgradeDBInstance.Maintenance.html) | Completa | Revisada |
| 15 | `clf-c02-hard-01-v1/15` | 2 (2.1) | DE | DE | Enunciado, alternativas e gabarito preservados. | Responsabilidade compartilhada, Amazon EC2, Amazon S3, AWS IAM, MFA | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Recuperação de instâncias Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-recover.html), [Conceitos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) | Completa | Revisada |
| 16 | `clf-c02-hard-01-v1/16` | 3 (3.6) | A | A | O enunciado delimita o EBS de zona única sem Multi-Attach e o EFS Regional. Volumes EBS Multi-AZ, anunciados em 30/11/2026, admitem uma instância anexada por AZ e atendem I/O só pela réplica ativa. O Multi-Attach compartilha um volume compatível entre instâncias na mesma AZ. O EFS Regional admite destinos de montagem em várias AZs. | Amazon EBS, EBS Multi-Attach, EBS Multi-AZ, Amazon EFS Regional, Zona de Disponibilidade | [Anexação de volumes EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-attaching-volume.html), [EBS Multi-Attach](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html), [Volumes EBS Multi-AZ](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html), [Destinos de montagem do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/accessing-fs.html) | Completa | Revisada |
| 17 | `clf-c02-hard-01-v1/17` | 4 (4.1) | D | D | O requisito absoluto de nunca interromper foi delimitado a interrupções por retomada de capacidade Spot. Uma RI concede desconto sobre o uso correspondente e não garante ausência de falhas ou manutenção. O cenário agora explicita uso contínuo da mesma configuração para justificar o compromisso. | Amazon EC2, Reserved Instances, On-Demand Instances, Spot Instances, Dedicated Hosts, Compromisso de uso | [Visão geral das instâncias reservadas do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html) | Completa | Revisada |
| 18 | `clf-c02-hard-01-v1/18` | 3 (3.6) | A | A | Foi explicitado um acesso previsível mensal, em milissegundos, e uma classe projetada para esse perfil, pois o custo real depende de região, tamanhos, duração e recuperação. O antigo nome S3 Glacier foi atualizado para S3 Glacier Flexible Retrieval, seu nome atual, para distingui-la de S3 Glacier Instant Retrieval. | Amazon S3, S3 Standard-IA, S3 Intelligent-Tiering, S3 Glacier Flexible Retrieval, Padrão de acesso | [Comparação das classes de armazenamento do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/) | Completa | Revisada |
| 19 | `clf-c02-hard-01-v1/19` | 1 → 2 (2.1) | A | A | Enunciado e chave preservados. A explicação separa o sistema operacional convidado gerenciado pelo cliente da infraestrutura operada pela AWS e identifica a alternativa D como controle específico do cliente. O domínio foi corrigido de Conceitos de nuvem para Segurança e conformidade, tarefa 2.1, que avalia especificamente as responsabilidades da AWS e do cliente. | Modelo de responsabilidade compartilhada, Controles herdados, Controles específicos do cliente, Amazon EC2 | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Controles dos data centers da AWS](https://aws.amazon.com/compliance/data-center/controls/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 20 | `clf-c02-hard-01-v1/20` | 4 (4.1) | D | D | A regra foi confirmada na página vigente de preços sob demanda, em vez de depender apenas do anúncio histórico. | Amazon EC2, Preços sob demanda, Cobrança por segundo | [Preços sob demanda do EC2](https://aws.amazon.com/ec2/pricing/on-demand/) | Completa | Revisada |
| 21 | `clf-c02-hard-01-v1/21` | 1 (1.1) | D | D | Enunciado, alternativas e gabarito preservados. | Agilidade, Elasticidade, Escalabilidade, Confiabilidade | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [O que é computação em nuvem](https://aws.amazon.com/what-is-cloud-computing/) | Completa | Revisada |
| 22 | `clf-c02-hard-01-v1/22` | 2 (2.2) | D | D | A pergunta genérica sobre criptografia padrão tinha múltiplas interpretações: o EFS tem criptografia em repouso padrão no console e novos clusters Aurora são criptografados por padrão. O enunciado agora identifica os arquivos de auditoria entregues ao S3 e explicita a condição de SSE-KMS desabilitada, sem depender de qual configuração o assistente de criação selecione inicialmente. | AWS CloudTrail, Amazon S3, SSE-S3, SSE-KMS, Criptografia em repouso | [Criptografia de arquivos de log do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/encrypting-cloudtrail-log-files-with-aws-kms.html), [Criptografia em repouso no EFS](https://docs.aws.amazon.com/efs/latest/ug/encryption-at-rest.html), [Criptografia de recursos do Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Overview.Encryption.html) | Completa | Revisada |
| 23 | `clf-c02-hard-01-v1/23` | 2 (2.3) | A | A | O enunciado passou a testar os componentes da assinatura, pois recomendar genericamente chaves de longa duração contraria as boas práticas do IAM. A revisão inclui o token de sessão e explica como MFA pode condicionar a obtenção de credenciais temporárias sem substituí-las. | AWS IAM, AWS STS, Credenciais temporárias, Chaves de acesso, MFA, AWS Signature Version 4 | [Acesso programático com credenciais da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/security-creds-programmatic-access.html) | Completa | Revisada |
| 24 | `clf-c02-hard-01-v1/24` | 3 (3.1) | B | B | A revisão distingue a biblioteca do SDK de aplicativos que o integram. O exemplo de IDE usa documentação vigente do AWS Toolkit, em vez de apresentar Cloud9 como opção necessária. | AWS SDK, AWS CLI, AWS Management Console, IDE, APIs | [Guia dos SDKs e ferramentas da AWS](https://docs.aws.amazon.com/sdkref/latest/guide/overview.html) | Completa | Revisada |
| 25 | `clf-c02-hard-01-v1/25` | 2 (2.4) | A | A | A explicação delimita a proteção conforme o plano e os recursos elegíveis e evita prometer proteção integral contra todos os ataques. | AWS Shield Standard, AWS Shield Advanced, DDoS, AWS KMS, Amazon CloudWatch, AWS Systems Manager | [Proteção contra DDoS com AWS Shield](https://aws.amazon.com/shield/) | Completa | Revisada |
| 26 | `clf-c02-hard-01-v1/26` | 3 (3.5) | A | A | A revisão diferencia proporções de respostas DNS de divisão exata de requisições HTTP e esclarece que um registro simples pode conter múltiplos valores, sem oferecer pesos. | Amazon Route 53, DNS, Roteamento ponderado, Failover, Latência | [Roteamento ponderado no Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html) | Completa | Revisada |
| 27 | `clf-c02-hard-01-v1/27` | 1 (1.3) | AC | AC | Enunciado, alternativas e gabarito preservados. | AWS Cloud Adoption Framework, Transformação organizacional, Fluxo de valor, Métodos ágeis, Gestão de produtos | [Domínios de transformação do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/accelerating-business-outcomes.html), [AWS CAF: perspectiva de negócios](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/business-perspective.html) | Completa | Revisada |
| 28 | `clf-c02-hard-01-v1/28` | 3 (3.4) | D | D | Enunciado, alternativas e gabarito preservados. | Amazon Redshift, Data warehouse, AWS Glue, AWS Storage Gateway, AWS DMS | [Data warehouse no Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) | Completa | Revisada |
| 29 | `clf-c02-hard-01-v1/29` | 1 (1.1) | BDE | BDE | Enunciado, alternativas e gabarito preservados. | Economias de escala, Despesa variável, Expansão global, Provisão sob demanda, Capacidade | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 30 | `clf-c02-hard-01-v1/30` | 3 (3.4) | C | C | A alternativa histórica Aurora multi-master foi preservada como distrator. A revisão substitui o link descontinuado pela documentação vigente e não apresenta multi-master como oferta atual. Também distingue leituras em cache de replicação multirregional gravável. | Amazon DynamoDB, Tabelas globais, DynamoDB Accelerator (DAX), Amazon Aurora, Amazon RDS, Replicação entre regiões | [Tabelas globais do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html) | Completa | Revisada |
| 31 | `clf-c02-hard-01-v1/31` | 1 → 3 (3.5) | B | B | A pergunta agora exige um enlace dedicado sem depender de outra conexão privada, pois Site-to-Site VPN de IP privado pode trafegar sobre Direct Connect. Foi removida a previsão absoluta de instalação e corrigido o domínio de Conceitos de nuvem para Tecnologia e serviços da nuvem, tarefa 3.5, que cita explicitamente AWS VPN e Direct Connect. | AWS Direct Connect, AWS Site-to-Site VPN, VPC endpoint, Internet Gateway, Conectividade híbrida | [Conectividade dedicada com AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 32 | `clf-c02-hard-01-v1/32` | 1 (1.4) | AE | AE | A lista fornecida contém cinco alternativas, portanto o gabarito original e o validado são A e E. A tradução e as explicações tratam economias na despesa direta com infraestrutura sem afirmar que toda migração reduz a fatura total ou que despesas de pessoal e licenças ficam necessariamente fixas. | Economia de nuvem, Hardware de data center, Segurança física, Modelo de responsabilidade compartilhada, CapEx, Despesas variáveis | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Controles dos data centers da AWS](https://aws.amazon.com/compliance/data-center/controls/), [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 33 | `clf-c02-hard-01-v1/33` | 2 (2.2) | D | D | Enunciado, alternativas e gabarito preservados. | Amazon S3, AWS Encryption SDK, AWS KMS, SSE-S3, SSE-KMS, Criptografia do lado do cliente | [Visão geral do AWS Encryption SDK](https://docs.aws.amazon.com/encryption-sdk/latest/developer-guide/introduction.html), [Criptografia do lado do cliente no S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingClientSideEncryption.html) | Completa | Revisada |
| 34 | `clf-c02-hard-01-v1/34` | 3 (3.3) | B | B | Troca de «EC2 instance types» por «EC2 options». Famílias ou tamanhos de instância são distintos de modelos de cobrança e de opções de locação do hardware. Alternativas e gabarito preservados. | Amazon EC2, Dedicated Hosts, Dedicated Instances, Bring Your Own License (BYOL), Afinidade de host | [Hosts dedicados do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html) | Completa | Revisada |
| 35 | `clf-c02-hard-01-v1/35` | 3 (3.3) | B | B | Enunciado, alternativas e gabarito preservados. | Amazon EC2 Spot Instances, On-Demand, Capacidade ociosa, Interrupção Spot | [Descontos de instâncias Spot](https://aws.amazon.com/ec2/spot/) | Completa | Revisada |
| 36 | `clf-c02-hard-01-v1/36` | 4 (4.3) | B | B | O texto amplo admitia planos mais completos. Delimitada a escolha ao menor valor mínimo mensal entre novas assinaturas comerciais com orientação contextual. A opção B passou ao AWS Business Support+, sucessor do Business Support nessa oferta. A AWS informa encerramento comercial de Developer, Business e Enterprise On-Ramp em 1º de janeiro de 2027 e disponibilidade continuada no GovCloud (US). As alternativas legadas permanecem na posição original como distratores. | AWS Support, AWS Business Support+, AWS Enterprise Support, Orientação arquitetônica, Custo mínimo mensal | [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/), [Preços do AWS Support](https://aws.amazon.com/premiumsupport/pricing/), [Planos e transição do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) | Completa | Revisada |
| 37 | `clf-c02-hard-01-v1/37` | 4 (4.3) | BC | BC | Atualizado o plano comercial Business para Business Support+ na opção C. Limitada a pergunta às assinaturas comerciais oferecidas atualmente entre as opções e ao software de terceiros compatível. Unified Operations também inclui esse suporte, mas não era uma das alternativas. Preservadas as duas posições corretas. | AWS Support, AWS Business Support+, AWS Enterprise Support, Interoperabilidade, Software de terceiros | [Planos e transição do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/) | Completa | Revisada |
| 38 | `clf-c02-hard-01-v1/38` | 1 (1.3) | AC | AC | Delimitada a ajuda solicitada à atuação direta de profissionais no planejamento e na execução. O AWS Support pode apoiar com orientação e resolução de problemas, por isso «help» no original aceitava uma leitura mais ampla. Alternativas e gabarito preservados. | AWS Partner Network, AWS Professional Services, Migração para a nuvem, AWS Trusted Advisor, AWS Support | [AWS Partner Network](https://aws.amazon.com/partners/), [Trilha de serviços para parceiros AWS](https://aws.amazon.com/partners/services-tiers/), [Migração com AWS Professional Services](https://aws.amazon.com/professional-services/), [Migração para a AWS](https://aws.amazon.com/migration-and-modernization/) | Completa | Revisada |
| 39 | `clf-c02-hard-01-v1/39` | 3 (3.5) | C | C | Enunciado, alternativas e gabarito preservados. | Elastic Load Balancing, Destinos registrados, Verificações de integridade, AWS Auto Scaling, AWS Elastic Beanstalk, Amazon OpenSearch Service | [Visão geral do Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) | Completa | Revisada |
| 40 | `clf-c02-hard-01-v1/40` | 3 (3.5) | AC | AC | Separados no enunciado o acesso a endpoints privados e o roteamento central entre VPCs. O Transit Gateway, por si só, não é um endpoint de acesso a serviços. O par original permanece correto ao atender aos papéis complementares. | Amazon VPC, AWS PrivateLink, Endpoints de interface, AWS Transit Gateway, Roteamento entre VPCs | [Conectividade privada com AWS PrivateLink](https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html), [AWS Transit Gateway como hub](https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html), [Acesso central a endpoints com Transit Gateway](https://docs.aws.amazon.com/whitepapers/latest/aws-vpc-connectivity-options/aws-transit-gateway.html) | Completa | Revisada |
| 41 | `clf-c02-hard-01-v1/41` | 2 (2.4) | C | C | Enunciado, alternativas e gabarito preservados. | Amazon Inspector, Amazon EC2, Vulnerabilidades de software, Amazon GuardDuty, Amazon Macie, AWS Shield | [Visão geral do Amazon Inspector](https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html), [Verificação de instâncias EC2](https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html) | Completa | Revisada |
| 42 | `clf-c02-hard-01-v1/42` | 2 (2.2) | B | B | Removida da alternativa B a sigla legada CMK. A documentação atual identifica a opção como uma chave do AWS KMS gerenciada pelo cliente. Gabarito e enunciado preservados. | AWS KMS, Políticas de chave, Chaves gerenciadas pelo cliente, AWS Secrets Manager | [Chaves gerenciadas pelo cliente](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html#customer-managed-key), [Nomenclatura das chaves do AWS KMS](https://docs.aws.amazon.com/kms/latest/cryptographic-details/kms-keys.html) | Completa | Revisada |
| 43 | `clf-c02-hard-01-v1/43` | 4 (4.2) | D | D | Enunciado, alternativas e gabarito preservados. | AWS Budgets, Instâncias reservadas, Utilização, Cobertura, Alertas de orçamento | [Criação de orçamento de reserva](https://docs.aws.amazon.com/cost-management/latest/userguide/create-reservation-budget.html), [Gestão de custos no AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) | Completa | Revisada |
| 44 | `clf-c02-hard-01-v1/44` | 2 (2.4) | C | C | Atualizado o nome da equipe na opção C para AWS Trust & Safety, em linha com o guia CLF-C02 e o canal de denúncia publicado pela AWS. O domínio de origem foi preservado. O guia também relaciona denúncia de abuso à tarefa 4.3. | AWS Trust & Safety, Denúncia de abuso, AWS Acceptable Use Policy | [Canal oficial de denúncia de abuso](https://aws.amazon.com/security/vulnerability-reporting/), [AWS Trust and Safety no guia CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 45 | `clf-c02-hard-01-v1/45` | 4 (4.2) | AD | AD | Explicitado que se trata de um período histórico hipotético em que os dois créditos ainda estão válidos e que a conta é autônoma. Mantidos os valores e datas originais. Corrigida a explicação para incluir a regra documentada da maior cobrança elegível. | AWS Billing, Créditos AWS, Serviços elegíveis, Vencimento de créditos | [Ordem de aplicação dos créditos AWS](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-credits.html) | Completa | Revisada |
| 46 | `clf-c02-hard-01-v1/46` | 1 (1.1) | C | C | Enunciado, alternativas e gabarito preservados. | Amazon EC2, IaaS, PaaS, SaaS, Sistema operacional convidado | [Modelos de computação em nuvem](https://aws.amazon.com/types-of-cloud-computing/), [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) | Completa | Revisada |
| 47 | `clf-c02-hard-01-v1/47` | 3 (3.8) | C | C | O Cost Explorer também apresenta recomendações de redimensionamento de EC2. O enunciado agora pede especificamente recomendações baseadas em utilização para EC2, EBS e Lambda, deixando inequívoco o papel do Compute Optimizer. Alternativas e gabarito preservados. | AWS Compute Optimizer, AWS Cost Explorer, Dimensionamento de recursos, Amazon EC2, Amazon EBS, AWS Lambda | [Visão geral do AWS Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html), [Recursos compatíveis com Compute Optimizer](https://docs.aws.amazon.com/compute-optimizer/latest/ug/supported-resources.html) | Completa | Revisada |
| 48 | `clf-c02-hard-01-v1/48` | 1 (1.4) | CD | CD | Situada explicitamente na oferta comercial histórica para preservar as cinco alternativas e as duas respostas. Na oferta atual, apenas Basic permanece limitado ao conjunto básico. A AWS anuncia fim comercial de Developer em 1º de janeiro de 2027, com exceção de GovCloud (US). Preservado o domínio de origem. O guia atual também relaciona AWS Support e Trusted Advisor à tarefa 4.3. | AWS Trusted Advisor, AWS Basic Support, AWS Developer Support legado, Transição dos planos comerciais de suporte | [Comparação histórica de planos e verificações](https://docs.aws.amazon.com/whitepapers/latest/how-customers-can-work-with-aws-and-our-apn-partners/aws-support-and-professional-services.html), [Acesso às verificações do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html), [Plano Developer legado](https://aws.amazon.com/premiumsupport/plans/developers/), [Planos e transição do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/) | Completa | Revisada |
| 49 | `clf-c02-hard-01-v1/49` | 1 (1.3) | C | C | Enunciado, alternativas e gabarito preservados. | AWS Organizations, conta-membro, faturamento independente, SCP | [Remover conta-membro de uma organização](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_accounts_remove.html) | Completa | Revisada |
| 50 | `clf-c02-hard-01-v1/50` | 4 (4.1) | B | B | A explicação delimita a transferência direta na mesma Região e distingue armazenamento, solicitações e componentes de rede cobrados separadamente. | Amazon EC2, Amazon S3, transferência na mesma Região | [Preços de transferência de dados do Amazon S3](https://aws.amazon.com/s3/pricing/), [Preços de transferência de dados do Amazon EC2](https://aws.amazon.com/ec2/pricing/on-demand/) | Completa | Revisada |
| 51 | `clf-c02-hard-01-v1/51` | 3 (3.3) | A | A | O EMR Serverless torna genérico demais o enunciado original. O requisito de funções acionadas por eventos distingue a finalidade do Lambda e preserva as quatro alternativas. | AWS Lambda, Amazon EMR Serverless, computação orientada a eventos | [Execução de funções com o AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) | Completa | Revisada |
| 52 | `clf-c02-hard-01-v1/52` | 3 (3.6) | B | B | A camada opcional Deep Archive Access do Intelligent-Tiering pode ter os mesmos tempos do Glacier Deep Archive. O enunciado explicita que as camadas opcionais estão desativadas para manter uma resposta única. | Amazon S3, Glacier Deep Archive, Glacier Flexible Retrieval, Intelligent-Tiering, latência do primeiro byte | [Opções de recuperação de arquivos do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html) | Completa | Revisada |
| 53 | `clf-c02-hard-01-v1/53` | 1 (1.3) | C | C | Enunciado, alternativas e gabarito preservados. | 7 Rs, replatform, Amazon RDS, MySQL | [Estratégias de migração para a AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html), [Amazon RDS para MySQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_MySQL.html) | Completa | Revisada |
| 54 | `clf-c02-hard-01-v1/54` | 1 (1.2) | C | C | A alternativa B passa a expressar possibilidade, pois adicionar nós só contribui para a tolerância a falhas quando há redundância e isolamento de falhas. A alternativa C explicita que o aumento vertical é avaliado sozinho, preservando a pergunta negativa. | AWS Well-Architected Framework, escala vertical, escala horizontal, tolerância a falhas | [Princípios do pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html) | Completa | Revisada |
| 55 | `clf-c02-hard-01-v1/55` | 2 (2.4) | BD | BD | A revisão distingue tipos de recurso elegíveis dos serviços que criam ou utilizam esses recursos. O Global Accelerator elegível é o acelerador padrão. | AWS Shield Advanced, DDoS, AWS Global Accelerator, Amazon Route 53, AWS WAF | [Recursos protegidos pelo AWS Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-protections-by-resource-type.html) | Completa | Revisada |
| 56 | `clf-c02-hard-01-v1/56` | 2 (2.1) | B | B | A referência principal passa da documentação de chaves KMS para a fonte oficial que descreve gestão de configuração como controle compartilhado. | responsabilidade compartilhada, gestão de configuração, controles herdados | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) | Completa | Revisada |
| 57 | `clf-c02-hard-01-v1/57` | 2 → 3 (3.5) | BC | BC | Reclassificada para 3.5 porque a competência é identificar opções de conectividade e componentes de VPC. A revisão distingue endpoints de gateway e de interface e registra que o tipo gateway não usa PrivateLink. | Amazon VPC, endpoint de gateway, AWS PrivateLink, Amazon S3, Amazon DynamoDB | [Endpoints de gateway do Amazon S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html), [Endpoints de gateway do DynamoDB](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-ddb.html), [CLF-C02, domínio Tecnologia e serviços da nuvem](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 58 | `clf-c02-hard-01-v1/58` | 1 (1.3) | C | C | O nome original APN Consulting Partner permanece na alternativa. A explicação indica a nomenclatura atual Services Path e preserva a distinção pedagógica entre parceiros de serviços e de produtos. | AWS Partner Network, Services Path, consultoria de migração, serviços gerenciados | [AWS Services Path e níveis de parceiros de serviços](https://aws.amazon.com/partners/services-tiers/) | Completa | Revisada |
| 59 | `clf-c02-hard-01-v1/59` | 3 (3.6) | DE | DE | Enunciado, alternativas e gabarito preservados. | Amazon S3, Amazon EFS, armazenamento de objetos, sistema de arquivos | [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Armazenamento de arquivos no Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html) | Completa | Revisada |
| 60 | `clf-c02-hard-01-v1/60` | 3 (3.8) | AD | AD | A pergunta restringe o desacoplamento a filas ou tópicos gerenciados. Step Functions e Lambda podem participar de arquiteturas desacopladas em funções de orquestração e computação, respectivamente. | Amazon SQS, Amazon SNS, mensageria assíncrona, fan-out | [Filas e desacoplamento com Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html), [Publicação e assinatura no Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/welcome.html) | Completa | Revisada |
| 61 | `clf-c02-hard-01-v1/61` | 4 (4.2) | B | B | A explicação deixa de recomendar a calculadora legada e diferencia a estimativa de arquitetura das previsões baseadas no histórico da conta. | AWS Pricing Calculator, AWS Cost Explorer, AWS Cost and Usage Reports, AWS Budgets | [Estimativas com o AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html) | Completa | Revisada |
| 62 | `clf-c02-hard-01-v1/62` | 1 → 2 (2.2) | C | C | Reclassificada para 2.2 porque o guia oficial inclui identificação de controles de governança e auditoria com CloudTrail nesse domínio. A explicação delimita o papel de registrar evidências. | AWS CloudTrail, AWS Config, Amazon CloudWatch, auditoria de chamadas de API | [Auditoria de atividades no AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html), [CLF-C02, domínio Segurança e conformidade](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) | Completa | Revisada |
| 63 | `clf-c02-hard-01-v1/63` | 2 (2.4) | B | B | Enunciado, alternativas e gabarito preservados. | AWS WAF, HTTP, HTTPS, camada de aplicação (OSI) | [Inspeção de solicitações HTTP(S) pelo AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html) | Completa | Revisada |
| 64 | `clf-c02-hard-01-v1/64` | 3 → 2 (2.4) | B | B | Reclassificada para 2.4 porque o guia lista Macie entre os serviços de segurança, identidade e conformidade. A explicação reconhece que o Glue pode detectar PII em trabalhos configurados e diferencia essa capacidade da descoberta de dados sensíveis em buckets. | Amazon Macie, Amazon S3, dados sensíveis, PII, AWS Glue | [Detecção de dados sensíveis com Amazon Macie](https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html), [CLF-C02, domínio Segurança e conformidade](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html), [Serviços no escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html) | Completa | Revisada |
| 65 | `clf-c02-hard-01-v1/65` | 1 → 3 (3.4) | D | D | Reclassificada para 3.4 por avaliar a escolha de um modo de implantação do RDS. O enunciado foi ajustado para especificar a retomada automática no mesmo endpoint. O failover pode interromper temporariamente as conexões. | Amazon RDS, Multi-AZ, failover automático, DNS, réplica de leitura | [Instância RDS Multi-AZ com standby](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html), [Failover de uma instância de banco Multi-AZ no RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html), [CLF-C02, domínio Tecnologia e serviços da nuvem](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |

## Alterações na versão inglesa

As questões abaixo possuem ajustes no texto inglês ou em alternativas para manter a precisão técnica. As demais mantêm o enunciado e as alternativas recebidos.

### Questão 3

**Enunciado recebido**

Which of the following is the MOST cost-effective option to purchase an EC2 Reserved Instance (RI)?

**Enunciado revisado**

An Amazon EC2 workload will use the same instance configuration continuously for three years. Which of the following options for purchasing an EC2 Standard Reserved Instance (RI) covers that period with one commitment and typically provides the largest discount?

### Questão 5

**Enunciado recebido**

A company uses reserved EC2 instances across multiple units with each unit having its own AWS account. However, some of the units under-utilize their reserved instances while other units need more reserved instances. As a Cloud Practitioner, which of the following would you recommend as the most cost-optimal solution?

**Enunciado revisado**

A company uses reserved EC2 instances across multiple units with each unit having its own AWS account. However, some of the units under-utilize their reserved instances while other units need more reserved instances. As a Cloud Practitioner, which of the following would you recommend as the most cost-optimal solution? In this question, sharing refers to applying unused Reserved Instance discounts to eligible usage in other accounts.

### Questão 7

**Enunciado recebido**

Which of the following are correct statements regarding the AWS Global Infrastructure? (Select two)

**Enunciado revisado**

Which of the following are correct statements regarding the AWS Global Infrastructure, according to the AWS Regions and Availability Zones overview? (Select two)

**Alternativa A recebido**

Each AWS Region consists of a minimum of two Availability Zones (AZ)

**Alternativa A revisado**

Each AWS Region consists of exactly two Availability Zones (AZ)

### Questão 9

**Enunciado recebido**

A data analytics company is running a proprietary batch analytics application on AWS and wants to use a storage service which would be accessed by hundreds of EC2 instances simultaneously to append data to existing files. As a Cloud Practitioner, which AWS service would you suggest for this use-case?

**Enunciado revisado**

A data analytics company is running a proprietary batch analytics application on AWS and wants to use a storage service which would be accessed by hundreds of EC2 instances simultaneously to append data to existing files in a shared network file system. The company requires a standalone file system with no associated object storage bucket. As a Cloud Practitioner, which AWS service would you suggest for this use-case?

### Questão 10

**Enunciado recebido**

Which of the following AWS services support reservations to optimize costs? (Select three)

**Enunciado revisado**

Which of the following AWS services support reservations to optimize costs for virtual machine instances, relational database instances, or provisioned throughput in a key-value database? (Select three)

### Questão 16

**Enunciado recebido**

Which of the following statements are CORRECT regarding the Availability Zone (AZ) specific characteristics of Amazon Elastic Block Store (EBS) and Amazon Elastic File System (Amazon EFS) storage types?

**Enunciado revisado**

Which of the following statements is CORRECT about Availability Zones (AZs) when comparing a single-AZ Amazon Elastic Block Store (EBS) volume without Multi-Attach with a Regional Amazon Elastic File System (Amazon EFS)?

### Questão 17

**Enunciado recebido**

A startup wants to provision an EC2 instance for the lowest possible cost for a long-term duration but needs to make sure that the instance would never be interrupted. As a Cloud Practitioner, which of the following options would you recommend?

**Enunciado revisado**

A startup wants to provision an EC2 instance at the lowest possible cost for steady, long-term use of the same configuration. The instance must not be subject to Spot capacity interruptions. As a Cloud Practitioner, which of the following options would you recommend?

### Questão 18

**Enunciado recebido**

A company needs a storage solution for a project wherein the data is accessed less frequently but needs rapid access when required. Which S3 storage class is the MOST cost-effective for the given use-case?

**Enunciado revisado**

A company needs a storage solution for a project wherein long-lived data is predictably accessed about once a month and needs millisecond access when required. Which S3 storage class is designed to optimize storage costs for this use case?

**Alternativa C recebido**

Amazon S3 Glacier (S3 Glacier)

**Alternativa C revisado**

Amazon S3 Glacier Flexible Retrieval (S3 Glacier Flexible Retrieval)

### Questão 22

**Enunciado recebido**

Which of the following AWS services has encryption enabled by default?

**Enunciado revisado**

Which of the following uses Amazon S3-managed keys (SSE-S3) to encrypt audit log files delivered to an S3 bucket when SSE-KMS is not enabled?

### Questão 23

**Enunciado recebido**

Which of the following is a recommended way to provide programmatic access to AWS resources?

**Enunciado revisado**

Which of the following identifies the key pair used to authenticate signed programmatic requests to AWS? With temporary credentials, a session token is also required.

### Questão 31

**Enunciado recebido**

Which of the following AWS services can be used to connect a company's on-premises environment to a VPC without using the public internet?

**Enunciado revisado**

Which of the following AWS services can be used to establish a dedicated network connection from a company's on-premises environment to a VPC without using the public internet or relying on an existing private connection?

### Questão 34

**Enunciado recebido**

A big data analytics company is moving its IT infrastructure from an on-premises data center to AWS Cloud. The company has some server-bound software licenses that it wants to use on AWS. As a Cloud Practitioner, which of the following EC2 instance types would you recommend to the company?

**Enunciado revisado**

A big data analytics company is moving its IT infrastructure from an on-premises data center to AWS Cloud. The company has some server-bound software licenses that it wants to use on AWS. As a Cloud Practitioner, which of the following EC2 options would you recommend to the company?

### Questão 36

**Enunciado recebido**

Which AWS Support plan provides architectural guidance contextual to your specific use-cases?

**Enunciado revisado**

Which AWS Support plan available for new commercial subscriptions has the lowest monthly minimum and provides architectural guidance contextual to your specific use-cases?

**Alternativa B recebido**

AWS Business Support

**Alternativa B revisado**

AWS Business Support+

### Questão 37

**Enunciado recebido**

Which of the following AWS Support plans provide access to guidance, configuration, and troubleshooting of AWS interoperability with third-party software? (Select two)

**Enunciado revisado**

Among the options below, which AWS Support plans currently offered for new commercial subscriptions provide access to guidance, configuration, and troubleshooting of AWS interoperability with supported third-party software? (Select two)

**Alternativa C recebido**

AWS Business Support

**Alternativa C revisado**

AWS Business Support+

### Questão 38

**Enunciado recebido**

A startup wants to migrate its data and applications from the on-premises data center to AWS Cloud. Which of the following options can be used by the startup to help with this migration? (Select two)

**Enunciado revisado**

A startup wants to migrate its data and applications from the on-premises data center to AWS Cloud. Which of the following options provide hands-on professional services to plan and carry out this migration? (Select two)

### Questão 40

**Enunciado recebido**

An organization needs to securely access AWS services and establish private connectivity between its Virtual Private Clouds (VPCs) and supported AWS services without using the public internet. Which AWS services can meet this requirement? (Select two)

**Enunciado revisado**

An organization needs private access from its Virtual Private Clouds (VPCs) to supported AWS services without using the public internet. It also wants a central routing hub that interconnects its VPCs. Which AWS services together can meet these requirements? (Select two)

### Questão 42

**Alternativa B recebido**

customer managed key (CMK)

**Alternativa B revisado**

Customer managed key in AWS KMS

### Questão 44

**Alternativa C recebido**

Contact AWS Abuse Team

**Alternativa C revisado**

Contact the AWS Trust & Safety team

### Questão 45

**Enunciado recebido**

A Project Manager, working on AWS for the first time, is confused about how credits are used in AWS. There are two credits available in the manager's account. Credit one is for $100, expires July 2022, and can be used for either Amazon S3 or Amazon EC2. Credit two is for $50, expires December 2022, and can be used only for Amazon EC2. The manager's AWS account has incurred two charges: $1000 for Amazon EC2 and $500 for Amazon S3.  What will be the outcome on the overall bill once the credits are used? (Select two)

**Enunciado revisado**

A Project Manager, working on AWS for the first time, is confused about how credits are used in AWS. There are two credits available in the manager's account. Credit one is for $100, expires July 2022, and can be used for either Amazon S3 or Amazon EC2. Credit two is for $50, expires December 2022, and can be used only for Amazon EC2. The manager's AWS account has incurred two charges: $1000 for Amazon EC2 and $500 for Amazon S3.  Assume this is a standalone account and both credits are valid in the example's billing period. What will be the outcome on the overall bill once the credits are used? (Select two)

### Questão 47

**Enunciado recebido**

A company wants to identify the optimal AWS resource configuration for its workloads so that the company can reduce costs and increase workload performance. Which of the following services can be used to meet this requirement?

**Enunciado revisado**

A company wants to identify the optimal AWS resource configuration for its workloads so that the company can reduce costs and increase workload performance. Which of the following services uses historical utilization metrics to recommend settings for supported Amazon EC2 instances, Amazon EBS volumes, and AWS Lambda functions?

### Questão 48

**Enunciado recebido**

Which of the following AWS Support plans provide access to only core checks from the AWS Trusted Advisor Best Practice Checks? (Select two)

**Enunciado revisado**

In the former commercial AWS Support lineup that included Developer Support, which plans provided access to only core checks from the AWS Trusted Advisor Best Practice Checks? (Select two)

### Questão 51

**Enunciado recebido**

Which of the following is a serverless AWS service?

**Enunciado revisado**

Which of the following is a serverless AWS service for running application functions in response to events?

### Questão 52

**Enunciado recebido**

Which of the following Amazon S3 storage classes takes the most time to retrieve data (also known as first byte latency)?

**Enunciado revisado**

Which of the following Amazon S3 storage classes takes the most time to retrieve data (also known as first byte latency)? Assume that the optional S3 Intelligent-Tiering archive tiers are disabled.

### Questão 54

**Alternativa B recebido**

Fault tolerance is achieved by a scale out operation

**Alternativa B revisado**

A scale out operation can help achieve fault tolerance

**Alternativa C recebido**

Fault tolerance is achieved by a scale up operation

**Alternativa C revisado**

Fault tolerance is achieved by a scale up operation alone

### Questão 60

**Enunciado recebido**

Which AWS services can be used to decouple components of a microservices based application on AWS Cloud? (Select two)

**Enunciado revisado**

Which AWS services provide managed message queues or publish/subscribe topics to decouple components of a microservices based application on AWS Cloud? (Select two)

### Questão 65

**Enunciado recebido**

An e-commerce company has deployed an RDS database in a single Availability Zone (AZ). The engineering team wants to ensure that in case of an AZ outage, the database should continue working on the same endpoint without any manual administrative intervention. Which of the following solutions can address this use-case?

**Enunciado revisado**

An e-commerce company has deployed an RDS database in a single Availability Zone (AZ). The engineering team wants to ensure that in case of an AZ outage, the database should resume operation using the same endpoint without any manual administrative intervention. Which of the following solutions can address this use-case?

## Diagramas didáticos

**Questão 4. Conversão de fala em texto e síntese da resposta em voz.**

```mermaid
flowchart LR
  Voice["Fala da pessoa"] --> Transcribe["Amazon Transcribe"]
  Transcribe --> Input["Texto para análise"]
  Input --> App["Aplicação de análise"]
  App --> Result["Resultado em texto"]
  Result --> Polly["Amazon Polly"]
  Polly --> Output["Resposta em voz"]
```

**Questões 9 e 16. Escopo de compartilhamento em EBS Multi-Attach e EFS Regional.**

O volume do diagrama usa Multi-Attach dentro de uma única AZ. Em uma configuração EBS Multi-AZ, o volume pode ser anexado a uma instância de espera na segunda AZ, com I/O habilitado após o failover. [Volumes EBS Multi-AZ](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html)

```mermaid
flowchart LR
  subgraph AZ1["Zona de Disponibilidade 1"]
    Node1["EC2 A"]
    Node2["EC2 B"]
    EBS["EBS Multi-Attach compatível"]
    Mount1["Destino de montagem EFS"]
    Node1 --- EBS
    Node2 --- EBS
    Node1 --- Mount1
    Node2 --- Mount1
  end
  subgraph AZ2["Zona de Disponibilidade 2"]
    Node3["EC2 C"]
    Mount2["Destino de montagem EFS"]
    Node3 --- Mount2
  end
  Mount1 --- EFS["Sistema de arquivos EFS Regional"]
  Mount2 --- EFS
```

**Questões 40 e 57. Roteamento entre redes e acesso privado a serviços.**

```mermaid
flowchart LR
  VPC1["VPC A"] --- TGW["Transit Gateway"] --- VPC2["VPC B"]
  VPC1 --> EndpointI["Endpoint de interface"] --> Service["Serviço compatível com PrivateLink"]
  VPC1 --> EndpointG["Endpoint de gateway em tabela de rotas"] --> Storage["S3 ou DynamoDB"]
```

**Questão 60. Distribuição de eventos com processamento independente.**

```mermaid
flowchart LR
  Producer["Microsserviço produtor"] --> Topic["Tópico SNS"]
  Topic --> Orders["Fila SQS de pedidos"] --> Consumer1["Consumidor de pedidos"]
  Topic --> Audit["Fila SQS de auditoria"] --> Consumer2["Consumidor de auditoria"]
```

**Questão 65. Failover com preservação do nome do endpoint.**

```mermaid
flowchart LR
  App["Aplicação"] --> DNS["Nome DNS do endpoint RDS"]
  DNS -->|"Antes da falha"| Primary["Instância primária · AZ 1"]
  Primary -->|"Replicação síncrona"| Standby["Standby · AZ 2"]
  DNS -->|"Após o failover automático"| Standby
```
