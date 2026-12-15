// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A team manages its own application and operating system on an Amazon EC2 instance. Which two tasks are part of securing AWS-operated infrastructure? Select two.",
      options: {
        A: ["Patch the instance's guest operating system.","The customer is responsible for guest operating system patches, including when using AWS tools to automate the task."],
        B: ["Update and secure the EC2 virtualization layer.","AWS maintains the virtualization layer and infrastructure software that support the instances."],
        C: ["Protect data centers from physical and environmental risks.","AWS operates facility controls such as fire detection and environmental monitoring."],
        D: ["Configure application data replication across Availability Zones.","The customer chooses the storage services and replication strategy. For example, an EBS volume is scoped to one Availability Zone."],
        E: ["Define and attach web application firewall rules to the customer's public endpoints.","AWS WAF is managed, and the customer defines and associates rules to protect their resources as needed."],
      },
      note: "For Amazon EC2, AWS secures the physical facilities and the virtualization layer. The customer is responsible for the guest operating system, applications, and decisions about protecting their data.",
    },
    highlights: { "pt-BR": ["instância Amazon EC2","infraestrutura operada pela AWS"], en: ["Amazon EC2 instance","AWS-operated infrastructure"] },
  },
  2: {
    en: {
      prompt: "A company uses CloudFront to deliver content closer to users and Amazon S3 Transfer Acceleration to receive uploads over long distances. Which global infrastructure component supports both features?",
      options: {
        A: ["Availability Zones","An Availability Zone is an isolated location within a Region for deploying regional resources."],
        B: ["Edge locations (points of presence)","Points of presence deliver CloudFront content. Transfer Acceleration uses them as entry points for traffic destined for S3."],
        C: ["AWS Direct Connect connections","Direct Connect provides dedicated network connectivity between customer facilities and AWS."],
        D: ["AWS Local Zones","A Local Zone extends a Region to run selected services near a metropolitan area."],
      },
      note: "CloudFront delivers content through the AWS network of points of presence. S3 Transfer Acceleration also receives data through that network and uses an optimized path to the bucket.",
    },
    highlights: { "pt-BR": ["entregar conteúdo perto dos usuários","uploads de longa distância"], en: ["deliver content closer to users","uploads over long distances"] },
  },
  3: {
    en: {
      prompt: "A company must recover its dynamic web application even if its primary AWS Region becomes unavailable. Which strategy prepares the application and its data for that type of failure?",
      options: {
        A: ["Prepare the application in a second Region, replicate its data, and test traffic failover.","The secondary Region provides a recovery environment separate from the primary Region. Tests verify whether the plan meets the recovery objectives."],
        B: ["Run the application only in the primary Region and keep all data on premises.","Keeping data on premises can satisfy a data location requirement. This scenario also requires a recovery environment for the application."],
        C: ["Split the application across two Availability Zones in the same Region.","Multiple zones mitigate the loss of a zone. Loss of the entire Region requires a recovery location outside it."],
        D: ["Keep backup copies in two buckets in the primary Region.","Backup location matters for regional recovery. Both buckets in this example remain subject to the same Regional disruption."],
      },
      note: "Plan recovery in another Region with infrastructure, data, and a tested process for redirecting traffic. The time required to restore service and the acceptable data loss depend on the defined objectives and the chosen strategy.",
    },
    highlights: { "pt-BR": ["Região AWS primária fique indisponível","aplicação e os dados"], en: ["primary AWS Region becomes unavailable","application and its data"] },
  },
  4: {
    en: {
      prompt: "A team needs to rent cloud virtual machines, choose the guest operating system, and install its own server software. Which AWS service is an example of infrastructure as a service (IaaS) for this use case?",
      options: {
        A: ["Amazon EC2","Amazon EC2 provides compute capacity through configurable instances."],
        B: ["AWS Elastic Beanstalk","Beanstalk provides a platform to deploy applications and manages tasks required to prepare the environment."],
        C: ["AWS Identity and Access Management (IAM)","IAM controls identities and authorizes actions on AWS resources."],
        D: ["AWS CloudFormation","CloudFormation provisions resources from templates. EC2 is the service that provides the virtual machine."],
      },
      note: "IaaS provides building blocks such as compute, networking, and storage. With Amazon EC2, the customer manages the software environment running on the virtual machine.",
    },
    highlights: { "pt-BR": ["alugar máquinas virtuais","escolher o sistema operacional convidado"], en: ["rent cloud virtual machines","choose the guest operating system"] },
  },
  5: {
    en: {
      prompt: "A company compares equivalent Standard EC2 Reserved Instance offers for the same configuration. Which term and payment combination typically offers the largest discount relative to On-Demand pricing?",
      options: {
        A: ["Partial upfront payment for one year.","This option combines a shorter commitment with part of the charges spread across the term."],
        B: ["Partial upfront payment for three years.","A three-year term supports a larger discount. For the same term, paying in full provides the largest discount for comparable offers."],
        C: ["All upfront payment for three years.","Among the options, this combination pairs the longest term with full upfront payment, favoring the largest reduction in the effective rate."],
        D: ["All upfront payment for one year.","Full upfront payment earns the largest discount among options with the same term. This offer uses a shorter commitment than three years."],
      },
      note: "For comparable offers, a three-year commitment tends to offer a larger discount. Paying in full upfront usually provides the largest discount for a given term.",
    },
    highlights: { "pt-BR": ["instâncias reservadas Standard do EC2","prazo e pagamento"], en: ["Standard EC2 Reserved Instance","term and payment combination"] },
  },
  6: {
    en: {
      prompt: "An organization combines usage across accounts through consolidated billing to reach lower-priced storage volume tiers in GB per month. Which of these services has tiers for storage of objects in the Standard class?",
      options: {
        A: ["AWS CloudTrail","CloudTrail meters items such as event delivery and, in CloudTrail Lake, ingestion and retention. Files delivered to a bucket are subject to S3 storage pricing."],
        B: ["Amazon Simple Email Service (Amazon SES)","Amazon SES charges for email activities such as sending and receiving messages, based on usage."],
        C: ["Amazon S3","S3 Standard publishes storage volume pricing tiers. With consolidated billing, eligible usage is aggregated to determine the applicable tier."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","SNS charges according to the topic model and usage of publishing, delivery, and other messaging operations."],
      },
      note: "Consolidated billing combines eligible usage across organization accounts to apply the corresponding pricing tiers. Object storage in S3 Standard is one example.",
    },
    highlights: { "pt-BR": ["faturamento consolidado","armazenamento de objetos da classe Standard"], en: ["consolidated billing","storage of objects in the Standard class"] },
  },
  7: {
    en: {
      prompt: "How can a company benefit financially when a cloud provider aggregates demand from many customers across its infrastructure?",
      options: {
        A: ["Replace high variable expenses with upfront investment in owned equipment.","Buying equipment upfront concentrates the investment within the company. The scenario asks about the effect of pooling demand at the provider."],
        B: ["Receive retail discounts for purchases on Amazon's shopping site.","The benefit described concerns infrastructure service pricing on AWS, offered under the cloud computing model."],
        C: ["Replace low variable expenses with fixed capital investment within the company.","Fixed capital and variable expenses describe payment models. Aggregating demand affects the scale of operations and the unit cost."],
        D: ["Benefit from the provider's economies of scale.","Demand from many customers supports higher operating volumes and can reduce the cost per unit of service."],
      },
      note: "Combined customer volume allows the provider to spread infrastructure costs across a larger scale. This scale can contribute to lower unit prices for service consumption.",
    },
    highlights: { "pt-BR": ["concentração da demanda de muitos clientes","beneficiar financeiramente"], en: ["aggregates demand from many customers","benefit financially"] },
  },
  8: {
    en: {
      prompt: "An application must continue operating after the loss of a physical location, with its compute and database components within a single AWS Region. Across what type of location should these components be distributed?",
      options: {
        A: ["AWS Regions","A second Region can mitigate a Regional disruption. This scenario limits deployments to one Region."],
        B: ["VPCs","VPCs provide logical network isolation. Physical distribution depends on the zones in which resources are placed."],
        C: ["Availability Zones","Distribution across zones separates components into physically isolated locations linked by low-latency networking."],
        D: ["AWS accounts","Accounts provide ownership, security, and billing boundaries. Resources in separate accounts can still be placed in the same physical zone."],
      },
      note: "Availability Zones are physically separated within a Region. An architecture with redundant resources and failover across zones can continue operating when one becomes unavailable.",
    },
    highlights: { "pt-BR": ["perda de um local físico","dentro de uma única Região AWS"], en: ["loss of a physical location","within a single AWS Region"] },
  },
  9: {
    en: {
      prompt: "A school maintains servers that sit idle between training sessions. The team wants to change how it acquires and releases capacity as needed. Which cloud benefit addresses that operational need directly?",
      options: {
        A: ["Pay according to metered consumption.","Usage-based payments describe how consumption is billed. The need described is to change when resources are provisioned and released."],
        B: ["Provision resources when needed and release them after use.","On-demand capacity makes it possible to serve training sessions and reduce resources allocated during idle periods."],
        C: ["Automate administration tasks for the existing servers.","Operations automation reduces manual work. Servers remain allocated if the team keeps the same capacity process."],
        D: ["Shift physical server maintenance to AWS.","AWS handles physical maintenance in the cloud. To reduce idle capacity, the team needs to adjust provisioning."],
      },
      note: "On-demand resources can be provisioned for the period when they are needed and released afterward. Usage-based billing is a related benefit of consuming that capacity.",
    },
    highlights: { "pt-BR": ["ficam ociosos entre as turmas","adquire e retira a capacidade"], en: ["sit idle between training sessions","acquires and releases capacity"] },
  },
  10: {
    en: {
      prompt: "Before migrating, a company had to wait for servers to be purchased and installed before testing each new product. On AWS, teams create test environments quickly and release features sooner. Which benefit is demonstrated by the shorter time to experiment?",
      options: {
        A: ["Agility","Getting environments sooner lets teams experiment and deliver features without waiting for hardware acquisition."],
        B: ["Global deployment in minutes","This benefit concerns deployment in Regions close to users. The example focuses on speeding up testing."],
        C: ["Elasticity","Elasticity adapts the amount of capacity to demand. The outcome emphasized in the scenario is beginning experiments sooner."],
        D: ["Cost savings","Costs can change after a migration. The stated metric is the shorter time to test and deliver."],
      },
      note: "Agility enables faster provisioning and shortens the cycle between an idea, testing, and delivery.",
    },
    highlights: { "pt-BR": ["ambientes de testes rapidamente","menor tempo para experimentar"], en: ["create test environments quickly","shorter time to experiment"] },
  },
  11: {
    en: {
      prompt: "A team is mapping foundational capabilities in the AWS Cloud Adoption Framework (AWS CAF). Which option is one of the framework's six perspectives?",
      options: {
        A: ["Reliability","Reliability is a pillar of the AWS Well-Architected Framework, which assesses architecture practices."],
        B: ["Security","Security is a formal AWS CAF perspective. Its capabilities include access management, data protection, and incident response."],
        C: ["Sustainability","Sustainability is a pillar of the AWS Well-Architected Framework. AWS CAF uses its own six perspectives to guide adoption."],
        D: ["Scalability","Scalability describes a workload's ability to grow to meet demand. AWS CAF perspectives group organizational capabilities."],
      },
      note: "AWS CAF groups its capabilities into the Business, People, Governance, Platform, Security, and Operations perspectives.",
    },
    highlights: { "pt-BR": ["capacidades fundamentais","seis perspectivas"], en: ["foundational capabilities","six perspectives"] },
  },
  12: {
    en: {
      prompt: "An analyst requests access to data stored in Amazon S3. The team still needs to determine which operations and objects are required. How should it grant access under the principle of least privilege?",
      options: {
        A: ["Immediately grant read access to every bucket.","Read access is a category of action. The required objects and operations still need to be identified."],
        B: ["Grant administrative permissions for the account.","Account administration grants actions that go well beyond those involved in analyzing the data."],
        C: ["Grant full access to Amazon S3.","Full access includes operations on data and buckets outside the reported need."],
        D: ["Confirm the task and grant only the required actions on the required resources.","The policy can limit actions and resources to those needed for the analyst's role."],
      },
      note: "Identify the operations the person must perform and the resources involved. Grant only the permissions required for that task.",
    },
    highlights: { "pt-BR": ["operações e objetos são necessários","privilégio mínimo"], en: ["operations and objects are required","least privilege"] },
  },
  13: {
    en: {
      prompt: "An organization wants to strengthen sign-in for the root user of a standalone AWS account with active root credentials. Which control adds a factor to verify identity at sign-in?",
      options: {
        A: ["Remove root sign-in from the standalone account and replace it with a local administrator.","Administrative access can be delegated. Centralized removal of root credentials is a capability for AWS Organizations member accounts."],
        B: ["Configure multi-factor authentication (MFA) for the root user.","MFA requires an additional authentication factor depending on the registered method, such as a security key."],
        C: ["Change the root password frequently.","Changing a password renews a credential of the same type. The second factor is configured separately."],
        D: ["Use CloudTrail to review suspicious sign-ins.","CloudTrail provides sign-in events for auditing. The MFA mechanism applies the additional authentication requirement."],
      },
      note: "Multi-factor authentication requires additional verification when the root user signs in. Delegate routine administration to appropriate identities.",
    },
    highlights: { "pt-BR": ["conta AWS independente","adiciona um fator"], en: ["standalone AWS account","adds a factor"] },
  },
  14: {
    en: {
      prompt: "An application running on Amazon EC2 needs to call AWS APIs from its code and use temporary credentials from the instance's associated role. Which resource provides libraries that implement this access?",
      options: {
        A: ["AWS CloudFormation","CloudFormation uses templates to provision infrastructure, including the instance and its role. This addresses declarative resource configuration."],
        B: ["AWS Software Development Kits (SDKs)","SDKs provide clients for AWS API calls and can use the instance credential provider in supported environments."],
        C: ["Amazon API Gateway","API Gateway publishes and manages application API endpoints. Application calls to AWS services can use a compatible API client."],
        D: ["AWS CodePipeline","CodePipeline coordinates delivery stages such as building, testing, and deploying. Application code uses its own libraries to interact with AWS."],
      },
      note: "AWS SDKs provide language-specific clients. They can resolve and refresh role credentials through the supported provider chain and sign the requests that require signing.",
    },
    highlights: { "pt-BR": ["chamar APIs da AWS diretamente no código","credenciais temporárias"], en: ["call AWS APIs from its code","temporary credentials"] },
  },
  15: {
    en: {
      prompt: "A governance team is evaluating AWS Config to retain a history of resource configurations. What outcome can it achieve by combining that history with evaluation rules?",
      options: {
        A: ["Manage the organization's identities and permissions.","IAM manages identities and permissions. Config can record supported resource configurations for auditing."],
        B: ["Deploy the entire infrastructure from declarative templates.","CloudFormation interprets templates to provision resources. Config tracks configuration state and can evaluate rules."],
        C: ["Detect malicious activity by analyzing operational security data.","GuardDuty is a threat detection service. Config rules evaluate resource configurations against defined criteria."],
        D: ["Identify configurations that diverge from policies and support compliance evidence.","Config evaluates configurations through rules and retains information that can help investigate deviations."],
      },
      note: "AWS Config records configurations for supported resource types and evaluates the rules the organization configures. Results support internal checks and audits.",
    },
    highlights: { "pt-BR": ["histórico de configurações","regras de avaliação"], en: ["history of resource configurations","evaluation rules"] },
  },
  16: {
    en: {
      prompt: "An online retailer is considering migrating its website to AWS. Its objectives are to reduce spending on idle physical capacity and continue serving customers during an Availability Zone failure. Which planned benefits align with those two objectives? Select two.",
      options: {
        A: ["Automatically convert the website into a native mobile app.","Infrastructure migration focuses on hosting. A native mobile version requires separate application work."],
        B: ["Reduce infrastructure expenses by matching capacity to demand.","Scaling resources with demand can reduce spending on unused capacity and free up budget for other priorities."],
        C: ["Reduce the impact of outages by designing for failover across zones.","Redundancy across zones helps maintain service during a localized failure and can improve observed availability."],
        D: ["Complete the migration by mandatorily rewriting every system.","Migration strategies vary by system. Rehosting, for example, allows a system to migrate while keeping its architecture."],
        E: ["Add analytics to recommend products to customers.","That capability can improve the shopping experience. The stated objectives concern idle capacity and continuity during failures."],
      },
      note: "Business value depends on architecture choices. Adapting capacity to demand can reduce expenses, and redundancy across zones can reduce the impact of localized failures.",
    },
    highlights: { "pt-BR": ["reduzir gastos com capacidade física ociosa","falha de Zona de Disponibilidade"], en: ["reduce spending on idle physical capacity","Availability Zone failure"] },
  },
  17: {
    en: {
      prompt: "A company wants to reuse its Enterprise edition database license in production on standard Amazon RDS without supplying installation media. Which option offers the Bring Your Own License (BYOL) model under these conditions?",
      options: {
        A: ["Amazon RDS for Oracle","The BYOL model lets customers apply valid Oracle Database licenses to a supported edition and configuration in RDS."],
        B: ["Amazon RDS for SQL Server","BYOM reuses eligible SQL Server licenses with Software Assurance and License Mobility. In BYOM, the customer provides the installation media."],
        C: ["Amazon RDS for MySQL","RDS for MySQL offers the open-source MySQL engine. The described commercial Enterprise edition and BYOL combination applies to RDS for Oracle."],
        D: ["Amazon RDS for PostgreSQL","RDS for PostgreSQL offers the open-source PostgreSQL engine. The scenario describes using a commercial Enterprise edition license."],
      },
      note: "RDS for Oracle offers BYOL for supported combinations of edition and instance class. The company provides and maintains the applicable license and pays for resources and the RDS service.",
    },
    highlights: { "pt-BR": ["edição Enterprise","sem enviar mídia de instalação"], en: ["Enterprise edition","without supplying installation media"] },
  },
  18: {
    en: {
      prompt: "A team wants to open an unlimited number of technical support cases. Among the listed plans, which has the lowest published minimum price and meets this requirement?",
      options: {
        A: ["AWS Business Support+","It is the entry paid tier in the list with unlimited technical cases and the lowest published minimum among eligible plans."],
        B: ["AWS Enterprise Support","It includes unlimited technical cases and added account guidance, with a higher published minimum than Business Support+."],
        C: ["Basic Support","It includes account and billing assistance, along with access to documentation and the community. Technical cases are a feature of the listed paid plans."],
        D: ["AWS Unified Operations","It offers unlimited technical cases and added operations services, with a higher published minimum than Business Support+."],
      },
      note: "AWS Business Support+ offers unlimited technical cases and has the lowest published minimum among the paid plans listed. The published minimum is the basis for comparison because plans can also charge based on AWS usage.",
    },
    highlights: { "pt-BR": ["chamados de suporte técnico","menor preço mínimo publicado"], en: ["technical support cases","lowest published minimum price"] },
  },
  19: {
    en: {
      prompt: "A team uses Amazon EC2 instances and manages the guest operating system, including package installation and patching. AWS operates the physical servers. Which cloud service model fits this division of responsibilities?",
      options: {
        A: ["Infrastructure as a service (IaaS)","The team receives compute capacity and controls the operating system and software it installs on the instance."],
        B: ["Software as a service (SaaS)","In SaaS, the provider operates a finished application that customers use."],
        C: ["Platform as a service (PaaS)","In PaaS, customers deploy code onto a platform operated by the provider. Elastic Beanstalk illustrates managed application platforms."],
        D: ["Database as a service (DBaaS)","A service such as RDS manages parts of database operations. The scenario describes virtual machines operated by the customer."],
      },
      note: "In this use of EC2, AWS provides the compute infrastructure and the team manages the guest operating system and application. This division is characteristic of infrastructure as a service.",
    },
    highlights: { "pt-BR": ["sistema operacional convidado","servidores físicos"], en: ["guest operating system","physical servers"] },
  },
  20: {
    en: {
      prompt: "A team is comparing a self-managed relational database with a standard Amazon RDS DB instance. Which requirement favors choosing RDS?",
      options: {
        A: ["Directly administer the database operating system and use unrestricted engine privileges.","Standard RDS manages the host and restricts some engine privileges. Detailed host control favors a self-managed database."],
        B: ["Guarantee lower network latency for every connection from servers in the on-premises data center.","Connectivity between the on-premises facility and the VPC still affects latency regardless of which AWS database engine is used."],
        C: ["Delegate host maintenance, automated backups, and part of the patching process to AWS.","The service manages the database environment and automates operational tasks, reducing manual work."],
        D: ["Receive any commercial database license at no cost.","Licensing terms depend on the engine, edition, and model. Pricing can include the license, or customers can supply it where eligible."],
      },
      note: "RDS manages database infrastructure and offers maintenance and automated backups. The team still chooses settings and controls access, data, and database usage.",
    },
    highlights: { "pt-BR": ["banco relacional autogerenciado","instância padrão"], en: ["self-managed relational database","standard Amazon RDS DB instance"] },
  },
  21: {
    en: {
      prompt: "A startup needs a PostgreSQL-compatible relational database. Cluster storage must maintain copies across three Availability Zones and automatically repair faulty data blocks. Which option combines these capabilities?",
      options: {
        A: ["Amazon RDS for PostgreSQL","RDS for PostgreSQL offers Multi-AZ deployments with replicas. The shared, self-healing volume described here is an Aurora storage feature."],
        B: ["Amazon DynamoDB","DynamoDB maintains redundancy but uses a key-value and document NoSQL model."],
        C: ["Amazon Aurora PostgreSQL-Compatible Edition","The cluster volume distributes copies across three zones and automatically repairs failed storage blocks."],
        D: ["Amazon MemoryDB","MemoryDB provides an in-memory data store compatible with Valkey and Redis OSS, using a different model from a relational database."],
      },
      note: "Aurora offers a PostgreSQL-compatible edition. Its distributed storage is shared by the cluster instances, maintains copies across three zones, and automatically repairs storage faults.",
    },
    highlights: { "pt-BR": ["compatível com PostgreSQL","reparar automaticamente"], en: ["PostgreSQL-compatible","automatically repair"] },
  },
  22: {
    en: {
      prompt: "Windows Amazon EC2 instances are already configured as managed nodes. The team wants to scan for and install updates according to a patch policy without opening Remote Desktop sessions. Which service provides this capability?",
      options: {
        A: ["AWS Step Functions","Step Functions coordinates workflow stages. Systems Manager supplies the patch policy and deployment capability."],
        B: ["AWS Systems Manager","Its Patch Manager scans for and installs updates on managed Windows instances according to configured rules."],
        C: ["AWS Launch Wizard","Launch Wizard sizes and deploys software solutions. Regular patching of running nodes is a maintenance task."],
        D: ["AWS CloudFormation","CloudFormation provisions resources from templates and can configure Systems Manager integration. Patch Manager performs the node updates."],
      },
      note: "AWS Systems Manager Patch Manager uses policies and baselines to determine which patches to apply to supported nodes. It runs through the node's integration with Systems Manager.",
    },
    highlights: { "pt-BR": ["nós gerenciados","política de patches"], en: ["managed nodes","patch policy"] },
  },
  23: {
    en: {
      prompt: "Which of these services or features have global scope in the stated use? Select two.",
      options: {
        A: ["Standard AWS Lambda function deployed in São Paulo","A Regional Lambda function is created and managed in the selected Region. This option describes a standard Regional function."],
        B: ["AWS WAF protection associated with an Amazon CloudFront distribution","Distribution protection uses the global WAF scope. Its resources are managed through the N. Virginia endpoint."],
        C: ["Amazon Route 53 public authoritative DNS","Authoritative servers answer public hosted zone queries over a globally distributed network."],
        D: ["Amazon VPC virtual network","A VPC belongs to one Region. It can contain subnets in several Availability Zones in that Region."],
        E: ["AWS Cloud Development Kit library","AWS CDK is an infrastructure-as-code development tool. Resource scope depends on what the stack provisions."],
      },
      note: "A WAF resource protecting a CloudFront distribution has global scope, with configuration in N. Virginia. Route 53 public authoritative DNS also operates on a global network. Other WAF uses and Route 53 resources can have regional scope.",
    },
    highlights: { "pt-BR": ["escopo global","uso descrito"], en: ["global scope","stated use"] },
  },
  24: {
    en: {
      prompt: "Patch Manager already reports compliance for managed nodes. The team needs to review the history of that state and apply a managed evaluation rule to recorded changes. Which service should it use?",
      options: {
        A: ["AWS Config","It records changes to the Systems Manager compliance resource. The managed rule checks whether the reported status is compliant after patch installation."],
        B: ["AWS Artifact","It provides AWS audit reports and access to agreements. Config records the nodes' compliance history."],
        C: ["Amazon CloudWatch","It collects metrics, logs, and alarms. Managed evaluation rules applied to recorded configuration are a Config feature."],
        D: ["AWS Identity and Access Management (IAM)","It controls identities and resource access permissions. This analysis uses recorded configuration states."],
      },
      note: "AWS Config can record the AWS::SSM::PatchCompliance resource type and preserve its history. In supported Regions the managed rule can evaluate the compliance status reported by Systems Manager.",
    },
    highlights: { "pt-BR": ["histórico desse estado","regra gerenciada de avaliação"], en: ["history of that state","managed evaluation rule"] },
  },
  25: {
    en: {
      prompt: "Within an AWS Region, Availability Zones occupy physically separate facilities and have low-latency links between them. What goal explains this combination of properties?",
      options: {
        A: ["Limit the impact of localized failures while preserving fast communication between zones.","Independent facilities and systems reduce correlated failures. Dedicated links let resources in different zones work together."],
        B: ["Choose sites based on the lowest land purchase price.","The documented architectural purpose of separation is to reduce shared failures across facilities."],
        C: ["Place content caches close to end users.","CloudFront uses distributed points of presence to deliver content close to users. Inter-zone networking serves communication within the Region."],
        D: ["Maximize the geographic area covered by a single Region.","Zones within a Region are separated for isolation and kept close enough to support low-latency networking."],
      },
      note: "Physical isolation and independent infrastructure limit exposure to localized failures. Inter-zone networking lets applications distribute resources and coordinate replication or failover across zones.",
    },
    highlights: { "pt-BR": ["instalações fisicamente separadas","enlaces de baixa latência"], en: ["physically separate facilities","low-latency links"] },
  },
  26: {
    en: {
      prompt: "A company wants a designated AWS Technical Account Manager (TAM). Among the listed plans that include this feature, which has the lowest published minimum price?",
      options: {
        A: ["AWS Unified Operations","It includes designated technical guidance and operations services. Among plans with a TAM, it has a higher published minimum."],
        B: ["AWS Business Support+","It includes access to support engineers and technical cases. AWS lists designated TAMs from Enterprise Support onward."],
        C: ["AWS Enterprise Support","It includes a designated TAM and has the lowest published minimum among the listed plans that offer this feature."],
        D: ["Basic Support","The basic plan covers account and billing assistance and self-service resources. Designated TAM guidance is offered through a paid plan."],
      },
      note: "AWS Enterprise Support includes a designated TAM and has a lower published minimum than AWS Unified Operations. AWS Business Support+ includes technical support, while a designated TAM belongs to another tier.",
    },
    highlights: { "pt-BR": ["TAM","menor preço mínimo publicado"], en: ["TAM","lowest published minimum price"] },
  },
  27: {
    en: {
      prompt: "A studio wants to move its application servers to AWS. Internal policies require the database and persistent copies to remain in the on-premises data center, but allow remote queries over private connections. Which architecture meets the requirements?",
      options: {
        A: ["Keep the entire architecture on premises until a full migration is approved.","Deferral preserves the current data location but leaves application servers in the data center."],
        B: ["Move the servers first and then move the persistent data in stages.","A staged migration would still move the data in a later stage, conflicting with the storage policy."],
        C: ["Run the application in AWS and connect privately to the on-premises database.","A hybrid deployment keeps persistent storage on premises and allows authorized remote queries."],
        D: ["Move the whole application and database to AWS at once.","A full migration would move the database and persistent data to the cloud, in conflict with the given restriction."],
      },
      note: "A hybrid model runs the application in AWS and accesses the database retained on premises. A protected private connection between the VPC and the on-premises network provides a path for authorized queries.",
    },
    highlights: { "pt-BR": ["cópias persistentes","consultas remotas"], en: ["persistent copies","remote queries"] },
  },
  28: {
    en: {
      prompt: "A form accepts images from the public. The team wants to classify inappropriate visual content before publishing submissions, using a managed API with a pretrained model. Which service offers this capability?",
      options: {
        A: ["Amazon SageMaker AI","It offers tools to build, train, and deploy models. The managed endpoint dedicated to moderation labels belongs to Rekognition."],
        B: ["Amazon Kendra","It provides search across indexed enterprise content. This requirement calls for classifying visual content in an uploaded file."],
        C: ["Amazon Detective","It helps investigate security events in AWS accounts and workloads through observed signals and relationships."],
        D: ["Amazon Rekognition","The moderation API analyzes images and returns content labels with confidence scores."],
      },
      note: "The Amazon Rekognition DetectModerationLabels API returns categories and confidence indicators. The application uses them to decide whether to accept, block, or send an image for review.",
    },
    highlights: { "pt-BR": ["conteúdo visual impróprio","modelo já treinado"], en: ["inappropriate visual content","pretrained model"] },
  },
  29: {
    en: {
      prompt: "A team measures application usage and wants to select the types, sizes, and quantities of resources that meet its requirements at the lowest necessary spend. Which AWS Well-Architected Framework pillar primarily guides this analysis?",
      options: {
        A: ["Operational Excellence","It emphasizes operating the workload, observing its health, and improving processes and procedures."],
        B: ["Reliability","It emphasizes correct workload operation, handling failures, and recovery."],
        C: ["Performance Efficiency","It also guides resource selection. Its focus is meeting performance requirements and revisiting architecture as demand and technologies change."],
        D: ["Cost Optimization","It recommends evaluating cost and selecting resource types, sizes, and counts that fit the workload and avoid unnecessary spend."],
      },
      note: "The Cost Optimization pillar uses measurements to size resources, compare pricing options, and remove unnecessary idle capacity while meeting workload requirements.",
    },
    highlights: { "pt-BR": ["quantidade de recursos","menor gasto necessário"], en: ["quantities of resources","lowest necessary spend"] },
  },
  30: {
    en: {
      prompt: "When operating an application on AWS, which security control does the customer inherit directly as part of the provider's physical infrastructure?",
      options: {
        A: ["Classification and governance of the data uploaded by the application.","The organization decides how to classify and protect its data based on workload needs and internal policies."],
        B: ["Physical and environmental protection of AWS data centers.","AWS operates facility controls, including physical access and mitigation of environmental risks. The customer inherits the benefits of these controls."],
        C: ["Access configuration for resources provisioned in the account.","The company defines permissions and policies for its users, workloads, and resources."],
        D: ["Full compliance with the application's regulatory obligations.","Customers can use AWS programs and evidence in their assessment, while evaluating their own obligations and application configuration."],
      },
      note: "Under the shared responsibility model, AWS operates the physical and environmental controls in its data centers. The company remains responsible for its security configuration, data, and applicable obligations.",
    },
    highlights: { "pt-BR": ["herda diretamente","infraestrutura física"], en: ["inherit directly","physical infrastructure"] },
  },
  31: {
    en: {
      prompt: "A team wants to simplify operations and improve application recovery on AWS. Which proposal works against that goal, given that managed services are available to meet the requirements?",
      options: {
        A: ["Automate replacement of failed instances.","Replacing resources automatically reduces dependence on manual recovery when an instance fails."],
        B: ["Plan recovery for a component outage.","Planning for failures helps teams design and test how the system recovers from disruptions."],
        C: ["Reduce direct dependencies between components.","Loose coupling limits failure propagation and lets components evolve more independently."],
        D: ["Run every component on self-managed servers even where a suitable managed service is available.","This preserves maintenance and recovery work for the team even though the scenario supports offloading part of that work."],
      },
      note: "Replaceable resources, loose coupling, and preparation for failures help reduce the impact of disruptions. In this scenario, suitable managed services let the team offload recurring operational tasks.",
    },
    highlights: { "pt-BR": ["simplificar a operação","serviços gerenciados"], en: ["simplify operations","managed services"] },
  },
  32: {
    en: {
      prompt: "A team is assessing Amazon S3 charges for a normally priced bucket outside promotional allowances. Which item has no separate fee under standard pricing?",
      options: {
        A: ["Transfer bytes from the public internet to a standard S3 endpoint during an upload.","The inbound data transfer charge is zero on this path. The upload can still incur request and storage charges."],
        B: ["Make a COPY request to store a copy in an S3 Express One Zone directory bucket.","Copying incurs a destination request charge. The copy also consumes storage."],
        C: ["Read objects with GET requests.","GET requests are priced according to the storage class and usage terms."],
        D: ["Store objects in the S3 Standard-IA storage class.","Storage is charged according to class and stored volume. Standard-IA also has class-specific conditions, such as a minimum storage duration."],
      },
      note: "Inbound traffic from the public internet through a standard S3 endpoint has no data transfer charge. The PUT request and object storage remain separate pricing dimensions.",
    },
    highlights: { "pt-BR": ["cobranças do Amazon S3","tarifa própria"], en: ["Amazon S3 charges","no separate fee"] },
  },
  33: {
    en: {
      prompt: "An online store runs its application on EC2 instances with Amazon EBS volumes. Its catalog is in Amazon RDS. Which artifacts help recover the volumes and relaunch EC2 servers after a disaster? Select two.",
      options: {
        A: ["AWS Security Hub CSPM findings","The findings help assess security posture and prioritize issues. Recovering volumes requires a backup artifact."],
        B: ["Amazon RDS snapshots","These snapshots recover the catalog database. For the EC2 servers' volumes, use EBS snapshots."],
        C: ["Amazon EBS snapshots","A volume snapshot lets the team restore its data to a new volume. The service stores the copy in AWS-managed S3 buckets."],
        D: ["Amazon Machine Images (AMIs)","The team can use an AMI with the machine image and volume mappings to launch an instance. To launch in another Region, it can first copy the AMI."],
        E: ["AWS Health Dashboard events","The dashboard reports operational events that can affect resources. Recovery plans use backups and images prepared separately."],
      },
      note: "A snapshot captures the data of an EBS volume at a point in time. An AMI provides a boot image for a new instance. A team adopting recovery in another Region can copy the artifacts and prepare the destination network resources.",
    },
    highlights: { "pt-BR": ["recuperar os volumes","relançar servidores EC2"], en: ["recover the volumes","relaunch EC2 servers"] },
  },
  34: {
    en: {
      prompt: "A company already serves customers in South America. It now wants to deploy the same application in European and Asian Regions, close to the new audiences. Which AWS Cloud benefit does this illustrate?",
      options: {
        A: ["Stop guessing required capacity","This benefit concerns adjusting the amount of capacity to demand. The scenario focuses on choosing deployment locations."],
        B: ["Benefit from economies of scale","Economies of scale come from aggregate use of the provider's infrastructure and can lower variable costs. The scenario highlights a presence in new geographies."],
        C: ["Offload data center operations to the provider","The provider handles physical tasks such as power and hardware maintenance. The highlighted requirement is making the application available in new Regions."],
        D: ["Expand quickly to multiple Regions","AWS's global footprint allows the company to deploy services in Regions close to its target markets."],
      },
      note: "AWS global infrastructure makes it easier to launch resources in different Regions. Choosing Regions close to users can reduce network latency, and deployment still depends on application readiness.",
    },
    highlights: { "pt-BR": ["implantar a mesma aplicação","perto dos novos públicos"], en: ["deploy the same application","close to the new audiences"] },
  },
  35: {
    en: {
      prompt: "A US healthcare provider needs to process protected health information in a transcription workload. The team plans to use the eligible Amazon Transcribe Medical service under the applicable AWS agreement (BAA). Which law governs the protection of this information?",
      options: {
        A: ["SOC 1","A SOC 1 report covers controls relevant to financial reporting. The scenario asks for the law governing protected health information."],
        B: ["HIPAA","HIPAA sets requirements for protecting health information. The workload must use eligible services and meet the applicable BAA and customer configuration requirements."],
        C: ["PCI DSS","PCI DSS sets security requirements for payment card data. The transcription requirement concerns protected health information."],
        D: ["SOC 2","A SOC 2 report independently assesses controls such as security, availability, confidentiality, and privacy. The scenario asks for a law specific to health information."],
      },
      note: "HIPAA protects health information in the stated context. AWS documents Amazon Transcribe Medical's eligibility and the terms of the agreement. The organization remains responsible for configuring and operating its workload to meet its requirements.",
    },
    highlights: { "pt-BR": ["informações de saúde protegidas","transcrição"], en: ["protected health information","transcription"] },
  },
  36: {
    en: {
      prompt: "A team wants to launch an EC2 instance in another Region with the same operating system and software already installed on an EBS-backed server. The subnet and security groups can be selected again. Which option provides a reusable bootable image?",
      options: {
        A: ["Create one Auto Scaling group with a load balancer and extend it across both Regions.","A group and its load balancer can use multiple zones in the same Region. A deployment in another Region has its own resources and needs a launch image."],
        B: ["Create an AMI from the instance, copy the image to the destination Region, and launch the instance from the copy.","An AMI includes the system image and block device mappings. The copy creates an AMI that can be used in the destination Region."],
        C: ["Manually reinstall the system and applications on a new instance in the destination Region.","Manual installation can rebuild the environment. An AMI lets the team reuse the prepared image for additional launches."],
        D: ["Copy only the EBS volume snapshots to the destination Region.","Snapshots can restore the volumes. Direct launches from a reusable image with volume mappings require an AMI."],
      },
      note: "The team can create an AMI from the instance and copy it to the destination Region. At launch, it configures local resources such as the subnet, security groups, and references to regional services.",
    },
    highlights: { "pt-BR": ["em outra Região","imagem inicializável reutilizável"], en: ["in another Region","reusable bootable image"] },
  },
  37: {
    en: {
      prompt: "A team needs an EBS boot volume for EC2 instances running varied development and test workloads. The goal is to balance cost and performance for environments with ordinary I/O needs. Which volume type should it choose?",
      options: {
        A: ["Throughput Optimized HDD (st1)","The st1 type is designed for data volumes that handle throughput-intensive sequential operations. Booting the instance requires a volume type with root device support."],
        B: ["Cold HDD (sc1)","The sc1 type serves as a data volume for infrequent access. A boot disk requires a type with root device support."],
        C: ["Provisioned IOPS SSD (io2)","The io2 type supports boot volumes and primarily suits workloads that need sustained IOPS and low latency."],
        D: ["General Purpose SSD (gp3)","The gp3 type combines SSD storage and boot support with a cost and performance profile suited to varied development and test workloads."],
      },
      note: "General Purpose SSD volumes fit many workload profiles and can serve as boot volumes. With gp3, IOPS and throughput can be adjusted independently of volume size within the volume type's limits.",
    },
    highlights: { "pt-BR": ["volume de inicialização","equilibrar custo e desempenho"], en: ["boot volume","balance cost and performance"] },
  },
  38: {
    en: {
      prompt: "Consider three AWS global infrastructure roles in this order. Choose a geographic area for the workload, distribute instances across isolated groups of data centers in that area, and deliver content through the edge network. Which sequence identifies the corresponding components?",
      options: {
        A: ["Regions, Availability Zones, edge points of presence.","The Region defines the selected area, the zones isolate groups of data centers, and edge points of presence bring content delivery closer."],
        B: ["Edge points of presence, Availability Zones, Regions.","Availability Zones match the second role. Region selection covers the geography, and points of presence handle edge delivery."],
        C: ["Regions, edge points of presence, Availability Zones.","The Region matches the first role. Instance placement within a Region uses Availability Zones, and edge delivery uses points of presence."],
        D: ["Availability Zones, edge points of presence, Regions.","Zones correspond to isolated groups of data centers. Regions represent geographic areas, and points of presence form the edge network."],
      },
      note: "A Region is a geographic area with Availability Zones. The zones provide isolation for resources deployed in the Region. Edge points of presence, used by CloudFront, bring content delivery closer to users.",
    },
    highlights: { "pt-BR": ["área geográfica para a carga","grupos isolados de data centers","rede de borda"], en: ["geographic area for the workload","isolated groups of data centers","edge network"] },
  },
  39: {
    en: {
      prompt: "An On-Demand Amazon EC2 instance running Amazon Linux runs for exactly one hour and thirty minutes and is terminated. Considering compute usage only, how does AWS meter the billed period?",
      options: {
        A: ["Bills 5,400 seconds, including the 30 minutes of the partial hour.","An hour equals 3,600 seconds and half an hour equals 1,800. Per-second billing includes both periods."],
        B: ["Bills two hours because it rounds the period up to the next whole hour.","Whole-hour billing applies to other platforms. On-Demand Amazon Linux supports per-second metering for a partial hour."],
        C: ["Bills only the first hour because it discards partial periods.","The seconds used after the first hour also count toward the charge."],
        D: ["Bills 5,340 seconds because the first minute is free.","The 60 seconds are the minimum billable runtime. A longer run includes its first minute."],
      },
      note: "Per-second billing for this configuration has a minimum of 60 seconds per run. The stated runtime equals 5,400 seconds of compute usage.",
    },
    highlights: { "pt-BR": ["sob demanda com Amazon Linux","uma hora e trinta minutos","uso de computação"], en: ["On-Demand Amazon EC2 instance running Amazon Linux","one hour and thirty minutes","compute usage only"] },
  },
  40: {
    en: {
      prompt: "A finance team wants to check what proportion of purchased EC2 Reserved Instance hours was actually used last month. Where can the team find the utilization report for those reservations?",
      options: {
        A: ["AWS Organizations console","Organizations helps manage accounts and consolidate billing. Cost Explorer provides the historical utilization report."],
        B: ["On-Demand Capacity Reservations page","A Capacity Reservation reserves zonal capacity matching its attributes. The cost tool reports utilization of RI discounts."],
        C: ["AWS Cost Explorer in the Billing and Cost Management console","The RI Utilization report shows how purchased and used hours compare during the selected period."],
        D: ["Reserved Instance purchasing page in the Amazon EC2 console","The EC2 page is for purchasing and managing reservations. The historical comparison of purchased and used hours is in Cost Explorer."],
      },
      note: "The AWS Cost Explorer RI Utilization report compares purchased and used reservation hours for a period. The team can select the previous month and apply relevant filters.",
    },
    highlights: { "pt-BR": ["proporção de horas compradas","relatório de utilização dessas reservas"], en: ["proportion of purchased EC2 Reserved Instance hours","utilization report"] },
  },
  41: {
    en: {
      prompt: "A team wants to delegate permissions for specific tasks through temporary sessions. In which situations does an IAM role meet this objective? Select two.",
      options: {
        A: ["Allow an authorized identity in a partner account to perform defined actions in your account.","A cross-account role establishes trust in the source and grants the session only the allowed actions."],
        B: ["Grant console access merely by creating a role, with no identity authorized to assume it.","The role requires a trust relationship and a principal authorized to assume it. It can be part of a federated console access flow."],
        C: ["Allow an AWS service to act on specific resources on the team's behalf.","A service role with suitable permissions delegates the necessary actions to that service."],
        D: ["Perform a documented root-user-only operation through an ordinary administrative role.","Ordinary administrative permissions differ from the privileges used for operations AWS documents as root-user-only."],
        E: ["Distribute a permanent access key for all operators to share.","Roles issue temporary credentials per session. Individual or delegated credentials maintain attribution of each action to its principal."],
      },
      note: "An IAM role has a trust policy defining who can assume it and policies that limit session actions. This supports cross-account delegation and service access. Members of the team can also use federated sessions.",
    },
    highlights: { "pt-BR": ["delegar permissões","sessões temporárias"], en: ["delegate permissions","temporary sessions"] },
  },
  42: {
    en: {
      prompt: "An organization moves away from buying servers upfront and begins paying monthly for the cloud resources it uses. Which change in spending model is directly tied to usage-based billing?",
      options: {
        A: ["Variable expense becomes upfront capital investment.","Buying servers upfront creates the capital investment. The organization is moving toward paying for the services it consumes."],
        B: ["Fixed operating expense becomes upfront capital investment.","The scenario starts with server purchases and ends with payment for service usage."],
        C: ["Upfront capital investment gives way to variable expense based on usage.","Upfront purchases are replaced by charges that follow the amount of resources used."],
        D: ["Upfront capital investment gives way to a fixed operating expense regardless of usage.","The billing period is monthly. The total bill is calculated according to usage."],
      },
      note: "Upfront investment in equipment gives way to an expense that varies with service usage. The monthly bill reflects total consumption during that period.",
    },
    highlights: { "pt-BR": ["comprar servidores com antecedência","pagamento baseado no consumo"], en: ["buying servers upfront","usage-based billing"] },
  },
  43: {
    en: {
      prompt: "A website uses Amazon RDS for MySQL on a DB instance. Its reporting tier runs many read queries, tolerates some replication lag, and can use separate endpoints. Which option increases read capacity while retaining the DB instance deployment model?",
      options: {
        A: ["Direct queries to the standby of a Multi-AZ DB instance deployment.","A Multi-AZ DB instance standby is for failover. Readable instances in Multi-AZ DB clusters belong to a different deployment model."],
        B: ["Create Amazon RDS read replicas and send queries to their endpoints.","Each read replica provides additional query capacity. Replication lag is compatible with the reporting requirements."],
        C: ["Queue all requests in Amazon SQS and keep reads on the existing instance.","The queue decouples components and can buffer spikes. The same instance still handles reads with its existing capacity."],
        D: ["Convert to a Multi-AZ DB instance with a separate standby and continue to read from the primary endpoint.","This setup improves instance availability. The primary still processes read queries during normal operation."],
      },
      note: "Read replicas receive source database changes asynchronously in this configuration. Sending lag-tolerant queries to replica endpoints distributes the read workload.",
    },
    highlights: { "pt-BR": ["muitas consultas de leitura","endpoints separados"], en: ["many read queries","separate endpoints"] },
  },
  44: {
    en: {
      prompt: "A company must keep part of its compute infrastructure in its own data center. It wants to provision supported AWS services there using the same tools and APIs available in the Region. Which offering meets the requirement?",
      options: {
        A: ["AWS Local Zones","A Local Zone extends Regional services to an AWS location near users. The company needs to install the infrastructure at its own site."],
        B: ["AWS Outposts","Outposts installs compatible AWS infrastructure at the customer's site and retains familiar AWS APIs and tools."],
        C: ["Amazon EC2 Dedicated Hosts","A Dedicated Host provides a physical server for the customer's exclusive use in the AWS environment. Server dedication is distinct from installing it at the company."],
        D: ["AWS Wavelength Zones","Wavelength Zones extend AWS services to the edge of communications providers' networks. The requirement is for infrastructure at the company's own facilities."],
      },
      note: "AWS Outposts extends AWS services and infrastructure to customer facilities. Choose resources supported by the selected form factor and plan the network integration for the site.",
    },
    highlights: { "pt-BR": ["em seu próprio data center","mesmas ferramentas e APIs"], en: ["in its own data center","same tools and APIs"] },
  },
  45: {
    en: {
      prompt: "A multiplayer game's authoritative server is in Northern Virginia. Measurements show that round-trip times between players in Europe and Asia and that server hurt gameplay. Which change directly addresses the distance traveled by gameplay traffic?",
      options: {
        A: ["Increase capacity with EC2 Auto Scaling in Northern Virginia.","Auto Scaling adjusts group capacity. The distance for European and Asian players stays the same while the match remains in Northern Virginia."],
        B: ["Deliver the game's static assets through Amazon CloudFront.","CloudFront delivers static and dynamic content. This option addresses file delivery while the server processing the match remains distant."],
        C: ["Purchase AWS Direct Connect for the company's office.","Direct Connect provides dedicated connectivity between the company's network and AWS. The path described runs from players to the authoritative server."],
        D: ["Deploy game servers in European and Asian Regions and direct players to nearby deployments.","Placing match processing near the players reduces the distance that communication must travel."],
      },
      note: "Game servers in suitable Regions in Europe and Asia shorten players' network paths. The application needs to assign each session to the corresponding deployment.",
    },
    highlights: { "pt-BR": ["tempo de ida e volta","distância percorrida pelo tráfego de jogo"], en: ["round-trip times","distance traveled by gameplay traffic"] },
  },
  46: {
    en: {
      prompt: "After an incident related to input handling in a custom application running on Amazon EC2, the team reviews the shared responsibility model. Which statement correctly identifies responsibility for the application's controls?",
      options: {
        A: ["Updating the guest operating system by itself takes care of application input controls.","The customer maintains the guest operating system and also implements controls in application code. Each task covers a different layer."],
        B: ["The customer is responsible for application controls such as handling incoming input.","The customer is responsible for the security of the application deployed on EC2, including how its code implements controls."],
        C: ["The AWS team that manages virtualization also implements controls in customer code.","AWS manages the underlying infrastructure. The customer continues to manage controls in the application code."],
        D: ["Responsibility for application controls transfers to the auditor reviewing the incident.","An auditor can evaluate controls and evidence. The operation of application controls remains with the customer."],
      },
      note: "The customer manages the code and configuration of its application on EC2. AWS operates the underlying infrastructure components, including the virtualization layer.",
    },
    highlights: { "pt-BR": ["tratamento de entradas","controles dessa aplicação"], en: ["input handling","application's controls"] },
  },
  47: {
    en: {
      prompt: "A Java process on Amazon EC2 needs to call an authenticated AWS API directly from code. The team wants an official library and temporary credentials from the instance role. Which components make up this solution? Select two.",
      options: {
        A: ["Key pair configured at EC2 instance launch.","An EC2 key pair can help authenticate access to the guest operating system. API request signing uses AWS-issued credentials."],
        B: ["AWS SDK for Java.","The language-specific SDK implements the API client and can retrieve credentials from a supported provider such as the instance role."],
        C: ["AWS Management Console session open in a browser to perform the operations.","The console provides interactive service access. The stated process makes its calls with the SDK and the instance's temporary credentials."],
        D: ["SSH key for access to the instance operating system.","An SSH key authenticates a session on the guest operating system. The authenticated AWS API uses its own signing mechanism."],
        E: ["Temporary role credentials with an access key ID, secret access key, and session token.","The set identifies the session, enables request signing, and includes a time-limited token."],
      },
      note: "The SDK provides an API client and signs its requests. On EC2, the process can obtain and refresh role credentials through the SDK credential provider chain without embedding permanent keys in code.",
    },
    highlights: { "pt-BR": ["biblioteca oficial","credenciais temporárias da função"], en: ["official library","temporary credentials from the instance role"] },
  },
  48: {
    en: {
      prompt: "An EC2 application needs its managed Amazon RDS DB instance to switch automatically to a replica in another Availability Zone if the primary DB instance fails. Which configuration provides that mechanism?",
      options: {
        A: ["Distribute the S3 static site through Amazon CloudFront.","CloudFront can improve content delivery and availability. The requested failover occurs at the DB instance."],
        B: ["Decouple message producers and consumers using Amazon SQS.","A queue can buffer transient consumer failures. RDS needs its own failover configuration."],
        C: ["Run the application tier on EC2 Spot Instances.","Spot Instances use interruptible compute capacity. The application tier's purchase option is independent of database replication."],
        D: ["Run an Amazon RDS DB instance as a Multi-AZ deployment.","RDS maintains a standby in another zone and can promote it automatically when the primary becomes unavailable."],
      },
      note: "A Multi-AZ DB instance maintains a synchronous standby in another zone. When a failure triggers the mechanism, RDS promotes the standby and the application can reconnect through the DB endpoint.",
    },
    highlights: { "pt-BR": ["transferir automaticamente","outra Zona de Disponibilidade"], en: ["switch automatically","another Availability Zone"] },
  },
  49: {
    en: {
      prompt: "A company needs compute capacity for a new project. Which economic advantage of AWS directly changes the need for upfront investment in equipment?",
      options: {
        A: ["The provider secures and monitors physical equipment.","Physical security is an AWS responsibility. The consumption model is what changes how capacity is funded."],
        B: ["The provider sets prices by buying the least expensive equipment available.","Economies of scale come from operating shared infrastructure for many customers. Charges depend on the service offering and usage."],
        C: ["The company adjusts running capacity as demand changes.","Elasticity aligns capacity with demand. The question asks what changes how the initial infrastructure is funded."],
        D: ["The company pays for capacity as it uses it, avoiding an upfront purchase of its own servers.","Usage-based billing lets the company get started without purchasing hardware for the entire project. The provider acquires and operates the physical infrastructure."],
      },
      note: "With an on-demand offering, the customer replaces an upfront equipment purchase with costs that track capacity usage.",
    },
    highlights: { "pt-BR": ["investir antecipadamente","equipamentos"], en: ["upfront investment","equipment"] },
  },
  50: {
    en: {
      prompt: "An application needs a managed key-value database for items with varying attributes. Which Amazon DynamoDB characteristics meet the scenario? Select two.",
      options: {
        A: ["Table storage grows automatically as the amount of data increases.","The team leaves storage management to DynamoDB. Read and write capacity has its own configuration."],
        B: ["Items in the same table can have different attributes and include document structures.","The table has a defined primary key. Other attributes can vary by item and use structures such as maps and lists."],
        C: ["Queries use JOIN to combine records from multiple tables.","DynamoDB favors key-based access patterns and lets you model related data for the queries you need."],
        D: ["The team can enable Aurora's storage block repair mechanism on the table.","The cited block repair belongs to the Aurora storage layer, which is part of a separate relational service."],
        E: ["The table SLA guarantees 99.999999999% durability.","The published DynamoDB SLA defines service availability commitments based on table configuration."],
      },
      note: "DynamoDB handles storage growth and supports items with varying attributes. Model the keys around the application's access patterns.",
    },
    highlights: { "pt-BR": ["chave-valor","atributos diferentes"], en: ["key-value database","varying attributes"] },
  },
  51: {
    en: {
      prompt: "On-premises applications that write over SMB need a new file share backed by AWS storage. The team wants to leave existing files in place and keep the applications' protocol. Which service meets this requirement?",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides a dedicated network connection. A file share requires a storage service reachable through the protocol in use."],
        B: ["AWS Storage Gateway","S3 File Gateway presents an SMB share and writes new files as S3 objects. The team can start a new share independently of the existing data."],
        C: ["Amazon S3","S3 provides object storage through an API. File Gateway exposes the bucket's objects as an SMB share."],
        D: ["AWS Backup","AWS Backup centralizes data protection and recovery. File Gateway provides the share that applications write to."],
      },
      note: "The gateway lets the applications keep using SMB. It stores new files in the S3 bucket behind the share.",
    },
    highlights: { "pt-BR": ["via SMB","novo compartilhamento"], en: ["over SMB","a new file share"] },
  },
  52: {
    en: {
      prompt: "A company is comparing AWS Enterprise Support capabilities. Which two capabilities are included in that plan? Select two.",
      options: {
        A: ["Consultative reviews and architectural guidance based on the customer's applications.","Enterprise includes consultative guidance that takes the customer's applications and use cases into account."],
        B: ["Access limited to core AWS Trusted Advisor checks.","Enterprise provides the complete set of checks and also includes Trusted Advisor Priority."],
        C: ["An initial human response target of less than 15 minutes for any production system outage.","A production system outage carries a target of less than one hour. The less-than-15-minute target applies to business-critical systems."],
        D: ["An initial response from an incident management engineer in less than five minutes for a critical system outage.","The comparison publishes this target for Unified Operations. Enterprise has a target of less than 15 minutes for critical system outages."],
        E: ["A designated Technical Account Manager, or TAM.","The designated TAM works with the customer and helps coordinate technical guidance and access to specialists."],
      },
      note: "Enterprise combines architectural guidance with designated technical account support. Compare response targets separately by case severity.",
    },
    highlights: { "pt-BR": ["AWS Enterprise Support","Selecione duas"], en: ["AWS Enterprise Support","Select two"] },
  },
  53: {
    en: {
      prompt: "An application has an HTTP origin that generates dynamic responses for visitors on multiple continents. Which global distribution service receives requests near visitors and forwards requests that require personalized responses to the origin?",
      options: {
        A: ["Amazon Route 53","Route 53 answers DNS queries and can select destinations using routing policies. Distribution and HTTP request forwarding happen at a different layer."],
        B: ["Amazon S3","S3 provides access to stored objects. It can serve as an origin, while a request that requires personalized logic must reach the application."],
        C: ["Elastic Load Balancing","A load balancer forwards traffic to registered targets and can be the distribution's origin. CloudFront provides the network of points of presence."],
        D: ["Amazon CloudFront","CloudFront receives requests through a global network of points of presence and can forward dynamic traffic to the HTTP origin."],
      },
      note: "Use CloudFront in front of the origin. Configure caching behavior for the content and forward requests that require personalized processing to the origin.",
    },
    highlights: { "pt-BR": ["origem HTTP","respostas personalizadas"], en: ["HTTP origin","personalized responses"] },
  },
  54: {
    en: {
      prompt: "A team wants to store millions of images and documents as API-accessible objects, with storage classes for different access patterns. Which service provides that model directly?",
      options: {
        A: ["Amazon EFS","EFS provides a shared NFS file system with access to directories and files."],
        B: ["AWS Storage Gateway","File Gateway serves applications that need a file interface to data stored in S3. The scenario's applications can already use an object API."],
        C: ["Amazon S3","S3 stores objects in buckets and offers classes with different storage, access, and retrieval characteristics."],
        D: ["Amazon EBS","EBS provides persistent block volumes for EC2 instances. A volume is accessed at the block level."],
      },
      note: "In S3, the application accesses objects by keys in a bucket. Choose a class based on access frequency, retrieval time, and cost.",
    },
    highlights: { "pt-BR": ["objetos acessíveis por API","classes de armazenamento"], en: ["API-accessible objects","storage classes"] },
  },
  55: {
    en: {
      prompt: "A finance team is evaluating the Cost and Usage Report 2.0 (CUR 2.0) in AWS Data Exports. Which capabilities belong to that export? Select two.",
      options: {
        A: ["Set budgets and send alerts when forecasted costs exceed a limit.","AWS Budgets sets thresholds and compares actual or forecasted values with configured budgets."],
        B: ["Provide granular cost and usage records, including fields for analysis by account and usage type.","CUR 2.0 is a detailed data table that can be exported with the columns and filters relevant to an analysis."],
        C: ["Show the default monthly spending dashboard in the billing console as a built-in function.","The console provides a billing summary. A standard CUR 2.0 export delivers files for downstream processing or visualization."],
        D: ["Provide an interactive explorer that groups costs over time and builds reports in its interface.","Cost Explorer provides the interface for visualizing and filtering trends. CUR 2.0 delivers detailed data in files."],
        E: ["Deliver data to S3 for processing in Athena or Redshift and visualization in AWS Quick Sight.","Exported files can feed analytics tools, and an integration can use the data to build analyses and dashboards."],
      },
      note: "CUR 2.0 provides detailed billing data. S3 receives the files, and analytics tools can query them or use them in visualizations.",
    },
    highlights: { "pt-BR": ["CUR 2.0","exportação de dados"], en: ["CUR 2.0","export"] },
  },
  56: {
    en: {
      prompt: "A small team wants to publish a WordPress site on a virtual server with the application preinstalled and a monthly resource bundle. Which AWS service offers this option directly?",
      options: {
        A: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys applications from code and configuration supplied by the team. The scenario calls for a ready-made WordPress image in a virtual server bundle."],
        B: ["AWS Glue","AWS Glue integrates and transforms data for analytics and machine learning."],
        C: ["Amazon Lightsail","Lightsail offers a preinstalled WordPress blueprint and plans that bundle compute, storage, and data transfer."],
        D: ["Amazon EC2","EC2 can also run WordPress, including from images. Lightsail is the offering that bundles the blueprint and monthly resources described."],
      },
      note: "Select the WordPress blueprint when creating the Lightsail instance. Then configure the site and keep the application updated.",
    },
    highlights: { "pt-BR": ["pré-instalado","pacote mensal"], en: ["preinstalled","monthly resource bundle"] },
  },
  57: {
    en: {
      prompt: "A process on a compatible EC2 instance needs local block storage for caches and scratch files. The data can be discarded when the instance stops. Which option uses disks attached to the instance's host?",
      options: {
        A: ["Amazon EBS Provisioned IOPS SSD","Provisioned IOPS SSD provides persistent block storage for applications that need sustained IOPS."],
        B: ["Amazon EFS","EFS is a managed shared file system accessible over NFS."],
        C: ["Amazon EC2 Instance Store","Instance Store provides temporary block storage on disks local to the host. It suits caches and disposable scratch data."],
        D: ["Amazon EBS Throughput Optimized HDD","Throughput Optimized HDD provides persistent volumes optimized for sequential transfer."],
      },
      note: "Instance Store depends on the instance type and host lifecycle. Rebooting preserves the data, but stopping or terminating the instance discards it.",
    },
    highlights: { "pt-BR": ["caches e arquivos intermediários","discos associados ao host"], en: ["caches and scratch files","attached to the instance's host"] },
  },
  58: {
    en: {
      prompt: "A company needs the lowest published minimum price among plans with an initial human response target of less than 15 minutes for a business-critical system outage. Which plan should it select?",
      options: {
        A: ["AWS Unified Operations","Unified Operations publishes a shorter target for critical cases and has a higher minimum price than Enterprise."],
        B: ["AWS Business Support+","Business Support+ publishes a target of less than 30 minutes for that severity."],
        C: ["Basic Support","Basic includes account and billing assistance. Technical support with response targets by severity belongs to the paid plans."],
        D: ["AWS Enterprise Support","Enterprise publishes the less-than-15-minute target for an initial human response to a critical system outage."],
      },
      note: "The published target is for the initial human response. The time needed to restore the system depends on investigation and resolution.",
    },
    highlights: { "pt-BR": ["menor preço mínimo publicado","primeira resposta humana"], en: ["lowest published minimum price","initial human response target"] },
  },
  59: {
    en: {
      prompt: "A team is migrating one commercial application to Amazon EC2. It needs to start from an image that already contains the licensed application version and vendor-certified dependencies. Which action avoids rebuilding that package?",
      options: {
        A: ["Find a vendor AMI offering in AWS Marketplace and verify the version, dependencies, and license.","An AMI product can deliver a stack already packaged by the vendor. Check the listing's terms and requirements before launching the instance."],
        B: ["Configure Cloud Migration Factory on AWS to replicate the previous infrastructure in waves.","This solution coordinates migrations at scale. The scenario calls for a prepackaged and licensed vendor distribution."],
        C: ["Build a Docker image of the application and install the runtime on the instances.","This approach requires building the image and validating the dependencies and licensing for container execution."],
        D: ["Create a Systems Manager Distributor package and distribute it to instances.","Distributor automates distribution to managed nodes. The team would still need to prepare the package and its dependencies."],
      },
      note: "Marketplace offers software products deployable through an AMI. Verify that the listing meets the required version and license model.",
    },
    highlights: { "pt-BR": ["versão licenciada","dependências certificadas"], en: ["licensed application version","vendor-certified dependencies"] },
  },
  60: {
    en: {
      prompt: "A steady workload will use the same EC2 instance type continuously for a year. The company needs to reserve capacity in a specific Availability Zone and prefers a larger discount to the ability to exchange the instance configuration. Which option meets these requirements?",
      options: {
        A: ["Savings Plans","Savings Plans discount eligible usage in exchange for an hourly spend commitment. Capacity requires a separate reservation mechanism."],
        B: ["Zonal Convertible Reserved Instance","A zonal Convertible reservation can reserve capacity and supports exchanges under its terms. A comparable Standard reservation provides a larger discount."],
        C: ["Zonal Standard Reserved Instance","The Standard class provides a larger discount than comparable Convertible offerings. Zonal scope reserves capacity for the purchased attributes in the selected Availability Zone."],
        D: ["On-Demand Dedicated Instance","This option isolates instances at the hardware level and bills them on demand. The requirement combines a one-year discount commitment with zonal reserved capacity."],
      },
      note: "The offering class determines the balance between discount and exchange flexibility. Zonal scope is what reserves capacity in the Availability Zone.",
    },
    highlights: { "pt-BR": ["Zona de Disponibilidade específica","maior desconto"], en: ["specific Availability Zone","larger discount"] },
  },
  61: {
    en: {
      prompt: "Under the shared responsibility model, AWS handles disposal of physical devices that held customer data. What process does AWS describe for devices that reach end of life?",
      options: {
        A: ["Return devices to the manufacturer as soon as they are taken out of service.","Media remains under AWS control until secure decommissioning is complete."],
        B: ["Securely decommission media using documented controls and NIST SP 800-88 techniques.","AWS describes a controlled disposal process using documented media sanitization techniques."],
        C: ["Archive the device indefinitely for customer restoration requests.","Data recovery uses service backup options or customer policies. End-of-life physical media follows the decommissioning process."],
        D: ["Delete the logical file references and release the device for ordinary disposal.","End-of-life controls require secure decommissioning before media leaves AWS control."],
      },
      note: "AWS controls physical media in its data centers throughout its lifecycle. Secure decommissioning is part of the inherited infrastructure controls.",
    },
    highlights: { "pt-BR": ["dispositivos físicos","fim da vida útil"], en: ["physical devices","end of life"] },
  },
  62: {
    en: {
      prompt: "A company uploads new, already compressed sprites to Amazon S3. The files are larger than 128 KB, stay for months, and are rarely read after upload thanks to caching on players' devices. Each object must be available for immediate reads in a class with redundancy across Availability Zones. How can the team lower its storage rate starting at upload?",
      options: {
        A: ["Upload to S3 Standard and schedule a later transition to S3 Standard-IA.","A transition can reduce storage costs when access becomes less frequent. Eligible objects must meet the minimum age for transition to Standard-IA, and transition requests are billed."],
        B: ["Upload to S3 Standard and move the objects to S3 Glacier Flexible Retrieval.","Objects in Glacier Flexible Retrieval require a restore before reading, making the class suited for archiving."],
        C: ["Keep the S3 Standard class and compress the sprites again.","The files are already compressed. Changing the class can lower the storage rate per GB for the stated access pattern."],
        D: ["Upload the new objects directly to S3 Standard-IA.","The class offers immediate reads, storage across Availability Zones, and a lower storage rate for long-lived infrequently accessed objects. Reads incur retrieval charges."],
      },
      note: "The infrequent access pattern is known at upload. Direct uploads to Standard-IA use that class's rate from the start. Account for the minimum storage duration and retrieval cost.",
    },
    highlights: { "pt-BR": ["lidos raramente desde o upload","leitura imediata"], en: ["rarely read after upload","immediate reads"] },
  },
  63: {
    en: {
      prompt: "A team combines data from S3 buckets and relational databases for a data warehouse. It wants a managed service to automate extraction, transformation, and loading and can prepare scripts with interactive sessions in SageMaker AI Studio. Which service fits this workflow?",
      options: {
        A: ["Amazon EC2","EC2 can host data integration tools installed by the team. The scenario calls for a managed ETL job service."],
        B: ["AWS Glue","Glue offers connectors and managed ETL jobs. SageMaker AI Studio can start Glue interactive sessions for preparing transformations."],
        C: ["AWS Lambda","Lambda runs event-driven functions and can trigger an external job. Glue provides the dedicated integration and ETL execution layer."],
        D: ["Amazon Athena","Athena queries data stored in S3 and can transform data through queries. Glue provides the connectors and managed ETL jobs described."],
      },
      note: "Glue combines source and target connectivity with managed ETL execution. Interactive sessions let teams prepare and test the transformation logic.",
    },
    highlights: { "pt-BR": ["extração, transformação e carga","sessões interativas"], en: ["extraction, transformation, and loading","interactive sessions"] },
  },
  64: {
    en: {
      prompt: "A company wants to run a mobile application close to users of a partner 5G carrier with AWS compute and storage in the carrier's infrastructure. Which offering fits this scenario?",
      options: {
        A: ["AWS Wavelength","An AWS Wavelength Zone extends AWS services into a telecommunications provider's infrastructure. This brings processing closer to users on supported networks."],
        B: ["AWS Amplify","Amplify provides development and hosting tools for web applications. Placing infrastructure within a carrier's network is a Wavelength capability."],
        C: ["AWS CloudShell","CloudShell provides a browser-based terminal for managing AWS resources."],
        D: ["AWS Control Tower","Control Tower helps set up and govern a multi-account environment."],
      },
      note: "Wavelength lets you place application components within the carrier's infrastructure. The benefit depends on location, network, and available services. The CLF-C02 guide lists o AWS Wavelength outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["operadora 5G parceira","infraestrutura da operadora"], en: ["partner 5G carrier","carrier's infrastructure"] },
  },
  65: {
    en: {
      prompt: "An AWS administration team wants to protect the root user and carry out daily operations with individual access and temporary credentials. Which practice meets the requirement?",
      options: {
        A: ["Give all users broad administrative access by default.","Least privilege grants only the actions and resources necessary for each person's tasks."],
        B: ["Configure MFA on the root user and leave all other administrative access protected only by a password.","Protect the root user and apply MFA to the authentication of privileged human identities as well."],
        C: ["Create permanent IAM users and manually configure individual permissions for every person.","Federation through roles provides temporary credentials. Permission sets help manage team access without individual policies for every person."],
        D: ["Use federated identities that assume roles with scoped administrative permissions and reserve the root user for tasks that require it.","Federation through roles provides individual access and temporary credentials. Protect the root user and use it only for tasks that require root access."],
      },
      note: "For day-to-day administration, AWS recommends federation and temporary credentials for people. Restrict and protect root user access.",
    },
    highlights: { "pt-BR": ["operações diárias","credenciais temporárias"], en: ["daily operations","temporary credentials"] },
  },
};
