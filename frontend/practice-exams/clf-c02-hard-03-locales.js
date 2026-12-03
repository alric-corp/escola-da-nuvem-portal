// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A startup runs its proprietary application in Docker containers. As a Cloud Practitioner, which AWS service would you recommend so that the startup can run containers and still have access to the underlying servers?",
      options: {
        A: ["AWS Lambda","Lambda can package a function as a container image. AWS manages the execution environment, so this format does not give the customer access to the host."],
        B: ["Amazon Elastic Container Registry (Amazon ECR)","ECR stores and distributes container images. A service such as ECS runs the images as containers."],
        C: ["Amazon Elastic Container Service (Amazon ECS)","ECS with self-managed EC2 capacity places tasks on EC2 instances you administer. ECS still manages the orchestration control plane."],
        D: ["AWS Fargate","Fargate supplies managed compute for containers without direct customer access to their underlying hosts."],
      },
      note: "Amazon ECS manages container orchestration. With the EC2 launch type on a self-managed cluster, the customer provisions and can access the EC2 instances on which their tasks run.",
    },
    highlights: { "pt-BR": ["executar os contêineres","acesso aos servidores subjacentes"], en: ["run containers","access to the underlying servers"] },
  },
  2: {
    en: {
      prompt: "AWS Trusted Advisor analyzes your AWS environment and provides best practice recommendations for which of the following categories? (Select two)",
      options: {
        A: ["Cost Optimization","These checks identify opportunities such as removing unused resources to lower spending."],
        B: ["Change Management","The AWS Support guide lists Operational Excellence as a category. Change Management is absent from its list of Trusted Advisor categories."],
        C: ["Elasticity","Elasticity is a cloud capability. The Trusted Advisor guide lists categories such as Performance and Cost Optimization for related recommendations."],
        D: ["Service Limits","These checks flag AWS usage approaching or exceeding a service quota."],
        E: ["Documentation","AWS publishes documentation for its services and checks. Documentation does not appear among the Trusted Advisor check categories."],
      },
      note: "Cost Optimization and Service Limits are two Trusted Advisor check categories. The current AWS Support guide also lists Performance, Security, Fault Tolerance, and Operational Excellence.",
    },
    highlights: { "pt-BR": ["AWS Trusted Advisor","categorias"], en: ["AWS Trusted Advisor","categories"] },
  },
  3: {
    en: {
      prompt: "Which two AWS services provide the following built-in protections for their respective resources: automatic server-side encryption at rest for newly uploaded bucket objects, and encryption in transit between a hybrid storage gateway and AWS storage? (Select two)",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS)","The EFS console enables encryption at rest by default for new file systems. It applies to EFS file systems rather than S3 bucket objects or the hybrid gateway connection."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 applies server-side encryption to new object uploads. SSE-S3 is the default when no other method is configured or requested."],
        C: ["Amazon Redshift","New Redshift provisioned clusters use encryption by default under the current creation defaults. That protection covers a data warehouse, which differs from the two resources stated in this question."],
        D: ["Amazon Elastic Block Store (Amazon EBS)","EBS encryption by default is a per-Region account setting for new EBS volumes and snapshot copies. The question describes a bucket and a hybrid gateway."],
        E: ["AWS Storage Gateway","Storage Gateway encrypts data in transit on the link between the gateway and AWS storage."],
      },
      note: "S3 automatically encrypts newly uploaded bucket objects at rest. Storage Gateway encrypts data in transit between the gateway and AWS. The question identifies two specific protections with distinct scopes.",
    },
    highlights: { "pt-BR": ["Criptografia automática em repouso, no lado do servidor, para novos objetos enviados a um bucket","criptografia em trânsito entre um gateway de armazenamento híbrido e o armazenamento na AWS"], en: ["encryption at rest for newly uploaded bucket objects","encryption in transit between a hybrid storage gateway and AWS storage"] },
  },
  4: {
    en: {
      prompt: "For their standard workloads, which two of these services use regional endpoints and offer no separate global scope for their own resources? (Select two)",
      options: {
        A: ["Amazon Rekognition","Rekognition API requests use endpoints specific to the Region where the service runs."],
        B: ["AWS Lambda","Standard Lambda functions are created and invoked in a Region. Lambda@Edge is a CloudFront integration with its own deployment requirements."],
        C: ["AWS Web Application Firewall (AWS WAF)","AWS WAF supports a regional scope for resources such as Application Load Balancers and a global scope for CloudFront distributions."],
        D: ["AWS Identity and Access Management (AWS IAM)","IAM's control plane and identity resources are global within an AWS partition."],
        E: ["Amazon CloudFront","CloudFront distributions have global scope and deliver content using a global network of edge locations."],
      },
      note: "Rekognition API requests and standard Lambda functions are regional. IAM and CloudFront use global scope and AWS WAF supports both regional resources and the global CloudFront scope.",
    },
    highlights: { "pt-BR": ["cargas de trabalho padrão","endpoints regionais","escopo global"], en: ["standard workloads","regional endpoints","global scope"] },
  },
  5: {
    en: {
      prompt: "Which AWS service can be used to automate code deployment directly to Amazon Elastic Compute Cloud (Amazon EC2) instances as well as on-premises instances using a deployment agent?",
      options: {
        A: ["AWS CloudFormation","CloudFormation creates and updates infrastructure defined in templates. This question asks for the service that deploys an application revision through agents on the target machines."],
        B: ["AWS CodeDeploy","CodeDeploy supports both EC2 and on-premises targets and uses the CodeDeploy agent to execute the deployment on those machines."],
        C: ["AWS CodeCommit","CodeCommit hosts Git repositories. It can serve as the source of changes for a delivery workflow."],
        D: ["AWS CodePipeline","CodePipeline orchestrates release stages. A deployment action can call CodeDeploy to perform the deployment on EC2 or on-premises machines."],
      },
      note: "CodeDeploy automates application deployments to EC2 and on-premises servers. Its agent coordinates the deployment steps on the target machines. The current CLF-C02 guide lists CodeDeploy as out of scope.",
    },
    highlights: { "pt-BR": ["automatiza a implantação de código","servidores locais","agente de implantação"], en: ["automate code deployment","on-premises instances","deployment agent"] },
  },
  6: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which task belongs to a customer deploying an AWS Lambda function using an AWS-managed runtime?",
      options: {
        A: ["Patch underlying OS for the AWS Lambda function infrastructure","AWS patches the underlying infrastructure that runs the managed Lambda service."],
        B: ["Maintain all runtime environments for AWS Lambda functions","AWS publishes managed runtime updates. The customer selects a supported runtime, can control when some updates are applied, and maintains their dependencies."],
        C: ["Maintain versions of an AWS Lambda function","The customer publishes and manages versions of the function they deploy."],
        D: ["Configure the underlying AWS-managed networking infrastructure for AWS Lambda","AWS operates Lambda's underlying service network. If the function needs access to a customer VPC, the customer chooses its own subnets and security groups."],
      },
      note: "The customer manages their function code and decides when to publish function versions. AWS maintains the managed infrastructure. The customer selects a supported runtime and remains responsible for their dependencies and function configuration.",
    },
    highlights: { "pt-BR": ["tarefa cabe ao cliente","runtime gerenciado pela AWS"], en: ["task belongs to a customer","AWS-managed runtime"] },
  },
  7: {
    en: {
      prompt: "What maximum discount does the Amazon EC2 Reserved Instances pricing page advertise compared with On-Demand Instance pricing? (Choose the percentage.)",
      options: {
        A: ["40","Some offers may differ, but the maximum advertised on the Reserved Instances pricing page is 72%."],
        B: ["50","The Reserved Instances pricing page advertises up to 72%."],
        C: ["90","AWS advertises up to 90% for Spot capacity. The Reserved Instances pricing page advertises up to 72%."],
        D: ["72","The EC2 Reserved Instances pricing page gives 72% as the advertised maximum versus On-Demand pricing."],
      },
      note: "The EC2 Reserved Instances pricing page advertises savings of up to 72% against On-Demand prices. The actual discount varies with the offer, term, and payment option.",
    },
    highlights: { "pt-BR": ["desconto máximo","Reserved Instances","preço das instâncias On-Demand"], en: ["maximum discount","Reserved Instances","On-Demand Instance pricing"] },
  },
  8: {
    en: {
      prompt: "A global e-commerce platform wants to restrict access to its website from specific countries to comply with regional regulations. Which AWS service is best suited to implement this restriction?",
      options: {
        A: ["Amazon Pinpoint","Pinpoint is a messaging and customer engagement service. Geographic HTTP filtering is an AWS WAF capability."],
        B: ["AWS WAF","AWS WAF can match a request's origin country and enforce a rule action on matching web traffic."],
        C: ["AWS Shield","Shield mitigates DDoS attacks. Use a WAF geographic match rule for a country-based web access policy."],
        D: ["Amazon Fraud Detector","Fraud Detector evaluates events for potential fraud. Blocking web traffic by country is a WAF function."],
      },
      note: "An AWS WAF geographic match rule can match web requests by country and apply a block action to the requests that match.",
    },
    highlights: { "pt-BR": ["restringir o acesso ao seu site","determinados países"], en: ["restrict access to its website","specific countries"] },
  },
  9: {
    en: {
      prompt: "Amazon CloudWatch billing metric data is stored in which AWS Region?",
      options: {
        A: ["In the AWS Region where the AWS resource is provisioned","Billing metrics are collected in us-east-1 regardless of the Regions where the resources run."],
        B: ["US West (N. California) - us-west-1","us-west-1 is Northern California. Billing metrics are in Northern Virginia (us-east-1)."],
        C: ["US East (N. Virginia) - us-east-1","CloudWatch billing metrics are stored in us-east-1 and represent worldwide estimated charges."],
        D: ["In the AWS Region where the AWS account is created","The billing metric uses a fixed Region, us-east-1."],
      },
      note: "When billing metrics are enabled, CloudWatch stores the estimated charges metric in US East (N. Virginia), us-east-1. It represents estimated charges worldwide.",
    },
    highlights: { "pt-BR": ["métrica de cobrança","região da AWS"], en: ["billing metric data","AWS Region"] },
  },
  10: {
    en: {
      prompt: "An IT company has configured the Amazon S3 website endpoint for a site intended for public access and uploaded the index page using SSE-S3. The website returns Access Denied for that page. The account and bucket settings permit the intended public access policy. Which change addresses the issue?",
      options: {
        A: ["Enable Amazon S3 versioning","Versioning preserves revisions of an object. Website access depends on permissions for the published objects."],
        B: ["Enable Amazon S3 replication","Replication copies objects to another bucket. The source website still requires permission to read its published objects."],
        C: ["Fix the Amazon S3 bucket policy","The bucket policy is the relevant control for this missing permission, subject to applicable public access settings. The scenario explicitly intends public website access."],
        D: ["Disable Amazon S3 encryption","SSE-S3 protects object data at rest. Access permissions govern whether the website endpoint serves the object."],
      },
      note: "The S3 website endpoint requires read permission for the published site objects. Given the access error and the existing setup, the bucket policy is the setting to check among the listed options.",
    },
    highlights: { "pt-BR": ["endpoint de site","SSE-S3","retorna Acesso negado"], en: ["website endpoint","SSE-S3","returns Access Denied"] },
  },
  11: {
    en: {
      prompt: "An IT company would like to move its IT resources (including any data and applications) from an AWS Region in the US to another AWS Region in Europe. Which of the following represents the correct solution for this use-case?",
      options: {
        A: ["The company should just start creating new resources in the destination AWS Region and then migrate the relevant data and applications into this new AWS Region","Resources associated with a Region need equivalents in the destination. Copy or migrate the workloads and their data with methods appropriate to the services involved."],
        B: ["The company should raise a ticket with AWS Support for this resource migration","AWS Support can provide guidance. A support case alone does not provision resources or move the workloads to the destination Region."],
        C: ["The company should use AWS CloudFormation to move the resources (including any data and applications) from source AWS Region to destination AWS Region","CloudFormation can create the template-defined infrastructure in the destination. Transferring all existing application data requires service-specific migration or copying steps."],
        D: ["The company should use AWS Database Migration Service (AWS DMS) to move the resources (including any data and applications) from source AWS Region to destination AWS Region","AWS DMS migrates supported database workloads. A broader migration also has to address application infrastructure and non-database data."],
      },
      note: "Provision resources in the destination Region and migrate the data and applications with the method suited to each workload. For example, you can copy an EC2 AMI to the destination Region and then launch instances there.",
    },
    highlights: { "pt-BR": ["transferir seus recursos","dados e aplicações","outra na Europa"], en: ["move its IT resources","data and applications","another AWS Region"] },
  },
  12: {
    en: {
      prompt: "In a JSON statement of an AWS IAM identity-based permissions policy, the applicable operations are listed explicitly, without using NotAction. Which pair of elements must the statement contain?",
      options: {
        A: ["Effect, Action","Effect specifies whether the statement allows or denies access. With explicit action matching, Action identifies the applicable AWS operations."],
        B: ["Sid, Principal","Sid is optional in an IAM identity-based policy. The attached identity supplies the principal for this policy type."],
        C: ["Action, Condition","Action is required for the explicit match in the question. Condition is an optional element that can narrow when a statement applies."],
        D: ["Effect, Sid","Effect is required. Sid can identify a statement and is optional in an IAM identity-based policy."],
      },
      note: "Effect specifies Allow or Deny. Action lists the AWS operations to which the statement applies in this scenario. The IAM policy grammar also allows NotAction as an alternative to Action in other statements.",
    },
    highlights: { "pt-BR": ["política de permissões do AWS IAM baseada em identidade","sem usar NotAction","par de elementos"], en: ["identity-based permissions policy","without using NotAction","pair of elements"] },
  },
  13: {
    en: {
      prompt: "A research group wants to provision an Amazon Elastic Compute Cloud (Amazon EC2) instance for a flexible application that can be interrupted. Which purchasing option offers discounted spare capacity for this workload without a term commitment?",
      options: {
        A: ["Reserved Instance (RI)","An RI provides a billing discount with a one- or three-year term. The research workload is seeking a lower price for flexible, interruptible use without a term commitment."],
        B: ["Dedicated Host","A Dedicated Host provides a physical server reserved for the customer. It addresses requirements such as eligible software licenses and physical isolation."],
        C: ["Spot Instance","Spot uses discounted spare EC2 capacity. EC2 may interrupt the instance when it needs the capacity back."],
        D: ["On-Demand Instance","On-Demand has a pay-as-you-go price with no long-term commitment. Spot offers discounted spare capacity for interruption-tolerant workloads."],
      },
      note: "Spot provides spare EC2 capacity at a discount. It fits work that can tolerate interruption and resume when capacity becomes available again.",
    },
    highlights: { "pt-BR": ["tolera interrupções","capacidade ociosa a preço reduzido","sem compromisso de prazo"], en: ["can be interrupted","spare capacity","without a term commitment"] },
  },
  14: {
    en: {
      prompt: "Which feature of AWS Cloud offers the ability to innovate faster and rapidly develop, test and launch software applications?",
      options: {
        A: ["Elasticity","Elasticity adjusts resource capacity as demand changes."],
        B: ["Ability to deploy globally in minutes","Global deployment uses Regions around the world to reach users in different locations."],
        C: ["Agility","Agility means quickly obtaining resources and services so teams can experiment, develop, test, and launch faster."],
        D: ["Cost savings","Cloud cost savings can come from pay-as-you-go spending and economies of scale."],
      },
      note: "Agility comes from rapidly provisioning resources and trying new technologies, which shortens development, testing, and release cycles.",
    },
    highlights: { "pt-BR": ["inovar mais rápido","desenvolvimento, os testes e o lançamento"], en: ["innovate faster","develop, test and launch"] },
  },
  15: {
    en: {
      prompt: "Which pillar of the AWS Well-Architected Framework treats operations as code and recommends using infrastructure as code (IaC) to make operations repeatable?",
      options: {
        A: ["Security","Security covers protecting data and systems, identifying threats, and controlling access. Operations as code is organized under Operational Excellence."],
        B: ["Cost Optimization","Cost Optimization focuses on delivering value while avoiding unnecessary costs."],
        C: ["Operational Excellence","The Operational Excellence pillar covers using code and automation to make operational work consistent, repeatable, and reviewable."],
        D: ["Performance Efficiency","Performance Efficiency focuses on selecting and managing resources to meet performance requirements efficiently."],
      },
      note: "Operational Excellence treats infrastructure, application configuration, and operational procedures as code wherever practical. This helps teams review changes, automate them, and repeat them consistently.",
    },
    highlights: { "pt-BR": ["operações como código","infraestrutura como código (IaC)"], en: ["operations as code","infrastructure as code (IaC)"] },
  },
  16: {
    en: {
      prompt: "Which Amazon S3 storage class should you select explicitly for rarely accessed archives that can wait for an asynchronous restore and need a bulk retrieval option, without automatic tiering?",
      options: {
        A: ["Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA)","One Zone-IA stores infrequently accessed objects in one Availability Zone and offers immediate access on request."],
        B: ["Amazon S3 Intelligent-Tiering","Intelligent-Tiering automatically moves objects between access tiers. It can use optional archive tiers, while this scenario calls for directly selecting an archive class."],
        C: ["Amazon S3 Glacier Flexible Retrieval","Glacier Flexible Retrieval is an archive class with asynchronous restores. AWS offers a Bulk retrieval option without a data retrieval charge for this class."],
        D: ["Amazon S3 Standard","S3 Standard provides low-latency access for frequently accessed objects. Archive restore options apply to specific archival storage classes and tiers."],
      },
      note: "S3 Glacier Flexible Retrieval is a dedicated archive class. Objects must be restored before regular access, and Bulk is one of its retrieval options.",
    },
    highlights: { "pt-BR": ["dados de arquivo raramente acessados","restauração assíncrona","recuperação em massa","sem mudança automática de camada"], en: ["rarely accessed archives","asynchronous restore","bulk retrieval","without automatic tiering"] },
  },
  17: {
    en: {
      prompt: "Which of the following capabilities does Amazon Rekognition provide as a ready-to-use feature?",
      options: {
        A: ["Identify objects in a photo","Rekognition label detection identifies supported objects and scenes in a photo."],
        B: ["Convert images into greyscale","Converting pixel colors is an image-editing task. The documented Rekognition features provide image analysis."],
        C: ["Resize images quickly","Resizing changes the pixel dimensions of an image. Rekognition analyzes the supplied image and returns metadata."],
        D: ["Detect full-body skeletal joint positions in a photo","Rekognition's Pose response describes a face's orientation in three axes. Its documented image analysis features do not provide full-body joint tracking as a built-in operation."],
      },
      note: "Amazon Rekognition detects and labels objects and scenes in images. Its image APIs return analysis results such as labels, confidence scores, and, where available, object locations.",
    },
    highlights: { "pt-BR": ["Amazon Rekognition","recurso pronto para uso"], en: ["Amazon Rekognition","ready-to-use feature"] },
  },
  18: {
    en: {
      prompt: "Which AWS service can be used as an in-memory database with high-performance and low latency?",
      options: {
        A: ["Amazon DynamoDB","DynamoDB is a managed NoSQL database. DynamoDB Accelerator (DAX) is a separate, optional in-memory cache for DynamoDB."],
        B: ["Amazon Athena","Athena queries data using SQL, including data stored in Amazon S3. It provides an analytics query service."],
        C: ["Amazon Relational Database Service (Amazon RDS)","Amazon RDS manages relational database engines such as PostgreSQL and MySQL. Those engines use memory as part of normal operation while storing database data persistently."],
        D: ["Amazon ElastiCache","ElastiCache provides managed in-memory data stores with Valkey, Redis OSS, or Memcached, depending on workload needs."],
      },
      note: "ElastiCache is a managed in-memory data store. Common uses include caching, fast session access, and reducing repeated queries to an application database.",
    },
    highlights: { "pt-BR": ["banco de dados em memória","baixa latência"], en: ["in-memory database","low latency"] },
  },
  19: {
    en: {
      prompt: "Which AWS service can directly receive an Amazon Simple Storage Service (Amazon S3) event notification when a new object is uploaded and execute your code without managing servers?",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","An application running on EC2 can consume an event through another destination such as a queue. EC2 instances are outside the direct S3 notification destination list."],
        B: ["AWS Lambda","S3 can send the notification directly to a Lambda function. Lambda invokes the function code on managed infrastructure."],
        C: ["Amazon Simple Queue Service (Amazon SQS)","A standard SQS queue can receive a direct S3 event notification. A separate consumer processes the message and executes code."],
        D: ["Amazon Elastic Container Service (Amazon ECS)","ECS runs containers. An EventBridge integration can launch an ECS task, while the direct S3 notification destination list includes Lambda, SNS, SQS and EventBridge."],
      },
      note: "Configure an S3 object-created event notification with an AWS Lambda function as the destination. S3 invokes the function asynchronously, and Lambda runs the application code.",
    },
    highlights: { "pt-BR": ["receber diretamente","executar seu código sem gerenciar servidores"], en: ["directly receive","execute your code without managing servers"] },
  },
  20: {
    en: {
      prompt: "Which of the following Cloud Computing models does the 'gmail' service represent?",
      options: {
        A: ["Infrastructure as a service (IaaS)","IaaS provides infrastructure building blocks, such as virtual machines and networking. The customer manages the software that runs on them."],
        B: ["Platform as a service (PaaS)","PaaS provides a managed platform on which a customer deploys and manages their own application."],
        C: ["Software as a service (SaaS)","Users access Gmail as a finished email application run by the provider. That is the SaaS model."],
        D: ["Function as a service (FaaS)","FaaS runs individual functions supplied by the developer, often in response to events. AWS Lambda illustrates this execution model."],
      },
      note: "Gmail provides a complete application that people use as a service. The provider operates and updates the application and the infrastructure underneath it.",
    },
    highlights: { "pt-BR": ["modelos de computação em nuvem","Gmail"], en: ["Cloud Computing models","'gmail'"] },
  },
  21: {
    en: {
      prompt: "A development team wants to troubleshoot a technical issue by reading AWS-authored articles that answer frequently asked customer questions. Where can the team find those articles?",
      options: {
        A: ["AWS Knowledge Center on AWS re:Post","The Knowledge Center on AWS re:Post publishes AWS guidance for common technical questions and troubleshooting scenarios."],
        B: ["AWS Support Center","The Support Center is for opening and managing support cases. The console separately links to the curated articles on AWS re:Post."],
        C: ["AWS Health Dashboard - service health","The public AWS Health Dashboard shows service health events and availability information."],
        D: ["AWS Marketplace","AWS Marketplace is a catalog for finding, procuring, and deploying software and services."],
      },
      note: "AWS Knowledge Center articles and videos now live on AWS re:Post. The Knowledge Center offers curated answers to common AWS troubleshooting questions.",
    },
    highlights: { "pt-BR": ["artigos produzidos pela AWS","dúvidas frequentes de clientes"], en: ["AWS-authored articles","frequently asked customer questions"] },
  },
  22: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which AWS offering provides baseline protection against common DDoS attacks automatically, without a customer subscription or custom traffic rules?",
      options: {
        A: ["Security group","Customers configure security group rules to control traffic for their resources."],
        B: ["AWS Shield Standard","Shield Standard is included automatically at no additional charge and protects against common DDoS attacks."],
        C: ["AWS Web Application Firewall (AWS WAF)","AWS WAF inspects web requests according to rules associated with the protected resource. The customer configures the rules or selects managed rule groups."],
        D: ["AWS Shield Advanced","Shield Advanced adds capabilities to the baseline protection through a paid subscription and customer-selected protection settings."],
      },
      note: "Shield Standard applies baseline DDoS protection automatically. Customers configure their own security group and WAF rules and choose whether to subscribe to Shield Advanced.",
    },
    highlights: { "pt-BR": ["proteção básica","automaticamente","sem exigir assinatura do cliente"], en: ["baseline protection","automatically","without a customer subscription"] },
  },
  23: {
    en: {
      prompt: "Which of the following Amazon Simple Storage Service (Amazon S3) storage classes has the lowest designed availability, according to the AWS storage class comparison?",
      options: {
        A: ["Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA)","One Zone-IA stores data in one Availability Zone and has a designed availability of 99.5%, the lowest of these options."],
        B: ["Amazon S3 Glacier Flexible Retrieval","Glacier Flexible Retrieval has a designed availability of 99.99% after restoration. The time to restore an archived object is a separate characteristic."],
        C: ["Amazon S3 Standard","S3 Standard has 99.99% designed availability and stores data across at least three Availability Zones."],
        D: ["Amazon S3 Intelligent-Tiering","Intelligent-Tiering has 99.9% designed availability. It automatically moves eligible objects to access tiers according to access patterns."],
      },
      note: "S3 One Zone-IA is designed for 99.5% availability and stores objects in one Availability Zone. Glacier Flexible Retrieval requires restoring archived objects before reading them. Its designed availability after restoration is 99.99%.",
    },
    highlights: { "pt-BR": ["menor disponibilidade de projeto"], en: ["lowest designed availability"] },
  },
  24: {
    en: {
      prompt: "An organization maintains separate Amazon Virtual Private Clouds (Amazon VPCs) for its departments. As the company grows, it wants to connect the VPCs through a central routing hub that avoids a full mesh of connections. Which AWS service meets this requirement?",
      options: {
        A: ["AWS Transit Gateway","Transit Gateway provides a central routing hub for multiple VPCs. Additional VPCs can attach to the same hub."],
        B: ["AWS Site-to-Site VPN","Site-to-Site VPN provides encrypted tunnels between networks, commonly between customer networks and AWS. A VPN can attach to a transit gateway, which provides the central routing function."],
        C: ["VPC peering connection","A peering connection links a pair of VPCs. Peering routes are nontransitive, so direct connectivity for every pair needs separate connections."],
        D: ["AWS Direct Connect","Direct Connect supplies dedicated connectivity from a customer network to AWS. It can integrate with a transit gateway, which routes between the VPCs."],
      },
      note: "Transit Gateway acts as a router for attached VPCs and can also connect hybrid networks. Each VPC attaches to the hub, which reduces the need to manage pairwise peering connections.",
    },
    highlights: { "pt-BR": ["concentrador de roteamento","dispense uma malha completa"], en: ["central routing hub","avoids a full mesh"] },
  },
  25: {
    en: {
      prompt: "Which of the following use cases is best suited for the EFS Infrequent Access (EFS IA) storage class on an Amazon EFS Regional file system?",
      options: {
        A: ["Use as boot volume for highly available Amazon Elastic Compute Cloud (Amazon EC2) instances","An EC2 root volume comes from the instance configuration and uses EBS or supported instance store. EFS provides network file storage."],
        B: ["Object storage for workloads that need sub-second latency speeds for accessing the data","EFS exposes a file system. Amazon S3 provides object storage with storage classes suited to different access requirements."],
        C: ["Storing data in a single AWS Availability Zone (AZ)","One Zone is the EFS file system type for keeping data in one Availability Zone. The question specifies an EFS Regional file system."],
        D: ["Storing infrequently accessed files in a readily accessible location to satisfy audit requirements","EFS IA is suited to keeping rarely accessed files available within the file system. The audit requirements still determine retention and access controls."],
      },
      note: "EFS IA lowers storage costs for files accessed infrequently while keeping the files accessible through the file system. EFS Regional stores data across multiple Availability Zones.",
    },
    highlights: { "pt-BR": ["EFS Infrequent Access (EFS IA)","Amazon EFS Regional"], en: ["EFS Infrequent Access (EFS IA)","Amazon EFS Regional"] },
  },
  26: {
    en: {
      prompt: "Which Amazon S3 feature lets you recover an object after an accidental delete that did not specify a version ID?",
      options: {
        A: ["Amazon S3 storage classes","Storage classes address access frequency, retrieval, and cost. S3 Versioning preserves previous object versions for recovery."],
        B: ["Amazon S3 Versioning","The delete marker becomes the current version after a standard delete. Retained earlier versions can be retrieved. Deleting an identified version permanently removes that version."],
        C: ["Amazon S3 lifecycle configuration","Lifecycle rules transition or expire objects and can expire older versions. Recovery depends on versions still existing."],
        D: ["Amazon S3 Transfer Acceleration (Amazon S3TA)","Transfer Acceleration optimizes long-distance transfers between clients and an S3 bucket."],
      },
      note: "With S3 Versioning enabled, deleting an object without a version ID adds a delete marker. Earlier versions remain available, and removing the delete marker can make the previous version current again.",
    },
    highlights: { "pt-BR": ["recuperar um objeto","sem indicar o ID da versão"], en: ["recover an object","did not specify a version ID"] },
  },
  27: {
    en: {
      prompt: "Which Amazon Route 53 routing policy would you use when you want to route your traffic in an active-passive configuration?",
      options: {
        A: ["Simple routing","Simple routing is the standard policy for a single DNS record with one or more values. Active-passive behavior uses primary and secondary failover records."],
        B: ["Latency-based routing","Latency-based routing chooses the AWS Region expected to provide the lowest latency. Its selection criterion is latency."],
        C: ["Weighted routing","Weighted routing distributes DNS responses according to relative weights assigned to records."],
        D: ["Failover routing","Failover routing represents an active-passive arrangement. Route 53 uses health information to determine when to reply with the secondary record."],
      },
      note: "Use failover routing with a primary and secondary record. With the relevant health checks configured, Route 53 can answer DNS queries with the secondary resource when the primary is unhealthy.",
    },
    highlights: { "pt-BR": ["política de roteamento","configuração ativo-passivo"], en: ["routing policy","active-passive configuration"] },
  },
  28: {
    en: {
      prompt: "An enterprise is developing a roadmap for its cloud adoption journey and wants to ensure its IT investments align with business objectives and deliver measurable value. Which perspective of the AWS Cloud Adoption Framework (CAF) addresses the strategy management capability?",
      options: {
        A: ["Platform Perspective","Platform covers capabilities such as architecture and platform engineering to build and deliver cloud workloads."],
        B: ["Governance Perspective","Governance covers capabilities such as program management, risk management, and cloud financial management. Strategy management belongs to the Business perspective."],
        C: ["Operations Perspective","Operations includes capabilities that help maintain service levels, such as performance and capacity management."],
        D: ["Business Perspective","Strategy management is listed under Business. It helps select and prioritize cloud initiatives that advance business goals."],
      },
      note: "In the AWS CAF, Strategy management is a foundational capability of the Business perspective. It connects cloud transformation choices and investments to intended business outcomes.",
    },
    highlights: { "pt-BR": ["objetivos de negócios","capacidade de gestão estratégica"], en: ["business objectives","strategy management capability"] },
  },
  29: {
    en: {
      prompt: "Which of the following are budget types that can be created in AWS Budgets? (Select three)",
      options: {
        A: ["Resource budget","AWS Budgets can scope cost and usage using filters where supported. The documented types are Cost, Usage, Reservation, and Savings Plans."],
        B: ["Hardware budget","Spending associated with infrastructure services can be tracked with a cost budget. Hardware is outside the list of budget types."],
        C: ["Reservation budget","A reservation budget can track how much of a reservation is used or how much eligible usage is covered by reservations."],
        D: ["Cost budget","A cost budget tracks spending against a configured amount."],
        E: ["Software budget","Software-related charges can be monitored through a suitably scoped cost budget. Software is outside the list of budget types."],
        F: ["Usage budget","A usage budget tracks consumption in a usage unit, for example instance hours."],
      },
      note: "Cost, Usage, and Reservation are the three supported categories among these options. AWS Budgets also offers a Savings Plans category. Reservation and Savings Plans budgets can each track utilization or coverage.",
    },
    highlights: { "pt-BR": ["tipos de orçamento","Selecione três"], en: ["budget types","Select three"] },
  },
  30: {
    en: {
      prompt: "An e-commerce company wants development and production to be billed independently, with a separate payer and invoice for each environment. The company can manage AWS accounts without a shared payer. Which option meets these requirements?",
      options: {
        A: ["Tag all resources in the AWS account as either development or production. Then use the tags to create separate invoices","Cost allocation tags group charges for reports and cost analysis within the same billing structure. They do not establish additional payer accounts."],
        B: ["Use AWS Cost Explorer to create separate invoices for development and production environments","Cost Explorer analyzes and visualizes usage and spending. Issuing invoices and assigning payers are billing functions."],
        C: ["Use AWS Organizations to create separate invoices for development and production environments","Organizations normally centralizes payment through the management account. Invoice units can split invoiced charges within the organization, but they preserve a common payer."],
        D: ["Create separate, independently billed AWS accounts for development and production to receive separate invoices","Separate accounts outside a common billing arrangement let each environment use its own payer and receive its own invoice for applicable charges."],
      },
      note: "Use independently billed AWS accounts for development and production. Consolidated billing in an AWS organization uses a management account as the payer. AWS Invoice Configuration can split invoices using invoice units within a payer, which remains a shared payer arrangement.",
    },
    highlights: { "pt-BR": ["faturamento independente","um pagador e uma fatura próprios"], en: ["billed independently","a separate payer and invoice"] },
  },
  31: {
    en: {
      prompt: "Which of the following AWS entities provides the information required to launch an Amazon Elastic Compute Cloud (Amazon EC2) instance?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS provides block storage. An EBS-backed AMI references EBS snapshots and carries image configuration in addition to stored volume content."],
        B: ["Amazon Machine Image (AMI)","An AMI supplies the software image and specifies the block device mapping used to launch the instance."],
        C: ["Amazon Elastic File System (Amazon EFS)","EFS provides a managed shared file system that compatible EC2 instances can mount. The instance image comes from an AMI."],
        D: ["AWS Lambda","Lambda runs application code in functions on managed infrastructure. EC2 uses AMIs for its virtual machine images."],
      },
      note: "An Amazon Machine Image supplies the source image and block device mapping for an EC2 instance. Other launch choices include the instance type, network settings, and security groups.",
    },
    highlights: { "pt-BR": ["informações necessárias para iniciar","Amazon Elastic Compute Cloud (Amazon EC2)"], en: ["information required to launch","Amazon Elastic Compute Cloud (Amazon EC2)"] },
  },
  32: {
    en: {
      prompt: "According to the AWS Shared Responsibility Model, which of the following are the responsibilities of the customer? (Select two)",
      options: {
        A: ["Managing AWS personnel access controls for the underlying AWS-operated infrastructure","AWS manages access controls for personnel operating AWS infrastructure. Customers manage protections and access policies for the data and workloads they control."],
        B: ["Patching and updating the guest operating system of an Amazon Elastic Compute Cloud (Amazon EC2) instance","With EC2, the customer maintains the guest operating system, including patches and updates. AWS maintains the host infrastructure and virtualization layer."],
        C: ["AWS Global Network Security","AWS is responsible for the network infrastructure that operates the cloud. Customers secure the networks they configure for their own workloads."],
        D: ["Compliance validation of Cloud infrastructure","AWS is responsible for compliance of the underlying cloud infrastructure. Customers validate compliance requirements that apply to their own use of AWS."],
        E: ["Managing IAM users and roles","The customer manages the identities and permissions used to access its AWS resources, including IAM users and roles."],
      },
      note: "For EC2, the customer manages the guest operating system, including its security patches. The customer also manages its AWS account identities and permissions. AWS operates and secures the underlying cloud infrastructure.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","responsabilidade do cliente"], en: ["Shared Responsibility Model","responsibilities of the customer"] },
  },
  33: {
    en: {
      prompt: "A research firm with existing access to all listed services needs a managed enterprise search index for its collection of patents and documents, including PDFs, text files, and Word documents. Which AWS service is designed to index those documents and return relevant results?",
      options: {
        A: ["Amazon Personalize","Personalize generates personalized recommendations and rankings, such as for products or content. Enterprise document indexing is the Kendra capability in this scenario."],
        B: ["Amazon Lex","Lex builds conversational voice and text interfaces. A conversation can integrate with a search service, which provides the underlying index."],
        C: ["Amazon Kendra","Existing Kendra customers can use its managed search indexes and retrieve relevant results from supported sources and document formats."],
        D: ["Amazon Comprehend","Comprehend extracts information such as entities, key phrases, and sentiment from text. This can enrich documents for a separate search index."],
      },
      note: "Amazon Kendra indexes supported documents and provides enterprise search for existing customers. AWS placed Kendra in maintenance mode in June 2026 and closed it to new customers on July 30, 2026. AWS points new search applications to Amazon Bedrock Managed Knowledge Base for similar capabilities.",
    },
    highlights: { "pt-BR": ["acesso prévio","índice de busca corporativa gerenciado"], en: ["existing access","managed enterprise search index"] },
  },
  34: {
    en: {
      prompt: "Which statements are correct about an Amazon EC2 Auto Scaling group configured with a dynamic scaling policy that adjusts the number of instances? (Select two)",
      options: {
        A: ["Auto Scaling group scales out and adds more number of Amazon EC2 instances to match an increase in demand","A scale-out action increases desired capacity and launches instances as needed within the configured maximum."],
        B: ["Auto Scaling group scales in and reduces the number of Amazon EC2 instances to match a decrease in demand","A scale-in action decreases desired capacity and terminates instances as needed within the configured minimum."],
        C: ["The group can scale in below its configured minimum capacity whenever demand drops","Dynamic scaling adjusts desired capacity between the configured minimum and maximum. The minimum is the capacity floor for that policy."],
        D: ["Auto Scaling group scales down and downgrades to a less powerful Amazon EC2 instance to match a decrease in demand","Decreasing the size of individual instances is vertical scaling. A scale-in action under the policy described adjusts instance count."],
        E: ["Auto Scaling group scales up and upgrades to a more powerful Amazon EC2 instance to match an increase in demand","A scale-out action under the policy described adds instances. An instance refresh with an updated launch template is a way to replace instances with another type."],
      },
      note: "An EC2 Auto Scaling group adjusts desired capacity within its minimum and maximum limits. Scaling out adds instances. Scaling in removes instances. Updating instance types is a separate configuration and replacement operation.",
    },
    highlights: { "pt-BR": ["política de escalabilidade dinâmica","número de instâncias","Selecione duas"], en: ["dynamic scaling policy","number of instances","Select two"] },
  },
  35: {
    en: {
      prompt: "A customer is running a comparative study of pricing models of Amazon EFS and Amazon Elastic Block Store (Amazon EBS) that are used with the Amazon EC2 instances that host the application. Which of the following statements are correct regarding this use-case? (Select two)",
      options: {
        A: ["With AWS Backup, you pay only for the amount of Amazon Elastic File System (Amazon EFS) backup storage you use in a month, you need not pay for restoring this data","AWS Backup prices EFS backup storage and the amount of data restored separately."],
        B: ["In the standard tier, after the first Amazon EBS snapshot, subsequent snapshots of the same volume are incremental and add storage charges for new or changed blocks.","The volume’s provisioned size is separate from snapshot storage. Blocks still referenced by other snapshots remain stored when a snapshot is deleted."],
        C: ["Amazon EBS snapshot storage charges always equal the rate charged for the volume’s currently provisioned capacity.","Billed storage corresponds to the blocks retained across the snapshots. A volume can stay the same size while snapshots accumulate versions of its blocks."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2) data transfer charges will apply for all Amazon Elastic Block Store (Amazon EBS) direct APIs for Snapshots","Direct APIs have their own rates. Additional EC2 transfer charges may apply for external or cross-Region transfers."],
        E: ["Reads and writes to data in the Amazon EFS Infrequent Access storage class incur a data access charge.","A charge based on the amount of EFS IA data read or written is added to the storage charge."],
      },
      note: "In the EBS standard snapshot tier, the first snapshot captures all written blocks, and later snapshots add new or changed blocks. Archiving an incremental snapshot converts it to a full snapshot. EFS Infrequent Access charges for the amount of data read or written.",
    },
    highlights: { "pt-BR": ["modelos de preços","Amazon EFS e do Amazon Elastic Block Store (Amazon EBS)"], en: ["pricing models","Amazon EFS and Amazon Elastic Block Store (Amazon EBS)"] },
  },
  36: {
    en: {
      prompt: "What is the primary benefit of deploying an Amazon Relational Database Service (Amazon RDS) read replica to offload read traffic from the primary database in the same AWS Region?",
      options: {
        A: ["Read Replica enhances database availability","A replica can supplement an availability strategy. The scenario asks about distributing read queries. In an RDS Multi-AZ instance with one standby, the service automatically fails over to that standby."],
        B: ["Read Replica protects the database from a regional failure","A replica in the same Region is exposed to the loss of that Region. Replicas in another Region can be promoted as part of a recovery plan."],
        C: ["Read Replica improves database scalability","The application can send read queries to one or more replicas, freeing capacity on the primary database."],
        D: ["Read Replica reduces database usage costs","The replica incurs its own instance and storage charges. The direct benefit in this scenario is increased read capacity."],
      },
      note: "A read replica is another instance that receives changes asynchronously and serves read queries. Distributing queries across instances increases read capacity. A Multi-AZ RDS DB instance with one synchronous standby supports automatic failover. A cross-Region replica can be part of a disaster recovery plan.",
    },
    highlights: { "pt-BR": ["réplica de leitura","retirar tráfego de leitura","na mesma região da AWS"], en: ["read replica","offload read traffic","in the same AWS Region"] },
  },
  37: {
    en: {
      prompt: "A startup has just moved its IT infrastructure to AWS Cloud. The CTO would like to receive detailed reports that break down the startup's AWS costs by the hour in an Amazon Simple Storage Service (Amazon S3) bucket. As a Cloud Practitioner, which AWS service would you recommend for this use-case?",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer visualizes and analyzes costs by filter and time range. The requirement is to deliver detailed cost and usage exports directly to S3."],
        B: ["AWS Cost and Usage Report 2.0 (CUR 2.0) through AWS Data Exports","CUR 2.0 can use hourly granularity and deliver billing data to an S3 bucket."],
        C: ["AWS Budgets","AWS Budgets tracks cost or usage targets and can send threshold alerts. CUR 2.0 delivers the detailed billing data requested."],
        D: ["AWS Pricing Calculator","The calculator estimates the cost of a planned setup. CUR 2.0 reports record observed costs and usage."],
      },
      note: "Configure a Cost and Usage Report 2.0 (CUR 2.0) export to an S3 bucket and select hourly granularity. Each hour is a unit for breaking down cost and usage data. AWS refreshes the export on a daily cadence.",
    },
    highlights: { "pt-BR": ["relatórios detalhados","discriminados por hora","bucket do Amazon Simple Storage Service (Amazon S3)"], en: ["detailed reports","by the hour","Amazon Simple Storage Service (Amazon S3) bucket"] },
  },
  38: {
    en: {
      prompt: "Which of the following are correct statements regarding the AWS Shared Responsibility Model? (Select two)",
      options: {
        A: ["Configuration management, including configuration of AWS infrastructure devices, is exclusively the customer's responsibility.","AWS configures its infrastructure devices. The customer configures their guest systems, applications, and service settings as applicable."],
        B: ["For a service like Amazon EC2, that falls under Infrastructure as a Service (IaaS), AWS is responsible for maintaining guest operating system","The customer maintains their instances’ guest operating systems, including updates and security patches."],
        C: ["AWS is responsible for training AWS and customer employees on AWS products and services","AWS trains its own employees, and each customer is responsible for training their employees."],
        D: ["AWS is responsible for Security 'of' the Cloud","AWS secures the hardware, networks, virtualization, and facilities that support the cloud offering."],
        E: ["For abstracted services like Amazon S3, AWS operates the infrastructure layer, the operating system, and platforms","AWS runs the underlying stack. The customer manages access to and protection options for their data."],
      },
      note: "AWS protects the infrastructure that runs the cloud. The customer secures their data, identities, and service configurations. For an EC2 instance, the customer also administers the guest OS. In services like S3, AWS operates the underlying operating system and platform.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada da AWS","Selecione duas"], en: ["AWS Shared Responsibility Model","Select two"] },
  },
  39: {
    en: {
      prompt: "A financial services enterprise plans to enable multi-factor authentication (MFA) for IAM users. Its employees need to generate six-digit time-based codes in an existing smartphone app without carrying a separate hardware token. Which option meets these requirements?",
      options: {
        A: ["Hardware Multi-Factor Authentication (MFA) device","A hardware TOTP token generates the codes but requires a separate device."],
        B: ["Passkey","A passkey uses FIDO authentication and can be stored on a phone. The user confirms authentication with a method such as biometrics or a PIN without entering a six-digit TOTP code."],
        C: ["U2F security key","This option describes a hardware security key. FIDO keys use public-key cryptography instead of asking the user to enter a time-based code."],
        D: ["Virtual Multi-Factor Authentication (MFA) device","The authenticator app generates the six-digit TOTP code during sign-in without a separate hardware token."],
      },
      note: "A virtual MFA authenticator generates time-based one-time passwords (TOTP) in an application. The requirement to enter a code and avoid a separate token determines the choice. In other scenarios, AWS recommends phishing-resistant methods such as passkeys and security keys whenever possible.",
    },
    highlights: { "pt-BR": ["autenticação multifator (MFA)","códigos temporários de seis dígitos","aplicativo já instalado no celular"], en: ["multi-factor authentication (MFA)","six-digit time-based codes","existing smartphone app"] },
  },
  40: {
    en: {
      prompt: "A company has a static website hosted on an Amazon Simple Storage Service (Amazon S3) bucket in an AWS Region in Asia. Although most of its users are in Asia, now it wants to drive growth globally. How can it improve the global performance of its static website?",
      options: {
        A: ["Use Amazon S3 Transfer Acceleration (Amazon S3TA) to improve the performance of your website","The service accelerates object transfers between clients and a bucket through a transfer endpoint. Edge caching for website delivery is a CloudFront feature."],
        B: ["Use AWS Web Application Firewall (AWS WAF) to improve the performance of your website","AWS WAF applies security rules to HTTP(S) traffic. The CDN handles content distribution and caching."],
        C: ["Use AWS CloudFormation to improve the performance of your website","CloudFormation provisions resources from templates. A template can create a distribution, but CloudFront delivers its content."],
        D: ["Use Amazon CloudFront to improve the performance of your website","The distribution uses the edge network to deliver HTML, images, and other files to users around the world."],
      },
      note: "CloudFront is a content delivery network (CDN). It can use an S3 bucket as its origin and serve objects from caches on the edge network. CloudFront contacts the origin when requested content is unavailable in cache.",
    },
    highlights: { "pt-BR": ["hospeda um site estático","em uma região da AWS na Ásia","no mundo todo"], en: ["static website hosted","in an AWS Region in Asia","global performance"] },
  },
  41: {
    en: {
      prompt: "Which of the following AWS storage options provide block devices directly to Amazon EC2 instances? (Select two)",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates containers. ECS tasks can use a volume provided by EBS."],
        B: ["Amazon Elastic File System (Amazon EFS)","Amazon EFS presents a file system accessed over NFS."],
        C: ["Instance Store","Instance store provides local blocks on disks physically attached to the host of instance types that offer this storage."],
        D: ["Amazon Elastic Block Store (Amazon EBS)","An EC2 instance can attach an EBS volume as a block device and format it as needed."],
        E: ["Amazon Simple Storage Service (Amazon S3)","S3 stores objects in buckets. Its access model is object based even when a client presents the data as files."],
      },
      note: "EC2 Instance Store is local block storage for temporary data. EBS presents an attached block volume that can persist when the instance stops. EFS provides shared files, and S3 stores objects in buckets.",
    },
    highlights: { "pt-BR": ["dispositivos de bloco","diretamente a instâncias Amazon EC2"], en: ["block devices","directly to Amazon EC2 instances"] },
  },
  42: {
    en: {
      prompt: "An AWS user is trying to launch an Amazon Elastic Compute Cloud (Amazon EC2) instance in a given region. What is the region-specific constraint that the Amazon Machine Image (AMI) must meet so that it can be used for this Amazon Elastic Compute Cloud (Amazon EC2) instance?",
      options: {
        A: ["An Amazon Machine Image (AMI) is a global entity, so the region is not applicable","An AMI and its ID belong to a Region. A copy created in another Region has a different ID."],
        B: ["You must use an Amazon Machine Image (AMI) from the same region as that of the Amazon EC2 instance. The region of the Amazon Machine Image (AMI) has no bearing on the performance of the Amazon EC2 instance","The AMI’s scope is a launch requirement. After copying an eligible image, use the copy in the Region where the instance will start."],
        C: ["You should use an Amazon Machine Image (AMI) from the same region, as it improves the performance of the Amazon EC2 instance","Using an AMI available in the same Region is a launch requirement. That rule applies regardless of instance performance."],
        D: ["You can use an Amazon Machine Image (AMI) from a different region, but it degrades the performance of the Amazon EC2 instance","To use that image, first make a copy available in the destination Region. The instance launches from the regional image."],
      },
      note: "An AMI is regional. The image must be available in the destination Region to launch the instance. You can copy an eligible AMI to another Region, where the copy gets its own identifier.",
    },
    highlights: { "pt-BR": ["iniciar uma instância","restrição regional","imagem de máquina da Amazon (AMI)"], en: ["launch an Amazon Elastic Compute Cloud (Amazon EC2) instance","region-specific constraint","Amazon Machine Image (AMI)"] },
  },
  43: {
    en: {
      prompt: "Which AWS networking resource connects workloads in a VPC privately to Amazon S3 without requiring an internet gateway or a NAT gateway?",
      options: {
        A: ["AWS Direct Connect","Direct Connect establishes dedicated connectivity from external networks to AWS. It can carry traffic to interface endpoints, but private access from the VPC to S3 uses the appropriate endpoint."],
        B: ["Amazon API Gateway","API Gateway creates and publishes APIs. A VPC endpoint provides the private network path requested for S3."],
        C: ["AWS Transit Gateway","Transit Gateway acts as a central router between networks and VPCs. It can carry traffic between VPCs to an interface endpoint, which remains the access point to S3."],
        D: ["VPC Endpoint","A VPC endpoint provides access to S3 over the AWS network. For workloads in the same VPC accessing S3 in the same Region, a gateway endpoint is an option."],
      },
      note: "S3 supports gateway and interface endpoints. A gateway endpoint uses the VPC route table and supports local traffic to S3 without an internet gateway or NAT. An interface endpoint uses private IP addresses through AWS PrivateLink and can also serve topologies that reach S3 from other connected networks.",
    },
    highlights: { "pt-BR": ["em uma VPC de forma privada ao Amazon S3","sem exigir um internet gateway ou um NAT gateway"], en: ["in a VPC privately to Amazon S3","without requiring an internet gateway or a NAT gateway"] },
  },
  44: {
    en: {
      prompt: "Which of the following criteria are used to price standard on-demand AWS Lambda invocations? (Select two)",
      options: {
        A: ["The language runtime of the AWS Lambda function","The language can affect observed duration. AWS sets standard compute rates using criteria such as memory and architecture independent of programming language."],
        B: ["The time it takes for the AWS Lambda function to execute","Billed duration is combined with allocated memory to calculate compute in GB-seconds."],
        C: ["The number of lines of code for the AWS Lambda function","The compute meter uses billed duration and memory. Two functions with the same number of lines can consume different amounts of compute."],
        D: ["The size of the deployment package for the AWS Lambda function","Standard invocation billing is based on the request and compute consumed. Deployment package size can affect initialization, which is a factor in duration."],
        E: ["Number of requests for the AWS Lambda function","Billable invocations accrue requests. Request charges are separate from duration charges."],
      },
      note: "Standard Lambda billing includes request count and billed duration, rounded up to the next millisecond. Compute cost combines duration with allocated memory and the applicable architecture rate. Optional features can add other charges.",
    },
    highlights: { "pt-BR": ["cobrança padrão","invocações sob demanda do AWS Lambda"], en: ["price standard on-demand","AWS Lambda invocations"] },
  },
  45: {
    en: {
      prompt: "An AWS hardware failure has impacted one of your Amazon Elastic Block Store (Amazon EBS) volumes. Which AWS service will alert you of the affected resources and provide a remedial action?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty looks for threats and suspicious activity. The scenario concerns an infrastructure incident reported by AWS."],
        B: ["AWS Trusted Advisor","Trusted Advisor recommends improvements for the account environment. AWS operational events affecting an identified resource appear in AWS Health."],
        C: ["AWS Health Dashboard – Your account health","The account view shows events such as the hardware failure in the scenario and includes information about affected resources and recommended actions when available."],
        D: ["AWS Config","AWS Config records configurations and evaluates resource rules. AWS Health is the dashboard for AWS events and communications affecting the account."],
      },
      note: "The account health view in the AWS Health Dashboard shows account-specific AWS events, the resources identified as affected, and event details including applicable guidance. The public service health view shows broader events.",
    },
    highlights: { "pt-BR": ["falha de hardware na AWS","um dos seus volumes do Amazon Elastic Block Store (Amazon EBS)","quais recursos foram afetados"], en: ["AWS hardware failure","one of your Amazon Elastic Block Store (Amazon EBS) volumes","affected resources"] },
  },
  46: {
    en: {
      prompt: "How can a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances remain available during the loss of one Availability Zone while staying in a single AWS Region?",
      options: {
        A: ["Deploy the Amazon Elastic Compute Cloud (Amazon EC2) instances across different Availability Zones (AZ) in the same AWS Region","With instances in isolated zones, healthy zones can keep serving traffic during a zone failure."],
        B: ["Deploy the Amazon Elastic Compute Cloud (Amazon EC2) instances across different AWS Regions of the same Availability Zone (AZ)","An Availability Zone belongs to a single AWS Region."],
        C: ["Deploy the Amazon Elastic Compute Cloud (Amazon EC2) instances in the same Availability Zone (AZ) across two different AWS Regions","An Availability Zone is part of one Region. Similarly named zones in different Regions are distinct locations."],
        D: ["Deploy the Amazon Elastic Compute Cloud (Amazon EC2) instances in the same Availability Zone (AZ) of an AWS Region","Multiple instances in the same zone can tolerate some instance failures. An outage of the entire zone can still affect the whole fleet."],
      },
      note: "A Region contains separate, isolated Availability Zones. Distribute instances across zones and size the fleet so healthy zones can serve demand if one zone becomes unavailable.",
    },
    highlights: { "pt-BR": ["perda de uma zona de disponibilidade","em uma única região da AWS"], en: ["loss of one Availability Zone","staying in a single AWS Region"] },
  },
  47: {
    en: {
      prompt: "A company that is already eligible to order AWS devices for offline data migration needs to move a large volume of on-premises data to AWS. The remote site has too little bandwidth to meet the deadline. Which option lets the company ship an AWS device containing the data?",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides a dedicated network link. The requirement is for offline data transport."],
        B: ["AWS Snowball Edge","The device can transport large volumes for import to AWS without sending the data over the limited network link."],
        C: ["AWS Transit Gateway","Transit Gateway is a central router for connecting VPCs and on-premises networks. It forwards traffic over networks."],
        D: ["AWS Virtual Private Network (VPN)","A VPN establishes secure network connectivity. Data transfer through the tunnel depends on available bandwidth."],
      },
      note: "AWS Snowball Edge lets customers copy data to a device and ship it for import into Amazon S3. Since November 7, 2025, the device has been available only to existing customers of the service.",
    },
    highlights: { "pt-BR": ["migração offline","largura de banda do local remoto","enviar um dispositivo da AWS"], en: ["offline data migration","too little bandwidth","ship an AWS device"] },
  },
  48: {
    en: {
      prompt: "Which of the following are recommended best practices for AWS Identity and Access Management (AWS IAM) service? (Select two)",
      options: {
        A: ["Grant maximum privileges to avoid assigning privileges again","Start with only the permissions needed for the work and expand the scope as needed."],
        B: ["Create a minimum number of accounts and share these account credentials among employees","Each person should have their own identity. Federation facilitates temporary access and lets you attribute actions to the responsible person."],
        C: ["Update IAM user access keys when needed for use cases that require long-term credentials.","This recommendation applies when long-term keys are necessary, such as when updating credentials after an employee leaves. AWS generally recommends temporary credentials."],
        D: ["Share AWS account root user access keys with other administrators","Protect root credentials and avoid creating root access keys. Administrators should use their own identities with appropriate permissions."],
        E: ["Require multi-factor authentication (MFA) for human users.","MFA adds proof of identity. For federated users, the identity provider can enforce that control."],
      },
      note: "Grant least privilege, protect human identities with MFA, and prefer temporary credentials such as those issued through federation or IAM roles. When a legitimate use case requires long-term access keys, update them when needed.",
    },
    highlights: { "pt-BR": ["práticas são recomendadas","AWS Identity and Access Management (AWS IAM)"], en: ["recommended best practices","AWS Identity and Access Management (AWS IAM)"] },
  },
  49: {
    en: {
      prompt: "Under the AWS customer security testing policy, which term describes a customer-led security assessment of its own workloads on eligible AWS services without prior approval from AWS?",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager stores and manages secrets such as passwords and credentials. The question asks for an assessment category defined in the policy."],
        B: ["Amazon Inspector","Inspector delivers automated vulnerability management for supported resources. The question asks for the practice that AWS policy authorizes for customers under specific conditions."],
        C: ["Network Stress Testing","Stress testing measures how an application or network handles load. It has its own policy, and the scenario asks for the category of security assessment of customer resources."],
        D: ["Penetration Testing","The policy calls the described category penetration testing and lists the conditions under which a customer may assess their own eligible resources."],
      },
      note: "AWS policy permits customer penetration testing against the customer’s own resources on eligible services and for eligible activities under the applicable terms. That authorization covers customer resources. AWS infrastructure and services themselves are outside that scope.",
    },
    highlights: { "pt-BR": ["política de testes de segurança para clientes da AWS","suas próprias cargas de trabalho","serviços elegíveis"], en: ["AWS customer security testing policy","its own workloads","eligible AWS services"] },
  },
  50: {
    en: {
      prompt: "A research lab runs scientific computations on Amazon EC2 instances and wants a rebuildable cache on disks physically attached to the host. The cached data does not need to survive an instance stop or termination. Which storage option fits?",
      options: {
        A: ["Instance Store","Storage comes from the host’s local physical disks. Because the cache results can be rebuilt, losing them after a stop is acceptable."],
        B: ["Amazon Elastic Block Store (Amazon EBS)","An EBS volume can satisfy persistent cache requirements. In this scenario, the need for disks physically attached to the host selects instance store."],
        C: ["Amazon Elastic File System (Amazon EFS)","EFS offers a managed network file system. The scenario calls for storage local to the host."],
        D: ["Amazon Simple Storage Service (Amazon S3)","S3 stores objects in buckets accessed over the network. The requirement is to use the instance’s local disks."],
      },
      note: "EC2 Instance Store offers local blocks for buffers, caches, and intermediate data on supported instance types. Its data is lost on instance stop or termination. EBS offers network-attached blocks and is suitable when data must persist beyond a stop.",
    },
    highlights: { "pt-BR": ["cache reconstruível","discos fisicamente conectados ao host","parada ou encerrada"], en: ["rebuildable cache","disks physically attached to the host","instance stop or termination"] },
  },
  51: {
    en: {
      prompt: "A financial services company stores data in Amazon S3 and must keep copies in two specified AWS Regions. The company wants newly written eligible objects to replicate automatically without managing custom copy jobs. Which option meets these requirements with the least operational effort?",
      options: {
        A: ["Run a daily job on an Amazon Elastic Compute Cloud (Amazon EC2) instance to copy objects into another Region","The job requires provisioning capacity and operating the copy and retry logic. Native S3 replication covers the requirement automatically."],
        B: ["Use S3 same-region replication (S3 SRR) to replicate data between distant AWS Regions","SRR replicates between buckets in the same Region. For a source and destination in different Regions, use CRR."],
        C: ["For every new object, trigger an AWS Lambda function to write data into a bucket in another AWS Region","Notifications can invoke Lambda, but the team would have to maintain copy logic and handle failures. S3 provides the replication workflow as a managed feature."],
        D: ["Use S3 cross-region replication (S3 CRR) to replicate data between distant AWS Regions","A rule sets up continuous replication of newly written eligible objects between versioned buckets in separate Regions, with S3 managing the operation."],
      },
      note: "S3 Cross-Region Replication (CRR) applies rules to newly written eligible objects and copies them asynchronously to a bucket in another Region. Both source and destination must have versioning enabled. For preexisting objects, S3 Batch Replication is available.",
    },
    highlights: { "pt-BR": ["duas regiões específicas da AWS","novos objetos elegíveis","sem gerenciar tarefas de cópia personalizadas"], en: ["two specified AWS Regions","newly written eligible objects","without managing custom copy jobs"] },
  },
  52: {
    en: {
      prompt: "Which of the following statements are CORRECT regarding security groups and network access control lists (network ACL)? (Select two)",
      options: {
        A: ["A security group contains a numbered list of rules and evaluates these rules in the increasing order while deciding whether to allow the traffic","Security groups have allow rules, and any applicable allow rule can permit the traffic."],
        B: ["A security group is stateful, that is, it automatically allows the return traffic","Connection tracking automatically allows replies for tracked flows even when rules in the opposite direction do not explicitly permit them."],
        C: ["A security group is stateless, that is, the return traffic must be explicitly allowed","A security group uses connection state to permit tracked return traffic. A subnet network ACL requires matching inbound and outbound rules."],
        D: ["A network access control list (network ACL) is stateful, that is, it automatically allows the return traffic","A network ACL evaluates traffic independently in each direction. Return traffic also needs an allow rule."],
        E: ["A network access control list (network ACL) contains a numbered list of rules and evaluates these rules in the increasing order while deciding whether to allow the traffic","The ACL starts with the lowest rule number. The first matching rule determines whether traffic is allowed or denied."],
      },
      note: "Security groups apply to network interfaces and track connection state. At the subnet boundary, the stateless network ACL decides based on the first numbered rule that matches the traffic.",
    },
    highlights: { "pt-BR": ["grupos de segurança","listas de controle de acesso à rede","Selecione duas"], en: ["security groups","network access control lists","Select two"] },
  },
  53: {
    en: {
      prompt: "A company that can already order AWS devices for offline data transfer needs to migrate databases and bulk data from its on-premises environment to AWS. Which services specialize in these migrations? (Select two)",
      options: {
        A: ["AWS Transit Gateway","Transit Gateway connects VPCs and on-premises networks through a hub. This connectivity can support a migration performed by another service."],
        B: ["AWS Site-to-Site VPN","It creates encrypted tunnels between the customer network and AWS. Moving the data requires a separate tool or process."],
        C: ["AWS Database Migration Service (AWS DMS)","It migrates data between supported database sources and targets and can replicate changes during the transition."],
        D: ["AWS Snowball","Snowball Edge supports copying large volumes to a device that is physically shipped. This option applies to the eligible customer in the scenario."],
        E: ["AWS Direct Connect","It establishes dedicated connectivity to AWS. The customer can use migration services to transfer data over the link."],
      },
      note: "AWS DMS moves data between supported source and target databases. AWS Snowball Edge transports large volumes on a physical device for eligible accounts. AWS offers options such as AWS DataSync and AWS Data Transfer Terminal for new customers.",
    },
    highlights: { "pt-BR": ["migrar bancos de dados e grandes volumes de dados","ambiente local para a AWS","Selecione duas"], en: ["migrate databases and bulk data","on-premises environment to AWS","Select two"] },
  },
  54: {
    en: {
      prompt: "Which AWS service is designed as a managed data warehouse for online analytical processing (OLAP) with complex SQL queries over large datasets?",
      options: {
        A: ["Amazon ElastiCache","It provides in-memory stores for low-latency use cases such as caching and sessions."],
        B: ["Amazon DynamoDB","It provides a key-value and document NoSQL database built for fast item operations."],
        C: ["Amazon Redshift","The managed data warehouse runs analytical SQL queries over large datasets using parallel processing and columnar storage."],
        D: ["Amazon Relational Database Service (Amazon RDS)","It manages relational database engines commonly used for application transactions. Redshift is the service built for large-scale data warehousing."],
      },
      note: "Amazon Redshift is designed for large-scale analytics and uses columnar storage and parallel processing to execute analytical SQL queries.",
    },
    highlights: { "pt-BR": ["data warehouse gerenciado","processamento analítico online (OLAP)","consultas SQL complexas"], en: ["managed data warehouse","online analytical processing (OLAP)","complex SQL queries"] },
  },
  55: {
    en: {
      prompt: "An IT company wants to centralize server and application log files from its Amazon EC2 instances and on-premises servers without maintaining custom forwarding code. Which option is the MOST effective?",
      options: {
        A: ["Use AWS Lambda to send log data from Amazon Elastic Compute Cloud (Amazon EC2) instance as well as on-premises servers to Amazon CloudWatch Logs","A Lambda function can process events or logs that have already arrived. The CloudWatch agent offers file collection from both environments without custom code."],
        B: ["Use Amazon CloudWatch Logs for the Amazon Elastic Compute Cloud (Amazon EC2) instance and AWS CloudTrail for the on-premises servers","CloudTrail records AWS account activity. Log files from on-premises servers can be sent through the CloudWatch agent."],
        C: ["Use AWS CloudTrail for the Amazon Elastic Compute Cloud (Amazon EC2) instance and Amazon CloudWatch Logs for the on-premises servers","EC2 API calls can appear in CloudTrail. Operating system and application log files are collected by the agent on the server."],
        D: ["Use Amazon CloudWatch Logs for both the Amazon Elastic Compute Cloud (Amazon EC2) instance and the on-premises servers","The agent can run on both types of servers and send files to CloudWatch Logs log groups, where the team configures retention and runs queries."],
      },
      note: "The unified CloudWatch agent can collect log files on EC2 instances and on-premises servers and send them to CloudWatch Logs. CloudTrail records AWS account and API activity.",
    },
    highlights: { "pt-BR": ["arquivos de log de servidores e aplicações","instâncias Amazon EC2 e servidores locais","sem manter código próprio para o envio"], en: ["server and application log files","Amazon EC2 instances and on-premises servers","without maintaining custom forwarding code"] },
  },
  56: {
    en: {
      prompt: "A medical device company needs to retain historical objects for 10 years. The data is rarely retrieved, and a restore taking up to 48 hours is acceptable. Which option provides the lowest-cost Amazon S3 storage class for this workload?",
      options: {
        A: ["Amazon S3 Glacier Flexible Retrieval","It serves archival use cases with faster retrieval options. Deep Archive has a lower storage cost for rarely accessed objects."],
        B: ["Amazon Elastic File System (Amazon EFS)","It provides shared NFS file storage. The question calls for an S3 object storage class."],
        C: ["AWS Storage Gateway","It connects on-premises applications to AWS storage. Tape Gateway can archive virtual tapes. The requested object storage class is part of Amazon S3."],
        D: ["Amazon S3 Glacier Deep Archive","It is the lowest-cost S3 storage class, designed for data retained for many years and rarely restored."],
      },
      note: "S3 Glacier Deep Archive is designed for long-term retention of rarely retrieved objects. Retrieval requires a restore request and can take up to 48 hours with bulk retrieval.",
    },
    highlights: { "pt-BR": ["manter objetos históricos por 10 anos","raramente são recuperados","classe do Amazon S3 com menor custo de armazenamento"], en: ["retain historical objects for 10 years","rarely retrieved","lowest-cost Amazon S3 storage class"] },
  },
  57: {
    en: {
      prompt: "Which statement describes where Amazon EC2 instances can access a Regional Amazon EFS file system when the required private network connectivity and mount settings are in place?",
      options: {
        A: ["EC2 instances can access files on an Amazon Elastic File System (Amazon EFS) file system across many Availability Zones (AZ), Regions and VPCs","A Regional EFS file system supports mount targets in several zones. Appropriate private routes and mount settings also let clients in other VPCs and Regions reach those targets."],
        B: ["EC2 instances can access files on an Amazon Elastic File System (Amazon EFS) file system across many Availability Zones (AZ) and VPCs but not across Regions","The file system's Region determines where EFS stores data. NFS access can also come from a connected VPC in another Region."],
        C: ["EC2 instances can access files on an Amazon Elastic File System (Amazon EFS) file system across many Availability Zones (AZ) but not across VPCs and Regions","An NFS client in another VPC can reach the mount target over a private route. AWS documents this support across Regions as well."],
        D: ["EC2 instances can access files on an Amazon Elastic File System (Amazon EFS) file system only in one Availability Zone (AZ)","A Regional EFS file system supports mount targets in multiple zones. The One Zone class stores data and places its mount target in one zone, with remote access possible."],
      },
      note: "A Regional EFS file system stores data across zones in its own Region. Instances in other VPCs and Regions can mount the file system over appropriate private connectivity. A remote mount accesses the same file system.",
    },
    highlights: { "pt-BR": ["sistema de arquivos Regional do Amazon EFS","conectividade privada","configuração de montagem"], en: ["Regional Amazon EFS file system","private network connectivity","mount settings"] },
  },
  58: {
    en: {
      prompt: "Which AWS service protects your AWS account by monitoring malicious activity and detecting threats?",
      options: {
        A: ["Amazon CloudWatch","It collects metrics and logs and provides operational alarms. GuardDuty is the service specialized in detecting threats from security telemetry."],
        B: ["AWS Trusted Advisor","It checks known cost, performance, and security conditions to recommend configuration improvements."],
        C: ["AWS CloudTrail","It records account activity such as API calls for auditing. GuardDuty can analyze those events to generate threat findings."],
        D: ["Amazon GuardDuty","It detects potentially malicious activity by analyzing telemetry sources and reports the results as security findings."],
      },
      note: "GuardDuty analyzes signals from the AWS environment and generates security findings when it detects suspicious activity. Telemetry sources include CloudTrail events, network flows, and DNS queries.",
    },
    highlights: { "pt-BR": ["conta AWS","monitorando atividades maliciosas","detectando ameaças"], en: ["AWS account","monitoring malicious activity","detecting threats"] },
  },
  59: {
    en: {
      prompt: "Which of the following is correct regarding the AWS Shield Advanced pricing?",
      options: {
        A: ["AWS Shield Advanced offers protection against higher fees that could result from a DDoS attack","This benefit applies to eligible scaling charges on protected resources. Coverage depends on the subscription terms and eligibility criteria."],
        B: ["AWS Shield Advanced is a free service for all AWS Support plans","Shield Standard is available at no additional charge. The pricing page lists a subscription and potential usage charges for Shield Advanced."],
        C: ["AWS Shield Advanced is a free service for AWS Enterprise Support plan","Enterprise Support gives access to the Shield Response Team in conjunction with a Shield Advanced subscription. The support plan does not by itself remove the subscription charge."],
        D: ["AWS Shield Advanced is a free service for the AWS Business Support+ plan","Business Support+ is relevant to the requirements for access to the response team. Shield Advanced has its own subscription."],
      },
      note: "Shield Advanced is a subscription that includes DDoS cost protection. Eligible scaling charges on protected resources may be covered by credits, subject to the service terms.",
    },
    highlights: { "pt-BR": ["preços","AWS Shield Advanced"], en: ["AWS Shield Advanced","pricing"] },
  },
  60: {
    en: {
      prompt: "Which of the following is a part of the AWS Global Infrastructure?",
      options: {
        A: ["AWS Region","A Region is a geographic area where AWS operates a set of Availability Zones."],
        B: ["Virtual Private Network (VPN)","A VPN connects networks or clients over protected tunnels using the underlying infrastructure."],
        C: ["Virtual Private Cloud (VPC)","A VPC is a virtual network a customer defines in a Region to isolate and organize resources."],
        D: ["Subnet","A subnet is a range of VPC IP addresses located entirely within one Availability Zone."],
      },
      note: "AWS Global Infrastructure includes Regions made up of Availability Zones. VPCs and subnets are logical network components customers configure within that infrastructure.",
    },
    highlights: { "pt-BR": ["infraestrutura global da AWS"], en: ["AWS Global Infrastructure"] },
  },
  61: {
    en: {
      prompt: "Which of the following are components of an AWS Site-to-Site VPN that terminates directly on a VPC? (Select two)",
      options: {
        A: ["AWS storage gateway","It connects on-premises applications to AWS storage services. It is a hybrid storage gateway."],
        B: ["Internet gateway","It connects a VPC to the internet. The VPN termination component on this VPC side is the virtual private gateway."],
        C: ["Virtual private gateway (VGW)","It is the AWS-side VPN concentrator in this architecture and is attached to the VPC."],
        D: ["Network Address Translation gateway (NAT gateway)","A NAT gateway translates source addresses for connections initiated by VPC resources. The VPN tunnels in this scenario terminate on a virtual private gateway."],
        E: ["Customer gateway","The customer gateway resource in AWS holds information about the device or application terminating the VPN on the customer network."],
      },
      note: "In this architecture, the virtual private gateway represents the AWS side of the VPN, and the customer gateway is the resource describing the device on the customer side. Other architectures use a Transit Gateway or AWS Cloud WAN on the AWS side.",
    },
    highlights: { "pt-BR": ["AWS Site-to-Site VPN","termina diretamente em uma VPC","Selecione dois"], en: ["AWS Site-to-Site VPN","terminates directly on a VPC","Select two"] },
  },
  62: {
    en: {
      prompt: "Which options provide built-in high availability by storing data across multiple Availability Zones in their standard configurations? (Select two)",
      options: {
        A: ["Subnet","Each subnet is in one zone. A VPC uses separate subnets to implement a multi-zone architecture."],
        B: ["Amazon Elastic File System (Amazon EFS)","Regional EFS storage classes store copies in multiple zones. One Zone classes are available for workloads that can store data in one zone."],
        C: ["Amazon DynamoDB","A DynamoDB table automatically replicates its data across multiple zones in its Region. Global Tables can extend replication to other Regions."],
        D: ["Instance Store","Instance store is temporary storage associated with the instance's physical host."],
        E: ["Amazon Elastic Block Store (Amazon EBS)","A single-AZ EBS volume is replicated within its zone. The Multi-AZ option requires creating a volume with that configuration."],
      },
      note: "A Regional EFS file system and a DynamoDB table distribute data across multiple zones within one Region. A subnet belongs to one zone. EBS volumes offer a separately configured Multi-AZ option.",
    },
    highlights: { "pt-BR": ["alta disponibilidade integrada","várias Zonas de Disponibilidade","Selecione duas"], en: ["built-in high availability","multiple Availability Zones","Select two"] },
  },
  63: {
    en: {
      prompt: "A company wants built-in recommendations for underused Amazon EC2 instances. Its account has the required support and cost optimization features enabled. Which tools can surface these recommendations without building custom metric analysis? (Select two)",
      options: {
        A: ["AWS Cost Explorer","It shows recommendations to resize or terminate eligible EC2 instances based on observed usage."],
        B: ["Amazon CloudWatch","It provides metrics such as CPU utilization. This scenario calls for built-in rightsizing and cost savings recommendations available through optimization tools."],
        C: ["AWS Budgets","It monitors customer-defined cost, usage, or commitment targets and sends alerts. Rightsizing recommendations address the choice of new instance sizes."],
        D: ["AWS Cost & Usage Report (AWS CUR)","It provides detailed billing and usage data. Deriving recommendations from the report would require the customer's own analysis."],
        E: ["AWS Trusted Advisor","The cost optimization category highlights savings actions for EC2 instances. Checks integrated with Cost Optimization Hub and Compute Optimizer require opt-in."],
      },
      note: "Cost Explorer offers EC2 rightsizing recommendations. Trusted Advisor surfaces EC2 cost savings opportunities, including checks powered by Cost Optimization Hub and Compute Optimizer, subject to applicable permissions and opt-ins.",
    },
    highlights: { "pt-BR": ["recomendações prontas","instâncias Amazon EC2 subutilizadas","Selecione duas"], en: ["built-in recommendations","underused Amazon EC2 instances","Select two"] },
  },
  64: {
    en: {
      prompt: "A multi-national company has its business-critical data stored on a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances, in various countries, configured in region-specific compliance rules. To demonstrate compliance, the company needs to submit historical configurations on a regular basis. Which AWS service is best suited for this requirement?",
      options: {
        A: ["Amazon Macie","It helps discover sensitive data stored in Amazon S3. AWS Config tracks the configuration history of EC2 instances."],
        B: ["AWS Config","It records configuration changes for selected resource types and evaluates compliance rules. The resource history shows its state over time."],
        C: ["Amazon GuardDuty","It analyzes telemetry to detect threats and issues security findings. AWS Config provides the historical state of the resources."],
        D: ["AWS CloudTrail","It records actions that occurred in the account, such as who made an API call. AWS Config records resource state and configuration changes."],
      },
      note: "AWS Config records the state of selected resource types in each Region, builds a history from configuration items, and evaluates organization-defined rules. The record helps provide compliance evidence.",
    },
    highlights: { "pt-BR": ["regras de conformidade específicas de cada Região","periodicamente","histórico das configurações"], en: ["region-specific compliance rules","historical configurations","on a regular basis"] },
  },
  65: {
    en: {
      prompt: "Which of the following statements are true about Cost Allocation Tags in AWS Billing? (Select two)",
      options: {
        A: ["Only user-defined tags need to be activated before they can appear in Cost Explorer or on a cost allocation report","An AWS-generated tag can require activation. For example, the management account must activate aws:createdBy."],
        B: ["For each resource, each tag key must be unique, and each tag key can have only one value","The one-value rule applies per key per resource. Different resources can use the same key with different values."],
        C: ["For tags that require manual activation, AWS-generated tags and user-defined tags are activated separately before they appear in Cost Explorer or a cost allocation report","Activation of AWS-generated and user-defined tags is handled separately in Billing and Cost Management. awsApplication is activated automatically in the documented AppRegistry scenario."],
        D: ["For each resource, each tag key must be unique, but can have multiple values","A tag on one resource has only one value per key. In billing, different values for a key can appear when they come from different resources."],
        E: ["Tags help in organizing resources and are a mandatory configuration item to run reports","Tags add cost grouping and filtering dimensions. Cost and usage reports can be generated without grouping data by tag."],
      },
      note: "For each resource, a key can have one value. The same key can have different values on different resources. Some tags require activation for cost allocation, including the AWS-generated aws:createdBy tag. The awsApplication tag is an example that is activated automatically when associated with an AppRegistry application.",
    },
    highlights: { "pt-BR": ["tags de alocação de custos","AWS Billing","Selecione duas"], en: ["Cost Allocation Tags","AWS Billing","Select two"] },
  },
};
