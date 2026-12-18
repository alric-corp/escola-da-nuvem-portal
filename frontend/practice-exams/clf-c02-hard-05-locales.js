// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "Employees of a multinational company already have authorized identities in the company's AWS account. They travel between offices and need to manage resources in different AWS Regions in the same partition. What account setup does the regional scope of IAM require?",
      options: {
        A: ["No duplicate IAM identity is needed for each Region within the same partition","IAM supports authorization across Regions in the same partition. The employee can use the authorized identity, subject to its effective permissions."],
        B: ["As employees travel, they can use other employees' accounts","Each person should use their own workforce identity. Individual identities support attribution and least-privilege access."],
        C: ["Grant every user unrestricted access to all Regions so work travel is possible","Grant the actions and resources the employee needs. Travel by itself does not justify broader permissions or the removal of regional controls."],
        D: ["Create an IAM user for each user in each AWS region","IAM user identities are created in an account, not individually in each Region of its partition. Workforce federation also avoids duplicating permanent users."],
      },
      note: "IAM identities in an AWS account are scoped to the AWS partition, and IAM authorization is available to that account across Regions in that partition. Effective permissions and service or Region availability still govern what employees can do. AWS recommends federated identities and temporary credentials for workforce access.",
    },
    highlights: { "pt-BR": ["já têm identidades autorizadas","diferentes Regiões da AWS na mesma partição","escopo regional do IAM"], en: ["already have authorized identities","different AWS Regions in the same partition","regional scope of IAM"] },
  },
  2: {
    en: {
      prompt: "A company needs to keep sensitive data in its own data center due to compliance but would still like to deploy resources using AWS. Which Cloud deployment model does this refer to?",
      options: {
        A: ["Hybrid Cloud","The scenario combines on-premises resources with resources deployed on AWS."],
        B: ["Private Cloud","A private cloud provides cloud capabilities for one organization. The scenario combines an on-premises environment with AWS resources."],
        C: ["On-premises","A solely on-premises deployment keeps this workload's infrastructure in the organization's own environment. This scenario also includes AWS resources."],
        D: ["Public Cloud","The AWS resources use public cloud services. The overall deployment is hybrid because it also depends on infrastructure outside that cloud."],
      },
      note: "A hybrid deployment combines cloud resources with an existing environment outside the cloud. Teams can keep selected data or workloads on premises while using cloud resources for other parts of the solution.",
    },
    highlights: { "pt-BR": ["manter dados sensíveis no próprio data center","implantar recursos na AWS"], en: ["keep sensitive data in its own data center","deploy resources using AWS"] },
  },
  3: {
    en: {
      prompt: "A company wants to lower Amazon EC2 costs while keeping a predictable baseline and handling variable demand. Which actions directly help match capacity to demand or lower the rate for eligible baseline usage? (Select two.)",
      options: {
        A: ["Set up Auto Scaling groups to align the number of instances with the demand","Setting scaling policies can reduce unnecessary capacity when demand drops while adding instances as needed."],
        B: ["Opt for a higher AWS Support plan","Higher support tiers can provide additional guidance. They do not change the EC2 usage rate or implement scaling policies by themselves."],
        C: ["Purchase Amazon EC2 Reserved Instances (RIs) for the predictable baseline","Eligible usage receives the discounted rate for the reservation term. A predictable baseline helps limit commitment to resources the company expects to use."],
        D: ["Increase the CPU and RAM of every EC2 instance regardless of demand","A larger instance type increases per-instance capacity. Selecting larger instances without examining demand may increase waste and does not reduce the usage rate."],
        E: ["Build its own servers","Building servers is a different infrastructure decision. It does not optimize billing for the existing EC2 workload described here."],
      },
      note: "A scaling policy can adjust the number of instances as demand changes. A matching Reserved Instance discount can lower the cost of predictable usage in exchange for a term commitment. Zonal RIs can also reserve capacity in a particular Availability Zone.",
    },
    highlights: { "pt-BR": ["reduzir os custos do Amazon EC2","capacidade de base previsível","demanda variável"], en: ["lower Amazon EC2 costs","predictable baseline","variable demand"] },
  },
  4: {
    en: {
      prompt: "A university runs an application on AWS that repeatedly reads the same database records. Which AWS service provides a managed in-memory cache that can serve those repeated reads and reduce load on the existing database?",
      options: {
        A: ["Amazon Relational Database Service (Amazon RDS)","RDS offers read replicas for supported engines to offload database queries. The requirement here is a separate in-memory cache."],
        B: ["Amazon EMR","Amazon EMR runs large-scale data processing frameworks. It is aimed at analytics and distributed jobs."],
        C: ["Amazon ElastiCache","A managed in-memory cache can answer requests for frequently read values so the application makes fewer database queries."],
        D: ["AWS Glue","Glue provides data integration capabilities such as discovery and ETL. It prepares data for processing and analytics."],
      },
      note: "ElastiCache keeps frequently requested values in a managed in-memory store. A cache hit can serve a request without querying the database. The application still needs an appropriate caching and refresh strategy.",
    },
    highlights: { "pt-BR": ["lê repetidamente os mesmos registros","cache gerenciado em memória","reduzir a carga"], en: ["repeatedly reads the same database records","managed in-memory cache","reduce load"] },
  },
  5: {
    en: {
      prompt: "Which of the following services are provided by Amazon Route 53? (Select Two)",
      options: {
        A: ["Transfer acceleration","S3 Transfer Acceleration optimizes long-distance transfers to and from an S3 bucket."],
        B: ["Health checks and monitoring","Route 53 can check supported endpoints and use health status when responding to DNS queries."],
        C: ["Domain registration","Through Route 53 you can register supported domain names or transfer eligible registrations from other registrars."],
        D: ["Forwarding IP packets between VPC subnets","VPC route tables determine where IP traffic from subnets is forwarded. Route 53 routing policies act on DNS answers."],
        E: ["Receiving and load-balancing live HTTP requests across application targets","An Application Load Balancer forwards live HTTP requests to targets. Weighted Route 53 routing distributes DNS answers and does not proxy the HTTP requests."],
      },
      note: "Route 53 provides DNS hosting, domain registration, and health checks. Its DNS policies determine which resource names or addresses to return. A load balancer receives application traffic and distributes connections or requests.",
    },
    highlights: { "pt-BR": ["recursos a seguir são oferecidos pelo Amazon Route 53","Selecione dois"], en: ["services are provided by Amazon Route 53","Select Two"] },
  },
  6: {
    en: {
      prompt: "A corporation wants to centrally manage its workforce's access to multiple AWS accounts and give employees a single sign-on portal. Which AWS service is designed for this task?",
      options: {
        A: ["Amazon Cognito","Cognito provides authentication and access capabilities for users of web or mobile applications. IAM Identity Center is designed for workforce access to AWS accounts."],
        B: ["AWS Identity and Access Management (AWS IAM)","IAM provides identities, roles, and permission controls. IAM Identity Center coordinates workforce access assignments and the portal across accounts."],
        C: ["AWS IAM Identity Center","It provides centralized workforce access to assigned accounts through one sign-in experience and permission sets."],
        D: ["AWS Command Line Interface (CLI)","The AWS CLI can sign in through IAM Identity Center. The CLI is a client for AWS operations, while IAM Identity Center provides the workforce access assignments and portal."],
      },
      note: "IAM Identity Center, formerly AWS Single Sign-On, connects a workforce directory and provides centralized account assignments. Employees sign in through an access portal and use the AWS accounts and permissions assigned to them.",
    },
    highlights: { "pt-BR": ["gerenciar centralmente o acesso de sua equipe","várias contas AWS","portal de login único"], en: ["centrally manage its workforce's access","multiple AWS accounts","single sign-on portal"] },
  },
  7: {
    en: {
      prompt: "Which AWS service provides a managed queue that stores messages so software components can retrieve and process them independently, even when a consumer is temporarily offline?",
      options: {
        A: ["AWS Organizations","Organizations manages AWS accounts and central policies. Message queues are a function of Amazon SQS."],
        B: ["Amazon Simple Notification Service (Amazon SNS)","SNS delivers messages from topics to subscribers and can publish to SQS. SQS provides the pull-based queue the consumer reads independently."],
        C: ["Amazon Simple Queue Service (Amazon SQS)","Producers enqueue messages and consumers retrieve them asynchronously. The queue buffers the messages that have not yet been processed."],
        D: ["AWS Elastic Beanstalk","Beanstalk deploys web applications and workers. A Beanstalk worker environment can use an SQS queue, and SQS provides the queue itself."],
      },
      note: "Amazon SQS holds messages until consumers receive and process them, subject to the configured retention period. A queue lets producers and consumers operate at different rates. Consumers should account for the delivery behavior of the chosen queue type.",
    },
    highlights: { "pt-BR": ["fila gerenciada","guarda mensagens","consumidor fica temporariamente fora do ar"], en: ["managed queue","stores messages","consumer is temporarily offline"] },
  },
  8: {
    en: {
      prompt: "Which of the following statements is the MOST accurate when describing AWS Elastic Beanstalk?",
      options: {
        A: ["It is an infrastructure as code (IaC) service for authoring arbitrary AWS resource stacks from templates","CloudFormation provisions stacks of resources declared in templates. Beanstalk starts with an application and its platform environment."],
        B: ["It is a Platform as a Service (PaaS) that allows you to deploy and scale web applications and services","Beanstalk automates deployment and operation of an application environment. The developer can focus on the application and still configure its environment."],
        C: ["It is an Infrastructure as a Service (IaaS) that allows you to deploy and scale web applications and services","EC2 supplies building blocks such as virtual servers. Beanstalk uses those building blocks to operate a managed application platform."],
        D: ["It is a PaaS for defining and provisioning any combination of AWS resources without an application environment","Beanstalk provisions resources in the context of an application environment. CloudFormation handles general resource stacks described in templates."],
      },
      note: "Elastic Beanstalk supplies a managed application deployment platform. It provisions and coordinates the environment for the application, including load balancing, scaling, and health monitoring when configured. The customer still chooses environment settings and can access the underlying resources.",
    },
    highlights: { "pt-BR": ["MAIS precisão","AWS Elastic Beanstalk"], en: ["MOST accurate","AWS Elastic Beanstalk"] },
  },
  9: {
    en: {
      prompt: "Which of the following options is NOT a feature of Amazon Inspector?",
      options: {
        A: ["Track the configuration history of supported AWS resources","AWS Config records snapshots of resource configuration over time. That historical record is separate from Inspector vulnerability findings."],
        B: ["Inspect running operating systems (OS) against known vulnerabilities","For supported EC2 instances, Inspector examines software packages for known vulnerabilities. Coverage depends on the instance and scanning configuration."],
        C: ["Analyze against unintended network accessibility","Inspector can identify unintended network reachability for EC2 instances and report it as a finding."],
        D: ["Automate security assessments","Automated vulnerability scanning is an Inspector capability for supported resource types."],
      },
      note: "Amazon Inspector automates vulnerability management for supported workloads. Its EC2 findings can cover vulnerable software packages and unintended network reachability. AWS Config records the configuration and change history of supported AWS resources.",
    },
    highlights: { "pt-BR": ["NÃO é um recurso","Amazon Inspector"], en: ["NOT a feature","Amazon Inspector"] },
  },
  10: {
    en: {
      prompt: "A company had recurring billing exports enabled during the previous month and wants a detailed, machine-readable file of cost and usage line items delivered to Amazon S3. Which AWS option provides this export?",
      options: {
        A: ["AWS Pricing Calculator","The calculator estimates the cost of a planned architecture and expected use. The scenario asks for recorded cost and usage line items."],
        B: ["AWS Budgets","Budgets tracks cost or usage against thresholds. Data Exports delivers the recurring source data for record-level billing analysis."],
        C: ["AWS Cost Explorer","Cost Explorer lets you analyze past cost and usage and offers detailed views. CUR 2.0 supplies the recurring S3 files of detailed billing line items described here."],
        D: ["AWS Data Exports with Cost and Usage Report 2.0 (CUR 2.0)","It periodically delivers cost and usage data to an S3 bucket, organized by billing period."],
      },
      note: "AWS Data Exports can deliver a CUR 2.0 billing dataset to an S3 bucket. The export is partitioned by billing period and refreshed as billing data is updated. The selected export settings determine how much detail it includes.",
    },
    highlights: { "pt-BR": ["mês anterior","itens de custo e uso","entregue no Amazon S3"], en: ["previous month","cost and usage line items","delivered to Amazon S3"] },
  },
  11: {
    en: {
      prompt: "An enterprise is planning to move one of its older applications from its local data center to AWS. The IT team wants the fastest migration path and has decided not to update the application code or make any architectural changes. Which migration strategy is the most appropriate for this scenario?",
      options: {
        A: ["Rehost","Moving the application largely as-is meets the requirement to leave its code and architecture unchanged."],
        B: ["Replatform","Replatform includes targeted changes to use a different platform or managed capability while keeping most of the application design."],
        C: ["Refactor","Refactoring involves modifying the application or its architecture to take advantage of different capabilities."],
        D: ["Repurchase","Repurchasing replaces the existing application with a different product, often a SaaS offering."],
      },
      note: "Rehost moves an existing workload to AWS while preserving its application architecture. That approach is commonly called lift and shift. The scenario calls for retaining the existing application and moving its environment.",
    },
    highlights: { "pt-BR": ["manter o código","arquitetura da aplicação"], en: ["not to update the application code","architectural changes"] },
  },
  12: {
    en: {
      prompt: "A company uses AWS Organizations in all-features mode. Its departments need independent workload boundaries, and it wants to set centralized limits on the actions allowed in member accounts. Which practices address these requirements? (Select two.)",
      options: {
        A: ["Do not use AWS Organizations to automate AWS account creation","Organizations supports creating member accounts programmatically. Automation helps apply a consistent governance process to new accounts."],
        B: ["Never use tags for billing","Cost allocation tags are useful for attributing spending to teams or workloads. The question also requires independent account boundaries and permission guardrails."],
        C: ["Disable AWS CloudTrail on several accounts","Keeping audit visibility supports governance. An organization trail can cover activity across member accounts."],
        D: ["Restrict the maximum available permissions in member accounts using service control policies (SCPs)","SCPs set a permission ceiling for covered member accounts. Identities must still be granted access separately."],
        E: ["Place departmental workloads in separate AWS accounts","Account separation gives departments independently governed resources and service quotas. The company can still use centralized governance."],
      },
      note: "Account separation sets administrative, workload, quota, and billing boundaries. Service control policies define the maximum available permissions in affected member accounts. Permission policies still grant the access, and SCPs do not restrict the management account.",
    },
    highlights: { "pt-BR": ["limites independentes para as cargas de trabalho","definir centralmente","contas-membro"], en: ["independent workload boundaries","centralized limits","member accounts"] },
  },
  13: {
    en: {
      prompt: "A company needs a secure online service to run scheduled transfers from on-premises storage to AWS. After the initial copy, it wants the tasks to transfer only new or changed files and objects. Which AWS service meets this requirement?",
      options: {
        A: ["AWS Snowball Edge","Snowball Edge offers physical transfer and edge compute capabilities for existing customers. This scenario requires scheduled network transfers of changed files."],
        B: ["AWS Snowball","Snowball is associated with transferring data on physical devices. Snow Family devices are unavailable to new customers."],
        C: ["AWS Storage Gateway","Storage Gateway exposes hybrid file, volume, or tape interfaces backed by AWS storage. DataSync is the service designed to schedule copy tasks between storage locations."],
        D: ["AWS DataSync","DataSync automates online transfers and allows a task to transfer only differences between its source and destination."],
      },
      note: "DataSync schedules online copies between supported storage locations, verifies data transfers, and can send only changed data. The tasks copy or synchronize data. Backup retention and recovery versions depend on separate policies or storage features.",
    },
    highlights: { "pt-BR": ["agendar transferências","armazenamento local para a AWS","apenas arquivos e objetos novos ou alterados"], en: ["scheduled transfers","on-premises storage to AWS","only new or changed files and objects"] },
  },
  14: {
    en: {
      prompt: "A start-up wants to find a documented, automated reference deployment for a popular technology on AWS. Which source should the team use to look for a ready-to-deploy solution?",
      options: {
        A: ["AWS CodeDeploy","CodeDeploy automates rollout of application revisions to supported compute targets. The Solutions Library is the source for packaged reference deployments."],
        B: ["AWS Solutions Library","The catalog offers packaged solutions with deployment assets and guidance. One example is a solution that uses a CloudFormation template to create a reference environment."],
        C: ["AWS Forums","Community discussions now center on AWS re:Post. They help answer technical questions, while the Solutions Library organizes ready-to-deploy solutions."],
        D: ["AWS Whitepapers","Whitepapers can describe architectures and best practices. For deployable solutions with dedicated implementation guides and assets, use the Solutions Library."],
      },
      note: "The AWS Solutions Library lists solutions with implementation guides and deployment assets. The former AWS Quick Starts and Partner Solutions catalog link now leads to the AWS Solutions Library. Templates, versions, and supported Regions depend on the solution.",
    },
    highlights: { "pt-BR": ["implantação de referência documentada e automatizada","solução pronta para implantação"], en: ["automated reference deployment","ready-to-deploy solution"] },
  },
  15: {
    en: {
      prompt: "A company in Sydney runs an application on Amazon EC2 in ap-southeast-2. It wants to launch new instances in eu-south-1 with the same system and application image. Which AWS resource can it copy to the destination Region and launch from there?",
      options: {
        A: ["Amazon Machine Image (AMI)","The destination AMI can provide the operating system and installed application for new EC2 instances. Copying it creates an AMI in the destination Region."],
        B: ["Elastic Load Balancing (ELB)","Elastic Load Balancing distributes incoming traffic to registered targets. An AMI supplies the launch image for an EC2 instance."],
        C: ["Amazon EBS volume snapshots","An EBS snapshot captures volume data and can form part of an EBS-backed AMI. A launchable AMI also includes image metadata and device mappings."],
        D: ["AWS Lambda","Lambda runs function code. It does not provide an image from which EC2 provisions new instances."],
      },
      note: "An AMI supplies the launch image and associated block device mapping. AMIs are regional, so the company can copy a supported source AMI to the destination Region and use the destination AMI ID for new instances. Network and runtime settings still need to fit the target environment.",
    },
    highlights: { "pt-BR": ["ap-southeast-2","mesma imagem do sistema e da aplicação","copiado para a Região de destino"], en: ["ap-southeast-2","same system and application image","copy to the destination Region"] },
  },
  16: {
    en: {
      prompt: "Which of the following benefits does Elastic Load Balancing directly support by directing traffic to healthy application targets deployed across multiple Availability Zones? (Select two.)",
      options: {
        A: ["Fault tolerance","Target health checks allow the load balancer to route around failed targets when eligible healthy capacity is available."],
        B: ["Agility","Agility describes how quickly a team can provision and change environments. The behavior in the question addresses failure handling and service continuity."],
        C: ["Guaranteed reduction in operating costs","Distributing requests improves availability and can make capacity easier to manage. Total cost depends on the architecture and the charges for its resources and traffic."],
        D: ["High availability","Distributing traffic across healthy targets in multiple Availability Zones can help keep the application reachable if a target or zone has difficulties."],
        E: ["Persistent storage","Persistent storage maintains data. A load balancer distributes network or application traffic to targets."],
      },
      note: "In a Multi-AZ deployment, a load balancer helps the application remain available by distributing traffic among its healthy targets and routing around unhealthy ones. Elastic Load Balancing supports Application, Network, Gateway, and Classic load balancers.",
    },
    highlights: { "pt-BR": ["destinos íntegros de uma aplicação","várias Zonas de Disponibilidade"], en: ["healthy application targets","multiple Availability Zones"] },
  },
  17: {
    en: {
      prompt: "An e-commerce company would like a managed service designed to build a customer service chatbot with voice or text and natural language understanding (NLU). Which AWS service meets this requirement?",
      options: {
        A: ["Amazon SageMaker AI","SageMaker AI provides tools to build, train, and deploy machine learning models. Lex provides an environment specifically for modeling and operating conversations."],
        B: ["Amazon Comprehend","Comprehend can analyze text for characteristics such as entities and sentiment. The required bot conversation and speech capabilities are offered by Lex."],
        C: ["Amazon Rekognition","Rekognition analyzes images and videos for supported visual features. It serves a different type of machine learning task from a text or voice chatbot."],
        D: ["Amazon Lex","Lex builds bots that can interpret user intent and respond in voice and text interfaces."],
      },
      note: "Amazon Lex V2 is the current version of the managed service for conversational interfaces. It uses natural language understanding to map text to intents, and can recognize speech for voice interactions.",
    },
    highlights: { "pt-BR": ["chatbot de atendimento","voz ou texto","compreensão de linguagem natural (NLU)"], en: ["customer service chatbot","voice or text","natural language understanding (NLU)"] },
  },
  18: {
    en: {
      prompt: "A company wants a managed service to run controlled chaos engineering experiments on its own AWS test environment and learn how its application responds to failures. Which service meets this requirement?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor reviews resource configuration and usage and provides recommendations. AWS FIS runs controlled resilience experiments."],
        B: ["AWS Fault Injection Service (AWS FIS)","The service provides templates for controlled fault experiments so teams can observe the application's response."],
        C: ["Amazon GuardDuty","GuardDuty analyzes activity signals and generates findings for potential threats. The scenario calls for a resilience testing service."],
        D: ["Amazon Inspector","Inspector detects vulnerabilities and, where applicable, network reachability for supported resources. FIS lets teams observe how an application responds to controlled failures."],
      },
      note: "AWS Fault Injection Service lets teams study how their workloads respond to controlled failures. The team defines the scope of the experiment and evaluates resilience in a test environment. AWS FIS is not listed by name among the in-scope services in the CLF-C02 exam guide.",
    },
    highlights: { "pt-BR": ["serviço gerenciado","experimentos controlados de engenharia do caos","ambiente de testes na AWS"], en: ["managed service","controlled chaos engineering experiments","AWS test environment"] },
  },
  19: {
    en: {
      prompt: "Which AWS service lets a company generate, use, and manage encryption keys directly in dedicated, single-tenant hardware security modules (HSMs) on AWS?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty analyzes AWS activity for potential threats. Key operations in a dedicated HSM are handled by CloudHSM."],
        B: ["AWS Secrets Manager","Secrets Manager stores and manages secrets and uses KMS keys to protect them. CloudHSM provides direct control of keys and operations in a dedicated HSM."],
        C: ["Amazon Inspector","Inspector automates vulnerability assessments for supported resources. CloudHSM manages encryption keys in dedicated HSMs."],
        D: ["AWS CloudHSM","The company controls keys and cryptographic operations in a cluster of single-tenant hardware modules."],
      },
      note: "AWS CloudHSM provides dedicated hardware security modules controlled by the customer. The company can use HSM interfaces to operate its keys. AWS KMS can also use a CloudHSM cluster as a custom key store, with operations managed through KMS.",
    },
    highlights: { "pt-BR": ["gere, use e gerencie chaves de criptografia","módulos de segurança de hardware (HSMs) de uso exclusivo"], en: ["generate, use, and manage encryption keys","dedicated, single-tenant hardware security modules"] },
  },
  20: {
    en: {
      prompt: "A company wants to set rules to transition existing Amazon S3 objects into lower-cost storage classes within the same bucket as the objects age. Which Amazon S3 feature meets this requirement?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3) Bucket policies","Bucket policies control access to the bucket and its objects. S3 Lifecycle applies storage class transition rules."],
        B: ["Amazon Simple Storage Service (Amazon S3) Lifecycle configuration","Transition rules can change the storage class of existing objects based on conditions such as age."],
        C: ["Amazon S3 Transfer Acceleration (Amazon S3TA)","It accelerates transfers between remote clients and an S3 bucket. Storage transitions within a bucket are configured in S3 Lifecycle."],
        D: ["S3 Cross-Region Replication (S3 CRR)","CRR copies objects to a destination bucket in another Region. A replica can use another storage class, but replication does not change the original object's class."],
      },
      note: "An S3 Lifecycle transition rule moves matching objects to a different storage class. Expiration rules separately remove objects or versions according to the configuration. The storage class choice also depends on retrieval costs and retention requirements.",
    },
    highlights: { "pt-BR": ["mover objetos existentes do Amazon S3","classes de armazenamento de menor custo","dentro do mesmo bucket"], en: ["transition existing Amazon S3 objects","lower-cost storage classes","within the same bucket"] },
  },
  21: {
    en: {
      prompt: "Which AWS service inspects incoming HTTP and HTTPS requests and applies web traffic rules to protect an Amazon CloudFront distribution?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty analyzes threat signals and generates security findings. AWS WAF evaluates the requests addressed to the distribution."],
        B: ["Amazon Inspector","Inspector automates vulnerability assessments for supported resources. WAF provides rules for filtering web requests."],
        C: ["Elastic Load Balancing (ELB)","ELB distributes traffic to targets, and an Application Load Balancer can be protected by AWS WAF. To filter traffic at a CloudFront distribution, WAF is associated with that distribution."],
        D: ["AWS Web Application Firewall (AWS WAF)","It evaluates HTTP and HTTPS requests sent to the distribution and acts according to the configured rules."],
      },
      note: "AWS WAF can be associated with a CloudFront distribution. It evaluates requests against rules and applies the configured outcome, such as allowing, blocking, or counting a request.",
    },
    highlights: { "pt-BR": ["inspeciona requisições HTTP e HTTPS recebidas","aplica regras de tráfego web","distribuição do Amazon CloudFront"], en: ["inspects incoming HTTP and HTTPS requests","applies web traffic rules","CloudFront distribution"] },
  },
  22: {
    en: {
      prompt: "An engineering team needs to queue and schedule hundreds of thousands of batch jobs and have a managed service provision compute capacity as the jobs are submitted. Which AWS service meets this requirement?",
      options: {
        A: ["AWS Batch","AWS Batch manages queues, schedules jobs, and provisions capacity to process them at scale."],
        B: ["AWS Fargate","AWS Fargate provides compute capacity for containers. AWS Batch can use that capacity to execute jobs it receives and schedules."],
        C: ["AWS Lambda","Lambda runs functions on demand, including in data workflows. AWS Batch provides the queues, job scheduling, and capacity management needed in the scenario."],
        D: ["Amazon Lightsail","Lightsail provides instances and other resources in straightforward packages. AWS Batch manages queues and batch jobs at scale."],
      },
      note: "AWS Batch accepts jobs into queues, schedules their execution, and adjusts compute capacity according to demand and the environment configuration. Depending on the job, it can use capacity from Amazon EC2 or AWS Fargate, among other options.",
    },
    highlights: { "pt-BR": ["enfileirar e agendar","tarefas em lote","provisione capacidade computacional"], en: ["queue and schedule","batch jobs","provision compute capacity"] },
  },
  23: {
    en: {
      prompt: "Which action directly applies encryption at rest under the AWS Well-Architected Security pillar principle of protecting data in transit and at rest?",
      options: {
        A: ["Use AWS CloudFormation to automate security best practices","Infrastructure as code can automate security controls. Using CloudFormation in general does not describe using keys to protect stored data directly."],
        B: ["Use AWS Cost Explorer to view and track your usage in detail","Cost Explorer lets you analyze cost and usage. Workload encryption requires specific controls, such as encryption keys managed by KMS."],
        C: ["Use AWS Key Management Service (AWS KMS) to encrypt stored data","Keys managed with KMS can protect data at rest and restrict access to cryptographic operations."],
        D: ["Use Amazon CloudWatch to measure overall efficiency","CloudWatch collects metrics, logs, and other signals to monitor the workload. The requested action applies encryption to stored data."],
      },
      note: "The Security pillar recommends protecting data in transit and at rest with mechanisms appropriate to its classification. AWS KMS lets you create and control keys that protect stored data, either directly or through a storage service integration.",
    },
    highlights: { "pt-BR": ["criptografia em repouso","pilar Segurança do AWS Well-Architected"], en: ["encryption at rest","AWS Well-Architected Security pillar"] },
  },
  24: {
    en: {
      prompt: "Which public AWS dashboard shows reported service interruptions by Region and is associated with an RSS feed for AWS Health events?",
      options: {
        A: ["Amazon Simple Notification Service (Amazon SNS)","Amazon SNS distributes notifications published to topics. AWS Health provides the public dashboard and feed associated with interruption events."],
        B: ["AWS Health Dashboard - Service Health","This is the public view of AWS service events. It covers published events, and the RSS format is subject to change."],
        C: ["AWS Health Dashboard - Your Account Health","The signed-in view shows account- or organization-specific events. The Service health view displays the public events in the question."],
        D: ["AWS Lambda","Lambda runs code in response to events or requests. The AWS Health Dashboard is the public source of the health events described."],
      },
      note: "The Service health dashboard shows public service events by Region without requiring sign-in. AWS documents the availability of an RSS feed, whose format can change, and recommends Amazon EventBridge for programmatic integration.",
    },
    highlights: { "pt-BR": ["painel público da AWS","interrupções de serviço publicadas","feed RSS"], en: ["public AWS dashboard","reported service interruptions","RSS feed"] },
  },
  25: {
    en: {
      prompt: "An engineering team is new to AWS and needs a small virtual private server for development and testing. Which service offers a simple monthly bundle that includes compute, SSD storage, and a data transfer allowance?",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates containerized applications. The bundled virtual server with storage and a data transfer allowance is offered by Lightsail."],
        B: ["Amazon Lightsail","Lightsail provides preconfigured instances and a bundle including compute capacity, storage, and data transfer."],
        C: ["AWS CloudFormation","CloudFormation provisions infrastructure declared in templates. The services created determine the applicable charges."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 provides configurable virtual machines with different pricing options and associated resources. Lightsail bundles the items described in the scenario."],
      },
      note: "Amazon Lightsail offers VPS bundles that combine compute capacity, SSD storage, and a data transfer allowance. Bundle pricing is predictable within the plan limits, while extra use or resources can be billed separately.",
    },
    highlights: { "pt-BR": ["servidor virtual","desenvolvimento e testes","pacote mensal simples"], en: ["virtual private server","development and testing","simple monthly bundle"] },
  },
  26: {
    en: {
      prompt: "According to the AWS Shared Responsibility Model, which of the following is the responsibility of the customer?",
      options: {
        A: ["Configuring the firewall and network settings for Amazon EC2 workloads","The customer configures workload traffic controls, such as the security group rules associated with instances."],
        B: ["Operating the infrastructure that runs Amazon DynamoDB","AWS maintains the hardware, platform, and infrastructure for the managed service. Customers control access to their DynamoDB data."],
        C: ["Protecting hardware infrastructure","AWS protects and operates the hardware infrastructure underlying its cloud services."],
        D: ["Edge locations security","AWS is responsible for securing the physical edge locations as part of its global infrastructure."],
      },
      note: "In Amazon EC2, AWS maintains the infrastructure that hosts instances. The customer configures workload permissions and controls, including security groups and resource connectivity. In DynamoDB, AWS operates the service infrastructure, while the customer manages their data and access.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada da AWS","responsabilidade do cliente"], en: ["AWS Shared Responsibility Model","responsibility of the customer"] },
  },
  27: {
    en: {
      prompt: "Which of the following statements is CORRECT regarding the scope of an Amazon Virtual Private Cloud (VPC)?",
      options: {
        A: ["A VPC spans all Availability Zones (AZs) within an AWS region","The virtual network is created in one Region and can contain subnets in that Region's zones."],
        B: ["A VPC spans all AWS regions within an Availability Zone (AZ)","An Availability Zone is a subdivision of a Region, and a VPC has Regional scope."],
        C: ["A VPC spans all Availability Zones (AZs) in all AWS regions","A VPC spans the zones of its own Region. Networks in other Regions retain their own scope."],
        D: ["Amazon VPC spans all subnets in all AWS regions","A subnet belongs to a specific VPC and is located in a zone of that VPC's Region."],
      },
      note: "A VPC has Regional scope and spans the Availability Zones of its Region. Each subnet is created in a single zone. Extensions such as Local Zones and Outposts are associated with a Region and do not make a VPC a global resource.",
    },
    highlights: { "pt-BR": ["escopo de uma Amazon Virtual Private Cloud (VPC)"], en: ["scope of an Amazon Virtual Private Cloud (VPC)"] },
  },
  28: {
    en: {
      prompt: "Which types of monitoring can be provided by Amazon CloudWatch? (Select TWO)",
      options: {
        A: ["Resource utilization","CloudWatch collects metrics such as EC2 instance CPU utilization so teams can monitor these indicators over time."],
        B: ["Application performance","Metrics, logs, and traces allow teams to observe application performance indicators and investigate failures."],
        C: ["Management of AWS accounts","AWS Organizations governs accounts and applies policies within an organization. CloudWatch provides observability for resources and applications."],
        D: ["Auditing API calls as account activity events","CloudTrail records API calls for auditing. CloudWatch Logs can receive and analyze those records, which are produced by CloudTrail."],
        E: ["Official public notices about AWS service interruptions","AWS Health publishes these notices. CloudWatch metrics and alarms help evaluate observed effects on the workload."],
      },
      note: "CloudWatch collects metrics, logs, and traces to monitor resources and applications. It can measure observed application availability, for example. AWS Health publishes official outage notices about AWS services.",
    },
    highlights: { "pt-BR": ["tipos de monitoramento","Amazon CloudWatch","Selecione duas opções"], en: ["types of monitoring","Amazon CloudWatch","Select TWO"] },
  },
  29: {
    en: {
      prompt: "Which two named design principles belong to the Operational Excellence pillar of the AWS Well-Architected Framework? (Select two)",
      options: {
        A: ["Anticipate failure","The pillar recommends studying failure scenarios and validating procedures and team response before a real disruption."],
        B: ["Build scalable architectures","This title appears among the Performance Efficiency principles. It includes resources that adapt to demand changes."],
        C: ["Maintain traceability","This title belongs to the Security pillar, which recommends tracking and auditing actions and changes across the environment."],
        D: ["Automatically recover from failure","This title belongs to the Reliability pillar and covers monitoring signals and initiating recovery actions."],
        E: ["Make frequent, small, reversible changes","The pillar recommends incremental changes that can be rolled back to reduce the impact of failures."],
      },
      note: "Operational Excellence calls for anticipating failure and making frequent, small, reversible changes. Controlled tests help assess how the team and the workload respond. Smaller changes limit their impact and are easier to reverse.",
    },
    highlights: { "pt-BR": ["princípios de design","pilar Excelência operacional","Selecione duas opções"], en: ["named design principles","Operational Excellence pillar","Select two"] },
  },
  30: {
    en: {
      prompt: "Which two factors can affect the charge for an Amazon EBS volume itself, excluding snapshots and separate data transfer charges? (Select two)",
      options: {
        A: ["The Amazon EC2 instance type the Amazon EBS Elastic volume is attached to","The instance type can limit available volume performance, but the volume's own rate follows its type and settings."],
        B: ["Volume type","Different types have different rates and billing components, such as capacity, performance, or both."],
        C: ["Data type","The content format is not a pricing dimension. Rates depend on the volume type and applicable usage dimensions."],
        D: ["Provisioned IOPS","Provisioned input/output operations per second can incur charges for supported types, such as io2 volumes."],
        E: ["Data transfer IN","Inbound transfer is not a component of the volume rate. The question separates volume charges from other services or transfers."],
      },
      note: "Volume type affects the rate and which billing components apply. Provisioned IOPS incur charges for applicable volume types and settings. Storage capacity and throughput can also contribute to the price. EBS offers single-AZ volumes and Multi-AZ options for supported types.",
    },
    highlights: { "pt-BR": ["cobrança pelo próprio volume do Amazon EBS","sem considerar snapshots","Selecione duas opções"], en: ["charge for an Amazon EBS volume itself","excluding snapshots","Select two"] },
  },
  31: {
    en: {
      prompt: "An organization wants to restore an Amazon EBS volume in another Availability Zone in the same Region using a standard Regional EBS snapshot. Which service provides the underlying storage for this snapshot?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","Regional snapshot data resides in AWS-managed S3 buckets. Customers manage the snapshot through EC2 or EBS interfaces."],
        B: ["Amazon Elastic Compute Cloud (Amazon EC2)","The EC2 console can manage snapshots, but the backup data does not reside on an instance. EBS stores it using S3."],
        C: ["Amazon Elastic File System (Amazon EFS)","EFS provides network file systems. Regional snapshots of EBS block volumes use S3 for underlying storage."],
        D: ["Amazon Relational Database Service (Amazon RDS)","RDS manages databases and provides its own backups. The question concerns Regional snapshots of EBS volumes."],
      },
      note: "EBS stores Regional snapshots in AWS-managed S3 buckets that customers cannot access through S3 interfaces. Standard-tier snapshots are incremental. Snapshot data replication lets customers create a volume in another Availability Zone in the same Region.",
    },
    highlights: { "pt-BR": ["restaurar um volume do Amazon EBS","outra Zona de Disponibilidade","snapshot regional padrão do EBS"], en: ["restore an Amazon EBS volume","another Availability Zone","Regional EBS snapshot"] },
  },
  32: {
    en: {
      prompt: "A company needs a dedicated physical network connection with high bandwidth between its on-premises data center and AWS, bypassing the public internet. Which option provides the underlying connection?",
      options: {
        A: ["VPC Endpoints","An endpoint provides private access to a supported service or resource. An on-premises client can reach it if appropriate connectivity to AWS is already in place."],
        B: ["AWS Direct Connect","It provides the dedicated network connection in the scenario and bypasses the public internet."],
        C: ["VPC peering connection","Peering connects AWS virtual networks. It does not provide the physical link from the on-premises data center to AWS."],
        D: ["AWS Site-to-Site VPN","A VPN creates encrypted tunnels. It can use the public internet or operate with private IP addresses over Direct Connect, which supplies the dedicated circuit."],
      },
      note: "AWS Direct Connect establishes a dedicated network connection between company infrastructure and the AWS network at a Direct Connect location. The company can combine it with encryption options, such as a private IP Site-to-Site VPN, depending on its configuration.",
    },
    highlights: { "pt-BR": ["conexão física dedicada","alta largura de banda","sem passar pela internet pública"], en: ["dedicated physical network connection","high bandwidth","bypassing the public internet"] },
  },
  33: {
    en: {
      prompt: "What is the primary use case for Amazon GuardDuty?",
      options: {
        A: ["Encrypting data in transit between AWS services using TLS certificates.","AWS Certificate Manager provisions and manages supported certificates. TLS uses those certificates and protects the connection. AWS KMS manages cryptographic keys, and GuardDuty detects threats."],
        B: ["Protecting web applications from common exploits and vulnerabilities such as SQL injection","AWS WAF applies rules to web requests to reduce application-layer risks. GuardDuty focuses on detecting suspicious activity and producing findings."],
        C: ["Enforcing secure communication between VPCs using network traffic filtering","AWS Network Firewall can enforce filtering for traffic routed through it. GuardDuty uses traffic signals to identify potential threats."],
        D: ["Detecting malicious activity and threats in your AWS accounts and workloads","GuardDuty monitors data sources in the AWS environment and produces findings when it detects potentially malicious activity."],
      },
      note: "Amazon GuardDuty detects threats across accounts and workloads using signals such as AWS CloudTrail management events, network flows, and DNS queries. When it identifies suspicious activity, it produces findings to support investigation and response.",
    },
    highlights: { "pt-BR": ["principal caso de uso","Amazon GuardDuty"], en: ["primary use case","Amazon GuardDuty"] },
  },
  34: {
    en: {
      prompt: "Which AWS service exposes API operations such as AssumeRole that directly issue temporary security credentials to authorized principals?",
      options: {
        A: ["AWS Web Application Firewall (AWS WAF)","AWS WAF inspects web requests and applies rules. AWS STS issues credentials for an IAM role session."],
        B: ["AWS Security Token Service (AWS STS)","STS provides operations such as AssumeRole and returns temporary session credentials to authorized principals."],
        C: ["Amazon Cognito","Cognito identity pools can provide temporary access to AWS resources based on user identity. The underlying issuance uses STS."],
        D: ["AWS IAM Identity Center","IAM Identity Center centralizes workforce access and can make temporary credentials available for authorized accounts. AssumeRole is an STS operation."],
      },
      note: "AWS STS issues expiring session credentials with permissions limited by the session context. It offers Regional endpoints. If the global endpoint is resolved through AWS DNS in a Region enabled by default, the request can be served in the same Region.",
    },
    highlights: { "pt-BR": ["operações de API como AssumeRole","credenciais de segurança temporárias","entidades autorizadas"], en: ["API operations such as AssumeRole","temporary security credentials","authorized principals"] },
  },
  35: {
    en: {
      prompt: "Which Amazon Elastic Compute Cloud (Amazon EC2) Auto Scaling feature restores healthy capacity after an instance fails a health check?",
      options: {
        A: ["Lower cost by adjusting the number of Amazon EC2 instances","Reducing excess capacity matches the instance count to demand. Replacement after a health check failure is part of fleet health management."],
        B: ["Replacing unhealthy Amazon EC2 instances","The group replaces unhealthy instances with new instances. Healthy targets that remain can continue serving traffic when the architecture has enough redundancy."],
        C: ["Distributing load to Amazon EC2 instances","Elastic Load Balancing distributes incoming traffic among eligible targets. It can supply health information to EC2 Auto Scaling."],
        D: ["Having the right amount of computing capacity","Desired capacity is the size of the group. Instance replacement restores that capacity after an instance becomes unhealthy."],
      },
      note: "When EC2 Auto Scaling marks an instance in service as unhealthy, it can replace the instance to maintain the group's desired capacity. An application also needs sufficient redundancy to continue serving requests during replacement.",
    },
    highlights: { "pt-BR": ["repõe a capacidade","falha em uma verificação de integridade"], en: ["restores healthy capacity","fails a health check"] },
  },
  36: {
    en: {
      prompt: "A company wants a three-year Amazon EC2 Reserved Instance discount. The team expects to change to a different instance family in the same Region during the term and wants to exchange its reservation. Which Reserved Instance type should it choose?",
      options: {
        A: ["Convertible reserved instance (RI)","Convertible supports exchanges for eligible configurations, including a different instance family in the same Region."],
        B: ["Standard reserved instance (RI)","A Standard RI may allow modifications to eligible attributes. Exchange into an offer for a different family is a Convertible capability."],
        C: ["Scheduled reserved instance (RI)","Scheduled is a legacy option. The EC2 offering classes for this comparison are Standard and Convertible, and the request is to exchange the reservation during its term."],
        D: ["Adaptable reserved instances (RI)","The published offering classes are Standard and Convertible. Convertible is the class that supports exchanges."],
      },
      note: "A Convertible Reserved Instance can be exchanged for another Convertible reservation in the same Region, subject to exchange rules, including equal or higher value. A zonal Reserved Instance also reserves capacity in its Availability Zone. Expected growth alone does not determine which class to buy.",
    },
    highlights: { "pt-BR": ["três anos","outra família de instâncias","trocar a reserva"], en: ["three-year","different instance family","exchange its reservation"] },
  },
  37: {
    en: {
      prompt: "Which VPC security control can explicitly deny inbound traffic from a specific source IP address at the subnet level?",
      options: {
        A: ["Network Access Control List (network ACL)","A network ACL supports explicit deny rules for traffic entering or leaving its associated subnets."],
        B: ["Security Group","Security groups act on associated resources and use allow rules. Explicit subnet-level deny rules belong to network ACLs."],
        C: ["Amazon GuardDuty","GuardDuty analyzes activity for signs of threats and generates findings for investigation."],
        D: ["VPC Flow Logs","VPC Flow Logs records information about IP traffic for monitoring and diagnostics. The VPC controls determine whether traffic is accepted or rejected."],
      },
      note: "A network ACL is associated with a subnet. It supports both allow and deny rules and checks inbound and outbound traffic independently. A security group uses stateful allow rules on the associated resources.",
    },
    highlights: { "pt-BR": ["negar explicitamente","no nível da sub-rede"], en: ["explicitly deny","at the subnet level"] },
  },
  38: {
    en: {
      prompt: "A research lab needs to record configuration changes for supported AWS resources and receive notifications when those recorded configurations change. Which service can assist with this task?",
      options: {
        A: ["Amazon Inspector","Amazon Inspector scans supported workloads and emits security findings. AWS Config maintains the history of recorded resource configuration items."],
        B: ["AWS Secrets Manager","Secrets Manager manages secrets, access, and rotation. The requested record concerns the configuration of a range of AWS resources."],
        C: ["AWS Config","AWS Config can record resource configuration changes and send a change notification through the configured Amazon SNS delivery channel."],
        D: ["AWS Trusted Advisor","Trusted Advisor provides findings and recommendations from best-practice checks. A configuration recorder and an item-change message are AWS Config capabilities."],
      },
      note: "AWS Config records configuration items for supported resources and keeps their configuration history. It can publish configuration change notifications to an Amazon SNS topic when recording and delivery have been configured.",
    },
    highlights: { "pt-BR": ["registrar mudanças de configuração","receber notificações"], en: ["record configuration changes","receive notifications"] },
  },
  39: {
    en: {
      prompt: "A company is estimating the infrastructure Total Cost of Ownership (TCO) of its current data center as a baseline for a move to AWS. Which two items are direct costs of operating that data center? (Select two)",
      options: {
        A: ["Application advertising","Advertising is a marketing expense. This question scopes the TCO to running the data center infrastructure."],
        B: ["Server administration","The labor allocated to administering the on-premises servers is an infrastructure operations cost."],
        C: ["Electronic equipment at office","Ordinary office equipment belongs to a separate cost scope when it is unrelated to running the data center under assessment."],
        D: ["Power/Cooling","Power and cooling are facility costs associated with operating servers and other data center equipment."],
        E: ["Number of end-users","User count may inform workload sizing and demand estimates. It is a planning input, while the TCO adds up the associated monetary costs."],
      },
      note: "An on-premises infrastructure TCO can include the labor used to operate servers and the cost of power and cooling. The migration business case can compare those current costs with estimated AWS costs and other relevant assumptions.",
    },
    highlights: { "pt-BR": ["custo total de propriedade (TCO) da infraestrutura","custos diretos de operação"], en: ["infrastructure Total Cost of Ownership (TCO)","direct costs of operating"] },
  },
  40: {
    en: {
      prompt: "A data science team needs a managed platform to build, train, and deploy its own machine learning models across a variety of tasks. Which AWS service should it use?",
      options: {
        A: ["Amazon Comprehend","Comprehend performs natural language analysis. Its custom models serve specific text tasks such as classification or entity recognition."],
        B: ["Amazon Connect","Amazon Connect provides a cloud contact center for customer interactions and agent workflows."],
        C: ["Amazon SageMaker AI","SageMaker AI supports training and hosting a range of customer-designed models and provides managed tooling for their lifecycle."],
        D: ["Amazon Polly","Amazon Polly converts text into synthesized speech for applications."],
      },
      note: "Amazon SageMaker AI supports the lifecycle of custom machine learning models, from experimentation and training to deployment for inference.",
    },
    highlights: { "pt-BR": ["criar, treinar e implantar","seus próprios modelos de machine learning para tarefas variadas"], en: ["build, train, and deploy","its own machine learning models"] },
  },
  41: {
    en: {
      prompt: "Which AWS tool can provide best practice recommendations for performance, service limits, and cost optimization?",
      options: {
        A: ["Amazon Inspector","Inspector detects vulnerabilities and unintended network exposure in supported workloads. Trusted Advisor has broader checks across performance, quota, and cost categories."],
        B: ["Amazon CloudWatch","CloudWatch collects operational metrics and logs and supports alarms. The question asks for built-in best-practice checks covering several categories."],
        C: ["AWS Health Dashboard - Service health","The public dashboard reports events affecting AWS services. The categories in the question are part of Trusted Advisor."],
        D: ["AWS Trusted Advisor","Its checks surface recommendations and alerts across performance, service quotas, and opportunities to optimize cost."],
      },
      note: "AWS Trusted Advisor runs account checks across categories including cost optimization, performance, service limits, security, fault tolerance, and operational excellence. Access to checks depends on the support plan and feature.",
    },
    highlights: { "pt-BR": ["desempenho, limites de serviço e otimização de custos"], en: ["performance, service limits, and cost optimization"] },
  },
  42: {
    en: {
      prompt: "A growing start-up needs to discover and classify sensitive data, such as personal information, in its Amazon S3 buckets at scale. Which fully managed AWS service can help?",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager manages secrets that applications use, such as database credentials. S3 object classification is a Macie capability."],
        B: ["AWS Key Management Service (AWS KMS)","AWS KMS manages cryptographic keys and their use. A team may use encryption to protect objects after identifying their sensitivity."],
        C: ["Amazon Macie","Macie inspects eligible S3 objects for sensitive data and provides findings that identify affected objects and data categories."],
        D: ["AWS Artifact","AWS Artifact provides AWS compliance reports and agreements for audit and assurance needs."],
      },
      note: "Amazon Macie analyzes eligible Amazon S3 objects using managed or custom data identifiers and reports findings for investigation. The team can use the findings to prioritize data protection and remediation.",
    },
    highlights: { "pt-BR": ["descobrir e classificar dados confidenciais","buckets do Amazon S3"], en: ["discover and classify sensitive data","Amazon S3 buckets"] },
  },
  43: {
    en: {
      prompt: "Changing a single Amazon Elastic Compute Cloud (Amazon EC2) instance to a larger instance type with more vCPUs and memory is an example of which concept?",
      options: {
        A: ["Loose coupling","Loose coupling reduces dependencies between components so changes and failures are easier to isolate."],
        B: ["Horizontal scaling","Horizontal scaling adds capacity by adding instances or other resources to share the workload."],
        C: ["Vertical scaling","The example increases the vCPU and memory capacity of one instance by changing its type."],
        D: ["Managing increasing volumes of data","That objective describes a data management challenge. The action in this example is to increase a single compute resource's capacity."],
      },
      note: "Vertical scaling increases the capacity of a single compute resource, such as moving an EC2 workload to a larger instance type. Horizontal scaling increases capacity by adding resources.",
    },
    highlights: { "pt-BR": ["única instância","tipo maior, com mais vCPUs e memória"], en: ["single","larger instance type with more vCPUs and memory"] },
  },
  44: {
    en: {
      prompt: "A new customer with one account in the commercial AWS partition needs 24/7 access to Cloud Support Engineers by phone, web, and chat. Which AWS Support plan among these options meets that requirement with the lowest published minimum charge?",
      options: {
        A: ["AWS Enterprise Support","Enterprise Support provides the requested support channels. Its published minimum is higher than the Business Support+ minimum."],
        B: ["AWS Basic Support","Basic Support includes account and billing assistance and self-service resources. Business Support+ adds access to technical support engineers through the requested channels."],
        C: ["AWS Developer Support","Developer Support is a legacy plan that is outside the current offer for new commercial customers. It did not provide the required round-the-clock support through all three channels."],
        D: ["AWS Business Support+","Business Support+ provides the required access channels and has the lowest published minimum among the listed current plans with this type of technical support."],
      },
      note: "AWS Business Support+ includes 24/7 access to Cloud Support Engineers by phone, web, and chat and has a lower published minimum charge than Enterprise Support. Basic provides account and billing assistance.",
    },
    highlights: { "pt-BR": ["novo cliente","acesso a engenheiros de suporte 24 horas por dia","menor cobrança mínima publicada"], en: ["new customer","24/7 access to Cloud Support Engineers","lowest published minimum charge"] },
  },
  45: {
    en: {
      prompt: "Which AWS service provides managed user sign-up, sign-in, and access control for customers of a web or mobile application?",
      options: {
        A: ["AWS Organizations","AWS Organizations provides centralized governance and consolidated billing for a set of AWS accounts."],
        B: ["AWS Identity and Access Management (AWS IAM)","IAM controls access by identities to AWS resources. Cognito provides enrollment and authentication flows for an application’s customers."],
        C: ["AWS IAM Identity Center","IAM Identity Center manages workforce access to assigned AWS accounts and supported applications."],
        D: ["Amazon Cognito","Cognito user pools support sign-up, sign-in, identity federation, and tokens for web and mobile applications."],
      },
      note: "Amazon Cognito user pools provide a user directory and authentication for an application's users. The app can use tokens to control access, and identity pools can supply temporary AWS credentials where needed.",
    },
    highlights: { "pt-BR": ["cadastro, login e controle de acesso gerenciados","clientes de uma aplicação web ou móvel"], en: ["managed user sign-up, sign-in, and access control","customers of a web or mobile application"] },
  },
  46: {
    en: {
      prompt: "Which AWS development framework lets teams define cloud infrastructure with reusable constructs in Python or JavaScript and synthesize AWS CloudFormation templates from that code?",
      options: {
        A: ["AWS Cloud Development Kit (AWS CDK)","The CDK exposes constructs in supported programming languages and synthesizes app definitions into CloudFormation templates."],
        B: ["AWS CodeBuild","CodeBuild runs build and test workflows. It can run a build step for CDK code, while the CDK defines the constructs and synthesizes the templates."],
        C: ["AWS Elastic Beanstalk","Elastic Beanstalk manages the deployment and lifecycle of application environments. The requested construct-based authoring framework is the CDK."],
        D: ["AWS CloudFormation","CloudFormation provisions and updates stacks from templates. The CDK is the framework that generates those templates from construct-based application code."],
      },
      note: "The AWS CDK lets teams describe AWS resources with reusable constructs in a supported programming language. During synthesis, it generates AWS CloudFormation templates, which CloudFormation uses to provision and update resources.",
    },
    highlights: { "pt-BR": ["constructs reutilizáveis","Python ou JavaScript","gerar modelos do AWS CloudFormation"], en: ["reusable constructs","Python or JavaScript","synthesize AWS CloudFormation templates"] },
  },
  47: {
    en: {
      prompt: "A company with predictable Amazon EC2 usage wants a Reserved Instance discount. Which term lengths are offered when purchasing a new Standard or Convertible EC2 Reserved Instance directly from AWS? (Select two)",
      options: {
        A: ["2 years","Two years may be an amount of time remaining on a resale listing. AWS offers new reservations with a one- or three-year term."],
        B: ["3 years","Three years is one of the standard term choices for a new purchase from AWS."],
        C: ["1 year","One year is one of the standard term choices for a new purchase from AWS."],
        D: ["5 years","AWS publishes one- and three-year terms for a new EC2 Reserved Instance."],
        E: ["6 months","A six-month remaining term may be available through a resale listing. The direct-purchase choices in the question are one year and three years."],
      },
      note: "AWS offers new EC2 Reserved Instances with one-year or three-year terms. A Standard reservation sold by another customer through the Reserved Instance Marketplace can have a shorter remaining term.",
    },
    highlights: { "pt-BR": ["nova Reserved Instance Standard ou Convertible do EC2","diretamente da AWS"], en: ["new Standard or Convertible EC2 Reserved Instance","directly from AWS"] },
  },
  48: {
    en: {
      prompt: "A brand-new startup would like to remove its need to manage the underlying infrastructure and focus on the deployment and management of its applications. Which type of cloud computing does this refer to?",
      options: {
        A: ["Platform as a Service (PaaS)","The provider manages the underlying platform and the customer manages applications deployed on it."],
        B: ["Infrastructure as a Service (IaaS)","IaaS offers computing, storage, and networking components. For a virtual server, the customer typically also maintains the guest operating system and the application stack."],
        C: ["On-premises","On-premises describes where the workload is deployed. PaaS describes which layers of a cloud service the provider manages."],
        D: ["Software as a Service (SaaS)","A SaaS customer uses a complete application managed by the provider. The scenario asks to deploy and manage a customer-owned application."],
      },
      note: "Platform as a Service provides a managed application platform. The customer remains responsible for deploying and managing the application and for its data and access settings.",
    },
    highlights: { "pt-BR": ["infraestrutura subjacente","implantação e na gestão de suas próprias aplicações"], en: ["underlying infrastructure","deployment and management of its applications"] },
  },
  49: {
    en: {
      prompt: "Which of the following are the advantages of using the AWS Cloud? (Select TWO)",
      options: {
        A: ["Increase speed and agility","Teams can provision resources quickly and start experiments or deployments without waiting for hardware procurement."],
        B: ["Trade operational expense for capital expense","The cloud advantage is the substitution of up-front capital spending with variable spending based on service consumption."],
        C: ["AWS is responsible for security in the cloud","AWS protects the infrastructure that runs cloud services. The customer applies security controls to workloads and data according to the services in use."],
        D: ["Limited scaling","Elasticity allows capacity to adjust to demand. The ability to scale can still be subject to quotas, availability, and workload design."],
        E: ["Stop guessing about capacity","Teams can add or remove capacity as needs change, reducing the need to estimate and purchase peak capacity up front."],
      },
      note: "Provisioning cloud resources on demand reduces the wait to start an experiment or deployment. Elasticity gives teams the ability to adjust capacity as demand changes, within service quotas and workload constraints.",
    },
    highlights: { "pt-BR": ["vantagens de usar a nuvem AWS","Selecione duas opções"], en: ["advantages of using the AWS Cloud","Select TWO"] },
  },
  50: {
    en: {
      prompt: "A company wants native Amazon S3 server records of requests made to one of its buckets for an access audit. Which Amazon S3 feature provides those records?",
      options: {
        A: ["S3 Versioning","Versioning keeps multiple versions of an object so previous versions can be recovered. An object version is separate from a request log."],
        B: ["S3 cross-region replication (S3 CRR)","S3 CRR asynchronously copies eligible objects to a bucket in another Region. Access logging records bucket requests."],
        C: ["Amazon S3 Bucket Policies","A bucket policy defines access permissions for the bucket and its objects. Server access logs contain request records."],
        D: ["Amazon S3 server access logging","S3 server access logging captures details about requests made to a bucket, such as the operation and response status. Delivery is best effort."],
      },
      note: "S3 server access logging records details of requests to a bucket and delivers them on a best-effort basis to a configured destination. AWS CloudTrail is another option for auditing S3 API activity.",
    },
    highlights: { "pt-BR": ["registros nativos do servidor do Amazon S3","auditoria de acesso"], en: ["native Amazon S3 server records","access audit"] },
  },
  51: {
    en: {
      prompt: "A startup wants to analyze its AWS costs and get AWS Savings Plans purchase recommendations based on its own recent eligible usage. Which tool should it use?",
      options: {
        A: ["AWS Budgets","AWS Budgets monitors targets and can send cost, usage, or Savings Plans alerts. The requested purchase recommendations are available through Cost Explorer and the Savings Plans console."],
        B: ["AWS Cost & Usage Report (AWS CUR)","AWS CUR exports billing and usage records that can support analysis. The question asks for the AWS-generated commitment recommendation."],
        C: ["AWS Cost Explorer","Cost Explorer supports cost and usage analysis and provides access to Savings Plans recommendations calculated from the account's usage history."],
        D: ["AWS Pricing Calculator","AWS Pricing Calculator models expected costs and can support comparisons between scenarios. Savings Plans purchase recommendations use eligible past account usage through Cost Explorer."],
      },
      note: "With Cost Explorer enabled, AWS provides customized Savings Plans purchase recommendations in Billing and Cost Management. Recommendations are based on past usage and can estimate commitment and savings. Future results depend on how the workload evolves.",
    },
    highlights: { "pt-BR": ["analisar seus custos na AWS","recomendações de compra","seu próprio uso recente elegível"], en: ["analyze its AWS costs","purchase recommendations","its own recent eligible usage"] },
  },
  52: {
    en: {
      prompt: "A company runs workloads for several departments in the same AWS account. What is the simplest way to break down the costs of existing resources that support tagging by department?",
      options: {
        A: ["Create different virtual private cloud (VPCs) for different departments","VPCs organize connectivity. To group existing resource charges by the department using them, record the department as a cost dimension."],
        B: ["Tag resources by department and activate the tag for cost allocation","The tag value identifies the department for each tagged resource. An active tag can be used for cost analysis within the same account."],
        C: ["Create one account for all departments and share this account","Using one account for all departments does not by itself record which department generated each cost. Identities and permissions are still managed individually."],
        D: ["Create different accounts for different departments","Separate accounts can help with account-level allocation and isolation. For eligible resources already in one account, tags meet the requirement with fewer infrastructure changes."],
      },
      note: "Use a key such as Department with the corresponding value on each eligible resource. The tag can then be activated for cost allocation and used to group or filter billing data.",
    },
    highlights: { "pt-BR": ["mesma conta AWS","recursos existentes","por departamento"], en: ["same AWS account","existing resources","by department"] },
  },
  53: {
    en: {
      prompt: "Which of the following statements is an AWS best practice when architecting for the Cloud?",
      options: {
        A: ["Security comes last","Security principles address controls in workload design and throughout operations, including identity, traceability, and data protection."],
        B: ["Automate repeatable operational tasks","Defining operations as code makes procedures repeatable and lets teams validate changes consistently."],
        C: ["Prefer managing servers for every workload","Managed services can reduce infrastructure maintenance when they meet the workload's requirements."],
        D: ["Close coupling","Components with well-defined interfaces and loose coupling help limit the impact of dependency failures."],
      },
      note: "Automation makes tasks repeatable and helps apply the same checks to each change. Operations as code, small changes, and automated validation are operational excellence practices.",
    },
    highlights: { "pt-BR": ["boa prática da AWS","projetar arquiteturas para a nuvem"], en: ["AWS best practice","architecting for the Cloud"] },
  },
  54: {
    en: {
      prompt: "What is the billing increment for a standard Windows Server Amazon EC2 On-Demand instance, after the minimum charge for the launch?",
      options: {
        A: ["Pay per day","The On-Demand pricing in this scenario uses an increment smaller than a day. Running time is counted in seconds."],
        B: ["Pay per second","The Windows Server On-Demand rate is applied in one-second increments. There is a 60-second initial minimum."],
        C: ["Pay per minute","The initial 60 seconds are the minimum charge. Usage above that minimum is counted by the second."],
        D: ["Pay per hour","A rate may be displayed per hour for comparison. The Windows Server usage measurement unit in this scenario is a second."],
      },
      note: "Usage of a Windows Server instance covered by standard On-Demand pricing is billed in one-second increments, with a 60-second minimum per launch.",
    },
    highlights: { "pt-BR": ["incremento de cobrança","Amazon EC2 sob demanda com Windows Server","cobrança mínima"], en: ["billing increment","Windows Server Amazon EC2 On-Demand","minimum charge"] },
  },
  55: {
    en: {
      prompt: "Which IAM feature helps review the AWS services allowed by an IAM user's identity-based policies alongside the user's last recorded access attempts?",
      options: {
        A: ["IAM credentials report","The credential report shows credential status such as passwords and keys. The Last Accessed tab shows services and recent attempts."],
        B: ["IAM policy","A policy specifies permissions and conditions. Recorded access attempts are displayed on the Last Accessed tab."],
        C: ["Multi-Factor Authentication (MFA)","MFA strengthens authentication by adding a sign-in factor. Features such as Last Accessed help audit permissions and usage."],
        D: ["IAM Access Advisor (Last Accessed information)","It shows services allowed by identity policies and the latest recorded attempt timestamps to help review privileges."],
      },
      note: "Access Advisor, shown on the IAM Last Accessed tab, lists services allowed by identity policies and displays the latest observed attempts. An attempt can have been denied. Reviewing effective access also requires considering other relevant policy types.",
    },
    highlights: { "pt-BR": ["políticas de identidade","últimas tentativas de acesso registradas"], en: ["identity-based policies","last recorded access attempts"] },
  },
  56: {
    en: {
      prompt: "Which serverless data integration service combines a central metadata catalog, crawlers for discovering schemas, and managed extract, transform, and load (ETL) jobs?",
      options: {
        A: ["Amazon Athena","It runs serverless SQL and can produce transformed data through queries. It can query metadata from the Data Catalog provided by Glue."],
        B: ["Amazon Redshift","Redshift is a data warehouse and can transform data with SQL. Glue provides the combination of crawlers, catalog, and jobs described."],
        C: ["AWS Glue","It combines a catalog, schema discovery through crawlers, and managed data integration jobs."],
        D: ["Amazon EMR","EMR can run data processing and ETL workloads, including with EMR Serverless. It can use the Data Catalog managed by Glue."],
      },
      note: "AWS Glue provides data integration and transformation jobs, the Data Catalog, and crawlers that can infer schemas and update metadata. Analytics services can consume the cataloged tables.",
    },
    highlights: { "pt-BR": ["integração de dados","crawlers para descobrir esquemas","extração, transformação e carregamento (ETL)"], en: ["serverless data integration","crawlers for discovering schemas","extract, transform, and load (ETL) jobs"] },
  },
  57: {
    en: {
      prompt: "A company needs to keep secondary backup copies of on-premises data for at least 30 days in objects larger than 128 KiB. It rarely reads these copies, can recreate them if an Availability Zone is lost, and needs immediate access when restoring. Which listed S3 storage class minimizes storage cost for this scenario?",
      options: {
        A: ["Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA)","It has lower storage cost than Standard-IA and provides immediate access to infrequently read data. It has a 30-day minimum storage charge and a retrieval fee."],
        B: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","It offers immediate access and multi-zone storage. The extra resilience increases storage cost compared with One Zone-IA."],
        C: ["Amazon S3 Standard","It is designed for frequent access and makes objects immediately available. Its storage cost exceeds One Zone-IA, which suits the infrequently read copies in this scenario."],
        D: ["Amazon S3 Glacier Deep Archive","It stores objects at lower cost but requires a restore request. Retrieval takes hours depending on the selected option."],
      },
      note: "S3 One Zone-IA offers immediate access to infrequently read copies in one Availability Zone. The company accepts that dependency because it can re-create the copies. The comparison considers storage cost for rarely read copies.",
    },
    highlights: { "pt-BR": ["cópias secundárias de backup","raramente lê","acesso imediato"], en: ["secondary backup copies","rarely reads","immediate access"] },
  },
  58: {
    en: {
      prompt: "A Cloud Practitioner would like to centrally view, manage, and operate nodes to quickly identify any issues that might impact applications using those resources. Which AWS service can help with this task?",
      options: {
        A: ["Amazon Inspector","It generates security findings for supported workloads. Systems Manager provides operational inventory and administrative actions on managed nodes."],
        B: ["AWS Trusted Advisor","It checks known conditions and recommends improvements. Systems Manager provides controls for operating the fleet."],
        C: ["AWS Health Dashboard - Your Account Health","It shows AWS events affecting the account and resources. Systems Manager manages the fleet's nodes on an ongoing basis."],
        D: ["AWS Systems Manager","It centralizes inventory, diagnostics, and maintenance for nodes that meet service registration, access, and connectivity requirements."],
      },
      note: "AWS Systems Manager centralizes the inventory and operation of managed nodes, which can include EC2 instances and registered hybrid machines. It can track configuration and support actions such as patch management.",
    },
    highlights: { "pt-BR": ["visualizar, gerenciar e operar nós de forma centralizada","problemas que possam afetar as aplicações"], en: ["centrally view, manage, and operate nodes","issues that might impact applications"] },
  },
  59: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which tasks does AWS perform for the underlying infrastructure of an Amazon EC2 workload? (Select two)",
      options: {
        A: ["Data center security","AWS operates the physical facilities and data center access controls."],
        B: ["Installing security patches of the guest operating system (OS)","The EC2 customer manages guest operating system updates and patches for the instance."],
        C: ["Choosing and applying encryption controls to application data","AWS provides cryptographic mechanisms. Customers choose and apply the controls required by their workload."],
        D: ["Operating the underlying AWS network infrastructure","AWS operates the physical network and service infrastructure layers."],
        E: ["Configuring IAM Roles","The customer configures roles and policies for its identities and applications."],
      },
      note: "For EC2, AWS secures and operates the infrastructure that runs the workload, including physical facilities and the underlying network. Customers define controls for their application, guest OS, data, and permissions.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","infraestrutura subjacente","Selecione duas"], en: ["AWS Shared Responsibility Model","underlying infrastructure","Select two"] },
  },
  60: {
    en: {
      prompt: "A company will use AWS Site-to-Site VPN to connect its on-premises network to a VPC. Which component must it configure on its own network to terminate the VPN tunnels?",
      options: {
        A: ["A security group","It filters traffic on VPC resource interfaces. The customer gateway device terminates the tunnel on the local network."],
        B: ["A virtual private gateway (VGW)","The VGW is an AWS-side concentrator attached to the VPC. The scenario asks for the on-premises side."],
        C: ["A VPC endpoint interface","An interface endpoint provides private access to a supported service through AWS PrivateLink. The customer device terminates the Site-to-Site tunnels."],
        D: ["A customer gateway device","It is the physical or software implementation that the local network administrator configures to terminate tunnels on the company's side."],
      },
      note: "The customer gateway device is the hardware or software that terminates the tunnels on the on-premises side. An AWS customer gateway resource represents that device. The AWS side can terminate at a virtual private gateway or another supported target.",
    },
    highlights: { "pt-BR": ["AWS Site-to-Site VPN","na rede da empresa","terminar os túneis VPN"], en: ["AWS Site-to-Site VPN","on its own network","terminate the VPN tunnels"] },
  },
  61: {
    en: {
      prompt: "A streaming company wants managed recommendations for movies based on user interaction history, without designing and training its own recommendation model from scratch. Which AWS service is purpose-built for this requirement?",
      options: {
        A: ["Amazon Comprehend","It identifies entities, sentiment, and other information in text. Generating personalized movie lists from interactions is the Personalize use case described here."],
        B: ["Amazon Lex","Amazon Lex builds voice and text conversational interfaces. It does not generate movie recommendations from interaction history, which is the Amazon Personalize use case."],
        C: ["Amazon SageMaker AI","The team could develop its own recommender with SageMaker AI. Personalize provides managed workflows specialized for recommendations."],
        D: ["Amazon Personalize","It trains managed solutions on company data and provides personalized item recommendations to users."],
      },
      note: "Amazon Personalize uses interaction data and, depending on configuration, item and user data to generate personalized recommendations and rankings. This question is supplementary practice because Amazon Personalize is listed outside the current CLF-C02 exam scope.",
    },
    highlights: { "pt-BR": ["recomendações gerenciadas","histórico de interações","sem projetar e treinar do zero"], en: ["managed recommendations","user interaction history","without designing and training"] },
  },
  62: {
    en: {
      prompt: "A team has estimated planned costs with AWS Pricing Calculator. Which AWS service can now deploy a template for the same infrastructure across selected accounts and Regions?",
      options: {
        A: ["Amazon Lightsail","It provides bundles for launching virtual servers and applications. StackSets deploys template-based stacks across multiple targets."],
        B: ["AWS Directory Service for Microsoft Active Directory (AWS Managed Microsoft AD)","It provides a managed directory for applications and resources that integrate with Active Directory."],
        C: ["AWS CodeDeploy","It automates delivery of application revisions to supported targets. CloudFormation StackSets manages infrastructure stacks across accounts and Regions."],
        D: ["AWS CloudFormation","StackSets applies a centralized template to stacks in selected accounts and Regions, subject to permissions and resource availability in each target."],
      },
      note: "AWS CloudFormation StackSets uses a template to create and manage stacks in selected accounts and Regions. Planned infrastructure costs can be estimated separately in AWS Pricing Calculator.",
    },
    highlights: { "pt-BR": ["estimou os custos planejados","implantar um template","contas e Regiões selecionadas"], en: ["estimated planned costs","deploy a template","selected accounts and Regions"] },
  },
  63: {
    en: {
      prompt: "Which statement is INCORRECT for a single-AZ Amazon EBS volume with Multi-Attach disabled?",
      options: {
        A: ["The volume can retain data after the attached EC2 instance is terminated","This statement is correct when the volume setting to delete on instance termination is disabled."],
        B: ["The volume is created in a specific Availability Zone (AZ)","A single-AZ volume belongs to one AZ and can be attached to an instance in that zone."],
        C: ["The volume can be attached to at most one instance at a time","Without Multi-Attach, the volume can be detached or attached to one instance. Multi-Attach permits concurrent attachments for supported volumes and instances in the same zone."],
        D: ["The same single-AZ volume can be attached to an instance in a different Availability Zone","The instance must be in the single-AZ volume's zone. To use the data in another zone, a new volume can be created there from a snapshot. The separate Multi-AZ configuration maintains active and standby replicas."],
      },
      note: "A single-AZ EBS volume is created in one AZ. It can outlive the instance when automatic deletion on termination is disabled. The Multi-AZ configuration for supported volume types and the Multi-Attach option within a single AZ are distinct features.",
    },
    highlights: { "pt-BR": ["INCORRETA","volume Amazon EBS de zona única","Multi-Attach desativado"], en: ["INCORRECT","single-AZ Amazon EBS volume","Multi-Attach disabled"] },
  },
  64: {
    en: {
      prompt: "For a workload running on Amazon EC2, which responsibilities apply to both AWS and the customer at their respective layers under the Shared Responsibility Model? (Select two)",
      options: {
        A: ["Operating system configuration at the host and guest layers","AWS configures the virtualization host. The customer configures the instance's guest operating system."],
        B: ["Configuration management","Both parties manage configurations. AWS manages underlying devices and services. Customers manage configurations in the environments and applications they control."],
        C: ["Disposal of disk drives in AWS data centers","Disposing of hardware in AWS data centers is part of AWS infrastructure management."],
        D: ["Classifying customer data","The customer determines data sensitivity and appropriate controls. AWS provides services that help implement those controls."],
        E: ["Data center security","AWS is responsible for physical security controls at the facilities where it operates services."],
      },
      note: "AWS maintains host and infrastructure device configuration. In EC2, the customer administers the guest operating system and the configuration of applications and resources it uses. Both layers implement these controls within their own responsibilities.",
    },
    highlights: { "pt-BR": ["carga executada no Amazon EC2","respectivas camadas","Selecione duas"], en: ["workload running on Amazon EC2","respective layers","Select two"] },
  },
  65: {
    en: {
      prompt: "A development team owns hundreds of microservices. It already has active repository associations in an AWS code review tool and wants to keep using those associations to receive automated recommendations on code changes. Which option matches this existing setup?",
      options: {
        A: ["AWS Trusted Advisor","It recommends improvements to AWS environment configuration and operations. Automated application code review through repository associations is a Reviewer function."],
        B: ["AWS CodeBuild","It runs team-defined build, test, and validation steps, including quality tools integrated into the build. The code review associations described are a CodeGuru Reviewer feature."],
        C: ["Amazon CodeGuru Reviewer","It generates recommendations for supported repositories with an existing association. New associations are unavailable."],
        D: ["AWS X-Ray","It collects request traces from running applications to help investigate performance and errors in distributed systems."],
      },
      note: "Amazon CodeGuru Reviewer continues to review code in previously associated repositories. New associations have been unavailable since November 7, 2025. AWS identifies Amazon Q Developer as an option for new code review workflows. CodeGuru is outside the current CLF-C02 scope and is included here as supplementary practice.",
    },
    highlights: { "pt-BR": ["associações ativas de repositórios","recomendações automáticas sobre mudanças no código","configuração existente"], en: ["active repository associations","automated recommendations on code changes","existing setup"] },
  },
};
