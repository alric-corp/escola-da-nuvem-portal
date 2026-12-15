// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A research group wants to use EC2 instances to run a scientific computation application that already has a fault tolerant architecture. The application needs high-performance hardware disks that provide fast I/O performance. As a Cloud Practitioner, which of the following storage options would you recommend as the MOST cost-effective solution?",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS)","EFS is mounted over NFS for shared file access. It does not provide a physical disk local to the EC2 host."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 stores objects and addresses them by key. It does not provide a local block device for fast disk I/O."],
        C: ["Amazon Elastic Block Store (EBS)","EBS exposes a durable block device to EC2 but the storage is separate from the host and billed independently. The scenario calls for locally attached working storage."],
        D: ["Instance Store","On a supported instance type, instance store exposes block devices backed by disks on the host, with no separate volume charge. The architecture must tolerate loss of the temporary data."],
      },
      note: "Use instance store on an instance type that provides it when the workload can reconstruct lost working data. The drives are local to the host and their cost is included in the instance price. Keep any data that must survive host loss in durable storage.",
    },
    highlights: { "pt-BR": ["arquitetura tolerante a falhas","discos físicos de alto desempenho","MELHOR custo-benefício"], en: ["fault tolerant architecture","high-performance hardware disks","MOST cost-effective"] },
  },
  2: {
    en: {
      prompt: "Which option is a common stakeholder role for the AWS Cloud Adoption Framework (AWS CAF) platform perspective? (Select two)",
      options: {
        A: ["Chief Data Officer (CDO)","The AWS CAF names the CDO in governance, where data and risk oversight are relevant. The platform stakeholder list does not specifically name that role."],
        B: ["Chief Product Officer (CPO)","Product management is a business-perspective capability. The platform perspective does not list the CPO among its typical stakeholders."],
        C: ["Chief Technology Officer (CTO)","The AWS CAF explicitly lists the CTO in the platform perspective. This role is also relevant to other perspectives."],
        D: ["Engineer","Engineers are named stakeholders because the platform perspective covers the design, implementation and operation of cloud environments."],
        E: ["Chief Information Officer (CIO)","The AWS CAF explicitly names the CIO under business and governance. It does not name the CIO in the list of typical platform stakeholders."],
      },
      note: "The platform perspective covers the architecture and engineering of the cloud environment used to deliver workloads. AWS CAF lists CTOs and engineers among its common participants. The lists describe typical participation and can overlap between perspectives.",
    },
    highlights: { "pt-BR": ["partes interessadas comuns","perspectiva de plataforma"], en: ["common stakeholder role","platform perspective"] },
  },
  3: {
    en: {
      prompt: "An Amazon EC2 workload will use the same instance configuration continuously for three years. Which of the following options for purchasing an EC2 Standard Reserved Instance (RI) covers that period with one commitment and typically provides the largest discount?",
      options: {
        A: ["All upfront payment option with the standard 1-year term","Paying the entire amount upfront can increase the discount for a given term. One year still leaves two years outside the initial commitment."],
        B: ["No upfront payment option with standard 1-year term","There is no initial payment, but the contracted recurring rate lasts one year. It does not cover three years in one purchase."],
        C: ["No upfront payment option with standard 3-years term","This matches the three-year duration. For a comparable offering with the same term, paying nothing upfront typically buys a smaller discount than paying a portion upfront."],
        D: ["Partial upfront payment option with standard 3-years term","This covers the full term. An upfront portion and the discounted recurring charge make up the effective price. It typically offers the better discount among the two three-year choices listed."],
      },
      note: "First check whether the commitment lasts the entire workload period, then compare effective rates for the same configuration. Among the quoted three-year terms, a partial upfront payment typically buys a larger discount than no upfront payment. Use current prices for the Region and instance configuration when making a purchase.",
    },
    highlights: { "pt-BR": ["mesma configuração de instância","continuamente por três anos","um único compromisso","maior desconto"], en: ["same instance configuration","continuously for three years","one commitment","largest discount"] },
  },
  4: {
    en: {
      prompt: "A unicorn startup is building an analytics application with support for a speech-based interface. The application will accept speech-based input from users and then convey results via speech. As a Cloud Practitioner, which solution would you recommend for the given use-case?",
      options: {
        A: ["Use Amazon Translate to convert speech to text for downstream analysis. Then use Amazon Polly to convey the text results via speech","Polly fits the output stage, but Translate expects text rather than input audio. Speech recognition is missing at the input stage."],
        B: ["Use Amazon Polly to convert speech to text for downstream analysis. Then use Amazon Translate to convey the text results via speech","Polly converts text to audio, the inverse of the input requirement. Translate would produce translated text, leaving speech output unsupported by this sequence."],
        C: ["Use Amazon Transcribe to convert speech to text for downstream analysis. Then use Amazon Polly to convey the text results via speech","Transcribe supplies text that the analytics application can process. Polly turns the application's result text back into speech."],
        D: ["Use Amazon Polly to convert speech to text for downstream analysis. Then use Amazon Transcribe to convey the text results via speech","Both services fit this scenario, but their roles are reversed. Transcribe accepts audio and Polly accepts text."],
      },
      note: "This pipeline needs two conversions. Amazon Transcribe turns the input audio into text for analysis, and Amazon Polly synthesizes spoken audio from the textual result. Amazon Translate performs a different operation by converting text between languages.",
    },
    highlights: { "pt-BR": ["receberá comandos falados","comunicará os resultados por voz"], en: ["accept speech-based input","convey results via speech"] },
  },
  5: {
    en: {
      prompt: "A company uses reserved EC2 instances across multiple units with each unit having its own AWS account. However, some of the units under-utilize their reserved instances while other units need more reserved instances. As a Cloud Practitioner, which of the following would you recommend as the most cost-optimal solution? In this question, sharing refers to applying unused Reserved Instance discounts to eligible usage in other accounts.",
      options: {
        A: ["Use AWS Systems Manager to manage AWS accounts of all units and then share the reserved EC2 instances amongst all units","Systems Manager helps operate nodes and automate maintenance across accounts. It does not control how the billing system applies RI discounts."],
        B: ["Use AWS Cost Explorer to manage AWS accounts of all units and then share the reserved EC2 instances amongst all units","Cost Explorer can show utilization and spending. Applying unused commitment discounts across accounts requires the sharing settings in consolidated billing."],
        C: ["Use AWS Trusted Advisor to manage AWS accounts of all units and then share the reserved EC2 instances amongst all units","Trusted Advisor provides optimization recommendations. Account organization and discount sharing are configured separately via Organizations and AWS Billing."],
        D: ["Use AWS Organizations to manage AWS accounts of all units and then share the reserved EC2 instances amongst all units","Organizations provides consolidated billing. In that organization, the management account controls sharing and which eligible accounts can benefit."],
      },
      note: "Bring the accounts under one organization with consolidated billing. The management account can configure RI discount sharing for eligible accounts. Eligible usage may benefit from the shared discount, while EC2 resources and any zonal capacity reservation stay distinct from that billing arrangement.",
    },
    highlights: { "pt-BR": ["cada uma com sua própria conta AWS","subutilizam suas reservas","uso elegível em outras contas"], en: ["each unit having its own AWS account","under-utilize their reserved instances","eligible usage in other accounts"] },
  },
  6: {
    en: {
      prompt: "A medical research startup wants to understand the compliance of AWS services concerning HIPAA guidelines. Which AWS service can be used to review the HIPAA compliance and governance-related documents on AWS?",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager stores, retrieves and rotates application secrets. It is not the repository for AWS audit reports or agreements."],
        B: ["AWS Artifact","Use Artifact to access AWS compliance reports and review agreements such as the HIPAA BAA."],
        C: ["AWS Trusted Advisor","Trusted Advisor assesses aspects of your AWS environment and returns recommendations. These checks do not provide the AWS compliance agreements requested here."],
        D: ["AWS Systems Manager","Systems Manager provides operational visibility and automation for your resources. The AWS compliance documentation comes from Artifact."],
      },
      note: "AWS Artifact centralizes AWS compliance documents and agreements, including access to the HIPAA Business Associate Addendum. Those materials help the company assess the AWS side of compliance. The company remains responsible for the design and controls of its own workload.",
    },
    highlights: { "pt-BR": ["diretrizes da HIPAA","consultar documentos relacionados à conformidade"], en: ["HIPAA guidelines","review the HIPAA compliance and governance-related documents"] },
  },
  7: {
    en: {
      prompt: "Which of the following are correct statements regarding the AWS Global Infrastructure, according to the AWS Regions and Availability Zones overview? (Select two)",
      options: {
        A: ["Each AWS Region consists of exactly two Availability Zones (AZ)","The overview describes a physical minimum of three AZs. An account having access to two AZs in a given Region does not make its underlying footprint exactly two."],
        B: ["Each AWS Region consists of two or more Edge Locations","Edge locations are part of the global delivery network and bring content closer to viewers. They are not the sites used to define the structure of a Region."],
        C: ["Each AWS Region consists of a minimum of three Availability Zones (AZ)","This is the physical design described by the overview. Separate infrastructure and connectivity between AZs allow customers to deploy across failure boundaries."],
        D: ["Each Availability Zone (AZ) consists of one or more discrete data centers","A single AZ can contain one data center or multiple data centers. The AZ is the unit exposed for workload placement."],
        E: ["Each Availability Zone (AZ) consists of two or more discrete data centers","The AWS definition allows a single data center per AZ. Having multiple sites within some AZs does not establish a two-site minimum."],
      },
      note: "A Region is a geographic area made up of separate Availability Zones. AWS describes each Region as having at least three AZs and defines an AZ as one or more discrete data centers. The number of AZs a specific account can use may differ from the Region's physical count.",
    },
    highlights: { "pt-BR": ["infraestrutura global da AWS","visão geral de Regiões e Zonas de Disponibilidade"], en: ["AWS Global Infrastructure","AWS Regions and Availability Zones overview"] },
  },
  8: {
    en: {
      prompt: "Which of the following statements are CORRECT regarding the AWS VPC service? (Select two)",
      options: {
        A: ["A Network Address Translation gateway (NAT gateway) is managed by AWS","AWS operates and maintains the gateway. The customer still configures how traffic reaches it, including relevant subnet routes."],
        B: ["A Security Group can have both allow and deny rules","Security group rules only allow specified traffic. When traffic is not permitted by the applicable rules, there is no explicit deny rule to configure."],
        C: ["A network access control list (network ACL) can have allow rules only","Together with allow rules, network ACLs support explicit deny rules evaluated in rule-number order."],
        D: ["A Security Group can have allow rules only","A security group permits traffic matching its allow rules and does not offer a separate deny action."],
        E: ["A Network Address Translation instance (NAT instance) is managed by AWS","A NAT instance is an EC2 instance that the customer must configure, update and maintain. A NAT gateway is the managed option."],
      },
      note: "Compare who operates NAT and where traffic rules apply. AWS manages NAT gateways, while customers maintain NAT instances. Security groups allow traffic through explicitly permitted paths, while network ACL rules can either allow or deny traffic at the subnet boundary.",
    },
    highlights: { "pt-BR": ["CORRETAS","serviço Amazon VPC","Selecione duas"], en: ["CORRECT","AWS VPC service","Select two"] },
  },
  9: {
    en: {
      prompt: "A data analytics company is running a proprietary batch analytics application on AWS and wants to use a storage service which would be accessed by hundreds of EC2 instances simultaneously to append data to existing files in a shared network file system. The company requires a standalone file system with no associated object storage bucket. As a Cloud Practitioner, which AWS service would you suggest for this use-case?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS is block storage. Multi-Attach allows up to 16 compatible Nitro instances in one AZ for supported volumes, and the workload must coordinate writes. That does not provide a managed network file system for hundreds of instances."],
        B: ["Instance Store","Instance store is temporary block storage tied to an individual EC2 host. Other instances do not mount it as one shared file system."],
        C: ["Amazon Elastic File System (Amazon EFS)","EFS provides a managed NFS file system that multiple instances can mount concurrently. Clients can use file operations, including appending data, to work with the same files."],
        D: ["Amazon Simple Storage Service (Amazon S3)","S3 Files offers shared NFS access and requires an associated S3 bucket. S3 Express One Zone also supports appending to objects in directory buckets through an object storage operation. The requirement for a standalone file system rules out both options."],
      },
      note: "This workload needs file semantics, many concurrent clients, and storage independent of a bucket. Amazon EFS provides a managed NFS file system that the fleet can mount. Applications still need to coordinate concurrent changes to the same file when data ordering matters.",
    },
    highlights: { "pt-BR": ["centenas de instâncias EC2 acessem simultaneamente","acrescentar dados ao final de arquivos existentes","sistema de arquivos de rede compartilhado","sem bucket de objetos associado"], en: ["hundreds of EC2 instances simultaneously","append data to existing files","shared network file system","no associated object storage bucket"] },
  },
  10: {
    en: {
      prompt: "Which of the following AWS services support reservations to optimize costs for virtual machine instances, relational database instances, or provisioned throughput in a key-value database? (Select three)",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","S3 is object storage with pricing based on storage classes and usage charges such as requests and retrieval. It does not provide the instance or key-value throughput reservations described."],
        B: ["Amazon Relational Database Service (Amazon RDS)","RDS offers discounted pricing for eligible DB instance usage through one- or three-year reserved DB instance commitments."],
        C: ["Amazon DocumentDB","DocumentDB is a document database, not a service for relational DB instances or reserved key-value throughput. Eligible DocumentDB usage can receive Database Savings Plans discounts."],
        D: ["Amazon DynamoDB","DynamoDB offers reserved provisioned read and write capacity units for eligible throughput. The commitment applies to the specified capacity and term, even if actual usage is lower."],
        E: ["AWS Lambda","Lambda can use Compute Savings Plans for eligible usage. Its provisioned concurrency prepares execution environments and is distinct from a discounted reservation for a VM, relational DB instance or key-value throughput."],
        F: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 Reserved Instances provide a billing discount for eligible instance usage in exchange for a term commitment. The regional offering does not reserve physical capacity."],
      },
      note: "The three mechanisms in scope are EC2 Reserved Instances, RDS reserved DB instances and DynamoDB reserved provisioned throughput. A Savings Plan is a commitment to spending per hour, which is a different way to get discounted pricing for eligible usage.",
    },
    highlights: { "pt-BR": ["reservas para otimizar custos","instâncias de máquinas virtuais","instâncias de banco de dados relacional","throughput provisionado em um banco de dados de chave-valor"], en: ["reservations to optimize costs","virtual machine instances","relational database instances","provisioned throughput in a key-value database"] },
  },
  11: {
    en: {
      prompt: "Which security service of AWS is enabled for all AWS customers, by default, at no additional cost?",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager is used for credentials and other secrets. The service charges for stored secrets and API calls, so it does not meet the default, no-additional-cost criteria."],
        B: ["AWS Shield Standard","The Standard tier applies automatically for AWS customers with no additional charge and mitigates common network and transport layer DDoS attacks."],
        C: ["AWS Shield Advanced","Advanced adds protections and visibility for eligible resources through a paid subscription. That is separate from the automatic Standard coverage."],
        D: ["AWS Web Application Firewall (AWS WAF)","AWS WAF evaluates HTTP requests using customer-configured web rules. Its own pricing includes charges for web ACLs, rules and requests."],
      },
      note: "AWS Shield Standard automatically provides a baseline defense against common network- and transport-layer distributed denial-of-service attacks. The AWS customer receives this protection without a separate subscription or charge.",
    },
    highlights: { "pt-BR": ["todos os clientes AWS","por padrão","sem custo adicional"], en: ["for all AWS customers","by default","at no additional cost"] },
  },
  12: {
    en: {
      prompt: "The DevOps team at an e-commerce company is trying to debug performance issues for its serverless application built using a microservices architecture. As a Cloud Practitioner, which AWS service would you recommend addressing this use-case?",
      options: {
        A: ["AWS CloudFormation","CloudFormation provisions AWS resources from templates. It can deploy tracing infrastructure but does not diagnose individual requests."],
        B: ["AWS Trusted Advisor","Trusted Advisor checks the AWS environment for optimization opportunities and risks. It does not trace a specific transaction between application components."],
        C: ["AWS X-Ray","X-Ray correlates trace segments for a request across services. The resulting trace shows which downstream calls contribute latency or return errors."],
        D: ["Amazon Pinpoint","Pinpoint's features address messaging, campaigns and customer engagement. They do not trace application requests across microservices."],
      },
      note: "Distributed traces follow a request through multiple services and show where it encounters latency or errors. AWS X-Ray collects those traces and exposes a service map. The AWS recommendation for new instrumentation is OpenTelemetry. The maintenance status of legacy SDKs is distinct from the tracing service.",
    },
    highlights: { "pt-BR": ["investigando problemas de desempenho","aplicação serverless","arquitetura de microsserviços"], en: ["debug performance issues","serverless application","microservices architecture"] },
  },
  13: {
    en: {
      prompt: "What are the advantages that AWS Cloud offers over a traditional on-premises IT infrastructure? (Select two)",
      options: {
        A: ["Trade capital expense for variable expense","Provisioning resources as needed shifts eligible infrastructure spending from an upfront purchase toward payment based on usage."],
        B: ["Provide lower latency to applications by maintaining servers on-premises","Physical proximity can matter for latency, but maintaining on-premises servers is not itself a benefit provided by AWS Cloud."],
        C: ["Eliminate guessing on your infrastructure capacity needs","Elastic provisioning lets you adjust deployed capacity as demand changes. This reduces the risk of committing to excess or insufficient resources in advance."],
        D: ["Make a capacity decision before deploying an application, to reduce costs","A fixed capacity decision can leave idle resources or fail to cover peaks. The cloud benefit being tested is the ability to adjust the provisioning after observing demand."],
        E: ["Increase speed and agility by keeping servers and other required resources ready before time in your data centers","Cloud agility comes from making infrastructure resources available on demand. The alternative describes preparing and maintaining an inventory in your own data centers."],
      },
      note: "Paying based on consumption reduces the need for large upfront purchases. The ability to increase or decrease resources in response to demand also reduces dependence on a capacity forecast made before deployment.",
    },
    highlights: { "pt-BR": ["vantagens a nuvem AWS oferece","infraestrutura de TI local tradicional"], en: ["advantages that AWS Cloud offers","traditional on-premises IT infrastructure"] },
  },
  14: {
    en: {
      prompt: "Which of the following entities applies patches to the underlying OS for Amazon Aurora?",
      options: {
        A: ["The AWS customer by using AWS Systems Manager","Patch Manager updates supported managed nodes, such as the customer's EC2 instances. Aurora database hosts are maintained through RDS, not registered as the customer's managed nodes."],
        B: ["The AWS customer by SSHing on the instances","Aurora offers a managed database endpoint; the customer does not open an SSH session to the underlying host to apply OS updates."],
        C: ["The AWS Product Team automatically","AWS applies patches to the OS through the managed service. Some required maintenance is automatically scheduled, and customers can initiate eligible actions early through RDS."],
        D: ["The AWS Support after receiving a request from the customer","The patching workflow belongs to the RDS managed service. A Support case is not the mechanism that applies operating-system updates to Aurora."],
      },
      note: "Amazon RDS applies operating-system maintenance to the Amazon Aurora infrastructure it manages. Customers can view maintenance actions and choose timing when options are offered. They do not administer the operating system of Aurora DB hosts.",
    },
    highlights: { "pt-BR": ["aplica as correções","sistema operacional subjacente","Amazon Aurora"], en: ["applies patches","underlying OS","Amazon Aurora"] },
  },
  15: {
    en: {
      prompt: "According to the AWS Shared Responsibility Model, which of the following are responsibilities of AWS? (Select two)",
      options: {
        A: ["Creating IAM role for accessing Amazon EC2 instances","Creating an IAM role and granting access are customer tasks. AWS secures and operates the IAM service used to configure that access."],
        B: ["Creating S3 bucket policies for appropriate user access","The customer decides who needs bucket access and sets a policy to enforce it. AWS operates the S3 service that evaluates those policies."],
        C: ["Enabling Multi Factor Authentication on AWS accounts in your organization","Customers register and manage MFA for their identities even where AWS requires MFA enrollment at sign-in."],
        D: ["Replacing faulty hardware of Amazon EC2 instances","Physical compute hardware sits on the AWS side of the responsibility boundary. AWS repairs or replaces hardware when required."],
        E: ["Operating the infrastructure layer, the operating system and the platform for the Amazon S3 service","AWS manages the S3 service stack. Customers interact with S3 endpoints and remain responsible for their data and access configuration."],
      },
      note: "AWS maintains the physical infrastructure behind EC2 and operates the platform behind an abstracted service such as S3. Customers decide which identities can access their resources and are responsible for their own access configuration.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","responsabilidades da AWS"], en: ["Shared Responsibility Model","responsibilities of AWS"] },
  },
  16: {
    en: {
      prompt: "Which of the following statements is CORRECT about Availability Zones (AZs) when comparing a single-AZ Amazon Elastic Block Store (EBS) volume without Multi-Attach with a Regional Amazon Elastic File System (Amazon EFS)?",
      options: {
        A: ["EBS volume can be attached to a single instance in the same Availability Zone (AZ) whereas EFS file system can be mounted on instances across multiple Availability Zones (AZ)","A single-AZ EBS volume without Multi-Attach can attach to one instance in its own AZ. A Regional EFS file system can serve clients across AZs through NFS mount targets."],
        B: ["EBS volume can be attached to one or more instances in multiple Availability Zones (AZ) and EFS file system can be mounted on instances across multiple Availability Zones (AZ)","The EFS portion applies to a Regional file system. Attaching EBS in two AZs requires a Multi-AZ configuration, which is outside the question's scope. Only its active replica serves reads and writes."],
        C: ["EBS volume can be attached to a single instance in the same Availability Zone (AZ) and EFS file system can only be mounted on instances in the same Availability Zone (AZ)","The EBS portion fits the question's scope. Regional EFS can serve clients in several AZs, so the EFS restriction is incorrect."],
        D: ["EBS volume can be attached to one or more instances in multiple Availability Zones (AZ) and EFS file system can be mounted on instances in the same Availability Zone (AZ)","An EFS client can mount the file system from the same AZ as a mount target. The single-AZ EBS volume in the question can attach only within its own AZ."],
      },
      note: "A single-AZ EBS volume can attach only in its own AZ. Multi-Attach allows compatible instances in that same AZ to share a supported volume. With EBS Multi-AZ, the replica in the second AZ remains on standby until failover. Regional EFS provides NFS access through mount targets in multiple AZs.",
    },
    highlights: { "pt-BR": ["Zonas de Disponibilidade (AZs)","de zona única","sem Multi-Attach","Amazon Elastic File System (Amazon EFS) Regional"], en: ["Availability Zones (AZs)","single-AZ","without Multi-Attach","Regional Amazon Elastic File System"] },
  },
  17: {
    en: {
      prompt: "A startup wants to provision an EC2 instance at the lowest possible cost for steady, long-term use of the same configuration. The instance must not be subject to Spot capacity interruptions. As a Cloud Practitioner, which of the following options would you recommend?",
      options: {
        A: ["EC2 Dedicated Host","A Dedicated Host allocates a physical server to one customer, which is useful for certain licensing or tenancy requirements absent here."],
        B: ["EC2 On-Demand Instance","On-Demand instances avoid Spot reclamation and do not require a commitment, but they are billed at regular rates unless covered by an applicable discount."],
        C: ["EC2 Spot Instance","EC2 can reclaim spare Spot capacity and interrupt the instance. The discount therefore conflicts with the continuity requirement."],
        D: ["EC2 Reserved Instance (RI)","The commitment discounts matching On-Demand usage. The instance runs as an On-Demand instance and is not interrupted as a consequence of Spot capacity reclamation."],
      },
      note: "For steady usage that matches the reservation, a one- or three-year EC2 Reserved Instance commitment can reduce On-Demand charges. The commitment is a billing benefit and does not prevent infrastructure failures or maintenance. Zonal Reserved Instances can additionally reserve capacity in a specified Availability Zone.",
    },
    highlights: { "pt-BR": ["menor custo possível","uso contínuo e de longo prazo da mesma configuração","não pode estar sujeita a interrupções por retomada de capacidade Spot"], en: ["lowest possible cost","steady, long-term use of the same configuration","must not be subject to Spot capacity interruptions"] },
  },
  18: {
    en: {
      prompt: "A company needs a storage solution for a project wherein long-lived data is predictably accessed about once a month and needs millisecond access when required. Which S3 storage class is designed to optimize storage costs for this use case?",
      options: {
        A: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","Standard-IA is designed for long-lived, infrequently accessed data with millisecond access. S3 applies a 30-day minimum storage duration and per-GB retrieval charges."],
        B: ["Amazon S3 Intelligent-Tiering (S3 Intelligent-Tiering)","This class automatically moves eligible objects between access tiers. It is designed for changing or unknown patterns and normally adds per-object monitoring fees for eligible objects."],
        C: ["Amazon S3 Glacier Flexible Retrieval (S3 Glacier Flexible Retrieval)","Flexible Retrieval is an archive class. Objects must be restored before they can be accessed, and restoration times do not meet a millisecond requirement. S3 Glacier Instant Retrieval is a separate class."],
        D: ["Amazon S3 Standard","S3 Standard offers millisecond access, but its storage and retrieval pricing is designed for frequently accessed data."],
      },
      note: "S3 Standard-IA is designed for infrequently accessed data that still needs millisecond access. Its lower storage charge is traded for a retrieval fee and minimum billable thresholds. The least expensive bill in practice depends on object size, Region, storage duration and the number of reads.",
    },
    highlights: { "pt-BR": ["dados de longa duração","de forma previsível, aproximadamente uma vez por mês","disponíveis em milissegundos","otimizar o custo de armazenamento"], en: ["long-lived data","predictably accessed about once a month","millisecond access","optimize storage costs"] },
  },
  19: {
    en: {
      prompt: "A multi-national company has just moved its infrastructure from its on-premises data center to AWS Cloud. As part of the shared responsibility model, AWS is responsible for which of the following?",
      options: {
        A: ["Physical and Environmental controls","AWS operates datacenters and provides controls such as access to the physical facilities, power and environmental conditions. The customer inherits these controls."],
        B: ["Patching guest OS","For customer-managed EC2 instances, customers maintain and patch the guest operating system. AWS manages the host infrastructure below it."],
        C: ["Configuring customer applications","The customer configures and secures its own applications even when AWS manages the infrastructure they run on."],
        D: ["Service and Communications Protection or Zone Security","The shared responsibility model uses this as an example of a customer-specific control, such as routing or segmenting customer data into specific security environments."],
      },
      note: "The provider maintains the facilities and physical infrastructure that run AWS services. Customers inherit physical and environmental controls and remain accountable for their own use of services. Where the customer manages the guest operating system, it also manages that system’s updates.",
    },
    highlights: { "pt-BR": ["data center local","modelo de responsabilidade compartilhada","responsabilidade da AWS"], en: ["on-premises data center","shared responsibility model","AWS is responsible"] },
  },
  20: {
    en: {
      prompt: "An intern at an IT company provisioned a Linux based On-demand EC2 instance with per-second billing but terminated it within 30 seconds as he wanted to provision another instance type. What is the duration for which the instance would be charged?",
      options: {
        A: ["600 seconds","The applicable billing minimum is one minute, not ten minutes."],
        B: ["30 seconds","Actual time below one minute is raised to the 60-second minimum."],
        C: ["300 seconds","Per-second On-Demand pricing applies a 60-second minimum, not a five-minute block."],
        D: ["60 seconds","The instance is billed for the 60-second minimum even though it ran for less time."],
      },
      note: "For the specified per-second On-Demand instance, Amazon EC2 bills at least 60 seconds each time the instance starts. Stopping or terminating it before one minute does not remove that minimum.",
    },
    highlights: { "pt-BR": ["instância EC2 Linux sob demanda","cobrança por segundo","encerrou em até 30 segundos"], en: ["Linux based On-demand EC2 instance","per-second billing","terminated it within 30 seconds"] },
  },
  21: {
    en: {
      prompt: "A company wants to move to AWS cloud and release new features with quick iterations by utilizing relevant AWS services whenever required. Which of the following characteristics of AWS Cloud does it want to leverage?",
      options: {
        A: ["Elasticity","Elasticity is the ability to add or release resources in response to changes in demand. The scenario is about the speed of releasing features."],
        B: ["Reliability","Reliability describes a workload's ability to operate as intended, including recovery from disruptions. That is not the release-cycle goal in the scenario."],
        C: ["Scalability","Scalability is the ability to adjust capacity to accommodate a change in workload. It does not describe how fast a team can build and roll out a feature."],
        D: ["Agility","Teams can quickly obtain resources, run experiments and roll out changes without waiting for hardware procurement. This is the outcome requested."],
      },
      note: "On-demand access shortens the time from an idea to an experiment, test or release. This benefit is agility. Capacity changes and recovery from failures are related cloud concepts with different goals.",
    },
    highlights: { "pt-BR": ["lançar novos recursos","ciclos curtos","de que precisar"], en: ["release new features","quick iterations","whenever required"] },
  },
  22: {
    en: {
      prompt: "Which of the following uses Amazon S3-managed keys (SSE-S3) to encrypt audit log files delivered to an S3 bucket when SSE-KMS is not enabled?",
      options: {
        A: ["Amazon Elastic Block Store (Amazon EBS)","EBS uses KMS keys for block volume encryption. Its account-level default for new volumes and copied snapshots is configured per Region and is separate from S3 trail log delivery."],
        B: ["Amazon Elastic File System (Amazon EFS)","EFS uses AWS KMS for filesystem encryption at rest, which is enabled by default when creating a file system in the console. That does not describe the encryption of audit logs delivered to S3."],
        C: ["Amazon Relational Database Service (Amazon RDS)","RDS storage encryption protects database resources. For example, newly created Aurora clusters have encryption at rest by default. Neither mechanism describes encryption for audit log objects delivered by a trail to S3."],
        D: ["AWS CloudTrail Logs","CloudTrail log and digest files delivered to S3 use SSE-S3 when SSE-KMS is not enabled for the delivery."],
      },
      note: "CloudTrail trails deliver account activity logs and optional digest files to Amazon S3. When a trail does not use SSE-KMS, these S3 objects are encrypted with SSE-S3. Encryption at rest for EBS volumes, EFS file systems and RDS databases is a separate topic, with defaults specific to each service or creation workflow.",
    },
    highlights: { "pt-BR": ["chaves gerenciadas pelo Amazon S3 (SSE-S3)","arquivos de log de auditoria entregues a um bucket S3","SSE-KMS não está habilitada"], en: ["Amazon S3-managed keys (SSE-S3)","audit log files delivered to an S3 bucket","SSE-KMS is not enabled"] },
  },
  23: {
    en: {
      prompt: "Which of the following identifies the key pair used to authenticate signed programmatic requests to AWS? With temporary credentials, a session token is also required.",
      options: {
        A: ["Use Access Key ID and Secret Access Key to access AWS resources programmatically","The access key ID identifies the credential and the secret key is used to produce the signature. Temporary sessions require the session token as well."],
        B: ["Use IAM user group to access AWS resources programmatically","A group lets administrators grant permissions to multiple IAM users. The group itself is not an identity that supplies credentials to sign requests."],
        C: ["Create a new IAM user and share the username and password","A console username and password do not directly sign AWS API requests. Sharing a password also undermines individual accountability."],
        D: ["Use AWS Multi-Factor Authentication (AWS MFA) to access AWS resources programmatically","MFA can be required before temporary credentials are issued, but the MFA factor does not itself sign the API request in place of the access keys and session token."],
      },
      note: "AWS programmatic credentials include an access key ID and a secret access key. Temporary credentials also include a session token and expire. AWS recommends short-lived credentials, such as those issued for IAM roles or through federation, in preference to long-lived IAM user keys.",
    },
    highlights: { "pt-BR": ["par de chaves","solicitações programáticas assinadas","credenciais temporárias"], en: ["key pair","signed programmatic requests","temporary credentials"] },
  },
  24: {
    en: {
      prompt: "Which tool/service will help you access AWS services using programming language-specific APIs?",
      options: {
        A: ["AWS Command Line Interface (CLI)","The AWS CLI exposes commands for a shell or script, as opposed to programmatic libraries designed for a specific language."],
        B: ["AWS Software Developer Kit (SDK)","AWS SDKs offer language-specific client libraries. Application code calls these libraries to interact with AWS APIs."],
        C: ["Integrated Development Environments (IDE)","An IDE is used to write, debug and run code. It can integrate AWS development tools, but the AWS client APIs used by the application come from the SDK."],
        D: ["AWS Management Console","The console is a browser-based graphical interface to manage AWS resources. The question calls for a language-specific programming library."],
      },
      note: "An AWS SDK offers libraries that work idiomatically in a supported language. SDK clients call service operations and can handle tasks such as request signing and selected retries.",
    },
    highlights: { "pt-BR": ["acessar serviços AWS","APIs específicas de uma linguagem de programação"], en: ["access AWS services","programming language-specific APIs"] },
  },
  25: {
    en: {
      prompt: "Which AWS Service can be used to mitigate a Distributed Denial of Service (DDoS) attack?",
      options: {
        A: ["AWS Shield","Shield provides managed DDoS detection and mitigation, with protection depending on tier, resource and configuration."],
        B: ["AWS Key Management Service (AWS KMS)","KMS manages cryptographic keys and their usage. Encryption does not perform the traffic mitigation described here."],
        C: ["Amazon CloudWatch","CloudWatch metrics and alarms help operators observe changes in system health and traffic. It does not provide managed DDoS traffic mitigation."],
        D: ["AWS Systems Manager","Systems Manager helps operate resources and automate tasks such as patching. That function does not include mitigation of incoming DDoS traffic."],
      },
      note: "AWS Shield detects and mitigates DDoS attacks on supported resources. Shield Standard provides automatic protection against common infrastructure attacks, and Shield Advanced adds expanded protection and visibility for eligible resources.",
    },
    highlights: { "pt-BR": ["mitigar","ataque distribuído de negação de serviço (DDoS)"], en: ["mitigate","Distributed Denial of Service (DDoS) attack"] },
  },
  26: {
    en: {
      prompt: "Which AWS Route 53 routing policy would you use to route traffic to multiple resources and also choose how much traffic is routed to each resource?",
      options: {
        A: ["Weighted routing","Route 53 uses each eligible record’s relative weight when choosing how to answer a DNS query. You can use the weights to direct different shares of traffic to resources."],
        B: ["Failover routing","Active-passive failover normally returns a primary record and moves to a secondary when needed. It does not use weights to split requests while both are healthy."],
        C: ["Simple routing","A simple record can return multiple values in a random order, but does not let you configure individual traffic weights."],
        D: ["latency-based routing","Route 53 selects a Region on the basis of measured latency, rather than assigning configured proportions to each destination."],
      },
      note: "With weighted routing, Route 53 uses the relative weights of records with the same DNS name and type. Weights of 9 and 1 normally allocate roughly 90% and 10% of DNS answers among two eligible records. Caching and health checks can affect how much application traffic reaches each resource.",
    },
    highlights: { "pt-BR": ["vários recursos","escolher quanto tráfego"], en: ["multiple resources","choose how much traffic"] },
  },
  27: {
    en: {
      prompt: "According to the AWS Cloud Adoption Framework (AWS CAF), what are two tasks that a company should perform when planning to migrate to the AWS Cloud and aiming to become more responsive to customer inquiries and feedback as part of their organizational transformation? (Select two)",
      options: {
        A: ["Leverage agile methods to rapidly iterate and evolve","Short delivery and feedback cycles let teams test and revise changes in response to customer needs."],
        B: ["Organize your teams around bureaucratic design principles","The CAF guidance emphasizes team autonomy and rapid decisions. Bureaucratic approvals typically slow down that path."],
        C: ["Organize your teams around products and value streams","Product-oriented teams own the product lifecycle and associated value streams, which brings decisions closer to user needs."],
        D: ["Create new analytical insights with existing products and services","Using analytics to derive new insights can improve a business process. The question asks how to change the team’s operating model so it can respond faster."],
        E: ["Leverage legacy infrastructure for cost efficiencies","Optimizing the cost of legacy infrastructure concerns technology strategy. It does not establish a faster customer feedback cycle or product-oriented team structure."],
      },
      note: "AWS CAF treats organizational transformation as a change in how teams work to deliver customer value. Organizing around products and value streams gives teams clearer ownership. Agile methods shorten the feedback cycle so that teams can apply what they learn.",
    },
    highlights: { "pt-BR": ["responder mais rapidamente às solicitações e aos comentários dos clientes","transformação organizacional","Selecione duas opções"], en: ["more responsive to customer inquiries and feedback","organizational transformation","Select two"] },
  },
  28: {
    en: {
      prompt: "Which of the following is an AWS database service?",
      options: {
        A: ["AWS Glue","Glue discovers, catalogs and transforms data for analytics. It is a data integration service rather than the analytical database in this list."],
        B: ["AWS Storage Gateway","Storage Gateway connects on-premises environments to cloud storage using hybrid file, volume or tape interfaces. It does not supply a database engine."],
        C: ["AWS Database Migration Service (AWS DMS)","DMS moves or replicates data between source and target data stores. It is not the database that runs the application’s queries."],
        D: ["Amazon Redshift","Redshift is a managed data warehouse with a SQL engine that supports analytical queries over large datasets."],
      },
      note: "Amazon Redshift stores and queries structured data for analytics as a managed data warehouse. Several of the other services handle data, but their roles are integration, hybrid storage or migration.",
    },
    highlights: { "pt-BR": ["serviço de banco de dados"], en: ["database service"] },
  },
  29: {
    en: {
      prompt: "Which of the following are the advantages of cloud computing? (Select three)",
      options: {
        A: ["Trade variable expense for capital expense","This reverses the usual cloud economics benefit. On-demand cloud consumption can replace an upfront purchase of capacity with a usage-based cost."],
        B: ["Benefit from massive economies of scale","A cloud provider can spread infrastructure investment across many customers, often reducing the unit cost of consumption."],
        C: ["Allocate a few months of planning for your infrastructure capacity needs","On-demand provisioning reduces the need to purchase capacity months in advance. Forecasting remains useful, but long procurement cycles are not the advantage."],
        D: ["Go global in minutes and deploy applications in multiple regions around the world with just a few clicks","Existing AWS Regions let a company provision deployments near users without building its own facilities in each location."],
        E: ["Trade capital expense for variable expense","The customer can pay for consumed resources instead of buying the underlying servers before it knows how much capacity it will need."],
        F: ["Spend money on building and maintaining data centers","The provider builds and operates the underlying facilities. Avoiding this undifferentiated work allows the customer to devote resources to its application."],
      },
      note: "A cloud provider pools demand across many customers and operates infrastructure in multiple Regions. A customer can deploy in those Regions on demand and pay for consumed services without building a data center for each deployment.",
    },
    highlights: { "pt-BR": ["vantagens","computação em nuvem","Selecione três opções"], en: ["advantages","cloud computing","Select three"] },
  },
  30: {
    en: {
      prompt: "A company wants to improve the resiliency of its flagship application so it wants to move from its traditional database system to a managed AWS NoSQL database service to support active-active configuration in both the East and West US AWS regions. The active-active configuration with cross-region support is the prime criteria for any database solution that the company considers.\n\nWhich AWS database service is the right fit for this requirement?",
      options: {
        A: ["Amazon Aurora with multi-master clusters","Aurora is a relational engine, so even a multi-writer design would not fulfill the NoSQL requirement. The old Aurora multi-master documentation points to current Aurora MySQL replication options."],
        B: ["Amazon DynamoDB with DynamoDB Accelerator","DAX is a managed in-memory cache that can accelerate reads. A DAX cache does not configure global write replicas for the underlying table."],
        C: ["Amazon DynamoDB with global tables","With global tables, configured replicas can serve reads and writes in their Regions and DynamoDB automatically replicates the data. This is the managed multi-active NoSQL solution."],
        D: ["Amazon Relational Database Service (Amazon RDS) for MYSQL","RDS for MySQL is a relational service. Its database engine already fails the NoSQL condition, independently of replication configuration."],
      },
      note: "DynamoDB global tables replicate data across configured AWS Regions. Each replica supports local reads and writes, satisfying the active-active NoSQL requirement. A cache accelerates selected reads but does not establish cross-Region data replication.",
    },
    highlights: { "pt-BR": ["serviço gerenciado de banco de dados NoSQL da AWS","configuração ativo-ativo nas regiões AWS do leste e do oeste dos Estados Unidos","configuração ativo-ativo entre regiões"], en: ["managed AWS NoSQL database service","active-active configuration in both the East and West US AWS regions","with cross-region support"] },
  },
  31: {
    en: {
      prompt: "Which of the following AWS services can be used to establish a dedicated network connection from a company's on-premises environment to a VPC without using the public internet or relying on an existing private connection?",
      options: {
        A: ["VPC Endpoint","A VPC endpoint provides access to a supported service or resource once the consumer network can reach the endpoint. It does not establish a dedicated link between a company network and the VPC."],
        B: ["AWS Direct Connect","Direct Connect provides the underlying dedicated network path. A private virtual interface can route traffic between the customer and an Amazon VPC."],
        C: ["AWS Site-to-Site VPN","A VPN supplies encrypted tunnels. A private IP Site-to-Site VPN can use Direct Connect as its transport, but the VPN alone does not supply the required dedicated link."],
        D: ["Internet Gateway","An internet gateway lets eligible VPC resources use public internet routes. It is not a private link joining the on-premises network to the VPC."],
      },
      note: "Direct Connect supplies a dedicated path from the customer network to an AWS Direct Connect location. A private virtual interface can connect to a VPC without traversing the public internet. Site-to-Site VPN encrypts traffic and can operate over Direct Connect, but then depends on that underlying private path.",
    },
    highlights: { "pt-BR": ["conexão de rede dedicada","ambiente local de uma empresa e uma VPC","sem usar a internet pública","conexão privada preexistente"], en: ["dedicated network connection","on-premises environment to a VPC","without using the public internet","existing private connection"] },
  },
  32: {
    en: {
      prompt: "An IT company is planning to migrate from an on-premises environment to AWS Cloud. Which of the following expense areas would result in cost savings when the company moves to AWS Cloud? (Select two)",
      options: {
        A: ["Data center physical security expenditure","AWS is responsible for access to and physical protection of its facilities. The customer no longer needs a separate physical security program for the facility that hosts the migrated workload."],
        B: ["Developer salary","An AWS migration can change how developers work, but it does not by itself imply a reduction in their pay."],
        C: ["SaaS application license fee","A SaaS license is governed by the contract for the application. Moving infrastructure does not automatically reduce that fee."],
        D: ["Project manager salary","Project management remains a staffing cost unless the company changes its staffing or compensation. Moving the infrastructure does not directly transfer this cost to AWS."],
        E: ["Data center hardware infrastructure expenditure","The company can replace purchases and refresh cycles of the physical servers for the migrated workload with usage charges for AWS resources."],
      },
      note: "When AWS hosts the workload, the customer does not directly acquire and physically protect the AWS data center hardware. Charges for cloud resources reflect the cost of running the infrastructure. Licensing and staffing are separate costs that might change only if other decisions change.",
    },
    highlights: { "pt-BR": ["migrar de um ambiente local","categorias de despesa","economia diretamente","Selecione duas opções"], en: ["migrate from an on-premises environment","expense areas","cost savings","Select two"] },
  },
  33: {
    en: {
      prompt: "A web application stores all of its data on Amazon S3 buckets. A client has mandated that data be encrypted before sending it to Amazon S3.\n\nWhich of the following is the right technique for encrypting data as needed by the customer?",
      options: {
        A: ["Encryption is enabled by default for all the objects written to Amazon S3. Additional configuration is not required","New S3 uploads have a baseline of server-side encryption. The application still needs to encrypt the object locally to meet the before-upload requirement."],
        B: ["Enable server-side encryption with Amazon S3 Managed Keys (SSE-S3)","SSE-S3 controls encryption that S3 performs with its own managed keys after receiving the data."],
        C: ["Enable server-side encryption with AWS Key Management Service (AWS KMS) keys (SSE-KMS)","SSE-KMS changes which keys Amazon S3 uses and how their permissions and use are tracked. The encryption still occurs on the server side."],
        D: ["Enable client-side encryption using AWS encryption SDK","The AWS Encryption SDK lets the application encrypt the data before upload. It can use AWS KMS as a key provider without changing where encryption occurs."],
      },
      note: "The order of operations decides the answer. To satisfy the requirement, the application encrypts the data locally and sends ciphertext to Amazon S3. Server-side encryption, including the automatic S3 baseline, takes effect after Amazon S3 receives the object.",
    },
    highlights: { "pt-BR": ["criptografados antes do envio","Um cliente exige"], en: ["encrypted before sending it","A client has mandated"] },
  },
  34: {
    en: {
      prompt: "A big data analytics company is moving its IT infrastructure from an on-premises data center to AWS Cloud. The company has some server-bound software licenses that it wants to use on AWS. As a Cloud Practitioner, which of the following EC2 options would you recommend to the company?",
      options: {
        A: ["Reserved Instance (RI)","A Reserved Instance reduces charges for matching usage. The billing commitment itself gives no visibility into the sockets, cores, or identity of a physical server."],
        B: ["Dedicated Host","A Dedicated Host is an allocated physical server. It provides host-level visibility and instance placement control so eligible server-bound licenses can be used."],
        C: ["On-Demand Instance","On-Demand pricing describes how instance capacity is charged without a usage commitment. Choosing it alone does not deliver host-level license controls."],
        D: ["Dedicated Instance","Dedicated Instances isolate the physical hardware from other customers but do not provide the host visibility and placement capabilities required in the scenario. License eligibility depends on the vendor's terms."],
      },
      note: "Server-bound licensing can require knowledge of the physical host, its sockets or cores, and where instances run. EC2 Dedicated Hosts provide this visibility and placement control for eligible licenses. Check the software vendor's licensing terms before transferring a license.",
    },
    highlights: { "pt-BR": ["licenças de software vinculadas a servidores físicos","deseja usar na AWS"], en: ["server-bound software licenses","wants to use on AWS"] },
  },
  35: {
    en: {
      prompt: "Compared to the on-demand instance prices, what is the highest possible discount offered for spot instances?",
      options: {
        A: ["75","A 75% discount could represent savings in an individual example, but it is below the published EC2 Spot maximum."],
        B: ["90","This is the percentage AWS advertises as the upper bound of potential savings for Spot compared with On-Demand."],
        C: ["50","Half the On-Demand price is a lower discount than the maximum potential savings AWS publishes for Spot."],
        D: ["10","A 10% discount is below the stated maximum. The question asks for the highest advertised savings."],
      },
      note: "AWS advertises EC2 Spot Instances at up to a 90% discount compared with On-Demand prices. This is an advertised maximum. Savings vary with the Spot price for the applicable capacity pool, and EC2 can reclaim unused capacity when it needs it.",
    },
    highlights: { "pt-BR": ["preços das instâncias sob demanda","maior desconto possível"], en: ["on-demand instance prices","highest possible discount"] },
  },
  36: {
    en: {
      prompt: "Which AWS Support plan available for new commercial subscriptions has the lowest monthly minimum and provides architectural guidance contextual to your specific use-cases?",
      options: {
        A: ["AWS Enterprise Support","Enterprise Support gives application-specific consultative reviews and guidance. Its monthly minimum exceeds the minimum for Business Support+."],
        B: ["AWS Business Support+","The plan comparison lists use-case-specific architectural guidance in Business Support+, the current paid commercial plan with the lowest monthly minimum."],
        C: ["AWS Enterprise On-Ramp Support","Enterprise On-Ramp is a legacy commercial plan being transitioned to Enterprise Support. It is not among the plans currently offered for new commercial subscriptions."],
        D: ["AWS Developer Support","Developer Support offered general architectural guidance and has closed to new commercial subscriptions. Its guidance was not the use-case-specific tier described."],
      },
      note: "AWS Business Support+ is the entry-level paid plan in the current commercial lineup. Its architectural guidance is contextual to the customer's use case. Enterprise Support and Unified Operations add more consultative or ongoing architectural services at higher monthly minimums.",
    },
    highlights: { "pt-BR": ["disponível para novas assinaturas comerciais","menor valor mínimo mensal","orientação arquitetônica"], en: ["available for new commercial subscriptions","lowest monthly minimum","architectural guidance"] },
  },
  37: {
    en: {
      prompt: "Among the options below, which AWS Support plans currently offered for new commercial subscriptions provide access to guidance, configuration, and troubleshooting of AWS interoperability with supported third-party software? (Select two)",
      options: {
        A: ["AWS Developer Support","This legacy plan focused on early development and general architectural guidance. Third-party interoperability assistance was not a benefit, and the plan has closed to new commercial subscriptions."],
        B: ["AWS Enterprise Support","Enterprise Support includes Business Support+ benefits, including help configuring and troubleshooting common third-party components used on AWS."],
        C: ["AWS Business Support+","Business Support+ includes support for EC2 instance operating systems, their configuration, and popular third-party software components on AWS."],
        D: ["AWS Basic Support","Basic Support covers billing and account help, service health, and self-service materials. It does not include technical cases for third-party interoperability."],
        E: ["AWS Enterprise On-Ramp Support","Enterprise On-Ramp is a legacy plan that is not among the currently offered plans and that AWS discontinues on January 1, 2027. It therefore does not meet the criterion of a plan currently offered for new subscriptions."],
      },
      note: "Business Support+ includes help with interoperability for supported third-party software, such as common EC2 operating systems and software stack components. Enterprise Support includes that benefit, plus enterprise support capabilities. Unified Operations also includes it but is not among the options.",
    },
    highlights: { "pt-BR": ["oferecidos para novas assinaturas comerciais","interoperabilidade da AWS com softwares de terceiros compatíveis"], en: ["offered for new commercial subscriptions","interoperability with supported third-party software"] },
  },
  38: {
    en: {
      prompt: "A startup wants to migrate its data and applications from the on-premises data center to AWS Cloud. Which of the following options provide hands-on professional services to plan and carry out this migration? (Select two)",
      options: {
        A: ["Utilize AWS Partner Network (APN) to build a custom solution for this infrastructure migration","Qualified AWS Services Partners can plan, design, implement, and manage migration work as part of a consulting engagement."],
        B: ["Use AWS Trusted Advisor to automate the infrastructure migration","Trusted Advisor evaluates an AWS environment and suggests improvements. Its checks do not move on-premises data or applications into AWS."],
        C: ["Leverage AWS Professional Services to accelerate the infrastructure migration","AWS Professional Services offers cloud consultants who help plan and implement migration work with the customer and its partners."],
        D: ["Consult moderators on AWS Developer Forums","Community guidance, currently centered on AWS re:Post, can answer questions. It does not provide a migration delivery engagement."],
        E: ["Raise a support ticket with AWS Support for further assistance","A support case can help solve technical issues or offer guidance under the selected support plan. The case itself does not contract a team to deliver the full migration."],
      },
      note: "The options sought provide experts who can engage directly in planning and executing the migration. The AWS Partner Network can connect the startup with a qualified partner. AWS Professional Services can engage its own consultants on the migration.",
    },
    highlights: { "pt-BR": ["migrar seus dados e aplicações","serviços profissionais com atuação direta","planejamento e na execução"], en: ["migrate its data and applications","hands-on professional services","plan and carry out"] },
  },
  39: {
    en: {
      prompt: "Which of the following AWS services should be used to automatically distribute incoming traffic across multiple targets?",
      options: {
        A: ["AWS Auto Scaling","Auto Scaling adjusts resource capacity. It can register or remove EC2 instances as load-balancer targets when a group changes size. The load balancer actually forwards their incoming requests."],
        B: ["Amazon OpenSearch Service","OpenSearch Service supports search and analytics. Its role is to index and query data, while ELB distributes incoming application traffic."],
        C: ["AWS Elastic Load Balancing (ELB)","ELB spreads incoming traffic across registered targets such as EC2 instances, containers, or IP addresses, depending on the type of load balancer and target group."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk automates application deployment and can provision a load balancer. In that environment, ELB is still the component that forwards the incoming traffic."],
      },
      note: "Elastic Load Balancing receives incoming traffic at a load balancer and directs it to healthy registered targets. Scaling capacity and deploying an application can complement this step. The load balancer is the component responsible for traffic distribution.",
    },
    highlights: { "pt-BR": ["distribuir automaticamente","tráfego de entrada","vários destinos"], en: ["automatically distribute","incoming traffic","multiple targets"] },
  },
  40: {
    en: {
      prompt: "An organization needs private access from its Virtual Private Clouds (VPCs) to supported AWS services without using the public internet. It also wants a central routing hub that interconnects its VPCs. Which AWS services together can meet these requirements? (Select two)",
      options: {
        A: ["AWS PrivateLink","PrivateLink meets the service access requirement. An interface endpoint provides private IP addresses in the VPC for access to a supported AWS service."],
        B: ["AWS Internet Gateway","An internet gateway provides a route to the public internet. It does not provide the required private service endpoints or centralized routing among the VPCs."],
        C: ["AWS Transit Gateway","Transit Gateway meets the centralized network routing requirement for attached VPCs. In a shared-endpoint architecture, it routes to the VPC where interface endpoints provide access to the supported services."],
        D: ["Amazon Connect","Amazon Connect provides contact-center capabilities for customer conversations. It does not provide service endpoints or inter-VPC routing."],
        E: ["Amazon Inspector","Inspector detects software vulnerabilities and unintended network exposure. It does not route network traffic or create private paths to services."],
      },
      note: "The requirements concern two layers of connectivity. PrivateLink provides private access to supported services through endpoints. Transit Gateway centralizes routing among VPCs, including routes to a VPC that hosts shared interface endpoints when designed for that purpose.",
    },
    highlights: { "pt-BR": ["serviços AWS compatíveis","sem usar a internet pública","hub central de roteamento"], en: ["private access","without using the public internet","central routing hub"] },
  },
  41: {
    en: {
      prompt: "A company runs an application on a fleet of EC2 instances. The company wants to automate the traditional maintenance job of running timely assessments and checking for OS vulnerabilities. As a Cloud Practitioner, which service will you suggest for this use case?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty looks for signals of suspicious or malicious behavior. It does not provide the package and operating system vulnerability inventory requested here."],
        B: ["Amazon Macie","Macie discovers sensitive data and evaluates the security of Amazon S3 buckets. The requirement concerns software vulnerabilities in EC2 hosts."],
        C: ["Amazon Inspector","Inspector identifies affected software packages in supported EC2 instances and creates prioritized findings for vulnerabilities. It adapts scanning to eligible workloads."],
        D: ["AWS Shield","Shield mitigates distributed denial-of-service attacks against supported resources. Vulnerability scanning for operating systems is a separate capability."],
      },
      note: "Amazon Inspector automatically discovers supported EC2 workloads and continuously evaluates software vulnerabilities. Its findings help prioritize remediation. Detecting a vulnerability and applying a patch are distinct tasks.",
    },
    highlights: { "pt-BR": ["frota de instâncias EC2","automatizar","verificar vulnerabilidades no sistema operacional"], en: ["fleet of EC2 instances","automate","checking for OS vulnerabilities"] },
  },
  42: {
    en: {
      prompt: "A company wants to have control over creating and using its own keys for encryption on AWS services. Which of the following can be used for this use-case?",
      options: {
        A: ["AWS managed key","An integrated AWS service creates an AWS managed key in the customer's account and controls its policy and lifecycle. The customer cannot manage it as required."],
        B: ["Customer managed key in AWS KMS","The customer can create this KMS key, set its key policy, control use, and manage its lifecycle. Supported AWS services can use it to protect data in the customer's account."],
        C: ["AWS Secrets Manager","Secrets Manager stores and rotates secrets such as passwords and API keys. It can use a KMS key to protect its secrets, but the KMS key is created and managed in KMS."],
        D: ["AWS owned key","AWS owns and controls these keys for use across accounts. Customers cannot view or manage them in their accounts."],
      },
      note: "With a customer managed AWS KMS key, the account controls creation, access permissions, and the key lifecycle. The account can select it when a supported AWS service offers this option for encryption.",
    },
    highlights: { "pt-BR": ["controlar a criação e o uso","suas próprias chaves","de criptografia em serviços da AWS"], en: ["control over creating and using","its own keys","encryption on AWS services"] },
  },
  43: {
    en: {
      prompt: "Which AWS service will help you receive alerts when the reservation utilization falls below the defined threshold?",
      options: {
        A: ["AWS CloudTrail","CloudTrail logs actions associated with AWS account activity. A reservation utilization budget uses billing and usage data for a threshold notification."],
        B: ["AWS Trusted Advisor","Trusted Advisor checks provide recommendations for improving the environment. The configurable notification for a reservation utilization budget is a Budgets feature."],
        C: ["AWS Pricing Calculator","Pricing Calculator estimates charges from a proposed usage profile. It does not monitor actual reservation utilization to trigger an alert."],
        D: ["AWS Budgets","A reservation utilization budget can be set to notify recipients when the aggregate utilization of selected reservations is below the specified percentage."],
      },
      note: "AWS Budgets can track utilization for Reserved Instances and notify the user when it falls below the selected threshold. Utilization measures how much of a purchased reservation was used. Coverage measures how much eligible usage benefited from reservations.",
    },
    highlights: { "pt-BR": ["utilização de reservas","cai abaixo","limite definido"], en: ["reservation utilization","falls below","defined threshold"] },
  },
  44: {
    en: {
      prompt: "A cyber forensics team has detected that AWS owned IP-addresses are being used to carry out malicious attacks. As this constitutes prohibited use of AWS services, which of the following is the correct solution to address this issue?",
      options: {
        A: ["Contact AWS Support","The general Support Center handles account, billing, and technical support cases. AWS designates a specific reporting route for suspected misuse of its resources."],
        B: ["Contact AWS Developer Forum moderators","A community discussion is not the official route for reporting prohibited use. The report and associated evidence belong in the designated AWS reporting channel."],
        C: ["Contact the AWS Trust & Safety team","The AWS security reporting page directs reports of suspected abuse to its abuse form or the Trust & Safety reporting address."],
        D: ["Write an email to Jeff Bezos, the founder of Amazon, with the details of the incident","A message to an individual executive does not follow the official reporting process. The Trust & Safety team receives abuse reports."],
      },
      note: "AWS Trust & Safety handles reports of suspected abuse involving AWS resources. The official abuse reporting channel accepts evidence such as IP addresses, times with time zones, and relevant logs so the designated team can investigate.",
    },
    highlights: { "pt-BR": ["endereços IP pertencentes à AWS","uso proibido de serviços AWS"], en: ["AWS owned IP-addresses","prohibited use of AWS services"] },
  },
  45: {
    en: {
      prompt: "A Project Manager, working on AWS for the first time, is confused about how credits are used in AWS. There are two credits available in the manager's account. Credit one is for $100, expires July 2022, and can be used for either Amazon S3 or Amazon EC2. Credit two is for $50, expires December 2022, and can be used only for Amazon EC2. The manager's AWS account has incurred two charges: $1000 for Amazon EC2 and $500 for Amazon S3.\n\nAssume this is a standalone account and both credits are valid in the example's billing period. What will be the outcome on the overall bill once the credits are used? (Select two)",
      options: {
        A: ["Credit one is applied, which expires in July, to the Amazon EC2 charge which leaves you with a $900 Amazon EC2 charge and a $500 Amazon S3 charge","This credit expires first. It is eligible for both charges, and AWS applies it to the larger charge, which is EC2."],
        B: ["Only one credit can be used in one billing cycle and the customer has a choice to choose from the available ones","AWS automatically applies multiple credits in order when eligible charges are still outstanding. The customer is not required to choose a single credit for the cycle."],
        C: ["Credit one is applied, which expires in July, to Amazon S3 usage which leaves you with a $1000 Amazon EC2 charge and a $400 Amazon S3 charge","S3 is eligible for credit one, but EC2 has the larger eligible charge. The credit is applied to EC2 before S3."],
        D: ["Then, credit two is applied to the remaining $900 of Amazon EC2 usage","Credit two is valid on EC2 and reduces the remaining EC2 charge by $50. The post-credit EC2 balance is $850."],
        E: ["Then, credit two is applied to $500 for Amazon S3 usage","The second credit is restricted to EC2. It cannot be redeemed against an S3 charge in the example."],
      },
      note: "In a standalone account, AWS processes credits expiring sooner first, then considers the number of eligible services and credit age. A credit goes toward the largest eligible service charge. Credit one reduces EC2 from $1,000 to $900. Credit two also applies to EC2, leaving $850 for EC2 and $500 for S3, for a total of $1,350.",
    },
    highlights: { "pt-BR": ["vence em julho de 2022","só pode ser usado para Amazon EC2","US$ 1.000 de Amazon EC2 e US$ 500 de Amazon S3","os dois créditos estão válidos"], en: ["expires July 2022","only for Amazon EC2","$1000 for Amazon EC2 and $500 for Amazon S3","both credits are valid"] },
  },
  46: {
    en: {
      prompt: "Which type of cloud computing does Amazon Elastic Compute Cloud (EC2) represent?",
      options: {
        A: ["Software as a Service (SaaS)","SaaS delivers a ready-to-use application operated by the provider. With EC2, customers deploy and operate the software they choose on virtual servers."],
        B: ["Platform as a Service (PaaS)","A PaaS abstracts infrastructure administration so developers can focus on deploying an application. An EC2 instance gives the customer control of the guest OS and its configuration."],
        C: ["Infrastructure as a Service (IaaS)","EC2 delivers configurable virtual compute capacity and lets customers manage the software stack. Virtualized compute is a foundational IaaS resource."],
        D: ["Network as a Service (NaaS)","This label describes networking delivered as a service. EC2's primary capability is virtual compute capacity, even though its instances use networking resources."],
      },
      note: "Amazon EC2 provides virtual servers and their underlying compute capacity. Customers can select and operate the guest operating system, configure the network and storage, and deploy their own applications. This level of control corresponds to Infrastructure as a Service.",
    },
    highlights: { "pt-BR": ["modelo de computação em nuvem","Amazon Elastic Compute Cloud (EC2)"], en: ["type of cloud computing","Amazon Elastic Compute Cloud (EC2)"] },
  },
  47: {
    en: {
      prompt: "A company wants to identify the optimal AWS resource configuration for its workloads so that the company can reduce costs and increase workload performance. Which of the following services uses historical utilization metrics to recommend settings for supported Amazon EC2 instances, Amazon EBS volumes, and AWS Lambda functions?",
      options: {
        A: ["AWS Budgets","Budgets sets thresholds for costs, usage, and commitment metrics. It does not recommend instance types, EBS configurations, and Lambda memory settings based on workload performance."],
        B: ["AWS Systems Manager","Systems Manager provides visibility into managed nodes and automates operational work. Its primary purpose is operating the infrastructure, while Compute Optimizer provides recommendations for the resource settings in this example."],
        C: ["AWS Compute Optimizer","It can compare current and recommended settings for supported EC2, EBS, and Lambda resources by using historical utilization metrics."],
        D: ["AWS Cost Explorer","Cost Explorer analyzes spending and can show EC2 rightsizing opportunities. That feature is narrower than the optimization recommendations requested for all three resource types."],
      },
      note: "AWS Compute Optimizer uses resource configuration and historical utilization to suggest appropriate sizes or settings for supported resources, including EC2, EBS, and Lambda. This helps evaluate cost and performance trade-offs using the workload's observed behavior.",
    },
    highlights: { "pt-BR": ["reduzir custos e melhorar o desempenho","métricas históricas de utilização","instâncias Amazon EC2, volumes Amazon EBS e funções AWS Lambda"], en: ["reduce costs and increase workload performance","historical utilization metrics","Amazon EC2 instances, Amazon EBS volumes, and AWS Lambda functions"] },
  },
  48: {
    en: {
      prompt: "In the former commercial AWS Support lineup that included Developer Support, which plans provided access to only core checks from the AWS Trusted Advisor Best Practice Checks? (Select two)",
      options: {
        A: ["AWS Enterprise On-Ramp Support","Enterprise On-Ramp was a legacy tier that included all Trusted Advisor checks."],
        B: ["AWS Enterprise Support","Enterprise Support provided the full set of checks. It continues to include broad access, including Trusted Advisor Priority."],
        C: ["AWS Basic Support","Basic included only the core set in the former lineup. It still has limited rather than full access in the current commercial lineup."],
        D: ["AWS Developer Support","The legacy Developer tier included the core checks. This plan is no longer offered to new commercial subscribers and remains available in AWS GovCloud (US)."],
        E: ["AWS Business Support","The legacy Business plan included the full set of Trusted Advisor checks. The current Business Support+ plan includes that broad access as well."],
      },
      note: "In the former lineup, Basic and Developer provided the core Trusted Advisor checks. Other listed tiers provided broader access. For current commercial subscriptions, Basic is the tier with a limited selection, while Business Support+, Enterprise Support, and Unified Operations provide the full set.",
    },
    highlights: { "pt-BR": ["oferta comercial anterior do AWS Support","apenas ao conjunto básico de verificações","AWS Trusted Advisor"], en: ["former commercial AWS Support lineup","only core checks","AWS Trusted Advisor"] },
  },
  49: {
    en: {
      prompt: "Which of the following is CORRECT regarding removing an AWS account from AWS Organizations?",
      options: {
        A: ["Raise a support ticket with AWS Support to remove the account","An authorized principal can remove the account in AWS Organizations. A support case is not a general prerequisite."],
        B: ["The AWS account can be removed from AWS Systems Manager","Systems Manager operates and troubleshoots resources. AWS Organizations controls account membership."],
        C: ["The AWS account must be able to operate as a standalone account. Only then it can be removed from AWS organizations","The account must be ready to handle its own contact and billing obligations after removal."],
        D: ["The AWS account must not have any Service Control Policies (SCPs) attached to it. Only then it can be removed from AWS organizations","Removal does not generally require detaching every SCP. The organization's SCPs cease to apply to the departing account."],
      },
      note: "A member account takes responsibility for its own billing upon leaving an organization. AWS requires the information needed to operate it independently, including valid contacts and a payment method.",
    },
    highlights: { "pt-BR": ["remover uma conta AWS"], en: ["removing an AWS account"] },
  },
  50: {
    en: {
      prompt: "The DevOps team at an IT company is moving 500 GB of data from an EC2 instance to an S3 bucket in the same region. Which of the following scenario captures the correct charges for this data transfer?",
      options: {
        A: ["The company would only be charged for the outbound data transfer from EC2 instance","EC2 outbound transfer pricing does not apply to this direct transfer to S3 in the same Region."],
        B: ["The company would not be charged for this data transfer","The same-Region EC2-to-S3 transfer rule applies to all 500 GB in the example."],
        C: ["The company would be charged for both the outbound data transfer from EC2 instance as well as the inbound data transfer into the S3 bucket","For this path, neither sending data from EC2 to same-Region S3 nor receiving it in S3 triggers those transfer charges."],
        D: ["The company would only be charged for the inbound data transfer into the S3 bucket","S3 does not charge for the inbound transfer described. A PUT request may have a separate charge."],
      },
      note: "Direct data transfer between EC2 and S3 in the same Region has no transfer charge. S3 storage, requests, and any additional network components are priced separately.",
    },
    highlights: { "pt-BR": ["500 GB","na mesma Região","cobranças por essa transferência de dados"], en: ["500 GB","in the same region","charges for this data transfer"] },
  },
  51: {
    en: {
      prompt: "Which of the following is a serverless AWS service for running application functions in response to events?",
      options: {
        A: ["AWS Lambda","Events can invoke functions on demand. AWS manages the execution infrastructure."],
        B: ["Amazon EMR","EMR offers a serverless option for analytics processing. The question asks about running event-driven application functions."],
        C: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 provides virtual instances that customers provision and manage. A Lambda function requires no instance management."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk automates application deployments to environments with resources such as EC2 instances."],
      },
      note: "Lambda runs event-driven functions and manages compute capacity. EMR Serverless also offers serverless execution for data processing jobs with frameworks such as Spark and Hive.",
    },
    highlights: { "pt-BR": ["sem servidor","executa funções da aplicação em resposta a eventos"], en: ["serverless","running application functions in response to events"] },
  },
  52: {
    en: {
      prompt: "Which of the following Amazon S3 storage classes takes the most time to retrieve data (also known as first byte latency)? Assume that the optional S3 Intelligent-Tiering archive tiers are disabled.",
      options: {
        A: ["Amazon S3 Glacier Flexible Retrieval","It requires a restore. Retrieval typically takes minutes to hours, with Bulk taking 5 to 12 hours."],
        B: ["Amazon S3 Glacier Deep Archive","It has the slowest restore in this set. Standard retrieval typically completes within 12 hours and Bulk within 48 hours."],
        C: ["Amazon S3 Intelligent-Tiering","With the optional archive tiers disabled, the automatic access tiers provide millisecond retrieval."],
        D: ["Amazon S3 Standard","It provides direct access in milliseconds with no object restore step."],
      },
      note: "Deep Archive requires restoration. Standard retrieval typically completes within 12 hours, and Bulk within 48 hours. The comparison excludes optional Intelligent-Tiering archive tiers, which may also require restoration.",
    },
    highlights: { "pt-BR": ["mais tempo para recuperar os dados","camadas opcionais de arquivamento do S3 Intelligent-Tiering estão desativadas"], en: ["most time to retrieve data","optional S3 Intelligent-Tiering archive tiers are disabled"] },
  },
  53: {
    en: {
      prompt: "An organization is currently operating MySQL databases on its own on-premises servers. To reduce the operational burden of database maintenance and management, the organization wants to move to a fully managed AWS database offering.\n\nWhich migration strategy best aligns with this goal?",
      options: {
        A: ["Refactor","Refactoring changes the workload architecture to leverage cloud-native capabilities. The requirement is to shift MySQL operations to a managed offering."],
        B: ["Repurchase","Repurchasing replaces the existing solution with another product, often SaaS. This scenario favors keeping the MySQL engine."],
        C: ["Replatform","RDS for MySQL retains the engine and manages tasks such as infrastructure setup and backups. That optimization is replatforming."],
        D: ["Rehost","Rehosting would move the existing deployment, for example to EC2, while keeping database management with the team."],
      },
      note: "Moving from self-managed MySQL to Amazon RDS for MySQL changes the platform. The database engine stays the same, while AWS takes on infrastructure and maintenance tasks without requiring an application redesign.",
    },
    highlights: { "pt-BR": ["bancos de dados MySQL","oferta de banco de dados totalmente gerenciada pela AWS"], en: ["MySQL databases","fully managed AWS database offering"] },
  },
  54: {
    en: {
      prompt: "Which of the following is an INCORRECT statement about Scaling, a design principle of Reliability pillar of the AWS Well-Architected Framework?",
      options: {
        A: ["A scale up operation implies you scale by adding more power (CPU, RAM) to your existing machine/node","This is vertical scaling. Capacity grows on the same node."],
        B: ["A scale out operation can help achieve fault tolerance","With independent, redundant nodes able to absorb the loss of one node, the application can keep responding after a failure."],
        C: ["Fault tolerance is achieved by a scale up operation alone","More CPU or memory on the same node does not create redundancy if that node fails. This is the incorrect statement."],
        D: ["A scale out operation implies you scale by adding more instances to your existing pool of resources","Adding instances is the definition of horizontal scaling, regardless of each node's individual capacity."],
      },
      note: "Vertical scaling increases the resources of a node. Horizontal scaling adds nodes and can limit the impact of a single-node failure when work is spread across resources that can fail independently.",
    },
    highlights: { "pt-BR": ["INCORRETA","pilar de Confiabilidade"], en: ["INCORRECT","Reliability pillar"] },
  },
  55: {
    en: {
      prompt: "AWS Shield Advanced provides expanded DDoS attack protection for web applications running on which of the following resources? (Select two)",
      options: {
        A: ["AWS CloudFormation","A stack can declare protection for an eligible resource. The infrastructure stack itself is not a supported protection target."],
        B: ["AWS Global Accelerator","Standard accelerators are eligible for advanced protection. Custom routing accelerators are excluded."],
        C: ["Amazon API Gateway","API Gateway can associate a WAF web ACL with supported REST APIs. API Gateway itself is absent from the direct Shield Advanced protection list."],
        D: ["Amazon Route 53","Route 53 hosted zones are eligible resources. Protection is enabled for the specified hosted zone."],
        E: ["AWS Elastic Beanstalk","An eligible environment load balancer can be protected. The Elastic Beanstalk environment itself is not a Shield Advanced resource type."],
      },
      note: "Advanced protection is associated with eligible resource types. Among the options, Shield Advanced can protect a standard Global Accelerator accelerator and a Route 53 hosted zone.",
    },
    highlights: { "pt-BR": ["Shield Advanced","proteção de aplicações web contra ataques DDoS","Selecione duas alternativas"], en: ["Shield Advanced","expanded DDoS attack protection","Select two"] },
  },
  56: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which of the following is a shared responsibility of both AWS and the customer?",
      options: {
        A: ["Availability Zone (AZ) infrastructure maintenance","AWS maintains the physical zone infrastructure. Customers decide how to place workloads across zones."],
        B: ["Configuration Management","AWS maintains its infrastructure configuration. Customers configure the guest operating systems, databases, or applications in their scope."],
        C: ["Infrastructure maintenance of Amazon Simple Storage Service (Amazon S3) storage servers","AWS operates the S3 storage servers. Customers manage their data and access configuration."],
        D: ["Guarantee data separation among various AWS customers","AWS operates tenant isolation in its infrastructure. Customers remain responsible for access to their own data."],
      },
      note: "Configuration management is a shared control across different layers. AWS configures the infrastructure it operates, and customers configure the components they control for the service they use.",
    },
    highlights: { "pt-BR": ["responsabilidade tanto da AWS quanto do cliente"], en: ["shared responsibility of both AWS and the customer"] },
  },
  57: {
    en: {
      prompt: "Which of the following AWS services support VPC Gateway Endpoint for a private connection from a VPC? (Select two)",
      options: {
        A: ["Amazon Simple Queue Service (SQS)","Amazon SQS enables private access through an interface endpoint. The gateway type is unavailable for SQS."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 supports gateway endpoints associated with selected route tables. Interface endpoints are available for other use cases."],
        C: ["Amazon DynamoDB","A subnet route table can route DynamoDB traffic to its gateway endpoint."],
        D: ["Amazon Simple Notification Service (SNS)","SNS publishing and other operations can use an interface endpoint. Gateway endpoints are available for a different set of services."],
        E: ["Amazon Elastic Compute Cloud (Amazon EC2)","The EC2 API supports an interface endpoint. Running an instance in a VPC does not make the EC2 API a gateway endpoint destination."],
      },
      note: "A gateway endpoint adds a route for the service prefix. S3 and DynamoDB offer this endpoint type, which needs neither an internet gateway nor NAT and does not use AWS PrivateLink.",
    },
    highlights: { "pt-BR": ["endpoints de gateway","conexão privada","Selecione duas alternativas"], en: ["VPC Gateway Endpoint","private connection","Select two"] },
  },
  58: {
    en: {
      prompt: "A multi-national corporation wants to get expert professional advice on migrating to AWS and managing their applications on AWS Cloud. Which of the following entities would you recommend for this engagement?",
      options: {
        A: ["AWS Trusted Advisor","It issues recommendations from checks on the environment. Delivering a migration project and operating applications requires a services team."],
        B: ["APN Technology Partner","The historical category describes partners that offer products and integrations. The engagement calls for consulting and managed operations."],
        C: ["APN Consulting Partner","This category is associated with migration delivery and managed services. AWS describes that work under the Services Path."],
        D: ["Concierge Support Team","Concierge handles account and billing assistance on applicable plans. Migration consulting and application management have a different remit."],
      },
      note: "AWS Partner Network service partners provide consulting, migration, and managed operations. The source uses the name APN Consulting Partner. AWS now calls the path for partners that deliver services the Services Path.",
    },
    highlights: { "pt-BR": ["orientação especializada","migrar para a AWS","gerenciar suas aplicações"], en: ["expert professional advice","migrating to AWS","managing their applications"] },
  },
  59: {
    en: {
      prompt: "Which of the following are the storage services offered by the AWS Cloud? (Select two)",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 offers instance compute. EBS, EFS, or other services can provide storage to the workload."],
        B: ["Amazon Simple Notification Service (SNS)","SNS delivers published events to subscribers. Its primary resource is a messaging topic."],
        C: ["Amazon Simple Queue Service (SQS)","SQS retains messages in a queue for asynchronous consumption. Retention supports message delivery."],
        D: ["Amazon Simple Storage Service (Amazon S3)","S3 is object storage, where a key identifies an object in a bucket."],
        E: ["Amazon Elastic File System (Amazon EFS)","EFS is a managed file storage service with an NFS interface."],
      },
      note: "S3 stores objects in buckets, and EFS provides a shared file system. Compute and messaging services may use or retain data, but their interfaces and purposes differ from general-purpose storage.",
    },
    highlights: { "pt-BR": ["serviços de armazenamento","Selecione duas alternativas"], en: ["storage services","Select two"] },
  },
  60: {
    en: {
      prompt: "Which AWS services provide managed message queues or publish/subscribe topics to decouple components of a microservices based application on AWS Cloud? (Select two)",
      options: {
        A: ["Amazon Simple Queue Service (SQS)","It offers managed queues. Producers can send work without waiting for consumer availability."],
        B: ["AWS Step Functions","It orchestrates workflow steps and can integrate messaging services. A state machine is neither a queue nor a topic."],
        C: ["Amazon Elastic Compute Cloud (Amazon EC2)","It offers instances where a customer could install a broker. EC2 itself does not provide the requested managed queue or topic."],
        D: ["Amazon Simple Notification Service (SNS)","It offers publish/subscribe topics. A publication can reach multiple subscribers, such as separate SQS queues."],
        E: ["AWS Lambda","It runs code that can process messages from a queue or topic. A messaging service provides that queue or topic."],
      },
      note: "An SQS queue lets consumers process messages at their own pace. An SNS topic distributes a publication to subscribers. Connecting a topic to a separate queue for each consumer separates distribution from processing.",
    },
    highlights: { "pt-BR": ["filas de mensagens gerenciadas","tópicos de publicação e assinatura","Selecione duas alternativas"], en: ["managed message queues","publish/subscribe topics","Select two"] },
  },
  61: {
    en: {
      prompt: "A startup wants to set up its IT infrastructure on AWS Cloud. The CTO would like to get an estimate of the monthly AWS bill based on the AWS services that the startup wants to use. As a Cloud Practitioner, which AWS service would you suggest for this use-case?",
      options: {
        A: ["AWS Cost Explorer","It analyzes account costs and usage and can forecast from history. This scenario requires modeling resources that have yet to be deployed."],
        B: ["AWS Pricing Calculator","It lets you select services and enter expected usage to estimate a monthly cost before deployment."],
        C: ["AWS Cost & Usage Report (AWS CUR)","It itemizes recorded cost and usage data. Pricing Calculator models planned architectures."],
        D: ["AWS Budgets","It tracks spend or usage against thresholds and can alert. It does not build a service-by-service estimate for new infrastructure."],
      },
      note: "AWS Pricing Calculator models a planned workload using inputs such as Region, resources, and usage quantities. The result is an estimate for deployment planning.",
    },
    highlights: { "pt-BR": ["estimar a fatura mensal da AWS","serviços que a startup pretende usar"], en: ["estimate of the monthly AWS bill","services that the startup wants to use"] },
  },
  62: {
    en: {
      prompt: "A financial services company wants to ensure that its AWS account activity meets the governance, compliance and auditing norms. As a Cloud Practitioner, which AWS service would you recommend for this use-case?",
      options: {
        A: ["AWS Config","It records resource configuration and evaluates compliance rules. CloudTrail events are the record for investigating who performed an account action and when."],
        B: ["AWS Trusted Advisor","It provides checks and best-practice recommendations. An audit service records the history of account actions and identities."],
        C: ["AWS CloudTrail","CloudTrail records account activity in events with details such as identity, action, and timestamp, depending on event type."],
        D: ["Amazon CloudWatch","It brings together metrics, logs, and alarms for observability. It can receive CloudTrail logs, which are the audit-event source in this scenario."],
      },
      note: "CloudTrail records account events such as API calls, supporting an audit of who did what and when. The event history gives the organization evidence it can use to assess compliance.",
    },
    highlights: { "pt-BR": ["atividade em sua conta AWS","governança, conformidade e auditoria"], en: ["AWS account activity","governance, compliance and auditing"] },
  },
  63: {
    en: {
      prompt: "AWS Web Application Firewall (WAF) offers protection from common web exploits at which layer?",
      options: {
        A: ["Layer 3","Layer 3 handles IP addressing and routing. WAF evaluates web request content."],
        B: ["Layer 7","HTTP and HTTPS are application-layer protocols, where WAF inspects web requests."],
        C: ["Layer 4 and 7","Including layer 4 makes the option incorrect. WAF rules inspect HTTP(S) requests, even when the protected service has separate network controls."],
        D: ["Layer 4","Layer 4 covers transport protocols such as TCP and UDP. WAF inspects the application request."],
      },
      note: "WAF evaluates HTTP and HTTPS request attributes such as URI, headers, and body. This inspection takes place at layer 7, the application layer.",
    },
    highlights: { "pt-BR": ["Web Application Firewall","Em qual camada"], en: ["Web Application Firewall","at which layer"] },
  },
  64: {
    en: {
      prompt: "A silicon valley based healthcare startup stores anonymized patient health data on Amazon S3. The CTO further wants to ensure that any sensitive data on S3 is discovered and identified to prevent any sensitive data leaks. As a Cloud Practitioner, which AWS service would you recommend addressing this use-case?",
      options: {
        A: ["AWS Glue","Glue can detect PII in configured data integration jobs. The scenario calls for managed discovery across S3 buckets, the purpose of Macie."],
        B: ["Amazon Macie","It uses data identifiers to analyze S3 objects and produce findings for sensitive data, including indications of personal information depending on configuration."],
        C: ["Amazon Polly","It converts text to speech. It does not inventory buckets or look for sensitive data in S3 objects."],
        D: ["AWS Secrets Manager","It stores and manages the lifecycle of secrets provided to it. It does not analyze bucket contents to find sensitive data."],
      },
      note: "Macie is designed to discover sensitive data and assess the security posture of S3 buckets. Its findings guide remediation and depend on coverage and the data types inspected. Findings alone do not guarantee leak prevention.",
    },
    highlights: { "pt-BR": ["dados sensíveis no S3","descobrir e identificar"], en: ["sensitive data on S3","discovered and identified"] },
  },
  65: {
    en: {
      prompt: "An e-commerce company has deployed an RDS database in a single Availability Zone (AZ). The engineering team wants to ensure that in case of an AZ outage, the database should resume operation using the same endpoint without any manual administrative intervention. Which of the following solutions can address this use-case?",
      options: {
        A: ["Configure the database in RDS read replica mode with automatic failover to the standby","An RDS DB instance read replica serves reads and can be promoted separately. It is not the standby that preserves an instance endpoint during failover."],
        B: ["Deploy the database via AWS Elastic Beanstalk","Beanstalk automates application environments. Database availability depends on the RDS deployment configuration."],
        C: ["Provision the database via AWS CloudFormation","CloudFormation can configure Multi-AZ in a template. Using CloudFormation without enabling Multi-AZ does not create standby or failover behavior."],
        D: ["Configure the database in RDS Multi-AZ deployment with automatic failover to the standby","RDS can promote the standby in another AZ and redirect the existing DNS endpoint automatically. The application must reestablish connections."],
      },
      note: "In a Multi-AZ DB instance deployment, RDS maintains a standby in another AZ and fails over automatically. The endpoint DNS name stays the same, but existing connections can drop and the application must reconnect.",
    },
    highlights: { "pt-BR": ["em caso de falha da AZ","mesmo endpoint","sem intervenção administrativa manual"], en: ["in case of an AZ outage","same endpoint","without any manual administrative intervention"] },
  },
};
