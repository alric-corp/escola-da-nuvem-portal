# CLF-C02 · Fácil · Simulado 5

O banco `clf-c02-easy-05-v1` reúne 65 questões do quinto simulado Fácil. Cada ID local corresponde ao número da questão. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 276 alternativas em português e inglês, com uma explicação geral e destaques nos dois idiomas por questão. As 276 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. A questão 2 inclui o AWS Network Firewall como prática complementar, pois o guia CLF-C02 lista esse serviço fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 8 |
| 2 | Segurança e conformidade | 10 |
| 3 | Tecnologia e serviços | 36 |
| 4 | Cobrança, preços e suporte | 11 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-05-v1/1` | AWS Cloud Benefits | 1 (1.1) | BD | BD | Delimita a questão à agilidade e à elasticidade. A alternativa C original também descrevia um benefício real da presença global da AWS. A versão revisada explicita a alegação de posicionamento automático geral e mantém o gabarito B e D. | Agilidade, Elasticidade, Capacidade sob demanda | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 2 | `clf-c02-easy-05-v1/2` | AWS Security, Identity, & Compliance | 2 (2.4) | CD | CD | Distingue o serviço de filtragem de rede da aplicação central de políticas. Identifica o Network Firewall como conteúdo complementar, pois o guia vigente o lista fora do escopo do CLF-C02. | Firewall de rede, Políticas em múltiplas contas, Conteúdo complementar | [Visão geral do AWS Network Firewall](https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html), [Políticas de Network Firewall no Firewall Manager](https://docs.aws.amazon.com/waf/latest/developerguide/network-firewall-policies.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 3 | `clf-c02-easy-05-v1/3` | AWS Database | 3 (3.4) | B | B | Delimita o cenário a instâncias padrão e versões secundárias que a AWS disponibiliza para atualização automática. Explicita a janela de manutenção e evita prometer cada correção publicada pelo fornecedor ou ausência de indisponibilidade. | Amazon RDS, Janela de manutenção, Atualizações secundárias | [Manutenção de instâncias do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html) |
| 4 | `clf-c02-easy-05-v1/4` | AWS Machine Learning | 3 (3.7) | B | B | Atualiza o nome para Amazon SageMaker AI e identifica a função especializada das outras ferramentas de aprendizado de máquina. | Aprendizado de máquina, Treinamento, Implantação de modelos | [Visão geral do Amazon SageMaker AI](https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html) |
| 5 | `clf-c02-easy-05-v1/5` | AWS Storage | 3 (3.6) | A | A | Especifica uma cópia regional de objetos elegíveis e explica a natureza assíncrona da replicação e a necessidade de versionamento. | Replicação entre Regiões, Versionamento, Recuperação de desastres | [Replicação de objetos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html) |
| 6 | `clf-c02-easy-05-v1/6` | AWS Cloud Benefits | 1 (1.1) | BE | BE | Distingue suporte de conta e cobrança de atendimento técnico direto. A redução de custos depende do dimensionamento efetivamente adotado. | Agilidade, Elasticidade, Dimensionamento de cargas | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Recomendações do AWS Compute Optimizer](https://aws.amazon.com/compute-optimizer/) |
| 7 | `clf-c02-easy-05-v1/7` | AWS Compute | 4 (4.1) | C | C | Acrescenta a visibilidade de núcleos e soquetes para distinguir Dedicated Hosts de Dedicated Instances, que também oferecem isolamento e aceitam certas licenças próprias. | Locação do Amazon EC2, Host dedicado, Licença própria | [Hosts dedicados do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html) |
| 8 | `clf-c02-easy-05-v1/8` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Explicita a filtragem sem estado e a associação à sub-rede para distinguir a ACL de um grupo de segurança. | Sub-redes, ACL de rede, Estado das conexões | [ACLs de rede da Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html) |
| 9 | `clf-c02-easy-05-v1/9` | AWS Cost Management | 4 (4.1) | DE | DE | Distingue faixas de volume, descontos por compromisso e reserva de capacidade sob demanda. Evita generalizações sobre transferência e taxas. | Faixas de volume, Preços com compromisso, Reserva de capacidade | [Como funciona a precificação da AWS](https://aws.amazon.com/pricing/), [Instâncias reservadas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html), [Reservas de capacidade sob demanda do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html) |
| 10 | `clf-c02-easy-05-v1/10` | AWS Security, Identity, & Compliance | 2 (2.3) | BC | BC | Restringe o enunciado à assinatura com uma chave de longo prazo. Distingue o token das credenciais temporárias e registra a recomendação de usar federação ou funções. | Assinatura de API, Chaves de acesso, Credenciais temporárias | [Chaves de acesso do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Assinatura de solicitações de API da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html), [Boas práticas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 11 | `clf-c02-easy-05-v1/11` | AWS Compute | 3 (3.3) | C | C | Identifica a unidade de execução do Lambda, reconhece computação sem servidor em contêineres e atualiza a disponibilidade do CodeCommit. | Funções, Computação sem servidor, Eventos | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) |
| 12 | `clf-c02-easy-05-v1/12` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Evita tratar a criação de usuários do IAM como padrão para a força de trabalho e mantém o foco no escopo mínimo das políticas. | Menor privilégio, Escopo de políticas, Identidades | [Boas práticas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 13 | `clf-c02-easy-05-v1/13` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Acrescenta a restrição de grupo de borda da rede, além da mesma Região, e distingue a reassociação da recuperação completa da aplicação. | IP elástico, Grupo de borda da rede, Zona de Disponibilidade | [Associação de IP elástico e grupo de borda da rede](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/working-with-eips.html) |
| 14 | `clf-c02-easy-05-v1/14` | AWS Networking & Content Delivery | 3 (3.5) | C | C | Delimita a resposta à entrega de vídeo por cache perto dos espectadores. Corrige a caracterização anterior do Transfer Acceleration e substitui a replicação inexistente do EBS pela cópia real de snapshots. | CDN, Cache na borda, Origem no Amazon S3 | [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Origens do CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html) |
| 15 | `clf-c02-easy-05-v1/15` | AWS Cloud Architecture & Design | 1 (1.2) | BC | BC | Descreve o objetivo específico de recuperação, mantém AMIs e IPs elásticos e reconhece que mapeamentos em bloco podem fazer parte da imagem. | Recuperação no EC2, Imagens de máquina, Reassociação de IP | [Imagens de máquina da Amazon](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html), [Associação de IP elástico e grupo de borda da rede](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/working-with-eips.html) |
| 16 | `clf-c02-easy-05-v1/16` | AWS Cloud Architecture & Design | 3 (3.2) | D | D | Especifica um destino além da Região de origem para distinguir replicação geográfica de isolamento entre zonas na mesma Região. | Regiões da AWS, Recuperação de desastres, Replicação geográfica | [Regiões e Zonas de Disponibilidade](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Replicação de objetos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html) |
| 17 | `clf-c02-easy-05-v1/17` | AWS Security, Identity, & Compliance | 2 (2.3) | BE | BE | Substitui comparações subjetivas sobre facilidade por benefícios verificáveis, explica a renovação de credenciais e limita a regra de uma função ao perfil de instância. | Funções do IAM, Perfil de instância, Credenciais temporárias | [Funções do IAM para aplicações no Amazon EC2](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html), [Boas práticas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 18 | `clf-c02-easy-05-v1/18` | AWS Storage | 3 (3.6) | A | A | Especifica buckets de uso geral, replicação assíncrona, versionamento e requisitos de região e acesso entre contas. | Replicação entre regiões do S3, Versionamento, Contas da AWS | [Replicação de objetos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html), [Requisitos da replicação do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html) |
| 19 | `clf-c02-easy-05-v1/19` | AWS Networking & Content Delivery | 3 (3.2) | D | D | Explicita que a pergunta pede a afirmação incorreta e usa a separação física entre zonas sem generalizar o risco de inundação. | Zona de disponibilidade, Sub-rede zonal, Isolamento de falhas | [Sub-redes da Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) |
| 20 | `clf-c02-easy-05-v1/20` | AWS Storage | 4 (4.1) | CD | CD | Delimita a saída à internet e diferencia a tarifa de recuperação das cobranças por solicitações e do uso de aceleração. | Amazon S3 Standard, Armazenamento em GB-mês, Transferência de dados | [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/) |
| 21 | `clf-c02-easy-05-v1/21` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Especifica o enlace existente e a interface virtual privada. Distingue a função do gateway da conectividade oferecida por VPN ou emparelhamento. | Gateway do AWS Direct Connect, Interface virtual privada, Conectividade híbrida | [Gateways do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-gateways-intro.html), [Associações a gateways virtuais privados](https://docs.aws.amazon.com/directconnect/latest/UserGuide/virtualgateways.html) |
| 22 | `clf-c02-easy-05-v1/22` | AWS Storage | 3 (3.6) | D | D | Delimita a questão à criação de volumes e esclarece a diferença entre criptografia por padrão e a substituição de um volume existente. | Criptografia do EBS, Chaves do AWS KMS, Volumes raiz e de dados | [Criptografia do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-encryption.html), [Exemplos de criptografia do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/encryption-examples.html) |
| 23 | `clf-c02-easy-05-v1/23` | AWS Cloud Architecture & Design | 1 (1.2) | D | D | Descreve instâncias distintas em zonas diferentes e a promoção de uma réplica para gravação após falha. | Failover do Aurora, Cluster em múltiplas zonas, Pilar de confiabilidade | [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html), [Clusters do Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html), [Alta disponibilidade do Amazon Aurora](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html) |
| 24 | `clf-c02-easy-05-v1/24` | AWS Cost Management | 1 (1.4) | C | C | Define uma carga breve e esporádica e explica em que condições a cobrança por execução pode reduzir custos. | Otimização de custos, Execução orientada a eventos, Ociosidade do EC2 | [Guia do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Preços do AWS Lambda](https://aws.amazon.com/lambda/pricing/) |
| 25 | `clf-c02-easy-05-v1/25` | AWS Cloud Architecture & Design | 1 (1.2) | C | C | Explicita o encaminhamento a destinos íntegros e a continuidade após a perda de uma zona. | Alta disponibilidade, Múltiplas zonas de disponibilidade, Balanceamento de carga | [Como o Elastic Load Balancing funciona](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html), [Pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html) |
| 26 | `clf-c02-easy-05-v1/26` | AWS Database | 3 (3.4) | B | B | Diferencia a granularidade de um segundo da frequência de envio de logs, que afeta o ponto mais recente disponível. | Recuperação para um ponto no tempo, Backups automatizados do RDS, Logs de transações | [Backup e restauração de instâncias do RDS](https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/managing-backup-restore.html), [Restauração do Amazon RDS para um horário específico](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html) |
| 27 | `clf-c02-easy-05-v1/27` | AWS Networking & Content Delivery | 3 (3.5) | C | C | Distingue acesso direto, comunicação via NAT e término de VPN, e esclarece que rota, endereço e controles de rede continuam relevantes. | Gateway da internet, Sub-rede pública, Tabela de rotas | [Gateway da internet em uma VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html), [Sub-redes da Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) |
| 28 | `clf-c02-easy-05-v1/28` | AWS Database | 3 (3.4) | B | B | Especifica leituras com consistência eventual em tabelas do DynamoDB e condiciona o ganho de latência a acertos no cache. | DynamoDB Accelerator, Cache em memória, Consistência eventual | [Aceleração em memória com DynamoDB Accelerator](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html), [Consistência de leitura do DAX](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html) |
| 29 | `clf-c02-easy-05-v1/29` | AWS Networking & Content Delivery | 3 (3.5) | B | B | Explicita que a alternativa D afirma um limite de uma sub-rede e menciona os limites de rede e de cota aplicáveis. | Sub-rede, Zona de disponibilidade, VPC regional | [Sub-redes da Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html), [Cotas da Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/amazon-vpc-limits.html) |
| 30 | `clf-c02-easy-05-v1/30` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Usa o compartilhamento de sub-redes como exemplo elegível e diferencia o AWS RAM dos serviços de organização, autorização e distribuição de portfólios. | Compartilhamento de recursos, Unidade organizacional, AWS RAM | [Visão geral do AWS Resource Access Manager](https://docs.aws.amazon.com/ram/latest/userguide/what-is.html), [Compartilhamento de sub-redes da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-sharing.html) |
| 31 | `clf-c02-easy-05-v1/31` | AWS Internet of Things | 3 (3.8) | C | C | Especifica autenticação de dispositivos e roteamento de mensagens. Atualiza WorkSpaces e substitui o AWS Server Migration Service encerrado pelo AWS Transform MGN. | Dispositivos conectados, Mensageria IoT, Roteamento de eventos | [Visão geral do AWS IoT Core](https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html), [Como o AWS IoT Core funciona](https://docs.aws.amazon.com/iot/latest/developerguide/aws-iot-how-it-works.html), [Serviços AWS já encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html), [Mudança de nome para AWS Transform MGN](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-transform-mgn-rebrand/) |
| 32 | `clf-c02-easy-05-v1/32` | AWS Compute | 2 (2.2) | B | B | Especifica a coleta com o agente do CloudWatch e substitui o OpsWorks encerrado e delimita o serviço de fluxo do Kinesis. | CloudWatch Logs, Agente do CloudWatch, Logs de servidores | [Visão geral do CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html), [Agente do CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/install-CloudWatch-Agent-on-EC2-Instance.html), [Serviços AWS já encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 33 | `clf-c02-easy-05-v1/33` | AWS Support | 4 (4.3) | A | A | Contextualiza o Developer Support como plano legado comercial e registra seu fim de suporte em janeiro de 2027 e a exceção do AWS GovCloud (US). | AWS Developer Support legado, Planos de suporte da AWS, Chamados técnicos | [Plano AWS Developer Support](https://aws.amazon.com/premiumsupport/plans/developers/), [Fim de suporte de planos legados](https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html) |
| 34 | `clf-c02-easy-05-v1/34` | AWS Security, Identity, & Compliance | 2 (2.2) | B | B | Corrige a redação e usa recursos reais como distratores, distinguindo relatórios publicados pela AWS das evidências da própria conta. | Relatórios de conformidade, Acordos da AWS, AWS Artifact | [Visão geral do AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 35 | `clf-c02-easy-05-v1/35` | AWS Cloud Benefits | 1 (1.4) | A | A | Explicita infraestrutura compartilhada do provedor e trata a troca de custos de capital por custos de uso como uma característica do modelo de cobrança. | Nuvem pública, Elasticidade, Economia da nuvem | [Conceitos de computação em nuvem](https://aws.amazon.com/what-is-cloud-computing/), [Modelo de precificação da AWS](https://aws.amazon.com/pricing/) |
| 36 | `clf-c02-easy-05-v1/36` | AWS Security, Identity, & Compliance | 4 (4.2) | AC | AC | Trata a cobrança consolidada sem prometer uma única fatura em todos os casos. A opção do CloudTrail agora descreve uma criação automática inexistente, preservando a configuração independente de uma trilha da organização. | Faturamento consolidado, Conta de gerenciamento, Preços por volume | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Descontos por volume no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html) |
| 37 | `clf-c02-easy-05-v1/37` | AWS Compute | 3 (3.3) | C | C | Distingue o provisionamento do ambiente da implantação de um pacote em destinos configurados. O CodeDeploy também admite revisões empacotadas. | AWS Elastic Beanstalk, Pacote de aplicação, Ambiente gerenciado | [Visão geral do Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html), [Pacotes de código-fonte para Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/applications-sourcebundle.html) |
| 38 | `clf-c02-easy-05-v1/38` | AWS Security, Identity, & Compliance | 2 (2.3) | AD | AD | Delimita o acesso direto a operações de identidades do IAM, em vez do dispositivo ou ambiente de onde o administrador acessa a interface. | Identidades do IAM, Console de Gerenciamento da AWS, AWS CLI | [Visão geral do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html), [Identidades no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id.html), [Comandos do IAM na AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/iam/) |
| 39 | `clf-c02-easy-05-v1/39` | AWS Cost Management | 4 (4.1) | C | C | Explicita atributos físicos, posicionamento e elegibilidade da licença. Assim, diferencia a oferta de host dedicado das modalidades de cobrança por uso. | Licenciamento por soquete ou núcleo, Hosts dedicados, Posicionamento de instâncias | [Hosts dedicados no Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html) |
| 40 | `clf-c02-easy-05-v1/40` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Identifica a verificação como o recurso avaliado e reconhece que a API e alarmes do CloudWatch podem participar da configuração. | Route 53, Verificação de integridade, Failover de DNS | [Verificações de integridade do Amazon Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover.html), [Tipos de verificação de integridade do Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/health-checks-types.html) |
| 41 | `clf-c02-easy-05-v1/41` | AWS Networking & Content Delivery | 3 (3.1) | A | A | Especifica um modelo e uma pilha declarativa para diferenciar o provisionamento nativo de ferramentas que podem acionar implantações. | Infraestrutura como código, Modelo declarativo, Pilha de recursos | [Visão geral do AWS CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html) |
| 42 | `clf-c02-easy-05-v1/42` | AWS Compute | 3 (3.3) | AC | AC | Explicita limites de escalonamento e distingue o snapshot de inicialização do SnapStart de um backup durável de arquivos temporários. | Computação sem servidor, Escalabilidade horizontal, Concorrência de funções | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Concorrência e escalabilidade no AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html) |
| 43 | `clf-c02-easy-05-v1/43` | AWS Storage | 3 (3.6) | D | D | Explicita objetos, buckets e chaves. A expressão chave-valor também se aplica a itens de tabelas do DynamoDB. | Armazenamento de objetos, Buckets, Chaves de objetos | [Visão geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Chaves de objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html) |
| 44 | `clf-c02-easy-05-v1/44` | AWS Database | 3 (3.4) | C | C | Delimita o tipo de leitura e distingue o DAX do cache do DynamoDB oferecido pelo ElastiCache. | DynamoDB Accelerator, Cache em memória, Consistência eventual | [Aceleração em memória com DAX](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html), [Modelo de consistência do DAX](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html) |
| 45 | `clf-c02-easy-05-v1/45` | AWS Networking & Content Delivery | 3 (3.5) | AB | AB | Especifica os papéis no cenário de vídeos estáticos e usa o nome atual do Amazon WorkSpaces Applications. | Armazenamento de objetos, Origem do CloudFront, Cache na borda | [Visão geral do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Origens S3 no Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html), [Visão geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) |
| 46 | `clf-c02-easy-05-v1/46` | AWS Support | 4 (4.3) | C | C | Atualiza a referência para o diretório de parceiros e distingue consultoria de terceiros do suporte técnico da AWS. | AWS Partner Network, AWS Services Path, AWS Partner Solutions Finder | [Encontre um parceiro da AWS](https://aws.amazon.com/partners/work-with-partners/), [Níveis da AWS Services Path](https://aws.amazon.com/partners/services-tiers/) |
| 47 | `clf-c02-easy-05-v1/47` | AWS Storage | 3 (3.6) | B | B | Usa o nome S3 Lifecycle e diferencia transições, arquivamento, camadas de acesso e replicação. | S3 Lifecycle, Classes de armazenamento, Transições por idade | [Ciclo de vida no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) |
| 48 | `clf-c02-easy-05-v1/48` | AWS Management & Governance | 2 (2.2) | C | C | Delimita a visualização autenticada dos eventos do AWS Health e usa o nome Amazon Inspector. | AWS Health Dashboard, Eventos da conta, Mudanças programadas | [Eventos da conta no AWS Health Dashboard](https://docs.aws.amazon.com/health/latest/ug/aws-health-account-views.html) |
| 49 | `clf-c02-easy-05-v1/49` | AWS Security, Identity, & Compliance | 2 (2.4) | A | A | Usa o nome Shield Response Team e explicita o requisito de um plano de suporte elegível. | AWS Shield Advanced, Proteção contra DDoS, Shield Response Team | [Visão geral do AWS Shield](https://aws.amazon.com/shield/), [Resposta a incidentes pela Shield Response Team](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html), [Planos de suporte para incidentes de DDoS](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/support.html) |
| 50 | `clf-c02-easy-05-v1/50` | AWS Support | 4 (4.3) | C | C | Atualiza os planos oferecidos a novas contas comerciais e distingue chamados técnicos de solicitações de conta e cobrança. | AWS Business Support+, Suporte técnico, Preço mínimo mensal | [Comparação dos planos de suporte](https://aws.amazon.com/premiumsupport/plans/), [Preços dos planos de suporte](https://aws.amazon.com/premiumsupport/pricing/), [Perguntas frequentes sobre o AWS Support](https://aws.amazon.com/premiumsupport/faqs/) |
| 51 | `clf-c02-easy-05-v1/51` | AWS Compute | 3 (3.8) | CE | CE | Delimita o cenário aos papéis de API HTTP e execução de funções. | API HTTP, Computação sem servidor, Integração do Lambda | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Integrações de APIs HTTP com Lambda](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html), [Visão geral do Amazon API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html) |
| 52 | `clf-c02-easy-05-v1/52` | AWS Compute | 3 (3.3) | AC | AC | Distingue produtos nativos do Lightsail de cargas instaladas pelo cliente, file systems NFS e serviços externos ao Lightsail. | Servidores virtuais, Bancos gerenciados do Lightsail | [Bancos gerenciados no Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-databases.html), [Guia do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/what-is-amazon-lightsail.html) |
| 53 | `clf-c02-easy-05-v1/53` | AWS Shared Responsibility Model | 2 (2.1) | B | B | Converte a pergunta para a forma afirmativa e distingue a configuração de criptografia da implementação do serviço. | Infraestrutura física, Controles do cliente | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 54 | `clf-c02-easy-05-v1/54` | AWS Cloud Architecture & Design | 1 (1.2) | A | A | Identifica a replicação de blocos e o lançamento de instâncias, distinguindo recuperação de servidores de backup e arquivamento de objetos. | Replicação contínua em blocos, Recuperação de servidores | [Guia do AWS Elastic Disaster Recovery](https://docs.aws.amazon.com/drs/latest/userguide/what-is-drs.html), [Conceitos do AWS Elastic Disaster Recovery](https://docs.aws.amazon.com/guidance/latest/deploying-cross-region-disaster-recovery-with-aws-elastic-disaster-recovery/core-concepts.html) |
| 55 | `clf-c02-easy-05-v1/55` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Identifica a distribuição de tráfego a destinos íntegros em várias zonas, pois outros serviços também podem contribuir para a tolerância a falhas. | Balanceamento de carga, Verificações de integridade | [Guia do Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) |
| 56 | `clf-c02-easy-05-v1/56` | AWS Compute | 3 (3.3) | D | D | Usa o nome completo Amazon ECR e distingue o registro do orquestrador, do repositório de pacotes de software e do armazenamento de objetos. | Registro de imagens, Contêineres | [Guia do Amazon ECR](https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html) |
| 57 | `clf-c02-easy-05-v1/57` | AWS Cost Management | 4 (4.3) | A | A | Identifica as verificações de boas práticas do Trusted Advisor e usa os nomes atuais de Amazon Inspector e Amazon EventBridge. | Recomendações de custos, Verificações do Trusted Advisor | [Verificações de otimização de custos do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html) |
| 58 | `clf-c02-easy-05-v1/58` | AWS Management & Governance | 4 (4.3) | B | B | Atualiza o catálogo de referência dos antigos AWS Quick Starts e explicita o modelo e o guia de implantação. | Implementação de referência, Modelo de implantação | [Biblioteca de soluções da AWS](https://aws.amazon.com/solutions/), [Exemplo de guia de implementação na AWS Solutions Library](https://docs.aws.amazon.com/solutions/latest/dynamic-image-transformation-for-amazon-cloudfront/solution-overview.html) |
| 59 | `clf-c02-easy-05-v1/59` | AWS Networking & Content Delivery | 3 (3.5) | CE | CE | Explicita a elasticidade do próprio balanceador, diferencia a escala da frota e delimita a disponibilidade a várias zonas de uma Região. | Elasticidade do balanceador, Disponibilidade em várias zonas | [Recursos do Elastic Load Balancing](https://aws.amazon.com/elasticloadbalancing/features/), [Guia do Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) |
| 60 | `clf-c02-easy-05-v1/60` | AWS Storage | 3 (3.6) | D | D | Usa exemplos de tecnologias da família FSx e descreve corretamente o Amazon EFS como sistema de arquivos NFS. | Sistemas de arquivos gerenciados, Compatibilidade nativa | [Sistemas de arquivos do Amazon FSx](https://aws.amazon.com/fsx/) |
| 61 | `clf-c02-easy-05-v1/61` | AWS Compute | 3 (3.3) | B | B | Identifica a imagem usada na inicialização e distingue a AMI do modelo de execução, do volume e do pipeline que pode gerá-la. | Imagem de máquina, Inicialização do EC2 | [Imagens de máquina da Amazon](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html) |
| 62 | `clf-c02-easy-05-v1/62` | AWS Cost Management | 4 (4.1) | B | B | Troca a calculadora legada por um cenário com o Migration Evaluator e avalia os dados de capacidade do inventário, em vez de um campo obrigatório de entrada. | Inventário de servidores, Dimensionamento do EC2 | [Caso de negócio com o Migration Evaluator](https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-tools/business-case-migration-evaluator.html), [Perguntas frequentes sobre o Migration Evaluator](https://aws.amazon.com/migration-evaluator/faqs/) |
| 63 | `clf-c02-easy-05-v1/63` | AWS Storage | 3 (3.6) | AE | AE | Especifica acesso por NFS ou volume anexado ao EC2. Delimita o distrator à oferta de objetos do Lightsail, que também tem armazenamento em blocos. | Armazenamento em arquivos, Armazenamento em blocos | [Guia do Amazon EFS](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [Guia do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/what-is-ebs.html) |
| 64 | `clf-c02-easy-05-v1/64` | AWS Networking & Content Delivery | 3 (3.2) | B | B | Delimita o conceito no CloudFront e usa o termo ponto de presença. | Ponto de presença, Rede de distribuição de conteúdo | [Guia do Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Infraestrutura global da AWS](https://aws.amazon.com/about-aws/global-infrastructure/) |
| 65 | `clf-c02-easy-05-v1/65` | AWS Compute | 3 (3.3) | D | D | Distingue execução de funções de tarefas de contêiner, que também podem usar capacidade sem servidor, e padroniza o nome do Lightsail. | Computação sem servidor, Funções orientadas a eventos | [Guia do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

Which of the following are advantages of using the AWS cloud computing over legacy IT? (Select TWO.)

**Enunciado revisado**

Compared with conventional on-premises IT, which TWO AWS Cloud benefits can help a company release applications more quickly and adjust capacity as demand changes?

**Alternativa A recebida**

You are able to pass responsibility for the availability of your application to AWS

**Alternativa A revisada**

AWS takes full responsibility for your application's availability.

**Alternativa B recebida**

You can bring new applications to market faster

**Alternativa B revisada**

You can bring new applications to market faster.

**Alternativa C recebida**

You can bring services closer to your end users

**Alternativa C revisada**

AWS automatically places all services near every end user.

**Alternativa D recebida**

You don't need to worry about over provisioning as you can elastically scale

**Alternativa D revisada**

You can reduce excess capacity by scaling resources with demand.

**Alternativa E recebida**

You don't need to patch your operating systems

**Alternativa E revisada**

You never need to patch any operating system you use on AWS.

### Questão 2

**Enunciado recebido**

A company is looking to centrally configure and manage firewall rules across their AWS environment. Which AWS services can assist in applying firewall rules consistently across AWS VPCs and accounts? (Select TWO.)

**Enunciado revisado**

A company needs managed network traffic filtering for its VPCs and central enforcement of the corresponding firewall policy across member accounts in AWS Organizations. Which TWO AWS services serve these roles?

### Questão 3

**Enunciado recebido**

A company has deployed several relational databases on Amazon RDS. Every month, the database software vendor releases new security patches that need to be applied to the database. What is the MOST efficient way to apply the security patches?

**Enunciado revisado**

A company runs relational databases on standard Amazon RDS instances. It wants RDS to apply eligible minor engine updates that include security fixes during planned maintenance. What should the company do?

**Alternativa B recebida**

Enable automatic patching for the instances using the Amazon RDS console

**Alternativa B revisada**

Enable automatic minor version upgrades in Amazon RDS and set a maintenance window.

**Alternativa C recebida**

In AWS Config, conﬁgure a rule for the instances and the required patch level

**Alternativa C revisada**

In AWS Config, configure a rule for the instances and the required patch level

### Questão 4

**Alternativa B recebida**

Amazon SageMaker

**Alternativa B revisada**

Amazon SageMaker AI

### Questão 5

**Enunciado recebido**

How can a company protect their Amazon S3 data from a regional disaster?

**Enunciado revisado**

A company needs a copy of eligible Amazon S3 objects in a bucket in another AWS Region to prepare for a regional disruption. Which option meets the requirement?

**Alternativa A recebida**

Use Cross-Region Replication (CRR) to copy to another region

**Alternativa A revisada**

Use Cross-Region Replication (CRR) to copy to another Region.

**Alternativa D recebida**

Archive to Amazon Glacier

**Alternativa D revisada**

Archive objects to an S3 Glacier storage class in the source bucket.

### Questão 6

**Alternativa A recebida**

Gain access to free technical support services

**Alternativa A revisada**

Receive free, direct technical support for production workload issues.

**Alternativa C recebida**

Gain end-to-end operational management of the entire infrastructure stack

**Alternativa C revisada**

Transfer all operations across the entire workload stack to AWS by default.

### Questão 7

**Enunciado recebido**

Which service allows an organization to bring their own licensing on host hardware that is physically isolated from other AWS accounts?

**Enunciado revisado**

Which Amazon EC2 option provides a physical server dedicated to one account, with visibility into physical cores and sockets for eligible bring-your-own-license arrangements?

### Questão 8

**Enunciado recebido**

Which AWS security service provides a firewall at the subnet level within a VPC?

**Enunciado revisado**

Which Amazon VPC feature provides a stateless traffic filter at the subnet boundary?

### Questão 9

**Enunciado recebido**

To reward customers for using their services, what are two ways AWS reduce prices? (Select TWO.)

**Enunciado revisado**

Which TWO pricing mechanisms can reduce the effective unit price for eligible AWS usage?

**Alternativa A recebida**

Removal of termination fees for customers who spend more

**Alternativa A revisada**

Automatic removal of termination fees for high-spend accounts.

**Alternativa B recebida**

Discounts for using a wider variety of services

**Alternativa B revisada**

A general discount for using more distinct AWS services.

**Alternativa C recebida**

Reduction in inbound data transfer charges

**Alternativa C revisada**

An inbound data transfer discount granted for using more AWS services.

**Alternativa D recebida**

Volume based discounts when you use more services

**Alternativa D revisada**

Lower unit prices at higher usage tiers for eligible services.

**Alternativa E recebida**

Reduced cost for reserved capacity

**Alternativa E revisada**

A term commitment such as an EC2 Reserved Instance for matching usage.

### Questão 10

**Enunciado recebido**

Which of the following must be used together to gain programmatic access to an AWS account? (Select TWO.)

**Enunciado revisado**

When signing AWS API requests using a long-term IAM access key with AWS Signature Version 4, which TWO parts of the key must be used?

### Questão 11

**Enunciado recebido**

Which AWS service is part of the suite of "serverless" services and runs code as functions?

**Enunciado revisado**

Which AWS service runs application code as serverless functions in response to events or direct invocations?

### Questão 12

**Alternativa D recebida**

Create individual IAM users

**Alternativa D revisada**

Give all employees long-term IAM user credentials.

### Questão 13

**Enunciado recebido**

An Elastic IP Address can be remapped between EC2 instances across which boundaries?

**Enunciado revisado**

Two eligible EC2 instances are in the same AWS Region and the same network border group. Which AWS geographic boundary can an Elastic IP address cross when it is reassociated between those instances?

### Questão 14

**Enunciado recebido**

How can an online education company ensure their video courses play with minimal latency for their users around the world?

**Enunciado revisado**

An online education company stores video courses in an S3 bucket. It wants repeated playback requests to be served from a cache near viewers around the world. What should it use?

**Alternativa A recebida**

Use Amazon EBS Cross Region Replication to get the content close to the users

**Alternativa A revisada**

Copy Amazon EBS snapshots to other Regions.

### Questão 15

**Enunciado recebido**

Which AWS components aid in the construction of fault-tolerant applications? (Select TWO.)

**Enunciado revisado**

An EC2 recovery plan needs a standard image to launch replacements and a public IPv4 address that can be reassociated to a compatible replacement in the same Region and network border group. Which TWO AWS features provide those capabilities?

**Alternativa D recebida**

Block device mappings

**Alternativa D revisada**

Block device mappings alone

### Questão 16

**Enunciado recebido**

A Cloud Practitioner is developing a disaster recovery plan and intends to replicate data between multiple geographic areas. Which of the following meets these requirements?

**Enunciado revisado**

A Cloud Practitioner is planning disaster recovery and needs to replicate data between separate geographic areas beyond one AWS Region. Which AWS global infrastructure unit should they choose as the replication destination?

### Questão 17

**Enunciado recebido**

What are the benefits of using IAM roles for applications that run on EC2 instances? (Select TWO.)

**Enunciado revisado**

An application on an Amazon EC2 instance needs AWS API access. Which TWO benefits does an IAM role delivered through the instance profile provide compared with storing long-term access keys in the application?

**Alternativa B recebida**

More secure than storing access keys within applications

**Alternativa B revisada**

The application can use temporary credentials without storing long-term access keys.

**Alternativa C recebida**

Easier to configure than using storing access keys within the EC2 instance

**Alternativa C revisada**

The role requires the team to distribute a static key to each instance.

**Alternativa D recebida**

Can apply multiple roles to a single instance

**Alternativa D revisada**

A single EC2 instance profile can contain several IAM roles.

**Alternativa E recebida**

It is easier to manage IAM roles

**Alternativa E revisada**

The team can manage permissions through role policies and rely on automatic credential renewal.

### Questão 18

**Enunciado recebido**

Which of the following statements is correct about Amazon S3 cross-region replication?

**Enunciado revisado**

Which statement about S3 Cross-Region Replication (CRR) between general-purpose buckets is correct?

**Alternativa A recebida**

S3 buckets conﬁgured for cross-region replication can be owned by a single AWS account or by different accounts

**Alternativa A revisada**

The source and destination buckets can be owned by the same AWS account or by different AWS accounts.

### Questão 19

**Enunciado recebido**

Which of the following descriptions is incorrect in relation to the design of Availability Zones?

**Enunciado revisado**

Which statement about Availability Zones and the VPC subnets placed in them is INCORRECT?

**Alternativa A recebida**

AZ’s have direct, low-latency, high throughput and redundant network connections between each other

**Alternativa A revisada**

AZs in a Region have high-throughput, low-latency, redundant network connections.

**Alternativa B recebida**

AZs are physically separated within a typical metropolitan region and are located in lower risk flood plains

**Alternativa B revisada**

AZs are physically separated within an AWS Region.

### Questão 20

**Enunciado recebido**

What charges are applicable to Amazon S3 Standard storage class? (Select TWO.)

**Enunciado revisado**

A company stores files in Amazon S3 Standard and serves them over the public internet. Which two listed charges can apply? (Select TWO.)

**Alternativa B recebida**

Data ingress

**Alternativa B revisada**

Ordinary inbound internet data transfer

**Alternativa C recebida**

Per GB/month storage fee

**Alternativa C revisada**

Per GB-month storage fee

**Alternativa D recebida**

Data egress

**Alternativa D revisada**

Outbound internet data transfer

**Alternativa E recebida**

Retrieval fee

**Alternativa E revisada**

Storage-class retrieval fee

### Questão 21

**Enunciado recebido**

How can a company connect from their on-premises network to VPCs in multiple regions using private connections?

**Enunciado revisado**

A company already has a dedicated AWS Direct Connect link and a private virtual interface. It needs that interface to reach several VPCs in different AWS Regions through their virtual private gateways. Which component should it use?

**Alternativa C recebida**

AWS Managed VPN

**Alternativa C revisada**

AWS Site-to-Site VPN

### Questão 22

**Enunciado recebido**

Which type of EBS volumes can be encrypted?

**Enunciado revisado**

When creating Amazon EBS volumes for an EC2 instance, which volumes can use EBS encryption?

### Questão 23

**Enunciado recebido**

A user deploys an Amazon Aurora database instance in multiple Availability Zones.  This strategy involves which pillar of the AWS Well-Architected Framework?

**Enunciado revisado**

An Amazon Aurora cluster has a writer in one Availability Zone and an Aurora Replica in another. The replica can take over when the writer fails. Which AWS Well-Architected pillar does this design illustrate?

**Alternativa A recebida**

Performance efﬁciency

**Alternativa A revisada**

Performance efficiency

### Questão 24

**Enunciado recebido**

Which of the below is an example of optimizing for cost?

**Enunciado revisado**

A company keeps an EC2 instance running all day for a short processing job triggered by a few unpredictable events. Which change could reduce the cost of idle compute if the job fits the target service limits?

**Alternativa B recebida**

Choosing the fastest EC2 instance to ensure performance

**Alternativa B revisada**

Choose the fastest EC2 instance to ensure performance

**Alternativa C recebida**

Replace an EC2 compute instance with AWS Lambda

**Alternativa C revisada**

Run the short job as an event-triggered AWS Lambda function.

**Alternativa D recebida**

Provision extra capacity to allow for growth

**Alternativa D revisada**

Provision extra EC2 capacity in advance to allow for growth.

### Questão 25

**Enunciado recebido**

An application that is deployed across multiple Availability Zones could be described as:

**Enunciado revisado**

An application runs in multiple Availability Zones in one AWS Region. A load balancer directs requests to healthy targets, and the application can still serve requests after losing one zone. What does this design demonstrate?

### Questão 26

**Enunciado recebido**

Which type of Amazon RDS automated backup allows you to restore the database with a granularity of as little as 5 minutes?

**Enunciado revisado**

An RDS database has automated backups enabled. The team wants to restore it to a specific second before an accidental change, within the retention period and before the latest restorable time. Which feature should it use?

**Alternativa C recebida**

Snapshot backup

**Alternativa C revisada**

Restore a manual snapshot

### Questão 27

**Enunciado recebido**

When designing a VPC, what is the purpose of an Internet Gateway?

**Enunciado revisado**

What role does an internet gateway attached to a VPC play?

**Alternativa B recebida**

Provides Internet access for EC2 instances in private subnets

**Alternativa B revisada**

Provides direct internet access for EC2 instances in private subnets.

**Alternativa C recebida**

Enables Internet communications for instances in public subnets

**Alternativa C revisada**

Enables internet communication for suitably configured instances in public subnets.

### Questão 28

**Enunciado recebido**

Which service is used for caching data?

**Enunciado revisado**

Which service provides a managed in-memory cache for eventually consistent reads from Amazon DynamoDB tables?

**Alternativa B recebida**

Amazon DynamoDB DAX

**Alternativa B revisada**

Amazon DynamoDB Accelerator (DAX)

### Questão 29

**Enunciado recebido**

What is the relationship between subnets and availability zones?

**Enunciado revisado**

How are Amazon VPC subnets related to Availability Zones?

**Alternativa D recebida**

You can create one subnet per availability zone

**Alternativa D revisada**

Each Availability Zone supports only one subnet per VPC.

### Questão 30

**Enunciado recebido**

Which AWS service allows you to securely share your AWS resources across AWS accounts or within your organization, helping you to reduce operational overhead and to centrally manage access to the shared resources?

**Enunciado revisado**

A company wants to share supported AWS resources, such as VPC subnets, with member accounts in an organizational unit. Which service should it use to create the resource share?

### Questão 31

**Enunciado recebido**

Which AWS service lets connected devices easily and securely interact with cloud applications and other devices?

**Enunciado revisado**

Which AWS managed service authenticates connected devices and routes their messages to cloud applications or other devices?

**Alternativa A recebida**

Amazon Workspaces

**Alternativa A revisada**

Amazon WorkSpaces Personal

**Alternativa B recebida**

AWS Server Migration Service (SMS)

**Alternativa B revisada**

AWS Transform MGN

### Questão 32

**Enunciado recebido**

Which service can you use to monitor, store and access log files generated by EC2 instances and on-premises servers?

**Enunciado revisado**

A team needs to collect server log files from Amazon EC2 instances and on-premises machines in one managed location, where operators can search and monitor the records. Which service meets this requirement?

**Alternativa C recebida**

Amazon Kinesis

**Alternativa C revisada**

Amazon Kinesis Data Streams

**Alternativa D recebida**

AWS OpsWorks

**Alternativa D revisada**

AWS Config

### Questão 33

**Enunciado recebido**

Which AWS support plan provides email only support by Cloud Support Associates?

**Enunciado revisado**

A commercial AWS customer has retained a legacy support plan during the transition to the newer plans. Which legacy plan offers technical assistance through support cases during business hours, without the phone and chat channels provided by higher tiers?

**Alternativa A recebida**

Developer

**Alternativa A revisada**

AWS Developer Support

**Alternativa B recebida**

Basic

**Alternativa B revisada**

AWS Basic Support

**Alternativa C recebida**

Enterprise

**Alternativa C revisada**

AWS Enterprise Support

**Alternativa D recebida**

Business

**Alternativa D revisada**

AWS Business Support+

### Questão 34

**Enunciado recebido**

What is the name of the online, self-service portal that AWS provides to enable customers to view reports and, such as PCI reports, and accept agreements?

**Enunciado revisado**

Which self-service AWS portal lets customers download AWS compliance reports, such as PCI reports, and review or accept available agreements?

**Alternativa A recebida**

AWS Compliance Portal

**Alternativa A revisada**

AWS Compliance Center

**Alternativa C recebida**

AWS DocuFact

**Alternativa C revisada**

AWS Audit Manager

**Alternativa D recebida**

AWS Documentation Portal

**Alternativa D revisada**

AWS Documentation

### Questão 35

**Enunciado recebido**

A company wants to utilize a pay as you go cloud model for all of their applications without CAPEX costs and which is highly elastic. Which cloud delivery model will suit them best?

**Enunciado revisado**

A company wants to run all its applications on a provider's shared cloud infrastructure without owning a data center. It wants elastic capacity and usage-based billing. Which cloud deployment model meets these requirements?

**Alternativa A recebida**

Public

**Alternativa A revisada**

Public cloud

**Alternativa B recebida**

Private

**Alternativa B revisada**

Private cloud

**Alternativa C recebida**

Hybrid

**Alternativa C revisada**

Hybrid cloud

**Alternativa D recebida**

On-premise

**Alternativa D revisada**

On-premises deployment

### Questão 36

**Enunciado recebido**

What are two correct statements about AWS Organizations with consolidated billing? (Select TWO.)

**Enunciado revisado**

Which statements describe AWS Organizations consolidated billing? (Select TWO.)

**Alternativa A recebida**

One bill provided for multiple accounts

**Alternativa A revisada**

The management account pays charges for the member accounts.

**Alternativa B recebida**

Multiple bills are provided per organization

**Alternativa B revisada**

Each member account must always pay its own separate invoice.

**Alternativa C recebida**

Volume pricing discounts applied across multiple accounts

**Alternativa C revisada**

Eligible usage across member accounts can be combined for volume discounts.

**Alternativa D recebida**

Linked accounts lose their management independence

**Alternativa D revisada**

Member account administrators automatically lose the ability to manage resources in their accounts.

**Alternativa E recebida**

CloudTrail can be configured per organization

**Alternativa E revisada**

Consolidated billing automatically creates a CloudTrail organization trail.

### Questão 37

**Enunciado recebido**

With which service can a developer upload code using a ZIP or WAR file and have the service handle the end-to-end deployment of the resources?

**Enunciado revisado**

A developer has a supported application packaged in a ZIP or WAR file. Which service can accept the bundle and provision a web application environment, including compute, load balancing, and scaling?

### Questão 38

**Enunciado recebido**

Which tools can you use to manage identities in IAM? (Select TWO.)

**Enunciado revisado**

Which AWS tools give administrators direct access to IAM operations for managing IAM users, groups, and roles? (Select TWO.)

**Alternativa B recebida**

Amazon Workspaces

**Alternativa B revisada**

Amazon WorkSpaces Personal

**Alternativa D recebida**

AWS Command Line Tools

**Alternativa D revisada**

AWS Command Line Interface (AWS CLI)

**Alternativa E recebida**

EC2 Management Console

**Alternativa E revisada**

Amazon EC2 console alone

### Questão 39

**Enunciado recebido**

Which of the following Amazon EC2 pricing models allows customers to use existing server-bound software licenses?

**Enunciado revisado**

A company has eligible software licenses tied to physical server sockets or cores. Which Amazon EC2 offering provides visibility into the underlying host and control over instance placement so the company can apply those license terms?

**Alternativa B recebida**

On-Demand Instances

**Alternativa B revisada**

On-Demand Instances on shared hardware

### Questão 40

**Enunciado recebido**

How can you configure Amazon Route 53 to monitor the health and performance of your application?

**Enunciado revisado**

Which Amazon Route 53 feature evaluates application endpoints periodically and can use their health status in a DNS failover policy?

**Alternativa B recebida**

Using DNS lookups

**Alternativa B revisada**

Using DNS lookups alone

**Alternativa C recebida**

Using the Route 53 API

**Alternativa C revisada**

Using the Route 53 API only to list DNS records

**Alternativa D recebida**

Using CloudWatch

**Alternativa D revisada**

Using a CloudWatch dashboard without a Route 53 health check

### Questão 41

**Enunciado recebido**

A developer needs a way to automatically provision a collection of AWS resources. Which AWS service is primarily used for deploying infrastructure as code?

**Enunciado revisado**

A developer wants to declare AWS resources in a template and create, update, or delete them together as a stack. Which AWS service provides this capability?

### Questão 42

**Enunciado recebido**

What are two benefits of using AWS Lambda? (Select TWO.)

**Enunciado revisado**

Which are benefits of using AWS Lambda to run an event-driven function? (Select TWO.)

**Alternativa B recebida**

Flexible operating system choices

**Alternativa B revisada**

Ability to choose and patch any guest operating system

**Alternativa C recebida**

Continuous scaling (scale out)

**Alternativa C revisada**

Automatic horizontal scaling through concurrent invocations

**Alternativa D recebida**

Integrated snapshots

**Alternativa D revisada**

Automatic durable disk snapshots of each function’s temporary files

**Alternativa E recebida**

Open source software

**Alternativa E revisada**

The managed AWS Lambda service is open source

### Questão 43

**Enunciado recebido**

Which type of storage stores objects comprised of key, value pairs?

**Enunciado revisado**

Which AWS service stores data as objects within buckets, using an object key to identify each object within the bucket?

### Questão 44

**Enunciado recebido**

Which DynamoDB feature provides in-memory acceleration to tables that result in significant performance improvements?

**Enunciado revisado**

Which DynamoDB feature uses a dedicated in-memory cache cluster for eventually consistent reads and forwards strongly consistent reads to DynamoDB without caching the results?

### Questão 45

**Enunciado recebido**

A cloud practitioner needs to decrease application latency and increase performance for globally distributed users. Which services can assist? (Select TWO.)

**Enunciado revisado**

A team distributes static video files to a global audience. It wants managed object storage as the origin and a content delivery network (CDN) that can cache the files near viewers. Which two AWS services fill these roles? (Select TWO.)

**Alternativa D recebida**

Amazon AppStream 2.0

**Alternativa D revisada**

Amazon WorkSpaces Applications

### Questão 46

**Enunciado recebido**

Which AWS program can help an organization to design, build, and manage their workloads on AWS?

**Enunciado revisado**

A company wants to hire a third-party firm to design, deploy, and operate AWS workloads. Which AWS directory helps customers find firms offering these services?

**Alternativa C recebida**

APN Consulting Partners

**Alternativa C revisada**

AWS Partner Solutions Finder

**Alternativa D recebida**

APN Technology Consultants

**Alternativa D revisada**

AWS Training and Certification

### Questão 47

**Enunciado recebido**

What feature of Amazon S3 enables you to set rules to automatically transfer objects between different storage classes at defined time intervals?

**Enunciado revisado**

Which Amazon S3 feature lets you define rules to transition eligible objects between storage classes when they reach a specified age?

**Alternativa A recebida**

Auto Lifecycle Scaling

**Alternativa A revisada**

S3 Intelligent-Tiering

**Alternativa B recebida**

Object Lifecycle Management

**Alternativa B revisada**

S3 Lifecycle

**Alternativa C recebida**

S3 Archiving

**Alternativa C revisada**

S3 Glacier Flexible Retrieval

**Alternativa D recebida**

Elastic Data Management

**Alternativa D revisada**

S3 Replication

### Questão 48

**Enunciado recebido**

Which service provides alerts and remediation guidance when AWS is experiencing events that may impact you?

**Enunciado revisado**

Which AWS interface shows events and scheduled changes that may affect your account's AWS resources, including affected resources and recommended actions when available?

**Alternativa B recebida**

AWS Inspector

**Alternativa B revisada**

Amazon Inspector

### Questão 49

**Enunciado recebido**

A company needs protection from distributed denial of service (DDoS) attacks on its website and assistance from AWS experts during such events. Which AWS managed service will meet these requirements?

**Enunciado revisado**

A company with AWS Enterprise Support runs a public website on supported AWS resources. It wants managed DDoS protection and specialist assistance from the Shield Response Team during a DDoS event. Which subscription meets both requirements?

### Questão 50

**Enunciado recebido**

Which support plan is the lowest cost option that allows unlimited cases to be open?

**Enunciado revisado**

For a new AWS account in a standard commercial Region, which currently offered support plan has the lowest published monthly minimum among the plans that allow unlimited technical support cases?

**Alternativa A recebida**

Enterprise

**Alternativa A revisada**

AWS Enterprise Support

**Alternativa B recebida**

Business

**Alternativa B revisada**

AWS Unified Operations

**Alternativa C recebida**

Developer

**Alternativa C revisada**

AWS Business Support+

**Alternativa D recebida**

Basic

**Alternativa D revisada**

AWS Basic Support

### Questão 51

**Enunciado recebido**

Which AWS services form the app-facing services of the AWS serverless infrastructure? (Select TWO.)

**Enunciado revisado**

A team needs a managed HTTP API that receives client requests and invokes serverless functions to run business logic. Which two AWS services provide the API entry point and the function runtime? (Select TWO.)

### Questão 52

**Enunciado recebido**

What offerings are included in the Amazon LightSail product set? (Select TWO.)

**Enunciado revisado**

Which capabilities are offered as products directly within Amazon Lightsail? (Select TWO.)

**Alternativa C recebida**

Virtual Private Server

**Alternativa C revisada**

Virtual private server

**Alternativa D recebida**

File storage

**Alternativa D revisada**

Managed shared NFS file system

**Alternativa E recebida**

NoSQL database

**Alternativa E revisada**

Managed NoSQL database

### Questão 53

**Enunciado recebido**

Under the AWS Shared Responsibility Model, which of the following is the customer NOT responsible for?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which task is handled by AWS?

**Alternativa B recebida**

Installing firmware updates on host servers

**Alternativa B revisada**

Installing firmware updates on AWS physical host servers

**Alternativa C recebida**

Applying encryption to data stored on an EBS volume

**Alternativa C revisada**

Selecting encryption settings for a customer's Amazon EBS volume

### Questão 54

**Enunciado recebido**

Which AWS service is designed to minimize downtime and data loss with fast, reliable recovery of on-premises and cloud-based applications using affordable storage, and minimal compute?

**Enunciado revisado**

A company needs continuous block-level replication of on-premises and cloud servers to a low-cost staging area in AWS. Which managed service can launch recovery instances after a disruption?

**Alternativa C recebida**

Amazon S3 Glacier

**Alternativa C revisada**

Amazon S3 Glacier storage classes

### Questão 55

**Enunciado recebido**

Which service is used introduce fault tolerance into an application architecture?

**Enunciado revisado**

Which AWS service can distribute incoming application traffic across healthy Amazon EC2 targets in several enabled Availability Zones?

**Alternativa A recebida**

Amazon Elastic Load Balancing

**Alternativa A revisada**

Elastic Load Balancing

### Questão 56

**Enunciado recebido**

What is the name of the AWS managed Docker registry service used by the Amazon Elastic Container Service (ECS)?

**Enunciado revisado**

Which AWS managed registry can store Docker-compatible and OCI container images for Amazon ECS tasks?

**Alternativa A recebida**

ECS Container Registry

**Alternativa A revisada**

Amazon Elastic Container Service (Amazon ECS)

**Alternativa B recebida**

Docker Container Registry

**Alternativa B revisada**

AWS CodeArtifact

**Alternativa C recebida**

Docker Image Repository

**Alternativa C revisada**

Amazon Simple Storage Service (Amazon S3)

**Alternativa D recebida**

Elastic Container Registry

**Alternativa D revisada**

Amazon Elastic Container Registry (Amazon ECR)

### Questão 57

**Enunciado recebido**

Which AWS service can assist with providing recommended actions on cost optimization?

**Enunciado revisado**

Which of these services provides built-in best-practice checks with recommended actions for AWS cost optimization?

**Alternativa C recebida**

AWS Inspector

**Alternativa C revisada**

Amazon Inspector

**Alternativa D recebida**

Amazon CloudWatch Events

**Alternativa D revisada**

Amazon EventBridge

### Questão 58

**Enunciado recebido**

A Cloud Practitioner needs to rapidly deploy a popular IT solution and start using it immediately. What should the Cloud Practitioner use?

**Enunciado revisado**

A Cloud Practitioner wants to find a deployable reference implementation for a common IT use case, including a deployment template and an implementation guide. Which AWS catalog should they use?

**Alternativa B recebida**

AWS Quick Start reference deployments

**Alternativa B revisada**

Deployable reference solutions in AWS Solutions Library

### Questão 59

**Enunciado recebido**

What are the primary benefits of using AWS Elastic Load Balancing? (Select TWO.)

**Enunciado revisado**

A company places an AWS load balancer in front of healthy targets registered in multiple Availability Zones of one Region. Which two benefits does Elastic Load Balancing provide in this setup? (Select TWO.)

**Alternativa A recebida**

Regional resilience

**Alternativa A revisada**

Automatic disaster recovery to a separate AWS Region

**Alternativa C recebida**

Elasticity

**Alternativa C revisada**

Elastic scaling of load-balancer capacity

**Alternativa D recebida**

Automation

**Alternativa D revisada**

Automatic scaling of the number of registered EC2 instances

**Alternativa E recebida**

High availability

**Alternativa E revisada**

High availability through routing to healthy targets across enabled zones

### Questão 60

**Enunciado recebido**

Which AWS service provides fully managed third-party file systems, with native compatibility and a rich feature set, to be used with a broad range of AWS services?

**Enunciado revisado**

Which AWS service offers a family of managed file systems based on technologies such as Windows File Server, NetApp ONTAP, and OpenZFS?

### Questão 61

**Enunciado recebido**

Which AWS feature of Amazon EC2 allows an administrator to create a standardized image that can be used for launching new instances?

**Enunciado revisado**

Which Amazon EC2 artifact can be selected when launching an instance to supply a standardized operating system and initial software image?

**Alternativa A recebida**

Amazon Block Template

**Alternativa A revisada**

Amazon EC2 launch template

**Alternativa B recebida**

Amazon Machine Image

**Alternativa B revisada**

Amazon Machine Image (AMI)

**Alternativa C recebida**

Amazon EBS Mount Point

**Alternativa C revisada**

Amazon EBS volume

**Alternativa D recebida**

Amazon Golden Image

**Alternativa D revisada**

EC2 Image Builder pipeline

### Questão 62

**Enunciado recebido**

What information must be entered into the AWS TCO Calculator?

**Enunciado revisado**

A company is using Migration Evaluator to estimate the cost of moving its on-premises compute workloads to AWS. Which input describes the current server capacity and helps identify appropriately sized EC2 instances?

**Alternativa A recebida**

The number of end users in your company

**Alternativa A revisada**

The number of end users in the company

**Alternativa B recebida**

The number of servers in your company

**Alternativa B revisada**

An inventory of the servers being assessed, including CPU and memory

**Alternativa C recebida**

The number of applications in your company

**Alternativa C revisada**

The number of applications in the company

**Alternativa D recebida**

The number of storage systems in your company

**Alternativa D revisada**

The number of storage systems in the company

### Questão 63

**Enunciado recebido**

Which services allow you to store files on AWS? (Select TWO.)

**Enunciado revisado**

An application running on Amazon EC2 needs persistent files accessed through an operating system file system. Which choices provide either a shared NFS file system or an attachable block volume that the operating system can format? (Select TWO.)

**Alternativa B recebida**

Amazon LightSail

**Alternativa B revisada**

Amazon Lightsail object storage

### Questão 64

**Enunciado recebido**

What is an Edge location?

**Enunciado revisado**

In the context of Amazon CloudFront, what is an edge location?

**Alternativa B recebida**

A content delivery network (CDN) endpoint for CloudFront

**Alternativa B revisada**

A point of presence in the CloudFront content delivery network

### Questão 65

**Enunciado recebido**

Which service runs your application code only when needed without needing to run servers?

**Enunciado revisado**

Which AWS service runs application code as functions invoked by events, with AWS managing the execution servers?

**Alternativa B recebida**

AWS LightSail

**Alternativa B revisada**

Amazon Lightsail

## Diagramas didáticos

**Questão 5. Réplica de objetos em outra Região.**

```mermaid
flowchart LR
  Source["Bucket de origem · Região A"] -->|"Regra de CRR"| Destination["Bucket de destino · Região B"]
