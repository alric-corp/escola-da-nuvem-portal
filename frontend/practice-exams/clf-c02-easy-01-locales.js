// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "How can a Cloud Practitioner group and track AWS spending by project for resources already in the same account?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor provides checks and recommendations for optimizing a workload. The project breakdown comes from billing data grouped by a resource tag."],
        B: ["Multiple accounts","An account can be used as a boundary for tracking costs, but the projects in this scenario already share an account."],
        C: ["Cost Allocation Tags","An activated project tag associates eligible resource charges with a project value in billing and cost reports."],
        D: ["Consolidated billing","Consolidated billing rolls up charges across organization accounts. Tags provide the project dimension within a shared account."],
      },
      note: "Apply a tag such as Project=Website to supported resources, then activate the Project tag key for cost allocation in Billing and Cost Management. The tag can then be used to group applicable costs in Cost Explorer and cost reports.",
    },
    highlights: { "pt-BR": ["agrupar e acompanhar os gastos","por projeto","mesma conta"], en: ["group and track AWS spending","by project","same account"] },
  },
  2: {
    en: {
      prompt: "For what purpose would a Cloud Practitioner access AWS Artifact?",
      options: {
        A: ["Create a security assessment report for AWS services.","AWS Artifact makes existing reports available to customers. Customers access reports that are already published."],
        B: ["Download configuration details for all AWS resources.","AWS Config records configuration details for supported resource types where recording is enabled. AWS Artifact provides compliance documentation."],
        C: ["Access training materials for AWS services.","AWS Training and Certification provides learning resources, including AWS Skill Builder."],
        D: ["Gain access to AWS security and compliance documents.","AWS Artifact is the source for downloading available AWS compliance reports and accessing select agreements."],
      },
      note: "AWS Artifact offers on-demand access to AWS compliance documentation and select agreements. Reports can include SOC reports and PCI documentation, subject to availability and applicable terms.",
    },
    highlights: { "pt-BR": ["Para qual finalidade","AWS Artifact"], en: ["For what purpose","AWS Artifact"] },
  },
  3: {
    en: {
      prompt: "A Cloud Practitioner needs to visualize historical AWS costs and usage over time and group the results by service. Which tool should they use?",
      options: {
        A: ["Amazon Inspector","Amazon Inspector scans supported workloads for security issues such as software vulnerabilities."],
        B: ["AWS Budgets","AWS Budgets tracks cost or usage against thresholds and can send alerts. Cost Explorer provides the requested historical breakdown by service."],
        C: ["AWS Cost Explorer","Cost Explorer supports historical views, groupings, and filters for AWS costs and usage."],
        D: ["AWS Organizations","AWS Organizations manages multiple accounts and offers consolidated billing. The reporting interface for this analysis is Cost Explorer."],
      },
      note: "AWS Cost Explorer shows cost and usage trends. You can filter by dimensions such as account, Region, or service and group the data to see which services account for the spending.",
    },
    highlights: { "pt-BR": ["visualizar o histórico de custos e uso da AWS","agrupar os resultados por serviço"], en: ["visualize historical AWS costs and usage","group the results by service"] },
  },
  4: {
    en: {
      prompt: "A company wants to install its own relational database engine on AWS. Its IT department must administer the guest operating system and install and patch the database software. Which service should it use?",
      options: {
        A: ["Amazon DynamoDB","DynamoDB is a managed NoSQL database that supports key-value and document models."],
        B: ["Amazon ElastiCache","ElastiCache is a managed in-memory service commonly used for caching and other low-latency data access workloads."],
        C: ["Amazon Redshift","Redshift is a managed data warehouse for analytics. The company needs a general-purpose server to install and administer its database engine and OS."],
        D: ["Amazon EC2","EC2 lets the customer manage the guest OS and install and patch database software on the instance."],
      },
      note: "Amazon EC2 provides virtual machines on which the company can run a self-managed database. The company maintains the guest OS, the database software and its configuration.",
    },
    highlights: { "pt-BR": ["próprio mecanismo de banco de dados relacional","administrar o sistema operacional convidado","instalar e atualizar o software do banco"], en: ["its own relational database engine","administer the guest operating system","install and patch the database software"] },
  },
  5: {
    en: {
      prompt: "A company uses AWS Organizations with consolidated billing and has not configured separate invoice units. Which benefits can it receive? (Select two.)",
      options: {
        A: ["They will be automatically enrolled in a business support plan.","Consolidated billing combines charges across accounts. Support plan enrollment is a separate decision."],
        B: ["The management account receives consolidated billing for member account charges.","The management account pays the organization’s member account charges. Invoice configuration can change how those charges are grouped and sent."],
        C: ["They may benefit from lower unit pricing for aggregated usage.","For eligible services with tiered pricing, aggregating usage across member accounts can reach lower-priced tiers sooner."],
        D: ["They will receive a fixed discount for all usage across accounts.","Volume pricing depends on the service, its pricing tiers and the aggregated usage. The amount of any savings varies."],
        E: ["The default service limits in all accounts will be increased.","Service quotas are managed separately. Eligible increases can be requested using Service Quotas."],
      },
      note: "The management account pays member account charges in the standard consolidated billing setup. Costs remain visible by account. Aggregated organization usage can reach lower unit prices for eligible services with tiered pricing.",
    },
    highlights: { "pt-BR": ["faturamento consolidado","unidades de fatura separadas","Selecione duas"], en: ["consolidated billing","separate invoice units","Select two"] },
  },
  6: {
    en: {
      prompt: "A company wants to create a subnet of its existing AWS VPC at its on-premises data center and run supported Amazon EC2 workloads there for low-latency access to local systems. Which AWS service enables this?",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides dedicated network connectivity to AWS. Local runtime capacity and the Outpost subnet come from AWS Outposts."],
        B: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides persistent virtual desktops for users."],
        C: ["AWS Outposts","The site receives AWS infrastructure, and the company adds an Outpost subnet to its VPC to launch supported EC2 instances locally."],
        D: ["Amazon Connect Customer","Amazon Connect Customer, formerly Amazon Connect, is a cloud contact center for customer interactions."],
      },
      note: "AWS Outposts brings supported AWS infrastructure to the customer site. An Outpost subnet extends a VPC from the parent Region and allows supported instances to use compute capacity on the Outpost.",
    },
    highlights: { "pt-BR": ["próprio data center","sub-rede da VPC existente na AWS","acessar sistemas locais com baixa latência"], en: ["subnet of its existing AWS VPC","on-premises data center","low-latency access to local systems"] },
  },
  7: {
    en: {
      prompt: "A company needs one AWS service to collect resource utilization metrics and another to record AWS API activity for auditing. Which services meet these needs? (Select two.)",
      options: {
        A: ["Amazon CloudFront","CloudFront is a content delivery network. Its own traffic logs describe requests to distributions, while this company needs resource metrics and API auditing."],
        B: ["Amazon Connect Customer","Amazon Connect Customer handles contact center operations and offers metrics for that environment. The scenario asks about AWS resource utilization and account API events."],
        C: ["Amazon CloudWatch","CloudWatch collects metrics such as EC2 CPU utilization, displays them over time and evaluates alarms."],
        D: ["AWS Trusted Advisor","Trusted Advisor evaluates workloads against best practices and provides recommendations. CloudWatch and CloudTrail supply the underlying monitoring and audit capabilities asked for here."],
        E: ["AWS CloudTrail","CloudTrail records AWS account events with audit details such as the identity, action and time."],
      },
      note: "CloudWatch is used for monitoring and alarms. CloudTrail records supported account activity, including API events that can show who performed an operation and when.",
    },
    highlights: { "pt-BR": ["métricas de utilização de recursos","registrar chamadas às APIs da AWS para auditoria","Selecione duas"], en: ["resource utilization metrics","AWS API activity for auditing","Select two"] },
  },
  8: {
    en: {
      prompt: "Which AWS service can discover sensitive data in Amazon S3 objects and report findings, for example when it finds personally identifiable information?",
      options: {
        A: ["AWS Policy Generator","A policy generator helps author access policy statements. Macie classifies object content for sensitive data."],
        B: ["Amazon Detective","Detective helps investigate security findings and behavior across AWS resources. Macie specializes in content discovery in S3."],
        C: ["Amazon Macie","Macie can inspect supported objects and produce findings for sensitive content such as personal information."],
        D: ["Amazon GuardDuty","GuardDuty detects potential threats and anomalous activity. Macie provides the requested classification for sensitive information stored in S3 objects."],
      },
      note: "Amazon Macie uses machine learning and pattern matching to identify sensitive data in supported S3 objects. Findings help the security team investigate and decide what to remediate.",
    },
    highlights: { "pt-BR": ["descobrir dados confidenciais","objetos do Amazon S3","informações de identificação pessoal"], en: ["discover sensitive data","Amazon S3 objects","personally identifiable information"] },
  },
  9: {
    en: {
      prompt: "Which AWS tool can a team use to define cloud infrastructure in a language such as Python or TypeScript and synthesize AWS CloudFormation templates?",
      options: {
        A: ["AWS CodeCommit","CodeCommit hosts Git repositories. It can hold CDK source code, while the CDK generates the deployment templates."],
        B: ["AWS Cloud Development Kit (AWS CDK)","The CDK defines infrastructure in supported languages and synthesizes CloudFormation templates for deployment."],
        C: ["AWS Config","AWS Config records supported resource configurations and evaluates rules for compliance. CloudFormation templates describe the resources to provision."],
        D: ["Amazon CodeGuru","CodeGuru Reviewer analyzes code for existing repository associations and is in maintenance mode. The CLF-C02 guide lists Amazon CodeGuru outside the exam scope."],
      },
      note: "The AWS CDK uses reusable constructs to define infrastructure. The CDK synthesizes AWS CloudFormation templates, and CloudFormation provisions the stack resources during deployment.",
    },
    highlights: { "pt-BR": ["definir a infraestrutura","Python ou TypeScript","gerar modelos do AWS CloudFormation"], en: ["define cloud infrastructure","Python or TypeScript","synthesize AWS CloudFormation templates"] },
  },
  10: {
    en: {
      prompt: "A Cloud Practitioner needs to monitor CPU utilization and network traffic for a new Amazon EC2 instance. Which AWS service should they use?",
      options: {
        A: ["Amazon Inspector","Inspector scans supported workloads for security findings. CloudWatch provides utilization metrics for EC2."],
        B: ["AWS CloudTrail","CloudTrail records activity such as who invoked an EC2 API operation. CloudWatch collects the performance metrics requested here."],
        C: ["Amazon CloudWatch","CloudWatch shows the CPU and network metrics published by the EC2 instance."],
        D: ["AWS Systems Manager","Systems Manager provides operational tools for managed nodes such as patching and running commands. EC2 publishes the requested metrics to CloudWatch."],
      },
      note: "Amazon EC2 publishes instance metrics such as CPUUtilization, NetworkIn, and NetworkOut to CloudWatch. CloudWatch can display the metrics over time and set alarms for thresholds.",
    },
    highlights: { "pt-BR": ["monitorar a utilização de CPU e o tráfego de rede","instância do Amazon EC2"], en: ["monitor CPU utilization and network traffic","Amazon EC2 instance"] },
  },
  11: {
    en: {
      prompt: "A company’s software license requires it to track physical sockets and cores and control placement on a specific physical server. Which Amazon EC2 option meets this requirement?",
      options: {
        A: ["Spot Instances","Spot Instances use spare EC2 capacity and are subject to interruption. The Spot purchasing model provides no physical host placement control."],
        B: ["Dedicated Hosts","Dedicated Hosts provide the hardware visibility and host placement controls needed for eligible licenses tied to a physical server."],
        C: ["Dedicated Instances","Dedicated Instances use hardware dedicated to an account. The option omits socket and core visibility and targeted host placement."],
        D: ["Reserved Instances","EC2 Reserved Instances give a billing benefit for eligible usage. A Zonal Reserved Instance can reserve capacity in an Availability Zone, while host placement control is a Dedicated Hosts capability."],
      },
      note: "An EC2 Dedicated Host makes the host ID, physical core count, and socket count visible and supports targeted instance placement. The company still verifies that its software license allows deployment under the chosen terms.",
    },
    highlights: { "pt-BR": ["licença de software","soquetes e núcleos físicos","servidor físico específico"], en: ["software license","physical sockets and cores","specific physical server"] },
  },
  12: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is solely AWS’s responsibility?",
      options: {
        A: ["Customer data access controls","The customer determines who can access their data and configures permissions as appropriate for the service."],
        B: ["Managing the physical infrastructure of Availability Zones","AWS operates the underlying facilities, hardware and networking of its Availability Zones."],
        C: ["Application deployment","Customers manage the deployment of their own applications. Managed services can automate parts of deployment when configured by the customer."],
        D: ["Patch management","Patch management is a shared control. AWS patches the underlying infrastructure, and customers maintain parts they control, such as the guest OS on EC2."],
      },
      note: "AWS secures and operates the physical infrastructure used to deliver AWS services. Customers manage security settings, data access and workloads as required by the AWS service they use.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada da AWS","cabe exclusivamente à AWS"], en: ["AWS shared responsibility model","solely AWS’s responsibility"] },
  },
  13: {
    en: {
      prompt: "A company wants a one-year Amazon EC2 Reserved Instance and may need to exchange it for a different instance family in the same Region during the term. Which Reserved Instance option offers that flexibility?",
      options: {
        A: ["Standard Reserved Instances","Standard Reserved Instances support certain modifications and may offer size flexibility under eligible configurations. The exchange feature for a different instance family belongs to Convertible Reserved Instances."],
        B: ["Zonal Reserved Instances","Zonal scope determines the Availability Zone where capacity is reserved. Both Standard and Convertible offerings can be zonal."],
        C: ["Convertible Reserved Instances","A Convertible Reserved Instance can be exchanged across instance families within the same Region if the new offering meets the exchange conditions."],
        D: ["Regional Reserved Instances","Regional scope defines where a billing discount applies. The choice of Convertible class enables the requested exchange."],
      },
      note: "A Convertible Reserved Instance can be exchanged for another eligible Convertible Reserved Instance in the same Region. The replacement must meet AWS exchange conditions, including an equal or higher value.",
    },
    highlights: { "pt-BR": ["instância reservada do Amazon EC2 por um ano","outra família de instâncias","mesma região durante a vigência"], en: ["one-year Amazon EC2 Reserved Instance","different instance family","same Region during the term"] },
  },
  14: {
    en: {
      prompt: "An Amazon Virtual Private Cloud (VPC) can include multiple:",
      options: {
        A: ["AWS Regions.","A VPC is a regional resource. Connecting separate VPCs across Regions preserves each VPC’s own regional boundary."],
        B: ["Availability Zones.","A VPC spans the Availability Zones in its Region and can have subnets in different zones."],
        C: ["Internet gateways.","Only one internet gateway can be attached to a VPC at a time."],
        D: ["Edge locations.","Edge locations support services such as CloudFront as part of the AWS global network. VPC subnets are placed in Availability Zones."],
      },
      note: "A VPC is defined in one AWS Region and spans its Availability Zones. A subnet is placed in a single Availability Zone. Separate subnets let you deploy resources of the same VPC in different Availability Zones.",
    },
    highlights: { "pt-BR": ["Amazon Virtual Private Cloud (VPC)","abranger vários elementos"], en: ["Amazon Virtual Private Cloud (VPC)","include multiple"] },
  },
  15: {
    en: {
      prompt: "A website on Amazon EC2 expects variable traffic. The company wants capacity to adjust automatically to traffic and the site to remain available if one Availability Zone fails. Which approach meets both requirements?",
      options: {
        A: ["Launch the website using an Amazon EC2 instance running on a dedicated host.","A single instance on a Dedicated Host remains a single point of failure. The deployment needs healthy instances available in other zones."],
        B: ["Configure an EC2 Auto Scaling group with a scaling policy and a load balancer across multiple Availability Zones.","The scaling policy adjusts capacity to demand. Multiple zones and a load balancer let traffic reach healthy instances in the remaining zones if one fails, provided they have sufficient capacity."],
        C: ["Use the AWS CLI to launch and terminate Amazon EC2 instances to match demand.","Invoking instance lifecycle commands manually requires intervention. The proposed option lacks a scaling policy and a multi-AZ traffic distribution design."],
        D: ["Determine the highest expected traffic and use an appropriate instance type.","Sizing for peak load leaves fixed capacity during quieter periods and does not distribute the workload across Availability Zones."],
      },
      note: "Use an EC2 Auto Scaling group with a scaling policy and spread instances across multiple Availability Zones. A load balancer distributes requests to healthy targets, and the group can increase or decrease capacity within configured limits.",
    },
    highlights: { "pt-BR": ["tráfego variável","ajustar a capacidade automaticamente","uma Zona de Disponibilidade falhar"], en: ["variable traffic","capacity to adjust automatically","one Availability Zone fails"] },
  },
  16: {
    en: {
      prompt: "A Cloud Practitioner is developing a new application and wishes to integrate features of AWS services directly into the application. Which of the following is the BEST tool for this purpose?",
      options: {
        A: ["AWS Software Development Kit","An AWS SDK supplies service clients and handles details such as request signing using the credentials configured for the application."],
        B: ["AWS Command Line Interface (CLI)","The CLI is suited to terminal commands and shell scripts. SDK libraries are intended for integration with application code."],
        C: ["AWS CodePipeline","CodePipeline coordinates steps in a release pipeline, such as build, test and deployment."],
        D: ["AWS CodeDeploy","CodeDeploy automates deployments of application revisions to supported compute targets. The CLF-C02 guide lists CodeDeploy outside the exam scope."],
      },
      note: "AWS SDKs provide language-specific libraries that application code can use to invoke AWS service APIs.",
    },
    highlights: { "pt-BR": ["desenvolvendo uma nova aplicação","integrar recursos dos serviços da AWS diretamente no código"], en: ["developing a new application","integrate features of AWS services directly"] },
  },
  17: {
    en: {
      prompt: "Which database maintenance tasks can a company delegate to AWS by running a relational database on a standard Amazon RDS DB instance instead of managing it on Amazon EC2? (Select two.)",
      options: {
        A: ["Indexing of tables","Customers choose and maintain application-specific indexes as part of database design and tuning."],
        B: ["Automated backups","RDS creates automated backups and supports point-in-time recovery within the configured retention period."],
        C: ["Root access to OS","AWS manages the host and operating system for a standard RDS DB instance. The customer interacts with the database through supported database and management interfaces."],
        D: ["Schema management","Creating and evolving application schemas remains part of customer database administration."],
        E: ["Software patching","RDS manages eligible database engine patching and instance maintenance. Update behavior depends on the engine, the update and the maintenance configuration."],
      },
      note: "RDS can automate backups when backup retention is configured and can apply AWS-managed maintenance and database patches. Customers still manage the schemas, indexes and database access required by their application.",
    },
    highlights: { "pt-BR": ["delegar à AWS","instância padrão do Amazon RDS","Selecione duas"], en: ["delegate to AWS","standard Amazon RDS DB instance","Select two"] },
  },
  18: {
    en: {
      prompt: "Which type of credential should a Cloud Practitioner use to sign programmatic requests to AWS from the AWS CLI or API?",
      options: {
        A: ["Access keys","Access keys are used to sign programmatic requests. With temporary credentials, the session token is also sent. AWS recommends temporary credentials from federated sessions or IAM roles."],
        B: ["User name and password","Users can sign in to the console or their identity provider using interactive credentials. The CLI signs AWS service requests using the resulting programmatic credentials."],
        C: ["SSH public keys","EC2 key pairs are for connecting to an instance at the operating system level. AWS service API calls use AWS signing credentials."],
        D: ["SSL/TLS certificate","SSL/TLS certificates can establish trust in a TLS connection. The AWS service requests in this question use AWS credential signing."],
      },
      note: "For signed AWS API requests, temporary credentials include an access key ID, a secret access key, and a session token. An employee using the AWS CLI can sign in through IAM Identity Center and let the CLI obtain temporary credentials. Workloads should use roles where possible.",
    },
    highlights: { "pt-BR": ["assinar solicitações programáticas","CLI ou pela API"], en: ["sign programmatic requests","AWS CLI or API"] },
  },
  19: {
    en: {
      prompt: "An individual IAM user must be granted access to an Amazon S3 bucket using a bucket policy. Which element in the S3 bucket policy should be updated to define the user account for which access will be granted?",
      options: {
        A: ["Action","Action lists operations the statement allows or denies, such as reading an object."],
        B: ["Condition","Condition tests contextual attributes before the statement applies."],
        C: ["Principal","An IAM user ARN in Principal names the user to whom the S3 bucket policy statement applies."],
        D: ["Resource","Resource identifies the AWS resources to which the statement applies, such as the bucket or its objects."],
      },
      note: "In a bucket policy, Principal identifies who is covered by the statement. To name an individual IAM user, specify that user’s IAM ARN in the Principal element. Action describes the operations, Resource identifies the bucket or objects, and Condition applies additional tests.",
    },
    highlights: { "pt-BR": ["usuário específico do IAM","política de bucket","receberá acesso"], en: ["individual IAM user","S3 bucket policy","user account"] },
  },
  20: {
    en: {
      prompt: "Which action can directly help mitigate an application-layer DDoS request flood against a website on AWS?",
      options: {
        A: ["Use Amazon CloudWatch monitoring.","CloudWatch collects metrics and alarms. Using it to observe a surge does not itself filter web requests."],
        B: ["Enable AWS CloudTrail logging.","CloudTrail records account activity for auditing. Request filtering is performed by controls such as AWS WAF."],
        C: ["Monitor the AWS Health Dashboard.","The Health Dashboard reports AWS events that can affect resources or accounts. Its information can help response teams understand service conditions."],
        D: ["Configure AWS WAF rate-based rules on a supported resource in front of the website.","An AWS WAF rate-based rule can limit groups of excessive HTTP requests at a supported resource such as a CloudFront distribution. This helps protect against certain application-layer floods."],
      },
      note: "AWS WAF can filter HTTP requests before they reach a supported front end. Rate-based rules help with certain request floods. AWS Shield provides broader DDoS protection for supported resources, including protection at the network and transport layers.",
    },
    highlights: { "pt-BR": ["mitigar diretamente","ataque DDoS na camada de aplicação"], en: ["directly help mitigate","application-layer DDoS request flood"] },
  },
  21: {
    en: {
      prompt: "A company is designing a new service that must align with the operational excellence pillar of the AWS Well-Architected Framework. Which design principles should the company follow? (Select TWO.)",
      options: {
        A: ["Make large-scale changes.","The framework favors frequent, small, reversible changes to limit the scope of an incident and make rollback easier."],
        B: ["Create static operational procedures.","Review operational procedures regularly and refine them as the workload and the team evolve."],
        C: ["Safely automate where possible by defining operations as code.","Operations defined as code can be tested, versioned and automated using guardrails such as approval steps and error thresholds."],
        D: ["Perform manual operations.","Safe automation makes suitable procedures repeatable and reduces human error. Some procedures can still require deliberate approval."],
        E: ["Anticipate failure.","Exercise failure scenarios to understand risk and verify whether the team’s procedures and response work as expected."],
      },
      note: "Operational excellence is one of the six Well-Architected pillars. The current principle “Safely automate where possible” includes defining operations as code and adding guardrails to automation. “Anticipate failure” means testing failure scenarios and how the team responds.",
    },
    highlights: { "pt-BR": ["pilar de excelência operacional","princípios de design"], en: ["operational excellence pillar","design principles"] },
  },
  22: {
    en: {
      prompt: "A company plans to move several legacy server applications to the AWS Cloud without changing their code or architecture. Which approach keeps the migration cost-effective and sizes compute capacity to each application?",
      options: {
        A: ["Rehost the applications on Amazon EC2 instances that are right-sized.","Right-sized EC2 instances can host the application as it runs today while matching compute capacity to observed needs."],
        B: ["Use an Amazon S3 static website to host the legacy application code.","Static website hosting serves objects such as HTML and images. An existing server application needs a compute environment for its server-side code."],
        C: ["Use AWS Lambda to host the legacy applications in the cloud.","Lambda runs functions in response to invocations. Moving a traditional server application to that model generally requires changes to its code or architecture."],
        D: ["Migrate the applications to dedicated hosts on Amazon EC2.","Dedicated Hosts provide physical servers for exclusive use, useful for certain licenses and compliance needs. The scenario calls for matching capacity to applications on EC2."],
      },
      note: "Rehosting moves an existing application without redesigning it. Select instance families and sizes based on observed CPU, memory and other resource needs to avoid paying for unused capacity.",
    },
    highlights: { "pt-BR": ["aplicativos legados de servidor","sem mudar o código nem a arquitetura","ajusta a capacidade de computação"], en: ["legacy server applications","without changing their code or architecture","sizes compute capacity"] },
  },
  23: {
    en: {
      prompt: "A company plans to deploy a PostgreSQL application on AWS. Its application team must log in to the database instance’s operating system to run custom scripts. Which deployment satisfies this requirement with the least management overhead among the available options?",
      options: {
        A: ["Standard Amazon RDS for PostgreSQL","RDS operates the database host and limits users to supported database-level capabilities. RDS Custom is a separate offering that does not list PostgreSQL."],
        B: ["Amazon S3","Amazon S3 stores objects. It cannot run a PostgreSQL engine that users access at the OS level."],
        C: ["Amazon DynamoDB","DynamoDB is a managed NoSQL database with key-value and document models. The application requires a PostgreSQL relational engine."],
        D: ["Amazon EC2","EC2 lets the team install PostgreSQL and access the guest OS to run scripts. The customer takes on operating system and database administration."],
      },
      note: "With self-managed PostgreSQL on Amazon EC2, the customer can access the guest OS and run scripts. Standard Amazon RDS manages the underlying host and does not provide OS access. RDS Custom provides deeper access for certain engines, and PostgreSQL is not an RDS Custom offering.",
    },
    highlights: { "pt-BR": ["PostgreSQL","entrar no sistema operacional","executar scripts próprios"], en: ["PostgreSQL","log in to the database instance’s operating system","custom scripts"] },
  },
  24: {
    en: {
      prompt: "Which of the following AWS features or services can be used to provide root storage volumes for Amazon EC2 instances?",
      options: {
        A: ["Amazon Simple Storage Service (S3)","S3 stores objects. S3 Files can expose S3 data through a file system, while an EC2 root volume needs supported block storage for boot."],
        B: ["Amazon Elastic Block Store (EBS)","EC2 creates an EBS root volume from the root snapshot in an EBS-backed AMI. That volume supplies the operating system at startup."],
        C: ["Amazon Elastic File System (EFS)","EFS is a shared network file system that the operating system can mount. EC2 uses its root volume for boot."],
        D: ["Amazon Machine Image","An AMI supplies the image and block device mapping used at launch. The EBS service provides the resulting storage volume."],
      },
      note: "The root volume contains the files needed to boot an EC2 instance. An EBS-backed AMI supplies a root volume backed by Amazon EBS when the instance is launched.",
    },
    highlights: { "pt-BR": ["volumes de armazenamento raiz","instâncias Amazon EC2"], en: ["root storage volumes","Amazon EC2 instances"] },
  },
  25: {
    en: {
      prompt: "A user is planning to launch three EC2 instances behind a single Elastic Load Balancer. The deployment should be highly available. How should the user achieve this?",
      options: {
        A: ["Launch the instances across multiple Availability Zones in a single AWS Region.","Multi-AZ deployment spreads targets across separate failure domains. The load balancer can direct traffic to healthy targets in enabled zones."],
        B: ["Launch the instances as EC2 Spot Instances in the same AWS Region and the same Availability Zone.","All targets remain in one zone, and Spot capacity can be interrupted."],
        C: ["Launch the instances as EC2 Reserved Instances in the same Availability Zone.","Reserved Instances can offer pricing benefits and, for a zonal reservation, reserve capacity. Placing all instances in one zone still leaves the application dependent on that zone."],
        D: ["Launch the instances in multiple AWS Regions, and use Elastic IP addresses.","ELB is deployed in a Region and serves targets in enabled Availability Zones. Assigning Elastic IPs to instances does not create a multi-Region architecture behind this single load balancer."],
      },
      note: "Run targets in multiple Availability Zones within one Region and enable those zones on the load balancer. The targets in the remaining zones can receive traffic if one zone becomes unavailable.",
    },
    highlights: { "pt-BR": ["três instâncias EC2","único balanceador de carga","alta disponibilidade"], en: ["three EC2 instances","single Elastic Load Balancer","highly available"] },
  },
  26: {
    en: {
      prompt: "Which AWS feature can be used to launch a pre-configured Amazon Elastic Compute Cloud (EC2) instance?",
      options: {
        A: ["Amazon WorkSpaces Applications","WorkSpaces Applications, formerly Amazon AppStream 2.0, streams desktop applications to users. It has its own environment images for that purpose."],
        B: ["Amazon Machine Image (AMI)","An AMI provides the image and block device mapping that EC2 uses to launch a preconfigured instance."],
        C: ["Amazon Elastic Block Store (EBS)","EBS provides block storage such as the root volume created for an instance from an EBS-backed AMI."],
        D: ["AWS Systems Manager","Systems Manager helps operate nodes through capabilities such as automation and patching. The EC2 image used to launch the preconfigured instance is the AMI."],
      },
      note: "An Amazon Machine Image provides the operating system image and other configuration needed to launch an EC2 instance. Custom AMIs can also include installed software and settings.",
    },
    highlights: { "pt-BR": ["instância pré-configurada","(EC2)"], en: ["launch a pre-configured","(EC2) instance"] },
  },
  27: {
    en: {
      prompt: "Which AWS service evaluates account resources using built-in best-practice checks and recommends improvements, including in the performance category?",
      options: {
        A: ["AWS CloudTrail","CloudTrail records account activity and API calls. The question asks for a service that generates recommendations from built-in best-practice checks."],
        B: ["AWS Trusted Advisor","Trusted Advisor surfaces issues and suggested improvements from built-in checks, including performance checks available to the account."],
        C: ["Amazon CloudWatch","CloudWatch monitors metrics, logs and resource signals. Trusted Advisor provides the category-based account checks and recommendations described here."],
        D: ["Amazon Inspector","Inspector scans supported workloads and artifacts for vulnerabilities or unintended network exposure. Its findings address security."],
      },
      note: "AWS Trusted Advisor evaluates resources against available checks and presents recommendations. Checks cover areas such as performance, cost optimization, security, fault tolerance, and service limits. The available checks depend on the support plan and eligibility.",
    },
    highlights: { "pt-BR": ["verificações integradas de boas práticas","categoria de desempenho"], en: ["built-in best-practice checks","performance category"] },
  },
  28: {
    en: {
      prompt: "A company is building a serverless workflow that coordinates multiple AWS services into a reliable application. They want a visual workflow that can track the status of each step in the application. Which AWS service would facilitate creating this kind of workflow?",
      options: {
        A: ["AWS Lambda","Lambda executes application code and can carry out individual steps. Step Functions coordinates the sequence and displays execution state."],
        B: ["Amazon SQS","SQS queues messages for consumers and supports decoupling components. The workflow here also requires coordination and a visual state model."],
        C: ["AWS Step Functions","Step Functions orchestrates supported AWS service actions, provides a visual workflow designer, and lets teams track execution at the state level."],
        D: ["Amazon SNS","SNS publishes notifications and delivers messages to subscribers. Workflow state and step order are managed by Step Functions."],
      },
      note: "AWS Step Functions runs workflows as state machines. Workflow Studio provides visual authoring and the execution interface lets operators inspect which states ran and which succeeded or failed.",
    },
    highlights: { "pt-BR": ["fluxo sem servidor","coordena vários serviços","estado de cada etapa"], en: ["serverless workflow","coordinates multiple AWS services","status of each step"] },
  },
  29: {
    en: {
      prompt: "Which cloud economics principle helps AWS achieve a lower cost per unit by aggregating demand across many customers?",
      options: {
        A: ["Economies of scale.","Aggregating demand across many customers can reduce unit costs for a large provider. AWS lists that as a benefit of cloud computing."],
        B: ["Pay-as-you go pricing.","Pay-as-you-go describes how a customer is billed for consumption. The reduction in provider unit costs from aggregated demand is an economy of scale."],
        C: ["Compute savings plans.","Compute Savings Plans offer eligible discounts for a usage commitment, a different pricing mechanism from reducing unit costs through aggregate demand."],
        D: ["Elastic compute services.","Elastic services let an application adjust capacity to demand. This lets a customer avoid running capacity it does not need."],
      },
      note: "Economies of scale let a provider spread costs over a larger volume of usage. The efficiency can support lower variable prices for customers, while individual service prices follow their published terms.",
    },
    highlights: { "pt-BR": ["custo por unidade","agregar a demanda"], en: ["cost per unit","aggregating demand"] },
  },
  30: {
    en: {
      prompt: "Which deployment illustrates the reliability pillar of the AWS Well-Architected Framework by automatically failing over a database to another Availability Zone?",
      options: {
        A: ["Attach a WebACL to a CloudFront distribution","A web ACL filters application traffic and supports the security pillar. It does not manage database failover."],
        B: ["Amazon RDS Multi-AZ deployment","RDS supports automatic failover to a database in a separate Availability Zone in supported Multi-AZ deployments."],
        C: ["Use CloudFormation to deploy infrastructure","CloudFormation provisions resources from templates and can deploy resilient architectures. The automatic database switch comes from the RDS deployment itself."],
        D: ["Amazon EBS provisioned IOPS volume","Provisioned IOPS volumes target storage performance for I/O-intensive workloads. Choosing that volume type alone does not deliver automatic database failover."],
      },
      note: "The reliability pillar covers recovering from failures. An Amazon RDS Multi-AZ deployment can switch the primary database role to a standby or eligible instance in another Availability Zone when failures occur.",
    },
    highlights: { "pt-BR": ["pilar de confiabilidade","failover automático","outra zona de disponibilidade"], en: ["reliability pillar","automatically failing over","another Availability Zone"] },
  },
  31: {
    en: {
      prompt: "A startup is building a web application where users must find articles by keyword and filter results by author or topic. Which managed AWS service provides the search indexes and queries needed for this feature?",
      options: {
        A: ["Amazon EC2","EC2 can run a self-managed search engine. The managed search and indexing capability requested here is provided by OpenSearch Service."],
        B: ["Amazon OpenSearch Service","OpenSearch Service hosts search indexes that let the application query article text and filter structured fields such as author and topic."],
        C: ["AWS Lambda","Lambda could run the code that handles a search request or updates an index. The search engine itself can be OpenSearch Service."],
        D: ["Amazon SQS","SQS retains messages for asynchronous processing. The web application needs an indexed search capability for articles."],
      },
      note: "Amazon OpenSearch Service can index article text for keyword search and index fields such as author and topic for filtering. It manages the search platform.",
    },
    highlights: { "pt-BR": ["encontrar artigos por palavra-chave","filtrar resultados por autor ou tema","serviço gerenciado"], en: ["find articles by keyword","filter results by author or topic","managed AWS service"] },
  },
  32: {
    en: {
      prompt: "Which of the following AWS services are compute services? (Select TWO.)",
      options: {
        A: ["AWS Batch","AWS Batch schedules and runs batch processing jobs using configured compute environments."],
        B: ["Amazon Inspector","Inspector is a security service for scanning supported resources and artifacts."],
        C: ["AWS CloudTrail","CloudTrail records and helps audit account activity. The guide lists it in Management and Governance."],
        D: ["AWS Elastic Beanstalk","Beanstalk deploys applications and manages their environments, including provisioning EC2 capacity and handling scaling for suitable configurations."],
        E: ["Amazon EFS","EFS provides file storage that workloads can mount across compatible compute resources."],
      },
      note: "The CLF-C02 guide lists AWS Batch and Elastic Beanstalk in Compute. Batch runs batch jobs on suitable compute capacity. Beanstalk deploys and operates the resources that run an application.",
    },
    highlights: { "pt-BR": ["categoria de computação","Selecione DOIS"], en: ["compute services","Select TWO"] },
  },
  33: {
    en: {
      prompt: "A company runs a batch job on one EC2 instance and it takes 6 hours to complete. The input volume is expected to double each month. The job can be split into independent units that can run at the same time. Which architecture best accommodates continued growth by adding processing capacity as needed?",
      options: {
        A: ["Run the application on a bare metal Amazon EC2 instance.","Bare metal gives direct access to underlying CPU and memory resources on a single host. The design needs to scale independent work across hosts."],
        B: ["Run the batch workload in parallel across multiple Amazon EC2 instances.","Distribute independent units to separate workers. More instances add concurrent processing capacity as the input grows."],
        C: ["Run the batch job on a larger Amazon EC2 instance type with more CPU.","A larger instance may help at first, but vertical scaling retains a ceiling on the capacity of one instance. The workload can use parallel workers instead."],
        D: ["Change the Amazon EC2 volume type to a Provisioned IOPS SSD volume.","Provisioned IOPS SSD increases available storage I/O performance. It does not increase the number of independent processing workers."],
      },
      note: "Independent work units make this batch job horizontally scalable. Workers on multiple instances can process different units simultaneously. Capacity can grow with the number of workers, subject to bottlenecks such as shared storage and coordination.",
    },
    highlights: { "pt-BR": ["volume de entrada deve dobrar","unidades independentes","ao mesmo tempo"], en: ["input volume is expected to double","independent units","run at the same time"] },
  },
  34: {
    en: {
      prompt: "When an application uses standard Amazon RDS with automated backups enabled, which database operations can AWS perform on the customer’s behalf? (Select TWO.)",
      options: {
        A: ["Creating a database schema","The application team defines the schema to represent its data and application requirements. RDS operates the database engine."],
        B: ["Application source code auditing","Application source code is the customer’s responsibility. Standard RDS manages the database service and infrastructure."],
        C: ["Application security testing","Customers test and secure the application they deploy. RDS maintenance covers the database infrastructure and eligible updates to its engine."],
        D: ["Patching database software","Amazon RDS applies eligible maintenance updates to its managed database engine. The customer manages applicable settings and tests compatibility."],
        E: ["Taking a backup of a database","With automated backups enabled, RDS backs up the database and retains backups based on the configured retention period."],
      },
      note: "Standard Amazon RDS manages database infrastructure, applies supported database software patches, and takes automated backups when configured. Customers still define schemas, protect their application code and data, and choose settings such as retention and maintenance timing.",
    },
    highlights: { "pt-BR": ["Amazon RDS padrão","backups automatizados habilitados","operações do banco"], en: ["standard Amazon RDS","automated backups enabled","database operations"] },
  },
  35: {
    en: {
      prompt: "A company is deploying a MySQL database on AWS. The database must easily scale and have automatic backup enabled. Which AWS service should the company use?",
      options: {
        A: ["Amazon DynamoDB","DynamoDB is a NoSQL database for key-value and document data. The application in this scenario requires MySQL compatibility."],
        B: ["Amazon Aurora","Aurora supports a MySQL-compatible engine, scalable cluster storage, and automated backups that support point-in-time recovery within the retention window."],
        C: ["Amazon DocumentDB","Amazon DocumentDB is a document database with compatibility for MongoDB workloads. The suitable relational engine here is Aurora MySQL."],
        D: ["Amazon Athena","Athena is a query service for analytics over data sources such as Amazon S3. Running a managed MySQL database is the database requirement in this scenario."],
      },
      note: "Aurora MySQL-Compatible Edition is a managed relational database engine. Its cluster storage grows with the data, supported configurations can add capacity for reads, and Aurora continuously backs up cluster data within a configured retention period.",
    },
    highlights: { "pt-BR": ["banco de dados MySQL","escalar com facilidade","backups automáticos"], en: ["MySQL database","easily scale","automatic backup"] },
  },
  36: {
    en: {
      prompt: "A company serves a website through Amazon CloudFront and keeps its web server outside AWS. Which AWS service can inspect and filter incoming HTTP requests at the distribution?",
      options: {
        A: ["AWS Web Application Firewall (WAF)","AWS WAF evaluates HTTP and HTTPS requests for supported resources, including a CloudFront distribution in front of an external web origin."],
        B: ["Amazon EC2 security groups","Security groups control traffic to and from associated resources using protocols, ports, and sources or destinations. AWS WAF evaluates HTTP traffic at the distribution."],
        C: ["Amazon VPC route tables","A route table determines the next target for network traffic within its scope. HTTP request filtering at the distribution is an AWS WAF function."],
        D: ["Amazon VPC network ACLs","A network ACL allows or denies network traffic at a VPC subnet boundary. The web request rules for this CloudFront distribution belong in AWS WAF."],
      },
      note: "CloudFront can use a publicly reachable web server outside AWS as a custom origin. Associate AWS WAF with the CloudFront distribution to evaluate web requests that pass through that distribution. AWS WAF can also protect a supported Application Load Balancer when it is the web entry point.",
    },
    highlights: { "pt-BR": ["Amazon CloudFront","servidor web fora da AWS","filtrar as solicitações HTTP"], en: ["Amazon CloudFront","web server outside AWS","filter incoming HTTP requests"] },
  },
  37: {
    en: {
      prompt: "Which tasks require the AWS account root user for a standalone AWS account? (Select TWO.)",
      options: {
        A: ["Changing the root user password.","The root user of a standalone account is required to change its own password."],
        B: ["Viewing AWS CloudTrail logs.","An authorized IAM identity can read the events or retrieve the relevant log objects, according to the permissions configured for the logs."],
        C: ["Closing the standalone AWS account.","The account root user is required to close a standalone account. AWS documents a separate closure process for AWS Organizations member accounts."],
        D: ["Creating an IAM role.","An authorized IAM principal can create an IAM role when its permissions include the necessary IAM actions."],
        E: ["Enabling encryption for S3.","S3 automatically provides server-side encryption for new uploads. An authorized identity can configure bucket encryption settings when a different supported option is required."],
      },
      note: "For a standalone account, changing the root user password and closing the account require root user access. Account management processes can differ for member accounts in AWS Organizations.",
    },
    highlights: { "pt-BR": ["exigem","usuário raiz","conta AWS independente"], en: ["require","root user","standalone AWS account"] },
  },
  38: {
    en: {
      prompt: "An application temporarily needs an IAM user access key because its environment cannot use temporary credentials yet. How should the company manage this long-term key?",
      options: {
        A: ["There is no need to manage access keys.","A long-term key stays usable until it is made inactive or deleted. Its owner should protect it and review its usage."],
        B: ["AWS automatically rotates the IAM user access key.","Updating a long-term IAM user key is an account operator task. Temporary credentials from a role have a separate lifecycle."],
        C: ["Protect and monitor the key, update it when needed, and switch to temporary credentials when possible.","AWS recommends temporary credentials when supported and defines safe updates for cases that still require a long-term key."],
        D: ["Immediately remove the key without updating how the application authenticates.","A workload still using the key needs a supported replacement before the old key is retired as part of a planned update."],
      },
      note: "AWS recommends temporary credentials from roles for workloads whenever possible. When an IAM user access key is required, protect it, monitor its use, and update it when needed. Remove credentials that are no longer required.",
    },
    highlights: { "pt-BR": ["chave de acesso de um usuário do IAM","ainda não pode usar credenciais temporárias","administrar essa chave de longo prazo"], en: ["IAM user access key","cannot use temporary credentials yet","manage this long-term key"] },
  },
  39: {
    en: {
      prompt: "How does the AWS cloud increase the speed and agility of execution for customers? (Select TWO.)",
      options: {
        A: ["Scalable compute capacity","Teams can adapt compute capacity to varying demand without waiting to purchase and install physical equipment."],
        B: ["Secured data centers","Physical data center security protects the infrastructure. Provisioning and scaling directly affect the time needed to prepare resources."],
        C: ["Lower cost of deployment","Cost savings are a benefit of the cloud. The question asks which capabilities directly speed up provisioning and capacity adjustments."],
        D: ["Fast provisioning of resources","Teams can create resources on demand and start using them without a traditional procurement cycle."],
        E: ["Private connections to data centers","A dedicated connection serves hybrid networking needs. On-demand provisioning and scaling are the capabilities that speed up deployment."],
      },
      note: "On-demand provisioning reduces the wait for new infrastructure, and scalable compute lets teams adapt capacity as workload needs change. These capabilities shorten the time needed to launch and adjust applications.",
    },
    highlights: { "pt-BR": ["velocidade","agilidade de execução"], en: ["speed","agility of execution"] },
  },
  40: {
    en: {
      prompt: "Which AWS Well-Architected reliability practices limit the impact of a component failure and help workloads remain available? (Select TWO.)",
      options: {
        A: ["Loose coupling","Loosely coupled dependencies reduce how much a component depends on the immediate availability of another component."],
        B: ["Customized hardware","Customizing hardware changes the platform used for a workload. Workloads gain the failure isolation described here through loose coupling and redundant deployments."],
        C: ["Minimum viable product","A minimum viable product concerns initial product scope and validation. Reliability practices address how the workload behaves during a failure."],
        D: ["Minimize platform design","A simpler platform may be easier to operate. Its workloads still need specific measures such as isolated deployment locations to survive component failures."],
        E: ["Remove single points of failure","Redundancy prevents availability from depending on just one component or location, such as a single EC2 instance or Availability Zone."],
      },
      note: "Loose coupling limits how a failure in one component affects the rest of the workload. Redundancy across isolated locations can remove a single point of failure and preserve availability.",
    },
    highlights: { "pt-BR": ["práticas de confiabilidade","falha de um componente","cargas de trabalho disponíveis"], en: ["reliability practices","component failure","remain available"] },
  },
  41: {
    en: {
      prompt: "According to the AWS shared responsibility model, which of the following is a responsibility of AWS?",
      options: {
        A: ["Configuring network ACLs to block malicious attacks.","AWS provides network ACLs. The customer configures the rules that apply to their VPC subnets."],
        B: ["Patching software running on Amazon EC2 instances.","For EC2, the customer manages the guest operating system and software installed in the instances, including updates."],
        C: ["Updating security group rules to enable connectivity.","The customer defines the rules of security groups associated with their EC2 resources."],
        D: ["Updating the firmware on the underlying EC2 hosts.","Firmware on physical EC2 hosts is part of the infrastructure that AWS operates and secures."],
      },
      note: "AWS operates and secures the physical hardware and underlying infrastructure for EC2. Customers manage their instance software and configure network security controls for their resources.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","responsabilidade da AWS"], en: ["shared responsibility model","responsibility of AWS"] },
  },
  42: {
    en: {
      prompt: "A company uses Amazon EC2 instances to run applications that are dedicated to different departments. The company needs to break out the costs of these applications and allocate them to the relevant department. The EC2 instances run in a single VPC. How can the company achieve these requirements?",
      options: {
        A: ["Tag instances by department, activate the cost allocation tag, and group costs by it in a billing report.","The tag supplies the missing department label. After activation, the billing data can use the tag to report usage and cost by department."],
        B: ["Enable billing access for IAM users and view the costs in Cost Explorer.","Billing access lets authorized users open Cost Explorer. A department dimension needs to be created, for example with an activated cost allocation tag that Cost Explorer can group by."],
        C: ["Add additional Amazon VPCs and launch each application in a separate VPC.","VPCs define network isolation and connectivity. Department labels in billing data are provided by cost allocation tags for the resources."],
        D: ["Enable billing alerts through Amazon CloudWatch and Amazon SNS.","Billing alarms send notifications based on estimated-charge thresholds. Cost allocation tags identify which department consumes each tagged resource."],
      },
      note: "Tag each instance with its department and activate the tag key for cost allocation in Billing and Cost Management. When the tags appear in the billing data, group costs by department in a report or in Cost Explorer.",
    },
    highlights: { "pt-BR": ["diferentes departamentos","separar os custos","uma única VPC"], en: ["different departments","break out the costs","single VPC"] },
  },
  43: {
    en: {
      prompt: "A user wants to identify underutilized Amazon EC2 instances. Which service lists a built-in check named Amazon EC2 cost optimization recommendations for instances?",
      options: {
        A: ["AWS Trusted Advisor","The check is in the Trusted Advisor cost optimization catalog. It requires opting in to Cost Optimization Hub and Compute Optimizer."],
        B: ["AWS CodeBuild","CodeBuild compiles code and runs tests. The named cost check appears in the Trusted Advisor catalog."],
        C: ["AWS Cost Explorer","Cost Explorer offers its own rightsizing recommendations for idle or underutilized EC2 instances. The specifically named check belongs to Trusted Advisor."],
        D: ["AWS Health Dashboard","AWS Health provides information about AWS events that may affect an account and its resources. The named cost check appears in the Trusted Advisor catalog."],
      },
      note: "AWS Trusted Advisor lists checks across several categories. Its EC2 instance cost optimization check shows recommendations from AWS Cost Optimization Hub when the required integrations are enabled. Cost Explorer also has its own EC2 rightsizing recommendations.",
    },
    highlights: { "pt-BR": ["instâncias subutilizadas","verificação integrada","cost optimization recommendations for instances"], en: ["underutilized","built-in check","cost optimization recommendations for instances"] },
  },
  44: {
    en: {
      prompt: "A company has many underutilized compute resources on-premises. Which AWS Cloud feature will help resolve this issue?",
      options: {
        A: ["Global deployment","Global deployment places workloads in different geographic locations to support reach, latency, or other location requirements."],
        B: ["Fault tolerance","Fault tolerance helps a workload continue when a component fails. Elasticity adjusts capacity to the amount of work being done."],
        C: ["Elasticity","Resources can be added or released in response to changing demand. This helps reduce idle capacity."],
        D: ["High availability","High availability uses measures such as redundancy to keep a workload available. Elasticity addresses excess capacity during lower demand."],
      },
      note: "Elasticity lets cloud capacity grow as demand rises and shrink when demand falls. Releasing idle capacity can reduce the cost of holding equipment for peak periods.",
    },
    highlights: { "pt-BR": ["recursos de computação subutilizados","ambiente local"], en: ["underutilized compute resources","on-premises"] },
  },
  45: {
    en: {
      prompt: "A company needs to publish each message once and use push delivery to fan it out to thousands of subscribers. Which AWS service should the company use?",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)","An SQS queue buffers messages for consumers that retrieve work. An SQS queue can subscribe to an SNS topic when each downstream queue needs its own copy."],
        B: ["Amazon Simple Notification Service (Amazon SNS)","Publish to an SNS topic to let the topic push a copy of the message to its subscribed endpoints, subject to their filter policies."],
        C: ["AWS Step Functions","Step Functions orchestrates tasks and service calls as a workflow. SNS topics handle publication to many subscribers."],
        D: ["Amazon Simple Workflow Service (SWF)","Amazon SWF coordinates tasks in workflows. For topic-based fanout with push delivery, use Amazon SNS."],
      },
      note: "An Amazon SNS topic receives a publication and distributes it to subscribed endpoints according to their subscription settings. This publish/subscribe distribution is called fanout.",
    },
    highlights: { "pt-BR": ["publicar cada mensagem uma vez","entrega push","milhares de assinantes"], en: ["publish each message once","push delivery","thousands of subscribers"] },
  },
  46: {
    en: {
      prompt: "Which AWS catalog should a new user browse for deployable solutions with reference architectures and implementation guides based on AWS best practices?",
      options: {
        A: ["AWS Artifact","AWS Artifact provides access to compliance reports and agreements. The reference deployment catalog is AWS Solutions Library."],
        B: ["AWS Solutions Library","The library provides a starting point for finding solutions that include reference architecture, deployment guidance, and, in supported offerings, infrastructure templates."],
        C: ["AWS Config","AWS Config records resource configuration and helps evaluate compliance with configuration rules. Reference deployment guides are available in AWS Solutions Library."],
        D: ["AWS CloudFormation","CloudFormation provisions resources described in templates. Deployable solutions with instructions can be found in the AWS Solutions Library, and some of them use CloudFormation to provision the resources."],
      },
      note: "The AWS Solutions Library catalogs deployable solutions and architecture guidance. Some solutions include CloudFormation templates and implementation guides. The former AWS Partner Solutions catalog address redirects to the library.",
    },
    highlights: { "pt-BR": ["catálogo da AWS","soluções implantáveis","guias de implementação"], en: ["AWS catalog","deployable solutions","implementation guides"] },
  },
  47: {
    en: {
      prompt: "A company is deploying an application in the AWS Cloud. How can they secure the application? (Select TWO.)",
      options: {
        A: ["Configure public access for the AWS services used by the application.","Restrict access to the required principals and connections. Expose a public entry point only where the design requires public access."],
        B: ["Provide full admin access to developer and operations staff.","Staff should receive the minimum permissions needed for their tasks. Reserve elevated permissions for work that requires them."],
        C: ["Limit access privileges according to the principle of least privilege.","Least privilege limits access to the actions and resources necessary for the role or task."],
        D: ["Enable encryption for the application data at rest.","Encryption at rest reduces exposure of stored data when access to the underlying stored information is compromised."],
        E: ["Enable monitoring by turning off encryption for data in transit.","Use service metrics, logs, and appropriate application instrumentation with encrypted connections to preserve confidentiality and integrity."],
      },
      note: "Grant users and workloads only the access required for their tasks. Encrypt stored application data as an additional safeguard, and use encryption in transit when data moves between endpoints.",
    },
    highlights: { "pt-BR": ["implantando uma aplicação","proteger a aplicação"], en: ["deploying an application","secure the application"] },
  },
  48: {
    en: {
      prompt: "Which task can a user complete using the AWS Cost Management tools?",
      options: {
        A: ["Move data stored in Amazon S3 Standard to an archiving storage class to reduce cost.","S3 Lifecycle transitions eligible objects between storage classes based on lifecycle rules. AWS Budgets tracks the corresponding cost or usage."],
        B: ["Create budgets and receive notifications if current or forecasted usage exceeds the budgets.","AWS Budgets supports setting thresholds and sending notifications for actual or forecasted usage and cost."],
        C: ["Delete all of your AWS resources with a single click.","AWS Budgets can run configured actions with a defined scope, such as restricting provisioning or stopping certain instances."],
        D: ["Launch either EC2 Spot instances or On-Demand instances based on the current pricing.","Spot and On-Demand are EC2 purchasing options. You configure how EC2 capacity is launched in the compute service or its provisioning tools."],
      },
      note: "AWS Budgets tracks cost or usage against a configured budget and can notify recipients when an actual or forecasted threshold is reached. Budget actions can apply specific controls when configured.",
    },
    highlights: { "pt-BR": ["tarefa","ferramentas do AWS Cost Management"], en: ["task","AWS Cost Management tools"] },
  },
  49: {
    en: {
      prompt: "How much data can a company store in total in Amazon S3?",
      options: {
        A: ["100 PB","S3 does not impose a 100 PB aggregate storage limit. Its object-level size limits are a separate consideration."],
        B: ["100 TB","Aggregate S3 storage can exceed 100 TB. Upload rules and size limits apply to individual objects."],
        C: ["Virtually unlimited","AWS describes the total volume of data and number of stored objects as unlimited. The size of any one object follows its own quota."],
        D: ["1 PB","S3 aggregate storage is designed to scale beyond a petabyte as the data grows."],
      },
      note: "Amazon S3 provides virtually unlimited aggregate object storage. Individual objects still have size limits and are subject to upload requirements.",
    },
    highlights: { "pt-BR": ["volume total de dados","Amazon S3"], en: ["in total","Amazon S3"] },
  },
  50: {
    en: {
      prompt: "A one-time sales event has a known date and start time. Traffic is expected to increase during the event. How can a Cloud Practitioner use Amazon EC2 Auto Scaling to increase the number of EC2 instances ahead of the event?",
      options: {
        A: ["Configure a one-time scheduled scaling action.","A one-time scheduled action applies the selected capacity settings at an explicit date and time before the event."],
        B: ["Configure a target tracking scaling policy.","Target tracking adjusts capacity as a selected metric moves relative to its target. The scheduled action can change capacity before a metric responds to the event."],
        C: ["Configure predictive scaling.","Predictive scaling forecasts recurring demand from historical patterns. A scheduled action lets the team specify the exact time to change capacity for a one-time event."],
        D: ["Configure a step scaling policy.","Step scaling applies a capacity adjustment based on how much a metric breaches an alarm threshold. An explicit event time is handled by a scheduled action."],
      },
      note: "A one-time scheduled action can change the Auto Scaling group’s desired capacity at a defined time. Schedule it far enough ahead for the new instances to initialize and become healthy.",
    },
    highlights: { "pt-BR": ["evento único de vendas","data e horário de início definidos","antes do evento"], en: ["one-time sales event","known date and start time","ahead of the event"] },
  },
  51: {
    en: {
      prompt: "An application uses a PostgreSQL database running on a single Amazon EC2 instance. A Cloud Practitioner needs to increase database availability and enable automatic failover if the primary database instance fails. Which action meets this requirement?",
      options: {
        A: ["Set the DeleteOnTermination value to false for the EBS root volume.","Keeping an EBS volume can preserve the stored data if the instance is terminated. Automatic failover requires another database instance ready to take over."],
        B: ["Migrate the database to Amazon RDS and enable the Multi-AZ feature.","The RDS Multi-AZ DB instance deployment maintains a standby in a second Availability Zone and automatically fails over in supported failure scenarios."],
        C: ["Configure EC2 Auto Recovery to move the instance to another Region.","EC2 instance recovery can recover a supported instance from an underlying host issue while retaining attributes such as its Availability Zone. Database failover to another zone is provided by RDS Multi-AZ in this scenario."],
        D: ["Configure an Elastic Load Balancer in front of the EC2 instance.","A load balancer distributes traffic across healthy registered targets. With only one database instance, it has no ready database target to take over during a failure."],
      },
      note: "An Amazon RDS for PostgreSQL Multi-AZ DB instance maintains a synchronous standby in another Availability Zone. RDS can fail over to the standby and update the DNS record for the DB endpoint. The application can reconnect using the same endpoint name.",
    },
    highlights: { "pt-BR": ["banco de dados PostgreSQL","uma única instância do Amazon EC2","failover automático"], en: ["PostgreSQL database","single Amazon EC2 instance","automatic failover"] },
  },
  52: {
    en: {
      prompt: "A financial services firm wants to build a real-time analytics platform where data can be streamed and analyzed on the fly. They are looking to use Apache Kafka for this, but they want to avoid the overhead of managing the Kafka infrastructure. Which AWS service would be the best fit for this requirement?",
      options: {
        A: ["Amazon MSK","Amazon Managed Streaming for Apache Kafka operates infrastructure for applications built on Apache Kafka."],
        B: ["Amazon SQS","SQS provides managed queues for decoupling components."],
        C: ["Amazon Kinesis Data Streams","This service ingests real-time streams through its own streaming interface."],
        D: ["Amazon Redshift","The data warehouse can ingest Kafka streams for analytics. A separate service provides the Kafka cluster."],
      },
      note: "The deciding requirements are Apache Kafka compatibility and managed cluster infrastructure. The CLF-C02 guide lists Amazon MSK as out of scope. Treat this item as supplementary practice.",
    },
    highlights: { "pt-BR": ["Apache Kafka","evitar a administração"], en: ["Apache Kafka","overhead of managing"] },
  },
  53: {
    en: {
      prompt: "A company is deploying a new web application in a single AWS Region that will be used by users globally. Which AWS services will assist with lowering latency and improving transfer speeds for the global users? (Select TWO.)",
      options: {
        A: ["AWS Transit Gateway","Transit Gateway connects networks such as VPCs and on-premises networks through a central hub."],
        B: ["AWS Direct Connect","Direct Connect carries traffic from a customer's network to AWS through a dedicated connection."],
        C: ["AWS Global Accelerator","Traffic enters the AWS network at a point of presence and travels to a supported regional endpoint."],
        D: ["Amazon CloudFront","The CDN serves content closer to users and caches responses where configured."],
        E: ["AWS Snowcone","The discontinued physical device was designed for data transfer and local processing."],
      },
      note: "CloudFront delivers content through an edge network and can cache responses. Global Accelerator routes TCP and UDP connections across the AWS global network to supported endpoints.",
    },
    highlights: { "pt-BR": ["única Região da AWS","reduzir a latência"], en: ["single AWS Region","lowering latency"] },
  },
  54: {
    en: {
      prompt: "Which of these tools includes checks that compare supported Amazon EC2 quota usage with current limits and can flag that a quota increase may be needed?",
      options: {
        A: ["Amazon RDS","RDS is a managed relational database service."],
        B: ["AWS Trusted Advisor","The service limits category includes EC2 usage checks such as those for On-Demand Instances."],
        C: ["AWS Cost Explorer","Cost Explorer displays costs and billed usage over time."],
        D: ["AWS Health Dashboard","The dashboard reports AWS events and health conditions relevant to the account."],
      },
      note: "Trusted Advisor quota checks flag usage approaching a limit. For supported quotas, customers request an increase in Service Quotas.",
    },
    highlights: { "pt-BR": ["cotas monitoradas","solicitar um aumento"], en: ["quota usage","quota increase"] },
  },
  55: {
    en: {
      prompt: "A media company wants to find and subscribe to third-party data sources to enrich their existing datasets with new insights. Which AWS service would be the best fit for this requirement?",
      options: {
        A: ["AWS Glue","Glue catalogs, integrates, and transforms data the team can access."],
        B: ["Amazon Redshift","Redshift is a data warehouse for querying data and can consume data products that share Redshift data."],
        C: ["AWS Data Pipeline","This service is in maintenance mode and automates movement and transformation of data."],
        D: ["AWS Data Exchange","It lets customers find, subscribe to, and use third-party data products."],
      },
      note: "AWS Data Exchange connects consumers and providers of data products that are also available through AWS Marketplace. The CLF-C02 guide lists AWS Data Exchange as out of scope. Treat this item as supplementary practice.",
    },
    highlights: { "pt-BR": ["fontes de dados de terceiros","assinar produtos de dados"], en: ["subscribe to third-party data sources","existing datasets"] },
  },
  56: {
    en: {
      prompt: "What are AWS Identity and Access Management (IAM) access keys used for?",
      options: {
        A: ["Ensuring the integrity of log files.","CloudTrail integrity validation uses digest files with signatures and hashes."],
        B: ["Signing programmatic requests to AWS APIs.","The signature is calculated with the secret key and the request identifies the corresponding access key."],
        C: ["Enabling encryption in transit for web servers.","HTTPS uses TLS certificates, which AWS Certificate Manager can manage."],
        D: ["Logging in to the AWS Management Console.","Interactive console access uses a sign-in flow, for example, federation with MFA."],
      },
      note: "Access keys sign requests made through the CLI, SDKs, or APIs. For workloads, prefer temporary credentials, which include a session token.",
    },
    highlights: { "pt-BR": ["chaves de acesso"], en: ["access keys"] },
  },
  57: {
    en: {
      prompt: "Which of the following represents a value proposition for using the AWS Cloud?",
      options: {
        A: ["AWS provides full access to their data centers.","AWS operates and physically protects its data centers."],
        B: ["AWS is responsible for securing your applications.","Customers are responsible for protecting the code, data, and configuration they control."],
        C: ["Customers must purchase specialized hardware before using AWS compute.","Customers can provision compute capacity on demand on AWS infrastructure."],
        D: ["It is not necessary to enter into long term contracts.","On-demand pricing charges for usage, with separate commitment options."],
      },
      note: "On-demand pricing allows consumption without a long-term commitment. Options such as Savings Plans are voluntary commitments.",
    },
    highlights: { "pt-BR": ["vantagem de usar"], en: ["value proposition"] },
  },
  58: {
    en: {
      prompt: "A company must provide access to AWS resources for their employees. Which security practices should they follow? (Select TWO.)",
      options: {
        A: ["Create IAM users in different AWS Regions.","IAM operates globally within a partition, and AWS handles regional replication of user information."],
        B: ["Let employees sign in with shared passwords and no password policy.","Individual identities and strong authentication allow sessions to be attributed to the corresponding user."],
        C: ["Create IAM policies based on least privilege principles.","Granting only the actions and resources required for the job limits the scope of access."],
        D: ["Enable multi-factor authentication for users.","A second factor protects sign-in if the first factor is exposed."],
        E: ["Create IAM roles and attach them to IAM groups.","Groups organize IAM users and take policies. A policy can authorize a user to assume a role."],
      },
      note: "For human access, AWS recommends federation, temporary credentials, MFA, and least-privilege policies.",
    },
    highlights: { "pt-BR": ["conceder aos funcionários","práticas de segurança"], en: ["provide access","employees"] },
  },
  59: {
    en: {
      prompt: "Which of the following are valid benefits of using the AWS Cloud? (Select TWO.)",
      options: {
        A: ["Ability to go global quickly.","Applications can be deployed to other Regions close to new audiences."],
        B: ["Outsource all application development to AWS.","Customers remain responsible for code they develop and deploy."],
        C: ["Total control over data center infrastructure.","AWS operates the data centers, hardware, and virtualization platform."],
        D: ["Outsource all operational risk.","Workload risk depends on customer operations and configuration as well as AWS controls."],
        E: ["Fast provisioning of IT resources.","On-demand IT resources can be made available in minutes."],
      },
      note: "AWS infrastructure makes it easier to provision resources quickly and deploy applications to new geographies.",
    },
    highlights: { "pt-BR": ["benefícios","nuvem AWS"], en: ["benefits","AWS Cloud"] },
  },
  60: {
    en: {
      prompt: "Which AWS service provides a managed software version control system?",
      options: {
        A: ["AWS DataSync","DataSync automates transfers between storage systems."],
        B: ["AWS CodeCommit","CodeCommit hosts private, managed Git repositories for storing and versioning code."],
        C: ["AWS CodePipeline","CodePipeline orchestrates release stages and consumes code from a supported source."],
        D: ["AWS CodeDeploy","CodeDeploy automates application deployment to supported environments."],
      },
      note: "CodeCommit hosts private Git repositories. AWS reopened the service to new customers in November 2025.",
    },
    highlights: { "pt-BR": ["controle de versão de código-fonte"], en: ["version control system"] },
  },
  61: {
    en: {
      prompt: "For which AWS service must the customer patch the guest operating system of the virtual machine running their workload?",
      options: {
        A: ["Amazon DynamoDB","AWS operates the infrastructure and operating system of the managed database."],
        B: ["AWS Lambda","AWS manages the underlying environment. The team maintains its code, dependencies, and any container image it provides for the function."],
        C: ["Amazon EC2","The customer installs updates to the instance's guest operating system."],
        D: ["AWS Fargate","AWS maintains the container execution infrastructure. The customer maintains the contents of their images."],
      },
      note: "On EC2, AWS maintains the underlying infrastructure. The customer manages the guest operating system and the software they install on it.",
    },
    highlights: { "pt-BR": ["aplicar correções","sistema operacional convidado"], en: ["patch the guest operating system","virtual machine"] },
  },
  62: {
    en: {
      prompt: "A company is refactoring a monolithic application into microservices that can be updated and scaled independently. Which best practice of the AWS Well-Architected Framework does this plan relate to?",
      options: {
        A: ["Implement loosely coupled services.","Loosely coupled components can evolve and scale on their own."],
        B: ["Manage changes through automation.","This practice governs operational changes. The scenario emphasizes independence between components."],
        C: ["Stop spending money on undifferentiated heavy lifting.","The proposal describes how to organize application dependencies. Reducing operational overhead is a separate cloud benefit."],
        D: ["Use multiple solutions to improve performance.","Performance improvements depend on resource choices, bottleneck analysis, and measurement. This scenario describes independence between services."],
      },
      note: "Stable interfaces and asynchronous communication where appropriate help isolate changes and allow components to scale separately.",
    },
    highlights: { "pt-BR": ["escalados de forma independente","microsserviços"], en: ["updated and scaled independently","microservices"] },
  },
  63: {
    en: {
      prompt: "Which two options provide a direct, documented way to create an Amazon ElastiCache cluster through a supported console or an infrastructure template? (Select TWO.)",
      options: {
        A: ["AWS CloudFormation","CloudFormation has resource types to declare and create ElastiCache clusters."],
        B: ["AWS Systems Manager","Systems Manager automates operational tasks. A custom runbook can call APIs, while direct wizard and template creation are provided through ElastiCache and CloudFormation."],
        C: ["AWS Concierge","Concierge guides eligible customers on account and billing matters."],
        D: ["AWS Data Pipeline","The service runs data movement and transformation workflows."],
        E: ["AWS Management Console","The ElastiCache console provides a cluster creation wizard."],
      },
      note: "Use the ElastiCache console wizard for interactive creation. CloudFormation provisions resources declared in a template.",
    },
    highlights: { "pt-BR": ["criar diretamente um cluster do Amazon ElastiCache","console compatível ou um modelo de infraestrutura"], en: ["create an Amazon ElastiCache cluster","console or an infrastructure template"] },
  },
  64: {
    en: {
      prompt: "Which of the following statements best describes the concept of agility in relation to cloud computing on AWS? (Select TWO.)",
      options: {
        A: ["The ability to experiment quickly.","Rapid access to environments allows teams to test hypotheses in short cycles."],
        B: ["The ability to automatically scale capacity.","Adjusting capacity in response to demand is a feature of elasticity."],
        C: ["The elimination of wasted capacity.","Matching usage to demand is about capacity sizing and reducing waste."],
        D: ["The speed at which AWS resources can be created.","Teams can get resources in minutes and begin development quickly."],
        E: ["The speed at which AWS rolls out new features.","AWS's release pace describes the evolution of its product catalog."],
      },
      note: "On-demand provisioning shortens the time between an idea and a test, which makes experimentation faster.",
    },
    highlights: { "pt-BR": ["descrevem melhor a agilidade"], en: ["concept of agility"] },
  },
  65: {
    en: {
      prompt: "A website has a global customer base and users have reported poor performance when connecting to the site. Which AWS service delivers website content through a global edge network to reduce latency for geographically dispersed users?",
      options: {
        A: ["Amazon CloudFront","CloudFront delivers content worldwide through a network of points of presence and can cache it there."],
        B: ["Amazon ElastiCache","ElastiCache can accelerate backend data access for an application through in-memory caching."],
        C: ["Amazon EC2 Auto Scaling","The service adjusts the capacity of origin instances in response to demand."],
        D: ["AWS Direct Connect","Direct Connect provides a dedicated link between a network and AWS."],
      },
      note: "The CDN receives the request at a point of presence close to the user. If a valid copy is cached, the CDN can respond without fetching it from the origin.",
    },
    highlights: { "pt-BR": ["rede global de borda","reduzir a latência"], en: ["global edge network","reduce latency"] },
  },
};
