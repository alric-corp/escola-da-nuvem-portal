# CLF-C02 · Fácil · Simulado 2

O banco `clf-c02-easy-02-v1` reúne 65 questões do segundo simulado Fácil. As questões 1 a 64 vieram do material recebido. A questão 65 foi criada para completar o banco. Cada ID local corresponde ao número da questão. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 276 alternativas em português e inglês, com uma explicação geral e destaques nos dois idiomas por questão. As 276 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. As questões 23 e 59 servem como prática complementar, pois o guia lista AWS Billing Conductor e AWS Activate fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 13 |
| 2 | Segurança e conformidade | 17 |
| 3 | Tecnologia e serviços | 22 |
| 4 | Cobrança, preços e suporte | 13 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-02-v1/1` | AWS Compute | 3 (3.3) | C | C | Enunciado, alternativas e gabarito preservados. | Escalabilidade horizontal, Capacidade de instâncias | [Escalabilidade dinâmica do Amazon EC2](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scale-based-on-demand.html), [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 2 | `clf-c02-easy-02-v1/2` | AWS Compute | 3 (3.2) | A | A | Delimita a falha a uma zona em uma única Região. Distribuição entre regiões aborda um cenário de falha mais abrangente. | Múltiplas Zonas de Disponibilidade, Isolamento de falhas | [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Resiliência do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/disaster-recovery-resiliency.html) |
| 3 | `clf-c02-easy-02-v1/3` | AWS Cloud Architecture & Design | 1 (1.2) | A | A | Define a alta disponibilidade pela continuidade do atendimento quando um componente crítico falha. | Pontos únicos de falha, Redundância, Recuperação automática | [Princípios de design para confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 4 | `clf-c02-easy-02-v1/4` | AWS Management & Governance | 2 (2.4) | D | D | Delimita a verificação integrada a regras de entrada e às portas cobertas pelo Trusted Advisor. | Grupos de segurança, Verificações de configuração | [Verificações de segurança do Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/security-checks.html), [Visão geral do AWS Trusted Advisor](https://docs.aws.amazon.com/awssupport/latest/user/trusted-advisor.html) |
| 5 | `clf-c02-easy-02-v1/5` | AWS Shared Responsibility Model | 2 (2.1) | AE | AE | Diferencia operar o serviço IAM de definir permissões do cliente e explicita os sistemas operacionais subjacentes ao Amazon S3. | Segurança da nuvem, Segurança na nuvem, Serviços gerenciados | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Proteção de dados no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html) |
| 6 | `clf-c02-easy-02-v1/6` | AWS Cost Management | 4 (4.2) | BD | BD | B descreve a centralização na conta de gerenciamento e continua válida quando existem unidades de fatura separadas. | Conta de gerenciamento, Uso agregado, Descontos por volume | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html), [Preferências de faturamento e unidades de fatura](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/invoice-configuration.html), [Faixas de preços no faturamento consolidado](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/con-bill-blended-rates.html) |
| 7 | `clf-c02-easy-02-v1/7` | AWS Security, Identity, & Compliance | 2 (2.4) | C | C | Identifica o controle direto sobre o cluster dedicado e registra que o KMS pode usar um armazenamento de chaves personalizado respaldado pelo CloudHSM. | Criptografia em hardware, HSM dedicado, Gerenciamento de chaves | [Visão geral do AWS CloudHSM](https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html), [Armazenamentos de chaves no AWS KMS](https://docs.aws.amazon.com/kms/latest/developerguide/key-store-overview.html) |
| 8 | `clf-c02-easy-02-v1/8` | AWS Cloud Benefits | 1 (1.1) | DE | DE | Enunciado, alternativas e gabarito preservados. | Elasticidade, Pagamento pelo uso, Capacidade ociosa | [Escalabilidade dinâmica do Amazon EC2](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scale-based-on-demand.html), [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Como funcionam os preços da AWS](https://aws.amazon.com/pricing/) |
| 9 | `clf-c02-easy-02-v1/9` | AWS Cloud Benefits | 1 (1.1) | CD | CD | Corrige a concordância para duas escolhas e explica que produtividade e menor tempo de provisionamento são benefícios possíveis. | Agilidade, Provisionamento sob demanda, Produtividade | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 10 | `clf-c02-easy-02-v1/10` | AWS Cost Management | 4 (4.2) | B | B | Usa o Migration Evaluator para o estudo de migração e delimita os distratores a dados reais de consumo e precificação isolada de uma configuração AWS. | Custo total de propriedade, Estimativa de migração, Inventário local | [Caso de negócio com o Migration Evaluator](https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-tools/business-case-migration-evaluator.html), [Perguntas frequentes sobre o Migration Evaluator](https://aws.amazon.com/migration-evaluator/faqs/) |
| 11 | `clf-c02-easy-02-v1/11` | AWS Compute | 3 (3.3) | BC | BC | Diferencia execução de funções de orquestração de tarefas em contêineres e aplica o nome correto AWS CloudHSM. | Funções sem servidor, Orquestração de contêineres | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Visão geral do Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html) |
| 12 | `clf-c02-easy-02-v1/12` | AWS Analytics | 3 (3.7) | D | D | Remove a pergunta duplicada, especifica o Kinesis Data Streams e aplica a marca AWS Quick Sight, anunciada em novembro de 2026. | Inteligência de negócios, Visualização de dados, Painéis interativos | [Painéis e relatórios no AWS Quick Sight](https://docs.aws.amazon.com/quick/latest/userguide/working-with-dashboards.html), [Renomeação para AWS Quick e AWS Quick Sight](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) |
| 13 | `clf-c02-easy-02-v1/13` | AWS Cloud Architecture & Design | 2 (2.1) | D | D | Enunciado, alternativas e gabarito preservados. | Infraestrutura como serviço, Máquinas virtuais, Sistema operacional convidado | [Modelos de computação em nuvem](https://aws.amazon.com/types-of-cloud-computing/), [Visão geral do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html) |
| 14 | `clf-c02-easy-02-v1/14` | AWS Cloud Architecture & Design | 1 (1.2) | D | D | Enunciado, alternativas e gabarito preservados. | Confiabilidade, Isolamento de falhas, Múltiplas Zonas de Disponibilidade | [Implantação em várias localizações](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10-bp01.html), [Princípios de design para confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 15 | `clf-c02-easy-02-v1/15` | AWS Security, Identity, & Compliance | 2 (2.3) | CD | CD | Delimita a pergunta aos componentes de uma chave de longa duração e diferencia autenticação por função ou federação. | ID da chave de acesso, Chave de acesso secreta, Credenciais temporárias | [Chaves de acesso de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Proteção de chaves de acesso](https://docs.aws.amazon.com/IAM/latest/UserGuide/securing_access-keys.html) |
| 16 | `clf-c02-easy-02-v1/16` | AWS Security, Identity, & Compliance | 2 (2.3) | BD | BD | Delimita o cenário a usuários do IAM que já usam senha e indica federação para acesso humano quando possível. | Autenticação no console, Política de senha, Autenticação multifator | [Política de senha para usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_passwords_account-policy.html), [Boas práticas de segurança do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Autenticação multifator no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) |
| 17 | `clf-c02-easy-02-v1/17` | AWS Migration & Transfer | 1 (1.3) | A | A | Atualiza a opção para Snowball Edge e delimita a disponibilidade a clientes existentes. O cenário depende do modelo compatível com 70 TB, sem adotar o antigo limite de 80 TB. | Migração física, Transferência de dados em lote, Importação no Amazon S3 | [Importação com Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/importtype.html), [Trabalhos do AWS Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/jobs.html), [Mudança na disponibilidade do Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) |
| 18 | `clf-c02-easy-02-v1/18` | AWS Shared Responsibility Model | 2 (2.1) | A | A | A alternativa B agora identifica o sistema operacional subjacente a um runtime gerenciado e distingue código e dependências sob responsabilidade do cliente. | Sistema operacional convidado, Infraestrutura gerenciada | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 19 | `clf-c02-easy-02-v1/19` | AWS Networking & Content Delivery | 3 (3.5) | D | D | Especifica o requisito IPsec e o nome AWS Site-to-Site VPN. O AWS Amplify Hosting substitui o antigo AWS Mobile Hub como distrator de desenvolvimento de aplicações. | VPN entre redes, Túnel IPsec | [O que é AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html) |
| 20 | `clf-c02-easy-02-v1/20` | AWS Application Integration | 3 (3.8) | B | B | Enunciado, alternativas e gabarito preservados. | E-mail transacional, Envio por API ou SMTP | [O que é Amazon SES](https://docs.aws.amazon.com/ses/latest/dg/Welcome.html) |
| 21 | `clf-c02-easy-02-v1/21` | AWS Migration & Transfer | 3 (3.3) | C | C | Delimita a questão a um cliente existente e às instâncias compatíveis com EC2. A alternativa D usa o serviço atual de migração de servidores. | Computação local, Instâncias compatíveis com EC2, Disponibilidade do Snowball Edge | [Instâncias de computação compatíveis com EC2 no Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/using-ec2.html), [Mudança na disponibilidade do Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) |
| 22 | `clf-c02-easy-02-v1/22` | AWS Application Integration | 3 (3.8) | D | D | Identifica o modelo de publicação e assinatura e os destinos de um tópico padrão do SNS. | Publicação e assinatura, Tópico padrão do SNS, Assinaturas de e-mail e SMS | [Tópicos do Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/sns-create-topic.html), [Mensagens SMS com Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/sns-mobile-phone-number-as-subscriber.html), [Notificações por e-mail com Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html) |
| 23 | `clf-c02-easy-02-v1/23` | AWS Cost Management | 4 (4.2) | D | D | Distingue a configuração pro forma da exportação do CUR 2.0 e da fatura real. O guia atual do CLF-C02 lista o AWS Billing Conductor fora do escopo. | Rateio interno de custos, Grupos de cobrança, CUR 2.0 pro forma | [O que é AWS Billing Conductor](https://docs.aws.amazon.com/billingconductor/latest/userguide/what-is-billingconductor.html), [Exportação do CUR 2.0 pro forma por grupo](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-create-abc.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 24 | `clf-c02-easy-02-v1/24` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Usa o nome atual Amazon Connect Customer, explicita o perfil de instância e delimita o distrator D a uma credencial persistente de usuário do IAM. | Função do IAM, Perfil de instância, Credenciais temporárias | [Funções do IAM para Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html), [Funções do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html), [Credenciais temporárias do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html) |
| 25 | `clf-c02-easy-02-v1/25` | AWS Cost Management | 4 (4.1) | CE | CE | A alternativa A agora descreve apenas alertas, pois o AWS Budgets também aceita ações de controle. Delimita o enunciado a desconto no uso elegível e retirada de capacidade excedente. | Instâncias reservadas, Elasticidade, Ajuste de capacidade à demanda | [Instâncias reservadas do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html), [O que é Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 26 | `clf-c02-easy-02-v1/26` | AWS Shared Responsibility Model | 2 (2.1) | D | D | Separa a configuração da chave e suas permissões, sob responsabilidade do cliente, da operação da criptografia padrão e da infraestrutura pela AWS. | Criptografia no servidor, Criptografia padrão do S3, Chave do KMS gerenciada pelo cliente | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Configuração de criptografia padrão no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html), [Criptografia SSE-KMS no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html) |
| 27 | `clf-c02-easy-02-v1/27` | AWS Cloud Architecture & Design | 1 (1.2) | BD | BD | Delimita a pergunta à rastreabilidade e à proteção de dados. A alternativa E descreve a automação de implantações de rotina associada à excelência operacional. | Pilar de segurança, Rastreabilidade, Proteção de dados | [Fundamentos do pilar de segurança](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/security.html), [Proteção de dados em repouso](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec08.html), [Proteção de dados em trânsito](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec09.html) |
| 28 | `clf-c02-easy-02-v1/28` | AWS Management & Governance | 2 (2.3) | B | B | Combina as duas perguntas originais e explicita que o limite se aplica às contas-membro, com todos os recursos da organização habilitados. | AWS Organizations, SCP, Permissões de contas-membro | [Políticas de controle de serviço (SCPs)](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html), [Habilitar todos os recursos do AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_org_support-all-features.html) |
| 29 | `clf-c02-easy-02-v1/29` | AWS Security, Identity, & Compliance | 2 (2.2) | C | C | Identifica os relatórios sobre a conformidade da AWS e distingue a função dos serviços Security Hub e Security Hub CSPM para o ambiente do cliente. | Relatórios de conformidade, Documentos de auditoria da AWS | [O que é AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 30 | `clf-c02-easy-02-v1/30` | AWS Cost Management | 1 (1.4) | AD | AD | A pergunta trata explicitamente da base de infraestrutura física. Custos relevantes de operação e mão de obra podem compor uma análise completa de TCO. | Custo total de propriedade, Infraestrutura física local, Custos operacionais | [Caso de negócio inicial para migração](https://docs.aws.amazon.com/prescriptive-guidance/latest/application-portfolio-assessment-guide/directional-business-case.html), [Componentes de custo total de propriedade](https://docs.aws.amazon.com/prescriptive-guidance/latest/opensearch-service-migration/kpis-business-continuity.html) |
| 31 | `clf-c02-easy-02-v1/31` | AWS Cost Management | 1 (1.4) | B | B | Enquadra economias de escala como possível redução do custo unitário e evita pressupor quedas contínuas de preços. | Economias de escala, Demanda agregada, Custo unitário | [Seis vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 32 | `clf-c02-easy-02-v1/32` | AWS Security, Identity, & Compliance | 4 (4.3) | A | A | Mantém o foco no canal de denúncia de abuso envolvendo recursos da AWS e no papel da equipe Trust & Safety. | Denúncia de abuso, AWS Trust & Safety | [Guia CLF-C02 sobre denúncias de abuso](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html) |
| 33 | `clf-c02-easy-02-v1/33` | AWS Security, Identity, & Compliance | 2 (2.3) | BC | BC | Delimita o enunciado a casos que ainda exigem usuários do IAM. Preserva a preferência por federação e distingue casos próprios de políticas em linha. | Usuário do IAM, Grupo de usuários, Menor privilégio, Credenciais temporárias | [Grupos de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html), [Práticas recomendadas de IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), [Usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html), [O que é AWS IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html) |
| 34 | `clf-c02-easy-02-v1/34` | AWS Networking & Content Delivery | 3 (3.5) | CE | CE | Define o público global e a rede de borda. Diferencia cache no CloudFront e roteamento pelo Global Accelerator, sem pressupor que o serviço sempre escolha a região geograficamente mais próxima. | Rede de borda, Distribuição de conteúdo, Roteamento global | [O que é Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html), [Como funciona AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/introduction-how-it-works.html) |
| 35 | `clf-c02-easy-02-v1/35` | AWS Storage | 3 (3.6) | CE | CE | O item agora avalia usos nativos do armazenamento de objetos e especifica o volume raiz do EC2 como distrator. | Amazon S3, Armazenamento de objetos, Hospedagem estática | [Visão geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Hospedagem de site estático no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html) |
| 36 | `clf-c02-easy-02-v1/36` | AWS Cost Management | 4 (4.3) | D | D | O enunciado explicita a busca em catálogo. O comentário da alternativa C descreve o AWS Managed Services como serviço de operação de infraestrutura. | AWS Marketplace, Software de terceiros, Aquisição | [Visão geral do AWS Marketplace para compradores](https://docs.aws.amazon.com/marketplace/latest/buyerguide/what-is-marketplace.html) |
| 37 | `clf-c02-easy-02-v1/37` | AWS Database | 3 (3.4) | C | C | Especifica o modelo chave-valor. Substitui o QLDB, encerrado em 31 de julho de 2025, pelo Amazon Aurora como distrator relacional. | Amazon DynamoDB, NoSQL, Chave-valor | [Visão geral do Amazon DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html), [Serviços da AWS encerrados](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 38 | `clf-c02-easy-02-v1/38` | AWS Cloud Architecture & Design | 1 (1.1) | AE | AE | Indica as ações que a equipe pode configurar para elasticidade e resiliência e delimita os deveres relacionados à aplicação personalizada. | Elasticidade, Alta disponibilidade, Zonas de disponibilidade | [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Regiões e zonas de disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Implantação em múltiplas localidades](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel10-bp01.html) |
| 39 | `clf-c02-easy-02-v1/39` | AWS Shared Responsibility Model | 2 (2.1) | C | C | Distingue o host físico do sistema convidado e diferencia a configuração de criptografia do cliente dos mecanismos de criptografia padrão fornecidos pela AWS. | Responsabilidade compartilhada, Firmware, Sistema operacional convidado | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 40 | `clf-c02-easy-02-v1/40` | AWS Networking & Content Delivery | 3 (3.2) | A | A | A definição inclui a ligação com uma região e a infraestrutura redundante. A alternativa B descreve uma região de forma inequívoca. | Zona de disponibilidade, Região, Data centers | [Regiões e zonas de disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/) |
| 41 | `clf-c02-easy-02-v1/41` | AWS Cost Management | 4 (4.2) | D | D | Usa limite de alerta para distinguir as notificações de ações orçamentárias configuradas explicitamente. | AWS Budgets, Limites de notificação, Previsão de custos | [Gerenciamento de custos com o AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html), [Ações do AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-controls.html) |
| 42 | `clf-c02-easy-02-v1/42` | AWS Compute | 4 (4.1) | A | A | Identifica a recuperação de capacidade ociosa como a causa da interrupção e evita prometer disponibilidade com outras modalidades de compra. | Instâncias spot, Interrupção por capacidade, Opções de compra do EC2 | [Interrupções do Amazon EC2 Spot](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-interruptions.html) |
| 43 | `clf-c02-easy-02-v1/43` | AWS Cost Management | 4 (4.2) | C | C | Especifica contas-membro da mesma organização e o cálculo de faixas por uso, como no Amazon S3. Isso distingue as faixas de uso de eventuais descontos por compras de reservas. | AWS Organizations, Faturamento consolidado, Faixas de preço por volume | [Faturamento consolidado e descontos por volume](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html), [Faturamento consolidado para AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 44 | `clf-c02-easy-02-v1/44` | AWS Security, Identity, & Compliance | 2 (2.4) | A | A | Usa o modelo atual de achados do Amazon Inspector e explicita que a cobertura depende da compatibilidade da instância. | Amazon Inspector, Vulnerabilidades de pacotes, Acessibilidade de rede | [Varredura do Amazon Inspector em instâncias EC2](https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html), [Tipos de achados do Amazon Inspector](https://docs.aws.amazon.com/inspector/latest/user/findings-types.html) |
| 45 | `clf-c02-easy-02-v1/45` | AWS Security, Identity, & Compliance | 2 (2.4) | C | C | Delimita a proteção a aplicações e recursos compatíveis e distingue o serviço de mitigação de outros controles de segurança. | AWS Shield Standard, AWS Shield Advanced, Proteção contra DDoS | [Detecção e mitigação de DDoS com o AWS Shield](https://aws.amazon.com/shield/features/), [Comparação entre AWS Shield Standard e Advanced](https://aws.amazon.com/shield/getting-started/) |
| 46 | `clf-c02-easy-02-v1/46` | AWS Developer Tools | 3 (3.8) | A | A | O comentário confirma a reabertura do AWS CodeCommit para novos clientes em 2025. | AWS CodeCommit, Git, Controle de código-fonte | [Visão geral do AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/welcome.html), [Histórico da documentação do AWS CodeCommit](https://docs.aws.amazon.com/codecommit/latest/userguide/history.html) |
| 47 | `clf-c02-easy-02-v1/47` | AWS Cloud Benefits | 1 (1.1) | AD | AD | Apresenta os benefícios como possibilidades, sem prometer resultados imediatos nem eliminação de todas as despesas de capital. | Despesa de capital, Despesa variável, Agilidade | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Como funciona a precificação da AWS](https://aws.amazon.com/pricing/) |
| 48 | `clf-c02-easy-02-v1/48` | AWS Management & Governance | 4 (4.3) | B | B | Usa os nomes atuais das visões pública e autenticada do AWS Health Dashboard e explicita que a pergunta trata dos eventos da própria conta. | AWS Health Dashboard, Eventos da conta, Mudanças programadas | [Eventos da conta no AWS Health Dashboard](https://docs.aws.amazon.com/health/latest/ug/aws-health-account-views.html) |
| 49 | `clf-c02-easy-02-v1/49` | AWS Compute | 3 (3.3) | C | C | Explicita a plataforma gerenciada com carga balanceada em uma VPC selecionada. Corrige a grafia de Amazon Lightsail e reconhece o suporte a peering. | AWS Elastic Beanstalk, Node.js, Plataforma gerenciada | [Visão geral do AWS Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html), [Implantação de aplicações Node.js no Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_nodejs.html), [Configuração de VPC no Elastic Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.managing.vpc.html) |
| 50 | `clf-c02-easy-02-v1/50` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Delimita o firewall à interface de rede e ao controle de estado, distinguindo-o da ACL de sub-rede e da inspeção HTTP do AWS WAF. | Grupos de segurança, Interface de rede, Firewall com controle de estado | [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) |
| 51 | `clf-c02-easy-02-v1/51` | AWS Cost Management | 1 (1.4) | C | C | Enunciado, alternativas e gabarito preservados. | Preço conforme o uso, Economia da nuvem, Despesa variável | [Como funciona a precificação da AWS](https://aws.amazon.com/pricing/), [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 52 | `clf-c02-easy-02-v1/52` | AWS Compute | 3 (3.3) | B | B | Especifica orquestração de tarefas de um serviço contínuo, pois o Lambda também aceita funções empacotadas em imagens de contêiner. Expande a sigla AMI. | Orquestração de contêineres, Tarefas e serviços do ECS | [Guia do Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html), [Serviços do Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html) |
| 53 | `clf-c02-easy-02-v1/53` | AWS Cost Management | 4 (4.2) | D | D | Avalia a centralização do pagamento, considerando que a emissão de faturas pode variar. Padroniza o nome dos relatórios de custo e uso. | AWS Organizations, Faturamento consolidado | [Faturamento consolidado no AWS Organizations](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html) |
| 54 | `clf-c02-easy-02-v1/54` | AWS Storage | 3 (3.6) | B | B | Usa o nome atual do serviço de central de atendimento, Amazon Connect Customer. | Armazenamento híbrido, S3 File Gateway | [Armazenamento híbrido com AWS Storage Gateway](https://docs.aws.amazon.com/storagegateway/) |
| 55 | `clf-c02-easy-02-v1/55` | AWS Analytics | 3 (3.7) | B | B | Especifica o editor visual do Glue Studio, porque o Amazon EMR também pode executar ETL. Atualiza a grafia de Redshift e identifica Kinesis Data Streams. | Integração de dados, ETL visual | [Guia do AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html), [Trabalhos visuais de ETL](https://docs.aws.amazon.com/glue/latest/dg/author-job-glue.html) |
| 56 | `clf-c02-easy-02-v1/56` | AWS Cloud Architecture & Design | 3 (3.3) | C | C | Enunciado, alternativas e gabarito preservados. | Elasticidade, Ajuste de capacidade | [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 57 | `clf-c02-easy-02-v1/57` | AWS Database | 3 (3.7) | A | A | Enunciado, alternativas e gabarito preservados. | Apache Hadoop, Processamento distribuído | [Guia do Amazon EMR](https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html) |
| 58 | `clf-c02-easy-02-v1/58` | AWS Networking & Content Delivery | 3 (3.5) | D | D | Usa os nomes atuais e distingue o enlace dedicado da VPN IPsec que pode usar o Direct Connect como transporte. | Conexão dedicada, Rede híbrida | [Guia do AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [MACsec no AWS Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/MACsec.html) |
| 59 | `clf-c02-easy-02-v1/59` | AWS Support | 4 (4.3) | C | C | Avalia o programa por sua oferta de créditos a startups elegíveis e sinaliza que ele está fora do escopo indicado no guia CLF-C02. | Créditos AWS, Elegibilidade de startups | [Créditos do AWS Activate](https://aws.amazon.com/startups/credits/), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 60 | `clf-c02-easy-02-v1/60` | AWS Cloud Benefits | 1 (1.1) | A | A | Enunciado, alternativas e gabarito preservados. | Agilidade, Experimentação | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 61 | `clf-c02-easy-02-v1/61` | AWS Support | 4 (4.3) | C | C | Substitui o AWS IQ, descontinuado em maio de 2026, pela contratação de serviços profissionais no Marketplace. Distingue as listagens de software em AMI. | Serviços profissionais, Oferta privada | [Contratação de serviços profissionais no AWS Marketplace](https://docs.aws.amazon.com/marketplace/latest/buyerguide/buyer-proserv-products.html), [Serviços descontinuados pela AWS](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.html) |
| 62 | `clf-c02-easy-02-v1/62` | AWS Analytics | 3 (3.7) | D | D | Delimita o conjunto de capacidades do Glue, pois o Athena também pode transformar dados com SQL. Atualiza Amazon QuickSight para AWS Quick Sight e registra que o S3 Select atende clientes existentes. | Catálogo de dados, Extração, transformação e carga | [Guia do AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html), [Dashboards e análises no AWS Quick Sight](https://docs.aws.amazon.com/quick/latest/userguide/quick-bi.html), [Consultas com o Amazon S3 Select](https://docs.aws.amazon.com/AmazonS3/latest/userguide/selecting-content-from-objects.html) |
| 63 | `clf-c02-easy-02-v1/63` | AWS Management & Governance | 2 (2.2) | C | C | Nomeia a operação de exclusão do RDS e distingue a identidade registrada de uma atribuição direta a uma pessoa em qualquer tipo de sessão. | Auditoria de API, Identidade da solicitação | [Registro de chamadas do Amazon RDS no CloudTrail](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/logging-using-cloudtrail.html), [Identidade nos eventos do CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html) |
| 64 | `clf-c02-easy-02-v1/64` | AWS Cloud Architecture & Design | 1 (1.2) | CD | CD | Explicita as metas de escalar e mudar componentes separadamente. Os distratores descrevem escolhas que não atendem diretamente às duas metas. | Escalabilidade horizontal, Baixo acoplamento | [Princípios de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html), [Guia do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html), [Dependências com baixo acoplamento](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04-bp02.html) |
| 65 | `clf-c02-easy-02-v1/65` | — | 2 (2.3) | — | B | Questão inédita que avalia o acesso centralizado de funcionários a várias contas da AWS com credenciais corporativas. | AWS IAM Identity Center, Federação de identidades, Portal de acesso da AWS | [Visão geral do IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html), [Provedores de identidade externos](https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-idp.html), [Guia CLF-C02, domínio 2](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 2

**Enunciado recebido**

How should an organization deploy an application running on multiple EC2 instances to ensure that a power failure does not cause an application outage?

**Enunciado revisado**

An application runs on several EC2 instances in one AWS Region. How should the organization place the instances to keep serving requests if a power failure takes one Availability Zone offline?

### Questão 3

**Alternativa A recebida**

The failure of a single component should not affect the application.

**Alternativa A revisada**

The application should continue serving users if a single critical component fails.

### Questão 4

**Enunciado recebido**

A Cloud Practitioner requires a simple method to identify if unrestricted access to resources has been allowed by security groups. Which service can the Cloud Practitioner use?

**Enunciado revisado**

A Cloud Practitioner wants a built-in check that flags security group rules allowing unrestricted inbound access on selected ports. Which AWS service provides this check?

### Questão 5

**Enunciado recebido**

According to the AWS Shared responsibility model, which two tasks are the responsibility of AWS? (Select TWO.)

**Enunciado revisado**

According to the AWS Shared Responsibility Model, which two tasks are the responsibility of AWS? (Select TWO.)

**Alternativa B recebida**

Perform identity and access management.

**Alternativa B revisada**

Manage identities and permissions for the customer’s team.

**Alternativa C recebida**

Manage customer data.

**Alternativa C revisada**

Classify customer data and decide who can access it.

**Alternativa D recebida**

Encrypt client-side data and authenticate data integrity.

**Alternativa D revisada**

Encrypt data on the client side and verify its integrity.

**Alternativa E recebida**

Patch the operating system of Amazon S3.

**Alternativa E revisada**

Patch the operating systems underlying Amazon S3.

### Questão 6

**Enunciado recebido**

Which of the statements below is correct in relation to Consolidated Billing? (Select TWO.)

**Enunciado revisado**

Which statements describe benefits of consolidated billing in AWS Organizations? (Select TWO.)

**Alternativa B recebida**

You receive a single bill for multiple accounts

**Alternativa B revisada**

You can centralize billing for multiple accounts in the management account.

**Alternativa C recebida**

You receive one bill per AWS account

**Alternativa C revisada**

Each member account must pay its own bill separately.

### Questão 7

**Enunciado recebido**

Which AWS service helps customers meet corporate, contractual, and regulatory compliance requirements for data security by using dedicated hardware appliances within the AWS Cloud?

**Enunciado revisado**

A company needs to run cryptographic operations directly in a cluster of dedicated, single-tenant hardware security modules it controls. Which AWS service provides that cluster?

### Questão 9

**Enunciado recebido**

Which of the following is an advantage for a company running workloads in the AWS Cloud vs on-premises? (Select TWO.)

**Enunciado revisado**

Which advantages can a company gain by running workloads in the AWS Cloud? (Select TWO.)

### Questão 10

**Enunciado recebido**

What can a Cloud Practitioner use the AWS Total Cost of Ownership (TCO) Calculator for?

**Enunciado revisado**

What can a Cloud Practitioner use AWS Migration Evaluator for when planning a migration to AWS?

**Alternativa C recebida**

Generate reports that break down AWS Cloud compute costs by duration, resource, or tags

**Alternativa C revisada**

Generate detailed billing reports for actual AWS usage, with resource and tag breakdowns

**Alternativa D recebida**

Estimate a monthly bill for the AWS Cloud resources that will be used

**Alternativa D revisada**

Only price a specified list of AWS services, without modeling current on-premises costs

### Questão 11

**Enunciado recebido**

Which AWS services offer compute capabilities? (Select TWO.)

**Enunciado revisado**

Which AWS services run application code as functions or orchestrate application containers? (Select TWO.)

**Alternativa E recebida**

Amazon CloudHSM

**Alternativa E revisada**

AWS CloudHSM

### Questão 12

**Enunciado recebido**

A company requires a dashboard for reporting when using a business intelligence solution. Which AWS service can a Cloud Practitioner use? Which AWS service can be used?

**Enunciado revisado**

A company wants to build and share interactive dashboards for business intelligence reporting. Which AWS offering should it use?

**Alternativa C recebida**

Amazon Kinesis

**Alternativa C revisada**

Amazon Kinesis Data Streams

**Alternativa D recebida**

Amazon QuickSight

**Alternativa D revisada**

AWS Quick Sight

### Questão 15

**Enunciado recebido**

A Cloud Practitioner wants to configure the AWS CLI for programmatic access to AWS services. Which credential components are required? (Select TWO.)

**Enunciado revisado**

A Cloud Practitioner must identify the two components of an existing long-term IAM access key used to sign requests from the AWS CLI. Which components make up that credential? (Select TWO.)

### Questão 16

**Enunciado recebido**

Which of the following should be used to improve the security of access to the AWS Management Console? (Select TWO.)

**Enunciado revisado**

Employees currently sign in to the AWS Management Console with IAM user passwords. Which settings directly strengthen that sign-in method? (Select TWO.)

**Alternativa E recebida**

AWS Certiﬁcate Manager

**Alternativa E revisada**

AWS Certificate Manager

### Questão 17

**Enunciado recebido**

A cloud practitioner needs to migrate a 70 TB of data from an on-premises data center into the AWS Cloud. The company has a slow and unreliable internet connection. Which AWS service can the cloud practitioner leverage to transfer the data?

**Enunciado revisado**

A company that already uses an AWS offline data-transfer service needs to move 70 TB from its on-premises data center into Amazon S3. Its internet connection is slow and unreliable. Which AWS option can transport the bulk data on a physical device?

**Alternativa A recebida**

AWS Snowball

**Alternativa A revisada**

AWS Snowball Edge

**Alternativa D recebida**

Amazon S3 Glacier

**Alternativa D revisada**

Amazon S3 Glacier storage classes

### Questão 18

**Alternativa B recebida**

Updating the operating system of AWS Lambda instances.

**Alternativa B revisada**

Updating the operating system underlying the managed AWS Lambda runtime.

### Questão 19

**Enunciado recebido**

Which AWS service should a Cloud Practitioner use to establish a secure network connection between an on-premises network and AWS?

**Enunciado revisado**

Which AWS service provides encrypted IPsec tunnels between an on-premises network and an AWS network?

**Alternativa C recebida**

AWS Mobile Hub

**Alternativa C revisada**

AWS Amplify Hosting

**Alternativa D recebida**

Virtual Private Network

**Alternativa D revisada**

AWS Site-to-Site VPN

### Questão 21

**Enunciado recebido**

Which AWS service does AWS Snowball Edge natively support?

**Enunciado revisado**

A company already uses an AWS Snowball Edge device. Which AWS service has compatible compute instances that can run locally on the device?

**Alternativa D recebida**

AWS Server Migration Service (AWS SMS)

**Alternativa D revisada**

AWS Transform MGN

### Questão 22

**Enunciado recebido**

Which AWS service is used to send both text and email messages from distributed applications?

**Enunciado revisado**

Which AWS service lets a distributed application publish to a topic that can deliver notifications to both email and SMS subscribers?

**Alternativa D recebida**

Amazon Simple Notiﬁcation Service (Amazon SNS)

**Alternativa D revisada**

Amazon Simple Notification Service (Amazon SNS)

### Questão 23

**Enunciado recebido**

A corporation with multiple departments each having their own AWS accounts wants to implement a solution to customize billing data to match their specific showback or chargeback business logic. They wish to group accounts with similar financial owners and generate a distinct Cost and Usage Report (CUR) for each group.  Which AWS service should they use to meet these requirements?

**Enunciado revisado**

A company wants to group AWS accounts by financial owner, apply internal pricing rules, and export a separate pro forma AWS Cost and Usage Report 2.0 for each billing group. Which AWS service configures the billing groups and pricing rules?

### Questão 24

**Alternativa A recebida**

Amazon Connect

**Alternativa A revisada**

Amazon Connect Customer

**Alternativa B recebida**

AWS IAM role

**Alternativa B revisada**

IAM role

**Alternativa D recebida**

AWS IAM access key

**Alternativa D revisada**

An IAM user’s long-term access key

### Questão 25

**Enunciado recebido**

Which of the following tasks can a user perform to optimize Amazon EC2 costs? (Select TWO.)

**Enunciado revisado**

A company runs an application on Amazon EC2 with steady baseline usage and variable demand above that baseline. Which actions directly reduce compute cost by lowering the effective price of eligible usage or reducing excess capacity? (Select TWO.)

**Alternativa A recebida**

Set a budget to limit spending on Amazon EC2 instances using AWS Budgets.

**Alternativa A revisada**

Configure a budget that only sends an alert when EC2 spending reaches a threshold.

### Questão 26

**Enunciado recebido**

According to the shared responsibility model, which security-related task is the responsibility of the customer?

**Enunciado revisado**

Under the AWS shared responsibility model, which task is the customer responsible for when an Amazon S3 bucket must use a customer-managed KMS key?

**Alternativa A recebida**

Maintaining physical networking configuration.

**Alternativa A revisada**

Maintaining the physical network supporting Amazon S3.

**Alternativa B recebida**

Maintaining firewall configurations at a hardware level.

**Alternativa B revisada**

Maintaining firewall settings on AWS network hardware.

**Alternativa D recebida**

Maintaining server-side encryption.

**Alternativa D revisada**

Configure server-side encryption to use the required KMS key and manage access to the key.

### Questão 27

**Enunciado recebido**

Which of the following statements are security principles within the AWS Well-Architected Framework? (Select TWO.)

**Enunciado revisado**

Which practices directly support the Security pillar of the AWS Well-Architected Framework by making activity traceable and protecting information? (Select TWO.)

**Alternativa E recebida**

Perform operations as code.

**Alternativa E revisada**

Define routine deployment procedures as code for repeatable releases.

### Questão 28

**Enunciado recebido**

A Service Control Policy (SCP) is used to manage the maximum available permissions and is associated with which of the following?  Service control policies (SCPs) manage permissions for which of the following?

**Enunciado revisado**

Which AWS service uses service control policies (SCPs) to set the maximum permissions for member accounts?

### Questão 29

**Enunciado recebido**

How can an organization gain access to compliance reports natively through the AWS console?

**Enunciado revisado**

Which AWS console service provides on-demand access to AWS compliance documents, such as its SOC reports?

### Questão 30

**Enunciado recebido**

Which on-premises costs must be included in a Total Cost of Ownership (TCO) calculation when comparing against the AWS Cloud? (Select TWO.)

**Enunciado revisado**

When comparing the total cost of ownership (TCO) of a self-hosted application with a deployment on AWS, which costs belong to the on-premises physical infrastructure baseline? (Select TWO.)

### Questão 31

**Enunciado recebido**

AWS are able to continue to reduce their pricing due to:

**Enunciado revisado**

Which economic principle can lower a cloud provider’s cost per unit when it aggregates demand from many customers?

**Alternativa C recebida**

Pay-as-you go pricing

**Alternativa C revisada**

Pay-as-you-go pricing

**Alternativa D recebida**

Reserved instance pricing

**Alternativa D revisada**

Reserved Instance pricing

### Questão 32

**Enunciado recebido**

A Cloud Practitioner noticed that IP addresses that are owned by AWS are being used to attempt to flood ports on some of the company’s systems.  To whom should the issue be reported?

**Enunciado revisado**

A Cloud Practitioner believes that resources hosted on AWS are being used to send abusive traffic to the company’s systems. Which AWS team should receive the abuse report?

### Questão 33

**Enunciado recebido**

Which of the following are valid best practices for using the AWS Identity and Access Management (IAM) service? (Select TWO.)

**Enunciado revisado**

A company still needs IAM users for a limited set of identities. Which practices help manage those users and their permissions securely? (Select TWO.)

**Alternativa C recebida**

Create individual IAM users.

**Alternativa C revisada**

Use an individual IAM user for each identity that requires one.

**Alternativa E recebida**

Use inline policies instead of customer managed policies.

**Alternativa E revisada**

Use inline policies for all shared permissions instead of reusable managed policies.

### Questão 34

**Enunciado recebido**

A company has a global user base and needs to deploy AWS services that can decrease network latency for their users. Which services may assist? (Select TWO.)

**Enunciado revisado**

A company serves public web content and connects users worldwide to regional applications. Which services use the AWS edge network to help reduce latency for those users? (Select TWO.)

### Questão 35

**Enunciado recebido**

Amazon S3 is typically used for which of the following use cases? (Select TWO.)

**Enunciado revisado**

Which use cases can Amazon S3 handle directly using its object storage features? (Select TWO.)

**Alternativa D recebida**

Install an operating system

**Alternativa D revisada**

Use a bucket as the root boot volume of an EC2 instance

### Questão 36

**Enunciado recebido**

A company needs to use third-party software for its workload on AWS. Is there a feature or service of AWS that the company can use to purchase the software?

**Enunciado revisado**

A company needs third-party software for a workload running on AWS. Which AWS service provides a catalog to find and purchase that software?

### Questão 37

**Enunciado recebido**

A company is interested in moving its on-premises NoSQL database into the AWS Cloud. Which AWS service should the company use to replace their existing database?

**Enunciado revisado**

A company is migrating an on-premises NoSQL database that stores key-value data. Which AWS service provides a serverless database that natively supports this data model?

**Alternativa B recebida**

Amazon Quantum Ledger Database (Amazon QLDB)

**Alternativa B revisada**

Amazon Aurora

### Questão 38

**Enunciado recebido**

A company plan to move the application development to AWS. Which benefits can they achieve when developing and running applications in the AWS Cloud compared to on-premises? (Select TWO.)

**Enunciado revisado**

A company plans to develop and run an application on AWS. Which capabilities can it use when designing for changing demand and availability? (Select TWO.)

**Alternativa A recebida**

AWS can accommodate large changes in application demand.

**Alternativa A revisada**

Configure capacity to adjust as demand changes.

**Alternativa B recebida**

AWS automatically replicates all data globally.

**Alternativa B revisada**

Have AWS automatically replicate all application data worldwide.

**Alternativa C recebida**

AWS takes care of application security patching.

**Alternativa C revisada**

Have AWS patch any custom application code.

**Alternativa D recebida**

AWS will fully manage the entire application.

**Alternativa D revisada**

Have AWS fully manage every part of the custom application.

**Alternativa E recebida**

AWS makes it easy to implement high availability.

**Alternativa E revisada**

Deploy components across Availability Zones for resilience.

### Questão 39

**Enunciado recebido**

According to the shared responsibility mode, which security and compliance task is AWS responsible for?

**Enunciado revisado**

Under the AWS shared responsibility model, which security task for an EC2 workload is AWS responsible for?

**Alternativa A recebida**

Encrypting data at rest

**Alternativa A revisada**

Choosing encryption settings for the application’s stored data

**Alternativa B recebida**

Granting permissions to users and services

**Alternativa B revisada**

Granting permissions to the company’s users and application roles

**Alternativa D recebida**

Updating operating systems

**Alternativa D revisada**

Updating the guest operating system of an EC2 instance

### Questão 40

**Alternativa A recebida**

One or more physical data centers

**Alternativa A revisada**

One or more data centers within one AWS Region, with redundant power and networking

**Alternativa B recebida**

A completely isolated geographic location

**Alternativa B revisada**

A geographic area that contains multiple Availability Zones

### Questão 41

**Enunciado recebido**

Which service can a Cloud Practitioner use to configure custom cost and usage limits and enable alerts for when defined thresholds are exceeded?

**Enunciado revisado**

Which AWS service lets you set custom cost and usage budgets and get alerts when a defined threshold is exceeded?

### Questão 42

**Enunciado recebido**

Which Amazon EC2 pricing model should be avoided if a workload cannot accept interruption if capacity becomes temporarily unavailable?

**Enunciado revisado**

A workload cannot tolerate losing running EC2 instances because AWS reclaims spare capacity. Which purchasing option should the company avoid for this workload?

### Questão 43

**Enunciado recebido**

How can an organization take advantage of tiered pricing across multiple business units within an organization?

**Enunciado revisado**

Different business units use separate member accounts in the same AWS organization. Which feature can combine their eligible usage when calculating volume pricing tiers for services such as Amazon S3?

### Questão 44

**Enunciado recebido**

A user needs an automated security assessment report that will identify unintended network access to Amazon EC2 instances and vulnerabilities on those instances. Which AWS service will provide this assessment report?

**Enunciado revisado**

A user needs an AWS service that produces automated findings for software package vulnerabilities and unintended network reachability on supported Amazon EC2 instances. Which service should they use?

**Alternativa C recebida**

AWS Conﬁg

**Alternativa C revisada**

AWS Config

### Questão 45

**Enunciado recebido**

A Cloud practitioner wants to know if there are services which can protect from DDoS (Distributed Denial of Service) attacks directed at AWS services. Which AWS service or tool will provide this protection?

**Enunciado revisado**

Which AWS service provides managed protection against distributed denial-of-service (DDoS) events for supported applications and resources?

### Questão 47

**Enunciado recebido**

Which benefits can a company immediately realize using the AWS Cloud? (Select TWO.)

**Enunciado revisado**

Which benefits can a company gain by using AWS Cloud services? (Select TWO.)

**Alternativa A recebida**

Capital expenses are replaced with variable expenses

**Alternativa A revisada**

Trade upfront capital expenses for variable expenses based on usage

### Questão 48

**Enunciado recebido**

Which AWS dashboard displays relevant and timely information to help users manage events in progress, and provides proactive notifications to help plan for scheduled activities?

**Enunciado revisado**

Which built-in dashboard view displays AWS events affecting your account and scheduled changes that might affect your resources?

**Alternativa A recebida**

AWS Service Health Dashboard

**Alternativa A revisada**

AWS Health Dashboard – Service health (public view)

**Alternativa B recebida**

AWS Personal Health Dashboard

**Alternativa B revisada**

AWS Health Dashboard – Your account health

### Questão 49

**Enunciado recebido**

A user has limited knowledge of AWS services, but wants to quickly deploy a scalable Node.js application in an Amazon VPC. Which service should be used to deploy the application?

**Enunciado revisado**

A developer wants to upload Node.js application code to a managed application platform. The platform should set up load balancing and automatic scaling in a selected Amazon VPC. Which service should the developer choose?

**Alternativa A recebida**

Amazon LightSail

**Alternativa A revisada**

Amazon Lightsail

### Questão 50

**Enunciado recebido**

Which Amazon EC2 tool acts as a virtual firewall to control inbound and outbound traffic to an EC2 instance?

**Enunciado revisado**

Which Amazon EC2 tool acts as a stateful virtual firewall for inbound and outbound traffic at an instance’s network interface?

### Questão 52

**Enunciado recebido**

Which AWS service can be used to run Docker containers?

**Enunciado revisado**

Which AWS service orchestrates Docker-compatible containers and keeps a desired number of tasks running for a long-lived web service?

**Alternativa A recebida**

Amazon AMI

**Alternativa A revisada**

Amazon Machine Image (AMI)

### Questão 53

**Enunciado recebido**

Which AWS service or feature allows a company to receive a single monthly AWS bill when using multiple AWS accounts?

**Enunciado revisado**

Which AWS Organizations feature lets a company's management account pay AWS charges centrally for its member accounts?

**Alternativa B recebida**

AWS Cost and Usage report

**Alternativa B revisada**

AWS Cost and Usage Reports

### Questão 54

**Alternativa A recebida**

Amazon Connect

**Alternativa A revisada**

Amazon Connect Customer

### Questão 55

**Enunciado recebido**

Which AWS service can be used to load data from Amazon S3, transform it, and move it to another destination?

**Enunciado revisado**

A company needs a serverless data integration service with a visual editor for a job that reads files from Amazon S3, transforms the records, and writes them to a target. Which service provides the visual ETL job editor?

**Alternativa C recebida**

Amazon RedShift

**Alternativa C revisada**

Amazon Redshift

**Alternativa D recebida**

Amazon Kinesis

**Alternativa D revisada**

Amazon Kinesis Data Streams

### Questão 58

**Enunciado recebido**

A company needs a consistent and dedicated connection between AWS resources and an on-premise system. Which AWS service can fulﬁl this requirement?

**Enunciado revisado**

A company needs a dedicated network link from its on-premises network to AWS that avoids the public internet and offers more consistent network performance. Which AWS service can meet this requirement?

**Alternativa B recebida**

AWS Managed VPN

**Alternativa B revisada**

AWS Site-to-Site VPN

**Alternativa C recebida**

Amazon Connect

**Alternativa C revisada**

Amazon Connect Customer

### Questão 59

**Enunciado recebido**

A newly founded tech startup is looking for a program that offers AWS credits, training, technical support, and other resources to help them build their business. Which AWS program would be the best fit for them?

**Enunciado revisado**

A newly founded tech startup wants to apply for AWS credits and access resources for building its business on AWS. Which AWS program focuses on eligible startups?

**Alternativa C recebida**

AWS Activate for Startups

**Alternativa C revisada**

AWS Activate

### Questão 61

**Enunciado recebido**

A small business owner who is not tech-savvy is looking to find AWS certified experts for a short-term project. They need a service that can help them connect with professionals who can offer advice and help implement AWS solutions quickly. Which AWS service should they use?

**Enunciado revisado**

A small business wants to hire a third-party consultant for a short AWS implementation project and procure the engagement through an AWS storefront. Which option fits this requirement?

**Alternativa B recebida**

AWS Marketplace

**Alternativa B revisada**

AMI software listings in AWS Marketplace

**Alternativa C recebida**

AWS IQ

**Alternativa C revisada**

AWS Marketplace Professional Services

### Questão 62

**Enunciado recebido**

Which AWS service can be used to perform data extract, transform, and load (ETL) operations so you can prepare data for analytics?

**Enunciado revisado**

Which serverless AWS data integration service can discover schemas, catalog datasets, and run extract, transform, and load (ETL) jobs to prepare data for analytics?

**Alternativa C recebida**

Amazon QuickSight

**Alternativa C revisada**

AWS Quick Sight

### Questão 63

**Enunciado recebido**

Which of the following can be used to identify a specific user who terminated an Amazon RDS DB instance?

**Enunciado revisado**

Which AWS service records who called DeleteDBInstance for an Amazon RDS DB instance?

### Questão 64

**Enunciado recebido**

A Cloud Practitioner is re-architecting a monolithic application. Which design principles for cloud architecture do AWS recommend? (Select TWO.)

**Enunciado revisado**

A Cloud Practitioner is redesigning a monolithic application so its components can handle growing demand and change independently. Which cloud design principles directly support these goals? (Select TWO.)

**Alternativa A recebida**

Use self-managed servers.

**Alternativa A revisada**

Use self-managed servers for every component.

**Alternativa B recebida**

Rely on individual components.

**Alternativa B revisada**

Rely on a single instance of each component.

**Alternativa E recebida**

Implement manual scalability.

**Alternativa E revisada**

Require manual capacity changes for every demand fluctuation.

## Diagramas didáticos

**Questão 2. Distribuição de instâncias entre zonas da mesma Região.**

```mermaid
flowchart LR
  Client["Solicitações da aplicação"] --> LB["Balanceador de carga"]
  LB --> ZoneA["Zona A · instância EC2"]
  LB --> ZoneB["Zona B · instância EC2"]
