// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A company wants its workloads to perform their intended functions consistently and recover promptly from failures. Which pillar of the AWS Well-Architected Framework addresses these requirements?",
      options: {
        A: ["Operational excellence","Operational excellence focuses on delivering business value by running workloads effectively and improving operational practices."],
        B: ["Security","The Security pillar addresses protection of data, systems, and assets, including incident response."],
        C: ["Performance efficiency","Performance efficiency focuses on using resources efficiently to meet performance requirements as conditions change."],
        D: ["Reliability","Consistent operation and timely recovery from disruption are central to the Reliability pillar."],
      },
      note: "The Reliability pillar addresses consistent operation throughout the workload lifecycle and resilience to disruptions. Its guidance includes detecting failures and recovering within defined objectives.",
    },
    highlights: { "pt-BR": ["cumpram suas funções de forma consistente","se recuperem rapidamente de falhas"], en: ["perform their intended functions consistently","recover promptly from failures"] },
  },
  2: {
    en: {
      prompt: "A company choosing a current commercial AWS Support plan wants a designated Technical Account Manager to coordinate architectural guidance during migration. It also requires an initial human response target of 30 minutes or less for eligible business-critical outages. Which plans meet both requirements? (Select TWO.)",
      options: {
        A: ["AWS Business Support+","The plan targets an initial response under 30 minutes for eligible business-critical outages and provides contextual guidance. It does not include a designated Technical Account Manager."],
        B: ["AWS Unified Operations","The plan includes a designated Technical Account Manager and a response under five minutes from an Incident Management Engineer for eligible incident cases."],
        C: ["AWS Basic Support","Basic Support provides customer service, documentation, and core checks. The requirements include a designated technical contact and a response target for critical technical cases."],
        D: ["AWS Enterprise Support","Enterprise Support includes a designated Technical Account Manager, consultative architectural guidance, and an initial response target under 15 minutes for eligible business-critical outages."],
        E: ["AWS Developer Support","This legacy plan is being retired for commercial customers. Its existing benefits do not include a designated Technical Account Manager or the specified target for business-critical outages."],
      },
      note: "Enterprise Support and Unified Operations both include a designated Technical Account Manager. Enterprise Support targets an initial response under 15 minutes for eligible critical cases. Unified Operations provides a response under five minutes from an Incident Management Engineer for eligible incident cases. Business Support+ meets the 30-minute criterion, but a designated Technical Account Manager is not part of that plan.",
    },
    highlights: { "pt-BR": ["gerente técnico de contas designado","até 30 minutos"], en: ["designated Technical Account Manager","30 minutes or less"] },
  },
  3: {
    en: {
      prompt: "Which two credentials can an administrator assign to an IAM user for direct password sign-in to the AWS Management Console and for signing programmatic calls to AWS APIs?",
      options: {
        A: ["A password for access to the management console","The IAM user can have a sign-in password for direct access to the AWS Management Console."],
        B: ["An access key ID and secret access key","These paired values can sign programmatic AWS requests. Prefer temporary security credentials where possible."],
        C: ["An EC2 SSH key pair","An EC2 key pair is a credential for access to the guest instance, such as SSH access to Linux when configured."],
        D: ["A password for logging into Linux","An operating-system password belongs to the guest operating system. The IAM console password belongs to the AWS account sign-in process."],
        E: ["An SSL/TLS server certificate","A server certificate can secure an application endpoint over TLS. IAM also supports service-specific credentials for certain integrations."],
      },
      note: "IAM users support a console password and long-term access keys. AWS recommends federation and temporary credentials for workforce access, and IAM roles with temporary credentials for workloads.",
    },
    highlights: { "pt-BR": ["entrada direta por senha","assinar chamadas programáticas"], en: ["direct password sign-in","signing programmatic calls"] },
  },
  4: {
    en: {
      prompt: "When a company moves an internet-facing website to AWS and configures it to scale with demand, which two cloud benefits can the company use?",
      options: {
        A: ["Website capacity can expand or contract as website traffic changes.","A scalable AWS design can adjust capacity to the current load."],
        B: ["The company can take advantage of the pay-as-you-go pricing model.","The company can use consumption-based pricing for eligible resources rather than purchasing physical equipment upfront."],
        C: ["Moving the site automatically encrypts all stored data in every AWS service.","The default and available encryption settings depend on the storage service. Amazon S3, for example, automatically encrypts new uploads at rest by default."],
        D: ["AWS automatically provides the company with the lowest-cost pricing model.","Costs depend on architecture, consumption, and pricing choices. The team evaluates the options that fit the workload."],
        E: ["The website shows up with higher priority in internet search engines.","Search rankings depend on the search engine and the site. Hosting on AWS gives access to infrastructure and scaling capabilities."],
      },
      note: "Elasticity lets the architecture add or release resources as traffic changes. Many AWS resources have usage-based prices, so spending can vary with consumption.",
    },
    highlights: { "pt-BR": ["site acessível pela internet","variar a capacidade conforme a demanda"], en: ["internet-facing website","scale with demand"] },
  },
  5: {
    en: {
      prompt: "Which AWS service continuously monitors AWS accounts for malicious activity and unauthorized behavior?",
      options: {
        A: ["Amazon Inspector","Inspector scans supported workloads for software vulnerabilities and unintended network exposure."],
        B: ["Amazon GuardDuty","GuardDuty detects suspicious activity in AWS accounts and supported workloads using monitored events and signals."],
        C: ["AWS Config","Config records resource configurations and evaluates them against rules chosen by the organization."],
        D: ["Amazon Macie","Macie discovers sensitive data in Amazon S3 and evaluates the security posture of its buckets."],
      },
      note: "GuardDuty analyzes supported activity and telemetry and produces security findings for investigation and remediation.",
    },
    highlights: { "pt-BR": ["monitora continuamente","atividades maliciosas"], en: ["continuously monitors","malicious activity"] },
  },
  6: {
    en: {
      prompt: "After enabling billing alerts, a company wants an alarm when its current EstimatedCharges metric crosses a fixed threshold. Which service creates this alarm?",
      options: {
        A: ["AWS CloudTrail","CloudTrail records activity such as API calls, which can help audit billing configuration changes."],
        B: ["AWS Quick Sight","Quick Sight provides business intelligence analysis, visualization, and sharing of dashboards."],
        C: ["Amazon CloudWatch","CloudWatch creates an alarm on the EstimatedCharges metric after billing alerts are enabled and data is available."],
        D: ["AWS Trusted Advisor","Trusted Advisor includes cost optimization checks. A billing metric crossed by current charges is the CloudWatch alarm use case."],
      },
      note: "CloudWatch publishes the estimated billing metric in the US East (N. Virginia) Region. It reflects current accumulated charges across Regions. The alarm compares the metric with a threshold, while AWS Budgets can separately notify on a forecast.",
    },
    highlights: { "pt-BR": ["EstimatedCharges","limite fixo"], en: ["EstimatedCharges","fixed threshold"] },
  },
  7: {
    en: {
      prompt: "Which AWS service lets an on-premises application access Amazon S3 through a file share with a local cache?",
      options: {
        A: ["AWS Storage Gateway","Its S3 File Gateway configuration provides hybrid access to S3 through a file share with local caching."],
        B: ["Amazon CloudFront","CloudFront distributes web content through a network of edge locations."],
        C: ["Amazon S3 Cross-Region Replication (CRR)","Cross-Region Replication copies eligible objects between S3 buckets in different AWS Regions."],
        D: ["Amazon Elastic File System (EFS)","EFS provides a managed NFS file system that on-premises clients can also mount using supported connectivity. S3 File Gateway serves the S3-backed local cache in this scenario."],
      },
      note: "The Amazon S3 File Gateway configuration of AWS Storage Gateway exposes file shares backed by objects in S3. Frequently used data can be kept in a local cache.",
    },
    highlights: { "pt-BR": ["aplicação local","compartilhamento de arquivos com cache local"], en: ["on-premises application","file share with a local cache"] },
  },
  8: {
    en: {
      prompt: "Which two services let an application enqueue work for later processing or start a managed workflow without waiting for the processing to finish?",
      options: {
        A: ["Amazon Route 53","Route 53 provides DNS, domain registration, and health checks."],
        B: ["Amazon EC2 Auto Scaling","EC2 Auto Scaling adjusts the capacity of groups of EC2 instances."],
        C: ["AWS CloudFormation","CloudFormation provisions infrastructure as stacks defined by templates."],
        D: ["Amazon SQS","Producers send messages to a queue and consumers process them independently."],
        E: ["AWS Step Functions","The application can use StartExecution to launch the state machine without waiting for the result. Express Workflows also have a separate synchronous API."],
      },
      note: "An SQS queue retains messages for consumers to process. Step Functions can also start a workflow asynchronously with StartExecution, which returns information about the started execution before it finishes.",
    },
    highlights: { "pt-BR": ["enfileirar trabalho para processamento posterior","sem esperar seu término"], en: ["enqueue work for later processing","without waiting"] },
  },
  9: {
    en: {
      prompt: "Which architectural practice does AWS recommend for a workload that must recover when components fail?",
      options: {
        A: ["Handle every failure through manual intervention.","AWS recommends automating recovery where appropriate to reduce recovery time and operational errors."],
        B: ["Size components for normal traffic only.","Capacity planning for resilience accounts for changes in demand and the remaining resources during a failure."],
        C: ["Test only the expected successful path.","Testing should cover relevant failure scenarios and verify that the recovery process works."],
        D: ["Design for failure.","Considering likely failures in advance allows teams to limit their impact and prepare recovery mechanisms."],
      },
      note: "Designing for failure means identifying how components can fail, limiting the impact, and testing recovery. Redundancy or automated recovery can help the workload continue or resume operation.",
    },
    highlights: { "pt-BR": ["se recuperar","componentes falham"], en: ["recover","components fail"] },
  },
  10: {
    en: {
      prompt: "Which of the following is a benefit of moving to the AWS Cloud?",
      options: {
        A: ["Outsource all IT operations","AWS operates the cloud infrastructure. Customers retain responsibilities that depend on the services they choose."],
        B: ["Long term commitments","Commitments are optional pricing choices. On-Demand options exist for workloads requiring more flexibility."],
        C: ["Pay for what you use","Usage-based pricing lets organizations pay for resources as they consume them."],
        D: ["Capital purchases","The AWS Cloud can reduce the need to buy and maintain physical infrastructure outright."],
      },
      note: "Usage-based pricing can replace upfront purchases of physical infrastructure with variable costs. Optional commitments can discount eligible consumption.",
    },
    highlights: { "pt-BR": ["benefício","nuvem AWS"], en: ["benefit","AWS Cloud"] },
  },
  11: {
    en: {
      prompt: "Which managed AWS service supports training and deploying a machine learning model using the team's own algorithm packaged in a compatible container?",
      options: {
        A: ["AWS Artifact","Artifact provides AWS compliance reports and agreements."],
        B: ["Amazon SageMaker AI","SageMaker AI can run compatible custom containers for training and to host inference."],
        C: ["Amazon Forecast","Forecast provides time-series forecasting for existing customers using its forecasting capabilities. The scenario requires a service that executes a custom training container."],
        D: ["AWS Data Pipeline","Data Pipeline schedules and moves data across systems for existing customers. Managed custom model training and inference are available through SageMaker AI."],
      },
      note: "SageMaker AI supports custom container images for training and inference. The team can package its own training code while the service manages the supported infrastructure.",
    },
    highlights: { "pt-BR": ["treinar e implantar","algoritmo da equipe"], en: ["training and deploying","own algorithm"] },
  },
  12: {
    en: {
      prompt: "An AWS customer already has a service enabled in the account and Region concerned. Which enabled service can collect evidence against audit framework controls and organize it into assessments?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor provides recommendations based on checks such as security and cost optimization."],
        B: ["AWS Config","Config records and evaluates resource configurations. Its evaluations can be an evidence source for an Audit Manager assessment."],
        C: ["AWS Audit Manager","An existing setup can automate the collection and organization of evidence for an assessment based on audit controls."],
        D: ["AWS Artifact","Artifact provides AWS compliance reports and select agreements. The company organizes evidence about its own use through a separate assessment."],
      },
      note: "Existing Audit Manager setups can continue collecting evidence, maintaining assessments, and generating audit reports. The evidence supports the organization's assessment process, and the auditors determine whether applicable requirements have been met.",
    },
    highlights: { "pt-BR": ["coletar evidências","organizá-las em avaliações"], en: ["collect evidence","organize it into assessments"] },
  },
  13: {
    en: {
      prompt: "A company sends VPC Flow Logs to its Amazon S3 bucket and wants to meet its own policy for encryption at rest. Which task is the company's responsibility under the AWS Shared Responsibility Model?",
      options: {
        A: ["Managing the encryption options on the S3 bucket.","The customer selects the applicable bucket settings and verifies that the configuration meets its requirements."],
        B: ["Managing the infrastructure that runs the S3 bucket.","AWS maintains the infrastructure on which S3 runs."],
        C: ["Managing the operating system updates on the S3 bucket.","AWS handles the operating systems used by its managed S3 service."],
        D: ["Operating the physical network used by the AWS log delivery service.","AWS operates the physical network used by its services."],
      },
      note: "S3 encrypts new objects at rest by default. The customer chooses the bucket's encryption settings and manages the permissions and key policies needed for delivery when using a supported customer-managed key.",
    },
    highlights: { "pt-BR": ["seu bucket do Amazon S3","política de criptografia em repouso"], en: ["its Amazon S3 bucket","policy for encryption at rest"] },
  },
  14: {
    en: {
      prompt: "Which AWS service can record the configuration history of supported AWS resources and show how their configurations changed over time?",
      options: {
        A: ["AWS Artifact","Artifact gives access to AWS security and compliance reports and agreements."],
        B: ["AWS Config","The configuration recorder tracks supported resources and builds their configuration timeline."],
        C: ["AWS Service Catalog","Service Catalog manages approved products and their provisioning. The requirement calls for tracking the configurations of deployed resources."],
        D: ["Amazon Inspector","Inspector identifies software vulnerabilities and unintended exposure for supported resource types."],
      },
      note: "AWS Config records configuration items for supported resources and allows the team to review their configuration timeline. Rules can evaluate that configuration against organizational requirements.",
    },
    highlights: { "pt-BR": ["histórico de configuração","mudaram ao longo do tempo"], en: ["configuration history","changed over time"] },
  },
  15: {
    en: {
      prompt: "Which two AWS services deliver their core public DNS or content delivery capabilities through a global network, rather than through resources that a customer provisions in a specific AWS Region?",
      options: {
        A: ["Amazon Route 53","Route 53 public hosted zones are served by a global DNS network."],
        B: ["Amazon RDS","RDS database resources are deployed in AWS Regions. Some engines support cross-Region features for particular deployments."],
        C: ["Amazon VPC","A VPC is a Regional network that can span Availability Zones within its Region."],
        D: ["Amazon CloudFront","CloudFront content distributions deliver requests and content over a global network of edge locations."],
        E: ["Amazon EC2","EC2 instances are launched in specific Availability Zones within AWS Regions."],
      },
      note: "Route 53 public hosted zones serve authoritative DNS globally, and CloudFront delivers content through its global network of edge locations. Some other Route 53 features, such as VPC Resolver endpoints, are Regional.",
    },
    highlights: { "pt-BR": ["DNS público ou distribuição de conteúdo","rede global"], en: ["public DNS or content delivery","global network"] },
  },
  16: {
    en: {
      prompt: "Under AWS Enterprise Support, which support offering specializes in account and billing questions?",
      options: {
        A: ["AWS technical support engineers","Technical support engineers assist with AWS service issues and troubleshooting."],
        B: ["AWS billing concierge","The Enterprise Support plan includes personalized concierge assistance for billing and account questions."],
        C: ["AWS Technical Account Manager","The designated TAM provides ongoing technical guidance and coordinates access to AWS expertise."],
        D: ["AWS Trust & Safety","The Trust & Safety team processes reports of possible abuse of AWS resources."],
      },
      note: "The Enterprise Support plan includes personalized billing concierge assistance. Technical guidance and coordination across the account are also available through the designated Technical Account Manager.",
    },
    highlights: { "pt-BR": ["AWS Enterprise Support","questões de conta e cobrança"], en: ["AWS Enterprise Support","account and billing questions"] },
  },
  17: {
    en: {
      prompt: "Which statement correctly describes the AWS Shared Responsibility Model for AWS Cloud services?",
      options: {
        A: ["Customers patch the storage infrastructure that runs Amazon S3.","AWS operates and patches the infrastructure supporting S3."],
        B: ["Customers maintain physical access controls at AWS data centers.","AWS is responsible for the physical security of its facilities."],
        C: ["AWS always selects encryption settings and keys for customer data.","AWS provides encryption capabilities and defaults. Customers can select options that match their policy within the features of each service."],
        D: ["AWS protects the physical infrastructure in its Regions and Availability Zones.","AWS protects the facilities, physical networking, and hardware underlying its services."],
      },
      note: "AWS operates and protects the physical infrastructure in its Regions and Availability Zones. Customers manage the security controls that are configurable for their workloads, including how access and encryption are configured for the chosen service.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","serviços da nuvem AWS"], en: ["Shared Responsibility Model","AWS Cloud services"] },
  },
  18: {
    en: {
      prompt: "A company with AWS Business Support+ has lost an important production function. The impact is significant, but its business-critical functions are still available. Which action matches this severity?",
      options: {
        A: ["Open a production system down support case","This severity covers significant impact when an important production function is unavailable."],
        B: ["Contact the dedicated Technical Account Manager","A designated technical account manager is a feature of Enterprise Support and Unified Operations. Business Support+ routes technical cases through AWS Support."],
        C: ["Contact the dedicated AWS Concierge Support team","Concierge handles account and billing guidance on eligible plans. The scenario describes a technical outage."],
        D: ["Open a business-critical system down support case","This higher severity applies when critical functions are unavailable and the business is at risk."],
      },
      note: "Open a Production system down case in AWS Support Center and contact AWS Support through one of the offered methods. The first-response target for that severity is one hour. AWS Business Support+ also has a higher severity for a business-critical outage, with a first-response target of less than 30 minutes.",
    },
    highlights: { "pt-BR": ["função importante do ambiente de produção","funções essenciais ao negócio continuam disponíveis"], en: ["important production function","business-critical functions are still available"] },
  },
  19: {
    en: {
      prompt: "Which AWS service directly provides managed detection and mitigation of distributed denial-of-service (DDoS) events for supported applications?",
      options: {
        A: ["Amazon GuardDuty","GuardDuty analyzes AWS activity and produces findings for suspected threats. DDoS mitigation for the application is the role of Shield."],
        B: ["AWS Shield","Shield provides managed DDoS detection and mitigation for protected resources."],
        C: ["Amazon Inspector","Inspector assesses supported workloads for software vulnerabilities and unintended network exposure."],
        D: ["AWS Firewall Manager","Firewall Manager centrally rolls out policies such as Shield Advanced policies across accounts. Shield provides the protection that those policies manage."],
      },
      note: "AWS Shield provides managed DDoS protection. Shield Standard automatically protects eligible AWS services, and Shield Advanced offers additional protections and response support for eligible subscribed resources.",
    },
    highlights: { "pt-BR": ["detecção e mitigação","negação de serviço distribuída (DDoS)"], en: ["detection and mitigation","distributed denial-of-service (DDoS)"] },
  },
  20: {
    en: {
      prompt: "A company hosts website assets in an Amazon S3 bucket. Which AWS service can deliver the assets to viewers worldwide and cache them at edge locations?",
      options: {
        A: ["Amazon ElastiCache","ElastiCache speeds up access to data through an in-memory cache used by the application. The requirement is to deliver website assets through a global CDN."],
        B: ["Amazon CloudFront","CloudFront can use an S3 bucket as the origin and cache eligible responses at edge locations close to viewers."],
        C: ["Amazon Lightsail","Lightsail includes a CDN powered by CloudFront for Lightsail origins. The Lightsail distribution feature excludes external origins such as an Amazon S3 bucket."],
        D: ["Amazon Connect Customer","Connect Customer provides cloud contact-center capabilities for interacting with customers."],
      },
      note: "An Amazon CloudFront distribution can use an S3 bucket as its origin. CloudFront serves cacheable content through its global edge network and fetches content from the origin when needed.",
    },
    highlights: { "pt-BR": ["bucket do Amazon S3","cache em locais de borda"], en: ["Amazon S3 bucket","cache them at edge locations"] },
  },
  21: {
    en: {
      prompt: "In order to perform analytical tasks, a company needs a data warehouse. Standard SQL queries must be supported by the data warehouse.\n\nWhich AWS service meets these requirements?",
      options: {
        A: ["Amazon Redshift","Redshift is designed to act as a data warehouse and supports SQL for analytical workloads."],
        B: ["Amazon Athena","Athena is a serverless query service. The scenario specifically calls for a managed data warehouse."],
        C: ["Amazon EMR","EMR runs managed distributed data processing frameworks, some of which support SQL. Redshift provides the dedicated data warehouse service."],
        D: ["Amazon RDS","RDS manages relational databases such as PostgreSQL and MySQL. Redshift is the service designed for data warehousing at scale."],
      },
      note: "Amazon Redshift is a managed data warehouse for analytical SQL queries. Use it to organize analytical data and query it at scale. Athena can also run SQL over data sources such as Amazon S3.",
    },
    highlights: { "pt-BR": ["tarefas analíticas","consultas SQL padrão"], en: ["analytical tasks","Standard SQL queries"] },
  },
  22: {
    en: {
      prompt: "A company needs to provision the same AWS infrastructure from one declarative template in several AWS Regions. Which capability creates and manages the regional stacks as a single operation?",
      options: {
        A: ["Use AWS Systems Manager to automate management tasks, such as creating Amazon EC2 Amazon Machine Images (AMIs) and applying patches.","Systems Manager Automation runs operational workflows. StackSets is the CloudFormation capability that creates and manages the regional stacks from one template."],
        B: ["Use an AWS CodePipeline release pipeline to orchestrate deployment stages.","CodePipeline coordinates delivery stages and can invoke a StackSets action. The StackSets capability actually provisions the stacks."],
        C: ["Deploy an AWS CloudFormation template using StackSets.","StackSets deploys and manages instances of the same template across multiple Regions in a single operation."],
        D: ["Create and launch an Amazon EC2 Amazon Machine Image (AMI) containing the source code with built-in deployment hooks to launch other AWS services.","An AMI provides information to launch an EC2 instance. Separate deployment code inside it could call other APIs, but the image itself does not manage regional stacks."],
      },
      note: "CloudFormation StackSets uses one template to create or update stack instances across selected AWS accounts and Regions. A CI/CD pipeline can call the capability, while CloudFormation performs the stack deployment.",
    },
    highlights: { "pt-BR": ["modelo declarativo","pilhas regionais"], en: ["declarative template","regional stacks"] },
  },
  23: {
    en: {
      prompt: "What is the main benefit of the principle of “loose coupling”?",
      options: {
        A: ["Reduce interdependencies and limit how far a component failure can spread","Limiting dependencies helps prevent a change or failure in one component from spreading to others."],
        B: ["Enables applications to scale automatically based on current demand","Elasticity and a scaling policy adjust capacity in response to demand. Components with loose dependencies may scale separately when configured to do so."],
        C: ["Reduce operational complexity","Independent components can limit the impact of failures while introducing new interfaces to operate."],
        D: ["Automate the deployment of infrastructure using code","Declaring and automatically provisioning resources in templates is infrastructure as code."],
      },
      note: "Loose coupling limits direct dependencies so components can fail or evolve independently. Queues and clear service interfaces are common ways to apply the principle.",
    },
    highlights: { "pt-BR": ["principal benefício","baixo acoplamento"], en: ["main benefit","loose coupling"] },
  },
  24: {
    en: {
      prompt: "A company wants to start deploying an AWS service in another Region within the same AWS partition. The destination Region is already enabled for its account and supports the service. What should the company do?",
      options: {
        A: ["Select the enabled Region and deploy resources using the existing AWS account","When a supported Region is enabled, authorized users can select it and deploy the regional resources with that account."],
        B: ["Create a separate IAM account for that region","IAM identities operate across Regions within the account's partition. You can control regional access through policies when needed."],
        C: ["Apply for another AWS account in that region","The existing account can deploy to an enabled Region within its partition. Other partitions, such as AWS China, have separate account requirements."],
        D: ["Submit an application to extend their account to the additional region","Region opt-in is an account setting where applicable. The Region described is already enabled."],
      },
      note: "The same AWS account can deploy regional resources in an enabled Region in its partition. An opt-in Region must first be enabled, and regional service availability, permissions, and resource placement still apply.",
    },
    highlights: { "pt-BR": ["mesma partição da AWS","já está habilitada"], en: ["same AWS partition","already enabled"] },
  },
  25: {
    en: {
      prompt: "A company's eligible software license requires it to count physical CPU cores and sockets on an EC2 host. Which EC2 option gives the company that physical host visibility?",
      options: {
        A: ["Dedicated Hosts","A Dedicated Host provides a physical server with visibility into its sockets, physical cores, and instance placement."],
        B: ["On-Demand Instances","On-Demand is a way to pay for compute by usage. Choosing it alone does not allocate a physical host or expose host details."],
        C: ["Spot Instances","Spot Instances use spare EC2 capacity that can be interrupted. They do not provide the dedicated physical host visibility in the requirement."],
        D: ["Reserved Instances","Reserved Instances offer a discount for eligible instance usage based on a term. The instance billing discount alone does not provide a Dedicated Host."],
      },
      note: "With Amazon EC2 Dedicated Hosts, the company allocates a physical server dedicated to its use. That option exposes host, socket, and physical core details for eligible bring-your-own-license arrangements. Eligibility still depends on the license terms.",
    },
    highlights: { "pt-BR": ["núcleos e soquetes físicos de CPU","visibilidade do servidor físico"], en: ["physical CPU cores and sockets","physical host visibility"] },
  },
  26: {
    en: {
      prompt: "A company already has a private network path from its data center to a consumer VPC. It needs to consume one provider-hosted TCP service through a private interface endpoint. The application establishes its own TLS session. Which AWS feature provides the connection to the provider's service?",
      options: {
        A: ["AWS Global Accelerator","Global Accelerator uses the AWS global network to route client traffic to healthy application endpoints. PrivateLink provides the private interface attachment to the specific provider service."],
        B: ["AWS PrivateLink","The application reaches a private IP of its interface endpoint. PrivateLink carries the connection to the provider's published service while the application uses its configured TLS session."],
        C: ["A gateway VPC endpoint for Amazon S3 or DynamoDB","Gateway endpoints use route tables for S3 or DynamoDB destinations. The provider's service in the scenario has a PrivateLink interface endpoint."],
        D: ["AWS Site-to-Site VPN","Site-to-Site VPN establishes encrypted IPsec tunnels between networks, with a private IP option over Direct Connect. The scenario already has its network path and needs the attachment to a particular service."],
      },
      note: "AWS PrivateLink connects a consumer interface endpoint to a provider endpoint service through private IP addresses. The on-premises network must be able to reach the endpoint. TLS configured for the application protects the data in transit.",
    },
    highlights: { "pt-BR": ["VPC consumidora","endpoint de interface privado","própria sessão TLS"], en: ["consumer VPC","private interface endpoint","own TLS session"] },
  },
  27: {
    en: {
      prompt: "An organization starts using a supported service in another enabled AWS Region within the same partition. Existing IAM users already have permission to use that service in the destination Region. What identity provisioning is required?",
      options: {
        A: ["Enable global mode in IAM to provision the required access","IAM already operates as a global service within the AWS partition. Region enablement for resources is a separate account setting."],
        B: ["Create new user accounts in the new region","IAM users in the account can be used across enabled Regions within the partition, subject to authorization."],
        C: ["Update the user accounts to allow access from another region","The permissions already cover the destination Region. A Region restriction in an applicable policy would be a separate condition."],
        D: ["Reuse the existing IAM users because IAM is global within the partition","Identity definitions apply across Regions in the same partition. Authorized users can call the supported service in the enabled Region."],
      },
      note: "The organization can use the same IAM users across Regions within the account's partition. IAM and organization policies can restrict requests by Region, and the Region and service must be available for the account.",
    },
    highlights: { "pt-BR": ["usuários atuais do IAM","já têm permissão"], en: ["Existing IAM users","already have permission"] },
  },
  28: {
    en: {
      prompt: "In the Amazon S3 object API, which two terms name the container and the stored data item? (Select TWO.)",
      options: {
        A: ["Objects","An object is the stored data item, with its key and associated metadata."],
        B: ["Block devices","Services such as Amazon EBS provide block devices. In the S3 object model, the stored item is an object."],
        C: ["Directories","Prefixes organize keys, and certain S3 bucket types support directory-oriented behavior. The container and data item in the question are the bucket and object."],
        D: ["Buckets","An S3 bucket is the container for objects."],
        E: ["File systems","S3 Files provides file access to a linked bucket. The underlying object API addresses buckets and objects."],
      },
      note: "Amazon S3 stores an object inside a bucket. A key identifies the object within its bucket. The folders shown by the console for general purpose buckets are commonly views of key prefixes.",
    },
    highlights: { "pt-BR": ["API de objetos","contêiner"], en: ["object API","container"] },
  },
  29: {
    en: {
      prompt: "A company needs a standalone managed NFS file system as its primary file store. Linux EC2 instances in multiple Availability Zones must mount the same file system simultaneously, and storage capacity must increase or decrease as files change. Which AWS service fits?",
      options: {
        A: ["Amazon EBS","EBS supplies block storage. Supported volumes can attach to multiple instances through Multi-Attach in one Availability Zone, which does not create a managed NFS file system."],
        B: ["Amazon S3","S3 Files can expose bucket objects through an NFS mount to multiple EC2 instances. The linked bucket is the backing store. The scenario calls for a standalone file system."],
        C: ["Amazon EC2 Instance Store","Instance store is temporary local block storage attached to the EC2 instance host. It does not provide a shared file system across hosts."],
        D: ["Amazon EFS","EFS Regional provides a shared, elastic NFS file system. Multiple instances can mount the file system across Availability Zones."],
      },
      note: "Amazon EFS Regional supplies a shared NFS file system whose capacity adjusts as files are added and removed. EC2 instances in different Availability Zones can access it through mount targets in their VPC.",
    },
    highlights: { "pt-BR": ["sistema de arquivos NFS gerenciado e independente","várias Zonas de Disponibilidade"], en: ["standalone managed NFS file system","multiple Availability Zones"] },
  },
  30: {
    en: {
      prompt: "Which service can attach a permissions policy to a user group so its members inherit permissions for AWS resources?",
      options: {
        A: ["AWS STS","AWS STS issues temporary security credentials for supported use cases. IAM manages the user group and its attached policies."],
        B: ["AWS IAM","Attaching an identity-based permissions policy to an IAM user group applies it to the users in that group."],
        C: ["AWS Shield","Shield protects supported applications against DDoS. User group administration is an IAM capability."],
        D: ["Amazon Cognito","Cognito user pools can define application user groups and associate IAM roles for certain federated flows. The question asks about attaching a policy to an IAM user group."],
      },
      note: "An IAM group is a collection of IAM users. The same permissions policy can apply to each member, and authorization still evaluates applicable limits and explicit denials.",
    },
    highlights: { "pt-BR": ["anexar uma política de permissões","grupo de usuários"], en: ["attach a permissions policy","user group"] },
  },
  31: {
    en: {
      prompt: "An application repeatedly reads the same data from a database. Which managed AWS service can hold frequently read results in memory so the application can serve repeated requests with fewer database queries?",
      options: {
        A: ["Amazon ElastiCache","ElastiCache provides managed in-memory caching so repeated lookups can be served from memory when the key is cached."],
        B: ["Amazon EFS","EFS is shared NFS file storage. The requested service is an in-memory cache for application data."],
        C: ["Amazon RDS","RDS is a managed relational database service. An application can use a separate ElastiCache cache in front of its RDS database."],
        D: ["Amazon Redshift","Redshift is a data warehouse for analytics. The request concerns caching frequent application reads against an existing database."],
      },
      note: "With a cache-aside pattern, the application first checks ElastiCache. If the key is absent, it reads from the database and can cache the result for future reads. The application also defines how cached values expire or get refreshed.",
    },
    highlights: { "pt-BR": ["mesmos dados repetidamente","resultados mais consultados em memória"], en: ["repeatedly reads the same data","frequently read results in memory"] },
  },
  32: {
    en: {
      prompt: "A company is starting a new migration project to AWS. It needs discovery of its on-premises server inventory, resource utilization, and application dependencies to plan the migration. Which AWS service provides these capabilities for the new project?",
      options: {
        A: ["AWS Resource Groups","Resource Groups organizes AWS resources into collections. AWS Transform provides the requested discovery work for on-premises migration planning."],
        B: ["AWS Systems Manager","Systems Manager supports operations and inventory for managed nodes. AWS Transform provides migration-focused discovery, assessments, and planning."],
        C: ["AWS Service Catalog","Service Catalog manages portfolios of products approved for deployment. The discovery of a local environment is part of the migration planning scenario."],
        D: ["AWS Transform","AWS Transform supports discovery of on-premises systems and uses their inventory, utilization, and dependency information to assess and plan migration."],
      },
      note: "AWS Transform supports discovery and assessments for migration planning. Its discovery capabilities collect infrastructure inventory and utilization data and help map dependencies. AWS directs new discovery projects to AWS Transform after closing Application Discovery Service to new customers. Application Discovery Service will be retired on March 31, 2027.",
    },
    highlights: { "pt-BR": ["inventário de servidores locais","dependências das aplicações"], en: ["on-premises server inventory","application dependencies"] },
  },
  33: {
    en: {
      prompt: "An organization has an existing entitlement to an enterprise search service and wants to query documents from its permission-controlled SharePoint repository in natural language. Which service combines a built-in SharePoint data source connector with a Retrieve operation that returns relevant passages?",
      options: {
        A: ["Amazon Kendra","Kendra offers a built-in SharePoint connector and a Retrieve operation that returns relevant passages. The scenario assumes existing access to Kendra."],
        B: ["Amazon OpenSearch Service","OpenSearch supports semantic search through its own indexing and search capabilities. The SharePoint connector and Retrieve operation described match Kendra's managed enterprise search workflow."],
        C: ["Amazon Comprehend","Comprehend analyzes text to extract insights such as entities and key phrases. Kendra provides the connector and passage retrieval capability."],
        D: ["Amazon Lex","Lex builds conversational voice and text interfaces. A bot using Lex can rely on a separate search service for document retrieval."],
      },
      note: "Amazon Kendra is a managed enterprise search service available to existing customers. Its SharePoint connector can index documents, and the Retrieve operation finds relevant passages for queries. Kendra entered maintenance mode in 2026, and AWS recommends Amazon Bedrock Knowledge Bases for new search implementations.",
    },
    highlights: { "pt-BR": ["repositório do SharePoint com controle de permissões","trechos relevantes"], en: ["permission-controlled SharePoint repository","relevant passages"] },
  },
  34: {
    en: {
      prompt: "How does “elasticity” benefit an application design?",
      options: {
        A: ["By automatically scaling resources based on demand","With suitable scaling policies, the workload adds and removes capacity in response to changing demand."],
        B: ["By reducing interdependencies between application components","Reduced dependencies are a benefit of loose coupling. Elasticity concerns how much capacity is available at a given time."],
        C: ["By reserving capacity to reduce cost","Capacity reservations address capacity availability. Discounts from eligible usage commitments affect pricing. Elasticity follows changes in demand."],
        D: ["By selecting the correct storage tier for your workload","Storage class selection matches cost and access characteristics to the data. The question is about capacity adjusting as demand changes."],
      },
      note: "Elasticity brings capacity in line with demand. A workload can add resources at peak demand and release them when demand drops. Scaling policies, quotas, and startup times affect how rapidly capacity adjusts.",
    },
    highlights: { "pt-BR": ["elasticidade","projeto de uma aplicação"], en: ["elasticity","application design"] },
  },
  35: {
    en: {
      prompt: "A company stores objects in a general purpose Amazon S3 bucket. Which statement describes where S3 keeps those objects relative to the bucket’s selected AWS Region?",
      options: {
        A: ["Data is automatically archived after 90 days","S3 Lifecycle can transition objects to an archive storage class based on a rule configured for the bucket."],
        B: ["Data is always automatically replicated to at least one other availability zone","Storage classes differ. S3 Standard stores data redundantly across multiple Availability Zones, while S3 One Zone-IA stores it in a single zone."],
        C: ["Objects remain in the bucket’s Region unless explicitly transferred or replicated to another Region","The selection of the bucket’s Region determines where these objects are stored. Cross-Region Replication is an example of an explicit configuration to copy objects across Regions."],
        D: ["Data is always replicated to another region","Cross-Region Replication copies eligible objects according to replication rules that the customer configures."],
      },
      note: "S3 stores objects in the Region selected for the bucket. Customers can explicitly transfer objects to another Region or configure a feature such as S3 Cross-Region Replication. Redundancy within a Region and lifecycle transitions depend on the storage class and configuration.",
    },
    highlights: { "pt-BR": ["bucket de uso geral do Amazon S3","Região da AWS escolhida"], en: ["general purpose Amazon S3 bucket","selected AWS Region"] },
  },
  36: {
    en: {
      prompt: "A company is documenting the authorization rules for security assessments of its own AWS resources. Which statement reflects the AWS customer security testing policy?",
      options: {
        A: ["Customer assessments automatically extend to the underlying AWS infrastructure","The policy defines the scope around eligible customer-owned resources. AWS-operated infrastructure remains outside that scope."],
        B: ["Customers may assess eligible resources they own without prior AWS approval when the assessment stays within the policy","The permission applies to customer-owned resources and activities covered by policy, subject to any separate authorization requirements."],
        C: ["An assessor’s professional authorization covers resources owned by any AWS customer","An engagement must respect the authorization and scope for the resources involved. Professional authorization alone does not extend that scope to another customer's resources."],
        D: ["Every customer security assessment requires prior AWS approval","The policy exempts qualifying assessments of eligible customer resources from prior AWS approval and sets separate requirements for some activities."],
      },
      note: "The AWS policy distinguishes eligible customer-owned resources from AWS-operated infrastructure and resources owned by others. Assessments within the permitted policy scope can proceed without prior AWS approval, while activities outside that scope can be restricted or subject to separate authorization requirements.",
    },
    highlights: { "pt-BR": ["regras de autorização","próprios recursos na AWS"], en: ["authorization rules","its own AWS resources"] },
  },
  37: {
    en: {
      prompt: "The AWS shared responsibility model is included in which pillar of the AWS Well-Architected Framework?",
      options: {
        A: ["Performance efficiency","Performance efficiency covers the efficient selection and use of computing resources as demand and technology change."],
        B: ["Operational excellence","Operational excellence focuses on developing and operating workloads and continuously improving the practices used to do so."],
        C: ["Reliability","Reliability emphasizes consistent workload operation and recovery. The framework explains the division of security responsibilities in the Security pillar."],
        D: ["Security","The Security pillar covers the shared model that defines which security and compliance activities belong to AWS or to the customer."],
      },
      note: "The Security pillar explains how AWS and the customer divide security and compliance responsibilities. AWS protects the infrastructure that runs cloud services. The customer's responsibilities vary according to the selected services and how they are configured.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","AWS Well-Architected Framework"], en: ["shared responsibility model","AWS Well-Architected Framework"] },
  },
  38: {
    en: {
      prompt: "A company has separate AWS accounts. One account has unused EC2 Reserved Instance discounts, and another runs matching On-Demand usage. Which two actions allow the company to apply the existing discounts across these accounts? (Select TWO.)",
      options: {
        A: ["Redeem their reserved instances","The reservation is a billing commitment. Eligible matching usage receives its discount according to the reservation and the organization's sharing settings."],
        B: ["Move the eligible usage to Spot to consume those discounts","Spot has its own pricing model. The existing Reserved Instance discount applies to matching On-Demand usage."],
        C: ["Switch to using placement groups","Placement groups organize where eligible instances run. The billing settings determine whether a Reserved Instance discount is shared."],
        D: ["Enable eligible Reserved Instance discount sharing for the purchasing and receiving accounts","The organization’s sharing settings determine which member account usage can receive the unused discount. Matching attributes are also required."],
        E: ["Place the accounts in the same AWS organization for consolidated billing","Discount sharing can apply to linked accounts in a common consolidated billing organization."],
      },
      note: "Accounts must be part of the same consolidated billing organization and eligible for discount sharing. The billing system can apply available discounts to matching usage according to the configuration and reservation attributes. A billing discount does not transfer reserved capacity to another account.",
    },
    highlights: { "pt-BR": ["descontos ociosos de instâncias reservadas do EC2","uso sob demanda compatível","entre essas contas"], en: ["unused EC2 Reserved Instance discounts","matching On-Demand usage","across these accounts"] },
  },
  39: {
    en: {
      prompt: "Which mechanism of consolidated billing in AWS Organizations can lower charges for services with eligible volume-based pricing tiers?",
      options: {
        A: ["By automating the creation of new accounts through APIs","Creating member accounts through an API automates account management. The billing mechanism combines eligible usage records across member accounts."],
        B: ["By leveraging service control policies (SCP) for centralized service management","SCPs set limits on the permissions available in affected accounts. Volume pricing tiers depend on how eligible usage is billed."],
        C: ["By pooling usage across multiple accounts to achieve a pricing tier discount","Combining eligible usage may reach a lower unit price when the service uses tiered volume pricing."],
        D: ["By providing a consolidated view of monthly billing across multiple accounts","A consolidated view helps analysts track charges. The tier discount is calculated using combined eligible usage."],
      },
      note: "Consolidated billing combines eligible usage across accounts. For services with qualifying volume pricing, the combined usage can reach a lower unit-price tier. Savings depend on the service pricing rules and the actual volume.",
    },
    highlights: { "pt-BR": ["faturamento consolidado","faixas de preço por volume elegíveis"], en: ["consolidated billing","eligible volume-based pricing tiers"] },
  },
  40: {
    en: {
      prompt: "A company needs fully managed Windows file storage that exposes SMB shares and supports Active Directory integration and Windows file permissions. Which AWS service meets these requirements?",
      options: {
        A: ["Amazon FSx for Windows File Server.","This service is a managed Windows file system that shares files over SMB and supports Active Directory and Windows ACLs."],
        B: ["Amazon S3.","A general purpose S3 bucket stores objects. This workload needs a managed Windows file system that provides native SMB shares and file access controls."],
        C: ["Amazon Elastic Block Store (Amazon EBS).","Amazon EBS provides block volumes for EC2. Providing SMB from an EC2 host backed by EBS would still leave a file server to operate."],
        D: ["Amazon Elastic File System (Amazon EFS).","Amazon EFS provides managed file storage via NFS. The scenario calls for a native Windows file system with SMB shares."],
      },
      note: "Amazon FSx for Windows File Server provides a managed native Windows file system. It supports the SMB protocol, Active Directory, and Windows access control lists for file and folder permissions.",
    },
    highlights: { "pt-BR": ["armazenamento de arquivos Windows","compartilhamentos SMB","integração com Active Directory"], en: ["Windows file storage","SMB shares","Active Directory integration"] },
  },
  41: {
    en: {
      prompt: "Which AWS service provides a quick and automated way to create and manage AWS accounts?",
      options: {
        A: ["Amazon Connect Customer","Connect Customer provides contact center capabilities for customer service."],
        B: ["AWS Organizations","Organizations can create member accounts through its API and lets the management account administer them centrally."],
        C: ["AWS Quick Sight","Quick Sight provides business intelligence capabilities for analyzing and visualizing data."],
        D: ["Amazon Lightsail","Lightsail provides simplified cloud infrastructure such as virtual servers within an AWS account."],
      },
      note: "AWS Organizations groups accounts for centralized governance. The management account can use Organizations operations to create member accounts and govern them using organizational units and applicable policies.",
    },
    highlights: { "pt-BR": ["forma rápida e automatizada","criar e gerenciar contas da AWS"], en: ["automated way","create and manage AWS accounts"] },
  },
  42: {
    en: {
      prompt: "In AWS IAM, what are the characteristics of users and groups? (Select TWO.)",
      options: {
        A: ["Groups can be nested and can contain other groups.","IAM user groups have a flat structure. Membership entries are users."],
        B: ["All new users are automatically added to a default group.","Group membership is assigned separately for an IAM user when needed."],
        C: ["A user can be a member of multiple groups.","One IAM user may belong to several groups, subject to IAM service quotas."],
        D: ["Groups can contain users only and cannot be nested.","An IAM user group holds IAM users. There is no hierarchy of user groups through nesting."],
        E: ["A user can only be a member of a single group at one time.","An IAM user may be associated with multiple groups simultaneously."],
      },
      note: "An IAM user can belong to several IAM user groups, subject to service quotas. Groups contain IAM users and have a flat membership model. A new user does not automatically receive membership in a default group.",
    },
    highlights: { "pt-BR": ["usuários e grupos","AWS IAM"], en: ["users and groups","AWS IAM"] },
  },
  43: {
    en: {
      prompt: "A company subscribes to AWS Business Support+. Which capability is available through this plan for integrating service and resource health events with its own tools?",
      options: {
        A: ["Shield Response Team (SRT)","The Shield Response Team is part of the support offering for Shield Advanced protections. The AWS Health API provides programmatic health information through Business Support+."],
        B: ["AWS Health API","The plan allows customers to retrieve AWS Health event information programmatically for their internal tools."],
        C: ["AWS Support Concierge","Concierge helps with billing and account issues under eligible plans. The requested event integration is an API capability."],
        D: ["Designated Technical Account Manager (TAM)","Designated TAMs provide guidance under Enterprise Support and Unified Operations. Business Support+ provides AWS Health API access as part of the plan."],
      },
      note: "Business Support+ includes programmatic access to AWS Health events through the AWS Health API. Enterprise Support and Unified Operations also offer this access. A company can use the API to integrate event information with its own systems.",
    },
    highlights: { "pt-BR": ["AWS Business Support+","integrar eventos de integridade de serviços e recursos"], en: ["AWS Business Support+","integrating service and resource health events"] },
  },
  44: {
    en: {
      prompt: "Which AWS service lets you add user sign up, sign-in and access control to web and mobile apps?",
      options: {
        A: ["AWS Directory Service","Directory Service provides directory capabilities such as managed Microsoft Active Directory. Cognito user pools provide the requested customer-facing sign-up flow."],
        B: ["AWS Artifact","Artifact provides access to AWS compliance reports and agreements."],
        C: ["AWS CloudHSM","CloudHSM provides hardware security modules for management and use of cryptographic keys."],
        D: ["Amazon Cognito","Cognito supports registration, authentication, and token-based access for web and mobile applications."],
      },
      note: "Amazon Cognito user pools provide an identity provider for an application. They can handle registration and sign-in and issue tokens that the web or mobile application can use to control access.",
    },
    highlights: { "pt-BR": ["cadastro, login","aplicativos web e móveis"], en: ["user sign up, sign-in","web and mobile apps"] },
  },
  45: {
    en: {
      prompt: "A company needs a production workload to remain available if a component fails or an Availability Zone becomes unavailable. Which design practices support this goal? (Select TWO.)",
      options: {
        A: ["Design for fault tolerance","Planning for component loss lets the system continue to provide the required service or recover within the workload's target."],
        B: ["Make components tightly coupled","Tight dependencies can propagate failures between components. Loose coupling can help confine the effect of a failed dependency."],
        C: ["Rely on a single instance for the entire application","A single instance creates a point where one failure can stop the application. A monolithic application can also use redundant instances."],
        D: ["Deploy into a single availability zone","Putting all serving capacity in one zone exposes the entire workload to loss of that zone."],
        E: ["Deploy into multiple Availability Zones","Placing serving capacity across zones supports continuity when one zone is impaired and the workload can route traffic to the remaining zones."],
      },
      note: "Fault-tolerant designs plan for component loss through measures such as redundancy, health checks, and recovery. Deploying supported components across multiple Availability Zones addresses failures that affect one zone, provided the workload can use the remaining capacity.",
    },
    highlights: { "pt-BR": ["continue disponível","um componente falhar","uma zona de disponibilidade ficar indisponível"], en: ["remain available","a component fails","an Availability Zone becomes unavailable"] },
  },
  46: {
    en: {
      prompt: "An administrator is reviewing one IAM user. Which IAM console feature shows the most recent attempted access for each permitted service, helping the administrator review unused permissions?",
      options: {
        A: ["Last Accessed information in IAM","The Last Accessed view lists services covered by the permissions and the most recent tracked access attempts for the selected identity."],
        B: ["IAM Policy Simulator","The simulator evaluates how policies would apply to specified actions and resources. Historical access attempts are presented in Last Accessed."],
        C: ["IAM credential report","The credential report lists information about passwords, access keys, and other credentials, including use of certain credentials. Service-by-service attempts are shown in Last Accessed."],
        D: ["IAM account password policy","A password policy sets requirements such as password length and reuse for IAM users. Access history is a separate function."],
      },
      note: "The Last Accessed view in IAM reports when access to a permitted service was last attempted. An attempt can be successful or denied. Evaluate how the workload uses each permission before removing it. IAM Access Analyzer can use this information to identify unused access at scale.",
    },
    highlights: { "pt-BR": ["última tentativa de acesso","por serviço permitido"], en: ["most recent attempted access","each permitted service"] },
  },
  47: {
    en: {
      prompt: "Which AWS tool can notify a company when its actual spending or forecast spending crosses a threshold defined in a cost budget?",
      options: {
        A: ["AWS Cost and Usage Reports","These reports export detailed cost and usage data. AWS Budgets supplies notifications for customer-set budget thresholds."],
        B: ["AWS Cost Explorer","Cost Explorer visualizes historical cost and usage and generates forecasts. Budget notifications based on actual or forecast cost are configured in AWS Budgets."],
        C: ["AWS CloudTrail","CloudTrail records account activity such as AWS API calls. AWS Budgets monitors progress against a cost budget."],
        D: ["AWS Budgets","A cost budget can send notifications based on actual charges or forecasted charges crossing the configured budget threshold."],
      },
      note: "AWS Budgets lets customers set a cost budget and configure notifications for actual or forecast spending. Cost Explorer helps analyze costs and forecasts. A notification alerts the recipient but does not itself cap spending.",
    },
    highlights: { "pt-BR": ["gasto real ou previsto","limite definido em um orçamento de custos"], en: ["actual spending or forecast spending","threshold defined in a cost budget"] },
  },
  48: {
    en: {
      prompt: "A company uses IAM users and manages Windows Server on Amazon EC2. Which two security activities belong to the customer in the shared responsibility model? (Select TWO.)",
      options: {
        A: ["Installing patches on AWS data center network devices","AWS maintains the physical networking equipment that runs its cloud services."],
        B: ["Secure disposal of faulty disk drives in AWS facilities","AWS handles the secure retirement of storage media used in its facilities."],
        C: ["Implementing physical access controls in AWS data centers","AWS manages physical protection and access to its facilities."],
        D: ["Implementing IAM password policies","The customer sets the password policy for IAM users with console passwords in the account."],
        E: ["Patching the Windows guest operating system on self-managed EC2 instances","For self-managed EC2 instances, the customer maintains the guest operating system, including security patches."],
      },
      note: "AWS is responsible for hardware, facilities, and the infrastructure that runs EC2. The customer configures the password policy for its IAM users and patches the Windows guest operating system on its self-managed EC2 instances.",
    },
    highlights: { "pt-BR": ["usuários do IAM","gerencia Windows Server no Amazon EC2","modelo de responsabilidade compartilhada"], en: ["IAM users","manages Windows Server on Amazon EC2","shared responsibility model"] },
  },
  49: {
    en: {
      prompt: "Several Amazon EC2 instances were terminated through the AWS API. Which service records a TerminateInstances management event and identifies the caller for the administrator?",
      options: {
        A: ["AWS CloudTrail","CloudTrail records EC2 management API events, including TerminateInstances, with identity data about the request."],
        B: ["AWS Trusted Advisor","Trusted Advisor provides checks and recommendations for an AWS account. CloudTrail generates the EC2 API activity record."],
        C: ["Amazon Inspector","Inspector identifies software vulnerabilities and other supported findings for workloads. CloudTrail records who called the EC2 management API."],
        D: ["Amazon Detective","Detective helps investigate activity using source data such as CloudTrail events. The underlying EC2 API event originates in CloudTrail."],
      },
      note: "CloudTrail records the EC2 API call and event identity. The event can identify a user, service, or session using an assumed role. If temporary credentials were used, the event may require correlation with other identity records to attribute the call to a particular person.",
    },
    highlights: { "pt-BR": ["foram encerradas","evento de gerenciamento TerminateInstances","autor da chamada"], en: ["were terminated","TerminateInstances management event","identifies the caller"] },
  },
  50: {
    en: {
      prompt: "An Amazon EC2 instance was stopped through the AWS API. Which AWS service records the StopInstances event and the identity that made the API call?",
      options: {
        A: ["VPC Flow Logs","VPC Flow Logs capture IP traffic metadata associated with network interfaces. CloudTrail records the administrative API call."],
        B: ["Amazon CloudWatch","CloudWatch can receive CloudTrail records for monitoring when delivery is configured. The API audit event is generated by CloudTrail."],
        C: ["AWS CloudTrail","The CloudTrail management event for StopInstances records the operation with request details and caller identity information."],
        D: ["Amazon Inspector","Inspector scans supported workloads for security findings. CloudTrail provides the activity event that identifies the caller."],
      },
      note: "AWS CloudTrail records the StopInstances management event and identity information associated with the request. The recorded identity can be a user, a service, or an assumed-role session, depending on how the call was made.",
    },
    highlights: { "pt-BR": ["foi interrompida","evento StopInstances","identidade que fez a chamada"], en: ["was stopped","StopInstances event","identity that made the API call"] },
  },
  51: {
    en: {
      prompt: "A company wants to move an on-premises Microsoft SQL Server database to AWS, keep a compatible database engine, and reduce database host maintenance. Which service best meets these requirements?",
      options: {
        A: ["Amazon Redshift","Redshift is a data warehouse for analytics. The workload needs to retain a Microsoft SQL Server engine."],
        B: ["Amazon DynamoDB","DynamoDB is a NoSQL key-value and document database. Moving to its data model would require adapting a SQL Server application."],
        C: ["Microsoft SQL Server on Amazon EC2","SQL Server on EC2 preserves the engine but leaves host operating system and database software maintenance with the customer."],
        D: ["Amazon RDS for SQL Server","RDS runs supported versions of Microsoft SQL Server as a managed database and reduces host maintenance, subject to application compatibility."],
      },
      note: "Amazon RDS for SQL Server runs supported editions and versions of Microsoft SQL Server in a managed service. AWS manages tasks such as database host operating system maintenance and automated backups based on the configuration. Check version and feature compatibility for the application before migrating.",
    },
    highlights: { "pt-BR": ["Microsoft SQL Server local","manter um mecanismo de banco de dados compatível","reduzir o trabalho de manutenção"], en: ["on-premises Microsoft SQL Server","keep a compatible database engine","reduce database host maintenance"] },
  },
  52: {
    en: {
      prompt: "A company runs a self-managed workload on Amazon EC2 and a database on standard Amazon RDS. Under the AWS Shared Responsibility Model, which tasks are AWS responsibilities? (Select TWO.)",
      options: {
        A: ["Configuring security groups and network ACLs","Customers define VPC traffic rules based on workload requirements."],
        B: ["Patching the guest operating system on the company's Amazon EC2 instances","For self-managed EC2, the customer applies guest operating system patches."],
        C: ["Patching the operating system on standard Amazon RDS instances","RDS manages maintenance of the operating system hosting the database. Customers can choose the maintenance window within the available options."],
        D: ["Securing the virtualization layer","AWS operates and protects the virtualization layer of the infrastructure behind its services."],
        E: ["Enforcing a strict password policy for IAM users","Customers configure IAM user password requirements for their accounts."],
      },
      note: "AWS secures the virtualization layer and maintains the operating system for standard Amazon RDS. Customers manage the guest operating system on their own EC2 instances, network rules they control, and access policies.",
    },
    highlights: { "pt-BR": ["carga autogerenciada","Amazon RDS padrão"], en: ["self-managed workload","standard Amazon RDS"] },
  },
  53: {
    en: {
      prompt: "When a company runs its own applications in the AWS Cloud, which responsibilities does AWS take on as the infrastructure provider? (Select TWO.)",
      options: {
        A: ["AWS manages the maintenance of the cloud infrastructure","AWS maintains the facilities, servers, networking, and virtualization that support its services."],
        B: ["AWS manages cost planning for virtual servers","Customers decide how much capacity to provision and which pricing options to use for their workloads."],
        C: ["AWS manages the development of applications on AWS","Customers develop and maintain their applications using the services they choose."],
        D: ["AWS manages the security of applications built on AWS","Application responsibilities depend on the service. Customers remain responsible for their code and the controls they manage."],
        E: ["AWS manages capacity planning for physical servers","The provider sizes its physical infrastructure. The customer sizes the resources for their workload."],
      },
      note: "AWS maintains the infrastructure it operates and plans the physical capacity needed to deliver its services. The company plans its own workload consumption and maintains the application code and controls it manages.",
    },
    highlights: { "pt-BR": ["próprias aplicações","provedora de infraestrutura"], en: ["own applications","infrastructure provider"] },
  },
  54: {
    en: {
      prompt: "Which AWS service analyzes historical resource utilization to produce rightsizing recommendations with modeled performance risk for alternative Amazon EC2 instance types?",
      options: {
        A: ["AWS Budgets","This tool tracks budgets and can notify when actual or forecast values cross a threshold."],
        B: ["AWS Compute Optimizer","The service analyzes historical metrics and generates instance type recommendations with performance and cost estimates."],
        C: ["AWS Trusted Advisor","Trusted Advisor brings together best-practice checks and can surface results produced by Compute Optimizer."],
        D: ["AWS Cost Explorer","Cost Explorer analyzes spending and provides savings-focused recommendations. Compute Optimizer provides the detailed technical analysis described in the question."],
      },
      note: "Compute Optimizer evaluates metrics for supported resources and recommends alternatives, with performance risk and estimated savings information when available. Teams can validate the recommendation against workload requirements.",
    },
    highlights: { "pt-BR": ["uso histórico de recursos","risco de desempenho"], en: ["historical resource utilization","modeled performance risk"] },
  },
  55: {
    en: {
      prompt: "A company moving to AWS wants a managed operations offering that can take on agreed day-to-day infrastructure tasks, such as monitoring, incident response, and patching in supported environments. Which option meets this goal?",
      options: {
        A: ["Build hardware refreshes into the operational calendar to ensure availability.","AWS operates the hardware supporting its cloud infrastructure. The scenario calls for operational help with customer environments."],
        B: ["Use Amazon Elastic Container Service (Amazon ECS) on Amazon EC2 instances.","ECS manages container orchestration. Administration of the cluster's EC2 capacity still depends on the configuration selected."],
        C: ["Use AWS Managed Services to operate supported infrastructure within the agreed scope.","AWS performs operations in environments covered by the offering, with activities including monitoring and incident management."],
        D: ["Overprovision compute capacity for seasonal events and traffic spikes to prevent downtime.","Capacity planning and scaling help meet demand variations. Keeping idle capacity also increases costs."],
      },
      note: "AWS Managed Services can perform operational tasks within the agreed scope. The team remains responsible for its application and customer decisions. The CLF-C02 guide lists this offering as out of scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["operação gerenciada","tarefas diárias acordadas"], en: ["managed operations offering","day-to-day infrastructure tasks"] },
  },
  56: {
    en: {
      prompt: "An organization needs to run interactive queries over log groups in Amazon CloudWatch Logs. Which AWS feature meets this requirement?",
      options: {
        A: ["Amazon CloudWatch Logs Insights.","The feature queries and analyzes logs interactively within CloudWatch Logs."],
        B: ["Amazon CloudWatch Logs streams.","A stream collects events from one source. Logs Insights can query it within its log group."],
        C: ["Amazon CloudWatch metric anomaly detection.","The feature establishes an expected range for a metric's behavior."],
        D: ["Amazon EventBridge.","EventBridge receives events and routes them to configured targets."],
      },
      note: "CloudWatch Logs Insights queries events in the selected log groups. Teams can filter, aggregate, and investigate events within a time range.",
    },
    highlights: { "pt-BR": ["consultas interativas","grupos de logs"], en: ["interactive queries","log groups"] },
  },
  57: {
    en: {
      prompt: "Which AWS service provides a workload-specific wizard to size, configure, and deploy supported third-party applications such as SQL Server Always On and SAP workloads on AWS?",
      options: {
        A: ["AWS Elastic Beanstalk","It deploys applications on supported platforms and manages the environment. The SQL Server and SAP-specific sizing wizards are provided by Launch Wizard."],
        B: ["AWS App Runner","For existing customers, it deploys web applications and APIs from supported sources. Launch Wizard supplies the wizards for the listed workloads."],
        C: ["AWS CloudFormation","CloudFormation creates resources from templates. Launch Wizard adds option selection and guided sizing for supported applications."],
        D: ["AWS Launch Wizard","It provides workload-specific wizards for supported deployments such as SQL Server and SAP."],
      },
      note: "AWS Launch Wizard provides guidance on selecting and deploying resources for supported applications. The CLF-C02 guide lists it as out of scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["assistente específico","SQL Server Always On","cargas SAP"], en: ["workload-specific wizard","SQL Server Always On","SAP workloads"] },
  },
  58: {
    en: {
      prompt: "In an on-premises total cost of ownership (TCO) baseline, which two expenses should be counted as costs of running the physical data center? (Select TWO.)",
      options: {
        A: ["Facility equipment installation","Installing physical equipment is part of the cost of setting up and maintaining the on-premises environment."],
        B: ["Data center security costs","Physical security, including facility access controls, is part of the cost of operating an on-premises data center."],
        C: ["Application development","Development is an application cost and can be relevant in both environments."],
        D: ["IT Manager salary","Staffing can form part of a TCO analysis. A general IT management salary is not inherently a direct facility operating expense."],
        E: ["Company wide marketing","It is an expense for a different business function from physical data center operations."],
      },
      note: "A TCO compares relevant costs in each scenario. Equipment installation and physical security belong to the on-premises data center cost. Other costs, such as staffing or development, can be included where relevant to the scenarios being compared.",
    },
    highlights: { "pt-BR": ["custo total de propriedade (TCO)","data center físico"], en: ["on-premises total cost of ownership","physical data center"] },
  },
  59: {
    en: {
      prompt: "An application uses database passwords that must be encrypted, retrieved through controlled access, and rotated. Which AWS service is purpose-built for managing these credentials?",
      options: {
        A: ["Store passwords in an Amazon S3 bucket.","S3 protects objects with encryption and access controls. The described credential lifecycle and rotation capabilities are provided by Secrets Manager."],
        B: ["Store passwords in AWS Secrets Manager.","It combines encrypted storage, retrieval authorization, and rotation options for secrets."],
        C: ["Store passwords as AWS CloudFormation parameters.","A template can use dynamic references to retrieve secrets from another service. Storage and rotation are handled by the secrets manager."],
        D: ["Store passwords in AWS Storage Gateway.","Storage Gateway provides hybrid storage for on-premises applications."],
      },
      note: "Secrets Manager keeps secrets encrypted and controls retrieval through IAM permissions. Rotation can be configured for supported integrations.",
    },
    highlights: { "pt-BR": ["senhas de banco de dados","acesso controlado","rotação"], en: ["database passwords","controlled access","rotated"] },
  },
  60: {
    en: {
      prompt: "Remote employees need assigned, persistent, managed Windows desktops. Those desktops must also reach an on-premises file server over an encrypted network-to-network link between the VPC and the company network. Which two services meet these requirements? (Select TWO.)",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates an application's container tasks."],
        B: ["Amazon Connect Customer","The service centralizes customer contact center interactions."],
        C: ["AWS Site-to-Site VPN","It establishes IPsec tunnels between company and AWS networks for traffic between the VPC and on-premises infrastructure."],
        D: ["Amazon WorkSpaces Personal","It provides managed, persistent virtual desktops assigned to individual users in supported Windows configurations."],
        E: ["Amazon WorkSpaces Applications","It streams applications and desktop sessions. WorkSpaces Personal meets the dedicated, persistent desktop requirement."],
      },
      note: "WorkSpaces Personal provides persistent desktops. Site-to-Site VPN connects the VPC and on-premises network for traffic between those networks. The user's connection to the desktop is separate.",
    },
    highlights: { "pt-BR": ["desktops Windows gerenciados, persistentes","enlace criptografado entre a VPC e a rede da empresa"], en: ["persistent, managed Windows desktops","encrypted network-to-network link"] },
  },
  61: {
    en: {
      prompt: "The ability to horizontally scale Amazon EC2 instances based on demand is an example of which concept?",
      options: {
        A: ["Elasticity","Available capacity increases or decreases to match workload demand."],
        B: ["Economy of scale","Aggregated usage across many customers can reduce the provider's unit costs."],
        C: ["Agility","Agility helps teams provision resources and test changes quickly."],
        D: ["High availability","High availability is the ability to offer a service with limited downtime, including when a component fails."],
      },
      note: "Elasticity lets teams add and remove capacity as demand changes. In EC2 Auto Scaling, horizontal scaling changes the number of instances.",
    },
    highlights: { "pt-BR": ["horizontalmente o número de instâncias","conforme a demanda"], en: ["horizontally scale","based on demand"] },
  },
  62: {
    en: {
      prompt: "What is a general benefit of using a fully managed AWS database service instead of installing and operating the database yourself on Amazon EC2?",
      options: {
        A: ["You always get root access to customize the database host.","A managed database such as standard Amazon RDS operates the host operating system and exposes supported configuration options through the service."],
        B: ["AWS takes over all application security responsibilities.","The Shared Responsibility Model leaves security controls for customer-managed application components and data with the customer."],
        C: ["Backup planning is no longer necessary.","RDS can automate backups. Customers still choose a retention period and recovery criteria suitable for the workload."],
        D: ["Reduced operational overhead","The provider takes on recurring platform and infrastructure tasks, reducing maintenance work for the team."],
      },
      note: "A managed database transfers tasks such as provisioning, infrastructure maintenance, and operating system patching to the provider. Customers remain responsible for configuration, access, and data retention strategy according to the service.",
    },
    highlights: { "pt-BR": ["serviço de banco de dados totalmente gerenciado","operar o banco por conta própria"], en: ["fully managed AWS database service","operating the database yourself"] },
  },
  63: {
    en: {
      prompt: "A TCO comparison covers a company's own data center and an equivalent deployment on regional AWS infrastructure. Which costs relate directly to owning and operating the company's physical infrastructure? (Select TWO.)",
      options: {
        A: ["Application licensing","Software terms and the company's licensing choices can generate costs in either environment."],
        B: ["Operating system licensing","Depending on the image and operating system, licensing may be included in the instance rate or paid separately."],
        C: ["Facility operations costs","Power, cooling, and building maintenance are expenses of operating the company's physical data center."],
        D: ["Teams dedicated to procuring physical server hardware","Purchasing servers and other equipment to operate the data center is a cost of the company-owned environment."],
        E: ["Database administration","Tasks such as managing schemas, access, and retention may remain with the company, including when managed databases are used."],
      },
      note: "Operating a company-owned data center includes running the facility and acquiring hardware. In AWS, those costs are part of the provider's operations, and the company pays for services it consumes. Licensing and administration are included in TCO when relevant to the scenario.",
    },
    highlights: { "pt-BR": ["data center próprio","compra e à operação"], en: ["company's own data center","owning and operating"] },
  },
  64: {
    en: {
      prompt: "A company currently uses the public internet to reach AWS from its on-premises network. Which service supplies a dedicated network link to AWS that avoids the public internet?",
      options: {
        A: ["VPC endpoint","Endpoints provide private access to supported services or resources from a VPC. Access from an on-premises network requires an existing supported network path."],
        B: ["AWS Direct Connect","It is the AWS offering for establishing a dedicated network connection between the customer's premises and AWS."],
        C: ["AWS Site-to-Site VPN over the public internet","It creates IPsec tunnels over an underlying network path. A private VPN can use an existing Direct Connect connection."],
        D: ["AWS VPN CloudHub","It connects remote networks through VPN connections. Direct Connect provides the physical dedicated link."],
      },
      note: "Direct Connect provides dedicated connectivity. When the architecture also requires encryption, customers can evaluate options such as IPsec VPN over the link or MACsec on supported connections.",
    },
    highlights: { "pt-BR": ["enlace de rede dedicado","evita a internet pública"], en: ["dedicated network link","avoids the public internet"] },
  },
  65: {
    en: {
      prompt: "A company has stable Amazon EC2 usage for the next year. The workload cannot tolerate Spot interruptions, and the company wants a term discount on its matching usage. Which purchasing option fits these requirements among the choices provided?",
      options: {
        A: ["Dedicated Hosts at On-Demand rates","A Dedicated Host provides a dedicated physical server and visibility for some licensing requirements. The scenario asks for a discount on matching usage."],
        B: ["Reserved Instances","They apply a discount to usage matching the reservation attributes during the term, such as one year."],
        C: ["On-Demand Instances","They charge for use without a long-term commitment. The On-Demand option by itself does not provide the term discount requested."],
        D: ["Spot Instances","They use spare capacity at a discount and can be interrupted when AWS needs the capacity back."],
      },
      note: "Reserved Instances discount matching usage in return for a term commitment. A zonal reservation can reserve capacity, while application continuity depends on its architecture and failure recovery.",
    },
    highlights: { "pt-BR": ["uso estável do Amazon EC2","não tolera interrupções de instâncias Spot","desconto por compromisso"], en: ["stable Amazon EC2 usage","cannot tolerate Spot interruptions","term discount"] },
  },
};
