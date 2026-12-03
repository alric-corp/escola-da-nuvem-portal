// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "What is the function of Amazon EC2 Auto Scaling?",
      options: {
        A: ["Scales the size of EC2 instances up or down automatically, based on demand.","A scaling policy adjusts fleet capacity by adding or removing instances. Instance types used for new launches come from the group configuration."],
        B: ["Automatically updates the EC2 pricing model, based on demand.","The group can launch through configured purchase options, including a mix of Spot and On-Demand. The scaling policy adjusts capacity."],
        C: ["Scales the number of EC2 instances in or out automatically, based on demand.","Dynamic scaling can add and remove instances in response to a metric such as average CPU utilization."],
        D: ["Automatically modifies the network throughput of EC2 instances, based on demand.","Per-instance network performance depends on factors such as the instance type and its network bandwidth. Group scaling changes the fleet capacity."],
      },
      note: "An EC2 Auto Scaling group maintains the configured capacity and can launch or terminate instances as demand changes. Dynamic scaling policies determine when capacity changes and by how much.",
    },
    highlights: { "pt-BR": ["função do Amazon EC2 Auto Scaling"], en: ["function of Amazon EC2 Auto Scaling"] },
  },
  2: {
    en: {
      prompt: "An application runs on several EC2 instances in one AWS Region. How should the organization place the instances to keep serving requests if a power failure takes one Availability Zone offline?",
      options: {
        A: ["Launch the EC2 instances into different Availability Zones","Separate zones isolate infrastructure failures. A load balancer can route traffic to healthy instances in the remaining zones."],
        B: ["Launch the EC2 instances in separate regions","Multi-Region deployment can address a broader failure scope. This scenario calls for resilience to a single zone outage within one Region."],
        C: ["Launch the EC2 instances into Edge Locations","CloudFront uses edge locations for content delivery. Standard EC2 instances are placed in Availability Zone subnets for this architecture."],
        D: ["Launch the EC2 instances into different VPCs","VPCs separate virtual networking. Instances in different VPCs can still be placed in the same Availability Zone."],
      },
      note: "Each Availability Zone has independent infrastructure. Distributing instances and their traffic across multiple zones lets healthy instances in another zone continue serving requests. Ensure the surviving capacity can handle demand.",
    },
    highlights: { "pt-BR": ["uma única Região da AWS","falha de energia","uma Zona de Disponibilidade"], en: ["one AWS Region","power failure","one Availability Zone"] },
  },
  3: {
    en: {
      prompt: "What should a Cloud Practitioner ensure when designing a highly available architecture on AWS?",
      options: {
        A: ["The application should continue serving users if a single critical component fails.","Redundancy and automatic recovery help the system keep serving requests after a component failure."],
        B: ["Servers have low-latency and high throughput network connectivity.","Fast connectivity improves performance. Continued service after a component failure also requires a redundant path or recovery mechanism."],
        C: ["There are enough servers to run at peak load available at all times.","Capacity planning helps workloads handle demand. Availability also depends on how capacity is distributed and how the system responds when components fail."],
        D: ["A single monolithic application component handles all operations.","Putting all operations behind one irreplaceable component introduces a single point of failure."],
      },
      note: "Remove single points of failure on critical paths. Redundant healthy components and a way to route traffic or recover automatically help the workload stay available when a component fails.",
    },
    highlights: { "pt-BR": ["projetar","arquitetura de alta disponibilidade"], en: ["designing","highly available architecture"] },
  },
  4: {
    en: {
      prompt: "A Cloud Practitioner wants a built-in check that flags security group rules allowing unrestricted inbound access on selected ports. Which AWS service provides this check?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects metrics and logs and can surface Trusted Advisor results. Trusted Advisor performs this built-in configuration check."],
        B: ["VPC Flow Logs","Flow logs record information about IP traffic observed on network interfaces. The built-in check examines the configured security group rules directly."],
        C: ["AWS CloudTrail","CloudTrail records AWS account activity such as calls that change security group rules. Trusted Advisor evaluates the current rules for this finding."],
        D: ["AWS Trusted Advisor","Trusted Advisor includes a named security check that identifies unrestricted access to selected ports in security group rules."],
      },
      note: "The Security Groups – Specific Ports Unrestricted check inspects configured rules and flags broad inbound access on ports covered by the check. A flagged result identifies a configuration to review.",
    },
    highlights: { "pt-BR": ["verificação integrada","regras de grupos de segurança","acesso de entrada irrestrito"], en: ["built-in check","security group rules","unrestricted inbound access"] },
  },
  5: {
    en: {
      prompt: "According to the AWS Shared Responsibility Model, which two tasks are the responsibility of AWS? (Select TWO.)",
      options: {
        A: ["Provide physical security for Availability Zones.","AWS operates and protects the underlying facilities, including those in its Availability Zones."],
        B: ["Manage identities and permissions for the customer’s team.","AWS operates the IAM service. The customer administers who in its team has permission to access its workloads."],
        C: ["Classify customer data and decide who can access it.","Data classification and access decisions belong to the organization that controls the data."],
        D: ["Encrypt data on the client side and verify its integrity.","With client-side encryption, the customer’s application protects the data before it is sent to a service."],
        E: ["Patch the operating systems underlying Amazon S3.","AWS manages service infrastructure and its operating systems for Amazon S3."],
      },
      note: "AWS secures the physical facilities and maintains the infrastructure and operating systems used to run fully managed services such as Amazon S3. Customers control their data and its permissions and choose client-side safeguards when their workloads require them.",
    },
    highlights: { "pt-BR": ["Modelo de Responsabilidade Compartilhada","responsabilidade da AWS"], en: ["AWS Shared Responsibility Model","responsibility of AWS"] },
  },
  6: {
    en: {
      prompt: "Which statements describe benefits of consolidated billing in AWS Organizations? (Select TWO.)",
      options: {
        A: ["You are charged a fee per user","Consolidated billing is an AWS Organizations feature available at no additional charge."],
        B: ["You can centralize billing for multiple accounts in the management account.","The organization’s management account combines account charges and can pay for member accounts."],
        C: ["Each member account must pay its own bill separately.","The management account can pay the aggregated charges. Member account usage can still be broken down in billing views."],
        D: ["You can combine usage and share volume pricing discounts","Eligible usage is combined across accounts to determine the applicable volume pricing tier."],
        E: ["You pay a fee per linked account","Member accounts incur charges for AWS services they consume. The consolidated billing feature carries no separate per-account fee."],
      },
      note: "The management account pays combined charges from member accounts. AWS can aggregate eligible usage to apply volume pricing tiers. Organizations that need separate invoicing can configure invoice units.",
    },
    highlights: { "pt-BR": ["benefícios","faturamento consolidado"], en: ["benefits","consolidated billing"] },
  },
  7: {
    en: {
      prompt: "A company needs to run cryptographic operations directly in a cluster of dedicated, single-tenant hardware security modules it controls. Which AWS service provides that cluster?",
      options: {
        A: ["AWS Key Management Service (AWS KMS)","KMS manages keys and supports a CloudHSM-backed custom key store. AWS CloudHSM provides and gives the customer direct control over the dedicated cluster in this scenario."],
        B: ["AWS Directory Service","Directory Service provides managed directories for users, computers and directory-aware applications."],
        C: ["AWS CloudHSM","CloudHSM supplies single-tenant hardware security modules in a cluster for cryptographic operations."],
        D: ["AWS Secrets Manager","Secrets Manager stores and rotates application secrets, such as database credentials."],
      },
      note: "AWS CloudHSM provides dedicated hardware security modules to generate, store and use keys, with control over the HSM users. AWS KMS can use a CloudHSM cluster as a custom key store and still presents the KMS key management interface.",
    },
    highlights: { "pt-BR": ["operações criptográficas diretamente","módulos de segurança de hardware dedicados","oferece esse cluster"], en: ["cryptographic operations directly","single-tenant hardware security modules","provides that cluster"] },
  },
  8: {
    en: {
      prompt: "An application has highly dynamic usage patterns. Which characteristics of the AWS Cloud make it cost-effective for this type of workload? (Select TWO.)",
      options: {
        A: ["Strict security","Security controls protect data and workloads. Capacity adjustment and usage-based pricing are the direct cost mechanisms described here."],
        B: ["High availability","High availability keeps the application reachable during failures. Reducing idle capacity as traffic falls is the elasticity benefit."],
        C: ["Reliability","Reliability helps a workload perform its intended function and recover from disruption. This question asks how charges track demand."],
        D: ["Elasticity","The workload can add capacity during demand spikes and relinquish it when demand drops."],
        E: ["Pay-as-you-go pricing","For eligible resources, consumption-based charges can avoid upfront hardware purchases sized to peak demand."],
      },
      note: "Elastic capacity lets a workload scale up during peaks and scale down when traffic falls. Pay-as-you-go pricing ties eligible charges to consumption, helping avoid paying for idle capacity over time.",
    },
    highlights: { "pt-BR": ["padrões de uso que variam bastante","controlar os custos"], en: ["highly dynamic usage patterns","cost-effective"] },
  },
  9: {
    en: {
      prompt: "Which advantages can a company gain by running workloads in the AWS Cloud? (Select TWO.)",
      options: {
        A: ["Higher acquisition costs to support elastic workloads.","Elasticity makes it possible to start with modest capacity and add resources on demand."],
        B: ["Lower overall utilization of server and storage systems.","Matching capacity to demand helps reduce unused resources. Lower utilization means more idle capacity."],
        C: ["Less staff time is required to launch new workloads.","On-demand provisioning can remove equipment ordering and setup from the launch schedule."],
        D: ["Increased productivity for application development teams.","Teams can create environments quickly and devote a larger share of their time to implementing and testing features."],
        E: ["Increased time to market for new application features.","On-demand environments can shorten experimentation and release cycles."],
      },
      note: "On-demand resources and managed services can reduce the time spent acquiring and operating infrastructure. Teams can provision test environments sooner and spend more time developing the application.",
    },
    highlights: { "pt-BR": ["vantagens","executar cargas de trabalho"], en: ["advantages","running workloads"] },
  },
  10: {
    en: {
      prompt: "What can a Cloud Practitioner use AWS Migration Evaluator for when planning a migration to AWS?",
      options: {
        A: ["Enable billing alerts to monitor actual AWS costs compared to estimated costs","AWS Budgets monitors actual or forecast costs against configured thresholds. Migration Evaluator estimates future migration scenarios."],
        B: ["Estimate savings when comparing the AWS Cloud to an on-premises environment","Migration Evaluator collects on-premises data and compares the total cost of ownership across the current environment and candidate AWS configurations."],
        C: ["Generate detailed billing reports for actual AWS usage, with resource and tag breakdowns","AWS Cost and Usage Reports give detailed breakdowns for actual AWS consumption. This migration assessment projects costs based on on-premises inventory and utilization."],
        D: ["Only price a specified list of AWS services, without modeling current on-premises costs","AWS Pricing Calculator can estimate the price of a specified AWS service configuration. Migration Evaluator also considers the current environment for the business case."],
      },
      note: "Migration Evaluator supports a cost-based migration business case. It uses on-premises inventory and utilization data to estimate costs for future AWS configurations and compare them with the existing environment.",
    },
    highlights: { "pt-BR": ["AWS Migration Evaluator","planejar uma migração"], en: ["AWS Migration Evaluator","planning a migration"] },
  },
  11: {
    en: {
      prompt: "Which AWS services run application code as functions or orchestrate application containers? (Select TWO.)",
      options: {
        A: ["Amazon EFS","EFS provides a shared file system that applications can mount."],
        B: ["AWS Lambda","Lambda runs function code when invoked directly or by events."],
        C: ["Amazon ECS","ECS schedules and manages container tasks and services on configured compute capacity."],
        D: ["Amazon DynamoDB","DynamoDB stores key-value and document data."],
        E: ["AWS CloudHSM","CloudHSM provides dedicated modules for cryptographic key operations."],
      },
      note: "Lambda runs function code on demand. Amazon ECS orchestrates containers as tasks on supported compute capacity, such as AWS Fargate or Amazon EC2.",
    },
    highlights: { "pt-BR": ["código da aplicação como funções","orquestram contêineres"], en: ["application code as functions","orchestrate application containers"] },
  },
  12: {
    en: {
      prompt: "A company wants to build and share interactive dashboards for business intelligence reporting. Which AWS offering should it use?",
      options: {
        A: ["Amazon Athena","Athena runs interactive SQL queries over data sources such as Amazon S3. Those query results can feed reports in Quick Sight."],
        B: ["Amazon Redshift","Redshift is a managed data warehouse. It can supply data to a Quick Sight dashboard."],
        C: ["Amazon Kinesis Data Streams","Kinesis Data Streams ingests and delivers streams for real-time processing. Quick Sight publishes dashboards for the reporting audience."],
        D: ["AWS Quick Sight","Quick Sight creates and shares visualizations and interactive dashboards for business intelligence."],
      },
      note: "AWS Quick Sight, previously called Amazon QuickSight, is the business intelligence capability of AWS Quick. It can publish interactive dashboards using prepared data sets or data from services such as Amazon Athena and Amazon Redshift.",
    },
    highlights: { "pt-BR": ["painéis interativos","relatórios de inteligência de negócios"], en: ["interactive dashboards","business intelligence reporting"] },
  },
  13: {
    en: {
      prompt: "A company is migrating virtual machines (VMs) from their data center to the AWS Cloud. The company plans to deploy these migrated machines on Amazon EC2. Which cloud computing model will the company use for this operation?",
      options: {
        A: ["Function as a Service (FaaS)","A platform such as Lambda runs individual functions in a managed runtime. The scenario calls for moving whole virtual machines."],
        B: ["Software as a Service (SaaS)","In SaaS the provider operates a finished application for customers to use. The company in the scenario operates the software inside its EC2 instances."],
        C: ["Platform as a Service (PaaS)","With PaaS a provider manages underlying infrastructure and platform components. The company needs to keep operating the full guest environment it migrated to EC2."],
        D: ["Infrastructure as a Service (IaaS)","IaaS supplies basic compute, networking and storage resources and gives customers control over the operating systems and software installed on their virtual machines."],
      },
      note: "Amazon EC2 gives the company virtualized compute capability. AWS manages the physical infrastructure and virtualization. The company manages its guest operating systems and the applications installed there.",
    },
    highlights: { "pt-BR": ["migrando máquinas virtuais","Amazon EC2"], en: ["migrating virtual machines","Amazon EC2"] },
  },
  14: {
    en: {
      prompt: "Which cloud architecture design principle is supported by deploying workloads across multiple Availability Zones?",
      options: {
        A: ["Enable elasticity.","Elasticity adjusts capacity as the workload demand changes. Spreading a fixed capacity across zones can still improve reliability."],
        B: ["Automate infrastructure.","Infrastructure automation uses tools such as CloudFormation to deploy consistently. Multiple zones describe where the resources run."],
        C: ["Design for agility.","Agility lets teams experiment and change workloads quickly. The direct benefit of running redundant components in multiple zones is resilience to location failures."],
        D: ["Design for failure.","Multiple Availability Zones give the application healthy locations that can take over when one zone experiences a disruption."],
      },
      note: "Plan how the workload continues through an interruption. Running redundant components in multiple Availability Zones helps isolate failures, while routing or failover moves requests to healthy components.",
    },
    highlights: { "pt-BR": ["princípio de arquitetura","várias Zonas de Disponibilidade"], en: ["design principle","multiple Availability Zones"] },
  },
  15: {
    en: {
      prompt: "A Cloud Practitioner must identify the two components of an existing long-term IAM access key used to sign requests from the AWS CLI. Which components make up that credential? (Select TWO.)",
      options: {
        A: ["An IAM Role","An IAM role can supply temporary credentials to the CLI. The question asks for the components of an existing long-term access key."],
        B: ["A private key","An asymmetric private key can authenticate to an EC2 instance through an EC2 key pair. An AWS access key uses a key ID and a secret access key."],
        C: ["An access key ID","The access key ID identifies the applicable access key for programmatic authentication."],
        D: ["A secret access key","The associated secret access key is used when signing requests."],
        E: ["A public key","A public key belongs to an asymmetric key pair. The AWS CLI uses an access key ID in this credential."],
      },
      note: "A long-term IAM access key has an access key ID and a secret access key. Temporary credentials also use a session token. Prefer federation with AWS IAM Identity Center for human CLI access.",
    },
    highlights: { "pt-BR": ["chave de acesso de longa duração do IAM","assinar solicitações"], en: ["long-term IAM access key","sign requests"] },
  },
  16: {
    en: {
      prompt: "Employees currently sign in to the AWS Management Console with IAM user passwords. Which settings directly strengthen that sign-in method? (Select TWO.)",
      options: {
        A: ["AWS Secrets Manager","Secrets Manager manages application secrets such as database credentials. IAM console password controls are configured through IAM."],
        B: ["Strong password policies","An account password policy can require minimum length and restrict password reuse for IAM user passwords."],
        C: ["Security group rules","Security groups control inbound and outbound traffic for associated VPC resources. Console sign-in is an identity/authentication concern."],
        D: ["AWS Multi-Factor Authentication (AWS MFA)","MFA makes a user present an additional authentication factor to complete console sign-in."],
        E: ["AWS Certificate Manager","ACM issues and manages TLS certificates for applications and integrated services. IAM provides the password and MFA settings in the scenario."],
      },
      note: "For IAM users who authenticate with passwords, configure a strong password policy and require MFA to verify an additional factor. For human access, AWS recommends using federated identities through IAM Identity Center with temporary credentials where possible.",
    },
    highlights: { "pt-BR": ["Console de Gerenciamento da AWS","senhas de usuários do IAM","reforçam diretamente"], en: ["AWS Management Console","IAM user passwords","strengthen that sign-in method"] },
  },
  17: {
    en: {
      prompt: "A company that already uses an AWS offline data-transfer service needs to move 70 TB from its on-premises data center into Amazon S3. Its internet connection is slow and unreliable. Which AWS option can transport the bulk data on a physical device?",
      options: {
        A: ["AWS Snowball Edge","Snowball Edge uses a physical device to import large volumes of data into S3. A storage-optimized model with sufficient capacity can carry 70 TB for an existing eligible customer."],
        B: ["AWS Storage Gateway","Storage Gateway connects on-premises storage clients to AWS-backed storage over a network."],
        C: ["AWS DataSync","DataSync copies data over network connectivity. An optional private connection still carries the payload online."],
        D: ["Amazon S3 Glacier storage classes","S3 Glacier classes store archived objects in Amazon S3. The data must already reach S3 for those classes to apply."],
      },
      note: "An eligible existing customer can use a storage-optimized Snowball Edge device sized for the transfer. The customer copies the data to the device locally, then the device is shipped to AWS for import into Amazon S3. Availability is restricted to existing customers.",
    },
    highlights: { "pt-BR": ["já usa","70 TB","dispositivo físico"], en: ["already uses","70 TB","physical device"] },
  },
  18: {
    en: {
      prompt: "According to the AWS shared responsibility model, which task is the customer's responsibility?",
      options: {
        A: ["Updating the guest operating system on Amazon EC2 instances.","The guest operating system is part of the software the EC2 customer administers."],
        B: ["Updating the operating system underlying the managed AWS Lambda runtime.","AWS manages Lambda infrastructure and the managed runtime environment. The customer owns the function code and its dependencies."],
        C: ["Maintaining the infrastructure needed to run Amazon DynamoDB.","AWS runs the infrastructure behind DynamoDB. The customer manages items such as tables, data, and access policies."],
        D: ["Maintaining Amazon API Gateway infrastructure.","AWS operates the infrastructure for API Gateway. The customer configures the API, including its access controls."],
      },
      note: "AWS maintains its physical and virtualization infrastructure. A customer who runs a workload on an EC2 instance manages the guest operating system, including its security patches. With serverless and managed services, AWS runs the underlying infrastructure and customers continue to manage their code, data, and permissions as applicable.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","responsabilidade do cliente"], en: ["shared responsibility model","customer's responsibility"] },
  },
  19: {
    en: {
      prompt: "Which AWS service provides encrypted IPsec tunnels between an on-premises network and an AWS network?",
      options: {
        A: ["AWS Web Application Firewall (WAF)","AWS WAF inspects and filters web requests to supported resources. The requirement is encrypted network-to-network connectivity."],
        B: ["Amazon Virtual Private Cloud (VPC)","A VPC is the logically isolated network for the AWS resources. A VPN connection supplies the encrypted link to the remote network."],
        C: ["AWS Amplify Hosting","Amplify Hosting deploys and hosts web applications. Site-to-Site VPN connects the on-premises network to AWS."],
        D: ["AWS Site-to-Site VPN","This service establishes encrypted IPsec tunnels between the customer network and a supported AWS network gateway."],
      },
      note: "AWS Site-to-Site VPN links networks using encrypted IPsec tunnels. Amazon VPC hosts network resources on the AWS side. AWS Client VPN serves individual clients connecting remotely.",
    },
    highlights: { "pt-BR": ["túneis IPsec criptografados","rede local"], en: ["encrypted IPsec tunnels","on-premises network"] },
  },
  20: {
    en: {
      prompt: "A new e-commerce company is looking for an AWS service to send transactional emails, such as order confirmations and password resets, to their customers.\n\nWhich AWS service would be most appropriate for this task?",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 provides virtual machines on which the customer could operate email software. SES provides the managed email delivery capability."],
        B: ["Amazon Simple Email Service (Amazon SES)","SES is designed to deliver application-generated email such as order confirmations and password reset messages."],
        C: ["Amazon Simple Notification Service (Amazon SNS)","SNS can notify email subscribers of a topic. SES supports sending transactional email directly to each customer."],
        D: ["Amazon Simple Queue Service (Amazon SQS)","SQS queues messages for processing by application components. An application can consume a queue and send its emails with SES."],
      },
      note: "Amazon SES is a managed email service that supports transactional messages. It provides an API and an SMTP interface so applications can send a message to the recipient for each transaction.",
    },
    highlights: { "pt-BR": ["e-mails transacionais","confirmações de pedidos"], en: ["transactional emails","order confirmations"] },
  },
  21: {
    en: {
      prompt: "A company already uses an AWS Snowball Edge device. Which AWS service has compatible compute instances that can run locally on the device?",
      options: {
        A: ["AWS Database Migration Service (AWS DMS)","AWS DMS migrates and replicates databases. The local compute instances in this scenario use EC2-compatible functionality."],
        B: ["AWS Trusted Advisor","Trusted Advisor provides recommendations about eligible AWS resources. The Snowball Edge device runs compatible compute instances."],
        C: ["Amazon EC2","Supported Snowball Edge devices can launch and manage EC2-compatible compute instances on the device itself."],
        D: ["AWS Transform MGN","AWS Transform MGN helps migrate source servers to AWS. The device's local applications run in EC2-compatible instances."],
      },
      note: "Supported Snowball Edge models can run EC2-compatible compute instances locally. The device and software determine which instance types and features are available. AWS Snowball Edge remains available to existing customers.",
    },
    highlights: { "pt-BR": ["já usa um dispositivo AWS Snowball Edge","executadas localmente"], en: ["already uses an AWS Snowball Edge device","run locally"] },
  },
  22: {
    en: {
      prompt: "Which AWS service lets a distributed application publish to a topic that can deliver notifications to both email and SMS subscribers?",
      options: {
        A: ["Amazon Simple Queue Service (Amazon SQS)","SQS uses queues that consumers read. Email and SMS subscriptions to a topic are SNS capabilities."],
        B: ["Amazon Simple Email Service (Amazon SES)","SES provides email delivery. A topic with both email and SMS subscriptions is available in SNS."],
        C: ["Amazon Simple Workflow Service (Amazon SWF)","Amazon SWF coordinates tasks in a workflow. SNS handles topic subscriptions and notification delivery."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","SNS publishes a message to a topic and can deliver it to subscribed phone numbers by SMS and subscribed email addresses."],
      },
      note: "Amazon SNS uses topics for publish/subscribe messaging. A standard topic can send notifications to email and SMS subscriptions. For SMS, Amazon SNS uses the delivery capabilities of AWS End User Messaging SMS.",
    },
    highlights: { "pt-BR": ["publique em um tópico","e-mail e por SMS"], en: ["publish to a topic","email and SMS subscribers"] },
  },
  23: {
    en: {
      prompt: "A company wants to group AWS accounts by financial owner, apply internal pricing rules, and export a separate pro forma AWS Cost and Usage Report 2.0 for each billing group. Which AWS service configures the billing groups and pricing rules?",
      options: {
        A: ["AWS Billing and Cost Management","Billing and Cost Management is the overall console and suite for managing AWS spending. Billing Conductor supplies the specific billing groups and pricing rules in this scenario."],
        B: ["AWS Cost Explorer","Cost Explorer visualizes and analyzes cost and usage data. Billing Conductor defines the groups and internal rates."],
        C: ["AWS Budgets","AWS Budgets tracks costs and usage against defined targets. The requested pro forma reporting requires billing groups and pricing rules."],
        D: ["AWS Billing Conductor","Billing Conductor configures billing groups and pricing plans. AWS Data Exports uses those settings to create the group-specific pro forma CUR 2.0."],
      },
      note: "AWS Billing Conductor defines billing groups and pricing plans for internal cost reporting or allocation. AWS Data Exports can produce a pro forma CUR 2.0 for each billing group. The pro forma figures are separate from the invoice AWS issues. The current CLF-C02 exam guide lists AWS Billing Conductor as out of scope.",
    },
    highlights: { "pt-BR": ["regras internas de preços","relatório pro forma de custo e uso da AWS"], en: ["internal pricing rules","separate pro forma AWS Cost and Usage Report 2.0"] },
  },
  24: {
    en: {
      prompt: "What can be used to allow an application running on an Amazon EC2 instance to securely store data in an Amazon S3 bucket without using long-term credentials?",
      options: {
        A: ["Amazon Connect Customer","Connect Customer is a contact center service. The EC2 workload needs an authorization mechanism for its S3 requests."],
        B: ["IAM role","An IAM role provides temporary credentials for the permissions the application needs. EC2 presents the role through the instance profile."],
        C: ["AWS Systems Manager","Systems Manager helps operate managed nodes. The application receives its S3 permissions from an IAM role."],
        D: ["An IAM user’s long-term access key","A long-term key is stored and managed as a persistent credential. An IAM role gives the instance temporary credentials instead."],
      },
      note: "Give the EC2 instance an IAM role through an instance profile. Its policies grant the actions the application needs on the selected bucket and objects. AWS supplies temporary credentials for the role and refreshes them.",
    },
    highlights: { "pt-BR": ["aplicação em uma instância do Amazon EC2","sem usar credenciais de longo prazo"], en: ["application running on an Amazon EC2 instance","without using long-term credentials"] },
  },
  25: {
    en: {
      prompt: "A company runs an application on Amazon EC2 with steady baseline usage and variable demand above that baseline. Which actions directly reduce compute cost by lowering the effective price of eligible usage or reducing excess capacity? (Select TWO.)",
      options: {
        A: ["Configure a budget that only sends an alert when EC2 spending reaches a threshold.","This configuration only notifies recipients. Separate budget actions can apply controls to selected resources."],
        B: ["Create a policy to restrict IAM users from accessing the Amazon EC2 console.","This is an access control. By itself it changes neither the price of running capacity nor the number of instances in use."],
        C: ["Purchase Amazon EC2 Reserved Instances.","An appropriate commitment can lower the effective price of matching instances for a predictable baseline."],
        D: ["Create users in a single Region to reduce the spread of EC2 instances globally.","IAM identities do not determine the Region of an EC2 deployment. The relevant cost drivers are the infrastructure and its purchase options."],
        E: ["Implement Auto Scaling groups to add and remove instances based on demand.","When scaling follows demand, capacity can shrink during quiet periods, reducing charges for unnecessary running instances."],
      },
      note: "Reserved Instances can reduce the effective charge for matching EC2 usage when the term and workload justify the commitment. EC2 Auto Scaling can add instances as demand rises and remove excess instances when demand falls. Budget alerts and actions serve to track spending and apply selected controls.",
    },
    highlights: { "pt-BR": ["uso mínimo estável","preço efetivo do uso elegível","diminuir o excesso de capacidade"], en: ["steady baseline usage","effective price of eligible usage","reducing excess capacity"] },
  },
  26: {
    en: {
      prompt: "Under the AWS shared responsibility model, which task is the customer responsible for when an Amazon S3 bucket must use a customer-managed KMS key?",
      options: {
        A: ["Maintaining the physical network supporting Amazon S3.","AWS manages the physical network that runs its cloud services."],
        B: ["Maintaining firewall settings on AWS network hardware.","AWS maintains controls on its underlying network equipment. Customers configure the service settings and access controls exposed to them."],
        C: ["Securing servers and racks at AWS data centers.","Protecting physical equipment and data center facilities is an AWS responsibility."],
        D: ["Configure server-side encryption to use the required KMS key and manage access to the key.","The customer selects the required key and manages who can use it. S3 applies server-side encryption as a managed service."],
      },
      note: "Amazon S3 applies baseline server-side encryption automatically. If company policy requires server-side encryption using a customer-managed KMS key, the customer configures that option and manages key permissions. AWS operates the service and its underlying encryption infrastructure.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","chave do KMS gerenciada pelo cliente"], en: ["shared responsibility model","customer-managed KMS key"] },
  },
  27: {
    en: {
      prompt: "Which practices directly support the Security pillar of the AWS Well-Architected Framework by making activity traceable and protecting information? (Select TWO.)",
      options: {
        A: ["Deploy globally in minutes.","Global infrastructure gives a workload more deployment locations. The requested practices concern activity records and protection of data."],
        B: ["Monitor, alert, and audit actions and changes to AWS resources.","Logs, monitoring, and alerts make it possible to track and investigate actions and changes."],
        C: ["Analyze and attribute expenditures.","Cost attribution helps teams understand where spending originates."],
        D: ["Protect data in transit and at rest.","Use appropriate controls for stored data and for data moving between systems."],
        E: ["Define routine deployment procedures as code for repeatable releases.","Repeatable, code-based deployment belongs to operational excellence. It can also serve security needs when the automation includes security controls."],
      },
      note: "Traceability helps teams monitor and investigate activity and changes. Protecting data at rest and in transit requires controls appropriate to the data and where it is handled. Practices such as automation can support security, but the question asks about traceability and data protection specifically.",
    },
    highlights: { "pt-BR": ["pilar de segurança","tornar as atividades rastreáveis","proteger as informações"], en: ["Security pillar","making activity traceable","protecting information"] },
  },
  28: {
    en: {
      prompt: "Which AWS service uses service control policies (SCPs) to set the maximum permissions for member accounts?",
      options: {
        A: ["Availability Zones","An Availability Zone is a location within a Region. SCPs define permission limits across an organization’s accounts."],
        B: ["AWS Organizations","SCPs are organization policies. They can be attached to the organization root, organizational units, and member accounts."],
        C: ["AWS Global Infrastructure","The global infrastructure provides the locations and facilities that host AWS services. AWS Organizations applies the account-level permission limits."],
        D: ["AWS Regions","Regions specify where resources run. An SCP can restrict allowed Regions, but its policy attachment is within AWS Organizations."],
      },
      note: "In an organization with all features enabled, SCPs restrict the maximum permissions available to principals in member accounts. An IAM policy or another applicable policy supplies the permission grant. The management account is outside the scope of SCPs.",
    },
    highlights: { "pt-BR": ["políticas de controle de serviço (SCPs)","permissões máximas das contas-membro"], en: ["service control policies (SCPs)","maximum permissions for member accounts"] },
  },
  29: {
    en: {
      prompt: "Which AWS console service provides on-demand access to AWS compliance documents, such as its SOC reports?",
      options: {
        A: ["AWS Security Hub","Security Hub and Security Hub CSPM help assess and prioritize security issues in customer environments. AWS Artifact distributes AWS audit reports."],
        B: ["AWS Identity and Access Management (IAM)","IAM manages access and permissions. Users who need AWS compliance reports retrieve them in Artifact with appropriate permissions."],
        C: ["AWS Artifact","Artifact gives authorized users access to reports about AWS compliance, including AWS SOC reports."],
        D: ["AWS Certificate Manager (ACM)","ACM provisions and manages TLS certificates for applications and services. AWS compliance reports are provided through Artifact."],
      },
      note: "AWS Artifact provides reports and agreements that document aspects of AWS compliance. Security Hub and Security Hub CSPM serve customers who need to understand and improve the security posture of their own environments.",
    },
    highlights: { "pt-BR": ["acesso sob demanda","documentos de conformidade da AWS"], en: ["on-demand access","AWS compliance documents"] },
  },
  30: {
    en: {
      prompt: "When comparing the total cost of ownership (TCO) of a self-hosted application with a deployment on AWS, which costs belong to the on-premises physical infrastructure baseline? (Select TWO.)",
      options: {
        A: ["Physical compute hardware","Purchase, replacement, or leasing of physical servers belongs to the on-premises infrastructure baseline."],
        B: ["Operating system administration","Staff time for operating system administration can be an operating cost in the TCO calculation. The question asks for physical infrastructure."],
        C: ["Project management services","Project management is a labor or services cost. Include it in the relevant scenario when it affects the broader comparison."],
        D: ["Network infrastructure in the data center","Physical networking equipment and its associated costs belong to the on-premises infrastructure baseline."],
        E: ["Database schema development","Schema development is application development labor. It is accounted for separately from data center equipment."],
      },
      note: "A TCO comparison uses the same period and scope for both scenarios. The on-premises infrastructure baseline includes physical servers and data center networking. Staff time, licenses, and other operating costs also matter to overall TCO when those costs are relevant.",
    },
    highlights: { "pt-BR": ["custo total de propriedade (TCO)","infraestrutura física local"], en: ["total cost of ownership (TCO)","on-premises physical infrastructure"] },
  },
  31: {
    en: {
      prompt: "Which economic principle can lower a cloud provider’s cost per unit when it aggregates demand from many customers?",
      options: {
        A: ["The AWS global infrastructure","Infrastructure consists of the physical and logical locations supporting AWS. Economies of scale explain cost benefits from serving greater combined demand."],
        B: ["Economies of scale","Aggregating demand allows fixed costs to be spread across more units and can reduce the cost of providing each unit."],
        C: ["Pay-as-you-go pricing","This means customers are charged for what they consume. Economies of scale explain what can make it cheaper for the provider to supply each unit."],
        D: ["Reserved Instance pricing","An eligible commitment gives a discount on matching compute usage. The principle in this question concerns demand aggregated across customers."],
      },
      note: "A cloud provider can serve aggregated demand using shared infrastructure and large-scale purchasing. Lower unit costs can translate into lower prices for customers. The prices of particular services can vary over time.",
    },
    highlights: { "pt-BR": ["reduzir o custo unitário de um provedor de nuvem","agrega a demanda de muitos clientes"], en: ["lower a cloud provider’s cost per unit","aggregates demand from many customers"] },
  },
  32: {
    en: {
      prompt: "A Cloud Practitioner believes that resources hosted on AWS are being used to send abusive traffic to the company’s systems. Which AWS team should receive the abuse report?",
      options: {
        A: ["AWS Trust & Safety team","AWS identifies Trust & Safety as the team for reporting abusive use of AWS resources."],
        B: ["AWS Professional Services","Professional Services helps organizations implement and operate cloud solutions. Trust & Safety handles reports of abuse involving AWS resources."],
        C: ["AWS Technical Account Manager (TAM)","A technical account manager provides technical guidance to eligible support customers. The AWS abuse process is handled by Trust & Safety."],
        D: ["AWS Partner Network (APN)","APN is an ecosystem for companies that develop solutions and services with AWS. Trust & Safety receives AWS resource abuse reports."],
      },
      note: "AWS Trust & Safety receives reports of suspected abuse involving AWS resources. Use the AWS abuse reporting channel for the report. The company can handle protection of its systems through its own incident response process.",
    },
    highlights: { "pt-BR": ["recursos hospedados na AWS","receber a denúncia"], en: ["resources hosted on AWS","abuse report"] },
  },
  33: {
    en: {
      prompt: "A company still needs IAM users for a limited set of identities. Which practices help manage those users and their permissions securely? (Select TWO.)",
      options: {
        A: ["Grant maximum privileges to IAM users.","Least privilege keeps authorization limited to the actions and resources required for the task."],
        B: ["Use groups to assign permissions to IAM users.","Policies attached to a group establish common permissions for users who have the same access needs."],
        C: ["Use an individual IAM user for each identity that requires one.","Distinct identities keep credentials and activity attribution separate. Federation and temporary credentials remain the preferred way to provide workforce access."],
        D: ["Embed access keys in application code.","Use an IAM role or another supported source of temporary credentials for workloads. This keeps persistent access keys out of source code."],
        E: ["Use inline policies for all shared permissions instead of reusable managed policies.","Managed policies can be attached to several identities. An inline policy is useful when you need a strict policy-to-identity relationship."],
      },
      note: "AWS recommends federation and temporary credentials for people who need AWS access. Where IAM users are still required, keep identities distinct, group users with shared permission needs, and grant least privilege. Managed policies make common permissions easier to reuse. Inline policies have a place when a policy must remain tied to one identity.",
    },
    highlights: { "pt-BR": ["ainda precisa de usuários do IAM","gerenciar esses usuários e suas permissões"], en: ["still needs IAM users","manage those users and their permissions"] },
  },
  34: {
    en: {
      prompt: "A company serves public web content and connects users worldwide to regional applications. Which services use the AWS edge network to help reduce latency for those users? (Select TWO.)",
      options: {
        A: ["AWS Direct Connect","Direct Connect provides dedicated connectivity from a customer network to AWS. It serves that connected network, while the scenario asks about public users worldwide."],
        B: ["Amazon VPC","VPC gives resources a logically isolated network. Global edge delivery and acceleration are separate capabilities."],
        C: ["Amazon CloudFront","CloudFront uses edge locations to deliver web content with lower latency. When content can be cached, an edge location can serve it to the viewer."],
        D: ["Application Auto Scaling","Application Auto Scaling adjusts capacity for supported scalable resources. It can reduce resource pressure, but the question asks about edge delivery and network paths."],
        E: ["AWS Global Accelerator","Global Accelerator takes supported TCP or UDP traffic into the AWS global network at the edge and selects suitable endpoints using factors such as location, endpoint health, and configured routing controls."],
      },
      note: "CloudFront is a content delivery network that can cache eligible content near viewers and optimize delivery from origins. Global Accelerator takes supported application traffic into the AWS network at edge locations and routes that traffic to appropriate regional endpoints.",
    },
    highlights: { "pt-BR": ["conteúdo web público","usuários de diversos países","rede de borda da AWS"], en: ["public web content","users worldwide","AWS edge network"] },
  },
  35: {
    en: {
      prompt: "Which use cases can Amazon S3 handle directly using its object storage features? (Select TWO.)",
      options: {
        A: ["In-memory data cache","ElastiCache holds frequently accessed data in memory. S3 stores data as objects in buckets."],
        B: ["Message queue","Amazon SQS supports queuing features including receiving and deleting messages through consumer operations. S3 is commonly used with event notifications to integrate with a separate queue."],
        C: ["Media hosting","S3 stores and serves media objects such as images, audio, and video, subject to the chosen access permissions."],
        D: ["Use a bucket as the root boot volume of an EC2 instance","An EC2 instance boots from a root volume backed by Amazon EBS or, for supported legacy configurations, an instance store. A bucket can hold installation files or backups."],
        E: ["Host a static website","S3 static website hosting lets a general purpose bucket serve the index document and other site assets."],
      },
      note: "An S3 bucket can store and serve media files as objects. A general purpose bucket can also serve static web pages and assets through its website endpoint. A static website serves files such as HTML, CSS, and JavaScript.",
    },
    highlights: { "pt-BR": ["Amazon S3","diretamente","armazenamento de objetos"], en: ["Amazon S3","directly","object storage"] },
  },
  36: {
    en: {
      prompt: "A company needs third-party software for a workload running on AWS. Which AWS service provides a catalog to find and purchase that software?",
      options: {
        A: ["AWS License Manager","License Manager helps track software license use and manage licensing rules. Marketplace is the catalog for discovering and acquiring the product."],
        B: ["AWS Resource Access Manager","AWS RAM helps share supported AWS resources with other accounts or AWS Organizations entities. Marketplace handles software procurement."],
        C: ["AWS Managed Services","AMS provides ongoing operations management for AWS infrastructure. Its role is to help run the customer environment."],
        D: ["AWS Marketplace","Buyers can find a third-party listing in the catalog, review the terms, and subscribe to or purchase it."],
      },
      note: "AWS Marketplace lists third-party software products. Buyers can review a listing and its purchase or subscription terms, and deploy or access the product according to its delivery method.",
    },
    highlights: { "pt-BR": ["software de terceiros","encontrar e comprar"], en: ["third-party software","find and purchase"] },
  },
  37: {
    en: {
      prompt: "A company is migrating an on-premises NoSQL database that stores key-value data. Which AWS service provides a serverless database that natively supports this data model?",
      options: {
        A: ["Amazon Redshift","Amazon Redshift is a data warehouse that uses SQL for analytics over large datasets. The scenario calls for an operational key-value database."],
        B: ["Amazon Aurora","Amazon Aurora is a managed relational database with MySQL-compatible and PostgreSQL-compatible editions. The scenario requires a NoSQL key-value model."],
        C: ["Amazon DynamoDB","Amazon DynamoDB provides a serverless key-value and document store. Applications can read an item by its primary key."],
        D: ["Amazon RDS for MySQL","Amazon RDS for MySQL operates a relational MySQL database. Its tables and SQL queries follow the relational model."],
      },
      note: "Amazon DynamoDB is a managed, serverless NoSQL database for key-value and document data. A table identifies items by their primary key, and the service manages its database infrastructure.",
    },
    highlights: { "pt-BR": ["banco de dados NoSQL","dados de chave-valor","banco de dados sem servidor"], en: ["NoSQL database","key-value data","serverless database"] },
  },
  38: {
    en: {
      prompt: "A company plans to develop and run an application on AWS. Which capabilities can it use when designing for changing demand and availability? (Select TWO.)",
      options: {
        A: ["Configure capacity to adjust as demand changes.","Features such as EC2 Auto Scaling can add or remove instances when a policy responds to changing demand."],
        B: ["Have AWS automatically replicate all application data worldwide.","Cross-Region replication depends on the service and configuration. In S3, a cross-Region replication rule identifies the source and destination buckets."],
        C: ["Have AWS patch any custom application code.","The customer remains responsible for code they develop and install on services such as Amazon EC2. AWS maintains the infrastructure beneath it."],
        D: ["Have AWS fully manage every part of the custom application.","AWS responsibilities depend on the service. The customer retains responsibility for their custom application and settings."],
        E: ["Deploy components across Availability Zones for resilience.","Separate Availability Zones provide distinct locations within a Region so that a workload can continue serving traffic from healthy components."],
      },
      note: "Scaling policies can align available capacity with demand. Deploying across Availability Zones within a Region helps keep capacity available if one location fails. The team configures the design according to the workload requirements.",
    },
    highlights: { "pt-BR": ["variações de demanda","disponibilidade"], en: ["changing demand","availability"] },
  },
  39: {
    en: {
      prompt: "Under the AWS shared responsibility model, which security task for an EC2 workload is AWS responsible for?",
      options: {
        A: ["Choosing encryption settings for the application’s stored data","AWS provides encryption capabilities, including defaults for services such as S3. Selecting settings that meet a workload’s requirements is the customer’s role."],
        B: ["Granting permissions to the company’s users and application roles","The customer sets access permissions for their users and workload identities through IAM or other supported controls."],
        C: ["Updating Amazon EC2 host firmware","The firmware runs on the physical hosts operated by AWS. Keeping that infrastructure up to date is part of AWS’s responsibility."],
        D: ["Updating the guest operating system of an EC2 instance","The guest operating system runs inside the customer’s instance. The customer is responsible for updating it."],
      },
      note: "AWS maintains the physical hosts and the virtualization platform running EC2. The customer manages their guest operating system, permissions, and data protection settings for the workload.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","carga de trabalho no EC2","AWS é responsável"], en: ["shared responsibility model","EC2 workload","AWS responsible"] },
  },
  40: {
    en: {
      prompt: "Which of the following best describes an Availability Zone in the AWS Cloud?",
      options: {
        A: ["One or more data centers within one AWS Region, with redundant power and networking","A zone is a distinct infrastructure location within a Region, with its own facilities and redundant connectivity."],
        B: ["A geographic area that contains multiple Availability Zones","An AWS Region is the geographic area that comprises multiple Availability Zones."],
        C: ["A subnet for deploying resources into","A subnet belongs to a single Availability Zone and defines part of a VPC’s IP address range."],
        D: ["One or more edge locations based around the world","Edge locations serve purposes such as delivering content near CloudFront viewers. Each Availability Zone is part of a specific Region."],
      },
      note: "An Availability Zone is an infrastructure location within an AWS Region. It contains one or more data centers with redundant power and connectivity. An application can use multiple zones to limit the impact of failures in any one zone.",
    },
    highlights: { "pt-BR": ["zona de disponibilidade","nuvem AWS"], en: ["Availability Zone","AWS Cloud"] },
  },
  41: {
    en: {
      prompt: "Which AWS service lets you set custom cost and usage budgets and get alerts when a defined threshold is exceeded?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor runs checks and recommends improvements, including cost optimization opportunities."],
        B: ["Cost Explorer","Cost Explorer helps visualize AWS costs and usage. For notifications based on custom budget thresholds, use AWS Budgets."],
        C: ["Consolidated billing","Consolidated billing combines eligible charges for multiple accounts in AWS Organizations. Budgets and their notifications are configured separately."],
        D: ["AWS Budgets","AWS Budgets tracks costs and usage against defined budgets and can notify you when alert criteria are met."],
      },
      note: "AWS Budgets can notify you when defined thresholds are reached, such as thresholds for actual or forecasted cost. A notification by itself does not stop resources. Some budgets can also trigger specifically configured actions.",
    },
    highlights: { "pt-BR": ["orçamentos personalizados de custo e uso","receber alertas"], en: ["custom cost and usage budgets","get alerts"] },
  },
  42: {
    en: {
      prompt: "A workload cannot tolerate losing running EC2 instances because AWS reclaims spare capacity. Which purchasing option should the company avoid for this workload?",
      options: {
        A: ["Spot Instances","EC2 can interrupt a running Spot Instance when it needs to reclaim the capacity."],
        B: ["On-Demand Instances","This option charges for usage without a term commitment. It runs on On-Demand capacity, outside the Spot lifecycle."],
        C: ["Standard Reserved Instances","A Standard Reserved Instance provides a pricing benefit for matching usage. Zonal offerings may also reserve capacity. Those terms are separate from Spot interruptions and do not guarantee application availability."],
        D: ["Convertible Reserved Instances","The Convertible class lets customers exchange the reservation under specified conditions. The pricing benefit applies to usage that meets the terms of the reservation."],
      },
      note: "EC2 Spot Instances use spare capacity that AWS can reclaim. For a workload that cannot tolerate that specific type of interruption, choose a purchasing option other than Spot and design for infrastructure failures separately.",
    },
    highlights: { "pt-BR": ["perder instâncias EC2 em execução","recupera capacidade ociosa"], en: ["losing running EC2 instances","reclaims spare capacity"] },
  },
  43: {
    en: {
      prompt: "Different business units use separate member accounts in the same AWS organization. Which feature can combine their eligible usage when calculating volume pricing tiers for services such as Amazon S3?",
      options: {
        A: ["AWS Organizations service control policies (SCPs).","SCPs define boundaries for the permissions available to accounts. Volume pricing is a billing function."],
        B: ["Cost Explorer utilization reports.","Cost Explorer reports are used to analyze usage and charges. Consolidated billing is what combines the eligible usage for pricing."],
        C: ["AWS Organizations consolidated billing.","Consolidated billing combines eligible usage across accounts to determine which volume tiers apply for participating AWS services."],
        D: ["All Upfront Reserved Instances.","Upfront payment is one way to get a reservation rate for matching usage. Usage tiers for services such as Amazon S3 are calculated through consolidated billing."],
      },
      note: "With consolidated billing, AWS combines usage from member accounts to calculate eligible volume pricing tiers. The management account centralizes payment. Invoice arrangements can vary with the seller of record and billing configuration.",
    },
    highlights: { "pt-BR": ["contas-membro separadas","uso elegível","faixas de preço por volume"], en: ["separate member accounts","eligible usage","volume pricing tiers"] },
  },
  44: {
    en: {
      prompt: "A user needs an AWS service that produces automated findings for software package vulnerabilities and unintended network reachability on supported Amazon EC2 instances. Which service should they use?",
      options: {
        A: ["Amazon Inspector","EC2 scanning in Amazon Inspector evaluates eligible instances for software package vulnerabilities and can report open network paths."],
        B: ["Amazon Macie","Macie discovers sensitive data and evaluates security posture in Amazon S3. For instance package and reachability findings, use Amazon Inspector."],
        C: ["AWS Config","AWS Config records resource configurations and evaluates them against rules. Inspector scans packages and assesses reachability for EC2 instances."],
        D: ["EC2 security groups","A security group controls permitted traffic for an associated resource. Inspector provides findings on reachability and vulnerable packages."],
      },
      note: "Amazon Inspector can generate findings from package vulnerability and network reachability scans of EC2 instances. Package scan coverage depends on the operating system and supported scan mode.",
    },
    highlights: { "pt-BR": ["vulnerabilidades de pacotes de software","acessibilidade de rede não intencional","instâncias compatíveis do Amazon EC2"], en: ["software package vulnerabilities","unintended network reachability","supported Amazon EC2 instances"] },
  },
  45: {
    en: {
      prompt: "Which AWS service provides managed protection against distributed denial-of-service (DDoS) events for supported applications and resources?",
      options: {
        A: ["Security group","Security groups use stateful rules to control network traffic for the resources they protect. Shield provides managed DDoS mitigation."],
        B: ["Amazon GuardDuty","GuardDuty detects suspicious activity and produces security findings. Shield is the AWS service specialized in managed DDoS protection."],
        C: ["AWS Shield","Shield is designed to detect and mitigate DDoS events. Coverage and capabilities depend on the tier and protected resource."],
        D: ["Network access control list (ACL)","A network ACL applies stateless traffic rules at the subnet boundary. Shield provides automated mitigation for supported resources."],
      },
      note: "AWS Shield Standard provides automatic protection against common DDoS events at the network and transport layers. AWS Shield Advanced extends detection and mitigation for eligible protected resources.",
    },
    highlights: { "pt-BR": ["proteção gerenciada","negação de serviço distribuída"], en: ["managed protection","distributed denial-of-service"] },
  },
  46: {
    en: {
      prompt: "Which AWS service is a fully-managed source control service that hosts secure Git-based repositories?",
      options: {
        A: ["AWS CodeCommit","CodeCommit hosts private, managed Git repositories for version control."],
        B: ["AWS CodeDeploy","CodeDeploy automates the deployment of application revisions to supported targets such as EC2, AWS Lambda, or Amazon ECS."],
        C: ["AWS CodeBuild","CodeBuild compiles source code, runs tests, and produces build artifacts from configured inputs."],
        D: ["AWS CodePipeline","CodePipeline orchestrates release stages such as source, build, and deployment. A repository service can provide the source for a stage."],
      },
      note: "AWS CodeCommit hosts private Git repositories. Developers can use standard Git clients with AWS-managed access controls. AWS reopened CodeCommit to new customers in November 2025.",
    },
    highlights: { "pt-BR": ["repositórios Git","controle de código-fonte"], en: ["source control","Git-based repositories"] },
  },
  47: {
    en: {
      prompt: "Which benefits can a company gain by using AWS Cloud services? (Select TWO.)",
      options: {
        A: ["Trade upfront capital expenses for variable expenses based on usage","Consumption-based pricing can replace some upfront purchases of servers and data center equipment for the workloads moved to the cloud."],
        B: ["No responsibility for security","The customer retains responsibilities such as managing their data and access. The division of responsibilities depends on the service."],
        C: ["Variable expenses are replaced with capital expenses","AWS consumption-based pricing can shift costs in the other direction, from capital expenses to variable usage expenses."],
        D: ["Increased agility","Teams can provision resources on demand and use them quickly to test ideas and deploy changes."],
        E: ["User control of physical infrastructure","AWS manages the physical facilities and infrastructure on which cloud services run."],
      },
      note: "Paying for usage can reduce the need for large upfront infrastructure purchases. On-demand resource provisioning can shorten the time teams need to experiment and deploy.",
    },
    highlights: { "pt-BR": ["benefícios","serviços da nuvem AWS"], en: ["benefits","AWS Cloud services"] },
  },
  48: {
    en: {
      prompt: "Which built-in dashboard view displays AWS events affecting your account and scheduled changes that might affect your resources?",
      options: {
        A: ["AWS Health Dashboard – Service health (public view)","This page shows public service events by Region. Personalized information for your account appears in the account health view after sign-in."],
        B: ["AWS Health Dashboard – Your account health","This view lists issues and scheduled changes relevant to the signed-in account. Event details can show affected resources and planned maintenance."],
        C: ["AWS Trusted Advisor dashboard","Trusted Advisor presents results of checks and recommendations for an AWS environment. The account health view lists scheduled AWS Health events."],
        D: ["Amazon CloudWatch dashboard","CloudWatch dashboards display configured views of telemetry, including metrics and alarms. AWS Health provides the built-in account event and scheduled changes views."],
      },
      note: "The AWS Health Dashboard has an account view with personalized events, scheduled changes, and details of affected resources when available. Its service health page is public and shows broader AWS service events.",
    },
    highlights: { "pt-BR": ["eventos da AWS que afetam sua conta","mudanças programadas"], en: ["events affecting your account","scheduled changes"] },
  },
  49: {
    en: {
      prompt: "A developer wants to upload Node.js application code to a managed application platform. The platform should set up load balancing and automatic scaling in a selected Amazon VPC. Which service should the developer choose?",
      options: {
        A: ["Amazon Lightsail","Lightsail offers packaged hosting and can connect to supported AWS resources through VPC peering. The integrated application deployment environment specified here is provided by Elastic Beanstalk."],
        B: ["Amazon EC2","EC2 supplies virtual servers for running the application. The team would configure the software environment, deployment, and scaling tools for those servers."],
        C: ["AWS Elastic Beanstalk","With a supported Node.js platform, Beanstalk accepts an application bundle and manages the deployment and infrastructure of the configured load-balanced environment."],
        D: ["AWS CloudFormation","CloudFormation provisions AWS resources declared in a template, which can include a Beanstalk environment. Beanstalk provides the managed application deployment platform."],
      },
      note: "Elastic Beanstalk can deploy Node.js code onto a managed application environment. A load-balanced environment can provision instances, load balancing, and automatic scaling in a selected VPC.",
    },
    highlights: { "pt-BR": ["código de uma aplicação Node.js","plataforma gerenciada","escalabilidade automática"], en: ["upload Node.js application code","managed application platform","automatic scaling"] },
  },
  50: {
    en: {
      prompt: "Which Amazon EC2 tool acts as a stateful virtual firewall for inbound and outbound traffic at an instance’s network interface?",
      options: {
        A: ["Security group","A security group is associated with an instance’s network interface and controls allowed traffic using stateful rules."],
        B: ["AWS Shield","Shield mitigates DDoS events for AWS resources. Security groups configure the permitted connections for the network interface."],
        C: ["Network access control list (ACL)","An ACL applies stateless traffic rules at the subnet boundary, with separate inbound and outbound rules."],
        D: ["AWS WAF","AWS WAF evaluates HTTP or HTTPS requests at supported resources, including CloudFront distributions and Application Load Balancers. The EC2 network interface is controlled by security groups."],
      },
      note: "Security groups control traffic to and from the network interfaces of associated resources. They are stateful, so responses to permitted traffic are automatically allowed. A network ACL applies at the subnet boundary and handles each direction separately.",
    },
    highlights: { "pt-BR": ["firewall virtual com controle de estado","tráfego de entrada e de saída","interface de rede"], en: ["stateful virtual firewall","inbound and outbound traffic","network interface"] },
  },
  51: {
    en: {
      prompt: "Which benefit of AWS enables companies to replace upfront fixed expenses with variable expenses when using on-demand technology services?",
      options: {
        A: ["Global reach","Global reach helps serve users in multiple geographic locations. Consumption-based pricing is the financial mechanism in this scenario."],
        B: ["Economies of scale","Aggregating demand across customers can give AWS economies of scale and lower unit costs. Pay-as-you-go is how the customer ties spending to consumption."],
        C: ["Pay-as-you-go pricing","Charges depend on actual consumption under the selected pricing option, reducing the need to pre-purchase infrastructure for a workload."],
        D: ["High availability","High availability concerns keeping a workload available during disruptions. It is a design goal for reliability."],
      },
      note: "Pay-as-you-go pricing ties charges to consumption. With on-demand services, a company can provision and release capacity as needed and pay according to the service’s usage dimensions.",
    },
    highlights: { "pt-BR": ["despesas fixas antecipadas","despesas variáveis","sob demanda"], en: ["upfront fixed expenses","variable expenses","on-demand"] },
  },
  52: {
    en: {
      prompt: "Which AWS service orchestrates Docker-compatible containers and keeps a desired number of tasks running for a long-lived web service?",
      options: {
        A: ["Amazon Machine Image (AMI)","An AMI describes the image and storage mappings for an EC2 instance."],
        B: ["Amazon ECS","The ECS scheduler starts container tasks and replaces stopped tasks to maintain the desired count."],
        C: ["Amazon ECR","ECR is an image registry. A compatible runtime can pull and run images from the registry."],
        D: ["AWS Lambda","Lambda accepts container images as a packaging format for functions that run when invoked."],
      },
      note: "Amazon ECS runs container tasks and maintains the desired task count for a service. Capacity can come from options such as Amazon EC2 or AWS Fargate.",
    },
    highlights: { "pt-BR": ["orquestra contêineres","número desejado de tarefas"], en: ["orchestrates Docker-compatible containers","desired number of tasks"] },
  },
  53: {
    en: {
      prompt: "Which AWS Organizations feature lets a company's management account pay AWS charges centrally for its member accounts?",
      options: {
        A: ["AWS Cost Explorer","It filters and analyzes cost and usage history."],
        B: ["AWS Cost and Usage Reports","It provides detailed billing and usage data through reports and exports."],
        C: ["Amazon Cloud Directory","It is a directory service for storing data in hierarchical structures."],
        D: ["Consolidated billing","It centralizes responsibility for payment in the AWS Organizations management account."],
      },
      note: "With consolidated billing, the management account receives and pays member account charges. Invoice units and billing configurations can affect invoicing.",
    },
    highlights: { "pt-BR": ["conta de gerenciamento","pague de forma centralizada"], en: ["management account","pay AWS charges centrally"] },
  },
  54: {
    en: {
      prompt: "Which AWS hybrid storage service enables a user’s on-premises applications to seamlessly use AWS Cloud storage?",
      options: {
        A: ["Amazon Connect Customer","It is the contact center service for managing customer interactions."],
        B: ["AWS Storage Gateway","It integrates on-premises applications with AWS storage through interfaces that vary by gateway type."],
        C: ["AWS Direct Connect","It provides dedicated network connectivity between customer premises and AWS."],
        D: ["AWS Backup","It centralizes backup policies for supported resource types."],
      },
      note: "Storage Gateway presents storage interfaces to on-premises applications. For example, S3 File Gateway exposes file shares backed by Amazon S3 objects.",
    },
    highlights: { "pt-BR": ["armazenamento híbrido","aplicações locais"], en: ["hybrid storage service","on-premises applications"] },
  },
  55: {
    en: {
      prompt: "A company needs a serverless data integration service with a visual editor for a job that reads files from Amazon S3, transforms the records, and writes them to a target. Which service provides the visual ETL job editor?",
      options: {
        A: ["Amazon EMR","Managed frameworks such as Spark on EMR can run ETL too. The visual flow editor described here is AWS Glue Studio."],
        B: ["AWS Glue","AWS Glue Studio includes a visual editor for configuring ETL jobs with supported sources and targets."],
        C: ["Amazon Redshift","It is a data warehouse that loads and queries data for analysis."],
        D: ["Amazon Kinesis Data Streams","It ingests and distributes streaming records to consumers."],
      },
      note: "The AWS Glue Studio editor lets you create a flow with a source, transformations, and a target. AWS Glue runs the data integration job.",
    },
    highlights: { "pt-BR": ["ler arquivos do Amazon S3","transformar os registros","editor visual de tarefas de ETL"], en: ["reads files from Amazon S3","transforms the records","visual ETL job editor"] },
  },
  56: {
    en: {
      prompt: "Which technology can automatically adjust compute capacity as demand for an application increases or decreases?",
      options: {
        A: ["High availability","A highly available architecture keeps the service running or reduces the duration of interruptions."],
        B: ["Load balancing","A load balancer distributes requests among available targets."],
        C: ["Auto Scaling","Auto Scaling changes the amount of available capacity according to configured policies and limits."],
        D: ["Fault tolerance","It is the ability to keep a workload functioning when a component fails."],
      },
      note: "A dynamic scaling policy can add or remove instances as workload metrics change. Predictive scaling can prepare capacity ahead of forecast demand patterns.",
    },
    highlights: { "pt-BR": ["ajustar automaticamente a capacidade","demanda"], en: ["adjust compute capacity","demand"] },
  },
  57: {
    en: {
      prompt: "Which AWS-managed service can be used to process vast amounts of data using a hosted Hadoop framework?",
      options: {
        A: ["Amazon EMR","EMR provides a managed environment for running distributed processing applications, including Hadoop."],
        B: ["Amazon Redshift","Redshift provides data warehousing and SQL analytics."],
        C: ["Amazon Athena","Athena runs queries against data such as files in S3 without provisioning servers. It also supports analytics with Apache Spark."],
        D: ["Amazon DynamoDB","DynamoDB is a NoSQL database for key-value and document data."],
      },
      note: "Amazon EMR runs distributed frameworks such as Apache Hadoop and Spark. An EMR cluster on EC2 can process data stored in Amazon S3.",
    },
    highlights: { "pt-BR": ["grandes volumes de dados","ambiente hospedado de Apache Hadoop"], en: ["vast amounts of data","hosted Hadoop framework"] },
  },
  58: {
    en: {
      prompt: "A company needs a dedicated network link from its on-premises network to AWS that avoids the public internet and offers more consistent network performance. Which AWS service can meet this requirement?",
      options: {
        A: ["AWS DataSync","It moves files and objects between storage systems."],
        B: ["AWS Site-to-Site VPN","The service provides IPsec tunnels. A Private IP VPN can use an existing Direct Connect connection as the underlying path."],
        C: ["Amazon Connect Customer","It is a contact center service for managing customer interactions."],
        D: ["AWS Direct Connect","It provides the dedicated link for connectivity between the on-premises network and AWS."],
      },
      note: "AWS Direct Connect provides dedicated connectivity. When encryption in transit is also required, customers can evaluate MACsec on supported connections or TLS/IPsec, depending on the architecture.",
    },
    highlights: { "pt-BR": ["enlace de rede dedicado","sem passar pela internet pública"], en: ["dedicated network link","avoids the public internet"] },
  },
  59: {
    en: {
      prompt: "A newly founded tech startup wants to apply for AWS credits and access resources for building its business on AWS. Which AWS program focuses on eligible startups?",
      options: {
        A: ["AWS Marketplace","The catalog offers third-party software, data, and professional services."],
        B: ["AWS Partner Network","The network helps partner companies build, market, and deliver solutions on AWS."],
        C: ["AWS Activate","It is the program that offers credits to startups meeting AWS eligibility requirements."],
        D: ["AWS Educate","It is a learning program for cloud fundamentals and skills development."],
      },
      note: "AWS Activate gives eligible startups access to credits and resources for building on AWS. The terms depend on the offer. The CLF-C02 guide lists AWS Activate as out of scope, so use this item as supplementary practice.",
    },
    highlights: { "pt-BR": ["solicitar créditos da AWS","startups elegíveis"], en: ["apply for AWS credits","eligible startups"] },
  },
  60: {
    en: {
      prompt: "An eCommerce company plans to use the AWS Cloud to quickly deliver new functionality in an iterative manner, minimizing the time to market. Which feature of the AWS Cloud provides this functionality?",
      options: {
        A: ["Agility","Fast provisioning helps teams experiment, test, and deliver improvements in shorter cycles."],
        B: ["Fault tolerance","It concerns keeping a workload operating when some component fails."],
        C: ["Cost effectiveness","It concerns achieving an outcome at a cost suited to resource usage and workload needs."],
        D: ["Elasticity","It concerns matching resource capacity to demand."],
      },
      note: "Teams can get environments on demand and test changes quickly, reducing the delay between experimentation and shipping a feature.",
    },
    highlights: { "pt-BR": ["ciclos curtos","tempo até a entrega ao mercado"], en: ["iterative manner","minimizing the time to market"] },
  },
  61: {
    en: {
      prompt: "A small business wants to hire a third-party consultant for a short AWS implementation project and procure the engagement through an AWS storefront. Which option fits this requirement?",
      options: {
        A: ["AWS Training and Certification","It offers courses, learning materials, and certifications to build and validate skills."],
        B: ["AMI software listings in AWS Marketplace","These listings provide software images to run on EC2. Consulting is purchased as a professional service."],
        C: ["AWS Marketplace Professional Services","Professional services listings let customers procure consulting and implementation from third-party providers."],
        D: ["AWS Support","AWS Support provides guidance and assistance from AWS according to the customer’s plan."],
      },
      note: "After AWS IQ was discontinued in May 2026, AWS Marketplace continues to offer purchasing of third-party professional services, including through private offers. The business chooses the provider and agrees on the scope.",
    },
    highlights: { "pt-BR": ["contratar uma consultoria terceirizada","formalizar a compra"], en: ["hire a third-party consultant","procure the engagement"] },
  },
  62: {
    en: {
      prompt: "Which serverless AWS data integration service can discover schemas, catalog datasets, and run extract, transform, and load (ETL) jobs to prepare data for analytics?",
      options: {
        A: ["Amazon S3 Select","For existing customers, S3 Select retrieves a subset of an object's data through a supported SQL expression."],
        B: ["Amazon Athena","It runs analytical queries and can create datasets through SQL. Glue provides integrated crawlers, a catalog, and ETL job capabilities."],
        C: ["AWS Quick Sight","It is the AWS Quick business intelligence capability for analyses, dashboards, and reports."],
        D: ["AWS Glue","The service combines schema discovery, a metadata catalog, and ETL job execution for data preparation."],
      },
      note: "AWS Glue can infer schemas through crawlers, store metadata in AWS Glue Data Catalog, and run jobs that transform and load data.",
    },
    highlights: { "pt-BR": ["descobrir esquemas","catalogar conjuntos de dados","(ETL)"], en: ["discover schemas","catalog datasets","ETL"] },
  },
  63: {
    en: {
      prompt: "Which AWS service records who called DeleteDBInstance for an Amazon RDS DB instance?",
      options: {
        A: ["AWS Trusted Advisor","It provides best-practice checks for cloud resources and configurations."],
        B: ["Amazon CloudWatch","It monitors metrics, logs, and alarms. It can receive events delivered by CloudTrail, which creates the audit record."],
        C: ["AWS CloudTrail","It records the RDS API call and the identity associated with the event."],
        D: ["Amazon Inspector","It identifies software vulnerabilities and network exposure in supported resources."],
      },
      note: "Find the RDS management event and review its userIdentity field. If the action used an assumed role, the session details help trace the origin based on the information recorded.",
    },
    highlights: { "pt-BR": ["registra a identidade","DeleteDBInstance"], en: ["who called","DeleteDBInstance"] },
  },
  64: {
    en: {
      prompt: "A Cloud Practitioner is redesigning a monolithic application so its components can handle growing demand and change independently. Which cloud design principles directly support these goals? (Select TWO.)",
      options: {
        A: ["Use self-managed servers for every component.","Who manages the servers depends on the workload. Components can be loosely coupled and scalable on managed or self-managed infrastructure."],
        B: ["Rely on a single instance of each component.","Relying on a single resource can introduce single points of failure and restrict capacity."],
        C: ["Design for scalability.","The architecture can increase capacity for components that receive more demand."],
        D: ["Implement loose coupling.","Stable interfaces or durable intermediaries limit dependencies between components."],
        E: ["Require manual capacity changes for every demand fluctuation.","Automatic policies can follow fluctuations according to configured metrics and limits."],
      },
      note: "Horizontal scaling can distribute load across multiple resources. Loose coupling lets components evolve or scale independently and limits the spread of failures.",
    },
    highlights: { "pt-BR": ["demanda crescente","mudar de forma independente"], en: ["handle growing demand","change independently"] },
  },
  65: {
    en: {
      prompt: "A company wants employees to use their corporate credentials to access multiple AWS accounts through a single portal. Each team should be able to access only the accounts assigned to it. Which AWS service provides this portal and manages this access?",
      options: {
        A: ["Amazon Cognito","Cognito handles user authentication for web and mobile applications. IAM Identity Center provides the portal for employee access to AWS accounts."],
        B: ["AWS IAM Identity Center","IAM Identity Center connects to the corporate identity provider and lets administrators assign users or groups access to AWS accounts through a single portal."],
        C: ["AWS Organizations","AWS Organizations groups and governs accounts. Its integration with IAM Identity Center supports managing employee access to those accounts."],
        D: ["AWS Directory Service","Directory Service enables the use of Microsoft Active Directory on AWS. That directory can serve as an identity source for IAM Identity Center, which provides the access portal."],
      },
      note: "An organization instance of IAM Identity Center connects to the company's identity provider. The administrator assigns account access to users or groups. When employees sign in with their corporate credentials, the portal shows their assigned accounts and roles.",
    },
    highlights: { "pt-BR": ["credenciais corporativas","várias contas da AWS","um único portal"], en: ["corporate credentials","multiple AWS accounts","a single portal"] },
  },
};
