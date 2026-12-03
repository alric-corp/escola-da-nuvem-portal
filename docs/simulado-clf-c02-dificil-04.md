# CLF-C02 · Difícil · Simulado 4

O banco `clf-c02-hard-04-v1` reúne as 65 questões fornecidas para o quarto simulado Difícil. Cada ID local corresponde ao número na sequência recebida. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 281 alternativas em português e inglês, 65 explicações gerais bilíngues e 65 pares de listas de destaques. As 281 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. As tarefas representam a classificação editorial pelos conceitos testados. As questões 6 e 50 foram preservadas como prática complementar. O guia do CLF-C02 lista AWS Device Farm e AWS CodeDeploy fora do escopo do exame. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Recebido | Revisado |
| --- | --- | ---: | ---: |
| 1 | Conceitos de nuvem | 14 | 6 |
| 2 | Segurança e conformidade | 14 | 12 |
| 3 | Tecnologia e serviços | 23 | 30 |
| 4 | Cobrança, preços e suporte | 14 | 17 |
| | Total | 65 | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão | Tradução | Revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-hard-04-v1/1` | 3 (3.8) | D | D | Especifiquei a elegibilidade e o registro dos servidores. O feedback identifica as quatro ferramentas de administração solicitadas. | AWS Systems Manager, Nós gerenciados, Operações híbridas | [Ferramentas do AWS Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-tools.html), [Systems Manager em ambientes híbridos](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-hybrid-multicloud.html) | Completa | Revisada |
| 2 | `clf-c02-hard-04-v1/2` | 4 (4.1) | BE | BE | Explicitei o perfil das duas cargas e retirei afirmações absolutas sobre interrupções e descontos. RIs são compromissos de cobrança, e o benefício depende do uso elegível. | Planos de preço do EC2, Instâncias reservadas, Instâncias Spot | [Preços de instâncias reservadas do EC2](https://aws.amazon.com/ec2/pricing/reserved-instances/pricing/), [Capacidade Amazon EC2 Spot](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html), [Opções de preço do Amazon EC2](https://aws.amazon.com/ec2/pricing/) | Completa | Revisada |
| 3 | `clf-c02-hard-04-v1/3` | 2 → 3 (3.5) | C | C | Reclassifiquei para redes. A comparação de endpoints do tipo gateway fica limitada àquele tipo de endpoint, sem generalizar todos os recursos do PrivateLink. | Amazon SQS, AWS PrivateLink, Endpoint de VPC | [Conectividade privada entre VPC e SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-internetwork-traffic-privacy.html), [Endpoints de interface do AWS PrivateLink](https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html), [Endpoints do tipo gateway](https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html) | Completa | Revisada |
| 4 | `clf-c02-hard-04-v1/4` | 1 → 3 (3.1) | D | D | Explicitei o terminal do console e a instância Linux compatível. Padronizei PuTTY e corrigi a ideia de que esse cliente é exclusivo do Windows. A questão avalia o método de interação com o EC2. | EC2 Instance Connect, SSH, Console AWS | [Métodos do EC2 Instance Connect](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-connect-methods.html), [Conexão SSH a uma instância Linux](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-to-linux-instance.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 5 | `clf-c02-hard-04-v1/5` | 4 (4.1) | BD | BD | Delimitei a isenção à tarifa de transferência para separar custos de armazenamento, de solicitações e eventuais benefícios do nível gratuito. | Preços do S3, Transferência de dados, Região da AWS | [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/) | Completa | Revisada |
| 6 | `clf-c02-hard-04-v1/6` | 3 (3.8) | D | D | Mantive a questão como prática complementar porque a AWS lista o Device Farm fora do escopo atual do CLF-C02. Os modelos e as versões testáveis dependem do catálogo. | AWS Device Farm, Testes móveis, Qualidade de software | [Testes em dispositivos físicos com AWS Device Farm](https://docs.aws.amazon.com/devicefarm/latest/developerguide/welcome.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) | Completa | Revisada |
| 7 | `clf-c02-hard-04-v1/7` | 1 → 3 (3.3) | C | C | Substituí a garantia de capacidade ideal por uma pergunta sobre o ajuste da frota dentro de limites configurados. A tarefa passa a ser computação. | Amazon EC2 Auto Scaling, Elasticidade, Balanceamento de carga | [Grupos do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 8 | `clf-c02-hard-04-v1/8` | 1 (1.2) | D | D | Explicitei que a cópia já deve conseguir atender em capacidade reduzida quando o tráfego for redirecionado. Isso discrimina warm standby de pilot light sem prometer tempo zero de failover. | Warm standby, Pilot light, Recuperação de desastre, Disponibilidade | [Estratégias de recuperação de desastre na AWS](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html), [Estratégias para atingir objetivos de recuperação](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp02.html) | Completa | Revisada |
| 9 | `clf-c02-hard-04-v1/9` | 2 (2.4) | AB | AB | O feedback atualiza o nome da equipe de resposta do Shield e separa as funções de DNS, firewall de aplicação e proteção de infraestrutura. | AWS WAF, Regras de aplicação, AWS Shield | [Ação padrão de um AWS WAF protection pack](https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-default-action.html), [Detecção de padrões de injeção SQL no AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-sqli-match.html), [Escopo de proteção do AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html), [Proteção do AWS Shield contra DDoS](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html) | Completa | Revisada |
| 10 | `clf-c02-hard-04-v1/10` | 3 → 4 (4.1) | BD | BD | Delimitei a pergunta à tarifa por GB da leitura comum e da modalidade Standard de recuperação. O Glacier Flexible tem recuperação Bulk gratuita, e o Intelligent-Tiering pode cobrar pela opção Expedited. O domínio passa a ser cobrança. | Preços do S3, S3 Intelligent-Tiering, Recuperação de dados | [Preços do Amazon S3](https://aws.amazon.com/s3/pricing/), [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Opções de recuperação de objetos arquivados](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html), [Guia do exame CLF-C02, domínio 4](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 11 | `clf-c02-hard-04-v1/11` | 2 (2.2) | C | C | Atribuí os relatórios aos controles da AWS, sem confundir a documentação do provedor com a conformidade do próprio cliente. | AWS Artifact, PCI, Conformidade | [Relatórios e acordos de conformidade no AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html), [Relatórios disponíveis no AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/downloading-documents.html) | Completa | Revisada |
| 12 | `clf-c02-hard-04-v1/12` | 1 → 3 (3.5) | CD | CD | Especifiquei o enlace dedicado e o roteamento central. A documentação descreve a associação ao Transit Gateway por meio de um gateway do Direct Connect. A questão foi reclassificada para redes. | AWS Direct Connect, AWS Transit Gateway, Redes híbridas | [Conectividade dedicada do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [Associação do Direct Connect ao Transit Gateway](https://docs.aws.amazon.com/directconnect/latest/UserGuide/direct-connect-transit-gateways.html), [Hub de roteamento do AWS Transit Gateway](https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 13 | `clf-c02-hard-04-v1/13` | 1 → 3 (3.5) | DE | DE | Delimitei a questão aos componentes de rede nativos, preservando a distinção de serviços que apenas se integram à VPC. Reclassifiquei para redes. | Amazon VPC, Sub-redes, Gateway de internet | [Sub-redes no Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html), [Gateway de internet da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html), [Componentes do Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | Completa | Revisada |
| 14 | `clf-c02-hard-04-v1/14` | 1 → 3 (3.3) | BC | BC | Especifiquei as instâncias de servidor virtual na alternativa Lightsail, pois o produto apresenta várias modalidades, incluindo um serviço de contêineres. Reclassifiquei para serviços de computação. | Computação serverless, AWS Fargate, AWS Lambda | [AWS Fargate para contêineres](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html), [Computação orientada a eventos com AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Servidores virtuais do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/what-is-amazon-lightsail.html), [Serviço de contêineres do Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-container-services.html), [Guia do exame CLF-C02, domínio 3](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 15 | `clf-c02-hard-04-v1/15` | 4 (4.2) | BC | BC | Explicitei o escopo zonal, a mesma zona física, os atributos compatíveis e o compartilhamento de descontos ativo para as duas contas. A alternativa E passa a testar se qualquer zona da região é suficiente, evitando tratar uma condição necessária como falsa. A cobrança é expressa em horas de uso. | Faturamento consolidado, Instâncias reservadas zonais, ID de Zona de Disponibilidade | [Benefício de instâncias reservadas na cobrança consolidada](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-behavior.html), [Aplicação de descontos de instâncias reservadas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/apply_ri.html), [Escopo regional ou zonal das instâncias reservadas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/reserved-instances-scope.html), [IDs de Zonas de Disponibilidade](https://docs.aws.amazon.com/global-infrastructure/latest/regions/az-ids.html) | Completa | Revisada |
| 16 | `clf-c02-hard-04-v1/16` | 3 (3.6) | AC | AC | Delimitei o modelo à API de objetos de buckets de uso geral. A formulação usa chave de objeto e prefixo sem confundir esse modelo com um banco de dados chave-valor ou com o acesso por S3 Files. | Amazon S3, Buckets de uso geral, Chaves de objetos, Prefixos | [Armazenamento de objetos com Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Chaves de objetos do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html), [Organização de objetos com prefixos](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-folders.html), [Acesso por sistema de arquivos com S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files.html) | Completa | Revisada |
| 17 | `clf-c02-hard-04-v1/17` | 3 (3.6) | B | B | Delimitei a questão ao recurso nativo do bucket para transferência a longa distância. CloudFront pode encaminhar uploads e o Direct Connect pode chegar a endpoints públicos do S3, sem assumir a mesma finalidade. | S3 Transfer Acceleration, Pontos de presença, Transferência de longa distância | [Amazon S3 Transfer Acceleration](https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html), [Métodos HTTP do CloudFront para origens S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorS3Origin.html), [Interfaces virtuais do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/WorkingWithVirtualInterfaces.html), [Endpoints do AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/about-endpoints.html) | Completa | Revisada |
| 18 | `clf-c02-hard-04-v1/18` | 4 (4.2) | A | A | Precisado que o alarme usa o acumulado estimado e que o AWS Budgets permite alertas por previsão. | Amazon CloudWatch, Cobranças estimadas, Amazon SNS, AWS Budgets | [Alarme de cobrança do CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/monitor_estimated_charges_with_cloudwatch.html) | Completa | Revisada |
| 19 | `clf-c02-hard-04-v1/19` | 4 (4.2) | BD | BD | Delimitado o faturamento consolidado para evitar confusão com integrações de segurança e operações. Explicitado o compartilhamento de descontos em vez de propriedade de instâncias e a elegibilidade dos descontos por volume. | AWS Organizations, Faturamento consolidado, Descontos de Reserved Instances, Descontos por volume | [Compartilhamento de descontos de RI e Savings Plans](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html), [Descontos por volume e faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html) | Completa | Revisada |
| 20 | `clf-c02-hard-04-v1/20` | 2 (2.2) | AE | AE | Atualizada a alternativa de roteamento de eventos para Amazon EventBridge. O enunciado pede o encaminhamento direto para um tópico, e o comentário identifica o CloudTrail como fonte do evento. | AWS CloudTrail, Amazon EventBridge, Amazon SNS, Usuário raiz | [Visão geral do Amazon EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html), [Destinos de eventos do EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-targets.html), [Eventos de login no console registrados pelo CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-aws-console-sign-in-events.html), [Visão geral do Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/welcome.html) | Completa | Revisada |
| 21 | `clf-c02-hard-04-v1/21` | 3 (3.5) | AE | AE | A alternativa sobre a correspondência entre pontos de presença foi substituída pela distinção entre aceleração de rede e cache de conteúdo. | AWS Global Accelerator, Rede global da AWS, Endereços IP estáticos, TCP e UDP | [Componentes do Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-components.html), [Como funciona o AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-how-it-works.html) | Completa | Revisada |
| 22 | `clf-c02-hard-04-v1/22` | 2 (2.4) | BD | BD | Ajustada a granularidade dos recursos. A proteção é cadastrada na distribuição do CloudFront ou no endereço IP elástico associado à instância EC2, conforme o caso. O tipo de recurso determina o alcance da proteção. | AWS Shield Advanced, Amazon CloudFront, Endereço IP elástico, Amazon EC2 | [Recursos protegidos pelo AWS Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-protections-by-resource-type.html), [Recursos e capacidades do Shield Advanced](https://docs.aws.amazon.com/waf/latest/developerguide/ddos-advanced-summary-capabilities.html) | Completa | Revisada |
| 23 | `clf-c02-hard-04-v1/23` | 2 (2.1) | AB | AB | A redação da MFA identifica as identidades de console administradas pelo cliente. A revisão de permissões segue as orientações atuais do IAM. | AWS IAM, Responsabilidade compartilhada, Revisão de permissões, MFA | [Práticas recomendadas de segurança no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Autenticação multifator no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) | Completa | Revisada |
| 24 | `clf-c02-hard-04-v1/24` | 2 (2.3) | C | C | Atualizado U2F para a chave de segurança FIDO2 descrita no IAM. O enunciado diferencia a autenticação integrada ao navegador dos códigos TOTP e a resolução registra o fim de novas ativações por SMS. | AWS IAM, MFA, Chave de segurança FIDO2, TOTP | [Configurações compatíveis com passkeys e chaves de segurança](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa_fido_supported_configurations.html), [Autenticação multifator no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) | Completa | Revisada |
| 25 | `clf-c02-hard-04-v1/25` | 3 (3.3) | BC | BC | Delimitado o contraste à capacidade fixa e ao modelo sob demanda. A questão separa dimensionamento inadequado, compromisso de preço e compartilhamento de hardware, que podem existir em situações específicas. | Amazon EC2, Instâncias sob demanda, Elasticidade, Provisão de capacidade | [Escalabilidade com o Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Capacidade e recursos do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html), [Instâncias sob demanda do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-on-demand-instances.html) | Completa | Revisada |
| 26 | `clf-c02-hard-04-v1/26` | 1 (1.2) | B | B | Enunciado focado em escala independente e isolamento de falhas. A explicação reconhece que monólitos e chamadas síncronas podem atender a outros requisitos. | Baixo acoplamento, Resiliência, Escalabilidade independente, Mensageria assíncrona | [Como implementar dependências com baixo acoplamento](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04-bp02.html) | Completa | Revisada |
| 27 | `clf-c02-hard-04-v1/27` | 1 (1.3) | B | B | As alternativas de origem foram preservadas. O comentário distingue perspectivas e capacidades de adoção da nuvem. | AWS CAF, Adoção da nuvem, Perspectiva de negócios | [Perspectiva de negócios do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/business-perspective.html), [Perspectivas do AWS Cloud Adoption Framework](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html) | Completa | Revisada |
| 28 | `clf-c02-hard-04-v1/28` | 1 → 3 (3.2) | B | B | Incluídos dados replicados e roteamento de failover. Duas Regiões só melhoram a disponibilidade quando a aplicação pode usar a implantação alternativa. Remapeado para a tarefa sobre infraestrutura global. | Regiões da AWS, Alta disponibilidade, Failover, Replicação | [Implantar cargas de trabalho em vários locais](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10-bp01.html), [Regiões e zonas de disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 29 | `clf-c02-hard-04-v1/29` | 4 (4.1) | CE | CE | Ajustada a explicação sobre modalidades sem adiantamento e removida a generalização sobre ausência de compromissos ou planos no CloudFront. | Amazon EC2, Amazon RDS, Instâncias reservadas, Opções de pagamento | [Instâncias reservadas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html), [Instâncias de banco de dados reservadas do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html) | Completa | Revisada |
| 30 | `clf-c02-hard-04-v1/30` | 3 → 4 (4.1) | D | D | Especificadas as restrições de horário e de interrupção e removidas generalizações sobre trabalhos em lote e contêineres. Retirada a referência a Scheduled Reserved Instances. Remapeado para as opções de compra do EC2. | Amazon EC2 Spot, Amazon ECS, Capacidade ociosa, Tolerância a interrupções | [Instâncias EC2 Spot para cargas no Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/spot-instance-draining-linux-container.html), [Práticas recomendadas para instâncias Spot](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 31 | `clf-c02-hard-04-v1/31` | 4 (4.2) | C | C | Distinção entre orçamento de utilização, cobertura e relatórios do Cost Explorer. | AWS Budgets, Utilização de instâncias reservadas, Cobertura de instâncias reservadas | [Criação de orçamento de reservas](https://docs.aws.amazon.com/cost-management/latest/userguide/create-reservation-budget.html) | Completa | Revisada |
| 32 | `clf-c02-hard-04-v1/32` | 3 (3.6) | A | A | O enunciado delimita a replicação contínua a objetos novos elegíveis e a destinos versionados, com distinção entre replicação contínua e em lote. | Replicação do S3, Versionamento, Replicação entre contas, Metadados de objetos | [Replicação de objetos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html), [Requisitos da replicação no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html), [Objetos e propriedades elegíveis para replicação](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-what-is-isnot-replicated.html) | Completa | Revisada |
| 33 | `clf-c02-hard-04-v1/33` | 3 (3.6) | B | B | O cenário especifica transição e expiração de objetos, diferenciando o S3 Lifecycle da automação de snapshots do EBS. | Amazon S3 Lifecycle, Classes de armazenamento, Transição, Expiração de objetos | [Gerenciamento do ciclo de vida de objetos do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) | Completa | Revisada |
| 34 | `clf-c02-hard-04-v1/34` | 4 (4.3) | A | A | A comparação atual usa Basic Support, Business Support+, Enterprise Support e Unified Operations. Diferenciado o painel de saúde da conta do acesso programático à API. | AWS Support, Basic Support, AWS Health Dashboard, AWS Trusted Advisor | [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/), [Eventos da conta no AWS Health Dashboard](https://docs.aws.amazon.com/health/latest/ug/aws-health-account-views.html) | Completa | Revisada |
| 35 | `clf-c02-hard-04-v1/35` | 4 (4.3) | BD | BD | O enunciado delimita a seleção aos planos listados e disponíveis para novas assinaturas. A alternativa B usa Business Support+, e o comentário registra AWS Unified Operations e o encerramento anunciado dos planos legados. A pergunta delimita a transição às Regiões fora do AWS GovCloud (US). | AWS Support, Business Support+, Enterprise Support, AWS Support API | [Acesso ao AWS Support Center e à API](https://docs.aws.amazon.com/awssupport/latest/user/accessing-support.html), [Planos atuais do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Fim do suporte aos planos anteriores](https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html) | Completa | Revisada |
| 36 | `clf-c02-hard-04-v1/36` | 1 (1.4) | C | C | O cenário especifica software licenciado à parte e custo administrado diretamente. A distinção evita sugerir que a infraestrutura física não influencia os preços dos serviços. | Licenciamento de software, Custos de infraestrutura, Amazon EC2, Responsabilidade compartilhada | [Gerenciamento de licenças com AWS License Manager](https://docs.aws.amazon.com/license-manager/latest/userguide/license-manager.html) | Completa | Revisada |
| 37 | `clf-c02-hard-04-v1/37` | 3 → 4 (4.1) | B | B | O comentário diferencia duração mínima de tarifa de recuperação. A tarefa 4.1 acompanha o foco em preços de armazenamento. | Duração mínima de armazenamento, S3 Standard, S3 Standard-IA, S3 Glacier Flexible Retrieval | [Classes de armazenamento do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html), [Preços e duração mínima no Amazon S3](https://aws.amazon.com/s3/pricing/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) | Completa | Revisada |
| 38 | `clf-c02-hard-04-v1/38` | 3 (3.6) | D | D | O enunciado delimita o recurso nativo de website do S3. A alternativa C usa o nome da classe S3 Glacier Flexible Retrieval, que exige restauração dos objetos arquivados. | Amazon S3, Endpoint de site, Hospedagem estática, Classe S3 Glacier | [Hospedagem de site estático com Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html), [Endpoints de site do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteEndpoints.html) | Completa | Revisada |
| 39 | `clf-c02-hard-04-v1/39` | 4 (4.1) | B | B | A explicação distingue retomada de capacidade Spot de possíveis falhas operacionais gerais. Também evita fixar um percentual de desconto para RIs fora do contexto da oferta. | Amazon EC2, Sob demanda, Instâncias Spot, Instâncias Reservadas | [Instâncias EC2 sob demanda](https://aws.amazon.com/ec2/pricing/on-demand/), [Opções de compra do Amazon EC2](https://aws.amazon.com/ec2/pricing/) | Completa | Revisada |
| 40 | `clf-c02-hard-04-v1/40` | 2 (2.3) | CD | CD | A alternativa C contempla contas em que o login raiz está habilitado. A alternativa D adota a recomendação de credenciais temporárias para administração em vez de orientar a criação de usuários do IAM com senhas permanentes. | Usuário raiz, Autenticação multifator, Credenciais temporárias, IAM Identity Center | [Boas práticas para o usuário raiz](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html), [Boas práticas de segurança no AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [O que é o AWS IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html) | Completa | Revisada |
| 41 | `clf-c02-hard-04-v1/41` | 3 (3.4) | B | B | Substitui a expressão genérica schemaless por atributos flexíveis fora da chave primária. O comentário contempla o tipo SUPER do Redshift e o uso de JSON em mecanismos relacionais. | Amazon DynamoDB, NoSQL, Chave primária, Atributos de itens | [Esquema flexível do Amazon DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SQLtoNoSQL.WhyDynamoDB.html), [Itens, atributos e chaves no DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html) | Completa | Revisada |
| 42 | `clf-c02-hard-04-v1/42` | 2 → 3 (3.2) | D | D | A alternativa D adota a definição de instalações distintas em uma Região, sem sugerir que uma AZ seja um único prédio ou endereço. A alternativa B delimita Regiões diferentes. A tarefa 3.2 cobre infraestrutura global. | Região AWS, Zona de Disponibilidade, Infraestrutura global, Redundância | [Regiões e Zonas de Disponibilidade do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html), [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 43 | `clf-c02-hard-04-v1/43` | 4 (4.3) | C | C | O enunciado pede a verificação de custos integrada. AWS Config pode avaliar a anexação, e CloudWatch fornece métricas de uso. | AWS Trusted Advisor, Amazon EBS, Otimização de custos, Uso de volumes | [Verificações de otimização de custos do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/cost-optimization-checks.html) | Completa | Revisada |
| 44 | `clf-c02-hard-04-v1/44` | 1 → 3 (3.5) | C | C | O enunciado distingue roteamento IP bidirecional de exposição de um serviço via PrivateLink. Também explicita o requisito de CIDRs sem sobreposição. A tarefa 3.5 cobre conectividade. | Peering de VPC, CIDR, Conectividade privada, AWS PrivateLink | [O que é peering de VPC](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html), [Restrições do peering de VPC](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html#vpc-peering-limitations), [Conceitos do AWS PrivateLink e endpoints da VPC](https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 45 | `clf-c02-hard-04-v1/45` | 3 (3.7) | D | D | O enunciado especifica que o texto já existe, isolando a tradução da transcrição de áudio e da detecção de texto em vídeo. | Amazon Translate, Legendas, Tradução automática, Amazon Transcribe | [Tradução de texto com o Amazon Translate](https://docs.aws.amazon.com/translate/latest/dg/what-is.html) | Completa | Revisada |
| 46 | `clf-c02-hard-04-v1/46` | 3 (3.3) | A | A | O enunciado delimita a entrada usada no lançamento sem alterar a AMI. A alternativa C substitui a expressão genérica configuration data por parâmetros de hardware. | Amazon EC2, Dados do usuário, Metadados da instância, Amazon Machine Image | [Dados do usuário na inicialização do EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html) | Completa | Revisada |
| 47 | `clf-c02-hard-04-v1/47` | 3 (3.5) | C | C | O comentário esclarece que o roteamento simples pode apontar para um destino, sem limitar todos os tipos de registro simples a um único valor. | Amazon Route 53, DNS, Roteamento simples, Políticas de roteamento | [Roteamento simples no Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html) | Completa | Revisada |
| 48 | `clf-c02-hard-04-v1/48` | 1 → 3 (3.6) | B | B | O enunciado especifica montagem NFS em clientes Linux locais e conectividade privada. O comentário reconhece acesso direto a objetos S3 por API e distingue o publicamente documentado para Amazon S3 Files. A tarefa 3.6 cobre serviços de armazenamento. | Amazon EFS, NFS, Armazenamento híbrido, Amazon S3 | [Montagem do Amazon EFS em clientes Linux locais](https://docs.aws.amazon.com/efs/latest/ug/mounting-fs-mount-helper-direct.html), [Como o EFS funciona com conectividade híbrida](https://docs.aws.amazon.com/efs/latest/ug/how-it-works.html), [Conectividade de clientes com o Amazon S3 Files](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-files-networking.html), [Guia oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html) | Completa | Revisada |
| 49 | `clf-c02-hard-04-v1/49` | 3 (3.3) | BC | BC | As alternativas A e D especificam serviços persistentes, distinguindo bibliotecas embarcadas e imagens de função. A alternativa E testa armazenamento central e rotação de segredos e a explicação reconhece as variáveis de ambiente do Lambda. | AWS Lambda, DynamoDB Streams, Pré-processamento de dados, AWS Secrets Manager | [Integração de DynamoDB Streams com Lambda](https://docs.aws.amazon.com/lambda/latest/dg/with-ddb.html), [Computação baseada em eventos no AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Objetos e buckets no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Variáveis de ambiente do Lambda](https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html) | Completa | Revisada |
| 50 | `clf-c02-hard-04-v1/50` | 3 (3.8) | D | D | O enunciado delimita a implantação em instâncias já administradas pela equipe, distinguindo ambientes gerenciados pelo Beanstalk. O CodeDeploy é mantido como conteúdo complementar fora do escopo atual do CLF-C02. | AWS CodeDeploy, Amazon EC2, Grupos de implantação, AWS Elastic Beanstalk | [Grupos de implantação do AWS CodeDeploy](https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-groups.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) | Completa | Revisada |
| 51 | `clf-c02-hard-04-v1/51` | 3 (3.4) | A | A | A alternativa A explicita promoção de réplica entre Regiões e failover Multi-AZ dentro da mesma Região. O comentário distingue instância Multi-AZ com um standby de cluster Multi-AZ com leitores. | Amazon RDS, Réplica de leitura, Multi-AZ, Recuperação de desastres | [Réplicas de leitura do RDS entre Regiões](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.XRgn.html), [Instância RDS Multi-AZ com um standby](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html), [Recuperação de desastres no Amazon RDS](https://aws.amazon.com/blogs/database/implementing-a-disaster-recovery-strategy-with-amazon-rds/), [Réplicas de leitura no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html) | Completa | Revisada |
| 52 | `clf-c02-hard-04-v1/52` | 2 (2.2) | C | C | Delimita a proteção ao acesso público. O bloqueio não elimina concessões privadas a identidades específicas e também pode receber configuração da organização. | Amazon S3, Block Public Access, Políticas de bucket, ACLs | [Bloqueio de acesso público no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html), [Políticas de S3 no AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_s3.html) | Completa | Revisada |
| 53 | `clf-c02-hard-04-v1/53` | 1 (1.1) | A | A | Enunciado, alternativas e gabarito preservados. | Economias de escala, Computação em nuvem, Pagamento conforme o uso | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) | Completa | Revisada |
| 54 | `clf-c02-hard-04-v1/54` | 3 (3.3) | C | C | Especifica a modalidade de computação genérica para ECS ou EKS, já que Beanstalk e SageMaker AI também podem usar contêineres. Usa o nome atual Amazon SageMaker AI para a oferta de machine learning. | AWS Fargate, Amazon ECS, Amazon EKS, Contêineres sem servidor | [Computação sem servidor com AWS Fargate](https://aws.amazon.com/fargate/) | Completa | Revisada |
| 55 | `clf-c02-hard-04-v1/55` | 2 (2.4) | DE | DE | Substitui a menção genérica a ativar CloudTrail pela condição verificada na oferta atual de registro de eventos de gerenciamento. A verificação antiga AWS CloudTrail Logging foi descontinuada em julho de 2025. | AWS Trusted Advisor, AWS CloudTrail, Permissões de bucket S3 | [Verificações de segurança do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html), [Histórico das verificações do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/aws-trusted-advisor-change-log.html), [Bloqueio de acesso público no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html) | Completa | Revisada |
| 56 | `clf-c02-hard-04-v1/56` | 4 (4.2) | C | C | Separa a estimativa de serviços planejados na AWS da apuração dos custos locais. O cenário usa um custo local já conhecido, e a explicação distingue Migration Evaluator. | AWS Pricing Calculator, Custo estimado, Migração, Migration Evaluator | [Estimativas com o AWS Pricing Calculator](https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html), [Comparação de custos com o Migration Evaluator](https://aws.amazon.com/migration-evaluator/) | Completa | Revisada |
| 57 | `clf-c02-hard-04-v1/57` | 3 (3.5) | D | D | Inclui host e caminho da URL para distinguir roteamento HTTP na camada de aplicação do simples transporte de conexões pelo NLB. Atualiza o conjunto de tipos de ELB. | Elastic Load Balancing, Application Load Balancer, Nome do host, Roteamento por caminho | [Application Load Balancer](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html) | Completa | Revisada |
| 58 | `clf-c02-hard-04-v1/58` | 1 (1.2) | C | C | Especifica a motivação de eficiência de desempenho, pois Otimização de custos também trata da seleção e do dimensionamento de recursos. | AWS Well-Architected Framework, Eficiência de desempenho, Seleção de recursos | [Pilar Eficiência de desempenho](https://docs.aws.amazon.com/wellarchitected/latest/framework/performance-efficiency.html) | Completa | Revisada |
| 59 | `clf-c02-hard-04-v1/59` | 2 (2.3) | C | C | Explicita credenciais temporárias para a aplicação, distinguindo uma função associada à instância de chaves de usuário e da federação de usuários via Cognito. | Função do IAM, Credenciais temporárias, Perfil de instância, Privilégio mínimo | [Funções do IAM para instâncias EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html), [Identidade e acesso no Amazon DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/security-iam.html) | Completa | Revisada |
| 60 | `clf-c02-hard-04-v1/60` | 4 (4.2) | A | A | Distingue análise interativa com previsão no Cost Explorer de alertas de orçamento baseados em previsão, também suportados pelo AWS Budgets. | AWS Cost Explorer, Previsão de custos, Previsão de uso, AWS Budgets | [AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Previsões do AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-forecast.html), [Previsão de uso na API do Cost Explorer](https://docs.aws.amazon.com/aws-cost-management/latest/APIReference/API_GetUsageForecast.html), [Gerenciamento de custos com AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) | Completa | Revisada |
| 61 | `clf-c02-hard-04-v1/61` | 2 (2.1) | B | B | Delimita o cenário ao EC2 e distingue rede física subjacente, proteção das comunicações da carga e administração de permissões. | Responsabilidade compartilhada, Segurança da nuvem, Amazon EC2, Rede física | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) | Completa | Revisada |
| 62 | `clf-c02-hard-04-v1/62` | 3 (3.1) | C | C | Identifica StackSets e distingue o provisionamento de recursos da implantação de aplicações e da auditoria de configurações. | AWS CloudFormation, StackSets, Infraestrutura como código, Múltiplas contas | [Provisionamento com CloudFormation StackSets](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html) | Completa | Revisada |
| 63 | `clf-c02-hard-04-v1/63` | 3 (3.5) | A | A | Normaliza o nome oficial Amazon Virtual Private Cloud e diferencia o serviço dos componentes de rede. | Amazon VPC, Redes virtuais, Sub-redes, Isolamento lógico | [Visão geral do Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | Completa | Revisada |
| 64 | `clf-c02-hard-04-v1/64` | 4 (4.3) | CE | CE | Delimita a pergunta ao catálogo de software, corrige a redação sobre AMIs e especifica na alternativa B os relatórios PCI da própria AWS. Marketplace oferece outros formatos além de AMI e SaaS, e o Artifact também disponibiliza relatórios de alguns terceiros. | AWS Marketplace, Produtos AMI, SaaS, EC2 Reserved Instance Marketplace | [Produtos AMI no AWS Marketplace](https://docs.aws.amazon.com/marketplace/latest/buyerguide/buyer-server-products.html), [Produtos SaaS no AWS Marketplace](https://docs.aws.amazon.com/marketplace/latest/userguide/saas-products.html), [Compra no EC2 Reserved Instance Marketplace](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ri-market-concepts-buying.html) | Completa | Revisada |
| 65 | `clf-c02-hard-04-v1/65` | 2 (2.3) | B | B | Explicita os usuários abrangidos e o nome do relatório. Os campos indicam estado e uso de credenciais, sem revelar os segredos nem enumerar identidades federadas. | Relatório de credenciais do IAM, Auditoria, Chaves de acesso, MFA | [Relatório de credenciais do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_getting-report.html) | Completa | Revisada |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

The DevOps team at an IT company wants to centrally manage its servers on AWS Cloud as well as on-premise data center so that it can collect software inventory, run commands, configure and patch servers at scale. As a Cloud Practitioner, which AWS service would you recommend for this use-case?

**Enunciado revisado**

The DevOps team at an IT company wants to centrally manage eligible servers in AWS and its on-premises data center. The team needs to collect software inventory, run commands, configure servers, and apply patches at scale. Which AWS service meets these requirements?

### Questão 2

**Enunciado recebido**

A social media company wants to have the MOST cost-optimal strategy for deploying Amazon Elastic Compute Cloud (Amazon EC2) instances. As a Cloud Practitioner, which of the following options would you recommend? (Select two)

**Enunciado revisado**

A social media company runs a steady EC2 workload with predictable usage over the next year and also runs flexible jobs that can be interrupted. Which two purchasing choices are best suited to reduce cost for these two workloads? (Select two)

### Questão 4

**Enunciado recebido**

Which of the following entities can be used to connect to an Amazon Elastic Compute Cloud (Amazon EC2) server from a Mac OS, Windows or Linux based computer via a browser-based client?

**Enunciado revisado**

Which option provides a browser-based SSH terminal in the Amazon EC2 console for connecting to a supported Linux instance from macOS, Windows, or Linux?

**Alternativa A recebida**

Putty

**Alternativa A revisada**

PuTTY

### Questão 5

**Enunciado recebido**

Which of the following types are free under the Amazon Simple Storage Service (Amazon S3) pricing model? (Select two)

**Enunciado revisado**

Under standard Amazon S3 rates, ignoring Free Tier benefits, which two items have no data transfer charge from S3 or to S3? (Select two)

### Questão 7

**Enunciado recebido**

Which entity ensures that your application on Amazon Elastic Compute Cloud (Amazon EC2) always has the right amount of capacity to handle the current traffic demand?

**Enunciado revisado**

Which AWS service adjusts the number of Amazon EC2 instances in an application fleet as demand changes, based on a scaling policy and the configured capacity limits?

### Questão 8

**Enunciado recebido**

A cargo shipping company runs its server fleet on Amazon Elastic Compute Cloud (Amazon EC2) instances. Some of these instances host the CRM (Customer Relationship Management) applications that need to be accessible 24*7. These applications are not mission-critical. In case of a disaster, these applications can be managed on a lesser number of instances for some time.  Which disaster recovery strategy is well-suited as well as cost-effective for this requirement?

**Enunciado revisado**

A cargo shipping company runs its CRM applications on Amazon EC2. Following a Regional disruption and traffic failover, users must be able to access a fully functional CRM immediately, even if it runs at reduced capacity for a time. Which disaster recovery strategy meets this requirement without running production traffic in both Regions?

### Questão 10

**Enunciado recebido**

Which of the following Amazon Simple Storage Service (Amazon S3) storage classes do not charge any data retrieval fee? (Select two)

**Enunciado revisado**

Which Amazon S3 storage classes charge no per-GB retrieval fee for ordinary reads or for Standard retrieval when an archive restore is required? (Select two)

### Questão 11

**Enunciado recebido**

An e-commerce company wants to review the Payment Card Industry (PCI) reports on AWS Cloud. Which AWS resource can be used to address this use-case?

**Enunciado revisado**

An e-commerce company wants to review AWS Payment Card Industry (PCI) compliance reports. Which AWS resource provides on-demand access to these reports?

### Questão 12

**Enunciado recebido**

A multi-national organization has a separate virtual private cloud (VPC) for each of its business units on the AWS Cloud. The organization also wants to connect its on-premises data center with the different virtual private clouds (VPC) for better organization-wide collaboration. Which AWS services can be combined to build the MOST efficient solution for this use-case? (Select two)

**Enunciado revisado**

An organization runs a separate VPC for each business unit. It needs a dedicated connection from its on-premises data center to AWS and a central routing hub that connects the VPCs. Which two AWS services should it combine? (Select two)

### Questão 13

**Enunciado recebido**

Which of the following entities are part of an Amazon Virtual Private Cloud (Amazon VPC) in the AWS Cloud? (Select two)

**Enunciado revisado**

Which of the following are native Amazon VPC networking components that you create within or attach to a VPC? (Select two)

### Questão 14

**Enunciado recebido**

Which of the following are the serverless computing services offered by AWS ? (Select two)

**Enunciado revisado**

Which options are serverless compute offerings that let you run code or containers without provisioning or managing the underlying servers? (Select two)

**Alternativa D recebida**

Amazon Lightsail

**Alternativa D revisada**

Amazon Lightsail virtual private server instances

### Questão 15

**Enunciado recebido**

Bob and Susan each have an AWS account in AWS Organizations. Susan has five Reserved Instances (RIs) of the same type and Bob has none. During one particular hour, Susan uses three instances and Bob uses six for a total of nine instances on the organization's consolidated bill.  Which of the following statements are correct about consolidated billing in AWS Organizations? (Select two)

**Enunciado revisado**

Bob and Susan have accounts in one AWS organization with consolidated billing and Reserved Instance discount sharing enabled for both. Susan owns five identical zonal EC2 Reserved Instances. During a full hour she runs three matching instances and Bob runs six On-Demand instances with the same eligible attributes and in the same physical Availability Zone. Which statements are correct? (Select two)

**Alternativa B recebida**

AWS bills five instances as Reserved Instances, and the remaining four instances as regular instances

**Alternativa B revisada**

Five instance-hours receive the Reserved Instance discount, and the remaining four are billed at On-Demand rates

**Alternativa C recebida**

Bob receives the cost-benefit from Susan's Reserved Instances (RI) only if he launches his instances in the same Availability Zone (AZ) where Susan purchased her Reserved Instances

**Alternativa C revisada**

For Susan's zonal Reserved Instance discount to apply to Bob's eligible instances, they must be in the same physical Availability Zone as the reservation

**Alternativa E recebida**

Bob receives the cost-benefit from Susan's Reserved Instance (RI) only if he launches his instances in the same AWS Region where Susan purchased her Reserved Instances (RI)

**Alternativa E revisada**

Bob can receive Susan's zonal Reserved Instance discount for otherwise eligible usage in any Availability Zone in the same AWS Region

### Questão 16

**Enunciado recebido**

Which of the following statements are true regarding Amazon Simple Storage Service (Amazon S3) (Select two)?

**Enunciado revisado**

Which statements describe the Amazon S3 object storage model when using the S3 object API with general purpose buckets? (Select two)

**Alternativa A recebida**

Amazon Simple Storage Service (Amazon S3) is a key value based object storage service

**Alternativa A revisada**

Amazon S3 stores objects that are identified by a key within a bucket

**Alternativa C recebida**

Amazon Simple Storage Service (Amazon S3) stores data in a flat non-hierarchical structure

**Alternativa C revisada**

For these buckets, the object namespace is flat and clients can use key prefixes to organize objects

### Questão 17

**Enunciado recebido**

A media company uploads its media (audio and video) files to a centralized Amazon Simple Storage Service (Amazon S3) bucket from geographically dispersed locations. Which of the following solutions can the company use to optimize transfer speeds?

**Enunciado revisado**

A media company uploads audio and video files to the same Amazon S3 general purpose bucket over long distances. Which native S3 feature is designed to accelerate those uploads for clients at geographically dispersed locations?

### Questão 19

**Enunciado recebido**

AWS Organizations provides which of the following benefits? (Select two)

**Enunciado revisado**

Which of the following are benefits of consolidated billing in AWS Organizations? (Select two)

**Alternativa B recebida**

Share the reserved Amazon EC2 instances amongst the member AWS accounts

**Alternativa B revisada**

Share eligible Amazon EC2 Reserved Instance discounts among member AWS accounts

**Alternativa D recebida**

Volume discounts for Amazon EC2 and Amazon S3 aggregated across the member AWS accounts

**Alternativa D revisada**

Aggregate eligible Amazon EC2 and Amazon S3 usage across member accounts to qualify for volume discounts

### Questão 20

**Enunciado recebido**

Which AWS services can be used together to send alerts whenever the AWS account root user signs in? (Select two)

**Enunciado revisado**

Which AWS services can route successful console sign-in events for the AWS account root user to email subscribers, using a rule and a notification topic without custom code? (Select two)

**Alternativa A recebida**

Amazon CloudWatch

**Alternativa A revisada**

Amazon EventBridge

### Questão 21

**Alternativa B recebida**

AWS Global Accelerator uses the AWS global network and its edge locations. But the edge locations used by Global Accelerator are different from Amazon CloudFront edge locations

**Alternativa B revisada**

AWS Global Accelerator improves performance by caching web content at edge locations

### Questão 22

**Enunciado recebido**

AWS Shield Advanced provides expanded DDoS attack protection for web applications running on which of the following resources? (Select two)

**Enunciado revisado**

Which of the following resource types can be added directly to AWS Shield Advanced protections? (Select two)

**Alternativa B recebida**

Amazon CloudFront

**Alternativa B revisada**

Amazon CloudFront distribution

**Alternativa C recebida**

Amazon Simple Storage Service (Amazon S3)

**Alternativa C revisada**

Amazon Simple Storage Service (Amazon S3) bucket

**Alternativa D recebida**

Amazon Elastic Compute Cloud (Amazon EC2)

**Alternativa D revisada**

Elastic IP address associated with an Amazon EC2 instance

### Questão 23

**Alternativa B recebida**

Enable multi-factor authentication (MFA) on all accounts

**Alternativa B revisada**

Configure multi-factor authentication (MFA) for the console identities that the customer administers

### Questão 24

**Enunciado recebido**

Which of the following AWS authentication mechanisms supports an AWS Multi-Factor Authentication (AWS MFA) device that you can plug into a USB port on your computer?

**Enunciado revisado**

Which AWS multi-factor authentication (MFA) option uses a physical USB device that authenticates through the browser without requiring you to type a one-time code?

**Alternativa A recebida**

Hardware Multi-Factor Authentication (AWS MFA) device

**Alternativa A revisada**

Hardware TOTP token

**Alternativa C recebida**

U2F security key

**Alternativa C revisada**

FIDO2 security key

### Questão 25

**Enunciado recebido**

How is Amazon EC2 different from traditional hosting systems? (Select two)

**Enunciado revisado**

Compared with a traditional fixed-capacity hosting contract, which capabilities are available with Amazon EC2 On-Demand Instances? (Select two)

**Alternativa A recebida**

With Amazon EC2, users risk overbuying resources

**Alternativa A revisada**

Amazon EC2 requires customers to buy peak compute capacity before deploying applications

**Alternativa D recebida**

Amazon EC2 provides a pre-configured instance for a fixed monthly cost

**Alternativa D revisada**

Amazon EC2 On-Demand Instances require a fixed monthly price for a preconfigured server

**Alternativa E recebida**

Amazon EC2 caters more towards groups of users with similar system requirements so that the server resources are shared across multiple users and the cost is reduced

**Alternativa E revisada**

Amazon EC2 requires customers with similar system requirements to share the same virtual machine

### Questão 26

**Enunciado recebido**

Which of the following is the best practice for application architecture on AWS Cloud?

**Enunciado revisado**

Which AWS Cloud application design practice helps components scale independently and reduces the risk that a delay or failure in one component affects others?

### Questão 28

**Enunciado recebido**

The DevOps team at a Big Data consultancy has set up Amazon Elastic Compute Cloud (Amazon EC2) instances across two AWS Regions for its flagship application. Which of the following characterizes this application architecture?

**Enunciado revisado**

The DevOps team at a Big Data consultancy has set up Amazon EC2 instances for its flagship application in two AWS Regions, with replicated data and failover routing. Which benefit most directly follows from this design?

### Questão 30

**Alternativa A recebida**

To run scheduled jobs (jobs that run at the same time every day)

**Alternativa A revisada**

To run scheduled jobs that cannot wait if capacity is unavailable at their fixed start time

**Alternativa B recebida**

To run batch processes for critical workloads

**Alternativa B revisada**

To run critical batch processes that cannot tolerate interruption

**Alternativa D recebida**

To run any containerized workload with Amazon Elastic Container Service (Amazon ECS) that can be interrupted

**Alternativa D revisada**

To run a fault-tolerant, interruptible container workload on Amazon EC2 capacity managed through Amazon ECS

### Questão 32

**Enunciado recebido**

A firm wants to maintain the same data on Amazon Simple Storage Service (Amazon S3) between its production account and multiple test accounts. Which technique should you choose to copy data into multiple test accounts while retaining object metadata?

**Enunciado revisado**

A firm wants to copy eligible new Amazon S3 objects automatically and asynchronously from a production bucket into versioned buckets in multiple test accounts, while retaining object metadata. Which feature should it use?

### Questão 33

**Enunciado recebido**

Which of the following AWS services offers Lifecycle configuration for cost-optimal storage?

**Enunciado revisado**

Which AWS service provides lifecycle rules to move stored objects between storage classes or expire them automatically to manage storage costs?

### Questão 35

**Enunciado recebido**

Which of the following AWS Support plans provide programmatic access to AWS Support Center features to create, manage and close your support cases? (Select two)

**Enunciado revisado**

Among the options listed, which two AWS Support plans are offered to new subscribers outside AWS GovCloud (US) and include programmatic access to create, manage, and close support cases?

**Alternativa B recebida**

AWS Business Support

**Alternativa B revisada**

AWS Business Support+

### Questão 36

**Enunciado recebido**

An e-commerce company has migrated its IT infrastructure from the on-premises data center to AWS Cloud. Which of the following costs is the company responsible for?

**Enunciado revisado**

An e-commerce company moves its servers from its own data center to Amazon EC2 and brings software that it licenses separately. Which cost does the company still manage directly?

### Questão 38

**Enunciado recebido**

Which AWS service can be used to host a static website with the LEAST effort?

**Enunciado revisado**

Which AWS service offers a built-in website endpoint to host static HTML and image files without provisioning web servers?

**Alternativa C recebida**

Amazon S3 Glacier

**Alternativa C revisada**

Amazon S3 Glacier Flexible Retrieval

### Questão 40

**Alternativa C recebida**

Enable multi-factor authentication (MFA) for the AWS account root user

**Alternativa C revisada**

Enable multi-factor authentication (MFA) for the root user when root sign-in is enabled

**Alternativa D recebida**

Set up an IAM user with administrator permissions and do not use AWS account root user for administrative tasks

**Alternativa D revisada**

Use a separate administrative identity with temporary credentials for everyday tasks

### Questão 41

**Enunciado recebido**

Which AWS service would you choose for a data processing project that needs a schemaless database?

**Enunciado revisado**

Which AWS database service uses a key-value and document model in which items can have different non-key attributes in the same table?

**Alternativa A recebida**

Amazon RedShift

**Alternativa A revisada**

Amazon Redshift

### Questão 42

**Alternativa B recebida**

One or more data centers in multiple locations

**Alternativa B revisada**

One or more data centers spread across multiple AWS Regions

**Alternativa D recebida**

One or more data centers in the same location

**Alternativa D revisada**

One or more discrete data centers with redundant power, networking, and connectivity within an AWS Region

### Questão 43

**Enunciado recebido**

Which AWS service can help you analyze your infrastructure to identify unattached or underutilized Amazon EBS Elastic Volumes?

**Enunciado revisado**

Which AWS service provides a built-in cost optimization check for unattached or underutilized Amazon EBS volumes?

### Questão 44

**Enunciado recebido**

An organization maintains a separate Virtual Private Cloud (VPC) for each of its business units. Two units need to privately share data. Which is the most optimal way of privately sharing data between the two VPCs?

**Enunciado revisado**

An organization has two VPCs with non-overlapping CIDR blocks. Resources in the private subnets of both VPCs need direct, bidirectional IP connectivity. Which option provides this connection without an intermediate network?

### Questão 45

**Enunciado recebido**

A digital media company wants to convert English language subtitles into Spanish language subtitles. As a Cloud Practitioner, which AWS service would you recommend for this use-case?

**Enunciado revisado**

A digital media company already has English subtitles as text and wants to translate them into Spanish. Which AWS service should translate the subtitle text?

### Questão 46

**Enunciado recebido**

Which of the following can you use to run a bootstrap script while launching an Amazon Elastic Compute Cloud (Amazon EC2) instance?

**Enunciado revisado**

Which Amazon EC2 launch input can pass a bootstrap script to a new instance without rebuilding its Amazon Machine Image (AMI)?

**Alternativa C recebida**

Amazon EC2 instance configuration data

**Alternativa C revisada**

Amazon EC2 instance hardware settings

### Questão 48

**Enunciado recebido**

Which of the following AWS storage services can be directly used with on-premises systems?

**Enunciado revisado**

Which AWS storage service supports mounting a managed shared NFS file system directly from on-premises Linux clients connected to a VPC through AWS Direct Connect or AWS Site-to-Site VPN?

### Questão 49

**Alternativa A recebida**

You can install low latency databases on AWS Lambda

**Alternativa A revisada**

AWS Lambda can host a persistent database server that accepts connections independently of function invocations

**Alternativa D recebida**

You can install Container Services on AWS Lambda

**Alternativa D revisada**

You can install and operate a long-running container orchestrator on the hosts managed by AWS Lambda

**Alternativa E recebida**

AWS Lambda can be used to store sensitive environment variables

**Alternativa E revisada**

AWS Lambda provides a native centralized secret store with managed rotation

### Questão 50

**Enunciado recebido**

Which AWS service will help you deploy application code automatically to an Amazon Elastic Compute Cloud (Amazon EC2) instance?

**Enunciado revisado**

A team already manages its own EC2 instances. Which AWS service can deploy a new application revision directly to a group of those existing instances and control the rollout?

### Questão 51

**Alternativa A recebida**

You can use both read replicas and multi-AZ deployment for disaster recovery

**Alternativa A revisada**

A supported cross-Region read replica can be promoted for regional recovery, and a Multi-AZ DB instance can fail over to its standby in the same Region

### Questão 52

**Enunciado recebido**

A financial services company wants to ensure that all customer data uploaded on its data lake on Amazon Simple Storage Service (Amazon S3) always stays private. Which of the following is the MOST efficient solution to address this compliance requirement?

**Enunciado revisado**

A financial services company must prevent public access to the objects in its Amazon S3 data lake, even if someone creates a policy or ACL that grants public access. Which option meets this requirement with the least operational effort?

**Alternativa C recebida**

Use Amazon S3 Block Public Access to ensure that all Amazon S3 resources stay private

**Alternativa C revisada**

Use Amazon S3 Block Public Access to block public access to the data lake

### Questão 54

**Enunciado recebido**

Which of the following is a container service of AWS?

**Enunciado revisado**

Which AWS offering provides general-purpose serverless compute for containers orchestrated by Amazon ECS or Amazon EKS?

**Alternativa A recebida**

Amazon SageMaker

**Alternativa A revisada**

Amazon SageMaker AI

### Questão 55

**Enunciado recebido**

AWS Trusted Advisor can provide alerts on which of the following common security misconfigurations? (Select two)?

**Enunciado revisado**

Which of the following security misconfigurations have a corresponding built-in AWS Trusted Advisor check? (Select two)

**Alternativa D recebida**

When you don't turn on user activity logging (AWS CloudTrail)

**Alternativa D revisada**

When a Region has no CloudTrail trail with management event logging enabled

### Questão 56

**Enunciado recebido**

A financial services company wants to migrate from its on-premises data center to AWS Cloud. As a Cloud Practitioner, which AWS service would you recommend so that the company can compare the cost of running their IT infrastructure on-premises vs AWS Cloud?

**Enunciado revisado**

A financial services company knows the cost of running its on-premises infrastructure. It wants to model the expected cost of equivalent AWS services before migrating, so it can compare the two amounts. Which tool should it use to create the AWS estimate?

### Questão 57

**Enunciado recebido**

Which of the following is best-suited for load-balancing HTTP and HTTPS traffic?

**Enunciado revisado**

Which option is best suited for load-balancing HTTP and HTTPS traffic when requests must be routed based on the URL path or host name?

### Questão 58

**Enunciado recebido**

Which pillar of AWS Well-Architected Framework is responsible for making sure that you select the right resource types and sizes based on your workload requirements?

**Enunciado revisado**

Which pillar of the AWS Well-Architected Framework focuses on selecting resource types and sizes to meet a workload's performance requirements efficiently?

### Questão 59

**Enunciado recebido**

Which of the following entities should be used for an Amazon Elastic Compute Cloud (Amazon EC2) Instance to access a DynamoDB table?

**Enunciado revisado**

What should an application on an Amazon EC2 instance use to access a DynamoDB table with temporary credentials scoped to the actions it needs?

### Questão 60

**Enunciado recebido**

Which of the following AWS services can be used to forecast your AWS account usage and costs?

**Enunciado revisado**

Which AWS tool combines interactive analysis of an account's historical costs and usage with forecasts for future periods?

### Questão 61

**Enunciado recebido**

As per the AWS Shared Responsibility Model, which of the following is a responsibility of AWS from a security and compliance point of view?

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which task is performed by AWS for a customer workload running on Amazon EC2?

**Alternativa A recebida**

Service and Communications Protection

**Alternativa A revisada**

Configuring protection for the workload's network communications

**Alternativa B recebida**

Patching networking infrastructure

**Alternativa B revisada**

Patching the underlying AWS networking infrastructure

**Alternativa D recebida**

Identity and Access Management

**Alternativa D revisada**

Managing access permissions for the workload

### Questão 63

**Alternativa A recebida**

Virtual private Cloud (VPC)

**Alternativa A revisada**

Amazon Virtual Private Cloud (Amazon VPC)

### Questão 64

**Enunciado recebido**

AWS Marketplace facilitates which of the following use-cases? (Select two)

**Enunciado revisado**

Which of the following use cases are supported by the AWS Marketplace software catalog? (Select two)

**Alternativa B recebida**

Purchase compliance documents from third-party vendors

**Alternativa B revisada**

Download AWS's own PCI compliance reports from the AWS audit report repository

**Alternativa C recebida**

AWS customer can buy software that has been bundled into customized Amazon Machine Image (AMIs) by the AWS Marketplace sellers

**Alternativa C revisada**

Buy software packaged in custom Amazon Machine Images (AMIs) by AWS Marketplace sellers

### Questão 65

**Enunciado recebido**

Which of the following AWS entities lists all users in your account and the status of their various account aspects such as passwords, access keys, and MFA devices?

**Enunciado revisado**

Which AWS feature lists the root user and IAM users in an account and shows credential status fields such as password, access keys, and MFA?

**Alternativa B recebida**

Credentials Report

**Alternativa B revisada**

IAM credential report

## Diagramas didáticos

**Questão 3. Acesso privado ao Amazon SQS.**

```mermaid
flowchart LR
  subgraph VPC["Amazon VPC"]
    App["Aplicação"] --> Endpoint["Endpoint de interface · IP privado"]
  end
  Endpoint -->|"AWS PrivateLink"| Queue["Fila Amazon SQS"]
