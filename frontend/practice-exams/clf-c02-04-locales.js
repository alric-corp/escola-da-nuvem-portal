export const locales = {
  1: {
    en: {
      prompt: "A company uses AWS Direct Connect to connect its on-premises networks to AWS. The number of VPCs in one AWS Region may grow into the hundreds. Which service can centralize connectivity and simplify routing as the network grows?",
      note: "Transit Gateway connects the VPCs through a regional hub. To integrate the existing link, associate a Direct Connect gateway with the transit gateway and connect it to the link through a transit virtual interface.",
      options: {
        A: ["Amazon Route 53", "Route 53 provides DNS and can forward DNS queries. This scenario requires network routing and connectivity for multiple VPCs."],
        B: ["AWS Secrets Manager", "Secrets Manager stores and rotates credentials, API keys, and other secrets."],
        C: ["AWS Transit Gateway", "Transit Gateway centralizes routing between attached VPCs and the on-premises network, integrated through a Direct Connect gateway."],
        D: ["VPC endpoints", "Endpoints provide private access from a VPC to supported services. They connect to specific services, while Transit Gateway centralizes connectivity between networks."],
      },
    },
    highlights: { "pt-BR": ["AWS Direct Connect", "centralizar a conectividade", "simplificar o roteamento"], en: ["AWS Direct Connect", "centralize connectivity", "simplify routing"] },
  },
  2: {
    en: {
      prompt: "A company wants to schedule rotation of its database users' credentials. Which AWS service meets this requirement with the least operational effort?",
      note: "Secrets Manager stores credentials and schedules their rotation. The implementation can use a managed integration or a rotation function, depending on the database and credential type.",
      options: {
        A: ["AWS Systems Manager", "Systems Manager provides operational automation, and Parameter Store can hold protected parameters. Secrets Manager provides the dedicated feature for scheduled database credential rotation."],
        B: ["AWS License Manager", "License Manager tracks software license usage and helps enforce licensing rules."],
        C: ["AWS Secrets Manager", "Secrets Manager lets users configure a rotation schedule that updates the stored secret and associated database credentials according to the configuration."],
        D: ["AWS Managed Services", "AWS Managed Services provides operational support for AWS environments, including maintenance and monitoring. The dedicated rotation feature is in Secrets Manager."],
      },
    },
    highlights: { "pt-BR": ["programar a rotação", "credenciais dos usuários de um banco de dados"], en: ["schedule rotation", "database users' credentials"] },
  },
  3: {
    en: {
      prompt: "Which AWS service provides the keys used to encrypt Amazon Elastic Block Store (Amazon EBS) volumes?",
      note: "Amazon EBS integrates its encryption with AWS KMS. The key used for the volume can be AWS managed or customer managed, depending on the configuration.",
      options: {
        A: ["AWS Key Management Service (AWS KMS)", "EBS uses AWS KMS keys to protect the data keys used to encrypt volumes and snapshots."],
        B: ["AWS Config", "AWS Config records configurations and evaluates compliance. It can help detect volumes that do not satisfy an encryption policy."],
        C: ["AWS Systems Manager", "Systems Manager centralizes operational tasks and automation. AWS KMS provides the encryption keys that EBS uses."],
        D: ["AWS Certificate Manager (ACM)", "ACM provisions and manages TLS certificates to protect connections. AWS KMS manages keys for EBS volumes."],
      },
    },
    highlights: { "pt-BR": ["chaves usadas na criptografia", "volumes do Amazon Elastic Block Store"], en: ["keys used to encrypt", "Amazon Elastic Block Store (Amazon EBS) volumes"] },
  },
  4: {
    en: {
      prompt: "Which option lets users manage AWS resources through a graphical interface in a web browser?",
      note: "The AWS Management Console lets users browse services and operate resources in a web interface. The CLI and SDKs provide programmatic access.",
      options: {
        A: ["AWS Management Console", "The console provides a web interface with views for configuring and managing AWS services."],
        B: ["AWS Command Line Interface (AWS CLI)", "The CLI runs commands in a terminal and supports automating operations with scripts."],
        C: ["AWS Cloud9", "Cloud9 is a development environment accessible in a browser. The management console is the web interface dedicated to administering AWS services and resources."],
        D: ["AWS Software Development Kits (AWS SDKs)", "SDKs let application code call AWS service APIs."],
      },
    },
    highlights: { "pt-BR": ["interface gráfica no navegador"], en: ["graphical interface in a web browser"] },
  },
  5: {
    en: {
      prompt: "Which options are advantages of computing in the AWS Cloud?",
      note: "Aggregated customer demand lowers unit infrastructure costs. AWS Regions let companies deploy applications across geographies without building their own facilities.",
      options: {
        A: ["Overprovision resources to ensure capacity.", "Elasticity lets resources adjust to demand and reduces the need to keep excess capacity for peaks."],
        B: ["Trade variable expense for capital expense.", "Paying for consumption lets companies trade part of the upfront infrastructure investment for variable expenses."],
        C: ["Benefit from large economies of scale.", "Infrastructure serves aggregated usage from many customers. That scale helps lower the unit cost of resources provided on demand."],
        D: ["Go global in minutes.", "Using existing AWS Regions lets customers deploy workloads to new locations quickly and move applications closer to users."],
        E: ["Focus the team on managing the physical infrastructure.", "AWS runs the underlying hardware, which frees the team to work on applications and business outcomes."],
      },
    },
    highlights: { "pt-BR": ["vantagens da computação"], en: ["advantages of computing"] },
  },
  6: {
    en: {
      prompt: "Which benefit is demonstrated by an architecture that continues serving users when components fail, with minimal downtime?",
      note: "High availability describes the goal of keeping an application accessible. Redundancy across Availability Zones and failover can reduce downtime during failures.",
      options: {
        A: ["Scalability", "Scalability is a system's ability to adjust to different volumes of work."],
        B: ["High availability", "A highly available architecture minimizes user-visible interruptions. Redundant components and failover help it continue serving users during failures."],
        C: ["Agility", "Agility is the ability to provision resources quickly and shorten experimentation and delivery cycles."],
        D: ["Elasticity", "Elasticity automatically adjusts capacity in response to changes in demand. This scenario concerns continued service during failures."],
      },
    },
    highlights: { "pt-BR": ["componentes falham", "tempo de indisponibilidade mínimo"], en: ["components fail", "minimal downtime"] },
  },
  7: {
    en: {
      prompt: "A company needs to provision equivalent AWS infrastructure for development and production in a repeatable way. Which service meets this requirement?",
      note: "A CloudFormation template can define shared infrastructure for both environments. Parameters let the company adapt environment-specific settings.",
      options: {
        A: ["AWS Ground Station", "Ground Station lets users control satellite communications and receive data from the transmissions."],
        B: ["AWS CloudFormation", "CloudFormation provisions resources declared in a template and groups them into stacks. Reuse the same template to create a stack for each environment."],
        C: ["AWS IoT Device Defender", "IoT Device Defender audits IoT device configurations and monitors for unusual behavior."],
        D: ["AWS Shield", "Shield provides protection against distributed denial of service (DDoS) attacks."],
      },
    },
    highlights: { "pt-BR": ["de maneira repetível", "desenvolvimento e produção"], en: ["development and production", "in a repeatable way"] },
  },
  8: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is the customer's responsibility?",
      note: "AWS protects and maintains the underlying infrastructure. Customers manage the configuration of network controls available to their resources.",
      options: {
        A: ["Implement physical and environmental controls in AWS data centers.", "Physical security and environmental controls at AWS facilities are part of the infrastructure AWS operates."],
        B: ["Configure the networks and firewalls that protect account resources.", "Customers define network settings and rules for controls such as security groups and network ACLs to protect their resources."],
        C: ["Maintain security of the AWS Cloud infrastructure.", "AWS maintains the controls that protect the physical infrastructure and virtualization layer of its cloud."],
        D: ["Patch the operating system of Amazon RDS instances.", "AWS patches the operating system underlying its managed Amazon RDS database. Customers can set maintenance preferences and manage access and data."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada", "cabe ao cliente"], en: ["shared responsibility model", "customer's responsibility"] },
  },
  9: {
    en: {
      prompt: "A company operates highly available applications across multiple AWS Availability Zones and Regions. It needs stable global entry points and fast failover to healthy endpoints when failures occur. Which service meets this requirement?",
      note: "Global Accelerator exposes static anycast IP addresses and checks endpoint health. Traffic goes over the AWS global network to healthy endpoints.",
      options: {
        A: ["AWS Direct Connect", "Direct Connect establishes private or dedicated connectivity between a company's network and AWS. This scenario calls for a global entry point for application traffic."],
        B: ["AWS Global Accelerator", "Global Accelerator uses static global IP addresses and directs new connections to available endpoints, including endpoints in other Regions when endpoint health or traffic configuration requires it."],
        C: ["AWS Shield", "Shield helps protect applications against DDoS attacks. Routing users to healthy endpoints requires a traffic delivery and failover solution."],
        D: ["AWS WAF", "AWS WAF filters HTTP and HTTPS requests with rules. A routing service is needed to direct connections across Regions."],
      },
    },
    highlights: { "pt-BR": ["pontos de entrada globais estáveis", "failover rápido para endpoints saudáveis"], en: ["stable global entry points", "fast failover to healthy endpoints"] },
  },
  10: {
    en: {
      prompt: "Components of an e-commerce application need to send messages to one another. Messages should wait in a queue until the consuming component can process them. Which service should the company use?",
      note: "Amazon SQS decouples the components. A producer sends messages to a queue, and a consumer receives them when it has capacity to process them.",
      options: {
        A: ["Amazon Kinesis Data Streams", "Kinesis Data Streams handles continuous streams and lets consumers replay retained records. For tasks waiting in a message queue, choose SQS."],
        B: ["Amazon Simple Queue Service (Amazon SQS)", "Amazon SQS holds messages in a managed queue for asynchronous consumption. Components can send work even when consumers are busy."],
        C: ["AWS Auto Scaling", "AWS Auto Scaling adjusts capacity for supported resources based on metrics or scaling policies."],
        D: ["Elastic Load Balancing", "Elastic Load Balancing distributes traffic among healthy targets. Messages that need to wait for processing require queue storage."],
      },
    },
    highlights: { "pt-BR": ["aguardar em uma fila", "componente consumidor"], en: ["wait in a queue", "consuming component"] },
  },
  11: {
    en: {
      prompt: "Which options are benefits of consolidated billing in AWS Organizations?",
      note: "An organization consolidates payment for participating accounts and can combine eligible usage to reach discount tiers. If accounts have different AWS sellers of record, each seller issues a separate invoice.",
      options: {
        A: ["Volume discounts for combined eligible usage.", "Consolidated billing aggregates account usage for services with applicable volume pricing tiers."],
        B: ["One invoice that consolidates charges from multiple accounts.", "The management account receives a consolidated invoice for accounts with the same AWS seller of record and can still review individual costs."],
        C: ["Installment payment options.", "Consolidated billing combines charges across accounts. Installments depend on the applicable payment terms and products."],
        D: ["Custom cost and usage budget creation.", "AWS Budgets creates cost and usage budgets and supports alerts. Consolidated billing combines usage and invoices."],
        E: ["A small additional fee for using the feature.", "AWS Organizations consolidated billing is available at no additional charge. Consumed services still incur their normal charges."],
      },
    },
    highlights: { "pt-BR": ["cobrança consolidada"], en: ["consolidated billing"] },
  },
  12: {
    en: {
      prompt: "A company wants to review which general purpose buckets allow public or cross-account access through ACLs or policies in the Amazon S3 console. Which feature can show these findings?",
      note: "IAM Access Analyzer for S3 flags external access and identifies the configurations that allow it. The view requires an account-level external access analyzer in each relevant Region.",
      options: {
        A: ["Amazon S3 Multi-Region Access Points", "Multi-Region Access Points provide a global endpoint that routes requests to buckets in different Regions."],
        B: ["IAM Access Analyzer for S3", "The feature shows which general purpose buckets have external access in the S3 console and identifies the source and level of sharing, including applicable ACLs and policies."],
        C: ["Amazon S3 Storage Lens", "Storage Lens produces storage usage, activity, and protection metrics. Use Access Analyzer for S3 to identify the origin of public or cross-account permissions on a bucket."],
        D: ["AWS IAM Identity Center (formerly AWS Single Sign-On)", "IAM Identity Center centralizes workforce access to AWS accounts and applications. Reviewing a bucket's external permissions is an IAM Access Analyzer function."],
      },
    },
    highlights: { "pt-BR": ["no console do Amazon S3", "acesso público ou de outras contas"], en: ["public or cross-account access", "Amazon S3 console"] },
  },
  13: {
    en: {
      prompt: "Which AWS service is the best source to view and download compliance reports about AWS itself, such as independent audit reports?",
      note: "AWS Artifact provides compliance documentation for AWS services, such as applicable SOC reports and certifications, to help assess the provider's infrastructure.",
      options: {
        A: ["AWS Artifact", "AWS Artifact collects AWS compliance documents and reports and lets users download items that their account is permitted to access."],
        B: ["AWS Marketplace", "Marketplace is a catalog for finding and purchasing software, data, and other products from vendors."],
        C: ["Amazon Inspector", "Inspector identifies vulnerabilities in supported workloads. Its findings concern the security of scanned resources."],
        D: ["AWS Support", "AWS Support provides assistance and guidance. Artifact provides self-service access to compliance reports."],
      },
    },
    highlights: { "pt-BR": ["relatórios de conformidade sobre a própria AWS", "auditoria independentes"], en: ["compliance reports about AWS itself", "independent audit reports"] },
  },
  14: {
    en: {
      prompt: "A company wants to deliver its application's web content through edge locations close to end users worldwide. Which AWS service should it use?",
      note: "CloudFront distributes content from an origin, such as an S3 bucket or HTTP server. The scenario concerns delivery close to end users through a CDN. The application code can run at the origin.",
      options: {
        A: ["AWS AppSync", "AppSync offers managed APIs that connect applications to data sources. It supports access to application data through an API."],
        B: ["AWS Auto Scaling", "AWS Auto Scaling adjusts runtime resource capacity according to policies and demand. Delivery at edge sites requires a distribution network."],
        C: ["Amazon Route 53", "Route 53 provides DNS and routing policies. CloudFront delivers content to users, including from edge caches."],
        D: ["Amazon CloudFront", "CloudFront uses a global network of edge locations to deliver static and dynamic content with low latency."],
      },
    },
    highlights: { "pt-BR": ["entregar o conteúdo web", "locais de borda"], en: ["deliver its application's web content", "edge locations"] },
  },
  15: {
    en: {
      prompt: "Which service can improve public application network performance by accepting TCP or UDP connections at global static IP addresses and forwarding them over the AWS global network?",
      note: "Global Accelerator receives traffic at anycast IP addresses in edge locations and uses the AWS network to forward that traffic to application endpoints.",
      options: {
        A: ["AWS Transit Gateway", "Transit Gateway centralizes routing among VPCs and connected networks. Global Accelerator provides global entry points on anycast IP addresses for application users."],
        B: ["AWS Global Accelerator", "Global Accelerator provides static IP addresses and uses the AWS global network to improve the network path to application endpoints."],
        C: ["Amazon Virtual Private Cloud (Amazon VPC)", "A VPC provides an isolated virtual network in AWS where a company defines subnets, routes, and network controls."],
        D: ["VPC route table", "A route table specifies where traffic associated with a subnet or gateway goes. A global entry point requires a service that exposes the IP addresses."],
      },
    },
    highlights: { "pt-BR": ["conexões TCP ou UDP", "endereços IP estáticos globais"], en: ["TCP or UDP connections", "global static IP addresses"] },
  },
  16: {
    en: {
      prompt: "Which AWS service provides highly durable object storage?",
      note: "Amazon S3 stores data as objects in buckets. S3 Standard is designed for high durability, with data stored across multiple Availability Zones.",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block storage volumes for EC2 instances."],
        B: ["Amazon Simple Storage Service (Amazon S3)", "S3 is an object storage service. S3 Standard is designed for 99.999999999% annual durability."],
        C: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a shared file system accessible through the NFS protocol."],
        D: ["Amazon FSx", "Amazon FSx provides managed file systems such as Windows File Server and Lustre."],
      },
    },
    highlights: { "pt-BR": ["armazenamento de objetos", "alta durabilidade"], en: ["highly durable", "object storage"] },
  },
  17: {
    en: {
      prompt: "A company installs and operates its own database on Amazon EC2 instances. Under the shared responsibility model, which task is AWS responsible for?",
      note: "AWS maintains and patches the infrastructure that hosts EC2 instances, including the host operating system. The customer maintains the guest operating system and the database software it installed.",
      options: {
        A: ["Patch the underlying EC2 host operating system.", "The host operating system is part of the infrastructure operated and updated by AWS."],
        B: ["Configure database backups.", "Because the company operates its own database on EC2, it designs and runs the backup and recovery strategy."],
        C: ["Install the chosen guest operating system for the instance.", "The customer selects the machine image and manages the guest operating system for its workload."],
        D: ["Patch the database software installed on the instance.", "Self-managed database software is part of the workload that the customer operates."],
      },
    },
    highlights: { "pt-BR": ["seu próprio banco de dados", "qual tarefa cabe à AWS"], en: ["its own database", "which task is AWS responsible for"] },
  },
  18: {
    en: {
      prompt: "Which options are advantages of migrating on-premises workloads to the AWS Cloud?",
      note: "Capacity can follow demand, reducing the need to purchase infrastructure upfront. Pay-as-you-go pricing lets expenses follow resource consumption.",
      options: {
        A: ["Reduce the need to guess required capacity in advance.", "The company can provision resources according to demand and resize when workload volume changes."],
        B: ["Pay for resources as they are used, avoiding upfront purchases of on-premises infrastructure.", "Pay-as-you-go pricing links variable spending to service consumption and reduces the initial investment required in servers."],
        C: ["Have full control over physical infrastructure.", "AWS operates the physical infrastructure hosting the services. The customer operates the controls and resources under its responsibility."],
        D: ["Stop managing user access controls.", "The customer remains responsible for assigning and reviewing access permissions in its accounts and applications."],
        E: ["Transfer all security responsibility to AWS.", "Security is shared. AWS protects the provider infrastructure, and customers protect their data, access, and configurations according to the service used."],
      },
    },
    highlights: { "pt-BR": ["vantagens de migrar", "cargas de trabalho locais"], en: ["advantages of migrating", "on-premises workloads"] },
  },
  19: {
    en: {
      prompt: "A company needs hybrid storage. Its users must keep accessing files through on-premises shares and use scalable cloud storage on the backend. Which service meets this requirement?",
      note: "AWS Storage Gateway S3 File Gateway presents NFS or SMB shares and stores files in Amazon S3. Its local cache accelerates frequent access.",
      options: {
        A: ["AWS DataSync", "DataSync automates copying and synchronizing data between storage locations. Users in this scenario need ongoing access to the same file share."],
        B: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block volumes for EC2 instances. Integrating on-premises shares with cloud storage calls for a file gateway."],
        C: ["Amazon S3 Glacier storage classes", "S3 Glacier classes are for object archiving. Access to files through an on-premises share requires a network file interface."],
        D: ["AWS Storage Gateway", "AWS Storage Gateway connects on-premises environments to AWS storage. S3 File Gateway makes S3 objects available as files through on-premises shares."],
      },
    },
    highlights: { "pt-BR": ["armazenamento híbrido", "compartilhamentos locais"], en: ["hybrid storage", "on-premises shares"] },
  },
  20: {
    en: {
      prompt: "A company wants to compare estimated costs for different AWS usage scenarios before migrating its applications. Which tool meets this requirement?",
      note: "Enter planned resources, Region, and usage in AWS Pricing Calculator. Compare the estimated amounts across candidate architectures.",
      options: {
        A: ["AWS Pricing Calculator", "The tool estimates costs for AWS services and resources based on the specified configuration and usage."],
        B: ["Amazon CloudWatch", "CloudWatch collects metrics, logs, and alarms to track resource health and operations."],
        C: ["AWS Cost Explorer", "Cost Explorer analyzes recorded cost and usage data and projects future spend from that history. A new deployment scenario can be modeled in Pricing Calculator."],
        D: ["AWS Budgets", "AWS Budgets lets users set cost or usage targets and alerts them when thresholds are reached or forecast."],
      },
    },
    highlights: { "pt-BR": ["custo estimado", "antes de migrar"], en: ["estimated costs", "before migrating"] },
  },
  21: {
    en: {
      prompt: "A team wants to call AWS service operations directly from application code in a supported programming language. Which option meets this requirement?",
      note: "SDKs provide language-specific libraries with service clients, authentication, and configurable retries. Applications use those libraries to make AWS API calls.",
      options: {
        A: ["AWS Lambda", "Lambda is a function runtime environment. Code running on Lambda can use an SDK to call other services."],
        B: ["AWS Software Development Kits (AWS SDKs)", "SDKs expose AWS API operations in libraries for languages such as Python, Java, and JavaScript."],
        C: ["AWS CodeDeploy", "CodeDeploy automates deployment of application revisions to supported targets."],
        D: ["AWS Batch", "AWS Batch schedules and runs batch jobs. Calls made within job code can use an SDK."],
      },
    },
    highlights: { "pt-BR": ["diretamente a partir do código", "linguagem de programação compatível"], en: ["directly from application code", "supported programming language"] },
  },
  22: {
    en: {
      prompt: "Which practice represents an AWS Well-Architected Framework design principle for operational excellence?",
      note: "The Operational Excellence pillar guides teams to learn from operational events and metrics, including failures and successes, and use those lessons to improve procedures and systems.",
      options: {
        A: ["Reduce downtime by making rare changes in large increments.", "Small, frequent, reversible changes limit failure impact and make issues easier to diagnose and roll back."],
        B: ["Use a monolithic application design to centralize operations.", "Choose application design based on requirements. Loosely coupled dependencies tend to contain failure impact across components."],
        C: ["Learn from operational failures and use the lessons to improve.", "Operational excellence includes capturing what incidents teach and sharing lessons to improve processes and workloads."],
        D: ["Invest time in manually configuring infrastructure.", "Safe automation handles recurring actions consistently and reduces manual operational errors."],
      },
    },
    highlights: { "pt-BR": ["princípio de projeto", "excelência operacional"], en: ["design principle", "operational excellence"] },
  },
  23: {
    en: {
      prompt: "Which security principle calls for granting only the IAM permissions required to perform a task?",
      note: "Least privilege limits actions, resources, and conditions to the access needed for a task.",
      options: {
        A: ["Access as needed", "This is a generic description. The practice of limiting permissions to what the task requires is called least privilege."],
        B: ["Least-privilege access", "Least privilege grants only the permissions required for the task within the smallest applicable scope."],
        C: ["Restricted access", "A policy can restrict access and still grant more permissions than necessary. Least privilege limits access to what the task needs."],
        D: ["Symbolic access", "IAM uses policies and credentials to authorize actions. Least privilege is the practice of limiting these permissions."],
      },
    },
    highlights: { "pt-BR": ["somente as permissões necessárias"], en: ["only the IAM permissions required"] },
  },
  24: {
    en: {
      prompt: "Which feature acts as a firewall to control traffic entering and leaving a VPC subnet?",
      note: "A network ACL controls traffic at the subnet boundary. It has separate inbound and outbound rules that can allow or deny traffic.",
      options: {
        A: ["AWS WAF", "AWS WAF filters HTTP and HTTPS requests to supported web application resources."],
        B: ["AWS Firewall Manager", "Firewall Manager helps administer security policies across accounts. A network ACL is the mechanism that filters subnet traffic."],
        C: ["Network ACL", "A network ACL is associated with a subnet and applies separate stateless rules for inbound and outbound traffic."],
        D: ["Security group", "A security group controls traffic for associated resources, such as EC2 network interfaces, and tracks connection state."],
      },
    },
    highlights: { "pt-BR": ["tráfego que entra e sai", "sub-rede"], en: ["traffic entering and leaving", "VPC subnet"] },
  },
  25: {
    en: {
      prompt: "Which AWS service tracks and records changes to AWS resource configurations so they can be audited?",
      note: "AWS Config maintains the configuration history of monitored resources and can evaluate configurations against rules.",
      options: {
        A: ["AWS Config", "AWS Config records configurations of supported resources, tracks changes, and provides information for audits and compliance evaluations."],
        B: ["AWS Identity and Access Management (IAM)", "IAM manages identities and permissions. AWS Config keeps the configuration history of monitored resources."],
        C: ["AWS Shield", "Shield provides protection against distributed denial-of-service (DDoS) attacks."],
        D: ["Amazon Inspector", "Inspector assesses supported workloads for vulnerabilities. AWS Config is designed to maintain resource configuration history."],
      },
    },
    highlights: { "pt-BR": ["mudanças na configuração de recursos"], en: ["changes to AWS resource configurations"] },
  },
  26: {
    en: {
      prompt: "A company wants to run analytics queries in a data warehouse without provisioning or managing the compute infrastructure. Which AWS service meets this requirement?",
      note: "Amazon Redshift Serverless provides managed data warehouse capacity and scales compute resources to meet workload demand.",
      options: {
        A: ["Amazon Aurora", "Aurora is a MySQL- or PostgreSQL-compatible relational database. Aurora Serverless also focuses on the application's relational database."],
        B: ["Amazon RDS", "RDS operates managed relational databases. Redshift Serverless meets the specific analytics data warehouse requirement."],
        C: ["Amazon Redshift Serverless", "Redshift Serverless provisions and scales compute capacity to run SQL analytics in a data warehouse."],
        D: ["AWS Lambda", "Lambda runs function code. Redshift provides the capacity to store and query data in a data warehouse."],
      },
    },
    highlights: { "pt-BR": ["data warehouse", "sem provisionar nem gerenciar"], en: ["data warehouse", "without provisioning or managing"] },
  },
  27: {
    en: {
      prompt: "How can adopting the AWS Cloud help a company reduce costs?",
      note: "On-demand capacity helps reduce overprovisioning. Using AWS infrastructure also reduces expenses for building and maintaining company-owned facilities.",
      options: {
        A: ["AWS charges the same prices in all Regions.", "Price and availability can vary by Region and service. Cost comparisons should use the deployment Region."],
        B: ["AWS allows capacity to be adjusted on demand.", "Matching capacity to actual usage reduces overprovisioning and the associated expense."],
        C: ["AWS provides discounts for EC2 instances that remain idle for more than a week.", "Idleness alone does not change the charges for a running instance. An instance that continues to run is charged according to its purchase option."],
        D: ["AWS eliminates many costs of building and maintaining on-premises data centers.", "After migrating, the company uses AWS-operated data centers and can reduce investment and spending on its own facilities."],
        E: ["AWS does not charge for data sent from the AWS Cloud to the internet.", "Outbound data transfer may incur charges depending on the service, volume, Region, and applicable allowances."],
      },
    },
    highlights: { "pt-BR": ["ajudar uma empresa a reduzir custos"], en: ["help a company reduce costs"] },
  },
  28: {
    en: {
      prompt: "A company needs to grant users from one AWS account temporary access to resources in another account. These users do not yet have permissions in the target account. Which IAM feature should the company use?",
      note: "An IAM role in the target account defines resource access and allows authorized identities from the source account to assume it.",
      options: {
        A: ["IAM Access Analyzer", "Access Analyzer can identify external access granted by policies and help review it. The role grants temporary access."],
        B: ["IAM role", "The target account creates a role with a trust policy for the source and permissions for the resources. Authorized source users assume the role."],
        C: ["IAM tag", "Tags are attributes that can be evaluated by a policy. A tag alone does not grant cross-account access."],
        D: ["IAM group", "A group organizes users in one account. Temporary access to the target account can be delegated through a role."],
      },
    },
    highlights: { "pt-BR": ["acesso temporário", "recursos de outra conta"], en: ["temporary access", "resources in another account"] },
  },
  29: {
    en: {
      prompt: "Under the shared responsibility model, which task is AWS responsible for?",
      note: "AWS protects the physical infrastructure that runs the cloud, including data center physical and environmental controls.",
      options: {
        A: ["Configure outbound security group rules.", "AWS provides security groups. Customers configure traffic rules for their workloads."],
        B: ["Patch the guest operating system of an Amazon EC2 instance.", "On EC2, customers manage the guest operating system. AWS maintains the hardware and underlying infrastructure."],
        C: ["Manage the account's IAM permissions.", "Customers define the actions and resources their identities can access."],
        D: ["Maintain physical and environmental controls at AWS data centers.", "AWS operates the facilities that house the cloud infrastructure and is responsible for their physical and environmental controls."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada", "responsabilidade da AWS"], en: ["shared responsibility model", "AWS responsible for"] },
  },
  30: {
    en: {
      prompt: "A company wants to automate infrastructure as code (IaC) deployments and apply the same template to production stacks across multiple Regions. Which AWS service meets these requirements?",
      note: "CloudFormation uses declarative infrastructure templates. StackSets can create and update stacks from the same template across multiple Regions and accounts.",
      options: {
        A: ["Amazon CloudWatch", "CloudWatch monitors metrics, logs, and alarms. CloudFormation automates stack provisioning from templates."],
        B: ["AWS CloudFormation", "CloudFormation provisions resources described in a template. StackSets extends deployment to multiple Regions."],
        C: ["AWS Config", "AWS Config records and evaluates resource configurations. Provisioning resources from templates is a CloudFormation capability."],
        D: ["AWS Trusted Advisor", "Trusted Advisor provides recommendations about AWS environments. CloudFormation performs the infrastructure deployments."],
      },
    },
    highlights: { "pt-BR": ["infraestrutura como código", "pilhas de produção em várias Regiões"], en: ["infrastructure as code", "production stacks across multiple Regions"] },
  },
  31: {
    en: {
      prompt: "A company observes that its instances use only part of their provisioned capacity. Which AWS practice directly reduces this cost without changing the workload requirements?",
      note: "Rightsizing adjusts the type, size, or number of resources to the workload's observed needs.",
      options: {
        A: ["Rightsizing", "Reviewing usage metrics allows the company to select resources suited to the workload. Reducing unused capacity helps lower costs."],
        B: ["Caching", "Caching can reduce repeated work and improve performance. Rightsizing adjusts the capacity already provisioned."],
        C: ["Loose coupling", "Loose coupling reduces dependencies among components and limits the impact of failures."],
        D: ["Redundancy", "Redundant resources improve availability and recovery. Rightsizing matches paid capacity to usage."],
      },
    },
    highlights: { "pt-BR": ["apenas uma parte da capacidade provisionada"], en: ["only part of their provisioned capacity"] },
  },
  32: {
    en: {
      prompt: "A company uses third-party backup software to write 10 TB to a tape library. The on-premises environment has run out of space. Which AWS service can send future backups to AWS while keeping the tape-based workflow?",
      note: "Tape Gateway, a type of AWS Storage Gateway, presents a virtual tape library to compatible backup software and stores the data in AWS.",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)", "ECS orchestrates containers. Tape Gateway provides the virtual tape library interface."],
        B: ["AWS Lambda", "Lambda runs functions in response to events. Tape Gateway provides the tape interface expected by the backup software."],
        C: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block storage for EC2 instances. A virtual tape library is a Storage Gateway feature."],
        D: ["AWS Storage Gateway", "Tape Gateway emulates a tape library for compatible applications, which can continue writing backups to virtual tapes stored in AWS."],
      },
    },
    highlights: { "pt-BR": ["gravar 10 TB em uma biblioteca de fitas", "mantendo o fluxo de trabalho com fitas"], en: ["tape library", "keeping the tape-based workflow"] },
  },
  33: {
    en: {
      prompt: "A company wants to plan costs and usage, track reservation utilization and coverage, and receive custom alerts when its metrics cross configured thresholds. Which AWS tool meets these requirements?",
      note: "AWS Budgets provides cost, usage, and reservation budgets with notifications. Cost and usage alerts can warn about overruns, and reservation alerts can warn when utilization or coverage falls below a target.",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer analyzes spending, coverage, and trends. AWS Budgets provides the requested thresholds with notifications."],
        B: ["AWS Budgets", "AWS Budgets monitors cost and usage thresholds and can notify you when reservation utilization or coverage drops below the configured percentage."],
        C: ["Reserved Instance reports", "Reservation reports help analyze utilization and coverage. AWS Budgets configures alerts based on targets for those metrics."],
        D: ["AWS Cost and Usage Report", "The report exports detailed data for cost and usage analysis. Thresholds and notifications can be configured in AWS Budgets."],
      },
    },
    highlights: { "pt-BR": ["utilização e a cobertura de reservas", "alertas personalizados"], en: ["reservation utilization and coverage", "custom alerts"] },
  },
  34: {
    en: {
      prompt: "Which tasks are the customer's responsibility under the AWS shared responsibility model?",
      note: "Customers manage credentials for their identities and perform client-side encryption when they choose that model. AWS operates and protects the cloud infrastructure.",
      options: {
        A: ["Configure IAM credentials.", "The customer chooses how identities in the account authenticate and configures their credentials and permissions."],
        B: ["Physically secure AWS edge locations.", "Physical protection of AWS networks and edge locations is part of operating cloud infrastructure."],
        C: ["Establish AWS global infrastructure.", "AWS deploys and operates Regions, Availability Zones, and other facilities in its global infrastructure."],
        D: ["Perform client-side data encryption.", "When customers choose client-side encryption, their application encrypts the data before sending it to the service."],
        E: ["Directly apply maintenance patches to Amazon RDS DB instances.", "RDS applies managed maintenance. Customers can configure the window and choose when to apply eligible updates, depending on the engine."],
      },
    },
    highlights: { "pt-BR": ["responsabilidade do cliente", "responsabilidade compartilhada"], en: ["customer's responsibility", "shared responsibility model"] },
  },
  35: {
    en: {
      prompt: "A company needs to grant a new developer access to AWS with limited permissions. In this scenario, the company uses an IAM user with a password for console access. Which security practices should it follow?",
      note: "For an IAM user with a password, use a policy requiring a minimum length and grant only the access needed. The general recommendation for people accessing AWS is to use federation and temporary credentials.",
      options: {
        A: ["Configure an account password policy that requires a minimum length.", "An IAM password policy can enforce a minimum length for IAM user passwords in the account."],
        B: ["Configure a policy that prevents the developer from changing their password.", "Preventing a developer from changing their password is not a general security best practice. IAM supports self-service password changes under the account password policy."],
        C: ["Share the root user credentials with the developer.", "Protect root user credentials and use individual identities for everyday tasks."],
        D: ["Grant only the access required for the developer's job.", "Least privilege limits permissions to the operations and resources required for the developer's work."],
        E: ["Add the developer to the administrators group.", "Broad administrator permissions exceed the work scope described. Access should reflect assigned tasks."],
      },
    },
    highlights: { "pt-BR": ["usuário do IAM com senha", "permissões limitadas"], en: ["IAM user with a password", "limited permissions"] },
  },
  36: {
    en: {
      prompt: "A company runs interruption-intolerant workloads in several AWS accounts. Which feature combines usage across the organization's accounts to qualify for eligible volume discounts?",
      note: "AWS Organizations consolidated billing combines usage across member accounts for billing and volume discounts on eligible services.",
      options: {
        A: ["Spot Instances", "Spot discounts use spare capacity and allow interruptions. That conflicts with the continuity requirement and does not combine usage across accounts."],
        B: ["Resource tagging", "Cost allocation tags group charges by factors such as project or cost center. Consolidated billing combines usage across accounts."],
        C: ["Consolidated billing", "Organizations aggregates usage from member accounts. For services with eligible tiers, the combined volume can lead to better discounts."],
        D: ["Upfront pricing", "Upfront payment is an option for some commitments. Consolidated billing is the feature that combines usage across accounts."],
      },
    },
    highlights: { "pt-BR": ["combinar o uso", "descontos por volume elegíveis"], en: ["combines usage", "eligible volume discounts"] },
  },
  37: {
    en: {
      prompt: "Applications on Amazon EC2 instances need to call other AWS service APIs securely. Which feature grants the required permissions without storing long-term access keys on the instances?",
      note: "Associate an IAM role with the instance through an instance profile. Application code receives temporary credentials to call APIs according to the role's permissions.",
      options: {
        A: ["Security groups", "Security groups control network connectivity. An IAM role authorizes actions called by the application."],
        B: ["IAM roles", "The role associated with the instance provides temporary credentials that let the application access authorized services."],
        C: ["AWS Firewall Manager", "Firewall Manager centralizes network protection policy administration. The APIs use AWS identity credentials."],
        D: ["IAM user SSH keys", "SSH keys authenticate SSH connections in services that accept them. The EC2 application uses temporary credentials for AWS API calls."],
      },
    },
    highlights: { "pt-BR": ["chamar APIs de outros serviços", "sem guardar chaves de acesso de longo prazo"], en: ["call other AWS service APIs", "without storing long-term access keys"] },
  },
  38: {
    en: {
      prompt: "A company needs a fully managed Windows file server on AWS for Windows applications, with access to SMB shares. Which service meets this requirement?",
      note: "Amazon FSx for Windows File Server provides managed Windows file storage, SMB shares, and Microsoft Active Directory integration.",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)", "ECS runs and orchestrates containers. FSx for Windows File Server provides the managed SMB file service."],
        B: ["Amazon EMR", "EMR operates data processing and analytics workloads. Managed Windows file servers are part of Amazon FSx."],
        C: ["Amazon Elastic Kubernetes Service (Amazon EKS)", "EKS manages Kubernetes clusters for containerized applications. FSx for Windows File Server meets the Windows file storage requirement."],
        D: ["Amazon FSx for Windows File Server", "This Amazon FSx option provides a managed Windows file system with SMB access and Active Directory integration."],
      },
    },
    highlights: { "pt-BR": ["servidor de arquivos Windows totalmente gerenciado", "compartilhamentos SMB"], en: ["fully managed Windows file server", "SMB shares"] },
  },
  39: {
    en: {
      prompt: "A company wants to store files from an on-premises workload in Amazon S3 and continue accessing them over NFS. Which AWS Storage Gateway type meets these requirements?",
      note: "Amazon S3 File Gateway provides NFS shares backed by Amazon S3 object storage and a local cache for frequently accessed data.",
      options: {
        A: ["Amazon S3 File Gateway", "S3 File Gateway exposes an NFS interface and writes files as objects in an Amazon S3 bucket."],
        B: ["Amazon FSx File Gateway", "This gateway supports workloads that use SMB shares with Amazon FSx for Windows File Server. Since October 28, 2024, it has been available only to existing customers."],
        C: ["Tape Gateway", "Tape Gateway provides virtual tape libraries for backup applications."],
        D: ["Volume Gateway", "Volume Gateway exposes volumes as iSCSI block devices. S3-backed NFS shares are provided by S3 File Gateway."],
      },
    },
    highlights: { "pt-BR": ["armazenar no Amazon S3", "acessando-os por NFS"], en: ["store files from an on-premises workload in Amazon S3", "accessing them over NFS"] },
  },
  40: {
    en: {
      prompt: "A team needs to track activity across its AWS accounts and identify when an API call was made for a resource. Which service provides the record of these calls for auditing?",
      note: "AWS CloudTrail records AWS account activity. Events include details such as the operation, time, and identity associated with the request.",
      options: {
        A: ["AWS CloudTrail", "CloudTrail provides account activity events, including API calls. Trail event types can be selected based on the required coverage."],
        B: ["AWS Identity and Access Management (IAM)", "IAM manages identities and permissions. CloudTrail provides the API call history for auditing."],
        C: ["Amazon CloudWatch", "CloudWatch collects metrics, logs, and alarms and can receive CloudTrail logs. CloudTrail is the source of API call events."],
        D: ["Amazon Inspector", "Inspector evaluates resources for vulnerabilities. CloudTrail is the account activity auditing service."],
      },
    },
    highlights: { "pt-BR": ["quando uma chamada de API foi feita", "registro dessas chamadas"], en: ["when an API call was made", "record of these calls"] },
  },
  41: {
    en: {
      prompt: "An application on Amazon EC2 instances continuously processes files queued in Amazon SQS and needs to keep running. It has a steady baseline workload, and the company expects growth over the next several years. Of the options listed, which is the most cost-effective for this predictable usage?",
      note: "Savings Plans provide a discount on eligible usage in exchange for an hourly spend commitment over one or three years. The discount can apply to predictable usage without relying on Spot capacity.",
      options: {
        A: ["Spot Instances", "Spot Instances can be interrupted when AWS reclaims capacity. The application must keep running even when files are queued."],
        B: ["Savings Plans", "An hourly spend commitment can reduce eligible baseline usage cost. Savings Plans provide a billing discount and do not reserve capacity."],
        C: ["On-Demand Instances", "On-Demand avoids commitments and suits variable workloads. The baseline can benefit from the Savings Plans discount."],
        D: ["Dedicated Hosts", "Dedicated Hosts provide exclusive physical servers, useful for isolation or licensing requirements. This scenario calls for savings on steady usage."],
      },
    },
    highlights: { "pt-BR": ["precisa permanecer em execução", "volume mínimo de trabalho constante"], en: ["needs to keep running", "steady baseline workload"] },
  },
  42: {
    en: {
      prompt: "Which AWS service can use customer interaction data to generate personalized product recommendations?",
      note: "Amazon Personalize uses machine learning to generate item recommendations based on interactions, user information, and catalog data. The CLF-C02 guide lists o Amazon Personalize outside the exam scope, so this item is supplementary practice.",
      options: {
        A: ["Amazon Polly", "Polly converts text into speech using voice synthesis."],
        B: ["Amazon Comprehend", "Comprehend analyzes text to extract information such as entities and sentiment."],
        C: ["Amazon Personalize", "Personalize generates item recommendations and can tailor product selection to each customer's behavior."],
        D: ["Amazon Rekognition", "Rekognition analyzes images and videos to identify visual information."],
      },
    },
    highlights: { "pt-BR": ["interações de clientes", "recomendações personalizadas de produtos"], en: ["customer interaction data", "personalized product recommendations"] },
  },
  43: {
    en: {
      prompt: "While planning a migration, a company uses the six AWS Cloud Adoption Framework (AWS CAF) perspectives to identify capability gaps. Which transformation phase is it in?",
      note: "The Align phase identifies gaps across the six AWS CAF perspectives, considers dependencies across teams, and surfaces stakeholder challenges.",
      options: {
        A: ["Align", "The Align phase compares current and required capabilities and helps define transformation priorities."],
        B: ["Envision", "The Envision phase identifies transformation opportunities and desired business outcomes."],
        C: ["Scale", "The Scale phase expands successful pilots and seeks to sustain value across the organization."],
        D: ["Launch", "The Launch phase puts pilot initiatives into production to demonstrate value and inform later decisions."],
      },
    },
    highlights: { "pt-BR": ["seis perspectivas", "identificar lacunas de capacidade"], en: ["six AWS Cloud Adoption Framework (AWS CAF) perspectives", "identify capability gaps"] },
  },
  44: {
    en: {
      prompt: "A social media company wants to protect its web application from common threats, including attempted SQL injection and cross-site scripting (XSS). Which AWS service can inspect and block matching HTTP and HTTPS requests?",
      note: "AWS WAF is a web application firewall that can evaluate HTTP and HTTPS requests and block them when they match protection rules.",
      options: {
        A: ["Amazon GuardDuty", "GuardDuty detects threats and generates findings for investigation. AWS WAF filters web requests sent to the application."],
        B: ["Amazon Inspector", "Inspector assesses workloads to identify vulnerabilities. WAF blocks matching web requests in transit."],
        C: ["Amazon CloudWatch", "CloudWatch monitors metrics, logs, and alarms. WAF applies blocking rules to web traffic."],
        D: ["AWS WAF", "AWS WAF inspects web requests and can block those matching protection rules for threats such as SQL injection and XSS."],
      },
    },
    highlights: { "pt-BR": ["injeção de SQL e de script entre sites", "bloquear as solicitações HTTP e HTTPS"], en: ["SQL injection and cross-site scripting", "block matching HTTP and HTTPS requests"] },
  },
  45: {
    en: {
      prompt: "Which fully managed service automates the creation, testing, and maintenance of customized images for Amazon EC2 instances?",
      note: "EC2 Image Builder uses pipelines to apply components to a base image, validate the resulting image, and distribute updated AMIs.",
      options: {
        A: ["EC2 Image Builder", "The service automates building, validating, and updating custom images through pipelines."],
        B: ["AWS Launch Wizard", "Launch Wizard guides infrastructure provisioning for supported workloads."],
        C: ["Amazon Machine Image (AMI)", "An AMI contains the image and launch configuration for instances. It can be the output of an Image Builder pipeline."],
        D: ["AWS Elastic Beanstalk", "Elastic Beanstalk simplifies application deployment and provisions runtime infrastructure."],
      },
    },
    highlights: { "pt-BR": ["criação, os testes e a manutenção", "imagens personalizadas"], en: ["creation, testing, and maintenance", "customized images"] },
  },
  46: {
    en: {
      prompt: "Which AWS service performs automated, continuous assessment of software vulnerabilities on Amazon EC2 instances?",
      note: "Amazon Inspector scans supported EC2 instances for software package vulnerabilities and reassesses them when it detects relevant changes.",
      options: {
        A: ["Amazon Detective", "Detective collects data and relationships to investigate security findings."],
        B: ["Amazon Cognito", "Cognito provides authentication and identity management for application users."],
        C: ["Amazon Inspector", "Inspector automatically scans installed packages on supported EC2 instances and generates vulnerability findings."],
        D: ["Amazon GuardDuty", "GuardDuty analyzes data sources to detect suspicious activity and threats."],
      },
    },
    highlights: { "pt-BR": ["avaliação automatizada e contínua", "vulnerabilidades de software"], en: ["automated, continuous assessment", "software vulnerabilities"] },
  },
  47: {
    en: {
      prompt: "A company needs to run a weekly data process that requires five hours of continuous compute in a single run. Which AWS service provides compute for that run?",
      note: "Amazon EC2 provides instances that can run the process for all five hours. The limits for a single continuous Lambda execution are shorter than five hours. Durable workflows can orchestrate steps over a longer period.",
      options: {
        A: ["AWS CodeDeploy", "CodeDeploy automates deployment of new application versions to runtime environments."],
        B: ["AWS Lambda", "The continuous compute requirement exceeds the limit for a single Lambda execution."],
        C: ["AWS Wavelength", "Wavelength extends resources to the edge of telecommunications networks for latency-sensitive applications."],
        D: ["Amazon EC2", "An EC2 instance provides compute capacity for the entire process."],
      },
    },
    highlights: { "pt-BR": ["cinco horas", "uma única execução"], en: ["five hours", "a single run"] },
  },
  48: {
    en: {
      prompt: "Which feature captures information about inbound and outbound IP traffic on VPC network interfaces?",
      note: "VPC Flow Logs capture metadata about IP traffic flows and can deliver the records to destinations such as CloudWatch Logs and Amazon S3.",
      options: {
        A: ["VPC Flow Logs", "The feature collects information about network flows on monitored interfaces."],
        B: ["AWS CloudTrail", "CloudTrail records account activity and API calls, including VPC configuration changes."],
        C: ["AWS Identity and Access Management (IAM)", "IAM controls identities and permissions for AWS resources."],
        D: ["Amazon CloudWatch Logs", "CloudWatch Logs can store and query records delivered by the feature that captures the flows."],
      },
    },
    highlights: { "pt-BR": ["tráfego IP de entrada e de saída", "interfaces de rede"], en: ["inbound and outbound IP traffic", "network interfaces"] },
  },
  49: {
    en: {
      prompt: "A company wants to run containers on AWS. Its team wants to select and administer the host instances directly, install the container runtime, and schedule workloads without a managed orchestrator. Which service provides the compute capacity it needs?",
      note: "Amazon EC2 provides virtual machines on which the team administers the guest operating system and installs the runtime. It can run containers directly on those instances.",
      options: {
        A: ["Amazon EKS", "EKS provides a managed Kubernetes control plane. It can use self-managed EC2 nodes, but it still provides Kubernetes orchestration."],
        B: ["Amazon EC2", "EC2 provides virtual machines the team can configure and administer directly to host containers."],
        C: ["AWS Fargate", "Fargate provides container compute capacity and manages the host infrastructure."],
        D: ["Amazon ECS", "ECS orchestrates containers and can use EC2 for compute capacity."],
      },
    },
    highlights: { "pt-BR": ["administrar diretamente as instâncias hospedeiras", "sem um orquestrador gerenciado"], en: ["administer the host instances directly", "without a managed orchestrator"] },
  },
  50: {
    en: {
      prompt: "Which service allows a company to create AWS accounts, organize them into hierarchical groups, and apply policies to those groups?",
      note: "AWS Organizations groups accounts into organizational units and lets you attach policies to them. Applicable policies are inherited by members of the hierarchy.",
      options: {
        A: ["AWS CloudFormation", "CloudFormation provisions resources described in infrastructure-as-code templates."],
        B: ["AWS Identity and Access Management (IAM)", "IAM manages identities and permissions. IAM user groups and AWS account groups cover different scopes."],
        C: ["AWS Organizations", "Organizations centralizes the creation and management of accounts, organizational units, and policies."],
        D: ["AWS Trusted Advisor", "Trusted Advisor checks configurations and provides best-practice recommendations."],
      },
    },
    highlights: { "pt-BR": ["criar contas AWS", "aplicar políticas a esses grupos"], en: ["create AWS accounts", "apply policies to those groups"] },
  },
  51: {
    en: {
      prompt: "On-premises applications need to store and retrieve files in Amazon S3 through NFS or SMB file shares. Which AWS feature meets this requirement?",
      note: "Amazon S3 File Gateway exposes NFS or SMB file shares to on-premises applications and maps the files to objects in an S3 bucket.",
      options: {
        A: ["AWS Transfer Family", "Transfer Family offers transfer protocols such as SFTP, FTPS, FTP, and AS2."],
        B: ["Amazon S3 File Gateway", "The gateway exposes mountable NFS or SMB file shares backed by Amazon S3."],
        C: ["AWS DataSync", "DataSync automates copy tasks between storage locations, including transfers from NFS or SMB shares to S3."],
        D: ["AWS Snowball Edge", "Snowball Edge was designed for transfers and compute on physical devices in locations with limited connectivity."],
      },
    },
    highlights: { "pt-BR": ["Aplicações locais", "arquivos NFS ou SMB"], en: ["On-premises applications", "NFS or SMB file shares"] },
  },
  52: {
    en: {
      prompt: "A company needs to protect its web application against SQL injection requests. Which AWS service or feature can block those requests at the application layer?",
      note: "AWS WAF inspects HTTP and HTTPS requests and offers rules to identify and block suspected SQL injection requests.",
      options: {
        A: ["AWS WAF", "AWS WAF offers rules specifically for filtering SQL injection requests."],
        B: ["Network ACLs", "Network ACLs control traffic at the subnet level through network rules."],
        C: ["Security groups", "Security groups limit permitted traffic for associated resources."],
        D: ["AWS Certificate Manager (ACM)", "ACM provides and manages TLS certificates to secure connections."],
      },
    },
    highlights: { "pt-BR": ["injeção de SQL", "camada da aplicação"], en: ["SQL injection requests", "application layer"] },
  },
  53: {
    en: {
      prompt: "Which unified tool provides a consistent way to interact with AWS services from the command line?",
      note: "The AWS CLI uses a common interface to run operations across services. Commands can be used interactively or in automation scripts.",
      options: {
        A: ["AWS VPN", "AWS VPN supplies secure connectivity between networks or for remote clients."],
        B: ["AWS Cloud9", "Cloud9 is a development environment with a terminal where the AWS CLI can run."],
        C: ["Amazon ECS", "ECS orchestrates applications that run in containers."],
        D: ["AWS Command Line Interface (AWS CLI)", "The AWS CLI offers consistent commands for using APIs across multiple AWS services."],
      },
    },
    highlights: { "pt-BR": ["ferramenta unificada", "pela linha de comando"], en: ["unified tool", "from the command line"] },
  },
  54: {
    en: {
      prompt: "Which service evaluates an AWS environment and offers recommendations in areas such as cost optimization, performance, service quotas, fault tolerance, and security?",
      note: "AWS Trusted Advisor groups checks into categories such as cost, performance, quotas, fault tolerance, security, and operational excellence. The support plan determines access to specific checks.",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor checks evaluate the environment against best practices and identify opportunities for improvement."],
        B: ["AWS Service Catalog", "Service Catalog distributes approved products for users in an organization to provision."],
        C: ["AWS Shield", "Shield provides protection against distributed denial-of-service attacks."],
        D: ["AWS WAF", "AWS WAF filters web requests based on protection rules."],
      },
    },
    highlights: { "pt-BR": ["avalia o ambiente", "oferece recomendações"], en: ["evaluates an AWS environment", "offers recommendations"] },
  },
  55: {
    en: {
      prompt: "Which AWS Cloud Adoption Framework (AWS CAF) perspective includes configuration and patch management?",
      note: "The Operations perspective addresses workload health and availability. Configuration and patch management is one of its capabilities.",
      options: {
        A: ["Governance", "Governance includes capabilities such as risk, portfolio, and cloud financial management."],
        B: ["Operations", "Operations includes managing configurations and patches to keep workloads up to date."],
        C: ["Security", "Security includes capabilities such as protecting infrastructure and responding to security incidents."],
        D: ["Platform", "Platform includes capabilities such as platform architecture, platform engineering, and application deployment."],
      },
    },
    highlights: { "pt-BR": ["perspectiva do AWS Cloud Adoption Framework", "gerenciamento de configurações e patches"], en: ["AWS Cloud Adoption Framework (AWS CAF) perspective", "configuration and patch management"] },
  },
  56: {
    en: {
      prompt: "A company runs EC2 instances with steady and predictable use that must avoid interruptions when AWS reclaims capacity. It can make a one-year commitment to receive a discount and does not need dedicated physical servers. Which pricing options meet these requirements?",
      note: "Savings Plans lower the rate for eligible usage in exchange for an hourly spending commitment. Reserved Instances discount usage that matches the reservation. Both can reduce the rate for eligible On-Demand instance usage.",
      options: {
        A: ["Spot Instances", "EC2 can interrupt Spot Instances when it needs to reclaim the capacity they use."],
        B: ["Dedicated Hosts", "These are physical servers allocated for exclusive use. The hosting option addresses hardware isolation and licensing, and the scenario does not require dedicated servers."],
        C: ["Savings Plans", "They provide a discount on eligible usage when the company commits to an hourly spending amount."],
        D: ["On-Demand Instances", "Payment is based on usage without a discount for a long-term commitment."],
        E: ["Reserved Instances", "They provide a discount on eligible EC2 instance usage during the commitment term."],
      },
    },
    highlights: { "pt-BR": ["uso estável e previsível", "compromisso de um ano", "não precisa de servidores físicos dedicados"], en: ["steady and predictable use", "one-year commitment", "does not need dedicated physical servers"] },
  },
  57: {
    en: {
      prompt: "For an application running on Amazon EC2 instances, which task involves responsibilities for both AWS and the customer at different layers?",
      note: "Patch management is divided by layer. AWS updates the underlying infrastructure, and the customer patches the guest operating system and installed applications.",
      options: {
        A: ["Configuration of the EC2 guest operating system.", "Configuring this operating system is the customer's responsibility for EC2 instances."],
        B: ["Patch management.", "AWS patches the infrastructure it operates. The customer updates the guest operating system and its applications."],
        C: ["Selection and configuration of server-side encryption for the application's file system.", "In this EC2 scenario, the customer chooses and configures encryption for the application file system it administers."],
        D: ["Physical infrastructure security.", "AWS protects the physical facilities and hardware that support its services."],
      },
    },
    highlights: { "pt-BR": ["Amazon EC2", "em camadas diferentes"], en: ["Amazon EC2", "at different layers"] },
  },
  58: {
    en: {
      prompt: "When migrating on-premises workloads to AWS, a company wants to separate them by department and use one central bill to charge departments for their respective usage. Which options meet these requirements?",
      note: "One AWS account per department gives the workloads separate account boundaries. Consolidated billing combines costs in the management account and lets the company track member account usage for chargeback.",
      options: {
        A: ["Placement groups", "Placement groups control how EC2 instances are placed on underlying hardware."],
        B: ["Consolidated billing", "Consolidated billing combines organization charges in one bill and retains details by member account."],
        C: ["AWS Config", "AWS Config records resource configurations and can evaluate them against compliance rules."],
        D: ["Multiple AWS accounts", "The company can separate workloads into accounts by department and use the account as a cost dimension."],
        E: ["Edge locations", "Edge locations bring networking and content delivery services closer to users."],
      },
    },
    highlights: { "pt-BR": ["separá-las por departamento", "fatura central"], en: ["separate them by department", "one central bill"] },
  },
  59: {
    en: {
      prompt: "Under the shared responsibility model, which of these tasks does AWS perform on the virtualization infrastructure of Amazon EC2?",
      note: "The Nitro Hypervisor is part of the Amazon EC2 infrastructure that AWS maintains. The customer manages the guest operating system and the controls applied to its data and identities.",
      options: {
        A: ["Patch the guest operating system of EC2 instances.", "The customer maintains the guest operating system of its EC2 instances."],
        B: ["Apply updates to the Nitro Hypervisor.", "The hypervisor is a layer of the virtualization infrastructure that AWS operates and maintains."],
        C: ["Enable client-side encryption for S3 objects.", "The customer configures the application that encrypts the data before it sends the objects to Amazon S3."],
        D: ["Configure IAM policies that grant least privilege.", "The customer defines permissions for users, roles, and applications based on the actions they need."],
      },
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada", "infraestrutura de virtualização"], en: ["shared responsibility model", "virtualization infrastructure"] },
  },
  60: {
    en: {
      prompt: "Which AWS Cloud Adoption Framework (AWS CAF) capability belongs to the Business perspective?",
      note: "The Business perspective connects cloud investments to business outcomes. Data monetization is the capability of extracting measurable value from data.",
      options: {
        A: ["Culture evolution", "Culture evolution belongs to the People perspective."],
        B: ["Data monetization", "Data monetization is a Business capability that connects data usage to measurable outcomes."],
        C: ["Platform architecture", "Platform architecture belongs to the Platform perspective."],
        D: ["Event management", "Event management is an Operations capability."],
      },
    },
    highlights: { "pt-BR": ["capacidade do AWS Cloud Adoption Framework", "perspectiva de Negócios"], en: ["AWS Cloud Adoption Framework (AWS CAF) capability", "Business perspective"] },
  },
  61: {
    en: {
      prompt: "A company is considering upgrading from AWS Business Support+ to AWS Enterprise Support. Which additional benefit distinguishes Enterprise Support in this comparison?",
      note: "Enterprise Support includes a designated Technical Account Manager, or TAM, to support AWS strategy and operations. Business Support+ already offers Trusted Advisor checks, access to engineers, and contextual architectural guidance.",
      options: {
        A: ["A designated Technical Account Manager to help with operations and optimization.", "A designated TAM is an Enterprise Support benefit in this comparison."],
        B: ["The full set of AWS Trusted Advisor checks.", "Full access to the checks is available with both plans."],
        C: ["24/7 access to support engineers by phone, chat, or online channels.", "Both plans offer round-the-clock technical support through multiple channels, with different response times for critical cases."],
        D: ["Architectural guidance tailored to the company's use cases.", "Business Support+ already includes guidance based on use cases. Enterprise Support adds more in-depth consulting reviews of applications."],
      },
    },
    highlights: { "pt-BR": ["migrar do AWS Business Support+", "benefício adicional"], en: ["upgrading from AWS Business Support+", "additional benefit"] },
  },
  62: {
    en: {
      prompt: "Under which purchasing option can Amazon EC2 interrupt a running instance when it needs to reclaim compute capacity?",
      note: "Spot Instances use spare EC2 capacity at a discount. AWS can interrupt them to reclaim that capacity.",
      options: {
        A: ["Standard Reserved Instances", "A Standard Reserved Instance provides a discount for qualifying usage during the commitment term."],
        B: ["On-Demand Instances", "On-Demand charges based on usage without a commitment and is not subject to Spot capacity reclamation."],
        C: ["Convertible Reserved Instances", "A Convertible Reserved Instance provides a discount and lets the customer exchange the reservation configuration under its terms."],
        D: ["Spot Instances", "This option uses spare capacity and can be interrupted when that capacity is reclaimed."],
      },
    },
    highlights: { "pt-BR": ["interromper uma instância em execução", "recuperar a capacidade"], en: ["interrupt a running instance", "reclaim compute capacity"] },
  },
  63: {
    en: {
      prompt: "Which capabilities belong to the Security perspective of the AWS Cloud Adoption Framework (AWS CAF)?",
      note: "The Security perspective includes infrastructure protection and security incident response. The Operations perspective includes observability, availability and continuity, and handling operational incidents.",
      options: {
        A: ["Incident and problem management", "This Operations capability focuses on restoring services and investigating the causes of operational problems."],
        B: ["Availability and continuity management", "This Operations capability focuses on maintaining availability and planning service continuity."],
        C: ["Observability", "This Operations capability focuses on understanding workload health and behavior."],
        D: ["Infrastructure protection", "This Security capability focuses on protecting systems and services from risks and unauthorized access."],
        E: ["Security incident response", "This Security capability prepares the organization to detect, contain, and remediate security incidents."],
      },
    },
    highlights: { "pt-BR": ["perspectiva de Segurança", "AWS Cloud Adoption Framework"], en: ["Security perspective", "AWS Cloud Adoption Framework"] },
  },
  64: {
    en: {
      prompt: "A company expects continuous use of the same EC2 instance family in one Region for more than a year. Which option offers a rate lower than On-Demand pricing in exchange for an hourly spending commitment?",
      note: "EC2 Instance Savings Plans lower the rate for eligible use of an instance family in a given Region in exchange for an hourly spending commitment of one or three years.",
      options: {
        A: ["Amazon EC2 Auto Scaling", "Auto Scaling adjusts the number of instances according to capacity criteria. The rate depends on the pricing option selected for those instances."],
        B: ["Dedicated Hosts", "A Dedicated Host provides an exclusive physical server, commonly used for isolation and licensing requirements."],
        C: ["EC2 Instance Savings Plans", "This option discounts eligible usage in an EC2 instance family within a Region in exchange for an hourly spending commitment."],
        D: ["AWS Graviton processors", "Graviton is a processor platform that can improve price performance for compatible applications."],
      },
    },
    highlights: { "pt-BR": ["mesma família de instâncias EC2", "compromisso de gasto por hora"], en: ["same EC2 instance family", "hourly spending commitment"] },
  },
  65: {
    en: {
      prompt: "A company has idle CPU capacity when application demand falls. Which AWS Cloud characteristic lets it reduce capacity during those periods and increase it again as demand rises?",
      note: "Elasticity is adjusting capacity to meet demand. An EC2 Auto Scaling group can use average CPU utilization to add or remove instances automatically.",
      options: {
        A: ["Agility", "Agility allows resources to be provisioned and ideas to be tested quickly."],
        B: ["Elasticity", "Elasticity follows changes in demand by adding or releasing capacity as needed."],
        C: ["Durability", "Durability describes the ability to preserve data over time."],
        D: ["Reliability", "Reliability is a workload's ability to perform its intended function correctly and recover from failures."],
      },
    },
    highlights: { "pt-BR": ["capacidade de CPU ociosa", "aumentá-la novamente"], en: ["idle CPU capacity", "increase it again"] },
  },
};
