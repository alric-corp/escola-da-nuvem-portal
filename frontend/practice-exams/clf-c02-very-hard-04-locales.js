// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A team needs to store credentials for supported Amazon RDS and Amazon Redshift databases, schedule automatic rotation, and use the secret as an AWS AppConfig configuration source. Which service provides these capabilities?",
      options: {
        A: ["AWS Key Management Service (AWS KMS)","KMS controls keys used to protect secrets. KMS key rotation acts on cryptographic key material."],
        B: ["AWS Secrets Manager","It stores credentials and offers configurable rotation for supported databases, updating both the secret and the database."],
        C: ["AWS Artifact","It provides access to AWS compliance reports and agreements."],
        D: ["AWS Systems Manager Parameter Store","It stores encrypted parameters and can issue notifications through parameter policies. Coordinated updates to the database password would require external automation."],
      },
      note: "Secrets Manager can schedule rotation for supported databases. AppConfig can use the secret as a source, and a configuration deployment is needed to distribute the updated version. AWS AppConfig appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["credenciais de bancos de dados","rotação automática"], en: ["credentials for supported Amazon RDS","automatic rotation"] },
  },
  2: {
    en: {
      prompt: "A team needs to store cryptographic keys and perform encryption and digital signing in dedicated hardware security modules. Which service provides these modules in AWS?",
      options: {
        A: ["AWS Secrets Manager","It protects and manages application secrets such as database credentials, with API access."],
        B: ["AWS CloudHSM","It provides dedicated clusters that store keys and perform cryptographic operations using supported algorithms."],
        C: ["Amazon GuardDuty","It analyzes activity and other data sources to detect potential threats in AWS environments."],
        D: ["Amazon Inspector","It continuously assesses supported compute resources, such as EC2 instances and ECR images, for vulnerabilities."],
      },
      note: "CloudHSM provides single-tenant hardware security modules. The team controls cryptographic users and how keys are used in the cluster.",
    },
    highlights: { "pt-BR": ["chaves criptográficas","módulos de segurança de hardware dedicados"], en: ["cryptographic keys","dedicated hardware security modules"] },
  },
  3: {
    en: {
      prompt: "Users on several continents access an application with endpoints in AWS Regions. The team is assessing AWS Global Accelerator for the path between users and endpoints. Which benefit can it expect?",
      options: {
        A: ["Increase the processing capacity of EC2 instances.","The accelerator optimizes the route to the endpoint. Server capacity depends on instance sizing."],
        B: ["Reduce access latency by routing traffic over the AWS global network.","Traffic can enter the AWS network through an edge location near the user, which can reduce access latency."],
        C: ["Automatically apply discounts to server charges.","Global Accelerator handles network traffic. Compute discounts based on a commitment are handled by options such as Savings Plans."],
        D: ["Maintain a durable copy of application data.","The accelerator delivers traffic to endpoints. The application uses a storage service to preserve its data."],
      },
      note: "Static IP addresses provide the application's global entry point. After accepting traffic at the edge, the accelerator uses the AWS network to forward it to configured Regional endpoints.",
    },
    highlights: { "pt-BR": ["AWS Global Accelerator","caminho entre os usuários e os endpoints"], en: ["AWS Global Accelerator","path between users and endpoints"] },
  },
  4: {
    en: {
      prompt: "An organization wants employees to use a workforce identity to sign in to multiple AWS accounts from one portal. It also wants to federate access to AWS Client VPN with SAML. Which service provides centralized access for the workforce?",
      options: {
        A: ["AWS IAM Identity Center","It connects workforce identities to centralized access assignments and supports organization-configured SAML applications."],
        B: ["AWS Organizations","It groups and governs AWS accounts. IAM Identity Center uses the organization to manage account access assignments."],
        C: ["Amazon Cognito","It adds sign-up, sign-in, and access control for users of web and mobile applications."],
        D: ["AWS Systems Manager OpsCenter","It centralizes triage and tracking of operational issues through OpsItems."],
      },
      note: "IAM Identity Center centralizes workforce access assignments to accounts and applications. The SAML integration with Client VPN can be configured as a custom application.",
    },
    highlights: { "pt-BR": ["funcionários","várias contas AWS"], en: ["workforce identity","multiple AWS accounts"] },
  },
  5: {
    en: {
      prompt: "While documenting its AWS portfolio, a team needs to classify Amazon Redshift by its primary purpose. Which category should it use?",
      options: {
        A: ["Messaging and queues for distributed systems.","Queues such as those in Amazon SQS carry messages between application components."],
        B: ["Operational NoSQL database.","Services such as DynamoDB handle operations on keys and documents for applications."],
        C: ["Managed data warehouse for analytics.","Redshift distributes analytical work in parallel, including SQL queries used in reporting."],
        D: ["Relational database designed for application transaction processing.","Operational relational databases, such as those offered by Amazon RDS, commonly handle application transactions. Redshift specializes in analytics."],
      },
      note: "Redshift is a managed data warehouse for analyzing data with SQL and supporting reports and business intelligence tools.",
    },
    highlights: { "pt-BR": ["classificar o Amazon Redshift","propósito principal"], en: ["classify Amazon Redshift","primary purpose"] },
  },
  6: {
    en: {
      prompt: "A company wants to create encryption keys, control their use in applications, and integrate them with AWS services. It wants to use the provider's standard key store without operating a dedicated HSM cluster. Which service fits that model?",
      options: {
        A: ["AWS CloudHSM","CloudHSM provides dedicated clusters of cryptographic modules. The team has additional responsibilities for users, keys, and cluster configuration."],
        B: ["AWS Resource Access Manager","It allows sharing supported resource types with other accounts and organizational units."],
        C: ["AWS Key Management Service (AWS KMS)","It lets customers create keys and control their use with policies, with the standard key store and cryptographic operations managed by AWS."],
        D: ["AWS Systems Manager","It centralizes operational tasks such as node management. Features such as Parameter Store can use KMS keys to encrypt values."],
      },
      note: "AWS KMS provides keys for cryptographic operations and integrates with AWS services. AWS manages the standard key store, and custom key stores serve specialized requirements.",
    },
    highlights: { "pt-BR": ["chaves de criptografia","armazenamento de chaves padrão"], en: ["encryption keys","standard key store"] },
  },
  7: {
    en: {
      prompt: "An application uses an Amazon RDS DB instance and needs a standby replica that takes over automatically if the primary instance fails. Which feature should it configure?",
      options: {
        A: ["Amazon RDS read replica","A standard read replica distributes reads and can be promoted to a standalone instance. Automatic failover to a standby belongs to a Multi-AZ deployment."],
        B: ["DB instance snapshots","Snapshots are backups that can be used to restore a DB instance."],
        C: ["CloudWatch Database Insights","It presents metrics and performance information to monitor and troubleshoot the database workload."],
        D: ["Amazon RDS Multi-AZ DB instance deployment","RDS manages a synchronously replicated standby in another Availability Zone and can automatically transfer service after a failure."],
      },
      note: "In a Multi-AZ DB instance deployment, RDS maintains a standby in another Availability Zone and manages failover. The application may need to reconnect during the transition.",
    },
    highlights: { "pt-BR": ["réplica em espera","assuma automaticamente"], en: ["standby replica","takes over automatically"] },
  },
  8: {
    en: {
      prompt: "A company is evaluating AWS and has not opened an account yet. What can it already do using public cost planning tools?",
      options: {
        A: ["Estimate monthly spending for a planned AWS service configuration.","The public AWS Pricing Calculator generates estimates from usage assumptions and is accessible before creating an account."],
        B: ["Apply cost allocation tags to resources in the account.","To use tags in reports, an organization applies tags to its resources and activates cost allocation in the authenticated environment."],
        C: ["Make a usage commitment in exchange for compute discounts.","A Savings Plan purchase is made in an account. The company can estimate costs on the public website before buying."],
        D: ["Export reports of costs actually incurred by the account.","AWS Data Exports works with account billing and usage data when available."],
      },
      note: "The public Pricing Calculator estimates costs from the services, Regions, and usage inputs that you provide. The authenticated console offers a separate experience for AWS customers.",
    },
    highlights: { "pt-BR": ["ainda não abriu uma conta","planejamento de custos"], en: ["has not opened an account yet","cost planning tools"] },
  },
  9: {
    en: {
      prompt: "A company keeps frequently accessed data in S3 Standard. Which unit is used to calculate the storage portion for those objects, taking into account data volume and retention time?",
      options: {
        A: ["GB-month of storage.","Storage charges depend on the amount stored over the month and the storage class and Regional rates."],
        B: ["Distinct file type used in the bucket.","Storage pricing uses data volume and the chosen storage class. Files in different formats can use the same class."],
        C: ["Hours or seconds of use, regardless of data volume.","Time contributes to the calculation, but the unit also reflects data volume over that period."],
        D: ["Type of EC2 instance accessing the bucket.","Instance type affects Amazon EC2 charges. S3 storage is calculated by class, volume, and time."],
      },
      note: "S3 Standard storage pricing is expressed per GB-month. Requests such as GET and PUT and data transfer can incur separate charges.",
    },
    highlights: { "pt-BR": ["parcela do armazenamento","volume de dados e o período retido"], en: ["storage portion","data volume and retention time"] },
  },
  10: {
    en: {
      prompt: "A team will build an application without provisioning servers. It needs to run event-driven code and persist data in a managed key-value database. Which services meet these two needs? Select two.",
      options: {
        A: ["Amazon SageMaker AI","It offers machine learning capabilities, including serverless inference. That inference runs models, while the scenario calls for event-driven application code and key-value storage."],
        B: ["Amazon DynamoDB","It is a managed NoSQL key-value and document database suited to persisting application items."],
        C: ["AWS Lambda","It runs functions in response to events, with servers managed by AWS."],
        D: ["Amazon Elastic Container Registry (Amazon ECR)","It stores and distributes container images. A runtime service consumes those images to run the application."],
        E: ["Amazon RDS","It runs relational database engines. The scenario calls for a database built around a key-value model."],
      },
      note: "Lambda runs application logic in response to events, and DynamoDB persists items in tables that can be accessed by key.",
    },
    highlights: { "pt-BR": ["código acionado por eventos","banco gerenciado de chave-valor"], en: ["event-driven code","managed key-value database"] },
  },
  11: {
    en: {
      prompt: "A vendor needs to publish notifications to an Amazon SNS topic in a customer's AWS account. The team wants to delegate only the required permissions with temporary credentials. Which feature meets the requirement?",
      options: {
        A: ["IAM group","Groups simplify assigning permissions to IAM users. They are used to manage user membership."],
        B: ["IAM user","A user can have long-term credentials. The requested delegation uses credentials that expire when a session ends."],
        C: ["Service control policy (SCP)","An SCP sets limits on permissions that can be granted in the organization's member accounts. Permission policies grant access to the identity."],
        D: ["IAM role","An authorized external identity can assume the role and receive temporary credentials with session permissions."],
      },
      note: "An IAM role can trust an authorized vendor identity and grant only the required actions for the session.",
    },
    highlights: { "pt-BR": ["fornecedor","credenciais temporárias"], en: ["vendor","temporary credentials"] },
  },
  12: {
    en: {
      prompt: "A team stores frequently accessed objects and needs immediate reads. Which S3 storage classes can meet this requirement without data retrieval fees per GB read? Consider immediate-access tiers where a class has several tiers. Select two.",
      options: {
        A: ["S3 Glacier Deep Archive","Data must be restored before reading, and charges vary with the retrieval option."],
        B: ["S3 Standard","It provides immediate access to frequently used objects. Reading may incur a GET request charge, with no per-GB retrieval fee."],
        C: ["S3 Standard-IA","It suits infrequently accessed objects that need immediate reads and charges retrieval per GB of data read."],
        D: ["S3 Intelligent-Tiering","The automatic tiers support immediate reads without a per-GB retrieval fee. Optional asynchronous archive tiers require a restore."],
        E: ["S3 One Zone-IA","It stores infrequently accessed data in one Availability Zone and charges retrieval per GB read."],
      },
      note: "S3 Standard and the immediate-access tiers of S3 Intelligent-Tiering meet the scenario without a per-GB retrieval fee. Account for request fees, transfer, and applicable Intelligent-Tiering monitoring in the total cost.",
    },
    highlights: { "pt-BR": ["leitura imediata","cobrança de recuperação por GB lido"], en: ["immediate reads","data retrieval fees per GB read"] },
  },
  13: {
    en: {
      prompt: "A BI team wants to join sales and inventory tables and run recurring SQL aggregations across hundreds of terabytes of structured data. Which service provides a managed data warehouse that processes these queries in parallel?",
      options: {
        A: ["Amazon DynamoDB","It is a key-value and document database. PartiQL support enables SQL-compatible operations on items for table access patterns."],
        B: ["Amazon Neptune","Neptune handles graph queries, such as traversing connections between entities."],
        C: ["Amazon S3","S3 stores data lake objects. Complex analytical queries use a processing engine that reads the stored data."],
        D: ["Amazon Redshift","The data warehouse runs queries in parallel, including joins and aggregations over large volumes."],
      },
      note: "Redshift distributes analytical query processing and uses columnar storage to reduce read work when queries access some of the columns.",
    },
    highlights: { "pt-BR": ["agregações SQL recorrentes","processar essas consultas em paralelo"], en: ["recurring SQL aggregations","processes these queries in parallel"] },
  },
  14: {
    en: {
      prompt: "A team wants to manage its application's public name and answer queries about endpoint addresses. Which capabilities does Amazon Route 53 provide directly? Select two.",
      options: {
        A: ["Collect application CPU and memory metrics.","Operational metrics are collected and monitored in Amazon CloudWatch. Route 53 health monitoring serves DNS routing."],
        B: ["Register domain names.","Route 53 can register domains with supported extensions and manage domain registration."],
        C: ["Filter HTTP requests based on header content.","AWS WAF inspects HTTP requests on supported resources with configured rules. Route 53 answers name queries."],
        D: ["Administer an advanced DDoS protection subscription.","The advanced protection subscription belongs to AWS Shield Advanced, which can protect supported resources, including Route 53 hosted zones."],
        E: ["Answer DNS queries for hosted zones.","Route 53 DNS returns the configured records for the queried name, such as the IP address of an endpoint."],
      },
      note: "Route 53 can register a domain and host its DNS, returning records that direct clients to endpoints.",
    },
    highlights: { "pt-BR": ["nome público de sua aplicação","consultas sobre os endereços"], en: ["application's public name","queries about endpoint addresses"] },
  },
  15: {
    en: {
      prompt: "Several EC2 instances run a Windows application that relies on a centralized file share. The team needs access over SMB and native Windows file system features. Which service meets the requirement?",
      options: {
        A: ["Amazon FSx for Windows File Server","It provides managed SMB shares and Windows features, with concurrent access for supported clients."],
        B: ["Amazon S3","It stores objects in buckets accessed through an API. A Windows file share uses a different interface and protocol."],
        C: ["Amazon EFS","It provides a shared NFS file system, which uses a different protocol from the SMB required by the application."],
        D: ["Amazon EBS","It provides block volumes. Multi-Attach can attach supported volumes to multiple instances in the same zone, leaving write coordination to the application."],
      },
      note: "FSx for Windows File Server provides managed SMB shares that supported clients can access on EC2 instances and in other environments.",
    },
    highlights: { "pt-BR": ["compartilhamento de arquivos centralizado","protocolo SMB"], en: ["centralized file share","over SMB"] },
  },
  16: {
    en: {
      prompt: "A web application on Amazon EKS receives traffic through an Application Load Balancer. The team needs protection rules that evaluate IP addresses, HTTP headers, and request paths. Which service can apply these rules to the load balancer?",
      options: {
        A: ["AWS WAF","An AWS WAF web ACL evaluates request attributes and can allow, block, or count traffic based on its rules."],
        B: ["Security group","It controls allowed traffic for network resources with rules based on addresses, protocols, and ports."],
        C: ["AWS Trusted Advisor","It provides assessments and recommendations for AWS resources, including security checks."],
        D: ["VPC network ACL","It evaluates subnet traffic using network criteria such as addresses, protocols, and ports. Header and path conditions are evaluated at the HTTP layer."],
      },
      note: "AWS WAF uses a web ACL associated with the Application Load Balancer to evaluate HTTP requests using application-specific rules.",
    },
    highlights: { "pt-BR": ["cabeçalhos HTTP","caminhos das solicitações"], en: ["HTTP headers","request paths"] },
  },
  17: {
    en: {
      prompt: "A company received spam messages that appear to originate from AWS resources. Which team receives reports of abusive use of AWS infrastructure?",
      options: {
        A: ["Architecture support","Architecture support provides guidance on workload design and use of AWS services."],
        B: ["AWS Trust & Safety","The team handles reports about abusive use of resources hosted on AWS, including spam reports."],
        C: ["AWS Support API","This interface offers programmatic operations for managing support cases in eligible accounts."],
        D: ["Specialized billing and account support","Billing and account specialists advise customers on account administration and invoices."],
      },
      note: "AWS Trust & Safety receives and assesses reports of abusive use of AWS resources. The Amazon SES security guide points to the official channel for notifying AWS of the suspected abuse.",
    },
    highlights: { "pt-BR": ["origem em recursos da AWS","denúncias de uso abusivo"], en: ["originate from AWS resources","reports of abusive use"] },
  },
  18: {
    en: {
      prompt: "An S3 bucket holds internal documents in S3 Standard-IA. The team wants to prevent public policies or public access control lists from making the documents internet-accessible. Which S3 feature meets this requirement?",
      options: {
        A: ["S3 Block Public Access","The feature provides controls that restrict public grants from S3 policies and ACLs."],
        B: ["VPC network ACL","A network ACL applies traffic allow and deny rules at a subnet boundary."],
        C: ["Security group","A security group applies traffic rules to resources with associated network interfaces in the VPC."],
        D: ["VPC endpoint for S3","The endpoint provides a private path to S3 from the VPC. Public grants remain subject to S3 access controls."],
      },
      note: "S3 Block Public Access restricts public grants through policies and ACLs. Where bucket and account controls apply, S3 uses the most restrictive combination. Private access still depends on permissions.",
    },
    highlights: { "pt-BR": ["políticas públicas","listas de controle de acesso públicas"], en: ["public policies","public access control lists"] },
  },
  19: {
    en: {
      prompt: "A team received TLS certificates from an external authority for supported AWS HTTPS integrations. Which two services provide their own server certificate storage for this purpose?",
      options: {
        A: ["AWS Systems Manager","The service provides operational visibility and automates tasks across managed resources. Server certificate integrations use a supported certificate store."],
        B: ["AWS Certificate Manager (ACM)","ACM imports certificates with their matching private keys and deploys them to supported services."],
        C: ["AWS License Manager","The service manages software licensing rules and usage."],
        D: ["AWS Key Management Service (AWS KMS)","KMS creates and manages cryptographic keys. Server certificate deployment uses a compatible certificate store."],
        E: ["AWS Identity and Access Management (IAM)","IAM provides storage for third-party server certificates, with use recommended only when ACM does not support the required Region."],
      },
      note: "ACM is recommended for importing and managing certificates in supported Regions. The documentation retains IAM server certificate storage for cases that require HTTPS in a Region where ACM is unavailable.",
    },
    highlights: { "pt-BR": ["certificados TLS","integrações HTTPS compatíveis"], en: ["TLS certificates","supported AWS HTTPS integrations"] },
  },
  20: {
    en: {
      prompt: "During an online store migration, the technical team needs to set architectural standards, select compute and networking services, and modernize the foundation for running workloads. Which AWS CAF perspective addresses these capabilities?",
      options: {
        A: ["Governance","Governance guides coordination of initiatives and management of risks, benefits, and finances."],
        B: ["Platform","The perspective defines capabilities for designing, building, and modernizing the technical platform that supports workloads."],
        C: ["Business","The Business perspective helps align cloud investments with strategic organizational outcomes."],
        D: ["People","The People perspective addresses skills, culture, leadership, and change management."],
      },
      note: "The Platform perspective guides creation and modernization of the technical foundation for workloads. It includes capabilities such as platform architecture, platform engineering, and application modernization.",
    },
    highlights: { "pt-BR": ["padrões de arquitetura","modernizar a base"], en: ["architectural standards","modernize the foundation"] },
  },
  21: {
    en: {
      prompt: "A team already operates Amazon EKS clusters. It needs managed queues for batch jobs and a scheduler that runs them as pods on the clusters. Which service provides this orchestration?",
      options: {
        A: ["AWS Lambda","Lambda runs functions invoked by events. The scenario calls for a service that queues and schedules pods on EKS clusters."],
        B: ["AWS Batch","AWS Batch integrates job queues and job definitions with EKS compute environments, where it schedules jobs as pods."],
        C: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys and manages web application environments from code or supported containers."],
        D: ["AWS Fargate","Fargate supplies compute capacity for containers. Job queues and batch scheduling policies are AWS Batch capabilities."],
      },
      note: "AWS Batch can associate a compute environment with an existing EKS cluster. It accepts jobs into a queue, scales the nodes it manages, and places jobs into the cluster as pods.",
    },
    highlights: { "pt-BR": ["filas gerenciadas","execute em pods"], en: ["managed queues","runs them as pods"] },
  },
  22: {
    en: {
      prompt: "Before creating AWS resources, a team wants an official library of reference diagrams, guides, and examples organized by technical domain. Which resource is the recommended starting point?",
      options: {
        A: ["AWS Config","AWS Config records and evaluates resource configurations against rules."],
        B: ["AWS Trusted Advisor","Trusted Advisor evaluates the account environment and generates recommendations from checks."],
        C: ["AWS Organizations","The service organizes and governs multiple accounts, supports consolidated billing, and applies organizational policies."],
        D: ["AWS Architecture Center","The center collects architecture resources, with reference diagrams and guidance by technical domain."],
      },
      note: "The AWS Architecture Center brings together diagrams, examples, and technical guidance by topic. These resources help teams compare design patterns before deployment.",
    },
    highlights: { "pt-BR": ["biblioteca oficial","diagramas de referência"], en: ["official library","reference diagrams"] },
  },
  23: {
    en: {
      prompt: "An analyst needs to run SQL queries over Parquet files in an Amazon S3 bucket. The files must stay in the bucket, and the team wants to avoid provisioning query servers. Which service should she use?",
      options: {
        A: ["Amazon MemoryDB","MemoryDB is a durable in-memory database for applications that require low latency. Athena queries the files directly in S3."],
        B: ["AWS Step Functions","Step Functions coordinates workflow tasks and can invoke a query service. Athena is the SQL engine for this scenario."],
        C: ["Amazon Athena","The service queries files in S3 in formats such as Parquet without requiring the team to administer query servers."],
        D: ["Amazon SQS","SQS manages message queues to decouple distributed applications."],
      },
      note: "Amazon Athena runs SQL queries directly against data in S3. The team describes the file structure in catalog tables and leaves query infrastructure to the service.",
    },
    highlights: { "pt-BR": ["consultas SQL","evitar provisionar servidores"], en: ["SQL queries","avoid provisioning query servers"] },
  },
  24: {
    en: {
      prompt: "A company needs to connect its on-premises data center to resources in AWS. It is considering two ways to reach the cloud, a dedicated link or a network-to-network IPsec tunnel. Which two services correspond to those options?",
      options: {
        A: ["AWS Directory Service","The service provides managed directories and identity integration options. Joining networks requires separate connectivity."],
        B: ["AWS Direct Connect","Direct Connect establishes a dedicated network connection between customer infrastructure and AWS."],
        C: ["AWS Site-to-Site VPN","The service provides AWS-managed IPsec tunnels that connect the customer network to cloud resources."],
        D: ["AWS Transit Gateway","Transit Gateway centralizes routing among attached networks and accepts attachments, including VPNs. The link and tunnel correspond to dedicated connectivity services."],
        E: ["Amazon Connect Customer","The service provides a cloud contact center for customer support."],
      },
      note: "Direct Connect provides dedicated connectivity and Site-to-Site VPN connects networks through IPsec tunnels. A Transit Gateway can aggregate connections and route traffic between networks.",
    },
    highlights: { "pt-BR": ["enlace dedicado","túnel IPsec entre redes"], en: ["dedicated link","network-to-network IPsec tunnel"] },
  },
  25: {
    en: {
      prompt: "A company with EC2 instances needs continuous checks for known vulnerabilities in installed packages and broader account security recommendations, such as alerts about overly permissive security groups. Which two services meet these objectives together?",
      options: {
        A: ["Amazon Inspector","It scans packages on eligible EC2 instances for known vulnerabilities and keeps findings current."],
        B: ["Amazon MQ","Amazon MQ manages message brokers for communication between applications."],
        C: ["AWS Trusted Advisor","Trusted Advisor security checks flag configurations that merit changes, such as overly permissive network rules."],
        D: ["AWS CloudFormation","CloudFormation provisions resources from infrastructure-as-code templates."],
        E: ["AWS Systems Manager","Patch Manager administers updates and reports compliance with a patch baseline. The scenario calls for package vulnerability findings and environment recommendations."],
      },
      note: "Amazon Inspector scans packages on eligible instances and produces vulnerability findings. Trusted Advisor complements this with prescriptive checks of account settings and best practices.",
    },
    highlights: { "pt-BR": ["vulnerabilidades conhecidas em pacotes instalados","recomendações mais amplas de segurança"], en: ["known vulnerabilities in installed packages","broader account security recommendations"] },
  },
  26: {
    en: {
      prompt: "A company needs access to all AWS Trusted Advisor checks. Among the listed plans that provide the full set, which has the lowest minimum price published by AWS?",
      options: {
        A: ["Basic Support","The basic plan includes a subset of Trusted Advisor checks."],
        B: ["AWS Unified Operations","The plan gives access to the full set. Its published minimum is higher than that of Business Support+."],
        C: ["AWS Business Support+","The plan unlocks all checks and has the lowest published minimum among the eligible options listed."],
        D: ["AWS Enterprise Support","The plan includes all checks and Trusted Advisor Priority. Its minimum is higher than that of Business Support+."],
      },
      note: "Business Support+ unlocks the full set and has the lowest published minimum among the paid plans compared. Trusted Advisor Priority is an additional feature of higher tiers.",
    },
    highlights: { "pt-BR": ["todas as verificações","menor preço mínimo publicado"], en: ["all AWS Trusted Advisor checks","lowest minimum price published"] },
  },
  27: {
    en: {
      prompt: "Clients far from the Region of an Amazon S3 general purpose bucket transfer large files directly through the S3 API. Which feature provides an optimized endpoint for these long-distance transfers?",
      options: {
        A: ["S3 Transfer Acceleration","The feature accelerates long-distance transfers to and from supported buckets. The bucket name must be DNS compliant and contain no periods."],
        B: ["Elastic Load Balancing","The load balancer distributes application traffic to registered targets. Native acceleration of S3 API traffic is a bucket-level feature."],
        C: ["Amazon Kinesis Data Streams","Kinesis Data Streams ingests and retains streams of records for consumption and processing."],
        D: ["Amazon Route 53","Route 53 provides DNS services, domain registration, and health checks."],
      },
      note: "S3 Transfer Acceleration routes data through AWS edge locations and optimized network paths. Enable the feature on an eligible bucket and use the acceleration endpoint. The benefit depends on the route and workload.",
    },
    highlights: { "pt-BR": ["diretamente pela API do S3","transferências de longa distância"], en: ["directly through the S3 API","long-distance transfers"] },
  },
  28: {
    en: {
      prompt: "A team needs to run SQL queries over data files in Amazon S3 while leaving the files in the bucket. Some team members work with a Redshift data warehouse, and others prefer a standalone serverless tool. Which two features run these queries directly?",
      options: {
        A: ["Amazon Redshift Spectrum","Spectrum lets a Redshift query read external tables backed by structured or semistructured files in S3."],
        B: ["Amazon Neptune","Neptune is a managed database for querying graphs. Data import is distinct from running direct SQL queries on the files in S3."],
        C: ["Amazon Athena","Athena runs SQL queries directly against S3 objects once the corresponding table definitions are available."],
        D: ["Amazon ElastiCache","ElastiCache provides in-memory engines that speed up access to frequently requested application data."],
        E: ["Amazon MQ","Amazon MQ hosts message brokers that carry messages between applications."],
      },
      note: "Redshift Spectrum queries S3 files through external tables in Redshift. Athena provides a serverless SQL query engine that also analyzes the data in the bucket.",
    },
    highlights: { "pt-BR": ["data warehouse do Redshift","ferramenta independente sem servidor"], en: ["Redshift data warehouse","standalone serverless tool"] },
  },
  29: {
    en: {
      prompt: "A team wants to evaluate a workload using review questions and design principles organized into six pillars, including security, reliability, and sustainability. Which AWS resource defines this approach?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor uses checks on the account environment to recommend improvements."],
        B: ["AWS shared responsibility model","The model describes AWS and customer security responsibilities for the services used."],
        C: ["AWS Well-Architected Framework","The framework defines six pillars and provides guidance and questions for evaluating cloud workload architectures."],
        D: ["AWS reference architecture diagrams","The diagrams illustrate implementation patterns and offer examples of combining services for a scenario."],
      },
      note: "The AWS Well-Architected Framework organizes design principles and review questions into six pillars. Teams can use it to identify risks and evaluate improvements to a workload architecture.",
    },
    highlights: { "pt-BR": ["perguntas de revisão","seis pilares"], en: ["review questions","six pillars"] },
  },
  30: {
    en: {
      prompt: "A serverless application uses AWS Lambda functions in a distributed workflow. The team enabled tracing on the functions and wants to analyze sampled requests and step latency. Which service receives traces from this native integration?",
      options: {
        A: ["Amazon Macie","Macie identifies sensitive data in S3 objects and produces data security findings."],
        B: ["AWS Shield","Shield provides distributed denial-of-service protection for supported resources."],
        C: ["AWS X-Ray","The native Lambda integration sends segments for sampled invocations to X-Ray for request path analysis."],
        D: ["Amazon Inspector","Inspector scans eligible resources, including Lambda functions, for software vulnerabilities."],
      },
      note: "X-Ray traces let teams follow sampled requests and identify components that contribute latency or return errors. For code instrumentation, AWS recommends OpenTelemetry in line with the X-Ray SDK support timeline.",
    },
    highlights: { "pt-BR": ["amostras de requisições","rastros dessa integração nativa"], en: ["sampled requests","traces from this native integration"] },
  },
  31: {
    en: {
      prompt: "An application uses JMS to communicate with an Apache ActiveMQ broker. The team wants to retain that integration with a managed broker on AWS and provision it through the AWS CDK. Which service should it use?",
      options: {
        A: ["Amazon Simple Email Service (Amazon SES)","SES sends email and supports inbound email in compatible configurations."],
        B: ["Amazon MQ","Amazon MQ operates ActiveMQ brokers and supports clients using JMS. The broker resource is available in the AWS CDK."],
        C: ["Amazon EventBridge","EventBridge delivers events to targets through event buses and rules. ActiveMQ is available as a managed broker in Amazon MQ."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","SNS distributes messages published to topics to subscribers registered with the service."],
      },
      note: "Amazon MQ provides managed Apache ActiveMQ and RabbitMQ brokers. For ActiveMQ, the team can provision the broker using the AWS CDK CfnBroker construct and retain the protocol used by the application.",
    },
    highlights: { "pt-BR": ["broker Apache ActiveMQ","AWS CDK"], en: ["Apache ActiveMQ broker","AWS CDK"] },
  },
  32: {
    en: {
      prompt: "A development and production team wants to automatically detect known vulnerabilities in packages on EC2 instances and in container images in Amazon ECR. Which service provides this assessment?",
      options: {
        A: ["AWS WAF","WAF applies rules to web requests received by supported resources, such as an Application Load Balancer."],
        B: ["AWS Shield","Shield detects and mitigates distributed denial-of-service events against protected resources."],
        C: ["Amazon Inspector","Inspector scans packages on eligible EC2 instances and ECR images to identify known vulnerabilities."],
        D: ["AWS Config","AWS Config keeps configuration histories and evaluates resources against rules. A rule can check whether Inspector is enabled."],
      },
      note: "Amazon Inspector scans eligible resources after the relevant scan types are enabled. Scans compare software packages with known vulnerability information and produce findings for remediation.",
    },
    highlights: { "pt-BR": ["pacotes de instâncias EC2","imagens de contêiner"], en: ["packages on EC2 instances","container images"] },
  },
  33: {
    en: {
      prompt: "A team keeps registration files in Amazon S3 buckets. Which service can examine eligible objects and flag personal data, such as identity document and credit card numbers, using managed data identifiers?",
      options: {
        A: ["Amazon Macie","Macie offers sensitive data discovery for S3 objects. The selected managed data identifiers determine which patterns are detected."],
        B: ["Amazon OpenSearch Service","OpenSearch Service indexes, searches, and analyzes data. Macie discovers sensitive data directly in eligible object contents."],
        C: ["Amazon Rekognition","Rekognition analyzes images and videos. The requirement is to classify sensitive data in the S3 collection."],
        D: ["Amazon CloudWatch","CloudWatch Logs has policies to detect and mask data in events ingested by log groups. This scenario requires discovery in S3 objects."],
      },
      note: "Amazon Macie examines the contents of eligible objects in S3 buckets. Its managed data identifiers help recognize patterns in personal, financial, and other categories of data.",
    },
    highlights: { "pt-BR": ["examinar objetos elegíveis","identificadores gerenciados"], en: ["examine eligible objects","managed data identifiers"] },
  },
  34: {
    en: {
      prompt: "A company wants to visually build a workflow that validates files, calls supported Amazon Textract operations, and routes the results according to completed steps. Which option coordinates this processing across services?",
      options: {
        A: ["Amazon Rekognition","Rekognition provides image and video analysis. The workflow steps and decisions need an orchestration service."],
        B: ["Amazon API Gateway","API Gateway exposes and secures endpoints for client requests. The state machine coordinates what happens after the requests."],
        C: ["AWS Step Functions","Step Functions coordinates task and decision states. An AWS SDK integration can call supported Textract operations."],
        D: ["AWS Batch","AWS Batch manages queues and runs batch jobs. The scenario calls for a visual state machine to coordinate different services."],
      },
      note: "AWS Step Functions models execution as states, supports visual workflow design, and can call Textract operations through an AWS SDK integration.",
    },
    highlights: { "pt-BR": ["montar visualmente um fluxo","chame operações compatíveis do Amazon Textract"], en: ["visually build a workflow","calls supported Amazon Textract operations"] },
  },
  35: {
    en: {
      prompt: "A team wants to view AWS Health events affecting its account in the console. Among the plans shown, which option includes every plan that provides access to the AWS Health Dashboard?",
      options: {
        A: ["Basic Support, Business Support+, and Enterprise Support","All three include the dashboard. Unified Operations also provides it."],
        B: ["Business Support+, Enterprise Support, and Unified Operations","This option includes the paid plans. Basic Support also provides dashboard access."],
        C: ["Basic Support, Enterprise Support, and Unified Operations","Business Support+ also includes the dashboard and belongs in the complete list."],
        D: ["Basic Support, Business Support+, Enterprise Support, and Unified Operations","All four plans shown include AWS Health Dashboard for viewing events in the console."],
      },
      note: "AWS Health Dashboard is available with Basic Support and the three paid plans shown. Programmatic API access has separate plan requirements.",
    },
    highlights: { "pt-BR": ["eventos do AWS Health que afetam sua conta","todos os planos"], en: ["AWS Health events affecting its account","every plan"] },
  },
  36: {
    en: {
      prompt: "After completing recovery of a standalone AWS account, a team wants to strengthen authentication for the root user and existing IAM users who still sign in to the console with passwords. Which two controls satisfy this goal? Select two.",
      options: {
        A: ["Share root user access keys among administrators.","Root user access keys provide highly privileged access. Keep credentials controlled and avoid creating root user access keys."],
        B: ["Grant administrative permissions to every IAM user.","Least privilege limits the actions each identity can perform. Changing access permissions serves a different purpose from strengthening authentication."],
        C: ["Keep existing access keys indefinitely, including when exposure is suspected.","Long-term access keys require management and replacement when needed, especially after a possible exposure."],
        D: ["Protect root user sign-in with multi-factor authentication.","MFA adds an authentication factor to the root user's sign-in credentials."],
        E: ["Set strong password requirements for IAM users who sign in to the console.","The account password policy can enforce requirements such as minimum length. Its scope covers IAM user passwords."],
      },
      note: "Protect root access with MFA and limit the use of root credentials to tasks that require them. An account password policy sets console password requirements for the IAM users it covers.",
    },
    highlights: { "pt-BR": ["reforçar a autenticação do usuário raiz","usuários IAM existentes"], en: ["strengthen authentication for the root user","existing IAM users"] },
  },
  37: {
    en: {
      prompt: "An On-Demand EC2 instance is already running. It has only an EBS root volume configured for deletion on termination. In which state can the team leave it for several days and restart the same instance later, retaining EBS storage charges while pausing EC2 usage charges?",
      options: {
        A: ["Terminated","Termination permanently deletes the instance. The stated setting also deletes its EBS root volume."],
        B: ["Pending","Pending is a transition state. The instance uses it while preparing to run."],
        C: ["Stopped","In this state, the team can start the same instance later. EBS storage charges continue, while EC2 compute usage charges pause."],
        D: ["Running","Compute usage is billed while the instance runs, even if the application is idle."],
      },
      note: "Stopping the instance preserves the EBS root volume. Instance usage charges pause in the stopped state, while provisioned EBS storage continues to incur charges.",
    },
    highlights: { "pt-BR": ["retomar a mesma instância depois","suspendendo a cobrança pelo uso do EC2"], en: ["restart the same instance later","pausing EC2 usage charges"] },
  },
  38: {
    en: {
      prompt: "A team is documenting the scope of individual AWS resources. Which two resources are created in a specific Availability Zone? Select two.",
      options: {
        A: ["Amazon S3 general purpose bucket","Creating the bucket requires choosing a Region. A name in the global namespace still identifies a bucket placed in that Region."],
        B: ["Amazon EBS volume","A volume is provisioned in one zone. Instances that can attach it must be in that zone."],
        C: ["Amazon EC2 instance","An instance launches in one zone. Within a VPC, its subnet determines its launch zone."],
        D: ["Amazon Route 53 public hosted zone","A hosted zone contains DNS records for a domain. This concept is independent of the physical placement of an Availability Zone."],
        E: ["AWS IAM user","IAM provides identities at account scope. A user can receive permissions for resources in different zones and regions."],
      },
      note: "An EC2 instance and an EBS volume have zonal placement. To attach a volume to an instance, both must be in the same Availability Zone.",
    },
    highlights: { "pt-BR": ["recursos individuais","Zona de Disponibilidade específica"], en: ["individual AWS resources","specific Availability Zone"] },
  },
  39: {
    en: {
      prompt: "A company is following the AWS CAF cloud transformation journey. Its next step is to put its first pilots into production, measure business outcomes, and feed the lessons into the adoption plan. Which phase covers this work?",
      options: {
        A: ["Launch","Launch puts pilots into production to demonstrate incremental value and generate lessons."],
        B: ["Scale","Scale expands pilots already in production and seeks to sustain the results."],
        C: ["Envision","Envision identifies transformation opportunities and expected business outcomes."],
        D: ["Align","Align identifies capability gaps and cross-team dependencies before pilot implementation."],
      },
      note: "The Launch phase uses production pilots to demonstrate incremental value. The results help refine the approach before expanding adoption.",
    },
    highlights: { "pt-BR": ["iniciativas piloto em produção","medir os resultados de negócio"], en: ["first pilots into production","measure business outcomes"] },
  },
  40: {
    en: {
      prompt: "A company organizes its AWS accounts by business unit and wants to operate that structure from a management account. Which two capabilities does AWS Organizations directly provide? Select two.",
      options: {
        A: ["Administer Microsoft Active Directory users and group controls.","AWS Directory Service provides managed directory options. The Organizations account structure serves an AWS governance purpose."],
        B: ["Define IAM roles for the applications in each account.","Roles used by applications are defined in IAM. Organizations can provision organization-specific roles when managing accounts."],
        C: ["Manage governance policies applied across multiple accounts.","Organizations lets teams apply policies centrally to accounts and organizational units."],
        D: ["Automate creation and management of member accounts.","The management account can start creating new accounts within the organization through the console or API."],
        E: ["Record the history of API calls made by users and applications.","AWS CloudTrail records API events and offers trails that span an organization. CloudTrail handles collection of those events."],
      },
      note: "AWS Organizations centralizes account creation and organization. Policies applied to the organization root, organizational units, or accounts can establish governance controls.",
    },
    highlights: { "pt-BR": ["contas AWS por unidade de negócio","conta de gerenciamento"], en: ["AWS accounts by business unit","management account"] },
  },
  41: {
    en: {
      prompt: "Pilots on AWS are already running in production and have demonstrated measurable results. The company wants to expand the successful initiatives to more business units and sustain the benefits as adoption grows. Which AWS CAF phase covers this work?",
      options: {
        A: ["Align","Align addresses organizational dependencies, concerns, and capability gaps."],
        B: ["Envision","Envision establishes the initial connection between cloud opportunities and strategic outcomes."],
        C: ["Launch","Launch puts pilots into production and uses the results to guide next steps."],
        D: ["Scale","Scale expands the reach of successful pilots and seeks to sustain the benefits of the cloud investment."],
      },
      note: "Scale expands initiatives that have started in production and tracks whether the business benefits continue at the intended scope.",
    },
    highlights: { "pt-BR": ["já operam em produção","sustentar os benefícios"], en: ["already running in production","sustain the benefits"] },
  },
  42: {
    en: {
      prompt: "A governance team wants to prevent users and roles in an organizational unit's member accounts from using certain AWS services, even if an IAM policy in the account grants access. Which type of AWS Organizations control should it apply?",
      options: {
        A: ["Service control policy (SCP)","An SCP applied to the organizational unit can set the upper limit of actions available to users and roles in its member accounts."],
        B: ["IAM resource-based policy","A resource-based policy defines who can do what on a specific resource. The scenario requires an organization-level boundary for identities in member accounts."],
        C: ["AWS Secrets Manager","Secrets Manager stores secrets and supports rotation. The boundary on services identities can use is managed through organization policies."],
        D: ["AWS Systems Manager","Systems Manager organizes and automates operational tasks. Restricting the actions available in member accounts requires the relevant Organizations control."],
      },
      note: "An SCP limits the maximum permissions in the member accounts it applies to. IAM or resource policies still grant permissions. The management account is outside the scope of SCPs.",
    },
    highlights: { "pt-BR": ["contas-membro de uma unidade organizacional","política do IAM na conta conceder"], en: ["organizational unit's member accounts","an IAM policy in the account grants access"] },
  },
  43: {
    en: {
      prompt: "A company accepts an hourly spending commitment to lower the price of eligible On-Demand EC2 usage. It may change instance Region, family, size, operating system, and tenancy, so it wants the discount to follow those changes automatically. Which option meets the requirement?",
      options: {
        A: ["Compute Savings Plans","This plan follows changes to the Region, family, and other attributes of eligible instances according to the purchased commitment."],
        B: ["On-Demand Instances","The On-Demand model charges for usage without the spending commitment in the scenario. Rates follow the selected configuration."],
        C: ["Dedicated Hosts","Dedicated Hosts provide capacity on a dedicated physical server. Discount flexibility across Regions and configurations depends on a pricing model such as Compute Savings Plans."],
        D: ["Reserved Instances","Reserved Instances discount usage according to the attributes and scope of the reservation. Exchange options depend on the reservation class."],
      },
      note: "Compute Savings Plans apply discounted rates to eligible usage within the commitment, even when EC2 instance configurations and Regions change. Usage beyond the commitment follows the applicable rates.",
    },
    highlights: { "pt-BR": ["compromisso de gasto por hora","desconto acompanhe essas mudanças automaticamente"], en: ["hourly spending commitment","discount to follow those changes automatically"] },
  },
  44: {
    en: {
      prompt: "An application must operate in three AWS Regions. Under its continuity plan, the EC2 tier in each Region must remain available during the loss of a single Availability Zone, and the remaining Regions must be able to receive traffic after a Regional failure. Where should the team distribute instances?",
      options: {
        A: ["In one Availability Zone in a single Region.","This design concentrates instances in one zonal location. A failure in that zone can affect the entire tier."],
        B: ["Across multiple Availability Zones in each of the three Regions.","This placement provides alternate locations within each Region and in other Regions. Prepare traffic routing to use healthy destinations."],
        C: ["Across multiple Availability Zones in a single Region.","This design distributes capacity within one Region. Continuity during a Regional failure requires destinations in other Regions."],
        D: ["Across three Regions, with one Availability Zone per Region.","This design provides alternatives in other Regions. Loss of a Region's single selected zone removes that Region's local capacity."],
      },
      note: "Distributing the EC2 tier across multiple zones in each Region makes zonal and Regional redundancy possible. Continuity also depends on preparing application capacity, routing, and dependencies for failover.",
    },
    highlights: { "pt-BR": ["em três Regiões da AWS","perda de uma única Zona de Disponibilidade"], en: ["in three AWS Regions","loss of a single Availability Zone"] },
  },
  45: {
    en: {
      prompt: "An external legacy integration accepts only a long-term access key ID and secret access key. Which IAM entity can receive those dedicated credentials while the team plans a migration to temporary credentials?",
      options: {
        A: ["IAM user","An IAM user can receive an access key ID and secret access key. Its policy should allow only the operations the integration needs."],
        B: ["IAM user group","A group distributes permissions to its member users. Each user uses their own access credentials."],
        C: ["IAM role","Assuming a role produces temporary credentials that expire and include a session token."],
        D: ["IAM policy","A policy describes which actions an identity can take on resources. Authentication uses credentials associated with the identity."],
      },
      note: "IAM can issue long-term access keys for an IAM user. Use least privilege for the legacy integration and prefer temporary credentials through a role when the integration can adopt them.",
    },
    highlights: { "pt-BR": ["chave de acesso secreta de longa duração","credenciais dedicadas"], en: ["long-term access key ID and secret access key","dedicated credentials"] },
  },
  46: {
    en: {
      prompt: "A team uploads a web application to AWS Elastic Beanstalk and remains responsible for its code and application settings. AWS provisions the infrastructure, configures load balancing, and provides the runtime platform. Which model describes this division?",
      options: {
        A: ["Infrastructure as a service (IaaS)","In IaaS, the team has more control over infrastructure components such as virtual machines and their operating systems. The scenario uses an application environment provisioned by the service."],
        B: ["Platform as a service (PaaS)","The offering provides a runtime platform and handles provisioning, letting the team focus on deploying and configuring its application."],
        C: ["Function as a service (FaaS)","This model runs functions in response to invocations, as AWS Lambda does. The scenario describes deploying a web application into a supported environment."],
        D: ["Software as a service (SaaS)","The provider operates a complete application for the customer to use. In this scenario, the team develops and deploys its own application."],
      },
      note: "In PaaS, the provider supplies the application deployment environment and manages infrastructure tasks. With Elastic Beanstalk, the team supplies and configures the application on a supported platform.",
    },
    highlights: { "pt-BR": ["responsável pelo código","fornece a plataforma de execução"], en: ["responsible for its code","provides the runtime platform"] },
  },
  47: {
    en: {
      prompt: "A campaign system already sends product emails over SMTP. The team wants to keep using that protocol and version the sender identity configuration with the AWS CDK. Which service provides the sending endpoint?",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)","SQS stores messages in queues for applications to consume. A consumer can use SES for final delivery over SMTP."],
        B: ["Amazon Simple Email Service (Amazon SES)","SES offers an SMTP endpoint for email applications. The CDK can define the resource representing the sender identity to verify."],
        C: ["AWS Step Functions","Step Functions coordinates steps and can invoke services in a workflow. The SMTP endpoint belongs to the email sending service."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","An SNS topic can deliver notifications to subscribed addresses. Applications that send messages over SMTP use SES for that integration."],
      },
      note: "Amazon SES provides an SMTP interface for sending messages. The sender identity can be configured in a CloudFormation template using the AWS CDK.",
    },
    highlights: { "pt-BR": ["envia e-mails de produtos por SMTP","identidade remetente com o AWS CDK"], en: ["sends product emails over SMTP","sender identity configuration with the AWS CDK"] },
  },
  48: {
    en: {
      prompt: "A team is considering moving two existing applications to managed caches in Amazon ElastiCache. Which two options in this list are cache engines supported by the service? Select two.",
      options: {
        A: ["Serverless","Serverless is a managed deployment mode in which the team still selects a supported cache engine."],
        B: ["Redis OSS","ElastiCache offers supported Redis OSS versions. The team can select an engine version that meets its client requirements."],
        C: ["Apache Ignite","The ElastiCache engine catalog includes Valkey, Redis OSS, and Memcached."],
        D: ["Memcached","ElastiCache offers Memcached as an engine for in-memory caching."],
        E: ["Apache Kafka","Apache Kafka is an event streaming platform. On AWS, Amazon MSK manages Kafka clusters."],
      },
      note: "ElastiCache offers Valkey, Redis OSS, and Memcached. The supported engines in this list are Redis OSS and Memcached. Serverless is a way to deploy the cache.",
    },
    highlights: { "pt-BR": ["mecanismos de cache compatíveis","Amazon ElastiCache"], en: ["cache engines supported","Amazon ElastiCache"] },
  },
  49: {
    en: {
      prompt: "A team wants to check whether an availability incident has been published for a service in a specific Region without signing in to an AWS account. Which feature provides that public view?",
      options: {
        A: ["Amazon Simple Email Service (Amazon SES)","SES lets applications send and receive email. AWS publishes service status through AWS Health."],
        B: ["Amazon CloudWatch","CloudWatch monitors metrics, logs, and alarms for customer workloads. AWS Health maintains the public service status view."],
        C: ["AWS Health Dashboard","The public AWS Health Dashboard shows published service events and the affected Regions."],
        D: ["AWS Trusted Advisor","Trusted Advisor offers checks and recommendations for the account environment, including cost, security, and resilience."],
      },
      note: "The public view collects availability events published by AWS. Signing in also lets the team check events affecting its own resources.",
    },
    highlights: { "pt-BR": ["sem entrar em uma conta AWS","visão pública"], en: ["without signing in","public view"] },
  },
  50: {
    en: {
      prompt: "A team keeps the primary copy of its data in another system. For recreatable secondary copies in S3, stored for months and rarely read, it accepts a single Availability Zone and requires immediate reads. Among the options, which class meets these requirements with the lowest storage rate?",
      options: {
        A: ["S3 One Zone-IA","The class offers millisecond reads at a lower storage rate for infrequently accessed data. It stores objects in one zone and charges for data retrieval."],
        B: ["S3 Glacier Deep Archive","This class lowers long-term archive storage rates. Objects require a restore before access, and standard retrieval typically takes hours."],
        C: ["S3 Glacier Flexible Retrieval","This class is for long-term archives that can wait minutes or hours depending on the retrieval option."],
        D: ["S3 Standard","S3 Standard offers immediate access and multi-zone redundancy for general-purpose workloads. Of the options meeting the latency requirement, One Zone-IA has the lower storage rate."],
      },
      note: "Using one zone helps lower the storage rate, but loss of that zone can affect the copy. Keep an independent source so the data can be recreated.",
    },
    highlights: { "pt-BR": ["secundárias recriáveis","leitura imediata"], en: ["recreatable secondary copies","immediate reads"] },
  },
  51: {
    en: {
      prompt: "A startup needs to manage customer accounts for its web and mobile apps. The same service must support app-specific registration and sign-in with an external identity provider. Which service meets the requirement?",
      options: {
        A: ["AWS Identity and Access Management (IAM)","IAM governs identities and permissions for AWS resource access. A Cognito user pool can manage application end-user registration and sign-in."],
        B: ["Amazon Cognito","A Cognito user pool provides a directory and authentication for application customers. It can federate sign-in through supported social, SAML, or OIDC providers."],
        C: ["Amazon Macie","Macie helps discover sensitive data stored in S3 buckets."],
        D: ["AWS Artifact","Artifact provides access to AWS compliance reports and agreements."],
      },
      note: "Use a user pool for the application's directory and federation. Identity pools address a separate need, obtaining temporary credentials for AWS resource access.",
    },
    highlights: { "pt-BR": ["contas de clientes","provedor de identidade externo"], en: ["customer accounts","external identity provider"] },
  },
  52: {
    en: {
      prompt: "The finance team uses AWS Cost Explorer without enabling multi-year data. If sufficient usage data exists, how many months before the current month can be displayed by default?",
      options: {
        A: ["Up to 13 months","The default history covers up to 13 previous months plus data for the current month."],
        B: ["Up to 15 months","A period beyond 13 previous months requires multi-year history at monthly granularity, where available."],
        C: ["Up to 6 months","If enough data exists, the default view can go beyond six months."],
        D: ["Up to 3 months","Default history can cover more than a quarter. The visible period depends on the data available."],
      },
      note: "The default limit is up to 13 previous months plus the current one. Eligible accounts can enable up to 38 months of monthly multi-year data.",
    },
    highlights: { "pt-BR": ["meses anteriores ao atual","por padrão"], en: ["months before the current month","by default"] },
  },
  53: {
    en: {
      prompt: "A team will encrypt Amazon EBS volumes and wants to specify a customer-managed key for a supported SAP deployment through AWS Launch Wizard. Which service manages the key used for that encryption?",
      options: {
        A: ["AWS Shield","Shield provides protection against distributed denial-of-service attacks."],
        B: ["AWS WAF","WAF evaluates HTTP and HTTPS requests against filtering rules."],
        C: ["AWS Key Management Service (AWS KMS)","EBS uses AWS KMS to generate and protect data keys. Launch Wizard for SAP supports a customer-managed KMS key with the required permissions."],
        D: ["Server-side encryption with S3-managed keys (SSE-S3)","SSE-S3 is a way to encrypt objects in Amazon S3. EBS volumes use the KMS integration."],
      },
      note: "EBS encrypts volume data with a data key protected by a KMS key. In a supported deployment, the team can specify its own KMS key with an appropriate key policy. AWS Launch Wizard appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["volumes Amazon EBS","chave gerenciada pelo cliente"], en: ["Amazon EBS volumes","customer-managed key"] },
  },
  54: {
    en: {
      prompt: "An operations team needs to create technical cases and add messages through the AWS Support API. Among the listed plans, which meets the requirement at the lowest published minimum price?",
      options: {
        A: ["AWS Enterprise Support","Enterprise provides API access and adds capabilities such as a designated technical account manager, with a higher published minimum than Business Support+."],
        B: ["Basic Support","Basic includes account and billing assistance. The technical support case API requires an eligible plan."],
        C: ["AWS Unified Operations","Unified Operations includes the API and additional services for critical operations. Its published minimum price is higher than Business Support+."],
        D: ["AWS Business Support+","Of the plans providing AWS Support API access, Business Support+ has the lowest published minimum price."],
      },
      note: "Business Support+ lets the team automate opening and updating cases through the AWS Support API. Compare its minimum price with the other eligible plans.",
    },
    highlights: { "pt-BR": ["AWS Support API","menor preço mínimo publicado"], en: ["AWS Support API","lowest published minimum price"] },
  },
  55: {
    en: {
      prompt: "A company wants each team to deploy only approved infrastructure products available in its portfolio. Some definitions are authored with AWS CDK and synthesized into CloudFormation templates. Which service organizes the products and controls who can provision them?",
      options: {
        A: ["AWS Resource Access Manager","RAM shares supported resources across accounts. Service Catalog administers portfolios of launchable products."],
        B: ["AWS Security Token Service (AWS STS)","STS issues temporary credentials for authorized sessions."],
        C: ["Amazon Managed Grafana","Managed Grafana builds dashboards visualizing metrics, logs, and other operational data sources."],
        D: ["AWS Service Catalog","Service Catalog organizes products into portfolios and controls which identities can access and provision the options made available."],
      },
      note: "Publish approved templates as products and associate each portfolio with the identities that may use it. Configure the permissions restricting direct resource creation separately to meet the governance objective.",
    },
    highlights: { "pt-BR": ["produtos de infraestrutura aprovados","portfólio"], en: ["approved infrastructure products","portfolio"] },
  },
  56: {
    en: {
      prompt: "Two VPCs have non-overlapping CIDR ranges and require a direct connection over private IP addresses. The team wants a native feature without installing appliances or creating VPN tunnels. Which option meets the requirement?",
      options: {
        A: ["AWS Site-to-Site VPN","Site-to-Site VPN provides IPsec tunnels connecting networks. The scenario requires a direct VPC-to-VPC link without a VPN."],
        B: ["Amazon Connect Customer","Amazon Connect Customer provides contact center capabilities for customer interactions."],
        C: ["AWS Direct Connect","Direct Connect establishes dedicated connectivity between an external network and AWS. A direct connection between two VPCs is a peering use case."],
        D: ["VPC Peering","Peering connects two VPCs and routes private traffic between them using configured routes."],
      },
      note: "Create the peering connection and configure routes and traffic controls on the VPCs. The connection applies to that pair and does not provide transitive routing.",
    },
    highlights: { "pt-BR": ["faixas CIDR sem sobreposição","conexão direta"], en: ["non-overlapping CIDR ranges","direct connection"] },
  },
  57: {
    en: {
      prompt: "A company must generate cryptographic keys in single-tenant HSMs in its VPC. Operators must manage and use the keys directly with users authenticated to the HSM itself. Which service meets this requirement?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty analyzes activity sources to detect potential threats and suspicious behavior."],
        B: ["AWS Key Management Service (AWS KMS)","KMS manages keys through its API and integrations. A custom key store can use CloudHSM underneath, while direct administration using HSM users is performed in CloudHSM."],
        C: ["AWS CloudHSM","CloudHSM provides single-tenant modules and separate credentials for HSM administrative and cryptographic users."],
        D: ["Amazon S3","S3 stores objects and supports encryption, including with KMS keys. CloudHSM provides direct control of HSM users."],
      },
      note: "The decisive requirement is to administer cryptographic operations directly with HSM identities. IAM can govern administration of the AWS resources associated with the cluster.",
    },
    highlights: { "pt-BR": ["HSMs de locatário único","autenticados no próprio HSM"], en: ["single-tenant HSMs","authenticated to the HSM itself"] },
  },
  58: {
    en: {
      prompt: "A team needs to continuously ingest events from several applications and expose the same record stream to independent consumers with low latency. Which service supplies the input stream?",
      options: {
        A: ["AWS Glue","AWS Glue can perform streaming ETL using records from sources such as Kinesis. Kinesis Data Streams maintains the stream that accepts and exposes the records."],
        B: ["Amazon Kinesis Data Streams","Kinesis Data Streams continuously accepts records and lets independent applications read and process them as needed."],
        C: ["Amazon CloudWatch","CloudWatch collects operational data and can forward logs to streaming destinations. Kinesis provides a general-purpose input stream for producer applications."],
        D: ["AWS CloudTrail","CloudTrail records account activity and actions on AWS resources for auditing."],
      },
      note: "Producers write records to the stream, and each consumer can read them for its own processing. An application or ETL service implements the transformation logic.",
    },
    highlights: { "pt-BR": ["ingerir continuamente","consumidores independentes"], en: ["continuously ingest","independent consumers"] },
  },
  59: {
    en: {
      prompt: "A containerized application will be orchestrated with Amazon ECS. The team wants to specify CPU and memory per task and use serverless capacity without choosing EC2 instance types. Which compute option should it select?",
      options: {
        A: ["Amazon FSx","FSx provides managed file systems. Storage is a resource the application can use, while compute is the layer that runs its tasks."],
        B: ["Amazon ECS service scheduler","The scheduler orchestrates tasks and maintains the desired service state. A capacity option provides the compute on which tasks run."],
        C: ["AWS Fargate","Fargate is serverless capacity for ECS tasks. The team specifies task resources and AWS supplies the underlying compute."],
        D: ["Team-managed Amazon EC2 instances","Running tasks on self-managed EC2 gives the team control over the instances, including configuration choices and fleet maintenance."],
      },
      note: "ECS coordinates the tasks. Fargate is the capacity option that removes the need to provision a customer-managed fleet of instances.",
    },
    highlights: { "pt-BR": ["CPU e memória por tarefa","capacidade sem servidores"], en: ["CPU and memory per task","serverless capacity"] },
  },
  60: {
    en: {
      prompt: "An organization wants to centralize routing between multiple VPCs and its office networks. Each VPC and hybrid connection must attach to the same regional hub. Which service serves that role?",
      options: {
        A: ["AWS Direct Connect","Direct Connect delivers dedicated connectivity that can reach a hub through a supported integration. Transit Gateway supplies centralized routing between attachments."],
        B: ["AWS Client VPN","Client VPN connects remote users to a network. The requirement is to connect entire networks through a routing hub."],
        C: ["VPC Peering","Each peering connection links one pair of VPCs. It does not provide transitive routing across multiple peerings."],
        D: ["AWS Transit Gateway","Transit Gateway provides a central router for VPC attachments and supported hybrid connections."],
      },
      note: "Transit Gateway centralizes connectivity and route tables for attachments. On-premises networks can reach the hub through supported connections such as Site-to-Site VPN.",
    },
    highlights: { "pt-BR": ["roteamento entre várias VPCs","hub regional"], en: ["routing between multiple VPCs","regional hub"] },
  },
  61: {
    en: {
      prompt: "A company wants to use Microsoft Active Directory with applications on AWS. It is considering a managed cloud directory or connecting supported applications to its existing on-premises directory. Which service offers these options?",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides dedicated network connectivity. It can carry traffic to the directory, while Directory Service provides directory integration capabilities."],
        B: ["AWS Site-to-Site VPN","Site-to-Site VPN establishes tunnels between environments. The managed directory or directory connector is configured through Directory Service."],
        C: ["AWS Directory Service","The service offers AWS Managed Microsoft AD and options such as AD Connector to integrate supported applications with an existing directory."],
        D: ["Amazon Connect Customer","Amazon Connect Customer provides tools for operating a contact center and managing customer interactions."],
      },
      note: "Choose AWS Managed Microsoft AD when a directory managed in AWS is needed. Use a compatible integration option when the directory will remain on premises.",
    },
    highlights: { "pt-BR": ["diretório gerenciado na nuvem","diretório existente"], en: ["managed cloud directory","existing on-premises directory"] },
  },
  62: {
    en: {
      prompt: "A team needs a managed environment that executes a buildspec to compile code, run tests, and produce software artifacts. Which service directly performs this work?",
      options: {
        A: ["AWS CodeDeploy","CodeDeploy uses an application revision to automate deployment to supported environments."],
        B: ["AWS CodePipeline","CodePipeline orchestrates a sequence of actions, which can include a CodeBuild project to execute the buildspec."],
        C: ["AWS CodeBuild","CodeBuild executes the commands and phases in a buildspec in a managed environment. It can compile, test, and publish the resulting artifacts."],
        D: ["AWS CodeArtifact","CodeArtifact stores and distributes software packages and dependencies used in development and builds."],
      },
      note: "CodeBuild executes compilation and test steps. CodePipeline can invoke it as part of a continuous integration and delivery workflow.",
    },
    highlights: { "pt-BR": ["execute um buildspec","produzir artefatos"], en: ["executes a buildspec","produce software artifacts"] },
  },
  63: {
    en: {
      prompt: "A company wants to keep an S3 bucket private and deliver objects to viewers exclusively through an Amazon CloudFront distribution. The bucket is a supported S3 origin for authenticated requests. Which feature should be paired with an appropriate bucket policy?",
      options: {
        A: ["Server Name Indication (SNI)","SNI identifies the server name in TLS negotiation between the client and the distribution so the appropriate certificate can be selected."],
        B: ["Origin Access Control (OAC)","With OAC, CloudFront can sign requests to the origin. To limit access, the bucket policy grants the CloudFront service permission scoped to the authorized distribution."],
        C: ["Service Control Policy (SCP)","An SCP defines permissions boundaries in an organization. Origin access requires signing configuration and the bucket policy."],
        D: ["Session stickiness","Session stickiness routes related requests to the same load-balancer target. The requirement is to authenticate CloudFront requests to the origin."],
      },
      note: "Configure signing with OAC and grant the authorized distribution access in the bucket policy. Use the S3 bucket endpoint as the origin. Static website hosting uses a different endpoint type.",
    },
    highlights: { "pt-BR": ["bucket do S3 privado","política de bucket adequada"], en: ["keep an S3 bucket private","appropriate bucket policy"] },
  },
  64: {
    en: {
      prompt: "A team on AWS Business Support+ wants guidance on how services fit together for its use case. Which guidance capability appears in the official comparison for this plan?",
      options: {
        A: ["AWS Well-Architected architectural reviews included with the plan.","The plan includes contextual guidance. The comparison lists formal consultative reviews under higher tiers."],
        B: ["White-glove billing concierge team.","Business Support+ includes billing support. The comparison places white-glove billing concierge in Unified Operations."],
        C: ["Contextual architectural guidance for use cases.","Business Support+ provides guidance on how to combine AWS services for a particular workload or need."],
        D: ["Designated Technical Account Manager (TAM).","The comparison lists a designated TAM with Enterprise Support and Unified Operations."],
      },
      note: "Business Support+ offers contextual architectural guidance. The plan comparison identifies when a designated TAM or formal reviews are included.",
    },
    highlights: { "pt-BR": ["AWS Business Support+","caso de uso"], en: ["AWS Business Support+","use case"] },
  },
  65: {
    en: {
      prompt: "A web application runs EC2 instances in multiple Availability Zones within one Region. A load balancer can route requests to healthy instances if one zone becomes unavailable. Which benefit does this architecture directly improve?",
      options: {
        A: ["High availability","Distributing instances across zones lets the application continue handling traffic through healthy instances after a localized failure."],
        B: ["Security","Controls such as permissions, network isolation, and data protection address security requirements. Deploying across zones addresses infrastructure failures."],
        C: ["Agility","Agility comes from the speed of provisioning, testing changes, and delivering value. The scenario describes continued service amid failures."],
        D: ["Cost optimization","Cost optimization aligns spending with workload requirements. The cross-zone distribution in this scenario is designed to maintain service."],
      },
      note: "Redundancy across zones protects against localized failures when healthy capacity remains and the other application components also support recovery.",
    },
    highlights: { "pt-BR": ["várias Zonas de Disponibilidade","instâncias saudáveis"], en: ["multiple Availability Zones","healthy instances"] },
  },
};
