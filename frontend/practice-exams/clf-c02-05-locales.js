export const locales = {
  1: {
    en: {
      prompt: "Which AWS options help build a loosely coupled application architecture using asynchronous queues or workflow orchestration?",
      note: "SQS decouples producers and consumers through a queue. Step Functions coordinates workflow steps that can be implemented and maintained as separate components.",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)", "An SQS queue lets a producer send messages even when a consumer is busy or unavailable. The components can scale separately."],
        B: ["Amazon Connect", "Connect provides a contact center. This scenario calls for queues or orchestration to integrate components of a distributed application."],
        C: ["AWS Step Functions", "Step Functions orchestrates tasks from different services in a state machine and centralizes workflow decisions and retries."],
        D: ["Amazon WorkSpaces", "WorkSpaces delivers virtual desktops to users. Application components integrate through queues, workflows, or other communication mechanisms."],
        E: ["AWS Trusted Advisor", "Trusted Advisor provides checks and recommendations for improving AWS environments."],
      },
    },
    highlights: { "pt-BR": ["componentes fracamente acoplados", "filas assíncronas", "orquestração"], en: ["loosely coupled application architecture", "asynchronous queues", "workflow orchestration"] },
  },
  2: {
    en: {
      prompt: "A company wants to receive alerts when its AWS spending exceeds custom limits. Which feature meets this requirement?",
      note: "AWS Budgets lets users set cost limits and configure notifications for actual or forecasted values, depending on the budget.",
      options: {
        A: ["Cost allocation tags", "Cost allocation tags help group and attribute costs. A budget can filter by tags to alert on the selected group."],
        B: ["AWS Budgets", "AWS Budgets monitors spending covered by the budget and sends notifications when it reaches the alert thresholds set by the company."],
        C: ["AWS Organizations", "Organizations centralizes account management and consolidated billing. Custom spending alerts can be configured in AWS Budgets."],
        D: ["AWS Cost Explorer", "Cost Explorer presents historical costs and forecasts for analysis. Budget threshold alerts are managed in AWS Budgets."],
      },
    },
    highlights: { "pt-BR": ["gastos na AWS", "limites personalizados"], en: ["AWS spending", "custom limits"] },
  },
  3: {
    en: {
      prompt: "A company needs fast, secure file transfers over long distances between a client and an Amazon S3 general purpose bucket. Which S3 feature meets this requirement?",
      note: "S3 Transfer Acceleration receives requests through edge locations close to the client and uses the AWS network on the route to the bucket. Use HTTPS to protect data in transit.",
      options: {
        A: ["S3 Transfer Acceleration", "This feature optimizes the network path between distant clients and an S3 bucket that has acceleration enabled."],
        B: ["S3 Versioning", "Versioning retains multiple versions of an object to help recover from accidental overwrites or deletion."],
        C: ["Access control lists (ACLs)", "S3 ACLs control access to buckets and objects when enabled. Transfer acceleration is a separate feature."],
        D: ["S3 Intelligent-Tiering", "This storage class reduces storage costs by moving eligible objects between access tiers based on their usage patterns."],
      },
    },
    highlights: { "pt-BR": ["transferir arquivos rapidamente e com segurança", "grandes distâncias"], en: ["fast, secure file transfers", "long distances"] },
  },
  4: {
    en: {
      prompt: "A company needs to run an experiment on an Amazon EC2 instance for 12 continuous hours. The instance will then be terminated. Which purchase option is the most cost-effective among these choices without Spot capacity reclamation interruptions?",
      note: "On-Demand billing follows the instance runtime at the applicable billing granularity. For a 12-hour experiment with no planned reuse, a long-term commitment would add cost. AWS can interrupt Spot Instances to reclaim capacity.",
      options: {
        A: ["Spot Instances", "Spot Instances use spare capacity at a discount. AWS can reclaim that capacity and interrupt the instance during the experiment."],
        B: ["On-Demand Instances", "On-Demand covers the short period without a long-term commitment or interruptions to reclaim Spot capacity."],
        C: ["Dedicated Instances", "They run on hardware dedicated to the account and may incur additional costs. This workload can use shared tenancy."],
        D: ["Reserved Instances", "A standard Reserved Instance offers a discount in return for a one- or three-year commitment. The experiment needs only 12 hours of use."],
      },
    },
    highlights: { "pt-BR": ["12 horas contínuas", "mais econômica"], en: ["12 continuous hours", "most cost-effective"] },
  },
  5: {
    en: {
      prompt: "Which AWS Cloud Adoption Framework (AWS CAF) phase identifies and prioritizes transformation opportunities to show how cloud adoption can accelerate business outcomes?",
      note: "Envision establishes the intended business value and prioritizes opportunities according to strategic objectives. Launch demonstrates incremental value through production pilots.",
      options: {
        A: ["Scale", "In Scale, the organization expands production pilots and aims to sustain the benefits of cloud investment."],
        B: ["Envision", "In this phase, the organization identifies opportunities, prioritizes initiatives, and ties them to measurable business outcomes."],
        C: ["Launch", "Launch delivers production pilots to demonstrate incremental business value and validate the approach before scaling it."],
        D: ["Align", "Align identifies capability gaps, organizational dependencies, and stakeholder concerns to improve readiness."],
      },
    },
    highlights: { "pt-BR": ["identifica e prioriza oportunidades de transformação", "acelerar os resultados do negócio"], en: ["identifies and prioritizes transformation opportunities", "accelerate business outcomes"] },
  },
  6: {
    en: {
      prompt: "Which security task is the customer's responsibility under the AWS shared responsibility model?",
      note: "The customer protects application data and manages the controls they configure. AWS maintains facilities, hardware, and the infrastructure underlying managed services.",
      options: {
        A: ["Maintain physical security at AWS data centers.", "AWS operates physical access and security controls for the facilities that host its services."],
        B: ["Maintain the hardware underlying Amazon EC2.", "AWS operates and maintains the hardware that runs EC2."],
        C: ["Protect application data.", "The customer defines and applies appropriate controls to their data, such as access policies, classification, and applicable encryption settings."],
        D: ["Maintain the managed infrastructure underlying Amazon VPC components.", "AWS maintains the Amazon VPC service infrastructure. The customer is responsible for their VPC network settings."],
      },
    },
    highlights: { "pt-BR": ["cabe ao cliente", "responsabilidade compartilhada"], en: ["customer's responsibility", "shared responsibility model"] },
  },
  7: {
    en: {
      prompt: "A company needs its application to remain available even if a natural disaster takes an entire geographic area offline. Where should it run Amazon EC2 instances to spread risk across separate geographic areas?",
      note: "Separate AWS Regions provide geographic isolation. Combine regional deployment with suitable replication and failover so that another Region can take over.",
      options: {
        A: ["EC2 instances in multiple Amazon CloudFront locations.", "CloudFront delivers content through edge locations. EC2 instances run in AWS compute locations, such as Availability Zones within Regions."],
        B: ["EC2 instances in multiple AWS Local Zones.", "Local Zones extend services in an AWS Region to specific metropolitan areas. Distributing instances across Regions provides regional isolation from a geographic outage."],
        C: ["EC2 instances in multiple edge locations.", "Edge locations deliver content and put points of presence closer to users. This scenario uses regional Availability Zones to host instances."],
        D: ["EC2 instances in multiple AWS Regions.", "Distributing the application across physically separate Regions makes it possible to continue operating in a healthy Region if replication and failover are ready."],
      },
    },
    highlights: { "pt-BR": ["desastre natural", "áreas geográficas distintas"], en: ["natural disaster", "separate geographic areas"] },
  },
  8: {
    en: {
      prompt: "A company wants to migrate a monolithic application to AWS and restructure it into microservices during the migration. Which strategy describes this approach?",
      note: "Splitting a monolith into microservices changes the architecture and represents Refactor, also called Rearchitect.",
      options: {
        A: ["Rehost", "Rehosting moves the application to AWS while preserving its existing architecture."],
        B: ["Replatform", "Replatform changes the platform to gain cloud benefits while keeping the application's core architecture."],
        C: ["Repurchase", "Repurchase replaces the application with another product, often a SaaS offering."],
        D: ["Refactor", "Refactoring or rearchitecting involves changing the application's architecture, such as separating monolithic functions into microservices."],
      },
    },
    highlights: { "pt-BR": ["aplicação monolítica", "reestruturá-la em microsserviços"], en: ["monolithic application", "restructure it into microservices"] },
  },
  9: {
    en: {
      prompt: "What is one purpose of an AWS Identity and Access Management (IAM) user's access keys?",
      note: "Access keys authenticate programmatic requests, including AWS CLI commands. AWS recommends temporary credentials whenever possible.",
      options: {
        A: ["Grant access to all of the company's accounts.", "Keys authenticate the user. Authorization depends on permission policies and, across accounts, applicable trust or resource policies."],
        B: ["Sign in to the AWS Management Console as the IAM user.", "IAM users sign in to the console using a password and, depending on the configuration, an MFA device."],
        C: ["Authenticate AWS CLI commands.", "An access key pair can sign commands and other programmatic requests on behalf of the IAM user."],
        D: ["Authenticate as the AWS account root user.", "Keys identify the identity that owns them. An IAM user's keys authenticate that user and should not replace root credentials."],
      },
    },
    highlights: { "pt-BR": ["chaves de acesso de um usuário"], en: ["user's access keys"] },
  },
  10: {
    en: {
      prompt: "Which part of the AWS global infrastructure consists of one or more physically separate data centers with redundant power, cooling, and networking in a Region?",
      note: "An Availability Zone is an isolation boundary in an AWS Region. Each Region contains multiple zones connected by high-capacity, low-latency networking.",
      options: {
        A: ["Availability Zone", "An Availability Zone contains one or more discrete data centers with redundant infrastructure and isolation from the Region's other zones."],
        B: ["Amazon Virtual Private Cloud (Amazon VPC)", "A VPC is an isolated virtual network in a Region. Its subnets can be placed in different Availability Zones."],
        C: ["Amazon CloudFront", "CloudFront is a content delivery network that uses edge locations to serve users nearby."],
        D: ["AWS Outposts", "AWS Outposts extends AWS infrastructure and services to customer facilities."],
      },
    },
    highlights: { "pt-BR": ["um ou mais data centers", "em uma Região"], en: ["one or more physically separate data centers", "in a Region"] },
  },
  11: {
    en: {
      prompt: "Consider the historical AWS offerings before AWS Snowmobile ended in March 2024. A company needed to migrate 50 PB of files to AWS through physical transportation with minimal operational effort. Which option best met those requirements?",
      note: "This question compares historical options. AWS Snowmobile could transport up to 100 PB per unit. Support for the service ended in March 2024.",
      options: {
        A: ["AWS Snowball Edge", "Snowball Edge devices physically transported data. A 50 PB project would require many devices and more logistics coordination than one Snowmobile."],
        B: ["AWS Database Migration Service (AWS DMS)", "AWS DMS manages migration and replication for supported databases through connections between source and target. This scenario requires physically transporting an archive of files."],
        C: ["AWS Data Exchange", "Data Exchange provides access to third-party datasets. This scenario concerns physical migration of the company's own files."],
        D: ["AWS Snowmobile", "The historical service used a truck-transported container that held up to 100 PB of data."],
      },
    },
    highlights: { "pt-BR": ["ofertas históricas", "50 PB de arquivos", "transporte físico"], en: ["historical AWS offerings", "50 PB of files", "physical transportation"] },
  },
  12: {
    en: {
      prompt: "An educational institution wants to deliver a desktop application that needs high-performance hardware. Students use low-cost laptops, and the institution wants to avoid managing the runtime servers. Which service should it use?",
      note: "Amazon WorkSpaces applications runs the application on managed AWS instances and streams the interface to students. The institution selects an instance type suited to the workload.",
      options: {
        A: ["Amazon WorkLink", "WorkLink provided mobile access to internal web content and was discontinued in November 2021. This scenario calls for streaming the interface of a desktop application."],
        B: ["Amazon AppStream 2.0 (now Amazon WorkSpaces applications)", "This managed service streams desktop applications to end users and offers instances with varying compute and graphics capabilities."],
        C: ["AWS Elastic Beanstalk", "Elastic Beanstalk automates web application deployment on supported platforms. Streaming a desktop application requires a different type of service."],
        D: ["AWS AppSync", "AppSync offers managed APIs to access data for distributed applications."],
      },
    },
    highlights: { "pt-BR": ["aplicativo de desktop", "notebooks de baixo custo", "evitar gerenciar os servidores"], en: ["desktop application", "low-cost laptops", "avoid managing the runtime servers"] },
  },
  13: {
    en: {
      prompt: "A company wants to store server log files cost-effectively. Occasional queries must analyze the files directly, without maintaining a server or database for that purpose. Which storage option should it use?",
      note: "Amazon S3 stores logs as objects. Amazon Athena can run occasional queries directly on the data without provisioned query infrastructure.",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block volumes for EC2 instances. Direct queries in Athena use files in supported storage, such as S3."],
        B: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a shared file system for NFS clients. The scenario does not require shared file system semantics."],
        C: ["Amazon Aurora", "Aurora is a managed relational database. Using it for the logs would require loading data into a database for analysis."],
        D: ["Amazon Simple Storage Service (Amazon S3)", "S3 stores logs as objects and lets customers manage costs using storage classes and lifecycle policies. Athena can query data in supported classes."],
      },
    },
    highlights: { "pt-BR": ["arquivos de log", "consultas serão ocasionais", "sem manter um servidor ou banco de dados"], en: ["server log files", "Occasional queries", "without maintaining a server or database"] },
  },
  14: {
    en: {
      prompt: "Which service can audit API calls to AWS services in a company's account?",
      note: "CloudTrail records API events and other activity in supported services. Event settings determine which specific actions are available for auditing.",
      options: {
        A: ["Amazon Inspector", "Inspector detects vulnerabilities and exposures in supported workloads. API call records are available in CloudTrail."],
        B: ["AWS Config", "AWS Config tracks resource configuration changes and evaluates compliance rules. CloudTrail can help identify who performed the API action that made a change."],
        C: ["AWS WAF", "AWS WAF inspects web traffic for protected resources and filters requests. CloudTrail provides an audit trail of AWS management API actions."],
        D: ["AWS CloudTrail", "CloudTrail records API call details such as identity, time, and operation to investigate account activity."],
      },
    },
    highlights: { "pt-BR": ["auditar chamadas de API"], en: ["audit API calls"] },
  },
  15: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is the customer's responsibility when running applications on Amazon EC2 instances?",
      note: "The customer manages the guest operating system and the software they install on EC2. AWS maintains the host infrastructure and virtualization layer.",
      options: {
        A: ["Maintain the host operating system and virtualization layer.", "The host operating system and virtualization belong to the infrastructure AWS operates to provide EC2."],
        B: ["Configure physical devices in AWS infrastructure.", "AWS configures the cloud infrastructure's physical devices. Customers configure the resources and controls made available through services."],
        C: ["Maintain the software underlying Availability Zone physical infrastructure.", "AWS maintains the infrastructure software that runs its Availability Zones."],
        D: ["Manage the EC2 instance guest operating system.", "The customer installs updates and patches in the guest operating system and maintains the settings needed to run applications."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada", "instâncias do Amazon EC2"], en: ["shared responsibility model", "Amazon EC2 instances"] },
  },
  16: {
    en: {
      prompt: "Which service adds and removes Amazon EC2 instances automatically according to application demand?",
      note: "An EC2 Auto Scaling group maintains desired capacity. Scaling policies can increase or reduce the number of instances in response to metrics.",
      options: {
        A: ["Amazon EC2 Spot Instances", "Spot is a purchase option for spare EC2 capacity. An Auto Scaling group can use Spot while making the scaling decisions."],
        B: ["Amazon EC2 Auto Scaling", "EC2 Auto Scaling adjusts group capacity by launching or terminating instances according to policies defined for the application."],
        C: ["AWS Snow Family", "The Snow Family supplied physical devices for data transfer or local computing. Managing EC2 instances in a Region uses AWS compute services."],
        D: ["Amazon DynamoDB", "DynamoDB is a managed database that can adjust table capacity. It does not control the number of EC2 instances for an application."],
      },
    },
    highlights: { "pt-BR": ["adiciona e remove instâncias", "conforme a demanda"], en: ["adds and removes Amazon EC2 instances", "according to application demand"] },
  },
  17: {
    en: {
      prompt: "Several applications use a set of credentials. A company wants to store them, control how they are retrieved, and automate rotation with low operational effort. Which AWS service or feature should it use?",
      note: "AWS Secrets Manager manages the application secret lifecycle. IAM permissions can limit retrieval, and a supported integration can automate updating credentials at the destination.",
      options: {
        A: ["Server-side encryption", "This control protects data at rest in supported services. The company also needs to store, distribute, and update credentials at the destination."],
        B: ["AWS Key Management Service (AWS KMS)", "KMS creates and manages cryptographic keys. It can protect stored secrets while Secrets Manager manages their versions and rotation."],
        C: ["AWS Secrets Manager", "Secrets Manager stores secrets, provides an access-controlled retrieval API, and supports scheduled rotation for compatible credentials."],
        D: ["AWS CloudHSM", "CloudHSM provides dedicated hardware security modules for cryptographic operations and key control."],
      },
    },
    highlights: { "pt-BR": ["controlar sua recuperação", "automatizar a rotação"], en: ["control how they are retrieved", "automate rotation"] },
  },
  18: {
    en: {
      prompt: "Which AWS service can discover and classify sensitive data, such as personally identifiable information, stored in Amazon S3 objects?",
      note: "Macie analyzes S3 objects and generates sensitive data findings using managed identifiers and, when configured, custom identifiers.",
      options: {
        A: ["AWS Shield", "Shield helps protect resources against distributed denial of service (DDoS) attacks."],
        B: ["Amazon Inspector", "Inspector looks for software vulnerabilities in supported workloads. Classifying data stored in S3 is a Macie function."],
        C: ["Amazon Macie", "Macie examines S3 objects and detects categories of sensitive data or custom patterns relevant to an organization."],
        D: ["Amazon GuardDuty", "GuardDuty analyzes signals to detect threats and anomalous activity. Discovering the kind of data contained in an object is a separate function."],
      },
    },
    highlights: { "pt-BR": ["descobrir e classificar dados confidenciais", "objetos do Amazon S3"], en: ["discover and classify sensitive data", "Amazon S3 objects"] },
  },
  19: {
    en: {
      prompt: "An AWS account retains active root user credentials. Which practices help protect that user and reduce its day-to-day use?",
      note: "Protect root sign-in with MFA and reserve access for tasks that require it. Use a federated identity with temporary credentials for day-to-day administration. AWS Organizations member accounts can have root credentials removed through centralized management.",
      options: {
        A: ["Create root user access keys and use them for programmatic access instead of signing in.", "Root access keys have broad privileges. AWS recommends avoiding them and using limited-permission identities for programmatic tasks."],
        B: ["Create several root users in the same account.", "Each AWS account has one root user identity. To grant access to more administrators, use identities with permissions assigned by the organization."],
        C: ["Share root credentials for routine administrative tasks.", "Sharing credentials expands unnecessary access to the most privileged identity. Each administrator can use their own identity with delegated access."],
        D: ["Use a federated identity with administrative permissions for day-to-day work.", "Delegated administration with temporary credentials lets administrators reserve root access for tasks that require it."],
        E: ["Enable multi-factor authentication (MFA) for the root user.", "MFA adds an authentication factor to root sign-in and reduces the risk associated with a compromised password."],
      },
    },
    highlights: { "pt-BR": ["credenciais ativas para o usuário-raiz", "reduzir seu uso"], en: ["active root user credentials", "reduce its day-to-day use"] },
  },
  20: {
    en: {
      prompt: "A company runs a critical relational database on Amazon RDS. Its recovery target after primary instance failure is under five minutes under normal conditions. Which solution provides automatic failover to another Availability Zone and typically meets that target?",
      note: "A Multi-AZ DB instance typically fails over in 60 to 120 seconds. Actual time depends on the database and failure conditions, and application recovery also depends on client reconnection.",
      options: {
        A: ["Create frequent database snapshots stored in Amazon S3.", "Snapshots provide recovery points. Recovery from a snapshot requires provisioning and restoration instead of automatic failover to a ready standby."],
        B: ["Create a database read replica.", "A standard read replica helps distribute queries and can be promoted, but creating one does not by itself configure the requested automatic failover."],
        C: ["Use an Amazon RDS Multi-AZ deployment.", "For a Multi-AZ DB instance, Amazon RDS maintains a standby in another Availability Zone and automatically switches to it when applicable."],
        D: ["Create an AWS CloudFormation template to recreate the database.", "A template automates infrastructure provisioning. Recreating the database still requires steps to recover data and redirect the application."],
      },
    },
    highlights: { "pt-BR": ["recuperação após uma falha", "inferior a cinco minutos", "failover automático"], en: ["recovery target after primary instance failure", "under five minutes", "automatic failover"] },
  },
  21: {
    en: {
      prompt: "A company transfers data from Amazon S3 to an application in its on-premises data center. Under the shared responsibility model, who must configure and use controls to protect the data in transit during the transfer?",
      note: "AWS provides protections such as S3 HTTPS endpoints. The company chooses and applies suitable controls for its transfer and application.",
      options: {
        A: ["An AWS Marketplace partner.", "A partner can sell a solution or help with deployment. This does not change the customer's responsibility for securing its application data."],
        B: ["The company's firewall vendor.", "The vendor provides a product or service. The company determines the settings and controls appropriate for this transfer."],
        C: ["AWS.", "AWS protects the service and operates features such as HTTPS endpoints. The company must choose the appropriate mechanism and configure its client application to use it."],
        D: ["The company performing the transfer.", "The company protects its data in transit, for example by transferring it over HTTPS and applying policies that require secure transport."],
      },
    },
    highlights: { "pt-BR": ["aplicação em seu data center local", "proteger os dados em trânsito"], en: ["application in its on-premises data center", "protect the data in transit"] },
  },
  22: {
    en: {
      prompt: "Which AWS Well-Architected Framework pillar covers recovering workloads from disruptions and dynamically acquiring computing capacity to keep operating as demand changes?",
      note: "Recovering from failures and obtaining capacity to keep operating as expected are aspects of resilience, which is part of the Reliability pillar.",
      options: {
        A: ["Security", "Security protects data, systems, and assets with controls such as identity management, detection, and incident response."],
        B: ["Performance Efficiency", "Performance Efficiency guides resource use to meet performance requirements as technology and demand evolve. The question emphasizes workload continuity and recovery."],
        C: ["Cost Optimization", "Cost Optimization guides resource selection and use to achieve outcomes at an appropriate minimum cost."],
        D: ["Reliability", "Reliability includes designing workloads to perform their intended function, respond to demand, and recover from infrastructure or service failures."],
      },
    },
    highlights: { "pt-BR": ["recuperar cargas de trabalho após interrupções", "adquirir capacidade computacional dinamicamente"], en: ["recovering workloads from disruptions", "dynamically acquiring computing capacity"] },
  },
  23: {
    en: {
      prompt: "A company needs to identify whether an Amazon S3 bucket policy grants access to an AWS account outside its zone of trust. Which tool meets this need?",
      note: "An IAM Access Analyzer external access analyzer evaluates policies on supported resources, including Amazon S3 buckets, and flags access outside the configured zone of trust.",
      options: {
        A: ["AWS Lake Formation", "Lake Formation governs data and permissions for a data lake. IAM Access Analyzer evaluates the bucket's policy for external access."],
        B: ["IAM Access Analyzer", "The external analyzer checks the bucket's access policies and creates a finding when access is granted outside the zone of trust."],
        C: ["IAM credential report", "The report shows credential status for IAM users, including passwords, MFA, and access keys."],
        D: ["Amazon CloudWatch", "CloudWatch tracks metrics, logs, and alarms. IAM Access Analyzer performs policy analysis to detect external sharing."],
      },
    },
    highlights: { "pt-BR": ["política de um bucket", "fora de sua zona de confiança"], en: ["bucket policy", "outside its zone of trust"] },
  },
  24: {
    en: {
      prompt: "A company wants to create interactive business intelligence dashboards with machine learning insights, such as anomaly detection. Which AWS service meets these requirements?",
      note: "AWS Quick Sight, previously named Amazon QuickSight, combines interactive business intelligence dashboards with machine learning insights in supported configurations.",
      options: {
        A: ["Amazon Redshift", "Redshift provides a data warehouse and can serve as a dashboard data source. Quick Sight provides BI dashboards with insights."],
        B: ["Amazon Kendra", "Kendra provides enterprise search across documents and other sources. Quick Sight provides dashboard visualization and analytics."],
        C: ["Amazon Athena", "Athena runs analytics queries against data such as files in S3 and can serve as a data source for visualizations."],
        D: ["AWS Quick Sight", "Quick Sight creates interactive dashboards and offers machine learning insights, including anomaly detection."],
      },
    },
    highlights: { "pt-BR": ["painéis interativos de inteligência de negócios", "insights de aprendizado de máquina"], en: ["interactive business intelligence dashboards", "machine learning insights"] },
  },
  25: {
    en: {
      prompt: "Which benefit of the AWS Cloud allows infrastructure capacity to scale up or down in response to demand?",
      note: "Elasticity is the ability to acquire and release resources to match changes in demand.",
      options: {
        A: ["Loosely coupled architecture", "Loosely coupled components depend less on each other, limiting the spread of failures and allowing independent changes."],
        B: ["Global deployment", "Global infrastructure lets applications run close to users in different geographic locations."],
        C: ["Resource elasticity", "Elasticity lets you add capacity when demand increases and release resources when demand falls."],
        D: ["Speed of innovation", "Rapid provisioning helps teams experiment. Elasticity is the specific benefit of matching capacity to changes in demand."],
      },
    },
    highlights: { "pt-BR": ["dimensionar a capacidade", "conforme a demanda"], en: ["scale up or down", "in response to demand"] },
  },
  26: {
    en: {
      prompt: "A company stores confidential data in an Amazon S3 bucket. Which security best practice grants authorized bucket access to the applications that need the data?",
      note: "Assign least-privilege IAM roles to the applications. Roles provide temporary credentials and can limit access to the actions and objects required by the workload.",
      options: {
        A: ["Use IAM roles for the applications that need to access the bucket.", "Roles give applications temporary credentials and let you limit what they can do with the bucket and its objects."],
        B: ["Use AWS WAF to prevent unauthorized access to the bucket.", "WAF protects supported web resources. Direct bucket access is governed by policies and S3 access controls."],
        C: ["Use Amazon GuardDuty to prevent unauthorized access to the bucket.", "GuardDuty S3 Protection monitors events to detect threats. IAM and S3 policies grant and restrict access."],
        D: ["Enable Amazon S3 Cross-Region Replication.", "Replication creates copies of objects in another Region. Access controls define the application's permissions."],
      },
    },
    highlights: { "pt-BR": ["dados confidenciais", "concede às aplicações"], en: ["confidential data", "grants authorized bucket access"] },
  },
  27: {
    en: {
      prompt: "Which AWS Cloud capability increases operational agility by reducing the time required to make development resources available and later release them?",
      note: "On-demand provisioning makes it possible to create and release resources quickly. This shortens experimentation, development, and testing cycles.",
      options: {
        A: ["Offload physical infrastructure management to AWS.", "Offloading physical operations reduces maintenance work. On-demand provisioning directly reduces the wait to create and release resources."],
        B: ["Rapidly provision and release resources with minimal operational effort.", "APIs and on-demand services let teams provision and release environments without waiting for hardware procurement and installation."],
        C: ["Guarantee automatic high availability across multiple Regions.", "Multi-Region deployments can improve resilience when the architecture is designed for it. This scenario concerns creating and releasing resources quickly."],
        D: ["Prepay for a variety of services and resources.", "Prepayment is a commercial arrangement available for some offerings. Creating resources on demand is an operational capability."],
      },
    },
    highlights: { "pt-BR": ["diminuir o tempo", "disponibilizar e depois liberar recursos"], en: ["reducing the time", "make development resources available and later release them"] },
  },
  28: {
    en: {
      prompt: "Which resource shows the operational health and availability of AWS services and reports events that may affect an account?",
      note: "AWS Health Dashboard provides public service health information and a view of events relevant to the signed-in account.",
      options: {
        A: ["AWS Control Tower", "Control Tower helps set up and govern multi-account environments. AWS Health Dashboard provides the service health view."],
        B: ["AWS Service Catalog", "Service Catalog provides approved IT products for deployment. AWS Health Dashboard displays AWS health events."],
        C: ["Amazon EventBridge", "EventBridge can route AWS Health events to automation. AWS Health Dashboard is the operational console for viewing those events."],
        D: ["AWS Health Dashboard", "The dashboard shows AWS service health information and displays events affecting resources and workloads in the account."],
      },
    },
    highlights: { "pt-BR": ["integridade operacional e a disponibilidade", "eventos que podem afetar uma conta"], en: ["operational health and availability", "events that may affect an account"] },
  },
  29: {
    en: {
      prompt: "Which feature captures information about inbound and outbound IP traffic on network interfaces in a VPC?",
      note: "VPC Flow Logs records IP flow metadata for a VPC, subnet, or network interface, depending on configuration.",
      options: {
        A: ["Amazon Inspector", "Inspector checks workloads for vulnerabilities and network exposure. VPC Flow Logs records observed traffic metadata."],
        B: ["VPC endpoint services", "Endpoint services enable private service access through AWS PrivateLink. VPC Flow Logs records IP traffic information."],
        C: ["NAT gateway", "A NAT gateway translates addresses for connections. VPC Flow Logs collects traffic records for network interfaces."],
        D: ["VPC Flow Logs", "The feature collects IP flow metadata, such as addresses and whether traffic was accepted or rejected. It records flow metadata without collecting packet contents."],
      },
    },
    highlights: { "pt-BR": ["tráfego IP de entrada e saída", "interfaces de rede"], en: ["inbound and outbound IP traffic", "network interfaces"] },
  },
  30: {
    en: {
      prompt: "Under the AWS shared responsibility model, the customer is responsible for classifying and making protection decisions for which resource, regardless of the service used?",
      note: "Protecting customer data is part of security in the cloud. The customer decides how to classify and protect that data using the available controls, even when AWS manages some of those controls.",
      options: {
        A: ["Encryption keys", "AWS can manage encryption keys for a service. The division of key management duties depends on the selected option."],
        B: ["Software licenses", "Licensing treatment depends on the service and products selected. Some offerings include a license or use AWS-managed software."],
        C: ["Customer data", "The customer understands its data and is responsible for decisions about its classification, access, and protection."],
        D: ["Network", "AWS operates the physical network. Depending on the service, the customer configures virtual network controls that protect workloads."],
      },
    },
    highlights: { "pt-BR": ["classificação e pelas decisões de proteção", "independentemente do serviço utilizado"], en: ["classifying and making protection decisions", "regardless of the service used"] },
  },
  31: {
    en: {
      prompt: "Which service provides on-demand access to AWS audit reports and other compliance documents?",
      note: "AWS Artifact makes AWS audit reports and compliance documents available to view or download.",
      options: {
        A: ["AWS Artifact", "Artifact provides direct access to AWS reports and agreements, subject to document availability and account permissions."],
        B: ["AWS Security Hub", "Security Hub tracks the environment's security posture. Artifact provides AWS compliance documentation."],
        C: ["AWS Secrets Manager", "Secrets Manager stores and manages secrets such as credentials and tokens used by applications."],
        D: ["AWS Certificate Manager (ACM)", "ACM provisions and manages TLS certificates to protect communications for services and applications."],
      },
    },
    highlights: { "pt-BR": ["sob demanda", "documentos de conformidade da AWS"], en: ["on-demand access", "compliance documents"] },
  },
  32: {
    en: {
      prompt: "A company wants continuous scans to identify software package vulnerabilities on eligible Amazon EC2 instances. Which AWS service meets this requirement?",
      note: "The current Amazon Inspector continuously scans eligible EC2 instances. Assessment templates were part of Amazon Inspector Classic, which reached end of support on May 20, 2026.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor provides checks and recommendations about the environment. Inspector repeatedly scans EC2 instance packages for vulnerabilities."],
        B: ["AWS Shield", "Shield provides protection against distributed denial-of-service (DDoS) attacks for supported resources."],
        C: ["Amazon Inspector", "Inspector identifies eligible resources and scans EC2 instance package inventories for known vulnerabilities."],
        D: ["AWS WAF", "WAF inspects HTTP and HTTPS requests forwarded to supported web resources and applies protection rules."],
      },
    },
    highlights: { "pt-BR": ["verificações contínuas", "vulnerabilidades em pacotes de software"], en: ["continuous scans", "software package vulnerabilities"] },
  },
  33: {
    en: {
      prompt: "A company already has a discovery project in AWS Migration Hub. Before replicating its on-premises servers, it wants an agent to collect hostnames and IP and MAC addresses. Which service receives this discovery inventory?",
      note: "AWS Application Discovery Agent collects server inventory for AWS Application Discovery Service. The service stopped accepting new customers on November 7, 2025. The service will be retired on March 31, 2027. For new projects, AWS recommends AWS Transform.",
      options: {
        A: ["AWS DataSync", "DataSync transfers data between storage systems. The discovery agent in the question sends inventory to Application Discovery Service."],
        B: ["AWS Application Migration Service", "Application Migration Service replicates servers to AWS and collects information about servers it manages. The named discovery agent is specific to Application Discovery Service."],
        C: ["AWS Database Migration Service (AWS DMS)", "AWS DMS helps migrate and replicate data between databases. Application Discovery Agent collects the server inventory in the question."],
        D: ["AWS Application Discovery Service", "For existing customers, the service receives inventory from AWS Application Discovery Agent, which collects hostnames, network addresses, and other data."],
      },
    },
    highlights: { "pt-BR": ["projeto de descoberta no AWS Migration Hub", "Antes de iniciar a replicação", "nomes de hosts e endereços IP e MAC"], en: ["discovery project in AWS Migration Hub", "Before replicating", "hostnames and IP and MAC addresses"] },
  },
  34: {
    en: {
      prompt: "A company has an integration that still requires an IAM user's long-term access keys. Which practice helps reduce exposure from using those credentials?",
      note: "Prefer IAM roles and temporary credentials. While long-term keys remain necessary, rotate them regularly and monitor their use.",
      options: {
        A: ["Enable programmatic access for all IAM users.", "Enable programmatic credentials only for identities that need that access. Granting unnecessary access increases the exposure surface."],
        B: ["Use IAM users instead of roles to delegate permissions.", "IAM roles delegate permissions and provide temporary credentials. They are preferred when the integration supports that model."],
        C: ["Use inline policies instead of customer-managed policies.", "Choosing a policy type addresses permissions management. Rotating long-term keys addresses the exposure risk of those credentials."],
        D: ["Rotate access keys periodically.", "Regularly replacing and disabling old keys reduces how long an exposed long-term credential can remain usable."],
      },
    },
    highlights: { "pt-BR": ["chaves de acesso de longo prazo", "reduzir a exposição"], en: ["long-term access keys", "reduce exposure"] },
  },
  35: {
    en: {
      prompt: "A company wants to assess its organizational readiness to migrate to the AWS Cloud and identify capability gaps. Which resource should it use?",
      note: "AWS Cloud Adoption Framework assesses cloud adoption capabilities across perspectives such as People and Governance. Migration readiness assessment uses those perspectives to identify gaps.",
      options: {
        A: ["AWS Well-Architected Framework", "The Well-Architected Framework guides workload design and review. AWS CAF helps assess an organization's readiness to adopt the cloud."],
        B: ["AWS Cloud Adoption Framework (AWS CAF)", "AWS CAF organizes capabilities into six perspectives. They help assess readiness and prioritize improvements for transformation."],
        C: ["AWS Pricing Calculator", "The calculator estimates architecture costs and projected usage. Organizational gap analysis is part of readiness assessment."],
        D: ["AWS Budgets", "AWS Budgets monitors cost, usage, and commitment budgets. AWS CAF guides assessment of the capabilities needed for migration."],
      },
    },
    highlights: { "pt-BR": ["prontidão organizacional", "lacunas de capacidade"], en: ["organizational readiness", "capability gaps"] },
  },
  36: {
    en: {
      prompt: "What is the primary function of Amazon S3?",
      note: "Amazon S3 is an object storage service. Data is stored as objects in buckets with applicable storage access controls.",
      options: {
        A: ["High-performance block storage for Amazon EC2 instances.", "Amazon EBS provides block storage volumes that can be attached to EC2 instances."],
        B: ["Managed, scalable NFS file system for cloud or on-premises access.", "Amazon EFS is an elastic file service with NFS access. Interfaces such as S3 File Gateway can provide file access, but the native S3 capability is object storage."],
        C: ["Reliable, scalable managed file storage with SMB access.", "Amazon FSx for Windows File Server provides SMB file storage. Amazon S3 provides object storage."],
        D: ["Scalable, secure, high-performance object storage.", "S3 stores and retrieves objects in buckets and provides features for configuring access, protection, and storage classes."],
      },
    },
    highlights: { "pt-BR": ["principal funcionalidade do Amazon S3"], en: ["primary function of Amazon S3"] },
  },
  37: {
    en: {
      prompt: "Which AWS Cloud benefit lets an organization trade upfront fixed infrastructure investments for variable expenses tied to resources consumed?",
      note: "With pay-as-you-go pricing, the company consumes resources on demand and pays for the usage units applicable to the service, reducing the need to buy infrastructure in advance.",
      options: {
        A: ["High availability", "High availability is the ability to keep a workload available through failures. It addresses continuity requirements."],
        B: ["Economies of scale", "AWS aggregates demand across many customers, which can reduce unit costs. Paying for consumption is the model that converts upfront spending to variable expenses."],
        C: ["Global reach", "Global reach lets organizations distribute applications and data near users and markets."],
        D: ["Pay-as-you-go pricing", "Consumption-based billing lets companies use capacity without buying physical infrastructure in advance."],
      },
    },
    highlights: { "pt-BR": ["investimentos fixos antecipados", "despesas variáveis"], en: ["upfront fixed infrastructure investments", "variable expenses"] },
  },
  38: {
    en: {
      prompt: "Which AWS services can connect a company's on-premises network to a VPC in AWS?",
      note: "AWS Site-to-Site VPN provides encrypted tunnels between an on-premises network and AWS. AWS Direct Connect provides dedicated network connectivity that can reach a VPC with the appropriate configuration.",
      options: {
        A: ["AWS VPN", "Site-to-Site VPN connects an on-premises network to a VPC through encrypted tunnels and a suitable gateway."],
        B: ["Amazon CloudFront", "CloudFront delivers content to users through an edge network. VPN or Direct Connect provides network-to-network connectivity."],
        C: ["Elastic Load Balancing (ELB)", "ELB distributes traffic among registered targets. Connecting networks requires a link such as VPN or Direct Connect."],
        D: ["AWS Direct Connect", "Direct Connect establishes dedicated connectivity from the company's network. Appropriate virtual interfaces and gateways provide VPC access."],
        E: ["VPC peering", "Peering connects two VPCs so they can exchange traffic. An on-premises network requires its own connection to AWS."],
      },
    },
    highlights: { "pt-BR": ["conectar uma rede local", "VPC na AWS"], en: ["connect a company's on-premises network", "VPC in AWS"] },
  },
  39: {
    en: {
      prompt: "Which AWS service provides a fully managed nonrelational database?",
      note: "Amazon DynamoDB is a managed NoSQL database that supports key-value and document models.",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB serves NoSQL key-value and document workloads. AWS maintains the database infrastructure."],
        B: ["Amazon Redshift", "Redshift provides a data warehouse for SQL analytics. DynamoDB provides the requested NoSQL model."],
        C: ["Amazon Aurora", "Aurora provides a relational database compatible with MySQL and PostgreSQL."],
        D: ["Amazon RDS", "RDS operates managed relational database engines, such as MySQL and PostgreSQL."],
      },
    },
    highlights: { "pt-BR": ["banco de dados não relacional", "totalmente gerenciado"], en: ["fully managed", "nonrelational database"] },
  },
  40: {
    en: {
      prompt: "Which feature lets a user apply network traffic rules to specific Amazon EC2 instances?",
      note: "Security groups apply inbound and outbound rules to associated resources, such as EC2 instance network interfaces.",
      options: {
        A: ["AWS WAF", "WAF filters web application requests on supported resources. Security groups apply network rules to EC2 interfaces."],
        B: ["Security groups", "A security group can be associated with the network interface of an EC2 instance and applies stateful inbound and outbound rules."],
        C: ["AWS Trusted Advisor", "Trusted Advisor can flag security configurations that need attention. Effective network rules are configured in the security group."],
        D: ["Network ACLs", "Network ACLs are associated with subnets and apply to traffic entering or leaving them. Security groups provide control for individual associated resources."],
      },
    },
    highlights: { "pt-BR": ["regras de tráfego de rede", "instâncias específicas"], en: ["network traffic rules", "specific Amazon EC2 instances"] },
  },
  41: {
    en: {
      prompt: "A team wants to define multiple types of AWS resources in reusable templates and deploy them together as a stack. Which AWS service provides this capability?",
      note: "AWS CloudFormation uses templates to declare infrastructure and manages related resources as a stack.",
      options: {
        A: ["AWS CloudFormation", "A CloudFormation template describes resources and their configurations. Deployments create and update sets of resources as stacks."],
        B: ["AWS Marketplace", "Marketplace offers third-party software and services. CloudFormation deploys infrastructure templates as stacks."],
        C: ["AWS OpsWorks", "OpsWorks offered configuration management with Chef or Puppet. Its offerings were discontinued. CloudFormation provides declarative templates for infrastructure stacks."],
        D: ["Amazon Machine Image (AMI)", "An AMI is a reusable image for launching EC2 instances. A CloudFormation template can orchestrate multiple resource types in a stack."],
      },
    },
    highlights: { "pt-BR": ["modelos reutilizáveis", "como uma pilha"], en: ["reusable templates", "as a stack"] },
  },
  42: {
    en: {
      prompt: "An application needs to send, temporarily store, and receive messages through a managed queue. Consumers must receive messages in each group in the order they were sent. Which service meets this requirement?",
      note: "Amazon SQS FIFO queues preserve order within each message group and allow consumers to retrieve messages when ready.",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)", "An SQS FIFO queue receives, stores, and delivers messages in order within each message group."],
        B: ["AWS Step Functions", "Step Functions orchestrates steps and decisions in workflows. An SQS FIFO queue handles asynchronous message exchange between producers and consumers."],
        C: ["Amazon Kinesis Data Streams", "Kinesis Data Streams retains streaming records in shards and provides ordering within a shard. The application calls for a message queue for job consumers."],
        D: ["Amazon Simple Notification Service (Amazon SNS)", "An SNS FIFO topic publishes to destinations and can deliver ordered messages to an SQS FIFO queue. Consumers retrieve messages from the queue."],
      },
    },
    highlights: { "pt-BR": ["fila gerenciada", "cada grupo na ordem"], en: ["managed queue", "each group in the order"] },
  },
  43: {
    en: {
      prompt: "Which service provides a pre-authenticated shell launched directly in the browser from the AWS Management Console?",
      note: "AWS CloudShell provides a browser-based shell and uses the authenticated console session's credentials for AWS CLI commands. The CLF-C02 guide lists o AWS CloudShell outside the exam scope, so this item is supplementary practice.",
      options: {
        A: ["AWS CloudShell", "CloudShell opens a browser shell with integrated access to the AWS Management Console session's credentials."],
        B: ["AWS Cloud9", "Cloud9 provides a browser-based integrated development environment that can include a terminal. CloudShell is a direct console shell that does not require a development environment."],
        C: ["Amazon Lightsail", "Lightsail offers virtual instances and other resources. Its browser access connects to a specific instance. CloudShell runs AWS CLI commands from the console."],
        D: ["AWS APIs", "AWS APIs provide programmatic access to service operations. CloudShell is an interactive browser environment for tools such as the AWS CLI."],
      },
    },
    highlights: { "pt-BR": ["terminal pré-autenticado", "diretamente no navegador"], en: ["pre-authenticated shell", "directly in the browser"] },
  },
  44: {
    en: {
      prompt: "A team wants to use PostgreSQL or a PostgreSQL-compatible engine without maintaining the underlying infrastructure or operating system. Which managed AWS services meet this requirement?",
      note: "Amazon RDS offers managed PostgreSQL instances. Amazon Aurora offers its PostgreSQL-compatible option with its own cluster architecture.",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB is a NoSQL key-value and document database. It does not use a PostgreSQL engine."],
        B: ["Amazon RDS", "Amazon RDS for PostgreSQL operates the database instance and offers managed features such as backups and maintenance."],
        C: ["Amazon EC2", "PostgreSQL can run on EC2, but the customer would manage the database and guest operating system."],
        D: ["Amazon Athena", "Athena is an analytics query service. It can query supported external sources but does not host a managed PostgreSQL database."],
        E: ["Amazon Aurora", "Amazon Aurora PostgreSQL is a managed relational database with a PostgreSQL-compatible engine."],
      },
    },
    highlights: { "pt-BR": ["PostgreSQL ou um mecanismo compatível", "sem manter a infraestrutura"], en: ["PostgreSQL or a PostgreSQL-compatible engine", "without maintaining the underlying infrastructure"] },
  },
  45: {
    en: {
      prompt: "A shipping company needs to collect, format, and process sensor data on a cargo ship without internet access at sea. It then needs to import the processed files into AWS. For a company that already used the service, which AWS device allowed it to process data on board and transport it?",
      note: "AWS Snowball Edge provides local compute and storage for processing data without connectivity and later importing it into Amazon S3. The service remains available to existing customers.",
      options: {
        A: ["AWS Snowball Edge", "The device runs local processing and stores the results for physical data transfer to AWS."],
        B: ["AWS IoT Core", "IoT Core provides cloud endpoints that connect devices and receive messages when connectivity is available."],
        C: ["Amazon Lightsail", "Lightsail offers virtual servers and other resources that run in the AWS Cloud."],
        D: ["AWS Storage Gateway", "Storage Gateway connects on-premises applications to cloud storage. Its gateways use network connectivity to sync data with AWS."],
      },
    },
    highlights: { "pt-BR": ["sem acesso à internet em alto-mar", "processamento a bordo e transportar os dados"], en: ["without internet access at sea", "process data on board and transport it"] },
  },
  46: {
    en: {
      prompt: "An application running on an Amazon EC2 instance must publish messages to an Amazon SNS topic. Which AWS feature grants the application publish permissions?",
      note: "An IAM role associated with the EC2 instance provides temporary credentials. A policy on the role can authorize the application to publish to the required SNS topic.",
      options: {
        A: ["Amazon GuardDuty", "GuardDuty analyzes activity and generates findings about potential threats."],
        B: ["AWS Security Hub", "Security Hub centralizes findings and highlights security posture issues."],
        C: ["AWS Certificate Manager (ACM)", "ACM provides and manages certificates used for TLS communications."],
        D: ["IAM roles", "An IAM role associated with EC2 offers temporary credentials with permission for authorized Amazon SNS operations."],
      },
    },
    highlights: { "pt-BR": ["publicar mensagens", "permissões de publicação"], en: ["publish messages", "publish permissions"] },
  },
  47: {
    en: {
      prompt: "A person with limited AWS experience needs to deploy a Node.js application quickly with automatic scaling. Which service automates environment provisioning from the application code?",
      note: "AWS Elastic Beanstalk accepts the Node.js application code and manages environment provisioning, where it can configure load balancing and automatic scaling.",
      options: {
        A: ["AWS OpsWorks", "The OpsWorks family provided configuration management for applications and servers. Its services have been discontinued."],
        B: ["Amazon EC2", "Amazon EC2 provides virtual instances. A team using the instances directly must configure the Node.js environment and its scaling."],
        C: ["AWS Elastic Beanstalk", "Elastic Beanstalk accepts Node.js code and automates deployment into an environment configured to scale."],
        D: ["AWS CloudFormation", "CloudFormation provisions resources declared in infrastructure-as-code templates that are written or generated separately."],
      },
    },
    highlights: { "pt-BR": ["implantar rapidamente uma aplicação Node.js", "provisionamento do ambiente"], en: ["deploy a Node.js application quickly", "environment provisioning"] },
  },
  48: {
    en: {
      prompt: "Which AWS service provides a secure global content delivery network for data, videos, applications, and APIs with low latency?",
      note: "Amazon CloudFront serves requests through its global edge network. It can cache content, accelerate dynamic content, and use HTTPS to secure delivery.",
      options: {
        A: ["Elastic Load Balancing", "Elastic Load Balancing distributes traffic across registered targets and can serve as a CloudFront distribution origin."],
        B: ["Amazon Elastic Transcoder", "Elastic Transcoder converted media files into other formats. AWS has discontinued the service."],
        C: ["Amazon CloudFront", "CloudFront uses edge locations to deliver static and dynamic content with low latency."],
        D: ["Amazon S3", "Amazon S3 stores objects and can act as an origin for content delivered by CloudFront."],
      },
    },
    highlights: { "pt-BR": ["rede global de entrega de conteúdo", "baixa latência"], en: ["global content delivery network", "low latency"] },
  },
  49: {
    en: {
      prompt: "A company needs to find and purchase third-party software for an AWS workload. Which service lets it make the purchase?",
      note: "AWS Marketplace offers third-party software for evaluation, purchase, and deployment according to the vendor’s offer.",
      options: {
        A: ["AWS Marketplace", "Marketplace provides a catalog of third-party products with purchase and subscription options."],
        B: ["AWS License Manager", "License Manager tracks licenses and helps control how they are used under their terms."],
        C: ["AWS Resource Access Manager (AWS RAM)", "AWS RAM lets users share supported resources with other AWS accounts and organizations."],
        D: ["AWS Managed Services (AMS)", "AMS provides operational services for infrastructure environments on AWS."],
      },
    },
    highlights: { "pt-BR": ["comprar software de fornecedores terceiros", "carga de trabalho da AWS"], en: ["purchase third-party software", "AWS workload"] },
  },
  50: {
    en: {
      prompt: "A company needs a managed and scalable file system to share files using the SMB protocol. Which service meets these requirements?",
      note: "Amazon FSx for Windows File Server provides managed Windows file systems and file shares accessible through SMB.",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS)", "EFS provides shared file storage through the NFS protocol."],
        B: ["Amazon Elastic Block Store (Amazon EBS)", "EBS offers block volumes on which a team can configure a file system on an instance."],
        C: ["Amazon FSx for Windows File Server", "FSx manages file servers and provides SMB shares for clients."],
        D: ["Amazon S3", "Amazon S3 stores objects in buckets and exposes object storage APIs."],
      },
    },
    highlights: { "pt-BR": ["sistema de arquivos gerenciado e escalável", "protocolo SMB"], en: ["managed and scalable file system", "SMB protocol"] },
  },
  51: {
    en: {
      prompt: "A company uses AWS Organizations and needs to centrally configure and manage VPC security groups across member accounts. Which AWS service meets this requirement?",
      note: "AWS Firewall Manager applies security group policies across multiple accounts and resources in the organization through a central administrator.",
      options: {
        A: ["AWS WAF", "AWS WAF applies rules to web requests at the application layer."],
        B: ["Amazon GuardDuty", "GuardDuty detects potential threats and generates findings from its data sources."],
        C: ["Amazon Detective", "Detective correlates information to investigate security activity and findings."],
        D: ["AWS Firewall Manager", "Firewall Manager centrally manages security group policies across organization accounts."],
      },
    },
    highlights: { "pt-BR": ["gerenciar centralmente os grupos de segurança", "contas membro"], en: ["centrally configure and manage VPC security groups", "member accounts"] },
  },
  52: {
    en: {
      prompt: "EC2 instances in private subnets must initiate connections to the internet to download operating system updates. The company wants to prevent the internet from initiating unsolicited connections to the instances. Which AWS feature should it use?",
      note: "A public NAT gateway lets private instances initiate outbound IPv4 connections over the public network. It receives response traffic for connections that the instances initiated.",
      options: {
        A: ["AWS PrivateLink", "PrivateLink establishes private connectivity to specific services and resources through endpoints."],
        B: ["VPC peering", "Peering lets two VPCs route private traffic through a configured connection."],
        C: ["NAT gateway", "A public NAT gateway provides outbound IPv4 internet connectivity for private instances and prevents unsolicited inbound connections on that path."],
        D: ["VPC endpoint", "An endpoint provides scoped private access to a supported service or resource."],
      },
    },
    highlights: { "pt-BR": ["sub-redes privadas", "baixar atualizações do sistema operacional"], en: ["private subnets", "download operating system updates"] },
  },
  53: {
    en: {
      prompt: "A team wants to identify the services AWS CloudTrail recorded as used by an IAM user during a selected period. Which feature analyzes this history and can generate a policy template based on the activity?",
      note: "IAM Access Analyzer policy generation analyzes events from a CloudTrail trail over a selected period of up to 90 days and uses the observed activity to suggest permissions for review.",
      options: {
        A: ["IAM Access Analyzer", "The policy generation feature analyzes user or role activity from a CloudTrail trail for the selected period."],
        B: ["Network Access Analyzer", "Network Access Analyzer analyzes configuration to identify network paths that match an access scope."],
        C: ["Amazon S3 access control lists (ACLs)", "S3 ACLs can grant permissions for buckets and objects where ACLs are enabled."],
        D: ["AWS Certificate Manager (ACM)", "ACM provides and manages certificates for TLS-protected connections."],
      },
    },
    highlights: { "pt-BR": ["usuário do IAM em um período selecionado", "modelo de política baseado na atividade"], en: ["IAM user during a selected period", "policy template based on the activity"] },
  },
  54: {
    en: {
      prompt: "A company wants to hire independent consultants to help maintain its AWS environment and support business needs. Which AWS resource helps it find these providers?",
      note: "The AWS Partner Network includes companies that offer AWS consulting, deployment, and managed services. The company can use it to find partners with the relevant expertise.",
      options: {
        A: ["AWS Partner Network (APN)", "The APN brings together external partners that provide consulting and operational services for AWS customers."],
        B: ["AWS Service Catalog", "Service Catalog publishes approved IT products for users in an organization to provision."],
        C: ["AWS Organizations", "Organizations organizes accounts and allows policies to be applied at multiple levels of the organization."],
        D: ["AWS Support", "Support plans provide AWS assistance for accounts and workloads according to the plan's coverage."],
      },
    },
    highlights: { "pt-BR": ["contratar consultores independentes", "encontrar esses fornecedores"], en: ["hire independent consultants", "find these providers"] },
  },
  55: {
    en: {
      prompt: "A company needs to populate weekly AWS Quick Sight dashboards (formerly Amazon QuickSight) with detailed AWS billing and usage data. Which source provides a recurring export of this data for analysis?",
      note: "The AWS Cost and Usage Report family includes CUR 2.0, the recommended option for new reports in AWS Data Exports. It delivers detailed data to Amazon S3, where it can be prepared as a dashboard data source.",
      options: {
        A: ["AWS Cost and Usage Report (CUR 2.0 in AWS Data Exports)", "CUR provides detailed billing and usage records for recurring analysis. CUR 2.0 is its version in AWS Data Exports."],
        B: ["AWS Budgets", "AWS Budgets monitors cost and usage thresholds and can issue notifications."],
        C: ["AWS Cost Anomaly Detection", "The service helps detect unusual spending and alerts users to potential anomalies."],
        D: ["AWS Cost Explorer", "Cost Explorer offers charts, filters, and forecasts to explore trends. This scenario calls for recurring delivery of detailed data to a separate analytics tool."],
      },
    },
    highlights: { "pt-BR": ["painéis semanais", "exportação recorrente"], en: ["weekly AWS Quick Sight dashboards", "recurring export"] },
  },
  56: {
    en: {
      prompt: "A company wants to move backup data to cloud storage. On-premises applications must continue to access the data and keep an on-premises cache. Which service meets these requirements?",
      note: "AWS Storage Gateway presents storage interfaces to on-premises applications and uses AWS storage for their data. In a cached configuration, frequently accessed data can remain on premises.",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a managed NFS file system in AWS. On-premises applications can access it through connectivity to the VPC."],
        B: ["AWS Snowcone", "Snowcone was a portable device for computing and data transfers and has been discontinued."],
        C: ["AWS Storage Gateway", "The gateway provides on-premises access to data stored in AWS and offers options that keep a local cache."],
        D: ["AWS Backup", "AWS Backup helps plan, automate, and govern backups for supported resources."],
      },
    },
    highlights: { "pt-BR": ["aplicações locais", "cache no ambiente local"], en: ["On-premises applications", "on-premises cache"] },
  },
  57: {
    en: {
      prompt: "A company needs to plan, schedule, and run hundreds or thousands of batch computing jobs. Which AWS service manages the queue and compute capacity for those jobs?",
      note: "AWS Batch schedules jobs in queues, selects the configured compute capacity, and can scale managed environments to meet queue demand.",
      options: {
        A: ["AWS Service Catalog", "Service Catalog manages catalogs of approved IT products for deployment."],
        B: ["Amazon Simple Queue Service (Amazon SQS)", "SQS queues messages for applications and workers to consume."],
        C: ["AWS Batch", "AWS Batch queues, schedules, and runs compute jobs in environments associated with job queues."],
        D: ["AWS Step Functions", "Step Functions orchestrates workflow steps and can submit jobs to AWS Batch."],
      },
    },
    highlights: { "pt-BR": ["trabalhos de computação em lote", "fila e a capacidade de computação"], en: ["batch computing jobs", "queue and compute capacity"] },
  },
  58: {
    en: {
      prompt: "How does an Amazon EC2 Auto Scaling group with a dynamic scaling policy adjust compute capacity as demand changes?",
      note: "The group adds capacity by launching instances and removes capacity by terminating instances. The policy changes the number of instances in the group.",
      options: {
        A: ["Dynamically adjusts the number of EC2 instances.", "The group launches or terminates instances to reach the capacity specified by the policy."],
        B: ["Transfers CPU capacity between instances.", "The instance type specifies its CPU configuration. The group scales by launching or removing instances."],
        C: ["Converts EC2 instances to serverless compute.", "The group maintains running EC2 instances according to configuration and demand."],
        D: ["Dynamically increases or decreases the size of each running instance.", "Dynamic scaling for the group changes the number of instances. The launch configuration specifies the instance type."],
      },
    },
    highlights: { "pt-BR": ["grupo do Amazon EC2 Auto Scaling", "conforme a demanda"], en: ["Amazon EC2 Auto Scaling group", "as demand changes"] },
  },
  59: {
    en: {
      prompt: "Which are advantages of AWS cloud computing?",
      note: "AWS scale lowers unit costs by combining demand from many customers. Multiple Regions make it easier to deploy applications close to users around the world.",
      options: {
        A: ["Benefit from economies of scale.", "The provider serves many customers and can pass on scale efficiencies in the form of lower usage prices."],
        B: ["Plan all capacity up front.", "Cloud resources can be added or released as demand changes, reducing the need to forecast all capacity up front."],
        C: ["Trade variable expenses for upfront capital spending.", "The cloud model can replace upfront infrastructure investments with variable expenses based on usage."],
        D: ["Deploy applications globally in minutes.", "Teams can provision resources in multiple Regions without first building data centers in those locations."],
        E: ["Automatically reduce dependency on network connectivity.", "Cloud applications still require appropriate connectivity for the users and systems that access them."],
      },
    },
    highlights: { "pt-BR": ["vantagens da computação em nuvem"], en: ["advantages of AWS cloud computing"] },
  },
  60: {
    en: {
      prompt: "Which AWS service provides DDoS protection with continuous detection and automatic inline mitigation for supported resources?",
      note: "AWS Shield provides managed DDoS protection. Shield Standard is included and automatically protects supported services, with continuous inspection and inline mitigation for CloudFront and Route 53.",
      options: {
        A: ["Elastic Load Balancing", "Elastic Load Balancing distributes application traffic across targets and can use AWS protection services."],
        B: ["AWS WAF", "AWS WAF applies rules to HTTP and HTTPS requests and helps protect the application layer."],
        C: ["Amazon Inspector", "Inspector assesses software vulnerabilities and network exposure for supported resources."],
        D: ["AWS Shield", "Shield provides automatic DDoS detection and mitigation for supported resources and services."],
      },
    },
    highlights: { "pt-BR": ["proteção contra DDoS", "mitigação automática"], en: ["DDoS protection", "automatic inline mitigation"] },
  },
  61: {
    en: {
      prompt: "A team wants to define AWS resources in a language such as Python or TypeScript and synthesize that code into AWS CloudFormation templates to provision the resources. Which tool meets this requirement?",
      note: "AWS CDK lets the team define infrastructure with constructs in programming languages and generates CloudFormation templates. CloudFormation uses the templates to provision the resources.",
      options: {
        A: ["AWS Cloud Development Kit (AWS CDK)", "CDK transforms definitions written in programming languages into CloudFormation templates."],
        B: ["AWS Systems Manager", "Systems Manager brings together tools for visibility, configuration, and operation of resources and managed nodes."],
        C: ["AWS CodePipeline", "CodePipeline coordinates continuous delivery stages, which can include using CDK to define and deploy resources."],
        D: ["AWS CloudFormation", "CloudFormation provisions the stack from its declarative template. AWS CDK synthesizes Python or TypeScript definitions to create that template."],
      },
    },
    highlights: { "pt-BR": ["linguagens como Python ou TypeScript", "sintetizar esse código em modelos"], en: ["language such as Python or TypeScript", "synthesize that code into AWS CloudFormation templates"] },
  },
  62: {
    en: {
      prompt: "Which Amazon EC2 option uses spare capacity and can offer discounts of up to 90% compared with the On-Demand price?",
      note: "Spot Instances use spare EC2 capacity. The discount depends on the available Spot price, and AWS can interrupt the instances to reclaim capacity.",
      options: {
        A: ["On-Demand Instances", "On-Demand charges for capacity usage at its standard rate with no term commitment."],
        B: ["Reserved Instances", "Reserved Instances apply a discount to eligible usage in exchange for a term commitment."],
        C: ["Spot Instances", "The Spot option offers spare EC2 capacity at discounts of up to 90%, subject to current capacity and pricing."],
        D: ["Dedicated Hosts", "A Dedicated Host is a physical server allocated for exclusive account use."],
      },
    },
    highlights: { "pt-BR": ["usa capacidade ociosa", "descontos de até 90%"], en: ["uses spare capacity", "discounts of up to 90%"] },
  },
  63: {
    en: {
      prompt: "Which AWS feature acts as a virtual firewall at the EC2 instance level and controls inbound and outbound traffic?",
      note: "Security groups are associated with network interfaces and define the inbound and outbound traffic rules for the instance.",
      options: {
        A: ["Security groups", "They are stateful controls associated with the instance interfaces and evaluate inbound and outbound rules."],
        B: ["Virtual private gateway", "A virtual private gateway is an AWS endpoint for connecting a VPC to an external network through Site-to-Site VPN."],
        C: ["AWS Trusted Advisor", "Trusted Advisor can flag overly permissive rules and recommend reviewing them."],
        D: ["Network ACLs", "Network ACLs apply inbound and outbound rules at the subnet level."],
      },
    },
    highlights: { "pt-BR": ["no nível de uma instância EC2", "tráfego de entrada e saída"], en: ["at the EC2 instance level", "inbound and outbound traffic"] },
  },
  64: {
    en: {
      prompt: "A team uses the AWS Cloud to obtain resources quickly, test ideas, and launch an application sooner. Which cloud computing benefit does this illustrate?",
      note: "On-demand availability of resources reduces the wait to set up environments, experiment, and deploy applications. This improves delivery speed and team agility.",
      options: {
        A: ["Stop guessing capacity.", "This benefit is about adjusting available capacity as observed usage changes."],
        B: ["Benefit from economies of scale.", "Provider scale can reduce the cost per unit consumed."],
        C: ["Increase speed and agility.", "The team can provision resources on demand, test earlier, and accelerate application delivery."],
        D: ["Trade fixed expenses for variable expenses.", "This benefit describes replacing upfront investments with expenses that follow consumption."],
      },
    },
    highlights: { "pt-BR": ["obter recursos rapidamente", "lançar uma aplicação mais cedo"], en: ["obtain resources quickly", "launch an application sooner"] },
  },
  65: {
    en: {
      prompt: "Which are server-side encryption options for protecting Amazon S3 objects at rest?",
      note: "Amazon S3 can encrypt objects at rest using S3-managed keys (SSE-S3) or AWS KMS keys (SSE-KMS). TLS protects the connection.",
      options: {
        A: ["TLS", "TLS protects communication in transit between clients and S3 endpoints."],
        B: ["SSL", "SSL is the predecessor to TLS for communication in transit. Amazon S3 uses TLS to protect the connection."],
        C: ["SSE-S3", "S3 encrypts objects at rest using S3-managed keys."],
        D: ["Transparent Data Encryption (TDE)", "TDE is an at-rest encryption feature in certain database engines, such as SQL Server."],
        E: ["SSE-KMS", "S3 protects objects at rest using AWS Key Management Service keys."],
      },
    },
    highlights: { "pt-BR": ["criptografia no lado do servidor", "em repouso"], en: ["server-side encryption", "at rest"] },
  },
};
