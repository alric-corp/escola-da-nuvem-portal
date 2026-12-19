// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "An AWS account needs to run 100 On-Demand t3a.large instances concurrently in one Region. The total vCPUs exceed the applied quota for Standard instances. What action should be taken before deployment?",
      options: {
        A: ["Launch the instances and rely on the quota to increase automatically.","EC2 can raise quotas based on usage. A launch that exceeds the applied value requires an effective increase before deployment."],
        B: ["Enable enhanced networking on the instances.","Enhanced networking improves metrics such as packet rate and network latency. The vCPU quota applies independently."],
        C: ["Request an increase in the Standard On-Demand vCPU quota in AWS Service Quotas.","The T family is part of the Standard category. The request should account for all concurrent usage in that category in the Region."],
        D: ["Use Trusted Advisor to apply the increase directly.","Trusted Advisor can display limits. The increase request goes through AWS quota management."],
      },
      note: "Each t3a.large has 2 vCPUs. The 100 instances need 200 vCPUs in addition to any usage by other instances in the same quota. AWS Service Quotas accepts the request to increase the account’s regional quota.",
    },
    highlights: { "pt-BR": ["cota aplicada","uma Região"], en: ["applied quota","one Region"] },
  },
  2: {
    en: {
      prompt: "A finance team wants to filter its spending to one service and forecast the future bill from recorded consumption. Which tool offers this analysis and forecast in the same chart?",
      options: {
        A: ["AWS Cost Explorer","It can filter cost and usage to one service and display its forecast from historical data in an ungrouped chart."],
        B: ["AWS Cost and Usage Report","It delivers detailed cost and usage data for storage and downstream analysis. The visual forecast is a Cost Explorer feature."],
        C: ["AWS Budgets","It ties team-defined thresholds to alerts for actual or forecast cost and usage. The scenario calls for exploring service-level spend in a forecast chart."],
        D: ["AWS Pricing Calculator","It estimates planned scenarios and can import historical line items in the console. The scenario calls for extrapolating observed consumption in a cost report."],
      },
      note: "AWS Cost Explorer combines visual cost and usage reports with forecasts calculated from historical data. The forecast depends on sufficient data and the report’s granularity. A forecast chart accepts filters and displays an ungrouped series.",
    },
    highlights: { "pt-BR": ["consumo registrado","mesmo gráfico"], en: ["recorded consumption","same chart"] },
  },
  3: {
    en: {
      prompt: "A serverless application uses Amazon API Gateway, AWS Lambda, DynamoDB, and AWS AppSync. The team wants to identify the instrumented step where a request was delayed. Which service provides distributed tracing and a dependency map?",
      options: {
        A: ["Amazon Inspector","Inspector finds vulnerabilities and network exposure in supported resources, including certain scans for Lambda functions."],
        B: ["AWS CloudTrail","CloudTrail records account activity and selected API calls for audit purposes. X-Ray models request latency across instrumented services."],
        C: ["Amazon CloudWatch Logs","Logs collects and queries log events. The CloudWatch console also offers a view of traces supplied by X-Ray."],
        D: ["AWS X-Ray","Traces and subsegments connect timings across components and calls to instrumented dependencies."],
      },
      note: "AWS X-Ray correlates data from instrumented components to build traces and show timings, errors, and dependencies. The map is available in CloudWatch. AWS recommends OpenTelemetry for new instrumentation.",
    },
    highlights: { "pt-BR": ["etapa instrumentada","mapa de dependências"], en: ["instrumented step","dependency map"] },
  },
  4: {
    en: {
      prompt: "A company compares the available payment options for a one-year Amazon EC2 Reserved Instance offering. With the same Region, instance type, offering class, and term, which option typically offers the greatest total discount over On-Demand pricing?",
      options: {
        A: ["Partial Upfront","It combines an initial payment with charges over the term. The full upfront commitment typically yields a larger discount."],
        B: ["All Upfront","It pays for the reservation at the start and typically produces the lowest effective annual cost for the same offering."],
        C: ["Deferred payment","The payment options listed for Reserved Instances are All Upfront, Partial Upfront, and No Upfront."],
        D: ["No Upfront","It preserves upfront cash and retains the payment commitment over the term. Its discount is typically lower than full upfront payment."],
      },
      note: "Among the available payment options for a comparable offering, full upfront payment typically provides the largest discount. Compare total effective costs over the whole commitment.",
    },
    highlights: { "pt-BR": ["classe da reserva e o prazo","maior desconto total"], en: ["offering class, and term","greatest total discount"] },
  },
  5: {
    en: {
      prompt: "An application must keep serving requests if an Availability Zone in its Region fails. Which architectural practice directly addresses this requirement?",
      options: {
        A: ["Choose open-source software for every component.","Software licensing is a separate decision from how dependencies are distributed across failure locations."],
        B: ["Create tight dependencies among all components.","Tight dependencies tend to propagate failure impact; loose coupling supports isolation."],
        C: ["Distribute redundant components across multiple Availability Zones.","An Availability Zone is an isolation boundary. Healthy targets in other zones can continue serving traffic."],
        D: ["Use larger servers in one zone to anticipate demand.","More capacity per server can change performance, but the servers remain in the same failure boundary."],
      },
      note: "Distribute capacity and critical dependencies across distinct Availability Zones. Verify that healthy zones can absorb the load and that routing removes affected targets.",
    },
    highlights: { "pt-BR": ["Zona de Disponibilidade","continuar atendendo"], en: ["Availability Zone","keep serving requests"] },
  },
  6: {
    en: {
      prompt: "An operational application needs a managed key-value and document database. Each item can hold nested maps and lists. The table must use a partition key and an optional sort key. Which service is designed for this model as the primary database?",
      options: {
        A: ["Amazon Redshift","Redshift is an analytical data warehouse that can represent semi-structured documents with the SUPER type."],
        B: ["Amazon ElastiCache","Supported ElastiCache engines support JSON in an in-memory service. The scenario describes the DynamoDB table and item model."],
        C: ["Amazon DynamoDB","It identifies items through primary keys and offers map and list types for data with varying attributes."],
        D: ["Amazon Aurora","Aurora offers relational engines compatible with MySQL and PostgreSQL, which can work with JSON within a relational model."],
      },
      note: "In DynamoDB, the table defines a primary key. Other attributes can vary between items, and map and list types represent semi-structured documents.",
    },
    highlights: { "pt-BR": ["chave-valor e documentos","chave de ordenação opcional"], en: ["key-value and document","optional sort key"] },
  },
  7: {
    en: {
      prompt: "A team can pause and resume batch processing tasks. Which Amazon EC2 option uses spare capacity and has prices that change with supply and demand trends for that capacity?",
      options: {
        A: ["Spot Instance","Tolerance for interruptions allows the team to use spare capacity at the applicable Spot pool price."],
        B: ["On-Demand Instance","It pays for capacity used without a long-term commitment, at the applicable On-Demand price for the configuration."],
        C: ["Standard Reserved Instance","A Standard reservation discounts eligible EC2 usage under a commitment with defined attributes."],
        D: ["Convertible Reserved Instance","A Convertible reservation adds flexibility to exchange attributes within the commitment."],
      },
      note: "Spot Instances use spare Amazon EC2 capacity and can be interrupted when AWS needs to reclaim it. Their prices adjust gradually with long-term supply and demand trends.",
    },
    highlights: { "pt-BR": ["capacidade ociosa","oferta e demanda"], en: ["spare capacity","supply and demand trends"] },
  },
  8: {
    en: {
      prompt: "A team needs a logically isolated virtual network in AWS with its own address ranges, subnets, and route tables. Which resource constitutes that network?",
      options: {
        A: ["Amazon VPC","It provides the virtual network boundary in which the team chooses address ranges and configures subnets and routes."],
        B: ["Virtual private gateway (VGW)","It can be attached to a VPC as the AWS-side termination point of a Site-to-Site VPN connection."],
        C: ["Amazon Lightsail","It provides simplified resources such as virtual servers for application deployment. The VPC is the networking resource described."],
        D: ["Amazon WorkSpaces","It provides managed virtual desktops that use AWS connectivity."],
      },
      note: "An Amazon VPC is the virtual network that can contain subnets, route tables, and connectivity components. The team can define its addressing and topology within service limits.",
    },
    highlights: { "pt-BR": ["rede virtual logicamente isolada","sub-redes e tabelas de rotas"], en: ["logically isolated virtual network","subnets, and route tables"] },
  },
  9: {
    en: {
      prompt: "A company needs to compare application performance against agreed targets and adjust capacity for current and forecast demand. Which capability in the AWS CAF Operations perspective addresses this need?",
      options: {
        A: ["Performance and capacity management","It addresses workload performance targets, resource utilization, and current and future capacity."],
        B: ["Application portfolio management","In the Governance perspective, it manages the application portfolio in support of business strategy."],
        C: ["Amazon Personalize","It is a machine learning service for personalized recommendations."],
        D: ["Identity and access management","In the Security perspective, it manages who and what can access resources."],
      },
      note: "In the AWS CAF Operations perspective, performance and capacity management sets metrics, evaluates performance against targets, and works to keep capacity aligned with demand.",
    },
    highlights: { "pt-BR": ["metas acordadas","ajustar capacidade"], en: ["agreed targets","adjust capacity"] },
  },
  10: {
    en: {
      prompt: "A company adopts a service-oriented architecture. It wants to change a service without changing its consumers and queue orders when processing is unavailable. Which practice directly addresses these goals?",
      options: {
        A: ["Run tasks in parallel.","Running independent tasks in parallel can raise throughput. Service dependencies still depend on their interfaces and communication."],
        B: ["Implement elasticity.","Elasticity lets capacity grow or shrink with demand. Queues and contracts address the goal of separating components."],
        C: ["Design for recovery from failures.","This principle guides failure detection and recovery. Loose coupling is the specific practice for reducing service dependencies."],
        D: ["Decouple the components.","Stable interfaces and asynchronous communication let services evolve and process requests with fewer direct dependencies."],
      },
      note: "Stable interface contracts reduce dependencies across components. When asynchronous responses are acceptable, a queue lets the system keep accepting orders while the consumer recovers.",
    },
    highlights: { "pt-BR": ["arquitetura orientada a serviços","manter pedidos em fila"], en: ["service-oriented architecture","queue orders"] },
  },
  11: {
    en: {
      prompt: "A company moves an application from its own data center to AWS. Which benefit lets its team spend more time on business activities?",
      options: {
        A: ["Transfer physical server installation and power management to AWS.","Operating the data center becomes the provider’s responsibility, freeing the team to spend more effort on business activities."],
        B: ["Transfer all data protection and encryption decisions to AWS.","AWS offers encryption mechanisms. Customers assess their requirements and choose the applicable configuration and controls for their data."],
        C: ["Transfer patching of the EC2 guest operating system to AWS.","The EC2 guest operating system remains under customer management. AWS operates the physical infrastructure and virtualization layer."],
        D: ["Eliminate charges for every resource consumed by the application.","Charges depend on the services and usage. Limited free offers have specific conditions."],
      },
      note: "In the cloud, AWS operates the physical infrastructure. The team can redirect some work previously spent operating the data center to developing and running its product.",
    },
    highlights: { "pt-BR": ["próprio data center","atividades de negócio"], en: ["own data center","business activities"] },
  },
  12: {
    en: {
      prompt: "A company hosts its own application on Amazon EC2 instances. How is responsibility divided for physical infrastructure, the application, and its data?",
      options: {
        A: ["AWS secures the physical infrastructure, and the customer secures its application and data.","AWS secures the data centers and underlying infrastructure. The customer configures and protects the application and data it manages."],
        B: ["AWS secures the infrastructure, application, and data, and the customer manages identities alone.","On EC2, identity is only one part of the customer’s responsibility. Data, applications, and the guest operating system also require customer controls."],
        C: ["The customer secures the physical infrastructure, and AWS secures the application and data.","AWS operates the physical infrastructure. The resources and application controlled by the customer fall under its responsibility."],
        D: ["AWS and the customer share each of the three responsibilities equally.","Responsibilities are assigned by layer. For example, the customer protects the guest operating system and AWS protects virtualization."],
      },
      note: "The Shared Responsibility Model assigns the security of cloud infrastructure to AWS. When operating an application on EC2, the customer handles its application, data, access controls, and guest operating system.",
    },
    highlights: { "pt-BR": ["aplicação própria","infraestrutura física"], en: ["its own application","physical infrastructure"] },
  },
  13: {
    en: {
      prompt: "A mobile app needs temporary, narrowly scoped AWS credentials for two audiences, users authenticated through social providers and signed-out guests. Which feature covers both cases?",
      options: {
        A: ["AWS Security Hub","It correlates security findings to prioritize issues and support response."],
        B: ["Amazon Cognito identity pool","It can accept a supported provider token or a signed-out guest, depending on configuration, and return credentials with permissions from an IAM role."],
        C: ["AWS AppSync","It offers managed GraphQL and publish/subscribe APIs with authorization options that can trust existing identities."],
        D: ["AWS IAM Identity Center","It centralizes authenticated workforce access to AWS accounts and applications."],
      },
      note: "When configured for both audiences, an Amazon Cognito identity pool provides temporary credentials limited by IAM roles. Guest access should receive only the permissions it needs.",
    },
    highlights: { "pt-BR": ["credenciais temporárias","visitantes sem login"], en: ["temporary","signed-out guests"] },
  },
  14: {
    en: {
      prompt: "An organization wants centralized backup frequency and retention policies for storage volumes, instances, and databases in AWS and for supported on-premises virtual machines. Which service satisfies this requirement?",
      options: {
        A: ["AWS Storage Gateway","It provides hybrid storage interfaces to on-premises environments. The centralized plans in the scenario are an AWS Backup capability."],
        B: ["AWS Backup","It lets one plan specify scheduling and retention for supported cloud and integrated on-premises resources."],
        C: ["AWS DataSync","It moves data between storage systems. The scenario calls for managing recovery points across multiple resource types."],
        D: ["AWS Elastic Disaster Recovery","The service focuses on server replication and recovery with low downtime."],
      },
      note: "With AWS Backup, the team creates plans to schedule and retain recovery points for supported resources. On-premises resources must be integrated according to resource type and regional availability.",
    },
    highlights: { "pt-BR": ["políticas centralizadas","máquinas virtuais locais compatíveis"], en: ["centralized backup","supported on-premises virtual machines"] },
  },
  15: {
    en: {
      prompt: "An application needs to access AWS resources with least privilege and expiring credentials, without distributing long-term access keys. Which approach meets these goals?",
      options: {
        A: ["Add the application to an IAM user group.","An IAM user group collects IAM users and applies policies to its members. The group itself is not an identity the application can assume."],
        B: ["Use an IAM policy directly as the application’s credential.","A policy describes permissions that can be evaluated for a request. Session credentials result from the assumed identity."],
        C: ["Distribute an IAM user’s access keys to the application.","IAM user access keys are long-term credentials that require appropriate storage and rotation."],
        D: ["Create an IAM role with limited permissions for the application to assume.","By assuming the approved role, the application receives expiring session credentials with defined permissions."],
      },
      note: "An IAM role defines permissions and specifies who may assume it. The application uses temporary session credentials, and the team can restrict actions and resources to what it needs.",
    },
    highlights: { "pt-BR": ["mínimo de permissões","credenciais que expiram"], en: ["least privilege","expiring credentials"] },
  },
  16: {
    en: {
      prompt: "A company stores images in Amazon S3. It wants objects with a specific prefix to move to S3 Glacier Instant Retrieval at a specified age while remaining in the same bucket. Which feature should it use?",
      options: {
        A: ["S3 access control list","An ACL controls certain bucket and object permissions when ACLs are enabled."],
        B: ["AWS Storage Gateway","It connects on-premises applications to cloud storage through file, volume, or tape interfaces."],
        C: ["S3 Lifecycle transition rule","The rule can filter by prefix and transition eligible objects between storage classes at the specified age."],
        D: ["AWS Transfer Family","It provides managed file transfer services. Storage class changes inside the bucket are managed by S3."],
      },
      note: "An S3 Lifecycle rule combines filters and transition actions for eligible objects. For S3 Glacier Instant Retrieval, consider retrieval fees and the 90-day minimum storage duration.",
    },
    highlights: { "pt-BR": ["após uma idade definida","mesmo bucket"], en: ["at a specified age","same bucket"] },
  },
  17: {
    en: {
      prompt: "A service receives a high volume of client connections. It needs a load balancer that can accept TCP and UDP traffic and terminate TLS on a dedicated listener. Which load balancer meets these requirements?",
      options: {
        A: ["Classic Load Balancer","Classic Load Balancers support TCP and SSL listeners, in addition to HTTP and HTTPS. Their protocol list excludes UDP."],
        B: ["Application Load Balancer","Application Load Balancers use HTTP and HTTPS listeners for routing at the application layer."],
        C: ["Network Load Balancer","Network Load Balancers can accept both TCP and UDP, with a TLS listener available to decrypt incoming client connections."],
        D: ["Gateway Load Balancer","Gateway Load Balancers forward IP packets to virtual appliances through GENEVE. They serve an appliance fleet instead of terminating application TLS sessions."],
      },
      note: "A Network Load Balancer can use TCP, UDP, and TLS listeners to send traffic to registered targets. With a TLS listener, it can terminate the incoming TLS connection using a certificate.",
    },
    highlights: { "pt-BR": ["TCP e UDP","terminação TLS"], en: ["TCP and UDP","terminate TLS"] },
  },
  18: {
    en: {
      prompt: "An EC2 instance already has a public IPv4 address, and its network rules allow internet traffic. The subnet needs an IPv4 default route for direct internet communication. What should be the target of this route?",
      options: {
        A: ["NAT Gateway","A public NAT gateway lets resources in private subnets initiate internet connections. It is not the direct route target for a publicly addressed instance."],
        B: ["NAT instance","A NAT instance is a customer-managed EC2 instance commonly used to translate outbound connections for private subnets."],
        C: ["Internet Gateway","The IPv4 default route points to the internet gateway attached to the VPC. The instance uses its assigned public IPv4 address for direct internet communication."],
        D: ["Amazon API Gateway","API Gateway publishes and manages application APIs. It does not provide general internet routing for a VPC subnet."],
      },
      note: "A VPC internet gateway is attached to the VPC and used as the internet route target. For IPv4, it maps the instance's public address to its private address. Routing, addressing, and security rules all have to allow the intended traffic.",
    },
    highlights: { "pt-BR": ["endereço IPv4 público","comunicação direta com a internet"], en: ["public IPv4 address","direct internet communication"] },
  },
  19: {
    en: {
      prompt: "A security team is reviewing AWS policy before assessing only resources it owns and is authorized to evaluate. Which services are explicitly listed for assessments that fall within the policy and do not require prior AWS approval? (Select TWO.)",
      options: {
        A: ["Amazon S3","The published list of services covered by the no-prior-approval provision does not name Amazon S3."],
        B: ["Amazon Aurora","The AWS policy expressly names Amazon Aurora. It covers customer-owned resources subject to the policy conditions."],
        C: ["AWS Identity and Access Management (IAM)","IAM does not appear in the permitted-services list for assessments without prior AWS approval."],
        D: ["AWS Security Token Service (AWS STS)","AWS STS is absent from the published list. The no-prior-approval provision does not cover it."],
        E: ["Amazon RDS","The AWS policy expressly names customer-owned Amazon RDS resources among permitted services, subject to its conditions."],
      },
      note: "The AWS policy distinguishes assessments of customer-owned resources from assessments of AWS infrastructure itself. Its permitted-services list names Amazon Aurora and Amazon RDS. Other policy conditions still apply.",
    },
    highlights: { "pt-BR": ["recursos próprios","expressamente na lista","Selecione DUAS"], en: ["resources it owns","explicitly listed","Select TWO"] },
  },
  20: {
    en: {
      prompt: "A review team is organizing its findings by the six named pillars of the AWS Well-Architected Framework. Which entries are formal pillar names? (Select TWO.)",
      options: {
        A: ["Scalability","Scalability describes how a workload handles growth. The pillars have a separate, explicit list of names."],
        B: ["High Availability","High availability is a workload objective addressed under Reliability. The formal pillar is called Reliability."],
        C: ["Sustainability","Sustainability is a pillar concerned with reducing the environmental impact of cloud workloads."],
        D: ["Agility","Agility is a cloud benefit associated with shorter provisioning and experimentation cycles. It is not one of the named pillars."],
        E: ["Performance Efficiency","Performance Efficiency is a pillar concerned with using computing resources efficiently to meet workload requirements."],
      },
      note: "The six pillars are Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability. Scalability, availability, and agility are related concepts used to assess workloads.",
    },
    highlights: { "pt-BR": ["seis pilares","nomes oficiais de pilares","Selecione DUAS"], en: ["six named pillars","formal pillar names","Select TWO"] },
  },
  21: {
    en: {
      prompt: "A web application adds capacity during peak periods and releases it as requests fall, avoiding idle instances. Which cloud benefit does this pattern illustrate?",
      options: {
        A: ["Durability","Durability describes the ability to retain data over time. The scenario concerns changes in compute capacity."],
        B: ["Rapid provisioning of capacity","Rapid provisioning describes how quickly resources become available. The scenario explicitly includes releasing them as demand declines."],
        C: ["Elasticity","Elasticity lets the application adjust its resource allocation in both directions as traffic changes."],
        D: ["High availability","High availability focuses on keeping a workload accessible through failures or disruptions. Here the focus is capacity proportional to demand."],
      },
      note: "Elasticity means adjusting capacity to match demand. With a suitable scaling policy, a workload can add resources when demand rises and release them when demand falls.",
    },
    highlights: { "pt-BR": ["adiciona capacidade","a libera"], en: ["adds capacity","releases it"] },
  },
  22: {
    en: {
      prompt: "A team is evaluating how to expand EC2 capacity. One proposal increases the number of instances, and another replaces an instance with a compatible type offering more CPU and memory. Which statements classify these changes correctly? (Select TWO.)",
      options: {
        A: ["Changing to a larger instance type is horizontal scaling.","Increasing the capacity of one instance is a vertical change. The number of instances stays the same."],
        B: ["Adding EC2 instances to the fleet is horizontal scaling.","Adding instances allows a fleet to share more load among separately running resources."],
        C: ["Both proposals are forms of horizontal scaling.","Adding instances changes fleet size. Choosing a larger instance type changes the capacity per instance."],
        D: ["Adding EC2 instances to the fleet is vertical scaling.","Adding instances changes the count of capacity units, so it is horizontal scaling."],
        E: ["Changing to a larger instance type is vertical scaling.","A larger compatible type can give an individual instance more CPU or memory without expanding the fleet."],
      },
      note: "Horizontal scaling adds resources to share load across a fleet. Vertical scaling increases the capacity of an individual resource, such as by selecting a larger EC2 instance type.",
    },
    highlights: { "pt-BR": ["quantidade de instâncias","mais CPU e memória","Selecione DUAS"], en: ["number of instances","more CPU and memory","Select TWO"] },
  },
  23: {
    en: {
      prompt: "A company is moving from a self-managed PostgreSQL server to a provisioned RDS for PostgreSQL DB instance. Which benefit reduces the administrator's operating-system maintenance work?",
      options: {
        A: ["A guaranteed fivefold speed increase for every database engine.","Performance depends on the engine, configuration, and workload. Aurora's performance guidance does not establish a promise for each RDS engine."],
        B: ["AWS manages the underlying operating system and handles its maintenance patches.","With Amazon RDS, the service performs underlying operating-system updates. Administrators can plan applicable changes in a maintenance window."],
        C: ["The provisioned DB instance automatically switches to a larger class whenever CPU usage rises.","The RDS instance class is a configurable property changed through a modification. Managed maintenance does not imply an automatic class change on load."],
        D: ["RDS automatically encrypts the data in the client before it sends the data to the database.","RDS can protect storage with server-side encryption. Client-side encryption before transmission is an application concern."],
      },
      note: "Amazon RDS performs maintenance on the underlying operating system and provides options for scheduling applicable updates. The customer still manages application and database settings within the service.",
    },
    highlights: { "pt-BR": ["autogerenciado","manutenção do sistema operacional"], en: ["self-managed","operating-system maintenance"] },
  },
  24: {
    en: {
      prompt: "In an AWS compliance review, which control is inherited from AWS because it concerns the facilities that host AWS services?",
      options: {
        A: ["Patch management across the cloud provider and customer application layers","AWS handles patches in the infrastructure it manages. Customers have their own patch obligations for components such as self-managed guest systems and applications."],
        B: ["Applying Amazon S3 bucket policies","Bucket policies express which principals may perform particular actions on the customer's bucket and objects."],
        C: ["Implementing customer IAM policies","The customer defines the permissions that apply to its identities or resources using IAM policies."],
        D: ["Physical and environmental controls at AWS data centers","Controls such as physical security and protection of AWS facilities are operated by AWS and inherited by the customer."],
      },
      note: "AWS operates the data center facilities and supplies their physical and environmental controls. Other controls, such as patch management, have separate AWS and customer obligations according to the service used.",
    },
    highlights: { "pt-BR": ["controle é herdado","instalações"], en: ["control is inherited","facilities"] },
  },
  25: {
    en: {
      prompt: "A security administrator wants to check whether a specific action would be allowed under an IAM policy and a supported resource policy supplied for the test. The administrator must avoid calling the target service or changing the live policies. Which feature meets this need?",
      options: {
        A: ["IAM Policy Simulator","It evaluates the specified action and resource against supported policies and context without performing the service request."],
        B: ["AWS Config","AWS Config tracks resource configuration and evaluates it against rules. That compliance evaluation has a different purpose from simulating a specific authorization decision."],
        C: ["Amazon Inspector","Inspector identifies software vulnerabilities and unintended network exposure in supported workloads."],
        D: ["AWS Systems Manager","Systems Manager organizes operational management and automation tasks. The authorization simulation is an IAM feature."],
      },
      note: "The IAM Policy Simulator evaluates authorization inputs and returns simulated allow or deny decisions. Supported policy types and scenarios are documented. The simulation does not execute the action and its result can differ from live authorization when some policy controls or context are outside the simulation.",
    },
    highlights: { "pt-BR": ["seria permitida","política de recurso compatível","sem chamar o serviço de destino"], en: ["would be allowed","supported resource policy","avoid calling the target service"] },
  },
  26: {
    en: {
      prompt: "Several departments use separate AWS accounts. The company wants AWS to consider the accounts' combined eligible usage when applying service volume pricing tiers. Which approach delivers that benefit while keeping the separate accounts?",
      options: {
        A: ["Upgrade the accounts to AWS Enterprise Support.","Enterprise Support provides technical assistance and proactive guidance. The support tier does not aggregate department usage for billing."],
        B: ["Use AWS Organizations with consolidated billing.","AWS calculates eligible volume pricing tiers across accounts in the consolidated bill, while the departments can keep their individual accounts."],
        C: ["Purchase a three-year All Upfront Convertible Reserved Instance.","An EC2 reservation gives an eligible usage discount under its term. It does not make multiple accounts share volume tiers."],
        D: ["Move every resource into one shared AWS account.","Using one account would discard the requested separation. Organizations can keep accounts separate while consolidating their charges."],
      },
      note: "Consolidated billing combines eligible consumption from member accounts in an AWS organization. When a pricing dimension has volume tiers, the billing system can use combined usage to determine the applicable tier.",
    },
    highlights: { "pt-BR": ["uso elegível somado","faixas de preço por volume","contas separadas"], en: ["combined eligible usage","volume pricing tiers","separate accounts"] },
  },
  27: {
    en: {
      prompt: "A company on Basic Support wants a designated Technical Account Manager, strategic reviews with AWS experts, and access to AWS Countdown for planning a critical launch. Which of these plans meets the requirements at the lowest published minimum monthly cost?",
      options: {
        A: ["Upgrade to AWS Business Support+.","Business Support+ offers technical case support. Its documented features do not include a designated TAM."],
        B: ["Upgrade to AWS Enterprise Support.","Enterprise Support includes a designated TAM, strategic reviews, and access to AWS Countdown. Its published minimum is lower than the Unified Operations minimum."],
        C: ["Keep Basic Support.","Basic Support offers account and billing assistance, service health checks, and access to documentation. These benefits do not include a designated TAM."],
        D: ["Upgrade to AWS Unified Operations.","Unified Operations includes the designated TAM and additional capabilities such as a designated Domain Specialist Engineer. Its monthly minimum exceeds Enterprise Support's."],
      },
      note: "Enterprise Support includes a designated TAM, strategic reviews, and access to AWS Countdown. Unified Operations also has a designated TAM and adds higher-touch capabilities. Its published monthly minimum is higher.",
    },
    highlights: { "pt-BR": ["Technical Account Manager designado","AWS Countdown","menor custo mensal mínimo publicado"], en: ["designated Technical Account Manager","AWS Countdown","lowest published minimum monthly cost"] },
  },
  28: {
    en: {
      prompt: "An AWS Business Support+ customer opens a case at the Production system down severity. What is the published target for the initial human response?",
      options: {
        A: ["Less than 15 minutes for Business-critical system down.","A target of less than 15 minutes is listed for that severity in Enterprise Support. Business Support+ lists less than 30 minutes at the business-critical severity."],
        B: ["Less than 15 minutes for Production system down.","The published Business Support+ target for this production severity is less than one hour."],
        C: ["Less than one hour for Production system down.","The Business Support+ comparison lists a first human response in less than one hour for this severity."],
        D: ["Less than one hour for Production system impaired.","The published target for a production system that is impaired rather than down is less than four hours."],
      },
      note: "The comparison lists an initial human response in less than one hour for Production system down. Production system impaired and Business-critical system down are separate severities with their own response targets.",
    },
    highlights: { "pt-BR": ["Business Support+","Production system down","primeira resposta humana"], en: ["Business Support+","Production system down","initial human response"] },
  },
  29: {
    en: {
      prompt: "A company expects constant usage of the same eligible EC2 configuration for three years. It can commit for the full term and wants the larger published reservation discount without relying on spare capacity subject to interruption. Which purchase option fits?",
      options: {
        A: ["Amazon EC2 Standard Reserved Instances","Standard RIs are designed for predictable use and offer greater advertised savings than Convertible RIs in exchange for less configuration flexibility."],
        B: ["Amazon EC2 On-Demand Instances","On-Demand is suitable when flexibility is needed, but does not apply the reservation discount for a three-year commitment."],
        C: ["Amazon EC2 Convertible Reserved Instances","Convertible RIs trade some of the published discount for the ability to exchange for different configurations under specified conditions."],
        D: ["Amazon EC2 Spot Instances","AWS can reclaim Spot capacity, so it does not fit a workload that must avoid Spot interruptions."],
      },
      note: "Standard Reserved Instances offer the larger discount range among these RI classes when configuration flexibility is unnecessary. The actual price still depends on the specific offering, and the capacity reservation depends on whether the RI is zonal.",
    },
    highlights: { "pt-BR": ["mesma configuração elegível do EC2","três anos","maior desconto publicado"], en: ["same eligible EC2 configuration","three years","reservation discount"] },
  },
  30: {
    en: {
      prompt: "An operations team already has a security finding. It needs to explore relationships among AWS resources and events in a behavior graph to investigate the finding's cause. Which service is designed for this task?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty detects threats and produces findings. Analysts can use Detective to investigate the relationships behind a GuardDuty finding."],
        B: ["Amazon Inspector","Inspector searches supported workloads for vulnerabilities and unintended network exposure. The behavior graph used in this scenario belongs to Detective."],
        C: ["Amazon Detective","Detective provides an interactive behavior graph with relationships between findings, resources, and activities to support investigations."],
        D: ["AWS Security Hub","Security Hub correlates and prioritizes security signals and findings. The specific Detective behavior graph is designed for detailed investigation of related activity."],
      },
      note: "Amazon Detective builds behavior graphs from AWS activity data for interactive investigation. The graphs help analysts follow related entities and events to understand the origin and extent of a finding.",
    },
    highlights: { "pt-BR": ["achado de segurança","grafo de comportamento","investigar"], en: ["security finding","behavior graph","investigate"] },
  },
  31: {
    en: {
      prompt: "An organization must process a workload at its own site. It wants AWS-managed hardware there and wants to provision supported services using familiar AWS APIs and tools. Which solution meets these requirements?",
      options: {
        A: ["Lambda@Edge","Lambda@Edge runs code at locations used by CloudFront. The execution location is not hardware at the customer's site."],
        B: ["AWS Outposts","Outposts brings supported AWS services to AWS-managed hardware installed at the customer's location."],
        C: ["AWS Direct Connect","Direct Connect provides a dedicated network connection to AWS. It does not supply local compute capacity at the customer's location."],
        D: ["AWS DataSync","DataSync transfers data between supported storage locations. Transferring data is a different requirement from running compute workloads locally."],
      },
      note: "AWS Outposts extends supported AWS infrastructure and services into a customer facility. The workload can run locally on managed capacity and use familiar tools, while the Outpost remains integrated with its home AWS Region.",
    },
    highlights: { "pt-BR": ["em suas próprias instalações","hardware operado pela AWS no local","APIs e ferramentas da AWS"], en: ["at its own site","AWS-managed hardware","AWS APIs and tools"] },
  },
  32: {
    en: {
      prompt: "A team launches a private EC2 instance from an EBS-backed AMI. Some launch settings can be supplied by defaults. Which of these resources can be omitted entirely for this launch?",
      options: {
        A: ["An Elastic IP address","An Elastic IP address is an optional static public IPv4 address. A private instance can launch using only private addressing."],
        B: ["A VPC subnet for the instance's network interface","The instance is placed in a VPC subnet even if a default subnet is used to fill in the launch parameters."],
        C: ["A security group for the instance's network interface","The interface uses a security group to control traffic. AWS can assign the VPC's default security group if no custom group is chosen."],
        D: ["An EBS root volume","The chosen AMI uses EBS for its root device, so Amazon EC2 creates and attaches a root EBS volume at launch."],
      },
      note: "An EBS-backed EC2 instance launches in a VPC subnet with a security group and an EBS root volume. Defaults and the AMI can supply some of these settings. A static public IPv4 address is optional.",
    },
    highlights: { "pt-BR": ["instância privada do EC2","volume raiz no EBS","dispensado por completo"], en: ["private EC2 instance","EBS-backed AMI","omitted entirely"] },
  },
  33: {
    en: {
      prompt: "A team needs a serverless service to publish a REST API and a second service that runs application code in response to a CloudFront viewer request. Which two services meet these needs? (Select TWO.)",
      options: {
        A: ["Amazon EMR Serverless","It runs data processing jobs using engines such as Spark and Hive. These are analytics jobs, distinct from API publishing and CloudFront event handling."],
        B: ["Amazon OpenSearch Serverless","It manages collections for search and analytics workloads. Publishing a public API and executing CloudFront functions are separate capabilities."],
        C: ["Amazon API Gateway","It publishes and manages REST API endpoints that can call a backend such as a Lambda function."],
        D: ["Lambda@Edge","It associates Lambda functions with CloudFront events, including incoming viewer requests, and runs them close to viewers."],
        E: ["Amazon ElastiCache Serverless","It provisions and scales an in-memory cache. API publication and edge execution are handled by other services."],
      },
      note: "API Gateway manages API endpoints. Lambda@Edge runs functions for CloudFront events such as viewer requests. Both handle the necessary server infrastructure, as do the other serverless offerings in this question for their own workloads.",
    },
    highlights: { "pt-BR": ["publicar uma API REST","solicitação de visualizador do CloudFront"], en: ["publish a REST API","CloudFront viewer request"] },
  },
  34: {
    en: {
      prompt: "A media company wants viewers on different continents to retrieve reusable website assets with low latency. It needs a CDN that caches responses near viewers and accepts origins such as S3 and web servers. Which service should it use?",
      options: {
        A: ["Amazon S3 Transfer Acceleration","It accelerates supported transfers between clients and a bucket across distance. The scenario calls for caching and delivery from several origin types."],
        B: ["Amazon CloudFront","Its CDN caches eligible responses near viewers and supports S3 origins and custom HTTP origins."],
        C: ["Amazon CloudWatch","CloudWatch collects telemetry such as metrics and logs. That visibility supports operations, while a CDN delivers assets."],
        D: ["AWS CloudTrail","CloudTrail records activity in the AWS account to support auditing. It does not distribute website content."],
      },
      note: "CloudFront serves cacheable content from edge locations and goes to the configured origin on cache misses. The origin can be an S3 bucket or a supported HTTP server.",
    },
    highlights: { "pt-BR": ["CDN","armazene respostas em cache perto do público"], en: ["CDN","caches responses near viewers"] },
  },
  35: {
    en: {
      prompt: "An administrator is reviewing JSON permission policies for an S3 bucket and its objects. Which policies can authorize an IAM user to read the objects, subject to AWS policy evaluation? (Select TWO.)",
      options: {
        A: ["An S3 bucket policy","A bucket policy can grant a specified principal access to the bucket's objects using resource ARNs and actions."],
        B: ["A Route 53 routing policy","It controls responses to DNS queries. S3 evaluates its authorization policies separately."],
        C: ["An S3 object access control list (ACL)","An enabled ACL can grant supported permissions through ACL grants. An ACL uses an access control model separate from JSON IAM policies."],
        D: ["A VPC subnet network ACL","It filters packets entering or leaving a subnet. S3 object authorization is evaluated through S3 and IAM access controls."],
        E: ["An IAM identity-based policy attached to the user","A policy attached to an IAM identity can allow S3 actions such as reading specific objects."],
      },
      note: "A bucket policy is a resource-based policy on the bucket. An IAM identity-based policy applies to a principal. An applicable explicit deny still takes precedence, and cross-account access may require permissions on both sides.",
    },
    highlights: { "pt-BR": ["políticas de permissão em JSON","autorizar um usuário do IAM"], en: ["JSON permission policies","authorize an IAM user"] },
  },
  36: {
    en: {
      prompt: "A web application runs on Amazon EC2 across multiple Availability Zones. Which combination routes requests to healthy targets when available and adjusts the number of instances as demand changes? (Select TWO.)",
      options: {
        A: ["Elastic Load Balancing","It distributes incoming traffic to registered targets and uses health checks to control routing."],
        B: ["AWS App2Container","It assesses and packages existing applications for container deployment. It does not operate this EC2 fleet or route web requests."],
        C: ["AWS AppConfig","It deploys and validates configuration changes. The scenario requires traffic distribution and capacity adjustment."],
        D: ["Amazon WorkSpaces Applications","It streams desktop applications to users and scales its own streaming infrastructure. It does not balance the requests for this EC2 web fleet."],
        E: ["Amazon EC2 Auto Scaling","An Auto Scaling group maintains the desired fleet size and changes it according to scaling policies. Integration with the load balancer manages instance registration."],
      },
      note: "The Auto Scaling group adds and removes instances according to its policies. With an attached load balancer target group, those instances register and deregister automatically, and the load balancer normally directs requests to healthy targets.",
    },
    highlights: { "pt-BR": ["a destinos íntegros quando disponíveis","ajusta a quantidade de instâncias"], en: ["to healthy targets when available","adjusts the number of instances"] },
  },
  37: {
    en: {
      prompt: "A space research team uploads large satellite images and videos as individual S3 objects. It wants to transfer parts of each object in parallel and retry only the parts that fail. Which feature meets both requirements?",
      options: {
        A: ["Use the S3 multipart upload API.","Multipart upload supports concurrent transfers and independent retries for the parts of one object."],
        B: ["Call the BatchWriteItem API.","BatchWriteItem batches DynamoDB item changes. It does not upload data to S3."],
        C: ["Choose the S3 Intelligent-Tiering storage class.","Intelligent-Tiering adjusts storage tiers according to access patterns. Part-level upload happens separately from storage class selection."],
        D: ["Enable Cross-Origin Resource Sharing (CORS).","CORS controls how browser applications from other origins can interact with the bucket. It does not divide or retry parts of a transfer."],
      },
      note: "Multipart upload splits a single object into independently transferable parts. S3 assembles the parts into the final object when the client completes the upload.",
    },
    highlights: { "pt-BR": ["em paralelo","partes que falharem"], en: ["in parallel","retry only the parts that fail"] },
  },
  38: {
    en: {
      prompt: "An application running on an EC2 instance needs the instance ID, the AMI ID, and the Availability Zone of the machine where it is running. What can it use to read these attributes locally?",
      options: {
        A: ["Amazon Machine Image (AMI)","An AMI defines the image used at launch. The running instance's identity and placement belong to the launched instance."],
        B: ["Instance user data","User data contains startup configuration supplied by the caller. The identity document provides the actual launch attributes."],
        C: ["Resource tags","Tags are optional labels for organizing resources. They do not establish the instance's identity or placement."],
        D: ["Instance metadata","The instance identity document exposed by IMDS describes the running instance, its AMI, and its Availability Zone."],
      },
      note: "The EC2 Instance Metadata Service provides an instance identity document with the attributes in the question. IMDSv2 uses a session token. IAM policies determine the permissions of the instance role, and the operating system identifies the running kernel version.",
    },
    highlights: { "pt-BR": ["ID da instância","ler esses atributos localmente"], en: ["instance ID","read these attributes locally"] },
  },
  39: {
    en: {
      prompt: "A company's auditor requests AWS's SOC 1 and SOC 2 reports to evaluate the controls operated by its cloud provider. Which service provides access to those AWS reports?",
      options: {
        A: ["AWS Artifact","Authorized users can retrieve the available AWS SOC reports through AWS Artifact."],
        B: ["AWS Certificate Manager","ACM provisions and manages public and private TLS certificates. AWS compliance reports are available through Artifact."],
        C: ["AWS GovCloud (US)","GovCloud consists of AWS Regions designed for certain regulated workloads. The AWS reports are distributed through Artifact."],
        D: ["AWS Audit Manager","Audit Manager helps an organization collect evidence for its own assessments. Artifact distributes AWS's independent compliance reports."],
      },
      note: "AWS Artifact provides access to AWS security and compliance documents, including applicable SOC reports. The organization still evaluates its own controls and obligations.",
    },
    highlights: { "pt-BR": ["relatórios SOC 1 e SOC 2 da AWS","provedor de nuvem"], en: ["AWS's SOC 1 and SOC 2 reports","cloud provider"] },
  },
  40: {
    en: {
      prompt: "A company has no SQL Server license to bring to AWS. Its database administrator must manage the Windows host through Remote Desktop Protocol (RDP) and test different CPU and memory configurations. Which option provides a ready-to-use SQL Server Standard installation with the least licensing setup?",
      options: {
        A: ["Run SQL Server on Amazon Aurora and manage the license with AWS License Manager.","Aurora supports MySQL and PostgreSQL compatibility. SQL Server Standard requires a compatible service or a self-managed host."],
        B: ["Launch an EC2 instance from a Windows Server AMI with SQL Server Standard and its license included.","This AMI includes SQL Server Standard and the license. An administrator can connect to the EC2 host through RDP and choose an appropriate instance type."],
        C: ["Use Amazon RDS for SQL Server Standard and connect to the underlying Windows host through RDP.","RDS for SQL Server manages the host and provides database connections. RDP access to the underlying host is a requirement for a self-managed deployment."],
        D: ["Install SQL Server on EC2 and purchase and manage a separate SQL Server Standard license.","A separately licensed installation can work where the license terms allow, but it adds license procurement and installation to the project."],
      },
      note: "A Windows Server AMI with SQL Server Standard includes the software and its license on Amazon EC2. The customer controls the operating system and can select a compatible EC2 instance type for each test.",
    },
    highlights: { "pt-BR": ["administrar o host Windows","SQL Server Standard pronto para uso"], en: ["manage the Windows host","ready-to-use SQL Server Standard"] },
  },
  41: {
    en: {
      prompt: "A company wants to migrate an on-premises MySQL database to Amazon RDS for MySQL. It needs a managed database migration that performs an initial load and can replicate ongoing changes until cutover. Which service meets the requirements?",
      options: {
        A: ["AWS Glue","Glue supplies data integration and ETL capabilities. It is not the managed homogeneous database migration with full load and ongoing replication requested here."],
        B: ["AWS Transform MGN","It rehosts servers using replication. Here the target is a managed RDS database rather than a rehosted server."],
        C: ["AWS Database Migration Service (AWS DMS)","DMS supports full load and change data capture for supported self-managed MySQL sources and RDS for MySQL targets."],
        D: ["AWS Schema Conversion Tool (AWS SCT)","Schema conversion is mainly used to adapt schemas and database code across engines. The requirement is to copy and replicate data between matching engines."],
      },
      note: "AWS DMS supports homogeneous MySQL migrations. A full load copies existing data, and change data capture can keep the target up to date while the team prepares the cutover.",
    },
    highlights: { "pt-BR": ["carga inicial","replicar mudanças contínuas"], en: ["initial load","replicate ongoing changes"] },
  },
  42: {
    en: {
      prompt: "An application needs a managed API that detects objects and scenes in product photos and returns labels that can be used to organize the image catalog. Which AWS service provides this API?",
      options: {
        A: ["Amazon Rekognition","It detects objects and scenes in images and provides labels and confidence values."],
        B: ["Amazon Macie","Macie helps discover sensitive data in S3. A product photo label is an output of image analysis."],
        C: ["Amazon OpenSearch Service","It can index and query labels that an application already extracted. The prompt asks for the managed API that detects the labels."],
        D: ["Amazon SageMaker AI","It provides tooling for building, training, and deploying ML models. Rekognition supplies a managed image-label operation directly."],
      },
      note: "Amazon Rekognition offers image label detection. Applications can store the returned labels in a catalog or search index to help users find relevant images.",
    },
    highlights: { "pt-BR": ["objetos e cenas","retorne rótulos"], en: ["objects and scenes","returns labels"] },
  },
  43: {
    en: {
      prompt: "An administrator is assigning permissions to IAM users through IAM user groups. Which statement describes how user membership in these groups works?",
      options: {
        A: ["A group can contain multiple users, and a user can belong to multiple groups.","IAM supports both multiple users per group and membership in multiple groups for an individual user."],
        B: ["An IAM user group can contain other user groups.","The group membership model accepts users. IAM user groups cannot be nested."],
        C: ["An account can create an unlimited number of IAM user groups.","IAM imposes quotas on group count and group memberships. These limits are documented separately."],
        D: ["IAM automatically adds all account users to a default group.","Administrators create the desired groups and assign users. IAM has no pre-populated group for all users."],
      },
      note: "A user may belong to several IAM user groups and receives the permissions granted to the groups, subject to policy evaluation. Group quotas apply and each group's members are individual users.",
    },
    highlights: { "pt-BR": ["grupos de usuários do IAM","participação nesses grupos"], en: ["IAM user groups","user membership"] },
  },
  44: {
    en: {
      prompt: "A security team needs a service that continuously detects suspicious activity in AWS accounts and workloads and creates findings. It also plans to use AWS Network Firewall active threat defense to block corresponding threats. Which service provides the findings?",
      options: {
        A: ["Amazon Macie","Macie identifies sensitive data and certain security risks in Amazon S3. The scenario calls for detection across a broader set of account and workload signals."],
        B: ["Amazon GuardDuty","GuardDuty detects suspicious activity and can produce findings for indicators covered by AWS Network Firewall active threat defense."],
        C: ["AWS WAF","It evaluates HTTP and HTTPS requests against rules for protected web resources. GuardDuty provides continuous threat findings across supported AWS signals."],
        D: ["AWS Shield","Shield protects supported resources against distributed denial of service (DDoS). The question asks for broad threat detection findings."],
      },
      note: "GuardDuty analyzes supported activity and reports findings. A managed active threat defense rule group in AWS Network Firewall can block traffic associated with supported findings. The firewall performs the blocking. AWS Network Firewall appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["detecte continuamente atividades suspeitas","fornece as descobertas"], en: ["continuously detects suspicious activity","provides the findings"] },
  },
  45: {
    en: {
      prompt: "During a migration to AWS, a team wants to protect its workload networks and compute systems by deploying layered network controls and hardened server images. Which capability in the AWS CAF Security perspective covers this work?",
      options: {
        A: ["Data protection","This capability includes data classification, encryption, and controls for how data is accessed and used. The scenario focuses on network and compute controls."],
        B: ["Infrastructure protection","This capability includes layered controls for protecting workload systems and networks, including network filtering and hardened images."],
        C: ["Identity and access management","This capability grants and governs access for human and machine identities. It complements the infrastructure protection controls described in the question."],
        D: ["Threat detection","The detection capability identifies suspicious behavior and potential misconfiguration. Layered controls and hardened images are preventive measures under infrastructure protection."],
      },
      note: "The AWS CAF Security perspective treats infrastructure protection as layered safeguards for systems and services. Network segmentation, traffic filtering, and hardened images are examples.",
    },
    highlights: { "pt-BR": ["controles de rede em camadas","imagens de servidor reforçadas"], en: ["layered network controls","hardened server images"] },
  },
  46: {
    en: {
      prompt: "A team expects sustained growth in users, traffic, and data volume. It wants the ability to add capacity and keep response times within target as load grows. Which architecture property describes this goal?",
      options: {
        A: ["Design for failure","This practice helps a workload withstand component failures and recover. The question specifically concerns growth in workload demand."],
        B: ["Scalability","A scalable architecture can adjust resources to serve a growing workload while meeting its performance objectives."],
        C: ["Decoupling components","Loose coupling reduces component dependencies and can support independent scaling. The property named by the growth objective is scalability itself."],
        D: ["Using serverless compute","Serverless services manage infrastructure and can provide automatic scaling. Scalability is an architecture property that can also apply to other compute models."],
      },
      note: "Scalability means the ability to serve a changing load by adjusting resources. Achieving a specific response-time objective depends on identifying bottlenecks and measuring how the design behaves under load.",
    },
    highlights: { "pt-BR": ["crescimento contínuo","manter o tempo de resposta dentro da meta"], en: ["sustained growth","keep response times within target"] },
  },
  47: {
    en: {
      prompt: "An insurer obtained datasets from AWS Data Exchange and exported them to Amazon S3. The team needs a visual editor to create, run, and monitor managed Spark extract, transform, and load (ETL) jobs. Which tool should it use?",
      options: {
        A: ["AWS Glue Studio","It provides an editor to compose, run, and monitor managed ETL jobs, including visual jobs using Spark."],
        B: ["AWS Storage Gateway","Storage Gateway connects on-premises applications to AWS storage. It is not a visual Spark job editor."],
        C: ["Generative BI in AWS Quick Sight","It supports analytics workflows such as dashboard questions and data summaries. It does not provide Glue Studio's Spark job authoring and monitoring."],
        D: ["Amazon Athena","Athena supports querying and analysis, including SQL and some Spark capabilities. AWS Glue Studio is the visual editor for building and operating these ETL jobs."],
      },
      note: "AWS Glue Studio is a graphical interface for building and observing ETL jobs. Glue can run those jobs with its managed Spark engine, using data already exported to S3. AWS Data Exchange appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["editor visual","com Spark"], en: ["visual editor","managed Spark"] },
  },
  48: {
    en: {
      prompt: "An application uses a fleet of On-Demand EC2 instances to process customer transactions. It needs to reduce idle capacity during periods of low demand while automatically adding capacity when traffic returns and maintaining a minimum healthy fleet. What should the team use?",
      options: {
        A: ["Use a custom script that only shuts down low-utilization instances.","This script can reduce capacity, but it does not restore capacity when demand rises or manage the desired healthy fleet size."],
        B: ["Use an EC2 Auto Scaling group with a dynamic scaling policy.","The group scales out and in based on a metric within configured capacity limits and replaces unhealthy instances according to its health configuration."],
        C: ["Replace every On-Demand instance with Spot Instances.","Spot can reduce the unit price, but AWS may reclaim its capacity. Substitution alone does not manage the minimum fleet or change instance count with demand."],
        D: ["Change to a larger EC2 instance type and keep a fixed fleet.","A larger instance changes capacity per server. A fixed-size fleet still carries idle capacity when customer demand falls."],
      },
      note: "Dynamic scaling policies change an EC2 Auto Scaling group's desired capacity within its minimum and maximum bounds. The group can remove unneeded instances and add capacity when the metric indicates higher demand.",
    },
    highlights: { "pt-BR": ["reduzir a capacidade ociosa","tamanho mínimo"], en: ["reduce idle capacity","maintaining a minimum healthy fleet"] },
  },
  49: {
    en: {
      prompt: "A team wants a managed data warehouse that runs analytical SQL queries over large datasets and integrates with BI tools. Which AWS service fits?",
      options: {
        A: ["Amazon Redshift","Redshift is a managed data warehouse designed for analytical SQL and BI integration."],
        B: ["Amazon DynamoDB","DynamoDB is a NoSQL key-value and document database for operational applications."],
        C: ["Amazon S3","S3 stores objects. Other services, including Redshift, can query data stored there."],
        D: ["Amazon RDS","RDS manages relational database instances for workloads such as transactional applications."],
      },
      note: "The requirement combines analytical storage and SQL query execution. Redshift provides both and can query external data in an S3 data lake.",
    },
    highlights: { "pt-BR": ["data warehouse gerenciado","consultas analíticas SQL"], en: ["managed data warehouse","analytical SQL queries"] },
  },
  50: {
    en: {
      prompt: "A team wants to apply allow and deny rules to traffic entering and leaving an Amazon VPC subnet. Which feature works at that scope?",
      options: {
        A: ["Security group","Security groups apply to associated resource interfaces. Rules grant access and track connection state."],
        B: ["AWS Config","AWS Config records configurations and evaluates compliance through rules."],
        C: ["Network ACL","A network ACL associates stateless rules with one or more subnets. Its rules can allow or deny traffic."],
        D: ["AWS IAM","IAM controls identities and permissions for actions on AWS resources."],
      },
      note: "A network ACL filters traffic at the subnet boundary. Because the rules are stateless, configure the required permissions for each direction.",
    },
    highlights: { "pt-BR": ["permissão e negação","sub-rede"], en: ["allow and deny","subnet"] },
  },
  51: {
    en: {
      prompt: "An application continuously receives telemetry events and needs a durable stream that multiple consumers can read independently in real time. Which service meets this requirement?",
      options: {
        A: ["AWS Glue","Glue integrates data. Its streaming jobs can read and transform records from an existing Kinesis stream."],
        B: ["Amazon OpenSearch Service","OpenSearch Service indexes data for search and analysis. It can serve as an analytical destination for stream data."],
        C: ["Amazon Kinesis Data Streams","The service stores records in streams for a configurable retention period. Different applications can read from the same stream."],
        D: ["Amazon EMR","EMR provides distributed processing engines such as Apache Spark that can process data from a stream."],
      },
      note: "Kinesis Data Streams ingests and retains records for independent consumers. Glue, EMR, and OpenSearch can participate in downstream processing or analysis.",
    },
    highlights: { "pt-BR": ["fluxo durável","vários consumidores"], en: ["durable stream","multiple consumers"] },
  },
  52: {
    en: {
      prompt: "An Amazon S3 general purpose bucket already has versioning enabled. The company wants an additional authentication factor for permanently deleting a version or changing the versioning state. Which feature meets this requirement?",
      options: {
        A: ["Remove object deletion permissions from every user.","Removing permissions blocks deletes governed by the policy. The requirement allows authorized deletes after additional verification."],
        B: ["Enable S3 Block Public Access.","Block Public Access restricts mechanisms that grant public access to the bucket and its objects."],
        C: ["Grant bucket access to one administrator.","Restricting access to one administrator narrows the set of authorized identities. Additional verification is a separate requirement."],
        D: ["Enable MFA Delete on the bucket.","MFA Delete requires additional authentication when permanently deleting versions or changing the bucket versioning state."],
      },
      note: "The feature covers permanent deletion of an object version. A simple delete in a versioned bucket can create a delete marker while retaining earlier versions.",
    },
    highlights: { "pt-BR": ["fator adicional de autenticação","excluir permanentemente uma versão"], en: ["additional authentication factor","permanently deleting a version"] },
  },
  53: {
    en: {
      prompt: "A company is considering replacing some of its own data center infrastructure with AWS services. Which are two potential benefits of the migration? (Select TWO.)",
      options: {
        A: ["Automatically receive retail discounts when buying physical servers.","Cloud economies of scale affect service consumption under the applicable pricing models."],
        B: ["Bring new products or features to market faster.","On-demand provisioning reduces the wait for infrastructure to develop, test, and launch changes."],
        C: ["Automatically defer operating expense payments.","Usage-based pricing ties costs to consumption and follows the applicable billing terms."],
        D: ["Trade variable expenses for more upfront capital expenses.","Migration can turn upfront infrastructure purchases into variable usage expenses."],
        E: ["Reduce the total cost of owning infrastructure.","Lower facility, idle capacity, and maintenance costs can reduce TCO. The outcome depends on the workload and design."],
      },
      note: "On-demand availability supports agility. TCO can fall as the company maintains less of its own infrastructure and adjusts consumption to demand.",
    },
    highlights: { "pt-BR": ["infraestrutura do próprio data center","benefícios potenciais"], en: ["own data center infrastructure","potential benefits"] },
  },
  54: {
    en: {
      prompt: "A company wants to protect its account root user and avoid excessive workload permissions. Which practices does AWS IAM recommend? (Select TWO.)",
      options: {
        A: ["Avoid root user access keys and remove existing keys when possible.","AWS recommends protecting the root user with MFA and avoiding root access keys."],
        B: ["Grant only permissions needed for the task.","Least privilege limits the actions an identity can perform."],
        C: ["Require inline policies for every IAM policy.","Customer managed policies can be reused and managed centrally. Inline policies serve cases that require a direct association."],
        D: ["Treat a bastion host as a replacement for IAM access policies.","A bastion host provides a network access point. IAM policies govern identity permissions on AWS resources."],
        E: ["Grant broad permissions to all workloads by default.","Broad permissions increase access exposure. AWS recommends limiting actions, resources, and conditions to workload requirements."],
      },
      note: "Protect the root user with MFA and minimize long-term credentials. Grant workloads only the required access, preferably using roles with temporary credentials.",
    },
    highlights: { "pt-BR": ["proteger o usuário raiz","evitar permissões excessivas"], en: ["protect its account root user","avoid excessive workload permissions"] },
  },
  55: {
    en: {
      prompt: "A workload will use an EC2 instance for three months. It cannot tolerate Spot capacity interruptions, and the company wants to pay only for usage without a term commitment or a requirement for isolated hardware. Which option fits?",
      options: {
        A: ["Dedicated Instance","Dedicated tenancy provides physical isolation from other customers. The scenario has no such requirement."],
        B: ["Reserved Instance","A reservation discounts eligible usage with a one- or three-year commitment."],
        C: ["On-Demand Instance","Compute billing follows usage without a term commitment or Spot purchasing."],
        D: ["Spot Instance","AWS can reclaim Spot capacity, interrupting the instance according to its configured behavior."],
      },
      note: "On-Demand pricing fits a short time horizon when the workload should avoid a long-term commitment and the Spot interruption mechanism.",
    },
    highlights: { "pt-BR": ["três meses","sem assumir um compromisso de prazo"], en: ["three months","without a term commitment"] },
  },
  56: {
    en: {
      prompt: "A company needs to copy large datasets from on-premises storage to Amazon S3 on a recurring schedule. It wants a managed service that schedules transfers, tracks execution, and verifies data integrity. Which service should it use?",
      options: {
        A: ["AWS Data Exchange","Data Exchange publishes and provides access to third-party datasets through subscriptions."],
        B: ["AWS DataSync","DataSync manages copy tasks between supported storage systems. It can schedule runs, track progress, and verify copied data."],
        C: ["AWS Direct Connect","Direct Connect provides dedicated connectivity. It can carry DataSync traffic while DataSync performs copy tasks."],
        D: ["AWS Transfer Family","Transfer Family provides endpoints and workflows using file exchange protocols. The scenario calls for recurring bulk synchronization between storage systems."],
      },
      note: "DataSync supports recurring bulk data movement. A transfer task groups the source, destination, schedule, and verification settings.",
    },
    highlights: { "pt-BR": ["armazenamento local para o Amazon S3","agendar as transferências"], en: ["on-premises storage to Amazon S3","schedules transfers"] },
  },
  57: {
    en: {
      prompt: "A team needs to discover personal data stored in Amazon S3 buckets and send findings to a workflow through Amazon EventBridge. Which security service performs the discovery?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty detects threats to accounts and workloads based on activity signals."],
        B: ["Amazon Rekognition","Rekognition identifies visual elements in images and videos."],
        C: ["Amazon Macie","Macie discovers and classifies sensitive data in S3 and publishes findings to EventBridge."],
        D: ["Amazon Cognito","Cognito provides user authentication and authorization for applications."],
      },
      note: "Macie inspects S3 objects for sensitive data and creates findings that EventBridge can route to a supported target or further processing.",
    },
    highlights: { "pt-BR": ["dados pessoais armazenados em buckets","Amazon EventBridge"], en: ["personal data stored in Amazon S3 buckets","Amazon EventBridge"] },
  },
  58: {
    en: {
      prompt: "A team has EC2 Convertible Reserved Instances and wants to exchange their configuration. Which two statements describe the exchange rules? (Select TWO.)",
      options: {
        A: ["An exchange converts the reservation into recurring capacity for a few hours each week.","An exchange converts an existing reservation into another eligible reservation for the applicable term. Reserving capacity involves separate mechanisms."],
        B: ["An exchange can change instance family, operating system, tenancy, and, in eligible transitions, the payment option.","Convertible reservations permit changes to these attributes. The exchange rules restrict some payment transitions."],
        C: ["AWS describes Convertible as the RI type with the greatest discount.","AWS presents Standard RIs as the option with the greatest typical discounts. Convertible RIs emphasize exchange flexibility."],
        D: ["The new reservation must have a total value equal to or greater than the reservation being exchanged.","AWS calculates the resulting quantity to meet or exceed the remaining total value of the original reservation."],
        E: ["The new reservation must have a total value equal to or less than the reservation being exchanged.","The remaining total value stays the same or increases in an exchange. AWS may adjust quantity to satisfy the rule."],
      },
      note: "A Convertible RI can be exchanged for an eligible configuration. For example, No Upfront can be exchanged for Partial or All Upfront. The exchange must meet the original reservation's total-value minimum.",
    },
    highlights: { "pt-BR": ["Instâncias Reservadas Conversíveis","regras aplicáveis à troca"], en: ["Convertible Reserved Instances","exchange rules"] },
  },
  59: {
    en: {
      prompt: "Which AWS services have global scope within the commercial partition, with a globally managed content distribution or account identity? (Select TWO.)",
      options: {
        A: ["Amazon RDS","RDS instances and clusters are provisioned in Regions. Some engines provide cross-Region replication."],
        B: ["Amazon CloudFront","A CloudFront distribution uses the global network of points of presence to deliver content."],
        C: ["AWS Batch","Batch compute environments and job queues are configured in a supported Region."],
        D: ["AWS Identity and Access Management","IAM is global within a partition. Account identities can be used in its supported Regions."],
        E: ["Amazon DynamoDB","DynamoDB tables are scoped to a Region. Global tables replicate data among selected Regions."],
      },
      note: "CloudFront operates global distributions and IAM maintains identities within a partition. Cross-Region replication extends the coverage of a resource provisioned in Regions.",
    },
    highlights: { "pt-BR": ["escopo global","partição comercial"], en: ["global scope","commercial partition"] },
  },
  60: {
    en: {
      prompt: "Which service is the source of official AWS notices about scheduled maintenance or incidents that can affect resources in an account?",
      options: {
        A: ["Amazon SNS","SNS can distribute notifications to recipients. The event describing an AWS incident or maintenance originates in AWS Health."],
        B: ["Amazon SES","SES facilitates sending and receiving email for applications and organizations."],
        C: ["Amazon CloudWatch","CloudWatch supplies metrics, logs, and alarms for monitored resources and applications."],
        D: ["AWS Health","AWS Health publishes service and account events describing impact and relevant actions."],
      },
      note: "The AWS Health Dashboard organizes AWS events. Account-specific events help identify resources that can be affected by an incident or scheduled change.",
    },
    highlights: { "pt-BR": ["fonte dos avisos oficiais","manutenção programada"], en: ["source of official AWS notices","scheduled maintenance"] },
  },
  61: {
    en: {
      prompt: "For a self-managed Amazon EC2 instance, who patches the operating system underlying the physical host under the Shared Responsibility Model?",
      options: {
        A: ["AWS","AWS is responsible for the host operating system and virtualization layer supporting EC2 instances."],
        B: ["Customer","The customer patches the guest operating system and applications on its instance."],
        C: ["Instance image publisher","The image publisher can release an updated AMI, which supplies the guest system for instances launched from it."],
        D: ["AWS and the customer jointly patch the same physical host.","Patch management is a shared control across layers. AWS operates the physical host layer and the customer operates its guest system."],
      },
      note: "The host is part of the infrastructure operated by AWS. In self-managed EC2, the customer patches the guest system, which runs in the virtual machine.",
    },
    highlights: { "pt-BR": ["sistema operacional subjacente do host físico","Responsabilidade Compartilhada"], en: ["operating system underlying the physical host","Shared Responsibility Model"] },
  },
  62: {
    en: {
      prompt: "A company is looking for independent vendors developing SaaS products and security tools that run on or integrate with AWS. Which AWS Partner Network path fits these vendors?",
      options: {
        A: ["AWS Partner Network Services Path","The Services Path is for consulting, professional services, and managed services partners."],
        B: ["AWS Partner Network Software Path","The Software Path supports companies that develop software products that run on or integrate with AWS."],
        C: ["Technical Account Management","A TAM provides guidance and coordinates proactive technical support for eligible plans."],
        D: ["Support Concierge","Support Concierge helps eligible customers with account and billing matters."],
      },
      note: "The AWS Partner Network provides paths that reflect what partners offer. The Software Path fits vendors building products that integrate with AWS.",
    },
    highlights: { "pt-BR": ["fornecedores independentes","executados na AWS ou integrados"], en: ["independent vendors","run on or integrate with AWS"] },
  },
  63: {
    en: {
      prompt: "For an audit, a team needs to discover EC2 instances automatically and receive continuous findings for software vulnerabilities and unintended network exposure. Which service is designed for this?",
      options: {
        A: ["AWS WAF","AWS WAF evaluates incoming web requests to supported resources and can filter traffic based on rules."],
        B: ["Amazon Inspector","Inspector discovers supported workloads, scans for software vulnerabilities, and produces network reachability findings for EC2 instances."],
        C: ["AWS Systems Manager Patch Manager","Patch Manager automates applying patches and tracks compliance with patch settings for managed nodes."],
        D: ["Amazon CloudFront","CloudFront delivers content over a global network of points of presence."],
      },
      note: "Inspector continuously produces EC2 vulnerability and network reachability findings. Teams can use the findings to prioritize remediation in their audit process.",
    },
    highlights: { "pt-BR": ["receber achados contínuos","vulnerabilidades de software e exposição de rede"], en: ["continuous findings","software vulnerabilities and unintended network exposure"] },
  },
  64: {
    en: {
      prompt: "A team wants a dedicated network connection from its on-premises environment to AWS to reach a VPC, with a more predictable path than the public internet. Which service provides the link?",
      options: {
        A: ["AWS Site-to-Site VPN","Site-to-Site VPN provides IPsec tunnels. Supported configurations can use an existing Direct Connect connection as transport."],
        B: ["AWS Client VPN","Client VPN gives individual users remote access through a VPN client."],
        C: ["AWS Direct Connect","Direct Connect provides dedicated connectivity to AWS. Supported interfaces and routing resources allow access to a VPC."],
        D: ["AWS VPN CloudHub","VPN CloudHub connects on-premises networks through VPN tunnels with a common gateway."],
      },
      note: "Direct Connect provides the dedicated connection. If encryption is required, the design can add a supported protection mechanism such as Site-to-Site VPN over the link.",
    },
    highlights: { "pt-BR": ["enlace de rede dedicado","ambiente local e a AWS"], en: ["dedicated network connection","on-premises environment to AWS"] },
  },
  65: {
    en: {
      prompt: "A team is estimating AWS costs at standard rates before applying credits or free allowances. Which two items have their own charge within the scope stated in each option? (Select TWO.)",
      options: {
        A: ["Provision native AWS resources with CloudFormation, considering only stack orchestration.","CloudFormation has no additional orchestration charge for native AWS resource types. Charges for the provisioned resources follow each service's prices."],
        B: ["Create an additional VPC, considering only the VPC itself.","Creating the VPC itself has no fee. Services used within the VPC, such as a NAT gateway, have their own prices."],
        C: ["Keep an AWS-provided Elastic IP associated with a running EC2 instance.","An AWS-provided Elastic IP incurs the public IPv4 charge even when associated with a running instance."],
        D: ["Send data from on premises to Amazon S3 over an existing Site-to-Site VPN, considering only the standard S3 inbound data transfer rate.","Standard Amazon S3 inbound data transfer has no charge. The VPN connection, S3 storage, and S3 requests can incur their own charges."],
        E: ["Transfer data between EC2 instances in different Regions over a VPC peering connection.","EC2 traffic across inter-Region VPC peering is subject to inter-Region data transfer rates. Pricing depends on the Regions involved."],
      },
      note: "An AWS-provided Elastic IP incurs a public IPv4 charge. Sending data between EC2 instances in different Regions incurs an inter-Region transfer charge. Standard S3 ingress and the VPN connection are separate billing items.",
    },
    highlights: { "pt-BR": ["tarifas padrão","escopo indicado em cada alternativa"], en: ["standard rates","scope stated in each option"] },
  },
};
