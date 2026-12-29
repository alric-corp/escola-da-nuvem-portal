# Biblioteca AWS

A Biblioteca AWS abre pelo menu do portal após o login e organiza a entrada por certificação em `?biblioteca=certificacoes`. A página do CLF-C02 usa `?biblioteca=clf-c02` e cada ficha tem um link compartilhável, como `?biblioteca=clf-c02/ec2`. O retorno do login preserva a ficha solicitada. Em desenvolvimento, acesse o catálogo com `?demo=1&biblioteca=clf-c02`. [Biblioteca Visual V2, assets e evidências](biblioteca-aws-visual-v2.md)

## Como manter

- `frontend/data/aws-library/clf-c02/categories.js` define ordem, títulos e acentos das categorias.
- `platform.js`, `operations.js` e `connected-services.js`, na mesma pasta, guardam as fichas por categoria. Cada ficha reúne resumo, explicação, casos de uso, analogia, exemplo concreto, arquitetura em quatro partes, pontos de atenção, referências oficiais e slugs relacionados. A ficha apresenta a sequência de etapas revisada como parte da seção de arquitetura e fluxo. Use `architectureExample.nodes` quando dois a seis rótulos curtos ajudam a mostrar um percurso. Preserve as explicações em `flow` na ordem de leitura.
- `frontend/data/aws-library/index.js` monta o catálogo e a busca. Os aliases aceitam siglas e nomes antigos.
- `name` guarda o nome curto oficial, como a AWS o usa depois da primeira menção (Amazon EC2, IAM). `fullName` guarda o nome por extenso e só existe quando a documentação da AWS define uma sigla para o serviço. Nas listagens por categoria, em A–Z, na busca, no H1 da ficha e no cartão do participante do comparador, o título segue o padrão **Marca + sigla (expansão sem a marca)**, como Amazon EC2 (Elastic Compute Cloud), todo com o mesmo destaque e, nas listagens, num único link. A marca vem do `fullName`: IAM e ACM, sem prefixo no nome curto, aparecem como AWS IAM (Identity and Access Management) e AWS ACM (Certificate Manager). O título do ACM não reproduz a ordem do nome oficial, AWS Certificate Manager (ACM), então o texto "O que é" da ficha traz o nome oficial. A expansão leva `lang="en"`. O helper `awsServiceTitle` (em `frontend/data/aws-library/index.js`) e `serviceTitle` (em `frontend/pages/aws-library.js`) centralizam essa apresentação; `name`, `fullName`, aliases, busca e ordenação continuam usando os campos armazenados. Breadcrumbs, controles e diagramas do comparador, navegação entre fichas e vínculos compactos usam só o nome curto. A busca usa os dois nomes. O inventário com a classificação e a fonte de cada um dos 111 serviços está em [matriz-nomes-servicos-clf-c02.tsv](matriz-nomes-servicos-clf-c02.tsv), e o teste `tests/aws-library.mjs` confere o inventário com o catálogo. Não crie uma expansão a partir de um alias: os aliases também guardam nomes anteriores, recursos e abreviações informais. As contagens vêm das fichas. A relevância é curadoria de estudo, sem indicação de frequência oficial de cobrança.
- `frontend/aws-library-navigation.js` resolve a certificação e a ficha. `frontend/pages/aws-library.js` e `frontend/aws-library.css` apresentam o catálogo e os detalhes no tema do portal. `scripts/build_frontend.py` inclui os módulos e estilos no pacote estático.
- `frontend/aws-library-return.js` cuida do Voltar do navegador (#164): devolve o foco ao link usado, na mesma altura, com os blocos abertos, a dimensão escolhida no Comparador e a montagem do Desafio. A origem fica só na memória da aba, uma por entrada do histórico, até 20, e não passa a outra conta. A Jornada usa a mesma origem quando a dela se perde, como depois de um link interno do Guia. Sem origem, como depois de recarregar, a rolagem fica como o navegador a deixa e o foco vai ao título ou, se ele não aparece, ao primeiro item à vista ou ao bloco que toma a tela. Com exame em andamento ou histórico não confirmado, o Desafio volta vazio.
- A sequência de etapas usa os nós de `architectureExample.nodes` quando definidos ou os passos de `architectureExample.flow`. A matriz da Visual V2 identifica as fichas com diagrama gráfico adicional. Use nós curtos para indicar componentes, destinos ou etapas e detalhe seu papel nos passos.
- Ao revisar o escopo, compare as entradas por categoria com o guia, confira os nomes e links nas páginas oficiais, atualize o inventário abaixo e execute os testes. Preserve slugs que já tenham links compartilhados. A chave `certificação/slug` pode ser usada no futuro em um mapa explícito de IDs de questões, sem alterar as fichas existentes.

## Escopo e nomenclatura

A revisão de 4 de dezembro de 2026 usa o guia CLF-C02 1.3, publicado em 29 de outubro de 2026. A comparação cruzou cada nome oficial com o título e os aliases da ficha na categoria correspondente. As 111 entradas têm correspondência única. As 19 categorias e os 111 identificadores permanecem iguais aos do commit `6d5233f`. [Serviços em escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html) · [Histórico de revisões](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html)

| Classificação | Como aparece na Biblioteca |
| --- | --- |
| **Listados dentro do escopo** | Os 111 serviços, famílias e recursos da matriz têm ficha própria. A família AWS VPN e os serviços Client VPN e Site-to-Site VPN contam como entradas distintas, conforme o guia. |
| **Expressamente fora do escopo** | As 48 entradas da lista de exclusões foram cruzadas com o catálogo. Exemplos incluem AWS CodeDeploy, AWS Transfer Family, Amazon MSK e Amazon FSx for Lustre. A família Amazon FSx tem ficha no catálogo, com o caso de uso Windows File Server. |
| **Não mencionados no guia** | Amazon Bedrock e AWS DataSync são exemplos de produtos sem menção nominal na versão consultada do guia. A ausência não equivale à classificação explícita de fora do escopo. |
| **Conceitos e funcionalidades complementares** | O catálogo explica tópicos em contexto, como Instance Store na ficha de armazenamento em bloco, classes de armazenamento no S3 e IAM Roles na ficha IAM. AWS Pricing Calculator consta em Tecnologias e conceitos, e pode ajudar a contrastar estimativas com custos realizados. Esses tópicos não somam fichas à matriz. |

As listas publicadas pela AWS são não exaustivas. A correspondência individual cobre a lista de serviços e recursos em escopo. Os objetivos do exame também incluem os domínios, suas tarefas e os fundamentos exemplificados abaixo. A etiqueta **Essencial** indica prioridade pedagógica da Biblioteca. [Serviços fora de escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-out-of-scope-services.html) · [Tecnologias e conceitos](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-technologies-concepts.html) · [Objetivos do exame](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/)

| Nome no guia | Nome atual e variantes encontradas em materiais |
| --- | --- |
| Amazon Quick | **AWS Quick** é a plataforma. **AWS Quick Sight** é o componente de BI. A busca aceita Amazon Quick, Amazon Quick Suite e os nomes históricos Amazon QuickSight, QuickSight e Amazon Quick Sight. [Anúncio de nome](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) |
| Amazon SageMaker AI | **Amazon SageMaker AI** identifica o serviço original de ML, encontrado como Amazon SageMaker em materiais mais antigos. O nome Amazon SageMaker também identifica a plataforma mais ampla de dados, analytics e IA. [Guia do SageMaker AI](https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html) |
| Amazon AppStream 2.0 | **Amazon WorkSpaces Applications** é a ficha atual. AppStream 2.0 continua como termo de busca e no namespace da API. [Guia do WorkSpaces Applications](https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html) |
| Amazon WorkSpaces Secure Browser | A ficha preserva o alias Amazon WorkSpaces Web. O serviço está fechado para novos clientes desde 29 de outubro de 2026. [Disponibilidade do Secure Browser](https://docs.aws.amazon.com/workspaces-web/latest/adminguide/workspaces-secure-browser-maintenance-mode.html) |
| AWS Application Migration Service | **AWS Transform MGN**, buscável pelo nome anterior e por MGN, é o componente de replicação e rehost. AWS Transform oferece fluxos de migração e modernização mais amplos. [Anúncio de nome](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-transform-mgn-rebrand/) |
| Amazon Connect | **Amazon Connect Customer** é o produto de atendimento descrito na ficha. Amazon Connect também designa a família mais ampla de soluções. [Guia do Connect Customer](https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html) |
| AWS Cost and Usage Reports | A ficha usa o título curto **AWS CUR**, a sigla da documentação, e mostra o nome do guia logo abaixo. CUR, CUR 2.0 e AWS Data Exports continuam na busca. O Data Exports disponibiliza CUR 2.0 com esquema próprio e também trata os relatórios legados. [CUR e CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-cur-info.html) |
| AWS IAM Identity Center | O nome antigo **AWS Single Sign-On**, ou AWS SSO, continua pesquisável. [Histórico do nome](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html) |
| Amazon OpenSearch Service | O alias **Amazon Elasticsearch Service** remete ao nome anterior. **OpenSearch** também nomeia o mecanismo de código aberto. [Guia do OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) |
| AWS Support | A ficha apresenta Basic, Business Support+, Enterprise Support e Unified Operations. Developer Support, Business Support e Enterprise On-Ramp aparecem em material anterior e têm encerramento anunciado para 1º de janeiro de 2027, com continuidade no AWS GovCloud (US). [Planos de suporte](https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html) |

## Cobertura dos fundamentos

O quadro registra a cobertura das fichas de serviço quando o catálogo foi revisado. A Biblioteca dedica agora uma área aos fundamentos e vincula cada tarefa do guia aos capítulos e fichas relacionados. [Matriz de Fundamentos do CLF-C02](biblioteca-aws-fundamentos.md#matriz-de-cobertura-por-tarefa)

| Fundamento | Cobertura atual e lacunas |
| --- | --- |
| Responsabilidade compartilhada | EC2 e Lambda ilustram a divisão operacional conforme o serviço. Artifact distingue conformidade da AWS e do cliente. Falta reunir os exemplos em uma visão por camada. |
| AWS CAF | O guia o inclui como fundamento de adoção. O catálogo tem fichas de migração, com espaço para uma explicação própria das seis perspectivas. |
| AWS Well-Architected Framework | A ficha Well-Architected Tool diferencia o framework da ferramenta de revisão e remete aos pilares. Falta uma trilha que aplique os seis pilares ao mesmo cenário. |
| Infraestrutura global | Regiões, zonas e pontos de presença aparecem em EC2, VPC, EBS, CloudFront e Global Accelerator. Falta apresentar em conjunto a hierarquia e os critérios de escolha. |
| Alta disponibilidade | EC2, VPC e RDS trazem exemplos com múltiplas zonas. Falta consolidar a relação com resiliência, tolerância a falhas e recuperação após desastre. |
| Escalabilidade e elasticidade | Auto Scaling e EC2 ilustram ajuste de capacidade, com distinção entre escala horizontal e vertical. Falta explicitar o conceito transversal e aplicá-lo a outros serviços. |
| Estratégias de migração | MGN aborda rehost, DMS e SCT cobrem migração de dados e esquema, Migration Hub acompanha o trabalho. Falta comparar o conjunto das estratégias de migração. |
| IaaS, PaaS e SaaS | EC2, Elastic Beanstalk e AWS Marketplace oferecem exemplos contextualizados. Falta comparar lado a lado as responsabilidades nos três modelos. |
| Economia da nuvem | Budgets, Cost Explorer, CUR e Compute Optimizer cobrem casos de acompanhamento e otimização. Falta desenvolver CapEx, OpEx, custo total de propriedade e economias de escala como conceitos próprios. |
| Modelos de compra | EC2 reúne uso sob demanda, Spot e opções com compromisso. Uma área de fundamentos pode reunir os critérios de compra, descontos, capacidade e alternativas de isolamento. |
| Menor privilégio | A ficha IAM usa o exemplo de uma função com acesso restrito ao armazenamento. Outras fichas ilustram o limite de permissões em aplicações. |
| Criptografia | KMS, CloudHSM, ACM e VPN distribuem os exemplos entre proteção de dados, chaves, certificados e túneis. Falta uma visão que organize trânsito, repouso e responsabilidade pelas chaves. |

As fichas mantêm seus identificadores e apresentam vínculos para os fundamentos pertinentes.

## Correspondência individual

A última coluna indica o título no portal quando difere do rótulo oficial. Para os 20 serviços com sigla oficial, ela mostra o título composto exibido nas listagens, na busca e no H1 da ficha (Marca + sigla, com a expansão entre parênteses). Cada identificador corresponde ao valor do parâmetro `biblioteca` em um link compartilhável.

| Categoria no portal | Entrada no guia CLF-C02 | Identificador da ficha | Título diferente no portal |
| --- | --- | --- | --- |
| Analytics | Amazon Athena | `clf-c02/athena` | — |
| Analytics | Amazon EMR | `clf-c02/emr` | — |
| Analytics | AWS Glue | `clf-c02/glue` | — |
| Analytics | Amazon Kinesis | `clf-c02/kinesis` | — |
| Analytics | Amazon OpenSearch Service | `clf-c02/opensearch` | — |
| Analytics | Amazon Quick | `clf-c02/quick` | AWS Quick |
| Analytics | Amazon Redshift | `clf-c02/redshift` | — |
| Integração de aplicações | Amazon EventBridge | `clf-c02/eventbridge` | — |
| Integração de aplicações | Amazon Simple Notification Service (Amazon SNS) | `clf-c02/sns` | Amazon SNS (Simple Notification Service) |
| Integração de aplicações | Amazon Simple Queue Service (Amazon SQS) | `clf-c02/sqs` | Amazon SQS (Simple Queue Service) |
| Integração de aplicações | AWS Step Functions | `clf-c02/step-functions` | — |
| Aplicações empresariais | Amazon Connect | `clf-c02/connect` | Amazon Connect Customer |
| Aplicações empresariais | Amazon Simple Email Service (Amazon SES) | `clf-c02/ses` | Amazon SES (Simple Email Service) |
| Gestão financeira e custos | AWS Budgets | `clf-c02/budgets` | — |
| Gestão financeira e custos | AWS Cost and Usage Reports | `clf-c02/cost-and-usage-reports` | AWS CUR (Cost and Usage Reports) |
| Gestão financeira e custos | AWS Cost Explorer | `clf-c02/cost-explorer` | — |
| Gestão financeira e custos | AWS Marketplace | `clf-c02/marketplace` | — |
| Computação | AWS Batch | `clf-c02/batch` | — |
| Computação | Amazon EC2 | `clf-c02/ec2` | Amazon EC2 (Elastic Compute Cloud) |
| Computação | AWS Elastic Beanstalk | `clf-c02/elastic-beanstalk` | — |
| Computação | Amazon Lightsail | `clf-c02/lightsail` | — |
| Computação | AWS Outposts | `clf-c02/outposts` | — |
| Containers | Amazon Elastic Container Registry (Amazon ECR) | `clf-c02/ecr` | Amazon ECR (Elastic Container Registry) |
| Containers | Amazon Elastic Container Service (Amazon ECS) | `clf-c02/ecs` | Amazon ECS (Elastic Container Service) |
| Containers | Amazon Elastic Kubernetes Service (Amazon EKS) | `clf-c02/eks` | Amazon EKS (Elastic Kubernetes Service) |
| Capacitação e suporte | AWS Support | `clf-c02/aws-support` | — |
| Bancos de dados | Amazon Aurora | `clf-c02/aurora` | — |
| Bancos de dados | Amazon DocumentDB | `clf-c02/documentdb` | Amazon DocumentDB (com compatibilidade com MongoDB) |
| Bancos de dados | Amazon DynamoDB | `clf-c02/dynamodb` | — |
| Bancos de dados | Amazon ElastiCache | `clf-c02/elasticache` | — |
| Bancos de dados | Amazon Neptune | `clf-c02/neptune` | — |
| Bancos de dados | Amazon RDS | `clf-c02/rds` | Amazon RDS (Relational Database Service) |
| Ferramentas do desenvolvedor | AWS CLI | `clf-c02/cli` | AWS CLI (Command Line Interface) |
| Ferramentas do desenvolvedor | AWS CodeBuild | `clf-c02/codebuild` | — |
| Ferramentas do desenvolvedor | AWS CodePipeline | `clf-c02/codepipeline` | — |
| Ferramentas do desenvolvedor | AWS X-Ray | `clf-c02/x-ray` | — |
| Computação para usuário final | Amazon AppStream 2.0 | `clf-c02/workspaces-applications` | Amazon WorkSpaces Applications |
| Computação para usuário final | Amazon WorkSpaces | `clf-c02/workspaces` | — |
| Computação para usuário final | Amazon WorkSpaces Secure Browser | `clf-c02/workspaces-secure-browser` | — |
| Frontend web e mobile | AWS Amplify | `clf-c02/amplify` | — |
| Internet das Coisas (IoT) | AWS IoT Core | `clf-c02/iot-core` | — |
| Machine Learning e IA | Amazon Comprehend | `clf-c02/comprehend` | — |
| Machine Learning e IA | Amazon Lex | `clf-c02/lex` | — |
| Machine Learning e IA | Amazon Polly | `clf-c02/polly` | — |
| Machine Learning e IA | Amazon Q | `clf-c02/amazon-q` | — |
| Machine Learning e IA | Amazon Rekognition | `clf-c02/rekognition` | — |
| Machine Learning e IA | Amazon SageMaker AI | `clf-c02/sagemaker-ai` | — |
| Machine Learning e IA | Amazon Textract | `clf-c02/textract` | — |
| Machine Learning e IA | Amazon Transcribe | `clf-c02/transcribe` | — |
| Machine Learning e IA | Amazon Translate | `clf-c02/translate` | — |
| Gerenciamento e governança | AWS Auto Scaling | `clf-c02/auto-scaling` | — |
| Gerenciamento e governança | AWS CloudFormation | `clf-c02/cloudformation` | — |
| Gerenciamento e governança | AWS CloudTrail | `clf-c02/cloudtrail` | — |
| Gerenciamento e governança | Amazon CloudWatch | `clf-c02/cloudwatch` | — |
| Gerenciamento e governança | AWS Compute Optimizer | `clf-c02/compute-optimizer` | — |
| Gerenciamento e governança | AWS Config | `clf-c02/config` | — |
| Gerenciamento e governança | AWS Control Tower | `clf-c02/control-tower` | — |
| Gerenciamento e governança | AWS Health Dashboard | `clf-c02/health-dashboard` | — |
| Gerenciamento e governança | AWS License Manager | `clf-c02/license-manager` | — |
| Gerenciamento e governança | AWS Management Console | `clf-c02/management-console` | — |
| Gerenciamento e governança | AWS Organizations | `clf-c02/organizations` | — |
| Gerenciamento e governança | AWS Service Catalog | `clf-c02/service-catalog` | — |
| Gerenciamento e governança | Service Quotas | `clf-c02/service-quotas` | — |
| Gerenciamento e governança | AWS Systems Manager | `clf-c02/systems-manager` | — |
| Gerenciamento e governança | AWS Trusted Advisor | `clf-c02/trusted-advisor` | — |
| Gerenciamento e governança | AWS Well-Architected Tool | `clf-c02/well-architected-tool` | — |
| Migração e transferência | AWS Application Discovery Service | `clf-c02/application-discovery-service` | — |
| Migração e transferência | AWS Application Migration Service | `clf-c02/transform-mgn` | AWS Transform MGN |
| Migração e transferência | AWS Database Migration Service (AWS DMS) | `clf-c02/dms` | AWS DMS (Database Migration Service) |
| Migração e transferência | Migration Evaluator | `clf-c02/migration-evaluator` | — |
| Migração e transferência | AWS Migration Hub | `clf-c02/migration-hub` | — |
| Migração e transferência | AWS Schema Conversion Tool (AWS SCT) | `clf-c02/schema-conversion-tool` | AWS SCT (Schema Conversion Tool) |
| Redes e entrega de conteúdo | Amazon API Gateway | `clf-c02/api-gateway` | — |
| Redes e entrega de conteúdo | Amazon CloudFront | `clf-c02/cloudfront` | — |
| Redes e entrega de conteúdo | AWS Direct Connect | `clf-c02/direct-connect` | — |
| Redes e entrega de conteúdo | AWS Global Accelerator | `clf-c02/global-accelerator` | — |
| Redes e entrega de conteúdo | AWS PrivateLink | `clf-c02/privatelink` | — |
| Redes e entrega de conteúdo | Amazon Route 53 | `clf-c02/route-53` | — |
| Redes e entrega de conteúdo | AWS Transit Gateway | `clf-c02/transit-gateway` | — |
| Redes e entrega de conteúdo | Amazon VPC | `clf-c02/vpc` | Amazon VPC (Virtual Private Cloud) |
| Redes e entrega de conteúdo | AWS VPN | `clf-c02/vpn` | — |
| Redes e entrega de conteúdo | AWS Site-to-Site VPN | `clf-c02/site-to-site-vpn` | — |
| Redes e entrega de conteúdo | AWS Client VPN | `clf-c02/client-vpn` | — |
| Segurança, identidade e conformidade | AWS Artifact | `clf-c02/artifact` | — |
| Segurança, identidade e conformidade | AWS Certificate Manager (ACM) | `clf-c02/acm` | AWS ACM (Certificate Manager) |
| Segurança, identidade e conformidade | AWS CloudHSM | `clf-c02/cloudhsm` | — |
| Segurança, identidade e conformidade | Amazon Cognito | `clf-c02/cognito` | — |
| Segurança, identidade e conformidade | Amazon Detective | `clf-c02/detective` | — |
| Segurança, identidade e conformidade | AWS Directory Service | `clf-c02/directory-service` | — |
| Segurança, identidade e conformidade | AWS Firewall Manager | `clf-c02/firewall-manager` | — |
| Segurança, identidade e conformidade | Amazon GuardDuty | `clf-c02/guardduty` | — |
| Segurança, identidade e conformidade | AWS Identity and Access Management (IAM) | `clf-c02/iam` | AWS IAM (Identity and Access Management) |
| Segurança, identidade e conformidade | AWS IAM Identity Center | `clf-c02/iam-identity-center` | — |
| Segurança, identidade e conformidade | Amazon Inspector | `clf-c02/inspector` | — |
| Segurança, identidade e conformidade | AWS Key Management Service (AWS KMS) | `clf-c02/kms` | AWS KMS (Key Management Service) |
| Segurança, identidade e conformidade | Amazon Macie | `clf-c02/macie` | — |
| Segurança, identidade e conformidade | AWS Resource Access Manager (AWS RAM) | `clf-c02/ram` | AWS RAM (Resource Access Manager) |
| Segurança, identidade e conformidade | AWS Secrets Manager | `clf-c02/secrets-manager` | — |
| Segurança, identidade e conformidade | AWS Security Hub | `clf-c02/security-hub` | — |
| Segurança, identidade e conformidade | AWS Shield | `clf-c02/shield` | — |
| Segurança, identidade e conformidade | AWS WAF | `clf-c02/waf` | — |
| Serverless | AWS Fargate | `clf-c02/fargate` | — |
| Serverless | AWS Lambda | `clf-c02/lambda` | — |
| Armazenamento | AWS Backup | `clf-c02/backup` | — |
| Armazenamento | Amazon Elastic Block Store (Amazon EBS) | `clf-c02/ebs` | Amazon EBS (Elastic Block Store) |
| Armazenamento | Amazon Elastic File System (Amazon EFS) | `clf-c02/efs` | Amazon EFS (Elastic File System) |
| Armazenamento | AWS Elastic Disaster Recovery | `clf-c02/elastic-disaster-recovery` | — |
| Armazenamento | Amazon FSx | `clf-c02/fsx` | — |
| Armazenamento | Amazon S3 | `clf-c02/s3` | Amazon S3 (Simple Storage Service) |
| Armazenamento | Amazon S3 Glacier | `clf-c02/s3-glacier` | — |
| Armazenamento | AWS Storage Gateway | `clf-c02/storage-gateway` | — |

## Evidências visuais

Capturas do portal com dados fictícios.

- Catálogo ([desktop claro](images/biblioteca-aws/catalogo-desktop-claro.png), [desktop escuro](images/biblioteca-aws/catalogo-desktop-escuro.png), [mobile](images/biblioteca-aws/catalogo-mobile.png)).
- Fichas ([EC2](images/biblioteca-aws/ficha-ec2.png), [SQS](images/biblioteca-aws/ficha-sqs.png), [VPC](images/biblioteca-aws/ficha-vpc.png), [AWS Budgets](images/biblioteca-aws/ficha-budgets.png)).
