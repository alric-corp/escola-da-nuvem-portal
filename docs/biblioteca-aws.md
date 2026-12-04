# Biblioteca AWS

A Biblioteca AWS abre pelo menu do portal após o login. A página do CLF-C02 usa `?biblioteca=clf-c02` e cada ficha tem um link compartilhável, como `?biblioteca=clf-c02/ec2`. O retorno do login preserva a ficha solicitada. Em desenvolvimento, acesse o catálogo com `?demo=1&biblioteca=clf-c02`.

## Como manter

- `frontend/data/aws-library/clf-c02/categories.js` define ordem, títulos e acentos das categorias.
- `platform.js`, `operations.js` e `connected-services.js`, na mesma pasta, guardam as fichas por categoria. Cada ficha reúne resumo, explicação, casos de uso, analogia, exemplo concreto, arquitetura em quatro partes, pontos de atenção, referências oficiais e slugs relacionados.
- `frontend/data/aws-library/index.js` monta o catálogo e a busca. Os aliases aceitam siglas e nomes antigos. As contagens vêm das fichas. A relevância é curadoria de estudo, sem indicação de frequência oficial de cobrança.
- `frontend/aws-library-navigation.js` resolve a certificação e a ficha. `frontend/pages/aws-library.js` e `frontend/aws-library.css` apresentam o catálogo e os detalhes no tema do portal. `scripts/build_frontend.py` inclui os módulos e estilos no pacote estático.
- Ao revisar o escopo, compare as entradas por categoria com o guia, confira os nomes e links nas páginas oficiais, atualize o inventário abaixo e execute os testes. Preserve slugs que já tenham links compartilhados. A chave `certificação/slug` pode ser usada no futuro em um mapa explícito de IDs de questões, sem alterar as fichas existentes.

A lista acompanha a [versão 1.3 do guia CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-revisions.html) e as [entradas em escopo](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html), consultadas em 4 de dezembro de 2026. Usamos as categorias de serviços dessa lista. Tópicos transversais dos domínios aparecem nas explicações relacionadas, como alta disponibilidade, permissões e classes S3.

O catálogo mantém a entrada do guia e usa a nomenclatura atual nas fichas quando a AWS mudou o rótulo. A busca também aceita Amazon Quick e QuickSight para AWS Quick, Amazon Connect para Amazon Connect Customer, AppStream 2.0 para WorkSpaces Applications, Application Migration Service para AWS Transform MGN e CUR para Cost and Usage Reports. AWS VPN permanece como entrada da família ao lado de Client VPN e Site-to-Site VPN, conforme a lista oficial. [AWS Quick](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-quick-aws-quick/) · [Connect Customer](https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html) · [WorkSpaces Applications](https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html) · [AWS Transform MGN](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-transform-mgn-rebrand/) · [CUR e CUR 2.0](https://docs.aws.amazon.com/cur/latest/userguide/dataexports-cur-info.html)

As imagens antigas citadas no pedido estavam indisponíveis no projeto e na conversa durante a implementação. A comparação com esse material está pendente.

## Catálogo CLF-C02

| Categoria | Quantidade | Serviços e recursos |
| --- | ---: | --- |
| Computação | 5 | Amazon EC2, Amazon Lightsail, AWS Batch, AWS Elastic Beanstalk, AWS Outposts |
| Armazenamento | 8 | Amazon Elastic Block Store (Amazon EBS), Amazon Elastic File System (Amazon EFS), Amazon FSx, Amazon S3, Amazon S3 Glacier, AWS Backup, AWS Elastic Disaster Recovery, AWS Storage Gateway |
| Bancos de dados | 6 | Amazon Aurora, Amazon DocumentDB (com compatibilidade com MongoDB), Amazon DynamoDB, Amazon ElastiCache, Amazon Neptune, Amazon Relational Database Service (RDS) |
| Redes e entrega de conteúdo | 11 | Amazon API Gateway, Amazon CloudFront, Amazon Route 53, Amazon Virtual Private Cloud (VPC), AWS Client VPN, AWS Direct Connect, AWS Global Accelerator, AWS PrivateLink, AWS Site-to-Site VPN, AWS Transit Gateway, AWS VPN |
| Segurança, identidade e conformidade | 18 | Amazon Cognito, Amazon Detective, Amazon GuardDuty, Amazon Inspector, Amazon Macie, AWS Artifact, AWS Certificate Manager (ACM), AWS CloudHSM, AWS Directory Service, AWS Firewall Manager, AWS IAM Identity Center, AWS Identity and Access Management (IAM), AWS Key Management Service (AWS KMS), AWS Resource Access Manager (AWS RAM), AWS Secrets Manager, AWS Security Hub, AWS Shield, AWS WAF |
| Serverless | 2 | AWS Fargate, AWS Lambda |
| Containers | 3 | Amazon Elastic Container Registry (ECR), Amazon Elastic Container Service (ECS), Amazon Elastic Kubernetes Service (EKS) |
| Gerenciamento e governança | 16 | Amazon CloudWatch, AWS Auto Scaling, AWS CloudFormation, AWS CloudTrail, AWS Compute Optimizer, AWS Config, AWS Control Tower, AWS Health Dashboard, AWS License Manager, AWS Management Console, AWS Organizations, AWS Service Catalog, AWS Systems Manager, AWS Trusted Advisor, AWS Well-Architected Tool, Service Quotas |
| Gestão financeira e custos | 4 | AWS Budgets, AWS Cost and Usage Reports, AWS Cost Explorer, AWS Marketplace |
| Integração de aplicações | 4 | Amazon EventBridge, Amazon Simple Notification Service (SNS), Amazon Simple Queue Service (SQS), AWS Step Functions |
| Analytics | 7 | Amazon Athena, Amazon EMR, Amazon Kinesis, Amazon OpenSearch Service, Amazon Redshift, AWS Glue, AWS Quick |
| Machine Learning e IA | 9 | Amazon Comprehend, Amazon Lex, Amazon Polly, Amazon Q, Amazon Rekognition, Amazon SageMaker AI, Amazon Textract, Amazon Transcribe, Amazon Translate |
| Migração e transferência | 6 | AWS Application Discovery Service, AWS Database Migration Service (AWS DMS), AWS Migration Hub, AWS Schema Conversion Tool (AWS SCT), AWS Transform MGN, Migration Evaluator |
| Ferramentas do desenvolvedor | 4 | AWS CLI, AWS CodeBuild, AWS CodePipeline, AWS X-Ray |
| Frontend web e mobile | 1 | AWS Amplify |
| Internet das Coisas (IoT) | 1 | AWS IoT Core |
| Aplicações empresariais | 2 | Amazon Connect Customer, Amazon Simple Email Service (SES) |
| Computação para usuário final | 3 | Amazon WorkSpaces, Amazon WorkSpaces Applications, Amazon WorkSpaces Secure Browser |
| Capacitação e suporte | 1 | AWS Support |
