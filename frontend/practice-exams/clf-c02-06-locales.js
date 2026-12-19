export const locales = {
  1: {
    en: {
      prompt: "A company's website hosted on AWS is experiencing distributed denial of service (DDoS) attacks. Which AWS service provides dedicated protection against this type of attack?",
      note: "AWS Shield protects against DDoS. Shield Standard is included at no additional charge, and Shield Advanced provides expanded protection for supported resources.",
      options: {
        A: ["Amazon GuardDuty", "GuardDuty analyzes security signals to detect suspicious activity. For dedicated DDoS protection, use Shield."],
        B: ["AWS Resource Access Manager (AWS RAM)", "AWS RAM lets users share supported resources across accounts or within an organization."],
        C: ["AWS Shield", "AWS Shield is a managed service that helps protect AWS resources against DDoS attacks."],
        D: ["AWS Amplify", "Amplify provides tools for developing and deploying web and mobile applications."],
      },
    },
    highlights: { "pt-BR": ["negação de serviço distribuída (DDoS)"], en: ["distributed denial of service (DDoS)"] },
  },
  2: {
    en: {
      prompt: "A company wants a personalized assessment of its on-premises infrastructure before moving to the cloud, with projections of the cost of running that infrastructure on AWS. Which option meets this requirement?",
      note: "Migration Evaluator uses on-premises inventory and utilization data to compare scenarios and support the migration business case.",
      options: {
        A: ["Amazon Inspector", "Inspector finds software vulnerabilities and network exposure in supported workloads."],
        B: ["AWS Control Tower", "Control Tower sets up and governs a multi-account AWS environment. Cost estimation for on-premises workloads comes from the migration assessment."],
        C: ["Migration Evaluator", "Migration Evaluator assesses existing infrastructure, projects AWS usage and costs, and presents scenarios for planning a migration."],
        D: ["AWS Trusted Advisor", "Trusted Advisor evaluates AWS resources and recommends improvements. The scenario calls for a pre-migration assessment of the on-premises environment."],
      },
    },
    highlights: { "pt-BR": ["avaliação personalizada de sua infraestrutura local", "projeções do custo"], en: ["personalized assessment of its on-premises infrastructure", "projections of the cost"] },
  },
  3: {
    en: {
      prompt: "A company with multiple business units needs centralized governance of AWS accounts, automated account creation, service control policies (SCPs), and simplified billing. Which service meets these requirements?",
      note: "Organizations groups accounts into organizational units, provides APIs for account creation, and supports applying SCPs and consolidating billing.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor runs checks and provides recommendations about AWS resources."],
        B: ["AWS Cost Explorer", "Cost Explorer helps analyze and forecast costs and usage. Account creation and SCP enforcement are Organizations features."],
        C: ["AWS Organizations", "AWS Organizations lets you automate account creation and use consolidated billing. SCPs set the maximum permissions available to IAM users and roles in member accounts."],
        D: ["AWS Budgets", "AWS Budgets defines cost and usage thresholds and can send alerts. It complements the organization's account governance."],
      },
    },
    highlights: { "pt-BR": ["automatizar a criação de contas", "políticas de controle de serviço (SCPs)", "simplificar a cobrança"], en: ["automated account creation", "service control policies (SCPs)", "simplified billing"] },
  },
  4: {
    en: {
      prompt: "A company wants to check whether AWS service events affect its resources and view public AWS service status by Region. Which options provide these two views?",
      note: "Both views are part of the AWS Health Dashboard. The signed-in view is account-specific, and the public view tracks events by service and Region.",
      options: {
        A: ["AWS Service Catalog", "Service Catalog provides a catalog of approved IT products with provisioning rules."],
        B: ["AWS Trusted Advisor", "Trusted Advisor provides checks and recommendations, while the requested health event views are in the AWS Health Dashboard."],
        C: ["AWS Systems Manager", "Systems Manager centralizes operations on managed resources and nodes. Use AWS Health Dashboard for AWS events and account impact."],
        D: ["AWS Health Dashboard, Your account health (formerly AWS Personal Health Dashboard)", "The signed-in view displays scheduled and operational events that can affect resources or services used by the account."],
        E: ["AWS Health Dashboard, Service health (formerly AWS Service Health Dashboard)", "The public view shows status and reported events for AWS services by Region and can be viewed without signing in."],
      },
    },
    highlights: { "pt-BR": ["eventos de serviços da AWS afetam seus recursos", "status público"], en: ["AWS service events affect its resources", "public AWS service status"] },
  },
  5: {
    en: {
      prompt: "A company needs to migrate data from an on-premises PostgreSQL database to a supported Amazon RDS for PostgreSQL instance. Which service performs the database migration?",
      note: "AWS DMS can load data from supported PostgreSQL sources into Amazon RDS. Depending on the task, it can also replicate changes during the transition.",
      options: {
        A: ["AWS Migration Hub", "Migration Hub tracks progress for migrations carried out by other tools. It stopped accepting new customers in November 2025, and the service will be retired on March 31, 2027."],
        B: ["AWS Database Migration Service (AWS DMS)", "DMS transfers data between supported sources and targets, including on-premises PostgreSQL and Amazon RDS for PostgreSQL."],
        C: ["AWS Cloud Adoption Readiness Tool (CART)", "CART assesses organizational readiness for cloud adoption. Database data transfer is carried out by a migration tool such as DMS."],
        D: ["AWS Application Migration Service (now AWS Transform MGN)", "AWS Transform MGN replicates servers for application migration. Migrating data directly into the managed RDS engine is a DMS function."],
      },
    },
    highlights: { "pt-BR": ["banco PostgreSQL local", "migração dos dados do banco"], en: ["on-premises PostgreSQL database", "performs the database migration"] },
  },
  6: {
    en: {
      prompt: "Which concept is illustrated when AWS Compute Optimizer analyzes utilization metrics and recommends a more appropriate size for a compute resource?",
      note: "Compute Optimizer compares utilization with resource capacity to recommend configurations that meet performance and cost needs.",
      options: {
        A: ["Elasticity", "Elasticity adjusts capacity as demand changes, for example through scaling policies. The scenario concerns choosing a suitable resource configuration."],
        B: ["Global reach", "Global reach lets applications and resources be deployed in geographies served by AWS infrastructure."],
        C: ["Security validation", "Security validation evaluates controls or vulnerabilities. Compute Optimizer evaluates usage and capacity metrics."],
        D: ["Rightsizing", "Rightsizing adjusts resource type or size to match the actual workload. Compute Optimizer uses metrics to recommend that adjustment."],
      },
    },
    highlights: { "pt-BR": ["métricas de utilização", "tamanho mais adequado"], en: ["utilization metrics", "more appropriate size"] },
  },
  7: {
    en: {
      prompt: "A company wants to identify sensitive data in a large collection of objects stored in Amazon S3. Which AWS service meets this requirement?",
      note: "Macie can analyze eligible S3 objects and report sensitive data using managed and custom detection criteria.",
      options: {
        A: ["Amazon Inspector", "Inspector assesses software vulnerabilities and network exposure in the workloads it scans."],
        B: ["AWS Identity and Access Management (IAM)", "IAM manages identities and permissions. Macie performs classification of S3 object contents."],
        C: ["Amazon Macie", "Macie discovers sensitive data in S3, such as financial and personally identifiable information, and generates findings for the analyzed objects."],
        D: ["Amazon CloudWatch", "CloudWatch collects metrics, logs, and alarms. Use Macie for data discovery and classification in S3."],
      },
    },
    highlights: { "pt-BR": ["dados confidenciais", "objetos armazenados no Amazon S3"], en: ["sensitive data", "objects stored in Amazon S3"] },
  },
  8: {
    en: {
      prompt: "A company will run a steady, eligible stateful workload on Amazon EC2 instances for the next three years. The purchase option must not allow interruptions to reclaim Spot capacity. Which option is the most cost-effective among these choices?",
      note: "A three-year Reserved Instance commitment can reduce cost when eligible usage is predictable. The application architecture still needs to handle infrastructure failures.",
      options: {
        A: ["Reserved Instances", "A three-year reservation applies a discount to eligible capacity used regularly. It is not subject to Spot capacity reclamation."],
        B: ["On-Demand Instances", "On-Demand avoids commitments and is useful for unpredictable usage. Here, steady usage for three years can benefit from reservation discounts."],
        C: ["Spot Instances", "AWS can interrupt Spot Instances to reclaim their capacity. The scenario rules out that purchase condition."],
        D: ["Dedicated Instances", "Dedicated Instances provide hardware isolation for an account. The scenario does not require that isolation, and tenancy alone does not provide a commitment discount."],
      },
    },
    highlights: { "pt-BR": ["uso estável", "pelos próximos três anos", "interrupção para recuperação de capacidade Spot"], en: ["steady, eligible stateful workload", "next three years", "interruptions to reclaim Spot capacity"] },
  },
  9: {
    en: {
      prompt: "Under the shared responsibility model, who configures encryption at rest for Amazon Elastic Block Store (Amazon EBS) volumes, for example by setting encryption by default in a Region?",
      note: "The customer selects EBS encryption settings, such as the Regional default for new volumes. EBS performs encryption using integrated AWS KMS keys.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor recommends improvements based on its checks. The customer still configures the volume."],
        B: ["The customer", "The customer determines encryption settings and the applicable key. They can enable encryption by default for new volumes in each Region."],
        C: ["AWS Key Management Service (AWS KMS)", "KMS provides and manages the keys used by EBS. The customer chooses the service encryption settings."],
        D: ["AWS Support", "AWS Support provides guidance according to the plan. The customer is responsible for the protection settings of their volumes."],
      },
    },
    highlights: { "pt-BR": ["quem configura a criptografia em repouso", "por padrão de uma Região"], en: ["who configures encryption at rest", "encryption by default in a Region"] },
  },
  10: {
    en: {
      prompt: "For which task can a company use AWS CloudTrail?",
      note: "CloudTrail records account activity events, such as AWS API calls made by identities or services.",
      options: {
        A: ["Generate an IAM credential report.", "The credential report is an IAM feature that lists the status of user credentials."],
        B: ["Log AWS API calls.", "CloudTrail records API operation details such as identity, time, and resource according to the events being logged."],
        C: ["Patch EC2 instances.", "AWS Systems Manager Patch Manager can automate patching for managed nodes."],
        D: ["Evaluate resource configuration compliance with rules.", "AWS Config evaluates resource configurations against rules. CloudTrail records activity that can help investigate configuration changes."],
      },
    },
    highlights: { "pt-BR": ["AWS CloudTrail"], en: ["AWS CloudTrail"] },
  },
  11: {
    en: {
      prompt: "When using which AWS service is a company responsible for patching the guest operating system that runs its application?",
      note: "In Amazon EC2, the customer manages the guest operating system. AWS maintains the underlying operating system for the listed managed services.",
      options: {
        A: ["Amazon Aurora", "Aurora is a managed database in Amazon RDS. AWS maintains the operating system of the database host."],
        B: ["Amazon S3", "S3 provides managed object storage without requiring customers to operate the underlying hosts."],
        C: ["Amazon EC2", "The customer manages the EC2 instance guest operating system, including installing patches and updates."],
        D: ["Amazon DynamoDB", "With DynamoDB, AWS maintains the managed service infrastructure and operating system."],
      },
    },
    highlights: { "pt-BR": ["aplicar patches", "sistema operacional convidado"], en: ["patching", "guest operating system"] },
  },
  12: {
    en: {
      prompt: "A company wants to identify supported AWS resources shared with entities outside the account or organization defined as its zone of trust. Which service or feature meets this requirement?",
      note: "An IAM Access Analyzer external access analyzer evaluates policies for access granted to entities outside the selected account or organization.",
      options: {
        A: ["AWS Control Tower", "Control Tower sets up and governs multi-account environments. IAM Access Analyzer examines policies for external access paths to resources."],
        B: ["IAM Access Analyzer", "IAM Access Analyzer generates findings for external access allowed by policies on supported resources, such as S3 buckets and IAM roles."],
        C: ["Amazon OpenSearch Service", "OpenSearch Service supports search and analytics, including queries over log data."],
        D: ["AWS Fargate", "Fargate provides managed compute capacity for running containers."],
      },
    },
    highlights: { "pt-BR": ["compartilhados com entidades externas", "zona de confiança"], en: ["shared with entities outside", "zone of trust"] },
  },
  13: {
    en: {
      prompt: "Which AWS service gives a company direct control over its guest operating system, including when and how to install patches?",
      note: "EC2 instances expose the guest operating system for the customer to administer. In more managed services, AWS maintains the underlying environment.",
      options: {
        A: ["Amazon RDS", "For standard Amazon RDS instances, the service maintains the database operating system. The customer can set maintenance preferences."],
        B: ["AWS Lambda", "Lambda executes functions in managed environments. The customer manages the application code and dependencies."],
        C: ["Amazon DynamoDB", "In DynamoDB, AWS manages infrastructure resources and the operating system of service hosts."],
        D: ["Amazon EC2", "Amazon EC2 lets customers administer the guest operating system, choose packages, and decide how to update instances."],
      },
    },
    highlights: { "pt-BR": ["controle direto", "como instalar seus patches"], en: ["direct control", "how to install patches"] },
  },
  14: {
    en: {
      prompt: "Among the listed plans, which offers dedicated concierge support for AWS account and billing matters?",
      note: "Enterprise Support includes a specialized account and billing concierge. Business Support+ provides 24-hour billing assistance.",
      options: {
        A: ["AWS Business Support+", "Business Support+ offers technical support and billing assistance. The plan comparison lists dedicated billing concierge under Enterprise Support."],
        B: ["AWS Enterprise Support", "Enterprise Support includes concierge assistance for billing and account needs, and a designated Technical Account Manager."],
        C: ["AWS Basic Support", "Basic Support includes general assistance for account, billing, and quota increase questions, plus self-service resources."],
        D: ["AWS Developer Support", "Developer Support was designed for development and testing and is transitioning to Business Support+ in commercial Regions. Specialized concierge is a feature of a different support tier."],
      },
    },
    highlights: { "pt-BR": ["concierge dedicado", "conta e faturamento"], en: ["dedicated concierge support", "account and billing"] },
  },
  15: {
    en: {
      prompt: "Which visual tool in the AWS Toolkit for Visual Studio Code lets users design serverless applications on a drag-and-drop canvas that generates and edits infrastructure templates?",
      note: "Infrastructure Composer provides visual editing of AWS SAM and CloudFormation templates in AWS Toolkit for VS Code. The integration remains available as the standalone console is discontinued. The CLF-C02 guide lists AWS Application Composer (now AWS Infrastructure Composer) outside the exam scope, so this item is supplementary practice.",
      options: {
        A: ["AWS Lambda", "Lambda runs functions without provisioning servers. Infrastructure Composer is the visual editor for defining resources and their connections."],
        B: ["AWS Batch", "AWS Batch schedules and runs batch jobs. It serves batch processing workloads."],
        C: ["AWS Infrastructure Composer (formerly AWS Application Composer)", "Infrastructure Composer uses a visual canvas to add and connect resources and edit AWS SAM and CloudFormation templates."],
        D: ["AWS App Runner", "App Runner was designed for managed deployment of web applications and APIs. The scenario calls for visual editing of infrastructure templates."],
      },
    },
    highlights: { "pt-BR": ["tela de arrastar e soltar", "modelos de infraestrutura"], en: ["drag-and-drop canvas", "infrastructure templates"] },
  },
  16: {
    en: {
      prompt: "A company wants to buy a software-as-a-service (SaaS) subscription from an external vendor through an AWS commercial channel. Which option lets it find and purchase the vendor's offer?",
      note: "AWS Marketplace lists vendor offerings, including SaaS subscriptions. Purchase terms depend on the listing and the applicable offer.",
      options: {
        A: ["AWS Partner Solutions Finder", "The directory helps find partners and solutions. AWS SaaS commercial listings can be purchased through Marketplace."],
        B: ["AWS Management Console", "The console lets users access interfaces for managing services. AWS Marketplace provides the commercial catalog and purchasing process."],
        C: ["AWS Support Center", "Support Center is used to create and manage support cases."],
        D: ["AWS Marketplace", "Marketplace lets customers browse software offers and subscribe to SaaS products from participating vendors."],
      },
    },
    highlights: { "pt-BR": ["assinatura de software como serviço (SaaS)", "contratá-la"], en: ["software-as-a-service (SaaS) subscription", "purchase the vendor's offer"] },
  },
  17: {
    en: {
      prompt: "Under the shared responsibility model, which task is AWS responsible for when a company uses Amazon EC2?",
      note: "AWS manages the devices and software that make up the EC2 infrastructure. The customer defines controls for their workload, including security groups and data protection.",
      options: {
        A: ["Patch the guest operating system.", "The customer manages patches and updates for EC2 instance guest operating systems."],
        B: ["Manage application data and its encryption settings.", "The customer classifies and protects application data and selects appropriate encryption settings."],
        C: ["Configure the physical infrastructure devices that provide Amazon EC2.", "AWS operates and configures the compute and network devices underlying the service."],
        D: ["Configure EC2 security group rules.", "The customer sets inbound and outbound traffic permissions for their resources."],
      },
    },
    highlights: { "pt-BR": ["qual tarefa cabe à AWS", "Amazon EC2"], en: ["which task is AWS responsible for", "Amazon EC2"] },
  },
  18: {
    en: {
      prompt: "A company stores petabytes of structured and semi-structured data in an Amazon S3 data lake. It needs to query those files with standard SQL to generate operations and business intelligence reports. Which service offers this capability?",
      note: "Amazon Redshift can query supported files in an S3 data lake through Redshift Spectrum using external tables and SQL.",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB is a managed NoSQL database for applications that access items through keys and indexes. It is not a general-purpose analytics query engine over S3 files."],
        B: ["Amazon Redshift", "Redshift serves analytical workloads and, with Spectrum, runs SQL on structured and semi-structured data stored in supported formats on S3."],
        C: ["Amazon RDS", "RDS provides managed relational databases for workloads that query their own databases. This scenario requires large-scale analysis over data lake files."],
        D: ["Amazon Neptune", "Neptune is a graph database service. The scenario requires general-purpose analytical queries over S3 files."],
      },
    },
    highlights: { "pt-BR": ["petabytes de dados estruturados e semiestruturados", "SQL padrão"], en: ["petabytes of structured and semi-structured data", "standard SQL"] },
  },
  19: {
    en: {
      prompt: "Under the shared responsibility model, which tasks are AWS responsibilities when a company uses Amazon DynamoDB?",
      note: "AWS operates the managed service, its systems, and API endpoints. The customer manages data and access permissions and chooses which encryption options apply to the table.",
      options: {
        A: ["Provide service endpoints, including public API endpoints, for storing and retrieving data.", "AWS provides and operates service endpoints for DynamoDB API calls. Access controls still protect table data."],
        B: ["Classify company data in DynamoDB tables.", "The customer identifies the sensitivity of their data and defines its classification."],
        C: ["Choose encryption options and key types for the company's tables.", "DynamoDB encrypts data at rest by default. The customer can select a key type for a table when they need an option other than the default."],
        D: ["Manage the underlying infrastructure and service operating system.", "AWS maintains DynamoDB infrastructure and the operating system as part of running the managed service."],
        E: ["Configure access permissions for the company's data.", "The customer creates and reviews policies that determine which identities can access tables and perform operations."],
      },
    },
    highlights: { "pt-BR": ["quais tarefas são da AWS", "Amazon DynamoDB"], en: ["which tasks are AWS responsibilities", "Amazon DynamoDB"] },
  },
  20: {
    en: {
      prompt: "A global e-commerce company needs scalable, highly available DNS resolution for its domain. Which AWS service should it use?",
      note: "Amazon Route 53 provides managed DNS and routing policies for answering user queries.",
      options: {
        A: ["Amazon EC2", "EC2 provides compute instances. Route 53 provides managed global DNS resolution."],
        B: ["Amazon Virtual Private Cloud (Amazon VPC)", "Amazon VPC provides private virtual networks for AWS resources. It does not replace authoritative public DNS for the company's domain."],
        C: ["Amazon Route 53", "Route 53 is a global managed DNS service that publishes domain records and applies routing policies."],
        D: ["Amazon RDS", "Amazon RDS manages relational databases that can store application information."],
      },
    },
    highlights: { "pt-BR": ["resolução de DNS escalável e altamente disponível"], en: ["scalable, highly available DNS resolution"] },
  },
  21: {
    en: {
      prompt: "Under the shared responsibility model, which maintenance activity is the responsibility of a company running applications on Amazon EC2?",
      note: "The customer maintains the guest operating system of EC2 instances. AWS maintains the physical networks and equipment used by its services.",
      options: {
        A: ["Maintain the physical network switches in AWS data centers.", "AWS maintains network equipment in its data centers."],
        B: ["Apply updates and security patches to the EC2 instance guest operating system.", "The customer manages the operating system installed on the instance, including updates and security patches."],
        C: ["Maintain hardware and firmware on the physical hosts.", "Hardware and firmware on the virtualization hosts belong to the infrastructure AWS maintains."],
        D: ["Maintain physical connectivity between AWS Availability Zones.", "AWS maintains the physical connectivity between Availability Zones in its infrastructure."],
      },
    },
    highlights: { "pt-BR": ["atividade de manutenção cabe à empresa", "Amazon EC2"], en: ["maintenance activity is the responsibility", "Amazon EC2"] },
  },
  22: {
    en: {
      prompt: "A company wants to improve its security posture by auditing user API calls in its accounts. For each recorded call, it needs to determine which identity performed the operation and at what time. Which service supplies these records?",
      note: "CloudTrail events record details such as identity, time, and API operation name. Investigation services can consume these events to analyze relationships or suspicious activity.",
      options: {
        A: ["Amazon Detective", "Detective correlates activity data, including CloudTrail events, to support investigations. CloudTrail records the requested API call audit trail."],
        B: ["AWS WAF", "WAF protects web resources by applying rules to HTTP and HTTPS requests. Calls to AWS APIs are audited using CloudTrail."],
        C: ["AWS CloudTrail", "CloudTrail generates event records with fields for caller identity, event time, and action name."],
        D: ["Amazon CloudWatch", "CloudWatch centralizes metrics, logs, and alarms and can receive CloudTrail events through integration. CloudTrail is the source of API call records."],
      },
    },
    highlights: { "pt-BR": ["auditando as chamadas de API", "qual identidade executou a operação e em que horário"], en: ["auditing user API calls", "which identity performed the operation and at what time"] },
  },
  23: {
    en: {
      prompt: "A company plans to migrate experimental workloads to Amazon EC2 for three to six months. It wants to pay for usage during the test without a long-term commitment or an exclusive physical server. Which purchasing option meets these requirements?",
      note: "On-Demand Instances let the company pay for capacity used during a short period without a one- or three-year commitment.",
      options: {
        A: ["On-Demand Instances", "Billing follows usage, and the company can stop or terminate the instances when the test ends."],
        B: ["Dedicated Hosts", "This option provides dedicated physical servers, which can be useful for isolation or licensing requirements. The company does not require physical exclusivity."],
        C: ["Reserved Instances", "This option offers a discount with a one- or three-year commitment. The experimental workload may end in less than a year."],
        D: ["Three-year Savings Plans", "A three-year Savings Plan requires an hourly spending commitment well beyond the test period."],
      },
    },
    highlights: { "pt-BR": ["três a seis meses", "sem compromisso de longo prazo"], en: ["three to six months", "without a long-term commitment"] },
  },
  24: {
    en: {
      prompt: "A company with AWS Enterprise Support will launch a new version of a popular product in two months. The team expects a traffic spike on its website hosted on Amazon EC2 and wants AWS help evaluating readiness and ability to scale. Which option meets these requirements?",
      note: "AWS Countdown succeeded Infrastructure Event Management (IEM), provides TAM-led guidance for critical events, and is included in Enterprise Support. Countdown Premium adds specialized support as a paid add-on on that plan.",
      options: {
        A: ["Request event monitoring through AWS Marketplace.", "Marketplace provides software and service offerings. The AWS Countdown engagement provides guidance included in Enterprise Support."],
        B: ["Use AWS Countdown, formerly AWS Infrastructure Event Management (IEM).", "Countdown supports readiness assessment, risk management, and capacity planning for events such as launches and traffic spikes. Countdown Premium is an optional paid add-on on Enterprise Support."],
        C: ["Replace the application's EC2 instances with AWS Lambda functions.", "Lambda runs code without managing servers. Migrating the application would not provide the requested readiness assessment for the EC2 environment."],
        D: ["Generate cost coverage reports.", "Coverage reports help assess usage tied to price commitments. Event planning calls for assessing readiness and scalability."],
      },
    },
    highlights: { "pt-BR": ["pico de tráfego", "avaliar, com a AWS, a prontidão e a capacidade de escalar"], en: ["traffic spike", "evaluating readiness and ability to scale"] },
  },
  25: {
    en: {
      prompt: "A company runs AWS workloads for multiple business units. It wants to separate workloads by unit and track each unit's costs with minimal operational effort. Which option meets these requirements?",
      note: "Separate member accounts in AWS Organizations create isolation boundaries and allow costs to be tracked by account under consolidated billing.",
      options: {
        A: ["Assign owners to resources in the billing console.", "Cost allocation data helps analyze expenses. Separate accounts provide isolation between units and distinct billing breakdowns."],
        B: ["Create separate accounts for the units in AWS Organizations.", "Organizations manages accounts together and consolidates billing while preserving cost attribution to each member account."],
        C: ["Maintain a cost table in Amazon DynamoDB.", "DynamoDB can store imported data, but the team would need to build and operate a collection process. Workload isolation also requires a separate structure."],
        D: ["Track each unit's costs in a spreadsheet.", "A spreadsheet requires manual extraction, reconciliation, and maintenance. Consolidated billing automatically records costs by account."],
      },
    },
    highlights: { "pt-BR": ["separar as cargas por unidade", "acompanhar os custos de cada uma"], en: ["separate workloads by unit", "track each unit's costs"] },
  },
  26: {
    en: {
      prompt: "A company needs to store and analyze a very large volume of timestamped events each day. Which AWS offering was designed as a time series database?",
      note: "Amazon Timestream offers time series databases. LiveAnalytics stopped accepting new customers on June 20, 2025. AWS recommends that new customers evaluate Amazon Timestream for InfluxDB.",
      options: {
        A: ["Amazon Timestream", "Timestream offers managed options for ingesting, storing, and analyzing time series data. Capacity should be evaluated for the selected option and workload."],
        B: ["Amazon Forecast", "Forecast generated predictions from historical data. Its purpose was predicting future values, while Timestream offers time series databases."],
        C: ["Amazon DocumentDB (with MongoDB compatibility)", "DocumentDB is a document database. Timestream is designed for data organized as time series."],
        D: ["Amazon Neptune", "Neptune is a graph database for querying entities and relationships. Timestream specializes in measurements over time."],
      },
    },
    highlights: { "pt-BR": ["eventos diários com carimbo de data e hora", "banco de dados para séries temporais"], en: ["timestamped events each day", "time series database"] },
  },
  27: {
    en: {
      prompt: "A team wants to reduce Amazon EC2 costs by using spare AWS capacity. Its tasks are stateless and can be retried if interrupted. Which purchasing option meets these requirements?",
      note: "Spot Instances use spare EC2 capacity at a discount. They suit workloads that tolerate interruptions and can resume or retry work.",
      options: {
        A: ["Reserved Instances", "Reserved Instances offer a discount for a one- or three-year commitment. Spare interruptible capacity is offered through Spot Instances."],
        B: ["Spot Instances", "Spot Instances provide discounted spare capacity. AWS can reclaim that capacity, and the tasks described can be retried."],
        C: ["Dedicated Instances", "Dedicated Instances run on hardware isolated from other customers. Spot Instances provide discounted spare capacity."],
        D: ["On-Demand Instances", "On-Demand offers pay-as-you-go pricing without a long-term commitment. For the interruption-tolerant workload, Spot provides discounted spare capacity."],
      },
    },
    highlights: { "pt-BR": ["capacidade ociosa da AWS", "podem ser reexecutadas"], en: ["spare AWS capacity", "can be retried if interrupted"] },
  },
  28: {
    en: {
      prompt: "A company keeps reproducible objects larger than 128 KB in Amazon S3 with a known pattern of infrequent access. The objects stay in storage for more than 30 days, must be immediately accessible when requested, and can reside in a single Availability Zone. Which class best reduces storage cost?",
      note: "S3 One Zone-IA offers immediate access to infrequently accessed data that can be recreated. It stores objects in one zone and has lower storage cost than Standard-IA, with its own billing conditions.",
      options: {
        A: ["S3 Intelligent-Tiering", "This class moves objects between tiers based on access patterns and suits unknown or changing patterns. This workload has predictable infrequent access."],
        B: ["S3 One Zone-Infrequent Access (S3 One Zone-IA)", "The class combines immediate access with single-zone storage and a lower storage rate than Standard-IA. It suits data that can be recreated if lost."],
        C: ["S3 Standard-Infrequent Access (S3 Standard-IA)", "Standard-IA stores objects across multiple Availability Zones. The ability to use one zone allows One Zone-IA with a lower storage rate."],
        D: ["S3 Standard", "Standard is intended for frequently accessed data. One Zone-IA has a lower storage rate for infrequently accessed data that can use one zone."],
      },
    },
    highlights: { "pt-BR": ["podem ser recriados", "uma única Zona de Disponibilidade"], en: ["reproducible objects", "a single Availability Zone"] },
  },
  29: {
    en: {
      prompt: "A team wants to define and manage infrastructure as code using languages such as TypeScript, Python, Java, and C# on .NET. Which AWS tool can use these languages for resource definitions and synthesize deployable templates?",
      note: "The AWS CDK provides libraries to define resources in programming languages and synthesize AWS CloudFormation templates for deployment.",
      options: {
        A: ["AWS CodeBuild", "CodeBuild runs builds and tests and can call the CDK. The CDK provides the framework for writing resource definitions."],
        B: ["AWS Command Line Interface (AWS CLI)", "The AWS CLI runs service operations through commands and scripts. The CDK provides IaC libraries for the listed programming languages."],
        C: ["AWS Cloud Development Kit (AWS CDK)", "The CDK defines resources using languages such as TypeScript, Python, Java, and C#. Synthesis creates CloudFormation templates."],
        D: ["AWS CloudFormation", "CloudFormation deploys infrastructure described in declarative templates. The CDK lets users write definitions in the listed languages and generate the templates."],
      },
    },
    highlights: { "pt-BR": ["TypeScript, Python, Java e C#", "sintetizá-las em modelos"], en: ["TypeScript, Python, Java, and C#", "synthesize deployable templates"] },
  },
  30: {
    en: {
      prompt: "A company wants to extend its physical tape backup library to the AWS Cloud while keeping its compatible backup software and workflow. Which AWS service should it use?",
      note: "Tape Gateway, a type of AWS Storage Gateway, presents a virtual tape library to the backup software. Virtual tapes can be stored and archived in AWS.",
      options: {
        A: ["AWS Storage Gateway", "Tape Gateway emulates a tape library and lets compatible backup applications write virtual tapes to AWS."],
        B: ["Amazon Elastic File System (Amazon EFS)", "EFS provides shared NFS file storage. Tape Gateway provides the virtual tape library interface."],
        C: ["Amazon Simple Storage Service (Amazon S3)", "S3 provides object storage and can back virtual tapes. Tape Gateway exposes the library interface to the backup software."],
        D: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block storage volumes for EC2 instances. It does not expose a tape library to backup software."],
      },
    },
    highlights: { "pt-BR": ["biblioteca física de fitas", "mantendo o software de backup"], en: ["physical tape backup library", "keeping its compatible backup software"] },
  },
  31: {
    en: {
      prompt: "A company uses the AWS paid account plan with AWS Free Tier benefits. What happens to usage that is no longer covered when a temporary benefit expires or the company exceeds the applicable allowance?",
      note: "On the Paid Plan, usage beyond available benefits is billed at standard pay-as-you-go rates. The Free Plan ends after six months or when credits run out, unless the customer moves to the Paid Plan.",
      options: {
        A: ["AWS Support contacts the customer to set new rates.", "Standard rates follow the applicable service pricing. Benefit expiry does not require a negotiation with AWS Support."],
        B: ["The AWS account is frozen until the customer purchases a payment plan.", "The account in the scenario is already on the Paid Plan. Usage can continue and is charged when it no longer qualifies for an applicable benefit."],
        C: ["Usage beyond or outside the benefit is charged at standard pay-as-you-go rates.", "When applicable credits or allowances are exhausted, standard rates apply to usage no longer covered."],
        D: ["All services used during and after the benefit are charged retroactively.", "Usage that met the terms of the benefit remains covered. Standard rates apply to consumption above the allowance or after the benefit expires."],
      },
    },
    highlights: { "pt-BR": ["plano pago", "ultrapassa a franquia aplicável"], en: ["paid account plan", "exceeds the applicable allowance"] },
  },
  32: {
    en: {
      prompt: "A company wants to monitor cloud service performance and delivery to ensure they continue to meet business needs. Which AWS Cloud Adoption Framework (AWS CAF) perspective covers these activities?",
      note: "The Operations perspective covers ongoing cloud service delivery, with attention to health, performance, and business needs.",
      options: {
        A: ["Governance", "The Governance perspective focuses on coordinating cloud initiatives, decisions, risks, and transformation benefits."],
        B: ["Platform", "The Platform perspective covers technical foundations, architecture, and cloud platform engineering."],
        C: ["Operations", "The Operations perspective addresses ongoing service delivery and monitoring to align workloads with performance and business needs."],
        D: ["Business", "The Business perspective aligns cloud investments with outcomes and priorities. Monitoring service delivery is an Operations capability."],
      },
    },
    highlights: { "pt-BR": ["monitorar o desempenho e a entrega", "necessidades do negócio"], en: ["monitor cloud service performance and delivery", "meet business needs"] },
  },
  33: {
    en: {
      prompt: "A company has two AWS accounts and wants one bill for both. Which service meets this requirement?",
      note: "AWS Organizations offers consolidated billing. The management account receives a bill that includes member account charges.",
      options: {
        A: ["AWS Systems Manager", "Systems Manager helps operate and maintain resources. AWS Organizations provides consolidated billing for the accounts."],
        B: ["AWS License Manager", "License Manager tracks software licenses and licensing rules. AWS Organizations provides the consolidated bill."],
        C: ["AWS Cost Explorer", "Cost Explorer analyzes account cost and usage data, including for an organization, while Organizations consolidates billing."],
        D: ["AWS Organizations", "When both accounts are in the same organization, consolidated billing combines their costs into one bill handled by the management account."],
      },
    },
    highlights: { "pt-BR": ["uma única fatura"], en: ["one bill for both"] },
  },
  34: {
    en: {
      prompt: "Which AWS Well-Architected Framework pillar addresses keeping workloads operating as intended and recovering operations quickly after failures?",
      note: "Reliability covers correct, consistent workload operation and the ability to recover from failures.",
      options: {
        A: ["Performance Efficiency", "This pillar guides efficient resource selection and use to meet performance requirements."],
        B: ["Reliability", "Reliability covers performing the intended function, handling failures, and restoring service according to recovery objectives."],
        C: ["Security", "Security addresses protecting data, systems, and assets and managing security risks."],
        D: ["Sustainability", "Sustainability addresses reducing a workload's environmental impact and using resources efficiently toward that goal."],
      },
    },
    highlights: { "pt-BR": ["funcionando como esperado", "recuperar a operação rapidamente"], en: ["operating as intended", "recovering operations quickly"] },
  },
  35: {
    en: {
      prompt: "Which AWS service provides managed capabilities for extract, transform, and load (ETL) processes?",
      note: "AWS Glue is a managed data integration service that lets users create and run ETL jobs and catalog data.",
      options: {
        A: ["AWS Snowball Edge", "Snowball Edge was designed for physical data transfer and edge computing. Glue is the service designed for data integration and managed ETL workflows."],
        B: ["Amazon Athena", "Athena runs analytical queries and can transform data with SQL. Glue is the dedicated service for building and operating managed data integration and ETL jobs."],
        C: ["AWS Glue", "Glue can extract data from supported sources, apply transformations, and load results into data targets with managed execution."],
        D: ["Amazon S3", "S3 stores objects and can serve as an ETL source or destination. Glue defines and runs the jobs."],
      },
    },
    highlights: { "pt-BR": ["extração, transformação e carregamento", "(ETL)"], en: ["extract, transform, and load", "(ETL)"] },
  },
  36: {
    en: {
      prompt: "In a historical scenario before March 2024, a company needed to migrate petabytes of data from its data center to AWS without a network link to AWS. Which service offered physical transport in a high-capacity shipping container?",
      note: "AWS Snowmobile transported large volumes of data in a physical shipping container for import into AWS. AWS retired the service in March 2024.",
      options: {
        A: ["AWS DataSync", "DataSync transfers data between storage systems over a network. The scenario required physical transport of the data."],
        B: ["AWS Snowmobile", "Snowmobile was a specialized shipping container brought to the data center to copy data locally and then transport it to AWS. The service has been retired."],
        C: ["AWS Direct Connect", "Direct Connect can transfer data without using the public internet, but it requires a dedicated link. The scenario rules out a link for transfer to AWS."],
        D: ["Amazon Connect", "Amazon Connect is a cloud contact center service. Physical transport was an AWS Snowmobile capability."],
      },
    },
    highlights: { "pt-BR": ["cenário histórico", "transporte físico em um contêiner"], en: ["historical scenario", "physical transport in a high-capacity shipping container"] },
  },
  37: {
    en: {
      prompt: "A company wants to set a threshold for total spending on its AWS Cloud services and receive an alert when spending exceeds it. Which tool meets this requirement?",
      note: "AWS Budgets supports cost budgets with notifications based on actual or forecast spending thresholds.",
      options: {
        A: ["AWS Budgets", "The company can create a cost budget and receive notifications when actual or forecast charges reach the configured threshold."],
        B: ["AWS Migration Evaluator", "Migration Evaluator estimates migration costs based on usage and sizing data. AWS Budgets monitors current spending and alerts on thresholds."],
        C: ["Amazon EventBridge", "EventBridge routes events using rules. AWS Budgets provides the budget that evaluates whether spending has exceeded the threshold."],
        D: ["Compute Savings Plans", "A Compute Savings Plan discounts eligible usage in exchange for an hourly spending commitment. AWS Budgets establishes the budget alert."],
      },
    },
    highlights: { "pt-BR": ["limite para o gasto total", "receber um alerta"], en: ["threshold for total spending", "receive an alert"] },
  },
  38: {
    en: {
      prompt: "A company needs to run a simulation on Amazon EC2 continuously for three years using a predictable instance type, with no tolerance for capacity reclamation interruptions. Of the options listed, which reduces the cost over this period?",
      note: "A three-year Reserved Instance commitment can reduce EC2 charges for predictable usage compared with On-Demand. Application availability also depends on the chosen architecture.",
      options: {
        A: ["On-Demand Instances", "On-Demand charges for usage without requiring a commitment. Reserved Instances can offer a discount for predictable three-year usage."],
        B: ["Reserved Instances", "The three-year commitment reduces charges for matching instances. The discount applies to billing and does not make the instance Spot capacity."],
        C: ["Dedicated Hosts", "Dedicated Hosts provide exclusive hardware and can meet licensing requirements. The simulation requires continuity and cost savings without an exclusive hardware requirement."],
        D: ["Spot Instances", "Spot discounts spare capacity that AWS can reclaim. The simulation cannot tolerate this kind of interruption."],
      },
    },
    highlights: { "pt-BR": ["continuamente durante três anos", "tipo de instância previsível"], en: ["continuously for three years", "predictable instance type"] },
  },
  39: {
    en: {
      prompt: "Which AWS offering provides discounts on eligible usage in exchange for an hourly spending commitment for one or three years?",
      note: "Savings Plans provide discounts tied to an hourly spending commitment on eligible services for a one- or three-year term.",
      options: {
        A: ["AWS Pricing Calculator", "Pricing Calculator estimates expected costs for services and architectures. It does not create a spending commitment that applies discounts."],
        B: ["Amazon Detective", "Detective provides data and visualizations to investigate security events. The scenario concerns usage discounts offered by Savings Plans."],
        C: ["Savings Plans", "The commitment is measured in spend per hour and provides discounts on eligible usage over the selected term."],
        D: ["AWS Basic Support", "Basic Support includes self-service resources and account and billing support. It is not a usage commitment discount option."],
      },
    },
    highlights: { "pt-BR": ["compromisso de gasto por hora", "um ou três anos"], en: ["hourly spending commitment", "one or three years"] },
  },
  40: {
    en: {
      prompt: "Which of these are pillars of the AWS Well-Architected Framework?",
      note: "The six pillars are Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.",
      options: {
        A: ["High availability", "High availability is an architectural goal addressed by the Reliability pillar."],
        B: ["Performance Efficiency", "This pillar guides efficient use of computing resources to meet performance requirements."],
        C: ["Go global in minutes", "Rapid deployment in multiple Regions is a cloud advantage related to global infrastructure."],
        D: ["Cost Optimization", "This pillar guides resource use and spending decisions to deliver the expected outcomes at the lowest necessary cost."],
        E: ["Continuous development", "Continuous improvement and small, reversible changes are practices related to Operational Excellence. Operational Excellence is the pillar name."],
      },
    },
    highlights: { "pt-BR": ["pilares do AWS Well-Architected Framework"], en: ["pillars of the AWS Well-Architected Framework"] },
  },
  41: {
    en: {
      prompt: "A company hosts a static website on an Amazon EC2 instance. Which option reduces latency for readers worldwide by using caches at points of presence close to the audience?",
      note: "Amazon CloudFront can fetch content from the EC2 origin and cache it at points of presence. This reduces the distance traveled by requests that hit the cache.",
      options: {
        A: ["Create an Amazon CloudFront distribution with the EC2 instance as an origin.", "CloudFront can use an EC2 web server as a custom origin. Eligible content is cached on the edge network closer to users."],
        B: ["Deploy the application in the same Availability Zone across different Regions.", "Each Availability Zone belongs to a single Region. A multi-Region deployment requires choosing different zones and does not automatically configure edge caching."],
        C: ["Deploy EC2 servers in the same Availability Zone in different accounts.", "Separating workloads by account in one zone does not bring servers closer to users in other locations. CloudFront delivers content through its edge network."],
        D: ["Deploy EC2 instances directly at CloudFront points of presence.", "CloudFront points of presence deliver cached content. EC2 instances run in locations supported by EC2 and serve as the origin in this scenario."],
      },
    },
    highlights: { "pt-BR": ["cache em pontos de presença", "próximos ao público"], en: ["caches at points of presence", "close to the audience"] },
  },
  42: {
    en: {
      prompt: "In a historical scenario, researchers needed to collect and store data at a remote site without internet and ship the device to AWS after fieldwork to import the data. Which service family offered devices for this workflow?",
      note: "AWS Snow Family offered devices such as Snowcone and Snowball Edge for collection in disconnected environments and offline transfer. Snowcone was discontinued in November 2024. Commercial support for Snowball devices ends on December 31, 2026.",
      options: {
        A: ["AWS Transfer Family", "Transfer Family provides managed endpoints for digital file transfer over supported protocols. It requires network connectivity between the client and endpoint."],
        B: ["AWS Outposts", "Outposts extends AWS infrastructure to on-premises facilities. The historical workflow of shipping a device carrying data for import belonged to Snow Family."],
        C: ["AWS Migration Hub", "Migration Hub tracks migration progress. Physical collection and device-based data import were Snow Family capabilities."],
        D: ["AWS Snow Family", "Snow devices could receive data at the remote site and be returned to AWS for import. Device availability has since changed."],
      },
    },
    highlights: { "pt-BR": ["local remoto sem internet", "enviar o dispositivo à AWS"], en: ["remote site without internet", "ship the device to AWS"] },
  },
  43: {
    en: {
      prompt: "Which AWS Cloud benefits can support the migration of a production workload?",
      note: "AWS's aggregate scale can lower per-unit costs. Its global infrastructure offers resources for designing highly available workloads, such as deployment across Availability Zones.",
      options: {
        A: ["AWS trains the team on all services as part of every migration.", "AWS offers training programs. Participation depends on the programs selected and the company's enablement choices."],
        B: ["AWS manages all security in the cloud.", "Security in the cloud depends on the customer and AWS. Customers remain responsible for tasks such as controlling access and protecting data."],
        C: ["AWS provides a Technical Account Manager (TAM) to all customers at no charge.", "A designated TAM is a benefit of qualifying support plans. Availability depends on the selected plan."],
        D: ["The company can benefit from AWS economies of scale.", "The aggregate demand of many customers lets AWS operate at lower unit costs, reflected in cloud economies of scale."],
        E: ["AWS provides infrastructure for designing highly available workloads.", "AWS offers multiple Availability Zones and redundancy options. The resulting availability depends on workload architecture and operation."],
      },
    },
    highlights: { "pt-BR": ["benefícios da Nuvem AWS", "carga de trabalho de produção"], en: ["AWS Cloud benefits", "production workload"] },
  },
  44: {
    en: {
      prompt: "A team needs to run short-lived tasks on Amazon EC2. The tasks are stateless and can be retried if interrupted. Of the options listed, which purchase model is most appropriate for lowering compute costs?",
      note: "For short tasks that tolerate interruptions, Spot Instances use spare EC2 capacity at a discount.",
      options: {
        A: ["On-Demand Instances", "On-Demand offers running capacity without a term commitment. Spot generally reduces costs when tasks can tolerate capacity reclamation."],
        B: ["Reserved Instances", "Reserved Instances offer discounts in exchange for a one- or three-year commitment. Short, fault-tolerant tasks suit Spot capacity."],
        C: ["Dedicated Hosts", "Dedicated Hosts provide a physical server exclusively for the company. The tasks described have no exclusive hardware requirement."],
        D: ["Spot Instances", "Spare capacity is offered at a discount but can be interrupted by AWS. Short, retryable tasks suit this option."],
      },
    },
    highlights: { "pt-BR": ["curta duração", "podem ser reexecutadas em caso de interrupção"], en: ["short-lived tasks", "can be retried if interrupted"] },
  },
  45: {
    en: {
      prompt: "A company keeps data in Amazon S3 that is rarely accessed after a few months. Which feature can automate the transition of those objects to an archive storage class and reduce storage costs?",
      note: "An S3 Lifecycle rule can transition eligible objects after a specified age. Archive storage classes can reduce storage costs when retrieval and retention requirements are compatible.",
      options: {
        A: ["S3 Lifecycle", "S3 Lifecycle rules automate transitions to storage classes such as S3 Glacier Flexible Retrieval and S3 Glacier Deep Archive."],
        B: ["S3 Versioning", "Versioning preserves object versions for recovery after changes or deletion."],
        C: ["S3 Object Lock", "Object Lock protects object versions from deletion or overwrite during the applicable retention period."],
        D: ["S3 Inventory", "S3 Inventory generates reports about objects and their metadata for inventory and analysis."],
      },
    },
    highlights: { "pt-BR": ["raramente são acessados", "automatizar a transição"], en: ["rarely accessed", "automate the transition"] },
  },
  46: {
    en: {
      prompt: "A company deploys its application in AWS Regions in different countries to make it available closer to users and maintain service across geographic areas. Which cloud advantage is the company using?",
      note: "AWS global reach lets a company deploy applications in different Regions. A distributed architecture can bring the application closer to users and improve availability.",
      options: {
        A: ["Global reach", "Deploying in different Regions lets a company serve users across geographic areas."],
        B: ["Prepaid pricing", "Upfront payment is a pricing option for certain usage commitments."],
        C: ["Economies of scale", "The provider's scale can lower the unit price of resource usage."],
        D: ["Capacity forecasting", "Forecasting estimates the capacity needed to meet expected demand."],
      },
    },
    highlights: { "pt-BR": ["Regiões AWS de diferentes países", "perto dos usuários"], en: ["AWS Regions in different countries", "closer to users"] },
  },
  47: {
    en: {
      prompt: "Which option is a design principle of the Operational Excellence pillar of the AWS Well-Architected Framework?",
      note: "Small, frequent, reversible changes limit the impact of a failure, make diagnosis easier, and support faster recovery.",
      options: {
        A: ["Stop spending on data center hardware.", "Reducing data center operating expenses is an economic advantage of the cloud."],
        B: ["Establish a strong identity and access foundation.", "A strong identity foundation is a design principle of the Security pillar."],
        C: ["Make small, frequent, reversible changes.", "Smaller, reversible changes improve the team's ability to operate, troubleshoot, and recover the workload."],
        D: ["Go global in minutes.", "Deploying near audiences in multiple countries is a benefit of cloud global reach."],
      },
    },
    highlights: { "pt-BR": ["princípio de projeto", "Excelência Operacional"], en: ["design principle", "Operational Excellence"] },
  },
  48: {
    en: {
      prompt: "Which benefit of serverless computing on AWS applies to the infrastructure needed to run an application?",
      note: "In serverless services such as AWS Lambda, AWS operates the underlying infrastructure. The team remains responsible for its application code, configuration, and controls.",
      options: {
        A: ["The team no longer deploys or manages the application.", "The team still deploys its code and controls its configuration."],
        B: ["The application no longer needs monitoring or logs.", "Metrics and logs help track application performance, failures, and behavior."],
        C: ["AWS manages all application security.", "The team remains responsible for the permissions it configures, its data, and the security of its code."],
        D: ["AWS manages the underlying infrastructure.", "AWS maintains and operates the servers that run serverless service workloads."],
      },
    },
    highlights: { "pt-BR": ["computação sem servidor", "infraestrutura necessária"], en: ["serverless computing", "infrastructure needed"] },
  },
  49: {
    en: {
      prompt: "A developer wants temporary security credentials for calling AWS APIs. Which service issues those credentials directly when processing a call such as AssumeRole?",
      note: "AWS STS offers operations such as AssumeRole to issue a credential set that expires when the session ends. AWS IAM Identity Center can provide federated account access through a sign-in flow.",
      options: {
        A: ["IAM policies", "A policy defines permitted or denied actions for identities and resources."],
        B: ["IAM user groups", "Groups organize IAM users to simplify the assignment of shared permissions."],
        C: ["AWS Security Token Service (AWS STS)", "STS issues temporary credentials when an authorized call assumes a role."],
        D: ["AWS IAM Identity Center", "IAM Identity Center centralizes workforce sign-in and access to accounts and applications. The AssumeRole operation endpoint belongs to AWS STS."],
      },
    },
    highlights: { "pt-BR": ["credenciais de segurança temporárias", "AssumeRole"], en: ["temporary security credentials", "AssumeRole"] },
  },
  50: {
    en: {
      prompt: "A company wants to protect websites hosted on AWS against SQL injection and log details of the HTTP requests evaluated by a managed web ACL. Which service meets these requirements?",
      note: "AWS WAF can filter web requests using SQL injection protection rules. Web ACL logging provides details such as time, request data, and the action taken.",
      options: {
        A: ["Amazon RDS for Microsoft SQL Server", "RDS manages the database. Web request filtering takes place at a different layer."],
        B: ["AWS Network Firewall", "Network Firewall applies rules to VPC traffic. The scenario's web ACL and its request logs are provided by AWS WAF."],
        C: ["AWS WAF", "AWS WAF offers rules to block SQL injection requests and can log details of evaluated requests."],
        D: ["Amazon GuardDuty", "GuardDuty analyzes data sources for potential threats and generates findings."],
      },
    },
    highlights: { "pt-BR": ["contra injeção de SQL", "solicitações HTTP"], en: ["against SQL injection", "HTTP requests"] },
  },
  51: {
    en: {
      prompt: "A company is migrating a stable workload to EC2 instances that will run continuously for 12 months. It can make a one-year commitment and must avoid interruptions due to spare capacity reclamation. Which purchasing option is the most cost-effective among those listed?",
      note: "A Reserved Instance discounts usage matching its attributes for the term. The one-year period and continuous usage make that commitment appropriate for the scenario.",
      options: {
        A: ["Dedicated Hosts", "A Dedicated Host addresses physical isolation and certain licensing requirements."],
        B: ["On-Demand Instances", "On-Demand offers flexibility and charges without a term commitment discount."],
        C: ["Spot Instances", "AWS can interrupt Spot Instances when it needs to reclaim the spare capacity they use."],
        D: ["Reserved Instances", "A one-year Reserved Instance provides a discount for eligible usage during the expected period."],
      },
    },
    highlights: { "pt-BR": ["uso contínuo por 12 meses", "compromisso de um ano"], en: ["run continuously for 12 months", "one-year commitment"] },
  },
  52: {
    en: {
      prompt: "A company runs applications on EC2 instances it administers. Under the shared responsibility model, which tasks belong to the company?",
      note: "AWS secures and maintains the underlying hardware, physical network, and virtualization. The customer configures the guest operating system, manages applications, and decides how to protect its data.",
      options: {
        A: ["Configure the guest operating system and application.", "The customer manages the software environment running inside the EC2 instances."],
        B: ["Operate the hardware in the AWS physical infrastructure.", "AWS installs, operates, and secures the hardware in its facilities."],
        C: ["Patch the hardware in the AWS physical infrastructure.", "AWS maintains the underlying hardware and its firmware."],
        D: ["Decide which encryption options to use for application data.", "The customer selects applicable encryption controls and configures the resources it manages."],
        E: ["Configure the underlying AWS physical network devices.", "AWS maintains the physical data center network, including its device configuration."],
      },
    },
    highlights: { "pt-BR": ["instâncias EC2 que administra", "tarefas cabem à empresa"], en: ["EC2 instances it administers", "tasks belong to the company"] },
  },
  53: {
    en: {
      prompt: "A company wants to verify whether multi-factor authentication is active for IAM users in each of its AWS accounts. Which feature provides this status for the users of an account?",
      note: "Generate an IAM credential report in each account and review the field that shows whether MFA is active. This check applies to IAM identities in the account. Federated identities must be checked at their corresponding identity source.",
      options: {
        A: ["AWS Cost and Usage Report", "The report details AWS resource costs and usage for financial analysis."],
        B: ["IAM credential reports", "The report includes MFA status and other credential metadata for the account root user and IAM users."],
        C: ["AWS Artifact", "Artifact publishes AWS security and compliance documents and agreements."],
        D: ["Amazon CloudFront reports", "CloudFront reports show metrics for traffic, usage, and content delivery."],
      },
    },
    highlights: { "pt-BR": ["autenticação multifator", "usuários IAM"], en: ["multi-factor authentication", "IAM users"] },
  },
  54: {
    en: {
      prompt: "A company wants a consolidated view of security findings from different AWS services in one dashboard. Which service meets this requirement?",
      note: "AWS Security Hub collects findings from integrated services. Its Security Hub CSPM dashboard displays security posture indicators and summaries of findings.",
      options: {
        A: ["Amazon Macie", "Macie discovers sensitive data in S3 and can send findings to an aggregation service."],
        B: ["AWS Security Hub", "Security Hub aggregates findings from integrated sources so a team can monitor them centrally."],
        C: ["Amazon GuardDuty", "GuardDuty produces threat findings by analyzing the data sources it monitors."],
        D: ["Amazon Inspector", "Inspector generates findings about software vulnerabilities and network exposure in supported resources."],
      },
    },
    highlights: { "pt-BR": ["único painel", "descobertas de segurança"], en: ["security findings", "one dashboard"] },
  },
  55: {
    en: {
      prompt: "A company wants to operate workloads efficiently, reduce management overhead, and continuously improve its processes and procedures. Which AWS Well-Architected Framework pillar addresses this goal?",
      note: "The Operational Excellence pillar addresses workload operations, automation, and the continuous improvement of operational processes.",
      options: {
        A: ["Performance Efficiency", "This pillar addresses the efficient use of computing resources to meet performance requirements."],
        B: ["Cost Optimization", "This pillar focuses on delivering business value while avoiding unnecessary costs."],
        C: ["Operational Excellence", "This pillar emphasizes automating operations, tracking workload health, and improving processes based on what teams learn."],
        D: ["Reliability", "This pillar addresses the ability to perform the intended function and recover from failures."],
      },
    },
    highlights: { "pt-BR": ["reduzir o esforço de gestão", "melhorar continuamente seus processos"], en: ["reduce management overhead", "continuously improve its processes"] },
  },
  56: {
    en: {
      prompt: "A company wants to identify personal information in supported Amazon S3 objects and send notifications when the service produces sensitive data findings. Which AWS service should it use for discovery?",
      note: "Amazon Macie generates sensitive data findings for S3 objects it can analyze. The team can route those finding events through Amazon EventBridge and configure a notification action.",
      options: {
        A: ["Amazon Macie", "Macie uses data identifiers to discover sensitive information and publish findings that can trigger notifications."],
        B: ["Amazon GuardDuty", "GuardDuty detects suspicious activity, including S3 access events, from the signals it monitors."],
        C: ["AWS Shield", "Shield provides protection from distributed denial-of-service attacks for supported resources."],
        D: ["Amazon Detective", "Detective correlates activity and findings to support security investigations."],
      },
    },
    highlights: { "pt-BR": ["identificar informações pessoais", "descobertas de dados confidenciais"], en: ["identify personal information", "sensitive data findings"] },
  },
  57: {
    en: {
      prompt: "Which AWS service lets customers download security and compliance reports published by AWS on demand?",
      note: "AWS Artifact provides a central location to download AWS audit reports, certifications, and other compliance documentation for authorized customers.",
      options: {
        A: ["AWS Shield", "Shield provides DDoS detection and mitigation for supported services."],
        B: ["AWS Artifact", "Artifact makes AWS compliance documentation and audit reports available for download."],
        C: ["AWS Security Hub", "Security Hub centralizes findings and security posture indicators for the company's AWS environment."],
        D: ["Amazon GuardDuty", "GuardDuty generates findings from potentially malicious activity in the monitored environment."],
      },
    },
    highlights: { "pt-BR": ["baixar sob demanda", "relatórios de segurança e conformidade"], en: ["download security and compliance reports", "on demand"] },
  },
  58: {
    en: {
      prompt: "An auditor needs a list of IAM users in an AWS account and information about the status of their credentials and access keys. Which method provides this metadata in one file with the least operational effort?",
      note: "The IAM credential report provides a CSV with MFA status and password and access key details, such as recorded rotation dates. It provides metadata for auditing without disclosing key material.",
      options: {
        A: ["Use an AWS Trusted Advisor report.", "Trusted Advisor checks highlight specific issues, such as credentials that need rotation."],
        B: ["Take a screenshot of each user page in the console.", "This approach requires reviewing users individually and assembling the screenshots manually."],
        C: ["Generate the IAM credential report.", "The report exports the account's users and status of supported credentials together."],
        D: ["Create an administrative IAM account for the auditor.", "The audit only requires metadata. The team can supply the scoped report without granting broad administrative permissions."],
      },
    },
    highlights: { "pt-BR": ["status de suas credenciais e chaves de acesso", "um único arquivo"], en: ["status of their credentials and access keys", "one file"] },
  },
  59: {
    en: {
      prompt: "Which task can a VPC security group perform for an Amazon EC2 instance?",
      note: "A security group acts as a stateful firewall attached to resources. Its rules allow specific traffic types, ports, and sources or destinations.",
      options: {
        A: ["Act as a stateless firewall for the EC2 instance.", "Security groups are stateful controls. Return traffic for an allowed connection is automatically permitted."],
        B: ["Allow access to the EC2 instance on a specific port.", "An inbound rule can authorize a destination port for a specified source."],
        C: ["Protect data cached by Amazon CloudFront.", "CloudFront content protection uses distribution, viewer access, and origin settings."],
        D: ["Explicitly deny malicious IP addresses at the subnet level.", "Network ACLs apply allow and deny rules at the subnet level."],
      },
    },
    highlights: { "pt-BR": ["grupo de segurança", "instância Amazon EC2"], en: ["security group", "Amazon EC2 instance"] },
  },
  60: {
    en: {
      prompt: "An application runs GPU-intensive computing operations. Which Amazon EC2 instance category offers families designed for this workload?",
      note: "The accelerated computing category includes families with GPUs and other hardware accelerators. GPU-equipped families can accelerate workloads such as graphics processing and model training.",
      options: {
        A: ["General purpose", "General purpose instances balance compute, memory, and networking resources for a variety of workloads."],
        B: ["Accelerated computing", "This category includes GPU-equipped instances suited to hardware-accelerated operations."],
        C: ["Storage optimized", "This category prioritizes high volumes of input/output operations on local storage."],
        D: ["Compute optimized", "This category serves workloads requiring high-performance processors and intensive CPU usage."],
      },
    },
    highlights: { "pt-BR": ["computação intensiva em GPU", "categoria de instâncias"], en: ["GPU-intensive computing operations", "instance category"] },
  },
  61: {
    en: {
      prompt: "Which statements describe network ACLs in an Amazon VPC?",
      note: "A network ACL controls subnet traffic without tracking connection state. For each direction, the first matching rule in ascending numeric order determines the action.",
      options: {
        A: ["They are stateless controls.", "Return traffic requires matching rules in the opposite direction."],
        B: ["They are stateful controls.", "Security groups are stateful controls. Network ACLs evaluate each traffic direction separately."],
        C: ["Rules are evaluated in ascending numeric order, and the first match determines the action.", "The ACL starts with the lowest number and applies the first rule that matches the traffic."],
        D: ["All rules are evaluated before allowing traffic.", "Once a rule matches the traffic, it determines the action and ends evaluation."],
        E: ["They are applied at the instance level.", "ACLs are associated with subnets. Security groups are associated with resources such as EC2 instance network interfaces."],
      },
    },
    highlights: { "pt-BR": ["ACLs de rede", "Amazon VPC"], en: ["network ACLs", "Amazon VPC"] },
  },
  62: {
    en: {
      prompt: "Which capabilities belong to the Platform perspective in the AWS Cloud Adoption Framework (AWS CAF)?",
      note: "The Platform perspective addresses building and evolving cloud platforms. It includes continuous integration and delivery to release changes and data engineering to develop and operate data processing components.",
      options: {
        A: ["Infrastructure protection", "Infrastructure protection is a capability of the Security perspective."],
        B: ["Change and release management", "Change and release management belongs to the Operations perspective."],
        C: ["Continuous integration and continuous delivery (CI/CD)", "The Platform perspective's CI/CD capability standardizes and automates integration and delivery of changes."],
        D: ["Performance and capacity management", "Performance and capacity management tracks operational conditions and belongs to the Operations perspective."],
        E: ["Data engineering", "Data engineering belongs to the Platform perspective and covers data processing components and pipelines."],
      },
    },
    highlights: { "pt-BR": ["perspectiva de Plataforma", "AWS Cloud Adoption Framework"], en: ["Platform perspective", "AWS Cloud Adoption Framework"] },
  },
  63: {
    en: {
      prompt: "Under the shared responsibility model, for which resource is the customer responsible for patching the guest operating system hosting the application?",
      note: "For self-managed Amazon EC2 instances, the customer patches the guest operating system. AWS maintains the systems supporting managed services such as S3, DynamoDB, and RDS.",
      options: {
        A: ["Amazon DynamoDB", "AWS operates and patches the infrastructure of the managed NoSQL database service."],
        B: ["Amazon EC2 instances", "The customer administers the guest operating system and its patches on the instances it manages."],
        C: ["Amazon S3", "The customer uses object storage interfaces. AWS maintains the systems that run S3."],
        D: ["Amazon RDS DB instances", "AWS applies underlying operating system updates. The company can set the maintenance window."],
      },
    },
    highlights: { "pt-BR": ["cliente é responsável", "sistema operacional convidado"], en: ["customer responsible", "guest operating system"] },
  },
  64: {
    en: {
      prompt: "A company stores objects of at least 128 KB in Amazon S3 with unknown or changing access patterns. Which storage class can automatically optimize storage costs based on object access?",
      note: "S3 Intelligent-Tiering monitors eligible objects and moves them between access tiers based on usage. The class is designed for variable or unknown access patterns.",
      options: {
        A: ["S3 Standard", "The Standard class serves frequently accessed data with a single storage pricing structure."],
        B: ["S3 Standard-Infrequent Access (S3 Standard-IA)", "Standard-IA is aimed at infrequently accessed objects and applies a usage-based retrieval charge."],
        C: ["S3 One Zone-Infrequent Access (S3 One Zone-IA)", "This class stores infrequently accessed data in a single Availability Zone."],
        D: ["S3 Intelligent-Tiering", "The class automatically changes eligible objects' access tiers based on observed usage patterns."],
      },
    },
    highlights: { "pt-BR": ["padrões de acesso desconhecidos ou variáveis", "otimizar automaticamente"], en: ["unknown or changing access patterns", "automatically optimize"] },
  },
  65: {
    en: {
      prompt: "Which capabilities are part of the Security perspective in the AWS Cloud Adoption Framework (AWS CAF)?",
      note: "In the Security perspective, infrastructure protection reduces exposure to risk, and security incident response prepares containment and recovery actions. The Operations perspective covers observability, continuity, and operational incidents.",
      options: {
        A: ["Incident and problem management", "This Operations capability identifies and resolves operational problems affecting workloads."],
        B: ["Infrastructure protection", "This Security capability establishes controls that protect systems and services from risk and unauthorized access."],
        C: ["Availability and continuity management", "This Operations capability supports service availability and continuity."],
        D: ["Security incident response", "This Security capability prepares the organization to detect, contain, and remediate security incidents."],
        E: ["Observability", "This Operations capability helps track workload health and behavior."],
      },
    },
    highlights: { "pt-BR": ["perspectiva de Segurança", "AWS Cloud Adoption Framework"], en: ["Security perspective", "AWS Cloud Adoption Framework"] },
  },
};
