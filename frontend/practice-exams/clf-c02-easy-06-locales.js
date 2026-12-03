// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "Which AWS service checks supported Amazon EC2 instances for software vulnerabilities and can use the AWS Systems Manager Agent in agent-based scanning mode?",
      options: {
        A: ["Amazon Inspector","It monitors supported resources for software vulnerabilities. For EC2, its choice of scanning method depends on settings and instance eligibility."],
        B: ["Migration Evaluator","This tool uses infrastructure inventory and utilization information to help build a migration business case."],
        C: ["AWS Health Dashboard","It shows events that can affect an account and its resources, such as scheduled changes and operational events."],
        D: ["AWS Trusted Advisor","Its account-level checks produce recommendations on areas such as cost, security, and performance."],
      },
      note: "Amazon Inspector can use the AWS Systems Manager Agent for agent-based scanning. It also offers agentless scanning for eligible EC2 instances in hybrid mode.",
    },
    highlights: { "pt-BR": ["vulnerabilidades de software","modo de verificação com agente"], en: ["software vulnerabilities","agent-based scanning mode"] },
  },
  2: {
    en: {
      prompt: "Employees with existing IAM users travel between offices and need to work with resources in several AWS Regions within the same AWS account and partition. Where should their IAM identities be maintained?",
      options: {
        A: ["Create a separate IAM user in each Region the employees visit.","IAM stores identity information at the account level. Employees can use their existing IAM identity in the Regions it is permitted to access."],
        B: ["Set each IAM user to global when it is created.","The IAM service manages identities with global scope within the partition by design."],
        C: ["Maintain each existing IAM user once in its AWS account.","IAM users can access resources in multiple Regions within the partition as allowed by their policies and the account settings."],
        D: ["Create each IAM user anew after they enable MFA in another Region.","MFA strengthens authentication for an identity. Its configuration is attached to the identity regardless of the location from which the employee signs in."],
      },
      note: "An IAM user belongs to an AWS account and can use permissions across Regions within the partition, subject to applicable policies. For workforce access, AWS recommends federation and temporary credentials through IAM Identity Center or another identity provider.",
    },
    highlights: { "pt-BR": ["usuários do IAM já cadastrados","mesma conta e partição"], en: ["existing IAM users","same AWS account and partition"] },
  },
  3: {
    en: {
      prompt: "A company operates self-managed Amazon EC2 instances in its own Amazon VPC. Which TWO statements correctly assign responsibilities under the AWS Shared Responsibility Model?",
      options: {
        A: ["The customer operates the physical hosts that run Amazon EC2.","AWS owns and manages the physical hosts. The customer manages the instance guest operating system and its applications."],
        B: ["The customer selects the security group rules for its instances.","The customer determines which traffic to allow for its workload and sets the relevant rules."],
        C: ["The customer operates the AWS edge locations.","Edge locations are part of the AWS global infrastructure and AWS operates their facilities."],
        D: ["AWS maintains the physical networking infrastructure.","AWS operates the underlying network equipment and facilities that deliver its services."],
        E: ["AWS selects which inbound ports to allow in the security groups for the customer’s instances.","The customer creates and manages rules for the security groups associated with its workloads."],
      },
      note: "The customer configures the traffic controls for its workload, such as its security group rules. AWS protects and maintains the physical networking infrastructure that delivers the cloud service.",
    },
    highlights: { "pt-BR": ["instâncias autogerenciadas do Amazon EC2","Modelo de Responsabilidade Compartilhada"], en: ["self-managed Amazon EC2","Shared Responsibility Model"] },
  },
  4: {
    en: {
      prompt: "A company wants to analyze historical AWS costs and be notified when spending approaches its budget. Which TWO capabilities do AWS Cost Management tools offer?",
      options: {
        A: ["Apply transitions between S3 storage classes automatically as a result of a cost report.","S3 Lifecycle rules schedule object transitions. Cost management tools help identify opportunities before the customer configures those rules."],
        B: ["Switch every workload automatically to Reserved Instances or Spot Instances based on cost.","The customer chooses a suitable purchase option. Spot capacity can be interrupted, and a Reserved Instance discount applies to matching usage with a commitment."],
        C: ["Terminate any AWS resource automatically if budget thresholds are exceeded.","AWS Budgets actions have a specific scope. Supported actions include applying policies or targeting certain Amazon EC2 or Amazon RDS instances."],
        D: ["Break down AWS costs by day, service, and linked AWS account.","Cost Explorer provides daily granularity and can group cost data by dimensions such as service and linked account."],
        E: ["Create cost budgets and receive alerts for actual or forecasted spending above a threshold.","AWS Budgets uses configured thresholds to notify the customer of actual or forecasted costs."],
      },
      note: "Use Cost Explorer to group recorded usage and costs. AWS Budgets can alert on actual or forecasted cost thresholds. Budget actions can act on supported resources or apply supported policies after configuration.",
    },
    highlights: { "pt-BR": ["histórico de custos da AWS","gastos se aproximarem do orçamento"], en: ["analyze historical AWS costs","notified when spending approaches its budget"] },
  },
  5: {
    en: {
      prompt: "A person signs in directly to the AWS Management Console using an existing password-enabled IAM user. After identifying the account, which primary credentials do they enter before any required MFA step?",
      options: {
        A: ["Access key ID and secret access key","These are used by clients to sign authenticated programmatic requests to AWS APIs."],
        B: ["User name and password","An IAM user with a console password uses these credentials after identifying the account. The sign-in flow also applies any configured MFA requirement."],
        C: ["Amazon EC2 key pair","An EC2 key pair is used to authenticate to an instance according to the operating system and access method."],
        D: ["TLS certificate for a web server","A server certificate authenticates a server endpoint during TLS. IAM users follow the AWS console sign-in flow."],
      },
      note: "Direct sign-in for an IAM user uses the account ID or alias, user name, and password, with any required MFA. AWS recommends workforce federation with temporary credentials where possible.",
    },
    highlights: { "pt-BR": ["usuário do IAM que já tem senha habilitada","antes de uma eventual etapa de MFA"], en: ["password-enabled IAM user","before any required MFA step"] },
  },
  6: {
    en: {
      prompt: "A team investigates changes that may have affected reliability. Which TWO actions provide a configuration inventory and a record of the API calls that changed resources?",
      options: {
        A: ["Use AWS Config to generate an inventory of AWS resources.","The AWS Config recorder collects the configuration and relationships of supported resources and builds a configuration history."],
        B: ["Use AWS CloudTrail to record AWS API activity for auditing.","CloudTrail records eligible API events with context such as the identity and time associated with a request."],
        C: ["Use Amazon GuardDuty to produce the original API audit log in Amazon S3.","GuardDuty analyzes security signals to generate findings. CloudTrail produces the API audit events."],
        D: ["Use AWS Certificate Manager to create a catalog of approved services.","AWS Certificate Manager provisions and manages TLS certificates. AWS Service Catalog provides catalogs of approved products."],
        E: ["Use service quotas as the audit trail for resource changes.","Quotas represent usage limits for services and resources. CloudTrail provides records of supported actions affecting resources."],
      },
      note: "AWS Config records configuration state and changes for supported resources. CloudTrail records supported API activity, including the identity that made the request. Together they help correlate a change in state with the action that caused it.",
    },
    highlights: { "pt-BR": ["inventário de configurações","registro das chamadas de API"], en: ["configuration inventory","record of the API calls"] },
  },
  7: {
    en: {
      prompt: "Which TWO design principles in the AWS Well-Architected Reliability pillar help a team prepare for disruptions and respond to failures?",
      options: {
        A: ["Testing recovery procedures","Recovery tests validate the plan and give teams a chance to correct gaps in a controlled environment."],
        B: ["Automatically recovering from failure","Automation can react to defined signals and carry out a recovery action when conditions are met."],
        C: ["Measuring overall efficiency","Measuring resource use helps assess performance and efficiency. Recovery tests specifically validate how the workload handles disruptions."],
        D: ["Relying on a single instance to serve the entire workload","A single instance can become a single point of failure. The reliability pillar recommends using more than one resource where appropriate to improve availability."],
        E: ["Adopting a consumption model","Consumption pricing aligns charges with resource usage. Its main focus is cost optimization."],
      },
      note: "Practice recovery before a real incident to verify that the plan works. Automating well-understood recovery steps can shorten interruptions and improve consistency.",
    },
    highlights: { "pt-BR": ["pilar de confiabilidade","se preparar para interrupções e reagir a falhas"], en: ["Reliability pillar","prepare for disruptions and respond to failures"] },
  },
  8: {
    en: {
      prompt: "An on-premises application uses the AWS CLI to call an AWS management API that requires Signature Version 4. Which credentials does the signing process use?",
      options: {
        A: ["An Amazon EC2 key pair","An EC2 key pair helps authenticate a connection to an instance. An AWS access key is the credential used to sign the management API request."],
        B: ["An AWS Direct Connect connection","Direct Connect provides network connectivity. API authentication uses credentials independently of the network path."],
        C: ["An access key ID and secret access key, plus the session token for temporary credentials","The signer uses the access key to authenticate the request and sends the session token when using temporary credentials."],
        D: ["An Amazon API Gateway API","API Gateway publishes and manages APIs for applications. The AWS CLI addresses the AWS service’s management API and signs the request."],
      },
      note: "Signature Version 4 uses an access key ID and secret access key to sign requests. Temporary credentials also include a session token. A configured credential provider can obtain and rotate temporary credentials for the AWS CLI.",
    },
    highlights: { "pt-BR": ["API de gerenciamento da AWS","Signature Version 4"], en: ["AWS management API","Signature Version 4"] },
  },
  9: {
    en: {
      prompt: "A single eligible object is archived in S3 Glacier Flexible Retrieval. Which retrieval tier typically makes it available in 1–5 minutes?",
      options: {
        A: ["Accelerated","The documented retrieval tiers are Expedited, Standard, and Bulk. The urgent tier is named Expedited."],
        B: ["Expedited","The Expedited option typically makes eligible Flexible Retrieval objects available in 1–5 minutes, subject to capacity and object size."],
        C: ["Standard","Standard typically takes 3–5 hours for a single Flexible Retrieval restore outside S3 Batch Operations."],
        D: ["Express","The archive restore tiers AWS lists are Expedited, Standard, and Bulk."],
      },
      note: "For Flexible Retrieval, Expedited is the urgent restore tier, Standard usually takes hours for a single restore, and Bulk is for less time-sensitive restores. Expedited timing depends on object size and retrieval capacity.",
    },
    highlights: { "pt-BR": ["S3 Glacier Flexible Retrieval","1 a 5 minutos"], en: ["S3 Glacier Flexible Retrieval","1–5 minutes"] },
  },
  10: {
    en: {
      prompt: "Which managed AWS database supports items with different non-key attributes in the same table and offers on-demand capacity that adjusts to traffic?",
      options: {
        A: ["Amazon RDS","Amazon RDS manages relational database engines. Their tables are defined with a relational schema."],
        B: ["Amazon Redshift","Amazon Redshift is a data warehouse for analytics. Its tables use SQL definitions."],
        C: ["Amazon Aurora","Aurora is a relational database compatible with MySQL and PostgreSQL. Aurora Serverless can adjust database compute capacity, while Aurora tables still follow a relational schema."],
        D: ["Amazon DynamoDB","DynamoDB allows items with different non-key attributes in one table and adapts read and write capacity in on-demand mode."],
      },
      note: "DynamoDB defines the table’s primary key and lets individual items carry different non-key attributes. On-demand capacity adjusts to requests, and provisioned capacity can use auto scaling.",
    },
    highlights: { "pt-BR": ["diferentes atributos que não fazem parte da chave","capacidade sob demanda"], en: ["different non-key attributes","on-demand capacity"] },
  },
  11: {
    en: {
      prompt: "Which HTTP status code does the Amazon S3 PutObject API document for a successful request?",
      options: {
        A: ["300","PutObject documents HTTP 200 as its success response. HTTP 300 is outside the 2xx success range."],
        B: ["400","HTTP 400 identifies a bad request. Amazon S3 uses it when a request has invalid inputs or fails certain request validations."],
        C: ["200","The Amazon S3 API response specification for a successful PutObject request is HTTP 200."],
        D: ["500","Amazon S3 uses HTTP 500 for an internal server error."],
      },
      note: "Read the success status for the operation named in the question. The PutObject response syntax specifies HTTP 200.",
    },
    highlights: { "pt-BR": ["API PutObject","solicitação bem-sucedida"], en: ["PutObject API","successful request"] },
  },
  12: {
    en: {
      prompt: "Which AWS feature collects and retains system and application log files so that operators can search them while troubleshooting?",
      options: {
        A: ["Amazon CloudWatch Logs","CloudWatch Logs stores log events from applications and systems. A configured agent or integration can send log files to it for searching and troubleshooting."],
        B: ["Amazon CloudWatch metrics","CloudWatch metrics track numeric time series. Metric filters can derive numeric measurements from log events kept in CloudWatch Logs."],
        C: ["Amazon EventBridge","EventBridge routes matching events to targets. The service that stores system and application logs for later search is CloudWatch Logs."],
        D: ["AWS CloudTrail Event history","CloudTrail Event history lets you review recorded AWS management events such as who called a management API. Application incidents are investigated from the application’s own log events."],
      },
      note: "CloudWatch Logs keeps log events. CloudWatch metrics represent numeric measurements, and CloudTrail Event history shows recorded AWS management activity.",
    },
    highlights: { "pt-BR": ["arquivos de log do sistema e das aplicações","pesquisá-los"], en: ["system and application log files","search them"] },
  },
  13: {
    en: {
      prompt: "An organization with existing IAM users in a single commercial AWS account will deploy resources in an additional commercial AWS Region. How should it handle IAM user creation for the new Region?",
      options: {
        A: ["Create users globally and manually replicate them to the new Region","IAM makes an account’s identities available across Regions in the partition. Replication is managed by AWS."],
        B: ["Keep the existing IAM users and review their permissions for the new resources","The same users can exercise authorized permissions across Regions in the same account and partition. Review policy controls and Region activation as applicable."],
        C: ["Create a regional IAM user for each Region that hosts resources","AWS resources may be Regional, while IAM users belong to the account and have global scope within its AWS partition."],
        D: ["Create a new IAM user for each geographic area where staff work","IAM users are defined in the AWS account. Permissions and any location-related access conditions are applied through policy controls."],
      },
      note: "IAM identities are account-level within a partition. A Region might require activation, and policies can restrict access by Region. Use temporary role credentials where possible.",
    },
    highlights: { "pt-BR": ["usuários IAM existentes","outra Região comercial da AWS"], en: ["existing IAM users","additional commercial AWS Region"] },
  },
  14: {
    en: {
      prompt: "Which capability does AWS CloudHSM provide?",
      options: {
        A: ["Automatically apply server-side encryption to all new Amazon S3 objects","Amazon S3 handles server-side encryption for its objects. CloudHSM supplies dedicated hardware for cryptographic operations and can back a custom key store in AWS KMS."],
        B: ["Filter HTTP requests to web applications","AWS WAF filters web requests using rules. CloudHSM performs cryptographic operations."],
        C: ["Generate, protect, and use cryptographic keys in dedicated hardware security modules","AWS CloudHSM gives customers dedicated HSMs to generate and protect cryptographic keys and use them for operations such as signing or encryption."],
        D: ["Operate as a managed private certificate authority","AWS Private CA provides managed private certificate authorities. CloudHSM protects keys in hardware and performs cryptographic operations."],
      },
      note: "An HSM is a hardware security module for protecting keys and performing cryptographic operations. AWS KMS can also use an AWS CloudHSM cluster through a custom key store.",
    },
    highlights: { "pt-BR": ["AWS CloudHSM"], en: ["AWS CloudHSM"] },
  },
  15: {
    en: {
      prompt: "A company replaces servers it would otherwise purchase with AWS resources billed as it uses them. What financial effect can this have?",
      options: {
        A: ["It always reduces operating expense","Pay-as-you-go makes expense variable. The amount spent on operations depends on actual consumption and the applicable prices."],
        B: ["It can reduce up-front capital spending on hardware","The company can consume AWS infrastructure as needed and avoid part of its planned hardware purchase."],
        C: ["It applies only to Amazon EC2, Amazon S3, and Amazon DynamoDB","AWS offers usage-based pricing for many cloud services. The services listed are three examples."],
        D: ["It requires paying up front for AWS consumption","Pay-as-you-go charges are based on usage. Up-front terms can apply to optional commitment-based purchase options."],
      },
      note: "Buying physical servers normally requires capital expenditure. Billing by consumption moves that spending toward variable operating expense. Total savings depend on usage and prices.",
    },
    highlights: { "pt-BR": ["servidores que compraria","cobrados conforme o consumo"], en: ["servers it would otherwise purchase","billed as it uses them"] },
  },
  16: {
    en: {
      prompt: "Which Amazon S3 feature lets a company define rules to automatically transition eligible objects between storage classes as they age?",
      options: {
        A: ["S3 Lifecycle rules","Lifecycle transition actions move eligible objects to supported storage classes when the conditions in a rule are met."],
        B: ["S3 Versioning","Versioning keeps multiple versions of an object under the same key, including previous versions after an overwrite."],
        C: ["S3 bucket policies","Bucket policies grant or deny access to a bucket and its objects. S3 Lifecycle configures object transitions."],
        D: ["S3 presigned URLs","A presigned URL grants time-limited permission for an operation such as downloading an object."],
      },
      note: "An S3 Lifecycle rule can transition eligible objects to another storage class or expire them. Available transitions depend on the source and destination classes and the rule conditions.",
    },
    highlights: { "pt-BR": ["transferir automaticamente","entre classes de armazenamento"], en: ["automatically transition","between storage classes"] },
  },
  17: {
    en: {
      prompt: "After migrating to AWS, a CTO wants to analyze actual spending trends over time and group those costs by AWS service or linked account. Which tool should the CTO use?",
      options: {
        A: ["AWS CloudTrail","CloudTrail records AWS account activity and API events. Cost Explorer provides interactive cost analysis."],
        B: ["AWS Cost Explorer","Cost Explorer visualizes actual costs and usage over time and can group them by dimensions such as service and linked account when those dimensions are accessible."],
        C: ["AWS Pricing Calculator","Pricing Calculator estimates AWS costs for planned workloads or changes. Its main result is a cost estimate."],
        D: ["Consolidated billing in AWS Organizations","Consolidated billing combines member account charges for payment through the management account. Cost Explorer is the tool for exploring the spending trend interactively."],
      },
      note: "Cost Explorer shows and groups historical costs and usage. Pricing Calculator models projected configurations or usage changes, and consolidated billing combines account charges.",
    },
    highlights: { "pt-BR": ["gastos reais ao longo do tempo","por serviço da AWS ou conta vinculada"], en: ["actual spending trends","by AWS service or linked account"] },
  },
  18: {
    en: {
      prompt: "How can a database administrator reduce operational overhead for a MySQL database?",
      options: {
        A: ["Migrate the database onto an Amazon RDS instance","Amazon RDS for MySQL runs the MySQL engine and takes care of routine backups, patching, and maintenance."],
        B: ["Migrate the database onto AWS Lambda","Lambda runs functions. A function can connect to a MySQL database hosted separately."],
        C: ["Use AWS CloudFormation to manage operations","CloudFormation provisions infrastructure from templates. The team remains responsible for database operations if the underlying database is self-managed."],
        D: ["Migrate the database onto an EC2 instance","A self-managed MySQL installation on EC2 leaves the guest operating system and database operations with the customer."],
      },
      note: "Amazon RDS for MySQL supports the MySQL engine and manages routine tasks such as backups and maintenance. Check the application's engine version and feature compatibility before migrating.",
    },
    highlights: { "pt-BR": ["reduzir o trabalho operacional","banco MySQL"], en: ["reduce operational overhead","MySQL database"] },
  },
  19: {
    en: {
      prompt: "Which type of scaling does Amazon EC2 Auto Scaling provide when it changes the number of instances in a group?",
      options: {
        A: ["Horizontal","Adding or removing instances changes the number of machines serving the workload."],
        B: ["Vertical","Vertical scaling makes an individual instance larger or smaller. The question describes a change in group count."],
        C: ["Incremental","A scaling policy can make incremental adjustments. In this case the underlying scaling type is horizontal because it changes instance count."],
        D: ["Linear","The group can use different scaling policies. The question classifies what changes, which is the number of instances."],
      },
      note: "EC2 Auto Scaling changes group capacity by launching or terminating instances. Horizontal scaling changes the fleet size, and vertical scaling changes the capacity of one machine.",
    },
    highlights: { "pt-BR": ["tipo de escalabilidade","quantidade de instâncias"], en: ["type of scaling","number of instances"] },
  },
  20: {
    en: {
      prompt: "Which AWS service uses service control policies (SCPs) to set the maximum available permissions for IAM users and roles in member accounts?",
      options: {
        A: ["AWS Shield","Shield helps protect supported applications from DDoS attacks. The organization-wide IAM permission boundary described here is an SCP."],
        B: ["AWS Organizations","Organizations centrally manages SCPs. An SCP defines what permissions can be available, while identity and other applicable policies supply grants."],
        C: ["Amazon Cognito","Cognito handles application-user sign-in and access. SCPs applied to member accounts belong to AWS Organizations."],
        D: ["AWS Firewall Manager","Firewall Manager centrally administers supported firewall policies. Organization-wide IAM permission limits use SCPs."],
      },
      note: "In an organization with all features enabled, SCPs can limit available permissions for principals in member accounts, including their root users. Other applicable policies grant permissions within that limit. Service-linked roles are exempt from SCPs.",
    },
    highlights: { "pt-BR": ["políticas de controle de serviços (SCPs)","contas-membro"], en: ["service control policies (SCPs)","member accounts"] },
  },
  21: {
    en: {
      prompt: "How can AWS pay-as-you-go pricing reduce infrastructure costs?",
      options: {
        A: ["Focus spending on capital expenditure instead of operating expenditure.","Consumption pricing can replace upfront hardware investment with variable costs that follow usage."],
        B: ["Reduce the people cost of application development","The pricing model determines charges for cloud services. Staffing costs depend on how the organization develops its applications."],
        C: ["Reduce the cost of maintaining idle resources","On-Demand compute can be released when unused. Continuing resources such as persistent storage can still be billed."],
        D: ["Eliminate licensing costs","Software licenses depend on the product and deployment option. The EC2 pricing page includes license-related options for specific software."],
      },
      note: "Use consumption-based capacity to reduce spending on unused compute. For example, stopping an On-Demand EC2 instance generally stops instance compute charges while attached EBS volumes can still incur storage charges.",
    },
    highlights: { "pt-BR": ["pagamento conforme o uso","reduzir os custos de infraestrutura"], en: ["pay-as-you-go pricing","reduce infrastructure costs"] },
  },
  22: {
    en: {
      prompt: "Which are advantages of running a standard Amazon RDS database compared with maintaining a database on premises? (Select TWO.)",
      options: {
        A: ["Compute capacity can be increased by changing the DB instance class.","Changing the DB instance class adjusts resources such as CPU and memory without buying new hardware. A modification can cause downtime."],
        B: ["Replication between Availability Zones or Regions never incurs data transfer charges.","Transfer pricing depends on the engine and replication configuration. For example, Amazon RDS for MySQL can charge for data transferred by cross-Region read replicas."],
        C: ["You can use any database software you like, allowing greater flexibility","RDS offers a supported set of database engines. Choose an engine from the supported options."],
        D: ["You have full control of the operating system and can install your own operational tools","Standard RDS manages the operating system. RDS Custom offers host access and customization for eligible engines and deployments."],
        E: ["A supported Multi-AZ deployment provides built-in high availability and failover.","Multi-AZ distributes relevant database resources across Availability Zones and supports failover. Read replicas primarily serve read workloads."],
      },
      note: "An RDS instance class change can increase compute capacity and can interrupt availability. A Multi-AZ deployment provides built-in high availability. Read replicas primarily address read scale, and their capabilities depend on the engine and deployment.",
    },
    highlights: { "pt-BR": ["banco de dados padrão do Amazon RDS","banco em infraestrutura própria"], en: ["standard Amazon RDS database","database on premises"] },
  },
  23: {
    en: {
      prompt: "Which two statements correctly describe how AWS IAM user groups help manage permissions? (Select TWO.)",
      options: {
        A: ["You must use a group to create a custom IAM permissions policy.","Custom policies are separate IAM policy documents and can be created independently of IAM user groups."],
        B: ["IAM user groups filter inbound and outbound network traffic in VPC subnets.","Network ACLs filter traffic at the subnet level. User groups help assign authorized AWS actions to identities."],
        C: ["You can nest groups to create an organizational hierarchy.","IAM user groups contain users only. Their permissions structure is flat."],
        D: ["Adding a user to a group gives the user the permissions assigned to that group, subject to applicable policy evaluation.","A shared permissions policy can be attached to the group and apply to the users who join it."],
        E: ["A user can belong to multiple groups to receive the permissions applicable to each membership.","Multiple memberships allow one user to receive applicable policies for different functions. AWS still evaluates all applicable policies when authorizing a request."],
      },
      note: "An IAM user group is a flat collection of IAM users. Members receive the group's applicable permissions and a user can belong to multiple groups. For workforce access, AWS recommends federation with temporary credentials through a service such as IAM Identity Center.",
    },
    highlights: { "pt-BR": ["grupos de usuários do IAM","gerenciamento de permissões"], en: ["AWS IAM user groups","manage permissions"] },
  },
  24: {
    en: {
      prompt: "A workload outside AWS needs to sign an AWS API request or authenticate to obtain temporary AWS credentials. Which credential types support these respective stages? (Select TWO.)",
      options: {
        A: ["Server passwords","A server password can control access to a host. AWS request signing uses AWS access keys."],
        B: ["Access keys","AWS access keys support request signing. Temporary access credentials also include a session token."],
        C: ["Amazon EC2 key pairs","An EC2 key pair supports instance access. AWS API requests use AWS access credentials for signing."],
        D: ["An X.509 client certificate trusted by IAM Roles Anywhere","IAM Roles Anywhere can verify the certificate and issue temporary AWS credentials. The workload then signs AWS API calls using those credentials."],
        E: ["Security groups","A security group controls permitted network traffic. Client authentication and API request signing use credentials."],
      },
      note: "AWS requests that use Signature Version 4 are signed with an AWS access key. IAM Roles Anywhere can first authenticate a workload outside AWS using a trusted X.509 client certificate and issue temporary credentials. A TLS server certificate identifies the server during TLS.",
    },
    highlights: { "pt-BR": ["assinar uma solicitação à API da AWS","obter credenciais temporárias da AWS"], en: ["sign an AWS API request","obtain temporary AWS credentials"] },
  },
  25: {
    en: {
      prompt: "Which AWS service helps build a conversational chatbot that interacts with customers using voice or text?",
      options: {
        A: ["Amazon Lex","Lex V2 provides tools to create natural-language conversations with voice and text interfaces."],
        B: ["Amazon Transcribe","Transcribe converts speech to text. Lex adds the conversational bot behavior and manages dialog."],
        C: ["Amazon Comprehend","Comprehend extracts information from text, such as entities and sentiment. A conversational bot needs dialog management."],
        D: ["Amazon Textract","Textract extracts text and structured data from documents. The question calls for a voice and text chatbot."],
      },
      note: "Amazon Lex V2 builds bots for conversational interactions, including intents, prompts, and information collected during a conversation.",
    },
    highlights: { "pt-BR": ["criar um chatbot","voz ou texto"], en: ["conversational chatbot","voice or text"] },
  },
  26: {
    en: {
      prompt: "What is the top-level container for objects in Amazon S3?",
      options: {
        A: ["Instance Store","The EC2 instance store provides temporary block storage attached to an instance. S3 objects live in a bucket."],
        B: ["Bucket","A bucket contains S3 objects. An object key identifies an object within its bucket."],
        C: ["Directory","A directory bucket is a bucket type. The general name for an S3 object container is bucket."],
        D: ["Folder","The console displays key prefixes as folders inside a general purpose bucket."],
      },
      note: "An S3 bucket holds objects. Within a general purpose bucket, the console represents key prefixes as folders. S3 also offers directory buckets, which are a type of bucket.",
    },
    highlights: { "pt-BR": ["contêiner de nível superior","objetos no Amazon S3"], en: ["top-level container","objects in Amazon S3"] },
  },
  27: {
    en: {
      prompt: "Which AWS storage resource acts as a persistent virtual disk that you can attach to an Amazon EC2 instance?",
      options: {
        A: ["Amazon EFS Filesystem","EFS provides shared file storage accessed with NFS. EC2 sees a mounted file system."],
        B: ["Amazon S3 Bucket","S3 stores objects in buckets. S3 Files and Mountpoint can provide a file interface over S3 storage."],
        C: ["Amazon ENI","An ENI provides a network interface and related attributes for a resource such as an EC2 instance."],
        D: ["Amazon EBS volume","An EBS volume is persistent block storage that an EC2 instance can use as a virtual disk."],
      },
      note: "Amazon EBS provides block storage presented to an attached EC2 instance as a disk. Amazon S3 objects can be exposed through a file interface such as S3 Files or Mountpoint, while their underlying storage remains object-based.",
    },
    highlights: { "pt-BR": ["disco virtual persistente","instância do Amazon EC2"], en: ["persistent virtual disk","Amazon EC2 instance"] },
  },
  28: {
    en: {
      prompt: "In the AWS Cloud Adoption Framework, which phase focuses on identifying capability gaps and assessing organizational readiness for cloud adoption?",
      options: {
        A: ["Scale","Scale expands production pilots and their business value to the desired scale."],
        B: ["Launch","Launch delivers production pilots that demonstrate incremental business value."],
        C: ["Envision","Envision identifies and prioritizes transformation opportunities in line with desired business outcomes."],
        D: ["Align","Align identifies capability gaps across the CAF perspectives, cross-team dependencies, and stakeholder concerns."],
      },
      note: "The AWS CAF describes four iterative phases. Envision prioritizes transformation opportunities, Align identifies capability gaps and dependencies, Launch delivers production pilots, and Scale expands successful initiatives.",
    },
    highlights: { "pt-BR": ["AWS Cloud Adoption Framework","identificar lacunas de capacidade"], en: ["identifying capability gaps","organizational readiness"] },
  },
  29: {
    en: {
      prompt: "Under the AWS Cloud Adoption Framework Platform perspective, which two roles best fit setting executive technology direction and designing the target cloud architecture for a migration? (Select TWO.)",
      options: {
        A: ["Chief Financial Officers (CFOs)","Financial leadership is a stakeholder in the broader transformation. The two responsibilities asked about are executive technology direction and target architecture design."],
        B: ["Chief Technology Officers (CTOs)","The Platform perspective lists CTOs among its stakeholders. The CTO is the closest fit for the executive responsibility for technology direction."],
        C: ["Project Managers","Project managers can coordinate schedules, workstreams, and delivery. The question names executive technology direction and architecture design as the required responsibilities."],
        D: ["IT Architects","The Platform perspective includes architects. They define the architecture of the target platform and the patterns used to implement it."],
        E: ["Engineers","Engineers are stakeholders in the Platform perspective and can contribute technical design. IT architects are the closest fit for target architecture ownership in this question."],
      },
      note: "The Platform perspective brings together technology leaders, architects, and engineers. A CTO sets executive technology direction. IT architects design the target architecture, and engineers are also platform stakeholders with implementation and technical design responsibilities.",
    },
    highlights: { "pt-BR": ["direção executiva de tecnologia","desenho da arquitetura de nuvem de destino"], en: ["executive technology direction","designing the target cloud architecture"] },
  },
  30: {
    en: {
      prompt: "Your company uses AWS Site-to-Site VPN to connect its on-premises network to one VPC. Which AWS-side VPN component attaches directly to that VPC and terminates the VPN connection?",
      options: {
        A: ["A Firewall","A firewall can protect traffic along the path. The VPN connection on AWS terminates at a supported VPN gateway."],
        B: ["A Network Address Translation device","A NAT device translates addresses. The AWS-side endpoint attached directly to the VPC for this scenario is a virtual private gateway."],
        C: ["A Customer Gateway","A customer gateway is an AWS resource that represents the customer-side VPN device. The virtual private gateway is attached on the AWS side."],
        D: ["A Virtual Private Gateway","A virtual private gateway attaches directly to the VPC and terminates its Site-to-Site VPN connection on the AWS side."],
      },
      note: "A virtual private gateway can terminate a Site-to-Site VPN on the AWS side when the gateway attaches directly to a VPC. A transit gateway is another AWS-side option for a different topology. The customer gateway resource represents the customer-side device.",
    },
    highlights: { "pt-BR": ["componente VPN do lado da AWS","ponto de terminação do túnel VPN"], en: ["AWS-side VPN component","terminates the VPN connection"] },
  },
  31: {
    en: {
      prompt: "An AWS-hosted web application receives unwanted HTTP requests from a known set of IP addresses. Which service can block matching requests before they reach a protected application resource?",
      options: {
        A: ["AWS IAM","IAM manages identities and access permissions for AWS actions. AWS WAF handles HTTP request filtering for supported web applications."],
        B: ["Amazon GuardDuty","GuardDuty detects potential threats and generates findings. AWS WAF is the service that applies request-blocking rules in front of supported application resources."],
        C: ["Amazon SNS","SNS delivers messages to subscribers. Filtering inbound web requests uses a web application firewall."],
        D: ["AWS WAF","AWS WAF evaluates web requests and can block those that match configured conditions such as an IP address set."],
      },
      note: "AWS WAF can inspect HTTP and HTTPS requests for supported application resources and apply filtering rules based on criteria such as source IP.",
    },
    highlights: { "pt-BR": ["solicitações HTTP indesejadas","conjunto conhecido de endereços IP"], en: ["unwanted HTTP requests","known set of IP addresses"] },
  },
  32: {
    en: {
      prompt: "Which Amazon EC2 purchasing option can result in AWS interrupting a running instance to reclaim capacity?",
      options: {
        A: ["Convertible Reserved Instances","Convertible Reserved Instances give a billing discount with specific exchange options. The spare-capacity interruption policy applies to Spot."],
        B: ["Spot Instances","AWS can interrupt a Spot Instance when it needs to reclaim the spare capacity that it uses."],
        C: ["Standard Reserved Instances","Standard Reserved Instances provide a discount for eligible usage. AWS capacity reclamation through a Spot interruption is specific to Spot."],
        D: ["On-Demand Instances","On-Demand is billed for eligible usage without a long-term pricing commitment. The spare-capacity reclamation condition in the question describes Spot."],
      },
      note: "Spot Instances use spare Amazon EC2 capacity. When EC2 reclaims the capacity, an instance interruption can terminate, stop, or hibernate the instance, depending on the configured and supported behavior.",
    },
    highlights: { "pt-BR": ["interromper uma instância em execução","recuperar capacidade"], en: ["interrupting a running instance","reclaim capacity"] },
  },
  33: {
    en: {
      prompt: "A startup eCommerce company needs to quickly deliver new website features in an iterative manner, minimizing the time to market. Which AWS Cloud feature allows this?",
      options: {
        A: ["High availability","High availability focuses on keeping a workload accessible through failures. The scenario asks how to deliver changes more quickly."],
        B: ["Elasticity","Elasticity adjusts resource capacity as demand changes. The outcome described is faster experimentation and delivery."],
        C: ["Agility","Rapid provisioning shortens the time from experiment to release, allowing teams to iterate faster."],
        D: ["Reliability","Reliability focuses on a workload performing consistently and recovering from failures. Time to market is the focus of agility."],
      },
      note: "On-demand resource availability helps teams provision environments, test ideas, and ship changes faster. This improves business and development agility.",
    },
    highlights: { "pt-BR": ["entregar novos recursos do site","tempo de lançamento"], en: ["deliver new website features","time to market"] },
  },
  34: {
    en: {
      prompt: "Which statement best describes how Elastic Load Balancing (ELB) supports scalable applications?",
      options: {
        A: ["A network service that provides an alternative to using the Internet to connect customers’ on-premise sites to AWS","AWS Direct Connect provides dedicated connectivity to AWS. ELB distributes application traffic across targets."],
        B: ["A highly available and scalable Domain Name System (DNS) service","Amazon Route 53 provides managed DNS. ELB receives and distributes application traffic."],
        C: ["Helps you ensure that you have the correct number of Amazon EC2 instances available to handle the load for your application","EC2 Auto Scaling manages the number of instances in a group. ELB can route traffic among the group instances that are registered as targets."],
        D: ["Automatically distributes incoming application traffic across multiple targets, such as Amazon EC2 instances, containers, and IP addresses","ELB distributes traffic across registered targets. Target types depend on the load balancer configuration."],
      },
      note: "Elastic Load Balancing distributes incoming traffic to registered targets. Health checks typically keep traffic on healthy targets when available. Some configurations can fail open when all targets are unhealthy.",
    },
    highlights: { "pt-BR": ["Elastic Load Balancing (ELB)","aplicações escaláveis"], en: ["Elastic Load Balancing (ELB)","scalable applications"] },
  },
  35: {
    en: {
      prompt: "Which of the following are NOT features of AWS IAM itself? (Select TWO.)",
      options: {
        A: ["Identity federation","IAM supports granting temporary AWS access to identities authenticated by an identity provider."],
        B: ["Shared access to your AWS account","IAM lets multiple principals use resources in an account according to their individual permissions."],
        C: ["Charged for what you use","AWS provides IAM itself at no additional charge."],
        D: ["Logon using local operating system user accounts","Authentication with a local machine account is handled by the host operating system. IAM controls access to AWS resources."],
        E: ["Support for multi-factor authentication (MFA)","IAM supports MFA to add a factor to the sign-in process for eligible AWS identities."],
      },
      note: "IAM manages AWS identities and permissions and is available at no additional charge. Operating-system accounts on a virtual machine are managed in that operating system.",
    },
    highlights: { "pt-BR": ["NÃO são recursos","AWS IAM","Selecione DUAS"], en: ["NOT features","AWS IAM","Select TWO"] },
  },
  36: {
    en: {
      prompt: "Which Amazon EC2 feature lets an administrator supply a bootstrap script as part of launching a new instance?",
      options: {
        A: ["User Data","User data is a launch parameter that can carry instructions for the instance to execute when it first boots."],
        B: ["Run Command","Run Command in AWS Systems Manager executes commands on managed nodes after they become available."],
        C: ["AWS Config","AWS Config records and evaluates the configuration of AWS resources."],
        D: ["Metadata","Instance metadata exposes attributes of an instance, such as its ID and placement. User data is the launch input that carries the administrator’s script."],
      },
      note: "An administrator supplies user data in the launch configuration. A compatible instance image can process it on the first boot to perform initial setup.",
    },
    highlights: { "pt-BR": ["script de configuração inicial","lançar uma nova instância"], en: ["bootstrap script","launching a new instance"] },
  },
  37: {
    en: {
      prompt: "A customer runs an application on a self-managed Amazon EC2 instance. Under the AWS Shared Responsibility Model, which task does AWS perform?",
      options: {
        A: ["Granting access to individuals and services","The customer decides which identities can access its resources and manages the associated permissions."],
        B: ["Updating Amazon EC2 host firmware","AWS maintains the physical servers underlying the EC2 service, including their firmware."],
        C: ["Updating the EC2 guest operating system","On a self-managed EC2 instance the customer patches the guest operating system."],
        D: ["Configuring encryption in transit for the customer application","AWS protects the underlying network infrastructure. The customer configures application-level protections, such as TLS for its own application."],
      },
      note: "AWS protects the physical infrastructure and virtualization layer. The customer manages access, the guest operating system, and application security settings on its EC2 instance.",
    },
    highlights: { "pt-BR": ["instância autogerenciada do Amazon EC2","qual tarefa cabe à AWS"], en: ["self-managed Amazon EC2 instance","which task does AWS perform"] },
  },
  38: {
    en: {
      prompt: "Which AWS service discovers sensitive content such as personally identifiable information (PII) and supported types of credentials in Amazon S3 objects?",
      options: {
        A: ["AWS Shield","Shield provides managed DDoS protection for supported resources."],
        B: ["Amazon GuardDuty","GuardDuty generates threat findings from suspicious AWS activity. Macie classifies sensitive content stored in S3."],
        C: ["Amazon Macie","Macie discovers sensitive data in S3 objects, including PII and credential patterns covered by managed identifiers."],
        D: ["Amazon Inspector","Inspector scans supported workloads and artifacts for vulnerabilities."],
      },
      note: "Amazon Macie uses managed and custom data identifiers to discover sensitive content in S3 objects and reports findings for investigation.",
    },
    highlights: { "pt-BR": ["informações de identificação pessoal (PII)","tipos de credenciais compatíveis","objetos do Amazon S3"], en: ["personally identifiable information (PII)","supported types of credentials","Amazon S3 objects"] },
  },
  39: {
    en: {
      prompt: "A company owns two VPCs with non-overlapping CIDR ranges in separate AWS accounts in the same Region. Which option provides a direct private network path between those VPCs?",
      options: {
        A: ["Create an internal load balancer","An internal load balancer can distribute traffic to application targets once the clients have a route to it. It does not establish a direct path between VPCs."],
        B: ["Configure matching CIDR address ranges","The CIDR ranges of peered VPCs must not overlap."],
        C: ["Create a VPC peering connection","VPC peering supports a direct private connection between VPCs in different AWS accounts."],
        D: ["Create a subnet peering connection","The peering connection is established at the VPC level. Eligible subnet traffic can use that connection when routing and permissions allow it."],
      },
      note: "VPC peering links two compatible VPCs for private routing. Route and security configuration must still permit the intended traffic, and applications retain their own access controls.",
    },
    highlights: { "pt-BR": ["blocos CIDR sem sobreposição","contas AWS distintas","caminho direto e privado"], en: ["non-overlapping CIDR ranges","separate AWS accounts","direct private network path"] },
  },
  40: {
    en: {
      prompt: "Which AWS service provides on-demand access to security and compliance reports published by AWS?",
      options: {
        A: ["AWS IAM","IAM controls permissions to AWS resources and services, including access to Artifact."],
        B: ["AWS Business Associate Addendum (BAA)","The BAA is an agreement available through Artifact Agreements. The reports are provided by the Artifact service."],
        C: ["AWS Artifact","Artifact offers on-demand access to AWS compliance documentation and selected AWS agreements."],
        D: ["AWS Organizations","Organizations provides centralized management of multiple AWS accounts."],
      },
      note: "AWS Artifact provides access to eligible AWS security and compliance reports, such as SOC reports, as well as selected agreements. The customer remains responsible for assessing its own controls and obligations.",
    },
    highlights: { "pt-BR": ["acesso sob demanda","relatórios de segurança e conformidade"], en: ["on-demand access","security and compliance reports"] },
  },
  41: {
    en: {
      prompt: "Which load balancer operates at the transport layer, supports TCP and UDP listeners for compatible workloads, and provides a static IP address in each enabled Availability Zone?",
      options: {
        A: ["Network Load Balancer (NLB)","An NLB supports TCP and UDP listeners and has a static IP address in each enabled Availability Zone."],
        B: ["Application Load Balancer (ALB)","An ALB uses application-layer routing for HTTP and HTTPS requests."],
        C: ["Amazon Route 53","Route 53 uses DNS routing policies to answer queries. The transport-layer load balancer handles connections to targets."],
        D: ["Classic Load Balancer (CLB)","A Classic Load Balancer supports TCP as well as HTTP, HTTPS and SSL listeners. UDP listeners are an NLB capability."],
      },
      note: "A Network Load Balancer handles transport-layer traffic including TCP and UDP. It provides a static IP address per enabled Availability Zone.",
    },
    highlights: { "pt-BR": ["camada de transporte","listeners TCP e UDP","endereço IP estático"], en: ["transport layer","TCP and UDP listeners","static IP address"] },
  },
  42: {
    en: {
      prompt: "Which of the following is a shared control that AWS and the customer each implement in their own environment?",
      options: {
        A: ["Awareness and training","AWS trains its personnel and the customer trains its own users and staff. Both implement the control in their own context."],
        B: ["Physical protection of AWS infrastructure","AWS is responsible for protecting the physical facilities and hardware that provide the cloud service."],
        C: ["Client-side data encryption","The customer implements client-side encryption for its own data."],
        D: ["Patching the guest OS on a self-managed EC2 instance","The EC2 customer patches its guest OS. AWS patches the infrastructure that it manages."],
      },
      note: "AWS and customers each train their personnel for the work they perform. Patch management is also shared across layers, with each party handling the systems it manages.",
    },
    highlights: { "pt-BR": ["controle compartilhado","seu próprio ambiente"], en: ["shared control","their own environment"] },
  },
  43: {
    en: {
      prompt: "An operations team needs to index application logs and run full-text searches on them in near real time. Which AWS managed service is designed for this use case?",
      options: {
        A: ["Amazon EMR","EMR runs large-scale data processing with frameworks such as Apache Spark and Hadoop."],
        B: ["AWS Quick Sight","Quick Sight builds BI visualizations and dashboards from connected data sources."],
        C: ["Amazon OpenSearch Service","OpenSearch Service supports indexing logs and analyzing them with full-text searches in near real time."],
        D: ["Amazon Athena","Athena runs interactive SQL queries on data such as files in Amazon S3. The use case calls for an indexed search engine."],
      },
      note: "Amazon OpenSearch Service provides indexes for full-text search and supports operational log analytics. It is the successor to Amazon Elasticsearch Service.",
    },
    highlights: { "pt-BR": ["indexar logs de aplicações","buscas de texto completo","quase em tempo real"], en: ["index application logs","full-text searches","near real time"] },
  },
  44: {
    en: {
      prompt: "An order fulfillment workflow uses activity workers to perform tasks and a decider to schedule the next task from workflow event history. Which AWS service implements this model?",
      options: {
        A: ["Amazon SQS","SQS queues messages for consumers. A workflow built with queues implements its own decisions and state."],
        B: ["AWS STS","AWS STS issues temporary security credentials for access to AWS resources."],
        C: ["Amazon SWF","Amazon SWF provides activity tasks, decision tasks, and a workflow history. AWS recommends that most customers consider Step Functions when choosing a workflow service."],
        D: ["Amazon SNS","SNS delivers published messages to subscribers."],
      },
      note: "Amazon SWF coordinates activity tasks and maintains the event history used by a decider. This is supplementary material because Amazon SWF is outside the scope of the CLF-C02 exam.",
    },
    highlights: { "pt-BR": ["executores de atividades","componente de decisão","histórico de eventos"], en: ["activity workers","a decider","workflow event history"] },
  },
  45: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which tasks belong to a customer using general-purpose Amazon S3 buckets, an Amazon VPC, and standard Amazon RDS? (Select TWO.)",
      options: {
        A: ["Maintaining the physical compute fleet that runs AWS services","AWS operates and maintains the physical infrastructure underlying its services."],
        B: ["Choosing server-side encryption settings for an Amazon S3 bucket","AWS applies a default encryption baseline for new S3 objects. The customer chooses settings such as a specific AWS KMS key if its requirements call for it."],
        C: ["Configuring the customer’s network and firewall rules","The customer configures security groups and network ACLs that control its VPC traffic."],
        D: ["Physically securing AWS data center facilities","AWS secures the physical facilities used to provide its cloud services."],
        E: ["Applying operating system patches to a standard Amazon RDS DB instance","AWS applies operating system patches in standard Amazon RDS. The customer can configure the maintenance window."],
      },
      note: "AWS operates the physical infrastructure and maintains the operating system for standard RDS. The customer manages its VPC rules and decides whether its S3 buckets need encryption settings beyond the default.",
    },
    highlights: { "pt-BR": ["quais tarefas cabem a um cliente","buckets de uso geral do Amazon S3","Amazon RDS padrão","Selecione DUAS"], en: ["which tasks belong to a customer","general-purpose Amazon S3 buckets","standard Amazon RDS","Select TWO"] },
  },
  46: {
    en: {
      prompt: "Which of the following are pillars from the six pillars of the AWS Well-Architected Framework? (Select TWO.)",
      options: {
        A: ["Resilience","Resilience is addressed by the Reliability pillar."],
        B: ["Confidentiality","Protecting information, including confidentiality, is part of the Security pillar."],
        C: ["Operational excellence","Operational Excellence is the pillar concerned with operating workloads effectively and improving processes over time."],
        D: ["Sustainability","Sustainability is the pillar concerned with reducing the environmental impact of cloud workloads."],
        E: ["Economics","The pillar concerned with managing and optimizing spending is Cost Optimization."],
      },
      note: "The six pillars are Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.",
    },
    highlights: { "pt-BR": ["pilares","AWS Well-Architected Framework","Selecione DUAS"], en: ["six pillars","AWS Well-Architected Framework","Select TWO"] },
  },
  47: {
    en: {
      prompt: "Which AWS service can serve a static website?",
      options: {
        A: ["AWS X-Ray","X-Ray collects and analyzes application traces to help diagnose performance and errors."],
        B: ["Amazon Route 53","Route 53 can resolve a domain name to a website endpoint. The website files are served by the hosting service."],
        C: ["Amazon S3","S3 website hosting can serve a static site whose files are stored in a general-purpose bucket."],
        D: ["AWS Quick Sight","Quick Sight publishes business intelligence dashboards and visualizations."],
      },
      note: "A general-purpose S3 bucket can host prebuilt website assets such as HTML, CSS, and images. The S3 website endpoint supports HTTP. CloudFront can provide HTTPS for a site that uses S3 as its origin.",
    },
    highlights: { "pt-BR": ["site estático"], en: ["static website"] },
  },
  48: {
    en: {
      prompt: "A company wants to run a function each time an object is uploaded to Amazon S3 without provisioning compute instances. Which service runs the function?",
      options: {
        A: ["Amazon S3","S3 stores the uploaded object and emits the event. In this setup Lambda provides the compute that runs the function."],
        B: ["AWS Lambda","Lambda runs functions invoked by events such as object creation notifications from Amazon S3."],
        C: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys applications into managed environments. Lambda supplies the function execution model required here."],
        D: ["Amazon EC2","EC2 provides virtual server instances for running applications and services. This scenario calls for running code on demand as a function, with compute instances managed by the service."],
      },
      note: "Amazon S3 can send an object-created event that invokes an AWS Lambda function. Lambda runs the function and manages its underlying compute infrastructure.",
    },
    highlights: { "pt-BR": ["a cada envio de um objeto","sem provisionar instâncias de computação","executa essa função"], en: ["each time an object is uploaded","without provisioning compute instances","runs the function"] },
  },
  49: {
    en: {
      prompt: "Which AWS service provides the Workflow Studio visual editor to coordinate distributed application tasks as a series of steps?",
      options: {
        A: ["Amazon SWF","SWF coordinates tasks with activity workers and deciders. Workflow Studio belongs to Step Functions."],
        B: ["Amazon SES","SES provides email sending and receiving capabilities."],
        C: ["Amazon SNS","SNS distributes messages to topic subscribers using a publish/subscribe model."],
        D: ["AWS Step Functions","Step Functions provides Workflow Studio to create and edit visual workflows across services."],
      },
      note: "AWS Step Functions coordinates services as workflow states. Workflow Studio is the visual editor for designing those workflows.",
    },
    highlights: { "pt-BR": ["editor visual Workflow Studio","tarefas de uma aplicação distribuída","sequência de etapas"], en: ["Workflow Studio visual editor","distributed application tasks","series of steps"] },
  },
  50: {
    en: {
      prompt: "Which AWS compute option runs containers with Amazon ECS or Amazon EKS without requiring the customer to provision or manage the underlying servers?",
      options: {
        A: ["AWS Fargate","Fargate runs supported ECS and EKS workloads without requiring the customer to manage the compute servers."],
        B: ["Amazon Redshift","Redshift is a data warehouse for running analytical queries."],
        C: ["Amazon ECR","ECR stores and distributes container images. Fargate provides the runtime compute capacity."],
        D: ["Amazon Machine Image (AMI)","An AMI contains the image and related information used to launch an EC2 instance."],
      },
      note: "AWS Fargate supplies serverless compute capacity for compatible ECS tasks and EKS pods. The customer defines the container workload and its resource needs.",
    },
    highlights: { "pt-BR": ["executa contêineres","Amazon ECS ou o Amazon EKS","sem exigir que o cliente provisione ou gerencie"], en: ["runs containers","Amazon ECS or Amazon EKS","without requiring the customer to provision or manage"] },
  },
  51: {
    en: {
      prompt: "Which of the following are examples of horizontal scaling? (Select TWO.)",
      options: {
        A: ["Use Amazon EC2 Auto Scaling to add instances when a metric reaches the target","A scaling policy can increase the number of EC2 instances based on observed demand."],
        B: ["Restart an existing instance after changing its size","Changing the resources of an existing instance is a vertical scaling action."],
        C: ["Increase capacity only up to the largest available instance size","The maximum instance size limits how far a single machine can scale vertically."],
        D: ["Add more CPU and memory to existing instances as demand increases","Increasing CPU and memory changes the capacity of each instance, which is vertical scaling."],
        E: ["Manually add another instance to the fleet as demand increases","Adding another instance increases fleet capacity horizontally, even when an operator makes the change."],
      },
      note: "Horizontal scaling changes the number of instances serving a workload. Vertical scaling changes the capacity of an individual instance, such as increasing its CPU or memory.",
    },
    highlights: { "pt-BR": ["escalabilidade horizontal","Selecione DUAS"], en: ["horizontal scaling","Select TWO"] },
  },
  52: {
    en: {
      prompt: "Which native Amazon EBS operation creates a point-in-time backup of an entire volume that you can use to restore another EBS volume?",
      options: {
        A: ["Use S3 lifecycle actions to back up the volume.","S3 Lifecycle applies transitions and expiration to objects. Volume snapshots are EBS operations."],
        B: ["Write a custom script to copy files into a bucket.","A file copy can protect selected files. An EBS snapshot captures the state of a volume at the block level."],
        C: ["Create a snapshot of the volume.","The snapshot records the state of the volume blocks and can restore that content into a new volume."],
        D: ["Use Amazon Kinesis to process the data and store the results in S3.","Kinesis Data Streams handles record streams sent by producers. Volume backups are created through EBS."],
      },
      note: "AWS keeps the snapshot in managed storage backed by Amazon S3. The snapshot is managed through EBS and can be used to create volumes. The first captures the written blocks and later snapshots are incremental.",
    },
    highlights: { "pt-BR": ["operação nativa do Amazon EBS","backup pontual"], en: ["native Amazon EBS operation","point-in-time backup"] },
  },
  53: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which tasks are the responsibility of the AWS customer? (Select TWO.)",
      options: {
        A: ["Selecting and verifying at-rest encryption controls for application data","The business assesses protection requirements and verifies that service encryption options are suitable for its data."],
        B: ["Training the customer's users to use AWS services securely","Awareness is shared by AWS and the customer in their respective environments. Each party trains its own employees."],
        C: ["Disposing of AWS-owned physical server hardware securely","Disposal of AWS-operated hardware follows the provider's physical controls."],
        D: ["Maintaining the servers behind the Amazon Time Sync Service","AWS operates the time synchronization service. The customer can manage time settings on systems they control."],
        E: ["Restricting physical access to AWS data centers","AWS controls physical access to its facilities."],
      },
      note: "Customers decide how to protect their application data and train their staff. AWS operates the physical infrastructure and trains its own workforce.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","cabem ao cliente"], en: ["Shared Responsibility Model","responsibility of the AWS customer"] },
  },
  54: {
    en: {
      prompt: "An organization needs a managed business intelligence service to create and publish interactive dashboards to authorized viewers. Which AWS service meets this requirement?",
      options: {
        A: ["Amazon Redshift","Redshift is a data warehouse that can provide data to visualization and BI tools."],
        B: ["AWS Glue","Glue catalogs and integrates data for analysis. Its prepared data can be used by visualization tools."],
        C: ["AWS Quick Sight","The service lets users build analyses, publish them as dashboards, and grant viewers access."],
        D: ["Amazon EMR","EMR runs distributed processing with supported frameworks such as Apache Spark."],
      },
      note: "AWS Quick Sight, formerly Amazon QuickSight, is the business intelligence capability of AWS Quick. It provides tools for creating analyses and sharing interactive dashboards with authorized viewers.",
    },
    highlights: { "pt-BR": ["serviço gerenciado de inteligência de negócios","painéis interativos"], en: ["managed business intelligence service","interactive dashboards"] },
  },
  55: {
    en: {
      prompt: "A team manages a provisioned Amazon RDS for MySQL instance. Which two changes can it make to increase the compute or storage capacity of the existing instance? (Select TWO.)",
      options: {
        A: ["Use an EC2 Auto Scaling policy to automatically resize the RDS instance class.","EC2 Auto Scaling policies adjust the capacity of EC2 instance groups. The class of a provisioned MySQL instance is set through RDS."],
        B: ["Modify the database to use a larger supported instance class.","A larger supported instance class can provide more CPU and memory to the instance."],
        C: ["Use EC2 Auto Scaling to add more RDS instances to the group.","Read scaling can use RDS read replicas. The question concerns capacity of the existing instance."],
        D: ["Increase allocated storage within supported limits.","RDS can increase storage for supported instances as data grows."],
        E: ["Deploy an Elastic Load Balancing load balancer to enlarge the database storage.","A load balancer distributes network traffic. Storage settings are configured on the RDS instance."],
      },
      note: "Changing the class of a provisioned MySQL instance can increase CPU and memory. Storage can grow in a supported configuration, including through storage autoscaling when enabled. Some modifications can affect availability.",
    },
    highlights: { "pt-BR": ["instância provisionada do Amazon RDS for MySQL","capacidade de computação ou de armazenamento"], en: ["provisioned Amazon RDS for MySQL instance","capacity of the existing instance"] },
  },
  56: {
    en: {
      prompt: "A company has on-premises connectivity to AWS. It wants each Region to have a central routing hub for its VPCs, with those hubs connected privately across Regions. Which option meets these requirements?",
      options: {
        A: ["Use an AWS Transit Gateway in each Region and peer the gateways.","Each gateway aggregates regional connections. The peering attachment carries traffic between hubs according to configured routes."],
        B: ["Use AWS Client VPN.","Client VPN connects remote users or devices to a network through a VPN client."],
        C: ["Use AWS Site-to-Site VPN alone.","Tunnels can connect the on-premises network to AWS and terminate at a Transit Gateway, which aggregates VPC connections."],
        D: ["Use AWS Direct Connect alone.","Direct Connect supplies the dedicated link. A Direct Connect gateway can connect the link to resources in multiple Regions, while Transit Gateway provides the architecture of peered VPC routing hubs."],
      },
      note: "A Transit Gateway aggregates connections to VPCs and external networks. Transit Gateway peering connects regional hubs across the AWS network.",
    },
    highlights: { "pt-BR": ["concentrador de roteamento","conexão privada entre esses concentradores"], en: ["central routing hub","connected privately across Regions"] },
  },
  57: {
    en: {
      prompt: "Which statement reverses the usual direction of the trade-off between capital and variable expenses when adopting cloud computing?",
      options: {
        A: ["With cloud computing you get to benefit from massive economies of scale.","Aggregated usage across many customers can reduce unit costs. This is a cloud benefit."],
        B: ["Cloud computing is the on-demand delivery of compute power.","On-demand delivery is a cloud characteristic, as is usage-based pricing."],
        C: ["With cloud computing you can increase your speed and agility.","Provisioning on demand reduces the wait to experiment and deploy."],
        D: ["Cloud computing allows you to swap variable expense for capital expense.","The AWS cloud benefit is to replace upfront infrastructure investment with usage-based spending."],
      },
      note: "Pay-as-you-go pricing lets customers replace some investment in their own infrastructure with expenses that vary with consumption. Some AWS purchasing options offer commitments and upfront payments.",
    },
    highlights: { "pt-BR": ["despesas de capital e despesas variáveis","adotar a computação em nuvem"], en: ["capital and variable expenses","adopting cloud computing"] },
  },
  58: {
    en: {
      prompt: "Which AWS service is a purpose-built data warehouse for running analytical SQL queries over large datasets?",
      options: {
        A: ["Amazon DynamoDB","DynamoDB is a key-value and document NoSQL database. Its SQL-compatible query language targets DynamoDB table data."],
        B: ["Amazon Redshift","Redshift was designed for large-scale analytics and provides SQL for querying warehouse data."],
        C: ["Amazon S3","S3 provides object storage. Analytics services can query data stored in S3."],
        D: ["Amazon RDS","RDS hosts general-purpose relational engines for applications, including transactional workloads."],
      },
      note: "Amazon Redshift is a managed data warehouse. It runs analytical SQL queries and can supply data to business intelligence tools.",
    },
    highlights: { "pt-BR": ["data warehouse projetado","consultas analíticas em SQL"], en: ["purpose-built data warehouse","analytical SQL queries"] },
  },
  59: {
    en: {
      prompt: "Which VPC feature is a stateful virtual firewall associated with an Amazon EC2 network interface that controls incoming and outgoing traffic?",
      options: {
        A: ["Network access control lists (network ACLs)","Network ACLs control traffic at the subnet boundary and are stateless."],
        B: ["Security groups","Security groups filter traffic to and from associated resources using stateful rules."],
        C: ["Virtual private gateways (VGWs)","A virtual private gateway can terminate a Site-to-Site VPN on the VPC side."],
        D: ["Route table","The route table determines the next destination for forwarded traffic."],
      },
      note: "Security groups allow traffic according to their rules. Responses to allowed flows are handled by stateful tracking. A group can be associated with multiple network interfaces in the VPC.",
    },
    highlights: { "pt-BR": ["firewall virtual com estado","interface de rede do Amazon EC2"], en: ["stateful virtual firewall","Amazon EC2 network interface"] },
  },
  60: {
    en: {
      prompt: "Which AWS storage service backs the standard regional Amazon EBS snapshots that customers manage through EBS?",
      options: {
        A: ["AWS-managed storage in Amazon S3","EBS uses Amazon S3 to store the data for standard regional snapshots. The snapshot is available as an EBS resource."],
        B: ["On an Amazon EC2 instance store","Instance store is temporary storage tied to the EC2 host. The question concerns persistent storage managed by the snapshot service."],
        C: ["Only on the original EBS volume","A snapshot can be retained and used to create a volume after the deletion of the source volume."],
        D: ["On an Amazon EFS file system","EFS provides a shared NFS file system. Standard regional EBS snapshots use S3-backed storage."],
      },
      note: "Standard regional EBS snapshots are kept in AWS-operated Amazon S3-backed storage. Customers manage snapshots and create new volumes through EBS features.",
    },
    highlights: { "pt-BR": ["snapshots regionais padrão","Amazon EBS"], en: ["standard regional","Amazon EBS snapshots"] },
  },
  61: {
    en: {
      prompt: "A company wants Amazon EC2 instances to remain available if a data center fails. It must keep its deployment in one VPC and one AWS Region. How should it place the instances?",
      options: {
        A: ["Across Regions","It is an option for geographic isolation in other scenarios. The company wants to retain the workload in one Region."],
        B: ["Across VPCs","VPCs provide network isolation. The deployment can use one VPC with several zones."],
        C: ["Across multiple subnets within the same Availability Zone","Subnets can share an Availability Zone and be exposed to the same zonal failure."],
        D: ["Across Availability Zones","Instances in physically separate zones help retain capacity if one zone is affected."],
      },
      note: "A regional VPC can have subnets in several Availability Zones. Distributing instances among physically separate zones helps retain capacity when a failure affects one location.",
    },
    highlights: { "pt-BR": ["se um data center falhar","uma única VPC e Região"], en: ["if a data center fails","one VPC and one AWS Region"] },
  },
  62: {
    en: {
      prompt: "Which two AWS cost advantages help a team attribute its spending and reduce charges for idle compute? (Select TWO.)",
      options: {
        A: ["Separate itemized electricity charges for each EC2 host","Service pricing incorporates operation of the infrastructure. Billing details are organized around usage and billable resources."],
        B: ["Mandatory upfront purchase for each On-Demand resource","On-Demand pricing allows usage as needed. Upfront commitments belong to other purchase options."],
        C: ["Fine-grained billing and usage breakdowns","Cost tools can break down spending by dimensions such as time period, service, account, and enabled cost allocation tags."],
        D: ["Stop paying for the compute usage of an eligible On-Demand EC2 instance while it is stopped","The stopped state suspends instance compute charges. Volumes and other resources can continue to incur charges."],
        E: ["Automatic enterprise licensing discounts on every AWS service","Prices depend on the service and purchase offering. Discounts and licensing terms depend on applicable conditions."],
      },
      note: "Cost and usage reports allow teams to track spending by dimensions such as service and period. Stopping an eligible On-Demand EC2 instance suspends its compute usage charges while it is stopped. Associated resources such as EBS volumes can still incur charges.",
    },
    highlights: { "pt-BR": ["atribuir seus gastos","reduzir a cobrança de computação ociosa"], en: ["attribute its spending","reduce charges for idle compute"] },
  },
  63: {
    en: {
      prompt: "A company has a standalone AWS account. Which proposed action is not an AWS-recommended way to protect the account's root user?",
      options: {
        A: ["Enable multi-factor authentication for root sign-in.","MFA adds an authentication factor to sign-in."],
        B: ["Avoid creating root user access keys and remove existing root keys.","AWS recommends removing root access keys to reduce the exposure to highly privileged programmatic access."],
        C: ["Attach an IAM identity policy to the root user to remove its inherent administrative permissions.","In a standalone account, root has inherent access and is not an IAM user that can receive that policy."],
        D: ["Keep root sign-in credentials secure and avoid sharing them.","AWS recommends limiting access to the credentials and reserving root for tasks requiring that identity."],
      },
      note: "For a standalone account, protect the root user with MFA and secure the credentials. Avoid creating root access keys. The root user's inherent permissions cannot be removed by attaching an IAM policy.",
    },
    highlights: { "pt-BR": ["conta AWS independente","usuário raiz"], en: ["standalone AWS account","root user"] },
  },
  64: {
    en: {
      prompt: "Which current commercial AWS Support plans include 24/7 access to customer service for account and billing questions?",
      options: {
        A: ["AWS Business Support+ only","Business Support+ includes this assistance as a benefit, which is also available on the other plans."],
        B: ["AWS Enterprise Support and AWS Unified Operations only","These plans provide account and billing assistance and offer additional technical support benefits."],
        C: ["AWS Basic Support only","Account and billing assistance is included in Basic Support. Paid plans offer it as well."],
        D: ["All current commercial AWS Support plans","Account and billing assistance is available to all AWS customers, including those with Basic Support."],
      },
      note: "Account and billing assistance is available on every plan, including Basic Support. Paid plans offer different levels and channels of technical support.",
    },
    highlights: { "pt-BR": ["24 horas por dia","conta e faturamento"], en: ["24/7 access to customer service","account and billing questions"] },
  },
  65: {
    en: {
      prompt: "Which AWS feature creates a named group of supported AWS resources selected by one or more tags?",
      options: {
        A: ["AWS Cost Categories","Cost Categories group billing line items according to rules, which can use allocation tags."],
        B: ["AWS Organizations organizational units","Organizational units group AWS accounts for management and policies."],
        C: ["AWS Resource Groups","Tag-based resource groups collect supported resources matching the group's query."],
        D: ["AWS Organizations tag policies","Tag policies help standardize tags on resources. The operational group is defined in Resource Groups."],
      },
      note: "AWS Resource Groups lets customers build queries that select supported resources by type and tag. Matching resources form a group for discovery and supported operations.",
    },
    highlights: { "pt-BR": ["grupo nomeado","uma ou mais tags"], en: ["named group","one or more tags"] },
  },
};
