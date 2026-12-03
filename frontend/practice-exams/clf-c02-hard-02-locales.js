// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "Which service gives a personalized view of the status of the AWS services that are part of your Cloud architecture so that you can quickly assess the impact on your business when AWS service(s) are experiencing issues?",
      options: {
        A: ["AWS Health - Your Account Health Dashboard","The signed-in account view shows events relevant to that account, which helps assess how an AWS event affects the workload."],
        B: ["Amazon Inspector","Inspector reports findings about software vulnerabilities or unintended network exposure. These findings are distinct from AWS service health events affecting the account."],
        C: ["Amazon CloudWatch","CloudWatch can monitor a workload using its metrics, logs, alarms, and other signals. The AWS Health Dashboard is the account view of AWS-reported service events."],
        D: ["AWS Health - Service Health Dashboard","The public dashboard shows publicly reported service events across Regions. Account-specific impact is shown after signing in to the account view."],
      },
      note: "AWS Health separates the public view of AWS service events from the signed-in view for your account. Account health surfaces events that may affect your resources and, when available, identifies affected resources and suggested actions.",
    },
    highlights: { "pt-BR": ["visão personalizada","impacto no negócio","apresentam problemas"], en: ["personalized view","impact on your business","experiencing issues"] },
  },
  2: {
    en: {
      prompt: "Which of the following AWS services lets you define who can call specific AWS service APIs and which resources they can access?",
      options: {
        A: ["AWS Shield","Shield helps mitigate distributed denial-of-service attacks. It protects endpoints against attack traffic without defining an identity's permissions to call AWS APIs."],
        B: ["AWS Identity and Access Management (IAM)","IAM policies express allowed or denied actions and the applicable resources and conditions. Applicable policies determine whether the requesting identity is authorized."],
        C: ["Amazon CloudWatch","CloudWatch collects operational signals and evaluates alarms. IAM permissions can govern who accesses those signals and other AWS resources."],
        D: ["AWS Web Application Firewall (AWS WAF)","AWS WAF evaluates HTTP requests according to rules on protected web resources. This filtering serves a different purpose from authorizing an AWS service API action."],
      },
      note: "IAM controls access to AWS APIs and resources through policies. Permissions can be assigned to roles and other supported identities under the principle of least privilege. For human access, AWS recommends federation with temporary credentials.",
    },
    highlights: { "pt-BR": ["quem pode chamar","quais recursos essas identidades podem acessar"], en: ["who can call","which resources they can access"] },
  },
  3: {
    en: {
      prompt: "A gaming company wants to host game servers closer to players in several metropolitan areas to reduce gameplay latency. It needs regional AWS infrastructure extensions with local compute and storage, independent of telecommunications provider sites. Which AWS technology or service fits?",
      options: {
        A: ["AWS Edge Locations","CloudFront edge locations bring content delivery close to viewers. They do not provide general EC2 subnets to place game servers in those metropolitan areas."],
        B: ["AWS Wavelength","Wavelength Zones extend AWS capacity to telecommunications provider locations. The question requires placement independent of those facilities, which favors Local Zones."],
        C: ["AWS Local Zones","Local Zones host selected AWS compute and storage resources within metropolitan areas near users. The company can deploy its game servers there without hosting them at telecom partner sites."],
        D: ["AWS Direct Connect","Direct Connect connects a customer network to AWS through dedicated connectivity. It does not place game servers in metropolitan areas near the players."],
      },
      note: "AWS Local Zones extend a parent AWS Region into selected metropolitan areas and offer selected services, such as EC2 and EBS, to run latency-sensitive workloads near users. AWS Wavelength addresses use cases at telecommunications partner locations, so its placement model differs.",
    },
    highlights: { "pt-BR": ["servidores de jogo mais perto dos jogadores","regiões metropolitanas","independentes de instalações de operadoras de telecomunicações"], en: ["servers closer to players","metropolitan areas","independent of telecommunications provider sites"] },
  },
  4: {
    en: {
      prompt: "Which AWS tool runs automated checks on account resources and generates best-practice recommendations across cost optimization, security, and performance?",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer analyzes spend and usage and can surface opportunities such as rightsizing. Its focus is cost analysis, while this scenario needs checks across several practice areas."],
        B: ["AWS Trusted Advisor","Trusted Advisor produces actionable findings from automated checks, including cost optimization, security, and performance checks."],
        C: ["Amazon Inspector","Inspector continuously discovers software vulnerabilities and unintended network exposure in eligible workloads. It does not cover the full cost, security, and performance review described."],
        D: ["Amazon CloudWatch","CloudWatch provides operational telemetry such as metrics, logs, and alarms. Monitoring those signals differs from running the multi-category account checks in the question."],
      },
      note: "Trusted Advisor runs checks that surface findings across multiple best-practice categories. The checks and features available in the account depend on its AWS Support plan.",
    },
    highlights: { "pt-BR": ["verificações automatizadas nos recursos da conta","otimização de custos, segurança e desempenho"], en: ["automated checks on account resources","cost optimization, security, and performance"] },
  },
  5: {
    en: {
      prompt: "A retail company has multiple AWS accounts for each of its departments. Which of the following AWS services can be used to set up consolidated billing and a single payment method for these AWS accounts?",
      options: {
        A: ["AWS Organizations","Organizations groups the accounts and enables consolidated billing through the management account."],
        B: ["AWS Cost Explorer","Cost Explorer can report and filter usage for member accounts, but does not set up the organization or its consolidated payment arrangement."],
        C: ["AWS Secrets Manager","Secrets Manager stores and manages secrets such as application credentials. It does not govern payment arrangements between AWS accounts."],
        D: ["AWS Budgets","Budgets tracks spending or usage against configured limits and can send alerts. It does not combine invoices or establish consolidated billing."],
      },
      note: "Consolidated billing in AWS Organizations makes the management account responsible for paying charges for its member accounts. Consolidation keeps visibility into usage and costs for individual accounts.",
    },
    highlights: { "pt-BR": ["várias contas AWS","faturamento consolidado","uma única forma de pagamento"], en: ["multiple AWS accounts","consolidated billing","a single payment method"] },
  },
  6: {
    en: {
      prompt: "Which AWS database service natively combines a NoSQL key-value model with document attributes that can vary between items in the same table?",
      options: {
        A: ["Amazon DynamoDB","The primary key identifies each item. Other item attributes can vary and hold nested document structures."],
        B: ["Amazon Relational Database Service (Amazon RDS)","RDS manages relational database engines. Some engines can store JSON, but their native table model is relational rather than the NoSQL item model specified."],
        C: ["Amazon Redshift","Redshift supports semistructured values through its SUPER type for analytics. Its warehouse table model is not the NoSQL key-value item model in the question."],
        D: ["Amazon Aurora","Aurora provides relational engines compatible with MySQL and PostgreSQL. A JSON column in a relational engine is distinct from the key-value and document model requested."],
      },
      note: "A DynamoDB table defines a primary key. Outside that key, items can have different attribute names and data types, including map and list document types.",
    },
    highlights: { "pt-BR": ["modelo NoSQL de chave-valor","atributos de documento","variar entre os itens"], en: ["NoSQL key-value model","document attributes","vary between items"] },
  },
  7: {
    en: {
      prompt: "A company needs a fully managed, scalable file system for its Windows applications, with low-latency access over SMB and integration with Microsoft Active Directory. Which AWS service fits?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS supplies block volumes. You could build a file server on EC2 and use a volume for its data, but EBS alone is not a managed SMB file service."],
        B: ["Amazon FSx for Lustre","This FSx variant provides a parallel Lustre file system designed for high-performance workloads. It does not provide native Windows SMB file shares."],
        C: ["Amazon Elastic File System (Amazon EFS)","EFS offers managed NFS access. This application needs native SMB and Active Directory integration."],
        D: ["Amazon FSx for Windows File Server","The service implements SMB file shares and integrates with Active Directory for identity-based access. Those are the interfaces required by the Windows workloads."],
      },
      note: "FSx for Windows File Server provides a managed Windows file system with native SMB access and Active Directory integration. EBS, NFS-based EFS, and Lustre use different storage interfaces.",
    },
    highlights: { "pt-BR": ["sistema de arquivos","por SMB","Microsoft Active Directory"], en: ["file system","over SMB","Microsoft Active Directory"] },
  },
  8: {
    en: {
      prompt: "AWS Compute Optimizer delivers recommendations for which of the following AWS resources? (Select two)",
      options: {
        A: ["AWS Lambda functions, Amazon Simple Storage Service (Amazon S3)","Lambda functions are on the supported list. For S3 bucket usage and storage-class insights, S3 provides tools such as Storage Lens, which is outside this Compute Optimizer list."],
        B: ["Amazon Elastic Block Store (Amazon EBS), AWS Lambda functions","Both eligible EBS volumes and eligible Lambda functions receive recommendations. Examples include volume settings and function memory sizing."],
        C: ["Amazon Elastic Compute Cloud (Amazon EC2) instances, Amazon Elastic File System (Amazon EFS)","EC2 instances appear on the supported list. The other item in this pair, EFS, is absent from that resource list."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2) instances, Amazon EC2 Auto Scaling groups","Both are eligible resource types. EC2 instance and Auto Scaling group recommendations have their own requirements, including configuration and telemetry."],
        E: ["Amazon Elastic File System (Amazon EFS), AWS Lambda functions","The function type is eligible. EFS file systems are not listed, so the pair does not meet the requirement that both resource types be covered."],
      },
      note: "Compute Optimizer uses resource telemetry to generate recommendations for eligible resources, including EC2 instances, EC2 Auto Scaling groups, EBS volumes, and Lambda functions. Eligibility depends on resource configuration and usage metrics, and the supported list extends beyond these four types.",
    },
    highlights: { "pt-BR": ["Compute Optimizer","oferece recomendações","Selecione duas opções"], en: ["Compute Optimizer","delivers recommendations","Select two"] },
  },
  9: {
    en: {
      prompt: "Among the current commercial AWS Support plans, which has the lowest published monthly minimum and includes a designated Technical Account Manager (TAM)?",
      options: {
        A: ["AWS Enterprise Support","This plan includes a designated TAM. Its published monthly minimum is lower than the Unified Operations minimum."],
        B: ["AWS Unified Operations","Unified Operations includes a designated TAM and additional expertise, but has a higher minimum monthly charge than Enterprise Support."],
        C: ["AWS Business Support+","Business Support+ offers direct technical support. Its published comparison does not include a designated TAM."],
        D: ["AWS Basic Support","Basic includes account and billing support and resources for self-service. A designated TAM is not a benefit of Basic Support."],
      },
      note: "Enterprise Support is the least expensive tier by published monthly minimum that includes a designated TAM. Unified Operations also includes one, along with more specialized services and a higher minimum. The current commercial plan names differ from the legacy lineup.",
    },
    highlights: { "pt-BR": ["planos comerciais atuais","menor valor mínimo mensal publicado","Technical Account Manager (TAM) designado"], en: ["current commercial","lowest published monthly minimum","designated Technical Account Manager"] },
  },
  10: {
    en: {
      prompt: "Which two statements are correct about signing in to the AWS account root user for a standalone account with a configured root password? (Select two)",
      options: {
        A: ["The account email address identifies the root user, and the current root password is the first authentication factor","The root sign-in identifier is the account email address. AWS checks the current root password and MFA for this type of account sign-in."],
        B: ["Root user account gets unrestricted permissions when the account is created, but these can be restricted using IAM policies","IAM identity policies cannot be attached to the root user. Organization-level guardrails can constrain member accounts under different circumstances."],
        C: ["Root user account password cannot be changed once it is set","AWS allows changing or recovering the root password for eligible accounts. The question describes an account with password sign-in configured."],
        D: ["Root user credentials should only be shared with managers requiring administrative responsibilities to complete their jobs","Routine administration can use separately authorized identities and least-privilege permissions. The root credentials should be secured and used only for tasks that require root."],
        E: ["Use multi-factor authentication (MFA) to protect root user sign-in","MFA is required for root sign-in to the AWS Management Console under the scenario described. It adds verification beyond an email address and password."],
      },
      note: "For the standalone account in the question, root console sign-in uses the email address associated with the account, the current root password, and the required MFA verification. With AWS Organizations, centralized root access can remove credentials from member accounts, and organizational policies can constrain member root users. IAM identity policies do not attach to the root user.",
    },
    highlights: { "pt-BR": ["usuário-raiz","conta AWS independente com senha de raiz configurada","Selecione duas opções"], en: ["AWS account root user","standalone account with a configured root password","Select two"] },
  },
  11: {
    en: {
      prompt: "Which characteristic of Cloud Computing imparts the ability to acquire resources as you need and release when you no longer need them?",
      options: {
        A: ["Durability","Durability concerns protecting stored data against loss over time. Acquiring and releasing capacity is a different behavior."],
        B: ["Elasticity","Elasticity describes adapting capacity in both directions as demand changes, just as in the scenario."],
        C: ["Reliability","Reliability addresses a workload's ability to perform its intended function correctly and consistently. Elasticity specifically describes matching available resources to demand."],
        D: ["Resiliency","Resilience concerns withstanding or recovering from disruptions. The scenario describes changing capacity with demand even during normal operation."],
      },
      note: "Elasticity is the ability to match capacity to changing demand, increasing it when needed and releasing it when demand declines. This can reduce unused capacity.",
    },
    highlights: { "pt-BR": ["adquirir recursos quando necessário","liberá-los quando deixam de ser necessários"], en: ["acquire resources as you need","release when you no longer need them"] },
  },
  12: {
    en: {
      prompt: "An e-commerce company wants to continuously scan its Amazon EC2 workloads for known software vulnerabilities and unintended network exposure. Which AWS service performs these scans?",
      options: {
        A: ["Amazon Inspector","Inspector continuously checks eligible EC2 resources for software vulnerabilities and network exposure, producing actionable findings."],
        B: ["AWS Trusted Advisor","Trusted Advisor surfaces best-practice findings across categories. The service that performs continuous software and network exposure scans for EC2 workloads is Inspector."],
        C: ["AWS CloudHSM","CloudHSM provides dedicated hardware security modules for cryptographic operations. It does not examine EC2 workloads for software vulnerabilities."],
        D: ["AWS Secrets Manager","Secrets Manager stores and rotates credentials and other secrets. It does not scan the software or network exposure of EC2 workloads."],
      },
      note: "Amazon Inspector performs automated vulnerability management for eligible workloads. Its EC2 scanning covers supported software packages and network exposure, and produces findings for review and remediation.",
    },
    highlights: { "pt-BR": ["verificar continuamente","vulnerabilidades conhecidas de software","exposição não intencional à rede"], en: ["continuously scan","known software vulnerabilities","unintended network exposure"] },
  },
  13: {
    en: {
      prompt: "An e-commerce company wants to store recommendation results in a managed database and fetch them by user ID with low latency. Traffic varies sharply, and the team wants to avoid provisioning database capacity. Which AWS service best fits?",
      options: {
        A: ["Amazon Neptune","Neptune is a managed graph database. Its graph model is useful for recommendations generated through relationship traversal, while the scenario calls for storing precomputed results and retrieving them by key."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 holds objects and can store recommendation exports or files. The scenario calls for a managed database optimized for low-latency key lookups."],
        C: ["Amazon DynamoDB","An on-demand DynamoDB table supports direct user-key lookups and handles fluctuating traffic without provisioning read and write throughput in advance."],
        D: ["Amazon Relational Database Service (Amazon RDS)","RDS is suitable for relational engines. The access pattern in the question needs direct key-based retrieval and on-demand throughput, so the DynamoDB data model better matches it."],
      },
      note: "DynamoDB is a managed NoSQL key-value and document database. A key-based lookup retrieves a precomputed recommendation item. On-demand mode adjusts capacity to usage within the service's scaling behavior and quotas.",
    },
    highlights: { "pt-BR": ["consultá-los pelo ID do usuário","baixa latência","evitar provisionar capacidade de banco de dados"], en: ["fetch them by user ID","low latency","avoid provisioning database capacity"] },
  },
  14: {
    en: {
      prompt: "An IT company needs a serverless log backup every Monday at 2 AM. The backup code usually runs for five minutes. It requires a dedicated recurring scheduler that invokes the code directly, with no maintenance window or workflow orchestrator. Which two AWS services meet these requirements? (Select two)",
      options: {
        A: ["AWS Step Functions","Step Functions coordinates steps of a workflow and can itself be invoked on a schedule. The requirement calls for a dedicated scheduler invoking the backup directly, without a state machine."],
        B: ["Amazon EventBridge","EventBridge Scheduler provides a managed weekly schedule and can target the Lambda function directly."],
        C: ["AWS Systems Manager","Systems Manager Maintenance Windows can schedule Lambda tasks. The scenario specifically excludes maintenance-window scheduling."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2)","An EC2 instance can run backup code, but it adds an instance and operating system to manage. The company requests a serverless execution target."],
        E: ["AWS Lambda","The function runs the backup code without server management. It can be the scheduler target and its maximum configurable timeout covers the expected runtime."],
      },
      note: "EventBridge Scheduler defines the weekly schedule and calls the Lambda function that contains the backup code. A five-minute run fits within Lambda's configurable maximum of fifteen minutes.",
    },
    highlights: { "pt-BR": ["toda segunda-feira às 2h","cinco minutos","invoque diretamente o código","sem janela de manutenção nem orquestrador de fluxos"], en: ["every Monday at 2 AM","five minutes","invokes the code directly","no maintenance window or workflow orchestrator"] },
  },
  15: {
    en: {
      prompt: "A social media company wants to protect its web application from common web exploits such as SQL injection and cross-site scripting. Which of the following AWS services can be used to address this use-case?",
      options: {
        A: ["Amazon Inspector","Inspector scans supported workloads for vulnerabilities. Application-layer web filtering of inbound requests is the role of AWS WAF."],
        B: ["Amazon CloudWatch","CloudWatch collects and monitors metrics and logs. Those signals may support investigation, while web request filtering is configured on AWS WAF."],
        C: ["Amazon GuardDuty","GuardDuty analyzes signals to detect threats and surface findings. The scenario needs filtering at the entry point of the web application."],
        D: ["AWS Web Application Firewall (AWS WAF)","AWS WAF applies web ACL rules to supported endpoints and can filter requests that match configured SQL injection or cross-site scripting checks."],
      },
      note: "AWS WAF evaluates inbound HTTP requests to supported web applications and APIs. Defensive rules can match requests associated with known SQL injection and cross-site scripting patterns and take a configured action.",
    },
    highlights: { "pt-BR": ["proteger sua aplicação web","injeção de SQL e cross-site scripting"], en: ["protect its web application","SQL injection and cross-site scripting"] },
  },
  16: {
    en: {
      prompt: "Which of the following solutions can you use to connect your on-premises network with AWS Cloud (Select two)?",
      options: {
        A: ["Internet Gateway","An internet gateway enables internet connectivity for supported VPC resources. It does not provide the dedicated link or encrypted site-to-site tunnel joining the two networks."],
        B: ["Amazon Route 53","Route 53 resolves names. Hybrid DNS forwarding can work over existing connectivity, but it does not create the required network path."],
        C: ["Amazon Virtual Private Cloud (Amazon VPC)","A VPC defines an isolated regional network and its routing. Direct Connect or Site-to-Site VPN can supply an outside path to that network."],
        D: ["AWS Virtual Private Network (VPN)","The AWS Site-to-Site VPN option within AWS VPN establishes encrypted connections between an on-premises network and AWS."],
        E: ["AWS Direct Connect","Direct Connect provides a dedicated physical network connection to AWS. With appropriate virtual connectivity it can carry traffic between the customer's network and AWS resources."],
      },
      note: "AWS Site-to-Site VPN uses encrypted tunnels between the customer network and AWS. AWS Direct Connect provides a dedicated network path. Amazon VPC defines the destination network but needs an appropriate connection to reach it from an on-premises network.",
    },
    highlights: { "pt-BR": ["conectar sua rede local","Nuvem AWS","Selecione duas opções"], en: ["connect your on-premises network","AWS Cloud","Select two"] },
  },
  17: {
    en: {
      prompt: "The AWS Well-Architected Framework provides guidance on building cloud based applications using AWS best practices. Which of the following options are the pillars mentioned in the AWS Well-Architected Framework? (Select two)",
      options: {
        A: ["Cost Optimization","Cost Optimization is a named pillar. It addresses delivering business value at the lowest appropriate cost."],
        B: ["Reliability","Reliability is a named pillar. Its practices help workloads perform correctly and recover from disruptions."],
        C: ["Scalability","Scalability is a design characteristic. It can help meet workload requirements, but the official pillar list does not contain a pillar named Scalability."],
        D: ["Availability","Availability measures whether a service remains usable. It is relevant to Reliability and is not named as a separate pillar."],
        E: ["Elasticity","Elasticity describes matching capacity to demand. It is a cloud capability that supports multiple pillars rather than a formal pillar name."],
      },
      note: "The AWS Well-Architected Framework names six pillars: operational excellence, security, reliability, performance efficiency, cost optimization, and sustainability. The question tests the formal pillar names instead of individual design concepts.",
    },
    highlights: { "pt-BR": ["pilares do AWS Well-Architected Framework","Selecione duas opções"], en: ["pillars mentioned","Select two"] },
  },
  18: {
    en: {
      prompt: "Considering the native storage models of Amazon S3 general purpose buckets, Amazon EBS volumes, and Amazon EFS, which of the following statements is correct?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3) is block based storage, Amazon Elastic Block Store (Amazon EBS) is object based storage and Amazon Elastic File System (Amazon EFS) is file based storage","EFS is classified correctly. S3 buckets hold objects, while EBS volumes expose blocks to attached compute resources."],
        B: ["Amazon Simple Storage Service (Amazon S3) is file based storage, Amazon Elastic Block Store (Amazon EBS) is block based storage and Amazon Elastic File System (Amazon EFS) is object based storage","EBS is classified correctly. S3 Files is an interface for bucket contents, and EFS is the managed file system in the options."],
        C: ["Amazon Simple Storage Service (Amazon S3) is object based storage, Amazon Elastic Block Store (Amazon EBS) is block based storage and Amazon Elastic File System (Amazon EFS) is file based storage","This matches each native model. S3 identifies objects by key, EBS supplies addressable blocks, and EFS offers shared file storage."],
        D: ["Amazon Simple Storage Service (Amazon S3) is object based storage, Amazon Elastic Block Store (Amazon EBS) is file based storage and Amazon Elastic File System (Amazon EFS) is block based storage","S3 is classified correctly. A guest OS can format an EBS block volume with a file system, while EFS already exposes a managed file system."],
      },
      note: "S3 general purpose buckets organize data as objects addressed by keys. An EBS volume presents a block device, and EFS provides a managed file system accessed over NFS. Amazon S3 Files can present data in a linked S3 bucket through a file interface, while the bucket retains its object-based model.",
    },
    highlights: { "pt-BR": ["modelos nativos de armazenamento","buckets de uso geral","volumes"], en: ["native storage models","general purpose buckets","volumes"] },
  },
  19: {
    en: {
      prompt: "Which AWS compute service directly provides resizable virtual servers with administrative access to the guest operating system and per-second billing for supported configurations?",
      options: {
        A: ["Amazon Lightsail","Lightsail offers access to virtual servers and bundles compute, storage, and transfer. Its published pricing for instances uses hourly charges up to a monthly cap."],
        B: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates container tasks. When ECS uses EC2 capacity, the virtual servers and their instance billing come from EC2."],
        C: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 directly provides the virtual machines, access to their guest operating systems, and per-second metering for eligible On-Demand usage."],
        D: ["AWS Lambda","Lambda invokes functions in managed execution environments. Application owners configure a runtime and its resources without administering a virtual server OS."],
      },
      note: "EC2 provides virtual machine instances. You can choose an operating system image, administer the guest OS, and change the instance type as capacity needs change. Supported On-Demand configurations are billed per second with a minimum charge period.",
    },
    highlights: { "pt-BR": ["servidores virtuais redimensionáveis","acesso administrativo","cobrança por segundo"], en: ["resizable virtual servers","administrative access","per-second billing"] },
  },
  20: {
    en: {
      prompt: "Which of the following foundational capabilities can be found under the Operations Perspective of the AWS Cloud Adoption Framework?",
      options: {
        A: ["Vulnerability management","The Security perspective groups the capabilities for finding and addressing vulnerabilities."],
        B: ["Performance and capacity management","The Operations perspective includes monitoring performance and planning workload capacity for current and future needs."],
        C: ["Application portfolio management","The Governance perspective includes maintaining a view of the application portfolio to guide decisions about investment and lifecycle."],
        D: ["Platform engineering","The Platform perspective includes building reusable foundations to support delivery of cloud workloads."],
      },
      note: "The Operations perspective covers running and maintaining cloud workloads in line with business needs. Performance and capacity management tracks workload behavior and ensures resources can meet demand.",
    },
    highlights: { "pt-BR": ["capacidades fundamentais","perspectiva de Operações"], en: ["foundational capabilities","Operations Perspective"] },
  },
  21: {
    en: {
      prompt: "Which of the following statements are true about AWS Lambda? (Select two)",
      options: {
        A: ["AWS Lambda allows you to orchestrate and manage Docker containers to facilitate complex containerized applications on AWS","Container images are a packaging option for Lambda functions. ECS provides the container orchestration described here."],
        B: ["AWS Lambda lets you run code without provisioning or managing servers","AWS operates the compute environment. You provide the function code and configure how the function is invoked."],
        C: ["AWS Lambda provides access to the underlying operating system to control its behavior through code","A function runs with permissions and dependencies in a managed runtime. The function owner cannot administer the underlying host OS."],
        D: ["AWS Lambda allows you to install databases on the underlying serverless Operating System","Lambda supplies a managed execution environment and temporary space. It does not allow users to install and operate a persistent database server on the host OS."],
        E: ["You pay for the compute time you consume for AWS Lambda","Compute duration is a billing dimension. Request charges and optional configured capacity can also contribute to the bill."],
      },
      note: "Lambda runs application code in managed execution environments. On-Demand pricing includes invocation requests and compute duration, which depends on the allocated memory. Provisioned Concurrency can carry an additional charge for capacity configured in advance.",
    },
    highlights: { "pt-BR": ["AWS Lambda são verdadeiras","Selecione duas"], en: ["true about AWS Lambda","Select two"] },
  },
  22: {
    en: {
      prompt: "Which of the following AWS services have no additional service fee, although the resources they manage or monitor can still incur charges? (Select two)",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","S3 has usage prices for storage, requests, and other features. A free allowance can cover particular usage without removing those service prices."],
        B: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 publishes prices for instance capacity under several purchasing models. Eligibility for a credit or free allocation does not make EC2 a service without its own fees."],
        C: ["AWS Auto Scaling","Auto Scaling has no additional charge. Resources started by scaling and their monitoring are rated according to the applicable services."],
        D: ["AWS Identity and Access Management (AWS IAM)","IAM users, roles and permission policies are available without an additional IAM service fee. Other AWS services remain subject to their own pricing."],
        E: ["Amazon DynamoDB","DynamoDB charges for storage and request or capacity usage under its pricing models. A free allowance applies only to eligible usage."],
      },
      note: "IAM is provided with the AWS account at no additional charge. Auto Scaling also has no separate service fee. Services such as EC2 or CloudWatch may still bill for resources and monitoring used by the workload.",
    },
    highlights: { "pt-BR": ["não têm tarifa própria adicional","recursos que gerenciam ou monitoram","Selecione duas"], en: ["no additional service fee","resources they manage or monitor","Select two"] },
  },
  23: {
    en: {
      prompt: "Which of the following AWS services or service combinations can directly help mitigate distributed denial-of-service (DDoS) attacks against a public web application? (Select three)",
      options: {
        A: ["Amazon CloudFront with Amazon Route 53","Edge delivery and distributed DNS can absorb and disperse traffic. The Shield Standard integration helps protect the application and DNS from common infrastructure attacks."],
        B: ["AWS Shield","Shield is designed to detect and mitigate DDoS. Standard protection is automatic, and Advanced adds capabilities for eligible protected resources."],
        C: ["AWS Web Application Firewall (AWS WAF)","AWS WAF evaluates web requests on supported resources. Filtering and rate-based rules can help mitigate some application-layer DDoS traffic."],
        D: ["AWS Trusted Advisor","Trusted Advisor reports findings and recommends changes. It does not filter or absorb incoming traffic as part of an active mitigation."],
        E: ["AWS CloudHSM","CloudHSM protects cryptographic keys and performs cryptographic operations. It does not protect the web traffic path from a traffic flood."],
        F: ["Amazon Inspector","Inspector identifies vulnerabilities and unintended network exposure in supported workloads. It does not provide inline mitigation of incoming traffic."],
      },
      note: "A resilient web application can use CloudFront for edge delivery and Route 53 for DNS, benefiting from the integrated Shield Standard protection. AWS Shield provides DDoS detection and mitigation, while AWS WAF can filter unwanted requests and rate-limit traffic at the application layer. These controls reduce impact according to the application architecture and attack type.",
    },
    highlights: { "pt-BR": ["atuar diretamente na mitigação","aplicação web pública","Selecione três"], en: ["directly help mitigate","public web application","Select three"] },
  },
  24: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which of the following is a customer responsibility when an organization requires its own key for encryption at rest in a standard Amazon RDS DB instance?",
      options: {
        A: ["Choosing and governing a customer-managed KMS key for database encryption","The customer selects a customer-managed KMS key when required and controls its key policy and lifecycle. RDS handles the encryption of the managed storage."],
        B: ["Manually installing database engine patches on the managed RDS host","For standard RDS, AWS supplies and installs managed engine patches. The customer reviews updates and can choose a maintenance window or initiate the managed update as appropriate."],
        C: ["Applying patches to the underlying OS","AWS maintains the underlying operating system for a standard RDS DB instance and applies its OS updates."],
        D: ["Managing the underlying server hardware on which Amazon Relational Database Service (Amazon RDS) runs","AWS operates the physical hardware that runs RDS. Customers administer the data, configuration, and access controls relevant to their workloads."],
      },
      note: "AWS operates the managed database service and applies encryption according to the configuration. The customer decides whether internal policy requires a customer-managed key and governs that key. Default encryption on new Aurora clusters, for example, does not transfer responsibility for satisfying an organization-specific key policy.",
    },
    highlights: { "pt-BR": ["responsabilidade do cliente","chave própria","criptografia em repouso"], en: ["customer responsibility","its own key","encryption at rest"] },
  },
  25: {
    en: {
      prompt: "As per the AWS Shared Responsibility Model, which of the following is a responsibility of the customer from a security and compliance point of view?",
      options: {
        A: ["Managing patches of the guest operating system on Amazon Elastic Compute Cloud (Amazon EC2)","The guest OS of a customer-controlled EC2 instance is part of the customer’s workload. AWS tools can automate maintenance while the customer retains responsibility for it."],
        B: ["Configuration management for AWS global infrastructure","The provider configures the infrastructure that supports the service. The customer configures resources within its account."],
        C: ["Availability Zone (AZ) infrastructure management","AWS operates facilities and physical networks for Availability Zones. Customers choose how to distribute their resources among zones."],
        D: ["Patching/fixing flaws within the AWS infrastructure","AWS maintains and patches the infrastructure underlying the services. Configuration and patching responsibilities for customer workloads depend on the service used."],
      },
      note: "On EC2 the customer manages the guest operating system, applications, and the configuration that protects its resources. AWS maintains the facilities, host infrastructure, and virtualization layer that deliver the service.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","responsabilidade do cliente"], en: ["Shared Responsibility Model","responsibility of the customer"] },
  },
  26: {
    en: {
      prompt: "Which AWS service provisions and manages Hadoop clusters for big data workloads?",
      options: {
        A: ["AWS Step Functions","Step Functions coordinates workflow steps and can call services that provision resources. EMR is the service that provides the managed Hadoop cluster."],
        B: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 offers virtual servers on which a team could operate its own cluster. The team would still need to set up and manage Hadoop."],
        C: ["Amazon EMR","EMR provisions cluster resources and provides managed components for big data processing, including Hadoop in the relevant deployment model."],
        D: ["AWS Batch","Batch schedules and runs compute jobs on managed compute environments. Its job scheduler does not provide a managed Hadoop cluster."],
      },
      note: "Amazon EMR provides a managed platform for large-scale data processing. In the EMR on EC2 deployment model, EMR can provision and manage cluster resources for big data frameworks such as Hadoop and Spark.",
    },
    highlights: { "pt-BR": ["provisiona e administra","clusters Hadoop","cargas de trabalho de big data"], en: ["provisions and manages","Hadoop clusters","big data workloads"] },
  },
  27: {
    en: {
      prompt: "Which of the following are general-purpose interfaces for accessing and managing AWS services? (Select three)",
      options: {
        A: ["AWS Command Line Interface (AWS CLI)","The CLI provides commands for AWS service APIs and supports automation through scripts."],
        B: ["AWS Management Console","The console is a browser-based interface for accessing and administering a broad set of AWS services."],
        C: ["AWS Systems Manager","Systems Manager provides operational tools for supported resources. It is not the general administration interface covering service APIs across AWS."],
        D: ["AWS Software Development Kit (SDK)","SDKs provide libraries in programming languages so application code can call supported AWS APIs."],
        E: ["Amazon API Gateway","API Gateway exposes APIs that the customer builds for applications and workloads. The APIs for administering AWS services are accessed through tools such as the CLI or SDKs."],
        F: ["AWS Secrets Manager","Secrets Manager stores, retrieves, and can rotate credentials and other secrets. These are specific security operations."],
      },
      note: "The Console provides a browser interface, the CLI exposes command-line operations, and SDKs provide libraries for applications. Which operations are available can vary by AWS service, API, and interface.",
    },
    highlights: { "pt-BR": ["interfaces de uso geral","acessar e administrar","Selecione três"], en: ["general-purpose interfaces","accessing and managing","Select three"] },
  },
  28: {
    en: {
      prompt: "For ordinary Amazon EC2 traffic between an AWS Region and the public internet, which direction is billed for data transfer after any applicable free allowance is exhausted?",
      options: {
        A: ["Neither inbound nor outbound data transfer are charged","Internet ingress is free of transfer charges in this scenario, but public internet egress is billable once the applicable allowance is exhausted."],
        B: ["Both inbound data transfer and outbound data transfer are charged","The relevant transfer charge applies to egress. The public internet ingress rate in the EC2 pricing table is zero."],
        C: ["Only inbound data transfer is charged","This reverses the direction of the charge. The tariff in the scenario applies when EC2 sends data to the public internet."],
        D: ["Only outbound data transfer is charged","For EC2 traffic in this scenario, sending data to the internet incurs the transfer fee after any free usage is exhausted."],
      },
      note: "For the EC2 internet transfer pricing in this case, data coming from the internet is free of transfer charges. Data sent to the internet is billed after any applicable allowance. Transfers between Availability Zones or Regions and traffic through other services have their own pricing rules.",
    },
    highlights: { "pt-BR": ["internet pública","depois de esgotada a franquia gratuita aplicável"], en: ["public internet","after any applicable free allowance is exhausted"] },
  },
  29: {
    en: {
      prompt: "An organization is moving its on-premises infrastructure to AWS. It wants teams to discover and provision IT offerings already approved internally, and it wants guidance from AWS partners on choosing a solution. Which two options address these needs? (Select two)",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects operational data such as metrics and logs. It does not publish approved provisioning templates or connect the organization with AWS partners."],
        B: ["AWS CloudTrail","CloudTrail records API activity and events for auditing. It does not curate approved products or provide partner guidance."],
        C: ["AWS Service Catalog","The catalog makes approved products available to authorized users. These users can provision the products based on portfolio constraints."],
        D: ["AWS Organizations","Organizations groups and governs AWS accounts. Account-level governance does not itself expose a portfolio of products to provision or arrange partner guidance."],
        E: ["AWS Partner Network (APN)","The APN is the partner ecosystem through which organizations can find expertise and services for choosing and implementing an AWS solution."],
      },
      note: "AWS Service Catalog makes an organization’s approved products available to teams for self-service provisioning. The AWS Partner Network connects the organization with verified partner offerings and expertise to evaluate or implement a solution.",
    },
    highlights: { "pt-BR": ["ofertas de TI aprovadas internamente","orientação de parceiros da AWS","Selecione duas"], en: ["IT offerings already approved internally","guidance from AWS partners","Select two"] },
  },
  30: {
    en: {
      prompt: "A photo sharing web application stores thumbnails on Amazon S3. Each thumbnail is above the minimum billable object size for S3 Infrequent Access, is retained for at least 30 days, is rarely read, and must be immediately accessible. The thumbnails can be regenerated if an Availability Zone is lost. Which option meets these requirements at the lowest storage rate per GB among the listed classes?",
      options: {
        A: ["Use Amazon S3 Standard-Infrequent Access (S3 Standard-IA) to store the thumbnails","Standard-IA provides immediate access with multi-zone resilience. Its storage rate is higher than One Zone-IA, and losing one zone is acceptable in this scenario."],
        B: ["Use Amazon S3 Standard to store the thumbnails","S3 Standard supports immediate reads and suits frequent access. The workload accepts single-zone placement and requests the lowest storage rate for infrequently used objects."],
        C: ["Use Amazon S3 Glacier Flexible Retrieval to store the thumbnails","Glacier Flexible Retrieval stores archives at a lower rate, but requires a restore before the application can read an archived object."],
        D: ["Use Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA) to store the thumbnails","This class is designed for infrequently read, recreatable objects that require millisecond access. The workload can tolerate losing the single zone in exchange for the lower storage rate."],
      },
      note: "S3 One Zone-IA has a low storage rate and supports millisecond retrieval for data that can be recreated. It stores data in a single Availability Zone and can lose the objects if that zone is destroyed. The workloads in this question satisfy the minimum storage duration and billable object size. Request and retrieval charges can still affect an actual cost estimate.",
    },
    highlights: { "pt-BR": ["pelo menos 30 dias","disponível de imediato","recriadas se uma Zona de Disponibilidade for perdida","menor tarifa de armazenamento por GB"], en: ["at least 30 days","immediately accessible","regenerated if an Availability Zone is lost","lowest storage rate per GB"] },
  },
  31: {
    en: {
      prompt: "Which public AWS dashboard publishes AWS-reported events about the general availability and operation of AWS services by service and Region, without signing in to an AWS account?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects workload metrics, logs, and alarms. The public AWS-wide service-event view belongs to AWS Health."],
        B: ["AWS Health Dashboard – Your account health","The authenticated dashboard has account-specific information and can also show public events. The requested view is publicly accessible without account sign-in."],
        C: ["AWS Health Dashboard - service health","The Service health page can be accessed without an AWS account and provides published events for affected services and Regions."],
        D: ["AWS CloudFormation","CloudFormation provisions infrastructure from templates and shows the state of managed stacks. Public health notices about AWS services come from AWS Health."],
      },
      note: "The public Service health view lists AWS-reported service events. The signed-in account health view can also show events and affected resources specific to the customer account. A public incident view does not provide the scope of impact on a specific workload.",
    },
    highlights: { "pt-BR": ["painel público","disponibilidade e a operação geral","sem exigir login"], en: ["public AWS dashboard","general availability","without signing in"] },
  },
  32: {
    en: {
      prompt: "For compliance, an organization must use dedicated, single-tenant hardware security modules in its AWS environment, administer HSM users, and call the HSM directly through the PKCS #11 interface. Which AWS service provides those modules?",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager stores secrets such as credentials and integrates with KMS to protect them. It does not provide customer access to a dedicated HSM client interface."],
        B: ["AWS Key Management Service (AWS KMS)","KMS protects keys with HSMs and supports a key store backed by CloudHSM. The direct PKCS #11 interface and administration of a dedicated HSM are capabilities of the underlying CloudHSM service."],
        C: ["AWS CloudHSM","CloudHSM enables the customer to manage HSM users and keys on dedicated modules and perform operations through client interfaces such as PKCS #11."],
        D: ["AWS Trusted Advisor","Trusted Advisor analyzes AWS resources and provides recommendations. It offers no hardware cryptography interface or customer-managed HSM cluster."],
      },
      note: "AWS CloudHSM supplies dedicated HSMs in a customer-managed cluster, with direct client interfaces such as PKCS #11. AWS KMS also uses HSMs and can work with a CloudHSM-backed custom key store, where applications still call the KMS API for operations on KMS keys.",
    },
    highlights: { "pt-BR": ["módulos de segurança de hardware dedicados, de locatário único","administrar os usuários do HSM","acessar diretamente o módulo"], en: ["single-tenant hardware security modules","administer HSM users","call the HSM directly"] },
  },
  33: {
    en: {
      prompt: "Which listed Amazon EC2 purchase option fits an ordinary shared-tenancy instance with no long-term commitment or upfront payment, without exposure to interruption when AWS reclaims Spot capacity?",
      options: {
        A: ["On-demand Instance","On-Demand lets customers consume capacity without a fixed term or prepayment, and it is outside the Spot reclamation model."],
        B: ["Dedicated Host","An On-Demand Dedicated Host can be billed without a long-term commitment. It reserves a physical host for the customer rather than meeting the shared-tenancy requirement."],
        C: ["Spot Instance","Spot offers discounted spare capacity. EC2 can interrupt the instance when capacity is needed back."],
        D: ["Reserved Instance (RI)","A Reserved Instance can offer discounted billing, including options with no upfront payment, but it requires a fixed commitment term."],
      },
      note: "EC2 On-Demand satisfies the shared-tenancy requirement and lets the customer pay for usage without a purchase term or an upfront payment. It avoids the capacity-reclamation behavior specific to Spot. On-Demand instances can still be affected by maintenance, hardware failure, or other events.",
    },
    highlights: { "pt-BR": ["hardware compartilhado","sem compromisso de longo prazo nem pagamento antecipado","retomada da capacidade Spot"], en: ["shared-tenancy instance","no long-term commitment or upfront payment","reclaims Spot capacity"] },
  },
  34: {
    en: {
      prompt: "Which of the following statements is INCORRECT about the built-in capabilities of an Amazon EC2 Auto Scaling group?",
      options: {
        A: ["You can automatically deploy AWS Shield when a DDoS attack is detected","An EC2 Auto Scaling group does not deploy Shield in response to an attack. Shield Standard already provides automatic protection, while Shield Advanced can be configured for supported resource types."],
        B: ["You can scale out and add more Amazon Elastic Compute Cloud (Amazon EC2) instances to match an increase in demand as well as scale in and remove Amazon Elastic Compute Cloud (Amazon EC2) instances to match a reduced demand","Scaling policies can adjust desired capacity up or down. The group launches or terminates instances to reach the target within its limits."],
        C: ["You can automatically register new instances to a load balancer","When the group is associated with a compatible load balancer or target group, EC2 Auto Scaling registers the instances it launches."],
        D: ["You can automatically remove unhealthy instances","The group can replace instances considered unhealthy according to the health checks configured for the group."],
      },
      note: "An EC2 Auto Scaling group manages its fleet size, can register new instances to an attached load balancer, and can replace instances considered unhealthy. It has no built-in action that deploys AWS Shield when it detects a DDoS attack. Shield protection is provided separately according to its configuration and tier.",
    },
    highlights: { "pt-BR": ["INCORRETA","funcionalidades nativas","grupo do Amazon EC2 Auto Scaling"], en: ["INCORRECT","built-in capabilities","Amazon EC2 Auto Scaling group"] },
  },
  35: {
    en: {
      prompt: "A company's flagship application runs on a fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances. The system administrators need interactive shell access without allowing inbound connections to the instances or assigning them public IP addresses.\n\nWhich tool/service will help you achieve this requirement?",
      options: {
        A: ["Amazon Inspector","Inspector detects vulnerabilities and exposure in workloads. Scanning does not provide an administrative shell."],
        B: ["Amazon Route 53","Route 53 handles DNS queries and can check endpoint health. Resolving an instance name does not establish a shell session."],
        C: ["AWS Systems Manager Session Manager","The agent establishes the outbound connection used by the service. The instance can offer an authorized interactive session without accepting inbound connections."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2) Instance Connect","An Instance Connect Endpoint can reach an instance over a private IP address. The instance's security group still needs to allow inbound SSH traffic from that endpoint."],
      },
      note: "Session Manager opens an IAM-authorized session to a managed instance. The agent connects outbound to Systems Manager. VPC endpoints can provide that path from a private subnet without a public IP address on the instance.",
    },
    highlights: { "pt-BR": ["acesso interativo ao shell","sem permitir conexões de entrada","IPs públicos"], en: ["interactive shell access","without allowing inbound connections","public IP addresses"] },
  },
  36: {
    en: {
      prompt: "What is the primary goal of a Multi-AZ deployment designed to keep a workload running when a single Availability Zone fails?",
      options: {
        A: ["High Availability","Keeping the service accessible when one zone fails is the goal of this redundant placement."],
        B: ["Scale out","Adding units of capacity describes scale out. In this scenario, placement in separate zones protects availability even if total capacity stays the same."],
        C: ["Performance Efficiency","This pillar is about using resources efficiently to meet requirements. The scenario calls for continuity during a zone failure."],
        D: ["Scale up","Scaling up changes the capacity of one resource. It does not provide the redundancy across zones required here."],
      },
      note: "A Multi-AZ architecture distributes components across separate zones in one Region. Redundancy and failover can keep the workload available during a zone failure when the architecture is designed to absorb that failure.",
    },
    highlights: { "pt-BR": ["objetivo principal","se uma Zona de Disponibilidade falhar"], en: ["primary goal","when a single Availability Zone fails"] },
  },
  37: {
    en: {
      prompt: "Which policy describes prohibited uses of the web services offered by Amazon Web Services?",
      options: {
        A: ["AWS Applicable Use Policy","This is not the name of the official document. The relevant document is the Acceptable Use Policy."],
        B: ["AWS Fair Use Policy","The official policy that sets out prohibited uses is published as the Acceptable Use Policy."],
        C: ["AWS Acceptable Use Policy","This document lays out prohibited uses of AWS services and sites."],
        D: ["AWS Trusted Advisor","Trusted Advisor recommends workload improvements. Its recommendations serve a different purpose from a service use policy."],
      },
      note: "AWS publishes the Acceptable Use Policy to establish limits on the use of its services and sites. It is a governance resource, while technical services perform tasks such as monitoring and recommendations.",
    },
    highlights: { "pt-BR": ["política","usos proibidos"], en: ["policy","prohibited uses"] },
  },
  38: {
    en: {
      prompt: "Which option should be used to run continuously operating Amazon ECS tasks without managing the underlying EC2 instances or choosing instance types for their capacity?",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS) - Fargate launch type","Fargate runs ECS tasks with resources configured per task. The team does not need to select or maintain EC2 instances for those tasks."],
        B: ["AWS Lambda","Lambda accepts a container image as a function deployment package. That runtime follows the Lambda execution model and does not provide capacity for continuously running ECS tasks."],
        C: ["Amazon Elastic Container Service (Amazon ECS) - EC2 launch type","With the traditional EC2 launch type, the team provisions and maintains the container instances. ECS also offers Managed Instances as a distinct capacity option."],
        D: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 instances can host containers, but the team remains responsible for choosing and maintaining those instances."],
      },
      note: "Fargate provides managed capacity for ECS tasks. The team specifies task resources and remains responsible for its application, images, and permissions. AWS provisions and operates the infrastructure that runs the tasks.",
    },
    highlights: { "pt-BR": ["tarefas contínuas no Amazon ECS","sem gerenciar as instâncias EC2 subjacentes","escolher tipos de instância"], en: ["continuously operating Amazon ECS tasks","without managing the underlying EC2 instances","choosing instance types"] },
  },
  39: {
    en: {
      prompt: "An online gaming company wants to block users from certain geographies from accessing its content. Which AWS service can be used to accomplish this task?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects metrics and logs and can raise alarms. Blocking web requests requires a control applied to the traffic."],
        B: ["Security group","A security group permits network traffic according to elements such as protocol, port, and source. It does not infer IP geography to apply HTTP rules."],
        C: ["AWS Shield","Shield protects against DDoS. A geographic access policy is applied through a control such as AWS WAF."],
        D: ["AWS Web Application Firewall (AWS WAF)","WAF provides geographic matching. A web ACL can use that match to block requests from specified locations."],
      },
      note: "AWS WAF can apply geographic rules to HTTP requests for associated resources. The rule estimates the source location from the IP address and can match a country or region, depending on the configuration.",
    },
    highlights: { "pt-BR": ["bloquear o acesso","determinadas regiões geográficas","ao seu conteúdo"], en: ["block users","certain geographies","accessing its content"] },
  },
  40: {
    en: {
      prompt: "A customer has created a VPC and a subnet within AWS Cloud. Which of the following statements is correct?",
      options: {
        A: ["Both the Amazon Virtual Private Cloud (Amazon VPC) and the subnet span only one Availability Zone (AZ) in the Region","The subnet belongs to one zone, while a VPC can contain subnets in multiple zones of its Region."],
        B: ["Both the Amazon Virtual Private Cloud (Amazon VPC) and the subnet span all of the Availability Zones (AZ) in the Region","Regional scope describes the VPC. Each subnet still belongs to its own zone."],
        C: ["An Amazon Virtual Private Cloud (Amazon VPC) spans all of the Availability Zones (AZ) in the Region whereas a subnet spans only one Availability Zone (AZ) in the Region","The Regional VPC can contain subnets in different zones. Each subnet occupies only one zone."],
        D: ["A subnet spans all of the Availability Zones (AZ) in the Region whereas an Amazon Virtual Private Cloud (Amazon VPC) spans only one Availability Zone (AZ) in the Region","The subnet is associated with one zone. The VPC is the network that contains subnets in its Region."],
      },
      note: "A VPC is a Regional virtual network. Within that network, each subnet is associated with one zone. To spread resources across multiple zones, create a subnet in each required zone.",
    },
    highlights: { "pt-BR": ["uma VPC e uma sub-rede"], en: ["a VPC and a subnet"] },
  },
  41: {
    en: {
      prompt: "Which AWS service enables users to find, buy, and deploy third-party software solutions in their AWS environment?",
      options: {
        A: ["AWS Systems Manager","Systems Manager automates operational work and can distribute packages to managed resources. Third-party procurement is a Marketplace function."],
        B: ["AWS CloudFormation","CloudFormation provisions resources declared in templates. It can deploy infrastructure for a product, but does not replace a purchasing catalog."],
        C: ["AWS Marketplace","Marketplace combines discovery, procurement, and deployment options for third-party software."],
        D: ["AWS Config","Config records resource configurations and evaluates rules. It is not a software procurement channel."],
      },
      note: "AWS Marketplace lists offers from software providers and simplifies procurement and licensing. Deployment method and time vary with the product purchased.",
    },
    highlights: { "pt-BR": ["encontrar, comprar e implantar","soluções de software de terceiros"], en: ["find, buy, and deploy","third-party software solutions"] },
  },
  42: {
    en: {
      prompt: "According to the AWS pricing guide, what are the three fundamental drivers of cost with AWS Cloud?",
      options: {
        A: ["Compute, Databases and Outbound Data Transfer","The official list uses storage as a general category. Database services can charge for dimensions such as compute and storage."],
        B: ["Compute, Storage and Outbound Data Transfer","These are the three general categories the pricing guide calls out."],
        C: ["Compute, Storage and Inbound Data Transfer","The third category in the guide is outbound transfer. Inbound transfer is often free, with service-specific exceptions."],
        D: ["Compute, Databases and Inbound Data Transfer","This list leaves out storage as a general category and reverses the transfer direction specified in the guide."],
      },
      note: "The pricing guide highlights compute capacity, storage, and outbound transfer. An individual service can have additional pricing dimensions. For example, transfer charges within or out of a Region depend on the service and path.",
    },
    highlights: { "pt-BR": ["guia de preços da AWS","três fatores fundamentais de custo"], en: ["AWS pricing guide","three fundamental drivers of cost"] },
  },
  43: {
    en: {
      prompt: "The AWS Cloud Adoption Framework (AWS CAF) recommends four iterative and incremental cloud transformation phases. Which cloud transformation journey phase of the AWS Cloud Adoption Framework (AWS CAF) focuses on demonstrating how the cloud will help accelerate your business outcomes?",
      options: {
        A: ["Align","Align identifies capability gaps, dependencies, and stakeholder concerns. It is the phase for planning how to improve readiness."],
        B: ["Launch","Launch delivers production pilots to measure incremental value in practice. The question asks for the phase that links opportunities to business objectives."],
        C: ["Envision","Envision identifies and prioritizes opportunities using strategic objectives and expected measurable outcomes."],
        D: ["Scale","Scale expands production initiatives and works to sustain the benefits that have been demonstrated."],
      },
      note: "Envision links transformation opportunities to strategic objectives and measurable outcomes. Align then addresses capabilities and readiness, Launch tests value through pilots, and Scale expands the results.",
    },
    highlights: { "pt-BR": ["quatro fases iterativas e incrementais de transformação","acelerar os resultados do negócio"], en: ["four iterative and incremental cloud transformation phases","accelerate your business outcomes"] },
  },
  44: {
    en: {
      prompt: "Which AWS service would you use to send alerts when the costs for your AWS account exceed your budgeted amount?",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer visualizes costs, usage, and forecasts. The threshold alert tied to a budget is configured in AWS Budgets."],
        B: ["AWS Organizations","Organizations groups accounts and enables consolidated billing. Budget alerts are configured in the budgeting service."],
        C: ["AWS Budgets","In AWS Budgets, choose the amount and threshold to receive a notification when actual or forecast spend crosses the selected limit."],
        D: ["AWS Pricing Calculator","Pricing Calculator estimates costs for a modeled scenario. This estimate does not continuously monitor your bill for budget alerts."],
      },
      note: "AWS Budgets lets you define a budget and a notification for actual or forecast spending. Cost Explorer analyzes spending, Organizations manages accounts, and Pricing Calculator estimates the cost of a configuration.",
    },
    highlights: { "pt-BR": ["emitir alertas","custos da sua conta AWS","ultrapassarem o valor orçado"], en: ["send alerts","costs for your AWS account","exceed your budgeted amount"] },
  },
  45: {
    en: {
      prompt: "Which Amazon Route 53 routing policy selects a DNS record based on the lowest expected network latency among the configured AWS Regions?",
      options: {
        A: ["Latency-based routing","Latency records let Route 53 select the Region with the lowest expected network latency for the query."],
        B: ["Weighted routing","Weights control the proportion of DNS answers for each record in the set. The policy does not calculate the lowest-latency Region."],
        C: ["Simple routing","Simple routing is suitable when a resource serves a function for the requested name. It does not compare latency across Regions."],
        D: ["Failover routing","Failover selects a primary or secondary resource using the configured health information. The choice is driven by continuity."],
      },
      note: "For latency-based DNS responses, Route 53 considers the Regions with configured latency records and chooses using its network latency data. Estimated latency can change and does not guarantee the fastest application response.",
    },
    highlights: { "pt-BR": ["seleciona um registro DNS","menor latência esperada","Regiões AWS configuradas"], en: ["selects a DNS record","lowest expected network latency","configured AWS Regions"] },
  },
  46: {
    en: {
      prompt: "A startup needs 24x7 technical support by phone for its AWS account. Among the AWS Support plans offered to new customers in commercial AWS Regions, which qualifying plan has the lowest published monthly minimum?",
      options: {
        A: ["AWS Business Support+","The plan provides 24x7 phone support and has the lowest monthly minimum among paid commercial plans that meet the requirement."],
        B: ["AWS Developer Support","Developer is a legacy commercial plan and is not in the list of plans available for new subscriptions in this scenario."],
        C: ["AWS Enterprise On-Ramp Support","Enterprise On-Ramp is a legacy plan. AWS is transitioning commercial subscriptions to Enterprise Support."],
        D: ["AWS Enterprise Support","Enterprise provides the required phone support, with a published monthly minimum above Business Support+."],
      },
      note: "Business Support+ is the qualifying commercial plan with the lowest published monthly minimum and includes around-the-clock technical support by phone. Developer, Business, and Enterprise On-Ramp reach end of support for commercial Regions in January 2027, with separate availability in AWS GovCloud (US).",
    },
    highlights: { "pt-BR": ["suporte técnico por telefone 24 horas por dia, 7 dias por semana","novos clientes nas Regiões comerciais","menor valor mínimo mensal divulgado"], en: ["24x7 technical support by phone","new customers in commercial AWS Regions","lowest published monthly minimum"] },
  },
  47: {
    en: {
      prompt: "Which of the following statement is correct for a Security Group and a Network Access Control List (Network ACL)?",
      options: {
        A: ["Security Group acts as a firewall at the instance level whereas Network Access Control List (Network ACL) acts as a firewall at the subnet level","For EC2, the security group filters resource traffic through the associated network interfaces. The network ACL filters traffic crossing the subnet boundary."],
        B: ["Security Group acts as a firewall at the VPC level whereas Network Access Control List (Network ACL) acts as a firewall at the Availability Zone (AZ) level","Both controls are defined in a VPC. They apply to associated resources and to subnets, respectively."],
        C: ["Security Group acts as a firewall at the Availability Zone (AZ) level whereas Network Access Control List (Network ACL) acts as a firewall at the VPC level","An Availability Zone is not a security group association scope. A network ACL can be associated with subnets and does not automatically apply to the entire VPC."],
        D: ["Security Group acts as a firewall at the subnet level whereas Network Access Control List (Network ACL) acts as a firewall at the instance level","This reverses the associations. Security groups apply to resources, while network ACLs are associated with subnets."],
      },
      note: "In a VPC, a security group applies to a network interface or a supported resource such as an EC2 instance. A network ACL is associated with the subnet. Security groups are stateful and use allow rules. Network ACLs are stateless and support both allow and deny rules.",
    },
    highlights: { "pt-BR": ["grupo de segurança","lista de controle de acesso à rede"], en: ["Security Group","Network Access Control List"] },
  },
  48: {
    en: {
      prompt: "According to the AWS General Reference list of global endpoints, which of the following services have a service endpoint that spans AWS Regions? (Select two)",
      options: {
        A: ["Amazon CloudFront","CloudFront is listed with a global endpoint and delivers content through edge locations using the configured origins."],
        B: ["Amazon Elastic Compute Cloud (Amazon EC2)","Instances are provisioned in a Region and zone. The general endpoint without an explicit Region routes a request to a default Region, rather than operating across Regions."],
        C: ["AWS Identity and Access Management (AWS IAM)","IAM is listed with a global endpoint. IAM users, roles, and policies are account identities and controls that apply across relevant Regions in the account's partition."],
        D: ["Amazon Simple Storage Service (Amazon S3)","Buckets are created in Regions. Multi-Region Access Points can provide a global endpoint for their associated buckets. S3 is not in the general list cited in the question."],
        E: ["Amazon Relational Database Service (Amazon RDS)","RDS DB instances use Regional service endpoints. Multi-Region designs can replicate data without making an individual DB instance a global resource."],
      },
      note: "The General Reference lists CloudFront and IAM among the services with global endpoints spanning Regions. A feature can provide global reach or cross-Region access while the underlying service resources remain Regional.",
    },
    highlights: { "pt-BR": ["endpoints globais","endpoint do serviço que abrange Regiões AWS","Selecione duas"], en: ["global endpoints","service endpoint that spans AWS Regions","Select two"] },
  },
  49: {
    en: {
      prompt: "Which AWS service provides a managed container registry where a team can store and manage Docker images and pull them for deployments?",
      options: {
        A: ["Amazon Elastic Container Registry (Amazon ECR)","ECR provides image repositories for publishing, controlling access to, and retrieving container images."],
        B: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 provides instances that could run a customer-installed registry. ECR is the managed registry service."],
        C: ["AWS Lambda","Lambda can run functions packaged as container images. For this package type, the function references an image stored in ECR."],
        D: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates containers and can pull images from ECR to run tasks. Storing and distributing those images are registry functions."],
      },
      note: "Amazon ECR stores and distributes images from repositories. Runtimes such as ECS and Lambda retrieve a stored image for execution. The registry manages the image through the deployment lifecycle.",
    },
    highlights: { "pt-BR": ["registro gerenciado","armazenar e gerenciar imagens Docker","baixá-las para implantação"], en: ["managed container registry","store and manage Docker images","pull them for deployments"] },
  },
  50: {
    en: {
      prompt: "Which of the following options can support horizontal scaling by using additional application targets or database readers? (Select two)",
      options: {
        A: ["Modify a Database instance to higher CPU and RAM","The change increases the resources of an existing instance. This is vertical scaling."],
        B: ["Elastic Load Balancing (ELB)","ELB distributes traffic across registered targets, including newly added capacity. ELB does not provision the application instances."],
        C: ["Read Replicas in Amazon Relational Database Service (Amazon RDS)","Read replicas add instances across which applications can distribute queries. This increases capacity horizontally."],
        D: ["Modify an EC2 instance type from t2.nano to u-12tb1.metal","This example describes resizing one instance to a larger type. It does not increase the number of instances."],
        E: ["Add a bigger CPU to a computer","Adding resources to the same computer is vertical scaling. Horizontal scaling would add computers or other targets."],
      },
      note: "Horizontal scaling uses additional units of capacity. A load balancer distributes load across targets, which an Auto Scaling group can add. Read replicas add units of read capacity. Elasticity describes adjusting resources to demand.",
    },
    highlights: { "pt-BR": ["escala horizontal","destinos de aplicação ou leitores de banco de dados adicionais","Selecione duas"], en: ["horizontal scaling","additional application targets or database readers","Select two"] },
  },
  51: {
    en: {
      prompt: "As per the AWS Shared Responsibility Model, which of the following is a responsibility of AWS from a security and compliance point of view?",
      options: {
        A: ["Managing customer data and who may access it","The customer determines the classification, use, and permissions of its data."],
        B: ["Edge Location Management","AWS secures and operates edge locations as part of its global infrastructure. Customers use the services delivered through that infrastructure."],
        C: ["Configuring IAM permissions for customer workloads","AWS operates IAM. The customer defines permissions for identities and resources in its account according to its requirements."],
        D: ["Choosing server-side encryption settings for customer data","Amazon S3 encrypts new objects by default and lets the customer choose settings such as SSE-KMS. Configuration for customer-specific compliance requirements is a customer decision."],
      },
      note: "AWS operates the infrastructure that underpins its services, including edge locations. Customers manage their data, access, and applicable settings. Some services apply controls by default, such as at-rest encryption for new S3 objects.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada da AWS","responsabilidade da AWS","segurança e conformidade"], en: ["AWS Shared Responsibility Model","responsibility of AWS","security and compliance"] },
  },
  52: {
    en: {
      prompt: "An organization deploys its IT infrastructure in a combination of its on-premises data center along with AWS Cloud. How would you categorize this deployment model?",
      options: {
        A: ["Cloud deployment","An all-cloud deployment runs its components in the cloud. In this scenario, part of the infrastructure remains in the on-premises data center."],
        B: ["Hybrid deployment","The model combines on-premises infrastructure and cloud resources in a single deployment strategy."],
        C: ["Mixed deployment","This phrase describes a combination informally. AWS classifies the deployment described as hybrid."],
        D: ["Private deployment","This option does not express the extension of on-premises infrastructure with AWS services. Combining the two environments fits the hybrid model."],
      },
      note: "A hybrid deployment keeps part of the environment on premises and uses cloud resources. Integration can connect the environments to extend applications, networks, or storage.",
    },
    highlights: { "pt-BR": ["data center local com a nuvem AWS","modelo de implantação"], en: ["on-premises data center along with AWS Cloud","deployment model"] },
  },
  53: {
    en: {
      prompt: "What are the different gateway types supported by AWS Storage Gateway service?",
      options: {
        A: ["Tape Gateway, Object Gateway and Volume Gateway","S3 File Gateway stores content as objects in S3 and exposes file shares. Object Gateway is not a Storage Gateway category."],
        B: ["Object Gateway, File Gateway and Block Gateway","File Gateway is an actual category. The block-based category is called Volume Gateway, and virtual tapes are provided by Tape Gateway."],
        C: ["Tape Gateway, File Gateway and Volume Gateway","These categories provide interfaces for virtual tapes, file shares, and block volumes."],
        D: ["Tape Gateway, File Gateway and Block Gateway","Tape Gateway and File Gateway are valid, but the block storage category is named Volume Gateway."],
      },
      note: "Storage Gateway connects on-premises applications to AWS storage. File Gateway provides file shares, Tape Gateway presents virtual tapes to backup applications, and Volume Gateway presents block volumes. FSx File Gateway is a legacy File Gateway offering available to existing customers.",
    },
    highlights: { "pt-BR": ["tipos de gateway","AWS Storage Gateway"], en: ["gateway types","AWS Storage Gateway"] },
  },
  54: {
    en: {
      prompt: "Which of the following use-cases is NOT supported by Amazon Rekognition?",
      options: {
        A: ["Quickly resize photos to create thumbnails","The service returns analysis results such as labels or detections. The API does not produce a resized image."],
        B: ["Label objects in a photo","Label detection identifies categories of objects, scenes, and concepts present in an image."],
        C: ["Identify a person in a photo by matching a face against a known collection","Face search returns possible matches against faces already indexed in a collection. The service does not discover a person's real-world identity from an arbitrary photo."],
        D: ["Detect text in a photo","Rekognition can locate and extract visible text from images and return information about each detection."],
      },
      note: "Rekognition analyzes image content. It can detect labels, faces, and text, and compare faces against existing entries. Generating a new image with smaller dimensions is an image processing operation outside these analysis APIs.",
    },
    highlights: { "pt-BR": ["NÃO é atendido","Amazon Rekognition"], en: ["NOT supported","Amazon Rekognition"] },
  },
  55: {
    en: {
      prompt: "A data analytics company stores its data on Amazon Simple Storage Service (Amazon S3) and wants to run ad hoc SQL queries directly on the files without setting up a data warehouse. As a Cloud Practitioner, which AWS service would you suggest for this use case?",
      options: {
        A: ["Amazon Athena","It runs ad hoc SQL queries on S3 data. The team defines or reuses the table structure without deploying a data warehouse."],
        B: ["Amazon Aurora","Aurora PostgreSQL can import S3 data into its tables. This scenario calls for ad hoc queries on the files in S3."],
        C: ["Amazon Redshift","Redshift Spectrum can query S3 data from a Redshift environment, such as a cluster or Serverless workgroup. Athena meets the requirement for ad hoc queries without setting up that environment."],
        D: ["Amazon DynamoDB","DynamoDB supports PartiQL against its own tables. It does not act as a SQL query engine for files in S3."],
      },
      note: "Athena is a SQL query service designed for analyzing data in S3. You can define the schema or use an existing catalog and query files without setting up data warehouse capacity.",
    },
    highlights: { "pt-BR": ["consultas SQL pontuais diretamente sobre os arquivos","sem preparar um data warehouse"], en: ["ad hoc SQL queries directly on the files","without setting up a data warehouse"] },
  },
  56: {
    en: {
      prompt: "The engineering team at an IT company wants to monitor the CPU utilization for its fleet of Amazon Elastic Compute Cloud (Amazon EC2) instances and send an email to the administrator if the utilization exceeds 80%. Which two AWS services provide the metric alarm and email notification using built-in features without custom code? (Select two)",
      options: {
        A: ["Amazon Simple Queue Service (SQS)","SQS delivers queued messages to consumers. An SNS topic provides the requested email subscription."],
        B: ["AWS CloudTrail","CloudTrail audits actions and API calls. Instance CPU metrics are available in CloudWatch."],
        C: ["Amazon CloudWatch","CloudWatch creates the alarm from the EC2 metric, 80% threshold, and chosen evaluation periods."],
        D: ["AWS Lambda","A function could execute additional logic but requires custom code. The alarm can publish directly to SNS."],
        E: ["Amazon Simple Notification Service (SNS)","SNS receives the alarm publication and delivers it to confirmed email subscribers."],
      },
      note: "EC2 instances publish CPUUtilization to CloudWatch. The alarm evaluates the configured periods and threshold and publishes to an SNS topic when it enters ALARM. The administrator must confirm the topic's email subscription.",
    },
    highlights: { "pt-BR": ["utilização de CPU","ultrapassar 80%","recursos nativos, sem escrever código"], en: ["CPU utilization","exceeds 80%","built-in features without custom code"] },
  },
  57: {
    en: {
      prompt: "A developer has written a simple web application in PHP and he wants to just upload his code to AWS Cloud and have AWS handle the deployment automatically but still wants access to the underlying operating system for further enhancements. As a Cloud Practioner, which of the following AWS services would you recommend for this use-case?",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 provides access to the instance OS. The team would need to set up the server and PHP deployment workflow."],
        B: ["AWS Elastic Beanstalk","The PHP platform can deploy a source bundle, and the team retains the ability to access the environment's instances."],
        C: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates tasks and services built from container images. This scenario asks to upload PHP application source code to a compatible platform."],
        D: ["AWS CloudFormation","CloudFormation provisions resources defined by templates. By itself, it does not provide a platform that receives and deploys the PHP source."],
      },
      note: "Elastic Beanstalk accepts a PHP source bundle, sets up the environment, and coordinates deployment. The team retains access to provisioned resources, including the EC2 instance when access is configured.",
    },
    highlights: { "pt-BR": ["aplicação web simples em PHP","cuidar da implantação automaticamente","acesso ao sistema operacional subjacente"], en: ["web application in PHP","handle the deployment automatically","access to the underlying operating system"] },
  },
  58: {
    en: {
      prompt: "What is the primary benefit of deploying an Amazon RDS Multi-AZ database with one standby?",
      options: {
        A: ["Amazon RDS Multi-AZ reduces database usage costs","The deployment maintains additional infrastructure for the standby. Cost reduction is not the purpose of the configuration."],
        B: ["Amazon RDS Multi-AZ enhances database availability","If RDS detects a failure of the primary instance or its zone, it can automatically promote the standby in another zone."],
        C: ["Amazon RDS Multi-AZ protects the database from a regional failure","Both AZs are in the same Region. Recovering from a Regional failure requires a strategy that includes another Region."],
        D: ["Amazon RDS Multi-AZ improves database performance for read-heavy workloads","The standby in this deployment supports failover. Separate read replicas can distribute reads in this model."],
      },
      note: "In a Multi-AZ DB instance deployment, RDS keeps a synchronous replica in a different AZ in the same Region. RDS can fail over to the standby automatically, and it does not serve queries while on standby.",
    },
    highlights: { "pt-BR": ["benefício principal","com uma instância de espera"], en: ["primary benefit","with one standby"] },
  },
  59: {
    en: {
      prompt: "An organization has a complex IT architecture involving a lot of system dependencies and it wants to track the history of changes to each resource. Which AWS service will help the organization track the history of configuration changes for supported resources?",
      options: {
        A: ["AWS Service Catalog","It distributes approved products and standardizes provisioning. AWS Config records resource configuration history."],
        B: ["AWS Config","It maintains configuration items over time for the types covered by the recorder. This lets you compare resource states."],
        C: ["AWS CloudTrail","It records account events and API actions that can help identify who changed a resource. The history of resource states is a separate capability."],
        D: ["AWS CloudFormation","Templates define and provision resources. AWS Config provides historical state for recorded resource types, including resources outside a particular stack."],
      },
      note: "AWS Config records configuration for supported and selected resource types when the recorder is enabled. The history lets you inspect configuration changes and, for supported types, relationships with other resources.",
    },
    highlights: { "pt-BR": ["histórico de mudanças de configuração","recursos compatíveis"], en: ["history of configuration changes","supported resources"] },
  },
  60: {
    en: {
      prompt: "Which AWS service helps with global application availability and performance using the AWS global network and provides static anycast IP addresses as entry points for TCP or UDP traffic to regional application endpoints?",
      options: {
        A: ["Amazon Route 53","Route 53 returns DNS answers under the selected policy. It does not forward the application's packets to regional endpoints."],
        B: ["Elastic Load Balancing (ELB)","A load balancer distributes traffic to targets and can be a regional accelerator endpoint. The option does not itself provide the requested global entry point."],
        C: ["AWS Global Accelerator","It provides static anycast IP addresses and forwards TCP or UDP connections from an edge location to application endpoints in AWS Regions."],
        D: ["Amazon CloudFront","The CDN also uses the global network to accelerate HTTP(S) delivery. General-purpose TCP or UDP network ingress matches Global Accelerator."],
      },
      note: "Global Accelerator offers global entry points with static IP addresses. A standard accelerator sends TCP or UDP traffic over the AWS network to eligible regional endpoints and can use health checks to avoid unhealthy endpoints.",
    },
    highlights: { "pt-BR": ["disponibilidade e o desempenho global de aplicações","endereços IP anycast estáticos","tráfego TCP ou UDP"], en: ["global application availability and performance","static anycast IP addresses","TCP or UDP traffic"] },
  },
  61: {
    en: {
      prompt: "A fleet of Amazon EC2 instances spread across different Availability Zones (AZ) needs to access, edit and share file-based data stored centrally on a standalone managed NFS file system with no associated object storage bucket. As a Cloud Practitioner, which AWS service would you recommend for this use-case?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS exposes block volumes. Multi-Attach shares supported volumes within an AZ. EBS Multi-AZ replicates across two AZs and serves I/O from the active replica. Neither provides the requested managed NFS by itself."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 Files can provide NFS to EC2 instances using an associated bucket. Its bucket requirement conflicts with the standalone file system in this scenario."],
        C: ["EC2 Instance Store","Temporary instance storage is tied to the instance host. It does not present a file system shared by the fleet across zones."],
        D: ["Amazon Elastic File System (Amazon EFS)","Regional EFS provides an NFS file system with mount targets across multiple AZs for access to the same files."],
      },
      note: "Regional EFS is a managed NFS file system and can have mount targets in multiple AZs. Instances in those AZs can share the same set of files without relying on a bucket.",
    },
    highlights: { "pt-BR": ["diferentes Zonas de Disponibilidade","acessar, editar e compartilhar arquivos","sem bucket de objetos associado"], en: ["different Availability Zones","access, edit and share file-based data","no associated object storage bucket"] },
  },
  62: {
    en: {
      prompt: "Which AWS service automatically adjusts the number of Amazon EC2 instances in an application fleet to match demand and avoid paying for unnecessary capacity?",
      options: {
        A: ["Amazon EC2 Auto Scaling","It adds or removes instances according to scaling policies and group limits."],
        B: ["AWS CloudFormation","A template can create the group and policies. EC2 Auto Scaling adjusts instance count in response to demand."],
        C: ["AWS Systems Manager","It can automate operational tasks on instances. Ongoing group capacity adjustments follow EC2 Auto Scaling policies."],
        D: ["AWS Cost Explorer","It analyzes cost and usage. EC2 Auto Scaling performs the group's scale-out and scale-in actions."],
      },
      note: "A scaling policy can increase and decrease the number of instances in an EC2 Auto Scaling group. The group changes capacity within configured limits to track load.",
    },
    highlights: { "pt-BR": ["ajusta automaticamente a quantidade de instâncias Amazon EC2","acompanhar a demanda","capacidade desnecessária"], en: ["automatically adjusts the number of Amazon EC2 instances","match demand","unnecessary capacity"] },
  },
  63: {
    en: {
      prompt: "A company is using an Apache ActiveMQ message broker service in its on-premises application and wants to move this messaging functionality to AWS Cloud while preserving the broker protocol supported by its clients. Which of the following AWS services is the right choice to move the existing functionality easily?",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)","SQS delivers messages through managed queues using its own API. The direct migration requires keeping the broker interface used by existing clients."],
        B: ["Amazon MQ","It operates ActiveMQ as a managed broker. Clients using supported protocols can connect while keeping the existing messaging model."],
        C: ["Amazon Kinesis Data Streams","Its purpose is collecting and processing a stream of records. It does not expose an ActiveMQ broker interface."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","SNS distributes topic messages to subscribers. Moving to its topics would change the broker interface the application needs to preserve."],
      },
      note: "Amazon MQ offers managed Apache ActiveMQ and RabbitMQ brokers. Keeping a broker type and protocol compatible with existing clients reduces integration changes during migration.",
    },
    highlights: { "pt-BR": ["broker de mensagens Apache ActiveMQ","preservando o protocolo de broker"], en: ["Apache ActiveMQ message broker","preserving the broker protocol"] },
  },
  64: {
    en: {
      prompt: "Which of the following AWS services provides a ready-to-use image and video analysis API, so an application team can consume that capability without deploying its own analysis software?",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","It provides instance compute capacity. A team could install an analysis application but would have to supply and operate the software."],
        B: ["Elastic Load Balancing (ELB)","It distributes requests across targets. It can route traffic to an analysis application but does not provide a visual analysis API."],
        C: ["AWS Elastic Beanstalk","It offers an application deployment platform. The team still has to supply the software that performs the analysis."],
        D: ["Amazon Rekognition","It provides managed image and video analysis operations. Teams call those operations by API without operating their own computer vision service."],
      },
      note: "Rekognition provides image and video analysis by API. The customer decides how to integrate the results into its application. Consuming the capability by API differs from provisioning machines, distributing traffic, or deploying your own software on a platform.",
    },
    highlights: { "pt-BR": ["API pronta de análise de imagens e vídeos","sem implantar seu próprio software de análise"], en: ["ready-to-use image and video analysis API","without deploying its own analysis software"] },
  },
  65: {
    en: {
      prompt: "Long-term access keys, made up of an Access Key ID and a Secret Access Key, are tied to which of the following AWS Identity and Access Management (AWS IAM) entities?",
      options: {
        A: ["IAM User Group","A group organizes users and lets you assign permissions collectively. Long-term keys belong to the identities that use them; the group gets no keys."],
        B: ["IAM Policy","A policy describes permissions. It is not an identity with credentials that sign requests."],
        C: ["IAM Role","Assuming a role can yield a key pair with a session token and expiry. That makes session credentials; the question asks about long-term keys."],
        D: ["IAM User","It can be assigned long-term access keys for signing programmatic requests. Prefer temporary sessions where possible."],
      },
      note: "Of these IAM entities, a user can have long-term access keys. An assumed role uses temporary credentials, which also contain an access key ID and secret access key, plus a session token. AWS recommends preferring temporary credentials for humans and workloads.",
    },
    highlights: { "pt-BR": ["chaves de acesso de longa duração","AWS Identity and Access Management"], en: ["Long-term access keys","AWS Identity and Access Management"] },
  },
};
