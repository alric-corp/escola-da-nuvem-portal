// Conteúdo bilíngue vinculado aos IDs das questões e alternativas já publicadas.
export const locales = {
  1: {
    en: {
      prompt: "Which AWS service can detect when website servers are unavailable and direct users to alternate servers using DNS failover?",
      note: "The prompt specifies DNS failover. CloudFront also supports origin failover, contrary to the original material's absolute statement.",
      options: {
        A: ["Amazon GuardDuty", "GuardDuty monitors suspicious activity and unauthorized access in accounts and workloads. It does not route DNS to alternate servers."],
        B: ["AWS Trusted Advisor", "Trusted Advisor analyzes an environment and recommends improvements related to costs, performance, security, fault tolerance, and quotas. It does not perform DNS failover."],
        C: ["Amazon CloudFront", "CloudFront is a content delivery network (CDN) that caches content at edge locations. It also supports origin failover, but the DNS routing requested here is a Route 53 capability."],
        D: ["Amazon Route 53", "Route 53 resolves domain names and can combine health checks with failover routing policies. When the primary resource is unavailable, DNS responses can point to healthy secondary resources."],
      },
    },
    highlights: {
      "pt-BR": ["detectar a indisponibilidade dos servidores", "servidores alternativos", "failover de DNS"],
      en: ["detect when website servers are unavailable", "alternate servers", "DNS failover"],
    },
  },
  2: {
    en: {
      prompt: "A user needs a one-time backup of an Amazon EBS volume attached to an EC2 instance. What is the most operationally efficient approach?",
      options: {
        A: ["Create a snapshot of the EBS volume.", "A snapshot is EBS's native point-in-time backup, triggered through an API call or the console. Snapshots are incremental and stored by AWS in S3. You can create one while the volume is attached. For application consistency, you may need to pause writes."],
        B: ["Create a custom script to copy files from the volume to Amazon S3.", "A script needs development, testing, and maintenance. Using a native EBS snapshot takes less operational effort."],
        C: ["Copy the volume to an external server connected through AWS Direct Connect.", "Direct Connect provides on-premises connectivity. Using it to copy data requires additional infrastructure and a transfer process, increasing the effort."],
        D: ["Attach another EBS volume to the instance and copy the contents.", "Attaching, mounting, and copying data to another volume takes several steps and manual management. The snapshot is the simpler native option."],
      },
    },
    highlights: {
      "pt-BR": ["um único backup", "volume do Amazon EBS anexado", "mais eficiente em termos operacionais"],
      en: ["one-time backup", "Amazon EBS volume attached", "most operationally efficient"],
    },
  },
  3: {
    en: {
      prompt: "After choosing an Amazon EC2 Dedicated Host Reservation, which payment option offers the largest discount for the same host and reservation term?",
      options: {
        A: ["Partial Upfront", "Partial Upfront reduces the initial payment compared with All Upfront, but it does not offer the largest discount among these options."],
        B: ["All Upfront", "All Upfront requires paying for the entire reservation at the beginning and offers the largest discount for the same configuration and term."],
        C: ["No Upfront", "No Upfront avoids an initial payment, but its discount is smaller than with All Upfront."],
        D: ["On-Demand hourly payment", "On-Demand payment offers flexibility but does not provide the commitment discount of a Dedicated Host Reservation."],
      },
    },
    highlights: {
      "pt-BR": ["reserva de Host dedicado", "maior desconto", "mesmo host e prazo de reserva"],
      en: ["Dedicated Host Reservation", "largest discount", "same host and reservation term"],
    },
  },
  4: {
    en: {
      prompt: "Which tool can help a user determine whether to request an increase to a VPC service quota?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor checks the environment and can alert users about service quota utilization, including for VPC resources, to help identify when an increase is needed."],
        B: ["AWS Service Catalog", "Service Catalog lets administrators create, manage, and distribute portfolios of approved products to users."],
        C: ["AWS Cost and Usage Report", "The Cost and Usage Report details account usage and charges. It is not the quota-checking tool requested here."],
        D: ["AWS Health Dashboard", "AWS Health reports service health events and conditions that may affect accounts and resources. It does not provide the quota utilization check described here."],
      },
    },
    highlights: {
      "pt-BR": ["identificar se precisa solicitar um aumento", "cota de serviço da VPC"],
      en: ["determine whether to request an increase", "VPC service quota"],
    },
  },
  5: {
    en: {
      prompt: "A company needs to send, store, and receive messages between application components through a queue. Messages must be processed in first-in, first-out (FIFO) order. Which service should it use?",
      note: "The original material said SNS and Kinesis do not provide ordering. This explanation distinguishes SQS queues, SNS FIFO topics, and shard-level ordering in Kinesis.",
      options: {
        A: ["Amazon Kinesis Data Streams", "Kinesis Data Streams handles real-time data streams and preserves ordering under specific conditions within each shard. It is not the message queue service requested here."],
        B: ["Amazon Simple Queue Service (Amazon SQS)", "SQS is a fully managed queue service for decoupling and scaling components. FIFO queues preserve message order within each group and offer deduplication features."],
        C: ["AWS Step Functions", "Step Functions coordinates workflow steps and states. It can integrate with messaging services but does not provide the FIFO queue requested here."],
        D: ["Amazon Simple Notification Service (Amazon SNS)", "SNS distributes messages using publish and subscribe, including FIFO topics. SQS is the appropriate option for storing messages in a queue and letting consumers receive them."],
      },
    },
    highlights: {
      "pt-BR": ["enviar, armazenar e receber mensagens", "por meio de uma fila", "ordem de entrada, FIFO"],
      en: ["send, store, and receive messages", "queue", "first-in, first-out (FIFO) order"],
    },
  },
  6: {
    en: {
      prompt: "Under the shared responsibility model, which tasks are AWS's responsibility?",
      options: {
        A: ["Maintain physical security at AWS facilities.", "AWS is responsible for maintaining the physical security of the facilities that operate its services."],
        B: ["Define network firewalls in the customer's VPC.", "Customers define and configure VPC security controls such as security groups and ACLs. This is security in the cloud."],
        C: ["Apply patches and updates to the hypervisor.", "AWS maintains and updates the hypervisor of the underlying infrastructure. This is part of security of the cloud."],
        D: ["Define encryption for customer data.", "Customers manage their data and choose protection controls, including applicable encryption configuration."],
        E: ["Patch EC2 guest operating systems.", "Customers manage and patch the guest operating systems of their EC2 instances."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade da AWS"],
      en: ["AWS's responsibility"],
    },
  },
  7: {
    en: {
      prompt: "Which benefit does Amazon Rekognition offer?",
      options: {
        A: ["Bid on object detection jobs.", "Rekognition uses machine learning models to analyze images and video, but it does not provide a bidding mechanism for jobs."],
        B: ["Add watermarks to images.", "Rekognition identifies visual content. It does not add watermarks to images."],
        C: ["Detect objects that appear in images.", "Rekognition uses pretrained machine learning models to detect objects and other elements in images and video."],
        D: ["Automatically resize millions of images.", "Resizing is an image processing operation, rather than the visual analysis capability Rekognition offers."],
      },
    },
    highlights: {
      "pt-BR": ["benefício"],
      en: ["benefit"],
    },
  },
  8: {
    en: {
      prompt: "Which feature helps protect objects in S3 buckets from accidental overwrites or deletions by letting you recover previous versions?",
      options: {
        A: ["Server-side encryption", "Server-side encryption protects stored data. On its own, it does not preserve previous versions after an overwrite or deletion."],
        B: ["Bucket versioning", "Versioning retains multiple versions of objects. Overwrites create new versions. A simple delete typically adds a delete marker, allowing previous versions to be recovered. Explicitly deleting a version remains possible with the required permissions."],
        C: ["Lifecycle policies", "Lifecycle policies automate storage class transitions and object expiration. They do not replace versioning for recovering from accidental changes."],
        D: ["S3 Access Points", "Access points simplify managing access to data. They do not retain previous object versions."],
      },
    },
    highlights: {
      "pt-BR": ["sobrescritas ou exclusões acidentais", "recuperar versões anteriores"],
      en: ["accidental overwrites or deletions", "recover previous versions"],
    },
  },
  9: {
    en: {
      prompt: "Which service should be used to monitor CPU and network utilization on EC2 instances?",
      note: "The agent requirement was corrected. Basic EC2 CPU and network metrics are native.",
      options: {
        A: ["Amazon Inspector", "Inspector identifies software vulnerabilities and unintended network exposure. It does not measure instance CPU utilization or network traffic."],
        B: ["Amazon CloudWatch", "CloudWatch collects operational metrics. EC2 publishes native metrics such as CPUUtilization, NetworkIn, and NetworkOut without requiring the CloudWatch agent. The agent is used for additional metrics, such as memory and operating system data."],
        C: ["AWS CloudTrail", "CloudTrail records API calls and activity by identities in the account. It does not provide the CPU and network utilization metrics requested here."],
        D: ["AWS Config", "Config records resource configurations and changes and can evaluate compliance with rules. It is not the service that provides CPU and network metrics."],
      },
    },
    highlights: {
      "pt-BR": ["monitorar a utilização de CPU e de rede", "instâncias EC2"],
      en: ["monitor CPU and network utilization", "EC2 instances"],
    },
  },
  10: {
    en: {
      prompt: "A stateless application must handle traffic all day and can tolerate interruptions in the resources used to absorb spikes. Traffic rises sharply during business hours. Which combination is the most cost-effective among these options?",
      options: {
        A: ["Reserved Instances for baseline traffic and spikes.", "A one- or three-year commitment can suit the steady baseline, but committing capacity for spikes limited to business hours can waste the contracted discount."],
        B: ["On-Demand Instances for the baseline and On-Demand with Auto Scaling for spikes.", "On-Demand offers flexibility but misses commitment discounts for the baseline and Spot discounts for interruption-tolerant spikes."],
        C: ["Reserved Instances for the baseline and Spot Instances for spikes, using EC2 Fleet.", "Reserved Instance discounts suit steady baseline usage. Spot provides discounted capacity for interruption-tolerant spikes. EC2 Fleet lets you set capacity targets and combine purchase options and instance types."],
        D: ["On-Demand Instances for the baseline and Spot Instances for spikes, using EC2 Fleet.", "Spot suits flexible spikes, but the steady baseline could use a commitment discount instead of relying only on On-Demand pricing."],
      },
    },
    highlights: {
      "pt-BR": ["stateless", "o dia inteiro", "aceita interrupções nos recursos usados para absorver picos", "horário comercial", "mais econômica"],
      en: ["stateless", "all day", "can tolerate interruptions in the resources used to absorb spikes", "business hours", "most cost-effective"],
    },
  },
  11: {
    en: {
      prompt: "A company is moving offices and needs an encrypted connection to AWS. Which service meets this requirement?",
      options: {
        A: ["AWS VPN", "AWS Site-to-Site VPN establishes encrypted tunnels between the AWS network and on-premises or branch networks, meeting the secure connectivity requirement."],
        B: ["AWS Direct Connect", "Direct Connect offers dedicated connectivity but does not encrypt traffic by default. Protection can be added using mechanisms such as VPN or MACsec, depending on the configuration."],
        C: ["Amazon Connect", "Amazon Connect offers a cloud contact center. It is not an encrypted connection service between networks."],
        D: ["Amazon Route 53", "Route 53 provides domain registration, DNS routing, and health checks, rather than the requested network tunnel."],
      },
    },
    highlights: {
      "pt-BR": ["conexão criptografada com a AWS"],
      en: ["encrypted connection to AWS"],
    },
  },
  12: {
    en: {
      prompt: "What is one benefit of using an AWS managed service?",
      options: {
        A: ["Eliminate the need for a backup strategy.", "Some managed services perform backups, but customers remain responsible for defining a data protection and recovery strategy."],
        B: ["Eliminate the need to comply with compliance standards.", "Compliance remains a shared responsibility. Using managed services does not remove the organization's applicable requirements."],
        C: ["Reduce the IT team's operational work.", "Managed services transfer some administration and maintenance tasks to AWS. This reduces operational effort so the team can focus on applications and business needs."],
        D: ["Increase fixed costs to simplify financial forecasting.", "One cloud benefit is replacing fixed infrastructure investments with variable usage-based expenses, rather than increasing fixed costs."],
      },
    },
    highlights: {
      "pt-BR": ["benefício", "serviço gerenciado"],
      en: ["benefit", "managed service"],
    },
  },
  13: {
    en: {
      prompt: "Which design principle relates to rightsizing AWS infrastructure?",
      options: {
        A: ["Scale horizontally to increase availability.", "Horizontal scaling can support reliability and availability, but it is not the rightsizing concept requested here."],
        B: ["Optimize costs.", "Rightsizing uses workload metrics to choose appropriate resource types and sizes. Avoiding oversized resources is a Well-Architected cost optimization practice."],
        C: ["Make frequent, small, reversible changes.", "Small, reversible changes are an operational excellence principle. They do not directly describe sizing resources appropriately."],
        D: ["Perform operations as code.", "Operations as code is an operational excellence principle focused on automation and repeatability."],
      },
    },
    highlights: {
      "pt-BR": ["princípio de projeto", "dimensionamento adequado, ou rightsizing"],
      en: ["design principle", "rightsizing"],
    },
  },
  14: {
    en: {
      prompt: "Which benefit lets you deploy infrastructure in multiple geographic Regions connected by a low-latency, high-capacity, redundant network?",
      options: {
        A: ["Security", "Security protects resources and data. It is not the benefit of distributing infrastructure geographically."],
        B: ["Global reach", "AWS global infrastructure offers Regions in different geographic areas linked by a high-capacity, redundant network. This reach lets you bring applications closer to users."],
        C: ["Elasticity", "Elasticity lets you add or release capacity in response to demand. It does not describe geographic distribution."],
        D: ["Economies of scale", "Economies of scale result from the aggregate usage of many customers and can lower prices. They do not describe the geographic presence of AWS."],
      },
    },
    highlights: {
      "pt-BR": ["múltiplas Regiões geográficas", "baixa latência, alta capacidade e redundância"],
      en: ["multiple geographic Regions", "low-latency, high-capacity, redundant network"],
    },
  },
  15: {
    en: {
      prompt: "A company wants to use the AWS CAF Governance perspective to define and track the business outcomes of its cloud transformation. Which capability meets this objective?",
      options: {
        A: ["Benefits management", "Benefits management helps define, track, and realize the outcomes of cloud investments by identifying, measuring, and communicating the value the transformation creates."],
        B: ["Application portfolio management", "Portfolio management helps plan and manage applications, including decisions about migration strategies."],
        C: ["Cloud financial management", "Cloud financial management tracks costs, investments, and financial indicators. Benefits management focuses on tracking business outcomes more broadly."],
        D: ["Risk management", "Risk management identifies, assesses, and mitigates cloud adoption risks. It is not the capability specifically focused on tracking benefits."],
      },
    },
    highlights: {
      "pt-BR": ["perspectiva de governança", "definir e acompanhar os resultados de negócio"],
      en: ["Governance perspective", "define and track the business outcomes"],
    },
  },
  16: {
    en: {
      prompt: "Which benefit of migrating to AWS helps reduce the time it takes to bring new products or features to market?",
      options: {
        A: ["Decrease deployment speed.", "Cloud resources can be provisioned in minutes, increasing deployment speed rather than reducing it."],
        B: ["Increase business agility.", "Quick availability of IT resources makes it possible to experiment with and deploy features or applications faster, increasing business agility and reducing time to market."],
        C: ["Increase application security.", "Security is essential but is not the benefit that directly describes faster application releases."],
        D: ["Expand backup capacity.", "Backup capabilities help protect and recover data but do not describe the time needed to release new features."],
      },
    },
    highlights: {
      "pt-BR": ["reduzir o tempo necessário", "novos produtos ou funcionalidades no mercado"],
      en: ["reduce the time it takes", "bring new products or features to market"],
    },
  },
  17: {
    en: {
      prompt: "A company needs to keep two EC2 instances in separate facilities with low latency between them. Which option best meets this objective?",
      note: "The placement group explanation was corrected. The single-zone restriction applies to cluster placement groups, rather than every strategy.",
      options: {
        A: ["Run one instance on premises and one in an AWS Region, connected by VPN.", "Running EC2 resources on premises requires a solution such as Outposts. A connection from on premises to a Region does not provide the same low-latency objective as using zones within a Region."],
        B: ["Put both instances in a placement group to get dedicated bandwidth.", "A placement group is not a way to obtain dedicated bandwidth. Cluster groups place instances in one zone. Other strategies can span more than one zone, but this option does not specify the required isolation."],
        C: ["Put the instances in different Regions connected by VPC peering.", "Different Regions provide geographic separation, but the distance generally increases latency compared with zones in the same Region."],
        D: ["Put the instances in different Availability Zones in the same Region.", "Availability Zones are isolated facilities within a Region connected by low-latency networks. Distributing the instances across zones meets the isolation requirement and reduces the risk of correlated failure within a zone."],
      },
    },
    highlights: {
      "pt-BR": ["duas instâncias EC2 em instalações distintas", "baixa latência de comunicação"],
      en: ["two EC2 instances in separate facilities", "low latency between them"],
    },
  },
  18: {
    en: {
      prompt: "A developer needs to authenticate programmatic access to AWS resources through the AWS CLI. Which IAM feature among these options can be used as a credential?",
      options: {
        A: ["SSH keys", "SSH keys authenticate connections to servers such as EC2 instances. They are not credentials for signing AWS CLI calls to AWS services."],
        B: ["IAM policies", "IAM policies define permissions. They are not authentication credentials."],
        C: ["IAM access keys", "An access key ID and secret access key let you sign programmatic requests. IAM user keys are long-lived. Temporary credentials also include a session token. For people, prefer federation or IAM Identity Center when possible."],
        D: ["Account password policies", "A password policy defines requirements for IAM user passwords. It does not supply programmatic credentials to the CLI."],
      },
    },
    highlights: {
      "pt-BR": ["autenticar acesso programático", "pela AWS CLI", "como credencial"],
      en: ["authenticate programmatic access", "through the AWS CLI", "as a credential"],
    },
  },
  19: {
    en: {
      prompt: "A company does not have its own data center and needs to connect employees' laptops directly and securely to AWS resources. Which service meets this requirement?",
      options: {
        A: ["Amazon Connect", "Amazon Connect is a cloud contact center. It does not provide VPN connectivity for laptops."],
        B: ["Amazon CloudFront", "CloudFront accelerates the delivery of static and dynamic content through edge locations. It does not provide VPN access to network resources."],
        C: ["AWS Client VPN", "Client VPN is a managed VPN service for user devices. An OpenVPN-compatible client lets users reach AWS resources and connected networks from different locations."],
        D: ["AWS Outposts", "Outposts extends AWS infrastructure and services to customer premises to meet local latency and processing requirements. It is not the per-laptop VPN service requested here."],
      },
    },
    highlights: {
      "pt-BR": ["não tem data center próprio", "laptops dos funcionários", "diretamente e com segurança"],
      en: ["does not have its own data center", "employees' laptops", "directly and securely"],
    },
  },
  20: {
    en: {
      prompt: "A company needs to run queries and search and analyze log data interactively. Which feature meets this requirement?",
      options: {
        A: ["Amazon CloudWatch Logs Insights", "CloudWatch Logs Insights lets you search and analyze logs interactively with a query language. One query can span multiple log groups."],
        B: ["Amazon CloudWatch Logs log streams", "A log stream is a sequence of events from the same source. It stores records but is not itself the tool for interactive queries and analysis."],
        C: ["Amazon EventBridge", "EventBridge routes events between components and services. It does not replace a tool for interactive log queries."],
        D: ["Amazon CloudWatch anomaly detection", "Anomaly detection identifies deviations in metric or log patterns, depending on the feature used. Logs Insights provides the interactive querying requested here."],
      },
    },
    highlights: {
      "pt-BR": ["executar consultas", "dados de log", "de forma interativa"],
      en: ["run queries", "log data", "interactively"],
    },
  },
  21: {
    en: {
      prompt: "A system recovers automatically from failures when its workload runs on AWS. Which Well-Architected pillar does this demonstrate?",
      options: {
        A: ["Operational Excellence", "Operational Excellence concerns operating and monitoring systems and continually improving processes, including automation and event response."],
        B: ["Reliability", "Reliability concerns performing the intended function and recovering quickly from failures. Automatic recovery is one of this pillar's design principles."],
        C: ["Cost Optimization", "Cost Optimization avoids unnecessary spending and helps you choose appropriate types and quantities of resources."],
        D: ["Performance Efficiency", "Performance Efficiency concerns selecting and using appropriate computing resources and keeping them efficient as requirements change."],
      },
    },
    highlights: {
      "pt-BR": ["recupera automaticamente de falhas", "pilar"],
      en: ["recovers automatically from failures", "pillar"],
    },
  },
  22: {
    en: {
      prompt: "An application running on EC2 needs to access multiple resources, including S3 and DynamoDB. What is the most operationally efficient way to grant the permissions?",
      options: {
        A: ["Create an IAM user and store the user's keys in a CLI profile on the instance.", "Storing long-lived credentials on the instance requires manual administration and rotation. An instance role avoids that work."],
        B: ["Create an IAM role with the permissions and associate it with the administrator user.", "The role must be delivered to the EC2 workload through an instance profile. The administrator's identity does not automatically give the application access."],
        C: ["Create an IAM user and embed the user's keys in the application code.", "Embedding long-lived keys in code increases the risk of exposure and is not a recommended practice."],
        D: ["Create an IAM role with the permissions and associate it with the EC2 instance.", "Associate an instance profile containing an IAM role with the required permissions. The application receives temporary credentials without storing long-lived keys."],
      },
    },
    highlights: {
      "pt-BR": ["aplicação em EC2", "acessar vários recursos", "operacionalmente mais eficiente"],
      en: ["application running on EC2", "access multiple resources", "most operationally efficient"],
    },
  },
  23: {
    en: {
      prompt: "A company needs access to cloud support engineers 24 hours a day, every day. What is the lowest-cost AWS Support plan that meets this requirement?",
      options: {
        A: ["AWS Unified Operations", "Unified Operations includes continuous technical support but adds another level of service and costs more than Business Support+."],
        B: ["AWS Business Support+", "Business Support+ is the lowest-cost option listed with access to cloud support engineers 24 hours a day, seven days a week."],
        C: ["AWS Basic Support", "Basic Support includes account and billing support, documentation, and other self-service resources. It does not include opening cases with technical support engineers."],
        D: ["AWS Enterprise Support", "Enterprise Support provides continuous access to engineers but costs more than Business Support+."],
      },
    },
    highlights: {
      "pt-BR": ["acesso a engenheiros de suporte em nuvem", "24 horas por dia, todos os dias", "menor custo"],
      en: ["access to cloud support engineers", "24 hours a day, every day", "lowest-cost"],
    },
  },
  24: {
    en: {
      prompt: "Which responsibility is shared between AWS and the customer?",
      options: {
        A: ["Supply the client-side encryption key for S3.", "With client-side encryption, the customer manages the keys and the data protection process."],
        B: ["Configure a customer's EC2 instance.", "EC2 is infrastructure as a service. The customer configures and manages security for the guest operating system and applications."],
        C: ["Control the physical environment of AWS data centers.", "AWS is responsible for the physical and environmental controls at its facilities."],
        D: ["Promote awareness and training.", "AWS trains its employees, and the customer must train its own staff. Awareness and training are therefore shared controls, with each party acting within its own scope."],
      },
    },
    highlights: {
      "pt-BR": ["compartilhada entre a AWS e o cliente"],
      en: ["shared between AWS and the customer"],
    },
  },
  25: {
    en: {
      prompt: "Under the shared responsibility model, which security tasks are the customer's responsibility?",
      options: {
        A: ["Protect the integrity of customer data.", "Customers are responsible for classifying, managing, and protecting their data, using appropriate controls and services to preserve its integrity."],
        B: ["Maintain physical security at edge locations.", "Physical security at edge locations is part of the infrastructure AWS manages."],
        C: ["Protect the AWS global infrastructure network.", "AWS protects its global infrastructure's physical network. Customers configure the controls for their virtual networks."],
        D: ["Maintain physical hardware security in AWS Regions.", "AWS is responsible for physical security of devices in the Regions' data centers."],
        E: ["Encrypt data on the client side.", "Customers manage encryption performed by their applications before sending data to AWS, including key selection and management."],
      },
    },
    highlights: {
      "pt-BR": ["tarefas de segurança", "responsabilidade do cliente"],
      en: ["security tasks", "the customer's responsibility"],
    },
  },
  26: {
    en: {
      prompt: "Which resource can be associated directly with an AWS WAF web ACL to protect a web application?",
      options: {
        A: ["Network Load Balancer (NLB)", "NLB operates at the transport layer and does not support direct association with a WAF web ACL to inspect HTTP requests."],
        B: ["AWS Lambda", "Lambda runs code and can take part in WAF-related automation. A Lambda function alone does not support direct web ACL association."],
        C: ["Application Load Balancer (ALB)", "ALB operates at the application layer and can be associated with a WAF web ACL. This enables HTTP requests to be inspected and filtered before they are forwarded to the application."],
        D: ["Gateway Load Balancer (GWLB)", "GWLB operates at layer 3, the network layer, and distributes traffic to virtual network and security appliances. It is not an HTTP load balancer with direct WAF association."],
      },
    },
    highlights: {
      "pt-BR": ["associado diretamente", "ACL da web do AWS WAF", "proteger uma aplicação web"],
      en: ["associated directly", "AWS WAF web ACL", "protect a web application"],
    },
  },
  27: {
    en: {
      prompt: "A company needs to continuously record AWS account activity, including actions taken through the console, SDKs, and AWS CLI. Which service meets this requirement?",
      options: {
        A: ["Amazon Inspector", "Inspector looks for software vulnerabilities and network exposure in supported workloads. It is not an activity history for identities in the account."],
        B: ["Amazon CloudWatch", "CloudWatch collects operational metrics and logs and provides alarms. It can integrate with CloudTrail, but it does not replace the record of API calls and actions by identities."],
        C: ["AWS CloudTrail", "CloudTrail records account activity events, including actions taken through the console, SDKs, API calls, and the CLI. Data event coverage depends on the applicable configuration."],
        D: ["AWS Trusted Advisor", "Trusted Advisor evaluates an environment and recommends improvements based on best practices. It does not provide the audit record requested here."],
      },
    },
    highlights: {
      "pt-BR": ["registrar continuamente a atividade da conta", "ações realizadas pelo console, pelos SDKs e pela AWS CLI"],
      en: ["continuously record AWS account activity", "actions taken through the console, SDKs, and AWS CLI"],
    },
  },
  28: {
    en: {
      prompt: "What is a best practice for protecting the root user of an AWS account?",
      options: {
        A: ["Enable multi-factor authentication (MFA) for the root user.", "MFA adds another authentication factor and is an essential measure for protecting the root user. AWS requires it in the situations described in the root user documentation."],
        B: ["Never change the root user password.", "The password should be long, unique, and protected, and it should be replaced if compromise is suspected. Never changing it is not an appropriate protection policy."],
        C: ["Create an access key for the root user.", "AWS recommends against creating root user access keys for everyday work. Prefer identities with appropriate permissions and temporary credentials."],
        D: ["Share the root user password with the operations team.", "Sharing the root user password weakens security and traceability. People should use their own authorized identities."],
      },
    },
    highlights: {
      "pt-BR": ["prática recomendada", "proteger o usuário-raiz"],
      en: ["best practice", "protecting the root user"],
    },
  },
  29: {
    en: {
      prompt: "Which service can deploy equivalent copies of infrastructure in different AWS Regions using the same resource template?",
      options: {
        A: ["AWS CloudTrail", "CloudTrail can record activity in multiple Regions, but it is not the infrastructure deployment mechanism requested here."],
        B: ["AWS CloudFormation", "CloudFormation defines infrastructure as code. Reusing a template in different Regions enables consistent and repeatable resource deployments. Replication of the actual data must be configured separately."],
        C: ["Amazon ElastiCache", "ElastiCache provides in-memory data storage and replication features depending on the deployment type. It does not deploy copies of general AWS infrastructure."],
        D: ["AWS Systems Manager", "Systems Manager manages resources and automates operational tasks, including across Regions. CloudFormation provides the template-based deployment requested here."],
      },
    },
    highlights: {
      "pt-BR": ["implantar cópias equivalentes", "diferentes Regiões AWS", "mesmo modelo de recursos"],
      en: ["deploy equivalent copies", "different AWS Regions", "same resource template"],
    },
  },
  30: {
    en: {
      prompt: "A company wants to bring existing software licenses to AWS. The licenses require identification of physical cores. Which option meets this requirement?",
      options: {
        A: ["Run an EC2 instance on a Dedicated Host.", "A Dedicated Host provides a physical server reserved for the customer and visibility into details such as sockets and cores. This enables use of compatible licenses tied to those physical attributes, subject to the vendor's terms."],
        B: ["Purchase Reserved Instances with dedicated tenancy.", "Dedicated tenancy can isolate instances from other customers but does not provide the same physical server control and visibility as a Dedicated Host."],
        C: ["Create an On-Demand Capacity Reservation.", "A Capacity Reservation guarantees matching capacity in a zone, but does not provide the physical core visibility required for licensing."],
        D: ["Run an EC2 instance with default tenancy.", "Default tenancy uses hardware that may be shared with other customers. It does not provide physical server control for this licensing model."],
      },
    },
    highlights: {
      "pt-BR": ["licenças de software existentes", "identificação dos núcleos físicos"],
      en: ["existing software licenses", "identification of physical cores"],
    },
  },
  31: {
    en: {
      prompt: "Which of the listed plans is the lowest-cost option with a designated Technical Account Manager (TAM)?",
      note: "The prompt was corrected to ask for the lowest-cost plan. Unified Operations also includes a TAM. The original claim that only Enterprise included one made the question ambiguous.",
      options: {
        A: ["AWS Business Support+", "Business Support+ provides access to support engineers but does not include a designated TAM."],
        B: ["AWS Basic Support", "Basic Support provides self-service resources and account and billing support, without a designated TAM."],
        C: ["AWS Enterprise Support", "Enterprise Support includes a designated TAM and costs less than Unified Operations. It is the lowest-cost option listed that meets the requirement."],
        D: ["AWS Unified Operations", "Unified Operations also includes a designated TAM, along with additional specialists and proactive services. It costs more than Enterprise Support."],
      },
    },
    highlights: {
      "pt-BR": ["menor custo", "gerente técnico de conta (TAM) designado"],
      en: ["lowest-cost", "designated Technical Account Manager (TAM)"],
    },
  },
  32: {
    en: {
      prompt: "A company is building a web application on AWS. Which service helps protect it from DDoS attacks at the network and transport layers?",
      options: {
        A: ["AWS WAF", "WAF inspects web requests and protects against application-layer attack patterns, including SQL injection and cross-site scripting. It is not the network DDoS protection requested here."],
        B: ["Amazon GuardDuty", "GuardDuty detects threats and suspicious activity. It is not the mechanism specifically used to mitigate in-progress DDoS attacks."],
        C: ["AWS Shield", "Shield provides managed DDoS protection for supported resources and configurations, including common attacks at the network and transport layers."],
        D: ["AWS Firewall Manager", "Firewall Manager centralizes security policy management and can administer protections from other services. It does not provide DDoS mitigation on its own."],
      },
    },
    highlights: {
      "pt-BR": ["ataques DDoS", "camadas de rede e transporte"],
      en: ["DDoS attacks", "network and transport layers"],
    },
  },
  33: {
    en: {
      prompt: "Which service lets you administer a management account responsible for consolidated billing across multiple AWS accounts?",
      options: {
        A: ["AWS Organizations", "Organizations lets you manage multiple accounts centrally. Consolidated billing brings participating accounts' charges and payment together in the management account."],
        B: ["AWS Budgets", "Budgets tracks costs and usage against defined limits and can generate alerts and actions. It does not create an organization with consolidated billing."],
        C: ["Amazon Macie", "Macie uses machine learning and pattern matching to discover and classify sensitive data in S3."],
        D: ["Amazon QuickSight (now AWS Quick Sight)", "QuickSight provides data visualization and business intelligence dashboards. It does not establish consolidated billing relationships between accounts."],
      },
    },
    highlights: {
      "pt-BR": ["conta de gerenciamento", "cobrança consolidada", "múltiplas contas AWS"],
      en: ["management account", "consolidated billing", "multiple AWS accounts"],
    },
  },
  34: {
    en: {
      prompt: "Which Well-Architected design principles help improve reliability?",
      options: {
        A: ["Measure overall efficiency.", "Measuring overall efficiency is a cost optimization principle that relates the value delivered to spending."],
        B: ["Test recovery procedures.", "Testing recovery procedures validates failure paths and verifies whether the workload can resume operation in line with its objectives."],
        C: ["Adopt a consumption model.", "Adopting a consumption model is a cost optimization principle focused on paying for the resources actually needed and used."],
        D: ["Use a monolithic architecture as a general rule.", "A monolith can increase coupling between components. Adopting one indiscriminately is not a reliability principle. The design should account for fault isolation and recovery."],
        E: ["Automatically recover from failure.", "Automatic recovery detects failures and initiates repair or replacement without relying on manual intervention, supporting reliability."],
      },
    },
    highlights: {
      "pt-BR": ["princípios de projeto", "aumentar a confiabilidade"],
      en: ["design principles", "improve reliability"],
    },
  },
  35: {
    en: {
      prompt: "For a workload running on EC2, which task is AWS's responsibility?",
      options: {
        A: ["Update the guest operating system.", "Customers apply updates to the guest operating system of their EC2 instances."],
        B: ["Update the database engine installed by the customer.", "The customer administers a self-managed database on EC2, including engine updates."],
        C: ["Update user data.", "Customers are responsible for managing, protecting, and maintaining their own data."],
        D: ["Maintain and update the underlying physical hardware.", "AWS operates the physical infrastructure that runs EC2, including maintenance and updates to underlying devices."],
      },
    },
    highlights: {
      "pt-BR": ["carga de trabalho executada em EC2", "responsabilidade da AWS"],
      en: ["workload running on EC2", "AWS's responsibility"],
    },
  },
  36: {
    en: {
      prompt: "Which tool lets you visualize, understand, and analyze AWS costs and usage over time?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer provides visualizations and filters for analyzing historical AWS spending and usage, identifying trends, and understanding changes over time."],
        B: ["AWS Budgets", "Budgets lets you define budgets and receive cost or usage alerts. Cost Explorer provides the visual analysis requested here."],
        C: ["Amazon CloudWatch", "CloudWatch monitors metrics, logs, and workload operations. It is not the spending analysis tool requested here."],
        D: ["AWS Trusted Advisor", "Trusted Advisor recommends improvements to the AWS environment, including cost improvements. It does not replace Cost Explorer's analysis of spending over time."],
      },
    },
    highlights: {
      "pt-BR": ["visualizar, compreender e analisar", "custos e o uso", "ao longo do tempo"],
      en: ["visualize, understand, and analyze", "costs and usage", "over time"],
    },
  },
  37: {
    en: {
      prompt: "Which task is AWS's responsibility under the shared responsibility model?",
      options: {
        A: ["Configure new resources inside the customer's account.", "Customers decide which services to use and how to configure their resources."],
        B: ["Update the guest operating systems of EC2 instances.", "On EC2, customers manage updates to their guest operating systems."],
        C: ["Design disaster recovery for the customer's application.", "AWS offers disaster recovery services, but customers define their applications' recovery architecture and objectives."],
        D: ["Protect the physical infrastructure.", "AWS maintains physical protection controls for the facilities and hardware that operate its services."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade da AWS"],
      en: ["AWS's responsibility"],
    },
  },
  38: {
    en: {
      prompt: "Which foundational capability belongs to the Operations perspective of the AWS Cloud Adoption Framework (AWS CAF)?",
      options: {
        A: ["Identity and access management", "Identity and access management belongs to the CAF Security perspective."],
        B: ["Application portfolio management", "Application portfolio management belongs to the CAF Governance perspective."],
        C: ["Performance and capacity management", "Performance and capacity management is part of the Operations perspective and helps services meet business needs."],
        D: ["Product management", "Product management belongs to the CAF Business perspective."],
      },
    },
    highlights: {
      "pt-BR": ["capacidade fundamental", "perspectiva de operações"],
      en: ["foundational capability", "Operations perspective"],
    },
  },
  39: {
    en: {
      prompt: "A company needs to produce business intelligence reports and operational analytics over petabytes of structured and semistructured data in an S3 data lake using SQL queries. Which service meets this requirement?",
      note: "The original claim that DynamoDB does not support a SQL-compatible language was corrected. It provides PartiQL but does not serve as the requested data warehouse.",
      options: {
        A: ["Amazon Neptune", "Neptune is a graph database for highly connected data and relationships. It is not the data warehouse for SQL queries against the described data lake."],
        B: ["Amazon Redshift", "Redshift is a managed data warehouse for large-scale SQL analytics. Redshift Spectrum can query data directly in S3, meeting the reporting needs for the data lake."],
        C: ["Amazon DynamoDB", "DynamoDB is an operational key-value and document NoSQL database. Although it provides a SQL-compatible language through PartiQL, it is not the service for the petabyte-scale data lake analytics requested here."],
        D: ["Amazon RDS", "RDS manages relational databases mainly used for operational and transactional workloads. Redshift is the data warehouse option for this scenario."],
      },
    },
    highlights: {
      "pt-BR": ["relatórios de business intelligence e análises operacionais", "petabytes de dados estruturados e semiestruturados", "data lake S3", "consultas SQL"],
      en: ["business intelligence reports and operational analytics", "petabytes of structured and semistructured data", "S3 data lake", "SQL queries"],
    },
  },
  40: {
    en: {
      prompt: "Which statements correctly describe AWS Regions and Availability Zones?",
      options: {
        A: ["Regions are distributed around the world.", "Regions are geographic areas around the world and are part of the AWS global infrastructure."],
        B: ["An Availability Zone contains several Regions.", "The relationship is the reverse. A Region contains Availability Zones, each made up of one or more distinct data centers."],
        C: ["All Regions are within 100 km of one another.", "Regions are located in different geographic areas. There is no rule that all of them must be within 100 km of each other."],
        D: ["A Region consists of multiple Availability Zones.", "Each Region contains multiple isolated zones, so workloads can be distributed to improve availability."],
        E: ["Regions automatically bring AWS services to customer premises.", "Services such as Outposts let customers run certain AWS resources at their facilities. A Region's existence does not automatically make that happen."],
      },
    },
    highlights: {
      "pt-BR": ["descrevem corretamente", "Regiões e as zonas de disponibilidade"],
      en: ["correctly describe", "Regions and Availability Zones"],
    },
  },
  41: {
    en: {
      prompt: "A company has a Java web application and wants to automate creation of the AWS environment and deployment of new application versions. Which service meets this requirement?",
      options: {
        A: ["AWS Elastic Beanstalk", "With Elastic Beanstalk, the company uploads code and the service manages deployment, capacity provisioning, load balancing, automatic scaling, and environment health monitoring."],
        B: ["AWS Auto Scaling", "Auto Scaling adjusts capacity for configured resources. On its own, it does not provide the full workflow for creating an environment and deploying the application."],
        C: ["Amazon EC2", "EC2 provides compute capacity. The company would have to configure and administer additional deployment mechanisms."],
        D: ["AWS Control Tower", "Control Tower sets up and governs multi-account environments. It is not the Java application deployment service requested here."],
      },
    },
    highlights: {
      "pt-BR": ["aplicação web Java", "automatizar a criação do ambiente AWS", "implantação de novas versões"],
      en: ["Java web application", "automate creation of the AWS environment", "deployment of new application versions"],
    },
  },
  42: {
    en: {
      prompt: "A company wants to access EC2 instances remotely with better security and auditing, without opening inbound SSH ports or managing SSH keys. Which feature should it use?",
      options: {
        A: ["EC2 key pairs", "Key pairs can authenticate SSH connections, but they still require managing keys and an SSH access path."],
        B: ["AWS Identity and Access Management (IAM)", "IAM authorizes identities and actions. It helps control access to Session Manager but does not provide the remote session on its own."],
        C: ["Network ACLs", "ACLs filter inbound and outbound subnet traffic. They do not provide a remote session for managing an instance."],
        D: ["AWS Systems Manager Session Manager", "Session Manager provides managed remote sessions controlled by IAM, without opening inbound ports or distributing SSH keys. The instance must be configured as a managed node and have connectivity to the required endpoints."],
      },
    },
    highlights: {
      "pt-BR": ["acessar remotamente instâncias EC2", "melhor segurança e auditoria", "sem abrir portas SSH de entrada nem administrar chaves SSH"],
      en: ["access EC2 instances remotely", "better security and auditing", "without opening inbound SSH ports or managing SSH keys"],
    },
  },
  43: {
    en: {
      prompt: "Which of the listed services is the most suitable and cost-effective for storing static image files as objects?",
      note: "The claim that DynamoDB cannot store images was removed. It accepts binary attributes but is not the object storage solution requested here.",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB stores key-value and document items, which can include binary attributes. It is not the recommended repository for static image files."],
        B: ["Amazon S3", "S3 is an object storage service suited to images and other static files. Charges depend on storage, requests, and other features used, without the need to administer volumes or file servers."],
        C: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block volumes for EC2, with charges for provisioned capacity and performance depending on the volume type. It is more operationally complex for this object repository."],
        D: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a shared file system for workloads that need file access. S3 is the appropriate option for the static object scenario described."],
      },
    },
    highlights: {
      "pt-BR": ["mais adequada e econômica", "arquivos de imagens estáticas como objetos"],
      en: ["most suitable and cost-effective", "static image files as objects"],
    },
  },
  44: {
    en: {
      prompt: "Which resource can a developer use to access AWS services programmatically from a programming language?",
      options: {
        A: ["AWS Management Console", "The console provides a web interface for interacting with services. It is not a library for programmatic access from a language."],
        B: ["AWS CodeDeploy", "CodeDeploy automates application deployments to supported resources. It is not a collection of libraries for accessing services."],
        C: ["AWS Software Development Kits (SDKs)", "SDKs provide libraries and APIs that let applications access AWS services from programming languages, including request handling and authentication according to their configuration."],
        D: ["AWS CodePipeline", "CodePipeline models and automates software delivery stages. It does not replace the SDKs used by application code."],
      },
    },
    highlights: {
      "pt-BR": ["acessar os serviços AWS programaticamente", "a partir de uma linguagem de programação"],
      en: ["access AWS services programmatically", "from a programming language"],
    },
  },
  45: {
    en: {
      prompt: "A retailer has large seasonal sales spikes and lower demand during the rest of the year. It is difficult to predict the capacity needed in each period. Which cloud benefits help most in this scenario?",
      options: {
        A: ["Global presence", "Global reach brings applications closer to users but does not directly address seasonal changes in capacity needs."],
        B: ["AWS service quotas", "Quotas define service usage limits. They are not the benefit of adjusting capacity to demand."],
        C: ["Elasticity", "Elasticity lets you increase and decrease resources as demand changes. The company can absorb spikes without maintaining peak capacity all year."],
        D: ["Pay-as-you-go pricing", "Paying for usage links expenses to the resources actually used, including during seasonal periods, reducing the need for upfront investment in physical capacity for spikes."],
        E: ["Shared responsibility model", "The model defines security obligations for AWS and customers. It does not describe how capacity or costs adapt to spikes."],
      },
    },
    highlights: {
      "pt-BR": ["grandes picos sazonais", "demanda menor no restante do ano", "difícil prever a capacidade"],
      en: ["large seasonal sales spikes", "lower demand during the rest of the year", "difficult to predict the capacity"],
    },
  },
  46: {
    en: {
      prompt: "What is a best practice for an AWS account root user's access keys?",
      options: {
        A: ["Delete root user access keys whenever possible.", "Avoid creating root user access keys and delete existing keys that are unnecessary. Use the root user only for tasks that genuinely require its credentials and protect it with appropriate controls."],
        B: ["Let administrators use root user credentials for everyday work.", "Everyday work should use individual identities with appropriate permissions. Sharing root access increases risk and damages traceability."],
        C: ["Routinely use root user credentials to access sensitive data.", "Authorize access to sensitive data through policies for identities that need it, following least privilege."],
        D: ["Routinely use root user credentials to access production databases.", "Use appropriate authentication and permissions for production databases. Root user credentials are not an identity for everyday work."],
      },
    },
    highlights: {
      "pt-BR": ["prática recomendada", "chaves de acesso do usuário-raiz"],
      en: ["best practice", "root user's access keys"],
    },
  },
  47: {
    en: {
      prompt: "A company is planning disaster recovery and needs to replicate data across different geographic areas. Which AWS infrastructure component supports this objective?",
      options: {
        A: ["Availability Zones", "A zone contains one or more isolated data centers within a Region. Multiple zones help protect against local failures, but the requirement calls for different geographic areas."],
        B: ["AWS Regions", "Regions are distinct geographic areas, each with multiple Availability Zones. Replicating data across Regions can support disaster recovery when an entire Region is affected."],
        C: ["AWS accounts", "Accounts are administration, security, and billing boundaries. Separate accounts do not guarantee geographical separation of data."],
        D: ["Edge locations", "Edge locations perform specific functions, such as CloudFront content delivery and caching. They do not replace a cross-Region data replication architecture."],
      },
    },
    highlights: {
      "pt-BR": ["recuperação de desastres", "replicar dados", "áreas geográficas distintas"],
      en: ["disaster recovery", "replicate data", "different geographic areas"],
    },
  },
  48: {
    en: {
      prompt: "A company needs to run an application on EC2 without tolerating Spot capacity interruptions and without a long-term commitment. Which of the listed options is the most cost-effective?",
      options: {
        A: ["Spot Instances", "Spot offers discounts, but capacity can be interrupted. It does not meet the requirement for running this workload."],
        B: ["Reserved Instances", "Reserved Instances offer discounts in exchange for a one- or three-year commitment, which conflicts with the requirement."],
        C: ["Dedicated Hosts", "Dedicated Hosts address physical isolation and licensing needs that were not requested and tend to increase costs in this scenario."],
        D: ["On-Demand Instances", "On-Demand lets you pay for the capacity you use per second or hour depending on the option, without a long-term commitment or the capacity interruptions characteristic of Spot."],
      },
    },
    highlights: {
      "pt-BR": ["sem aceitar interrupções de capacidade Spot", "sem compromisso de longo prazo", "mais econômica"],
      en: ["without tolerating Spot capacity interruptions", "without a long-term commitment", "most cost-effective"],
    },
  },
  49: {
    en: {
      prompt: "A company is planning a new analytics application with Redshift and needs to estimate costs before deployment. Which tool provides that estimate?",
      note: "The absolute claim that Cost Explorer does not make estimates was corrected. It forecasts using historical data, while the scenario calls for planning a new deployment.",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer analyzes existing spending and usage and can forecast from historical data. Use the pricing calculator to estimate a new configuration before deployment."],
        B: ["Savings Plans", "Savings Plans is a discount model based on a usage commitment in eligible categories. It is not a tool for estimating a new architecture."],
        C: ["AWS Budgets", "Budgets lets you define cost and usage limits and alerts for actual or forecast figures. It does not replace estimates for a new resource configuration."],
        D: ["AWS Pricing Calculator", "Pricing Calculator lets you model scenarios and estimate AWS service costs before deployment, including Redshift usage configurations."],
      },
    },
    highlights: {
      "pt-BR": ["nova aplicação analítica", "estimar os custos antes de implantá-la"],
      en: ["new analytics application", "estimate costs before deployment"],
    },
  },
  50: {
    en: {
      prompt: "Which practices help protect the use of identities and credentials in AWS IAM?",
      options: {
        A: ["Rotate long-term credentials when they are necessary.", "Prefer temporary credentials. When long-term access keys are needed, AWS recommends updating and rotating them as appropriate and removing them when no longer used."],
        B: ["Keep all credentials, including credentials that are never used.", "Review and remove unnecessary or unused credentials to reduce exposure."],
        C: ["Always prefer inline policies to customer managed policies.", "Customer managed policies can be reused and administered centrally. Inline policies have specific uses, but always preferring them is not the general recommendation."],
        D: ["Use root user credentials for routine IAM tasks.", "Reserve the root user for tasks that require its credentials. Use identities with appropriate privileges for routine tasks."],
        E: ["Enable multi-factor authentication (MFA).", "MFA adds another authentication factor and reduces the risk of access using only a compromised password. It is particularly important for privileged identities."],
      },
    },
    highlights: {
      "pt-BR": ["práticas", "proteger o uso de identidades e credenciais"],
      en: ["practices", "protect the use of identities and credentials"],
    },
  },
  51: {
    en: {
      prompt: "An EC2 instance needs to retrieve credentials stored in AWS Secrets Manager. Which identity should grant the permissions to the instance?",
      options: {
        A: ["IAM role", "An IAM role with the necessary permissions can be provided to the instance through an instance profile. The application uses the role's temporary credentials to retrieve authorized secrets."],
        B: ["Multi-factor authentication (MFA)", "MFA adds a factor to user authentication but does not automatically give the instance permission to access secrets."],
        C: ["Security groups", "Security groups control network traffic. They do not replace IAM authorization to read a secret."],
        D: ["IAM user group", "An IAM group collects users and lets you assign permissions to them. An EC2 instance does not assume the identity of a user group."],
      },
    },
    highlights: {
      "pt-BR": ["instância EC2", "recuperar credenciais armazenadas no AWS Secrets Manager", "identidade"],
      en: ["EC2 instance", "retrieve credentials stored in AWS Secrets Manager", "identity"],
    },
  },
  52: {
    en: {
      prompt: "Which service can identify personally identifiable information (PII) stored in an S3 bucket and generate a sensitive data finding?",
      options: {
        A: ["Amazon Macie", "Macie uses machine learning and pattern matching to discover and classify sensitive data in S3. It can analyze selected buckets and generate findings when it identifies PII and other sensitive data."],
        B: ["AWS Trusted Advisor", "Trusted Advisor recommends practices for the AWS environment. It does not inspect object contents for PII."],
        C: ["Amazon Inspector", "Inspector looks for software vulnerabilities and unintended network exposure in supported workloads, rather than PII in S3 objects."],
        D: ["Amazon GuardDuty", "GuardDuty detects threats and suspicious behavior across accounts and workloads. Its purpose is not to discover and classify PII in S3 content."],
      },
    },
    highlights: {
      "pt-BR": ["informações de identificação pessoal (PII)", "armazenadas num bucket S3", "descoberta de dados sensíveis"],
      en: ["personally identifiable information (PII)", "stored in an S3 bucket", "sensitive data finding"],
    },
  },
  53: {
    en: {
      prompt: "Which service provides in-memory data storage for use cases such as caching for applications and databases?",
      options: {
        A: ["Amazon DynamoDB", "DynamoDB is a durable key-value and document database. It is not the in-memory cache requested here."],
        B: ["Amazon ElastiCache", "ElastiCache is a managed in-memory data store and cache used to reduce latency and offload requests to data sources."],
        C: ["Amazon RDS", "RDS manages relational databases. Although the engines use memory for internal optimization, their purpose is not to provide the in-memory cache service described."],
        D: ["Amazon Timestream", "Timestream handles time series data and has its own storage architecture. It is not the application caching solution requested here."],
      },
    },
    highlights: {
      "pt-BR": ["armazenamento de dados em memória", "cache de aplicações e bancos de dados"],
      en: ["in-memory data storage", "caching for applications and databases"],
    },
  },
  54: {
    en: {
      prompt: "Which service makes it easier to set up a new AWS environment with multiple accounts and govern it at scale?",
      options: {
        A: ["AWS Control Tower", "Control Tower helps establish and govern a multi-account environment using a landing zone structure and governance controls."],
        B: ["AWS Security Hub", "Security Hub aggregates security findings and assessments. It is not the service for setting up a multi-account landing zone."],
        C: ["AWS Trusted Advisor", "Trusted Advisor inspects the environment and provides recommendations. It does not replace Control Tower's multi-account setup and governance."],
        D: ["AWS Resource Access Manager (AWS RAM)", "RAM lets you share supported resources across accounts, including within an organization. It does not establish a landing zone and its governance on its own."],
      },
    },
    highlights: {
      "pt-BR": ["configurar um novo ambiente AWS", "múltiplas contas", "governá-lo em escala"],
      en: ["set up a new AWS environment", "multiple accounts", "govern it at scale"],
    },
  },
  55: {
    en: {
      prompt: "A company needs to audit its AWS resources and document configuration changes. Which service meets this requirement?",
      options: {
        A: ["AWS Artifact", "Artifact provides AWS security and compliance reports and agreements. It does not maintain customer resource configuration history."],
        B: ["Amazon Inspector", "Inspector checks software vulnerabilities and network exposure. It does not provide the historical configuration inventory requested here."],
        C: ["Amazon CloudWatch", "CloudWatch collects operational metrics and logs. Config provides structured resource configuration history."],
        D: ["AWS Config", "Config maintains inventory, configurations, and change history for recorded resources. These records let you assess and audit changes to the environment."],
      },
    },
    highlights: {
      "pt-BR": ["auditar seus recursos AWS", "documentar as alterações de configuração"],
      en: ["audit its AWS resources", "document configuration changes"],
    },
  },
  56: {
    en: {
      prompt: "In a standalone AWS account, which tasks require the root user?",
      note: "The prompt specifies a standalone account. Closing an Organizations member account does not always require signing in as the root user of the account being closed.",
      options: {
        A: ["Change an EC2 instance type.", "An IAM identity with the required permissions can change the instance type. The root user is not needed."],
        B: ["Group resources in AWS Systems Manager.", "An authorized IAM identity can manage Systems Manager resources and groups."],
        C: ["Run applications on Amazon EKS.", "Authorized identities can manage and run applications on EKS without using the root user."],
        D: ["Restore permissions after the only IAM administrator accidentally removed their own access.", "When the only IAM administrator loses their own permissions in this account, the root user can restore administrative access by following recovery procedures."],
        E: ["Close the standalone AWS account.", "Closing a standalone account requires authenticating as that account's root user. Organizations member accounts have additional procedures that can allow closure by the management account."],
      },
    },
    highlights: {
      "pt-BR": ["conta AWS autônoma", "exigem o uso do usuário-raiz"],
      en: ["standalone AWS account", "require the root user"],
    },
  },
  57: {
    en: {
      prompt: "An application will run on EC2 and need more instances as load increases. Which feature can automatically launch the additional instances required?",
      options: {
        A: ["AWS App2Container", "App2Container is a modernization tool that helps prepare applications to run in containers. It is not the EC2 fleet adjustment mechanism described."],
        B: ["Amazon EC2 Auto Scaling", "EC2 Auto Scaling can add or remove instances from a group based on configured policies, metrics, schedules, and limits, matching capacity to application load."],
        C: ["Elastic Load Balancing (ELB)", "ELB distributes traffic across available targets. It does not launch EC2 instances to increase the application fleet."],
        D: ["AWS Systems Manager", "Systems Manager administers resources and automates operational tasks. EC2 Auto Scaling automatically adjusts the number of instances as load changes."],
      },
    },
    highlights: {
      "pt-BR": ["mais instâncias conforme a carga aumentar", "iniciar automaticamente as instâncias adicionais"],
      en: ["more instances as load increases", "automatically launch the additional instances"],
    },
  },
  58: {
    en: {
      prompt: "An application is receiving SQL injection attacks from multiple external sources. Which service can filter web requests to help automate mitigation?",
      options: {
        A: ["AWS WAF", "WAF inspects web requests and lets you apply rules to identify and block SQL injection patterns. These rules complement safe development and database access practices."],
        B: ["Network ACL", "Network ACLs filter traffic by criteria such as IP address, protocol, and port. They do not inspect HTTP content for SQL patterns."],
        C: ["Elastic Load Balancing (ELB)", "ELB distributes requests across targets. Associate a WAF web ACL with an ALB to filter SQL injection patterns."],
        D: ["Security groups", "Security groups control network traffic for their associated resources. They do not analyze SQL content in HTTP requests."],
      },
    },
    highlights: {
      "pt-BR": ["ataques de injeção SQL", "múltiplas origens externas", "filtrar as solicitações web"],
      en: ["SQL injection attacks", "multiple external sources", "filter web requests"],
    },
  },
  59: {
    en: {
      prompt: "A company runs MySQL on self-managed servers in an on-premises data center. It wants to migrate to an AWS managed service, such as RDS, while keeping the database engine and core architecture. Which migration strategy meets this objective?",
      options: {
        A: ["Rehost", "Rehosting, or lift and shift, moves the workload with few changes. Moving self-managed servers to EC2 would leave database administration with the customer."],
        B: ["Replatform", "Replatforming makes targeted optimizations without redesigning the entire architecture. Migrating self-managed MySQL to RDS for MySQL retains the engine and reduces operational work through a managed service."],
        C: ["Refactor", "Refactoring requires deeper architecture or code changes to take advantage of cloud capabilities. The migration described does not require that level of change."],
        D: ["Repurchase", "Repurchasing means replacing the solution with a different product, often SaaS. It is not the strategy for keeping MySQL on a managed platform."],
      },
    },
    highlights: {
      "pt-BR": ["MySQL em servidores autogerenciados", "serviço gerenciado AWS", "mantendo o mecanismo e a arquitetura principal"],
      en: ["MySQL on self-managed servers", "AWS managed service", "keeping the database engine and core architecture"],
    },
  },
  60: {
    en: {
      prompt: "Which option illustrates high availability in the AWS Cloud?",
      options: {
        A: ["Keep the application accessible even when a resource fails.", "A highly available architecture uses redundancy and other mechanisms to reduce interruptions and keep the service accessible when components fail, avoiding single points of failure."],
        B: ["Deploy resources anywhere in the world using AWS Regions.", "This describes global reach. Geographic distribution can support availability, but global reach alone does not define it."],
        C: ["Contact technical support at any time of day.", "Support availability depends on the plan and does not guarantee that an application will keep operating during a failure."],
        D: ["Use services and pay according to usage.", "Pay-as-you-go describes a pricing model, rather than an application's ability to remain accessible."],
      },
    },
    highlights: {
      "pt-BR": ["alta disponibilidade"],
      en: ["high availability"],
    },
  },
  61: {
    en: {
      prompt: "Which compute service lets you run functions without provisioning or managing servers?",
      note: "The prompt specifies function execution. This avoids generalizing across services, since ECS can use Fargate and Aurora offers serverless options.",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)", "ECS orchestrates containers and can use EC2 infrastructure or serverless compute with Fargate. Running the functions described is a Lambda use case."],
        B: ["Amazon EC2", "EC2 provides virtual instances whose operating system and configuration are managed by the customer, including capacity and maintenance tasks."],
        C: ["AWS Lambda", "Lambda runs functions in response to events without requiring the customer to provision or manage servers. AWS maintains the infrastructure and scales service capacity. Customers remain responsible for their code and dependencies."],
        D: ["Amazon RDS", "RDS is a relational database service. Options such as Aurora Serverless can adjust capacity but do not provide the function execution service requested here."],
      },
    },
    highlights: {
      "pt-BR": ["executar funções de código", "sem provisionar nem administrar servidores"],
      en: ["run functions", "without provisioning or managing servers"],
    },
  },
  62: {
    en: {
      prompt: "Which statements describe IAM users and user groups?",
      options: {
        A: ["A user can belong to multiple groups.", "An IAM user can belong to multiple groups and receive the applicable permissions from those groups."],
        B: ["A user can belong to only one group at a time.", "There is no single-group restriction. Users can belong to multiple groups, subject to applicable quotas."],
        C: ["Groups can be nested and contain other groups.", "IAM does not allow nested user groups."],
        D: ["Groups can contain users, but not other groups.", "IAM groups contain users. They cannot contain other groups or form a nested group hierarchy."],
        E: ["New users automatically join a default group.", "There is no default group to which every new user is automatically added. Group membership must be configured."],
      },
    },
    highlights: {
      "pt-BR": ["usuários e grupos de usuários"],
      en: ["users and user groups"],
    },
  },
  63: {
    en: {
      prompt: "A company is migrating an application to AWS and needs to transfer its database to Amazon RDS. Which service is intended for this data migration?",
      options: {
        A: ["AWS Application Migration Service", "Application Migration Service migrates servers and applications to AWS. DMS specializes in transferring the database to a managed RDS target."],
        B: ["Migration Evaluator", "Migration Evaluator assesses the on-premises environment and helps build a migration business case, with cost and resource projections. It does not perform the database transfer."],
        C: ["AWS Database Migration Service (AWS DMS)", "DMS helps migrate databases to AWS, including RDS as a target. Depending on configuration and engine support, it can load data initially and replicate changes to reduce migration downtime."],
        D: ["AWS Schema Conversion Tool (AWS SCT)", "SCT converts database schemas and objects between supported engines and can be used with DMS. Schema conversion does not replace the data transfer and replication requested here."],
      },
    },
    highlights: {
      "pt-BR": ["transferir seu banco de dados", "para o Amazon RDS", "migração dos dados"],
      en: ["transfer its database", "to Amazon RDS", "data migration"],
    },
  },
  64: {
    en: {
      prompt: "Under the shared responsibility model, which tasks are the customer's responsibility when running applications on EC2 instances?",
      options: {
        A: ["Patch AWS physical network hardware.", "AWS manages its physical network hardware and applies updates."],
        B: ["Configure workload firewalls.", "Customers configure workload traffic controls, such as security groups, ACLs, and operating system firewalls, according to their architecture."],
        C: ["Patch the guest operating system.", "On EC2, customers maintain and update the guest operating system and installed applications."],
        D: ["Decommission and dispose of obsolete physical storage devices.", "AWS manages the lifecycle and secure disposal of its infrastructure's physical devices."],
        E: ["Physically secure AWS data center hardware.", "AWS is responsible for physically protecting the devices and facilities that run its services."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade do cliente", "executar aplicações em instâncias EC2"],
      en: ["the customer's responsibility", "running applications on EC2 instances"],
    },
  },
  65: {
    en: {
      prompt: "Which options are principles of the Security pillar of the AWS Well-Architected Framework?",
      options: {
        A: ["Deploy globally in minutes.", "Global reach and rapid deployment are cloud benefits and support performance decisions. They are not the specific data protection principle requested here."],
        B: ["Protect data in transit and at rest.", "Protecting data in transit and at rest is a security principle. It involves controls such as encryption, classification, and access management appropriate to the data."],
        C: ["Perform operations as code.", "Operations as code is an Operational Excellence principle."],
        D: ["Analyze and attribute expenditures.", "Analyzing and attributing expenditures belongs to the Cost Optimization pillar."],
        E: ["Monitor, alert on, and audit actions and changes to AWS resources.", "Enabling traceability is a security principle. Monitoring, alerting on, and auditing actions and changes in the environment helps you investigate and respond to events."],
      },
    },
    highlights: {
      "pt-BR": ["princípios do pilar de segurança"],
      en: ["principles of the Security pillar"],
    },
  },
};
