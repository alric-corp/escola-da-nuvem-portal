export const locales = {
  1: {
    en: {
      prompt: "A web application uses a Regional Application Load Balancer in a VPC. What is the minimum number of Availability Zones the team must enable on the load balancer to distribute traffic across zones?",
      options: {
        A: ["2", "A Regional ALB requires subnets in at least two distinct Availability Zones."],
        B: ["1", "One zone places all targets in one fault domain and falls below the Regional ALB minimum."],
        C: ["3", "A third zone broadens the distribution, and two already meet the minimum."],
        D: ["4", "Four zones are an option where the capacity and subnets are available. The minimum remains two."],
      },
      note: "Register healthy targets in more than one zone so that when one zone fails, the ALB still has targets eligible to receive traffic in the remaining enabled zones.",
    },
    highlights: { "pt-BR": ["número mínimo de Zonas de Disponibilidade"], en: ["minimum number of Availability Zones"] },
  },
  2: {
    en: {
      prompt: "A legacy integration runs AWS CLI commands with an IAM user. The team needs to configure long-term credentials that sign AWS API requests. Which type of credential meets this requirement?",
      options: {
        A: ["API keys", "API Gateway API keys identify clients for usage plans and quotas. The AWS CLI signs its requests with AWS credentials."],
        B: ["SSH keys", "An SSH key pair can authenticate a session on a compatible instance, such as a Linux EC2 instance."],
        C: ["Access keys", "The access key ID and secret access key form the long-term pair the CLI can use to sign requests."],
        D: ["IAM username and password", "An IAM user can use a username and password to sign in to the AWS Management Console."],
      },
      note: "For human access to the AWS CLI, AWS recommends federation with temporary credentials, for example through IAM Identity Center.",
    },
    highlights: { "pt-BR": ["credenciais de longa duração"], en: ["long-term credentials"] },
  },
  3: {
    en: {
      prompt: "A company wants to archive database backups at low cost. In an emergency, it needs an expedited restore option that delivers the data within minutes. Which option meets this need and lets the company move the backups automatically with S3 Lifecycle rules?",
      options: {
        A: ["Amazon EFS", "EFS provides shared file systems. Its policies manage EFS storage classes, while the requirement calls for an S3 object lifecycle transition."],
        B: ["Amazon S3 Standard", "S3 Standard offers immediate access and is designed for frequently accessed data. Keeping the backups in this class costs more for storage than the archive class listed here."],
        C: ["Amazon EBS", "EBS offers block volumes for EC2. The policy in the scenario acts on backup objects in S3."],
        D: ["Amazon S3 Glacier Flexible Retrieval", "The class combines low-cost archival storage, expedited retrieval in minutes, and configurable automatic transitions through S3 Lifecycle."],
      },
      note: "The class offers Expedited, Standard, and Bulk retrieval. Expedited retrieval typically makes smaller objects available in 1 to 5 minutes, depending on available capacity.",
    },
    highlights: { "pt-BR": ["entrega em minutos"], en: ["delivers the data within minutes"] },
  },
  4: {
    en: {
      prompt: "A company is still planning the AWS portion of a hybrid architecture. It knows its planned services and usage volumes but has no usage history. Which tool can it use to estimate the monthly cost?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer analyzes recorded usage and costs and can forecast trends from that history."],
        B: ["Cost allocation tags", "Activated tags classify resource costs in reports by project, team, or another dimension."],
        C: ["Consolidated billing", "Consolidated billing groups the charges from accounts in an organization into one bill."],
        D: ["AWS Pricing Calculator", "The calculator estimates costs using the resources and expected usage that the team enters."],
      },
      note: "Model each service using its Region, configuration, and expected usage. These inputs determine which costs the estimate includes.",
    },
    highlights: { "pt-BR": ["serviços e os volumes previstos"], en: ["planned services and usage volumes"] },
  },
  5: {
    en: {
      prompt: "An API repeats SQL queries that require intensive I/O. The team wants to keep the results in memory and serve them with low latency between updates. Which service is most suitable?",
      options: {
        A: ["AWS IoT Greengrass", "Greengrass runs IoT components close to the devices that generate the data."],
        B: ["Amazon CloudFront", "CloudFront caches HTTP origin responses at points of presence. Here the application needs to cache database query results."],
        C: ["Amazon ElastiCache", "The application can store results in a managed in-memory cache and reduce repeated reads against the SQL database."],
        D: ["Amazon DynamoDB Accelerator (DAX)", "DAX accelerates reads from DynamoDB. Its interface is specific to that NoSQL database."],
      },
      note: "The application can look up the query key in the cache before going to the database. An expiration time or invalidation rule controls how long it can reuse the result.",
    },
    highlights: { "pt-BR": ["guardar os resultados em memória"], en: ["keep the results in memory"] },
  },
  6: {
    en: {
      prompt: "Which IAM entity can have its own long-term access keys for programmatic access with the AWS CLI?",
      options: {
        A: ["IAM policy", "A policy defines permissions and conditions for actions on resources."],
        B: ["IAM group", "A group lets you assign permissions to its member users. Each member uses their own credentials."],
        C: ["IAM user", "You can create a long-term access key pair for an IAM user."],
        D: ["IAM role", "When a principal assumes a role, it receives temporary credentials for the session."],
      },
      note: "A role session also receives an access key ID and a secret access key, along with a session token and expiration.",
    },
    highlights: { "pt-BR": ["chaves de acesso de longa duração próprias"], en: ["its own long-term access keys"] },
  },
  7: {
    en: {
      prompt: "A company is setting up its initial environment for multiple AWS accounts and needs standardized provisioning and common governance controls. Which use of AWS Control Tower addresses this need?",
      options: {
        A: ["Establish a multi-account landing zone with a baseline structure and governance controls.", "Control Tower uses AWS best practices to set up the multi-account baseline and helps keep it governed."],
        B: ["Provide a central ingestion service for logs from any type of application.", "A landing zone can include a log archive account. CloudWatch Logs is the service for collecting application logs."],
        C: ["Deploy ready-made application stacks such as WordPress on demand.", "Partner solutions and CloudFormation templates address application deployment. The landing zone establishes the account structure that can host them."],
        D: ["Act solely as a configuration drift monitor for the accounts.", "Control Tower can use detective controls, and it also provisions and governs the environment. AWS Config can evaluate resources against configuration rules."],
      },
      note: "The landing zone forms the baseline. Account Factory standardizes account provisioning, and controls apply governance rules within their configured scope.",
    },
    highlights: { "pt-BR": ["padronizar o provisionamento e aplicar controles comuns de governança"], en: ["standardized provisioning and common governance controls"] },
  },
  8: {
    en: {
      prompt: "A mission-critical application must keep serving traffic even if an entire Availability Zone goes offline. Which architecture pattern directly addresses this requirement?",
      options: {
        A: ["Add elastic network interfaces to increase the components' network capacity.", "Network interfaces are subnet-level networking components. More network capacity in the same zone remains subject to that zone's failure."],
        B: ["Diversify the instance types in an EC2 Spot Fleet within one zone.", "Diversifying instance types helps find Spot capacity. To handle the failure described, the team also needs to distribute the serving components across independent zones."],
        C: ["Add an AWS VPN connection to protect traffic between environments.", "A VPN provides encrypted connectivity. Application component redundancy depends on how those components are deployed."],
        D: ["Distribute the required components across multiple Availability Zones and route traffic to healthy components.", "With independent zones, enough capacity, and routing to healthy components, the application can keep operating during a zone failure."],
      },
      note: "Plan for the complete request path. Load balancing, compute, and data components all need to be able to operate during the failure.",
    },
    highlights: { "pt-BR": ["uma Zona de Disponibilidade inteira fica fora do ar"], en: ["an entire Availability Zone goes offline"] },
  },
  9: {
    en: {
      prompt: "A team wants to filter AWS Trusted Advisor checks by their official categories. Which two options are categories of this service?",
      options: {
        A: ["Fault Tolerance", "This category looks for resilience issues such as insufficient redundancy."],
        B: ["Performance", "This category recommends adjustments that can improve application responsiveness and efficiency."],
        C: ["Storage Capacity", "Storage capacity can be the subject of a check. That check appears in the applicable category, such as Service Limits."],
        D: ["Infrastructure", "Infrastructure resources are evaluated in specific categories such as Security and Fault Tolerance."],
        E: ["Instance Usage", "Instance usage is a topic that can appear in checks such as those for Cost Optimization."],
      },
      note: "The service also publishes Cost Optimization, Security, Service Limits, and Operational Excellence checks. The support plan determines the checks available to the account.",
    },
    highlights: { "pt-BR": ["categorias oficiais"], en: ["official categories"] },
  },
  10: {
    en: {
      prompt: "A company wants to hire AWS specialists for a cloud adoption project with defined deliverables and business outcomes. Which option provides this type of work through consulting engagements?",
      options: {
        A: ["Support Concierge", "Concierge provides account and billing assistance through applicable AWS Support offerings."],
        B: ["AWS Enterprise Support", "The plan provides technical support and guidance for keeping workloads running."],
        C: ["AWS Professional Services", "The team provides consulting engagements to help achieve defined AWS adoption and modernization outcomes."],
        D: ["Technical Account Manager (TAM)", "A TAM advises the customer, supports ongoing operations, and helps coordinate access to AWS specialists."],
      },
      note: "An AWS Professional Services engagement can have a specific scope, such as organizing a transformation or carrying out a migration alongside the customer's team.",
    },
    highlights: { "pt-BR": ["entregas e resultados de negócio definidos"], en: ["defined deliverables and business outcomes"] },
  },
  11: {
    en: {
      prompt: "A company runs SQL databases on physical servers in its data center. It wants to continuously replicate those servers to AWS, track replication status, and launch recovery instances after a disaster. Which tool is designed for this workflow?",
      options: {
        A: ["Cloud Migration Factory on AWS", "The solution orchestrates migration activities at scale, including organizing migration waves."],
        B: ["AWS Transform MGN", "MGN replicates servers to test migration and perform a rehosting cutover to AWS. The scenario requires maintaining replication for disaster recovery."],
        C: ["AWS Transform", "AWS Transform assists with workload assessment, migration, and modernization. The requirement is a server recovery workflow for disasters."],
        D: ["AWS Elastic Disaster Recovery", "DRS continuously replicates servers, gives visibility into replication, and launches recovery instances using the replicated data."],
      },
      note: "AWS DRS maintains a staging area in AWS. The team can track replication lag and run recovery drills before it needs to recover in an emergency.",
    },
    highlights: { "pt-BR": ["lançar instâncias de recuperação após um desastre"], en: ["launch recovery instances after a disaster"] },
  },
  12: {
    en: {
      prompt: "An application receives traffic through a shared endpoint and runs on Amazon EC2 instances deployed across zones. What role does Elastic Load Balancing play in this architecture?",
      options: {
        A: ["Run the application's code in a virtual server.", "An EC2 instance provides the compute capacity that runs the code."],
        B: ["Distribute incoming traffic across targets, such as EC2 instances in multiple Availability Zones.", "ELB receives connections and sends traffic to configured targets according to the load balancer type and health checks."],
        C: ["Automatically increase or decrease the instance count as demand changes.", "Amazon EC2 Auto Scaling adjusts the instance group's capacity using its configured policies."],
        D: ["Resolve domain names to the addresses clients use to connect.", "Name resolution is a DNS function. Amazon Route 53 can point DNS queries to the load balancer's name using the appropriate records."],
      },
      note: "The load balancer uses target health to route requests. An EC2 Auto Scaling group can adjust the number of instances separately.",
    },
    highlights: { "pt-BR": ["recebe tráfego por um endpoint comum"], en: ["receives traffic through a shared endpoint"] },
  },
  13: {
    en: {
      prompt: "A company is adopting the cloud and needs to tie its planned investments to revenue growth and the creation of digital products. Which AWS Cloud Adoption Framework (AWS CAF) perspective directly addresses that alignment?",
      options: {
        A: ["Operations perspective", "The Operations perspective helps deliver cloud services at the levels agreed with stakeholders."],
        B: ["People perspective", "The People perspective addresses the skills, leadership, and organizational changes needed for cloud adoption."],
        C: ["Business perspective", "The Business perspective aligns cloud investments with organizational strategy and business outcomes."],
        D: ["Governance perspective", "The Governance perspective helps coordinate initiatives and manage the rules, risks, and benefits of transformation."],
      },
      note: "In the Business perspective, capabilities such as strategy, product management, and portfolio management help turn goals into initiatives.",
    },
    highlights: { "pt-BR": ["aumento da receita e à criação de produtos digitais"], en: ["revenue growth and the creation of digital products"] },
  },
  14: {
    en: {
      prompt: "A company has no AWS specialists and wants to hire an external firm to design, migrate, and operate its cloud workloads. Which AWS Partner Network category identifies partners that provide this type of service?",
      options: {
        A: ["AWS Marketplace", "Marketplace is a place to buy solutions, including professional services offerings. APN identifies firms with consulting and operations practices."],
        B: ["AWS Partner Network (APN) Services Partners", "These partners offer services such as architecture design, migration, integration, and operation for AWS workloads."],
        C: ["AWS Partner Network (APN) Software Partners", "The Software Path serves companies that build software products that run on or integrate with AWS."],
        D: ["Technical account management through AWS Support", "A TAM advises the customer as part of its AWS Support relationship. The situation calls for a firm to carry out the contracted work."],
      },
      note: "The AWS Partner Network Services Path includes consulting, integration, and managed operations providers. The company can choose a partner with the experience it needs.",
    },
    highlights: { "pt-BR": ["desenhar, migrar e operar suas cargas"], en: ["design, migrate, and operate its cloud workloads"] },
  },
  15: {
    en: {
      prompt: "A security team wants to track managed compliance controls and consolidate findings from several sources, including instances out of compliance in AWS Systems Manager Patch Manager. Which service should it use?",
      options: {
        A: ["Amazon S3", "Amazon S3 provides object storage and can hold exported files. The team needs control assessments and findings aggregation."],
        B: ["AWS Lambda", "Lambda runs event-driven functions and can support response automations. The controls and dashboard in the scenario are Security Hub CSPM capabilities."],
        C: ["Amazon EC2", "EC2 supplies the instances that may appear in findings. Assessment and consolidation are performed by security and management services."],
        D: ["AWS Security Hub CSPM", "Security Hub CSPM assesses controls and accepts findings from integrated services, including Patch Manager."],
      },
      note: "When the integration is enabled, Patch Manager continues to assess patch status and sends noncompliance findings to Security Hub CSPM.",
    },
    highlights: { "pt-BR": ["consolidar descobertas de várias fontes"], en: ["consolidate findings from several sources"] },
  },
  16: {
    en: {
      prompt: "A team wants to receive events from AWS services and SaaS applications on a serverless bus. Rules must inspect event fields and route events to the appropriate targets. Which service provides this without relying on an existing Kafka cluster?",
      options: {
        A: ["Amazon EventBridge", "EventBridge connects AWS, SaaS, and custom sources to targets that receive events matched by rules."],
        B: ["Amazon SQS", "SQS provides queues from which consumers retrieve messages asynchronously."],
        C: ["Amazon SNS", "SNS delivers messages published to topics to subscribers, with subscription filtering. The scenario calls for a bus with AWS and SaaS source integrations."],
        D: ["Amazon Kinesis Data Streams", "Kinesis Data Streams makes continuous record streams available for processing by consumers."],
      },
      note: "On an EventBridge event bus, each rule defines an event pattern and one or more targets. Producers can publish events without knowing their consumers.",
    },
    highlights: { "pt-BR": ["inspecionar campos dos eventos e encaminhá-los aos destinos apropriados"], en: ["inspect event fields and route events to the appropriate targets"] },
  },
  17: {
    en: {
      prompt: "In the AWS Shared Responsibility Model, which example of a control is customer-specific and depends on the application the customer deploys?",
      options: {
        A: ["Configuration management", "This is a shared control. AWS configures the infrastructure, and the customer configures its systems and applications."],
        B: ["Patching the host operating system", "AWS maintains the host operating system. In an EC2 instance, the customer maintains the guest operating system."],
        C: ["Awareness and training", "AWS and the customer each train their own teams in their operating context."],
        D: ["Service and communications protection or zone security", "The customer defines application data isolation and routing according to the security environments it needs to establish."],
      },
      note: "AWS implements its controls on the underlying infrastructure. For application-specific controls, the customer defines and operates the measures its workload requires.",
    },
    highlights: { "pt-BR": ["específico do cliente"], en: ["customer-specific"] },
  },
  18: {
    en: {
      prompt: "A FinOps team needs detailed cost and usage line items for analysis in Athena, Redshift, or QuickSight. It also wants to generate a pro forma report for an AWS Billing Conductor billing group. Which option provides these reports?",
      options: {
        A: ["AWS Cost and Usage Reports (CUR)", "AWS CUR supplies detailed cost and usage line items for analytics integrations. Billing Conductor can create a pro forma CUR for a group."],
        B: ["Consolidated billing", "Consolidated billing combines an organization's charges. CUR is the option for exporting the requested detailed line items."],
        C: ["AWS Cost Explorer", "Cost Explorer offers reports, filters, and charts for interactive analysis. The scenario calls for a granular dataset for analysis in other tools."],
        D: ["AWS Budgets", "AWS Budgets monitors cost or usage targets and sends alerts for configured conditions."],
      },
      note: "The pro forma report uses the prices configured for the billing group. It supports internal analysis while AWS charges the applicable standard bill. AWS Billing Conductor appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["linhas de custo e uso detalhadas"], en: ["detailed cost and usage line items"] },
  },
  19: {
    en: {
      prompt: "A company needs to terminate a Site-to-Site VPN directly on a single VPC. It also wants to resolve private names between the VPC and its on-premises data center over the link. Which two AWS options meet these requirements?",
      options: {
        A: ["NAT Gateway", "A NAT Gateway translates addresses for connections initiated by private resources. VPN termination requires an AWS-side VPN endpoint."],
        B: ["VPC peering", "Peering connects two VPCs for private traffic between them. The VPN in the scenario connects an on-premises data center."],
        C: ["Virtual private gateway", "A virtual private gateway can attach to the VPC and serve as the AWS-side endpoint for a Site-to-Site VPN."],
        D: ["Amazon Route 53 Resolver", "Resolver endpoints let you forward queries between on-premises DNS and the VPC over existing private connectivity."],
        E: ["Egress-only internet gateway", "This gateway supports outbound IPv6 internet traffic and blocks connections initiated from the internet. It is scoped to internet access."],
      },
      note: "The virtual private gateway terminates the link on the AWS side. Route 53 Resolver endpoints and rules forward DNS queries according to the direction and names that need resolution.",
    },
    highlights: { "pt-BR": ["terminar uma VPN site a site diretamente em uma única VPC", "resolver nomes privados"], en: ["terminate a Site-to-Site VPN directly on a single VPC", "resolve private names"] },
  },
  20: {
    en: {
      prompt: "An organization wants to simplify payments across AWS accounts and take advantage of combined usage where eligible. Which two benefits come from AWS Organizations consolidated billing?",
      options: {
        A: ["Receive one bill for multiple accounts in the organization.", "The management account pays member account charges through the consolidated bill."],
        B: ["Combine AWS-billed and AWS India-billed accounts on the same bill.", "The billing documentation distinguishes which account types can be consolidated together. Different billing account types require separate consolidation."],
        C: ["Pay an extra $1 per month to consolidate the bills.", "Organizations provides consolidated billing at no extra charge."],
        D: ["Combine usage for volume discounts and share eligible Reserved Instance discounts across accounts.", "Combined usage helps reach discount tiers for eligible services. The organization can also share reservation discounts according to its preferences."],
        E: ["Transfer payment of the management account's charges to a member account.", "The management account is the payer for the organization's charges under consolidated billing."],
      },
      note: "The management account receives the organization's bill and can track member account costs. Discount sharing depends on the applicable rules and preferences.",
    },
    highlights: { "pt-BR": ["simplificar o pagamento", "agregação do consumo"], en: ["simplify payments", "combined usage"] },
  },
  21: {
    en: {
      prompt: "A team is considering Amazon RDS for a relational database and wants to understand which tasks the service simplifies. Which two statements accurately describe Amazon RDS?",
      options: {
        A: ["Simplifies time-consuming database administration tasks.", "RDS automates tasks such as provisioning, backups, and patching according to the database configuration."],
        B: ["Guarantees 99.99999999999% reliability and durability for every database.", "RDS offers features such as backups and Multi-AZ deployments. S3 object durability is a metric for a different service."],
        C: ["Automatically increases the class of any provisioned instance whenever load increases.", "Storage autoscaling can be enabled for compatible instances. The compute class of a provisioned instance is a separate setting."],
        D: ["Makes it easier to set up, operate, and scale a relational database.", "RDS offers managed relational engines and options to adjust compute, storage, and read capacity."],
        E: ["It is a fully managed nonrelational database.", "DynamoDB is a managed NoSQL database. RDS provides relational database engines."],
      },
      note: "The customer chooses the engine, database configuration, and scaling strategy. RDS takes on part of the infrastructure administration and offers managed scaling options.",
    },
    highlights: { "pt-BR": ["quais tarefas o serviço simplifica"], en: ["which tasks the service simplifies"] },
  },
  22: {
    en: {
      prompt: "Web servers on Amazon EC2 call a REST API that remains in the company's data center. Which deployment model describes this application?",
      options: {
        A: ["Hybrid architecture", "The application integrates AWS servers with a required component that runs on premises."],
        B: ["Software as a service (SaaS)", "SaaS describes consuming a complete product run by its provider."],
        C: ["Platform as a service (PaaS)", "PaaS describes using a managed platform to deploy applications. The question asks where the solution's components run."],
        D: ["Serverless architecture", "A serverless approach delegates server provisioning to the provider. The team in this scenario runs web servers on EC2 instances."],
      },
      note: "In a hybrid deployment, cloud and on-premises components are part of the same solution. Connectivity lets the application use both environments.",
    },
    highlights: { "pt-BR": ["continua executando no data center da empresa"], en: ["remains in the company's data center"] },
  },
  23: {
    en: {
      prompt: "A team needs to reconcile usage that benefited from an Amazon EC2 Reserved Instance with the effective cost for each billing line item. Which tool provides that detail for export?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer has reservation utilization and coverage reports. Use CUR to reconcile the cost fields of each usage line item in an export."],
        B: ["AWS Price List Bulk API", "The API provides published price files for products and services. Usage line items with applied discounts belong to the account's billing data."],
        C: ["AWS Cost and Usage Reports", "CUR includes reservation and effective cost fields on eligible usage line items, making it possible to trace where a discount was applied."],
        D: ["AWS Budgets", "AWS Budgets uses targets and alerts, including for reservation coverage or utilization. The requested reconciliation needs billing fields from individual line items."],
      },
      note: "Reservation fields associate discounted usage with the corresponding reservation. The effective cost can include amortized reservation charges, depending on the record.",
    },
    highlights: { "pt-BR": ["custo efetivo por item de cobrança"], en: ["effective cost for each billing line item"] },
  },
  24: {
    en: {
      prompt: "A company uses AWS Basic Support and is assessing automated case creation and access to Trusted Advisor recommendations. Which two statements describe the access provided by Basic Support?",
      options: {
        A: ["Full access to the AWS Support API.", "API access to create, read, and manage support cases is available with eligible paid plans, such as Business Support+."],
        B: ["Access to all AWS Trusted Advisor checks.", "Full check coverage is offered by eligible higher tiers. Basic has a selection of checks."],
        C: ["Recommended for critical workloads that depend on technical support.", "AWS recommends paid support plans for workloads that require technical help, response times, or operational guidance."],
        D: ["No access to the AWS Support API.", "Business Support+ is the entry tier with the case management API among the commercial plans compared."],
        E: ["Access to a limited set of AWS Trusted Advisor checks.", "Basic can access Service Limits checks and selected Security and Fault Tolerance checks."],
      },
      note: "Basic includes account and billing support and access to a subset of Trusted Advisor checks. Programmatic case access is a feature of eligible paid support plans.",
    },
    highlights: { "pt-BR": ["automatizar a abertura de chamados e consultar recomendações do Trusted Advisor"], en: ["automated case creation and access to Trusted Advisor recommendations"] },
  },
  25: {
    en: {
      prompt: "A team needs to create an Amazon RDS Multi-AZ DB cluster in its VPC. Which two options directly support creating the resource through a service console or a declarative infrastructure template?",
      options: {
        A: ["AWS Concierge", "Concierge provides account and billing help with eligible plans. The customer provisions its cluster through RDS mechanisms."],
        B: ["AWS Management Console", "The RDS console lets you create a database using a Multi-AZ DB cluster deployment and select its network configuration."],
        C: ["AWS CloudFormation", "A CloudFormation template can declare the AWS::RDS::DBCluster resource and its networking properties."],
        D: ["AWS Systems Manager", "Systems Manager manages operations and can orchestrate calls to other services. The question asks for direct creation through the RDS console or a template."],
        E: ["AWS CodePipeline", "CodePipeline orchestrates continuous delivery stages. To create the cluster, a stage can delegate to an infrastructure tool."],
      },
      note: "When creating the cluster, the team selects the VPC and a DB subnet group compatible with the Multi-AZ configuration.",
    },
    highlights: { "pt-BR": ["interface gráfica do serviço ou por um modelo declarativo de infraestrutura"], en: ["through a service console or a declarative infrastructure template"] },
  },
  26: {
    en: {
      prompt: "A startup needs a managed nonrelational database for user data in a mobile app. Access is by key and demand grows in unpredictable spikes. Which service meets these requirements?",
      options: {
        A: ["Amazon RDS", "RDS manages relational engines such as MySQL and PostgreSQL for applications using a relational model."],
        B: ["Amazon Redshift", "Redshift is a data warehouse for analytics and queries over datasets."],
        C: ["Amazon DynamoDB", "DynamoDB is a managed key-value and document database with low latency and on-demand capacity."],
        D: ["Amazon S3", "Amazon S3 provides object storage in buckets. The requirement is a database for key-based access to application data."],
      },
      note: "In on-demand mode, DynamoDB adapts read and write capacity to request volume, subject to applicable quotas and limits.",
    },
    highlights: { "pt-BR": ["banco não relacional e gerenciado", "acessos são por chave"], en: ["managed nonrelational database", "Access is by key"] },
  },
  27: {
    en: {
      prompt: "An account still has IAM users with AWS Management Console access. Which two measures directly strengthen those users' authentication?",
      options: {
        A: ["Set a strong account password policy.", "An IAM password policy can enforce minimum length and other requirements for IAM user passwords."],
        B: ["Enable multi-factor authentication (MFA).", "MFA requires an additional verification factor at sign-in, reducing the risk from a compromised password."],
        C: ["Filter inbound traffic using security groups.", "Security groups control network traffic for associated resources in a VPC."],
        D: ["Enable AWS mobile push notifications.", "SNS mobile push notifications deliver messages to mobile applications."],
        E: ["Filter inbound traffic using network ACLs.", "Network ACLs filter traffic at subnet boundaries."],
      },
      note: "The policy sets password requirements for the account. MFA adds a second factor to the sign-in flow for the users it is assigned to.",
    },
    highlights: { "pt-BR": ["reforçam diretamente a autenticação"], en: ["directly strengthen those users' authentication"] },
  },
  28: {
    en: {
      prompt: "A team is documenting which resources can span Availability Zones while staying within the chosen Region. Which two options have a Regional resource that can use multiple zones this way?",
      options: {
        A: ["An individual Amazon EC2 instance.", "Each instance launches in a subnet in one zone. Spreading the application requires deploying other instances in other zones."],
        B: ["An Amazon EFS Regional file system.", "In this mode, EFS stores data redundantly across zones in a Region. The service also offers One Zone file systems for a different use case."],
        C: ["An AWS Billing Conductor billing group.", "A billing group brings accounts together to calculate pro forma charges. It applies to billing for those accounts, regardless of where the resources run."],
        D: ["An AWS Security Token Service (AWS STS) Regional endpoint.", "The Regional endpoint handles requests for temporary credentials. The scenario asks for a workload resource that can use multiple zones."],
        E: ["A managed AWS Batch compute environment.", "The environment can be configured with subnets in multiple Availability Zones of a VPC in the Region."],
      },
      note: "An endpoint and a resource can have different scopes. For example, the Regional EC2 API can create an instance tied to a specific zone.",
    },
    highlights: { "pt-BR": ["um recurso regional que pode utilizar várias zonas"], en: ["a Regional resource that can use multiple zones"] },
  },
  29: {
    en: {
      prompt: "A company wants one service to examine its AWS environment and recommend improvements in cost, performance, resilience, and security. Which service meets this goal?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer analyzes spending and usage patterns and lets you filter and forecast costs."],
        B: ["AWS Trusted Advisor", "Trusted Advisor recommends improvements based on checks across categories, including the four areas in the scenario."],
        C: ["AWS Budgets", "AWS Budgets compares costs and metrics with team-defined thresholds and generates alerts."],
        D: ["Amazon Inspector", "Inspector assesses vulnerabilities and exposure in supported workloads. Its focus is security assessment."],
      },
      note: "Trusted Advisor flags conditions that warrant review. The team assesses each recommendation in light of its workload requirements and risks.",
    },
    highlights: { "pt-BR": ["custos, desempenho, resiliência e segurança"], en: ["cost, performance, resilience, and security"] },
  },
  30: {
    en: {
      prompt: "Which AWS global infrastructure component comprises one or more physically separate data centers with redundant power, networking, and connectivity?",
      options: {
        A: ["Edge location", "An edge location serves nearby users, for example by delivering cached content through CloudFront."],
        B: ["Availability Zone", "A zone comprises one or more discrete data centers with redundant infrastructure and isolation from other zones."],
        C: ["VPC", "A VPC is a logically isolated virtual network with subnets that can be spread across a Region's zones."],
        D: ["AWS Region", "A Region is a geographic area that groups multiple Availability Zones."],
      },
      note: "Each Availability Zone is an isolated fault domain. Zones within the same Region are connected by low-latency networks.",
    },
    highlights: { "pt-BR": ["um ou mais data centers fisicamente separados"], en: ["one or more physically separate data centers"] },
  },
  31: {
    en: {
      prompt: "A team used to wait weeks between requesting physical servers and receiving capacity for testing. Which AWS characteristic directly reduces that provisioning lead time?",
      options: {
        A: ["Provision IT resources on demand through programmatic interfaces.", "APIs and infrastructure templates let teams create available resources without waiting for a hardware purchase cycle."],
        B: ["Wait for approval and fulfillment in an AI-powered IT ticketing platform.", "A ticket workflow organizes requests. The cloud's lead-time gain comes from rapid access to on-demand capacity."],
        C: ["Request express server delivery to the company's data center.", "Cloud capacity is delivered over the network on infrastructure operated by AWS."],
        D: ["Automate equipment purchases from third-party suppliers.", "Automated purchasing still depends on physical procurement. On AWS, the team requests available capacity for remote use."],
      },
      note: "With on-demand resources, the team can create reproducible environments using the CLI, SDKs, or infrastructure as code and remove them after testing.",
    },
    highlights: { "pt-BR": ["prazo de provisionamento"], en: ["provisioning lead time"] },
  },
  32: {
    en: {
      prompt: "A company wants to reduce the need to buy servers upfront for a new application. Which financial benefit of migrating to AWS addresses that goal?",
      options: {
        A: ["Replace upfront capital expenses (CAPEX) with variable costs tied to usage.", "Usage-based billing can replace part of the upfront investment in owned infrastructure with costs that follow consumption."],
        B: ["Replace variable operating expenses with an upfront capital purchase.", "This model calls for upfront investment in assets. The scenario calls for reducing that need."],
        C: ["Replace variable capital expenses with upfront infrastructure costs.", "This change moves infrastructure spending earlier. In the migration described, the company intends to pay for capacity as it uses it."],
        D: ["Replace only upfront operating expenses with variable operating expenses.", "The requested benefit involves avoiding an asset purchase, which typically corresponds to a capital expense."],
      },
      note: "Pay-as-you-go pricing lets teams adjust capacity and spend with demand. One practical effect is avoiding the need to size the entire hardware purchase before actual usage is known.",
    },
    highlights: { "pt-BR": ["comprar antecipadamente servidores"], en: ["buy servers upfront"] },
  },
  33: {
    en: {
      prompt: "Several accounts in an organization use an AWS service with tiered prices based on consumption. Which consolidated billing benefit can lower the average price when their usage is combined?",
      options: {
        A: ["Combine AWS-billed and AWS India-billed accounts on the same invoice.", "Consolidation applies to compatible billing accounts. The benefit described depends on combining eligible members' usage."],
        B: ["Deploy applications globally in minutes.", "This benefit comes from quickly provisioning resources in different AWS Regions."],
        C: ["Volume pricing discounts.", "Usage across accounts can be combined to determine the pricing tiers for eligible services."],
        D: ["Let a member account pay the management account's charges.", "The management account is responsible for paying the organization's bill."],
      },
      note: "Two accounts may jointly reach a pricing tier that neither would reach alone. Discount allocation follows the service's billing rules.",
    },
    highlights: { "pt-BR": ["preços por faixa de consumo"], en: ["tiered prices based on consumption"] },
  },
  34: {
    en: {
      prompt: "A company is choosing an AWS Region for applications used by customers in several countries. Which two factors directly address geographic data requirements and response-time requirements?",
      options: {
        A: ["Meet local data residency and sovereignty requirements.", "The Region's location helps meet requirements for where data and its copies can be stored or processed."],
        B: ["Choose a Region that provides suitable latency for users.", "User locations and the quality of network paths influence observed response times."],
        C: ["Seek volume discounts in the chosen Region.", "Volume discounts are a financial factor governed by service rules. The requirements in this question are data location and latency."],
        D: ["Prioritize proximity to the on-premises data center for in-person visits.", "For performance, proximity matters where it reduces communication delay, such as network distance to users."],
        E: ["Use AWS Security Hub to centralize security findings.", "Centralized findings improve security visibility. The geographic decision depends on data and network requirements."],
      },
      note: "Map the locations where data may reside and measure latency from the markets you serve. The team can then compare eligible Regions using those findings.",
    },
    highlights: { "pt-BR": ["exigências geográficas dos dados e aos requisitos de tempo de resposta"], en: ["geographic data requirements and response-time requirements"] },
  },
  35: {
    en: {
      prompt: "A team wants to find resources shared with entities outside its zone of trust and also generate an IAM policy from calls recorded in AWS CloudTrail. Which service offers both capabilities?",
      options: {
        A: ["AWS Systems Manager Parameter Store", "Parameter Store stores configuration and values that applications can retrieve."],
        B: ["AWS License Manager", "License Manager tracks software licenses and helps enforce their usage rules."],
        C: ["AWS Config", "AWS Config retains configuration history and evaluates compliance with configured rules. Generating access policies from logs is an IAM Access Analyzer capability."],
        D: ["IAM Access Analyzer", "IAM Access Analyzer detects external sharing on supported resources and can generate policies from CloudTrail activity."],
      },
      note: "The external access analyzer evaluates permissions on supported resources. Policy generation analyzes recorded activity to help narrow permissions to what is needed.",
    },
    highlights: { "pt-BR": ["fora de sua zona de confiança", "gerar uma política do IAM a partir de chamadas observadas no AWS CloudTrail"], en: ["outside its zone of trust", "generate an IAM policy from calls recorded in AWS CloudTrail"] },
  },
  36: {
    en: {
      prompt: "A company will install a database on AWS. Its administrators must have access to the guest operating system and control when updates and patches are applied. Which option gives them that control?",
      options: {
        A: ["Amazon EC2", "EC2 instances let the team install its chosen database and administer the guest operating system and its patches."],
        B: ["Amazon DynamoDB", "With DynamoDB, the customer manages tables and data access, and AWS operates the underlying system."],
        C: ["Amazon Aurora", "Aurora provides a managed relational database with service-managed maintenance and customer configuration options."],
        D: ["Amazon DocumentDB", "DocumentDB provides a managed document database. AWS operates the underlying system."],
      },
      note: "On EC2, the customer maintains the guest OS and the database software it installs. AWS still operates the physical host and virtualization layer.",
    },
    highlights: { "pt-BR": ["acesso ao sistema operacional convidado"], en: ["access to the guest operating system"] },
  },
  37: {
    en: {
      prompt: "The team wants to purchase an EC2 Reserved Instance and expects its beta workload to change instance family, operating system platform, and tenancy after three months. Which option lets it exchange the reservation during the term to match the new configuration?",
      options: {
        A: ["Zonal RI", "Zonal describes a reservation scoped to one Availability Zone with a capacity benefit in that zone. Exchange flexibility comes from the Convertible class."],
        B: ["Scheduled RI", "Scheduled reservations describe capacity at recurring times. The requirement here is to exchange reservation attributes during the term."],
        C: ["Convertible RI", "A Convertible RI can be exchanged for another Convertible RI with attributes that match the new family, platform, or tenancy."],
        D: ["Standard RI", "A Standard RI allows modifications under specific conditions. Switching to another family requires the flexibility of a Convertible RI."],
      },
      note: "An exchange of a Convertible Reserved Instance is subject to EC2 conditions. The team should check whether the new configuration and exchange value qualify.",
    },
    highlights: { "pt-BR": ["família de instâncias, plataforma de sistema operacional e locação"], en: ["instance family, operating system platform, and tenancy"] },
  },
  38: {
    en: {
      prompt: "An e-commerce company is planning to migrate its data center to AWS. It wants to preserve the confidentiality, integrity, and availability of its data during the transition. Which AWS CAF perspective directly addresses this priority?",
      options: {
        A: ["Governance perspective", "Governance helps coordinate cloud initiatives, manage overall risk, and track transformation benefits."],
        B: ["Operations perspective", "Operations helps sustain cloud services at agreed levels and develops capabilities for operating workloads."],
        C: ["Platform perspective", "The Platform perspective guides cloud platform design, provisioning, and workload modernization."],
        D: ["Security perspective", "The Security perspective covers controls and capabilities for preserving confidentiality, integrity, and availability during transformation."],
      },
      note: "The Security perspective brings together capabilities such as identity management, data protection, threat detection, and incident response.",
    },
    highlights: { "pt-BR": ["confidencialidade, a integridade e a disponibilidade dos dados"], en: ["confidentiality, integrity, and availability of its data"] },
  },
  39: {
    en: {
      prompt: "A developer wants to call AWS APIs from a terminal and from application code. Which two options provide those programmatic interfaces?",
      options: {
        A: ["AWS Artifact", "Artifact gives access to AWS compliance reports and agreements."],
        B: ["AWS Command Line Interface (AWS CLI)", "The CLI performs service operations through terminal commands or scripts."],
        C: ["AWS Organizations", "Organizations manages organizational accounts and policies. It is an example of a service accessed through programmatic interfaces."],
        D: ["Elastic network interface (ENI)", "An ENI represents a virtual network interface for communication in a VPC."],
        E: ["AWS SDKs", "SDKs provide language-specific libraries for applications to call AWS APIs."],
      },
      note: "The CLI offers commands for scripts and interactive use. An SDK provides libraries and clients in the team's chosen programming language.",
    },
    highlights: { "pt-BR": ["de um terminal quanto do código de uma aplicação"], en: ["from a terminal and from application code"] },
  },
  40: {
    en: {
      prompt: "A web application uses Amazon CloudFront edge locations to serve users around the world. Which two benefits come from delivering content this way?",
      options: {
        A: ["Improve response times by delivering content closer to users.", "CloudFront routes requests to edge locations that can serve users with low latency."],
        B: ["Run compute on edge devices that generate their own data.", "AWS IoT Greengrass lets you run components and process data close to local devices."],
        C: ["Provide a physical location ready to transfer data from devices brought by the customer.", "AWS Data Transfer Terminal offers facilities where customers can bring devices and perform high-speed data transfers."],
        D: ["Offer object storage as the durable repository for static content.", "An S3 bucket can serve as the durable origin. The edge serves copies of objects while they are valid in cache."],
        E: ["Reduce load on origin servers by serving requests from cache.", "When the requested content is already cached, the request can be served without contacting the origin."],
      },
      note: "On a cache hit, the edge location already has the requested object. When it needs to fetch the object, CloudFront can consult a regional cache or the origin.",
    },
    highlights: { "pt-BR": ["pontos de presença de borda do Amazon CloudFront"], en: ["Amazon CloudFront edge locations"] },
  },
  41: {
    en: {
      prompt: "A batch workload can tolerate interruptions and resume later. Which Amazon EC2 option uses spare capacity and can offer a discount of up to 90% compared with On-Demand pricing?",
      options: {
        A: ["Convertible Reserved Instance", "A Convertible RI offers a discount for a term commitment and allows configuration exchanges under specific conditions."],
        B: ["Dedicated Host", "A Dedicated Host is a physical server allocated for exclusive use. Billing is tied to the host and the applicable purchase option."],
        C: ["Standard Reserved Instance", "A Standard RI provides a term-based discount for eligible usage. Its discount depends on the reservation, configuration, and applicable terms."],
        D: ["Spot Instance", "Spot Instances use spare EC2 capacity at a discount of up to 90% compared with On-Demand pricing."],
      },
      note: "EC2 can reclaim Spot capacity. This model suits workloads that checkpoint progress, partition work, or rerun interrupted tasks.",
    },
    highlights: { "pt-BR": ["capacidade disponível excedente"], en: ["spare capacity"] },
  },
  42: {
    en: {
      prompt: "A team needs to collect utilization metrics and application logs in one place and trigger operational alarms. Which description matches the role of Amazon CloudWatch?",
      options: {
        A: ["Collect metrics and logs for monitoring.", "CloudWatch gathers metrics and logs and provides features such as dashboards and alarms."],
        B: ["Record account API calls for auditing.", "CloudTrail records account activity and supported calls. Those events can be sent to CloudWatch Logs for analysis."],
        C: ["Assess workload vulnerabilities.", "Amazon Inspector looks for vulnerabilities and exposure in supported resources."],
        D: ["Evaluate resource compliance with configuration rules.", "AWS Config rules evaluate resource configurations within the monitored scope."],
      },
      note: "The team can observe service or application metrics, search logs, and configure alarms to trigger operational responses.",
    },
    highlights: { "pt-BR": ["métricas de utilização e logs da aplicação"], en: ["utilization metrics and application logs"] },
  },
  43: {
    en: {
      prompt: "A team wants to filter traffic at two levels in its Amazon VPC, on resource network interfaces and at subnet boundaries. Which two controls can it configure in the VPC console for this purpose?",
      options: {
        A: ["AWS Lambda", "Lambda runs functions in response to events. A function connected to the VPC can use the controls configured for its network."],
        B: ["Amazon Route 53", "Route 53 provides DNS, resolving names and applying DNS routing policies."],
        C: ["Security groups", "Security groups control the allowed traffic on network interfaces for the resources they apply to."],
        D: ["Amazon CloudFront", "CloudFront delivers content to users through edge locations. VPC-level network filtering takes place at interfaces or subnets."],
        E: ["Network ACLs", "Network ACL rules filter traffic entering and leaving their associated subnets."],
      },
      note: "Security groups track connection state and use allow rules. Network ACLs evaluate allow and deny rules separately in each direction.",
    },
    highlights: { "pt-BR": ["nas interfaces de rede dos recursos e no limite das sub-redes"], en: ["on resource network interfaces and at subnet boundaries"] },
  },
  44: {
    en: {
      prompt: "A photo-sharing site needs to store high-resolution images and reduce load times across several countries. Which two services provide a managed object origin with cached delivery close to users?",
      options: {
        A: ["Amazon Elastic File System", "EFS offers shared storage through a file system. In the proposed architecture, the managed origin is an object bucket."],
        B: ["Amazon S3 Glacier Flexible Retrieval", "Objects in this archive class require restoration before reading. Images served to the audience need to be available for immediate access."],
        C: ["Amazon S3", "Amazon S3 stores the images as objects and can serve as the CloudFront distribution's origin."],
        D: ["AWS Storage Gateway", "Storage Gateway connects on-premises applications to AWS storage. The scenario calls for an origin for global delivery."],
        E: ["Amazon CloudFront", "CloudFront serves copies from edge locations close to users and fetches objects from the origin when it needs to cache them."],
      },
      note: "An S3 bucket can be the distribution's origin. Origin access control lets CloudFront read the objects from a private bucket.",
    },
    highlights: { "pt-BR": ["origem gerenciada de objetos com entrega por cache"], en: ["managed object origin with cached delivery"] },
  },
  45: {
    en: {
      prompt: "A company is evaluating a move of its web applications from its own virtualized data center to AWS. Given lower upfront purchases and the provider's economies of scale, which combination represents a potential financial benefit?",
      options: {
        A: ["Higher variable costs and lower upfront costs.", "This combination recognizes lower upfront investment. Economies of scale also offer the opportunity for lower variable costs."],
        B: ["Lower variable costs and higher upfront costs.", "This combination recognizes the opportunity for lower variable costs. On-demand provisioning can also avoid upfront purchases of capacity."],
        C: ["Higher variable costs and higher upfront costs.", "Upfront infrastructure purchasing and per-unit cost are two areas where the company is looking for savings."],
        D: ["Lower variable costs and lower upfront costs.", "AWS lets customers consume capacity as they use it and benefit from economies of scale. Together, these factors can lower upfront investment and variable costs."],
      },
      note: "Actual savings depend on usage patterns, chosen services, and how the company sizes its workloads. The benefit here is the opportunity to reduce both categories of cost.",
    },
    highlights: { "pt-BR": ["benefício financeiro possível"], en: ["potential financial benefit"] },
  },
  46: {
    en: {
      prompt: "A company with a hybrid architecture wants to automate installation of a web application on managed servers in its own data center. Which two services can run the deployment or its installation commands on those servers?",
      options: {
        A: ["AWS CloudFormation", "CloudFormation provisions resources declared in stacks. The scenario calls for deployment or command execution directly on the managed server."],
        B: ["AWS Elastic Beanstalk", "Elastic Beanstalk creates and manages an application environment using AWS infrastructure."],
        C: ["AWS Batch", "Batch schedules batch jobs in compute environments such as EC2 instances or Fargate."],
        D: ["AWS CodeDeploy", "CodeDeploy automates application revision deployments to registered on-premises instances with its agent installed."],
        E: ["AWS Systems Manager", "Run Command can run deployment commands or scripts on on-premises servers registered as managed nodes."],
      },
      note: "CodeDeploy uses its agent to apply application revisions. Systems Manager can run the installation script on on-premises nodes registered as managed nodes. The CLF-C02 guide lists o AWS CodeDeploy outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["servidores gerenciados do próprio data center"], en: ["managed servers in its own data center"] },
  },
  47: {
    en: {
      prompt: "For an audit, a team needs SOC and PCI reports and ISO certificates about AWS's own controls. Which service provides access to these documents?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor reviews the customer's environment and provides AWS best-practice recommendations."],
        B: ["AWS Security Token Service (AWS STS)", "STS issues temporary credentials for access to AWS resources."],
        C: ["AWS Artifact", "AWS Artifact provides on-demand access to compliance reports and certifications for AWS controls."],
        D: ["AWS Certificate Manager (ACM)", "ACM provisions and manages TLS certificates to secure connections. Audit certificates are compliance documents obtained from Artifact."],
      },
      note: "AWS Artifact offers selected reports and agreements. The organization can use the published documentation as evidence about AWS's portion of the shared responsibility.",
    },
    highlights: { "pt-BR": ["relatórios SOC e PCI e dos certificados ISO"], en: ["SOC and PCI reports and ISO certificates"] },
  },
  48: {
    en: {
      prompt: "A team on AWS Basic Support needs resources to plan, deploy, and test its environment while considering a paid support plan later. Which resource is already available to it free of charge?",
      options: {
        A: ["AWS Support API for programmatic case management.", "The case management API is available with eligible paid support plans."],
        B: ["In-person classes with an accredited AWS instructor.", "In-person instructor-led classes are part of the training offering, with enrollment separate from Basic Support."],
        C: ["AWS online documentation, whitepapers, blogs, and forums.", "These public AWS resources and channels are available without purchasing a paid support plan."],
        D: ["Consultation with a Technical Account Manager (TAM).", "Access to a designated TAM is a feature of plans such as AWS Enterprise Support."],
      },
      note: "Public resources can be used to learn about services and practices. The team can use the plan comparison to evaluate technical guidance or case automation.",
    },
    highlights: { "pt-BR": ["usar gratuitamente"], en: ["available to it free of charge"] },
  },
  49: {
    en: {
      prompt: "A company stores photos and videos in an Amazon S3 bucket. It wants to attach a rule to the bucket itself that grants selected IAM principals access to specified objects. Which control should it use?",
      options: {
        A: ["Security group", "Security groups control connections for network interfaces. S3 evaluates object authorization."],
        B: ["Web application firewall", "AWS WAF inspects HTTP requests on supported resources. The policy identifying principals with read access belongs to S3."],
        C: ["Network ACL", "A network ACL filters traffic entering or leaving VPC subnets."],
        D: ["Bucket policy", "The resource-based policy is attached to the bucket and specifies the principals, actions, and S3 resources covered by the permission."],
      },
      note: "Define the specific principals, actions, and resources in the policy, and keep public access blocked when granting access to named identities.",
    },
    highlights: { "pt-BR": ["anexar uma regra ao próprio bucket"], en: ["attach a rule to the bucket itself"] },
  },
  50: {
    en: {
      prompt: "A team sets targets for Reserved Instance coverage and utilization. It needs an automatic notification when either metric falls below a configured threshold. Which service offers this type of notification?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor offers optimization checks and recommendations. The team needs to monitor its own reservation targets through a budget."],
        B: ["Amazon CloudWatch billing alarm", "A billing alarm uses an estimated charges metric. The scenario calls for thresholds on reservation metrics."],
        C: ["AWS Budgets", "AWS Budgets supports reservation utilization and coverage budget types, with alerts when values fall below the specified target."],
        D: ["AWS Cost Explorer", "Cost Explorer lets you examine coverage and utilization in reports. AWS Budgets provides the configured threshold notification."],
      },
      note: "Utilization measures how much of the reserved capacity was used. Coverage measures how much eligible usage received the reservation benefit.",
    },
    highlights: { "pt-BR": ["alerta automático quando uma dessas métricas ficar abaixo do limite"], en: ["automatic notification when either metric falls below a configured threshold"] },
  },
  51: {
    en: {
      prompt: "In the AWS Shared Responsibility Model, which item describes a control that AWS and the customer each apply within their own organization?",
      options: {
        A: ["Server-side data encryption.", "Server-side encryption is a data protection mechanism. AWS provides capabilities, and the customer evaluates the applicable settings and keys for the service it uses."],
        B: ["Awareness and training.", "This is an example of a shared control. AWS trains its employees, and each customer trains the personnel in its own organization."],
        C: ["Physical and environmental controls of AWS data centers.", "The customer inherits these physical infrastructure controls from AWS."],
        D: ["Client-side data encryption.", "The customer or application encrypts the data before sending it to the service and manages keys according to its configuration."],
      },
      note: "The same type of control can exist on both sides. AWS is responsible for implementing it in its context, and the customer is responsible for implementing it in theirs.",
    },
    highlights: { "pt-BR": ["AWS e cliente aplicam separadamente"], en: ["AWS and the customer each apply"] },
  },
  52: {
    en: {
      prompt: "A team maintains many IAM users in one account. All users with the same job need common permissions that should be updated in one place. Which solution best meets this requirement?",
      options: {
        A: ["Delegate the permissions using a cross-account role.", "A cross-account role delegates access to a principal in another account. These users are in the same account and need common grants."],
        B: ["Attach policies to an IAM group and add the relevant users to the group.", "Policies attached to the group grant permissions to its members. Membership centralizes administration of shared access."],
        C: ["Attach a policy to an IAM role and associate that role directly with each user.", "Role permissions apply in an assumed session, according to permissions and trust. For common permissions directly on users, use group membership."],
        D: ["Attach the same policy separately to each user.", "A managed policy can be edited centrally, but attaching or detaching it for each user takes more work than organizing the grants in a group."],
      },
      note: "When a user joins a team, they can be added to the appropriate group. When their responsibilities change, their group memberships can be updated.",
    },
    highlights: { "pt-BR": ["permissões comuns"], en: ["common permissions"] },
  },
  53: {
    en: {
      prompt: "A company shares one AWS account across several projects and wants to categorize the costs of its individual resources by cost center in reports. Which option provides that classification?",
      options: {
        A: ["AWS Billing Conductor", "Billing Conductor calculates pro forma charges using billing groups and pricing rules. The cost-center detail requires labeling resources with tags."],
        B: ["Cost allocation tags", "Once activated, the tags organize labeled resource costs in reports, for example by cost center."],
        C: ["AWS Budgets", "AWS Budgets monitors values against targets. A budget can use existing tags as a filter."],
        D: ["Consolidated billing", "Consolidated billing combines charges across accounts. The cost centers in this scenario need to identify resources within the same account."],
      },
      note: "Define a key such as CostCenter, apply the values to resources, and activate the tag key for cost allocation in billing.",
    },
    highlights: { "pt-BR": ["por centro de custo em relatórios"], en: ["by cost center in reports"] },
  },
  54: {
    en: {
      prompt: "A team is evaluating Amazon S3 for storing data at scale. Which two characteristics describe this service?",
      options: {
        A: ["Hybrid storage integration through an on-premises gateway.", "AWS Storage Gateway provides on-premises interfaces to storage on AWS."],
        B: ["Storage capacity that can grow to very large volumes without provisioning disks.", "The service scales with the volume of objects stored. The team uses buckets and pays according to the chosen storage class model."],
        C: ["High-throughput file system that applications can mount.", "Amazon EFS provides a managed, shared file system."],
        D: ["Object storage designed for high durability.", "S3 protects objects against loss. S3 Standard is designed for 99.999999999% annual durability."],
        E: ["High-performance block storage for instances.", "Amazon EBS offers block volumes for use with EC2 instances."],
      },
      note: "S3 organizes data as objects in buckets. Each storage class defines characteristics such as availability, access frequency, and price.",
    },
    highlights: { "pt-BR": ["características descrevem esse serviço"], en: ["characteristics describe this service"] },
  },
  55: {
    en: {
      prompt: "A company wants to host its domain's public DNS records on AWS and configure DNS failover to a healthy endpoint. Which service meets the requirements?",
      options: {
        A: ["AWS Directory Service", "Directory Service provides directory integrations and managed options such as Active Directory."],
        B: ["Amazon Rekognition", "Rekognition analyzes image and video content."],
        C: ["Amazon Route 53", "Route 53 hosts public DNS records and can direct name resolution to a healthy target using a failover policy."],
        D: ["Amazon Lightsail", "Lightsail offers simplified infrastructure and basic DNS functions. The requirement includes a Route 53 DNS failover policy."],
      },
      note: "A public hosted zone contains the domain's records. Route 53 can also apply routing policies and health checks, depending on its configuration.",
    },
    highlights: { "pt-BR": ["failover de DNS para um endpoint saudável"], en: ["DNS failover to a healthy endpoint"] },
  },
  56: {
    en: {
      prompt: "An application updates data frequently. It needs a low-latency block storage volume for its instances and a managed relational database for transactional data. Which two services meet those requirements?",
      options: {
        A: ["Amazon WorkSpaces Applications", "WorkSpaces Applications streams desktop applications to users."],
        B: ["Amazon EBS", "EBS provides block volumes for EC2 instances with performance options for different workloads."],
        C: ["AWS DataSync", "DataSync transfers data between supported storage systems and services."],
        D: ["Amazon S3", "S3 offers object storage. Here the application requires a block volume and a database for relational transactions."],
        E: ["Amazon RDS", "RDS hosts managed relational databases for transactional reads and writes."],
      },
      note: "The volume serves instance reads and writes at the block level. The managed relational database provides transactional operations for the other dataset.",
    },
    highlights: { "pt-BR": ["um volume de armazenamento em blocos com baixa latência", "um banco relacional gerenciado"], en: ["a low-latency block storage volume", "a managed relational database"] },
  },
  57: {
    en: {
      prompt: "A company needs to open and read support cases through the AWS Support API. Among the listed commercial plans, which lowest-cost option includes this access?",
      options: {
        A: ["AWS Unified Operations", "This plan offers API access and additional operational support, with a minimum charge above Business Support+."],
        B: ["AWS Enterprise Support", "Enterprise offers the API and guidance from a designated TAM. Its minimum charge is higher than Business Support+."],
        C: ["AWS Basic Support", "Basic includes account and billing help and self-service resources. The case management API is a feature of eligible paid plans."],
        D: ["AWS Business Support+", "Among the options, Business Support+ includes the case management API and has the lowest published minimum charge."],
      },
      note: "Compare programmatic support access and the minimum charges of the listed plans. The support tier also determines response times and guidance features.",
    },
    highlights: { "pt-BR": ["menor custo que inclui esse acesso"], en: ["lowest-cost option includes this access"] },
  },
  58: {
    en: {
      prompt: "A company wants to run software on Amazon EC2 using existing licenses tied to physical sockets. It needs visibility into the server's sockets and control over where instances are placed. Which option meets those requirements?",
      options: {
        A: ["On-Demand Instance", "On-Demand describes usage-based capacity pricing. Socket visibility depends on the host tenancy option."],
        B: ["Dedicated Host", "A Dedicated Host provides a dedicated physical server, with visibility into sockets and cores and control over instance placement."],
        C: ["Reserved Instance", "A Reserved Instance provides a discount for eligible usage and can reserve capacity depending on scope. These benefits address cost and availability."],
        D: ["Dedicated Instance", "Dedicated Instances run on hardware dedicated to the customer. Server and socket visibility and placement control are Dedicated Host features."],
      },
      note: "License reuse depends on the vendor's terms. A Dedicated Host provides the physical server information needed to apply eligible licenses.",
    },
    highlights: { "pt-BR": ["ver os soquetes do servidor e controlar onde as instâncias são posicionadas"], en: ["visibility into the server's sockets and control over where instances are placed"] },
  },
  59: {
    en: {
      prompt: "A team needs to quickly create a new database using the Microsoft SQL Server engine on AWS for a project with a tight deadline. Which two services can host that engine?",
      options: {
        A: ["Amazon Relational Database Service (Amazon RDS)", "RDS offers Microsoft SQL Server as a managed engine in supported versions and editions."],
        B: ["Amazon Aurora", "Aurora provides MySQL or PostgreSQL compatibility. The project requires the Microsoft SQL Server engine."],
        C: ["Amazon Redshift", "Redshift runs analytical SQL queries on its own data warehouse engine."],
        D: ["Amazon EC2", "You can install SQL Server on an EC2 instance or use a compatible image that already includes SQL Server."],
        E: ["Amazon Aurora Backtrack", "Backtrack is a feature that returns a supported Aurora MySQL cluster to an earlier state."],
      },
      note: "RDS offers the SQL Server engine with managed administration. On EC2, the team can use a compatible AMI and is responsible for the system and database administration.",
    },
    highlights: { "pt-BR": ["motor Microsoft SQL Server"], en: ["Microsoft SQL Server engine"] },
  },
  60: {
    en: {
      prompt: "An application needs the same load balancer to select targets by HTTP request host and path and maintain bidirectional WebSocket connections. Which option meets all requirements?",
      options: {
        A: ["Network Load Balancer", "An NLB forwards connections at the transport layer. Choosing the target by host and path requires examining HTTP application fields."],
        B: ["Both the Application Load Balancer and the Network Load Balancer.", "Of the two, the ALB supplies the required HTTP host and path listener conditions."],
        C: ["Application Load Balancer", "The ALB provides application-layer host and path rules and WebSocket support."],
        D: ["Gateway Load Balancer", "Gateway Load Balancer distributes traffic among virtual appliances. The case calls for HTTP routing among application targets."],
      },
      note: "On an ALB, listener rule conditions evaluate HTTP fields. The listener can also accept a connection upgrade to WebSocket.",
    },
    highlights: { "pt-BR": ["pelo host e pelo caminho de uma requisição HTTP", "conexões bidirecionais via WebSocket"], en: ["by HTTP request host and path", "bidirectional WebSocket connections"] },
  },
  61: {
    en: {
      prompt: "An audit team wants to identify who took actions in an AWS account through the console, SDK, or command line. It also wants to use those events as evidence in AWS Audit Manager. Which service provides the required history?",
      options: {
        A: ["Amazon CloudWatch", "CloudWatch collects operational data such as logs and metrics. It can receive trail logs for analysis, which are produced by CloudTrail."],
        B: ["AWS CloudTrail", "CloudTrail records account activity. Events include the actor and action and can serve as automated evidence in Audit Manager."],
        C: ["AWS Config", "AWS Config tracks resource configurations and their changes. CloudTrail records API calls with the identity that performed them."],
        D: ["AWS Infrastructure Event Management", "Infrastructure event assistance, now offered through programs such as AWS Countdown, helps prepare for launches, migrations, and expected traffic spikes."],
      },
      note: "Event history shows recent management events. For planned retention, the team can configure a trail, whose settings can also be evaluated by Security Hub CSPM controls.",
    },
    highlights: { "pt-BR": ["quem executou ações em uma conta AWS", "usar esses eventos como evidência"], en: ["who took actions in an AWS account", "use those events as evidence"] },
  },
  62: {
    en: {
      prompt: "A company expects to run the same EC2 configuration continuously for more than three years. It can pay upfront and wants the lowest effective cost for the first three years among the options listed. Which should it choose?",
      options: {
        A: ["Three-year Standard Reserved Instance with All Upfront payment.", "A three-year All Upfront Standard RI combines the largest discount conditions among the options for the stable configuration."],
        B: ["One-year No Upfront Standard Reserved Instance, renewed annually.", "A shorter term and no upfront payment favor cash flow flexibility. The effective discount tends to be smaller."],
        C: ["Three-year No Upfront Convertible Reserved Instance.", "A Convertible RI offers exchange flexibility. That flexibility and the No Upfront payment option reduce the expected discount in this stable scenario."],
        D: ["One-year All Upfront Convertible Reserved Instance.", "Upfront payment improves the discount for this class, but the shorter term and Convertible class provide less savings in this scenario."],
      },
      note: "A longer term and full upfront payment generally offer the largest discount when the workload is stable and the reservation applies throughout the term.",
    },
    highlights: { "pt-BR": ["mesma configuração EC2 continuamente", "pode pagar antecipadamente"], en: ["same EC2 configuration continuously", "can pay upfront"] },
  },
  63: {
    en: {
      prompt: "An EC2 application needs to adjust its instance count automatically as traffic changes. The team also wants new On-Demand Instances to be able to use matching Capacity Reservations. Which service meets both requirements?",
      options: {
        A: ["AWS CloudTrail", "CloudTrail records account events, including actions taken by people and services."],
        B: ["Amazon Lightsail", "Lightsail offers simplified instances and infrastructure in its plans. The scenario uses EC2 instance groups and Capacity Reservations."],
        C: ["Amazon Macie", "Macie provides sensitive data discovery for objects stored in Amazon S3."],
        D: ["Amazon EC2 Auto Scaling", "EC2 Auto Scaling launches and terminates instances according to scaling policies and can use eligible Capacity Reservations for On-Demand launches."],
      },
      note: "Scaling policies adjust the desired capacity. The group can use Capacity Reservations when its launch settings and the reserved attributes match.",
    },
    highlights: { "pt-BR": ["ajustar automaticamente o número de instâncias", "reservas de capacidade compatíveis"], en: ["adjust its instance count automatically", "matching Capacity Reservations"] },
  },
  64: {
    en: {
      prompt: "An order-processing application needs a MySQL-compatible relational database for online transaction processing (OLTP). The team wants to scale the database as the application grows. Which service fits this profile?",
      options: {
        A: ["Amazon Timestream", "Timestream focuses on storing and analyzing time-series data."],
        B: ["Amazon Aurora", "Aurora provides a managed MySQL-compatible relational engine suitable for scalable transactional workloads."],
        C: ["Amazon Redshift", "Redshift is designed for data analysis and aggregation in a data warehouse."],
        D: ["Amazon DynamoDB", "DynamoDB offers a nonrelational key-value and document model for applications at scale."],
      },
      note: "Aurora offers MySQL-compatible and PostgreSQL-compatible editions, with options to grow storage and read capacity depending on the deployment.",
    },
    highlights: { "pt-BR": ["banco relacional compatível com MySQL"], en: ["MySQL-compatible relational database"] },
  },
  65: {
    en: {
      prompt: "A team needs to document the hierarchy of AWS global infrastructure components. Which statement correctly describes the relationship among Regions, Availability Zones, and edge locations?",
      options: {
        A: ["An edge location contains multiple AWS Regions.", "Edge locations are part of the delivery network. Regions are geographic areas that group zones."],
        B: ["An AWS Region contains multiple Availability Zones.", "Each Region includes Availability Zones that are isolated from one another and connected by low-latency links."],
        C: ["An Availability Zone contains multiple AWS Regions.", "An Availability Zone is part of a Region and comprises one or more discrete data centers."],
        D: ["An Availability Zone contains the points of presence of the CloudFront edge network.", "A zone is defined by its data centers and isolation. Points of presence belong to CloudFront's global delivery network."],
      },
      note: "A Region groups isolated zones connected by low-latency networks. Points of presence, such as CloudFront edge locations, bring content delivery closer to users.",
    },
    highlights: { "pt-BR": ["relação entre Regiões, Zonas de Disponibilidade e pontos de presença de borda"], en: ["relationship among Regions, Availability Zones, and edge locations"] },
  },
};
