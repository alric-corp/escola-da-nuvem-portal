// Conteúdo bilíngue vinculado aos IDs das questões e alternativas já publicadas.
export const locales = {
  1: {
    en: {
      prompt: "What are the benefits of using the AWS Cloud?",
      options: {
        A: ["Ability to deploy globally in minutes.", "You can deploy applications rapidly across multiple Regions and bring them closer to users."],
        B: ["Greater speed and agility.", "Provisioning resources in minutes reduces the time needed to experiment and develop."],
        C: ["No risk of security breaches.", "The cloud does not eliminate risk. Customers remain responsible for securing their data, access, and configurations."],
        D: ["No need to patch user software.", "Customers remain responsible for patching their applications and, on EC2, the guest operating system."],
        E: ["All user data is backed up globally.", "Backup policies depend on the service and configuration. AWS does not automatically back up all data globally."],
      },
    },
    highlights: {
      "pt-BR": ["benefícios de usar a nuvem AWS"],
      en: ["benefits of using the AWS Cloud"],
    },
  },
  2: {
    en: {
      prompt: "A company requires physical isolation between its Amazon EC2 instances and other customers' instances. Which option meets this requirement?",
      options: {
        A: ["On-Demand Instances", "On-Demand specifies a billing option and does not guarantee physically dedicated hardware."],
        B: ["Spot Instances", "Spot uses available capacity that can be interrupted. It does not guarantee physical isolation."],
        C: ["Dedicated Hosts", "A Dedicated Host is a physical server reserved for the customer, with visibility into and control over instance placement."],
        D: ["Reserved Instances", "Reserved Instances provide a billing benefit, rather than a dedicated physical server."],
      },
    },
    highlights: {
      "pt-BR": ["isolamento físico", "instâncias de outros clientes"],
      en: ["physical isolation", "other customers' instances"],
    },
  },
  3: {
    en: {
      prompt: "Which recommendations are included in the checks performed by AWS Trusted Advisor?",
      options: {
        A: ["Amazon S3 bucket permissions", "Trusted Advisor checks bucket permissions and alerts you to open access configurations."],
        B: ["Use of multi-factor authentication (MFA) on the AWS account root user", "A security check alerts you when the root user does not have MFA enabled."],
        C: ["AWS service interruptions", "AWS Health Dashboard tracks health events and interruptions."],
        D: ["Number of users in the account", "Counting users is outside the scope of the security recommendation in this question."],
        E: ["Available software patches for Amazon EC2 instances", "AWS Systems Manager Patch Manager can manage instance patching."],
      },
    },
    highlights: {
      "pt-BR": ["recomendações", "incluídas nas verificações"],
      en: ["recommendations", "included in the checks"],
    },
  },
  4: {
    en: {
      prompt: "A company is developing an application on AWS and needs to make changes quickly to the application and the resources it uses. Which cloud characteristic meets this requirement?",
      options: {
        A: ["Agility", "Agility lets you experiment, provision resources, and make changes quickly."],
        B: ["Elasticity", "Elasticity adjusts capacity to demand. The focus here is how quickly changes can be made."],
        C: ["Reliability", "Reliability concerns correct operation and recovery from failures."],
        D: ["Performance", "Performance efficiency is about using suitable resources to meet performance requirements."],
      },
    },
    highlights: {
      "pt-BR": ["realizar alterações rapidamente", "na aplicação e nos recursos usados por ela"],
      en: ["make changes quickly", "the application and the resources it uses"],
    },
  },
  5: {
    en: {
      prompt: "A company wants to improve its ability to recover its infrastructure after a natural disaster. Which AWS Well-Architected Framework pillar represents this capability?",
      options: {
        A: ["Cost Optimization", "Cost Optimization focuses on delivering value at an appropriate cost."],
        B: ["Reliability", "Reliability includes recovering from failures and meeting disaster recovery objectives."],
        C: ["Performance Efficiency", "Performance Efficiency focuses on selecting and using resources efficiently."],
        D: ["Security", "Security focuses on protecting information, systems, and assets."],
      },
    },
    highlights: {
      "pt-BR": ["recuperar sua infraestrutura", "após um desastre natural"],
      en: ["recover its infrastructure", "after a natural disaster"],
    },
  },
  6: {
    en: {
      prompt: "Which AWS Cloud Adoption Framework (AWS CAF) perspective connects technology and business?",
      options: {
        A: ["People", "The People perspective connects technology and business through culture, leadership, organizational structure, and continuous learning."],
        B: ["Governance", "Governance coordinates transformation initiatives, investments, and risks."],
        C: ["Operations", "Operations helps deliver cloud services that meet business needs."],
        D: ["Security", "Security concerns the confidentiality, integrity, and availability of data and workloads."],
      },
    },
    highlights: {
      "pt-BR": ["perspectiva", "conecta tecnologia e negócios"],
      en: ["perspective", "connects technology and business"],
    },
  },
  7: {
    en: {
      prompt: "Of the plans listed, which is the lowest-cost AWS Support plan that provides technical support by phone?",
      note: "The answer key was corrected. The source marked D, but its own explanation supported C. The official comparison confirms Business Support+.",
      options: {
        A: ["AWS Unified Operations", "Unified Operations includes technical support and additional proactive services and costs more than Business Support+."],
        B: ["AWS Basic Support", "Basic includes account and billing help, documentation, and self-service resources. It does not let customers open technical support cases."],
        C: ["AWS Business Support+", "Business Support+ offers 24/7 access to engineers through phone, web, and chat. It is the lowest-cost option listed with this level of support."],
        D: ["AWS Enterprise Support", "Enterprise includes technical support and a Technical Account Manager, but it costs more than Business Support+."],
      },
    },
    highlights: {
      "pt-BR": ["menor custo", "suporte técnico por telefone"],
      en: ["lowest-cost", "technical support by phone"],
    },
  },
  8: {
    en: {
      prompt: "Which benefit of the AWS Cloud lets you provision only the resources you need and increase or decrease capacity as demand changes?",
      options: {
        A: ["Cost savings", "Savings can result from adjusting capacity, but that is not the name of the characteristic."],
        B: ["Security", "Security protects data, identities, applications, and infrastructure."],
        C: ["Elasticity", "Elasticity is the ability to acquire and release resources in response to demand. Adjustments can be horizontal or vertical, depending on the service."],
        D: ["High availability", "High availability reduces interruptions through redundancy and other mechanisms. It does not mean adjusting capacity to demand."],
      },
    },
    highlights: {
      "pt-BR": ["apenas os recursos necessários", "aumentar ou reduzir a capacidade", "conforme a demanda muda"],
      en: ["only the resources you need", "increase or decrease capacity", "as demand changes"],
    },
  },
  9: {
    en: {
      prompt: "Which of the following are pillars of the AWS Well-Architected Framework?",
      options: {
        A: ["Multiple Availability Zones", "Using multiple zones is an architecture practice related to Reliability, not a pillar by itself."],
        B: ["Performance Efficiency", "Performance Efficiency is one of the six pillars."],
        C: ["Sustainability", "Sustainability is one of the six pillars and focuses on reducing workloads' environmental impact."],
        D: ["Using encryption", "Encryption is a security mechanism, not a standalone pillar."],
        E: ["High availability", "High availability is an architectural characteristic related to Reliability, not a standalone pillar."],
      },
    },
    highlights: {
      "pt-BR": ["pilares"],
      en: ["pillars"],
    },
  },
  10: {
    en: {
      prompt: "A company is migrating an application to Amazon EC2. Usage is steady and predictable, and the application must remain available. Which of these options is the most cost-effective?",
      options: {
        A: ["Savings Plans", "Savings Plans provide discounts in exchange for a one- or three-year hourly spending commitment. They suit predictable usage. The discount does not reserve capacity or guarantee availability."],
        B: ["Spot Instance", "Spot can be interrupted, so by itself it does not meet the requirement for continuous operation."],
        C: ["Dedicated Instance", "The scenario does not require dedicated hardware, which is not the least expensive option here."],
        D: ["On-Demand Instance", "On-Demand supports use without a commitment but does not provide the commitment discount of Savings Plans."],
      },
    },
    highlights: {
      "pt-BR": ["uso é constante e previsível", "permanecer disponível", "mais econômica"],
      en: ["Usage is steady and predictable", "remain available", "most cost-effective"],
    },
  },
  11: {
    en: {
      prompt: "A company wants to deploy a stateless application that can tolerate occasional interruptions. Which Amazon EC2 pricing option is the least expensive for this case?",
      options: {
        A: ["On-Demand Capacity Reservations", "Capacity Reservations secure capacity in a specific zone but do not offer the Spot discount."],
        B: ["Reserved Instances", "Reserved Instances provide commitment discounts, but this scenario allows the company to use Spot capacity."],
        C: ["On-Demand Instances", "On-Demand avoids long-term commitments, but costs more than Spot for comparable capacity."],
        D: ["Spot Instances", "Spot offers unused EC2 capacity at a discount and suits workloads that can tolerate interruptions."],
      },
    },
    highlights: {
      "pt-BR": ["stateless", "aceita interrupções ocasionais", "mais acessível"],
      en: ["stateless", "can tolerate occasional interruptions", "least expensive"],
    },
  },
  12: {
    en: {
      prompt: "Which service or feature lets you analyze AWS costs and usage over time?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer lets you visualize trends and analyze costs and usage by period, service, and other dimensions."],
        B: ["Consolidated billing", "Consolidated billing aggregates charges from accounts in an organization. It is not the time-based analysis tool requested."],
        C: ["AWS Organizations", "Organizations manages multiple accounts and provides consolidated billing."],
        D: ["AWS Budgets", "Budgets lets you define budgets and cost or usage alerts. Cost Explorer is the tool designed for the analysis described here."],
      },
    },
    highlights: {
      "pt-BR": ["analisar custos e uso", "ao longo do tempo"],
      en: ["analyze AWS costs and usage", "over time"],
    },
  },
  13: {
    en: {
      prompt: "A practitioner needs to run an Amazon EC2 instance for only seven hours and cannot tolerate Spot capacity interruptions. Which option is the most cost-effective?",
      options: {
        A: ["Reserved Instance", "A one- or three-year commitment does not suit a one-time need for seven hours."],
        B: ["Dedicated Host", "A Dedicated Host comes with costs and serves isolation or licensing needs that this scenario does not require."],
        C: ["Spot Instance", "Spot can be interrupted, so it does not meet the requirement."],
        D: ["On-Demand Instance", "On-Demand suits short-term usage without a long-term commitment or the capacity interruptions characteristic of Spot."],
      },
    },
    highlights: {
      "pt-BR": ["apenas sete horas", "sem aceitar interrupções de capacidade Spot", "mais econômica"],
      en: ["only seven hours", "cannot tolerate Spot capacity interruptions", "most cost-effective"],
    },
  },
  14: {
    en: {
      prompt: "Which service or feature can explicitly block traffic to a specific port in subnets that contain Amazon EC2 instances?",
      options: {
        A: ["AWS Direct Connect", "Direct Connect provides dedicated connectivity, rather than rules for blocking traffic by port."],
        B: ["Amazon VPC peering connections", "Peering provides connectivity between VPCs, rather than port filtering."],
        C: ["Network ACL", "Network ACLs control traffic at the subnet level with explicit allow and deny rules. They are stateless."],
        D: ["Amazon Route 53", "Route 53 provides DNS and DNS-based routing, rather than port filtering."],
      },
    },
    highlights: {
      "pt-BR": ["bloquear explicitamente", "porta específica", "em sub-redes"],
      en: ["explicitly block traffic", "a specific port", "in subnets"],
    },
  },
  15: {
    en: {
      prompt: "A company wants to improve the availability and global performance of its applications hosted on AWS. Which service should it use?",
      options: {
        A: ["Amazon Connect", "Amazon Connect provides a cloud contact center."],
        B: ["AWS Global Accelerator", "Global Accelerator uses the AWS global network to direct connections to suitable healthy endpoints, improving availability and performance."],
        C: ["AWS Storage Gateway", "Storage Gateway integrates on-premises storage with cloud storage."],
        D: ["Amazon Lightsail", "Lightsail simplifies application hosting but does not provide the global acceleration requested."],
      },
    },
    highlights: {
      "pt-BR": ["disponibilidade e o desempenho global"],
      en: ["availability and global performance"],
    },
  },
  16: {
    en: {
      prompt: "A company is migrating an application to AWS. Which control will be AWS's responsibility after the migration?",
      options: {
        A: ["Maintain physical and environmental controls.", "AWS maintains the physical and environmental controls for the infrastructure that operates its services."],
        B: ["Patch customer-owned applications.", "Customers maintain and patch their own applications."],
        C: ["Patch the EC2 guest operating system.", "For EC2 instances, the customer is responsible for the guest operating system."],
        D: ["Identify and protect personally identifiable information (PII).", "Customers classify and protect the data they put in the cloud, using the appropriate tools."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade da AWS", "após a migração"],
      en: ["AWS's responsibility", "after the migration"],
    },
  },
  17: {
    en: {
      prompt: "A company needs a relational database to record orders from new customers on a website. Which service meets this requirement?",
      options: {
        A: ["Amazon Aurora", "Aurora is a MySQL- and PostgreSQL-compatible relational database suited to transactional applications."],
        B: ["Amazon DynamoDB", "DynamoDB is a key-value and document NoSQL database."],
        C: ["Amazon Redshift", "Redshift is a data warehouse for analyzing large datasets, not for the transactional recording described here."],
        D: ["Amazon Neptune", "Neptune is a graph database for highly connected data."],
      },
    },
    highlights: {
      "pt-BR": ["banco de dados relacional", "registrar os pedidos de novos clientes"],
      en: ["relational database", "record orders from new customers"],
    },
  },
  18: {
    en: {
      prompt: "Which security mechanisms can control network traffic to resources in a VPC?",
      options: {
        A: ["Elastic network interface", "An elastic network interface is a virtual network card, rather than a filtering policy."],
        B: ["Security group", "Security groups control traffic for their associated resources. They are stateful and use allow rules."],
        C: ["Route table", "Route tables determine traffic destinations. They do not replace firewalls."],
        D: ["Network ACL", "Network ACLs control inbound and outbound subnet traffic with allow and deny rules."],
        E: ["VPC Flow Logs", "Flow Logs records information about traffic but does not block it."],
      },
    },
    highlights: {
      "pt-BR": ["mecanismos de segurança", "controlar o tráfego de rede"],
      en: ["security mechanisms", "control network traffic"],
    },
  },
  19: {
    en: {
      prompt: "Which hybrid storage service lets on-premises applications use storage in the AWS Cloud?",
      options: {
        A: ["AWS Direct Connect", "Direct Connect provides dedicated network connectivity, rather than a hybrid storage interface."],
        B: ["AWS Storage Gateway", "Storage Gateway connects on-premises applications to cloud storage through file, volume, or tape interfaces, with caching features that depend on the gateway type."],
        C: ["AWS Backup", "AWS Backup centralizes backup policies and operations. It is not the storage interface requested here."],
        D: ["Amazon Connect", "Amazon Connect is a contact center service."],
      },
    },
    highlights: {
      "pt-BR": ["armazenamento híbrido", "aplicações on-premises"],
      en: ["hybrid storage", "on-premises applications"],
    },
  },
  20: {
    en: {
      prompt: "Which service lets you provision infrastructure as code using JSON or YAML templates?",
      options: {
        A: ["AWS CodeBuild", "CodeBuild compiles code, runs tests, and produces artifacts. A build can call other tools, but CodeBuild is not the infrastructure template service."],
        B: ["AWS Organizations", "Organizations manages multiple AWS accounts."],
        C: ["AWS Config", "Config records and evaluates resource configurations."],
        D: ["AWS CloudFormation", "CloudFormation provisions and updates resources described in infrastructure-as-code templates."],
      },
    },
    highlights: {
      "pt-BR": ["infraestrutura como código", "modelos JSON ou YAML"],
      en: ["infrastructure as code", "JSON or YAML templates"],
    },
  },
  21: {
    en: {
      prompt: "A company wants to find a partner to help it build and deploy a cloud environment. Which resource should it use?",
      options: {
        A: ["AWS Partner Network", "The AWS Partner Network brings together companies that help plan, migrate, and deploy solutions."],
        B: ["AWS Trusted Advisor", "Trusted Advisor checks AWS environments and makes recommendations. It is not a partner directory."],
        C: ["AWS Support", "AWS Support provides assistance and guidance according to the plan. It is not a partner search resource."],
        D: ["AWS Cloud Development Kit (AWS CDK)", "CDK lets you define infrastructure in programming languages, rather than find companies to implement it."],
      },
    },
    highlights: {
      "pt-BR": ["encontrar um parceiro", "criar e implantar um ambiente na nuvem"],
      en: ["find a partner", "build and deploy a cloud environment"],
    },
  },
  22: {
    en: {
      prompt: "A company wants to deploy duplicate infrastructure quickly in another AWS Region for global redundancy. Which service meets this requirement?",
      options: {
        A: ["AWS Config", "Config records and evaluates configurations, but it does not deploy the infrastructure."],
        B: ["Amazon API Gateway", "API Gateway creates and manages APIs."],
        C: ["AWS CloudFormation", "CloudFormation lets you reuse templates to deploy resources consistently across Regions."],
        D: ["Amazon Route 53", "Route 53 can direct users to another Region but does not deploy that Region's infrastructure."],
      },
    },
    highlights: {
      "pt-BR": ["implantar rapidamente uma infraestrutura duplicada", "outra Região AWS", "redundância global"],
      en: ["deploy duplicate infrastructure quickly", "another AWS Region", "global redundancy"],
    },
  },
  23: {
    en: {
      prompt: "A company wants to compare the costs of its on-premises infrastructure with the costs of running it on AWS. Which option provides this analysis?",
      options: {
        A: ["Use Migration Evaluator.", "Migration Evaluator helps build a business case by comparing the current environment with alternatives on AWS."],
        B: ["Review the shared responsibility model.", "The shared responsibility model describes security responsibilities."],
        C: ["Audit only software and hardware licensing costs.", "Licensing is one part of the costs, but auditing it on its own does not provide the full comparison."],
        D: ["Analyze the AWS Well-Architected Framework.", "Well-Architected guides architecture decisions. It is not a migration cost assessment tool."],
      },
    },
    highlights: {
      "pt-BR": ["comparar os custos", "infraestrutura on-premises", "executá-la na AWS"],
      en: ["compare the costs", "on-premises infrastructure", "running it on AWS"],
    },
  },
  24: {
    en: {
      prompt: "A global business application on EC2 requires the greatest redundancy and fault tolerance among the options below. How should the instances be distributed?",
      options: {
        A: ["Across several Availability Zones in one Region.", "Multiple zones protect against a zone failure but do not provide the cross-Region isolation of option B."],
        B: ["Across several Availability Zones in two Regions.", "Distributing resources across zones and Regions provides the greatest fault isolation among these options. The application still requires a suitable data and failover strategy."],
        C: ["With several network interfaces in unspecified subnets.", "Multiple interfaces do not guarantee distribution across zones. Interfaces attached to an instance are in the same zone as the instance."],
        D: ["In a single Availability Zone in one Region.", "A single zone leaves the application exposed if that zone is unavailable."],
      },
    },
    highlights: {
      "pt-BR": ["comercial global", "maior redundância e tolerância a falhas"],
      en: ["global business application", "greatest redundancy and fault tolerance"],
    },
  },
  25: {
    en: {
      prompt: "Which service should be used to run a self-managed relational database?",
      options: {
        A: ["Amazon Route 53", "Route 53 provides DNS, domain registration, and health checks."],
        B: ["Amazon ElastiCache", "ElastiCache provides an in-memory data store, often used as a cache."],
        C: ["Amazon DynamoDB", "DynamoDB is a managed NoSQL database."],
        D: ["Amazon EC2", "On EC2, customers can install and administer their own relational databases and are responsible for managing the system and database."],
      },
    },
    highlights: {
      "pt-BR": ["banco de dados relacional", "autogerenciado"],
      en: ["self-managed", "relational database"],
    },
  },
  26: {
    en: {
      prompt: "Which service helps collect, process, and analyze real-time streaming data, such as logs, transactions, and application events?",
      options: {
        A: ["Amazon Kinesis", "Kinesis provides streaming data services. Kinesis Data Streams ingests events for real-time processing."],
        B: ["Amazon Athena", "Athena queries data with SQL, primarily in S3. It is not the streaming ingestion service requested here."],
        C: ["Amazon Redshift", "Redshift focuses on analytics and supports streaming ingestion integrations. Kinesis is the option focused on collecting data streams in this question."],
        D: ["AWS Direct Connect", "Direct Connect provides connectivity, rather than streaming data processing."],
      },
    },
    highlights: {
      "pt-BR": ["coletar, processar e analisar", "dados de streaming em tempo real"],
      en: ["collect, process, and analyze", "real-time streaming data"],
    },
  },
  27: {
    en: {
      prompt: "Which service lets you use dedicated hardware security modules (HSMs) on AWS to meet data security requirements?",
      options: {
        A: ["AWS CloudHSM", "CloudHSM provides dedicated HSMs for cryptographic operations and customer control of keys."],
        B: ["AWS Key Management Service (AWS KMS)", "KMS manages keys and uses HSMs to protect them but does not provide the dedicated devices requested by the customer."],
        C: ["AWS Directory Service", "Directory Service provides directory services such as managed Microsoft Active Directory."],
        D: ["AWS Secrets Manager", "Secrets Manager stores and manages secrets, including rotation where the integration supports it."],
      },
    },
    highlights: {
      "pt-BR": ["módulos de segurança de hardware (HSMs) dedicados", "requisitos de segurança de dados"],
      en: ["dedicated hardware security modules (HSMs)", "data security requirements"],
    },
  },
  28: {
    en: {
      prompt: "Which option describes a best practice you can implement using AWS IAM?",
      options: {
        A: ["Generate access keys for every IAM user.", "Avoid creating long-term credentials without a need for them. Prefer federated access and temporary credentials when possible."],
        B: ["Store long-term credentials on EC2 instances.", "On EC2, use IAM roles and temporary credentials instead of storing long-term keys."],
        C: ["Disable console access for all users.", "Access should meet each identity's needs. Disabling console access for everyone does not demonstrate least privilege."],
        D: ["Grant only the permissions needed to perform a specific task.", "Least privilege grants only the actions and resources required for the intended tasks."],
      },
    },
    highlights: {
      "pt-BR": ["prática recomendada", "implementada usando o AWS IAM"],
      en: ["best practice", "implement using AWS IAM"],
    },
  },
  29: {
    en: {
      prompt: "Which serverless compute engine runs containers with Amazon ECS or Amazon EKS without the customer provisioning or managing instances on EC2?",
      note: "The prompt and explanation reflect that AWS Batch can also run jobs on Fargate. Batch does not always require EC2.",
      options: {
        A: ["AWS Elastic Beanstalk", "Elastic Beanstalk manages application deployment and can use containers, but it is not the serverless compute engine requested here."],
        B: ["Amazon Lightsail", "Lightsail provides simplified hosting and container services, but it is not the ECS and EKS execution engine requested here."],
        C: ["AWS Batch", "Batch schedules and manages batch jobs. It can use Fargate or EC2. Fargate is the serverless compute engine."],
        D: ["AWS Fargate", "Fargate provides serverless compute for containers and removes the need to administer EC2 instances."],
      },
    },
    highlights: {
      "pt-BR": ["computação sem servidor", "executa contêineres com Amazon ECS ou Amazon EKS", "sem que o cliente provisione ou gerencie instâncias"],
      en: ["serverless compute engine", "runs containers with Amazon ECS or Amazon EKS", "without the customer provisioning or managing instances"],
    },
  },
  30: {
    en: {
      prompt: "A company needs to establish an AWS Site-to-Site VPN. Which gateway among these options can terminate the connection on AWS?",
      options: {
        A: ["Internet gateway", "An internet gateway provides internet access to VPC resources and does not terminate the VPN requested here."],
        B: ["Virtual private gateway", "A virtual private gateway can be the AWS endpoint for Site-to-Site VPN. Transit Gateway is also supported but is not one of the options."],
        C: ["AWS Direct Connect gateway", "Direct Connect uses dedicated connectivity. Its gateway is not the VPN endpoint in this question."],
        D: ["NAT gateway", "NAT lets private resources make outbound connections. It does not terminate Site-to-Site VPN tunnels."],
      },
    },
    highlights: {
      "pt-BR": ["AWS Site-to-Site VPN", "terminar essa conexão na AWS"],
      en: ["AWS Site-to-Site VPN", "terminate the connection on AWS"],
    },
  },
  31: {
    en: {
      prompt: "Which service provides on-demand downloads of AWS security and compliance documents?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor checks an environment and recommends improvements."],
        B: ["Amazon Inspector", "Inspector identifies software vulnerabilities and network exposure in supported workloads."],
        C: ["AWS Artifact", "Artifact provides reports and documents about AWS security and compliance controls."],
        D: ["AWS Directory Service", "Directory Service provides directory features, rather than compliance reports."],
      },
    },
    highlights: {
      "pt-BR": ["downloads sob demanda", "documentos de segurança e conformidade"],
      en: ["on-demand downloads", "security and compliance documents"],
    },
  },
  32: {
    en: {
      prompt: "Which service can inspect HTTP requests and block SQL injection attack patterns?",
      options: {
        A: ["Security groups", "Security groups filter network traffic but do not inspect HTTP content for SQL injection."],
        B: ["Network ACLs", "Network ACLs filter subnet traffic by network criteria, not by SQL content in requests."],
        C: ["AWS WAF", "WAF can apply rules that inspect web requests and block SQL injection patterns. The application still needs safe database access practices."],
        D: ["IAM policies", "IAM controls permissions for identities and actions in AWS services, rather than filtering web requests by content."],
      },
    },
    highlights: {
      "pt-BR": ["inspecionar solicitações HTTP", "bloquear padrões de ataque de injeção SQL"],
      en: ["inspect HTTP requests", "block SQL injection attack patterns"],
    },
  },
  33: {
    en: {
      prompt: "Which service lets you evaluate, audit, and track changes to resource configurations on AWS?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor recommends improvements based on best practice checks."],
        B: ["Amazon Inspector", "Inspector identifies vulnerabilities and network exposure in supported workloads."],
        C: ["AWS Config", "Config records resource configurations and their change history. It can also evaluate compliance with rules."],
        D: ["Amazon GuardDuty", "GuardDuty detects threats and suspicious activity. It does not replace the configuration history provided by Config."],
      },
    },
    highlights: {
      "pt-BR": ["avaliar, auditar e acompanhar mudanças", "configurações dos recursos"],
      en: ["evaluate, audit, and track changes", "resource configurations"],
    },
  },
  34: {
    en: {
      prompt: "Which service can be used to deploy and manage web applications on AWS?",
      options: {
        A: ["AWS Elastic Beanstalk", "Elastic Beanstalk simplifies deploying and managing applications and their infrastructure resources."],
        B: ["AWS Control Tower", "Control Tower sets up and governs a multi-account environment."],
        C: ["AWS Config", "Config tracks and evaluates resource configurations."],
        D: ["Amazon Kinesis Data Streams", "Kinesis Data Streams ingests streaming data for processing."],
      },
    },
    highlights: {
      "pt-BR": ["implantar e gerenciar", "aplicações web"],
      en: ["deploy and manage", "web applications"],
    },
  },
  35: {
    en: {
      prompt: "Which controls are shared by both parties under the AWS shared responsibility model?",
      options: {
        A: ["Patch management", "AWS patches the infrastructure it operates. Customers patch the layers they manage, such as their applications and EC2 guest operating systems."],
        B: ["Zone security", "Organizing and separating data into security zones is a customer-specific control."],
        C: ["Configuration management", "AWS configures its infrastructure devices. Customers configure the systems, data, and applications they manage."],
        D: ["Environmental controls", "Data center environmental controls are inherited from AWS."],
        E: ["Physical security controls", "Data center physical security is a control inherited from AWS."],
      },
    },
    highlights: {
      "pt-BR": ["controles compartilhados"],
      en: ["shared by both parties"],
    },
  },
  36: {
    en: {
      prompt: "Which benefit of pay-as-you-go pricing lets you replace upfront infrastructure investments with usage-based expenses?",
      options: {
        A: ["Reduce variable costs", "The requested benefit is replacing fixed costs with variable costs. Usage and pricing determine the variable expense."],
        B: ["Reduce fixed costs", "Paying for usage reduces the need to invest in your own physical capacity upfront."],
        C: ["Require upfront payment for AWS services", "Paying upfront is not a requirement of pay-as-you-go pricing."],
        D: ["Apply only to EC2, S3, and RDS", "The model is available for many AWS services, beyond these three."],
      },
    },
    highlights: {
      "pt-BR": ["trocar investimentos antecipados em infraestrutura", "despesas de consumo"],
      en: ["replace upfront infrastructure investments", "usage-based expenses"],
    },
  },
  37: {
    en: {
      prompt: "Which services can provide network connectivity between an on-premises network and a VPC?",
      options: {
        A: ["Amazon Connect", "Despite its name, Amazon Connect is a contact center service."],
        B: ["AWS Direct Connect", "Direct Connect establishes dedicated connectivity between an on-premises environment and AWS."],
        C: ["AWS Data Exchange", "Data Exchange lets you find and use third-party data."],
        D: ["AWS VPN", "Site-to-Site VPN can connect an on-premises network to AWS through encrypted tunnels."],
        E: ["Amazon Route 53", "Route 53 provides DNS, rather than a network connection between these environments."],
      },
    },
    highlights: {
      "pt-BR": ["conectividade", "entre uma rede on-premises e uma VPC"],
      en: ["network connectivity", "between an on-premises network and a VPC"],
    },
  },
  38: {
    en: {
      prompt: "Which tasks are AWS's responsibility under the shared responsibility model?",
      options: {
        A: ["Patch Elastic Load Balancing infrastructure.", "AWS maintains and patches the infrastructure for this managed load balancing service."],
        B: ["Configure an S3 bucket to allow public access.", "Customers define their bucket policies and access configurations."],
        C: ["Determine which services can access a DynamoDB table.", "Customers define access permissions for their data and resources."],
        D: ["Control physical access to AWS data centers.", "AWS controls physical access to the facilities that run its infrastructure."],
        E: ["Configure IAM users with least privilege.", "Customers configure their identities and permissions, including least privilege."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade da AWS"],
      en: ["AWS's responsibility"],
    },
  },
  39: {
    en: {
      prompt: "A company without a data center needs to connect employees' laptops directly and securely to AWS resources. Which service meets this requirement?",
      options: {
        A: ["AWS Client VPN", "Client VPN lets user devices connect securely using a VPN client."],
        B: ["AWS Direct Connect", "Direct Connect establishes dedicated connectivity from an on-premises network, rather than a VPN session per laptop."],
        C: ["AWS Site-to-Site VPN", "Site-to-Site VPN connects networks through a gateway device, rather than individual users as in this scenario."],
        D: ["Amazon Connect", "Amazon Connect is a contact center service."],
      },
    },
    highlights: {
      "pt-BR": ["sem data center", "laptops dos funcionários", "diretamente e com segurança"],
      en: ["without a data center", "employees' laptops", "directly and securely"],
    },
  },
  40: {
    en: {
      prompt: "A company is developing a mobile application that needs a high-performance NoSQL database. Which services are NoSQL database options?",
      options: {
        A: ["Amazon Aurora", "Aurora is a relational database compatible with MySQL and PostgreSQL."],
        B: ["Amazon DynamoDB", "DynamoDB is a managed NoSQL key-value and document database with built-in scaling."],
        C: ["Amazon RDS", "RDS manages relational databases."],
        D: ["Amazon DocumentDB (with MongoDB compatibility)", "DocumentDB is a managed document database compatible with MongoDB APIs."],
        E: ["Amazon Redshift", "Redshift is an analytical data warehouse, rather than the NoSQL database requested here."],
      },
    },
    highlights: {
      "pt-BR": ["aplicativo móvel", "banco NoSQL de alto desempenho"],
      en: ["mobile application", "high-performance NoSQL database"],
    },
  },
  41: {
    en: {
      prompt: "After a merger, a company wants to review its inherited architecture against cost, security, and performance best practices. Which tool should it use?",
      options: {
        A: ["AWS Cost Explorer", "Cost Explorer analyzes costs and usage but does not conduct the broad architectural review requested here."],
        B: ["AWS Well-Architected Tool", "Well-Architected Tool guides reviews of workloads against AWS pillars and best practices."],
        C: ["AWS Compute Optimizer", "Compute Optimizer recommends resource configurations based on metrics, without covering the entire architecture security review."],
        D: ["AWS Config", "Config records configurations and evaluates rules. It does not replace a pillar-based architecture review."],
      },
    },
    highlights: {
      "pt-BR": ["revisar a arquitetura herdada", "práticas recomendadas de custos, segurança e desempenho"],
      en: ["review its inherited architecture", "cost, security, and performance best practices"],
    },
  },
  42: {
    en: {
      prompt: "Which service adds speech-to-text conversion to applications?",
      options: {
        A: ["Amazon Textract", "Textract extracts text and data from documents, forms, and tables."],
        B: ["Amazon Comprehend", "Comprehend analyzes natural language in text, including entities and sentiment."],
        C: ["Amazon Transcribe", "Transcribe recognizes speech and converts audio to text."],
        D: ["Amazon Polly", "Polly does the reverse by converting text to speech."],
      },
    },
    highlights: {
      "pt-BR": ["conversão de fala em texto"],
      en: ["speech-to-text conversion"],
    },
  },
  43: {
    en: {
      prompt: "Which service lets you decouple components and scale applications using message queues?",
      options: {
        A: ["AWS Outposts", "Outposts brings AWS infrastructure and services to customer premises."],
        B: ["Amazon Simple Email Service (Amazon SES)", "SES sends and receives email."],
        C: ["Amazon S3", "S3 stores objects. It is not the queue service requested here."],
        D: ["Amazon Simple Queue Service (Amazon SQS)", "SQS provides managed queues to decouple producers and consumers and let them process work independently."],
      },
    },
    highlights: {
      "pt-BR": ["desacoplar componentes", "filas de mensagens"],
      en: ["decouple components", "message queues"],
    },
  },
  44: {
    en: {
      prompt: "An application running on EC2 needs to write to an S3 bucket without long-term credentials. Which feature should it use?",
      options: {
        A: ["Amazon Cognito", "Cognito handles application user identity. It is not the identity mechanism for this instance."],
        B: ["IAM role attached to the instance through an instance profile", "An IAM role delivered through an instance profile supplies temporary credentials to EC2. Its policy should allow only the required actions and bucket."],
        C: ["IAM user access key", "IAM user access keys are long-term credentials."],
        D: ["AWS Shield", "Shield protects against DDoS attacks. It does not grant permission to write to S3."],
      },
    },
    highlights: {
      "pt-BR": ["gravar em um bucket S3", "sem credenciais de longo prazo"],
      en: ["write to an S3 bucket", "without long-term credentials"],
    },
  },
  45: {
    en: {
      prompt: "A web application on EC2 must automatically adjust the number of instances based on customer demand. Which feature should it use?",
      options: {
        A: ["AWS Compute Optimizer", "Compute Optimizer recommends configurations. It is not the mechanism that automatically adjusts the fleet."],
        B: ["Amazon EC2 Capacity Reservations", "Capacity Reservations reserve capacity in a zone. They do not change the number of instances in response to demand."],
        C: ["Amazon Lightsail", "Lightsail provides simplified hosting. It is not the EC2 fleet scaling mechanism requested here."],
        D: ["Amazon EC2 Auto Scaling", "EC2 Auto Scaling adds or removes instances from a group based on policies, schedules, and configured limits."],
      },
    },
    highlights: {
      "pt-BR": ["ajustar automaticamente a quantidade de instâncias", "conforme a demanda dos clientes"],
      en: ["automatically adjust the number of instances", "based on customer demand"],
    },
  },
  46: {
    en: {
      prompt: "Which service distributes traffic across healthy targets and automatically adjusts its own capacity to balance traffic as demand increases?",
      note: "The prompt and explanation distinguish load balancer capacity (ELB) from the number of instances (EC2 Auto Scaling).",
      options: {
        A: ["AWS CodePipeline", "CodePipeline automates software delivery stages, rather than balancing traffic."],
        B: ["AWS Direct Connect", "Direct Connect provides a dedicated connection, rather than application load balancing."],
        C: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block storage, rather than traffic load balancing."],
        D: ["Elastic Load Balancing (ELB)", "ELB distributes traffic and scales the capacity of the load balancer. Use EC2 Auto Scaling to add or remove EC2 instances."],
      },
    },
    highlights: {
      "pt-BR": ["distribui tráfego entre destinos saudáveis", "ajusta automaticamente sua própria capacidade"],
      en: ["distributes traffic across healthy targets", "automatically adjusts its own capacity"],
    },
  },
  47: {
    en: {
      prompt: "A company needs block storage for the operating system and files of an application on EC2. Which service meets this requirement?",
      options: {
        A: ["Amazon Elastic File System (Amazon EFS)", "EFS provides a shared file system, rather than an EC2 operating system boot volume."],
        B: ["Amazon S3", "S3 stores objects and does not provide an EC2 boot volume."],
        C: ["Amazon Elastic Block Store (Amazon EBS)", "EBS provides block volumes that can store the operating system and application data."],
        D: ["AWS Backup", "Backup manages backups, rather than the volume an instance runs from."],
      },
    },
    highlights: {
      "pt-BR": ["armazenamento em blocos", "sistema operacional e os arquivos"],
      en: ["block storage", "operating system and files"],
    },
  },
  48: {
    en: {
      prompt: "A company hosts a website on EC2 and wants to reduce latency when accessing content for users around the world. Which service should it use?",
      options: {
        A: ["AWS Elastic Beanstalk", "Elastic Beanstalk simplifies deployment and management, but it does not provide a global CDN."],
        B: ["AWS Outposts", "Outposts provides AWS resources at customer premises to meet local requirements."],
        C: ["AWS CloudFormation", "CloudFormation provisions infrastructure from templates. It does not deliver content through edge locations."],
        D: ["Amazon CloudFront", "CloudFront is a CDN that delivers content through a global network of edge locations, bringing the content closer to users."],
      },
    },
    highlights: {
      "pt-BR": ["reduzir a latência de acesso ao conteúdo", "usuários globais"],
      en: ["reduce latency when accessing content", "users around the world"],
    },
  },
  49: {
    en: {
      prompt: "Which of the following mechanisms help protect credentials and authentication for IAM users?",
      options: {
        A: ["Deploy Amazon Rekognition.", "Rekognition analyzes images and video. It does not protect IAM credentials."],
        B: ["Configure a strong password policy and expiration rules required by the organization.", "An IAM password policy can require password complexity and, where applicable, expiration. For people, AWS recommends federated access and temporary credentials whenever possible."],
        C: ["Block access with security groups.", "Security groups filter traffic for associated resources. They do not define IAM authentication policy."],
        D: ["Use AWS Shield protection features.", "Shield provides DDoS protection, rather than IAM password protection."],
        E: ["Use multi-factor authentication (MFA).", "MFA adds an authentication factor beyond the password, reducing the risk of access with a compromised password."],
      },
    },
    highlights: {
      "pt-BR": ["proteger as credenciais e a autenticação", "usuários IAM"],
      en: ["protect credentials and authentication", "IAM users"],
    },
  },
  50: {
    en: {
      prompt: "Which services can establish connectivity between an on-premises network and the AWS Cloud?",
      options: {
        A: ["AWS Transit Gateway", "Transit Gateway is a hub that can accept VPN and Direct Connect connections. On its own, without one of those mechanisms, it does not provide the link from the on-premises network."],
        B: ["AWS VPN", "Site-to-Site VPN establishes encrypted tunnels between the on-premises network and AWS."],
        C: ["Amazon Connect", "Amazon Connect provides a contact center, rather than connectivity between networks."],
        D: ["Amazon S3", "S3 provides object storage."],
        E: ["AWS Direct Connect", "Direct Connect provides dedicated connectivity between on-premises infrastructure and AWS."],
      },
    },
    highlights: {
      "pt-BR": ["estabelecer conectividade", "de uma rede local com a nuvem AWS"],
      en: ["establish connectivity", "between an on-premises network and the AWS Cloud"],
    },
  },
  51: {
    en: {
      prompt: "Which service reduces latency when delivering static websites by using edge locations around the world?",
      options: {
        A: ["AWS Lambda", "Lambda runs code. On its own, it is not a content delivery network."],
        B: ["Amazon S3 Transfer Acceleration", "S3 Transfer Acceleration speeds up transfers to and from S3 buckets. It does not replace a CDN for the website."],
        C: ["AWS Data Exchange", "Data Exchange provides access to third-party data."],
        D: ["Amazon CloudFront", "CloudFront delivers website content through a global network of edge locations."],
      },
    },
    highlights: {
      "pt-BR": ["reduz a latência", "sites estáticos", "locais de borda em todo o mundo"],
      en: ["reduces latency", "static websites", "edge locations around the world"],
    },
  },
  52: {
    en: {
      prompt: "Under the shared responsibility model, which activities are the customer's responsibility?",
      options: {
        A: ["Maintain AWS data center environmental controls.", "AWS maintains its data centers' environmental controls."],
        B: ["Train AWS data center staff.", "AWS trains and manages the teams that operate its facilities."],
        C: ["Create and configure network ACLs.", "Customers configure their network controls, including ACLs and security groups."],
        D: ["Encrypt data on the client side.", "Customers manage encryption performed by their applications before sending data to the cloud."],
        E: ["Patch Amazon RDS operating system components.", "AWS maintains the underlying operating system for the managed RDS service."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade do cliente"],
      en: ["the customer's responsibility"],
    },
  },
  53: {
    en: {
      prompt: "Which service provides data visualization so analysts can create dashboards and business intelligence insights?",
      options: {
        A: ["AWS X-Ray", "X-Ray traces requests in distributed applications for analysis and troubleshooting."],
        B: ["Amazon QuickSight (now AWS Quick Sight)", "QuickSight provides business intelligence, data visualization, and dashboards."],
        C: ["Amazon Rekognition", "Rekognition analyzes images and videos."],
        D: ["Amazon Comprehend", "Comprehend extracts natural language insights from text."],
      },
    },
    highlights: {
      "pt-BR": ["visualização de dados", "painéis e informações de business intelligence"],
      en: ["data visualization", "dashboards and business intelligence insights"],
    },
  },
  54: {
    en: {
      prompt: "Which feature can grant specific users read and write permissions on an S3 bucket?",
      options: {
        A: ["IAM policies", "IAM policies can grant specific identities actions on buckets and objects, subject to other applicable policies and denies."],
        B: ["Network ACL", "Network ACLs filter subnet traffic. They do not manage user permissions on buckets."],
        C: ["AWS Key Management Service (AWS KMS)", "KMS controls cryptographic keys and their use. It does not replace bucket access permissions."],
        D: ["Security groups", "Security groups filter traffic for associated resources. They do not authorize users to read S3 objects."],
      },
    },
    highlights: {
      "pt-BR": ["usuários específicos", "permissões de leitura e gravação"],
      en: ["specific users", "read and write permissions"],
    },
  },
  55: {
    en: {
      prompt: "A company wants guidance and best practices for key stakeholders leading its cloud adoption and migration. Which framework should it use?",
      options: {
        A: ["AWS Support", "Support provides assistance according to the plan. It is not the organizational transformation framework requested here."],
        B: ["AWS Cloud Adoption Framework (AWS CAF)", "CAF guides transformation through the Business, People, Governance, Platform, Security, and Operations perspectives."],
        C: ["Amazon Connect", "Amazon Connect is a contact center service."],
        D: ["AWS Well-Architected Framework", "Well-Architected guides workload design and operation. CAF addresses this question's organizational focus."],
      },
    },
    highlights: {
      "pt-BR": ["principais stakeholders", "adoção e migração para a nuvem"],
      en: ["key stakeholders", "cloud adoption and migration"],
    },
  },
  56: {
    en: {
      prompt: "Which service helps identify the user who terminated an EC2 instance yesterday?",
      options: {
        A: ["Amazon CloudWatch", "CloudWatch collects metrics, logs, and alarms. CloudTrail provides the API call history requested here."],
        B: ["AWS CloudTrail", "CloudTrail records account activity events, so you can look up the identity and API call that terminated the instance."],
        C: ["AWS Trusted Advisor", "Trusted Advisor recommends improvements but does not provide this history of calls."],
        D: ["Amazon Inspector", "Inspector identifies vulnerabilities. It is not a record of user actions."],
      },
    },
    highlights: {
      "pt-BR": ["identificar o usuário", "encerrou uma instância EC2 ontem"],
      en: ["identify the user", "terminated an EC2 instance yesterday"],
    },
  },
  57: {
    en: {
      prompt: "Which service helps protect applications on AWS from distributed denial-of-service (DDoS) attacks?",
      options: {
        A: ["AWS Shield", "Shield provides managed DDoS protection for supported resources and integrations."],
        B: ["AWS Auto Scaling", "Auto Scaling adjusts capacity but does not replace specific DDoS protection."],
        C: ["Amazon GuardDuty", "GuardDuty detects threats and suspicious activity. It is not the service designed specifically for DDoS protection."],
        D: ["Amazon Inspector", "Inspector identifies software vulnerabilities and network exposure."],
      },
    },
    highlights: {
      "pt-BR": ["proteger aplicações", "ataques distribuídos de negação de serviço (DDoS)"],
      en: ["protect applications", "distributed denial-of-service (DDoS) attacks"],
    },
  },
  58: {
    en: {
      prompt: "A company wants guidance on managing cloud transformation risks and reducing its overall risk profile. Which AWS CAF perspective meets this objective?",
      options: {
        A: ["Business", "Business aligns cloud investments with organizational outcomes."],
        B: ["Governance", "Governance coordinates initiatives and investments and includes managing transformation risks."],
        C: ["Operations", "Operations focuses on service delivery, health, and operational efficiency."],
        D: ["Security", "Security protects data and workloads. Managing overall transformation risk is the focus of Governance."],
      },
    },
    highlights: {
      "pt-BR": ["gerenciar riscos da transformação para a nuvem", "perfil geral de risco"],
      en: ["managing cloud transformation risks", "overall risk profile"],
    },
  },
  59: {
    en: {
      prompt: "Which task is AWS's responsibility under the shared responsibility model?",
      options: {
        A: ["Update a customer's network ACLs to block vulnerable ports.", "Customers define and maintain their subnet ACL rules."],
        B: ["Update the firmware of underlying EC2 physical hosts.", "AWS maintains the physical hosts and firmware of the infrastructure that runs EC2."],
        C: ["Update a customer's security group rules.", "Customers define the security group rules for their resources."],
        D: ["Patch the guest operating system of EC2 instances.", "Customers maintain the EC2 guest operating system and can use tools such as Systems Manager."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade da AWS"],
      en: ["AWS's responsibility"],
    },
  },
  60: {
    en: {
      prompt: "A company wants to avoid long-term commitments and trade fixed costs for variable costs. Which AWS value proposition directly addresses this requirement?",
      options: {
        A: ["Economies of scale", "Economies of scale result from aggregate usage across many customers. They are not the name of the consumption model requested here."],
        B: ["Cost optimization", "Cost optimization means delivering value at an appropriate cost. The question asks for a payment model."],
        C: ["Volume discounts", "Volume discounts depend on how much is consumed in eligible services."],
        D: ["Pay-as-you-go pricing", "Pay-as-you-go pricing lets customers pay for usage instead of investing in their own capacity upfront."],
      },
    },
    highlights: {
      "pt-BR": ["evitar compromissos de longo prazo", "trocar custos fixos por variáveis"],
      en: ["avoid long-term commitments", "trade fixed costs for variable costs"],
    },
  },
  61: {
    en: {
      prompt: "Which feature can share Reserved Instance discount benefits across accounts in an organization when sharing is enabled?",
      options: {
        A: ["AWS Organizations consolidated billing", "Consolidated billing can apply discount benefits across eligible accounts in the organization according to sharing preferences."],
        B: ["IAM cross-account roles", "Cross-account roles grant access to resources. They do not automatically share billing benefits."],
        C: ["AWS Compute Optimizer enabled in every account", "Compute Optimizer recommends configurations. It does not distribute discounts across accounts."],
        D: ["AWS Cost Explorer enabled in every account", "Cost Explorer analyzes costs. Sharing depends on the organization's billing settings."],
      },
    },
    highlights: {
      "pt-BR": ["compartilhar os benefícios de desconto", "entre contas de uma organização", "quando o compartilhamento está habilitado"],
      en: ["share Reserved Instance discount benefits", "across accounts in an organization", "when sharing is enabled"],
    },
  },
  62: {
    en: {
      prompt: "How can a company separate costs and achieve strong resource isolation between production and non-production?",
      options: {
        A: ["Use different AWS accounts for production and non-production.", "Separate accounts isolate resources and identify each environment's expenses while allowing consolidated billing."],
        B: ["Use CloudWatch to monitor service usage.", "CloudWatch monitors resources but does not create the account isolation requested here."],
        C: ["Create distinct IAM roles for the workloads.", "IAM roles control permissions. They do not separate billing between environments."],
        D: ["Use EC2 only in non-production and other services in production.", "Choosing different services does not guarantee full cost separation and can make the environments less comparable."],
      },
    },
    highlights: {
      "pt-BR": ["separar os custos", "forte isolamento de recursos", "entre produção e não produção"],
      en: ["separate costs", "strong resource isolation", "between production and non-production"],
    },
  },
  63: {
    en: {
      prompt: "Which service lets you use customer managed keys to encrypt CloudTrail log files stored in S3?",
      options: {
        A: ["AWS Key Management Service (AWS KMS)", "CloudTrail can use SSE-KMS to encrypt its log files with a KMS key and control use of that key."],
        B: ["AWS Certificate Manager", "Certificate Manager manages TLS certificates. It does not encrypt these log files."],
        C: ["AWS Secrets Manager", "Secrets Manager manages secrets such as database credentials."],
        D: ["AWS Systems Manager", "Systems Manager automates resource management tasks. It does not provide the cryptographic key requested here."],
      },
    },
    highlights: {
      "pt-BR": ["chaves gerenciadas pelo cliente", "criptografar arquivos de log", "armazenados no S3"],
      en: ["customer managed keys", "encrypt CloudTrail log files", "stored in S3"],
    },
  },
  64: {
    en: {
      prompt: "A company will run a workload on AWS. Which tasks are the customer's responsibility?",
      options: {
        A: ["Control physical access to AWS data centers.", "AWS controls physical access to its facilities."],
        B: ["Patch physical VPC network devices.", "AWS maintains the physical devices in its networking infrastructure."],
        C: ["Patch the underlying operating system for Lambda.", "AWS maintains Lambda's underlying operating system. Customers remain responsible for their code and dependencies."],
        D: ["Configure IAM permissions with least privilege.", "Customers determine who receives permissions and apply least privilege to their identities."],
        E: ["Restrict access to an S3 bucket to specific IAM identities.", "Customers configure policies and access controls for their buckets and data."],
      },
    },
    highlights: {
      "pt-BR": ["responsabilidade do cliente"],
      en: ["the customer's responsibility"],
    },
  },
  65: {
    en: {
      prompt: "A company is undergoing an ISO 27017 compliance assessment. Which service lets it download AWS certifications and compliance reports?",
      options: {
        A: ["AWS Trusted Advisor", "Trusted Advisor checks the environment against best practices. It does not provide the audit documents requested here."],
        B: ["AWS Shield", "Shield protects against DDoS attacks."],
        C: ["AWS Well-Architected Tool", "Well-Architected Tool guides architecture reviews. It does not provide AWS compliance reports."],
        D: ["AWS Artifact", "Artifact provides security and compliance documents, including ISO certifications and applicable SOC and PCI reports."],
      },
    },
    highlights: {
      "pt-BR": ["avaliação de conformidade ISO 27017", "baixar as certificações e os relatórios de conformidade"],
      en: ["ISO 27017 compliance assessment", "download AWS certifications and compliance reports"],
    },
  },
};
