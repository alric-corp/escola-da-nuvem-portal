export const locales = {
  1: {
    en: {
      prompt: "A company plans to use an AWS Snowball Edge device to import files into the AWS Cloud. Under the historical On-Demand pricing model, which operation incurs a data transfer rate of $0.00 per GB for a standard import?",
      note: "The question concerns the data transfer rate. AWS restricted Snowball Edge to existing customers on November 7, 2025 and announced the end of support in commercial Regions on December 31, 2026.",
      options: {
        A: ["Use the Snowball Edge device for 10 days.", "The first 10 days on site were included in the historical job fee. The fee still applied to the job."],
        B: ["Transfer data from Amazon S3 to Snowball Edge.", "Loading data from S3 onto the device is an export. AWS charges regional data transfer out rates."],
        C: ["Transfer data from Snowball Edge to Amazon S3.", "Standard import into S3 has a free per-GB data transfer rate. The job, device shipping, S3 storage, and write requests can incur charges."],
        D: ["Use the Snowball Edge device daily after 10 days.", "Under the historical model with 10 days included in the job fee, additional days on site incurred daily fees."],
      },
    },
    highlights: { "pt-BR": ["modelo histórico de preço sob demanda", "tarifa de transferência de US$ 0,00 por GB"], en: ["historical On-Demand pricing model", "data transfer rate of $0.00 per GB"] },
  },
  2: {
    en: {
      prompt: "A company runs applications on Amazon EC2 instances. It needs to detect known software package vulnerabilities and identify unintended network exposure on those same instances. Which service meets both requirements?",
      note: "Amazon Inspector examines supported EC2 instances for software vulnerabilities and network paths that can expose an instance.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor provides recommendations and security checks. Inspector analyzes installed packages for known vulnerabilities."],
        B: ["Amazon Inspector", "Inspector scans EC2 instances for software package vulnerabilities and analyzes network paths for unintended exposure."],
        C: ["AWS Config", "AWS Config records resource configurations and evaluates them against rules. Checking packages installed on instances requires a vulnerability scanner."],
        D: ["Amazon GuardDuty", "GuardDuty analyzes security signals for suspicious activity and threats. This scenario requires software inventory and package vulnerability scanning."],
      },
    },
    highlights: { "pt-BR": ["vulnerabilidades conhecidas nos pacotes de software", "exposição de rede não intencional"], en: ["known software package vulnerabilities", "unintended network exposure"] },
  },
  3: {
    en: {
      prompt: "A group of users at a central location has outgrown its on-premises file storage. The company wants to expand storage while keeping local performance for shared file access. Which solution is the most operationally efficient?",
      note: "The gateway expands capacity through S3 and keeps file shares on the local network. Its local cache serves frequent accesses with low latency.",
      options: {
        A: ["Create an Amazon S3 bucket for each user and mount each bucket using an S3 file system utility.", "Separate buckets require individual access and mount management. This configuration would also need to reproduce local sharing and centralized caching."],
        B: ["Deploy an AWS Storage Gateway file gateway and connect the workstations to the gateway file share.", "Amazon S3 File Gateway provides SMB or NFS shares and stores files as S3 objects. A local cache reduces latency for frequently accessed data."],
        C: ["Move desktops to Amazon WorkSpaces and configure an Amazon WorkDocs account for each user.", "WorkSpaces provides virtual desktops. This approach changes the users' working environment, and Amazon WorkDocs was discontinued in April 2025."],
        D: ["Deploy an EC2 instance with a Provisioned IOPS EBS volume and share the volume directly with users.", "Amazon EBS provides block storage for EC2 instances. Publishing a file share would require configuring and maintaining an additional service on the instance."],
      },
    },
    highlights: { "pt-BR": ["ampliar o armazenamento", "arquivos compartilhados localmente"], en: ["expand storage", "local performance for shared file access"] },
  },
  4: {
    en: {
      prompt: "Following security best practices, how should an application on an Amazon EC2 instance gain access to upload files to an Amazon S3 bucket?",
      note: "An IAM role provides temporary credentials to the application through the instance profile. Apply least privilege to the upload permission.",
      options: {
        A: ["Hardcode an IAM user's access key and secret access key in the application code.", "Long-term credentials in code can be exposed with the repository or application artifact and require manual rotation."],
        B: ["Store an IAM user's keys in a text file on the EC2 instance for the application to read.", "The file keeps long-term credentials on the instance, increasing exposure risk and rotation work."],
        C: ["Associate an IAM role with the EC2 instance and grant it the permissions required for the upload.", "The application gets temporary role credentials through the instance profile. The policy can grant only the destination bucket or prefix access that the upload requires."],
        D: ["Change the S3 bucket policy to allow any service to upload at any time.", "This policy grants more access than required. Limit write permission to the identity and destination used by the application."],
      },
    },
    highlights: { "pt-BR": ["práticas recomendadas de segurança", "enviar arquivos a um bucket"], en: ["security best practices", "upload files to an Amazon S3 bucket"] },
  },
  5: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is the customer's responsibility when using Amazon DynamoDB?",
      note: "DynamoDB applies encryption at rest by default. The customer can choose and manage a supported AWS KMS key, depending on the configuration.",
      options: {
        A: ["Maintain the physical security of DynamoDB infrastructure.", "AWS protects the data centers and hardware that host its managed services."],
        B: ["Patch the DynamoDB service software.", "As a managed service, DynamoDB relies on AWS to maintain its service software and underlying infrastructure."],
        C: ["Manage who can access DynamoDB tables.", "The customer grants and reviews permissions authorizing users, roles, and applications to access tables and perform specific operations."],
        D: ["Perform encryption at rest in the DynamoDB service.", "DynamoDB encrypts data at rest automatically. Configuring a customer managed key is optional and has its own responsibilities."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada", "Amazon DynamoDB"], en: ["shared responsibility model", "Amazon DynamoDB"] },
  },
  6: {
    en: {
      prompt: "Which option is one of the perspectives that group foundational capabilities in the AWS Cloud Adoption Framework (AWS CAF)?",
      note: "AWS CAF organizes capabilities into six perspectives. Governance addresses transformation oversight, including risk and cost management.",
      options: {
        A: ["Sustainability", "Sustainability is an AWS Well-Architected Framework pillar. The AWS CAF perspectives are Business, People, Governance, Platform, Security, and Operations."],
        B: ["Performance Efficiency", "Performance Efficiency is an architecture pillar that guides efficient use of computing resources."],
        C: ["Governance", "Governance is an AWS CAF perspective. It includes capabilities such as risk management, portfolio management, and cloud financial management."],
        D: ["Reliability", "Reliability is an AWS Well-Architected Framework pillar that guides workload operation and recovery."],
      },
    },
    highlights: { "pt-BR": ["perspectivas", "capacidades fundamentais"], en: ["perspectives", "foundational capabilities"] },
  },
  7: {
    en: {
      prompt: "A company manages a Docker environment on Amazon EC2 instances. It wants to use a compatible orchestrator to run its containers without sizing or maintaining the cluster instances. Which AWS service meets this requirement?",
      note: "Fargate provides compute for containers. Amazon ECS or Amazon EKS handles orchestration and scheduling.",
      options: {
        A: ["AWS Lambda", "Lambda runs functions in response to events. A container image can package a function, but existing container cluster applications require their own runtime and orchestration environment."],
        B: ["Amazon RDS", "Amazon RDS manages relational database engines."],
        C: ["AWS Fargate", "Fargate provides serverless compute for Amazon ECS tasks or supported Amazon EKS pods. AWS manages the underlying servers."],
        D: ["Amazon Athena", "Athena queries data with SQL from sources including Amazon S3."],
      },
    },
    highlights: { "pt-BR": ["orquestrador compatível", "sem dimensionar nem manter as instâncias do cluster"], en: ["compatible orchestrator", "without sizing or maintaining the cluster instances"] },
  },
  8: {
    en: {
      prompt: "A company wants to run a NoSQL database on Amazon EC2 instances. Which task is AWS responsible for under the shared responsibility model?",
      note: "In Amazon EC2, AWS maintains the physical infrastructure. The customer manages the guest operating system, the database deployed on it, and network access rules.",
      options: {
        A: ["Update the EC2 instance guest operating system.", "The customer manages and updates the guest operating system of the instances it operates."],
        B: ["Maintain high availability at the database layer.", "For a self-managed database on EC2, the customer designs and operates the database availability architecture."],
        C: ["Repair the physical infrastructure that hosts the EC2 instances.", "AWS maintains the hardware and infrastructure components that run customer instances."],
        D: ["Configure the security group firewall.", "The customer configures the rules controlling traffic allowed to its instances."],
      },
    },
    highlights: { "pt-BR": ["banco de dados NoSQL", "Qual tarefa cabe à AWS"], en: ["NoSQL database", "Which task is AWS responsible for"] },
  },
  9: {
    en: {
      prompt: "Which AWS services or tools can identify rightsizing opportunities for Amazon EC2 instances?",
      note: "Cost Explorer suggests rightsizing opportunities with potential savings. Compute Optimizer compares utilization profiles and recommends supported capacity options.",
      options: {
        A: ["AWS Cost Explorer", "The Cost Explorer rightsizing feature identifies EC2 instances that can be downsized or terminated to save money."],
        B: ["AWS Billing Conductor", "Billing Conductor provides a pro forma cost view and lets organizations customize rates and groupings for internal billing."],
        C: ["Amazon CodeGuru", "CodeGuru focuses on code review and application performance profiling. EC2 fleet rightsizing relies on recommendations that analyze instance utilization."],
        D: ["Amazon SageMaker", "SageMaker provides data, analytics, and machine learning tools. The EC2 instance sizing recommendations in this scenario come from cost and capacity optimization tools."],
        E: ["AWS Compute Optimizer", "Compute Optimizer analyzes resource utilization and recommends suitable configurations for supported EC2 instances."],
      },
    },
    highlights: { "pt-BR": ["oportunidades de redimensionamento"], en: ["rightsizing opportunities"] },
  },
  10: {
    en: {
      prompt: "Which benefits can a company obtain by using AWS Trusted Advisor?",
      note: "Trusted Advisor evaluates the environment and identifies improvements. Checks include cost optimization and security, depending on the support plan.",
      options: {
        A: ["Provide high-performance container orchestration.", "Container execution and scheduling are functions of orchestrators such as Amazon ECS."],
        B: ["Create and rotate encryption keys.", "AWS KMS supports creating and rotating cryptographic keys, depending on the key type."],
        C: ["Detect underutilized resources to reduce costs.", "Cost optimization checks can flag idle or underutilized resources and savings opportunities."],
        D: ["Improve security with proactive checks of the AWS environment.", "Security checks can identify configuration issues such as unrestricted access to ports or missing MFA on account identities."],
        E: ["Enforce tagging on AWS resources.", "Trusted Advisor recommends improvements. Tag policies and permission controls provide mechanisms for resource tagging governance."],
      },
    },
    highlights: { "pt-BR": ["benefícios", "AWS Trusted Advisor"], en: ["benefits", "AWS Trusted Advisor"] },
  },
  11: {
    en: {
      prompt: "What benefit can a company obtain by moving all workloads from an on-premises data center to the AWS Cloud and decommissioning that data center?",
      note: "Closing the data center shifts physical maintenance of the infrastructure running migrated workloads to AWS. The company continues paying for the cloud resources it uses.",
      options: {
        A: ["Eliminate operating and maintenance expenses for the decommissioned data center.", "Once the data center is decommissioned, the company no longer pays to operate that facility. AWS maintains the physical infrastructure hosting the migrated workloads."],
        B: ["Obtain discounts identical to those offered by hardware vendors.", "AWS prices vary by service, usage, and purchase option. They follow AWS pricing policies."],
        C: ["Transfer all operational controls to AWS.", "The company remains responsible for customer controls under the shared responsibility model, such as managing access and protecting its data."],
        D: ["Eliminate all operating expenses.", "The company still pays for the services it consumes and for operational activities it manages."],
      },
    },
    highlights: { "pt-BR": ["todas as cargas de trabalho", "desativar esse data center"], en: ["all workloads", "decommissioning that data center"] },
  },
  12: {
    en: {
      prompt: "A company wants to offer its employees a catalog of approved IT services and govern the deployment of products defined in infrastructure as code (IaC) templates. Which AWS service meets this requirement?",
      note: "Service Catalog publishes approved products and controls access to them. Administrators can use AWS CloudFormation templates to define resources that authorized users provision through the catalog.",
      options: {
        A: ["AWS Resource Explorer", "Resource Explorer indexes resources to make search and discovery easier. This scenario calls for a catalog that distributes approved products for deployment."],
        B: ["AWS Service Catalog", "Service Catalog organizes approved products into portfolios and controls who can provision them. A product can be based on a CloudFormation template."],
        C: ["AWS Organizations", "Organizations manages AWS accounts, organization policies, and consolidated billing. Service Catalog distributes IT products to users."],
        D: ["AWS Systems Manager", "Systems Manager centralizes operational tasks such as node management, automation, and patching."],
      },
    },
    highlights: { "pt-BR": ["catálogo de serviços de TI aprovados", "controlar a implantação"], en: ["catalog of approved IT services", "govern the deployment"] },
  },
  13: {
    en: {
      prompt: "Which AWS tool helps visualize, understand, and manage actual spending and usage over time?",
      note: "Use Cost Explorer to examine actual usage trends. AWS Pricing Calculator estimates costs from a planned configuration.",
      options: {
        A: ["AWS Organizations", "Organizations centralizes account management and provides consolidated billing. Cost Explorer visualizes and breaks down recorded spending."],
        B: ["AWS Pricing Calculator", "The calculator estimates costs based on planned resources, Region, and expected usage."],
        C: ["AWS Cost Explorer", "Cost Explorer displays historical costs and usage with filters and groupings, and offers forecasts for future periods."],
        D: ["AWS Service Catalog", "Service Catalog governs access to and deployment of approved IT products."],
      },
    },
    highlights: { "pt-BR": ["gastos e uso efetivos", "ao longo do tempo"], en: ["actual spending and usage", "over time"] },
  },
  14: {
    en: {
      prompt: "A company collects several types of customer data on a central platform. It needs to discover and catalog data, transform it with managed ETL pipelines, and visualize it on interactive business intelligence dashboards. Which AWS services meet these requirements?",
      note: "AWS Glue discovers, catalogs, and transforms data. AWS Quick Sight, formerly Amazon QuickSight, provides dashboards to explore and visualize the prepared data.",
      options: {
        A: ["AWS Glue", "Glue crawlers discover schemas, the Data Catalog registers metadata, and managed ETL jobs can transform data."],
        B: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a shared file system for Linux workloads."],
        C: ["Amazon Redshift", "Redshift stores and queries analytical data with SQL. It can serve as a dashboard data source, while Quick Sight supplies the requested visualization layer."],
        D: ["Amazon QuickSight (now AWS Quick Sight)", "Quick Sight lets users create interactive dashboards, charts, and reports from prepared data or supported data sources."],
        E: ["Amazon Quantum Ledger Database (Amazon QLDB)", "QLDB maintained a verifiable record of changes. The service reached end of support in July 2025."],
      },
    },
    highlights: { "pt-BR": ["descobrir e catalogar dados", "pipelines de ETL gerenciados", "painéis interativos"], en: ["discover and catalog data", "managed ETL pipelines", "interactive business intelligence dashboards"] },
  },
  15: {
    en: {
      prompt: "A global company wants to migrate third-party applications to the AWS Cloud. It wants to work with a global team of AWS specialists to carry out the migration following AWS best practices. Which option meets this requirement?",
      note: "AWS Professional Services specialists work with customer teams to plan and carry out initiatives such as application migration.",
      options: {
        A: ["AWS Support", "AWS Support handles cases and provides technical support and guidance according to the plan. Collaborative execution of a migration project is a consulting activity."],
        B: ["AWS Professional Services", "Professional Services brings AWS specialists together with customers and, where applicable, their partners to guide and carry out cloud adoption projects."],
        C: ["AWS Launch Wizard", "Launch Wizard guides sizing and deployment for supported applications. It is a deployment tool for specific scenarios."],
        D: ["AWS Managed Services (AMS)", "AMS provides ongoing operations for AWS environments, including monitoring, change management, and patching."],
      },
    },
    highlights: { "pt-BR": ["equipe global de especialistas", "execução da migração"], en: ["global team of AWS specialists", "carry out the migration"] },
  },
  16: {
    en: {
      prompt: "An e-learning platform needs to run an application on Amazon EC2 for only two months per year, with no planned usage in the remaining months. The purchase option must not allow AWS to interrupt the instances to reclaim capacity. Which option is the most cost-effective?",
      note: "On-Demand pricing avoids an annual commitment and Spot-style interruptions. Application availability also depends on architecture, including redundancy and recovery.",
      options: {
        A: ["Reserved Instances", "Standard reservation terms require a one- or three-year commitment. Time without usage reduces the financial benefit of a commitment in this scenario."],
        B: ["Dedicated Hosts", "Dedicated Hosts allocate a physical server to the customer. They serve licensing or physical isolation requirements, which are absent from this scenario."],
        C: ["Spot Instances", "AWS can interrupt a Spot Instance when it needs to reclaim capacity, which conflicts with the requirement."],
        D: ["On-Demand Instances", "The company pays for instance usage without a long-term commitment. This option also avoids the capacity reclamation associated with Spot."],
      },
    },
    highlights: { "pt-BR": ["apenas dois meses", "interrompa as instâncias para recuperar capacidade"], en: ["only two months", "interrupt the instances to reclaim capacity"] },
  },
  17: {
    en: {
      prompt: "A developer wants to deploy a web application quickly on AWS. The developer wants to upload the code and let the service configure the resources required to run the application. Which service meets this requirement?",
      note: "In Elastic Beanstalk, the developer supplies code and selects a supported platform. The service provisions and manages the environment's runtime resources.",
      options: {
        A: ["Amazon EC2", "EC2 provides virtual instances. Deploying directly to instances requires the customer to configure infrastructure and organize application deployment."],
        B: ["AWS Elastic Beanstalk", "Elastic Beanstalk accepts application code and automates provisioning of environment resources such as EC2 instances, load balancing, and scaling, depending on configuration."],
        C: ["AWS CodeBuild", "CodeBuild compiles code, runs tests, and produces artifacts. The application environment requires a deployment step."],
        D: ["Amazon Personalize", "Amazon Personalize uses machine learning to generate personalized recommendations."],
      },
    },
    highlights: { "pt-BR": ["implantar uma aplicação Web rapidamente", "configure os recursos necessários"], en: ["deploy a web application quickly", "configure the resources required"] },
  },
  18: {
    en: {
      prompt: "A company stores confidential customer data in an Amazon S3 bucket. It needs to recover objects after accidental deletion or overwriting. Which S3 feature should it use?",
      note: "Versioning retains earlier versions. With the appropriate permissions, the customer can recover the desired version or remove the marker created by a standard delete.",
      options: {
        A: ["Lifecycle rules", "Lifecycle rules automate storage class transitions and expiration. They can also determine when prior versions expire."],
        B: ["Versioning", "Versioning preserves object versions after overwrites. A standard delete inserts a delete marker, leaving the earlier version recoverable."],
        C: ["Bucket policies", "Bucket policies define who can act on a bucket or its objects. Recovery after accidental operations requires retaining earlier versions."],
        D: ["Server-side encryption", "Server-side encryption protects data at rest. Recovery depends on a previous version or copy being available."],
      },
    },
    highlights: { "pt-BR": ["recuperar objetos", "exclusão ou sobrescrita acidental"], en: ["recover objects", "accidental deletion or overwriting"] },
  },
  19: {
    en: {
      prompt: "Which AWS service lets users declare resources in an infrastructure as code template and provision them as a stack?",
      note: "CloudFormation describes resources and their dependencies in a template. The service creates and updates those resources together as a stack.",
      options: {
        A: ["AWS CodePipeline", "CodePipeline coordinates continuous integration and delivery stages. A pipeline can invoke CloudFormation to deploy infrastructure."],
        B: ["AWS CodeDeploy", "CodeDeploy automates the rollout of application revisions to supported targets."],
        C: ["AWS Direct Connect", "Direct Connect provides dedicated connectivity between a customer's network and AWS."],
        D: ["AWS CloudFormation", "CloudFormation creates, updates, and deletes resources declared in templates, grouping them into stacks that can be replicated."],
      },
    },
    highlights: { "pt-BR": ["modelo de infraestrutura como código", "em uma pilha"], en: ["infrastructure as code template", "as a stack"] },
  },
  20: {
    en: {
      prompt: "An online gaming company needs to run Amazon EC2 instances continuously for one year. Baseline traffic is steady, and peaks are predictable. For the baseline capacity, which option offers the best savings among these choices without exposure to Spot capacity reclamation interruptions?",
      note: "A Reserved Instance provides a commitment discount for eligible baseline capacity. Application availability still requires a design that handles failures. A Regional RI offers a discount, and a Zonal RI also reserves capacity in the selected zone.",
      options: {
        A: ["On-Demand Instances", "On-Demand provides flexibility without commitment. For steady capacity planned for one year, a reservation generally offers a lower price."],
        B: ["Reserved Instances", "The company can use a one-year commitment discount for its steady baseline consumption."],
        C: ["Spot Instances", "AWS can interrupt Spot Instances to reclaim capacity."],
        D: ["Spot Fleet", "A fleet can combine Spot and On-Demand capacity. Spot capacity in the fleet remains interruptible, and the fleet itself provides no annual discount on the On-Demand baseline."],
      },
    },
    highlights: { "pt-BR": ["continuamente por um ano", "capacidade de base"], en: ["continuously for one year", "baseline capacity"] },
  },
  21: {
    en: {
      prompt: "Which AWS service or feature establishes a dedicated network connection between a company's on-premises data center and the AWS Cloud?",
      note: "Direct Connect provides a dedicated network link. A VPN can add encryption to the link, depending on the chosen architecture.",
      options: {
        A: ["AWS Direct Connect", "Direct Connect connects a customer network to AWS through an interconnection location, with a dedicated physical connection option."],
        B: ["VPC peering", "Peering connects two VPCs and lets them exchange traffic using private addresses."],
        C: ["AWS VPN", "AWS Site-to-Site VPN establishes encrypted tunnels. A VPN alone does not provision a dedicated physical link."],
        D: ["Amazon Route 53", "Route 53 resolves domain names and controls DNS responses. Network connectivity comes from other services."],
      },
    },
    highlights: { "pt-BR": ["conexão de rede dedicada", "data center local"], en: ["dedicated network connection", "on-premises data center"] },
  },
  22: {
    en: {
      prompt: "Which option is a physical geographic location in the AWS global infrastructure?",
      note: "An AWS Region is a geographic area containing multiple Availability Zones. Customers choose a Region based on requirements such as latency and data residency.",
      options: {
        A: ["AWS DataSync", "DataSync automates data transfer between storage locations."],
        B: ["AWS Region", "An AWS Region is a geographic area that contains distinct Availability Zones."],
        C: ["Amazon Connect", "Amazon Connect is a cloud contact center service."],
        D: ["AWS Organizations", "Organizations groups AWS accounts and centralizes policy application."],
      },
    },
    highlights: { "pt-BR": ["localização geográfica física"], en: ["physical geographic location"] },
  },
  23: {
    en: {
      prompt: "A company wants to protect its information, systems, and assets in the AWS Cloud while assessing and mitigating risks. Which pillar of the AWS Well-Architected Framework do these goals support?",
      note: "The Security pillar guides the protection of information, systems, and assets and the use of controls to identify and mitigate risks.",
      options: {
        A: ["Reliability", "This pillar focuses on keeping the workload operating correctly and recovering after failures."],
        B: ["Security", "This pillar covers data and infrastructure protection, identity management, detection, and incident response."],
        C: ["Operational Excellence", "This pillar concerns operations, observability, and continuous improvement of processes."],
        D: ["Performance Efficiency", "This pillar guides the efficient use of compute resources to meet workload requirements."],
      },
    },
    highlights: { "pt-BR": ["proteger suas informações, seus sistemas e seus ativos", "avalia e mitiga riscos"], en: ["protect its information, systems, and assets", "assessing and mitigating risks"] },
  },
  24: {
    en: {
      prompt: "What is the purpose of attaching an internet gateway to a VPC?",
      note: "An internet gateway is a route target that allows resources with suitable network configuration to communicate with the internet.",
      options: {
        A: ["Create a VPN connection to the VPC.", "AWS Site-to-Site VPN uses a virtual private gateway or a transit gateway, depending on the architecture."],
        B: ["Enable communication between the VPC and the internet.", "The gateway gives the VPC a path to the internet. Routes and network controls must also allow the traffic, and direct IPv4 access requires a public IPv4 address on the instance."],
        C: ["Enforce bandwidth restrictions on internet traffic.", "The AWS-managed gateway scales horizontally. Its purpose is internet connectivity."],
        D: ["Balance internet traffic across Amazon EC2 instances.", "Elastic Load Balancing distributes traffic across targets such as EC2 instances."],
      },
    },
    highlights: { "pt-BR": ["gateway da internet"], en: ["internet gateway"] },
  },
  25: {
    en: {
      prompt: "A company runs a monolithic on-premises application that does not scale and is difficult to maintain. It plans to migrate the application to AWS and split it into independent microservices that interact through well-defined interfaces. Which AWS Well-Architected Framework best practice is the company following?",
      note: "Well-defined interfaces and independent services reduce dependencies between components and help contain failures.",
      options: {
        A: ["Integrate functional testing into the AWS deployment.", "Functional tests verify that workflows behave as expected. The described change is to the application architecture."],
        B: ["Use automation to deploy changes.", "Automation makes deployments repeatable. The scenario describes splitting the application into independent services."],
        C: ["Deploy the application in multiple locations.", "Using multiple Availability Zones or Regions addresses geographic fault isolation. Microservices can run in one location or several."],
        D: ["Implement loosely coupled dependencies.", "Components with stable contracts can evolve independently and reduce the impact of failures across services."],
      },
    },
    highlights: { "pt-BR": ["microsserviços independentes", "interfaces bem definidas"], en: ["independent microservices", "well-defined interfaces"] },
  },
  26: {
    en: {
      prompt: "A company wants to audit password status and access key rotation dates for IAM users in its AWS account for compliance purposes. Which tool meets this requirement?",
      note: "The IAM credential report collects account credential status, usage, and update dates in a CSV file suitable for auditing.",
      options: {
        A: ["IAM Access Analyzer", "Access Analyzer examines policies and permissions and generates access findings. The credential report is the tool for passwords and keys."],
        B: ["AWS Artifact", "AWS Artifact provides access to AWS compliance documents and agreements, such as independent auditor reports."],
        C: ["IAM Credential Report", "For each user, the report records whether a password is enabled and when it changed, as well as the status and last rotation date of recorded access keys."],
        D: ["AWS Audit Manager", "Audit Manager gathers evidence for control assessments. IAM directly provides the account credential report."],
      },
    },
    highlights: { "pt-BR": ["status das senhas", "datas de rotação das chaves de acesso"], en: ["password status", "access key rotation dates"] },
  },
  27: {
    en: {
      prompt: "A company wants to configure a notification when its AWS charges exceed a specified threshold. Which AWS services or tools let the company configure this alert?",
      note: "AWS Budgets monitors budget thresholds. CloudWatch can trigger billing alarms based on the estimated charges metric.",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)", "SQS provides message queues. Evaluating a billing threshold requires a budgeting tool or a billing alarm."],
        B: ["AWS Budgets", "AWS Budgets lets you configure alerts when a budget reaches a specified actual or forecast cost threshold."],
        C: ["AWS Cost Explorer", "Cost Explorer visualizes and analyzes spending and forecasts. Budget threshold alerts are configured in AWS Budgets."],
        D: ["Amazon CloudWatch", "A billing alarm can send a notification when the estimated charges metric exceeds the configured threshold."],
        E: ["AWS Cost and Usage Report", "The report provides detailed cost and usage data for analysis. Native threshold notifications are configured in AWS Budgets or CloudWatch billing alarms."],
      },
    },
    highlights: { "pt-BR": ["cobranças da AWS ultrapassarem um limite"], en: ["AWS charges exceed a specified threshold"] },
  },
  28: {
    en: {
      prompt: "Which resource publishes official answers to the security-related questions AWS most frequently receives from its users?",
      note: "The AWS Knowledge Center provides official articles and videos about common questions, including security topics, on AWS re:Post.",
      options: {
        A: ["AWS Artifact", "AWS Artifact provides access to compliance reports and agreements."],
        B: ["Amazon Connect", "Amazon Connect is a service for building and operating cloud contact centers."],
        C: ["Amazon Q Developer in chat applications (formerly AWS Chatbot)", "This integration supports interacting with resources and receiving AWS notifications in chat channels. Official articles addressing recurring questions are published in the Knowledge Center."],
        D: ["AWS Knowledge Center", "The Knowledge Center publishes official guidance for common questions, including on security and identity."],
      },
    },
    highlights: { "pt-BR": ["respostas oficiais", "perguntas relacionadas à segurança"], en: ["official answers", "security-related questions"] },
  },
  29: {
    en: {
      prompt: "Which tasks are customer responsibilities under the AWS shared responsibility model?",
      note: "The customer configures the controls that protect its resources and classifies its own data and assets. AWS operates the infrastructure of managed services.",
      options: {
        A: ["Configure the security groups provided by AWS.", "The customer defines inbound and outbound security group rules for its resources."],
        B: ["Classify company assets in the AWS Cloud.", "The customer understands the sensitivity and protection requirements of its assets and assigns the appropriate classifications."],
        C: ["Determine the Availability Zones Amazon S3 Standard uses internally.", "The customer chooses the bucket's Region. S3 Standard stores data across multiple Availability Zones in that Region as part of the service."],
        D: ["Patch or update the Amazon DynamoDB service.", "AWS operates and maintains DynamoDB. The customer controls how its applications and identities access the data."],
        E: ["Select the Amazon EC2 instances that run AWS Lambda.", "Lambda manages the underlying infrastructure. The customer provides and configures the function."],
      },
    },
    highlights: { "pt-BR": ["responsabilidades do cliente", "responsabilidade compartilhada"], en: ["customer responsibilities", "shared responsibility model"] },
  },
  30: {
    en: {
      prompt: "Which of the following are pillars of the AWS Well-Architected Framework?",
      note: "The six pillars are Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.",
      options: {
        A: ["Availability", "Availability is a workload property covered by the Reliability pillar."],
        B: ["Reliability", "Reliability is the pillar that addresses correct operation and recovery from failures."],
        C: ["Scalability", "Scalability is an architectural capability related to Reliability and Performance Efficiency practices."],
        D: ["Responsive design", "Responsive design is a user interface approach that adapts presentation to screen sizes. The pillars evaluate attributes of cloud workloads."],
        E: ["Operational Excellence", "Operational Excellence is the pillar covering workload and process operations, monitoring, and continuous improvement."],
      },
    },
    highlights: { "pt-BR": ["pilares do AWS Well-Architected Framework"], en: ["pillars of the AWS Well-Architected Framework"] },
  },
  31: {
    en: {
      prompt: "Which AWS service lets distributed applications publish notifications to subscribers by SMS and email?",
      note: "Amazon SNS distributes messages published by applications and supports SMS and email subscriptions on standard topics.",
      options: {
        A: ["Amazon Simple Notification Service (Amazon SNS)", "The application publishes the notification to a standard SNS topic. The topic routes notifications to each destination according to its subscription settings, using protocols such as email or SMS."],
        B: ["Amazon Simple Email Service (Amazon SES)", "SES focuses on sending and receiving email. SNS distributes notifications over both SMS and email."],
        C: ["Amazon CloudWatch alarms", "Alarms evaluate metrics or other alarm states and can invoke SNS. SNS publishes application notifications to subscribers."],
        D: ["Amazon Simple Queue Service (Amazon SQS)", "SQS retains messages in a queue for consumers to retrieve and process at their own pace. Delivering notifications to subscribers by email or SMS is the SNS topic's role in this scenario."],
      },
    },
    highlights: { "pt-BR": ["notificações para assinantes", "SMS e por e-mail"], en: ["notifications to subscribers", "SMS and email"] },
  },
  32: {
    en: {
      prompt: "A user must sign programmatic requests to AWS resources through the AWS CLI or AWS APIs. Which type of credential is used for this authentication?",
      note: "Access keys sign programmatic requests. AWS recommends using temporary credentials when possible. They include an access key ID, a secret access key, and a session token.",
      options: {
        A: ["Amazon Inspector", "Inspector identifies vulnerabilities. Programmatic calls use AWS identity credentials."],
        B: ["Access keys", "Programmatic authentication uses an access key ID and a secret access key to sign requests. Temporary credentials also include a session token."],
        C: ["SSH public keys", "An SSH public key helps authenticate an SSH session, such as when accessing an EC2 Linux instance. API requests use AWS credentials."],
        D: ["AWS Key Management Service (AWS KMS) keys", "KMS keys are used for cryptographic operations on data. Service requests are signed with AWS access credentials."],
      },
    },
    highlights: { "pt-BR": ["assinar solicitações programáticas", "AWS CLI ou das APIs da AWS"], en: ["sign programmatic requests", "AWS CLI or AWS APIs"] },
  },
  33: {
    en: {
      prompt: "A company runs thousands of concurrent simulations with AWS Batch. Each simulation is stateless, tolerates interruptions, and lasts up to three hours. Which Amazon EC2 pricing model helps optimize costs in this scenario?",
      note: "Spot Instances use spare EC2 capacity at a discount. Stateless interruption-tolerant workloads can use this capacity and retry interrupted jobs.",
      options: {
        A: ["Reserved Instances", "Reserved Instances offer discounts for a commitment. The scenario describes flexible, interruption-tolerant jobs that suit Spot."],
        B: ["Spot Instances", "Spot reduces capacity costs and can be used with AWS Batch compute environments. The workload can tolerate restarting or retrying after an interruption."],
        C: ["On-Demand Instances", "On-Demand avoids a commitment and Spot capacity reclamation. Because this workload tolerates those interruptions, Spot provides the requested savings opportunity."],
        D: ["Dedicated Instances", "Dedicated Instances provide hardware isolation. The simulations have no such requirement."],
      },
    },
    highlights: { "pt-BR": ["sem estado", "tolera interrupções"], en: ["stateless", "tolerates interruptions"] },
  },
  34: {
    en: {
      prompt: "Which characteristics demonstrate agility in AWS Cloud computing?",
      note: "Agility means provisioning resources, experimenting, and making changes quickly, shortening the time from an idea to its validation.",
      options: {
        A: ["The speed at which AWS resources can be provisioned.", "Provisioning resources on demand quickly speeds up delivery and validation of ideas."],
        B: ["The speed at which AWS creates new Regions.", "The catalog of Regions is part of AWS global infrastructure. Agility describes how quickly customers can act using available resources."],
        C: ["The ability to experiment quickly.", "Teams can provision environments on demand to test an idea, iterate, and release resources when finished."],
        D: ["Eliminating wasted capacity.", "Adjusting capacity to demand helps reduce waste and is related to elasticity and cost optimization."],
        E: ["The low initial cost of cloud computing.", "Lower upfront investment comes from the variable-cost and pay-as-you-go model."],
      },
    },
    highlights: { "pt-BR": ["agilidade na computação em nuvem"], en: ["agility in AWS Cloud computing"] },
  },
  35: {
    en: {
      prompt: "A company needs to block attempted SQL injection in HTTP and HTTPS requests received by a web application. Which AWS service or feature meets this requirement?",
      note: "AWS WAF inspects web requests and supports rules that block attempted SQL injection.",
      options: {
        A: ["AWS WAF", "AWS WAF rules can detect SQL injection patterns within parts of a request and block matching traffic."],
        B: ["AWS Shield", "Shield protects against distributed denial-of-service (DDoS) attacks. WAF handles web request inspection for SQL injection."],
        C: ["Network ACLs", "Network ACLs control subnet traffic through address, protocol, and port rules. WAF evaluates the contents of web requests."],
        D: ["Security groups", "Security groups apply traffic rules to associated resources. WAF inspects HTTP and HTTPS request content."],
      },
    },
    highlights: { "pt-BR": ["injeção de SQL", "solicitações HTTP e HTTPS"], en: ["SQL injection", "HTTP and HTTPS requests"] },
  },
  36: {
    en: {
      prompt: "Which AWS service or feature analyzes policies to identify whether an Amazon S3 bucket or IAM role grants access to an external entity?",
      note: "An IAM Access Analyzer external access analyzer flags permissions granted to entities outside the account or organization defined as the zone of trust.",
      options: {
        A: ["AWS Service Catalog", "Service Catalog organizes approved IT products for deployment. IAM Access Analyzer analyzes external access to resources."],
        B: ["AWS Systems Manager", "Systems Manager helps operate and maintain environments and instances. IAM Access Analyzer analyzes external access policies."],
        C: ["IAM Access Analyzer", "The external analyzer evaluates supported resource policies, including S3 bucket and IAM role policies, and identifies permissions that extend beyond the zone of trust."],
        D: ["AWS Organizations", "Organizations groups accounts and applies centralized controls. An organization can define the zone of trust that IAM Access Analyzer evaluates."],
      },
    },
    highlights: { "pt-BR": ["analisa políticas", "entidade externa"], en: ["analyzes policies", "external entity"] },
  },
  37: {
    en: {
      prompt: "A cloud practitioner needs AWS compliance reports before migrating an environment. How can they obtain these documents?",
      note: "AWS Artifact provides on-demand access to compliance reports and audit documents published by AWS.",
      options: {
        A: ["Contact the AWS compliance team.", "Available reports can be downloaded directly through AWS Artifact."],
        B: ["Download the reports from AWS Artifact.", "AWS Artifact makes AWS audit reports and compliance documents available for download."],
        C: ["Open a case with AWS Support.", "AWS Support handles support requests. AWS Artifact is the direct route for downloading published reports."],
        D: ["Generate the reports with Amazon Macie.", "Macie discovers sensitive data in Amazon S3. AWS compliance reports are available in Artifact."],
      },
    },
    highlights: { "pt-BR": ["relatórios de conformidade da AWS"], en: ["AWS compliance reports"] },
  },
  38: {
    en: {
      prompt: "An ecommerce company migrated its IT infrastructure from an on-premises data center to the AWS Cloud. Which cost remains the company's direct responsibility?",
      note: "The company pays for the cloud services it consumes and for software licenses required by its application, according to its licensing model. AWS operates the physical infrastructure.",
      options: {
        A: ["Cost of software licenses for its application.", "The company remains responsible for licensing its software according to the provider's terms. Payment may go to the software vendor or be included in billing, depending on the offering."],
        B: ["Cost of AWS hardware infrastructure.", "AWS acquires and operates infrastructure hardware. The company pays for its service consumption under the applicable model."],
        C: ["Cost of electricity for AWS servers.", "AWS bears the cost of operating and powering its servers. The customer pays for service usage."],
        D: ["Cost of physical security at the AWS data center.", "Physical security of the facilities is part of AWS infrastructure operations."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade direta da empresa"], en: ["company's direct responsibility"] },
  },
  39: {
    en: {
      prompt: "A company is setting up AWS Identity and Access Management (IAM) in an AWS account. Which recommendation follows IAM security best practices?",
      note: "Multi-factor authentication adds a verification step at sign-in. AWS also recommends least privilege and using temporary credentials when possible.",
      options: {
        A: ["Use root user access keys for administrative tasks.", "AWS recommends avoiding root user access keys and using identities with the necessary administrative permissions."],
        B: ["Grant broad permissions to all employees to ensure they can access what they need.", "The principle of least privilege calls for granting only the permissions needed for each task."],
        C: ["Enable multi-factor authentication (MFA) to improve sign-in security.", "MFA requires additional proof of identity and reduces the risk of unauthorized access if a password is exposed."],
        D: ["Avoid rotating credentials to prevent problems in production applications.", "For applications, prefer temporary credentials or, when long-term keys are required, update them according to IAM best practices."],
      },
    },
    highlights: { "pt-BR": ["práticas de segurança do IAM"], en: ["IAM security best practices"] },
  },
  40: {
    en: {
      prompt: "Which characteristics describe elasticity in the AWS Cloud?",
      note: "Elasticity is the ability to acquire and release resources as demand changes, reducing overprovisioning and underprovisioning.",
      options: {
        A: ["How quickly an Amazon EC2 instance can restart.", "Restart time describes an operation on an instance. Elasticity means adjusting capacity to demand."],
        B: ["The ability to resize resources as demand changes.", "Increasing or decreasing capacity as demand varies is a characteristic of elasticity."],
        C: ["The maximum amount of RAM that an Amazon EC2 instance can use.", "The maximum amount of memory is a property of the instance type. Elasticity refers to the ability to adjust resources."],
        D: ["A prepaid billing model.", "Prepayment is a commercial arrangement. Adding or releasing capacity as demand changes is an operational characteristic."],
        E: ["The ease of acquiring resources when needed and releasing them when demand drops.", "On-demand provisioning and release allow capacity to match current needs."],
      },
    },
    highlights: { "pt-BR": ["elasticidade na Nuvem AWS"], en: ["elasticity in the AWS Cloud"] },
  },
  41: {
    en: {
      prompt: "Which service lets customers audit API calls made in their AWS accounts?",
      note: "AWS CloudTrail records account activity and API calls, with information that helps identify who performed an action and when.",
      options: {
        A: ["AWS CloudTrail", "CloudTrail records events with information such as the operation, the requester identity, and the event time."],
        B: ["AWS Trusted Advisor", "Trusted Advisor checks resource conditions and provides recommendations. CloudTrail records the API call audit trail."],
        C: ["Amazon Inspector", "Inspector assesses workloads for vulnerabilities. CloudTrail records account API call history."],
        D: ["AWS X-Ray", "X-Ray traces requests across application components to analyze latency and failures. CloudTrail records account API activity for auditing."],
      },
    },
    highlights: { "pt-BR": ["auditar as chamadas de API"], en: ["audit API calls"] },
  },
  42: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task belongs to the customer when using AWS Lambda?",
      note: "The customer is responsible for function code, supplied dependencies, and permissions. AWS manages the infrastructure that runs the service.",
      options: {
        A: ["Manage the Lambda function code.", "The customer maintains the code, reviews its security, and updates the dependencies it provides."],
        B: ["Check that hardware is functioning in the data center.", "AWS operates and monitors the data center hardware that supports Lambda."],
        C: ["Patch the operating system on Lambda hosts.", "The hosts and their operating systems are part of the infrastructure AWS manages."],
        D: ["Shut down the servers that run Lambda functions when they become idle.", "Lambda manages the lifecycle of the execution infrastructure. Customers configure their functions and triggers."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada", "tarefa é do cliente"], en: ["shared responsibility model", "task belongs to the customer"] },
  },
  43: {
    en: {
      prompt: "A company has 5 TB of data in Amazon S3 and wants to run occasional SQL queries for analysis without maintaining a cluster or loading the data into a database. Which service is the most cost-effective option for this scenario?",
      note: "Amazon Athena queries data directly in Amazon S3. On-demand SQL query charges are generally based on data scanned, which fits occasional analytics.",
      options: {
        A: ["Amazon Redshift", "Redshift can also access S3 data using external tables. For occasional queries directly in S3, Athena offers a straightforward approach with on-demand query charges based on data scanned."],
        B: ["Amazon Athena", "Athena runs SQL over data kept in S3 without provisioning a cluster. Partitioning and columnar formats can reduce the amount of data scanned."],
        C: ["Amazon Kinesis", "Kinesis Data Streams ingests continuous data streams. This scenario calls for interactive SQL on data already stored in S3."],
        D: ["Amazon RDS", "RDS manages relational databases and charges for database resources. Athena queries S3 files in their original storage."],
      },
    },
    highlights: { "pt-BR": ["consultas SQL ocasionais", "sem manter um cluster"], en: ["occasional SQL queries", "without maintaining a cluster"] },
  },
  44: {
    en: {
      prompt: "Which AWS service is offered at no additional charge for the service itself, independent of free usage allowances, even though resources used can incur charges?",
      note: "AWS Organizations does not charge for organization management. Member accounts still incur charges for the services and resources they use.",
      options: {
        A: ["Amazon SageMaker AI", "SageMaker AI charges for various resources, such as training and inference resources, depending on the mode."],
        B: ["AWS Config", "AWS Config has usage-based pricing, including for recorded configuration items and rule evaluations, depending on configuration."],
        C: ["AWS Organizations", "The organization and its management features are offered at no additional charge. Services used by member accounts still follow their own pricing."],
        D: ["Amazon CloudWatch", "CloudWatch offers some free allowances, with charges for usage such as custom metrics, log ingestion, and alarms under the applicable terms."],
      },
    },
    highlights: { "pt-BR": ["sem cobrança adicional pelo próprio serviço", "independentemente de franquias de uso"], en: ["at no additional charge for the service itself", "independent of free usage allowances"] },
  },
  45: {
    en: {
      prompt: "Which AWS Cloud Adoption Framework (AWS CAF) capability belongs to the People perspective?",
      note: "The People perspective covers the culture, skills, and organizational changes needed for cloud adoption. Cloud fluency builds teams' ability to use the cloud confidently.",
      options: {
        A: ["Data architecture", "Data architecture belongs to the Platform perspective. It guides the design of the data and analytics architecture."],
        B: ["Event management", "Event management belongs to the Operations perspective. It addresses detecting events and assessing their impact."],
        C: ["Cloud fluency", "Cloud fluency develops digital skills so people can use the cloud confidently and effectively."],
        D: ["Strategic partnership", "Strategic partnership belongs to the Business perspective. It concerns engaging with the cloud provider to drive outcomes for the company."],
      },
    },
    highlights: { "pt-BR": ["perspectiva de Pessoas"], en: ["People perspective"] },
  },
  46: {
    en: {
      prompt: "A company wants to commit to ongoing use of its production Amazon EC2 instances in exchange for lower overall costs. Which pricing options offer a discount in exchange for this commitment?",
      note: "Reserved Instances and Savings Plans apply discounts to eligible usage in exchange for a one- or three-year commitment. Payment options vary, and the commitment can apply without an upfront payment.",
      options: {
        A: ["Spot Instances", "The reduced price uses spare capacity that is subject to interruption without a usage commitment."],
        B: ["On-Demand Instances", "The company pays for the capacity it uses without a long-term commitment."],
        C: ["Reserved Instances", "A fixed-term commitment grants a discount for EC2 usage that matches the reservation terms."],
        D: ["Savings Plans", "A one- or three-year commitment to hourly spending provides reduced rates for eligible usage."],
        E: ["Dedicated Hosts", "A Dedicated Host provides an exclusive physical server. The hosting option itself addresses isolation and licensing, with commitment discounts depending on additional pricing arrangements."],
      },
    },
    highlights: { "pt-BR": ["compromisso inicial de uso contínuo", "oferecem desconto"], en: ["commit to ongoing use", "offer a discount"] },
  },
  47: {
    en: {
      prompt: "A company wants to migrate its on-premises relational databases to the AWS Cloud and provision infrastructure as close as possible to its current location. Which AWS feature should the company use to select the Amazon RDS deployment area?",
      note: "AWS Regions are geographic areas containing Availability Zones. The company can select the nearest Region where its desired RDS configuration is available.",
      options: {
        A: ["Amazon Connect", "Amazon Connect provides customer contact center capabilities."],
        B: ["AWS Wavelength", "Wavelength extends AWS resources to the edge of telecommunications networks for low-latency applications."],
        C: ["AWS Regions", "The Region selection determines the geographic area in which Amazon RDS resources are provisioned."],
        D: ["AWS Direct Connect", "Direct Connect provides a dedicated private network connection, which can be useful when accessing resources after a Region has been selected."],
      },
    },
    highlights: { "pt-BR": ["mais perto possível", "área de implantação do Amazon RDS"], en: ["as close as possible", "Amazon RDS deployment area"] },
  },
  48: {
    en: {
      prompt: "A company is exploring the AWS Cloud and needs to estimate a project’s cost before provisioning infrastructure. Which public AWS tool offers this estimate without requiring account sign-in?",
      note: "AWS Pricing Calculator estimates costs based on selected services and assumptions such as Region and usage volume. The team can compare configurations before deploying them.",
      options: {
        A: ["AWS Free Tier", "The Free Tier describes eligible offers and credits that can inform initial experiments."],
        B: ["AWS Pricing Calculator", "The calculator models services, quantities, and expected usage to estimate costs before deployment."],
        C: ["AWS Billing and Cost Management", "The tool suite supports billing, payments, and cost management. AWS Pricing Calculator is the specific tool for modeling the proposed infrastructure."],
        D: ["AWS Cost and Usage Report", "The report details recorded account costs and usage for analysis."],
      },
    },
    highlights: { "pt-BR": ["estimar o custo", "antes de provisionar a infraestrutura"], en: ["estimate a project’s cost", "before provisioning infrastructure"] },
  },
  49: {
    en: {
      prompt: "A company is building an application that needs to deliver images and videos globally with minimal latency. Which approach meets this requirement cost effectively?",
      note: "Amazon CloudFront delivers content through an edge network. When an image or video is cached, the request can be served close to the user, reducing latency and repeated requests to the origin.",
      options: {
        A: ["Deliver the content through Amazon CloudFront.", "CloudFront caches content on an edge network and delivers objects to users across geographic areas."],
        B: ["Store the content in Amazon S3 and enable Cross-Region Replication.", "Replication keeps copies in destination buckets and adds storage and transfer. CloudFront provides edge caching and delivery to viewers."],
        C: ["Implement a VPN in several AWS Regions.", "A VPN connects networks through secure tunnels. Media distribution to a global audience calls for a content delivery service."],
        D: ["Deliver the content through AWS PrivateLink.", "PrivateLink offers private connectivity to services through endpoints for connected networks."],
      },
    },
    highlights: { "pt-BR": ["entregar imagens e vídeos globalmente", "latência mínima"], en: ["deliver images and videos globally", "minimal latency"] },
  },
  50: {
    en: {
      prompt: "Which benefit is directly associated with economies of scale in cloud computing?",
      note: "AWS aggregates demand from many customers. That scale can lower per-unit costs and make lower pay-as-you-go prices possible.",
      options: {
        A: ["The ability to trade variable expenses for fixed expenses.", "In the cloud, pay-as-you-go pricing lets organizations replace fixed infrastructure spending with variable expenses."],
        B: ["Greater speed and agility.", "Rapid resource provisioning supports experimentation. Economies of scale explain the reduction in per-unit cost."],
        C: ["Lower variable costs per unit than the company could achieve on its own.", "The provider’s scale in acquiring and operating resources can result in lower prices for the capacity consumed."],
        D: ["Higher operating costs for company-owned data centers.", "By adopting cloud services, a company can reduce the amount of its own infrastructure it needs to operate."],
      },
    },
    highlights: { "pt-BR": ["economias de escala"], en: ["economies of scale"] },
  },
  51: {
    en: {
      prompt: "Which development framework lets a company define cloud resources as code in programming languages and provision them through AWS CloudFormation?",
      note: "AWS CDK uses programming languages to define infrastructure. It synthesizes the definitions into AWS CloudFormation templates, which provision the resources.",
      options: {
        A: ["AWS CLI", "The AWS CLI runs AWS service commands from a terminal. It can also deploy an existing CloudFormation template."],
        B: ["AWS Developer Center", "The Developer Center brings together AWS development guides, examples, and other resources."],
        C: ["AWS Cloud Development Kit (AWS CDK)", "CDK defines resources with constructs in languages such as TypeScript or Python and synthesizes CloudFormation templates."],
        D: ["AWS CodeStar", "CodeStar, now discontinued, helped set up development projects. AWS CDK synthesizes CloudFormation templates."],
      },
    },
    highlights: { "pt-BR": ["definir recursos de nuvem como código", "por meio do AWS CloudFormation"], en: ["define cloud resources as code", "through AWS CloudFormation"] },
  },
  52: {
    en: {
      prompt: "A company is developing an application that uses multiple AWS services. Which service issues the temporary, limited-privilege credentials that the application needs to authenticate calls to AWS APIs?",
      note: "AWS STS issues time-limited credentials. When the application assumes a role, the role permissions and applicable session policies determine the permitted access.",
      options: {
        A: ["Amazon API Gateway", "API Gateway helps publish and manage APIs. Access controls for those APIs can use credentials that STS issues."],
        B: ["IAM users", "An IAM user is an identity that can have long-term access keys. STS issues temporary credentials."],
        C: ["AWS Security Token Service (AWS STS)", "STS issues temporary keys and a session token with permitted API access."],
        D: ["IAM instance profiles", "An instance profile associates an IAM role with an EC2 instance. STS issues the role credentials."],
      },
    },
    highlights: { "pt-BR": ["emite as credenciais temporárias", "privilégios limitados"], en: ["issues the temporary", "limited-privilege credentials"] },
  },
  53: {
    en: {
      prompt: "Which AWS service provides cloud security posture management (CSPM) and aggregates findings from AWS services and partner products in a standardized format?",
      note: "AWS Security Hub CSPM aggregates security findings and normalizes them into the AWS Security Finding Format (ASFF), making them easier to analyze together.",
      options: {
        A: ["AWS Security Hub CSPM (formerly AWS Security Hub)", "The service runs posture checks and collects findings from integrated sources in a common schema."],
        B: ["AWS Trusted Advisor", "Trusted Advisor evaluates resources and makes recommendations in categories such as security and cost optimization."],
        C: ["Amazon EventBridge", "EventBridge routes events to targets based on rules. It can route findings produced by Security Hub CSPM."],
        D: ["Amazon GuardDuty", "GuardDuty detects threats and can publish its findings to Security Hub CSPM for centralized analysis."],
      },
    },
    highlights: { "pt-BR": ["postura de segurança na nuvem", "formato padronizado"], en: ["cloud security posture management", "standardized format"] },
  },
  54: {
    en: {
      prompt: "Which AWS service offers its core management capabilities at no additional charge for the service itself?",
      note: "Core IAM capabilities such as users, roles, and policies are offered at no additional charge. The resources IAM governs and some optional IAM Access Analyzer analyses can incur charges.",
      options: {
        A: ["Amazon S3", "Amazon S3 can charge for storage, requests, and data transfer based on usage."],
        B: ["AWS Identity and Access Management (IAM)", "Core IAM features for managing identities and permissions are offered at no additional charge."],
        C: ["Elastic Load Balancing", "Load balancer charges depend on type, running time, and capacity usage."],
        D: ["AWS WAF", "AWS WAF charges for web ACLs, rules, and requests according to configuration and usage."],
      },
    },
    highlights: { "pt-BR": ["recursos básicos de gerenciamento", "sem cobrança adicional"], en: ["core management capabilities", "at no additional charge"] },
  },
  55: {
    en: {
      prompt: "A company plans to migrate a NoSQL database to AWS to reduce infrastructure operations. Which fully managed service can automatically adjust its read and write capacity as demand changes?",
      note: "Amazon DynamoDB is a managed NoSQL database. On-demand mode automatically adjusts read and write capacity to request volume within service limits.",
      options: {
        A: ["Amazon Redshift", "Redshift is a data warehouse for analytics workloads such as business intelligence queries."],
        B: ["Amazon Aurora", "Aurora is a relational database compatible with MySQL or PostgreSQL."],
        C: ["Amazon DynamoDB", "DynamoDB is fully managed. Its on-demand mode automatically scales read and write capacity."],
        D: ["Amazon RDS", "RDS provisions and operates relational database engines."],
      },
    },
    highlights: { "pt-BR": ["banco de dados NoSQL", "ajustar automaticamente sua capacidade"], en: ["NoSQL database", "automatically adjust"] },
  },
  56: {
    en: {
      prompt: "A company uses Amazon DynamoDB. Which task is its responsibility under the AWS shared responsibility model?",
      note: "AWS operates and secures the DynamoDB infrastructure. The company configures the IAM permissions that determine who can access the data and which actions are allowed.",
      options: {
        A: ["Patch the operating system.", "AWS patches the systems that run the managed service."],
        B: ["Provision hosts.", "AWS provides and operates the hosts that support DynamoDB."],
        C: ["Manage database access permissions.", "The company defines through IAM policies which identities can access tables and perform operations."],
        D: ["Secure the operating system.", "AWS secures the operating system underlying DynamoDB as part of security of the cloud."],
      },
    },
    highlights: { "pt-BR": ["Amazon DynamoDB", "responsabilidade da empresa"], en: ["Amazon DynamoDB", "its responsibility"] },
  },
  57: {
    en: {
      prompt: "A company wants to test an application in an AWS environment. Execution can be interrupted and does not need to be continuous. Which Amazon EC2 purchasing option meets these requirements most cost effectively?",
      note: "Spot Instances use spare EC2 capacity at reduced prices. The ability to tolerate interruptions makes this option suitable for the test environment.",
      options: {
        A: ["On-Demand Instances", "On-Demand avoids long-term commitments. An interruptible test workload can take advantage of lower Spot rates."],
        B: ["Dedicated Instances", "Dedicated Instances use hardware dedicated to one account and address isolation requirements."],
        C: ["Spot Instances", "AWS can interrupt instances if it needs to reclaim capacity. That condition is acceptable for this test."],
        D: ["Reserved Instances", "The discount requires a term commitment and is most useful when recurring eligible usage is expected."],
      },
    },
    highlights: { "pt-BR": ["execução pode ser interrompida", "mais econômica"], en: ["Execution can be interrupted", "most cost effectively"] },
  },
  58: {
    en: {
      prompt: "Which AWS service helps discover sensitive data stored in Amazon S3 buckets and provides findings to guide its protection?",
      note: "Amazon Macie analyzes S3 objects for sensitive data and generates findings for the team to investigate and address.",
      options: {
        A: ["Amazon Macie", "When Macie detects sensitive data, such as personal information, in a supported S3 object, it generates a finding. Amazon EventBridge can route the finding event to an Amazon SNS topic to notify the team."],
        B: ["Amazon Detective", "Detective organizes event data and findings to help investigate security incidents."],
        C: ["Amazon GuardDuty", "GuardDuty detects suspicious activity, including events related to S3. Macie classifies sensitive content in S3 objects."],
        D: ["AWS IAM Access Analyzer", "IAM Access Analyzer analyzes permissions, including resource exposure to external identities."],
      },
    },
    highlights: { "pt-BR": ["descobrir dados confidenciais", "buckets do Amazon S3"], en: ["discover sensitive data", "Amazon S3 buckets"] },
  },
  59: {
    en: {
      prompt: "Which AWS features can restrict network traffic reaching an Amazon EC2 instance?",
      note: "Security groups control traffic for associated resources with allow rules. Network ACLs filter traffic at the subnet level with allow and deny rules.",
      options: {
        A: ["Security groups", "Security groups allow traffic that matches a rule and block other externally initiated traffic by default."],
        B: ["VPC Flow Logs", "Flow logs record information about accepted or rejected traffic to help with troubleshooting."],
        C: ["Network ACLs", "A network ACL applies allow and deny rules to traffic at the subnet boundary."],
        D: ["Amazon CloudWatch", "CloudWatch collects metrics and logs for monitoring and can raise alarms."],
        E: ["AWS CloudTrail", "CloudTrail records account activity, such as API changes to network rules."],
      },
    },
    highlights: { "pt-BR": ["restringir o tráfego de rede", "instância do Amazon EC2"], en: ["restrict network traffic", "Amazon EC2 instance"] },
  },
  60: {
    en: {
      prompt: "A team needs to audit the termination of an Amazon EC2 instance. Which service lets it look up the API call history to identify when the request was made and which identity made it?",
      note: "CloudTrail records the TerminateInstances API call as a management event. The team can look up the record to verify the time of the request and the caller’s identity.",
      options: {
        A: ["AWS Identity and Access Management (IAM)", "IAM defines the identities and permissions that control who can request termination."],
        B: ["AWS CloudTrail", "CloudTrail keeps audit details for the API call, including its identity and time."],
        C: ["AWS Compute Optimizer", "Compute Optimizer analyzes resource metrics to recommend compute configurations."],
        D: ["Amazon EventBridge", "EventBridge can route a notification when the instance changes state and can receive CloudTrail events. CloudTrail provides the record used to audit the API call."],
      },
    },
    highlights: { "pt-BR": ["consultar o histórico da chamada de API", "qual identidade"], en: ["look up the API call history", "which identity"] },
  },
  61: {
    en: {
      prompt: "Which service provides a fully managed, MySQL-compatible relational database?",
      note: "Amazon Aurora is a managed relational database with MySQL- and PostgreSQL-compatible editions. The MySQL-compatible edition fits the scenario.",
      options: {
        A: ["Amazon S3", "Amazon S3 stores objects in buckets and offers object storage APIs."],
        B: ["Amazon DynamoDB", "DynamoDB is a NoSQL key-value and document database with its own APIs."],
        C: ["Amazon Redshift", "Redshift is a data warehouse that runs analytical SQL queries."],
        D: ["Amazon Aurora", "The MySQL-compatible edition of Aurora provides an AWS-managed relational engine."],
      },
    },
    highlights: { "pt-BR": ["totalmente gerenciado", "compatível com MySQL"], en: ["fully managed", "MySQL-compatible"] },
  },
  62: {
    en: {
      prompt: "Which AWS service supports a hybrid architecture by extending AWS infrastructure, services, APIs, and tools to a company’s data centers, colocation facilities, or other premises?",
      note: "AWS Outposts brings AWS-managed infrastructure to a company facility. Supported services can run locally using AWS APIs and tools.",
      options: {
        A: ["AWS Snowmobile", "Snowmobile, now discontinued, transported large volumes of data from on-premises facilities to AWS."],
        B: ["AWS Local Zones", "Local Zones are extensions of a Region in metropolitan areas operated by AWS."],
        C: ["AWS Outposts", "Outposts delivers AWS infrastructure to a company facility and provides supported services through AWS APIs and tools."],
        D: ["AWS Fargate", "Fargate provides compute capacity without server management to run containers."],
      },
    },
    highlights: { "pt-BR": ["arquitetura híbrida", "instalações da empresa"], en: ["hybrid architecture", "other premises"] },
  },
  63: {
    en: {
      prompt: "Which AWS service can run a managed PostgreSQL database for online transaction processing (OLTP)?",
      note: "Amazon RDS for PostgreSQL operates a managed relational database for transactional workloads. AWS handles infrastructure tasks and offers automated maintenance and backups according to the configuration.",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB is a NoSQL key-value and document database."],
        B: ["Amazon Athena", "Athena is an analytics service that queries sources such as data stored in Amazon S3."],
        C: ["Amazon RDS", "Amazon RDS offers PostgreSQL as a managed relational database engine."],
        D: ["Amazon EMR", "EMR runs big data processing frameworks such as Apache Spark for analytics and data pipelines."],
      },
    },
    highlights: { "pt-BR": ["PostgreSQL gerenciado", "processamento de transações online"], en: ["managed PostgreSQL", "online transaction processing"] },
  },
  64: {
    en: {
      prompt: "A company wants to provide persistent Windows virtual desktops and stream Windows applications to remote employees over secure connections. Which AWS managed services provide these capabilities?",
      note: "Amazon WorkSpaces provides persistent desktops through its Personal offering. Amazon WorkSpaces applications, formerly Amazon AppStream 2.0, provides managed application streaming.",
      options: {
        A: ["Amazon Connect", "Amazon Connect provides contact center technology, such as voice and chat channels."],
        B: ["Amazon WorkSpaces applications (formerly Amazon AppStream 2.0)", "This managed service streams Windows applications to supported clients and browsers."],
        C: ["Amazon WorkSpaces", "Amazon WorkSpaces Personal delivers managed, persistent virtual desktops, including Windows options."],
        D: ["AWS Site-to-Site VPN", "Site-to-Site VPN connects networks through tunnels. End-user computing services provide desktop infrastructure and application streaming."],
        E: ["Amazon Elastic Container Service (Amazon ECS)", "Amazon ECS orchestrates containers and runs applications packaged as containers."],
      },
    },
    highlights: { "pt-BR": ["desktops virtuais Windows persistentes", "transmitir aplicativos Windows"], en: ["persistent Windows virtual desktops", "stream Windows applications"] },
  },
  65: {
    en: {
      prompt: "A company wants to use a built-in AWS check to find security groups that allow unrestricted inbound IPv4 access to specific ports. Which service meets this requirement?",
      note: "AWS Trusted Advisor has a security group check for specific ports. It evaluates inbound IPv4 rules and categorizes the risk of exposed ports.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor includes a built-in check that flags rules with unrestricted IPv4 access to specific ports."],
        B: ["Amazon CloudWatch", "CloudWatch monitors metrics, logs, and alarms. Trusted Advisor provides the built-in security group rule check in the scenario."],
        C: ["Amazon GuardDuty", "GuardDuty looks for threats, such as suspicious network activity. This team needs to check the inbound rule configuration of security groups."],
        D: ["AWS Health Dashboard", "The dashboard reports AWS service health events that can affect the account or its resources."],
      },
    },
    highlights: { "pt-BR": ["verificação pronta", "acesso de entrada IPv4 irrestrito"], en: ["built-in AWS check", "unrestricted inbound IPv4 access"] },
  },
};
