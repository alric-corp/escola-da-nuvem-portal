// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "A company runs web applications in several AWS Organizations member accounts. Its central team wants to apply the same baseline AWS WAF rules to all resources within the policy scope, including resources added later. Which service should administer the policy?",
      options: {
        A: ["AWS Resource Access Manager (AWS RAM)","RAM shares supported resources with other accounts or organizational units. Firewall Manager applies rules to resources within a policy scope."],
        B: ["Amazon GuardDuty","GuardDuty analyzes activity signals to detect potential threats to accounts and workloads."],
        C: ["AWS Firewall Manager","A Firewall Manager policy applies AWS WAF protections to selected accounts and resources in AWS Organizations."],
        D: ["AWS Trusted Advisor","Trusted Advisor runs checks and presents recommendations for the account environment."],
      },
      note: "AWS Firewall Manager manages protection policies across selected accounts and resources in the organization. New resources within scope can receive AWS WAF rules automatically.",
    },
    highlights: { "pt-BR": ["mesmo conjunto inicial de regras","várias contas do AWS Organizations"], en: ["same baseline AWS WAF rules","several AWS Organizations member accounts"] },
  },
  2: {
    en: {
      prompt: "A team is mapping controls in the shared responsibility model. For a workload running on AWS infrastructure, which infrastructure control is inherited entirely from the provider?",
      options: {
        A: ["Physical and environmental controls for AWS data centers.","AWS protects physical access and maintains environmental controls at the facilities that host its services."],
        B: ["Patch management.","AWS patches its infrastructure. On a self-managed EC2 instance, the customer patches the guest operating system and installed software."],
        C: ["Awareness and training.","AWS trains its own workforce, and the customer is responsible for training its workforce."],
        D: ["Configuration management.","AWS manages configuration for the infrastructure it operates. The customer configures the workload components under its responsibility."],
      },
      note: "AWS is responsible for the physical and environmental protection of its data centers. Shared controls assign responsibilities to each party at its own layer.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","herdado integralmente"], en: ["shared responsibility model","inherited entirely"] },
  },
  3: {
    en: {
      prompt: "A store's sales vary throughout the week. Compared with purchasing its own servers in advance, which benefit of elasticity helps the store adjust capacity during peaks and slower periods?",
      options: {
        A: ["A guarantee of lower infrastructure spend in every scenario.","Adjustable capacity can reduce idle resources. Total cost depends on usage, architecture choices, and pricing."],
        B: ["Physical control of the servers running the application.","AWS operates the physical servers. The customer can select the configuration of the compute resources used by its application."],
        C: ["An automatic improvement in application security.","Security depends on the workload's controls and the allocation of responsibilities. Responding to demand is a separate operational capability."],
        D: ["Easier addition and release of capacity as the workload changes.","Compute resources can increase at the peak and decrease as demand falls, within the configured and available capacity."],
      },
      note: "Elasticity aligns allocated capacity with current demand. When traffic rises or falls, a scaling policy can adjust the resources provisioned for the workload.",
    },
    highlights: { "pt-BR": ["vantagem da elasticidade","picos"], en: ["benefit of elasticity","peaks"] },
  },
  4: {
    en: {
      prompt: "A team wants a continuous delivery workflow that, for each code change, fetches the revision, runs the build and tests, and coordinates deployment according to configured stages. Which service orchestrates this workflow?",
      options: {
        A: ["AWS CodeBuild","CodeBuild runs builds and tests and produces artifacts for later stages of the workflow."],
        B: ["AWS CodePipeline","CodePipeline defines and runs the release stages, using source, test, build, and deployment actions as configured."],
        C: ["AWS CodeDeploy","CodeDeploy automates delivery of a revision to a deployment target."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk provides a managed environment to run and deploy web applications."],
      },
      note: "CodePipeline coordinates stages and their actions. Services such as CodeBuild and CodeDeploy can run the build, test, and deployment actions in that workflow.",
    },
    highlights: { "pt-BR": ["entrega contínua","etapas configuradas"], en: ["continuous delivery workflow","configured stages"] },
  },
  5: {
    en: {
      prompt: "A team has a mobile application that uses AWS Amplify. Before releasing the next version, it wants to run automated tests in parallel on different models of physical devices without maintaining its own lab. Which service fits?",
      options: {
        A: ["AWS Device Farm","The service provides physical devices and test capacity to check an application across different models and configurations."],
        B: ["AWS Security Bulletins","The bulletins communicate security issues in AWS products and services."],
        C: ["AWS Ground Station","Ground Station is designed for satellite communications and transfer of received data."],
        D: ["AWS Quick Sight","Quick Sight provides visual analytics and business intelligence dashboards."],
      },
      note: "AWS Device Farm lets teams select test devices and run tests concurrently within the available capacity. It centralizes run results. The CLF-C02 guide lists o AWS Device Farm outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["testes automatizados em paralelo","aparelhos físicos"], en: ["automated tests in parallel","physical devices"] },
  },
  6: {
    en: {
      prompt: "A game uses a custom protocol over UDP and has endpoints in several Regions. Clients need static anycast IPs as entry points and traffic forwarding over the AWS global network to a healthy regional endpoint. Which service meets these requirements?",
      options: {
        A: ["Amazon ElastiCache","ElastiCache holds application data in memory to accelerate reads. Receiving game traffic requires a networking service."],
        B: ["AWS Global Accelerator","A standard accelerator provides static anycast addresses and UDP listeners that direct traffic to eligible endpoints."],
        C: ["Amazon Route 53","Route 53 answers DNS queries and can select records according to configured policies. The requirement includes receiving and forwarding the game's UDP packets."],
        D: ["Amazon CloudFront","CloudFront delivers web content and can provide static anycast IPs for distributions. A generic listener for the game's UDP protocol is a Global Accelerator feature."],
      },
      note: "AWS Global Accelerator accepts TCP or UDP traffic at static addresses advertised at the edge and uses the AWS network to forward it to compatible regional endpoints.",
    },
    highlights: { "pt-BR": ["protocolo próprio sobre UDP","IPs estáticos anycast"], en: ["custom protocol over UDP","static anycast IPs"] },
  },
  7: {
    en: {
      prompt: "A company needs two managed databases. One must find patterns in graphs of connected transactions. The other must store JSON-like documents and accept the MongoDB operations used by an existing catalog. Which services fit the two workloads? Select two.",
      options: {
        A: ["Amazon Neptune","Neptune represents entities and relationships in a graph database that can traverse highly connected data."],
        B: ["Amazon DocumentDB (with MongoDB compatibility)","DocumentDB stores documents and provides compatibility with a supported set of MongoDB operations and drivers."],
        C: ["Amazon Aurora","Aurora is a relational database compatible with MySQL or PostgreSQL for workloads using those relational interfaces."],
        D: ["Amazon MemoryDB","MemoryDB provides an in-memory database for low-latency access patterns supported by its engines."],
        E: ["Amazon RDS","RDS operates relational database engines. The two requirements call for graph and document services that support the existing queries."],
      },
      note: "Neptune serves the graph workload. DocumentDB serves the document workload when the application uses supported MongoDB operations.",
    },
    highlights: { "pt-BR": ["grafos de transações conectadas","operações MongoDB"], en: ["graphs of connected transactions","MongoDB operations"] },
  },
  8: {
    en: {
      prompt: "A vendor has registered with AWS to offer external customers software preinstalled in an AMI. In which service can it publish a commercial listing that lets buyers subscribe to the product and launch instances from the image?",
      options: {
        A: ["AWS Marketplace","Marketplace lets qualified vendors publish commercial AMI-based offers for AWS buyers."],
        B: ["AWS Data Exchange","Data Exchange supports the distribution of data products. The scenario requires distributing software in a machine image."],
        C: ["Amazon OpenSearch Service","OpenSearch Service runs managed search and data analytics workloads."],
        D: ["AWS Service Catalog","Service Catalog makes approved IT products available to users and teams authorized by the organization. Marketplace handles commercial sales."],
      },
      note: "In AWS Marketplace, the vendor can publish an AMI-based product subject to listing requirements. The buyer uses the product to launch EC2 instances with the distributed software.",
    },
    highlights: { "pt-BR": ["software pré-instalado em uma AMI","oferta comercial"], en: ["software preinstalled in an AMI","commercial listing"] },
  },
  9: {
    en: {
      prompt: "A team needs to investigate whether IP traffic reaches the network interfaces of its EC2 instances. It wants aggregated records with source and destination addresses and an accept or reject indication. Which feature produces those records?",
      options: {
        A: ["Amazon Inspector","Inspector identifies potential vulnerabilities and network exposure in supported resources. VPC Flow Logs produces records of actual traffic flows."],
        B: ["Interface VPC endpoint","The endpoint provides private connectivity from a VPC to a supported service."],
        C: ["VPC Flow Logs","Flow log records can include addresses, ports, and the action taken on traffic for the selected interfaces."],
        D: ["Amazon Athena","Athena queries data with SQL, including flow log records already published to S3. Collection is configured in VPC Flow Logs."],
      },
      note: "VPC Flow Logs records IP traffic metadata for a selected VPC, subnet, or network interface. Records are aggregated and published with a delay for traffic analysis.",
    },
    highlights: { "pt-BR": ["interfaces de rede","aceito ou rejeitado"], en: ["network interfaces","accept or reject indication"] },
  },
  10: {
    en: {
      prompt: "A startup on AWS Basic Support wants to search answers and ask technical questions in a public AWS community without changing plans. Which option provides this channel?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor shows checks and recommendations for account resources. re:Post provides open topic-based discussion."],
        B: ["Support concierge","Concierge assistance addresses account and billing topics according to the support plan."],
        C: ["Technical Account Manager (TAM)","A TAM is a designated contact in eligible plans for ongoing technical guidance."],
        D: ["AWS re:Post","The community provides technical questions, answers, and articles that customers can access with Basic."],
      },
      note: "AWS re:Post lets users find and share technical knowledge in the community. The Basic plan includes access to this community channel through the AWS support offering.",
    },
    highlights: { "pt-BR": ["AWS Basic Support","espaço público da comunidade"], en: ["AWS Basic Support","public AWS community"] },
  },
  11: {
    en: {
      prompt: "A team uses Amazon Cognito user pools for a web application and enables self-service sign-up. Which capability reduces the work of building the registration and authentication screens?",
      options: {
        A: ["Cognito requires the team to host its own screens when using user pools.","User pools can use Cognito-hosted pages or a custom interface built with the APIs."],
        B: ["Cognito provides authentication pages only for applications with a small user base.","Managed login is a user pool interface option. The team evaluates application capacity limits separately."],
        C: ["Cognito managed login provides hosted sign-up and sign-in pages.","The app can redirect users to managed pages. The pages offer registration if self-service sign-up is enabled."],
        D: ["Cognito authenticates only people with an Amazon account.","Users can authenticate against the user pool directory or through configured, supported identity providers."],
      },
      note: "Managed login provides Cognito-hosted authentication pages. User pool settings control the options shown, including registration when enabled.",
    },
    highlights: { "pt-BR": ["grupos de usuários","cadastro pelo próprio usuário"], en: ["user pools","self-service sign-up"] },
  },
  12: {
    en: {
      prompt: "An internal audit needs to find IAM users who still have a console password and check their MFA and access key status. Which statement describes the IAM credential report?",
      options: {
        A: ["Only IAM users can obtain the report, which lists role sessions.","Generation or retrieval depends on the identity's permissions. An authorized identity assuming a role can also obtain the report."],
        B: ["The report shows the status of IAM users' passwords, MFA, and access keys.","For example, the report identifies users with an enabled password, active MFA, and active access keys."],
        C: ["The report tracks consumption of AWS services in real time.","The report supports credential auditing. AWS Cost Explorer provides periodically updated cost and usage data."],
        D: ["The report shows the availability of services in each Region.","AWS Health publishes service status and operational events."],
      },
      note: "The credential report inventories account credential status, with fields such as password, MFA, and the first two access keys per user. Other tools analyze role sessions and API events.",
    },
    highlights: { "pt-BR": ["situação de MFA","relatório de credenciais"], en: ["MFA and access key status","credential report"] },
  },
  13: {
    en: {
      prompt: "An application's code is in a GitHub repository. A team has prepared a group of EC2 instances and a revision with the required deployment files. Which service can deploy the GitHub revision to the registered instances?",
      options: {
        A: ["AWS CloudFormation","CloudFormation models and provisions infrastructure from templates. CodeDeploy can install a revision on provisioned instances."],
        B: ["AWS CodeArtifact","CodeArtifact stores and distributes packages and dependencies for development teams."],
        C: ["Amazon Kinesis Data Streams","Kinesis Data Streams ingests and exposes record streams for consuming applications."],
        D: ["AWS CodeDeploy","An EC2 deployment accepts a GitHub revision and delivers its files to the deployment group's instances according to the AppSpec."],
      },
      note: "AWS CodeDeploy accepts revisions from GitHub repositories on the EC2/On-Premises platform. The deployment group identifies the destinations that receive the revision. The CLF-C02 guide lists o AWS CodeDeploy outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["revisão do GitHub","instâncias registradas"], en: ["GitHub revision","registered instances"] },
  },
  14: {
    en: {
      prompt: "A team is comparing managed services, such as Amazon RDS, Amazon ElastiCache, and Amazon OpenSearch Service, with running the software on self-managed servers. Which operational benefit supports adopting the managed services?",
      options: {
        A: ["Performance that always exceeds a self-managed server.","Performance depends on workload characteristics and the configuration selected. Sizing remains relevant for provisioned deployments."],
        B: ["All choices of instance type or size disappear in provisioned deployments.","Provisioned services may offer different instance classes. In RDS, for example, the class determines compute and memory resources."],
        C: ["AWS handles some maintenance and offers backup and restore capabilities.","RDS provides managed maintenance, while ElastiCache and OpenSearch offer snapshots according to their service conditions."],
        D: ["Every deployment automatically adjusts capacity without configuration.","Provisioned and serverless options behave differently. The team chooses the deployment mode and applicable scaling settings."],
      },
      note: "Managed services shift some infrastructure tasks to the provider and provide operations such as maintenance and backups for supported configurations. The customer still makes capacity and data protection decisions.",
    },
    highlights: { "pt-BR": ["servidores autogerenciados","vantagem operacional"], en: ["self-managed servers","operational benefit"] },
  },
  15: {
    en: {
      prompt: "A team is comparing services that serve users from points of presence in the AWS global edge network. Which two listed services use that network to receive application traffic or answer public DNS queries? Select two.",
      options: {
        A: ["AWS Transit Gateway","Transit Gateway is a routing hub for VPCs and network connections."],
        B: ["Amazon VPC","A VPC is an isolated virtual network in a Region where teams define subnets and routes for their resources."],
        C: ["AWS Global Accelerator","The accelerator advertises anycast IPs at points of presence and accepts connections near users."],
        D: ["Amazon Route 53","Route 53 uses points of presence to provide its public authoritative DNS service."],
        E: ["AWS Direct Connect","Direct Connect connects customer networks to AWS over dedicated links from connection locations."],
      },
      note: "Global Accelerator receives application traffic at the edge and forwards it to endpoints. Route 53 public DNS servers also use points of presence in that network.",
    },
    highlights: { "pt-BR": ["rede global de borda","consultas DNS públicas"], en: ["global edge network","public DNS queries"] },
  },
  16: {
    en: {
      prompt: "An application uses interchangeable EC2 servers behind a load balancer. The team wants to keep serving requests if connectivity in one Availability Zone fails. Which action improves the availability of the server tier?",
      options: {
        A: ["Purchase a Reserved Instance offered on the secondary market.","A Reserved Instance primarily affects price and, when zonal, capacity reservation. The scenario requires spreading servers across zones."],
        B: ["Increase the capacity of the server in the current zone.","Increasing server capacity addresses that resource's limits. The dependency on its zone remains."],
        C: ["Configure the EC2 Auto Scaling group with subnets in multiple zones.","The group can launch instances in different zones, allowing the load balancer to forward requests to healthy instances in other zones."],
        D: ["Create several VPCs and keep all servers in the same zone.","Network isolation across VPCs can separate environments. The servers described still share the same zone failure boundary."],
      },
      note: "An EC2 Auto Scaling group can use subnets across several zones in the same VPC. Healthy capacity in the remaining zones and a configured load balancer allow the application to keep receiving requests.",
    },
    highlights: { "pt-BR": ["conectividade de uma única Zona de Disponibilidade","camada de servidores"], en: ["connectivity in one Availability Zone","server tier"] },
  },
  17: {
    en: {
      prompt: "A team needs to install a custom database engine on its own instance. Compute will be stopped every night and the database files must be available at the next start. Which solution meets these requirements?",
      options: {
        A: ["Amazon Redshift","Redshift is a managed data warehouse. Supported provisioned clusters can be paused, but the service supplies its own analytics engine."],
        B: ["An EBS-backed Amazon EC2 instance with database files on an Amazon EBS volume","The team installs the database software on the instance. The EBS files persist when the instance is stopped and started again."],
        C: ["Amazon DynamoDB","DynamoDB provides a managed key-value and document database through APIs. The service manages the engine and infrastructure."],
        D: ["An Amazon EC2 instance with database files stored only on instance store","Instance store is temporary storage. Its data is erased when the instance is stopped."],
      },
      note: "EBS retains the files through the stop and start cycle. Stopping an On-Demand instance ends instance usage charges while provisioned EBS storage is still billed.",
    },
    highlights: { "pt-BR": ["mecanismo de banco de dados personalizado","interrompida todas as noites"], en: ["custom database engine","stopped every night"] },
  },
  18: {
    en: {
      prompt: "A reporting application receives more requests as new teams adopt the product. Which benefit characterizes a system designed to scale?",
      options: {
        A: ["Reduce attack exposure as a direct effect of scaling.","Exposure to threats depends on controls such as network configuration, authentication, and application protection."],
        B: ["Adjust capacity to serve different levels of workload demand.","A scalable design allows capacity to be expanded or adjusted as workload volume changes."],
        C: ["Lower the unit price of resources whenever demand grows.","Unit prices follow the pricing schedule and purchase model. Scaling determines how much capacity is used."],
        D: ["Automatically transfer service to a secondary system after a failure.","Failover is a reliability mechanism that requires an available target and a recovery strategy."],
      },
      note: "Scalability allows capacity to be adjusted to meet load and performance targets. When the adjustment follows demand and releases idle capacity, the system is also elastic.",
    },
    highlights: { "pt-BR": ["cada vez mais requisições","projetado para escalar"], en: ["more requests","designed to scale"] },
  },
  19: {
    en: {
      prompt: "An editorial team already has submitted articles in text form. It needs to identify people and organizations mentioned, extract key phrases, and classify overall sentiment. Which service provides these analyses?",
      options: {
        A: ["Amazon Translate","Translate converts written content between languages. This scenario requires analysis of the text."],
        B: ["Amazon Transcribe","Transcribe converts speech recordings to text. The team already has the articles in text form and needs to analyze their content."],
        C: ["Amazon Comprehend","The service applies natural language processing to the articles and returns entities, key phrases, and sentiment."],
        D: ["Amazon Textract","Textract extracts text, tables, and form data from documents. The articles in this scenario are already available in text form."],
      },
      note: "Amazon Comprehend analyzes text to identify entities, key phrases, and sentiment. Extracting text from an image or scanned document is a separate step.",
    },
    highlights: { "pt-BR": ["formato de texto","sentimento predominante"], en: ["in text form","overall sentiment"] },
  },
  20: {
    en: {
      prompt: "A company needs to stream existing desktop applications to employees on supported devices. It wants to publish individual applications without provisioning a persistent virtual desktop for each employee. Which service meets the requirement?",
      options: {
        A: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides dedicated persistent virtual desktops. This scenario calls for publishing individual applications."],
        B: ["Amazon Kinesis Data Streams","Kinesis Data Streams ingests record streams such as application events. Access to a desktop program interface requires application streaming."],
        C: ["Amazon WorkSpaces Applications (formerly Amazon AppStream 2.0)","The service hosts desktop applications and streams their interface to supported devices and clients."],
        D: ["AWS AppSync","AppSync offers GraphQL and event APIs that connect applications to data sources. It focuses on the API layer."],
      },
      note: "Amazon WorkSpaces Applications runs programs on AWS and streams their interface to the user. Amazon WorkSpaces Personal provisions a persistent virtual desktop for individual use.",
    },
    highlights: { "pt-BR": ["aplicativos de desktop existentes","desktop virtual persistente"], en: ["existing desktop applications","persistent virtual desktop"] },
  },
  21: {
    en: {
      prompt: "To decide where to deploy AWS resources, a team compares an Availability Zone with a Local Zone. Which option correctly matches each unit to its infrastructure role?",
      options: {
        A: ["An Availability Zone is an entire Region. A Local Zone is a point of presence for caching content.","A Region contains Availability Zones. CloudFront points of presence are used to deliver content."],
        B: ["An Availability Zone delivers cached content. A Local Zone brings resources from a Region closer to users.","The Local Zone description is correct. The cache function described belongs to the CloudFront edge network."],
        C: ["An Availability Zone extends a Region to a metropolitan area. A Local Zone is an isolated partition inside the Region.","A Local Zone is the geographic extension of a parent Region. An Availability Zone is an isolated partition inside the Region."],
        D: ["An Availability Zone is an isolated partition within a Region. A Local Zone extends a Region to bring selected resources closer to users.","Availability Zones let teams distribute workloads across isolated locations. Local Zones offer selected resources closer to users or local systems."],
      },
      note: "Availability Zones are isolated partitions within a Region. A Local Zone extends a parent Region to bring selected resources closer to users or local systems.",
    },
    highlights: { "pt-BR": ["Zona de Disponibilidade","Local Zone"], en: ["Availability Zone","Local Zone"] },
  },
  22: {
    en: {
      prompt: "An accessibility tool needs to turn already-written articles into narrated audio files with natural-sounding voices. Which service synthesizes speech directly from text?",
      options: {
        A: ["Amazon Translate","Translate converts text from one language to another. Its output is translated text."],
        B: ["Amazon Transcribe","Transcribe recognizes speech in audio and produces a text version."],
        C: ["Amazon Polly","Polly synthesizes spoken audio from supplied text and offers voices in several languages."],
        D: ["Amazon Lex","Lex builds conversational interfaces and provides spoken replies through Polly integration. The scenario only needs the text synthesis engine."],
      },
      note: "Amazon Polly takes text and produces audio output using a supported voice. This workflow is suitable for applications such as content readers and accessibility tools.",
    },
    highlights: { "pt-BR": ["arquivos de áudio narrados","síntese de fala"], en: ["narrated audio files","synthesizes speech"] },
  },
  23: {
    en: {
      prompt: "An application has EC2 servers in two Regions. The client uses a single domain name. If the primary endpoint fails, new DNS queries should receive the healthy secondary endpoint. Which service lets the team configure this failover?",
      options: {
        A: ["VPC Peering","A peering connection provides private communication between two VPCs. The stated failover requires changing a DNS answer."],
        B: ["Amazon VPC","A VPC provides a regional virtual network for resources. The public name resolution policy is configured in the DNS service."],
        C: ["Elastic Load Balancing","The service forwards requests to registered targets. A regional load balancer can participate as an endpoint in a cross-Region DNS recovery policy."],
        D: ["Amazon Route 53","A failover policy can answer with the healthy secondary record when the primary is unavailable."],
      },
      note: "Route 53 evaluates the primary and secondary records according to the configured health assessment. Failover changes DNS answers, and resolvers may use the prior result until its TTL expires.",
    },
    highlights: { "pt-BR": ["duas Regiões","novas consultas DNS"], en: ["two Regions","new DNS queries"] },
  },
  24: {
    en: {
      prompt: "A team wants alerts when spending deviates from the expected historical pattern for a service. It needs machine learning to evaluate spending behavior without using a single fixed monthly cap as the detection criterion. Which feature matches the goal?",
      options: {
        A: ["AWS Cost Anomaly Detection","The feature learns spending patterns and evaluates deviations, with configurable monitors and alert subscriptions."],
        B: ["AWS Budgets","Budgets compares actual and forecast costs or usage with budget conditions set by the team."],
        C: ["AWS Cost Categories","Cost Categories applies rules to group spending into categories such as products or teams."],
        D: ["AWS Cost Explorer","Cost Explorer presents costs, usage, and trends in visualizations and reports. Anomaly monitoring is provided by Cost Anomaly Detection."],
      },
      note: "Cost Anomaly Detection uses machine learning models to identify unusual spending. Its evaluation depends on available billing data, which updates after the usage occurs.",
    },
    highlights: { "pt-BR": ["padrão histórico esperado","aprendizado de máquina"], en: ["expected historical pattern","machine learning"] },
  },
  25: {
    en: {
      prompt: "Before migrating systems to AWS, an organization wants to assess readiness across people, processes, and technology. It is looking for a framework with perspectives and capabilities for setting transformation priorities and planning its journey. Which resource offers that methodology?",
      options: {
        A: ["AWS Managed Services","The service supports AWS environment operations through management practices and a team. The scenario calls for a framework to plan organizational transformation."],
        B: ["AWS Professional Services","The consulting team can help plan and carry out migrations using AWS experience and methodologies. The requested methodology has its own name."],
        C: ["AWS Control Tower","Control Tower helps administer a centrally governed multi-account environment. Organizational readiness is a broader goal."],
        D: ["AWS Cloud Adoption Framework (AWS CAF)","AWS CAF brings together perspectives and capabilities to identify gaps, guide readiness, and develop an adoption plan."],
      },
      note: "AWS CAF groups cloud readiness into six perspectives covering business, people, governance, platform, security, and operations. Its capabilities help identify gaps and prioritize the transformation.",
    },
    highlights: { "pt-BR": ["avaliar a preparação","perspectivas e capacidades"], en: ["assess readiness","perspectives and capabilities"] },
  },
  26: {
    en: {
      prompt: "A company wants to copy changed items from an on-premises NFS share to Amazon S3 on a recurring basis. The service must schedule the copies and verify the integrity of transferred files. Which option meets these requirements?",
      options: {
        A: ["AWS DataSync","DataSync creates recurring transfer tasks with controls over which files to copy and integrity verification."],
        B: ["AWS Transfer Family","Transfer Family provides managed transfers over protocols such as SFTP, FTPS, FTP, and AS2. The NFS source and changed-item synchronization point to DataSync."],
        C: ["AWS Storage Gateway","Storage Gateway connects local applications to AWS storage, for example by exposing an S3-backed file share."],
        D: ["AWS Direct Connect","Direct Connect establishes a dedicated network link to AWS. The copy and verification task requires a transfer service."],
      },
      note: "AWS DataSync defines the source, destination, and schedule in a transfer task. It can copy only changes and checks the integrity of transferred data.",
    },
    highlights: { "pt-BR": ["compartilhamento NFS local","conferir a integridade"], en: ["on-premises NFS share","verify the integrity"] },
  },
  27: {
    en: {
      prompt: "An application needs to store files as objects and keep preferences in a key-value database. Which two options meet these requirements without the team provisioning storage or database servers? Select two options.",
      options: {
        A: ["Amazon MSK Provisioned","Amazon MSK Provisioned offers Apache Kafka clusters for event streaming. The provisioned option requires selecting broker capacity."],
        B: ["Amazon ECS with self-managed EC2 capacity","ECS orchestrates containers. With self-managed EC2 capacity, the team supplies the instances used to run them."],
        C: ["Amazon DynamoDB","DynamoDB stores key-value and document data without the team managing database instances."],
        D: ["Provisioned Amazon RDS instance","A provisioned RDS instance hosts a relational engine. The customer selects its instance class."],
        E: ["Amazon S3","S3 stores files as objects in buckets and provides a managed storage interface."],
      },
      note: "Amazon S3 provides object storage without customer-managed servers. DynamoDB offers a managed key-value and document database with an on-demand capacity option.",
    },
    highlights: { "pt-BR": ["arquivos como objetos","banco de chave-valor"], en: ["files as objects","key-value database"] },
  },
  28: {
    en: {
      prompt: "A finance team needs to compare incurred costs over time, filter by service, and save a customized visual report in the tool itself. Which option directly supports this workflow?",
      options: {
        A: ["AWS consolidated billing","Consolidated billing groups charges for organization accounts under a payer account. Filtered visual analysis is performed in Cost Explorer."],
        B: ["AWS Cost and Usage Reports","These reports provide detailed data for export and downstream analysis. The scenario calls for the visual analysis tool directly in the console."],
        C: ["AWS Budgets","AWS Budgets compares spending with configured thresholds and can issue alerts. The scenario calls for customized visual exploration of historical costs."],
        D: ["AWS Cost Explorer","Cost Explorer provides charts and lets teams group, filter, and save reports on cost and usage."],
      },
      note: "Cost Explorer presents cost and usage data in charts and tables, with filters and customized reports. Use recorded data to identify trends and drill into the main spending components.",
    },
    highlights: { "pt-BR": ["gastos incorridos","relatório visual personalizado"], en: ["incurred costs","customized visual report"] },
  },
  29: {
    en: {
      prompt: "A team needs to archive moderately sized log files for years. Access is rare, standard restoration within several hours is acceptable, and the goal is to reduce storage costs. Among the listed options, which class best meets the scenario?",
      options: {
        A: ["AWS Storage Gateway","Storage Gateway integrates on-premises applications with AWS storage. It is a hybrid service that can use S3 as a backend."],
        B: ["S3 Glacier Flexible Retrieval","The class combines storage for rarely accessed archives with on-demand retrieval options including a standard tier measured in hours."],
        C: ["S3 Standard-IA","Standard-IA keeps infrequently accessed objects available for immediate reads. This scenario can wait for a restore."],
        D: ["S3 Express One Zone","Express One Zone is designed for fast reads and writes within a single Availability Zone."],
      },
      note: "S3 Glacier Flexible Retrieval is intended for long-lived archives with rare access. Standard retrieval typically takes 3 to 5 hours. The class also offers faster and bulk retrieval options.",
    },
    highlights: { "pt-BR": ["arquivar arquivos de log","restauração padrão"], en: ["archive moderately sized log files","standard restoration"] },
  },
  30: {
    en: {
      prompt: "A team wants to inspect HTTP request content before it reaches a web application. It needs managed rules to mitigate common patterns of SQL injection and cross-site scripting. Which service is appropriate?",
      options: {
        A: ["AWS WAF","AWS WAF inspects HTTP properties and supports managed rules against common application-layer attack patterns."],
        B: ["Network access control list (network ACL)","A network ACL filters inbound and outbound subnet traffic using network and transport criteria."],
        C: ["Security group","A security group allows traffic based on criteria like protocol, port, and source. HTTP content inspection requires application controls."],
        D: ["AWS Shield","Shield protects supported services against distributed denial-of-service attacks. Filtering patterns in HTTP requests uses AWS WAF rules."],
      },
      note: "AWS WAF applies rules to HTTP or HTTPS requests on supported resources. Managed rule groups can provide a mitigation layer that complements application controls.",
    },
    highlights: { "pt-BR": ["conteúdo das requisições HTTP","regras gerenciadas"], en: ["HTTP request content","managed rules"] },
  },
  31: {
    en: {
      prompt: "A team already uses security groups and network ACLs. It now wants to continuously detect suspicious activity in its accounts and filter HTTP requests to a public application. Which two services meet these distinct needs? Select two options.",
      options: {
        A: ["AWS Identity and Access Management (IAM)","IAM controls who can authenticate and what actions they can take on resources."],
        B: ["Amazon GuardDuty","GuardDuty monitors activity signals and generates findings about possible threats to accounts and workloads."],
        C: ["AWS Key Management Service (AWS KMS)","KMS manages keys used in cryptographic operations and in controlling access to encrypted data."],
        D: ["AWS IAM Identity Center","IAM Identity Center manages workforce access to accounts and applications."],
        E: ["AWS WAF","AWS WAF applies application-layer rules to web requests reaching a supported resource."],
      },
      note: "GuardDuty analyzes activity signals to detect potential threats. AWS WAF evaluates requests to a web application against the rules applied to the protected resource.",
    },
    highlights: { "pt-BR": ["detectar continuamente","filtrar requisições HTTP"], en: ["continuously detect","filter HTTP requests"] },
  },
  32: {
    en: {
      prompt: "A system is being split into smaller services. The order entry component must be able to enqueue work while the processor is temporarily unavailable. The processor will retrieve the work after recovering. Which option provides this communication pattern?",
      options: {
        A: ["Amazon S3","S3 provides object storage and can store files used by processing. A managed queue is what coordinates delivery of the work."],
        B: ["Amazon Simple Queue Service (Amazon SQS)","The producer sends messages to a queue and the consumer retrieves them when it is available, within the retention period."],
        C: ["Amazon Simple Email Service (Amazon SES)","SES provides facilities for sending and receiving email. This case calls for an application queue for asynchronous work."],
        D: ["Amazon Route 53","Route 53 answers DNS queries and maps names to resources. The work queue is independent of name resolution."],
      },
      note: "SQS decouples producers from consumers by putting messages in a queue. Retention is configurable and standard queues can deliver messages more than once, which consumers should account for.",
    },
    highlights: { "pt-BR": ["enfileirar os trabalhos","buscar os trabalhos"], en: ["enqueue work","retrieve the work"] },
  },
  33: {
    en: {
      prompt: "A company with AWS Enterprise Support wants its assigned point of contact for ongoing technical guidance and coordination with AWS specialists. Which role should it contact?",
      options: {
        A: ["AWS Countdown event support team","Countdown provides preparation and support for specific events such as launches or migrations."],
        B: ["Billing and account support team","The billing team handles charges and account administration. The TAM provides ongoing technical guidance."],
        C: ["AWS Systems Manager","Systems Manager provides tools for managing resources and automating operational tasks."],
        D: ["Technical Account Manager (TAM)","Enterprise Support includes a designated TAM who provides technical guidance and coordinates access to AWS specialists."],
      },
      note: "The Technical Account Manager is the Enterprise customer's designated technical contact. The TAM helps plan improvements and coordinates access to AWS expertise as needed.",
    },
    highlights: { "pt-BR": ["contato designado","orientação técnica contínua"], en: ["assigned point of contact","ongoing technical guidance"] },
  },
  34: {
    en: {
      prompt: "A team will rehost local virtual machines on EC2. It wants to use the dedicated server migration console to control replication, group applications into waves, and launch both test and cutover instances. Which option handles these steps?",
      options: {
        A: ["Track metrics and alarms in Amazon CloudWatch.","Metrics and alarms help monitor resources. Replication and migration launches are controlled in the MGN console."],
        B: ["Create database replication tasks in AWS DMS.","AWS DMS replicates data from supported databases. The migration here includes operating systems and applications from entire virtual machines."],
        C: ["Control waves and launches in AWS Transform MGN.","MGN provides controls for replication, tests, and cutover launches. Waves let the team track groups of applications within the same migration workflow."],
        D: ["Only check project progress in AWS Transform.","The broader AWS Transform workflow can execute steps through MGN. Viewing progress alone does not perform the requested launches."],
      },
      note: "AWS Transform MGN can replicate source servers and coordinate migrations in waves. Its dedicated console tracks each server's readiness and manages test and cutover launches.",
    },
    highlights: { "pt-BR": ["controlar a replicação","instâncias de teste e de cutover"], en: ["control replication","test and cutover instances"] },
  },
  35: {
    en: {
      prompt: "A network team operates a fleet of inspection appliances behind a Gateway Load Balancer. It wants workload VPCs to send traffic privately to an endpoint service in the inspection VPC. Which technology provides this connection?",
      options: {
        A: ["AWS Config","Config records resource configurations and evaluates compliance. The endpoint service is a connectivity feature of Amazon VPC."],
        B: ["AWS PrivateLink","A Gateway Load Balancer endpoint connects a consumer VPC to the fleet's endpoint service. Routes direct traffic to that endpoint."],
        C: ["AWS Transit Gateway","A Transit Gateway connects networks and can be part of the architecture. PrivateLink provides the endpoint that links the consumer VPC to the inspection service."],
        D: ["AWS Direct Connect","Direct Connect establishes a dedicated connection from an external network to AWS. This scenario calls for private connectivity to an endpoint service between VPCs."],
      },
      note: "AWS PrivateLink connects the workload VPC to the endpoint service through a Gateway Load Balancer endpoint. The Gateway Load Balancer distributes traffic among the inspection appliances.",
    },
    highlights: { "pt-BR": ["Gateway Load Balancer","serviço de endpoint"], en: ["Gateway Load Balancer","endpoint service"] },
  },
  36: {
    en: {
      prompt: "Instances in a private subnet need to call a supported AWS service by using a VPC endpoint. Which two statements describe the resulting access path?",
      options: {
        A: ["It enables private access to the supported service.","The endpoint provides a private path between VPC resources and the supported target."],
        B: ["It replaces the VPN or dedicated connection linking the data center and VPC.","An on-premises client can reach an interface endpoint over an existing supported hybrid connection. Connectivity between the networks is established separately."],
        C: ["It automatically converts every request into a TLS session.","The endpoint provides network connectivity. The destination service and protocol determine encryption in transit."],
        D: ["It removes the need for an internet gateway or NAT gateway on the endpoint path.","Traffic to the service can use the endpoint even when the instances are in a subnet without internet egress."],
        E: ["It publishes the application to the internet for clients without VPC access.","An endpoint provides private access from connected networks. Public exposure requires an appropriate ingress solution."],
      },
      note: "A VPC endpoint provides a private path to a supported target. The path does not require an internet gateway or NAT gateway. The service or protocol used still determines how traffic is encrypted.",
    },
    highlights: { "pt-BR": ["sub-rede privada","endpoint da VPC"], en: ["private subnet","VPC endpoint"] },
  },
  37: {
    en: {
      prompt: "A retailer wants a managed contact center that routes voice and chat inquiries to agents and gives supervisors a consolidated view of interactions. Which service meets these needs?",
      options: {
        A: ["Amazon Lex","Lex creates voice and text conversational interfaces and can be part of a contact flow. Amazon Connect Customer manages the contact center and its agents."],
        B: ["Amazon Connect Customer","The service brings contact channels together, routes inquiries to agents, and provides operational data for supervisors."],
        C: ["Amazon WorkSpaces","WorkSpaces provides virtual desktops. The desktop can run contact center applications, while the operation itself requires a contact center platform."],
        D: ["AWS Direct Connect","Direct Connect provides dedicated network connectivity from an external environment to AWS."],
      },
      note: "Amazon Connect Customer provides a cloud contact center. It brings contact flows, routing, agent tools, and interaction analytics together across supported channels.",
    },
    highlights: { "pt-BR": ["central de atendimento gerenciada","chamadas de voz"], en: ["managed contact center","voice and chat"] },
  },
  38: {
    en: {
      prompt: "An operations team wants a regional collection that updates its membership as supported EC2 and RDS resources gain or lose a common application tag. Which service creates that collection?",
      options: {
        A: ["AWS IAM user groups","An IAM group collects IAM users for permissions management. The requested collection has infrastructure resources as members."],
        B: ["AWS Resource Groups","A group query can combine supported types with a shared tag to select resources that match the criteria."],
        C: ["AWS Directory Service","The service provides directory options for identities and applications. The requested inventory depends on AWS resource tags."],
        D: ["AWS CloudTrail","CloudTrail records account activity events. Resource Groups organizes resources currently matching a query."],
      },
      note: "AWS Resource Groups can select supported resource types and tags in a query. The grouping uses the current resource properties so the team can work with the matching collection.",
    },
    highlights: { "pt-BR": ["coleção regional","tag de aplicação"], en: ["regional collection","common application tag"] },
  },
  39: {
    en: {
      prompt: "A product team wants to benefit from cloud agility while exploring different designs for a new feature. Which change best illustrates that benefit?",
      options: {
        A: ["Deploy a validated application in several Regions to bring it closer to international users.","Geographic expansion distributes the application to serve users in other locations. The benefit in focus is faster testing and iteration."],
        B: ["Provision test environments quickly and test more ideas before release.","Fast access to resources shortens environment setup delays and enables more rounds of experimentation."],
        C: ["Replace infrastructure purchases with variable usage costs.","This benefit changes how the company finances and pays for capacity over time."],
        D: ["Automatically adjust production capacity as demand changes.","Matching capacity to changing demand demonstrates elasticity. Agility helps a team test and deliver faster."],
      },
      note: "Cloud agility lets teams get resources when they need them and run more frequent experiments. Shorter feedback loops help them improve a product and release it sooner.",
    },
    highlights: { "pt-BR": ["agilidade da nuvem","nova funcionalidade"], en: ["cloud agility","exploring different designs"] },
  },
  40: {
    en: {
      prompt: "Several existing IAM users in one account need the same AWS API permissions for their job function. The administrator wants to attach a policy once and update membership when duties change. Which feature fits?",
      options: {
        A: ["AWS Resource Groups","Resource Groups organizes AWS resources by criteria such as types and tags. This scenario calls for organizing users who share permissions."],
        B: ["AWS IAM user groups","IAM users in a group receive the permissions granted by its attached policies. The team can adjust membership as duties change."],
        C: ["Resource tags","Tags identify resources and can serve as attributes in policies. An IAM group collects the users for a common policy."],
        D: ["AWS Directory Service","Directory Service integrates services and applications with managed or existing directories. This scenario concerns IAM users already created in the account."],
      },
      note: "An IAM user group lets an administrator assign common permissions to its IAM user members. For new workforce access, AWS recommends federation and temporary credentials.",
    },
    highlights: { "pt-BR": ["usuários IAM existentes","anexar uma política uma vez"], en: ["existing IAM users","attach a policy once"] },
  },
  41: {
    en: {
      prompt: "A project needs a single EC2 instance on shared-tenancy hardware for a temporary workload. Usage is unpredictable, and the team wants to pay for compute consumption without a term commitment. Which option fits?",
      options: {
        A: ["Dedicated Hosts only","A Dedicated Host allocates a physical server to the account. Even with On-Demand billing, it does not meet the shared-tenancy requirement."],
        B: ["On-Demand Instances combined with a Reserved Instance purchase","Buying a reservation adds a term commitment. The scenario requires paying for usage without that commitment."],
        C: ["On-Demand Instances only","An On-Demand Instance can run on shared-tenancy hardware without an advance capacity purchase or term discount commitment."],
        D: ["Dedicated Hosts and Reserved Instances","The host is dedicated, and buying a reservation adds a term commitment. The workload needs shared capacity paid for as it is used."],
      },
      note: "EC2 On-Demand Instances let the team pay for compute as it uses it. The workload can run without purchasing a reservation or allocating an entire physical host.",
    },
    highlights: { "pt-BR": ["locação compartilhada","sem assumir um compromisso"], en: ["shared-tenancy hardware","without a term commitment"] },
  },
  42: {
    en: {
      prompt: "An on-premises application must keep writing files to an SMB share. The team wants the share to use an S3 bucket as storage while the application continues to use its existing file protocol. Which service meets this requirement?",
      options: {
        A: ["Internet gateway","An internet gateway provides connectivity between a VPC and the internet. The application needs a file share backed by S3."],
        B: ["Gateway endpoint for Amazon S3","A gateway endpoint provides a network path from a VPC to S3. File Gateway provides the SMB file share."],
        C: ["AWS Direct Connect","Direct Connect links the on-premises network to AWS over a dedicated connection. It can carry application traffic, but it does not turn SMB files into objects."],
        D: ["AWS Storage Gateway with S3 File Gateway","S3 File Gateway accepts SMB operations and stores data as objects in the associated bucket. A local cache supports access to frequently used data."],
      },
      note: "S3 File Gateway provides a file share over SMB or NFS. A gateway deployed on site can cache frequently used data locally and represent files written to the share as objects in the associated S3 bucket.",
    },
    highlights: { "pt-BR": ["compartilhamento SMB","bucket do S3"], en: ["SMB share","S3 bucket"] },
  },
  43: {
    en: {
      prompt: "A company needs to install AWS-managed compute hardware in its own data center for low-latency access to local systems. Its team wants to operate supported services through familiar AWS interfaces. Which offering fits?",
      options: {
        A: ["AWS Outposts","AWS provides and manages the hardware installed on site. The team uses familiar interfaces to work with supported services and resources."],
        B: ["AWS Organizations","Organizations centralizes account management and governance. The scenario calls for physical infrastructure at the customer site."],
        C: ["AWS Lambda","Lambda runs functions on a managed platform. Deploying AWS hardware in the company's own data center is an Outposts use case."],
        D: ["AWS Wavelength","Wavelength extends AWS resources to edge locations, including telecommunications networks. Outposts meets the need to deploy infrastructure at the company's facilities."],
      },
      note: "AWS Outposts extends AWS infrastructure into a customer site. An Outpost connects to a parent AWS Region, and the services available locally depend on the configuration.",
    },
    highlights: { "pt-BR": ["seu próprio datacenter","serviços compatíveis"], en: ["its own data center","supported services"] },
  },
  44: {
    en: {
      prompt: "A developer wants to notify registered mobile devices when a new application update is available. The app already uses a mobile push provider such as APNs or Firebase Cloud Messaging. Which AWS service can deliver notifications through those providers?",
      options: {
        A: ["Amazon SQS","SQS keeps messages in queues for applications to consume. Mobile push delivery requires an integration such as the one provided by SNS."],
        B: ["Amazon SES","SES delivers transactional and other types of email. The scenario calls for the mobile application's push channel."],
        C: ["AWS Transform MGN","MGN coordinates server replication and migration to AWS."],
        D: ["Amazon SNS","SNS integrates with mobile push platforms and can send notifications to registered device endpoints."],
      },
      note: "Amazon SNS can send mobile push messages by integrating with supported providers. A platform endpoint links the AWS notification to the token associated with the app installation.",
    },
    highlights: { "pt-BR": ["dispositivos móveis cadastrados","provedor de push"], en: ["registered mobile devices","mobile push provider"] },
  },
  45: {
    en: {
      prompt: "A platform team wants to version infrastructure in declarative templates and deploy, update, or delete the related AWS resources together as stacks. Which service provides this model?",
      options: {
        A: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys applications and accepts versioned environment configuration. CloudFormation provides lifecycle management for a declarative stack of resources."],
        B: ["AWS CloudFormation","A template declares resources and their properties. CloudFormation creates and manages them together in a stack."],
        C: ["AWS Systems Manager","Systems Manager automates operational tasks and can call other services. CloudFormation manages the declarative stack."],
        D: ["Amazon Lightsail","Lightsail simplifies application deployment through compute bundles and application blueprints. A company-defined declarative resource stack uses CloudFormation."],
      },
      note: "CloudFormation treats a template as the desired resource definition and a stack as a deployed collection. The team can update the template and apply changes to the stack.",
    },
    highlights: { "pt-BR": ["modelos declarativos","como pilhas"], en: ["declarative templates","together as stacks"] },
  },
  46: {
    en: {
      prompt: "A cloud provider aggregates demand from many customers and spreads infrastructure investment across a much larger volume of usage. Which cloud benefit explains the resulting potential for lower unit costs?",
      options: {
        A: ["Stop guessing capacity.","On-demand provisioning reduces the need to predict capacity before use. The question describes the economic effect of aggregated demand."],
        B: ["Trade capital expense for variable expense.","Variable pricing changes how the customer pays. The lower cost per unit in the scenario comes from the provider's operating scale."],
        C: ["Delegate data center operations to the provider.","Delegation frees the team to focus on application and business activities. The question asks about the benefit created by a larger usage volume."],
        D: ["Benefit from economies of scale.","Aggregated demand supports operations at scale. This can lower unit costs and improve usage-based prices."],
      },
      note: "Economies of scale arise when aggregate demand lets the provider serve more usage with a lower unit cost. The benefit can translate into better pay-as-you-go rates.",
    },
    highlights: { "pt-BR": ["agrega a demanda","custo por unidade"], en: ["aggregates demand","lower unit costs"] },
  },
  47: {
    en: {
      prompt: "A media site is choosing what to deliver through an Amazon CloudFront distribution. Which two workloads fit its content delivery capabilities?",
      options: {
        A: ["Run interactive SQL queries on data files.","Athena runs interactive queries on data such as files in S3. CloudFront delivers content to viewers."],
        B: ["Convert tables and procedures from one database engine to another.","A schema conversion tool can adapt database objects. A CloudFront distribution handles content delivery."],
        C: ["Cache images and other static assets close to viewers.","CloudFront can serve cached objects from edge locations, improving delivery times for eligible content."],
        D: ["Create scheduled backups of storage volumes.","AWS Backup centralizes backup policies. The CloudFront cache serves delivery needs and follows its own expiration rules."],
        E: ["Deliver live and on-demand video from supported origins.","CloudFront delivers video segments that the media workflow produces and makes available at an origin. The distribution can serve both live streams and recordings."],
      },
      note: "CloudFront can cache suitable objects at its edge locations and deliver live or prerecorded video from appropriate origins. The media workflow provides the encoded or packaged streams.",
    },
    highlights: { "pt-BR": ["distribuição do Amazon CloudFront","distribuição de conteúdo"], en: ["CloudFront distribution","content delivery capabilities"] },
  },
  48: {
    en: {
      prompt: "A company is moving a commercial application to EC2 and bringing its existing licenses under the vendor's BYOL terms. Under the shared responsibility model, which listed task remains with the company?",
      options: {
        A: ["Patch both the physical host operating system and the guest operating system.","On EC2, the company is responsible for the guest operating system. AWS manages the host infrastructure components."],
        B: ["Maintain and secure the physical equipment that hosts the instances.","AWS secures and maintains the hardware underlying the service. The customer manages its application and the resources it configures."],
        C: ["Set the physical access controls for the AWS data center.","Physical facility security is part of AWS responsibilities."],
        D: ["Manage its own licenses and follow the vendor's terms.","Under BYOL, the company tracks licensed quantities, eligible resources, and the vendor's licensing rules."],
      },
      note: "When using BYOL, the customer must check software terms and manage its license usage. For EC2, AWS also remains responsible for the infrastructure beneath the guest instance.",
    },
    highlights: { "pt-BR": ["licenças existentes","termos de BYOL"], en: ["existing licenses","BYOL terms"] },
  },
  49: {
    en: {
      prompt: "A company wants to prepare teams for an AWS migration. The plan includes developing skills, aligning leadership, and supporting changes in roles and workplace culture. Which AWS Cloud Adoption Framework perspective guides these initiatives?",
      options: {
        A: ["Security","This perspective guides data and workload protection, including access controls and security risk management."],
        B: ["Operations","This perspective guides cloud service delivery and operations, including observability, incidents, and operational continuity."],
        C: ["People","This perspective connects business and technology needs and guides skills development, leadership, culture, and organizational change."],
        D: ["Governance","This perspective addresses coordination of cloud initiatives, realization of benefits, and control of transformation risks."],
      },
      note: "The People perspective helps prepare the workforce and embed the changes needed for cloud adoption.",
    },
    highlights: { "pt-BR": ["desenvolver competências","papéis e na cultura"], en: ["developing skills","roles and workplace culture"] },
  },
  50: {
    en: {
      prompt: "A small office wants to publish a WordPress site on a virtual server. The team wants a capacity bundle with a blueprint that comes with WordPress installed. Which service offers this option?",
      options: {
        A: ["Amazon GameLift Servers","GameLift Servers is designed to host and scale servers for session-based multiplayer games."],
        B: ["AWS Glue","Glue integrates data and runs transformations used in analytics pipelines."],
        C: ["Amazon Lightsail","Lightsail offers instance plans and a blueprint with WordPress preinstalled."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk provides a managed environment for code and configuration supplied by the team. Lightsail provides the ready-made WordPress blueprint in this scenario."],
      },
      note: "The Lightsail application blueprint simplifies initial provisioning. The team still configures and maintains its WordPress site.",
    },
    highlights: { "pt-BR": ["servidor virtual","WordPress instalado"], en: ["virtual server","WordPress installed"] },
  },
  51: {
    en: {
      prompt: "During peak writes on an Amazon RDS for MariaDB database, measurements confirm memory pressure on the primary instance. The team wants to keep the SQL database and its current write architecture. Which capacity change directly addresses the cause?",
      options: {
        A: ["Replace MariaDB with Amazon DynamoDB.","DynamoDB is a key-value and document database. Switching engines would require changes to the application's model and queries."],
        B: ["Add independent instances to distribute writes.","Independent instances would require changes to the database partitioning or write routing. The measured bottleneck is memory on the current primary."],
        C: ["Add read replicas to handle queries.","Replicas can handle read traffic. Writes that remain on the primary still rely on the primary instance's resources."],
        D: ["Change the primary DB instance class to one with more memory.","The instance class determines memory and compute capacity. Scaling vertically adds RAM to the instance that processes writes."],
      },
      note: "Because the memory constraint was confirmed on the primary, choosing a class with more RAM addresses that requirement while retaining the engine. The modification can affect availability during the change.",
    },
    highlights: { "pt-BR": ["picos de gravação","falta de memória"], en: ["peak writes","memory pressure"] },
  },
  52: {
    en: {
      prompt: "A team is configuring a custom network ACL for an EC2 application's subnet. Which two characteristics must it account for when defining allowed traffic? Select two.",
      options: {
        A: ["The ACL is associated directly with individual EC2 instances.","Network ACLs are associated with subnets. Security groups are associated with resource network interfaces, including those on instances."],
        B: ["The ACL has inbound rules and outbound rules.","Rules in each direction can allow or deny traffic based on the configured criteria."],
        C: ["ACL rules apply only to incoming packets.","A network ACL has separate lists for traffic entering and leaving the subnet."],
        D: ["The ACL tracks connection state and automatically allows return traffic.","Security groups track connection state. A network ACL evaluates traffic in each direction independently."],
        E: ["The ACL is stateless, and return traffic depends on rules in the opposite direction.","Because an ACL does not track connections, return traffic must satisfy the applicable rules in the reverse direction."],
      },
      note: "The network ACL works at the subnet boundary. Account for allowed traffic and its return path using the rules in each direction.",
    },
    highlights: { "pt-BR": ["ACL de rede personalizada","sub-rede"], en: ["custom network ACL","subnet"] },
  },
  53: {
    en: {
      prompt: "An application has recurring traffic peaks. The team wants EC2 Auto Scaling to use historical metrics to forecast load and prepare capacity ahead of upcoming peaks. Which strategy makes that forecast?",
      options: {
        A: ["Predictive scaling","This mode analyzes metric history to forecast demand and can add capacity in advance when configured to forecast and scale."],
        B: ["Target tracking scaling","Target tracking responds to the difference between an observed metric and its target. It helps adjust capacity to observed demand."],
        C: ["Scheduled scaling","The team sets times in advance. The service performs the actions on that schedule."],
        D: ["Simple scaling","A simple policy makes a predefined adjustment when its alarm triggers and observes a cooldown between activities."],
      },
      note: "Predictive scaling uses historical patterns to anticipate increases in load. Dynamic scaling can complement the forecast and react to observed changes.",
    },
    highlights: { "pt-BR": ["histórico de métricas","antes dos próximos picos"], en: ["historical metrics","ahead of upcoming peaks"] },
  },
  54: {
    en: {
      prompt: "A company wants to use review questions to evaluate the architectural decisions behind a workload. Which AWS resource brings together six pillars including reliability, performance efficiency, and sustainability?",
      options: {
        A: ["AWS Well-Architected Framework","The framework offers principles and questions for guiding decisions and improvements across six architecture pillars."],
        B: ["AWS Cloud Adoption Framework","AWS CAF organizes the capabilities needed for cloud transformation into six organizational perspectives."],
        C: ["AWS Serverless Application Model (AWS SAM)","AWS SAM provides capabilities for defining, testing, and deploying serverless applications."],
        D: ["AWS Security Hub CSPM","Security Hub CSPM assesses security posture and consolidates security findings. Well-Architected covers the broader architecture review."],
      },
      note: "A Well-Architected review covers operational excellence, security, reliability, performance efficiency, cost optimization, and sustainability.",
    },
    highlights: { "pt-BR": ["decisões arquiteturais","seis pilares"], en: ["architectural decisions","six pillars"] },
  },
  55: {
    en: {
      prompt: "A company wants to group its AWS accounts by department, apply policies to those groups, and pay member account charges on a consolidated bill. Which service combines these functions?",
      options: {
        A: ["AWS Trusted Advisor","Trusted Advisor provides resource and account checks and recommendations. Administrative grouping and consolidated billing belong to Organizations."],
        B: ["AWS Organizations","Organizations groups accounts into organizational units, applies supported policies, and provides consolidated billing through the management account."],
        C: ["AWS Budgets","AWS Budgets sets cost or usage budgets and sends alerts according to configured thresholds."],
        D: ["AWS Cost Explorer","Cost Explorer analyzes costs and usage by dimensions such as account and service and compares time periods."],
      },
      note: "Use Organizations for the account and policy structure. Consolidated billing aggregates member account charges in the management account.",
    },
    highlights: { "pt-BR": ["aplicar políticas","fatura consolidada"], en: ["apply policies","consolidated bill"] },
  },
  56: {
    en: {
      prompt: "A team uses Amazon WorkSpaces Personal with AD Connector and a supported RADIUS server. Which control can it enable to require a second proof of identity at sign-in?",
      options: {
        A: ["Disable firewall and antimalware protection on the desktop.","These controls protect the runtime environment. Requiring another factor is an authentication setting."],
        B: ["Enable multi-factor authentication for WorkSpaces users.","WorkSpaces Personal integrates MFA through AD Connector and RADIUS to verify an additional factor at sign-in."],
        C: ["Store sensitive files without encryption.","Volume encryption protects data at rest. Sign-in behavior is controlled by identity and directory settings."],
        D: ["Allow access from personal devices without requiring another verification step.","Device policies can restrict which clients connect. To verify a second factor at sign-in, enable MFA."],
      },
      note: "MFA strengthens user authentication. In this configuration, AD Connector uses RADIUS to validate the additional factor.",
    },
    highlights: { "pt-BR": ["AD Connector","segunda prova de identidade"], en: ["AD Connector","second proof of identity"] },
  },
  57: {
    en: {
      prompt: "A team with access to the service needs to upload a large dataset on portable drives to Amazon S3. The team wants to reserve a secure physical location and plug its own equipment into a high-throughput network at the scheduled time. Which service meets the scenario?",
      options: {
        A: ["AWS Data Exchange","Data Exchange provides a catalog for finding and subscribing to third-party datasets."],
        B: ["AWS DataSync","DataSync automates online transfers between environments and storage services using network-based tasks."],
        C: ["AWS Transfer Family","Transfer Family provides managed endpoints for file exchange protocols such as SFTP."],
        D: ["AWS Data Transfer Terminal","Data Transfer Terminal lets the team reserve a physical facility and use its own equipment to transfer data to AWS."],
      },
      note: "Data Transfer Terminal provides high-throughput connectivity at specific facilities by reservation. The team brings and operates its own equipment during the session.",
    },
    highlights: { "pt-BR": ["local físico seguro","próprio equipamento"], en: ["secure physical location","own equipment"] },
  },
  58: {
    en: {
      prompt: "A company needs ongoing help from an AWS team to operate its infrastructure, including monitoring, incident management, patching, and backups within an agreed scope. Which offering meets the need?",
      options: {
        A: ["AWS Partner Network Services Path","The path serves partners that offer consulting and services to customers. This scenario calls for an AWS operations team."],
        B: ["AWS Managed Services (AMS)","AMS provides ongoing operations management for AWS infrastructure within the agreed scope, including capabilities such as monitoring and operational response."],
        C: ["AWS Signer","Signer helps sign code so artifacts can be checked for authenticity and integrity."],
        D: ["AWS Partner Network Software Path","The path is designed for organizations developing software that runs on or integrates with AWS."],
      },
      note: "AMS augments the customer's team with operational capabilities for the environments covered. The service scope defines the activities AWS takes on. The CLF-C02 guide lists o Amazon Managed Services (AMS) outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["equipe da própria AWS","operar a infraestrutura"], en: ["an AWS team","operate its infrastructure"] },
  },
  59: {
    en: {
      prompt: "A team wants to centralize operational records in Amazon CloudWatch Logs. Which two actions can it perform directly using this feature? Select two.",
      options: {
        A: ["Configure metric alarm actions that reboot EC2 instances.","Instance actions are configured on CloudWatch metric alarms. A log can act as a source for an alarm metric."],
        B: ["Generate the original audit records of API calls in the account.","CloudTrail captures audit events. A trail can deliver those events to CloudWatch Logs."],
        C: ["Monitor EC2 application logs sent by a supported agent.","The CloudWatch agent can collect application log files and send them to CloudWatch Logs for querying and monitoring."],
        D: ["Set a retention period for each log group.","Each group can expire events after a configured duration or retain them without expiration."],
        E: ["Store any volume of logs without a charge.","Ingestion, storage, and other log usage can incur charges based on applicable rates and allowances."],
      },
      note: "CloudWatch Logs receives records from configured sources and applies retention by group. CloudTrail generates account API audit events, and CloudWatch Alarms performs actions associated with metrics.",
    },
    highlights: { "pt-BR": ["centralizar registros operacionais","diretamente"], en: ["centralize operational records","directly"] },
  },
  60: {
    en: {
      prompt: "An application behind a load balancer slows down during peaks, and its EC2 Auto Scaling group fails to launch additional capacity. In AWS Trusted Advisor, which categories most directly relate to application responsiveness and the possibility of hitting an account capacity quota? Select two.",
      options: {
        A: ["Fault tolerance","These checks address resilience and redundancy. The scenario highlights responsiveness recommendations and quota checks."],
        B: ["Cost optimization","This category identifies savings opportunities, including unused or underutilized resources."],
        C: ["Security","This category evaluates settings that can affect protection of the AWS environment."],
        D: ["Service limits","These checks compare usage with monitored account quotas, including EC2 capacity quotas."],
        E: ["Performance","This category provides recommendations for improving application speed and responsiveness."],
      },
      note: "The categories guide investigation. To confirm the launch failure's cause, also check the Auto Scaling group's activities and the associated message.",
    },
    highlights: { "pt-BR": ["responsividade da aplicação","cota de capacidade"], en: ["application responsiveness","capacity quota"] },
  },
  61: {
    en: {
      prompt: "A user needs to open the dashboards of multiple AWS services in a browser and manage resources through a graphical interface. Which option meets the requirement?",
      options: {
        A: ["AWS Command Line Interface (AWS CLI)","The AWS CLI accesses services through commands and can automate tasks in scripts."],
        B: ["AWS Software Development Kits (SDKs)","SDKs provide libraries for calling AWS APIs from applications."],
        C: ["AWS Cloud Development Kit (AWS CDK)","AWS CDK lets teams define infrastructure with programming languages and synthesize provisioning templates."],
        D: ["AWS Management Console","The console is the web interface for opening service dashboards and managing resources with the appropriate permissions."],
      },
      note: "The AWS Management Console provides access to service dashboards. What users can view and modify depends on their session permissions.",
    },
    highlights: { "pt-BR": ["pelo navegador","interface gráfica"], en: ["in a browser","graphical interface"] },
  },
  62: {
    en: {
      prompt: "A platform team maintains approved provisioning templates. It wants to publish versions of those templates in portfolios so each team can find and launch approved products it is allowed to use. Which service meets this need?",
      options: {
        A: ["AWS Service Catalog","Service Catalog offers portfolios of approved products and lets you grant access to identities authorized to provision them."],
        B: ["AWS CloudFormation","CloudFormation provisions stacks from templates. Service Catalog provides the catalog layer and makes approved products available to users."],
        C: ["AWS CloudTrail","CloudTrail records account activity events that can be used to audit provisioning actions."],
        D: ["AWS Lambda","Lambda executes functions on demand. Service Catalog provides the requested portfolio management and provisioning workflow."],
      },
      note: "Service Catalog lets the platform team distribute versioned products and control who can access them. Account controls and permissions can also govern other ways of creating resources.",
    },
    highlights: { "pt-BR": ["modelos aprovados","portfólios"], en: ["approved provisioning templates","portfolios"] },
  },
  63: {
    en: {
      prompt: "A company wants to connect a single VPC to its office network using AWS Site-to-Site VPN with IPsec tunnels. The design terminates the VPN directly in the VPC without a regional hub. Which components fit that topology?",
      options: {
        A: ["A NAT gateway in the private subnet linked to the office network.","A NAT gateway translates addresses for outbound traffic. Site-to-Site VPN components terminate the IPsec tunnel."],
        B: ["An on-premises NAT device connected to the VPC internet gateway.","An internet gateway enables traffic between a VPC and the internet. The tunnel requires a VPN endpoint on each side."],
        C: ["A VPC peering connection between the office network and the VPC.","VPC Peering connects pairs of VPCs. The hybrid connection in this scenario uses Site-to-Site VPN."],
        D: ["A virtual private gateway on the VPC and a customer gateway device on the office network.","The virtual private gateway terminates the connection on the AWS side. The office device corresponds to the customer gateway resource describing the customer side."],
      },
      note: "In this topology, the virtual private gateway attaches to the VPC. Both ends of the Site-to-Site VPN connection are configured for IPsec tunnels.",
    },
    highlights: { "pt-BR": ["túneis IPsec","diretamente na VPC"], en: ["IPsec tunnels","directly in the VPC"] },
  },
  64: {
    en: {
      prompt: "A team member needs to open an interactive Linux terminal on a company EC2 instance to make an authorized change. Which two AWS options provide session access when their prerequisites are met? Select two.",
      options: {
        A: ["AWS Direct Connect","Direct Connect can provide a network path to AWS. Network connectivity by itself does not authenticate the user or open a Linux session."],
        B: ["VPC Peering","Peering enables private traffic between VPCs based on routes. The terminal requires an instance access method."],
        C: ["User data","User data supplies scripts or configuration to an instance. An interactive session uses a separate access mechanism."],
        D: ["EC2 Instance Connect","EC2 Instance Connect provides SSH access to supported Linux instances with an authorized identity and a configured network path."],
        E: ["AWS Systems Manager Session Manager","Session Manager can open a terminal on a managed Linux node when the agent, permissions, and connectivity are configured."],
      },
      note: "EC2 Instance Connect provides an authorized SSH path. Session Manager provides sessions for managed nodes. Choose based on prerequisites and team access policy.",
    },
    highlights: { "pt-BR": ["terminal Linux interativo","pré-requisitos"], en: ["interactive Linux terminal","prerequisites"] },
  },
  65: {
    en: {
      prompt: "An application uses metrics to add instances as demand rises and release capacity as traffic falls. Which cloud computing practice does this implement?",
      options: {
        A: ["Design for failure.","Designing for failure helps maintain or restore service after interruptions. This scenario describes capacity adjustment to match load."],
        B: ["Guide architectural decisions with production data.","Production data can inform design decisions. Here metrics trigger automatic changes to running capacity."],
        C: ["Implement elasticity.","Elasticity follows demand in both directions, adding and removing capacity as needed."],
        D: ["Maintain fixed capacity sized for the largest expected peak.","Fixed capacity remains provisioned even when demand is low. The scaling described adjusts resources over time."],
      },
      note: "Dynamic scaling applies elasticity by following changes in load. Set adjustments using metrics and limits appropriate to the application.",
    },
    highlights: { "pt-BR": ["adicionar instâncias","liberar capacidade"], en: ["add instances","release capacity"] },
  },
};
