// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A company migrates self-managed servers to Amazon EC2 and brings its own application software licenses. Which cost does the company manage directly?",
      options: {
        A: ["Cost of the hardware infrastructure on AWS.","AWS acquires, operates, and maintains the underlying hardware. The company pays for the EC2 service it consumes."],
        B: ["Cost of physical security for the AWS data center.","AWS manages the physical security of its facilities."],
        C: ["Cost of power for the AWS servers.","AWS handles power for the physical infrastructure in its data centers."],
        D: ["Cost of application software licenses.","Under the bring-your-own-license arrangement in this scenario, the company is responsible for the licenses it brings."],
      },
      note: "The company manages and pays for its own application licenses under the relevant license terms. AWS operates the data center infrastructure, while the company pays AWS for the cloud services it uses.",
    },
    highlights: { "pt-BR": ["servidores que ela mesma administra","gerencia diretamente"], en: ["self-managed servers","manage directly"] },
  },
  2: {
    en: {
      prompt: "Which AWS service or feature can be used to capture information about inbound and outbound IP traffic on network interfaces in a VPC?",
      options: {
        A: ["Internet gateway","An internet gateway provides a route between a VPC and the internet. VPC Flow Logs records IP traffic information."],
        B: ["AWS CloudTrail","CloudTrail records supported account activity and API events. Flow logs record network flow metadata."],
        C: ["VPC Endpoint","A VPC endpoint provides private access to compatible services or resources. Flow logs observe IP traffic at network interfaces."],
        D: ["VPC Flow Logs","The feature captures information about IP traffic entering and leaving the monitored network interfaces."],
      },
      note: "VPC Flow Logs records IP flow metadata, such as source, destination, and whether traffic was accepted or rejected. Destinations include CloudWatch Logs, Amazon S3, and Amazon Data Firehose.",
    },
    highlights: { "pt-BR": ["tráfego IP de entrada e de saída","interfaces de rede de uma VPC"], en: ["inbound and outbound IP traffic","network interfaces in a VPC"] },
  },
  3: {
    en: {
      prompt: "Which AWS services offer service-specific reserved nodes or reserved throughput that can lower the cost of steady usage? (Select TWO.)",
      options: {
        A: ["Amazon CloudWatch","CloudWatch pricing depends on features such as the metrics, alarms, and logs used. The question concerns reserved nodes or database throughput."],
        B: ["AWS Lambda","Eligible Lambda usage can benefit from Compute Savings Plans. That purchasing model commits to hourly spend rather than to reserved database throughput or nodes."],
        C: ["Amazon S3","S3 charges for dimensions such as storage, requests, and transfer. It offers storage classes and volume pricing tiers."],
        D: ["Amazon Redshift","Customers can purchase reserved nodes for an eligible provisioned Redshift deployment and receive the applicable price reduction."],
        E: ["Amazon DynamoDB","DynamoDB offers reserved read and write capacity for eligible Standard tables using provisioned throughput."],
      },
      note: "Select reserved nodes for eligible provisioned Redshift clusters or reserved read and write capacity for eligible DynamoDB Standard tables in provisioned mode. Compare the commitment with the workload's expected use.",
    },
    highlights: { "pt-BR": ["nós reservados ou capacidade de processamento reservada","uso previsível"], en: ["reserved nodes or reserved throughput","steady usage"] },
  },
  4: {
    en: {
      prompt: "A company needs to invoke an AWS Step Functions workflow each time an Amazon EC2 instance state changes. Which AWS service can the company use to meet this requirement?",
      options: {
        A: ["Amazon EventBridge","EventBridge can route the emitted EC2 events to a Step Functions state machine."],
        B: ["Amazon Connect Customer","This service provides a cloud contact center and customer interaction workflows."],
        C: ["AWS Fargate","Fargate provides managed compute for containers. EventBridge can route events to workflow targets."],
        D: ["Amazon SageMaker AI","SageMaker AI supports machine learning model development and deployment. EventBridge handles the EC2 event routing in this scenario."],
      },
      note: "Amazon EC2 emits state-change events. An EventBridge rule can match the relevant events and use a Step Functions state machine as a target.",
    },
    highlights: { "pt-BR": ["iniciar um fluxo de trabalho","mudar de estado"], en: ["invoke an AWS Step Functions workflow","instance state changes"] },
  },
  5: {
    en: {
      prompt: "Which benefits do Amazon EC2 Reserved Instances offer for matching usage? (Select TWO.)",
      options: {
        A: ["Reserve capacity when the reservation has zonal scope.","A zonal Reserved Instance includes capacity in the specified Availability Zone. A regional Reserved Instance provides a billing benefit without reserving capacity."],
        B: ["Cancel the commitment whenever demand falls.","Reserved Instance discounts apply over a fixed term. A decline in demand does not end the purchasing commitment."],
        C: ["Automatically get dedicated hardware.","Hardware isolation is configured through EC2 tenancy options. A Reserved Instance purchase by itself does not change tenancy."],
        D: ["High availability","High availability depends on architecture choices such as redundant resources across Availability Zones."],
        E: ["Reduced cost","Matching usage receives a discounted rate based on the purchasing term and payment choice."],
      },
      note: "A Reserved Instance discounts matching usage for the term. An eligible reservation with zonal scope also provides capacity in its specified Availability Zone.",
    },
    highlights: { "pt-BR": ["instâncias reservadas","uso compatível"], en: ["Reserved Instances","matching usage"] },
  },
  6: {
    en: {
      prompt: "A mission-critical Linux application runs every Monday from 6 AM to 10 PM. Before each run, the company needs to hold capacity in a specific Availability Zone and already has an eligible Savings Plan with unused commitment during the run. Which option meets both requirements?",
      options: {
        A: ["Regional Reserved Instances","A regional Reserved Instance applies a billing discount. Capacity Reservation is the separate mechanism that holds capacity in a specific Availability Zone."],
        B: ["On-Demand Capacity Reservation with Savings Plan","Once active, the reservation holds matching capacity in the specified Availability Zone. A matching Savings Plan can apply to eligible charges."],
        C: ["Spot Instances","Spot capacity is spare capacity that EC2 can reclaim, so it is unsuitable when capacity must be held for the workload."],
        D: ["Dedicated Hosts","This option provides a physical server dedicated to the customer. Its billing and discount options are distinct from applying an existing Savings Plan to the usage described here."],
      },
      note: "A Capacity Reservation holds matching EC2 capacity while active. An existing Savings Plan can discount eligible charges within the available hourly commitment. Unused reservations remain billable while active, and application resilience depends on the workload design.",
    },
    highlights: { "pt-BR": ["reservar capacidade","saldo de compromisso"], en: ["hold capacity in a specific Availability Zone","unused commitment"] },
  },
  7: {
    en: {
      prompt: "A company is building a web application for external customers. It needs managed user sign-in that accepts assertions from those customers' existing SAML 2.0 identity providers. Which AWS service should it use?",
      options: {
        A: ["AWS CLI.","The command line interface controls AWS services from a shell."],
        B: ["AWS Identity and Access Management (IAM).","IAM controls authorization to AWS resources and supports federation to AWS roles. The scenario calls for sign-in to a customer-facing application."],
        C: ["AWS IAM Identity Center.","IAM Identity Center centralizes workforce access to AWS accounts and supported applications, including through SAML 2.0."],
        D: ["Amazon Cognito.","A Cognito user pool can accept external SAML 2.0 identity providers for sign-in to a web application."],
      },
      note: "Amazon Cognito user pools support sign-in to the company's application through a SAML 2.0 identity provider. The application uses the resulting tokens to manage authenticated sessions.",
    },
    highlights: { "pt-BR": ["aplicação web para clientes externos","provedores de identidade SAML 2.0"], en: ["web application for external customers","SAML 2.0 identity providers"] },
  },
  8: {
    en: {
      prompt: "Under the AWS shared responsibility model, which actions are the responsibility of AWS? (Select TWO.)",
      options: {
        A: ["Assessing AWS-operated service endpoints for vulnerabilities.","AWS is responsible for security assessment of the infrastructure that runs its service endpoints."],
        B: ["Configuring security group rules.","Customers configure their security group rules for the resources they run in a VPC."],
        C: ["Choosing a customer-managed encryption key for an Amazon S3 bucket.","Amazon S3 encrypts new objects by default. Customers can configure the default encryption options, including an eligible customer-managed KMS key."],
        D: ["Enforcing application access restrictions.","Customers determine and enforce access controls within the applications they operate."],
        E: ["Encrypting traffic on the AWS network between Availability Zones in an AWS Region.","AWS encrypts traffic on its network between Availability Zones within a Region."],
      },
      note: "AWS secures the infrastructure it operates, including its managed service endpoints and networks. Customers configure their resource and application controls, including their choice of bucket encryption options.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","responsabilidade da AWS"], en: ["shared responsibility model","responsibility of AWS"] },
  },
  9: {
    en: {
      prompt: "Which IAM identity can an AWS service assume to obtain temporary credentials and perform authorized actions on your behalf?",
      options: {
        A: ["IAM Access Key ID and Secret Access Key","An access key ID and secret access key are credentials for signing requests. The identity in this scenario is assumed by the service."],
        B: ["IAM Role","AWS services can assume service roles to obtain temporary credentials for authorized requests."],
        C: ["IAM Policy","A policy describes authorization or trust rules. The service assumes the role to which the relevant policies apply."],
        D: ["Security Token Service (STS)","AWS STS issues temporary credentials. A role is the identity the service assumes when obtaining credentials for a role session."],
      },
      note: "A service assumes a role according to the role's trust policy. Its session credentials let the service perform actions allowed by the applicable permissions policies.",
    },
    highlights: { "pt-BR": ["identidade do IAM","credenciais temporárias"], en: ["IAM identity","temporary credentials"] },
  },
  10: {
    en: {
      prompt: "How does Amazon CloudFront deliver content to end users with low latency using the AWS global infrastructure?",
      options: {
        A: ["AWS Regions","A Region can host an origin such as an S3 bucket or an application. CloudFront delivers content through its points of presence."],
        B: ["Edge locations","The edge network serves viewer requests close to users and caches eligible content according to the distribution settings."],
        C: ["AWS Direct Connect connections","Direct Connect provides dedicated connectivity between a customer network and AWS."],
        D: ["Availability Zones","Availability Zones are isolated locations inside a Region where regional workloads can run. CloudFront uses points of presence to deliver content to viewers."],
      },
      note: "CloudFront routes requests to its points of presence for delivery close to viewers. A point of presence can return cacheable content from its cache when available.",
    },
    highlights: { "pt-BR": ["entrega conteúdo com baixa latência aos usuários finais"], en: ["deliver content to end users with low latency"] },
  },
  11: {
    en: {
      prompt: "Which AWS feature analyzes resource policies to identify supported AWS resources shared outside the selected account or organization?",
      options: {
        A: ["AWS IAM Access Analyzer.","Its external access analyzer generates findings for supported resource policies that allow access from outside the zone of trust."],
        B: ["Amazon OpenSearch Service.","OpenSearch Service indexes and searches data for applications such as search and log analysis."],
        C: ["AWS Fargate.","Fargate runs containers using compute infrastructure managed by AWS."],
        D: ["AWS Control Tower.","Control Tower manages the setup and governance of multi-account environments. IAM Access Analyzer evaluates supported resource policies for external access."],
      },
      note: "An external access analyzer examines policies for supported resources, such as S3 buckets and IAM roles. It reports access that the policies allow to principals outside the account or organization chosen as the zone of trust.",
    },
    highlights: { "pt-BR": ["analisa políticas de recurso","fora da conta ou organização selecionada"], en: ["analyzes resource policies","outside the selected account or organization"] },
  },
  12: {
    en: {
      prompt: "Which pillar of the AWS Well-Architected Framework recommends defining workload operations as code so procedures can be automated safely and consistently?",
      options: {
        A: ["Operational excellence","Defining repeatable operations as code is part of its design principle for safe automation."],
        B: ["Performance efficiency","The pillar focuses on using computing resources efficiently and adapting their use as workloads change."],
        C: ["Reliability","This pillar focuses on keeping workloads functioning correctly and recovering from failures. Automation can also support reliability practices."],
        D: ["Security","This pillar addresses protecting data, systems, and assets. The design principle about coding complete operational procedures belongs to Operational Excellence."],
      },
      note: "The Operational Excellence pillar recommends defining applications, infrastructure, configuration, and procedures as code. It calls for safeguards such as rate controls, error thresholds, and approvals when automating operations.",
    },
    highlights: { "pt-BR": ["operações da carga como código","automatizar procedimentos com segurança e consistência"], en: ["workload operations as code","automated safely and consistently"] },
  },
  13: {
    en: {
      prompt: "Which AWS service provides a managed queue that buffers work until application consumers retrieve it and process it at their own pace?",
      options: {
        A: ["AWS Glue","Glue prepares and integrates data for workloads such as analytics."],
        B: ["Amazon Simple Queue Service (Amazon SQS)","SQS keeps messages available so consumers can retrieve them, process them, and delete them within the configured retention period."],
        C: ["Amazon Simple Notification Service (Amazon SNS)","SNS helps decouple systems by publishing to subscribers. A subscriber can use SQS when it needs queued work to retrieve later."],
        D: ["Amazon Simple Workflow Service (Amazon SWF)","SWF coordinates work and tracks state across distributed workflow tasks. SQS is the managed message queue described here."],
      },
      note: "The producer sends messages to an SQS queue. Consumers retrieve them independently, so they can process a backlog even when producers and consumers run at different rates.",
    },
    highlights: { "pt-BR": ["fila gerenciada que armazena tarefas","façam a leitura e as processem"], en: ["managed queue that buffers work","retrieve it and process it"] },
  },
  14: {
    en: {
      prompt: "A company wants to monitor the operational health and utilization of supported AWS resources and use usage metrics to inform sizing and cost decisions. Which AWS service meets these requirements?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects and displays supported operational metrics such as EC2 CPU utilization and can alert on configured thresholds."],
        B: ["AWS Config","Config records resource configuration and evaluates compliance against rules."],
        C: ["AWS CloudTrail","CloudTrail records API calls and other account activity for auditing."],
        D: ["AWS Control Tower","Control Tower establishes and governs a multi-account AWS environment."],
      },
      note: "CloudWatch gathers metrics and logs and can display resource utilization and application health. The team can evaluate those observations before changing the amount of capacity it provisions.",
    },
    highlights: { "pt-BR": ["saúde operacional e a utilização","dimensionamento e custos"], en: ["operational health and utilization","inform sizing and cost decisions"] },
  },
  15: {
    en: {
      prompt: "Which cloud architecture benefit lets a workload add and release capacity as its demand rises and falls?",
      options: {
        A: ["Elasticity","Elasticity is the ability to add and release resources as the workload needs them."],
        B: ["Vertical scalability","Vertical scaling means changing the capacity of an individual resource, such as moving to a larger instance type. Elasticity describes how capacity tracks changing demand."],
        C: ["Monolithic services","A monolith packages application components together. Whether a workload can match changing demand depends on how its capacity is managed."],
        D: ["Proprietary hardware","AWS manages the underlying hardware for its services. Elasticity concerns how capacity is provisioned and released as the workload changes."],
      },
      note: "Elasticity lets capacity follow demand. Teams can add resources for a busy period and release the extra resources as demand decreases.",
    },
    highlights: { "pt-BR": ["adicionar e liberar capacidade","demanda da carga aumenta e diminui"], en: ["add and release capacity","demand rises and falls"] },
  },
  16: {
    en: {
      prompt: "A company uses AWS Direct Connect and needs a central routing hub in each of two AWS Regions. Each hub must route between multiple VPCs and the on-premises network, and the hubs must connect to one another. Which AWS service should the company use?",
      options: {
        A: ["Amazon Route 53","Route 53 provides DNS resolution and DNS routing policies for endpoints."],
        B: ["AWS Transit Gateway","A Transit Gateway routes traffic among network attachments. Inter-Region peering and a Direct Connect gateway cover the regional and on-premises requirements."],
        C: ["AWS PrivateLink","PrivateLink provides private access to specific services, including across Regions when configured. A transit gateway routes between attached networks more broadly."],
        D: ["Amazon Connect Customer","It provides a cloud contact center for customer interactions."],
      },
      note: "A Transit Gateway can serve as a regional router for multiple VPCs. Inter-Region peering connects the hubs, and a Direct Connect gateway with the appropriate attachment connects the on-premises network.",
    },
    highlights: { "pt-BR": ["roteador central","diversas VPCs à rede local"], en: ["central routing hub","multiple VPCs and the on-premises network"] },
  },
  17: {
    en: {
      prompt: "Which AWS service provides on-demand downloads of AWS security and compliance reports?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor gives recommendations based on AWS best-practice checks."],
        B: ["AWS Directory Service","Directory Service offers managed directory options and connectivity to existing directories."],
        C: ["Amazon Inspector","Inspector assesses supported workloads and artifacts for vulnerabilities. Artifact is the source of AWS compliance reports."],
        D: ["AWS Artifact","Artifact offers on-demand access to eligible AWS security and compliance reports."],
      },
      note: "AWS Artifact gives authorized customers access to AWS compliance reports, such as SOC reports, and to certain agreements. These documents describe controls and compliance for AWS.",
    },
    highlights: { "pt-BR": ["download, sob demanda","relatórios de segurança e conformidade da AWS"], en: ["on-demand downloads","AWS security and compliance reports"] },
  },
  18: {
    en: {
      prompt: "Which task can Amazon Rekognition perform on image files?",
      options: {
        A: ["Can be used to identify objects in an image","Rekognition detects image labels such as objects and scenes."],
        B: ["Can help with image compression","Compression changes how the image is stored or encoded. Rekognition returns information about the image."],
        C: ["Can be used to transcode audio","Transcoding converts media to a different format. Rekognition analyzes supported images and video frames."],
        D: ["Can be used to resize images","Resizing changes image dimensions. Label detection returns information such as object names and, when available, locations in the image."],
      },
      note: "Label detection in Rekognition identifies objects, scenes, or concepts and returns labels with confidence scores. This is image analysis. Workloads that create a resized image, change compression, or convert audio require media processing.",
    },
    highlights: { "pt-BR": ["tarefa","arquivos de imagem"], en: ["task","image files"] },
  },
  19: {
    en: {
      prompt: "A company uses an AWS managed IAM policy for a group of users. An approved task requires an additional permission within existing organizational guardrails. How can the company grant it?",
      options: {
        A: ["Create a Service Control Policy.","An SCP sets a limit on available permissions. A grant still comes from an applicable permissions policy."],
        B: ["Create and attach a customer managed IAM policy.","A customer managed policy can add the approved permission while preserving the AWS managed policy. Scope it to the required actions and resources."],
        C: ["Create a rule in AWS WAF.","A WAF rule evaluates web requests to protected resources. IAM policy permissions are evaluated separately."],
        D: ["Edit the AWS managed policy.","Updates to an AWS managed policy are controlled by AWS. Customers maintain their own separate policies."],
      },
      note: "AWS owns and maintains its managed policies. The company can attach a customer managed policy containing only the actions and resources needed for the approved task. Applicable policy limits and explicit denials still affect whether each request is authorized.",
    },
    highlights: { "pt-BR": ["política do IAM gerenciada pela AWS","permissão adicional"], en: ["AWS managed IAM policy","additional permission"] },
  },
  20: {
    en: {
      prompt: "A standard On-Demand Linux EC2 instance ran for 4 hours, 5 minutes, and 6 seconds. What duration is billed for the instance compute usage?",
      options: {
        A: ["4 hours, 5 minutes, and 6 seconds","For running time above the 60-second minimum, the full duration in seconds is billed."],
        B: ["4 hours and 6 minutes","This value would round up to the next full minute. The usage is measured in seconds."],
        C: ["4 hours","This value would omit the remaining 5 minutes and 6 seconds of compute time."],
        D: ["5 hours","This value would round up to the next hour. The listed hourly rate can be applied to the running seconds."],
      },
      note: "Standard Linux On-Demand compute usage is billed in one-second increments with a 60-second minimum. Here the running time exceeds that minimum, so the billable compute duration matches the observed running time. Storage and other usage can be priced separately.",
    },
    highlights: { "pt-BR": ["instância Linux sob demanda","uso de computação"], en: ["On-Demand Linux EC2 instance","compute usage"] },
  },
  21: {
    en: {
      prompt: "A company wants to report costs separately for 50 business units whose separately assigned AWS resources are already in one billing scope. Which approach identifies the costs of taggable resources without moving them to new accounts, networks, or Regions?",
      options: {
        A: ["Tag resources by business unit, activate the cost allocation tag, and filter by it in Cost Explorer.","An activated cost allocation tag makes business-unit metadata available as a billing dimension for supported resources."],
        B: ["Place each business unit in a different AWS Region, then filter by unit in Cost Explorer.","A Region is a geographic billing dimension. The requested business breakdown applies to resources in their current locations."],
        C: ["Use a different VPC for each business unit, then filter by unit using an AWS Cost and Usage Report.","VPC placement by itself does not add a business-unit label to every supported charge. Cost and usage reports can use activated tags."],
        D: ["Use separate AWS accounts for each business unit, then filter by unit using the coverage report.","A coverage report measures usage covered by Savings Plans. The requested view needs a business-unit cost breakdown without restructuring accounts."],
      },
      note: "Apply a business-unit tag to relevant resources. Activate the tag key for cost allocation in Billing and Cost Management, then group or filter supported charges by that tag in Cost Explorer. Shared charges that cannot be attributed directly to a unit may need a separate allocation method.",
    },
    highlights: { "pt-BR": ["50 unidades de negócio","recursos que aceitam tags"], en: ["50 business units","taggable resources"] },
  },
  22: {
    en: {
      prompt: "Which two services natively automate deployment by provisioning a stack from a declarative template or by creating a managed platform environment from application code? (Select TWO.)",
      options: {
        A: ["Elastic Load Balancing","Elastic Load Balancing automatically distributes traffic to targets. The question asks for deploying a stack or a complete application environment."],
        B: ["Amazon Elastic File System (EFS)","Amazon EFS is a managed elastic file system that a deployed workload can use for shared storage."],
        C: ["AWS Lambda","Lambda executes code and can participate in an automation workflow. The deployment mechanisms described in the question are native to CloudFormation and Elastic Beanstalk."],
        D: ["AWS CloudFormation","CloudFormation provisions and manages resources declared in a template together as a stack."],
        E: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys application code and provisions an environment for the chosen platform."],
      },
      note: "CloudFormation provisions resources described in a template as a stack. Elastic Beanstalk deploys application code to a platform environment and manages the provisioning of supporting resources such as compute and, where configured, load balancing.",
    },
    highlights: { "pt-BR": ["pilha por modelo declarativo","ambiente gerenciado"], en: ["stack from a declarative template","managed platform environment"] },
  },
  23: {
    en: {
      prompt: "Which of the following is a physical geographic component of AWS Global Infrastructure?",
      options: {
        A: ["AWS Organizations","Organizations is a service for managing a group of AWS accounts and organizational policies."],
        B: ["Amazon Lightsail","Lightsail provides simplified cloud resources such as virtual private servers. Those resources run in AWS locations."],
        C: ["AWS Lambda","Lambda is a compute service that runs function code. Its service endpoints are provided in Regions."],
        D: ["AWS Regions","Regions are geographic locations that group together multiple Availability Zones."],
      },
      note: "An AWS Region is a geographic area with multiple isolated Availability Zones. These infrastructure locations are distinct from the AWS products that customers use to deploy resources or manage accounts.",
    },
    highlights: { "pt-BR": ["componente geográfico físico","infraestrutura global da AWS"], en: ["physical geographic component","AWS Global Infrastructure"] },
  },
  24: {
    en: {
      prompt: "Which AWS service owns the CreateAccount operation that creates member accounts in an existing AWS organization?",
      options: {
        A: ["Amazon Connect Customer","Connect Customer provides products for contact-center interactions and operations."],
        B: ["AWS CloudFormation","CloudFormation can declaratively create an Organizations account through its account resource, which invokes the Organizations operation."],
        C: ["AWS Organizations","Organizations provides the CreateAccount operation. The resulting account joins the organization as a member."],
        D: ["AWS Identity and Access Management (IAM)","IAM manages identities and permissions within an AWS account. A user identity belongs to an account."],
      },
      note: "AWS Organizations provides the account creation operation for member accounts. CloudFormation can provision an account declaratively using its Organizations account resource, which calls the Organizations operation. An IAM user is an identity within an account.",
    },
    highlights: { "pt-BR": ["operação CreateAccount","contas-membro"], en: ["CreateAccount operation","member accounts"] },
  },
  25: {
    en: {
      prompt: "A company needs one object storage service to hold backup copies, data lake objects, and long-term archives. Which AWS service meets all three storage needs?",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS).","Amazon EFS provides shared file storage. The requirement combines object storage and archive classes."],
        B: ["Amazon Elastic Block Store (Amazon EBS).","Amazon EBS provides block volumes, such as persistent storage attached to EC2 instances."],
        C: ["Amazon FSx for Lustre.","FSx for Lustre provides a high-performance file system for processing data. It can integrate with Amazon S3 datasets while serving a different storage role."],
        D: ["Amazon Simple Storage Service (Amazon S3).","Amazon S3 supports storing backup copies, data lake objects, and archives using the storage classes appropriate to those access patterns."],
      },
      note: "Amazon S3 stores data as objects in buckets. It can serve as a destination for backup copies and a foundation for data lakes. Its storage classes also include archive options. Backup scheduling and restoration workflows depend on the data source and backup service used.",
    },
    highlights: { "pt-BR": ["serviço de armazenamento de objetos","arquivos de longo prazo"], en: ["object storage service","long-term archives"] },
  },
  26: {
    en: {
      prompt: "An AWS customer already has access to a browser-based integrated development environment from AWS. Which service provides that IDE for editing, running, and debugging code through a browser?",
      options: {
        A: ["AWS CodePipeline","CodePipeline coordinates stages in a software release pipeline."],
        B: ["AWS Cloud9","Cloud9 is the browser IDE for eligible existing customers."],
        C: ["AWS CodeBuild","CodeBuild runs automated build and test jobs for source code."],
        D: ["Amazon WorkSpaces","WorkSpaces provides virtual desktop environments in which customers can run their own applications and editors."],
      },
      note: "AWS Cloud9 provides a browser-based integrated development environment with editing, execution, and debugging tools. AWS closed Cloud9 to new customers on July 25, 2024. Existing customers can continue using the service.",
    },
    highlights: { "pt-BR": ["já tem acesso","editar, executar e depurar código"], en: ["already has access","editing, running, and debugging code"] },
  },
  27: {
    en: {
      prompt: "Which of the following is an advantage of AWS Cloud computing?",
      options: {
        A: ["Trade fixed expenses for variable expenses.","Usage-based pricing reduces the need to purchase all required hardware capacity up front."],
        B: ["Trade security for elasticity.","Capacity can change with demand while the customer and AWS continue to fulfill their respective security responsibilities."],
        C: ["Trade elasticity for performance.","Matching capacity to demand can support performance as load changes."],
        D: ["Trade operational excellence for agility.","Repeatable, automated operations can improve agility by making changes safer and quicker to deliver."],
      },
      note: "The cloud lets customers replace some up-front spending on physical capacity with variable spending based on the services and resources they use. Optional commitments and service-specific charges can still affect the bill.",
    },
    highlights: { "pt-BR": ["vantagem","computação na nuvem AWS"], en: ["advantage","AWS Cloud computing"] },
  },
  28: {
    en: {
      prompt: "An application needs a managed in-memory cache for frequently read data, with typical read latency under one millisecond in a supported configuration. Which AWS service is designed for this?",
      options: {
        A: ["Amazon ElastiCache","ElastiCache serves reads from an in-memory cache. AWS reports sub-millisecond median read latency in supported configurations."],
        B: ["Amazon EMR","Amazon EMR provides managed big data frameworks for distributed processing and analytics."],
        C: ["Amazon RDS","Amazon RDS hosts relational database engines. An application can use a separate ElastiCache cache for frequently read results."],
        D: ["AWS Glue","AWS Glue discovers, prepares, and integrates data for analytics workflows."],
      },
      note: "ElastiCache offers managed in-memory engines such as Valkey, Redis OSS, and Memcached. Cache hits can serve frequent reads quickly. Actual latency depends on the engine, network path, workload, and configuration.",
    },
    highlights: { "pt-BR": ["cache gerenciado em memória","latência típica de leitura"], en: ["managed in-memory cache","typical read latency"] },
  },
  29: {
    en: {
      prompt: "An organization has moved a workload to Amazon EC2. It wants to reduce the cost of overprovisioned instances while continuing to meet the workload’s performance requirements. What should it do first?",
      options: {
        A: ["Use AWS CloudFormation to deploy the infrastructure.","CloudFormation can apply a chosen instance configuration. Choosing the right size still requires evaluating the workload."],
        B: ["Use multiple AWS accounts and consolidated billing.","Consolidated billing can aggregate eligible usage and discounts across accounts. It leaves overprovisioned instances at their current size."],
        C: ["Right-size the EC2 instances based on measured utilization.","Measure the required capacity and select instance sizes that meet it. This directly addresses the cost of capacity the workload does not need."],
        D: ["Use AWS Key Management Service (AWS KMS).","AWS KMS creates and controls cryptographic keys. Instance sizes are an EC2 capacity decision."],
      },
      note: "Right-sizing matches the instance type and size to measured workload needs. AWS Compute Optimizer provides recommendations based on available utilization metrics. Review peak demand, collect memory metrics when needed, and validate performance before changing production capacity.",
    },
    highlights: { "pt-BR": ["capacidade excessiva","requisitos de desempenho"], en: ["overprovisioned instances","performance requirements"] },
  },
  30: {
    en: {
      prompt: "Several business units use separate AWS accounts and consume the same service with volume-based pricing tiers. Which service can aggregate eligible usage across accounts for consolidated billing?",
      options: {
        A: ["AWS Cost and Usage Report","Cost and usage reports show billing and utilization details. Consolidated billing applies pricing to eligible aggregated usage."],
        B: ["Cost Explorer","Cost Explorer analyzes historical costs and usage and provides forecasts."],
        C: ["AWS Budgets","AWS Budgets tracks costs or usage against thresholds. Volume pricing follows the billing arrangement and the service’s pricing rules."],
        D: ["AWS Organizations","Consolidated billing groups eligible usage of member accounts for certain service pricing tiers."],
      },
      note: "AWS Organizations provides consolidated billing for member accounts. Where a service offers eligible volume tiers, the combined usage can reach a tier that an individual account would not reach. Savings depend on service pricing and usage.",
    },
    highlights: { "pt-BR": ["faixas de preço por volume","agregar o uso elegível"], en: ["volume-based pricing tiers","aggregate eligible usage"] },
  },
  31: {
    en: {
      prompt: "An administrator needs an explicit deny for inbound traffic from a suspicious source IP at the boundary of the subnet hosting an Amazon EC2 instance. Which control supports that policy?",
      options: {
        A: ["Block the IP on the outbound rule of a security group.","Security group rules authorize traffic. This option also targets outbound traffic while the requirement concerns an incoming connection."],
        B: ["Block the IP on the inbound rule of a security group and network ACL.","The network ACL can contain an explicit deny. Security groups accept allow rules only, so this option cannot apply a deny at both layers."],
        C: ["Block the IP on the outbound rule of a security group and network ACL.","Outbound filtering addresses traffic leaving the subnet or resource. This policy targets traffic entering the subnet."],
        D: ["Block the IP on the inbound rule of a network ACL.","A network ACL supports inbound deny rules for source IP ranges at the subnet boundary."],
      },
      note: "A network ACL can explicitly allow or deny traffic at a subnet boundary and evaluates inbound and outbound traffic separately. A security group filters traffic for an associated resource using allow rules. Subnet-level policies can affect other resources in the same subnet.",
    },
    highlights: { "pt-BR": ["regra explícita de negação","limite da sub-rede"], en: ["explicit deny","boundary of the subnet"] },
  },
  32: {
    en: {
      prompt: "A mobile team needs client-side data storage while offline and a managed GraphQL API with real-time subscriptions and data synchronization when connected. Which pair provides the complementary client and backend capabilities? (Select TWO.)",
      options: {
        A: ["AWS CodeDeploy","CodeDeploy automates application deployments to supported compute platforms."],
        B: ["AWS Lambda","Lambda can run backend functions, including custom logic for an API. The client library and managed GraphQL API in this design come from other services."],
        C: ["AWS Amplify","Amplify Gen 1 DataStore provides the client data store and synchronizes compatible local records with the backend after reconnecting."],
        D: ["Amazon API Gateway","API Gateway supports real-time communication using WebSocket APIs. This pair calls for managed GraphQL subscriptions and compatible offline synchronization."],
        E: ["AWS AppSync","AppSync GraphQL provides subscriptions and supports the versioning and synchronization used by the offline client architecture."],
      },
      note: "In the Amplify Gen 1 DataStore architecture, the app library stores and uses local data when offline and synchronizes when connectivity returns. An AppSync GraphQL API supplies server-side subscriptions and can manage versioned data sources and conflicts when configured for synchronization. Offline storage comes from the client library in this architecture.",
    },
    highlights: { "pt-BR": ["armazenamento de dados no cliente","API GraphQL gerenciada"], en: ["client-side data storage while offline","managed GraphQL API"] },
  },
  33: {
    en: {
      prompt: "An organization wants continuous monitoring for potential threats and security findings across its configured AWS member accounts and Regions. Which AWS service should it enable for this purpose?",
      options: {
        A: ["AWS Shield","AWS Shield detects and helps mitigate distributed denial-of-service attacks for covered resources."],
        B: ["Amazon Macie","Macie focuses on sensitive data discovery and data security in Amazon S3."],
        C: ["Amazon Detective","Detective provides context to investigate security findings and understand related resources or activity."],
        D: ["Amazon GuardDuty","GuardDuty monitors activity for threats and generates findings in accounts and Regions where it is enabled."],
      },
      note: "GuardDuty analyzes supported activity and telemetry for suspicious behavior and generates security findings. With AWS Organizations, an administrator can manage the service for member accounts in the enabled Regions. Investigation and response are separate activities.",
    },
    highlights: { "pt-BR": ["monitorar continuamente","descobertas de segurança"], en: ["continuous monitoring","security findings"] },
  },
  34: {
    en: {
      prompt: "Which credentials are used to sign programmatic AWS API requests with AWS Signature Version 4?",
      options: {
        A: ["Access keys","An access key ID identifies the credentials. The corresponding secret access key is used to derive the signing key for the request."],
        B: ["Console password","A console password belongs to an interactive sign-in flow for IAM users with console access."],
        C: ["Server certificate","A TLS server certificate authenticates a server to a client during a secure connection. AWS Signature Version 4 authenticates the request itself with AWS credentials."],
        D: ["Amazon EC2 SSH key pair","An EC2 SSH key pair is used for SSH access to an instance. It serves a different purpose from signing AWS API requests."],
      },
      note: "Signature Version 4 uses an access key ID and secret access key to authenticate signed requests. Temporary credentials also include a session token. AWS recommends temporary credentials through roles or federation when possible.",
    },
    highlights: { "pt-BR": ["assinar chamadas programáticas","Signature Version 4"], en: ["sign programmatic AWS API requests","Signature Version 4"] },
  },
  35: {
    en: {
      prompt: "A company has a website that delivers static content from an Amazon S3 bucket to users from around the world. Which AWS service will deliver the content with low latency?",
      options: {
        A: ["Amazon CloudFront","CloudFront is a content delivery network that caches eligible files close to global viewers. It supports an S3 bucket as an origin."],
        B: ["AWS Lambda","Lambda runs code in response to requests or events. CloudFront is the service that provides global edge delivery and caching for the website."],
        C: ["AWS Elastic Beanstalk","Elastic Beanstalk manages deployment of application environments. The website already has its files in S3 and needs content delivery."],
        D: ["AWS Global Accelerator","A standard accelerator routes traffic to supported regional endpoints, such as load balancers or EC2 instances. S3 buckets are outside that endpoint list."],
      },
      note: "CloudFront can cache eligible content close to viewers and fetch it from S3 when needed. It can use the S3 REST endpoint as an origin, optionally with origin access control for a private bucket. An S3 website endpoint is configured as a custom origin.",
    },
    highlights: { "pt-BR": ["conteúdo estático","bucket do Amazon S3","baixa latência"], en: ["static content","Amazon S3 bucket","low latency"] },
  },
  36: {
    en: {
      prompt: "Which IAM identity can have a long-term access key consisting of an access key ID and a secret access key?",
      options: {
        A: ["IAM Role","Assuming a role provides temporary credentials for a session. The session credentials include access keys and a token."],
        B: ["IAM Group","A group collects IAM users so they can receive the same permissions. Users authenticate with their own credentials."],
        C: ["IAM Policy","A policy defines permissions. An identity uses credentials to authenticate before AWS evaluates applicable policies."],
        D: ["IAM User","An IAM user can have an access key ID and secret access key that remain valid until deactivated or deleted."],
      },
      note: "An IAM user can have long-term access keys. An assumed role receives temporary credentials with an access key ID, a secret access key, and a session token. AWS recommends federation and temporary credentials where possible.",
    },
    highlights: { "pt-BR": ["identidade do IAM","chave de acesso de longo prazo"], en: ["IAM identity","long-term access key"] },
  },
  37: {
    en: {
      prompt: "Which AWS service can centrally set the maximum permissions for users and roles in member accounts by applying a policy to an organizational unit?",
      options: {
        A: ["Amazon Macie","Macie identifies sensitive data and evaluates security conditions for Amazon S3 buckets."],
        B: ["AWS Shield","Shield helps protect supported resources against distributed denial-of-service attacks."],
        C: ["AWS IAM","IAM policies can grant or restrict API access for applicable identities. The organization-wide ceiling applied at the organizational unit level comes from an AWS Organizations SCP."],
        D: ["AWS Organizations","Use a service control policy at the organizational unit level to limit available permissions in applicable member accounts."],
      },
      note: "AWS Organizations lets you apply service control policies (SCPs) to organizational units when all features are enabled. An SCP sets a permissions ceiling, while an applicable IAM or resource policy still has to grant access. SCPs do not restrict principals in the management account or service-linked roles.",
    },
    highlights: { "pt-BR": ["limite de permissões","contas-membro","unidade organizacional"], en: ["maximum permissions","member accounts","organizational unit"] },
  },
  38: {
    en: {
      prompt: "A company is building a customer-facing web application. It needs a managed user directory that lets customers sign in with a social identity provider. Which AWS service meets this requirement?",
      options: {
        A: ["AWS Directory Service.","Directory Service provides directory integration, including managed Microsoft Active Directory. The application needs customer sign-in through social identity providers."],
        B: ["AWS IAM Identity Center.","IAM Identity Center centralizes workforce access to AWS accounts and supported applications. Cognito user pools provide customer sign-in for the application in this scenario."],
        C: ["Amazon Cognito.","A Cognito user pool can offer managed sign-in with social identity providers for a customer-facing application."],
        D: ["AWS Identity and Access Management (IAM).","IAM controls access to AWS resources and supports federation for that access. An application user directory with a social sign-in flow is a Cognito user pool feature."],
      },
      note: "An Amazon Cognito user pool manages application users and can federate sign-in with social providers such as Google or Apple. IAM Identity Center addresses workforce access to AWS accounts and business applications.",
    },
    highlights: { "pt-BR": ["aplicação web para seus clientes","provedor de identidade social"], en: ["customer-facing web application","social identity provider"] },
  },
  39: {
    en: {
      prompt: "A company is planning a new AWS workload that it has not deployed yet. Which AWS tool can estimate its cost from proposed service configurations and usage?",
      options: {
        A: ["AWS Billing and Cost Management overview dashboard.","The overview dashboard summarizes billing information. The workload estimation tool available in the console is AWS Pricing Calculator."],
        B: ["AWS Cost and Usage Report.","Cost and Usage Reports describe recorded charges and usage. AWS Data Exports can deliver CUR 2.0 for analyzing that data."],
        C: ["AWS Pricing Calculator.","Model the proposed services, configurations, and quantities to estimate costs before deploying the workload."],
        D: ["AWS Cost Explorer.","Cost Explorer analyzes AWS charges and projects future spend from available cost and usage data. Planned service configurations are modeled in Pricing Calculator."],
      },
      note: "The AWS Pricing Calculator models future workloads from their planned configuration and usage. AWS offers a public calculator and an in-console version. Cost Explorer primarily analyzes historical usage and can forecast from that history.",
    },
    highlights: { "pt-BR": ["ainda não implantada","configurações e no uso previstos"], en: ["has not deployed yet","proposed service configurations and usage"] },
  },
  40: {
    en: {
      prompt: "An application must quickly add capacity when demand rises and release it when demand falls. Which AWS Cloud benefit describes this capability?",
      options: {
        A: ["Pay-as-you-go pricing","This pricing model charges for resource consumption. Elasticity describes the ability to adjust the capacity consumed."],
        B: ["Elasticity","Elasticity lets a workload add or release resources as demand grows or falls."],
        C: ["Economy of scale","A cloud provider can aggregate demand across customers and lower unit costs."],
        D: ["Reliability","Reliability is the ability of a workload to perform its intended function over time. Adjusting capacity can support reliability."],
      },
      note: "Elasticity means adjusting the resources available to a workload as demand changes. This can help avoid keeping peak capacity provisioned during quieter periods.",
    },
    highlights: { "pt-BR": ["adicionar capacidade","liberá-la"], en: ["add capacity","release it"] },
  },
  41: {
    en: {
      prompt: "Which AWS service combines an operational view of managed resources with Automation runbooks for recurring maintenance tasks?",
      options: {
        A: ["AWS CloudFormation","CloudFormation manages provisioning and updates for resources described in infrastructure templates. Systems Manager Automation runs maintenance workflows."],
        B: ["AWS Systems Manager","Systems Manager provides an operational view of managed resources and runs maintenance workflows through Automation runbooks."],
        C: ["Amazon CloudWatch","CloudWatch collects metrics and logs and can trigger actions through alarms. Systems Manager provides the Automation runbooks used for maintenance tasks."],
        D: ["AWS Config","AWS Config records configurations and evaluates compliance. It can use Systems Manager Automation documents for supported remediation actions."],
      },
      note: "AWS Systems Manager provides operational tools for managed resources. Systems Manager Automation runs AWS-provided or custom runbooks to perform operational tasks.",
    },
    highlights: { "pt-BR": ["visão operacional","runbooks de automação"], en: ["operational view","Automation runbooks"] },
  },
  42: {
    en: {
      prompt: "An EC2 instance in an Auto Scaling group becomes unhealthy. How can EC2 Auto Scaling help maintain the group's desired capacity?",
      options: {
        A: ["By changing instance types to increase capacity","A launch template or a mixed instances policy defines the available instance choices. Replacing an unhealthy instance is the recovery mechanism in this scenario."],
        B: ["By distributing connections to EC2 instances","Elastic Load Balancing distributes requests to targets. The Auto Scaling group maintains its desired number of healthy instances."],
        C: ["By automating the failover of applications","An application may use its own failover mechanism to move traffic or state. EC2 Auto Scaling manages instances in the group."],
        D: ["By terminating unhealthy instances and launching replacements","EC2 Auto Scaling replaces instances reported as unhealthy so the group returns to desired capacity."],
      },
      note: "Amazon EC2 Auto Scaling uses health checks to identify unhealthy instances in a group. It replaces them to maintain desired capacity, using the group's configured launch template and settings.",
    },
    highlights: { "pt-BR": ["falha nas verificações de integridade","capacidade desejada"], en: ["becomes unhealthy","desired capacity"] },
  },
  43: {
    en: {
      prompt: "A right-sized EC2 database server will run continuously for a one-year project. Its instance configuration will stay stable, and the workload cannot tolerate Spot interruptions. Of these options, which is designed to offer the higher discount for stable, committed usage?",
      options: {
        A: ["On-Demand Instances","On-Demand pricing makes sense when you need to use capacity without a term commitment. This workload is stable and eligible for a commitment-based discount."],
        B: ["Standard Reserved Instances","Standard Reservations can reduce the price of matching continuous usage during the term. The workload does not need the broader exchange flexibility of a Convertible Reservation."],
        C: ["Spot Instances","Spot uses spare EC2 capacity and can be interrupted, which conflicts with the workload requirement."],
        D: ["Convertible Reserved Instances","A Convertible Reservation offers additional exchange flexibility, typically with a smaller discount. The instance configuration here is expected to stay stable."],
      },
      note: "Standard Reserved Instances usually offer a deeper discount than Convertible Reserved Instances for a matching commitment. Compare actual pricing for the instance, term, and payment option. A steady one-year workload can use a matching one-year commitment.",
    },
    highlights: { "pt-BR": ["operar continuamente","configuração da instância permanecerá estável","interrupções de Spot"], en: ["run continuously","instance configuration will stay stable","Spot interruptions"] },
  },
  44: {
    en: {
      prompt: "Which VPC component connects a VPC directly to the public internet so correctly configured public resources can receive incoming internet traffic?",
      options: {
        A: ["NAT Gateway","A public NAT gateway lets private resources initiate outbound connections and receive replies. It does not accept unsolicited inbound connections from the internet."],
        B: ["VPC Route Table","A route table directs traffic to a target, such as an internet gateway. The target provides the connection to the public internet."],
        C: ["Internet gateway","An internet gateway provides network connectivity between a VPC and the internet for resources with appropriate routing, addressing, and access rules."],
        D: ["Virtual Private Gateway","A virtual private gateway can terminate an AWS Site-to-Site VPN into a VPC. The scenario calls for direct internet connectivity to public resources."],
      },
      note: "An internet gateway attaches to a VPC. For a public resource to receive internet traffic, it also needs a suitable subnet route, a public IPv4 address or an appropriate IPv6 address, and security rules that allow the traffic. An egress-only internet gateway is available for outbound-only IPv6 connectivity.",
    },
    highlights: { "pt-BR": ["diretamente à internet pública","tráfego de entrada da internet"], en: ["directly to the public internet","incoming internet traffic"] },
  },
  45: {
    en: {
      prompt: "An application is already integrated to retrieve configuration at runtime. Which AWS service can validate configuration changes and deploy them gradually without requiring the application to restart for each compatible change?",
      options: {
        A: ["AWS AppConfig","AppConfig supports validation of configurations, controlled deployment strategies, and retrieval of configuration data by integrated applications."],
        B: ["AWS CodePipeline","CodePipeline coordinates release steps and can invoke an AppConfig deployment action. AppConfig provides the specialized configuration validation and rollout capabilities."],
        C: ["AWS CodeCommit","CodeCommit stores and versions files in a managed Git repository. A repository can store configuration files, while AppConfig manages their runtime rollout."],
        D: ["AWS CloudFormation","CloudFormation provisions and updates AWS resources from templates. AppConfig validates configuration data and controls how an integrated application receives a configuration change."],
      },
      note: "AWS AppConfig validates configuration data and can roll changes out gradually. An integrated application can read updates at runtime, for example using AWS AppConfig Agent. Restart-free updates depend on the application consuming the changes dynamically. The CLF-C02 guide lists AppConfig outside the exam scope.",
    },
    highlights: { "pt-BR": ["carregar configurações durante a execução","validar alterações de configuração","implantá-las gradualmente"], en: ["retrieve configuration at runtime","validate configuration changes","deploy them gradually"] },
  },
  46: {
    en: {
      prompt: "How can an organization track resource inventory and configuration history for the purpose of security and regulatory compliance?",
      options: {
        A: ["Create an AWS CloudTrail trail","A CloudTrail trail delivers recorded activities such as API calls. AWS Config retains an inventory of tracked resources and their configuration history."],
        B: ["Configure AWS Config with the resource types","A configuration recorder tracks supported resource types and records the configuration changes for the resources in scope."],
        C: ["Run a report with AWS Artifact","Artifact provides access to AWS compliance reports and agreements. AWS Config tracks the states of your own resources."],
        D: ["Implement Amazon GuardDuty","GuardDuty analyzes supported data sources to detect threats and generate findings. AWS Config provides the configuration inventory and history."],
      },
      note: "AWS Config records the configuration of supported resource types that the configuration recorder is set to track. CloudTrail records API and other account activity, which helps identify actions and the identities that performed them.",
    },
    highlights: { "pt-BR": ["inventário de recursos","histórico de configurações"], en: ["resource inventory","configuration history"] },
  },
  47: {
    en: {
      prompt: "What operational benefit does a company gain by moving a supported database to a standard Amazon RDS DB instance?",
      options: {
        A: ["There is no database administration required","AWS manages routine service tasks. The customer is still responsible for administration of the application's data, schemas, and access."],
        B: ["Every DB instance class change happens without downtime","Changing the DB instance class can cause an outage. Behavior depends on the engine and deployment configuration."],
        C: ["You can run any database engine","Amazon RDS offers a selection of supported engines. The migration must use a compatible engine and version."],
        D: ["AWS manages the operating system of the database instance","On standard RDS, AWS handles underlying infrastructure and operating system maintenance, reducing work compared with a self-managed database."],
      },
      note: "AWS operates the underlying operating system for standard Amazon RDS instances. The customer still manages its database data, schemas, users, and application access.",
    },
    highlights: { "pt-BR": ["benefício operacional","instância padrão do Amazon RDS"], en: ["operational benefit","standard Amazon RDS DB instance"] },
  },
  48: {
    en: {
      prompt: "Which two AWS services together provide delivery of website content from edge locations and help protect the distribution from infrastructure-layer DDoS attacks? (Select TWO.)",
      options: {
        A: ["AWS Direct Connect","Direct Connect establishes dedicated connectivity between a customer network and AWS. Its purpose is hybrid connectivity."],
        B: ["AWS Config","AWS Config records resource configurations and evaluates compliance. The scenario needs content delivery and network protection."],
        C: ["Amazon CloudFront","CloudFront delivers content to viewers from a global network of edge locations."],
        D: ["Amazon EBS","Amazon EBS provides block storage volumes for EC2. The website distribution uses CloudFront for edge delivery."],
        E: ["AWS Shield","Shield helps protect supported resources, including CloudFront distributions, from infrastructure-layer DDoS attacks."],
      },
      note: "Amazon CloudFront delivers content through its edge network. AWS Shield provides automatic infrastructure-layer DDoS mitigation for supported AWS resources, including CloudFront distributions.",
    },
    highlights: { "pt-BR": ["conteúdo de um site","locais de borda","DDoS na camada de infraestrutura"], en: ["delivery of website content","edge locations","infrastructure-layer DDoS"] },
  },
  49: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is an example of customer responsibility when deploying a workload on EC2?",
      options: {
        A: ["Global infrastructure","AWS operates the hardware, networking, and facilities that provide its global infrastructure."],
        B: ["Managing edge locations","AWS operates its edge locations. Customers can use services delivered through those locations."],
        C: ["Configuring security group rules for the workload","The customer configures security groups for its resources, including permitted inbound and outbound traffic."],
        D: ["Physical security","AWS controls physical access to its data centers and protects the equipment inside them."],
      },
      note: "AWS secures the physical facilities and underlying infrastructure. The customer determines which connections its EC2 workload needs and configures security group rules to allow that traffic.",
    },
    highlights: { "pt-BR": ["responsabilidade do cliente","carga de trabalho no EC2"], en: ["customer responsibility","workload on EC2"] },
  },
  50: {
    en: {
      prompt: "Which of the following is an included benefit of an AWS Enterprise Support plan?",
      options: {
        A: ["A designated Technical Account Manager","A designated TAM is an advertised Enterprise Support benefit and provides ongoing technical guidance."],
        B: ["A Cloud Support Associate assigned as the account's proactive technical lead","Enterprise Support provides access to Cloud Support Engineers and designates a TAM for ongoing guidance."],
        C: ["A dedicated full-time AWS Solutions Architect embedded in the customer's team","Enterprise Support offers architectural guidance and reviews. The role designated by the plan for ongoing coordination is the TAM."],
        D: ["A five-minute engagement objective for AWS Incident Management Engineers","The five-minute engagement objective for business-critical issues is listed under Unified Operations. Enterprise Support advertises a 15-minute response time for a business-critical system down case."],
      },
      note: "Enterprise Support includes a designated Technical Account Manager (TAM) for ongoing technical guidance and coordination. Unified Operations also includes designated Technical Account Managers as part of a broader team.",
    },
    highlights: { "pt-BR": ["benefício incluído","AWS Enterprise Support"], en: ["included benefit","AWS Enterprise Support"] },
  },
  51: {
    en: {
      prompt: "Which AWS service provides a durable primary database in memory that supports Valkey or Redis OSS and is designed for microsecond read latency?",
      options: {
        A: ["Amazon Redshift","Redshift is a data warehouse for analytical workloads. The application here needs an in-memory primary database compatible with Valkey or Redis OSS."],
        B: ["Amazon DynamoDB","DynamoDB is a managed key-value and document database that uses DynamoDB APIs. MemoryDB supports the Valkey and Redis OSS interfaces requested here."],
        C: ["Amazon RDS","Amazon RDS manages relational database engines such as PostgreSQL and MySQL. Its engine model differs from the in-memory Valkey or Redis OSS database requested here."],
        D: ["Amazon MemoryDB","MemoryDB is a durable in-memory primary database compatible with Valkey and Redis OSS."],
      },
      note: "MemoryDB uses an in-memory dataset for fast reads and a transaction log across Availability Zones for durable writes. Its role as a durable primary database distinguishes this scenario from using ElastiCache primarily to cache data for another database. The CLF-C02 guide lists MemoryDB for Redis OSS outside the exam scope.",
    },
    highlights: { "pt-BR": ["banco de dados primário durável","Valkey ou Redis OSS","latência de microssegundos"], en: ["durable primary database","Valkey or Redis OSS","microsecond read latency"] },
  },
  52: {
    en: {
      prompt: "An architecture's ability to withstand failures with minimal downtime demonstrates which AWS Cloud benefit?",
      options: {
        A: ["Agility","Agility shortens provisioning, experimentation, and delivery cycles."],
        B: ["Scalability","Scalability is the ability to accommodate increased load by adjusting the architecture's capacity."],
        C: ["Elasticity","Elasticity adjusts capacity up or down as demand changes."],
        D: ["High availability","A highly available architecture reduces downtime through redundancy and recovery mechanisms."],
      },
      note: "High availability describes the ability to keep a service reachable or recover it quickly during failures. Redundancy and failover help meet that goal.",
    },
    highlights: { "pt-BR": ["suportar falhas","mínimo de indisponibilidade"], en: ["withstand failures","minimal downtime"] },
  },
  53: {
    en: {
      prompt: "An ecommerce company uses an Amazon EC2 Auto Scaling group across multiple Availability Zones behind an Elastic Load Balancer. The group replaces unhealthy instances, and the load balancer directs requests to healthy targets. Which AWS Well-Architected principle does this illustrate?",
      options: {
        A: ["Run experiments more often.","This Performance Efficiency principle encourages testing alternatives and measuring the results."],
        B: ["Implement loosely coupled dependencies.","Loose coupling limits dependencies between components. The scenario describes automated replacement of failed servers."],
        C: ["Automatically recover from failure.","Health checks enable removal of unhealthy targets from normal routing and replacement by the group."],
        D: ["Protect data in transit and at rest.","This principle concerns data protection. The described configuration uses redundancy and health checks to restore capacity."],
      },
      note: "When healthy targets remain available, the load balancer routes traffic to them. The group restores desired capacity by replacing failed instances. Spreading capacity across zones helps keep the service running during the loss of one zone.",
    },
    highlights: { "pt-BR": ["substitui instâncias não íntegras","destinos íntegros"], en: ["replaces unhealthy instances","healthy targets"] },
  },
  54: {
    en: {
      prompt: "A security operations engineer needs to implement threat detection and monitoring for malicious or unauthorized behavior. Which service should be used?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty identifies potentially malicious activity in monitored accounts and workloads."],
        B: ["AWS KMS","KMS manages encryption keys and provides cryptographic operations."],
        C: ["AWS CloudHSM","CloudHSM provides dedicated hardware security modules for cryptographic operations."],
        D: ["AWS Shield","Shield provides managed protection against distributed denial of service (DDoS) attacks for supported resources."],
      },
      note: "GuardDuty continuously analyzes sources of security signals and generates findings for investigation and response. Coverage depends on the resources and protection plans enabled.",
    },
    highlights: { "pt-BR": ["detectar ameaças","comportamentos maliciosos ou não autorizados"], en: ["threat detection","malicious or unauthorized behavior"] },
  },
  55: {
    en: {
      prompt: "A company needs a dedicated link from its on-premises data center to AWS with predictable bandwidth and a path that avoids the public internet. Which AWS service supplies the link?",
      options: {
        A: ["AWS Direct Connect","It connects the on-premises environment to AWS over a provisioned link that avoids the public internet."],
        B: ["Amazon CloudFront","The CDN delivers content to users through distributed points of presence."],
        C: ["Amazon Connect Customer","It manages contact center interactions."],
        D: ["AWS Site-to-Site VPN","It provides IPsec tunnels. A private VPN can use an existing Direct Connect connection as tunnel transport."],
      },
      note: "Direct Connect provides dedicated connectivity with provisioned capacity. Where required, encryption in transit can be added based on the connection and architecture.",
    },
    highlights: { "pt-BR": ["enlace dedicado","evite a internet pública"], en: ["dedicated link","avoids the public internet"] },
  },
  56: {
    en: {
      prompt: "How does the AWS global infrastructure offer high availability and fault tolerance to customers?",
      options: {
        A: ["AWS allows users to choose AWS Regions and data centers so that users can select the closest data centers in different Regions.","Customers choose Regions and Availability Zones supported by their deployment. AWS operates the data centers that make up each zone."],
        B: ["The AWS infrastructure is made up of multiple AWS Regions within various Availability Zones located in areas that have low flood risk and are interconnected with low-latency networks and redundant power supplies.","Each Region contains multiple zones. Zones in the Region are interconnected by low-latency networks."],
        C: ["The AWS infrastructure consists of subnets containing various Availability Zones with multiple data centers located in the same geographic location.","Each VPC subnet is associated with one zone. The zones within a Region remain physically separate."],
        D: ["AWS Regions contain physically separate Availability Zones with redundant power. The zones within a Region are connected by low-latency networks.","Physical separation and the ability to spread deployments across zones reduce exposure to local failures."],
      },
      note: "A Region groups physically separate zones with redundant power and networking in each. An application deployed across zones can continue serving requests when one zone loses capacity.",
    },
    highlights: { "pt-BR": ["infraestrutura global","tolerância a falhas"], en: ["global infrastructure","fault tolerance"] },
  },
  57: {
    en: {
      prompt: "Which AWS service provides a built-in best-practice check that flags security groups allowing unrestricted access to selected ports on Amazon EC2?",
      options: {
        A: ["VPC Flow Logs","It records metadata from observed network interface traffic flows."],
        B: ["AWS Shield","Shield helps protect supported resources from DDoS."],
        C: ["AWS Trusted Advisor","Trusted Advisor includes checks for security group rules allowing unrestricted access to selected ports."],
        D: ["Amazon CloudWatch Logs","It collects and stores logs that applications and services send for querying and monitoring."],
      },
      note: "The check uses security group rules to flag exposure on the ports it covers. The team needs to assess application context, other network layers, and the need for access.",
    },
    highlights: { "pt-BR": ["verificação de boas práticas","acesso irrestrito a determinadas portas"], en: ["best-practice check","unrestricted access to selected ports"] },
  },
  58: {
    en: {
      prompt: "In what increment is compute usage billed for an On-Demand EC2 instance running the standard Amazon Linux 2023 AMI?",
      options: {
        A: ["Per hour","The price table can show an hourly rate, while the usage calculation for this configuration uses billable seconds."],
        B: ["Per GB","EBS storage has billing units based on size and time."],
        C: ["Per second","Compute usage is metered in seconds with a minimum of 60 seconds."],
        D: ["Per CPU","The instance type affects the rate, but the question asks for the time increment of instance usage."],
      },
      note: "On-Demand compute usage for this instance is metered per second with a 60-second minimum. The price table can show an hourly rate, and services such as EBS are charged separately.",
    },
    highlights: { "pt-BR": ["unidade de tempo","instância EC2 sob demanda"], en: ["compute usage","On-Demand EC2 instance"] },
  },
  59: {
    en: {
      prompt: "Which of the following are advantages of the AWS Cloud? (Select TWO.)",
      options: {
        A: ["Users can stop guessing about resource capacity.","On-demand resources and scaling policies help match capacity to observed demand."],
        B: ["Expenses never change from month to month.","Spending can vary with usage, Region, pricing model, and customer commitments."],
        C: ["AWS manages all the security within the cloud.","AWS manages physical protection and infrastructure. Customers manage access and configuration they control, among other responsibilities."],
        D: ["AWS deploys every workload to multiple Regions automatically.","Deploying an application to other Regions is an architectural choice and depends on the services and configurations used."],
        E: ["Users can stop paying to maintain the data centers for workloads moved to AWS.","Data center operations become the provider's responsibility for the services the migrated workload uses."],
      },
      note: "Teams can adjust capacity based on demand. For workloads that move to the cloud, AWS operates the physical infrastructure running the services.",
    },
    highlights: { "pt-BR": ["vantagens","nuvem AWS"], en: ["advantages","AWS Cloud"] },
  },
  60: {
    en: {
      prompt: "A manager is planning to migrate applications to the AWS Cloud and needs to obtain AWS compliance reports. How can the manager access the published reports on demand?",
      options: {
        A: ["Download the reports from AWS Artifact.","AWS Artifact provides a place to view or download compliance documents that AWS makes available."],
        B: ["Create a support ticket with AWS Support.","AWS Support handles requests according to the plan. Artifact provides on-demand access to available reports."],
        C: ["Download the reports from AWS Secrets Manager.","Secrets Manager stores and helps rotate secrets such as application passwords."],
        D: ["Contact the AWS Compliance team.","Published reports can be obtained through AWS Artifact self-service."],
      },
      note: "AWS Artifact provides on-demand access to security and compliance reports available to the account, such as SOC reports. Some documents require the user to accept access terms.",
    },
    highlights: { "pt-BR": ["relatórios de conformidade da AWS","relatórios publicados"], en: ["AWS compliance reports","published reports on demand"] },
  },
  61: {
    en: {
      prompt: "A company still uses individual IAM users for a legacy workflow. Which IAM entity lets the administrator attach a permissions policy once so that multiple member users receive it?",
      options: {
        A: ["IAM role","A role grants its permissions during a session established by a principal authorized to assume it."],
        B: ["IAM password policy","The password policy governs requirements for IAM user passwords in the account."],
        C: ["IAM user","An IAM user is an individual identity. Group membership allows the group's policies to apply to the identity."],
        D: ["IAM group","The group collects IAM users, who receive permissions from group policies subject to other applicable policies."],
      },
      note: "Permissions policies attached to an IAM group apply to its member users. For human access today, AWS recommends federation and temporary credentials whenever possible.",
    },
    highlights: { "pt-BR": ["usuários individuais do IAM","vários usuários membros"], en: ["individual IAM users","multiple member users"] },
  },
  62: {
    en: {
      prompt: "Which AWS service produces audit events that record who made supported AWS API calls, which actions they took, and when?",
      options: {
        A: ["Amazon Inspector","It assesses supported resources for software vulnerabilities and network exposure."],
        B: ["Amazon CloudWatch","It monitors metrics, logs, and alarms. It can receive records forwarded by CloudTrail for analysis and monitoring."],
        C: ["AWS Directory Service","It offers options for running or connecting directories such as Microsoft Active Directory."],
        D: ["AWS CloudTrail","It records events with the identity, time, and operation associated with a monitored call."],
      },
      note: "CloudTrail records account activity events. Coverage depends on event type and configuration, and the userIdentity field helps identify the source of the action.",
    },
    highlights: { "pt-BR": ["eventos de auditoria","quem fez chamadas compatíveis"], en: ["audit events","who made supported AWS API calls"] },
  },
  63: {
    en: {
      prompt: "A CTO is evaluating a move to the cloud. Which option describes a cost advantage of provisioning compute resources on demand?",
      options: {
        A: ["You provision only what you need and adjust to peak load","Equipment set aside for a peak can sit idle after the event. Scaling allows capacity to shrink when demand drops."],
        B: ["You get free data transfer into and out of the cloud","Traffic pricing depends on direction, path, volume, and services involved. Outbound traffic can incur charges."],
        C: ["You don’t need to pay for application licensing","Software terms still apply. Licenses can be included in pricing or purchased separately."],
        D: ["You can reduce your marketing costs","The described change directly affects compute capacity. Marketing budgets depend on company decisions."],
      },
      note: "Matching capacity to demand can reduce the time resources sit idle. Total cost also depends on services, licensing, connectivity, and actual usage.",
    },
    highlights: { "pt-BR": ["vantagem de custo","recursos de computação sob demanda"], en: ["cost advantage","provisioning compute resources on demand"] },
  },
  64: {
    en: {
      prompt: "Which advantages of the AWS Cloud relate to global reach and unit cost? (Select TWO.)",
      options: {
        A: ["Launch globally in minutes.","Resources can be provisioned quickly in Regions that meet the application's requirements."],
        B: ["Overprovision to ensure capacity.","The cloud lets teams adjust capacity to demand, which can reduce the need for idle resources."],
        C: ["Focus on managing hardware infrastructure.","AWS operates the physical hardware. Customer teams can focus resources on applications and business goals."],
        D: ["Trade variable expenses for capital expenses.","Pay-as-you-go pricing can replace some upfront investment with expenses that vary with usage."],
        E: ["High economies of scale.","A provider aggregating usage across customers can operate at lower unit cost and pass on some of those savings."],
      },
      note: "Global infrastructure allows customers to launch environments quickly in new Regions. Aggregated usage across many customers creates economies of scale that can reduce unit costs.",
    },
    highlights: { "pt-BR": ["nuvem AWS","vantagens","alcance global","custo unitário"], en: ["AWS Cloud","advantages","global reach","unit cost"] },
  },
  65: {
    en: {
      prompt: "A company has dedicated network connectivity to AWS. It needs a managed service to copy files from its on-premises file system to Amazon S3, verify data integrity, and copy only changed data on later transfers. Which service should it use?",
      options: {
        A: ["AWS DataSync","It performs managed transfers from supported file systems to S3 and offers data verification and incremental transfer settings."],
        B: ["S3 Cross-Region Replication (CRR)","CRR replicates objects across S3 buckets in different Regions. It starts with an object already in AWS."],
        C: ["S3 Transfer Acceleration","Transfer Acceleration optimizes transfers to S3 buckets through points of presence. The application remains responsible for selecting which data to send."],
        D: ["AWS Snowball Edge","Snowball Edge is a physical transfer option available to existing customers. The scenario calls for recurring copies over the network."],
      },
      note: "AWS DataSync manages online transfers between on-premises storage and destinations such as S3. Teams can configure incremental copies and supported verification options. The AWS Snowmobile service cited in the source material was discontinued.",
    },
    highlights: { "pt-BR": ["sistema de arquivos local","verificar a integridade dos dados","somente as alterações"], en: ["on-premises file system","verify data integrity","only changed data"] },
  },
};