```

**Questão 17. Credenciais temporárias para aplicações no EC2.**

```mermaid
flowchart LR
  Role["Função do IAM"] --> Profile["Perfil da instância"]
  Profile -->|"Credenciais temporárias"| App["Aplicação na instância EC2"]
  App -->|"Chamadas autorizadas"| Service["Serviço da AWS"]
```

**Questão 28. Cache de leituras compatíveis do DynamoDB.**

```mermaid
flowchart LR
  App["Aplicação"] --> DAX["Cluster DAX"]
  DAX -->|"Leitura sem resposta em cache"| DB["Tabela do Amazon DynamoDB"]
  DAX -->|"Resposta em cache"| App
```

**Questão 45. Arquivos estáticos entregues pela rede de borda.**

```mermaid
flowchart LR
  Viewers["Usuários"] --> Edge["Ponto de presença do Amazon CloudFront"]
  Edge -->|"Consulta à origem quando necessário"| Bucket["Bucket do Amazon S3"]
```

**Questão 54. Replicação contínua e início da recuperação.**

```mermaid
flowchart LR
  Source["Servidores de origem"] -->|"Replicação de discos"| Stage["Área de preparação na AWS"]
  Stage -->|"Teste ou ativação de recuperação"| Recovery["Instâncias de recuperação no EC2"]
```
