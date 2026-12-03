# CLF-C02 · Fácil · Simulado 6

O banco `clf-c02-easy-06-v1` reúne 65 questões do sexto simulado Fácil. Cada ID local corresponde ao número da questão. Os gabaritos desta matriz usam a ordem de cadastro das alternativas. A configuração da tentativa pode sortear a ordem das questões.

Revisão técnica em 2026-12-03. Cobertura de 65 enunciados e 275 alternativas em português e inglês, com uma explicação geral e destaques nos dois idiomas por questão. As 275 alternativas têm justificativa bilíngue e referência oficial específica no banco. Os marcadores da tentativa de origem foram removidos após identificar os gabaritos. A matriz registra a área temática do material recebido e a tarefa do guia CLF-C02 que corresponde ao conceito avaliado. A questão 44 serve como prática complementar, pois o guia lista o Amazon Simple Workflow Service fora do escopo. [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html)

## Distribuição por domínio

| ID | Domínio | Questões |
| --- | --- | ---: |
| 1 | Conceitos de nuvem | 9 |
| 2 | Segurança e conformidade | 21 |
| 3 | Tecnologia e serviços | 30 |
| 4 | Cobrança, preços e suporte | 5 |
| | Total | 65 |

## Matriz de rastreabilidade

| Nº | ID no portal | Área no material recebido | Domínio (tarefa) | Gabarito recebido | Gabarito validado | Ajustes e justificativa | Serviços e conceitos | Referências da revisão |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `clf-c02-easy-06-v1/1` | AWS Security, Identity, & Compliance | 2 (2.4) | A | A | Usa os nomes atuais dos serviços e delimita o modo com agente do Inspector. A verificação sem agente também está disponível para instâncias elegíveis. | Amazon Inspector, Vulnerabilidades de software, Cobertura de verificação | [Verificações do Amazon Inspector para EC2](https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html) |
| 2 | `clf-c02-easy-06-v1/2` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Limita o cenário a usuários já cadastrados na mesma conta e partição. A nota registra a recomendação de federação para o acesso da equipe. | Escopo do IAM, Partições da AWS, Federação de identidades | [Escopo regional e resiliência do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/disaster-recovery-resiliency.html), [Usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html), [Boas práticas de segurança no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 3 | `clf-c02-easy-06-v1/3` | AWS Shared Responsibility Model | 2 (2.1) | BD | BD | Distingue a operação da infraestrutura física de rede da configuração dos controles de tráfego para as instâncias do cliente. | Responsabilidade compartilhada, Regras de tráfego, Infraestrutura física de rede | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/), [Grupos de segurança da VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) |
| 4 | `clf-c02-easy-06-v1/4` | AWS Cost Management | 4 (4.2) | DE | DE | Especifica a análise de gastos e os alertas. A explicação reconhece que ações do AWS Budgets podem executar mudanças compatíveis em escopo limitado. | AWS Cost Explorer, AWS Budgets, Limites de gastos | [Guia do AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Filtros e agrupamentos do Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html), [Gerenciamento de custos com AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) |
| 5 | `clf-c02-easy-06-v1/5` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Delimita o login direto de um usuário do IAM com senha já habilitada. A nota inclui ID ou alias da conta, MFA aplicável e a recomendação de federação. | Acesso ao console, Usuário do IAM, Autenticação multifator | [Acesso ao console com usuário do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_sign-in.html), [Autenticação multifator no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html) |
| 6 | `clf-c02-easy-06-v1/6` | AWS Cloud Architecture & Design | 1 (1.2) | AB | AB | Especifica o inventário e a trilha de auditoria como evidências complementares na investigação de mudanças. | Inventário de configurações, Auditoria de chamadas de API, Gerenciamento de mudanças | [Guia do AWS Config](https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html), [Confiabilidade no gerenciamento de mudanças](https://docs.aws.amazon.com/wellarchitected/latest/change-enablement-in-the-cloud/reliability.html), [Guia do AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html) |
| 7 | `clf-c02-easy-06-v1/7` | AWS Cloud Architecture & Design | 1 (1.2) | AB | AB | Usa os princípios oficiais do pilar de confiabilidade e substitui a generalização sobre arquitetura monolítica por um caso de instância única. | Teste de recuperação, Recuperação automática, Pilar de confiabilidade | [Princípios do pilar de confiabilidade](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-principles.html) |
| 8 | `clf-c02-easy-06-v1/8` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Delimita a autenticação à assinatura SigV4 e inclui o token quando as credenciais são temporárias. O texto evita sugerir chaves de longo prazo como pré-requisito. | Signature Version 4, Chaves de acesso, Credenciais temporárias | [Assinatura de solicitações às APIs da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html), [Uso de credenciais temporárias com recursos da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html) |
| 9 | `clf-c02-easy-06-v1/9` | AWS Storage | 3 (3.6) | B | B | Identifica a classe S3 Glacier Flexible Retrieval e delimita o prazo como típico para um objeto elegível em uma restauração individual. O gabarito continua B. | S3 Glacier Flexible Retrieval, Expedited retrieval, Amazon S3 | [Opções de recuperação de objetos arquivados no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html), [Classes de armazenamento S3 Glacier](https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html) |
| 10 | `clf-c02-easy-06-v1/10` | AWS Database | 3 (3.4) | D | D | Delimita a flexibilidade aos atributos fora da chave primária, especifica o modo sob demanda e usa as grafias oficiais. O gabarito continua D. | Amazon DynamoDB, NoSQL, On-demand capacity | [Tabelas, itens e chaves primárias do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html), [Modos de capacidade do DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html) |
| 11 | `clf-c02-easy-06-v1/11` | AWS Storage | 3 (3.6) | C | C | Restringe a pergunta à operação PutObject e referencia a resposta oficial da API, já que outros fluxos de upload podem ter códigos diferentes. O gabarito continua C. | Amazon S3, PutObject, HTTP response | [Resposta da API PutObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html) |
| 12 | `clf-c02-easy-06-v1/12` | AWS Management & Governance | 3 (3.8) | A | A | Atualiza os nomes das opções e troca a expressão ambígua “CloudTrail Metrics” pelo Amazon EventBridge para comparar serviços reais. O gabarito continua A. | Amazon CloudWatch Logs, CloudWatch metrics, AWS CloudTrail | [O que é o Amazon CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html) |
| 13 | `clf-c02-easy-06-v1/13` | AWS Security, Identity, & Compliance | 2 (2.3) | B | B | Separa a identidade na conta das Regiões onde os recursos são executados e contempla ativação e restrições por política. O gabarito continua B. | AWS IAM, AWS Regions, AWS partitions | [Usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html), [Escopo regional e resiliência do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/disaster-recovery-resiliency.html), [Gerenciamento de Regiões da AWS](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-regions.html) |
| 14 | `clf-c02-easy-06-v1/14` | AWS Security, Identity, & Compliance | 2 (2.4) | C | C | Corrige o nome oficial AWS CloudHSM e distingue o hardware criptográfico de criptografia no S3, filtros web e emissão de certificados. O gabarito continua C. | AWS CloudHSM, Hardware security module, AWS KMS | [Guia do AWS CloudHSM](https://docs.aws.amazon.com/cloudhsm/latest/userguide/introduction.html) |
| 15 | `clf-c02-easy-06-v1/15` | AWS Cost Management | 1 (1.4) | B | B | Relaciona a redução potencial de CAPEX ao custo de aquisição de hardware e condiciona o OPEX ao consumo. O gabarito continua B. | Pay-as-you-go pricing, Capital expenditures, Variable expenses | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 16 | `clf-c02-easy-06-v1/16` | AWS Storage | 3 (3.6) | A | A | Usa o nome oficial S3 Lifecycle e substitui a opção genérica sobre compartilhamento por URLs pré-assinadas. O gabarito continua A. | Amazon S3 Lifecycle, Storage classes, Lifecycle transitions | [Gerenciamento do ciclo de vida no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) |
| 17 | `clf-c02-easy-06-v1/17` | AWS Cost Management | 4 (4.2) | B | B | Substitui o Simple Monthly Calculator pelo AWS Pricing Calculator e diferencia o histórico de gastos da estimativa e da consolidação de faturas. O gabarito continua B. | AWS Cost Explorer, AWS Pricing Calculator, Consolidated billing | [Guia do AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Filtros e agrupamentos no Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html) |
| 18 | `clf-c02-easy-06-v1/18` | AWS Database | 3 (3.4) | A | A | Enunciado, alternativas e gabarito preservados. | Amazon RDS para MySQL, Banco de dados gerenciado | [Amazon RDS para MySQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_MySQL.html), [Manutenção do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html) |
| 19 | `clf-c02-easy-06-v1/19` | AWS Cloud Architecture & Design | 3 (3.3) | A | A | Especifica a alteração na contagem de instâncias do grupo. | Amazon EC2 Auto Scaling, Escalabilidade horizontal, Escalabilidade vertical | [Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 20 | `clf-c02-easy-06-v1/20` | AWS Management & Governance | 2 (2.3) | B | B | Especifica as SCPs como limites de permissões em contas-membro e separa limite de concessão. | AWS Organizations, Políticas de controle de serviços, Limite de permissões | [Políticas de controle de serviços](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) |
| 21 | `clf-c02-easy-06-v1/21` | AWS Cost Management | 4 (4.1) | C | C | Explicita o modelo por consumo e possíveis cobranças residuais. | Pagamento conforme o uso, Instâncias sob demanda, Custos de capacidade ociosa | [Preços sob demanda do Amazon EC2](https://aws.amazon.com/ec2/pricing/on-demand/), [Parar e iniciar instâncias do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html) |
| 22 | `clf-c02-easy-06-v1/22` | AWS Database | 3 (3.4) | AE | AE | Especifica RDS padrão, diferencia escala, disponibilidade e réplicas de leitura e evita generalizar tarifas. | Amazon RDS, Classe de instância de banco de dados, Amazon RDS Multi-AZ, Réplicas de leitura | [Modificar uma instância de banco de dados](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.DBInstance.Modifying.html), [Implantações Multi-AZ do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html), [Réplicas de leitura do Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html) |
| 23 | `clf-c02-easy-06-v1/23` | AWS Security, Identity, & Compliance | 2 (2.3) | DE | DE | Substitui alternativas corretas redundantes por associação a grupos e participação em vários grupos. Diferencia tráfego da VPC de autorização no IAM. | Grupos de usuários do IAM, Políticas do IAM, AWS IAM Identity Center | [Grupos de usuários do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_groups.html), [Políticas e permissões do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html), [Práticas recomendadas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) |
| 24 | `clf-c02-easy-06-v1/24` | AWS Security, Identity, & Compliance | 2 (2.3) | BD | BD | Corrige a afirmação sobre certificado de servidor e distingue assinatura de API da obtenção de credenciais pelo IAM Roles Anywhere. | Chaves de acesso da AWS, Signature Version 4, IAM Roles Anywhere, Certificados X.509 | [Chaves de acesso do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html), [Assinatura de solicitações de API da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html), [Visão geral do IAM Roles Anywhere](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html), [Infraestrutura de chaves públicas no IAM Roles Anywhere](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/public-key-infrastructure.html), [Certificados de servidor no IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_server-certs.html) |
| 25 | `clf-c02-easy-06-v1/25` | AWS Machine Learning | 3 (3.7) | A | A | Reduz o enunciado e identifica o Amazon Lex V2 como a versão aplicável ao conceito. | Amazon Lex V2, Interfaces conversacionais | [O que é o Amazon Lex V2](https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html) |
| 26 | `clf-c02-easy-06-v1/26` | AWS Storage | 3 (3.6) | B | B | Distingue pastas, prefixos e buckets de diretório. | Amazon S3, Buckets de uso geral, Objetos do S3, Prefixos de chaves | [Buckets de uso geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingBucket.html), [Visão geral do Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) |
| 27 | `clf-c02-easy-06-v1/27` | AWS Compute | 3 (3.6) | D | D | Destaca armazenamento persistente em blocos e contempla as interfaces de arquivos sobre objetos do S3. | Volumes do Amazon EBS, Armazenamento em blocos, Armazenamento de objetos | [Volumes do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html) |
| 28 | `clf-c02-easy-06-v1/28` | AWS Support | 1 (1.3) | D | D | Usa os objetivos da fase sem antecipar seu nome no enunciado. | AWS Cloud Adoption Framework, Fases da adoção da nuvem, Align | [Jornada de transformação na nuvem](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/your-cloud-transformation-journey.html), [Perspectivas e capacidades fundamentais do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html) |
| 29 | `clf-c02-easy-06-v1/29` | AWS Support | 1 (1.3) | BD | BD | Delimita responsabilidades na perspectiva de plataforma e usa os cargos previstos no AWS CAF, preservando a participação de engenheiros. | AWS Cloud Adoption Framework, Perspectiva de plataforma, Arquitetura de nuvem | [Perspectivas e capacidades fundamentais do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/foundational-capabilities.html), [Perspectiva de plataforma do AWS CAF](https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/platform-perspective.html) |
| 30 | `clf-c02-easy-06-v1/30` | AWS Networking & Content Delivery | 3 (3.5) | D | D | Delimita terminação diretamente na VPC e diferencia o dispositivo do cliente do seu recurso lógico. | AWS Site-to-Site VPN, Gateway privado virtual, Gateway do cliente | [Componentes do AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html), [Visão geral do AWS Site-to-Site VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html) |
| 31 | `clf-c02-easy-06-v1/31` | AWS Security, Identity, & Compliance | 2 (2.4) | D | D | Explicita a proteção defensiva de solicitações HTTP nos recursos compatíveis. | AWS WAF, Proteção de aplicações web, Filtragem por IP | [Visão geral do AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html), [Correspondência de conjuntos de IP no AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-ipset-match.html) |
| 32 | `clf-c02-easy-06-v1/32` | AWS Cost Management | 4 (4.1) | B | B | Inclui diferentes comportamentos de interrupção Spot e evita prometer disponibilidade absoluta em outras opções. | Instâncias Spot, Interrupções de Spot, Opções de compra do Amazon EC2 | [Interrupções de instâncias Spot](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-interruptions.html) |
| 33 | `clf-c02-easy-06-v1/33` | AWS Cloud Architecture & Design | 1 (1.1) | C | C | Enunciado, alternativas e gabarito preservados. | Agilidade, Provisionamento sob demanda, Tempo de lançamento | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html) |
| 34 | `clf-c02-easy-06-v1/34` | AWS Networking & Content Delivery | 3 (3.5) | D | D | Usa o nome do serviço e descreve integridade dos destinos sem generalizar o comportamento em falhas. | Elastic Load Balancing, Destinos registrados, Verificações de integridade | [Visão geral do Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html), [Verificações de integridade em grupos de destino de ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) |
| 35 | `clf-c02-easy-06-v1/35` | AWS Security, Identity, & Compliance | 2 (2.3) | CD | CD | Delimitado o custo do próprio IAM e o login local do sistema operacional. Substituída a alternativa ambígua de conformidade PCI DSS por suporte à MFA, um recurso do IAM. | AWS IAM, Federação de identidades, Autenticação multifator | [Perguntas frequentes do AWS IAM](https://aws.amazon.com/iam/faqs/), [Introdução ao AWS IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html), [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 36 | `clf-c02-easy-06-v1/36` | AWS Compute | 3 (3.3) | A | A | Esclarecido que o script é um parâmetro de lançamento e sua execução inicial depende da imagem compatível. | Amazon EC2, Dados de usuário, Inicialização da instância | [Dados de usuário no Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html) |
| 37 | `clf-c02-easy-06-v1/37` | AWS Shared Responsibility Model | 2 (2.1) | B | B | Delimitadas as tarefas ao host físico, ao sistema convidado autogerenciado e à configuração de segurança da própria aplicação. | Responsabilidade compartilhada, Firmware do host, Sistema operacional convidado | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 38 | `clf-c02-easy-06-v1/38` | AWS Security, Identity, & Compliance | 2 (2.4) | C | C | Delimitada a descoberta ao conteúdo de objetos do S3 e aos identificadores de credenciais compatíveis. | Amazon Macie, Dados sensíveis, Amazon S3 | [Visão geral do Amazon Macie](https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html), [Identificadores de dados gerenciados no Macie](https://docs.aws.amazon.com/macie/latest/user/discovery-jobs-mdis-recommended.html) |
| 39 | `clf-c02-easy-06-v1/39` | AWS Networking & Content Delivery | 3 (3.5) | C | C | Especificada a conexão de rede entre VPCs com blocos CIDR sem sobreposição. Mantida a distinção entre roteamento e autorização da aplicação. | Emparelhamento de VPCs, Roteamento privado, Blocos CIDR | [Conexões de emparelhamento de VPCs](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html) |
| 40 | `clf-c02-easy-06-v1/40` | AWS Security, Identity, & Compliance | 2 (2.2) | C | C | Especificados os relatórios publicados pela AWS e diferenciado o portal do acordo BAA. | AWS Artifact, Relatórios de conformidade, Auditoria | [Visão geral do AWS Artifact](https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html) |
| 41 | `clf-c02-easy-06-v1/41` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Adicionados UDP e IP estático por Zona para distinguir o NLB do CLB, que também aceita TCP. Corrigido o nome do Route 53. | Network Load Balancer, Camada 4, TCP e UDP | [Network Load Balancers](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/network-load-balancers.html) |
| 42 | `clf-c02-easy-06-v1/42` | AWS Shared Responsibility Model | 2 (2.1) | A | A | Distinta a gestão de correções como controle compartilhado da tarefa específica de corrigir o sistema convidado de uma instância EC2 autogerenciada. | Controles compartilhados, Conscientização e treinamento, Gestão de correções | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 43 | `clf-c02-easy-06-v1/43` | AWS Analytics | 3 (3.7) | C | C | Atualizados os nomes de OpenSearch e Quick Sight. Delimitado o caso à busca textual apoiada por índices de logs. | Amazon OpenSearch Service, Indexação de logs, Busca de texto completo | [Visão geral do Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) |
| 44 | `clf-c02-easy-06-v1/44` | AWS Application Integration | 3 (3.8) | C | C | Delimitado o modelo de decisões e histórico do SWF. Questão mantida com indicação de conteúdo complementar, pois SWF consta fora do escopo oficial do CLF-C02. | Amazon SWF, Orquestração de tarefas, Histórico de eventos | [Visão geral do Amazon SWF](https://docs.aws.amazon.com/amazonswf/latest/developerguide/welcome.html), [Serviços fora do escopo do CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) |
| 45 | `clf-c02-easy-06-v1/45` | AWS Shared Responsibility Model | 2 (2.1) | BC | BC | Precisadas a camada física e a aplicação de correções no RDS padrão. A alternativa de criptografia reconhece a criptografia padrão do S3 e a escolha de configurações pelo cliente. | Responsabilidade compartilhada, Criptografia do Amazon S3, Configuração de rede | [Modelo de responsabilidade compartilhada da AWS](https://aws.amazon.com/compliance/shared-responsibility-model/), [Criptografia de dados no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html), [Segurança no Amazon VPC](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Security.html) |
| 46 | `clf-c02-easy-06-v1/46` | AWS Cloud Architecture & Design | 1 (1.2) | CD | CD | Revisada a explicação com os seis nomes oficiais dos pilares. | AWS Well-Architected Framework, Excelência operacional, Sustentabilidade | [Pilares do AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/) |
| 47 | `clf-c02-easy-06-v1/47` | AWS Storage | 3 (3.6) | C | C | Atualizado o nome do Quick Sight e esclarecido que o endpoint de site do S3 é HTTP e que o CloudFront pode oferecer HTTPS. | Amazon S3, Hospedagem estática, Amazon CloudFront | [Hospedagem de sites estáticos no Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html) |
| 48 | `clf-c02-easy-06-v1/48` | AWS Compute | 3 (3.3) | B | B | Substituído o motor gráfico por Amazon S3 e distinguido o serviço que emite o evento do serviço que executa a função. | AWS Lambda, Computação orientada a eventos, Notificações do S3 | [Visão geral do AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html), [Eventos do Amazon S3 com AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/with-s3.html) |
| 49 | `clf-c02-easy-06-v1/49` | AWS Application Integration | 3 (3.8) | D | D | Identificado o editor visual e preservado o papel do SWF como outro serviço de orquestração. | AWS Step Functions, Workflow Studio, Orquestração | [Workflow Studio no AWS Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/workflow-studio.html) |
| 50 | `clf-c02-easy-06-v1/50` | AWS Compute | 3 (3.3) | A | A | Delimitada a execução à capacidade sem servidor para ECS e EKS. Corrigidos os nomes de Redshift e de AMI. | AWS Fargate, Contêineres, Amazon ECS e Amazon EKS | [Computação sem servidor para contêineres com AWS Fargate](https://aws.amazon.com/fargate/) |
| 51 | `clf-c02-easy-06-v1/51` | AWS Compute | 3 (3.3) | AE | AE | Separados os exemplos de aumento automático e manual da frota. As alternativas verticais indicam mudança de tamanho sem generalizar sobre reinicialização. | Escalabilidade horizontal, Escalabilidade vertical, Amazon EC2 Auto Scaling | [Visão geral do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html) |
| 52 | `clf-c02-easy-06-v1/52` | AWS Storage | 3 (3.6) | C | C | Especifica o snapshot nativo de bloco e distingue o armazenamento gerenciado pela AWS de arquivos copiados para um bucket do cliente. | Backup pontual, Snapshot de volume | [Snapshots do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html) |
| 53 | `clf-c02-easy-06-v1/53` | AWS Shared Responsibility Model | 2 (2.1) | AB | AB | Especifica controles de dados e treinamento da equipe do cliente, separando-os da operação e da segurança física da AWS. | Segurança na nuvem, Treinamento da equipe, Proteção de dados | [Modelo de responsabilidade compartilhada](https://aws.amazon.com/compliance/shared-responsibility-model/) |
| 54 | `clf-c02-easy-06-v1/54` | AWS Analytics | 3 (3.7) | C | C | Atualiza a marca para AWS Quick Sight e descreve o compartilhamento com usuários autorizados. | Inteligência de negócios, Painéis interativos | [Análises e painéis no AWS Quick Sight](https://docs.aws.amazon.com/quick/latest/userguide/quick-bi.html), [Atualização da marca AWS Quick](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) |
| 55 | `clf-c02-easy-06-v1/55` | AWS Database | 3 (3.4) | BD | BD | Delimita a instância MySQL provisionada e reconhece o autoscaling de armazenamento disponível no RDS. Diferencia escala de frota e alterações da capacidade da instância. | Classe da instância, Capacidade de armazenamento | [Alterações de uma instância no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.DBInstance.Modifying.html), [Escalabilidade de armazenamento no Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIOPS.Autoscaling.html) |
| 56 | `clf-c02-easy-06-v1/56` | AWS Networking & Content Delivery | 3 (3.5) | A | A | Especifica um concentrador de VPC por Região e interligação entre eles. Reconhece que o Direct Connect gateway também pode dar acesso a VPCs em várias Regiões. | Roteamento centralizado, Peering entre Regiões | [Guia do AWS Transit Gateway](https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html), [Peering entre Transit Gateways](https://docs.aws.amazon.com/vpc/latest/tgw/tgw-peering.html) |
| 57 | `clf-c02-easy-06-v1/57` | AWS Cloud Benefits | 1 (1.1) | D | D | Explicita a direção da troca de despesas e distingue cobrança sob demanda de opções com compromisso. | Despesa de capital, Despesa variável | [Vantagens da computação em nuvem](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html), [Preços da AWS](https://aws.amazon.com/pricing/) |
| 58 | `clf-c02-easy-06-v1/58` | AWS Database | 3 (3.7) | B | B | Delimita o requisito ao data warehouse analítico e padroniza a grafia de Amazon Redshift. | Data warehouse, Consultas analíticas | [Guia do Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html) |
| 59 | `clf-c02-easy-06-v1/59` | AWS Security, Identity, & Compliance | 2 (2.4) | B | B | Identifica a associação às interfaces e a filtragem com estado, além de padronizar os nomes de ACL e VGW. | Firewall com estado, Interface de rede | [Grupos de segurança de uma VPC](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) |
| 60 | `clf-c02-easy-06-v1/60` | AWS Storage | 3 (3.6) | A | A | Especifica snapshots regionais padrão e distingue o armazenamento da AWS de um bucket acessível pelo cliente. | Snapshots regionais, Armazenamento gerenciado | [Snapshots do Amazon EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html) |
| 61 | `clf-c02-easy-06-v1/61` | AWS Compute | 3 (3.2) | D | D | Estabelece uma VPC e uma Região para distinguir o isolamento entre zonas do isolamento entre Regiões. | Zonas de Disponibilidade, Alta disponibilidade regional | [Regiões e Zonas de Disponibilidade da AWS](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/), [Resiliência do Amazon EC2 Auto Scaling](https://docs.aws.amazon.com/autoscaling/ec2/userguide/disaster-recovery-resiliency.html) |
| 62 | `clf-c02-easy-06-v1/62` | AWS Cloud Benefits | 1 (1.4) | CD | CD | Delimita a interrupção de cobranças a computação sob demanda. Recursos associados como volumes EBS podem manter cobranças. | Visibilidade de custos, Cobrança de computação sob demanda | [Guia do AWS Cost Explorer](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html), [Ciclo de vida e cobrança de instâncias do Amazon EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html) |
| 63 | `clf-c02-easy-06-v1/63` | AWS Security, Identity, & Compliance | 2 (2.3) | C | C | Delimita a uma conta independente e atualiza a recomendação para evitar e excluir chaves de acesso do usuário raiz. | Proteção do usuário raiz, MFA, Chaves de acesso | [Usuário raiz da conta AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html), [Práticas para proteger o usuário raiz da AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html) |
| 64 | `clf-c02-easy-06-v1/64` | AWS Support | 4 (4.3) | D | D | Usa o catálogo comercial atual e delimita o atendimento de conta e faturamento para distingui-lo do suporte técnico pago. | Atendimento de conta e faturamento, Planos de suporte | [Planos do AWS Support](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html), [Comparação dos planos do AWS Support](https://aws.amazon.com/premiumsupport/plans/) |
| 65 | `clf-c02-easy-06-v1/65` | AWS Compute | 2 (2.2) | C | C | Usa o nome oficial AWS Resource Groups e distingue agrupamento operacional de categorização de custos, unidades e políticas de tags. | Tags de recursos, Grupos nomeados | [Grupos de recursos baseados em tags](https://docs.aws.amazon.com/ARG/latest/userguide/gettingstarted-query.html), [Guia do AWS Resource Groups](https://docs.aws.amazon.com/ARG/latest/userguide/) |

## Alterações na versão inglesa

Cada alteração de enunciado ou alternativa tem o texto recebido, a versão revisada e a justificativa na matriz.

### Questão 1

**Enunciado recebido**

Which AWS security tool uses an agent installed in EC2 instances and assesses applications for vulnerabilities and deviations from best practices?

**Enunciado revisado**

Which AWS service checks supported Amazon EC2 instances for software vulnerabilities and can use the AWS Systems Manager Agent in agent-based scanning mode?

**Alternativa A recebida**

AWS Inspector

**Alternativa A revisada**

Amazon Inspector

**Alternativa B recebida**

AWS TCO Calculator

**Alternativa B revisada**

Migration Evaluator

**Alternativa C recebida**

AWS Personal Health Dashboard

**Alternativa C revisada**

AWS Health Dashboard

### Questão 2

**Enunciado recebido**

Your organization has offices around the world and some employees travel between offices. How should their accounts be setup?

**Enunciado revisado**

Employees with existing IAM users travel between offices and need to work with resources in several AWS Regions within the same AWS account and partition. Where should their IAM identities be maintained?

**Alternativa A recebida**

Create a separate account in IAM within each region in which they will travel

**Alternativa A revisada**

Create a separate IAM user in each Region the employees visit.

**Alternativa B recebida**

Set the user account as a “global” account when created

**Alternativa B revisada**

Set each IAM user to global when it is created.

**Alternativa C recebida**

IAM is a global service, just create the users in one place

**Alternativa C revisada**

Maintain each existing IAM user once in its AWS account.

**Alternativa D recebida**

Enable MFA for the accounts

**Alternativa D revisada**

Create each IAM user anew after they enable MFA in another Region.

### Questão 3

**Enunciado recebido**

Under the AWS Shared Responsibility Model, who is responsible for what? (Select TWO.)

**Enunciado revisado**

A company operates self-managed Amazon EC2 instances in its own Amazon VPC. Which TWO statements correctly assign responsibilities under the AWS Shared Responsibility Model?

**Alternativa A recebida**

Customers are responsible for compute infrastructure

**Alternativa A revisada**

The customer operates the physical hosts that run Amazon EC2.

**Alternativa B recebida**

Customers are responsible for networking traffic protection

**Alternativa B revisada**

The customer selects the security group rules for its instances.

**Alternativa C recebida**

Customers are responsible for edge locations

**Alternativa C revisada**

The customer operates the AWS edge locations.

**Alternativa D recebida**

AWS are responsible for networking infrastructure

**Alternativa D revisada**

AWS maintains the physical networking infrastructure.

**Alternativa E recebida**

AWS are responsible for network and firewall configuration

**Alternativa E revisada**

AWS selects which inbound ports to allow in the security groups for the customer’s instances.

### Questão 4

**Enunciado recebido**

The AWS Cost Management tools give users the ability to do which of the following? (Select TWO.)

**Enunciado revisado**

A company wants to analyze historical AWS costs and be notified when spending approaches its budget. Which TWO capabilities do AWS Cost Management tools offer?

**Alternativa A recebida**

Move data stored in Amazon S3 to a more cost-effective storage class

**Alternativa A revisada**

Apply transitions between S3 storage classes automatically as a result of a cost report.

**Alternativa B recebida**

Switch automatically to Reserved Instances or Spot Instances, whichever is most cost-effective

**Alternativa B revisada**

Switch every workload automatically to Reserved Instances or Spot Instances based on cost.

**Alternativa C recebida**

Terminate any AWS resource automatically if budget thresholds are exceeded

**Alternativa C revisada**

Terminate any AWS resource automatically if budget thresholds are exceeded.

**Alternativa D recebida**

Break down AWS costs by day, service, and linked AWS account

**Alternativa D revisada**

Break down AWS costs by day, service, and linked AWS account.

**Alternativa E recebida**

Create budgets and receive notiﬁcations if current or forecasted usage exceeds the budgets

**Alternativa E revisada**

Create cost budgets and receive alerts for actual or forecasted spending above a threshold.

### Questão 5

**Enunciado recebido**

What do you need to log into the AWS console?

**Enunciado revisado**

A person signs in directly to the AWS Management Console using an existing password-enabled IAM user. After identifying the account, which primary credentials do they enter before any required MFA step?

**Alternativa A recebida**

Access key and secret ID

**Alternativa A revisada**

Access key ID and secret access key

**Alternativa C recebida**

Key pair

**Alternativa C revisada**

Amazon EC2 key pair

**Alternativa D recebida**

Certificate

**Alternativa D revisada**

TLS certificate for a web server

### Questão 6

**Enunciado recebido**

According to the AWS Well-Architected Framework, what change management steps should be taken to achieve reliability in the AWS Cloud? (Select TWO.)

**Enunciado revisado**

A team investigates changes that may have affected reliability. Which TWO actions provide a configuration inventory and a record of the API calls that changed resources?

**Alternativa A recebida**

Use AWS Conﬁg to generate an inventory of AWS resources

**Alternativa A revisada**

Use AWS Config to generate an inventory of AWS resources.

**Alternativa B recebida**

Use AWS CloudTrail to record AWS API calls into an auditable log ﬁle

**Alternativa B revisada**

Use AWS CloudTrail to record AWS API activity for auditing.

**Alternativa C recebida**

Use Amazon GuardDuty to record API activity to an S3 bucket

**Alternativa C revisada**

Use Amazon GuardDuty to produce the original API audit log in Amazon S3.

**Alternativa D recebida**

Use AWS Certiﬁcate Manager to create a catalog of approved services

**Alternativa D revisada**

Use AWS Certificate Manager to create a catalog of approved services.

**Alternativa E recebida**

Use service limits to prevent users from creating or making changes to AWS resources

**Alternativa E revisada**

Use service quotas as the audit trail for resource changes.

### Questão 7

**Enunciado recebido**

Which AWS Cloud design principles can help increase reliability? (Select TWO.)

**Enunciado revisado**

Which TWO design principles in the AWS Well-Architected Reliability pillar help a team prepare for disruptions and respond to failures?

**Alternativa C recebida**

Measuring overall efﬁciency

**Alternativa C revisada**

Measuring overall efficiency

**Alternativa D recebida**

Using monolithic architecture

**Alternativa D revisada**

Relying on a single instance to serve the entire workload

### Questão 8

**Enunciado recebido**

A company is using the AWS CLI and programmatic access of AWS resources from its on-premises network. What is a mandatory requirement in this scenario?

**Enunciado revisado**

An on-premises application uses the AWS CLI to call an AWS management API that requires Signature Version 4. Which credentials does the signing process use?

**Alternativa A recebida**

Using an Amazon EC2 key pair

**Alternativa A revisada**

An Amazon EC2 key pair

**Alternativa B recebida**

Using an AWS Direct Connect connection

**Alternativa B revisada**

An AWS Direct Connect connection

**Alternativa C recebida**

Using an AWS access key and a secret key

**Alternativa C revisada**

An access key ID and secret access key, plus the session token for temporary credentials

**Alternativa D recebida**

Using Amazon API Gateway

**Alternativa D revisada**

An Amazon API Gateway API

### Questão 9

**Enunciado recebido**

Which AWS Glacier data access option retrieves data from an archive in 1-5 minutes?

**Enunciado revisado**

A single eligible object is archived in S3 Glacier Flexible Retrieval. Which retrieval tier typically makes it available in 1–5 minutes?

### Questão 10

**Enunciado recebido**

Which AWS database service is schema-less and can be scaled dynamically without incurring downtime?

**Enunciado revisado**

Which managed AWS database supports items with different non-key attributes in the same table and offers on-demand capacity that adjusts to traffic?

**Alternativa B recebida**

Amazon RedShift

**Alternativa B revisada**

Amazon Redshift

### Questão 11

**Enunciado recebido**

Which HTTP code indicates a successful upload of an object to Amazon S3?

**Enunciado revisado**

Which HTTP status code does the Amazon S3 PutObject API document for a successful request?

### Questão 12

**Enunciado recebido**

Which service allows you to monitor and troubleshoot systems using system and application log files generated by those systems?

**Enunciado revisado**

Which AWS feature collects and retains system and application log files so that operators can search them while troubleshooting?

**Alternativa A recebida**

CloudWatch Logs

**Alternativa A revisada**

Amazon CloudWatch Logs

**Alternativa B recebida**

CloudWatch Metrics

**Alternativa B revisada**

Amazon CloudWatch metrics

**Alternativa C recebida**

CloudTrail Metrics

**Alternativa C revisada**

Amazon EventBridge

**Alternativa D recebida**

CloudTrail Logs

**Alternativa D revisada**

AWS CloudTrail Event history

### Questão 13

**Enunciado recebido**

Where do Amazon Identity and Access Management (IAM) accounts need to be created for a global organization?

**Enunciado revisado**

An organization with existing IAM users in a single commercial AWS account will deploy resources in an additional commercial AWS Region. How should it handle IAM user creation for the new Region?

**Alternativa A recebida**

Create them globally, and then replicate them regionally

**Alternativa A revisada**

Create users globally and manually replicate them to the new Region

**Alternativa B recebida**

Just create them once, as IAM is a global service

**Alternativa B revisada**

Keep the existing IAM users and review their permissions for the new resources

**Alternativa C recebida**

In each region where the users are located

**Alternativa C revisada**

Create a regional IAM user for each Region that hosts resources

**Alternativa D recebida**

In each geographical area where the users are located

**Alternativa D revisada**

Create a new IAM user for each geographic area where staff work

### Questão 14

**Enunciado recebido**

Your manager has asked you to explain some of the security features available in the AWS cloud. How can you describe the function of Amazon CloudHSM?

**Enunciado revisado**

Which capability does AWS CloudHSM provide?

**Alternativa A recebida**

It provides server-side encryption for S3 objects

**Alternativa A revisada**

Automatically apply server-side encryption to all new Amazon S3 objects

**Alternativa B recebida**

It is a firewall for use with web applications

**Alternativa B revisada**

Filter HTTP requests to web applications

**Alternativa C recebida**

It can be used to generate, use and manage encryption keys in the cloud

**Alternativa C revisada**

Generate, protect, and use cryptographic keys in dedicated hardware security modules

**Alternativa D recebida**

It is a Public Key Infrastructure (PKI)

**Alternativa D revisada**

Operate as a managed private certificate authority

### Questão 15

**Enunciado recebido**

Which of the following statements about AWS’s pay-as-you-go pricing model is correct?

**Enunciado revisado**

A company replaces servers it would otherwise purchase with AWS resources billed as it uses them. What financial effect can this have?

**Alternativa A recebida**

It reduces operational expenditures

**Alternativa A revisada**

It always reduces operating expense

**Alternativa B recebida**

It results in reduced capital expenditures

**Alternativa B revisada**

It can reduce up-front capital spending on hardware

**Alternativa C recebida**

It is relevant only for Amazon EC2, Amazon S3, and Amazon DynamoDB

**Alternativa C revisada**

It applies only to Amazon EC2, Amazon S3, and Amazon DynamoDB

**Alternativa D recebida**

It requires payment up front for AWS services

**Alternativa D revisada**

It requires paying up front for AWS consumption

### Questão 16

**Enunciado recebido**

Which feature of Amazon S3 enables you to create rules to control the transfer of objects between different storage classes?

**Enunciado revisado**

Which Amazon S3 feature lets a company define rules to automatically transition eligible objects between storage classes as they age?

**Alternativa A recebida**

Lifecycle management

**Alternativa A revisada**

S3 Lifecycle rules

**Alternativa B recebida**

Versioning

**Alternativa B revisada**

S3 Versioning

**Alternativa C recebida**

Bucket policies

**Alternativa C revisada**

S3 bucket policies

**Alternativa D recebida**

Object sharing

**Alternativa D revisada**

S3 presigned URLs

### Questão 17

**Enunciado recebido**

Your company has recently migrated to AWS. How can your CTO monitor the organization’s costs?

**Enunciado revisado**

After migrating to AWS, a CTO wants to analyze actual spending trends over time and group those costs by AWS service or linked account. Which tool should the CTO use?

**Alternativa C recebida**

AWS Simple Monthly calculator

**Alternativa C revisada**

AWS Pricing Calculator

**Alternativa D recebida**

AWS Consolidated Billing

**Alternativa D revisada**

Consolidated billing in AWS Organizations

### Questão 19

**Enunciado recebido**

Which type of scaling does Amazon EC2 Auto Scaling provide?

**Enunciado revisado**

Which type of scaling does Amazon EC2 Auto Scaling provide when it changes the number of instances in a group?

### Questão 20

**Enunciado recebido**

Which AWS service or feature helps restrict the AWS service, resources, and individual API actions the users and roles in each member account can access?

**Enunciado revisado**

Which AWS service uses service control policies (SCPs) to set the maximum available permissions for IAM users and roles in member accounts?

### Questão 21

**Enunciado recebido**

In which ways does AWS’ pricing model benefit organizations?

**Enunciado revisado**

How can AWS pay-as-you-go pricing reduce infrastructure costs?

**Alternativa A recebida**

Focus spend on capital expenditure, rather than operational expenditure

**Alternativa A revisada**

Focus spending on capital expenditure instead of operating expenditure.

**Alternativa B recebida**

Reduces the people cost of application development

**Alternativa B revisada**

Reduce the people cost of application development

**Alternativa D recebida**

Eliminates licensing costs

**Alternativa D revisada**

Eliminate licensing costs

### Questão 22

**Enunciado recebido**

What are the advantages of running a database service such as Amazon RDS in the cloud versus deploying on-premise? (Select TWO.)

**Enunciado revisado**

Which are advantages of running a standard Amazon RDS database compared with maintaining a database on premises? (Select TWO.)

**Alternativa A recebida**

Scalability is improved as it is quicker to implement and there is an abundance of capacity

**Alternativa A revisada**

Compute capacity can be increased by changing the DB instance class.

**Alternativa B recebida**

There are no costs for replicating data between DBs in different data centers or regions

**Alternativa B revisada**

Replication between Availability Zones or Regions never incurs data transfer charges.

**Alternativa E recebida**

High availability is easier to implement due to built-in functionality for deploying read replicas and multi-AZ

**Alternativa E revisada**

A supported Multi-AZ deployment provides built-in high availability and failover.

### Questão 23

**Enunciado recebido**

Your manager has asked you to explain the benefits of using IAM groups. Which of the below statements are valid benefits? (Select TWO.)

**Enunciado revisado**

Which two statements correctly describe how AWS IAM user groups help manage permissions? (Select TWO.)

**Alternativa A recebida**

Provide the ability to create custom permission policies

**Alternativa A revisada**

You must use a group to create a custom IAM permissions policy.

**Alternativa B recebida**

You can restrict access to the subnets in your VPC

**Alternativa B revisada**

IAM user groups filter inbound and outbound network traffic in VPC subnets.

**Alternativa C recebida**

Provide the ability to nest groups to create an organizational hierarchy

**Alternativa C revisada**

You can nest groups to create an organizational hierarchy.

**Alternativa D recebida**

Groups let you specify permissions for multiple users, which can make it easier to manage the permissions for those users

**Alternativa D revisada**

Adding a user to a group gives the user the permissions assigned to that group, subject to applicable policy evaluation.

**Alternativa E recebida**

Enables you to attach IAM permission policies to more than one user at a time

**Alternativa E revisada**

A user can belong to multiple groups to receive the permissions applicable to each membership.

### Questão 24

**Enunciado recebido**

Which of the authentication options below can be used to authenticate using AWS APIs? (Select TWO.)

**Enunciado revisado**

A workload outside AWS needs to sign an AWS API request or authenticate to obtain temporary AWS credentials. Which credential types support these respective stages? (Select TWO.)

**Alternativa C recebida**

Key pairs

**Alternativa C revisada**

Amazon EC2 key pairs

**Alternativa D recebida**

Server certificates

**Alternativa D revisada**

An X.509 client certificate trusted by IAM Roles Anywhere

### Questão 25

**Enunciado recebido**

A company is looking to develop a conversational chatbot that can interact dynamically with its customers through a natural language interface. Which AWS service should be utilized to facilitate this?

**Enunciado revisado**

Which AWS service helps build a conversational chatbot that interacts with customers using voice or text?

### Questão 26

**Enunciado recebido**

What is the name for the top-level container used to hold objects within Amazon S3?

**Enunciado revisado**

What is the top-level container for objects in Amazon S3?

### Questão 27

**Enunciado recebido**

Which AWS technology can be referred to as a “virtual hard disk in the cloud”?

**Enunciado revisado**

Which AWS storage resource acts as a persistent virtual disk that you can attach to an Amazon EC2 instance?

### Questão 28

**Enunciado recebido**

In the AWS Cloud Adoption Framework, which phase focuses on identifying capability gaps and helping your organization align its readiness for cloud adoption?

**Enunciado revisado**

In the AWS Cloud Adoption Framework, which phase focuses on identifying capability gaps and assessing organizational readiness for cloud adoption?

### Questão 29

**Enunciado recebido**

When an organization leverages the AWS Cloud Adoption Framework for migrating to the cloud, which two of the following would most likely be the primary stakeholders involved in the process? (Select TWO.)

**Enunciado revisado**

Under the AWS Cloud Adoption Framework Platform perspective, which two roles best fit setting executive technology direction and designing the target cloud architecture for a migration? (Select TWO.)

**Alternativa B recebida**

Chief Information Officers (CIOs)

**Alternativa B revisada**

Chief Technology Officers (CTOs)

### Questão 30

**Enunciado recebido**

You need to connect your company’s on-premise network into AWS and would like to establish an AWS managed VPN service. Which of the following configuration items needs to be setup on the Amazon VPC side of the connection?

**Enunciado revisado**

Your company uses AWS Site-to-Site VPN to connect its on-premises network to one VPC. Which AWS-side VPN component attaches directly to that VPC and terminates the VPN connection?

### Questão 31

**Enunciado recebido**

A web application running on AWS has been received malicious requests from the same set of IP addresses. Which AWS service can help secure the application and block the malicious trafﬁc?

**Enunciado revisado**

An AWS-hosted web application receives unwanted HTTP requests from a known set of IP addresses. Which service can block matching requests before they reach a protected application resource?

### Questão 32

**Enunciado recebido**

Which pricing model will interrupt a running Amazon EC2 instance if capacity becomes temporarily unavailable?

**Enunciado revisado**

Which Amazon EC2 purchasing option can result in AWS interrupting a running instance to reclaim capacity?

### Questão 34

**Enunciado recebido**

You are evaluating AWS services that can assist with creating scalable application environments. Which of the statements below best describes the Elastic Load Balancer service?

**Enunciado revisado**

Which statement best describes how Elastic Load Balancing (ELB) supports scalable applications?

### Questão 35

**Enunciado recebido**

Which of the following are NOT features of AWS IAM? (Select TWO.)

**Enunciado revisado**

Which of the following are NOT features of AWS IAM itself? (Select TWO.)

**Alternativa D recebida**

Logon using local user accounts

**Alternativa D revisada**

Logon using local operating system user accounts

**Alternativa E recebida**

PCI DSS compliance

**Alternativa E revisada**

Support for multi-factor authentication (MFA)

### Questão 36

**Enunciado recebido**

How can a systems administrator specify a script to be run on an EC2 instance during launch?

**Enunciado revisado**

Which Amazon EC2 feature lets an administrator supply a bootstrap script as part of launching a new instance?

### Questão 37

**Enunciado recebido**

Based on the shared responsibility model, which of the following security and compliance tasks is AWS responsible for?

**Enunciado revisado**

A customer runs an application on a self-managed Amazon EC2 instance. Under the AWS Shared Responsibility Model, which task does AWS perform?

**Alternativa C recebida**

Updating operating systems

**Alternativa C revisada**

Updating the EC2 guest operating system

**Alternativa D recebida**

Encrypting data in transit

**Alternativa D revisada**

Configuring encryption in transit for the customer application

### Questão 38

**Enunciado recebido**

Which AWS service provides the ability to detect inadvertent data leaks of personally identiﬁable information (PII) and user credential data?

**Enunciado revisado**

Which AWS service discovers sensitive content such as personally identifiable information (PII) and supported types of credentials in Amazon S3 objects?

### Questão 39

**Enunciado recebido**

How can a company facilitate the sharing of data over private connections between two accounts they own within a region?

**Enunciado revisado**

A company owns two VPCs with non-overlapping CIDR ranges in separate AWS accounts in the same Region. Which option provides a direct private network path between those VPCs?

**Alternativa A recebida**

Create an internal ELB

**Alternativa A revisada**

Create an internal load balancer

### Questão 40

**Enunciado recebido**

Which resource should you use to access AWS security and compliance reports?

**Enunciado revisado**

Which AWS service provides on-demand access to security and compliance reports published by AWS?

### Questão 41

**Enunciado recebido**

Which type of Elastic Load Balancer operates at the TCP connection level?

**Enunciado revisado**

Which load balancer operates at the transport layer, supports TCP and UDP listeners for compatible workloads, and provides a static IP address in each enabled Availability Zone?

**Alternativa C recebida**

Amazon Route 53 Load Balancer

**Alternativa C revisada**

Amazon Route 53

### Questão 42

**Enunciado recebido**

According to the AWS Shared Responsibility Model, which of the following is a shared control?

**Enunciado revisado**

Which of the following is a shared control that AWS and the customer each implement in their own environment?

**Alternativa B recebida**

Protection of infrastructure

**Alternativa B revisada**

Physical protection of AWS infrastructure

**Alternativa D recebida**

Operating system patching

**Alternativa D revisada**

Patching the guest OS on a self-managed EC2 instance

### Questão 43

**Enunciado recebido**

Which AWS service is designed to be used for operational analytics?

**Enunciado revisado**

An operations team needs to index application logs and run full-text searches on them in near real time. Which AWS managed service is designed for this use case?

**Alternativa B recebida**

Amazon QuickSight

**Alternativa B revisada**

AWS Quick Sight

**Alternativa C recebida**

Amazon Elasticsearch Service

**Alternativa C revisada**

Amazon OpenSearch Service

### Questão 44

**Enunciado recebido**

A Cloud Practitioner is creating the business process workflows associated with an order fulfilment system. Which AWS service can assist with coordinating tasks across distributed application components?

**Enunciado revisado**

An order fulfillment workflow uses activity workers to perform tasks and a decider to schedule the next task from workflow event history. Which AWS service implements this model?

### Questão 45

**Enunciado recebido**

Under the AWS shared responsibility model, which of the following are customer responsibilities? (Select TWO.)

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which tasks belong to a customer using general-purpose Amazon S3 buckets, an Amazon VPC, and standard Amazon RDS? (Select TWO.)

**Alternativa A recebida**

Compute capacity availability

**Alternativa A revisada**

Maintaining the physical compute fleet that runs AWS services

**Alternativa B recebida**

Setting up server-side encryption on an Amazon S3 bucket

**Alternativa B revisada**

Choosing server-side encryption settings for an Amazon S3 bucket

**Alternativa C recebida**

Network and ﬁrewall conﬁgurations

**Alternativa C revisada**

Configuring the customer’s network and firewall rules

**Alternativa D recebida**

Physical security of data center facilities

**Alternativa D revisada**

Physically securing AWS data center facilities

**Alternativa E recebida**

Amazon RDS instance patching

**Alternativa E revisada**

Applying operating system patches to a standard Amazon RDS DB instance

### Questão 47

**Alternativa D recebida**

Amazon QuickSight

**Alternativa D revisada**

AWS Quick Sight

### Questão 48

**Enunciado recebido**

Which AWS service is suitable for an event-driven workload?

**Enunciado revisado**

A company wants to run a function each time an object is uploaded to Amazon S3 without provisioning compute instances. Which service runs the function?

**Alternativa A recebida**

Amazon Open 3D Engine

**Alternativa A revisada**

Amazon S3

### Questão 49

**Enunciado recebido**

Which AWS service makes it easy to coordinate the components of distributed applications as a series of steps in a visual workflow?

**Enunciado revisado**

Which AWS service provides the Workflow Studio visual editor to coordinate distributed application tasks as a series of steps?

### Questão 50

**Enunciado recebido**

Which AWS service can be used to run Docker containers?

**Enunciado revisado**

Which AWS compute option runs containers with Amazon ECS or Amazon EKS without requiring the customer to provision or manage the underlying servers?

**Alternativa B recebida**

Amazon RedShift

**Alternativa B revisada**

Amazon Redshift

**Alternativa D recebida**

Amazon AMI

**Alternativa D revisada**

Amazon Machine Image (AMI)

### Questão 51

**Alternativa A recebida**

Automatic scaling using services such as AWS Auto Scaling

**Alternativa A revisada**

Use Amazon EC2 Auto Scaling to add instances when a metric reaches the target

**Alternativa B recebida**

Requires a restart to scale up or down

**Alternativa B revisada**

Restart an existing instance after changing its size

**Alternativa C recebida**

Scalability is limited by maximum instance size

**Alternativa C revisada**

Increase capacity only up to the largest available instance size

**Alternativa D recebida**

Add more CPU/RAM to existing instances as demand increases

**Alternativa D revisada**

Add more CPU and memory to existing instances as demand increases

**Alternativa E recebida**

Add more instances as demand increases

**Alternativa E revisada**

Manually add another instance to the fleet as demand increases

### Questão 52

**Enunciado recebido**

What is the easiest way to store a backup of an EBS volume on Amazon S3?

**Enunciado revisado**

Which native Amazon EBS operation creates a point-in-time backup of an entire volume that you can use to restore another EBS volume?

**Alternativa A recebida**

Use S3 lifecycle actions to backup the volume

**Alternativa A revisada**

Use S3 lifecycle actions to back up the volume.

**Alternativa B recebida**

Write a custom script to copy the data into a bucket

**Alternativa B revisada**

Write a custom script to copy files into a bucket.

**Alternativa C recebida**

Create a snapshot of the volume

**Alternativa C revisada**

Create a snapshot of the volume.

**Alternativa D recebida**

Use Amazon Kinesis to process the data and store the results in S3

**Alternativa D revisada**

Use Amazon Kinesis to process the data and store the results in S3.

### Questão 53

**Enunciado recebido**

Under the shared responsibility model, which of the following tasks are the responsibility of the AWS customer? (Select TWO.)

**Enunciado revisado**

Under the AWS Shared Responsibility Model, which tasks are the responsibility of the AWS customer? (Select TWO.)

**Alternativa A recebida**

Ensuring that application data is encrypted at rest

**Alternativa A revisada**

Selecting and verifying at-rest encryption controls for application data

**Alternativa B recebida**

Ensuring that users have received security training in the use of AWS services

**Alternativa B revisada**

Training the customer's users to use AWS services securely

**Alternativa C recebida**

Ensuring that hardware is disposed of properly

**Alternativa C revisada**

Disposing of AWS-owned physical server hardware securely

**Alternativa D recebida**

Ensuring that AWS NTP servers are set to the correct time

**Alternativa D revisada**

Maintaining the servers behind the Amazon Time Sync Service

**Alternativa E recebida**

Ensuring that access to data centers is restricted

**Alternativa E revisada**

Restricting physical access to AWS data centers

### Questão 54

**Enunciado recebido**

An organization is seeking a fully managed service to create and publish interactive dashboards that can be accessed from any device. Which AWS service would be the most appropriate choice for this requirement?

**Enunciado revisado**

An organization needs a managed business intelligence service to create and publish interactive dashboards to authorized viewers. Which AWS service meets this requirement?

**Alternativa C recebida**

Amazon QuickSight

**Alternativa C revisada**

AWS Quick Sight

### Questão 55

**Enunciado recebido**

What methods are available for scaling an Amazon RDS database? (Select TWO.)

**Enunciado revisado**

A team manages a provisioned Amazon RDS for MySQL instance. Which two changes can it make to increase the compute or storage capacity of the existing instance? (Select TWO.)

**Alternativa A recebida**

You can scale up automatically using AWS Auto Scaling

**Alternativa A revisada**

Use an EC2 Auto Scaling policy to automatically resize the RDS instance class.

**Alternativa B recebida**

You can scale up by moving to a larger instance size

**Alternativa B revisada**

Modify the database to use a larger supported instance class.

**Alternativa C recebida**

You can scale out automatically with EC2 Auto Scaling

**Alternativa C revisada**

Use EC2 Auto Scaling to add more RDS instances to the group.

**Alternativa D recebida**

You can scale up by increasing storage capacity

**Alternativa D revisada**

Increase allocated storage within supported limits.

**Alternativa E recebida**

You can scale out by implementing Elastic Load Balancing

**Alternativa E revisada**

Deploy an Elastic Load Balancing load balancer to enlarge the database storage.

### Questão 56

**Enunciado recebido**

What is the most efficient way to establish network connectivity from on-premises to multiple VPCs in different AWS Regions?

**Enunciado revisado**

A company has on-premises connectivity to AWS. It wants each Region to have a central routing hub for its VPCs, with those hubs connected privately across Regions. Which option meets these requirements?

**Alternativa A recebida**

Use an AWS Transit Gateway

**Alternativa A revisada**

Use an AWS Transit Gateway in each Region and peer the gateways.

**Alternativa B recebida**

Use AWS Client VPN

**Alternativa B revisada**

Use AWS Client VPN.

**Alternativa C recebida**

Use AWS VPN

**Alternativa C revisada**

Use AWS Site-to-Site VPN alone.

**Alternativa D recebida**

Use AWS Direct Connect

**Alternativa D revisada**

Use AWS Direct Connect alone.

### Questão 57

**Enunciado recebido**

Which of the statements below does NOT characterize cloud computing?

**Enunciado revisado**

Which statement reverses the usual direction of the trade-off between capital and variable expenses when adopting cloud computing?

**Alternativa A recebida**

With cloud computing you get to benefit from massive economies of scale

**Alternativa A revisada**

With cloud computing you get to benefit from massive economies of scale.

**Alternativa B recebida**

Cloud computing is the on-demand delivery of compute power

**Alternativa B revisada**

Cloud computing is the on-demand delivery of compute power.

**Alternativa C recebida**

With cloud computing you can increase your speed and agility

**Alternativa C revisada**

With cloud computing you can increase your speed and agility.

**Alternativa D recebida**

Cloud computing allows you to swap variable expense for capital expense

**Alternativa D revisada**

Cloud computing allows you to swap variable expense for capital expense.

### Questão 58

**Enunciado recebido**

Which type of AWS database is ideally suited to analytics using SQL queries?

**Enunciado revisado**

Which AWS service is a purpose-built data warehouse for running analytical SQL queries over large datasets?

**Alternativa B recebida**

Amazon RedShift

**Alternativa B revisada**

Amazon Redshift

### Questão 59

**Enunciado recebido**

Which of the following acts as a virtual ﬁrewall at the Amazon EC2 instance level to control traffic for one or more instances?

**Enunciado revisado**

Which VPC feature is a stateful virtual firewall associated with an Amazon EC2 network interface that controls incoming and outgoing traffic?

**Alternativa A recebida**

Network Access Control Lists (ACL)

**Alternativa A revisada**

Network access control lists (network ACLs)

**Alternativa C recebida**

Virtual private gateways (VPG)

**Alternativa C revisada**

Virtual private gateways (VGWs)

### Questão 60

**Enunciado recebido**

Where are Amazon EBS snapshots stored?

**Enunciado revisado**

Which AWS storage service backs the standard regional Amazon EBS snapshots that customers manage through EBS?

**Alternativa A recebida**

On Amazon S3

**Alternativa A revisada**

AWS-managed storage in Amazon S3

**Alternativa B recebida**

On an Amazon EBS instance store

**Alternativa B revisada**

On an Amazon EC2 instance store

**Alternativa C recebida**

Within the EBS block store

**Alternativa C revisada**

Only on the original EBS volume

**Alternativa D recebida**

On an Amazon EFS filesystem

**Alternativa D revisada**

On an Amazon EFS file system

### Questão 61

**Enunciado recebido**

How can you deploy your EC2 instances so that if a single data center fails you still have instances available?

**Enunciado revisado**

A company wants Amazon EC2 instances to remain available if a data center fails. It must keep its deployment in one VPC and one AWS Region. How should it place the instances?

**Alternativa A recebida**

Across regions

**Alternativa A revisada**

Across Regions

**Alternativa C recebida**

Across subnets

**Alternativa C revisada**

Across multiple subnets within the same Availability Zone

### Questão 62

**Enunciado recebido**

What advantages does the AWS cloud provide in relation to cost? (Select TWO.)

**Enunciado revisado**

Which two AWS cost advantages help a team attribute its spending and reduce charges for idle compute? (Select TWO.)

**Alternativa A recebida**

Itemized power costs

**Alternativa A revisada**

Separate itemized electricity charges for each EC2 host

**Alternativa B recebida**

One-off payments for on-demand resources

**Alternativa B revisada**

Mandatory upfront purchase for each On-Demand resource

**Alternativa C recebida**

Fine-grained billing

**Alternativa C revisada**

Fine-grained billing and usage breakdowns

**Alternativa D recebida**

Ability to turn off resources and not pay for them

**Alternativa D revisada**

Stop paying for the compute usage of an eligible On-Demand EC2 instance while it is stopped

**Alternativa E recebida**

Enterprise licensing discounts

**Alternativa E revisada**

Automatic enterprise licensing discounts on every AWS service

### Questão 63

**Enunciado recebido**

Which of the following is NOT a best practice for protecting the root user of an AWS account?

**Enunciado revisado**

A company has a standalone AWS account. Which proposed action is not an AWS-recommended way to protect the account's root user?

**Alternativa A recebida**

Enable MFA

**Alternativa A revisada**

Enable multi-factor authentication for root sign-in.

**Alternativa B recebida**

Lock away the AWS root user access keys

**Alternativa B revisada**

Avoid creating root user access keys and remove existing root keys.

**Alternativa C recebida**

Remove administrative permissions

**Alternativa C revisada**

Attach an IAM identity policy to the root user to remove its inherent administrative permissions.

**Alternativa D recebida**

Don’t share the root user credentials

**Alternativa D revisada**

Keep root sign-in credentials secure and avoid sharing them.

### Questão 64

**Enunciado recebido**

Which AWS support plans provide 24x7 access to customer service?

**Enunciado revisado**

Which current commercial AWS Support plans include 24/7 access to customer service for account and billing questions?

**Alternativa A recebida**

Developer

**Alternativa A revisada**

AWS Business Support+ only

**Alternativa B recebida**

Business

**Alternativa B revisada**

AWS Enterprise Support and AWS Unified Operations only

**Alternativa C recebida**

Basic

**Alternativa C revisada**

AWS Basic Support only

**Alternativa D recebida**

All plans

**Alternativa D revisada**

All current commercial AWS Support plans

### Questão 65

**Enunciado recebido**

Which AWS technology enables you to group resources that share one or more tags?

**Enunciado revisado**

Which AWS feature creates a named group of supported AWS resources selected by one or more tags?

**Alternativa A recebida**

Consolidation groups

**Alternativa A revisada**

AWS Cost Categories

**Alternativa B recebida**

Organization groups

**Alternativa B revisada**

AWS Organizations organizational units

**Alternativa C recebida**

Resource groups

**Alternativa C revisada**

AWS Resource Groups

**Alternativa D recebida**

Tag groups

**Alternativa D revisada**

AWS Organizations tag policies

## Diagramas didáticos

**Questão 6. Histórico de configuração e auditoria de ações.**

```mermaid
flowchart LR
  Change["Alteração de um recurso"] --> Config["AWS Config"]
  Change --> Trail["AWS CloudTrail"]
  Config --> State["Histórico de configurações"]
  Trail --> Audit["Registro da operação e identidade"]
```

**Questão 26. Buckets e objetos do Amazon S3.**

```mermaid
flowchart LR
  Bucket["Bucket do Amazon S3"] --> File1["Objeto · chave documentos/guia.pdf"]
  Bucket --> File2["Objeto · chave imagens/capa.png"]
```

**Questão 49. Coordenação de etapas no AWS Step Functions.**

```mermaid
flowchart LR
  Workflow["Fluxo do AWS Step Functions"] --> First["Receber o pedido"]
  First --> Validation["Validar o pedido"]
  Validation --> Result["Registrar o resultado"]
```

**Questão 56. Roteamento centralizado entre Regiões.**

```mermaid
flowchart LR
  Office["Rede local"] --> HubA["Transit Gateway · Região A"]
  HubA --- VPC1["VPC na Região A"]
  HubA <-->|"Peering entre Regiões"| HubB["Transit Gateway · Região B"]
  HubB --- VPC2["VPC na Região B"]
```

**Questão 60. Armazenamento e restauração de um snapshot regional.**

```mermaid
flowchart LR
  Volume["Volume EBS de origem"] --> Snapshot["Snapshot regional do EBS"]
  Snapshot -.-> Managed["Armazenamento baseado no S3 gerenciado pela AWS"]
  Snapshot --> Restored["Novo volume EBS"]
```