```

**Questão 24. Acesso ao S3 com uma função associada à instância EC2.**

```mermaid
flowchart LR
  IAM["Função do IAM"] --> Profile["Perfil associado à instância"]
  Profile -->|"Credenciais temporárias"| App["Aplicação no EC2"]
  App -->|"Operação autorizada"| S3["Bucket do Amazon S3"]
```

**Questão 34. Pontos de presença usados para reduzir a latência.**

```mermaid
flowchart LR
  User["Usuários globais"] --> Cdn["CloudFront · distribuição de conteúdo"]
  User --> GA["Global Accelerator · roteamento TCP/UDP"]
  Cdn --> Origin["Origem web"]
  GA --> Endpoint["Endpoint regional compatível"]
```

**Questão 55. Etapas de uma tarefa visual de ETL.**

```mermaid
flowchart LR
  Source["Arquivos no Amazon S3"] --> Read["AWS Glue · ler registros"]
  Read --> Transform["Transformar registros"]
  Transform --> Write["Gravar no destino"]
```

**Questão 63. Registro de auditoria após a exclusão de uma instância do RDS.**

```mermaid
flowchart LR
  Principal["Identidade autorizada"] --> Request["Chamada DeleteDBInstance"]
  Request --> RDS["Amazon RDS"]
  Request --> Trail["AWS CloudTrail · ação e identidade"]
```
