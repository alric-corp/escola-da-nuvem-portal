// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "An online store runs the same web application on several Amazon EC2 instances. What is the primary role of Elastic Load Balancing during traffic spikes?",
      options: {
        A: ["Automatically increase and reduce the number of EC2 instances running the application.","EC2 Auto Scaling policies adjust the instance count. The load balancer forwards traffic to available instances in the target group."],
        B: ["Cache website content close to visitors.","Amazon CloudFront can cache content at points of presence near users. The load balancer forwards requests to registered targets."],
        C: ["Distribute traffic across available healthy registered targets.","That is the role of Elastic Load Balancing when healthy targets are available. The load balancer type and configuration influence how requests are distributed."],
        D: ["Replace every instance firewall rule with a single security group.","Security groups control allowed traffic for associated resources. Load balancing still serves to select targets for incoming traffic."],
      },
      note: "The load balancer receives traffic and selects among registered targets according to its configuration. During normal operation, health checks keep traffic on available healthy targets.",
    },
    highlights: { "pt-BR": ["principal função do Elastic Load Balancing","picos de acesso"], en: ["primary role of Elastic Load Balancing","traffic spikes"] },
  },
  2: {
    en: {
      prompt: "A team is adding rules to a VPC security group. Which two rules use valid fields for the indicated traffic direction? Select two.",
      options: {
        A: ["Inbound HTTP with an eligible security group ID as the source.","An inbound rule can reference a source security group in a supported network topology."],
        B: ["Outbound MySQL with an IP address as the rule source.","In a security group, that address would be entered as the allowed destination of an outbound rule."],
        C: ["Outbound HTTPS with a DNS hostname as the destination.","The destination field accepts formats such as IP addresses, CIDRs, or supported references to groups and prefix lists. It does not accept a hostname."],
        D: ["Inbound TCP with an EC2 instance ID as the source.","An EC2 instance identifier is not a valid source selector. A matching IP address or eligible security group could specify the source."],
        E: ["Inbound RDP with the administrative network CIDR block as the source.","An address range in CIDR notation is valid as a source. The administrative network limits which addresses can initiate the connection."],
      },
      note: "An inbound rule specifies a source and an outbound rule specifies a destination. Rules allow traffic and can use IP addresses or CIDR blocks, security group references, and prefix lists in supported configurations. A security group is stateful and permits response traffic for an authorized connection.",
    },
    highlights: { "pt-BR": ["grupo de segurança de uma VPC","direção de tráfego indicada"], en: ["VPC security group","indicated traffic direction"] },
  },
  3: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which two tasks remain the responsibility of a customer using cloud services? Select two.",
      options: {
        A: ["Manage users and access permissions in their AWS account.","The customer configures identities and decides who may access resources in the account."],
        B: ["Operate the physical compliance controls of AWS data centers.","AWS operates physical controls for its infrastructure. The customer evaluates its own requirements and configures its environment controls."],
        C: ["Manage and classify data stored in their AWS resources.","The customer determines data sensitivity and decides how to control access, protection, and retention."],
        D: ["Dispose of physical disk drives used in AWS servers.","AWS controls the maintenance and disposal of equipment in its physical infrastructure."],
        E: ["Upgrade server chipsets in AWS data centers.","AWS manages the hardware used to deliver cloud services."],
      },
      note: "Customers manage their data and identities in AWS. AWS protects the infrastructure that hosts its services. Compliance controls for the customer environment also depend on the services selected and how they are used.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada da AWS","responsabilidade do cliente"], en: ["AWS Shared Responsibility Model","responsibility of a customer"] },
  },
  4: {
    en: {
      prompt: "An application needs to steer traffic away from failed destinations. The team needs health checks for load balancing among servers and DNS failover across endpoints. Which two services cover these requirements? Select two.",
      options: {
        A: ["Amazon EC2 Auto Scaling.","EC2 Auto Scaling maintains desired capacity and can replace failed instances. The load balancer forwards requests to targets."],
        B: ["AWS Resource Access Manager.","AWS RAM makes supported resources available to other accounts or organizational units. It solves resource sharing, a different requirement from failover."],
        C: ["Elastic Load Balancing.","The load balancer checks registered target health and normally sends traffic to healthy targets when available."],
        D: ["Amazon Route 53.","With failover policies and health checks configured, Route 53 can return the alternate healthy endpoint in DNS responses."],
        E: ["VPC route tables.","Route tables choose the next network hop using configured routes. Health-based endpoint failover is handled at other layers."],
      },
      note: "The load balancer considers the health of targets registered in its target group. Route 53 uses configured health evaluation to decide how to answer DNS queries. A client may still use a cached DNS answer.",
    },
    highlights: { "pt-BR": ["verificações de integridade no balanceamento","failover por DNS"], en: ["health checks for load balancing","DNS failover"] },
  },
  5: {
    en: {
      prompt: "A production database uses an eligible provisioned Amazon RDS instance and needs continuous availability. The company expects the same usage for at least one year. Which option reduces the instance rate and keeps the database running?",
      options: {
        A: ["Delete the instance after each backup and restore it when a request arrives.","Deleting and restoring the instance interrupts database availability and requires recovery time."],
        B: ["Purchase an RDS Reserved DB Instance that matches the eligible usage.","The discount applies to eligible usage covered by the reservation during its term. The database can remain running."],
        C: ["Stop the instance when idle to eliminate all RDS charges.","Stopping the instance interrupts access and storage charges can continue. Temporary stopping is for databases that can be unavailable."],
        D: ["Keep the instance On-Demand and rely on periods without queries as free hours.","Compute charges for a running On-Demand instance are based on instance usage time. Hours without queries still count toward that time."],
      },
      note: "The term commitment of an RDS Reserved DB Instance can reduce the cost of eligible usage compared with On-Demand pricing. Storage and other components are billed separately under their own rules.",
    },
    highlights: { "pt-BR": ["instância provisionada elegível","disponível continuamente","pelo menos um ano"], en: ["eligible provisioned Amazon RDS instance","continuous availability","at least one year"] },
  },
  6: {
    en: {
      prompt: "An application needs to coordinate several AWS service calls in a serverless workflow with branching, failed-step retries, and execution state tracking. Which service provides those capabilities as a managed state machine?",
      options: {
        A: ["AWS Batch.","AWS Batch schedules and runs batch computing jobs. The scenario requires a state machine to orchestrate general service calls."],
        B: ["A standalone AWS Lambda function.","A Lambda function executes code. A standalone function would require application logic to coordinate the steps in this scenario."],
        C: ["AWS Step Functions.","The service provides managed orchestration with state machines, branching, retry policies, and AWS service integrations."],
        D: ["Amazon Simple Queue Service (Amazon SQS).","SQS queues messages for asynchronous processing. The steps in a state machine require an orchestration component."],
      },
      note: "Step Functions defines and runs the sequence of states. Each state can call a service, make a decision, or configure how the workflow retries a step.",
    },
    highlights: { "pt-BR": ["fluxo sem servidores","ramificações","máquina de estados gerenciada"], en: ["serverless workflow","branching","managed state machine"] },
  },
  7: {
    en: {
      prompt: "A company needs to create a copy of an application infrastructure in the London Region from an existing deployment in Northern Virginia. It wants to deploy networking, compute, and other resources in parallel before switching traffic. Which option provides a reusable definition of those resources?",
      options: {
        A: ["Define the resources in an AWS CloudFormation template and deploy a stack in the new Region.","A reusable template lets the team provision declared resources consistently and validate the new environment before moving traffic."],
        B: ["Create EBS volume snapshots and copy them to the destination Region.","Snapshots preserve volume contents. Resources such as networking, permissions, and load balancers would require separate provisioning."],
        C: ["Copy a standard AMI and use it to recreate the EC2 instances.","The image provides what is needed to launch EC2 instances with the captured configuration. The rest of the infrastructure still needs to be created."],
        D: ["Enable an RDS Multi-AZ deployment to create the entire infrastructure in London.","A Multi-AZ deployment distributes database components across zones in one Region. It addresses database availability requirements within that Region."],
      },
      note: "A CloudFormation template describes resources and can deploy a stack to another Region. The migration plan also needs to account for data replication, regional references, and traffic cutover.",
    },
    highlights: { "pt-BR": ["Londres","em paralelo antes do corte de tráfego","definição reutilizável"], en: ["London Region","in parallel before switching traffic","reusable definition"] },
  },
  8: {
    en: {
      prompt: "A company wants to compare software offers from vendors, subscribe to one, and follow its deployment or activation process on AWS. Which service provides this commercial catalog?",
      options: {
        A: ["AWS Support Center.","Support Center lets customers open and track support cases. Software offers are purchased through AWS Marketplace."],
        B: ["Amazon EC2 Reserved Instance Marketplace.","This marketplace trades EC2 Standard Reserved Instances that meet resale eligibility requirements."],
        C: ["AWS Partner Network.","The network brings together partners that build, market, or deploy AWS solutions. Customers can use AWS Marketplace to purchase a listed offer."],
        D: ["AWS Marketplace.","The catalog allows buyers to find offers, review their terms, and buy products using the supported fulfillment process."],
      },
      note: "AWS Marketplace lists software, data, and service offerings. The process for starting to use a product depends on the selected offer’s fulfillment model.",
    },
    highlights: { "pt-BR": ["ofertas de software de fornecedores","catálogo comercial"], en: ["software offers from vendors","commercial catalog"] },
  },
  9: {
    en: {
      prompt: "A team wants to use its historical On-Demand usage to evaluate Reserved Instance purchases. Which tool lets it adjust the lookback period and reservation term and view estimated savings?",
      options: {
        A: ["AWS Cost and Usage Report (CUR).","The report provides detailed cost and usage line items for analysis. Cost Explorer calculates the reservation purchase simulations."],
        B: ["AWS Billing Dashboard.","The dashboard summarizes charges and costs. The dedicated Cost Explorer view analyzes reservation combinations."],
        C: ["AWS Cost Explorer.","Cost Explorer analyzes eligible historical usage and estimates savings for reservation combinations based on the selected lookback period and purchase parameters."],
        D: ["AWS Budgets.","Budgets sets thresholds and alerts on spending, usage, reservation coverage, or reservation utilization. The purchase recommendations view estimates which reservations to buy."],
      },
      note: "The Cost Explorer reservation recommendations view simulates purchases based on eligible historical usage. Cost Optimization Hub also consolidates cost-saving recommendations. The scenario calls for the reservation analysis view with lookback and term settings.",
    },
    highlights: { "pt-BR": ["histórico de consumo sob demanda","prazo da reserva","economia estimada"], en: ["historical On-Demand usage","reservation term","estimated savings"] },
  },
  10: {
    en: {
      prompt: "A team needs a managed registry to push its Docker images to. It also needs an orchestrator that runs the application continuously and maintains the desired container replica count. Which two services meet those requirements? Select two.",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS).","An ECS service runs and maintains the desired task count for the application and replaces tasks that stop running."],
        B: ["AWS CodeBuild.","CodeBuild can build and publish images to a registry. Image storage and continuous replica management require dedicated services."],
        C: ["Amazon Elastic Container Registry (Amazon ECR).","ECR provides managed repositories to store, version, and distribute compatible images."],
        D: ["AWS Lambda.","Lambda can run functions packaged as compatible images. A Lambda function runs on invocation, while this workload calls for continuously running tasks."],
        E: ["AWS Batch.","Batch can use container images to orchestrate batch jobs. The goal here is to keep application service replicas running."],
      },
      note: "Amazon ECR stores the images and makes their versions available. An Amazon ECS service maintains the desired number of tasks that run those images.",
    },
    highlights: { "pt-BR": ["repositório gerenciado","mantenha o número desejado de réplicas"], en: ["managed registry","maintains the desired container replica count"] },
  },
  11: {
    en: {
      prompt: "A company is planning a data center server refresh. It wants to replace the initial hardware purchase with operating expenses that vary with consumption. Which action directly supports that goal?",
      options: {
        A: ["Use AWS Cost Explorer to forecast what the company already spends on AWS.","Cost Explorer helps analyze and forecast costs. Changing the spending model depends on how the company acquires capacity."],
        B: ["Improve the capacity forecast for purchasing physical servers.","A more accurate forecast can improve the planned purchase. The purchase still requires an upfront investment in hardware."],
        C: ["Deploy with AWS Elastic Beanstalk and assume the provisioned resources are free.","Elastic Beanstalk manages deployment. Instances, storage, and other resources used by the environment remain billable."],
        D: ["Move the workloads to pay-as-you-go AWS services.","Consuming resources on demand reduces the need for upfront server purchases and ties part of the expense to actual usage."],
      },
      note: "On-Demand cloud services let a company replace part of its capital spending on hardware with variable spending based on usage. It can then track that usage to understand the charges.",
    },
    highlights: { "pt-BR": ["compra inicial dos equipamentos","despesas operacionais que variem com o consumo"], en: ["initial hardware purchase","operating expenses that vary with consumption"] },
  },
  12: {
    en: {
      prompt: "A manufacturer is using the AWS Cloud Adoption Framework (AWS CAF) to bring its teams closer to customer needs. Leadership wants to start an organizational transformation that improves collaboration and aligns teams around delivering value. Which two actions support this goal? Select two.",
      options: {
        A: ["Adopt agile practices to incorporate feedback and continuously improve delivery.","Short work and feedback cycles help teams collaborate and respond to customer needs."],
        B: ["Migrate legacy infrastructure and modernize its components.","Modernizing infrastructure addresses technological transformation. The collaboration goal calls for changes to work practices and organization."],
        C: ["Deploy a data platform to generate business insights.","Using data to inform business decisions fits process transformation. The scenario calls for changes in how teams are organized."],
        D: ["Launch new products with new revenue models.","Creating new offerings and revenue sources is part of product transformation. The situation calls for changing how the teams work."],
        E: ["Organize cross-functional teams around products and value streams.","Organizing a team around a product or value stream helps align its roles around what they deliver to customers."],
      },
      note: "Organizational transformation changes how people collaborate and deliver value. Product-oriented teams and agile practices help shorten delivery and learning cycles.",
    },
    highlights: { "pt-BR": ["transformação organizacional","colaboração","entrega de valor"], en: ["organizational transformation","collaboration","delivering value"] },
  },
  13: {
    en: {
      prompt: "An Application Load Balancer continues serving requests at its DNS address through several registered EC2 instances. One instance has stopped receiving requests. What should the team check first to learn whether the load balancer considers it unavailable?",
      options: {
        A: ["The Amazon CloudWatch metrics dashboard.","Metrics help detect trends and failures. The target group health view shows the individual target state and the reason reported by the ALB."],
        B: ["The AWS CloudTrail API call history.","CloudTrail identifies account actions such as load balancer configuration changes. Health check results appear in the target group."],
        C: ["The health status and reason code in the ALB target group.","This view shows whether the target passed its health check and guides troubleshooting when the ALB records a reason for its state."],
        D: ["The instance configuration history in AWS Config.","AWS Config helps trace configuration changes. The load balancer target view provides the current health check result."],
      },
      note: "The target group shows each target’s health and reason codes that help identify connection or health check response issues. If all registered targets are unhealthy, the ALB may route traffic in fail-open mode.",
    },
    highlights: { "pt-BR": ["deixou de receber requisições","balanceador a considerou indisponível"], en: ["stopped receiving requests","load balancer considers it unavailable"] },
  },
  14: {
    en: {
      prompt: "A company keeps each department’s resources in a separate AWS account. It wants to preserve that separation and aggregate eligible usage to reach volume pricing tiers. Which setup meets the requirement?",
      options: {
        A: ["Migrate all resources to one AWS account.","A single-account migration removes the required separation. Consolidated billing can count eligible usage without moving the resources."],
        B: ["Set an AWS Budgets budget in each account.","Budgets help departments track costs and thresholds. They do not change how usage is grouped for volume pricing tiers."],
        C: ["Link the accounts with AWS Organizations and use consolidated billing.","AWS applies aggregate eligible usage in the organization to pricing tiers for services that offer volume discounts."],
        D: ["Create an IAM user group to include the accounts and unify their bills.","IAM groups collect users to manage their permissions in an account. AWS Organizations establishes the account relationship used for billing."],
      },
      note: "Consolidated billing can combine eligible usage across participating accounts to calculate pricing tiers. Member accounts retain their own resources.",
    },
    highlights: { "pt-BR": ["conta AWS separada","agregar o consumo elegível","preço por volume"], en: ["separate AWS account","aggregate eligible usage","volume pricing tiers"] },
  },
  15: {
    en: {
      prompt: "A company wants automatic protection against common network- and transport-layer DDoS attacks on its supported AWS resources. Which service provides this protection?",
      options: {
        A: ["AWS WAF.","AWS WAF applies rules to HTTP and HTTPS requests on supported resources. The scenario describes Shield’s automatic network and transport layer protection."],
        B: ["AWS Shield.","Shield Standard provides automatic detection and mitigation for common network- and transport-layer DDoS attacks on supported resources."],
        C: ["AWS Network Firewall.","Network Firewall inspects and filters VPC traffic through network policies. Shield provides the automatic DDoS mitigation described in the scenario."],
        D: ["Amazon Inspector.","Inspector scans supported workloads for vulnerabilities and exposure. Shield provides infrastructure DDoS protection."],
      },
      note: "AWS Shield Standard provides automatic protection against common DDoS attacks at the network and transport layers. Shield Advanced adds protection features for eligible resources configured in the service.",
    },
    highlights: { "pt-BR": ["proteção automática","DDoS de rede e transporte"], en: ["automatic protection","DDoS attacks"] },
  },
  16: {
    en: {
      prompt: "A team wants to monitor the CPU utilization of an EC2 instance. When it breaches the configured threshold, the alarm must send a notification and, with OpsCenter available and configured, create an OpsItem to track resolution. Which service lets the team configure this metric alarm?",
      options: {
        A: ["Amazon Simple Notification Service (Amazon SNS).","SNS can deliver the notification to subscribers. The CloudWatch alarm evaluates the CPU metric against the threshold."],
        B: ["AWS Config.","AWS Config records resource configurations and evaluates compliance rules. The scenario calls for continuous evaluation of a performance metric."],
        C: ["Amazon EC2 Auto Scaling.","EC2 Auto Scaling adjusts capacity according to policies and can use CloudWatch alarms to guide scaling. The alarm for notification and OpsItem creation is defined in CloudWatch."],
        D: ["Amazon CloudWatch.","A metric alarm can monitor CPU utilization and execute configured actions to notify through SNS and create an OpsItem in AWS Systems Manager."],
      },
      note: "CloudWatch evaluates the CPU metric against the configured threshold. When it enters ALARM, a metric alarm can publish to an SNS topic and run the configured action to create an OpsItem.",
    },
    highlights: { "pt-BR": ["utilização de CPU","criar um OpsItem","alarme de métrica"], en: ["CPU utilization","create an OpsItem","metric alarm"] },
  },
  17: {
    en: {
      prompt: "A team has the source code for a PHP web application and wants to publish the source bundle to a managed PHP platform. Which service provisions the environment and deploys that bundle?",
      options: {
        A: ["Amazon EBS","Amazon EBS supplies block storage volumes for EC2. Those volumes can store application files and require an environment to run the code."],
        B: ["Amazon ECS","Amazon ECS manages tasks and services defined from container images. The PHP code bundle would need to be prepared to run in a container."],
        C: ["Amazon EKS","Amazon EKS provides managed Kubernetes. The team would need to package the application to run as a Kubernetes workload."],
        D: ["AWS Elastic Beanstalk","Elastic Beanstalk runs the uploaded bundle on a supported PHP platform and configures the environment resources."],
      },
      note: "Elastic Beanstalk offers a PHP platform that accepts the application source bundle. It creates and manages the runtime environment and can provision compute, load balancing, and scaling resources according to its configuration.",
    },
    highlights: { "pt-BR": ["pacote de código-fonte","plataforma PHP gerenciada"], en: ["source bundle","managed PHP platform"] },
  },
  18: {
    en: {
      prompt: "A company wants to run a voice and chat contact center for customers and embed audio and video meetings in its own employee app. Which services meet these two goals? Choose TWO.",
      options: {
        A: ["AWS Transfer Family","AWS Transfer Family provides managed file transfers between systems using protocols such as SFTP and AS2."],
        B: ["AWS Marketplace","AWS Marketplace is a catalog of partner products and services that can be purchased through AWS."],
        C: ["Amazon WorkSpaces","Amazon WorkSpaces delivers virtual desktops to users. The contact center and the app’s meeting features have separate requirements."],
        D: ["Amazon Connect Customer","The service provides a cloud contact center with channels such as voice and chat for customer interactions."],
        E: ["Amazon Chime SDK","The SDK components let the company embed audio and video sessions in an application it develops."],
      },
      note: "Amazon Connect Customer provides the contact center, including voice and chat channels. Amazon Chime SDK provides communication components for implementing audio and video meetings in the internal app.",
    },
    highlights: { "pt-BR": ["central de atendimento por voz e chat","reuniões por áudio e vídeo"], en: ["voice and chat contact center","embed audio and video meetings"] },
  },
  19: {
    en: {
      prompt: "A financial application needs a managed relational database to update transactions with SQL. Its processes on multiple EC2 instances also need to read and write files on a shared NFS file system. Which services meet the requirements? Choose TWO.",
      options: {
        A: ["AWS DataSync","DataSync copies data between storage systems. The database and file system require services that store and serve data to the application."],
        B: ["Amazon S3","Amazon S3 stores objects in buckets. Object access has a different interface from SQL transactions and an NFS file system mounted on multiple servers."],
        C: ["Amazon RDS","RDS manages relational database engines, such as PostgreSQL and MySQL, to store and update transactions with SQL."],
        D: ["Amazon EFS","EFS provides shared file storage with NFS support. Multiple EC2 instances can access the same files."],
        E: ["Amazon S3 Glacier Instant Retrieval","This S3 class is designed for rarely accessed archive objects. Fast retrieval for archived objects serves a different access pattern."],
      },
      note: "Amazon RDS offers managed relational engines for SQL transactions. Amazon EFS provides a shared NFS file system that multiple EC2 instances can mount.",
    },
    highlights: { "pt-BR": ["banco relacional gerenciado","sistema de arquivos compartilhado via NFS"], en: ["managed relational database","shared NFS file system"] },
  },
  20: {
    en: {
      prompt: "A team needs to specify which actions an identity can perform on AWS resources. Which IAM object records the permissions AWS evaluates for each request?",
      options: {
        A: ["IAM user","An IAM user represents an identity with its own credentials. Applicable policies define its permissions."],
        B: ["IAM policy","The policy records the actions and resources subject to authorization and the effect of each statement. AWS uses this information when evaluating a request."],
        C: ["IAM user group","A group brings IAM users together so that policies can be applied to them jointly."],
        D: ["IAM role","A role is an identity authorized entities can assume to obtain temporary credentials. Policies define its permissions."],
      },
      note: "A policy contains statements that specify effects, actions, and resources and can include conditions. AWS evaluates applicable policies when authorizing each request.",
    },
    highlights: { "pt-BR": ["quais ações uma identidade pode executar","registra as permissões"], en: ["which actions an identity can perform","records the permissions"] },
  },
  21: {
    en: {
      prompt: "A team created a VPC in an AWS Region and needs to distribute instances across two locations with isolated failures. Each subnet must reside completely within which unit of AWS infrastructure?",
      options: {
        A: ["Availability Zone","A subnet belongs to a single Availability Zone. To use two zones, create or select one subnet in each."],
        B: ["Edge location","Edge locations bring services such as the CDN closer to viewers. The placement of a standard subnet is defined within its VPC."],
        C: ["AWS Region","A Region bounds the VPC and contains multiple zones. The question asks for the individual placement boundary of each subnet."],
        D: ["Physical server","A subnet is a virtual network segment that can host multiple resources. Its scope follows its deployment location, independently of any single physical host."],
      },
      note: "A VPC can contain subnets in different Availability Zones within the same Region. Each subnet belongs to one zone. Instances in different zones require subnets in their respective zones.",
    },
    highlights: { "pt-BR": ["dois locais independentes em caso de falha","Cada sub-rede"], en: ["two locations with isolated failures","Each subnet"] },
  },
  22: {
    en: {
      prompt: "A company uses the AWS Cloud Adoption Framework (AWS CAF) to assign accountability and quality standards for data and to build a metadata catalog. Which Governance perspective capabilities match these goals? Choose TWO.",
      options: {
        A: ["Data governance","Data governance establishes responsibilities, standards, and policies to manage and control data."],
        B: ["Data architecture","Data architecture belongs to the Platform perspective. It guides the design and evolution of systems that store and process data."],
        C: ["Data protection","Data protection belongs to the Security perspective. It covers controls to safeguard data, including in transit and at rest."],
        D: ["Data curation","Data curation collects, organizes, and enriches metadata to maintain a catalog of data products."],
        E: ["Data science","Data science belongs to the Business perspective. It uses analysis and modeling to derive value from data."],
      },
      note: "Data governance defines roles, standards, and controls for data quality and use. Data curation gathers and organizes metadata so consumers can find and understand available data.",
    },
    highlights: { "pt-BR": ["responsáveis e padrões de qualidade","catálogo com metadados"], en: ["accountability and quality standards","metadata catalog"] },
  },
  23: {
    en: {
      prompt: "A team measures latency and throughput, tests compute configurations, and revisits its choices as demand and available technology change. Which AWS Well-Architected pillar guides this work?",
      options: {
        A: ["Reliability","Reliability covers a workload performing its functions consistently and recovering from failures."],
        B: ["Performance efficiency","This pillar guides the choice of resources and configurations that meet latency, throughput, and other performance targets."],
        C: ["Cost optimization","Cost optimization covers delivering the required outcome while accounting for workload spending."],
        D: ["Operational excellence","Operational excellence covers operating workloads with effective processes and improving them using what the team learns."],
      },
      note: "Performance efficiency covers selecting, configuring, and evaluating resources to meet performance requirements as demand and technology evolve.",
    },
    highlights: { "pt-BR": ["mede latência e vazão","testa configurações de computação"], en: ["latency and throughput","tests compute configurations"] },
  },
  24: {
    en: {
      prompt: "A company needs persistent Windows and Linux virtual desktops, each dedicated to an individual worker. The company wants to bring its own licenses for eligible Windows desktops. Which service meets these requirements?",
      options: {
        A: ["AWS Systems Manager","Systems Manager manages and automates operations on nodes and other resources. A virtual desktop platform needs to deliver the desktop environment to users."],
        B: ["Amazon WorkSpaces Personal","WorkSpaces Personal provisions persistent Windows or Linux desktops dedicated to users. AWS documents eligibility for bringing your own Windows desktop licenses."],
        C: ["AWS Organizations","AWS Organizations groups and governs AWS accounts, including through policies and consolidated billing."],
        D: ["AWS CloudShell","CloudShell runs AWS CLI commands and other tools in a browser-based shell. The environment is intended for command-line operations."],
      },
      note: "Amazon WorkSpaces Personal provides persistent desktops dedicated to individual users. It offers Windows and Linux environments and supports Windows BYOL when technical and licensing requirements are met.",
    },
    highlights: { "pt-BR": ["desktops virtuais persistentes","próprias licenças"], en: ["persistent Windows and Linux virtual desktops","bring its own licenses"] },
  },
  25: {
    en: {
      prompt: "A company will publish a website containing HTML, CSS, and images, with no server-side code. The files will be read frequently, and the team wants usage-based hosting without running web servers. Which option is most suitable?",
      options: {
        A: ["Amazon S3 with objects in S3 Standard","S3 can serve static files directly. The Standard class is intended for frequently read objects and avoids the Standard-IA data retrieval charge."],
        B: ["Amazon EC2 running a web server","An EC2 instance can host the files, but requires operating a web server and paying for the instance and its resources."],
        C: ["Amazon S3 with objects in S3 Standard-IA","Standard-IA is designed for infrequently accessed objects. A per-volume retrieval charge affects the cost of frequent reads."],
        D: ["Elastic Load Balancing by itself","A load balancer forwards requests to registered targets. The files need a service that stores and serves the content."],
      },
      note: "S3 Standard is suitable for frequently accessed objects. An S3 static website endpoint serves public content over HTTP. To offer HTTPS with a private S3 origin, a CloudFront distribution can use the bucket’s REST endpoint and origin access control.",
    },
    highlights: { "pt-BR": ["sem código no servidor","lidos com frequência"], en: ["no server-side code","read frequently"] },
  },
  26: {
    en: {
      prompt: "A company wants to share a memorable sign-in address with its IAM users. What does an account alias do in the sign-in URL?",
      options: {
        A: ["The display name AWS assigns to the account","Someone with permission in the account configures the alias to use in the IAM user sign-in address."],
        B: ["The numeric account ID","The account ID is a numeric identifier. The alias is a readable way to indicate the account in the URL."],
        C: ["A name that replaces the account ID in the IAM user sign-in URL","The IAM sign-in URL can include the alias in the component that identifies the account."],
        D: ["The name the root user uses to sign in","The alias identifies an account in the IAM user address. The root user signs in with the account email address."],
      },
      note: "The alias is a name the company configures to use in the IAM user sign-in address in place of the account number. The ID still identifies the account.",
    },
    highlights: { "pt-BR": ["usuários do IAM","alias de conta na URL de login"], en: ["IAM users","sign-in URL"] },
  },
  27: {
    en: {
      prompt: "A team will configure a trail through the AWS CloudTrail console to retain audit records. Which statement correctly describes CloudTrail?",
      options: {
        A: ["New accounts must enable a trail to see any management event history.","Management event history is automatically available per Region. A trail can keep records beyond the 90-day window."],
        B: ["CloudTrail charges for every first copy of management events delivered by a trail.","CloudTrail delivers the first copy of management events per Region without a CloudTrail charge. Destination resources such as S3 storage can incur costs."],
        C: ["A trail created in the console covers all Regions enabled in the account.","The console creates multi-Region trails. They deliver configured events from enabled Regions to the trail destination."],
        D: ["A trail directly captures application error logs from EC2 instances.","CloudTrail audit events record account activity. To collect application errors from inside an EC2 instance, configure a collector such as the CloudWatch Agent to publish the logs."],
      },
      note: "Trails created in the console cover all Regions enabled in the account and log the configured event types. Separately, event history shows up to 90 days of management events per Region.",
    },
    highlights: { "pt-BR": ["trilha pelo console","registros de auditoria"], en: ["trail through the AWS CloudTrail console","retain audit records"] },
  },
  28: {
    en: {
      prompt: "An organization is assessing cloud computing benefits for its development teams and IT budget. Which statements describe advantages of adopting this model? Choose TWO.",
      options: {
        A: ["Receive automatic discounts on retail hardware purchases.","The financial advantage here is paying for consumption of cloud resources. Retail hardware purchases are a separate expense."],
        B: ["Get lower prices because the provider operates at a smaller scale.","Cloud providers aggregate consumption from many customers. The economies come from the combined operating volume."],
        C: ["Trade variable usage expenses for upfront investment in servers.","The usage model lets teams provision resources on demand and pay as they use them, reducing the need for upfront purchases."],
        D: ["Increase agility by provisioning environments when needed.","The team can prepare resources faster to test ideas and release changes."],
        E: ["Trade part of the upfront investment for variable usage expenses.","The organization can pay according to its resource consumption and reduce the capital needed to acquire capacity in advance."],
      },
      note: "On-demand resources can be provisioned quickly, which speeds up experimentation. Usage-based charges let organizations convert part of the upfront investment in their own servers into variable expenses.",
    },
    highlights: { "pt-BR": ["desenvolvimento e o orçamento de TI","vantagens de adotar esse modelo"], en: ["development teams and IT budget","advantages of adopting this model"] },
  },
  29: {
    en: {
      prompt: "A person already has permission to list EC2 instances. Which credentials does the AWS CLI use to sign the Amazon EC2 API request?",
      options: {
        A: ["Access key ID and secret access key, with a token for temporary credentials","The ID and secret key are part of the credentials used to sign the request. Temporary credentials also include a session token."],
        B: ["EC2 instance key pair","An EC2 key pair is used to access an instance operating system, such as through SSH on Linux."],
        C: ["Console username and password","Those details can authenticate the user in the browser. In a CLI sign-in flow, AWS generates temporary credentials to sign requests after authentication."],
        D: ["Multi-factor authentication code by itself","MFA strengthens authentication and can be part of obtaining a session. The request signature still uses access keys."],
      },
      note: "The AWS CLI signs the request with an access key ID and secret access key. A session with temporary credentials also includes a session token. The CLI can obtain those credentials through IAM Identity Center or an IAM role.",
    },
    highlights: { "pt-BR": ["listar instâncias EC2","assinar a chamada à API"], en: ["list EC2 instances","sign the Amazon EC2 API request"] },
  },
  30: {
    en: {
      prompt: "A team will move functions running on self-managed EC2 instances to serverless compute. Which benefit follows directly from switching to this operating model?",
      options: {
        A: ["Reduce the work of provisioning and maintaining servers so the team can focus on the application.","AWS takes care of provisioning, maintaining, and scaling the infrastructure that runs the functions."],
        B: ["Guarantee a lower bill for every usage pattern.","Costs vary by workload pattern. For Lambda, factors such as request count, duration, and configured memory influence charges."],
        C: ["Eliminate the need to plan for application recovery.","AWS manages the service’s availability. The team still defines how the application handles code failures and unavailable dependencies."],
        D: ["Transfer all code and data security decisions to AWS.","Under the shared responsibility model, the customer remains responsible for application data, code, identities, and settings."],
      },
      note: "In a service such as AWS Lambda, AWS manages the infrastructure that runs the code and scales resources with invocations. The team remains responsible for code, permissions, and application cost and resilience decisions.",
    },
    highlights: { "pt-BR": ["instâncias EC2 autogerenciadas","computação serverless"], en: ["self-managed EC2 instances","serverless compute"] },
  },
  31: {
    en: {
      prompt: "Thousands of readers download the same public images from a portal. The images change infrequently. Which measure reduces latency and the number of requests reaching the origin servers?",
      options: {
        A: ["Add web servers to divide requests at the origin.","Adding capacity distributes processing. Repeated requests still reach the origin fleet."],
        B: ["Request a change to the physical network infrastructure AWS uses.","AWS operates the physical network. The application design can reduce origin calls by serving images from a cache."],
        C: ["Change connections from HTTPS to HTTP.","HTTPS protects traffic in transit. A cache can avoid repeated requests to the origin while keeping that protection."],
        D: ["Cache the frequently accessed images.","A cache serves repeat requests with a copy of the content, reducing latency and load on the origin."],
      },
      note: "A cache, such as Amazon CloudFront’s, can serve copies of content to multiple readers. Cache hits save work at the origin. Content expiration settings control how long a response can be reused.",
    },
    highlights: { "pt-BR": ["mesmas imagens públicas","atualizadas com pouca frequência"], en: ["same public images","change infrequently"] },
  },
  32: {
    en: {
      prompt: "An order application submits work asynchronously to consumers that can be temporarily unavailable. The team is evaluating Amazon SQS. Which requirements is the service suitable for? Choose TWO.",
      options: {
        A: ["Isolate producers from temporary consumer failures.","The producer places work on the queue. The consumer can resume receiving messages when it becomes available."],
        B: ["Use a managed broker with clients connected through AMQP.","Amazon MQ provides managed brokers that support protocols such as AMQP. SQS provides its own queue API."],
        C: ["Run conditional steps through a state machine.","An AWS Step Functions state machine controls workflow sequence and decisions. The queue delivers work to consumers."],
        D: ["Store messages durably until processing, within the configured retention period.","SQS keeps redundant copies of messages and lets the team configure when messages still in the queue expire. The default is 4 days, configurable from 1 minute to 14 days."],
        E: ["Fan out push notifications to all subscribers of a topic.","Amazon SNS publishes messages to a topic for delivery to subscribers. SQS consumers poll the queue for messages."],
      },
      note: "An SQS queue decouples producers and consumers. The queue stores messages redundantly and keeps them available for processing while they are within the retention period and have not been removed.",
    },
    highlights: { "pt-BR": ["de forma assíncrona","indisponíveis temporariamente"], en: ["submits work asynchronously","temporarily unavailable"] },
  },
  33: {
    en: {
      prompt: "A team wants to review the full set of AWS Trusted Advisor checks. Of the plans listed, which has the lowest published starting price and includes all checks?",
      options: {
        A: ["AWS Business Support+","This is the lowest-priced plan listed with access to all Trusted Advisor checks."],
        B: ["AWS Unified Operations","It includes all checks at a higher published starting price than Business Support+."],
        C: ["AWS Enterprise Support","It includes all checks at a higher published starting price than Business Support+."],
        D: ["AWS Basic Support","Basic Support includes a subset of Trusted Advisor checks."],
      },
      note: "Business Support+ is the entry paid plan among these options. It includes the full set of Trusted Advisor checks, as do Enterprise Support and Unified Operations.",
    },
    highlights: { "pt-BR": ["conjunto completo de verificações do AWS Trusted Advisor","menor preço inicial publicado"], en: ["full set of AWS Trusted Advisor checks","lowest published starting price"] },
  },
  34: {
    en: {
      prompt: "Before migrating to AWS, a company uses the six AWS CAF perspectives to identify capability gaps and dependencies between teams. In which phase does this work take place?",
      options: {
        A: ["Launch","This phase delivers production pilots that demonstrate progress toward business goals."],
        B: ["Scale","This phase expands successful pilots to reach the desired scope and sustain the benefits."],
        C: ["Envision","This phase selects transformation opportunities and links them to measurable business outcomes."],
        D: ["Align","This phase identifies capability gaps and dependencies across the organization."],
      },
      note: "The Align phase evaluates readiness to change, identifies gaps across the AWS CAF perspectives, and brings dependencies and stakeholder concerns into the transformation plan.",
    },
    highlights: { "pt-BR": ["identificar lacunas de capacidade","dependências entre equipes"], en: ["identify capability gaps","dependencies between teams"] },
  },
  35: {
    en: {
      prompt: "An administrator needs a virtual firewall associated with the network interfaces of individual EC2 instances. It must permit HTTPS ingress and automatically allow response traffic. Which VPC feature provides this control?",
      options: {
        A: ["Security group","It filters ingress and egress on associated network interfaces and tracks the state of allowed connections."],
        B: ["Elastic network interface","It provides an instance's network attachment. The associated security group enforces the traffic rules."],
        C: ["Network ACL","It filters traffic at the subnet boundary. Its stateless rules require separate permissions for the reply direction."],
        D: ["Amazon VPC","It provides the isolated virtual network that contains subnets and interfaces. Security groups are the interface-level filtering feature."],
      },
      note: "Security groups are attached to network interfaces and use stateful allow rules. Response traffic for an allowed connection is permitted automatically.",
    },
    highlights: { "pt-BR": ["interfaces de rede de instâncias EC2 individuais","liberar automaticamente o tráfego de resposta"], en: ["network interfaces of individual EC2 instances","automatically allow response traffic"] },
  },
  36: {
    en: {
      prompt: "Several teams edit documents in a shared S3 bucket through S3 Access Points. The owner wants to restore a prior copy if someone uploads new content to the same key or deletes the current object without specifying a version ID. Which S3 feature enables this?",
      options: {
        A: ["S3 Object Lock","It applies retention or a legal hold to individual versions. The underlying version history comes from S3 Versioning, and protected objects can still have new versions and delete markers."],
        B: ["S3 Lifecycle","Lifecycle rules automate storage-class transitions and expiration of objects or versions. Rules can even remove versions that a team previously kept."],
        C: ["S3 Versioning","It retains versions under the same key and supports recovery after an overwrite or a delete that creates a marker."],
        D: ["S3 Event Notifications","It publishes notifications for supported bucket events. Object versions are retained through S3 Versioning."],
      },
      note: "With S3 Versioning, an upload to an existing key creates another version. A delete without a version ID adds a delete marker. You can then restore an earlier version or remove the marker to make the previous version current.",
    },
    highlights: { "pt-BR": ["restaurar uma cópia anterior","sem especificar um ID de versão"], en: ["restore a prior copy","without specifying a version ID"] },
  },
  37: {
    en: {
      prompt: "A central networking account owns a VPC. It wants designated accounts in the same AWS organization to deploy supported resources into selected VPC subnets while keeping subnet ownership centralized. Which service lets the owner share the subnets?",
      options: {
        A: ["AWS Resource Access Manager (AWS RAM)","It shares VPC subnets with specific accounts or organizational units using resource shares."],
        B: ["AWS Resource Groups","It groups resources using criteria such as tags to make operations easier. The subnet owner's resource share grants participant access."],
        C: ["AWS Organizations","It groups and governs AWS accounts. Its integration with AWS RAM allows accounts in the organization to participate in resource shares."],
        D: ["AWS Service Catalog","It distributes approved products and can share product portfolios. Subnet sharing gives participating accounts access to an existing network resource."],
      },
      note: "AWS RAM gives authorized participants access to supported shared resources. With VPC sharing, participant accounts can create supported resources in shared subnets while the networking account continues to own the VPC and subnets.",
    },
    highlights: { "pt-BR": ["mesma organização AWS","compartilhar as sub-redes"], en: ["same AWS organization","share the subnets"] },
  },
  38: {
    en: {
      prompt: "A team wants an Elastic Load Balancing listener to route HTTPS requests to an AWS Lambda function registered directly as a target. Which load balancer supports this configuration?",
      options: {
        A: ["Network Load Balancer or Gateway Load Balancer","Network Load Balancers use instance, IP or Application Load Balancer targets. Gateway Load Balancers use instance or IP targets."],
        B: ["Gateway Load Balancer","It sends traffic to virtual appliances registered as instances or IP addresses."],
        C: ["Application Load Balancer","It supports a Lambda target group and passes an invocation event to the registered function."],
        D: ["Network Load Balancer","It routes connections to instance, IP or Application Load Balancer targets."],
      },
      note: "An Application Load Balancer can use a target group of type Lambda. A listener rule sends matching HTTP or HTTPS requests to the group, and the load balancer invokes the function.",
    },
    highlights: { "pt-BR": ["requisições HTTPS","registrada diretamente como destino"], en: ["HTTPS requests","registered directly as a target"] },
  },
  39: {
    en: {
      prompt: "After an unexpectedly high EC2 bill, a team wants AWS checks that flag opportunities to reduce costs and also cover security, performance, and resilience. Which service offers that collection of checks and recommendations?",
      options: {
        A: ["AWS IAM","IAM manages identities and permissions. It helps control who can access cost data and other resources."],
        B: ["AWS Trusted Advisor","It provides best-practice checks across categories such as cost optimization, performance, security, and fault tolerance."],
        C: ["Amazon CloudWatch","It supplies operational metrics, logs, and alarms that teams can use to investigate resource behavior."],
        D: ["AWS Config","It records resource configuration and evaluates it against configured rules. Trusted Advisor provides the broader cost and workload checks described here."],
      },
      note: "AWS Trusted Advisor checks an AWS environment against AWS best practices. It can flag cost-saving opportunities, such as certain underutilized resources, for the team to investigate alongside billing and usage data.",
    },
    highlights: { "pt-BR": ["oportunidades de reduzir custos","segurança, desempenho e resiliência"], en: ["opportunities to reduce costs","security, performance, and resilience"] },
  },
  40: {
    en: {
      prompt: "A startup is forecasting standard S3 usage charges for a data lake. Ignore the baseline cost of storing existing objects and charges from destination services such as Lambda. Which two actions create an identifiable S3 charge? (Select TWO.)",
      options: {
        A: ["Download objects to the public Internet beyond the applicable free data transfer allowance.","S3 charges for standard public Internet data transfer out beyond the applicable free allowance."],
        B: ["Run a lifecycle transition that moves objects from S3 Standard to S3 Standard-IA.","The lifecycle transition to S3 Standard-IA incurs a per-request charge for the objects transitioned."],
        C: ["Create a bucket policy to control reader access.","A bucket policy defines permissions. Billable usage comes from activities such as requests to read or write objects under that policy."],
        D: ["Edit the bucket's event notification settings without processing any events.","Editing the notification configuration is separate from billable usage by downstream services that receive events."],
        E: ["Transfer data in from the public Internet, counting only the inbound bandwidth.","Standard inbound Internet data transfer is free. The upload request and resulting storage can have their own charges."],
      },
      note: "Public Internet egress beyond the applicable free allowance is billable. S3 also bills transition requests when a lifecycle rule moves objects to another storage class. Configuring a rule and running a transition are separate actions.",
    },
    highlights: { "pt-BR": ["cobranças padrão do S3","Desconsidere o custo"], en: ["standard S3 usage charges","Ignore the baseline cost"] },
  },
  41: {
    en: {
      prompt: "A business expects to run a stable group of EC2 instances year-round. The workload cannot use interruptible capacity and the team can commit to a one-year term. Which listed purchasing option reduces the compute rate for eligible usage?",
      options: {
        A: ["Reserved Instances","They discount matching EC2 usage over the purchased one-year or three-year term."],
        B: ["Dedicated Instances","Dedicated tenancy provides hardware isolation from instances in other accounts. The question calls for a pricing commitment for steady usage."],
        C: ["On-Demand Instances","This option bills for usage without a term commitment. A reservation gives a discount when the workload matches its attributes."],
        D: ["Spot Instances","Spot uses spare capacity that EC2 can interrupt. That interruption model conflicts with the workload requirement."],
      },
      note: "An EC2 Reserved Instance provides a discount on matching usage in exchange for a term commitment. The discount and a capacity benefit are distinct. A matching zonal reservation can include capacity in a specific Availability Zone.",
    },
    highlights: { "pt-BR": ["grupo estável de instâncias EC2","compromisso de um ano"], en: ["stable group of EC2 instances","one-year term"] },
  },
  42: {
    en: {
      prompt: "A team wants two layers of VPC traffic filtering. One layer applies at the subnet boundary and the other assigns stateful rules to the network interfaces of its EC2 instances. Which features provide these layers? (Select TWO.)",
      options: {
        A: ["AWS IAM","It controls what principals can do with AWS resources and APIs. Network traffic filtering has separate controls."],
        B: ["Network ACL","A network ACL is associated with subnets and can allow or deny inbound and outbound traffic."],
        C: ["Amazon CloudFront","It delivers content through an edge network. Packet filtering at the subnet and interface levels is provided by VPC controls."],
        D: ["Application Load Balancer","A load balancer routes application traffic to registered targets. A security group can be applied to its network interfaces."],
        E: ["Security group","A security group controls traffic at associated network interfaces with stateful allow rules."],
      },
      note: "A network ACL filters traffic entering and leaving a subnet using stateless allow and deny rules. A security group applies stateful allow rules to attached network interfaces.",
    },
    highlights: { "pt-BR": ["fronteira da sub-rede","regras com estado"], en: ["subnet boundary","stateful rules"] },
  },
  43: {
    en: {
      prompt: "An uploader divides a large file with S3 Multipart Upload and sends multiple parts concurrently over separate connections. Which cloud design practice does this pattern demonstrate?",
      options: {
        A: ["Evolve the architecture in small increments.","Evolutionary architecture concerns adapting the system over time. This example focuses on concurrent work within a single upload."],
        B: ["Parallelize work to increase aggregate throughput.","Independent part uploads can run concurrently and use the available bandwidth across connections."],
        C: ["Decouple application components.","Decoupling reduces dependencies between application components, for example by introducing a queue. Here a client submits several upload requests at once."],
        D: ["Scale capacity elastically with demand.","Elasticity concerns adjusting available capacity as load changes. The example shows one file split into concurrent requests."],
      },
      note: "Issuing requests in parallel lets the application use multiple network connections to increase total throughput. With Multipart Upload, S3 assembles the uploaded parts into one object.",
    },
    highlights: { "pt-BR": ["várias partes ao mesmo tempo","conexões separadas"], en: ["multiple parts concurrently","separate connections"] },
  },
  44: {
    en: {
      prompt: "A company compares service-specific one-year or three-year Reserved Instance offers. It wants a discount on eligible compute or database instance usage. Which two services sell those reservations for their own instances? (Select TWO.)",
      options: {
        A: ["AWS Batch job scheduling","AWS Batch has no additional service charge for job scheduling. Any applicable reservations belong to the EC2 instances that execute the jobs."],
        B: ["Amazon EKS control plane","The EKS control plane is billed per cluster-hour, with an additional charge for the provisioned tier when selected. Any EC2 Reserved Instance discount applies to eligible worker instances."],
        C: ["Amazon EC2","EC2 sells Reserved Instances that discount the matching usage of its instances."],
        D: ["AWS Elastic Beanstalk application management","Elastic Beanstalk manages an application environment. The underlying services, such as Amazon EC2, provide applicable reservations."],
        E: ["Amazon RDS","RDS sells reserved DB instances for discounts on matching, eligible database usage."],
      },
      note: "Amazon EC2 offers reservations for EC2 usage. Amazon RDS offers reserved DB instances for eligible database usage. Products that use EC2 can benefit from reservations on their EC2 instances, while the purchase belongs to EC2.",
    },
    highlights: { "pt-BR": ["próprias de cada serviço","para suas próprias instâncias"], en: ["service-specific","for their own instances"] },
  },
  45: {
    en: {
      prompt: "An EC2 video service needs a low-cost non-boot EBS volume. It frequently reads large files sequentially, so the main metric is throughput in MiB/s. Which volume family fits this workload?",
      options: {
        A: ["Cold HDD (sc1)","This lower-cost HDD type is optimized for sequential data accessed less often and has lower throughput limits than st1."],
        B: ["Throughput Optimized HDD (st1)","It is designed for throughput-intensive workloads that frequently stream data sequentially."],
        C: ["Provisioned IOPS SSD","These SSDs target workloads with demanding IOPS, latency and consistency requirements. The workload in the question prioritizes sequential throughput and low cost."],
        D: ["General Purpose SSD","This family balances price and performance across general-purpose workloads, including boot volumes and random I/O. The st1 volume family is designed for the sequential profile described."],
      },
      note: "Throughput Optimized HDD is designed for frequent large sequential I/O at low cost. A volume's throughput depends on its size, burst balance, and the bandwidth available to the instance.",
    },
    highlights: { "pt-BR": ["lê arquivos grandes em sequência","taxa de transferência em MiB/s"], en: ["reads large files sequentially","throughput in MiB/s"] },
  },
  46: {
    en: {
      prompt: "A team compares eligible one-year Standard and Convertible Reserved Instance offerings for EC2. Which are AWS payment options for these purchases? (Select THREE.)",
      options: {
        A: ["No Upfront","No payment is due at purchase, and a discounted hourly rate is billed for the term. Account eligibility applies."],
        B: ["Bill Me Later","AWS calls the option with no initial payment No Upfront. Billing continues over the full commitment."],
        C: ["Reserved Payment","Standard and Convertible are offer classes. The three actual payment structures specify how much is paid upfront."],
        D: ["Deferred Payment","The choices for paying part or all of the term after purchase are Partial Upfront and No Upfront."],
        E: ["Partial Upfront","The buyer pays part of the commitment at purchase and the rest at a discounted hourly rate over the term."],
        F: ["All Upfront","The buyer pays the complete Reserved Instance commitment at purchase."],
      },
      note: "EC2 Reserved Instances offer No Upfront, Partial Upfront, and All Upfront payment structures. With No Upfront and Partial Upfront, charges for the committed term apply regardless of actual use. Availability depends on the offer and account eligibility.",
    },
    highlights: { "pt-BR": ["um ano","opções de pagamento da AWS"], en: ["one-year","AWS payment options"] },
  },
  47: {
    en: {
      prompt: "A developer wants to deploy a function that runs application code when an S3 object-created event invokes it. AWS should manage the compute servers. Which service provides this execution model?",
      options: {
        A: ["Amazon DynamoDB","It is a managed NoSQL database. A Lambda function can read or write DynamoDB data as part of its own application code."],
        B: ["Amazon Athena","It executes interactive analytics queries, such as SQL over data in S3. Lambda executes custom application functions invoked by S3 events."],
        C: ["Amazon Aurora","It is a relational database service. Aurora Serverless scales database capacity based on demand."],
        D: ["AWS Lambda","It provides managed execution for functions invoked by events and other triggers."],
      },
      note: "AWS Lambda executes application functions on demand when invoked by events, such as S3 object creation. AWS operates the underlying compute infrastructure.",
    },
    highlights: { "pt-BR": ["execute o código da aplicação","evento de criação de objeto"], en: ["runs application code","object-created event"] },
  },
  48: {
    en: {
      prompt: "A company expects predictable compute spend across Amazon EC2 and AWS Lambda for three years. It wants one purchasing option that grants discounts for eligible usage of both services through an hourly spending commitment. Which option should it choose?",
      options: {
        A: ["Compute Savings Plans","One hourly commitment can apply discounted rates to eligible Amazon EC2, AWS Lambda, and AWS Fargate usage."],
        B: ["Dedicated Hosts","They give a customer exclusive use of a physical server to run eligible EC2 instances. This offer governs EC2 host usage."],
        C: ["EC2 Spot Instances","They provide discounted spare EC2 capacity that AWS can interrupt. They are a purchasing option for EC2 instances."],
        D: ["EC2 Reserved Instances","They apply a discount to matching EC2 configuration and usage over the term. Compute Savings Plans also cover eligible Lambda usage."],
      },
      note: "Compute Savings Plans give discounted rates on eligible Amazon EC2 and AWS Lambda usage in exchange for a one-year or three-year spending commitment measured per hour. The savings depend on how much eligible use the commitment covers.",
    },
    highlights: { "pt-BR": ["Amazon EC2 e no AWS Lambda","compromisso de gasto por hora"], en: ["Amazon EC2 and AWS Lambda","hourly spending commitment"] },
  },
  49: {
    en: {
      prompt: "A team already stores sensor readings in Amazon Timestream for LiveAnalytics. Which business intelligence tool lets the team create and publish interactive dashboards using those time series?",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer analyzes and forecasts AWS spending and service usage from billing data."],
        B: ["AWS Trusted Advisor","Trusted Advisor evaluates AWS accounts and resources and recommends improvements in areas such as cost and security."],
        C: ["AWS Cost and Usage Report","The report provides detailed charges and usage line items for further analysis."],
        D: ["AWS Quick Sight","Quick Sight supports visual analysis and dashboard publishing. A dataset can use an authorized Timestream data source."],
      },
      note: "Quick Sight meets the BI requirement and can use the existing Timestream time series to build visualizations.",
    },
    highlights: { "pt-BR": ["painéis interativos","séries temporais"], en: ["interactive dashboards","time series"] },
  },
  50: {
    en: {
      prompt: "A production EC2 instance was terminated yesterday. Which service records the TerminateInstances call and the identity that made it?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch collects metrics, alarms, and operational logs. It can receive records delivered by a trail."],
        B: ["AWS CloudTrail","CloudTrail records EC2 management calls. The userIdentity field describes the principal that made the request."],
        C: ["Amazon WorkSpaces Applications","WorkSpaces Applications streams applications and desktops to users over the network."],
        D: ["Amazon Timestream","Timestream is a family of databases for time series workloads."],
      },
      note: "The management event includes the operation, time, and identity. If the request came from a role session, interpret userIdentity in that session context.",
    },
    highlights: { "pt-BR": ["TerminateInstances","identidade"], en: ["TerminateInstances","identity"] },
  },
  51: {
    en: {
      prompt: "A company needs to retain account management events from all enabled AWS Regions and data events from selected buckets in S3. How should it collect the records?",
      options: {
        A: ["Configure a multi-Region AWS CloudTrail trail with the required event selectors.","A multi-Region trail delivers the selected events from all enabled Regions to the destination bucket."],
        B: ["Create an Amazon CloudWatch Logs group to receive events directly from the account.","The group stores records delivered by a source. CloudTrail is the source of the required audit events."],
        C: ["Enable LDAP authentication in the corporate directory.","Directory authentication logs provide visibility into access covered by that directory. The trail records the account's API calls."],
        D: ["Require multi-factor authentication to access the account.","MFA adds identity verification at sign-in. Retaining API events requires a logging mechanism."],
      },
      note: "Configure event selectors for the event types and buckets that require coverage. Retention of delivered files depends on the destination bucket configuration.",
    },
    highlights: { "pt-BR": ["todas as Regiões habilitadas","eventos de dados"], en: ["all enabled AWS Regions","data events"] },
  },
  52: {
    en: {
      prompt: "A team in the Northern Virginia Region wants to embed a US English bot that converses by voice and text and finds answers in documents already indexed in Amazon Kendra. Which service provides this interface?",
      options: {
        A: ["Amazon Polly","Polly synthesizes speech from text. Recognizing intents and managing the dialog are handled by the conversational service."],
        B: ["Amazon Translate","Translate converts text between languages for localization and multilingual communication workflows."],
        C: ["Amazon Lex","Lex V2 manages voice and text conversations. In supported configurations, the AMAZON.KendraSearchIntent intent queries documents indexed in Kendra."],
        D: ["Amazon Personalize","Personalize generates item recommendations based on interaction and preference data."],
      },
      note: "Lex interprets what users say or type and manages the conversation flow. The search intent is available for en-US bots in supported Regions, including Northern Virginia.",
    },
    highlights: { "pt-BR": ["por voz e texto","Amazon Kendra"], en: ["by voice and text","Amazon Kendra"] },
  },
  53: {
    en: {
      prompt: "A data team needs to run distributed ETL transformations with Apache Spark and wants to access the same processing environment from SageMaker AI Studio notebooks. Which service meets these requirements?",
      options: {
        A: ["Amazon EMR","EMR is a managed platform for distributed processing with frameworks such as Spark. Studio notebooks can connect to supported EMR environments."],
        B: ["Amazon Redshift","Redshift provides an analytical data warehouse and can integrate with external processing engines. This scenario calls for executing the Spark workloads."],
        C: ["Amazon OpenSearch Service","OpenSearch Service provides search and analytics on indexed data such as logs and documents."],
        D: ["Amazon RDS","RDS manages relational databases. A database can be a source or destination for an ETL pipeline executed by another service."],
      },
      note: "Running distributed Spark jobs is an EMR capability. SageMaker AI Studio can connect notebooks to supported EMR environments for data preparation.",
    },
    highlights: { "pt-BR": ["transformações ETL distribuídas","Apache Spark"], en: ["distributed ETL transformations","Apache Spark"] },
  },
  54: {
    en: {
      prompt: "A company wants a designated technical account manager and specialist billing and account guidance. Among the listed plans, which provides these capabilities at the lowest published minimum monthly price?",
      options: {
        A: ["Basic Support","Basic provides account and billing support to customers. A designated technical account manager is available on higher support tiers."],
        B: ["AWS Enterprise Support","Enterprise includes a designated technical account manager and specialist billing and account support, with a lower monthly minimum than Unified Operations."],
        C: ["AWS Unified Operations","Unified Operations includes advanced assistance and a billing concierge. Its published monthly minimum is higher than Enterprise's."],
        D: ["AWS Business Support+","Business Support+ provides technical and billing support. The comparison lists designated technical account managers for Enterprise and Unified Operations."],
      },
      note: "Compare the plan as a bundle. Enterprise offers technical account management and specialist billing assistance. Unified Operations adds a level of service with a higher minimum price.",
    },
    highlights: { "pt-BR": ["gerente técnico de conta designado","menor preço mínimo mensal"], en: ["designated technical account manager","lowest published minimum monthly price"] },
  },
  55: {
    en: {
      prompt: "A security team wants to continuously detect suspicious behavior and investigate findings by linking events and resources in a graph. Which services perform these functions? Select two.",
      options: {
        A: ["Amazon Rekognition","Rekognition uses machine learning to analyze images and videos."],
        B: ["AWS Identity and Access Management (IAM)","IAM lets teams manage identities and authorize actions on AWS resources."],
        C: ["Amazon Detective","Detective organizes activity data into a behavior graph to visualize relationships and investigate findings."],
        D: ["Amazon GuardDuty","GuardDuty analyzes activity sources and uses threat signals and anomalies to generate findings about potential threats."],
        E: ["Amazon Cognito","Cognito provides sign-up, sign-in, and identity federation for application users."],
      },
      note: "GuardDuty detects signs of suspicious activity. Detective helps examine context and relationships among the resources involved in an investigation.",
    },
    highlights: { "pt-BR": ["detectar comportamento suspeito","em um grafo"], en: ["detect suspicious behavior","in a graph"] },
  },
  56: {
    en: {
      prompt: "A company wants to add sign-up and sign-in to its customer mobile app. The same solution must accept social providers such as Google and federate business customers through SAML 2.0. Which service should it use?",
      options: {
        A: ["Amazon Cognito","A Cognito user pool can register users and support sign-in through compatible social and SAML providers."],
        B: ["AWS IAM Identity Center","IAM Identity Center centralizes workforce access to accounts and applications."],
        C: ["AWS Directory Service","Directory Service offers managed directories or connections to existing directories for Active Directory workloads."],
        D: ["AWS Identity and Access Management (IAM)","IAM governs permissions to access AWS resources. Customer registration in an app uses a Cognito user pool."],
      },
      note: "User pools support registration, authentication, and federation. If the app also needs temporary credentials for AWS resource access, Cognito offers identity pools for that purpose.",
    },
    highlights: { "pt-BR": ["cadastro e login","SAML 2.0"], en: ["sign-up and sign-in","SAML 2.0"] },
  },
  57: {
    en: {
      prompt: "A team wants to improve deployment and incident response procedures using the Operational Excellence pillar of the AWS Well-Architected Framework. Which practices meet that objective? Select two.",
      options: {
        A: ["Use AWS CodeDeploy to release small, frequent, reversible changes.","Gradual, automated deployments limit the impact of each change and simplify a return to the previous version."],
        B: ["Adopt AWS Lambda to offload compute capacity provisioning.","Lambda manages execution capacity. Choosing managed compute helps operations, while the scenario calls for explicit change and response practices."],
        C: ["Run incident exercises to validate procedures and incorporate lessons learned.","Exercises reveal coordination gaps and provide input for updating operational procedures."],
        D: ["Adjust EC2 instance types to match observed utilization.","Instance type adjustments address how closely compute resources match workload requirements."],
        E: ["Provision each production environment manually in the console.","Versioned automation helps make operations repeatable and reduces errors when provisioning environments."],
      },
      note: "Operational excellence includes reversible changes and continuous improvement of procedures. Incident exercises help teams rehearse their response and identify changes. The CLF-C02 guide lists o AWS CodeDeploy outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["rotinas de implantação","resposta a incidentes"], en: ["deployment","incident response procedures"] },
  },
  58: {
    en: {
      prompt: "A team archives logs for several years and expects to access them only during rare audits. A restore that typically finishes within 12 hours is acceptable. Which option minimizes the storage cost in this scenario?",
      options: {
        A: ["Amazon S3 Standard-IA","S3 Standard-IA provides millisecond access for infrequently read data. The long-term archive class has lower storage pricing."],
        B: ["Amazon EBS Cold HDD","Cold HDD provides block storage for infrequently accessed workloads. The scenario allows archival object storage."],
        C: ["Amazon S3 Glacier Instant Retrieval","Glacier Instant Retrieval serves rarely accessed archives that require millisecond reads. The scenario tolerates a longer restore time."],
        D: ["Amazon S3 Glacier Deep Archive","Deep Archive is the S3 class with the lowest storage cost. Standard restores typically finish within 12 hours."],
      },
      note: "The decision is based on storing logs for years with few retrievals. The Deep Archive Standard tier fits the stated typical retrieval time, and restores are billed separately.",
    },
    highlights: { "pt-BR": ["auditorias raras","até 12 horas"], en: ["rare audits","within 12 hours"] },
  },
  59: {
    en: {
      prompt: "An organization is migrating a Teradata data warehouse. It needs a managed target for analytical SQL queries that can accept the schema converted by AWS Schema Conversion Tool. Which service should it choose?",
      options: {
        A: ["Amazon Redshift","Redshift is a managed data warehouse for analytical queries. AWS SCT supports converting Teradata schemas to Redshift."],
        B: ["Amazon S3","S3 can provide a data lake or serve as migration staging storage. The tool converts the Teradata schema to Redshift."],
        C: ["Amazon DynamoDB","DynamoDB is an operational key-value and document database. Redshift is the compatible analytics target for the stated conversion."],
        D: ["Amazon Aurora","Aurora offers MySQL or PostgreSQL compatibility for relational workloads. For Teradata, Redshift is the documented analytics target."],
      },
      note: "The workload is analytical and the source is Teradata. Together, they identify Redshift as the compatible AWS SCT target.",
    },
    highlights: { "pt-BR": ["data warehouse Teradata","estrutura convertida"], en: ["Teradata data warehouse","schema converted"] },
  },
  60: {
    en: {
      prompt: "A team wants to filter development, staging, and production EC2 instances in the console by assigning its own classification to each instance. Which feature meets the requirement?",
      options: {
        A: ["Instance type","The type determines the compute configuration, including resources such as vCPUs and memory."],
        B: ["Instance tags","Tags are user-defined key-value pairs. An Environment key can classify instances for searching and filtering."],
        C: ["Instance Metadata Service","The service exposes instance information to applications running on the instance. When tag access is enabled, it can expose tags already assigned."],
        D: ["Instance user data","User data lets you pass initialization parameters or scripts to the instance."],
      },
      note: "Use the same tag key across environments and assign the appropriate value. The console can use the tag to identify and filter resources.",
    },
    highlights: { "pt-BR": ["filtrar no console","própria classificação"], en: ["filter development, staging, and production","own classification"] },
  },
  61: {
    en: {
      prompt: "A team plans to keep point-in-time backups of Amazon EBS volumes in the standard snapshot tier. Which statements describe how the backup works? Select two.",
      options: {
        A: ["You must create an AMI before backing up an EBS volume.","Creating an EBS-backed AMI can produce snapshots. For an individual volume, you can create the snapshot directly."],
        B: ["Each backup of the same volume stores all of the volume's blocks again.","Successive standard-tier snapshots are incremental. The snapshots retain the data references needed to restore the full volume."],
        C: ["The service durably stores snapshots in AWS-managed S3 buckets.","EBS uses S3 to store snapshots. The service manages the buckets, and snapshots are accessed through EC2 interfaces."],
        D: ["An EBS snapshot records a volume's state at a point in time.","The state of the data written to the volume is captured so that a new volume can be created from that snapshot later."],
        E: ["The instance must be stopped before starting any snapshot.","EBS allows snapshots of attached volumes. For application consistency, coordinate writes and consider the guidance for root volumes."],
      },
      note: "A snapshot lets you recover the volume state at backup time. In the standard tier, later snapshots store changes incrementally, and the files reside in EBS-managed storage.",
    },
    highlights: { "pt-BR": ["backups pontuais","camada padrão de snapshots"], en: ["point-in-time backups","standard snapshot tier"] },
  },
  62: {
    en: {
      prompt: "A company is migrating an on-premises relational database to a different engine on Amazon RDS. The team uses AWS Schema Conversion Tool to prepare the schema and wants a managed task to load data and replicate changes during the transition. Which service should it use?",
      options: {
        A: ["AWS Database Migration Service (AWS DMS)","AWS DMS manages the initial load and can capture source changes for supported engine pairs."],
        B: ["AWS DataSync","DataSync automates transfers between storage systems. The migration task requires replicating changes from a relational database."],
        C: ["AWS Transfer Family","Transfer Family manages file exchange over protocols such as SFTP. Database loading and change capture are performed by a data migration task."],
        D: ["AWS Transform MGN","AWS Transform MGN is designed to rehost servers and applications. This scenario calls for migrating data between database engines."],
      },
      note: "Schema conversion and data replication are separate steps. AWS DMS runs the data migration task and also offers DMS Schema Conversion for supported combinations.",
    },
    highlights: { "pt-BR": ["carregar os dados","replicar alterações"], en: ["load data","replicate changes"] },
  },
  63: {
    en: {
      prompt: "Which resource provides a logically isolated virtual network in AWS where a team defines subnets and uses route tables to control traffic forwarding?",
      options: {
        A: ["Internet gateway","An internet gateway can enable internet connectivity for a VPC, subject to routing, addressing, and access rules."],
        B: ["Amazon VPC","A VPC is a regional logical network that contains subnets. Route tables determine where traffic is directed."],
        C: ["AWS Elastic Beanstalk","Elastic Beanstalk provisions environments for running applications. An environment can use a VPC configured by the team."],
        D: ["Amazon EC2","EC2 provides compute capacity through instances. These instances can launch in selected subnets."],
      },
      note: "The VPC defines the virtual network, and each subnet belongs to that VPC. Route table associations direct traffic between configured destinations.",
    },
    highlights: { "pt-BR": ["rede virtual logicamente isolada","tabelas de rotas"], en: ["logically isolated virtual network","route tables"] },
  },
  64: {
    en: {
      prompt: "A team with AWS Enterprise Support is documenting published initial human response targets for technical cases. Which targets match the plan's severity matrix? Select two.",
      options: {
        A: ["Less than 48 hours for general guidance.","The published target for general guidance is less than 24 hours."],
        B: ["Less than 12 hours for general guidance.","The target below 12 hours applies to an impaired system. General guidance has a target below 24 hours."],
        C: ["Less than 1 hour for a production system that is down.","A production system outage has an initial human response target of less than 1 hour on Enterprise."],
        D: ["Less than 15 minutes for a business-critical system that is down.","The initial human response target for the Enterprise business-critical category is less than 15 minutes, subject to the published conditions."],
        E: ["Less than 2 hours for an impaired production system.","The published target for an impaired production system is less than 4 hours."],
      },
      note: "The plan sets different targets by severity. A production outage and a business-critical outage have initial response targets of less than 1 hour and 15 minutes, respectively.",
    },
    highlights: { "pt-BR": ["primeira resposta humana","matriz de gravidade"], en: ["initial human response targets","severity matrix"] },
  },
  65: {
    en: {
      prompt: "A company uses AWS Transfer Family to receive files over SFTP. Many on-premises Linux servers must access the same files concurrently over NFSv4 with POSIX permissions on a managed file system that grows on demand. The servers already have private connectivity to the VPC. Which storage meets the requirements?",
      options: {
        A: ["Amazon S3","S3 can store objects received through Transfer Family. For concurrent NFSv4 file system access with POSIX permissions, EFS provides the required interface."],
        B: ["Amazon Redshift","Redshift is a data warehouse for analytical queries. The application needs to share files directly with on-premises servers."],
        C: ["AWS Storage Gateway – S3 File Gateway","S3 File Gateway maps files to objects and offers an NFS or SMB share with a local cache. The scenario requires a shared managed file system that mounts over NFS and is a direct Transfer Family storage target."],
        D: ["Amazon Elastic File System (Amazon EFS)","EFS provides an elastic NFS file system with POSIX permissions and concurrent access. It is a Transfer Family target that on-premises clients can mount with appropriate connectivity to the VPC."],
      },
      note: "EFS can serve both access paths to the same file system. Transfer Family receives files over SFTP, and on-premises servers use NFSv4 over the appropriate private connectivity. AWS Transfer Family appears in the question only as context; the CLF-C02 guide lists it outside the exam scope.",
    },
    highlights: { "pt-BR": ["acessar simultaneamente","NFSv4","permissões POSIX"], en: ["access the same files concurrently","NFSv4","POSIX permissions"] },
  },
};
