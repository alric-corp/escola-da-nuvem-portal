// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "Compared with conventional on-premises IT, which TWO AWS Cloud benefits can help a company release applications more quickly and adjust capacity as demand changes?",
      options: {
        A: ["AWS takes full responsibility for your application's availability.","AWS operates the underlying infrastructure. Availability of the workload also depends on the architecture and the responsibilities that the customer retains."],
        B: ["You can bring new applications to market faster.","On-demand resources reduce the wait to provision environments, helping teams develop and release applications sooner."],
        C: ["AWS automatically places all services near every end user.","The AWS global footprint lets teams choose suitable locations. Proximity depends on where the workload is deployed and how traffic is served."],
        D: ["You can reduce excess capacity by scaling resources with demand.","Elasticity lets teams scale out when usage grows and scale in when it falls."],
        E: ["You never need to patch any operating system you use on AWS.","Operating system responsibilities depend on the service. Customers are responsible for guest operating system patches on Amazon EC2."],
      },
      note: "On-demand provisioning can shorten the time to experiment and deploy. Elastic scaling can add and release resources as usage changes, reducing the need to provision for peaks in advance.",
    },
    highlights: { "pt-BR": ["lançar aplicações mais rapidamente","ajustar a capacidade conforme a demanda"], en: ["release applications more quickly","adjust capacity as demand changes"] },
  },
  2: {
    en: {
      prompt: "A company needs managed network traffic filtering for its VPCs and central enforcement of the corresponding firewall policy across member accounts in AWS Organizations. Which TWO AWS services serve these roles?",
      options: {
        A: ["AWS Web Application Firewall (AWS WAF)","AWS WAF filters web requests for supported applications. Firewall Manager can manage those protections centrally, while VPC network traffic filtering in this scenario comes from Network Firewall."],
        B: ["Amazon Inspector","Inspector assesses supported workloads for vulnerabilities and exposure. Its primary output is security findings."],
        C: ["AWS Network Firewall","Network Firewall is the managed service that applies network traffic filtering for Amazon VPCs."],
        D: ["AWS Firewall Manager","Firewall Manager centrally applies Network Firewall policies across the selected member accounts and VPCs in AWS Organizations."],
        E: ["AWS Shield","Shield provides managed DDoS protection. Firewall Manager can manage Shield Advanced protection across accounts as a separate policy type."],
      },
      note: "AWS Network Firewall provides the filtering for VPC traffic. AWS Firewall Manager applies centrally controlled policies to in-scope accounts and VPCs. AWS lists Network Firewall as outside the CLF-C02 exam scope, so treat this specific pairing as supplementary material.",
    },
    highlights: { "pt-BR": ["filtragem gerenciada de tráfego de rede nas VPCs","aplicação central"], en: ["network traffic filtering for its VPCs","central enforcement"] },
  },
  3: {
    en: {
      prompt: "A company runs relational databases on standard Amazon RDS instances. It wants RDS to apply eligible minor engine updates that include security fixes during planned maintenance. What should the company do?",
      options: {
        A: ["Use AWS Systems Manager to automate database patching according to a schedule","The built-in RDS maintenance and engine upgrade settings control this process for standard RDS instances."],
        B: ["Enable automatic minor version upgrades in Amazon RDS and set a maintenance window.","This uses the RDS-managed mechanism to apply eligible minor engine versions at the scheduled time."],
        C: ["In AWS Config, configure a rule for the instances and the required patch level","A rule can evaluate configuration compliance. RDS performs the engine update through its own maintenance settings."],
        D: ["Connect to each database instance on a monthly basis, and download and apply the necessary security patches from the vendor","RDS manages eligible engine patching for standard instances. The customer uses the managed service settings to schedule maintenance."],
      },
      note: "Set a maintenance window and enable automatic minor version upgrades. RDS then applies minor versions that it designates for automatic upgrade. Which updates qualify and their effect on availability depend on the engine and deployment.",
    },
    highlights: { "pt-BR": ["instâncias padrão do Amazon RDS","atualizações secundárias elegíveis do mecanismo","manutenções planejadas"], en: ["standard Amazon RDS instances","eligible minor engine updates","planned maintenance"] },
  },
  4: {
    en: {
      prompt: "Which AWS service enables developers and data scientists to build, train, and deploy machine learning models?",
      options: {
        A: ["Amazon Comprehend","Comprehend specializes in natural language processing, including tasks such as sentiment analysis and entity recognition."],
        B: ["Amazon SageMaker AI","SageMaker AI offers managed tools for building, training, and deploying machine learning models across a range of use cases."],
        C: ["Amazon MQ","Amazon MQ manages compatible message brokers for application messaging."],
        D: ["Amazon Rekognition","Rekognition specializes in image and video analysis. It also supports custom image labels for a narrower vision use case."],
      },
      note: "Amazon SageMaker AI provides managed capabilities across the machine learning workflow, including model development, training jobs, and deployment for inference.",
    },
    highlights: { "pt-BR": ["criem, treinem e implantem","modelos de aprendizado de máquina"], en: ["build, train, and deploy","machine learning models"] },
  },
  5: {
    en: {
      prompt: "A company needs a copy of eligible Amazon S3 objects in a bucket in another AWS Region to prepare for a regional disruption. Which option meets the requirement?",
      options: {
        A: ["Use Cross-Region Replication (CRR) to copy to another Region.","CRR places replicas of eligible objects in the configured destination bucket in a different Region."],
        B: ["Use lifecycle actions to move to another S3 storage class","A lifecycle transition changes the storage class without creating a copy in a different Region."],
        C: ["Enable Multi-Factor Authentication (MFA) delete","MFA Delete adds a requirement for certain version deletion and versioning changes. It does not transfer objects."],
        D: ["Archive objects to an S3 Glacier storage class in the source bucket.","Archiving changes how objects are stored and retrieved in the source bucket. It does not create an independent Regional replica."],
      },
      note: "Cross-Region Replication asynchronously copies eligible objects between versioned buckets in different Regions. Recovery planning still needs to account for replication delay, which objects are covered, and separate backups when required.",
    },
    highlights: { "pt-BR": ["cópia dos objetos elegíveis do Amazon S3","outra Região da AWS"], en: ["copy of eligible Amazon S3 objects","another AWS Region"] },
  },
  6: {
    en: {
      prompt: "Which of the following would be good reasons to move from on-premises to the AWS Cloud? (Select TWO.)",
      options: {
        A: ["Receive free, direct technical support for production workload issues.","Basic Support includes account and billing support and self-service resources. Technical case access for workloads depends on the support plan."],
        B: ["Improve agility and elasticity","Teams can provision resources quickly and configure workloads to scale with demand."],
        C: ["Transfer all operations across the entire workload stack to AWS by default.","AWS operates its infrastructure. Which workload operations the customer retains depends on the services selected."],
        D: ["Outsource all security responsibility","Under the shared model, the customer retains responsibilities such as configuring access and protecting application data."],
        E: ["Reduce costs through easier right-sizing of workloads","Matching resource sizes to measured workload utilization can reduce waste. The outcome depends on usage and the chosen configuration."],
      },
      note: "Provisioning on demand can help teams deliver quickly and adjust capacity with load. Usage metrics can also reveal resources that can be resized to reduce costs.",
    },
    highlights: { "pt-BR": ["bons motivos para migrar","nuvem AWS"], en: ["good reasons to move","AWS Cloud"] },
  },
  7: {
    en: {
      prompt: "Which Amazon EC2 option provides a physical server dedicated to one account, with visibility into physical cores and sockets for eligible bring-your-own-license arrangements?",
      options: {
        A: ["EC2 Spot Instances","Spot uses spare EC2 capacity at a discount with the possibility of interruption. It does not provide the physical host visibility required here."],
        B: ["EC2 Reserved Instances","An EC2 Reserved Instance is primarily a billing commitment for matching usage. It is not the product that exposes host sockets and physical cores."],
        C: ["EC2 Dedicated Hosts","A Dedicated Host is an allocated physical server that exposes sockets and physical cores and supports eligible software licensing arranged by the customer."],
        D: ["EC2 Dedicated Instances","Dedicated Instances offer hardware isolation and some bring-your-own-license support. Dedicated Hosts provide the host-level visibility needed for per-core or per-socket terms."],
      },
      note: "Dedicated Hosts expose details of the physical server and support eligible server-bound license terms. The vendor's licensing conditions still determine whether a particular license can be brought to AWS.",
    },
    highlights: { "pt-BR": ["servidor físico dedicado a uma conta","núcleos e soquetes físicos"], en: ["physical server dedicated to one account","physical cores and sockets"] },
  },
  8: {
    en: {
      prompt: "Which Amazon VPC feature provides a stateless traffic filter at the subnet boundary?",
      options: {
        A: ["Bucket Policy","A bucket policy controls access to an S3 bucket and its objects."],
        B: ["Network Access Control List","A network ACL is associated with a subnet and filters traffic at its boundary without tracking connection state."],
        C: ["IAM Policy","An IAM policy defines authorization for AWS actions and resources."],
        D: ["Security Group","A security group controls traffic to and from associated resources and is stateful."],
      },
      note: "A network ACL applies to a subnet and evaluates inbound and outbound traffic separately. A security group acts on associated resources and tracks connections.",
    },
    highlights: { "pt-BR": ["filtro de tráfego sem estado","limite de uma sub-rede"], en: ["stateless traffic filter","subnet boundary"] },
  },
  9: {
    en: {
      prompt: "Which TWO pricing mechanisms can reduce the effective unit price for eligible AWS usage?",
      options: {
        A: ["Automatic removal of termination fees for high-spend accounts.","Fees and commitments follow the terms of the pricing option. Spending more does not itself waive these terms."],
        B: ["A general discount for using more distinct AWS services.","Volume tiers reflect eligible usage of the applicable offering. The number of distinct services used does not trigger a general tier."],
        C: ["An inbound data transfer discount granted for using more AWS services.","Transfer charges depend on the service and transfer path. Using more distinct products does not by itself change these rates."],
        D: ["Lower unit prices at higher usage tiers for eligible services.","For services with tiered pricing, a higher eligible volume can reach a lower rate per unit."],
        E: ["A term commitment such as an EC2 Reserved Instance for matching usage.","A Reserved Instance can discount matching EC2 usage over the term. The capacity assurance of an On-Demand Capacity Reservation alone does not create that term discount."],
      },
      note: "Some AWS services use volume tiers. Purchasing options such as EC2 Reserved Instances give discounts on matching usage in exchange for a term commitment. On-Demand Capacity Reservations by themselves provide capacity assurance at On-Demand prices.",
    },
    highlights: { "pt-BR": ["mecanismos de precificação","preço efetivo por unidade"], en: ["pricing mechanisms","effective unit price"] },
  },
  10: {
    en: {
      prompt: "When signing AWS API requests using a long-term IAM access key with AWS Signature Version 4, which TWO parts of the key must be used?",
      options: {
        A: ["A user ID","The request identifies the access key by its access key ID. An IAM user ID does not replace that value."],
        B: ["A secret access key","The signing process uses the secret access key to derive the signing key."],
        C: ["An access key ID","The access key ID identifies which credential was used to sign the request."],
        D: ["A primary key","A primary key identifies a record in a data model. A long-term IAM access key consists of an access key ID and a secret access key."],
        E: ["A secondary key","AWS uses the access key ID and secret access key for this credential type. Temporary credentials add a session token."],
      },
      note: "The access key ID identifies the credential and the secret access key is used to calculate the signature. Temporary credentials also require a session token. Use federation for human access and IAM roles for workloads where possible.",
    },
    highlights: { "pt-BR": ["AWS Signature Version 4","chave de acesso de longo prazo do IAM"], en: ["long-term IAM access key","AWS Signature Version 4"] },
  },
  11: {
    en: {
      prompt: "Which AWS service runs application code as serverless functions in response to events or direct invocations?",
      options: {
        A: ["Amazon EKS","Amazon EKS manages Kubernetes. Its primary abstraction is the Kubernetes workload rather than a Lambda function."],
        B: ["AWS CodeCommit","CodeCommit hosts private Git repositories and is open to new customers. Its role is version control."],
        C: ["AWS Lambda","Lambda runs functions when invoked while AWS manages the execution infrastructure."],
        D: ["Amazon ECS","Amazon ECS orchestrates containerized applications as tasks and services."],
      },
      note: "AWS Lambda runs code in functions and manages the underlying compute fleet. Amazon ECS and Amazon EKS can use serverless container capacity, while Lambda's unit of execution is a function.",
    },
    highlights: { "pt-BR": ["funções sem servidor","eventos ou invocações diretas"], en: ["serverless functions","events or direct invocations"] },
  },
  12: {
    en: {
      prompt: "Which AWS IAM best practice recommends applying the minimum permissions necessary to perform a task when creating IAM policies?",
      options: {
        A: ["Use roles to delegate permissions","A role can delegate access through temporary credentials. Least privilege determines how narrowly the delegated permissions are scoped."],
        B: ["Grant least privilege","This principle requires granting only the permissions needed for the intended task."],
        C: ["Enable MFA for privileged users","MFA strengthens authentication. Least privilege determines which actions an authenticated identity should be allowed to perform."],
        D: ["Give all employees long-term IAM user credentials.","AWS recommends federation and temporary credentials for human identities. Credential lifetime is a separate issue from the scope of policy permissions."],
      },
      note: "Granting least privilege means limiting allowed actions, resources, and conditions to what the task requires. Review and refine permissions as the workload changes.",
    },
    highlights: { "pt-BR": ["apenas as permissões necessárias","criar políticas"], en: ["minimum permissions necessary","creating IAM policies"] },
  },
  13: {
    en: {
      prompt: "Two eligible EC2 instances are in the same AWS Region and the same network border group. Which AWS geographic boundary can an Elastic IP address cross when it is reassociated between those instances?",
      options: {
        A: ["Availability Zones","The address can move between eligible instances in different Availability Zones within the same network border group."],
        B: ["DB Subnets","RDS DB subnet groups select subnets for database deployment. They do not define the geographic scope for EC2 Elastic IP allocation."],
        C: ["Regions","The Elastic IP address is allocated for a particular Region and cannot be reassociated with an EC2 resource in a different one."],
        D: ["Edge Locations","Edge locations are part of the content delivery network. EC2 Elastic IP association follows the network border group of the target resource."],
      },
      note: "An Elastic IP can be reassociated to a suitable resource in another Availability Zone if both resources are in the same Region and network border group. Application recovery depends on the target being ready to serve traffic.",
    },
    highlights: { "pt-BR": ["mesma Região da AWS","mesmo grupo de borda da rede","endereço IP elástico"], en: ["same AWS Region","same network border group","Elastic IP address"] },
  },
  14: {
    en: {
      prompt: "An online education company stores video courses in an S3 bucket. It wants repeated playback requests to be served from a cache near viewers around the world. What should it use?",
      options: {
        A: ["Copy Amazon EBS snapshots to other Regions.","Copying EBS snapshots makes block storage backups available for restore elsewhere. It does not provide a viewer-facing edge cache."],
        B: ["Use Amazon S3 Transfer Acceleration to speed up downloads","Transfer Acceleration can improve the path for file transfers to and from a bucket. It does not cache video objects for repeated playback requests."],
        C: ["Use Amazon CloudFront to get the content closer to users","CloudFront serves cacheable content through a global network of edge locations and can use Amazon S3 as an origin."],
        D: ["Use Amazon Aurora Global Database","Aurora Global Database distributes relational database data across Regions rather than serving cached video content."],
      },
      note: "Amazon CloudFront can use the S3 bucket as an origin and cache video content at edge locations. S3 Transfer Acceleration optimizes transfers to or from a bucket, while the CDN specifically serves cached content to viewers.",
    },
    highlights: { "pt-BR": ["cursos em vídeo","cache próximo aos espectadores"], en: ["video courses","cache near viewers"] },
  },
  15: {
    en: {
      prompt: "An EC2 recovery plan needs a standard image to launch replacements and a public IPv4 address that can be reassociated to a compatible replacement in the same Region and network border group. Which TWO AWS features provide those capabilities?",
      options: {
        A: ["ARNs","An ARN identifies an AWS resource. It is not a launch image or a reusable public address."],
        B: ["AMIs","An AMI supplies the information EC2 uses to launch instances from the same standardized image."],
        C: ["Elastic IP addresses","An Elastic IP can stay allocated and be reassociated with a compatible replacement resource in the same network border group."],
        D: ["Block device mappings alone","A mapping describes the storage devices for an instance and can form part of an AMI. It is not a complete launch image or a public address."],
        E: ["Tags","Tags organize resources using metadata. They do not provide either capability in the recovery plan."],
      },
      note: "An AMI defines the image and associated information for launching consistent replacements. An Elastic IP can be reassociated with a suitable replacement. These features support recovery, while the architecture determines how quickly service resumes.",
    },
    highlights: { "pt-BR": ["imagem padronizada","endereço IPv4 público","grupo de borda da rede"], en: ["standard image","public IPv4 address","network border group"] },
  },
  16: {
    en: {
      prompt: "A Cloud Practitioner is planning disaster recovery and needs to replicate data between separate geographic areas beyond one AWS Region. Which AWS global infrastructure unit should they choose as the replication destination?",
      options: {
        A: ["AWS Accounts","An account groups resources and controls ownership and billing, but is not a physical location."],
        B: ["Availability Zones","Availability Zones provide isolation inside a Region. This plan calls for a location beyond the source Region."],
        C: ["Edge locations","Edge locations serve requests for services such as CloudFront. They are not the Regional destination selected for this plan."],
        D: ["AWS Regions","Replicating to a different Region places the copy in a separate geographic area."],
      },
      note: "An AWS Region is a separate geographic area. Replicating data to another Region can support recovery from a Regional disruption when the chosen service and configuration support cross-Region replication.",
    },
    highlights: { "pt-BR": ["recuperação de desastres","áreas geográficas distintas"], en: ["disaster recovery","separate geographic areas"] },
  },
  17: {
    en: {
      prompt: "An application on an Amazon EC2 instance needs AWS API access. Which TWO benefits does an IAM role delivered through the instance profile provide compared with storing long-term access keys in the application?",
      options: {
        A: ["Role credentials are permanent","Role credentials expire and are replaced automatically for the instance profile."],
        B: ["The application can use temporary credentials without storing long-term access keys.","Role-based credentials remove the need to embed long-term keys in application code or configuration."],
        C: ["The role requires the team to distribute a static key to each instance.","EC2 supplies temporary role credentials through the instance profile. The application can use a supported credential provider."],
        D: ["A single EC2 instance profile can contain several IAM roles.","An EC2 instance profile contains one IAM role. Separate role sessions can be designed for other access needs."],
        E: ["The team can manage permissions through role policies and rely on automatic credential renewal.","A role provides a central place to manage permissions for instances that use it, and its temporary credentials are automatically refreshed."],
      },
      note: "The instance profile contains one IAM role. Applications on the instance receive temporary credentials for that role, and AWS refreshes them. Permissions for instances that use the same role can be managed through its policies.",
    },
    highlights: { "pt-BR": ["acessar APIs da AWS","perfil da instância","chaves de acesso de longo prazo"], en: ["AWS API access","instance profile","long-term access keys"] },
  },
  18: {
    en: {
      prompt: "Which statement about S3 Cross-Region Replication (CRR) between general-purpose buckets is correct?",
      options: {
        A: ["The source and destination buckets can be owned by the same AWS account or by different AWS accounts.","CRR works within one account or across accounts when the replication role and destination permissions allow it."],
        B: ["Both source and destination S3 buckets must have versioning disabled.","Replication requires versioning enabled on both buckets so S3 can track the relevant object versions."],
        C: ["The source S3 bucket owner must have the source and destination AWS Regions disabled for their account.","The source account needs both Regions enabled. The destination account needs its destination Region enabled."],
        D: ["The source and destination S3 buckets cannot be in different AWS Regions.","CRR is used for buckets in different Regions. Same-Region Replication is a separate configuration."],
      },
      note: "CRR copies eligible objects asynchronously between general-purpose buckets in different AWS Regions. Both buckets need versioning, and their owners must have the required Regions enabled.",
    },
    highlights: { "pt-BR": ["replicação entre regiões","buckets de uso geral"], en: ["Cross-Region Replication","general-purpose buckets"] },
  },
  19: {
    en: {
      prompt: "Which statement about Availability Zones and the VPC subnets placed in them is INCORRECT?",
      options: {
        A: ["AZs in a Region have high-throughput, low-latency, redundant network connections.","The redundant network allows low-latency communication between zones in the Region."],
        B: ["AZs are physically separated within an AWS Region.","Physical separation helps isolate failures while keeping the zones within the same geographic Region."],
        C: ["Each AZ is designed as an independent failure zone.","AWS uses separate infrastructure for each zone to reduce correlated failures."],
        D: ["Each subnet in a VPC is mapped to all AZs in the Region.","A subnet belongs to a single Availability Zone. A VPC needs separate subnets to place resources in multiple zones."],
      },
      note: "A Region groups multiple physically separate Availability Zones connected by redundant networks. A VPC can span the Region, while each subnet belongs to one Availability Zone.",
    },
    highlights: { "pt-BR": ["zonas de disponibilidade","INCORRETA"], en: ["Availability Zones","INCORRECT"] },
  },
  20: {
    en: {
      prompt: "A company stores files in Amazon S3 Standard and serves them over the public internet. Which two listed charges can apply? (Select TWO.)",
      options: {
        A: ["Minimum capacity charge per object","A storage-class minimum object size applies to some other storage classes, such as S3 Standard-IA."],
        B: ["Ordinary inbound internet data transfer","Ordinary inbound transfer is generally free. Optional services such as Transfer Acceleration can add charges."],
        C: ["Per GB-month storage fee","The amount kept in S3 Standard and the length of time it is stored contribute to the storage charge."],
        D: ["Outbound internet data transfer","Outbound transfer can be a separate charge after applicable free allowances."],
        E: ["Storage-class retrieval fee","S3 Standard does not apply a storage-class retrieval fee. Request and outbound transfer charges are separate."],
      },
      note: "S3 Standard bills stored capacity in GB-months and can charge for outbound internet data beyond applicable allowances. GET and PUT request charges can also apply. This question treats request charges separately from storage-class retrieval fees.",
    },
    highlights: { "pt-BR": ["Amazon S3 Standard","internet pública"], en: ["Amazon S3 Standard","public internet"] },
  },
  21: {
    en: {
      prompt: "A company already has a dedicated AWS Direct Connect link and a private virtual interface. It needs that interface to reach several VPCs in different AWS Regions through their virtual private gateways. Which component should it use?",
      options: {
        A: ["Amazon CloudFront","CloudFront is a global content delivery network that serves content to viewers near edge locations."],
        B: ["AWS Direct Connect Gateway","The gateway associates the private virtual interface with supported virtual private gateways for VPCs in multiple Regions."],
        C: ["AWS Site-to-Site VPN","A Site-to-Site VPN establishes encrypted tunnels and can use private connectivity in supported designs. The component for the private virtual interface and its gateway associations is the Direct Connect gateway."],
        D: ["Inter-Region VPC Peering","Peering connects two VPCs. It does not extend an on-premises Direct Connect path from one peer to the other."],
      },
      note: "A Direct Connect gateway links a private virtual interface to supported virtual private gateways in different Regions. The dedicated link supplies connectivity, and the gateway lets the local network reach multiple VPCs over it.",
    },
    highlights: { "pt-BR": ["interface virtual privada","VPCs em regiões diferentes da AWS"], en: ["private virtual interface","VPCs in different AWS Regions"] },
  },
  22: {
    en: {
      prompt: "When creating Amazon EBS volumes for an EC2 instance, which volumes can use EBS encryption?",
      options: {
        A: ["Only root volumes can have encryption applied at launch time.","Encryption can apply to both the root and additional EBS volumes created during instance launch."],
        B: ["Only non-root volumes created from snapshots.","EBS supports encryption when creating an empty volume as well as when creating a volume from a snapshot."],
        C: ["Non-root volumes only.","The EBS root volume can also be encrypted."],
        D: ["Both non-root and root volumes.","The volume can use EBS encryption independently of whether it stores the operating system or other data."],
      },
      note: "Amazon EBS supports encryption for root and additional volumes using AWS KMS keys. Encryption by default affects newly created resources in the configured Region. To encrypt data from an existing unencrypted volume, the customer creates an encrypted snapshot copy or an encrypted replacement volume from a snapshot.",
    },
    highlights: { "pt-BR": ["criar volumes do Amazon EBS","criptografia do EBS"], en: ["creating Amazon EBS volumes","EBS encryption"] },
  },
  23: {
    en: {
      prompt: "An Amazon Aurora cluster has a writer in one Availability Zone and an Aurora Replica in another. The replica can take over when the writer fails. Which AWS Well-Architected pillar does this design illustrate?",
      options: {
        A: ["Performance efficiency","This pillar focuses on using computing resources efficiently to meet performance requirements. The scenario focuses on recovery after failure."],
        B: ["Cost optimization","Cost optimization addresses achieving business outcomes at an appropriate cost. The replica here is configured for failover."],
        C: ["Security","Security focuses on protecting systems and data. Promoting a replica after an outage addresses availability."],
        D: ["Reliability","Failover helps the workload recover from failure and continue performing its intended function."],
      },
      note: "Aurora can promote a reader in another Availability Zone when the writer becomes unavailable. The individual DB instances each run in one zone. The cluster spans zones and its storage is replicated across zones.",
    },
    highlights: { "pt-BR": ["réplica do Aurora em outra","assumir as gravações"], en: ["Aurora Replica in another","take over when the writer fails"] },
  },
  24: {
    en: {
      prompt: "A company keeps an EC2 instance running all day for a short processing job triggered by a few unpredictable events. Which change could reduce the cost of idle compute if the job fits the target service limits?",
      options: {
        A: ["Deploy resources with AWS CloudFormation","CloudFormation can reproduce the infrastructure from a template. A template deploying the same always-running instance leaves that compute cost unchanged."],
        B: ["Choose the fastest EC2 instance to ensure performance","Select instance resources based on measured demand and performance requirements. A faster always-running instance can still incur idle costs."],
        C: ["Run the short job as an event-triggered AWS Lambda function.","For supported workloads with sparse invocations, Lambda can bill by requests and execution duration instead of requiring a running instance throughout the day."],
        D: ["Provision extra EC2 capacity in advance to allow for growth.","Keeping more instances ready increases the baseline of idle compute. Dynamic scaling or event-triggered compute aligns capacity more closely with demand."],
      },
      note: "For work that runs briefly and infrequently, pay-per-invocation compute can remove the cost of an idle instance. Compare request volume, execution duration, memory, and any related service charges before choosing a design.",
    },
    highlights: { "pt-BR": ["ligada o dia todo","tarefa curta","poucos eventos imprevisíveis"], en: ["running all day","short processing job","few unpredictable events"] },
  },
  25: {
    en: {
      prompt: "An application runs in multiple Availability Zones in one AWS Region. A load balancer directs requests to healthy targets, and the application can still serve requests after losing one zone. What does this design demonstrate?",
      options: {
        A: ["Being secure","Scatter across zones addresses availability. Security relies on controls such as access restrictions and protection of data."],
        B: ["Having global reach","The described deployment is within one Region. Global reach concerns how an application serves geographically distributed users."],
        C: ["Being highly available","Healthy targets in surviving zones can keep the application available after a loss of capacity in one zone."],
        D: ["Having elasticity","Elasticity is the ability to adjust capacity to demand. The scenario shows continued availability during loss of a zone."],
      },
      note: "Deploying across multiple zones and routing to healthy targets can maintain service availability through a zonal failure. This also requires the application dependencies and the remaining capacity to support traffic after the failure.",
    },
    highlights: { "pt-BR": ["várias zonas de disponibilidade","destinos íntegros","perder uma zona"], en: ["multiple Availability Zones","healthy targets","losing one zone"] },
  },
  26: {
    en: {
      prompt: "An RDS database has automated backups enabled. The team wants to restore it to a specific second before an accidental change, within the retention period and before the latest restorable time. Which feature should it use?",
      options: {
        A: ["Full backup","A full backup captures data at a backup point. Select point-in-time recovery to replay the available changes through the desired time."],
        B: ["Point-in-time recovery","This feature uses automated backups and transaction logs to reach the selected restorable second."],
        C: ["Restore a manual snapshot","Restoring a snapshot recovers its captured state. The snapshot alone does not select an arbitrary later second."],
        D: ["Incremental backup","Incremental backups capture changes since a previous backup. Selecting a second within retention is the role of point-in-time recovery."],
      },
      note: "Point-in-time recovery combines automated backups with transaction logs to restore a new DB instance to a chosen second within the available window. RDS typically uploads the logs every five minutes, which affects the latest time available for restore.",
    },
    highlights: { "pt-BR": ["segundo específico","dentro da retenção","horário mais recente disponível"], en: ["specific second","retention period","latest restorable time"] },
  },
  27: {
    en: {
      prompt: "What role does an internet gateway attached to a VPC play?",
      options: {
        A: ["It's a bastion host for inbound management connections","A bastion host is a management host. An internet gateway acts as a network route target."],
        B: ["Provides direct internet access for EC2 instances in private subnets.","A private subnet has no direct route to an internet gateway. IPv4 outbound access can use a public NAT gateway as an intermediary."],
        C: ["Enables internet communication for suitably configured instances in public subnets.","A public subnet has a route to the gateway. Eligible addresses and network rules also determine whether traffic can flow."],
        D: ["It's used for making VPN connections to a VPC","AWS Site-to-Site VPN terminates at a supported VPN target, such as a virtual private gateway or a transit gateway."],
      },
      note: "An internet gateway is a route target that supports internet traffic for eligible VPC resources. A resource in a public subnet also needs a routable IP address, and the traffic must be permitted by applicable network rules.",
    },
    highlights: { "pt-BR": ["gateway da internet","associado a uma VPC"], en: ["internet gateway","attached to a VPC"] },
  },
  28: {
    en: {
      prompt: "Which service provides a managed in-memory cache for eventually consistent reads from Amazon DynamoDB tables?",
      options: {
        A: ["Amazon Simple Queue Service (SQS)","SQS holds messages until consumers receive them. It supports decoupling services through queues."],
        B: ["Amazon DynamoDB Accelerator (DAX)","DAX caches eligible read results in memory so repeated reads can be served from the cache."],
        C: ["Amazon Elastic File System (EFS)","EFS provides a managed file system for workloads that need shared files."],
        D: ["AWS Key Management Service (KMS)","KMS manages cryptographic keys and performs supported cryptographic operations."],
      },
      note: "DynamoDB Accelerator (DAX) can reduce latency for repeated eventually consistent reads when the requested data is cached. A miss can require a request to DynamoDB, and strongly consistent reads bypass the cache.",
    },
    highlights: { "pt-BR": ["cache gerenciado em memória","leituras com consistência eventual"], en: ["in-memory cache","eventually consistent reads"] },
  },
  29: {
    en: {
      prompt: "How are Amazon VPC subnets related to Availability Zones?",
      options: {
        A: ["Subnets contain one or more Availability Zones.","An Availability Zone is a location that can host resources in a subnet. The subnet itself is a network segment."],
        B: ["You can create one or more subnets within each Availability Zone.","Multiple nonoverlapping subnets can be placed in the same zone, subject to applicable limits."],
        C: ["Subnets span across multiple Availability Zones.","To place resources across zones, use a distinct subnet in each zone."],
        D: ["Each Availability Zone supports only one subnet per VPC.","A VPC can have several subnets in the same Availability Zone."],
      },
      note: "Each subnet is placed in one Availability Zone. A VPC can have several subnets in the same zone and subnets in other zones in its Region, subject to network ranges and applicable quotas.",
    },
    highlights: { "pt-BR": ["sub-redes da Amazon VPC","zonas de disponibilidade"], en: ["Amazon VPC subnets","Availability Zones"] },
  },
  30: {
    en: {
      prompt: "A company wants to share supported AWS resources, such as VPC subnets, with member accounts in an organizational unit. Which service should it use to create the resource share?",
      options: {
        A: ["AWS Resource Access Manager (AWS RAM)","AWS RAM creates and manages resource shares. VPC subnet sharing is one supported use within an AWS organization."],
        B: ["AWS Organizations","Organizations groups accounts into organizational units. AWS RAM uses that structure to target the recipients of a resource share."],
        C: ["AWS Service Catalog","Service Catalog shares portfolios of approved products. Sharing a VPC subnet uses a resource share in AWS RAM."],
        D: ["AWS Identity and Access Management (IAM)","IAM policies define permissions for principals and resources. A VPC subnet share is created through AWS RAM, with permissions to use the shared resource governed separately."],
      },
      note: "AWS RAM creates resource shares for supported types. With AWS Organizations integration, it can target organizational units or an entire organization. Some resources also support sharing with accounts outside the organization.",
    },
    highlights: { "pt-BR": ["compartilhar recursos compatíveis da AWS","unidade organizacional"], en: ["share supported AWS resources","organizational unit"] },
  },
  31: {
    en: {
      prompt: "Which AWS managed service authenticates connected devices and routes their messages to cloud applications or other devices?",
      options: {
        A: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides individually assigned virtual desktops."],
        B: ["AWS Transform MGN","AWS Transform MGN helps rehost servers in AWS. It replicates storage for migrations."],
        C: ["AWS IoT Core","Its device gateway, message broker, and rules let authenticated devices exchange messages with applications and AWS services."],
        D: ["AWS Directory Service","Directory Service offers managed directory options such as AWS Managed Microsoft AD, which are suited to directory-aware users and applications."],
      },
      note: "AWS IoT Core connects authorized devices and routes their messages. Its message broker allows applications and devices to publish or subscribe, and its rules can direct messages to other AWS services.",
    },
    highlights: { "pt-BR": ["autentica dispositivos conectados","encaminha suas mensagens"], en: ["authenticates connected devices","routes their messages"] },
  },
  32: {
    en: {
      prompt: "A team needs to collect server log files from Amazon EC2 instances and on-premises machines in one managed location, where operators can search and monitor the records. Which service meets this requirement?",
      options: {
        A: ["AWS CloudTrail","CloudTrail records account activity and API events. Application and operating system log files are collected separately."],
        B: ["Amazon CloudWatch Logs","It stores and monitors log events sent by sources such as the CloudWatch agent on EC2 instances and on-premises hosts."],
        C: ["Amazon Kinesis Data Streams","Kinesis Data Streams transports streaming records to consumers. CloudWatch Logs is designed to store and search operational log events."],
        D: ["AWS Config","AWS Config tracks resource configuration and evaluates it against rules. Operational server log files are handled in CloudWatch Logs."],
      },
      note: "Amazon CloudWatch Logs centralizes server log events. The CloudWatch agent can collect log files from appropriately configured EC2 instances and on-premises servers and send their events to CloudWatch Logs.",
    },
    highlights: { "pt-BR": ["arquivos de log","máquinas locais","pesquisar e monitorar"], en: ["server log files","on-premises machines","search and monitor"] },
  },
  33: {
    en: {
      prompt: "A commercial AWS customer has retained a legacy support plan during the transition to the newer plans. Which legacy plan offers technical assistance through support cases during business hours, without the phone and chat channels provided by higher tiers?",
      options: {
        A: ["AWS Developer Support","On the legacy Developer plan, technical assistance is handled through cases during business hours."],
        B: ["AWS Basic Support","Basic Support includes account and billing assistance and self-service resources. Technical case support is a feature of eligible paid plans."],
        C: ["AWS Enterprise Support","Enterprise Support offers technical assistance through multiple channels with around-the-clock coverage."],
        D: ["AWS Business Support+","Business Support+ provides 24/7 technical case support, including phone and chat. AWS introduced it as a commercial migration option for customers on legacy plans."],
      },
      note: "Developer Support is the legacy commercial plan with technical case support during business hours. AWS set January 1, 2027 as the end-of-support date for this and certain other commercial legacy plans. Developer Support remains available in AWS GovCloud (US).",
    },
    highlights: { "pt-BR": ["cliente comercial da AWS","plano de suporte legado","em horário comercial"], en: ["commercial AWS customer","legacy support plan","during business hours"] },
  },
  34: {
    en: {
      prompt: "Which self-service AWS portal lets customers download AWS compliance reports, such as PCI reports, and review or accept available agreements?",
      options: {
        A: ["AWS Compliance Center","This public site explains AWS compliance programs and provides guidance. The self-service access to controlled reports and agreements is in AWS Artifact."],
        B: ["AWS Artifact","Customers can obtain AWS compliance reports and manage available agreements through Artifact."],
        C: ["AWS Audit Manager","For supported existing customers, Audit Manager collects evidence for assessments of their AWS usage."],
        D: ["AWS Documentation","The documentation site publishes service guides and references. Artifact provides the reports and agreements in this scenario."],
      },
      note: "AWS Artifact offers on-demand access to AWS security and compliance reports and a catalog of agreements that customers can review or accept when eligible.",
    },
    highlights: { "pt-BR": ["portal de autoatendimento da AWS","relatórios de PCI","acordos disponíveis"], en: ["self-service AWS portal","PCI reports","available agreements"] },
  },
  35: {
    en: {
      prompt: "A company wants to run all its applications on a provider's shared cloud infrastructure without owning a data center. It wants elastic capacity and usage-based billing. Which cloud deployment model meets these requirements?",
      options: {
        A: ["Public cloud","A cloud provider operates a pool of infrastructure for multiple customers, with capacity and billing options suited to the stated demand."],
        B: ["Private cloud","This model dedicates a cloud environment to one organization. The environment can be hosted by the organization or a service provider."],
        C: ["Hybrid cloud","A hybrid model connects distinct environments, such as an existing on-premises infrastructure and cloud resources. The scenario calls for one shared provider environment."],
        D: ["On-premises deployment","An on-premises deployment keeps workloads in a locally operated environment. The scenario calls for resources on a provider's shared cloud infrastructure."],
      },
      note: "The public cloud provider operates the physical infrastructure and makes computing services available to many customers. The company can provision resources on demand and typically trade upfront hardware investment for usage-based operating costs.",
    },
    highlights: { "pt-BR": ["infraestrutura de nuvem compartilhada","capacidade elástica","cobrança conforme o uso"], en: ["shared cloud infrastructure","elastic capacity","usage-based billing"] },
  },
  36: {
    en: {
      prompt: "Which statements describe AWS Organizations consolidated billing? (Select TWO.)",
      options: {
        A: ["The management account pays charges for the member accounts.","Consolidated billing centralizes payment in the management account."],
        B: ["Each member account must always pay its own separate invoice.","The management account is responsible for consolidated payments. Invoice settings and seller of record can determine how invoices are grouped."],
        C: ["Eligible usage across member accounts can be combined for volume discounts.","AWS aggregates eligible usage when the service has tiered pricing. The resulting discount depends on the level of usage and the applicable pricing rules."],
        D: ["Member account administrators automatically lose the ability to manage resources in their accounts.","Resource administration continues under the permissions of each account and applicable organization policies. Consolidated billing governs payment and cost tracking."],
        E: ["Consolidated billing automatically creates a CloudTrail organization trail.","An organization trail can cover activity in member accounts when configured in CloudTrail. Its creation is independent of the consolidated billing feature."],
      },
      note: "The management account centralizes payment for member account charges. Eligible usage is combined for tiered pricing. Invoice configuration and sellers of record can affect how many invoices are issued. An organization trail is a separate CloudTrail configuration.",
    },
    highlights: { "pt-BR": ["faturamento consolidado","AWS Organizations"], en: ["AWS Organizations","consolidated billing"] },
  },
  37: {
    en: {
      prompt: "A developer has a supported application packaged in a ZIP or WAR file. Which service can accept the bundle and provision a web application environment, including compute, load balancing, and scaling?",
      options: {
        A: ["AWS CodeCommit","CodeCommit is a managed Git repository service. Its current availability includes new customers, and its purpose is source control."],
        B: ["Amazon ECS","Amazon ECS schedules container tasks from container images. A ZIP or WAR source bundle for a managed web environment fits the Elastic Beanstalk workflow."],
        C: ["AWS Elastic Beanstalk","It receives supported source bundles and sets up the compute and associated components for the application environment."],
        D: ["AWS CodeDeploy","CodeDeploy can deploy a packaged revision to deployment targets. The provisioning of an entire managed web application environment is the capability being tested here."],
      },
      note: "Elastic Beanstalk accepts an application source bundle for a supported platform. It provisions and manages the environment, including services such as Amazon EC2, Elastic Load Balancing, and Auto Scaling when the selected environment uses them.",
    },
    highlights: { "pt-BR": ["arquivo ZIP ou WAR","provisionar um ambiente web"], en: ["ZIP or WAR file","provision a web application environment"] },
  },
  38: {
    en: {
      prompt: "Which AWS tools give administrators direct access to IAM operations for managing IAM users, groups, and roles? (Select TWO.)",
      options: {
        A: ["AWS Management Console","The IAM console offers views and operations for managing users, groups, policies, and roles when the administrator is authorized."],
        B: ["Amazon WorkSpaces Personal","WorkSpaces Personal provides a hosted desktop. From that desktop, an administrator still uses an interface such as the IAM console or AWS CLI to manage IAM identities."],
        C: ["Amazon CloudWatch API","The CloudWatch API is for monitoring resources and applications. IAM operations are exposed through IAM interfaces."],
        D: ["AWS Command Line Interface (AWS CLI)","The AWS CLI exposes IAM commands for authorized identities to manage users, groups, and roles."],
        E: ["Amazon EC2 console alone","The EC2 console manages EC2 resources and can associate existing IAM roles with instances. IAM identity administration takes place in the IAM interface."],
      },
      note: "Administrators can manage IAM identities in the IAM section of the AWS Management Console or with IAM commands in the AWS CLI. In both cases, the actions available depend on the credentials and permissions used.",
    },
    highlights: { "pt-BR": ["acesso direto a operações do IAM","usuários, grupos e funções"], en: ["direct access to IAM operations","users, groups, and roles"] },
  },
  39: {
    en: {
      prompt: "A company has eligible software licenses tied to physical server sockets or cores. Which Amazon EC2 offering provides visibility into the underlying host and control over instance placement so the company can apply those license terms?",
      options: {
        A: ["Reserved Instances","Reserved Instances are a billing discount for matching EC2 usage, and zonal reservations can also reserve capacity. The host information in the scenario is provided by Dedicated Hosts."],
        B: ["On-Demand Instances on shared hardware","On-Demand usage charges for compute consumption. Shared tenancy does not give this customer control over a particular physical host."],
        C: ["Dedicated Hosts","A Dedicated Host allocates a physical server for the customer's use and exposes attributes and placement controls that can help meet eligible server-bound licensing terms."],
        D: ["Spot Instances","Spot Instances use spare EC2 capacity at a discount and can be interrupted. Host-level license placement control is the property being tested here."],
      },
      note: "Dedicated Hosts expose host identifiers and physical attributes and offer instance placement control. Eligibility to bring a license depends on the license terms and the supported instance configuration.",
    },
    highlights: { "pt-BR": ["soquetes ou núcleos de servidores físicos","controle sobre o posicionamento das instâncias"], en: ["physical server sockets or cores","control over instance placement"] },
  },
  40: {
    en: {
      prompt: "Which Amazon Route 53 feature evaluates application endpoints periodically and can use their health status in a DNS failover policy?",
      options: {
        A: ["Using Route 53 health checks","Health checks supply status that Route 53 can use when deciding which endpoint to return in a DNS failover response."],
        B: ["Using DNS lookups alone","A DNS lookup retrieves records for a name. A Route 53 health check evaluates the condition of the application endpoint."],
        C: ["Using the Route 53 API only to list DNS records","Listing records shows their configuration. The Route 53 API also provides a distinct operation to create the health check described in the scenario."],
        D: ["Using a CloudWatch dashboard without a Route 53 health check","A CloudWatch dashboard presents monitored data. A CloudWatch alarm can inform a configured Route 53 health check, which is a separate resource used by the DNS policy."],
      },
      note: "A Route 53 health check can evaluate an endpoint directly, use the health of other checks, or monitor the state of a CloudWatch alarm. Supported DNS routing policies can use the resulting health status.",
    },
    highlights: { "pt-BR": ["avalia periodicamente os endpoints da aplicação","política de failover de DNS"], en: ["evaluates application endpoints periodically","DNS failover policy"] },
  },
  41: {
    en: {
      prompt: "A developer wants to declare AWS resources in a template and create, update, or delete them together as a stack. Which AWS service provides this capability?",
      options: {
        A: ["AWS CloudFormation","CloudFormation manages stacks of related resources described in a template."],
        B: ["AWS Elastic Beanstalk","Elastic Beanstalk provisions a managed environment for a supplied application. CloudFormation handles templates for independently defined stacks."],
        C: ["AWS CodeDeploy","CodeDeploy automates release of application revisions to supported deployment targets. The collection in this scenario is an infrastructure stack."],
        D: ["Jenkins","Jenkins automates build and delivery workflows and can invoke provisioning tools. CloudFormation is the AWS service that manages the stack."],
      },
      note: "CloudFormation reads a declarative template, resolves resource dependencies, and manages the collection as a stack. Keeping the template under version control can make deployments repeatable.",
    },
    highlights: { "pt-BR": ["declarar recursos da AWS em um modelo","como uma pilha"], en: ["declare AWS resources in a template","as a stack"] },
  },
  42: {
    en: {
      prompt: "Which are benefits of using AWS Lambda to run an event-driven function? (Select TWO.)",
      options: {
        A: ["No servers to manage","AWS runs and maintains the underlying compute infrastructure for customer functions."],
        B: ["Ability to choose and patch any guest operating system","The team chooses a supported runtime or supplies a compatible custom runtime or image. AWS operates the underlying execution infrastructure."],
        C: ["Automatic horizontal scaling through concurrent invocations","Lambda can create additional execution environments as concurrent demand increases, within regional quotas and scaling limits."],
        D: ["Automatic durable disk snapshots of each function’s temporary files","Function storage options depend on configuration. SnapStart snapshots initialized execution state to accelerate startup, whose purpose differs from durable backups of temporary files."],
        E: ["The managed AWS Lambda service is open source","AWS operates Lambda as a managed cloud service. Functions can use open-source runtimes and packages where supported."],
      },
      note: "Lambda manages the underlying servers and can run invocations concurrently as request volume increases. Concurrency and scaling are subject to quotas. SnapStart, where available, reuses initialized execution state to improve startup performance.",
    },
    highlights: { "pt-BR": ["AWS Lambda","função acionada por eventos"], en: ["AWS Lambda","event-driven function"] },
  },
  43: {
    en: {
      prompt: "Which AWS service stores data as objects within buckets, using an object key to identify each object within the bucket?",
      options: {
        A: ["Amazon DynamoDB","A primary key identifies an item within a DynamoDB table."],
        B: ["Amazon EFS","EFS stores files and directories in a managed file system."],
        C: ["Amazon EBS","EBS provides block volumes. An instance can use an attached volume for a file system."],
        D: ["Amazon S3","An S3 bucket holds objects, and an object key identifies an object within that bucket."],
      },
      note: "An S3 object contains data and metadata. Its key identifies it within the bucket. When versioning is enabled, a version ID distinguishes versions of the same key.",
    },
    highlights: { "pt-BR": ["objetos em buckets","chave para identificar cada objeto"], en: ["objects within buckets","object key"] },
  },
  44: {
    en: {
      prompt: "Which DynamoDB feature uses a dedicated in-memory cache cluster for eventually consistent reads and forwards strongly consistent reads to DynamoDB without caching the results?",
      options: {
        A: ["Amazon CloudFront","CloudFront can cache HTTP responses at edge locations as a content delivery network."],
        B: ["Amazon EFS","EFS provides a managed file system. The scenario asks for a read cache for the DynamoDB API."],
        C: ["Amazon DynamoDB Accelerator (DAX)","DAX can answer eligible eventually consistent reads from its in-memory caches."],
        D: ["Amazon ElastiCache","ElastiCache offers a separate integration for DynamoDB through a serverless Valkey cache. That integration can populate its cache with the result of a strongly consistent read."],
      },
      note: "DAX has item and query caches. An eligible eventually consistent read can return from cache when the data is present. DAX passes strongly consistent reads through to DynamoDB.",
    },
    highlights: { "pt-BR": ["cluster dedicado de cache em memória","leituras com consistência eventual"], en: ["dedicated in-memory cache cluster","eventually consistent reads"] },
  },
  45: {
    en: {
      prompt: "A team distributes static video files to a global audience. It wants managed object storage as the origin and a content delivery network (CDN) that can cache the files near viewers. Which two AWS services fill these roles? (Select TWO.)",
      options: {
        A: ["Amazon CloudFront","CloudFront fulfills the CDN role and can deliver cacheable video files from edge locations."],
        B: ["Amazon S3","A bucket holds video objects and can serve as the origin for a CloudFront distribution."],
        C: ["Amazon ElastiCache","ElastiCache caches application data in memory. The scenario requires object storage and edge distribution."],
        D: ["Amazon WorkSpaces Applications","This service streams desktop applications to users. The content in the scenario consists of static video files served by a CDN."],
        E: ["Amazon ECS","ECS orchestrates containers. The pair requested here consists of managed object storage and a CDN."],
      },
      note: "Amazon S3 stores the video objects. CloudFront fetches the objects from S3 and can serve cached copies near viewers according to the distribution's cache behavior.",
    },
    highlights: { "pt-BR": ["armazenamento de objetos gerenciado como origem","rede de distribuição de conteúdo (CDN)"], en: ["object storage as the origin","content delivery network (CDN)"] },
  },
  46: {
    en: {
      prompt: "A company wants to hire a third-party firm to design, deploy, and operate AWS workloads. Which AWS directory helps customers find firms offering these services?",
      options: {
        A: ["AWS Technical Account Manager","A TAM provides guidance and coordinates support for eligible customers. Partner Solutions Finder is the directory in the scenario."],
        B: ["AWS Business Development Manager","Business development is a commercial role. Partner Solutions Finder lists AWS partner firms."],
        C: ["AWS Partner Solutions Finder","Customers can search for AWS Partners offering consulting, implementation, and managed operations services."],
        D: ["AWS Training and Certification","The training program develops and validates skills. Customers can use the partner directory to find firms for delivery and operations."],
      },
      note: "AWS Partner Solutions Finder helps customers find AWS Partners with relevant experience. Consulting and managed operations firms participate in the AWS Partner Network through paths such as the Services Path.",
    },
    highlights: { "pt-BR": ["consultoria externa","projetar, implantar e operar"], en: ["third-party firm","design, deploy, and operate"] },
  },
  47: {
    en: {
      prompt: "Which Amazon S3 feature lets you define rules to transition eligible objects between storage classes when they reach a specified age?",
      options: {
        A: ["S3 Intelligent-Tiering","Intelligent-Tiering moves objects between access tiers within one storage class based on access patterns. Lifecycle rules can specify age-based transitions between storage classes."],
        B: ["S3 Lifecycle","A lifecycle rule can transition qualifying objects after the configured number of days."],
        C: ["S3 Glacier Flexible Retrieval","This archival storage class can be the destination of a transition defined in S3 Lifecycle."],
        D: ["S3 Replication","Replication copies eligible objects to a destination bucket. Lifecycle manages transitions for objects covered by its rules."],
      },
      note: "S3 Lifecycle rules can transition or expire qualifying objects. The timing and availability of a transition depend on the rule and the storage classes involved.",
    },
    highlights: { "pt-BR": ["transferir objetos elegíveis","idade especificada"], en: ["transition eligible objects","specified age"] },
  },
  48: {
    en: {
      prompt: "Which AWS interface shows events and scheduled changes that may affect your account's AWS resources, including affected resources and recommended actions when available?",
      options: {
        A: ["AWS Shield","Shield provides managed DDoS protection for supported AWS resources."],
        B: ["Amazon Inspector","Inspector assesses supported workloads for software vulnerabilities and unintended network exposure."],
        C: ["AWS Health Dashboard","The account health view displays AWS Health events, including affected resources and guidance where available."],
        D: ["AWS Trusted Advisor","Trusted Advisor reviews AWS usage through checks and recommends improvements. AWS Health provides the account event view."],
      },
      note: "The signed-in account health view in AWS Health Dashboard shows relevant events and scheduled changes. Event details can include affected resources and recommended actions.",
    },
    highlights: { "pt-BR": ["eventos e mudanças programadas","recursos da sua conta"], en: ["events and scheduled changes","your account's AWS resources"] },
  },
  49: {
    en: {
      prompt: "A company with AWS Enterprise Support runs a public website on supported AWS resources. It wants managed DDoS protection and specialist assistance from the Shield Response Team during a DDoS event. Which subscription meets both requirements?",
      options: {
        A: ["AWS Shield Advanced","The subscription provides enhanced DDoS protection and, with qualifying AWS Support, access to the specialist team."],
        B: ["Amazon GuardDuty","GuardDuty monitors AWS accounts and supported workloads for suspicious activity and generates findings."],
        C: ["AWS Firewall Manager","Firewall Manager centralizes security policies across accounts and can apply policies for Shield Advanced protections."],
        D: ["AWS Web Application Firewall","AWS WAF inspects web requests and can mitigate some application-layer floods. The Shield Advanced subscription with eligible support includes access to the specialist team."],
      },
      note: "Shield Advanced adds enhanced DDoS protection to supported resources. With an eligible support plan such as Business Support+, Enterprise Support, or Unified Operations, a subscriber can engage the Shield Response Team.",
    },
    highlights: { "pt-BR": ["proteção gerenciada contra DDoS","assistência especializada"], en: ["managed DDoS protection","specialist assistance"] },
  },
  50: {
    en: {
      prompt: "For a new AWS account in a standard commercial Region, which currently offered support plan has the lowest published monthly minimum among the plans that allow unlimited technical support cases?",
      options: {
        A: ["AWS Enterprise Support","Enterprise Support offers unlimited technical cases and has a higher minimum monthly price than Business Support+."],
        B: ["AWS Unified Operations","Unified Operations includes technical case support and has a higher monthly minimum than Business Support+."],
        C: ["AWS Business Support+","It has the lowest published minimum among the available commercial options with unlimited technical support cases."],
        D: ["AWS Basic Support","Basic includes account and billing assistance. The requirement here is unlimited technical support cases."],
      },
      note: "Business Support+ has the lowest published monthly minimum among currently offered commercial plans with unlimited technical cases. Basic supports account and billing questions. Developer Support is a legacy option in commercial Regions, and availability differs in AWS GovCloud (US).",
    },
    highlights: { "pt-BR": ["nova conta da AWS","menor preço mínimo mensal publicado","chamados técnicos ilimitados"], en: ["new AWS account","lowest published monthly minimum","unlimited technical support cases"] },
  },
  51: {
    en: {
      prompt: "A team needs a managed HTTP API that receives client requests and invokes serverless functions to run business logic. Which two AWS services provide the API entry point and the function runtime? (Select TWO.)",
      options: {
        A: ["Amazon DynamoDB","DynamoDB is a managed database that can store application state. The roles tested are the API endpoint and function runtime."],
        B: ["Amazon EFS","EFS provides a file system that compatible workloads, including configured Lambda functions, can access."],
        C: ["AWS Lambda","Lambda runs the function code when invoked, for example through an API Gateway integration."],
        D: ["AWS Step Functions","Step Functions coordinates the steps of a workflow and can be invoked from an API. The scenario asks for the API endpoint and the function runtime."],
        E: ["Amazon API Gateway","API Gateway supplies the HTTP endpoint and can route a matching request to a Lambda function."],
      },
      note: "API Gateway can receive HTTP requests and invoke a Lambda function. API Gateway provides the API endpoint, and Lambda runs the function code.",
    },
    highlights: { "pt-BR": ["API HTTP gerenciada","funções sem servidor"], en: ["managed HTTP API","serverless functions"] },
  },
  52: {
    en: {
      prompt: "Which capabilities are offered as products directly within Amazon Lightsail? (Select TWO.)",
      options: {
        A: ["Managed MySQL database","Lightsail managed database plans include MySQL and PostgreSQL support."],
        B: ["Serverless functions","AWS Lambda provides the managed execution environment for functions."],
        C: ["Virtual private server","Lightsail instances are virtual servers with predefined plans and image options."],
        D: ["Managed shared NFS file system","Lightsail offers block storage disks and object storage. Amazon EFS provides a managed shared NFS file system."],
        E: ["Managed NoSQL database","Lightsail managed database offerings are relational. Amazon DynamoDB is a managed NoSQL database service from AWS."],
      },
      note: "Lightsail combines virtual instances, managed relational databases, and other resources such as block storage disks and object buckets in a simplified interface.",
    },
    highlights: { "pt-BR": ["produtos do próprio","Amazon Lightsail"], en: ["offered as products","Amazon Lightsail"] },
  },
  53: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which task is handled by AWS?",
      options: {
        A: ["Applying bucket policies to share Amazon S3 data","Customers configure policies that determine which identities can access their bucket data."],
        B: ["Installing firmware updates on AWS physical host servers","AWS operates the physical hosts and is responsible for maintaining and securing them."],
        C: ["Selecting encryption settings for a customer's Amazon EBS volume","Customers select encryption settings and an eligible key. EBS performs encryption according to the applicable configuration."],
        D: ["Adding firewall rules to security groups and network ACLs","Customers define which traffic to allow for the resources and subnets they control."],
      },
      note: "AWS maintains the physical servers running its services. Customers decide how to configure protection for their data and resources within the service's options.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","executada pela AWS"], en: ["Shared Responsibility Model","handled by AWS"] },
  },
  54: {
    en: {
      prompt: "A company needs continuous block-level replication of on-premises and cloud servers to a low-cost staging area in AWS. Which managed service can launch recovery instances after a disruption?",
      options: {
        A: ["AWS Elastic Disaster Recovery","It prepares continuous copies of disks and allows customers to start recovery instances when needed."],
        B: ["AWS Backup","It manages backup and restore policies for supported resources. Continuous replication of source disks into a staging area is the pattern described by Elastic Disaster Recovery."],
        C: ["Amazon S3 Glacier storage classes","Glacier storage classes store archive objects with retrieval options that vary by class."],
        D: ["Amazon RDS","RDS operates relational databases and provides backup and recovery options for those databases."],
      },
      note: "AWS Elastic Disaster Recovery replicates source server data to a staging area. For a drill or incident, the service can start Amazon EC2 recovery instances from the replica.",
    },
    highlights: { "pt-BR": ["replicar continuamente, em nível de bloco","área de preparação de baixo custo"], en: ["continuous block-level replication","low-cost staging area"] },
  },
  55: {
    en: {
      prompt: "Which AWS service can distribute incoming application traffic across healthy Amazon EC2 targets in several enabled Availability Zones?",
      options: {
        A: ["Elastic Load Balancing","Load balancers route traffic to registered targets according to the configured rules and health checks."],
        B: ["Amazon CloudFront","CloudFront delivers content from points of presence and can use a load balancer as an origin."],
        C: ["Amazon DynamoDB","DynamoDB stores and queries items as a managed NoSQL database."],
        D: ["Amazon ElastiCache","ElastiCache accelerates data operations by providing in-memory storage."],
      },
      note: "Elastic Load Balancing uses health checks to send new connections to available targets. Distributing targets across zones helps keep the application accessible when some targets fail.",
    },
    highlights: { "pt-BR": ["distribuir o tráfego","destinos íntegros do Amazon EC2"], en: ["distribute incoming application traffic","healthy Amazon EC2 targets"] },
  },
  56: {
    en: {
      prompt: "Which AWS managed registry can store Docker-compatible and OCI container images for Amazon ECS tasks?",
      options: {
        A: ["Amazon Elastic Container Service (Amazon ECS)","ECS orchestrates tasks that run images published to a supported registry."],
        B: ["AWS CodeArtifact","CodeArtifact provides repositories for software package formats and application development dependencies."],
        C: ["Amazon Simple Storage Service (Amazon S3)","S3 stores objects. ECR is the AWS offering that exposes the image registry interface supported by ECS."],
        D: ["Amazon Elastic Container Registry (Amazon ECR)","ECR is a managed registry that supports Docker and OCI images."],
      },
      note: "Amazon ECR stores, manages, and serves images. When it launches a task, Amazon ECS can pull the ECR image specified in the task definition.",
    },
    highlights: { "pt-BR": ["registro gerenciado","imagens de contêiner"], en: ["managed registry","container images"] },
  },
  57: {
    en: {
      prompt: "Which of these services provides built-in best-practice checks with recommended actions for AWS cost optimization?",
      options: {
        A: ["AWS Trusted Advisor","The cost optimization category provides checks and recommended actions for eligible resources."],
        B: ["AWS Artifact","It makes security and compliance reports and agreements available."],
        C: ["Amazon Inspector","It identifies software vulnerabilities and network exposure in supported resources."],
        D: ["Amazon EventBridge","It receives events from compatible sources and routes them to configured targets."],
      },
      note: "Trusted Advisor flags opportunities, such as idle or underutilized resources, and recommends actions for evaluating them. The checks available depend on the support plan.",
    },
    highlights: { "pt-BR": ["verificações de boas práticas","otimizar custos"], en: ["best-practice checks","cost optimization"] },
  },
  58: {
    en: {
      prompt: "A Cloud Practitioner wants to find a deployable reference implementation for a common IT use case, including a deployment template and an implementation guide. Which AWS catalog should they use?",
      options: {
        A: ["Amazon CloudFront","CloudFront delivers content through a global edge network."],
        B: ["Deployable reference solutions in AWS Solutions Library","The catalog provides solutions with architectures, instructions, and deployable templates where available."],
        C: ["AWS Elastic Beanstalk","It provisions an environment for an application supplied by the team on a supported platform."],
        D: ["AWS Well-Architected Framework documentation","The framework provides criteria and best practices for evaluating an architecture."],
      },
      note: "AWS Solutions Library collects deployable solutions with architectures and instructions. Some guides include infrastructure templates that automate resource provisioning.",
    },
    highlights: { "pt-BR": ["implementação de referência pronta para implantação","modelo e guia de implementação"], en: ["deployable reference implementation","deployment template"] },
  },
  59: {
    en: {
      prompt: "A company places an AWS load balancer in front of healthy targets registered in multiple Availability Zones of one Region. Which two benefits does Elastic Load Balancing provide in this setup? (Select TWO.)",
      options: {
        A: ["Automatic disaster recovery to a separate AWS Region","A regional load balancer distributes traffic in the configured architecture. Recovery in another Region requires a recovery plan and additional routing resources."],
        B: ["Caching","CloudFront can serve requests from cached content at edge locations."],
        C: ["Elastic scaling of load-balancer capacity","Elastic Load Balancing responds to variations in traffic volume by scaling load-balancer capacity."],
        D: ["Automatic scaling of the number of registered EC2 instances","An EC2 Auto Scaling group can grow or shrink the fleet. The load balancer handles traffic distribution."],
        E: ["High availability through routing to healthy targets across enabled zones","Health checks help route traffic to available targets in other zones of the Region."],
      },
      note: "The load balancer adjusts its processing capacity as traffic changes. Routing to available targets across zones helps maintain application access during local failures.",
    },
    highlights: { "pt-BR": ["destinos íntegros","várias Zonas de Disponibilidade"], en: ["healthy targets","multiple Availability Zones"] },
  },
  60: {
    en: {
      prompt: "Which AWS service offers a family of managed file systems based on technologies such as Windows File Server, NetApp ONTAP, and OpenZFS?",
      options: {
        A: ["Amazon Elastic File System (EFS)","EFS provides an elastic shared file system that can be mounted using NFS."],
        B: ["Amazon Simple Storage Service (S3)","S3 stores objects in buckets. The family of file systems built on the technologies listed is Amazon FSx."],
        C: ["AWS Storage Gateway","Gateways integrate on-premises applications with AWS storage through interfaces supported by each gateway type."],
        D: ["Amazon FSx","The family offers managed file systems for Windows File Server, NetApp ONTAP, and OpenZFS, among other options."],
      },
      note: "Amazon FSx has managed offerings for different file systems. The choice depends on the technology, protocol, and features required by the application.",
    },
    highlights: { "pt-BR": ["família de sistemas de arquivos gerenciados","NetApp ONTAP"], en: ["family of managed file systems","NetApp ONTAP"] },
  },
  61: {
    en: {
      prompt: "Which Amazon EC2 artifact can be selected when launching an instance to supply a standardized operating system and initial software image?",
      options: {
        A: ["Amazon EC2 launch template","A launch template collects parameters such as the instance type and AMI identifier in a reusable configuration."],
        B: ["Amazon Machine Image (AMI)","The AMI is the image selected to supply the operating system and preinstalled software when launching the instance."],
        C: ["Amazon EBS volume","The volume provides block storage. An EBS-backed AMI can reference snapshots used to create the volumes."],
        D: ["EC2 Image Builder pipeline","An Image Builder pipeline can automate building and testing an AMI. The resulting image is selected at launch."],
      },
      note: "An AMI specifies the image used to launch an instance and includes information such as block device mappings. Multiple compatible instances can be launched from the same AMI.",
    },
    highlights: { "pt-BR": ["selecionado ao iniciar uma instância","sistema operacional padronizado"], en: ["selected when launching","standardized operating system"] },
  },
  62: {
    en: {
      prompt: "A company is using Migration Evaluator to estimate the cost of moving its on-premises compute workloads to AWS. Which input describes the current server capacity and helps identify appropriately sized EC2 instances?",
      options: {
        A: ["The number of end users in the company","User count can help estimate demand, while server inventory directly describes current capacity."],
        B: ["An inventory of the servers being assessed, including CPU and memory","Configuration and utilization per server help estimate suitable instance sizes."],
        C: ["The number of applications in the company","Application inventory helps scope the migration. Its count alone does not describe available compute and memory capacity."],
        D: ["The number of storage systems in the company","The analysis can use storage information too. A count of storage systems alone does not determine server capacity."],
      },
      note: "Migration Evaluator uses inventory and, when available, utilization metrics from the on-premises infrastructure. These data points help model sufficient capacity and estimate migration costs.",
    },
    highlights: { "pt-BR": ["capacidade atual dos servidores","tamanhos adequados de instâncias EC2"], en: ["current server capacity","appropriately sized EC2 instances"] },
  },
  63: {
    en: {
      prompt: "An application running on Amazon EC2 needs persistent files accessed through an operating system file system. Which choices provide either a shared NFS file system or an attachable block volume that the operating system can format? (Select TWO.)",
      options: {
        A: ["Amazon EFS","EFS provides a shared persistent file system with NFS access."],
        B: ["Amazon Lightsail object storage","The Lightsail object storage option uses buckets. The product also offers separate block storage disks."],
        C: ["Amazon SQS","SQS stores messages in queues for application processing."],
        D: ["AWS Lambda","It runs functions. It can use temporary storage and mount a supported file system provided by another service."],
        E: ["Amazon EBS","EBS provides persistent block volumes for EC2. The operating system can create a file system on the volume."],
      },
      note: "EFS provides a file system accessible over NFS. EBS provides a block device on which the operating system can create or mount a file system.",
    },
    highlights: { "pt-BR": ["sistema de arquivos NFS compartilhado","volume em blocos"], en: ["shared NFS file system","attachable block volume"] },
  },
  64: {
    en: {
      prompt: "In the context of Amazon CloudFront, what is an edge location?",
      options: {
        A: ["A VPC peering connection endpoint","Peering allows traffic between VPCs through configured routes."],
        B: ["A point of presence in the CloudFront content delivery network","The point of presence handles viewer requests and can serve cached content."],
        C: ["A public endpoint for Amazon S3","An S3 endpoint is an address for accessing the object storage service. S3 can provide a CloudFront content origin."],
        D: ["A virtual private gateway for VPN","A virtual private gateway is a connectivity component that can terminate the AWS side of a Site-to-Site VPN."],
      },
      note: "An edge location is a point of presence in the CloudFront network that receives viewer requests. When valid cached content exists, it can be served from that location.",
    },
    highlights: { "pt-BR": ["Amazon CloudFront","localização de borda"], en: ["Amazon CloudFront","edge location"] },
  },
  65: {
    en: {
      prompt: "Which AWS service runs application code as functions invoked by events, with AWS managing the execution servers?",
      options: {
        A: ["Amazon ECS","ECS orchestrates container tasks. Teams can use AWS Fargate capacity without managing task execution servers."],
        B: ["Amazon Lightsail","Lightsail combines offerings such as virtual servers, databases, and container services in a simplified interface."],
        C: ["Amazon EC2","EC2 provides instances for applications. In a self-managed setup, the team maintains the guest operating system and application."],
        D: ["AWS Lambda","It is the AWS service for executing event-invoked functions on managed infrastructure."],
      },
      note: "AWS Lambda runs functions in response to invocations and manages the execution infrastructure. Teams maintain the function code, permissions, and dependencies.",
    },
    highlights: { "pt-BR": ["funções invocadas por eventos","servidores de execução gerenciados pela AWS"], en: ["functions invoked by events","managing the execution servers"] },
  },
};
