// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "Which statements describe the current AWS Support plans and their included benefits? (Select two)",
      options: {
        A: ["Contextual guidance is available only to AWS Enterprise Support customers","Business Support+ also provides contextual guidance. Unified Operations includes consultative architecture guidance for specific workloads."],
        B: ["Basic Support includes AWS Countdown Premium for critical events at no additional charge","Countdown Premium is specialized support for critical events. A recurring subscription is among the Unified Operations benefits."],
        C: ["AWS Enterprise Support includes a designated Technical Account Manager","A designated TAM coordinates technical guidance and helps customers plan and improve their AWS workloads. Unified Operations also includes a designated TAM."],
        D: ["Business Support+ and Enterprise Support both include the same dedicated billing concierge benefit","The plan comparison lists the dedicated billing concierge separately from general help with billing and account questions. Enterprise Support includes that specialized benefit."],
        E: ["Basic Support includes core Trusted Advisor checks","Basic Support provides core checks and guidance. Business Support+ and the higher plans include more checks."],
      },
      note: "Basic Support includes the core Trusted Advisor checks. Business Support+ adds an expanded set of checks and contextual support. Both Enterprise Support and Unified Operations include a designated Technical Account Manager. Specialized event and billing support depends on the plan.",
    },
    highlights: { "pt-BR": ["planos atuais do AWS Support","benefícios incluídos","Selecione duas"], en: ["current AWS Support plans","included benefits","Select two"] },
  },
  2: {
    en: {
      prompt: "A financial consulting company wants a documented, automated reference deployment for its AWS solution. It needs a catalog where it can find a packaged architecture, deployment templates, and implementation guidance that it can adapt. Which AWS resource should it consult?",
      options: {
        A: ["AWS Solutions Library","The catalog publishes solutions with implementation guides and deployment assets. The team can choose an appropriate solution and adapt the documented configuration."],
        B: ["AWS CloudFormation","CloudFormation provisions and manages resources described in templates. The Solutions Library is the catalog where the team can find a packaged reference solution."],
        C: ["AWS Quick Sight","AWS Quick Sight provides business intelligence and interactive dashboards within AWS Quick. Deployment reference solutions are listed in the Solutions Library."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk manages application environments on supported platforms. The library publishes reference solutions and their deployment guidance."],
      },
      note: "The AWS Solutions Library brings together reference solutions with implementation guides and, where provided, deployable assets such as CloudFormation templates. The earlier Quick Starts and Partner Solutions catalog points to the Solutions Library. The team should verify the features and customization options of its chosen solution.",
    },
    highlights: { "pt-BR": ["implantação de referência documentada e automatizada","um catálogo","modelos de implantação"], en: ["automated reference deployment","a catalog","deployment templates"] },
  },
  3: {
    en: {
      prompt: "Which of the following represents the correct scenario where an Auto Scaling group's (ASG) predictive scaling can be effectively used to maintain the required number of AWS resources?",
      options: {
        A: ["To manage a fixed number of resources in the Auto Scaling group","A fixed group can maintain its configured desired capacity. A forecast is useful when the required capacity changes predictably."],
        B: ["To manage a workload that exhibits recurring load patterns that are specific to the day of the week or the time of day","Forecasting recurrent peaks from historical load lets Auto Scaling prepare capacity ahead of anticipated demand."],
        C: ["To help configure a scaling policy to keep the average aggregate CPU utilization of your Auto Scaling group at 40 percent","Target tracking adjusts capacity based on the difference between measured CPU utilization and the target."],
        D: ["To scale the group reactively based on the current Amazon SQS backlog per instance","A dynamic target tracking policy can use backlog per instance as its metric. This reacts to the queue rather than forecasting a recurring pattern."],
      },
      note: "Predictive scaling forecasts demand from historical load metrics. It is useful for recurring patterns, such as a daily peak, especially when instances take time to start. Target tracking adjusts capacity in response to an observed metric relative to a target.",
    },
    highlights: { "pt-BR": ["escalabilidade preditiva","antecipar a capacidade necessária"], en: ["predictive scaling","maintain the required number"] },
  },
  4: {
    en: {
      prompt: "An organization already has a supported AWS Snowball Edge device. Which AWS application provides a graphical interface for managing the device and copying files locally?",
      options: {
        A: ["AWS OpsHub","OpsHub provides a graphical way to manage supported Snowball Edge devices, view metrics, and transfer data locally."],
        B: ["AWS Transfer Family","Transfer Family provides managed file transfer endpoints for workflows involving services such as S3 and EFS. Device management is an OpsHub feature."],
        C: ["Amazon WorkSpaces Applications","WorkSpaces Applications streams desktop applications to end users. OpsHub manages supported Snowball Edge devices locally."],
        D: ["AWS Config","AWS Config tracks configuration and compliance for supported AWS resources. Managing an eligible physical Snowball Edge device uses OpsHub."],
      },
      note: "AWS OpsHub for Snow Family is a local graphical application that supports tasks such as managing supported Snowball Edge devices, transferring files, and viewing device information. Snowball Edge is unavailable to new customers, so the scenario assumes an existing eligible device.",
    },
    highlights: { "pt-BR": ["já possui um dispositivo AWS Snowball Edge","interface gráfica","copiar arquivos localmente"], en: ["already has a supported AWS Snowball Edge device","graphical interface","copying files locally"] },
  },
  5: {
    en: {
      prompt: "Which of the following statements are true about AWS Elastic Beanstalk? (Select two)",
      options: {
        A: ["Elastic Beanstalk can deploy and manage applications while automating the provisioning of environment resources","The service can create and configure environment resources based on the selected platform and environment settings."],
        B: ["Elastic Beanstalk offers web environments only and has no worker environment tier","In addition to web server environments, Elastic Beanstalk supports worker environments for background application tasks."],
        C: ["AWS Elastic Beanstalk supports Java, .NET, PHP, but does not support Docker web applications","Docker is a supported platform. The supported versions and configuration options depend on the platform branch."],
        D: ["Elastic Beanstalk can provision resources and deploy an application, but it cannot automate scaling of its load-balanced environment","A load-balanced environment can use an Auto Scaling group that adjusts capacity in response to its configured scaling conditions."],
        E: ["There is no additional charge for AWS Elastic Beanstalk. You pay only for the underlying AWS resources that your application consumes","Resources used by the environment, such as EC2 and storage, are billed according to their own pricing."],
      },
      note: "Elastic Beanstalk deploys application versions into managed environments and handles tasks such as provisioning capacity and monitoring environment health. Depending on environment type, it can also manage load balancing and automatic scaling. There is no separate charge for Elastic Beanstalk itself.",
    },
    highlights: { "pt-BR": ["AWS Elastic Beanstalk","Selecione duas"], en: ["AWS Elastic Beanstalk","Select two"] },
  },
  6: {
    en: {
      prompt: "Which AWS tool can use sufficient historical billing data to forecast account spending over the next 12 months?",
      options: {
        A: ["AWS Marketplace","The marketplace lists software, data, and services available from sellers. Account spending forecasts are a Cost Explorer feature."],
        B: ["AWS Pricing Calculator","Pricing Calculator estimates the cost of a modeled configuration or planned usage. Cost Explorer forecasts spending from recorded cost patterns."],
        C: ["AWS Cost Explorer","Cost Explorer analyzes recorded costs and usage and presents forecast spending based on available historical data."],
        D: ["Consolidated Billing of AWS Organizations","Consolidated billing combines charges and payment across member accounts. The forecasts are available through Cost Explorer."],
      },
      note: "AWS Cost Explorer uses historical costs to produce forecasts. When enough data is available, the monthly forecast can extend beyond 12 months. The forecast is an estimate and can change as usage changes.",
    },
    highlights: { "pt-BR": ["histórico de cobrança suficiente","próximos 12 meses"], en: ["historical billing data","next 12 months"] },
  },
  7: {
    en: {
      prompt: "An e-learning company wants to build a knowledge graph by leveraging a fully managed database. Which of the following is the best fit for this requirement?",
      options: {
        A: ["Amazon Neptune","Neptune Database is designed for queries across connected entities and relationships, including knowledge graph workloads."],
        B: ["Amazon DocumentDB","DocumentDB stores and queries structured documents with MongoDB compatibility. Neptune is the purpose-built graph database."],
        C: ["Amazon Relational Database Service (Amazon RDS)","Amazon RDS manages relational database engines. Its primary model is relational tables rather than native graph traversal."],
        D: ["Amazon DynamoDB","DynamoDB supports key-value and document data models. Neptune provides native graph models and graph queries for highly connected data."],
      },
      note: "Neptune Database is a managed graph database. It represents entities and relationships using supported graph models such as property graphs and RDF. Applications can use a corresponding graph query language to navigate relationships.",
    },
    highlights: { "pt-BR": ["grafo de conhecimento","banco de dados totalmente gerenciado"], en: ["knowledge graph","fully managed database"] },
  },
  8: {
    en: {
      prompt: "A company wants a dedicated network connection from its on-premises data center to AWS that does not depend on the public internet for the transport path. Which AWS service meets this requirement?",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides the dedicated path and supports virtual interfaces for different connectivity needs. Encryption can be configured separately when required."],
        B: ["AWS Site-to-Site VPN","Site-to-Site VPN establishes encrypted tunnels. A tunnel alone does not give the customer a dedicated physical transport path. It can also be configured over Direct Connect in supported architectures."],
        C: ["Amazon API Gateway","API Gateway publishes and manages APIs for application backends. This requirement is for a dedicated network connection."],
        D: ["Amazon CloudFront","CloudFront delivers content through a network of edge locations. Direct Connect connects the on-premises network to AWS through dedicated transport."],
      },
      note: "AWS Direct Connect establishes a dedicated network path from a customer network to AWS through a Direct Connect location. Private connectivity and encryption are distinct requirements. For compatible connections, MACsec can encrypt the link. A VPN can provide an encrypted tunnel in suitable designs.",
    },
    highlights: { "pt-BR": ["conexão de rede dedicada","data center local","internet pública"], en: ["dedicated network connection","on-premises data center","public internet"] },
  },
  9: {
    en: {
      prompt: "An e-commerce company is moving applications and files from an on-premises NFS system to Amazon EC2. The applications must concurrently mount a managed, shared Linux file system that provides primary file storage without using an S3 bucket as its data store. Which AWS storage service should it select?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS presents block devices to EC2 instances. Compatible Multi-Attach configurations share a block volume, while the scenario calls for a managed shared NFS file system."],
        B: ["Amazon Elastic File System (Amazon EFS)","EFS is a managed shared NFS file system with storage independent of an S3 bucket. Multiple EC2 instances can access the same file system."],
        C: ["AWS Storage Gateway","Storage Gateway connects existing applications to AWS storage. S3 File Gateway provides file access backed by S3 objects. EFS supplies the primary shared file system required here."],
        D: ["Amazon Simple Storage Service (Amazon S3)","S3 stores objects. S3 Files can expose data in an S3 bucket through an NFS file system, which still depends on a linked S3 bucket."],
      },
      note: "Amazon EFS provides an elastic, managed NFS file system that multiple EC2 instances can mount. The migration can preserve a shared file-system access model. S3 Files is another managed NFS access option when a linked S3 bucket holds the object data.",
    },
    highlights: { "pt-BR": ["sistema NFS local","montar simultaneamente","armazenamento primário em arquivos"], en: ["on-premises NFS system","concurrently mount","primary file storage"] },
  },
  10: {
    en: {
      prompt: "A university wants a low-cost disaster recovery strategy for its research application. It can tolerate losing a few hours of data and can wait for infrastructure to be rebuilt and data to be restored during recovery. Which strategy best fits?",
      options: {
        A: ["Backup and restore strategy","This approach keeps recoverable backups and provisions the recovery environment when needed. The acceptable delay allows the team to avoid maintaining a running recovery stack."],
        B: ["Warm standby strategy","A scaled-down but working environment is kept running in the recovery location. It reduces restart time and adds ongoing operating costs."],
        C: ["Multi-site active/active strategy","Multiple sites handle production traffic. It offers a faster recovery profile with more infrastructure to operate."],
        D: ["Pilot light strategy","A minimal core environment stays active and can be expanded for recovery. It requires more running infrastructure than backup and restore."],
      },
      note: "Backup and restore is a cost-efficient option when the application can wait for redeployment and data restoration. The university must schedule and verify backups against its recovery point objective, and test whether restoring the workload meets its recovery time objective.",
    },
    highlights: { "pt-BR": ["recuperação de desastres de baixo custo","algumas horas de dados","recriação da infraestrutura"], en: ["low-cost disaster recovery strategy","few hours of data","wait for infrastructure to be rebuilt"] },
  },
  11: {
    en: {
      prompt: "Which VPC network controls accept CIDR blocks as sources or destinations in their inbound and outbound traffic rules? (Select two)",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer analyzes billing and usage. It does not configure traffic rules for VPC resources."],
        B: ["AWS Lambda","Lambda executes functions. When a function connects to a VPC, controls such as its security groups govern network traffic."],
        C: ["Security group","A security group rule can allow incoming traffic from, or outgoing traffic to, an IPv4 or IPv6 range expressed in CIDR."],
        D: ["Amazon Simple Storage Service (Amazon S3)","An S3 bucket policy can use CIDR in an IP address condition for authorization. Subnet or interface traffic rules are VPC network controls."],
        E: ["Network access control list (network ACL)","A network ACL rule can allow or deny traffic for a source or destination range specified in CIDR."],
      },
      note: "Security groups and network ACLs support IPv4 or IPv6 CIDR ranges in traffic rules. Security groups apply to associated network interfaces and have allow rules. Network ACLs apply at the subnet level and support both allow and deny rules.",
    },
    highlights: { "pt-BR": ["controles de rede da VPC","blocos CIDR","Selecione dois"], en: ["VPC network controls","CIDR blocks","Select two"] },
  },
  12: {
    en: {
      prompt: "A company needs a managed pipeline to build, test, and distribute updated server images for Amazon EC2 and compatible on-premises virtual machine workflows. Which AWS service should the company use?",
      options: {
        A: ["AWS Systems Manager","Systems Manager automates operational tasks on managed resources. It can support Image Builder operations, while Image Builder is the dedicated managed image pipeline."],
        B: ["Amazon EC2 Amazon Machine Image (AMI)","An AMI is an image used to launch instances and can be a pipeline input or output. The pipeline that builds, tests, and distributes it is Image Builder."],
        C: ["AWS CloudFormation templates","A CloudFormation template declares infrastructure resources and can provision an Image Builder pipeline. The workflow for building and testing images is managed by Image Builder."],
        D: ["EC2 Image Builder","Image Builder provides managed pipelines to build new versions of images, test them, and distribute them to supported destinations."],
      },
      note: "EC2 Image Builder automates repeatable creation, testing, and distribution of machine and container images. Teams define their recipe and distribution settings. Deployment outside AWS depends on the supported export formats and restrictions for the image.",
    },
    highlights: { "pt-BR": ["pipeline gerenciado","criar, testar e distribuir","imagens de servidor"], en: ["managed pipeline","build, test, and distribute","server images"] },
  },
  13: {
    en: {
      prompt: "A manager needs to identify the IAM principal that made a recent API call to change a security group in an AWS account. Which AWS service records the relevant event and identity?",
      options: {
        A: ["AWS X-Ray","X-Ray traces requests through application components. CloudTrail records account management API calls with caller information."],
        B: ["AWS CloudTrail","From the recorded management event, the team can inspect the API action, the affected resource information, and the responsible IAM principal or session."],
        C: ["Amazon Inspector","Inspector assesses vulnerabilities and network reachability for supported workloads. The caller identity for this configuration change is part of the CloudTrail event."],
        D: ["AWS Trusted Advisor","Trusted Advisor provides recommendations through checks. To investigate who made the API call, use the account activity record in CloudTrail."],
      },
      note: "AWS CloudTrail records account activity such as management API calls. Its event record includes information about the request and caller identity. A change may originate from an IAM user, a role session, or another AWS principal rather than an individual user.",
    },
    highlights: { "pt-BR": ["principal do IAM","chamada de API recente","alterar um grupo de segurança"], en: ["IAM principal","recent API call","change a security group"] },
  },
  14: {
    en: {
      prompt: "An organization plans to launch a product in one AWS Region. It needs to provision its initial environment quickly and have capacity adjust automatically as demand changes. Which cloud advantages directly meet these needs? (Select two)",
      options: {
        A: ["Trade fixed expense for variable expense","This is a cost model benefit. It changes how resources are paid for, while the scenario specifically asks for fast provisioning and automatic capacity adjustment."],
        B: ["Go global in minutes","Building close to users in multiple locations supports global expansion. The product here starts in one Region."],
        C: ["Benefit from massive economies of scale","Pooling demand across customers can lower variable costs. The required capabilities are agility and elasticity."],
        D: ["Enable automatic scaling of resources based on demand","Elasticity lets capacity increase or decrease as observed load changes, when the workload and service are configured to support this behavior."],
        E: ["Increase speed and agility","On-demand provisioning reduces initial setup time and helps teams build and deploy workloads quickly."],
      },
      note: "Agility reduces the time it takes to provision resources and start running the workload. Elasticity lets the environment expand or contract with demand. Together these benefits support a fast launch and continued capacity adjustment.",
    },
    highlights: { "pt-BR": ["provisionar o ambiente inicial rapidamente","ajustar a capacidade de forma automática","Selecione duas"], en: ["provision its initial environment quickly","capacity adjust automatically","Select two"] },
  },
  15: {
    en: {
      prompt: "An AWS Cloud Practitioner wants to browse AWS reference architecture diagrams and design patterns for cloud solutions. Which AWS resource is designed for this purpose?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor checks resources and gives recommendations for an environment. The Architecture Center is a library of reference designs."],
        B: ["AWS Architecture Center","AWS publishes reference architecture diagrams and technical guidance in the Architecture Center."],
        C: ["AWS Marketplace","The marketplace helps teams discover and procure software and services. AWS reference diagrams and design patterns are organized in the Architecture Center."],
        D: ["APN Consulting Partner","A consulting partner can design or implement solutions for a customer. The Architecture Center is the AWS resource for browsing reference diagrams."],
      },
      note: "The AWS Architecture Center publishes reference architecture diagrams, design patterns, and guidance. It helps teams compare how different cloud solutions are assembled and operated.",
    },
    highlights: { "pt-BR": ["diagramas de arquitetura de referência","padrões de projeto"], en: ["reference architecture diagrams","design patterns"] },
  },
  16: {
    en: {
      prompt: "A provider operates a finished application. Customers use the application without maintaining its underlying software or infrastructure. Which cloud service model describes this arrangement?",
      options: {
        A: ["Infrastructure as a Service (IaaS)","IaaS provides infrastructure building blocks such as virtual servers, networking, and storage. Customers manage more of the system they build on them."],
        B: ["Product as a Service (Paas)","The AWS taxonomy uses Platform as a Service for PaaS. A finished provider-operated software application is SaaS."],
        C: ["Software as a Service (SaaS)","The provider delivers and operates an application that customers can use directly, such as a webmail service."],
        D: ["Platform as a Service (PaaS)","PaaS provides a managed platform on which the customer deploys and manages its own applications."],
      },
      note: "In software as a service, the provider runs and maintains the finished application. The customer uses the application and manages its own settings, access, and data as applicable. Web-based email is a typical example.",
    },
    highlights: { "pt-BR": ["aplicação pronta","sem manter","modelo de serviço em nuvem"], en: ["finished application","without maintaining","cloud service model"] },
  },
  17: {
    en: {
      prompt: "A company stores video files in Amazon S3 and needs a managed service to transcode them into formats for playback on mobile devices. Which AWS service should it use for a new workflow?",
      options: {
        A: ["Amazon Transcribe","Transcribe converts speech to text and can produce captions. The required task is to encode the video for playback devices."],
        B: ["AWS Glue","Glue integrates and transforms data for analytics. MediaConvert provides built-in file-based video encoding jobs."],
        C: ["AWS Elemental MediaConvert","MediaConvert creates outputs suited to different devices from source media fed into transcoding jobs."],
        D: ["Amazon Comprehend","Comprehend identifies information such as entities or sentiment in text. MediaConvert transcodes video files."],
      },
      note: "AWS Elemental MediaConvert is a managed file-based video transcoding service. A job can read media from Amazon S3 and produce outputs with supported codecs and formats for playback. Amazon Elastic Transcoder ended on November 13, 2025. MediaConvert is listed outside the CLF-C02 exam scope and is included here as supplementary practice.",
    },
    highlights: { "pt-BR": ["transcodificá-los","dispositivos móveis","novo fluxo"], en: ["transcode them","playback on mobile devices","new workflow"] },
  },
  18: {
    en: {
      prompt: "Which AWS service provides managed, individual cloud desktops that employees can access from supported devices in different locations?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3) buckets","S3 buckets store objects. A general purpose bucket is created in a selected AWS Region."],
        B: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides an individually assigned managed desktop. A user can reach it remotely with a supported client or, for compatible configurations, a browser."],
        C: ["AWS Snowball","Snowball Edge is a physical device for offline data migration and certain edge computing workloads. AWS limits its availability to existing customers."],
        D: ["Amazon Elastic File System (Amazon EFS)","EFS provides a shared managed file system that compute clients mount. WorkSpaces Personal provides desktop sessions."],
      },
      note: "Amazon WorkSpaces Personal provides each user with a dedicated cloud desktop in a supported AWS Region. Users may connect remotely from supported devices. Remote access and the Region where the desktop runs are separate aspects of the service.",
    },
    highlights: { "pt-BR": ["desktops individuais gerenciados na nuvem","dispositivos compatíveis","locais diferentes"], en: ["managed, individual cloud desktops","supported devices","different locations"] },
  },
  19: {
    en: {
      prompt: "Which AWS service provides a managed message broker for connecting a growing fleet of IoT devices to the cloud without provisioning servers?",
      options: {
        A: ["AWS IoT Gateway","The device gateway is a component of AWS IoT Core. The named service that supplies the managed endpoint and message broker is AWS IoT Core."],
        B: ["AWS Control Tower","Control Tower sets up and governs a multi-account AWS environment. Its controls apply to the accounts in that environment."],
        C: ["AWS IoT Core","AWS IoT Core receives and routes device messages through managed endpoints, with authentication and authorization suited to the connection type."],
        D: ["Amazon Connect","Amazon Connect supplies a cloud contact center for interactions between a business and its customers."],
      },
      note: "AWS IoT Core authenticates devices and lets them exchange messages with a managed broker, subject to service quotas. Device clients can use supported protocols, such as MQTT and MQTT over WebSockets. Protocol and feature support depend on the connection method.",
    },
    highlights: { "pt-BR": ["broker gerenciado","frota crescente de dispositivos IoT","sem provisionar servidores"], en: ["managed message broker","fleet of IoT devices","without provisioning servers"] },
  },
  20: {
    en: {
      prompt: "A weather application uses DynamoDB. Seasonal traffic spikes lead to repeated reads of the same items. The application accepts eventually consistent results. Which managed, DynamoDB API-compatible cache can reduce read latency and ease the read load on the table?",
      options: {
        A: ["Amazon DynamoDB Accelerator","DAX is a managed cache designed for DynamoDB access patterns. A suitable DAX client can repeat compatible reads with fewer requests reaching the table."],
        B: ["Amazon CloudFront","CloudFront caches HTTP content at edge locations. DynamoDB item reads use the DynamoDB API, for which DAX provides a specialized cache."],
        C: ["Amazon DynamoDB Regulator","DAX is the documented DynamoDB accelerator and cache for this use case."],
        D: ["Amazon ElastiCache","ElastiCache can serve as an application-layer cache. The application must manage its caching logic and use the supported engine API. DAX provides DynamoDB-compatible operations."],
      },
      note: "DAX can serve repeated, eventually consistent reads from an in-memory cache. This reduces table reads when the cache contains the result. Requests for strongly consistent reads go to DynamoDB.",
    },
    highlights: { "pt-BR": ["leituras repetidas dos mesmos itens","resultados com consistência eventual","compatível com a API do DynamoDB"], en: ["repeated reads of the same items","eventually consistent results","DynamoDB API-compatible cache"] },
  },
  21: {
    en: {
      prompt: "Which of the following is a repository service that helps in maintaining application dependencies via integration with commonly used package managers and build tools like Maven, Gradle, npm, etc?",
      options: {
        A: ["AWS CodeArtifact","CodeArtifact stores versioned packages and integrates with compatible package tools. Teams can publish internal packages and use configured upstream repositories for external dependencies."],
        B: ["AWS CodeStar","AWS CodeStar projects were previously a way to assemble application delivery tools. AWS discontinued the service in July 2024."],
        C: ["AWS CodeCommit","CodeCommit hosts Git source repositories. CodeArtifact supplies the package repository designed for dependency resolution by package clients."],
        D: ["AWS CodeBuild","CodeBuild runs build and test jobs. A job can pull dependencies from CodeArtifact or publish its build outputs to a configured package repository."],
      },
      note: "AWS CodeArtifact is a managed repository for publishing and consuming software packages. It works with supported package managers and can fetch packages from configured upstream repositories. The official CLF-C02 exam guide lists CodeArtifact outside the exam scope.",
    },
    highlights: { "pt-BR": ["manter dependências de aplicativos","gerenciadores de pacotes","Maven, Gradle e npm"], en: ["maintaining application dependencies","package managers","Maven, Gradle, npm"] },
  },
  22: {
    en: {
      prompt: "Which of the following statements are correct regarding the health monitoring and reporting capabilities supported by AWS Elastic Beanstalk? (Select two)",
      options: {
        A: ["Basic health checks can verify that the environment’s Auto Scaling group is available and has a minimum size of at least one instance","Basic health reporting checks supporting resources in the environment. One check confirms the availability and minimum size of the Auto Scaling group."],
        B: ["With basic health reporting, the environment resources publish the CloudWatch metrics shown in the monitoring graphs","Basic reporting uses metrics that resources such as EC2 and ELB publish to CloudWatch. Elastic Beanstalk itself publishes no CloudWatch metrics in basic mode."],
        C: ["AWS Elastic Beanstalk provides only basic health reporting system; Combined with Elastic Load Balancing (ELB), they provide advanced health check features","Elastic Beanstalk offers enhanced health reporting as a separate option. It combines information from several sources, including the environment’s instances."],
        D: ["In a single instance environment, AWS Elastic Beanstalk determines the instance's health by monitoring the Elastic Load Balancing (ELB) health settings","Single-instance environments use EC2 status checks. ELB health check settings apply to load-balanced environments."],
        E: ["The basic health reporting system that provides information about the health of instances in an AWS Elastic Beanstalk environment does not use health checks performed by Elastic Load Balancing (ELB)","For a load-balanced environment, basic reporting uses the ELB health checks."],
      },
      note: "Elastic Beanstalk offers basic and enhanced health reporting. A load-balanced environment can use ELB health checks. A single-instance environment uses EC2 status checks. With basic reporting, the AWS resources in the environment publish the metrics that appear in CloudWatch graphs.",
    },
    highlights: { "pt-BR": ["monitoramento e relatórios de integridade","AWS Elastic Beanstalk","Selecione duas opções"], en: ["health monitoring and reporting","AWS Elastic Beanstalk","Select two"] },
  },
  23: {
    en: {
      prompt: "A financial services company must retain data for 10 years. The data is rarely read, and restoration can take hours. Among these options, which Amazon S3 storage class is designed to minimize the storage charge for this archive?",
      options: {
        A: ["Amazon S3 Glacier Flexible Retrieval","Flexible Retrieval offers lower latency retrieval choices than Deep Archive. The scenario prioritizes the price of holding an archive that is rarely read."],
        B: ["Amazon S3 Intelligent-Tiering","Intelligent-Tiering moves eligible objects between access tiers as access patterns change. Here, the company already knows that the archive will rarely be read."],
        C: ["Amazon S3 Glacier Deep Archive","Deep Archive is designed for long retention and rare restores. It has the lowest storage rate among these options, and the company can wait for data recovery."],
        D: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","Standard-IA is designed for infrequent reads that still require immediate access. Its storage rate is higher than the archival class selected here."],
      },
      note: "S3 Glacier Deep Archive is the lowest-price Amazon S3 storage class for long-term archives among these choices. Access requires a restore request. Retrieval time and charges depend on the retrieval option and Region.",
    },
    highlights: { "pt-BR": ["reter dados por 10 anos","raramente são lidos","restauração pode levar horas","cobrança de armazenamento"], en: ["retain data for 10 years","rarely read","restoration can take hours","storage charge"] },
  },
  24: {
    en: {
      prompt: "A company wants to migrate a traditional MySQL CRM application to a managed AWS database while keeping its relational data model and MySQL-compatible interface. Which service fits?",
      options: {
        A: ["Amazon DynamoDB","DynamoDB stores key-value and document data. Moving a relational CRM to it would require adapting the data model and database access."],
        B: ["Amazon Neptune","Neptune supports graph data models and graph query languages. An existing MySQL application needs a compatible relational engine in this scenario."],
        C: ["Amazon ElastiCache","ElastiCache provides managed in-memory data stores used for caching and related workloads. The CRM needs a MySQL-compatible primary database."],
        D: ["Amazon Aurora","Aurora supports a MySQL-compatible edition. It can preserve the relational model, subject to checking compatibility with the engine version and required features."],
      },
      note: "Amazon Aurora MySQL-Compatible Edition is a managed relational database engine in Amazon RDS. Compatibility depends on the selected engine version and the features the application uses, so migration includes checking the application and database schema.",
    },
    highlights: { "pt-BR": ["CRM tradicional com MySQL","modelo relacional","interface compatível com MySQL"], en: ["traditional MySQL CRM application","relational data model","MySQL-compatible interface"] },
  },
  25: {
    en: {
      prompt: "Which statements describe the standard AWS Region and Availability Zone infrastructure? (Select two)",
      options: {
        A: ["An Availability Zone (AZ) contains multiple standard AWS Regions","A Region contains its Availability Zones. Each AZ includes one or more discrete data centers in that Region."],
        B: ["AWS encrypts traffic on the AWS-managed network links between Availability Zones","AWS protects the inter-AZ links with network-level encryption. This describes the AWS infrastructure layer."],
        C: ["A standard AWS Region and an Availability Zone are the same infrastructure boundary","An AZ is a smaller boundary within its Region. It has its own facilities and is separated from other AZs."],
        D: ["A standard AWS Region consists of multiple isolated and physically separate Availability Zones in a geographic area","A standard Region groups separate AZs. Deploying across AZs can help reduce the impact of a disruption isolated to one zone."],
        E: ["Customers must enable inter-AZ link encryption in the AWS console","AWS manages the encryption on those infrastructure links. Customers separately configure protections required by their application or network design."],
      },
      note: "A standard AWS Region contains physically separate AZs. AWS encrypts traffic on the AWS-managed network links between those zones. Link encryption protects that part of the path, while application-level encryption such as TLS has separate requirements.",
    },
    highlights: { "pt-BR": ["infraestrutura padrão","Regiões e Zonas de Disponibilidade","Selecione duas opções"], en: ["standard AWS Region","Availability Zone infrastructure","Select two"] },
  },
  26: {
    en: {
      prompt: "Which AWS service is used to store and commit code privately and also offer features for version control?",
      options: {
        A: ["AWS CodeStar","CodeStar was a project setup service that linked other tools, including Git repositories. AWS discontinued it in July 2024."],
        B: ["AWS CodeCommit","CodeCommit supplies the private remote Git repository and supports normal version control operations, including commits, branches, and merges."],
        C: ["AWS CodeBuild","CodeBuild retrieves input source code and executes build and test jobs. Source history is maintained by the connected version control service."],
        D: ["AWS CodePipeline","CodePipeline orchestrates release stages starting from a source provider. The Git repository is maintained by that provider."],
      },
      note: "AWS CodeCommit hosts managed private Git repositories. Developers can use conventional Git workflows, while the organization controls repository access with AWS IAM. AWS made CodeCommit available to new customers again in November 2025.",
    },
    highlights: { "pt-BR": ["armazenar código e fazer commits de forma privada","controle de versão"], en: ["store and commit code privately","version control"] },
  },
  27: {
    en: {
      prompt: "A company wants to detect bursts of resource provisioning in its test AWS account. Which feature generates an event when the rate of write management API calls deviates significantly from a baseline learned from the account’s past activity?",
      options: {
        A: ["AWS Config","AWS Config records resource configuration and can evaluate rules about configuration. The scenario asks for statistical anomalies in the rate of API calls."],
        B: ["AWS X-Ray","X-Ray traces requests through distributed applications to help diagnose performance and errors. The requested baseline concerns AWS management API activity."],
        C: ["Amazon Detective","Detective helps investigate security activity and findings by linking entities and events. The feature that produces the specified anomaly event is CloudTrail Insights."],
        D: ["AWS CloudTrail Insights","When API call rate Insights is enabled for write management events, CloudTrail can generate an Insights event for a significant deviation from the learned call-rate baseline."],
      },
      note: "CloudTrail Insights establishes a baseline from recorded API activity and reports unusual call rates or error rates when the corresponding Insights types are enabled. A downstream monitoring service can use these reports for notifications. The baseline measures API activity, separate from the number of provisioned resources.",
    },
    highlights: { "pt-BR": ["picos de provisionamento de recursos","taxa de chamadas de gravação à API de gerenciamento","padrão aprendido"], en: ["bursts of resource provisioning","rate of write management API calls","baseline learned"] },
  },
  28: {
    en: {
      prompt: "An ad-tech platform wants a managed stream to ingest events continuously from many producers. Multiple independent consumers must be able to process the same records in near real time. Which service provides the stream?",
      options: {
        A: ["Amazon Kinesis Data Streams","Kinesis accepts records from producers and lets independent consumers read from the same stream during its retention period."],
        B: ["Amazon Simple Queue Service (Amazon SQS)","SQS queues distribute work to consumers that receive and delete messages. The scenario calls for a retained stream with independent readers of the same records."],
        C: ["Amazon EMR","EMR can run data processing frameworks, including streaming workloads. A processing application can use Kinesis as its input stream."],
        D: ["Amazon Redshift","Redshift is a data warehouse that can ingest a stream from a supported service. Its ability to consume a stream is distinct from providing the source stream."],
      },
      note: "Amazon Kinesis Data Streams ingests and retains streaming records so consumers can read them independently. Applications or integrated services process the records after reading them. The stream has a configured retention period.",
    },
    highlights: { "pt-BR": ["receber eventos continuamente","consumidores independentes","os mesmos registros"], en: ["ingest events continuously","independent consumers","the same records"] },
  },
  29: {
    en: {
      prompt: "Which VPC feature applies a stateful firewall to an Amazon EC2 instance’s network interfaces to control inbound traffic?",
      options: {
        A: ["Route Table","A route table selects a next hop based on the destination address. Security group rules govern allowed traffic at the network interface."],
        B: ["Network access control list (network ACL)","A network ACL filters traffic entering or leaving a subnet without tracking connection state."],
        C: ["Security Group","A security group applies stateful allow rules to associated resources, including EC2 network interfaces."],
        D: ["AWS Resource Group","A resource group organizes related resources for management and automation. Security groups control network traffic."],
      },
      note: "A security group controls allowed traffic at associated network interfaces and tracks connections. A network ACL filters traffic at the subnet boundary and evaluates inbound and outbound rules separately.",
    },
    highlights: { "pt-BR": ["firewall com estado","interfaces de rede","tráfego de entrada"], en: ["stateful firewall","network interfaces","inbound traffic"] },
  },
  30: {
    en: {
      prompt: "Which of the following are the security best practices suggested by AWS for Identity and Access Management (IAM)? (Select two)",
      options: {
        A: ["Do not change passwords and access keys once created. This results in failure of connectivity in the application logic","AWS recommends temporary credentials when possible and updating long-term access keys when needed. Workloads should handle credential renewal without depending on an unchanged secret indefinitely."],
        B: ["Do not share security credentials between accounts, use IAM roles instead","A cross-account role can grant an authorized principal scoped access with temporary credentials. Each principal uses its own authenticated identity."],
        C: ["Use root user MFA as a way to delegate root access to multiple employees","MFA adds an authentication factor for root sign-in. Cross-account roles provide scoped delegation through separate identities. AWS requires MFA when the root user signs in for AWS account types described in the IAM guide."],
        D: ["When you create IAM policies, grant the least privileges required to perform a task","Least privilege limits the actions and resources a principal can use to what its task requires."],
        E: ["Share your AWS account root user credentials only if absolutely necessary for performing an important billing operation","AWS recommends protecting the root credentials and using separate authorized identities for work that can be delegated. Reserve root sign-in for tasks that require it."],
      },
      note: "Prefer short-lived credentials through IAM roles. Grant only permissions required for each task. For root sign-ins, MFA protects the root identity. Cross-account role assumption is a separate way to delegate access without sharing credentials.",
    },
    highlights: { "pt-BR": ["práticas de segurança recomendadas","Identity and Access Management","Selecione duas opções"], en: ["security best practices","Identity and Access Management","Select two"] },
  },
  31: {
    en: {
      prompt: "Which of the following are NoSQL database services from AWS? (Select two)",
      options: {
        A: ["Amazon Aurora","Aurora is a relational database compatible with MySQL or PostgreSQL, depending on the edition."],
        B: ["Amazon Neptune","Neptune is a graph database for connected data. Graph databases are one class of NoSQL database."],
        C: ["AWS Storage Gateway","Storage Gateway connects on-premises workloads to AWS storage. Its gateway types address hybrid storage use cases."],
        D: ["Amazon DocumentDB","DocumentDB is a managed document database with MongoDB compatibility. The document model is a category of NoSQL."],
        E: ["Amazon Relational Database Service (Amazon RDS)","Amazon RDS manages relational database engines. Neptune and DocumentDB are the listed options built around nonrelational data models."],
      },
      note: "NoSQL covers multiple data models. Amazon Neptune is a graph database, and Amazon DocumentDB is a document database. Both differ from the relational engines offered by Amazon RDS and Aurora.",
    },
    highlights: { "pt-BR": ["serviços de banco de dados NoSQL","Selecione duas opções"], en: ["NoSQL database services","Select two"] },
  },
  32: {
    en: {
      prompt: "A company wants employees to stream selected existing desktop applications through supported web browsers. It wants to publish those applications individually instead of assigning each employee a dedicated virtual desktop. Which managed service is designed for this use case?",
      options: {
        A: ["Amazon WorkSpaces Applications (formerly Amazon AppStream 2.0)","It hosts existing desktop applications on managed AWS compute resources and makes a published application catalog available to users through supported clients, including browsers."],
        B: ["AWS Snowball","Snowball Edge is a physical device for certain migrations and edge workloads for eligible existing customers. Application streaming is a use case for WorkSpaces Applications."],
        C: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides a persistent desktop assigned to a user and supports browser access in some configurations. The scenario calls for publishing individual applications."],
        D: ["AWS Outposts","Outposts brings AWS-managed infrastructure and supported services to a customer location. Managed application streaming is supplied by WorkSpaces Applications."],
      },
      note: "Amazon WorkSpaces Applications, formerly AppStream 2.0, offers managed application streaming. It can publish individual desktop applications for browser sessions. WorkSpaces Personal assigns each user a dedicated virtual desktop.",
    },
    highlights: { "pt-BR": ["aplicativos de desktop existentes por streaming","navegadores compatíveis","publicar esses aplicativos individualmente"], en: ["stream selected existing desktop applications","supported web browsers","publish those applications individually"] },
  },
  33: {
    en: {
      prompt: "Which AWS feature can maintain a query-based group of related resources in an account so that supported management tools can act on the group?",
      options: {
        A: ["Amazon WorkSpaces","Amazon WorkSpaces provides managed cloud desktops. Resource Groups organizes collections of existing AWS resources."],
        B: ["Tags","Tags label individual resources. A query-based resource group can use matching tags as its membership criteria."],
        C: ["AWS Resource Groups","Resource Groups builds collections based on defined criteria and integrates with tools for managing the grouped resources."],
        D: ["AWS Organizations","Organizations governs AWS accounts and organizational units. Resource Groups builds groups of resources within an AWS account."],
      },
      note: "AWS Resource Groups organize resources around criteria such as shared tags. Supported management tools can act on members of the group. Tags contribute metadata that defines group membership.",
    },
    highlights: { "pt-BR": ["grupo de recursos relacionados","ferramentas de gerenciamento compatíveis"], en: ["query-based group of related resources","management tools"] },
  },
  34: {
    en: {
      prompt: "Which AWS service continuously analyzes telemetry such as CloudTrail management events, VPC flow data, and DNS activity to produce threat findings for unusual or potentially malicious behavior?",
      options: {
        A: ["AWS Security Hub CSPM","Security Hub CSPM checks security posture against standards and consolidates findings, including findings from GuardDuty. AWS Security Hub can correlate findings and prioritize exposures."],
        B: ["Amazon Inspector","Amazon Inspector scans supported workloads and artifacts for vulnerabilities and reports findings. GuardDuty specializes in detecting threats from activity telemetry."],
        C: ["Amazon Detective","Detective relates activity and findings to help security teams investigate a potential incident. GuardDuty directly analyzes the telemetry for threat detection described here."],
        D: ["Amazon GuardDuty","GuardDuty uses supported activity telemetry to identify suspicious patterns and generate threat findings. CloudTrail, VPC flow data, and DNS activity are foundational sources."],
      },
      note: "Amazon GuardDuty is a managed threat detection service. It analyzes supported data sources and generates findings for security teams. Additional protection plans can extend coverage to specific workloads or data sources.",
    },
    highlights: { "pt-BR": ["analisa continuamente sinais","dados de fluxo da VPC","achados de ameaças"], en: ["continuously analyzes telemetry","VPC flow data","threat findings"] },
  },
  35: {
    en: {
      prompt: "Which of the following AWS services will help provision a logically isolated network for your AWS resources?",
      options: {
        A: ["AWS PrivateLink","PrivateLink provides private connectivity from a VPC to supported services. The VPC itself is created through Amazon VPC."],
        B: ["AWS Firewall Manager","Firewall Manager centrally administers supported firewall and security policies across accounts. A virtual network is provisioned through Amazon VPC."],
        C: ["Amazon Virtual Private Cloud (Amazon VPC)","A VPC is a virtual network that you define to deploy resources with logical network isolation."],
        D: ["Amazon Route 53","Route 53 provides DNS, registration, and health checking. A private hosted zone resolves names for associated VPCs."],
      },
      note: "Amazon VPC provides a logically isolated virtual network with address ranges, subnets, and routing that you define. You can launch supported AWS resources in its subnets.",
    },
    highlights: { "pt-BR": ["provisionar","rede logicamente isolada"], en: ["provision","logically isolated network"] },
  },
  36: {
    en: {
      prompt: "An e-commerce application emits a message for every new order. A downstream application can be temporarily unavailable and needs to pull pending messages individually and delete them after processing. Which AWS service is the best fit?",
      options: {
        A: ["AWS Lambda","Lambda runs application code and can consume an SQS queue. SQS provides the pull-based buffer used by the downstream application."],
        B: ["Amazon Simple Queue Service (SQS)","SQS accepts and stores messages independently of the consumer. It lets the consumer receive work when ready and delete each processed message."],
        C: ["Amazon Simple Notification Service (Amazon SNS)","SNS publishes messages to subscribers, including SQS queues. SNS FIFO can also archive and replay messages. The individually acknowledged pull queue in this scenario is SQS."],
        D: ["Amazon Kinesis Data Streams","Kinesis retains records in a stream for readers to process and replay. Readers track their position in the stream, while queue consumers delete individual completed messages in SQS."],
      },
      note: "Amazon SQS durably buffers accepted messages for a configured retention period. The consumer deletes each message after processing. If it does not delete the message before the visibility timeout, delivery can be retried, and a consumer should tolerate possible duplicates.",
    },
    highlights: { "pt-BR": ["temporariamente indisponível","buscar as mensagens pendentes individualmente","excluí-las após o processamento"], en: ["temporarily unavailable","pull pending messages individually","delete them after processing"] },
  },
  37: {
    en: {
      prompt: "Your on-premises monitoring indicates suspected abusive activity originating from AWS resources. Which AWS team handles reports about suspected abuse of AWS resources?",
      options: {
        A: ["Contact the AWS Trust & Safety team","This team reviews suspected abuse reports involving AWS resources through the official reporting channels."],
        B: ["Contact an Amazon executive directly","AWS provides a dedicated reporting channel so the appropriate staff can review suspected abuse."],
        C: ["Contact AWS Support","AWS Support offers help with technical, billing, and account matters according to the plan. AWS Trust & Safety handles suspected abuse reports."],
        D: ["Use AWS Trusted Advisor to log a complaint with AWS","Trusted Advisor runs recommendations and checks for your AWS environment. The abuse channel is operated by AWS Trust & Safety."],
      },
      note: "AWS Trust & Safety receives and investigates reports of suspected abuse involving AWS resources. AWS lists its official abuse-reporting channels and describes this team in the CLF-C02 support domain.",
    },
    highlights: { "pt-BR": ["monitoramento do seu ambiente local","suspeita de atividade abusiva","equipe da AWS trata denúncias"], en: ["on-premises monitoring","suspected abusive activity","team handles reports"] },
  },
  38: {
    en: {
      prompt: "A workload needs more capacity during a daily peak and releases extra capacity as demand falls. Which cloud characteristic describes this ability to match capacity to changing demand?",
      options: {
        A: ["Reliability","Reliability is about performing the intended function correctly and consistently. Capacity that follows demand characterizes elasticity."],
        B: ["Resiliency","Resilience is the ability to withstand or recover from disruptions. The scenario describes capacity changes in response to demand."],
        C: ["Elasticity","Adding capacity for peaks and releasing it during quieter periods lets the workload align resources with changing demand."],
        D: ["Horizontal scaling","Changing the number of instances is one possible mechanism. Elasticity describes acquiring and releasing capacity to track demand, regardless of the mechanism."],
      },
      note: "Elasticity is the ability to add and release resources as demand changes. An Auto Scaling group can implement it by adding or removing instances. A one-time change to instance size is an example of right-sizing.",
    },
    highlights: { "pt-BR": ["libera a capacidade extra","variações da demanda"], en: ["releases extra capacity","changing demand"] },
  },
  39: {
    en: {
      prompt: "Which AWS services have no separate service charge for their orchestration features, while underlying resources and monitoring can still be billed? (Select two)",
      options: {
        A: ["Amazon CloudWatch detailed monitoring for EC2 instances","Detailed monitoring publishes additional metrics at higher frequency. The metrics are subject to CloudWatch pricing and applicable allowances."],
        B: ["AWS Elastic Beanstalk","Beanstalk adds no separate service charge for deployment management. AWS bills applicable resources such as EC2 instances and storage."],
        C: ["An Elastic IP address allocated to your account","An Elastic IP is a public IPv4 address. The public IPv4 rates apply to both allocated idle addresses and in-use addresses, subject to applicable allowances."],
        D: ["Amazon EC2 Spot Instances","Spot Instances are billed at a discounted Spot price for their usage."],
        E: ["AWS Auto Scaling","AWS Auto Scaling charges no separate service fee. Provisioned resources and applicable monitoring are billed separately."],
      },
      note: "AWS Elastic Beanstalk and AWS Auto Scaling have no separate charge for their orchestration. Resources used by deployments or scaling activity, and applicable CloudWatch monitoring, can have charges.",
    },
    highlights: { "pt-BR": ["sem tarifa separada","recursos subjacentes e pelo monitoramento","Selecione duas opções"], en: ["no separate service charge","underlying resources and monitoring","Select two"] },
  },
  40: {
    en: {
      prompt: "A gaming company wants to run compute and storage in a participating mobile carrier’s network, near players connected through that carrier, to minimize network latency. Which AWS offering is designed for this requirement?",
      options: {
        A: ["AWS Snowball Edge","Snowball Edge provides local compute and storage on a portable device to existing eligible customers. Wavelength deploys resources within participating carrier networks."],
        B: ["AWS Outposts","Outposts places managed AWS infrastructure at a customer facility. This scenario asks for placement within a supported mobile carrier network."],
        C: ["AWS Snowball","The Snowball devices address offline bulk data transfer. The requested mobile edge infrastructure is delivered through Wavelength Zones."],
        D: ["AWS Wavelength","Wavelength Zones are designed to place AWS resources at the edge of participating carriers’ networks, reducing the path between connected devices and the application."],
      },
      note: "Wavelength Zones extend AWS compute and storage into participating carriers’ networks. Latency depends on the carrier, location, and connection path. The CLF-C02 guide lists AWS Wavelength outside the exam scope, so this question is complementary practice.",
    },
    highlights: { "pt-BR": ["rede de uma operadora móvel participante","minimizar a latência de rede"], en: ["participating mobile carrier’s network","minimize network latency"] },
  },
  41: {
    en: {
      prompt: "Which of the following statements are correct regarding the AWS Control Tower and Service Control Policies? (Select two)",
      options: {
        A: ["Service control policies (SCPs) set maximum available permissions for applicable principals in member accounts","SCPs constrain what applicable principals can do. The management account and service-linked roles are outside SCP restrictions."],
        B: ["Service control policies (SCPs) constrain every principal in the organization, including principals in the management account","AWS Organizations applies SCPs to applicable principals in member accounts. Principals in the management account are exempt."],
        C: ["AWS Control Tower helps implement a multi-account landing zone and supports standardized accounts and predefined controls","It builds a landing zone, standardizes account provisioning through Account Factory, and applies controls to support ongoing governance."],
        D: ["AWS Control Tower takes responsibility for operating the applications in the accounts in its landing zone","Control Tower governs the account environment. The customer still operates the applications deployed inside those accounts."],
        E: ["Service control policies (SCPs) can directly grant permissions to principals in member accounts","Applicable identity or resource policies grant access. SCPs define the upper limit that also constrains the effective permissions."],
      },
      note: "SCPs set permission ceilings for applicable principals in member accounts and do not grant permissions. AWS Control Tower sets up and governs a multi-account landing zone using preconfigured capabilities and controls.",
    },
    highlights: { "pt-BR": ["AWS Control Tower","políticas de controle de serviço","Selecione duas opções"], en: ["AWS Control Tower","Service Control Policies","Select two"] },
  },
  42: {
    en: {
      prompt: "Which two features are included with AWS Basic Support? (Select two)",
      options: {
        A: ["One-on-one responses to account and billing questions","AWS provides account and billing assistance to account owners at no charge."],
        B: ["Personalized troubleshooting of a production application by an AWS support engineer","Technical support cases with AWS engineers are a feature of plans that include technical support."],
        C: ["A planned infrastructure event engagement with AWS technical specialists","Event readiness and specialist engagements are tied to eligible AWS Support plans or offerings."],
        D: ["Personalized architecture guidance from an AWS support engineer for a specific workload","Personalized technical guidance for a workload is distinct from the general documentation and resources included in Basic Support."],
        E: ["Service health information through the AWS Health Dashboard","Basic Support includes service health information. The dashboard shows relevant health events based on the view you select."],
      },
      note: "Basic Support is included with AWS accounts. It provides assistance with account and billing questions and access to service health information. Personalized technical support from AWS engineers is a separate plan benefit.",
    },
    highlights: { "pt-BR": ["incluídos no plano","AWS Basic Support","Selecione duas opções"], en: ["included with","AWS Basic Support","Select two"] },
  },
  43: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which option leaves the customer responsible for managing and patching the guest operating system on an instance that they provision directly?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","Customers manage object data and access settings. AWS manages the operating systems that run the S3 service."],
        B: ["Amazon DynamoDB","Customers configure the tables and access to their data. AWS operates the underlying database service infrastructure and operating systems."],
        C: ["An AWS Elastic Beanstalk environment using a managed platform","Beanstalk can provision EC2 resources and offers managed platform updates. The question describes directly provisioning an instance and administering its guest operating system."],
        D: ["An Amazon Elastic Compute Cloud (Amazon EC2) instance provisioned directly by the customer","Directly provisioned EC2 instances leave management of the guest OS, patches, and installed applications with the customer."],
      },
      note: "When customers provision EC2 instances directly, AWS manages the physical infrastructure and host. Customers manage the instance’s guest operating system, including updates, and the applications they install.",
    },
    highlights: { "pt-BR": ["Responsabilidade Compartilhada","sistema operacional convidado","provisiona diretamente"], en: ["Shared Responsibility Model","guest operating system","provision directly"] },
  },
  44: {
    en: {
      prompt: "An existing Amazon Forecast customer is evaluating uses for the service. Which workload fits its time-series forecasting capability?",
      options: {
        A: ["Document search service that can extract answers from text within documents","Document questions are answered by search and retrieval systems. Amazon Kendra supports document search for existing customers."],
        B: ["To recommend personalized products for users based on their previous purchases","Recommendations rank relevant items for each user. Amazon Personalize provides this capability for application developers."],
        C: ["Predict the web traffic of a website for the next few weeks","Historical site visits are time-series observations. Forecast can estimate future values from such data."],
        D: ["To develop and test fully functional machine learning models","SageMaker AI supports general model development, training, and deployment. Forecast is specialized in time series."],
      },
      note: "Amazon Forecast uses historical time-series observations to estimate future values. A series of website visits can provide data to forecast traffic in upcoming weeks. This service remains available to existing customers.",
    },
    highlights: { "pt-BR": ["cliente existente do Amazon Forecast","previsão de séries temporais"], en: ["existing Amazon Forecast customer","time-series forecasting"] },
  },
  45: {
    en: {
      prompt: "A company is moving a custom application to Amazon EC2. Its in-memory cache holds a large active data set, and RAM capacity is the main resource constraint. Which EC2 instance category is the best fit?",
      options: {
        A: ["Accelerated computing instance types","These instances use accelerators for workloads suited to GPUs or other specialized hardware. This scenario calls for system RAM capacity."],
        B: ["Memory Optimized instance types","Memory-optimized families are designed for workloads that keep or process large data sets in memory."],
        C: ["Compute Optimized instance types","Compute-optimized instances favor compute-intensive workloads. The most constrained resource in the question is memory."],
        D: ["Storage Optimized instance types","Storage-optimized instances suit workloads with demanding local storage access. The application here holds active data in RAM."],
      },
      note: "Memory-optimized EC2 families provide large memory capacity for workloads that process substantial data in RAM. Select a family and size compatible with the application’s requirements.",
    },
    highlights: { "pt-BR": ["cache em memória","capacidade de RAM","principal limitação"], en: ["in-memory cache","RAM capacity","main resource constraint"] },
  },
  46: {
    en: {
      prompt: "A company wants to encrypt a DynamoDB table at rest with a KMS key in its account whose use can be audited with CloudTrail, with minimal key administration. Which option meets these requirements?",
      options: {
        A: ["Use the AWS managed KMS key provided by the integrated service","The managed key resides in the customer account and its use can be audited. The service manages its key policy and lifecycle."],
        B: ["Use an AWS owned KMS key","The service uses AWS owned keys outside the customer account. The customer does not have CloudTrail visibility into the use of an AWS owned key."],
        C: ["Create and maintain a customer managed KMS key","This can meet account ownership and audit requirements. The customer is responsible for its key policy and lifecycle, so this takes more operational effort."],
        D: ["Change the application to encrypt data with the AWS Encryption SDK and a KMS key","The SDK provides application-side encryption. It adds code changes when the scenario can use the service’s existing KMS integration."],
      },
      note: "With a supported integration, an AWS managed KMS key is created and administered by the service in the customer account. The customer can view the key and audit its use with CloudTrail. A customer managed key offers more control and also requires lifecycle and policy management.",
    },
    highlights: { "pt-BR": ["chave KMS na própria conta","uso auditável no CloudTrail","mínimo de trabalho de administração"], en: ["KMS key in its account","audited with CloudTrail","minimal key administration"] },
  },
  47: {
    en: {
      prompt: "Which of the following statements are true about the AWS Shared Responsibility Model for employee training, patching, and security configuration? (Select two)",
      options: {
        A: ["AWS trains AWS employees, but a customer must train their own employees","Awareness and training are shared controls in which each organization trains its personnel."],
        B: ["AWS configures the guest operating systems and applications that customers run on their EC2 instances","AWS maintains the infrastructure configuration. EC2 customers configure the guest OS and the software they install."],
        C: ["AWS performs all security configuration for EC2 because the service is Infrastructure as a Service (IaaS)","EC2’s IaaS model leaves guest configuration, application security, and access decisions with the customer."],
        D: ["AWS patches its infrastructure, and EC2 customers patch their guest operating systems and installed applications","Patch management is a shared control. The AWS side covers underlying infrastructure, and the EC2 customer maintains the guest OS and installed applications."],
        E: ["AWS chooses all access permissions and data protection settings for a customer’s S3 buckets","AWS operates S3 and provides protective defaults. Customers remain responsible for their data, permissions, and workload-specific security settings."],
      },
      note: "For shared controls, AWS and customers implement controls at their respective layers. Each organization trains its own employees. For EC2, AWS patches the AWS infrastructure and the customer patches the guest operating system and its applications.",
    },
    highlights: { "pt-BR": ["Modelo de Responsabilidade Compartilhada da AWS","treinamento, atualizações e configuração de segurança","Selecione duas opções"], en: ["AWS Shared Responsibility Model","employee training, patching, and security configuration","Select two"] },
  },
  48: {
    en: {
      prompt: "For an AWS Lambda function that uses a supported AWS-managed runtime in Auto update mode, which responsibility belongs to the customer?",
      options: {
        A: ["Operating the underlying networking infrastructure for the Lambda service","AWS operates Lambda networking infrastructure. For VPC access, customers configure the settings for their own function and network."],
        B: ["Updating the host operating system and applying automatic patches to the AWS-managed runtime","AWS maintains the underlying OS and applies supported managed runtime updates in Auto mode."],
        C: ["Managing the physical servers where the Lambda function runs","AWS owns the responsibility for running and securing the physical AWS infrastructure."],
        D: ["Writing and maintaining the function code and its dependencies","The customer supplies application code and dependencies and is responsible for keeping them secure and current."],
      },
      note: "The customer maintains their function code and dependencies. AWS manages the host and network infrastructure of Lambda. AWS publishes and applies runtime patches for supported AWS-managed runtimes configured in Auto mode. Customers can configure their own function networking where required.",
    },
    highlights: { "pt-BR": ["gerenciado pela AWS","modo de atualização Auto","cabe ao cliente"], en: ["AWS-managed runtime","Auto update mode","belongs to the customer"] },
  },
  49: {
    en: {
      prompt: "A media company stores objects larger than 128 KB with changing and unpredictable access patterns. Which listed Amazon S3 storage class can automatically move those objects among access tiers as their access patterns change?",
      options: {
        A: ["Amazon S3 Standard (S3 Standard)","Standard provides fast access for frequently accessed data. Intelligent-Tiering supplies the built-in access monitoring and tier changes requested here."],
        B: ["Amazon S3 Intelligent-Tiering (S3 Intelligent-Tiering)","This class automatically moves eligible objects among Frequent Access, Infrequent Access, and Archive Instant Access based on observed use. Optional Archive Access and Deep Archive Access can extend the policy."],
        C: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","Standard-IA provides fast access to infrequently accessed data with a per-GB retrieval fee. Intelligent-Tiering adapts to changing access patterns."],
        D: ["Amazon S3 Glacier Instant Retrieval (S3 Glacier Instant Retrieval)","Glacier Instant Retrieval is an archive storage class with millisecond access for rarely accessed data. It does not automatically move objects among tiers; that is the Intelligent-Tiering behavior."],
      },
      note: "S3 Intelligent-Tiering monitors eligible objects and moves them among three automatic access tiers. Two asynchronous archive tiers are optional. A monitoring and automation fee applies per eligible object. Objects smaller than 128 KB stay in Frequent Access and are not charged that monitoring fee.",
    },
    highlights: { "pt-BR": ["padrões de acesso variáveis e imprevisíveis","mover esses objetos automaticamente","entre camadas"], en: ["changing and unpredictable access patterns","automatically move","among access tiers"] },
  },
  50: {
    en: {
      prompt: "An organization needs to label taggable AWS resources with their department and project so that eligible usage appears under those business dimensions in billing reports. Which feature should it use?",
      options: {
        A: ["AWS Marketplace","AWS Marketplace is a catalog for purchasing and deploying software and services. Resource tags provide the business labels asked for here."],
        B: ["AWS cost allocation tags","Attach department and project labels to eligible resources and activate the corresponding tag keys for cost allocation in Billing and Cost Management."],
        C: ["AWS Cost and Usage Report (CUR)","CUR provides detailed billing data and can include activated cost allocation tags. The report consumes the business metadata rather than defining it on resources."],
        D: ["AWS Budgets","Budgets can set thresholds and alert on costs filtered by tags. The tags supply the department and project classification."],
      },
      note: "Resource tags can identify who consumes eligible resources. Activate the keys as cost allocation tags to report applicable charges by department or project. Charges that do not inherit a resource tag may require a separate allocation rule.",
    },
    highlights: { "pt-BR": ["departamento e o projeto","recursos AWS que aceitam tags","dimensões nos relatórios"], en: ["label taggable AWS resources","department and project","business dimensions"] },
  },
  51: {
    en: {
      prompt: "An e-commerce company wants to share weekly sales reports and interactive dashboards with business users on supported devices. Which AWS option is designed for authoring and sharing those visualizations with minimal infrastructure management?",
      options: {
        A: ["AWS Glue","Glue discovers and prepares data, often before analytics or reporting. Quick Sight publishes the dashboards for business users."],
        B: ["Amazon Athena","Athena provides SQL queries over data and can be a data source for dashboards. Quick Sight supplies the dashboard authoring and sharing experience."],
        C: ["AWS Quick Sight","Quick Sight enables analysts to publish interactive dashboards, share them with authorized viewers, and distribute scheduled reports."],
        D: ["Amazon SageMaker AI","SageMaker AI provides machine learning model development and deployment. For sharing sales visualizations and regularly distributing reports, use the business intelligence capability of Quick."],
      },
      note: "AWS Quick Sight is the business intelligence capability of AWS Quick. It lets authors publish interactive dashboards and share or schedule reports. The capability was originally known as Amazon QuickSight.",
    },
    highlights: { "pt-BR": ["relatórios semanais de vendas","painéis interativos","criar e compartilhar"], en: ["weekly sales reports","interactive dashboards","authoring and sharing"] },
  },
  52: {
    en: {
      prompt: "Which pair of AWS Savings Plans can both apply to eligible Amazon EC2 instance usage?",
      options: {
        A: ["Compute Savings Plans, EC2 Instance Savings Plans","Both plans cover eligible EC2 configurations. Compute allows flexibility across families and Regions, while EC2 Instance specifies those two attributes."],
        B: ["Database Savings Plans, SageMaker AI Savings Plans","These are plans for eligible database services and SageMaker AI. They do not cover the EC2 instance usage described."],
        C: ["Reserved Instances (RI) Savings Plans, EC2 Instance Savings Plans","EC2 Instance is a Savings Plans category. Reserved Instances are a separate discount option."],
        D: ["Compute Savings Plans, Storage Savings Plans","Compute Savings Plans exists and covers eligible EC2 usage. Storage is priced according to the terms of each service, and AWS does not list a Storage Savings Plans category."],
      },
      note: "Compute Savings Plans can cover eligible EC2, Fargate, and Lambda usage. EC2 Instance Savings Plans limits the EC2 benefit to the selected instance family and Region. AWS also offers Database and SageMaker AI Savings Plans.",
    },
    highlights: { "pt-BR": ["par de Savings Plans","uso elegível de instâncias Amazon EC2"], en: ["pair of AWS Savings Plans","eligible Amazon EC2 instance usage"] },
  },
  53: {
    en: {
      prompt: "A team is selecting an AWS Region and must comply with data location requirements and minimize latency for its primary users. Which two factors are directly relevant to that decision? (Select two)",
      options: {
        A: ["Choose a Region using a single AWS regional availability index","Availability depends on workload design and service choices. It does not replace checking data residency and evaluating user latency."],
        B: ["Choose a Region that meets the business's compliance and data residency requirements","Data location and flows should be evaluated against the requirements applicable to the service and organization."],
        C: ["Require a local 5G network as a condition for accessing AWS services in the Region","Wavelength offers infrastructure near carrier networks in supported locations. Accessing an AWS Region does not require 5G."],
        D: ["Consider the geographic proximity and network latency to the main user base","A nearby Region is a natural candidate, but actual latency depends on network paths. Measurements help compare eligible Regions."],
        E: ["Require every pair of Availability Zones to be within a 100 km radius to choose the Region","The distance between zones is a feature of AWS infrastructure design. The question asks for criteria tied to data location and latency between users and the application."],
      },
      note: "First verify that the location meets applicable data residency requirements. Among eligible Regions, consider user proximity and measured latency. Availability of the required services can also influence the decision.",
    },
    highlights: { "pt-BR": ["requisitos de localização de dados","minimizar a latência","Selecione dois"], en: ["data location requirements","minimize latency","Select two"] },
  },
  54: {
    en: {
      prompt: "A manager needs to compare how supported AWS resources were configured at different points during the past two weeks. Which service provides a configuration history for resources that were recorded during that time?",
      options: {
        A: ["Amazon Inspector","It analyzes supported workloads and produces vulnerability findings. AWS Config maintains the history of recorded resource states."],
        B: ["AWS Config","It lets you view recorded configuration items from different points in time and compare changes in properties and relationships."],
        C: ["AWS CloudTrail","It logs account operations and can identify who requested a change. AWS Config preserves the resulting configuration history for recorded resources."],
        D: ["Amazon CloudWatch","It observes metrics, logs, and other operating signals. AWS Config supports comparing recorded resource configurations."],
      },
      note: "AWS Config preserves a history of state and changes for resource types included in recording. CloudTrail can supplement the audit with account activity and the identity associated with API calls.",
    },
    highlights: { "pt-BR": ["configurados em diferentes momentos","últimas duas semanas","histórico de configuração"], en: ["configured at different points","past two weeks","configuration history"] },
  },
  55: {
    en: {
      prompt: "An existing IAM user signs in directly to the AWS Management Console using a password and a registered MFA device. Which credentials or factors are used for this sign-in? (Select two)",
      options: {
        A: ["Secret Access Key","It is the secret part of the pair used to sign programmatic AWS calls. The interactive flow described uses a password and MFA."],
        B: ["IAM Username and password","The existing user uses its username and password to authenticate in the corresponding AWS account."],
        C: ["Multi Factor Authentication (MFA)","The registered device supplies an additional authentication confirmation. AWS offers options such as passkeys, security keys, and TOTP codes."],
        D: ["X.509 certificate","X.509 certificates can identify a domain or entity in flows that use them, such as TLS. This user's direct sign-in uses IAM credentials and the registered MFA factor."],
        E: ["Access Key ID","It identifies the key used with its secret counterpart to authenticate programmatic requests. The scenario describes interactive password and MFA sign-in."],
      },
      note: "In this specific flow, the IAM user enters a username and password and completes a second factor. For new human access setups, AWS recommends federation with temporary credentials and MFA, for example through IAM Identity Center.",
    },
    highlights: { "pt-BR": ["usuário existente do IAM","Console de Gerenciamento da AWS","Selecione dois"], en: ["existing IAM user","AWS Management Console","Select two"] },
  },
  56: {
    en: {
      prompt: "Which AWS Well-Architected Framework pillar focuses on selecting resource types and sizes that efficiently meet a workload's performance requirements?",
      options: {
        A: ["Operational Excellence Pillar","It guides teams in operating and monitoring workloads, responding to events, and improving procedures."],
        B: ["Cost Optimization Pillar","It considers resource type and size to control spending. In this scenario, performance requirements drive the selection."],
        C: ["Reliability Pillar","It focuses on maintaining the intended function of a workload and recovering from failures."],
        D: ["Performance Efficiency Pillar","Resource type and size selection aims to deliver the required performance efficiently, with adjustments as usage evolves."],
      },
      note: "The Performance Efficiency Pillar guides resource selection and performance monitoring. As demand or technology changes, the team revisits its choices to continue meeting workload requirements.",
    },
    highlights: { "pt-BR": ["pilar do AWS Well-Architected Framework","tipos e tamanhos de recursos","requisitos de desempenho"], en: ["AWS Well-Architected Framework pillar","resource types and sizes","performance requirements"] },
  },
  57: {
    en: {
      prompt: "Which option lists only resource types that directly support an AWS WAF protection pack (web ACL)?",
      options: {
        A: ["Application Load Balancer, an Amazon EC2 instance, and an Amazon API Gateway REST API","The ALB and REST API are supported. For an application on EC2, WAF can be associated with a supported resource in front of the instance."],
        B: ["Amazon CloudFront, an Amazon EC2 instance, an Amazon API Gateway REST API, and Application Load Balancer","CloudFront can use a global protection pack, and the two regional application resources are supported. An EC2 instance does not have a direct association."],
        C: ["Amazon CloudFront, Application Load Balancer, an Amazon API Gateway REST API, and an AWS AppSync GraphQL API","All four resources are supported. The association uses a global pack for CloudFront and regional packs for the three other resources."],
        D: ["An AWS AppSync GraphQL API, Amazon CloudFront, Application Load Balancer, and an Amazon EC2 instance","AppSync GraphQL APIs, CloudFront, and ALBs can use WAF. Direct protection of an EC2 instance interface uses other controls such as security groups."],
      },
      note: "AWS WAF inspects HTTP and HTTPS requests for supported resources. A CloudFront distribution uses a globally scoped protection pack. ALBs, API Gateway REST APIs, and AppSync GraphQL APIs use regional scope.",
    },
    highlights: { "pt-BR": ["apenas tipos de recurso","associação direta","pacote de proteção do AWS WAF"], en: ["only resource types","directly support","AWS WAF protection pack"] },
  },
  58: {
    en: {
      prompt: "A blogging company wants a low-cost virtual server bundle with a preconfigured WordPress image, so the team can start a blog without first installing WordPress and its dependencies manually. Which AWS service offers this option?",
      options: {
        A: ["Amazon Elastic Compute Cloud (EC2) with Amazon S3 for storage","A WordPress architecture can use EC2 and other services. The combination listed does not include the Lightsail server bundle and preset image."],
        B: ["Host the application directly on Amazon S3","The S3 static website endpoint serves files. Dynamic WordPress execution needs a runtime and a compatible database."],
        C: ["Amazon Lightsail","An instance can be launched from the WordPress blueprint with a bundle covering CPU, memory, storage, and a transfer allowance."],
        D: ["AWS Fargate","It runs containerized applications without managing hosts. A WordPress deployment with this approach still requires configuring the application and its supporting services."],
      },
      note: "Amazon Lightsail offers a blueprint that launches a virtual server with WordPress preinstalled. The bundle simplifies initial setup. The team remains responsible for maintaining its instance and website according to the chosen architecture.",
    },
    highlights: { "pt-BR": ["pacote de servidor virtual","imagem do WordPress pré-configurada","sem instalar manualmente"], en: ["virtual server bundle","preconfigured WordPress image","without first installing"] },
  },
  59: {
    en: {
      prompt: "Which free tool helps to review the state of your workloads and compares them to the latest AWS architectural best practices after you have answered a series of questions about your workload?",
      options: {
        A: ["AWS Well-Architected Framework","It defines pillars and best practices that guide review. Well-Architected Tool provides the experience for recording answers, tracking risks, and receiving guidance."],
        B: ["AWS Trusted Advisor","It checks resources and configurations to suggest improvements. The scenario calls for an architecture review questionnaire completed by the team."],
        C: ["AWS Well-Architected Tool","The team defines the workload, answers questions in a selected lens, and receives recommendations and risks to guide an improvement plan."],
        D: ["AWS Technical Account Manager (TAM)","This is a professional who provides guidance and coordinates technical support under an eligible plan. Well-Architected Tool provides the workload self-assessment workflow."],
      },
      note: "AWS Well-Architected Tool asks review questions and produces recommendations based on the answers. The Framework lens covers all six pillars, including Sustainability. There is no additional charge for the tool.",
    },
    highlights: { "pt-BR": ["ferramenta gratuita","boas práticas atuais de arquitetura","respostas a uma série de perguntas"], en: ["free tool","architectural best practices","answered a series of questions"] },
  },
  60: {
    en: {
      prompt: "Which event category is recorded by default in AWS CloudTrail Event history and included by default when a new trail is created?",
      options: {
        A: ["Data events and Insights events","Collecting these categories requires additional configuration. The default event history contains management operations."],
        B: ["Management events","These are control-plane operations such as configuration actions that CloudTrail records by default in Event history and on new trails."],
        C: ["AWS CloudTrail Insights events","They can flag unusual changes in API activity when the Insights feature is enabled."],
        D: ["Data events","They represent data-plane operations such as S3 object activity. Logging needs to be selected for the relevant resource types."],
      },
      note: "CloudTrail Event history shows supported management events in a Region, and management event logging is the default for a new trail. Data, network activity, and Insights have separate logging options.",
    },
    highlights: { "pt-BR": ["registrada por padrão","histórico de eventos do AWS CloudTrail","nova trilha"], en: ["recorded by default","AWS CloudTrail Event history","new trail"] },
  },
  61: {
    en: {
      prompt: "A healthcare company wants an AWS service to continuously replicate compatible physical servers and virtual machines from its data center and other cloud platforms, so it can recover them on Amazon EC2 after a disruption. Which service is designed for this purpose?",
      options: {
        A: ["CloudCover Disaster Recovery","The AWS-managed offering documented for continuously replicating and recovering supported servers into EC2 is AWS Elastic Disaster Recovery."],
        B: ["AWS Elastic Disaster Recovery (AWS DRS)","It replicates blocks from supported servers to a staging area. During recovery, teams can launch EC2 instances from the replicated data."],
        C: ["AWS Snowball Edge","For eligible customers, it offers devices for physical data transfer and edge computing. The scenario calls for continuous server replication and recovery on EC2."],
        D: ["AWS Storage Gateway","It integrates on-premises applications with AWS storage and, depending on the gateway, can provide volume backups. DRS provides continuous server replication and recovery launches."],
      },
      note: "AWS Elastic Disaster Recovery maintains a replica of supported servers in an AWS staging area. Teams can use it to launch recovery instances on EC2 and validate recovery objectives in drills.",
    },
    highlights: { "pt-BR": ["replique continuamente","servidores físicos e máquinas virtuais","recuperá-los no Amazon EC2"], en: ["continuously replicate","physical servers and virtual machines","recover them on Amazon EC2"] },
  },
  62: {
    en: {
      prompt: "A manufacturing company is looking at a service that can offer AWS infrastructure, AWS services, APIs, and tools to its on-premises data center for running low latency applications. Which of the following service/tool is the best fit for the given requirement?",
      options: {
        A: ["AWS Wavelength","It brings AWS resources to locations integrated with carrier networks in supported areas. This scenario requires infrastructure in the company's own data center."],
        B: ["AWS Snow Family","Snow Family devices address use cases such as offline transfers and edge processing for eligible customers. Outposts offers the service and infrastructure extension described."],
        C: ["AWS Local Zones","They extend supported AWS services to locations closer to users. Outposts provides deployment within the customer's facility."],
        D: ["AWS Outposts","Outposts equipment is installed on site and managed by AWS. The company can run supported services close to its local systems."],
      },
      note: "AWS Outposts brings managed infrastructure to the customer's site, with supported services running locally and integration with its associated Region.",
    },
    highlights: { "pt-BR": ["próprio data center","aplicações de baixa latência"], en: ["on-premises data center","low latency applications"] },
  },
  63: {
    en: {
      prompt: "Which statements about the integrations, API types, and caching features of Amazon API Gateway are correct? (Select two)",
      options: {
        A: ["Amazon API Gateway does not yet support API result caching","REST APIs can use an optional cache to reuse responses and reduce backend requests."],
        B: ["API Gateway does not count a request for billing if it serves the result from its REST API cache","The request that reaches API Gateway still counts. Optional caching has a capacity charge and can reduce requests to backend systems."],
        C: ["Amazon API Gateway can invoke an AWS Lambda function as the backend of a serverless application","The API receives the client request and routes execution to the Lambda function configured as its integration."],
        D: ["A REST API in API Gateway can send records directly to Amazon Kinesis Data Streams through an AWS service integration","A Kinesis Data Streams integration can send records directly to the stream with appropriate permissions."],
        E: ["Amazon API Gateway creates RESTful APIs, Storage Gateway creates WebSocket APIs","API Gateway offers REST, HTTP, and WebSocket APIs. Storage Gateway provides hybrid storage integration."],
      },
      note: "API Gateway can expose an API that invokes Lambda functions. REST APIs also support direct integrations with AWS service actions, including sending records to Kinesis Data Streams. REST API caching is optional and does not eliminate per-call charges.",
    },
    highlights: { "pt-BR": ["integrações, tipos de API e recursos de cache","Amazon API Gateway","Selecione duas"], en: ["integrations, API types, and caching","Amazon API Gateway","Select two"] },
  },
  64: {
    en: {
      prompt: "Which option lists three cases where new data written to Amazon S3 receives server-side encryption at rest by default?",
      options: {
        A: ["S3 File Gateway objects, HTTPS traffic to an ALB listener, and viewer traffic to CloudFront","Objects written to S3 are encrypted in storage. The two kinds of traffic describe transport controls and depend on configured connection settings."],
        B: ["CloudWatch Logs log groups, HTTP traffic to an ALB listener, and objects in an S3 Glacier storage class","CloudWatch Logs encrypts data at rest in the service, but a log group does not represent a write to S3. The HTTP listener concerns traffic. The S3 Glacier class corresponds to protection of stored objects."],
        C: ["CloudTrail trail logs delivered to S3, objects in S3 Glacier storage classes, and objects stored in S3 by S3 File Gateway","All three cases produce or store S3 objects with server-side encryption at rest. Key options can vary by configuration and service."],
        D: ["AWS Organizations policies, new Amazon EBS volumes, and CloudTrail trail logs delivered to S3","Logs delivered to S3 fit the scenario. Organizations manages policies, and default encryption for new EBS volumes is controlled separately at the account and Region level."],
      },
      note: "New S3 objects receive server-side encryption. This includes objects archived in S3 Glacier storage classes, CloudTrail trail files delivered to a bucket, and objects written by S3 File Gateway. Encryption in transit is a separate control.",
    },
    highlights: { "pt-BR": ["novos dados gravados no Amazon S3","criptografia no servidor em repouso","por padrão"], en: ["new data written to Amazon S3","server-side encryption at rest","by default"] },
  },
  65: {
    en: {
      prompt: "Which sources are in the Amazon Detective core data package for building a behavior graph, assuming applicable accounts are enrolled in GuardDuty?",
      options: {
        A: ["Amazon CloudWatch Logs, AWS CloudTrail logs, and Amazon Inspector logs","CloudTrail events are in the core package. CloudWatch Logs and Inspector do not complete that set of sources."],
        B: ["AWS CloudTrail logs, Amazon VPC Flow Logs, and Amazon GuardDuty findings","Detective uses separate CloudTrail and VPC flow log streams and ingests GuardDuty findings for eligible accounts. These sources feed graph investigations."],
        C: ["Amazon CloudWatch Logs, Amazon VPC Flow Logs, and Amazon GuardDuty findings","Eligible network flows and GuardDuty findings are part of the package. The audit logs in that set come from CloudTrail."],
        D: ["Amazon CloudWatch Logs, AWS CloudTrail logs, and Amazon Simple Storage Service (Amazon S3) access logs","CloudTrail is a core package source. S3 server access logs and CloudWatch log groups are not in that list."],
      },
      note: "Detective combines CloudTrail events, EC2 network flow records, and GuardDuty findings for enrolled accounts. Optional packages can add other investigative sources.",
    },
    highlights: { "pt-BR": ["pacote principal de dados do Amazon Detective","grafo de comportamento","usam o GuardDuty"], en: ["Amazon Detective core data package","behavior graph","enrolled in GuardDuty"] },
  },
};