```

**Questão 8. Recuperação com ambiente ativo em capacidade reduzida.**

```mermaid
flowchart LR
  subgraph Primary["Região primária"]
    Live["Aplicação na capacidade de produção"]
  end
  subgraph Standby["Região de recuperação"]
    Warm["Aplicação funcional em capacidade reduzida"]
  end
  Live -->|"Replicação de dados"| Warm
  Users["Usuários"] -.->|"Failover"| Warm
  Warm --> Scale["Aumentar a capacidade conforme a demanda"]
```

**Questão 12. Integração de rede local e múltiplas VPCs.**

```mermaid
flowchart LR
  Local["Data center local"] --- Link["AWS Direct Connect"]
  Link --- Gateway["Direct Connect gateway"]
  Gateway --- Transit["AWS Transit Gateway"]
  Transit --- A["VPC A"]
  Transit --- B["VPC B"]
  Transit --- C["VPC C"]
```

**Questão 20. Alerta quando o usuário raiz entra no console.**

```mermaid
flowchart LR
  Login["Login do usuário raiz no console"] --> Audit["Evento de login do CloudTrail"]
  Audit --> Rule["Regra do Amazon EventBridge"]
  Rule --> Topic["Tópico do Amazon SNS"]
  Topic --> Alert["Notificação ao assinante"]
```

**Questão 62. Distribuição de pilhas nas contas e Regiões selecionadas.**

```mermaid
flowchart LR
  Template["Template do CloudFormation"] --> Set["StackSet"]
  Set --> A["Pilha · Conta A · Região 1"]
  Set --> B["Pilha · Conta A · Região 2"]
  Set --> C["Pilha · Conta B · Região 1"]
```
