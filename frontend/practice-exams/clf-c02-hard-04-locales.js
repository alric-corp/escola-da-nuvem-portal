// Conteúdo em inglês e destaques editoriais associados aos IDs do mesmo banco.
export const locales = {
  1: {
    en: {
      prompt: "The DevOps team at an IT company wants to centrally manage eligible servers in AWS and its on-premises data center. The team needs to collect software inventory, run commands, configure servers, and apply patches at scale. Which AWS service meets these requirements?",
      options: {
        A: ["AWS Service Catalog","Service Catalog distributes approved products for users to provision. Systems Manager supplies the tools for ongoing operating system inventory, commands, and patches."],
        B: ["AWS Config","AWS Config records the configuration of supported AWS resources and can evaluate compliance. The Systems Manager toolset covers operations on hosts."],
        C: ["AWS CloudFormation","A CloudFormation stack provisions resources from a template. Inventory and recurring patch operations on managed nodes are Systems Manager capabilities."],
        D: ["AWS Systems Manager","It provides tools to operate registered managed nodes in AWS and on-premises environments from a central service."],
      },
      note: "AWS Systems Manager brings operations together through tools such as Inventory, Run Command, State Manager, and Patch Manager. EC2 instances and eligible on-premises servers must be registered or configured as managed nodes.",
    },
    highlights: { "pt-BR": ["gerenciar de forma centralizada os servidores elegíveis","data center local","aplicar patches em escala"], en: ["centrally manage eligible servers","on-premises data center","apply patches at scale"] },
  },
  2: {
    en: {
      prompt: "A social media company runs a steady EC2 workload with predictable usage over the next year and also runs flexible jobs that can be interrupted. Which two purchasing choices are best suited to reduce cost for these two workloads? (Select two)",
      options: {
        A: ["Use Reserved Instances (RI) for ad-hoc jobs that can be interrupted","An RI is a term commitment. Interruptible and sporadic use is a better fit for discounted spare Spot capacity when available."],
        B: ["Use Reserved Instances (RI) to run applications with a predictable usage over the next one year","A one-year reservation can discount eligible EC2 usage throughout a stable year-long workload."],
        C: ["Use On-Demand Instances for ad-hoc jobs that can be interrupted","On-Demand avoids a long-term commitment. Spot offers a cost advantage when the job can handle capacity interruptions."],
        D: ["Use On-Demand Instances to run applications with a predictable usage over the next one year","Regular On-Demand rates buy pricing flexibility. A qualifying continually used instance can receive the RI discount throughout the commitment."],
        E: ["Use Spot Instances for ad-hoc jobs that can be interrupted","Spot provides discounted spare EC2 capacity for workloads that can pause or restart after interruptions."],
      },
      note: "A Reserved Instance discount can cover a stable baseline when the usage matches the reservation terms. EC2 Spot is a lower-priced option for flexible jobs designed to tolerate interruptions.",
    },
    highlights: { "pt-BR": ["uso previsível para o próximo ano","tarefas flexíveis que podem ser interrompidas","reduzir o custo"], en: ["predictable usage over the next year","jobs that can be interrupted","reduce cost"] },
  },
  3: {
    en: {
      prompt: "Which AWS entity enables you to privately connect your Amazon Virtual Private Cloud (Amazon VPC) to an Amazon Simple Queue Service (Amazon SQS) queue?",
      options: {
        A: ["VPC Gateway Endpoint","Gateway endpoints provide route-table based private access to S3 or DynamoDB. SQS uses an interface endpoint."],
        B: ["AWS Direct Connect","Direct Connect provides a dedicated network link between an external site and AWS. A workload already in the VPC can reach SQS privately through the interface endpoint."],
        C: ["VPC Interface Endpoint","The SQS interface endpoint uses PrivateLink with private IP addresses. The path to SQS does not require an internet gateway."],
        D: ["Internet Gateway","An internet gateway connects a VPC to the internet. SQS private access in this scenario uses an interface endpoint."],
      },
      note: "An interface VPC endpoint uses AWS PrivateLink and private network interfaces in selected subnets. It gives workloads in the VPC a private path to the SQS service API.",
    },
    highlights: { "pt-BR": ["acesse de forma privada","Amazon SQS"], en: ["privately connect","Amazon SQS"] },
  },
  4: {
    en: {
      prompt: "Which option provides a browser-based SSH terminal in the Amazon EC2 console for connecting to a supported Linux instance from macOS, Windows, or Linux?",
      options: {
        A: ["PuTTY","PuTTY is a local SSH client. The scenario calls for a terminal presented by the EC2 console in the browser."],
        B: ["SSH","SSH is the protocol used for the session. EC2 Instance Connect provides the AWS console interface that opens the terminal."],
        C: ["AWS Direct Connect","Direct Connect provides a network link to AWS. The browser terminal is provided separately by an EC2 connection method."],
        D: ["Amazon EC2 Instance Connect","This method can open an in-browser terminal from the EC2 console for a supported instance after the IAM and network requirements are met."],
      },
      note: "EC2 Instance Connect offers a browser-based terminal in the EC2 console for supported Linux instances when connectivity and IAM prerequisites are met. It uses SSH and allows access requests to be audited in CloudTrail.",
    },
    highlights: { "pt-BR": ["terminal SSH no navegador","console do Amazon EC2","instância Linux compatível"], en: ["browser-based SSH terminal","Amazon EC2 console","supported Linux instance"] },
  },
  5: {
    en: {
      prompt: "Under standard Amazon S3 rates, ignoring Free Tier benefits, which two items have no data transfer charge from S3 or to S3? (Select two)",
      options: {
        A: ["Data storage fee for objects stored in S3 Glacier","S3 Glacier storage classes have their own storage rates. Archiving reduces the rate without making the stored bytes free."],
        B: ["Data transferred in from the internet","Standard S3 pricing lists inbound internet data transfers at no transfer charge. An upload may still incur request and storage charges."],
        C: ["Data storage fee for objects stored in S3 Standard","S3 Standard bills for the amount of object storage held over time."],
        D: ["Data transferred out to an Amazon Elastic Compute Cloud (Amazon EC2) instance, when the instance is in the same AWS Region as the S3 bucket","S3 data transfer to EC2 in the same Region is listed without a data transfer charge. Other enabled resources or features may still incur separate charges."],
        E: ["Data transferred out to an Amazon Elastic Compute Cloud (Amazon EC2) instance in any AWS Region","The exemption for transfers from S3 to EC2 is limited to the same Region. Transfers between Regions can incur charges."],
      },
      note: "Amazon S3 does not charge for data transfer in from the internet or from S3 to EC2 in the same AWS Region under the stated pricing. Storage and requests are separate charges.",
    },
    highlights: { "pt-BR": ["tarifas padrão do Amazon S3","cobrança de transferência de dados"], en: ["standard Amazon S3 rates","no data transfer charge"] },
  },
  6: {
    en: {
      prompt: "The QA team at a company wants a tool/service that can provide access to different mobile devices with variations in firmware and Operating System versions. Which AWS service can address this use case?",
      options: {
        A: ["AWS Amplify","Amplify, in the Frontend Web and Mobile category of the official service list, provides tools to build and host applications. It does not provide a pool of real mobile devices for testing; that capability belongs to Device Farm."],
        B: ["AWS Elastic Beanstalk","Elastic Beanstalk deploys and operates supported application platforms. Device Farm supplies the pool of real devices for compatibility tests."],
        C: ["AWS CodePipeline","CodePipeline orchestrates release stages and can invoke external test actions. The mobile hardware pool is provided by Device Farm."],
        D: ["AWS Device Farm","A QA team can select available physical devices and OS versions to test its app. This service is supplementary to the current CLF-C02 scope."],
      },
      note: "AWS Device Farm offers a catalog of real mobile devices that a QA team can use for app tests and remote sessions. The available devices and versions depend on the catalog. The CLF-C02 guide lists this service outside the exam scope, so this item is supplementary practice.",
    },
    highlights: { "pt-BR": ["diferentes dispositivos móveis","firmware e de versão do sistema operacional"], en: ["different mobile devices","firmware and Operating System versions"] },
  },
  7: {
    en: {
      prompt: "Which AWS service adjusts the number of Amazon EC2 instances in an application fleet as demand changes, based on a scaling policy and the configured capacity limits?",
      options: {
        A: ["Network Load Balancer","An NLB distributes transport-layer traffic. The Auto Scaling group changes the number of instances available as targets."],
        B: ["Application Load Balancer","An ALB routes HTTP or HTTPS requests among targets. The linked Auto Scaling group handles scaling the fleet."],
        C: ["Amazon EC2 Auto Scaling","A scaling policy can cause the Auto Scaling group to launch or terminate instances as demand changes, within the configured bounds."],
        D: ["Multi-AZ deployment","Spreading instances across Availability Zones improves resilience to a zone failure. The scaling policy controls the number of instances."],
      },
      note: "An EC2 Auto Scaling group changes its desired capacity in response to a scaling policy within the specified minimum and maximum. A load balancer can distribute traffic to the registered targets.",
    },
    highlights: { "pt-BR": ["ajusta o número","conforme a demanda","política de escalabilidade"], en: ["adjusts the number","as demand changes","scaling policy"] },
  },
  8: {
    en: {
      prompt: "A cargo shipping company runs its CRM applications on Amazon EC2. Following a Regional disruption and traffic failover, users must be able to access a fully functional CRM immediately, even if it runs at reduced capacity for a time. Which disaster recovery strategy meets this requirement without running production traffic in both Regions?",
      options: {
        A: ["Multi-site active-active strategy","Active-active serves live production traffic from more than one Region. That continuous use adds cost and goes beyond the passive recovery requirement in the scenario."],
        B: ["Backup & Restore strategy","The recovery environment is restored or rebuilt after the event. That work must complete before the workload can accept requests."],
        C: ["Pilot Light strategy","Core components remain available, but application capacity needs to be started or deployed before traffic can be served."],
        D: ["Warm Standby strategy","A functional application stack is already running at smaller scale and can handle redirected requests while it is scaled up."],
      },
      note: "Warm standby maintains a running, reduced-capacity copy of the full workload in a recovery Region. It can already handle requests once traffic is redirected, while further scaling restores capacity.",
    },
    highlights: { "pt-BR": ["redirecionamento do tráfego","de imediato um CRM plenamente funcional","capacidade reduzida"], en: ["traffic failover","fully functional CRM immediately","reduced capacity"] },
  },
  9: {
    en: {
      prompt: "Which of the following are benefits of the AWS Web Application Firewall (AWS WAF)? (Select two)",
      options: {
        A: ["AWS Web Application Firewall (AWS WAF) can block all requests except the ones that you allow","A block default action and allow rules implement this behavior for traffic evaluated by AWS WAF."],
        B: ["AWS Web Application Firewall (AWS WAF) can check for the presence of SQL code that is likely to be malicious (known as SQL injection)","A SQL injection match statement can inspect a configured part of a request for likely malicious SQL patterns."],
        C: ["AWS Web Application Firewall (AWS WAF) offers dedicated support from the DDoS Response Team (DRT) and advanced reporting","Dedicated DDoS response from the Shield Response Team is associated with Shield Advanced and applicable support requirements."],
        D: ["AWS Web Application Firewall (AWS WAF) lets you monitor the HTTP and HTTPS requests that are forwarded to Amazon Route 53","Route 53 answers DNS queries. AWS WAF evaluates HTTP or HTTPS requests sent to supported entry points such as a CloudFront distribution or an Application Load Balancer."],
        E: ["AWS Web Application Firewall (AWS WAF) offers protection against all known infrastructure (Layer 3 and 4) attacks","AWS WAF focuses on application-layer requests. Shield supplies DDoS protections for the network and transport layers, with coverage defined by the selected protection and resource."],
      },
      note: "AWS WAF applies rules to HTTP and HTTPS requests for supported resources. It can use a block default for requests that do not match an allow rule and can inspect selected request components for likely signs of SQL injection.",
    },
    highlights: { "pt-BR": ["benefícios","AWS Web Application Firewall"], en: ["benefits","AWS Web Application Firewall"] },
  },
  10: {
    en: {
      prompt: "Which Amazon S3 storage classes charge no per-GB retrieval fee for ordinary reads or for Standard retrieval when an archive restore is required? (Select two)",
      options: {
        A: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","Standard-IA has a per-GB retrieval charge for data read from that class."],
        B: ["Amazon S3 Standard","The S3 Standard class has no fee for the volume retrieved. Standard request and data transfer pricing can still apply."],
        C: ["Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA)","The storage price for this single-AZ class is accompanied by a data retrieval charge."],
        D: ["Amazon S3 Intelligent-Tiering","Ordinary reads and Standard archive restores carry no per-GB retrieval fee. Optional expedited restores and monitoring are covered by separate pricing rules."],
        E: ["Amazon S3 Glacier Flexible Retrieval","Bulk retrieval is free, while Standard and Expedited retrieval can incur fees. The question asks specifically about Standard retrieval when restoring archived data."],
      },
      note: "S3 Standard has no per-GB retrieval charge. S3 Intelligent-Tiering also has no retrieval charge for regular access and the Standard and Bulk archive restore options. Expedited retrieval in the Intelligent-Tiering Archive Access tier can incur a charge.",
    },
    highlights: { "pt-BR": ["tarifa de recuperação por GB","leituras comuns","recuperação Standard"], en: ["no per-GB retrieval fee","ordinary reads","Standard retrieval"] },
  },
  11: {
    en: {
      prompt: "An e-commerce company wants to review AWS Payment Card Industry (PCI) compliance reports. Which AWS resource provides on-demand access to these reports?",
      options: {
        A: ["AWS Cost & Usage Report (AWS CUR)","This report publishes usage and billing data. PCI compliance reports are a different report category available in Artifact."],
        B: ["AWS Secrets Manager","Secrets Manager stores and manages credentials and other application secrets. Artifact provides audit documents."],
        C: ["AWS Artifact","Artifact offers customers self-service access to available AWS security and compliance reports, including PCI reports."],
        D: ["AWS Trusted Advisor","Trusted Advisor recommends improvements to a customer's AWS resources. Artifact is the catalog for formal AWS compliance reports."],
      },
      note: "AWS Artifact is a self-service source for AWS compliance reports, including relevant PCI reports, and selected online agreements. Those reports cover AWS controls and help customers gather evidence for their own assessments.",
    },
    highlights: { "pt-BR": ["conformidade com o Payment Card Industry (PCI)","acesso sob demanda"], en: ["Payment Card Industry (PCI) compliance reports","on-demand access"] },
  },
  12: {
    en: {
      prompt: "An organization runs a separate VPC for each business unit. It needs a dedicated connection from its on-premises data center to AWS and a central routing hub that connects the VPCs. Which two AWS services should it combine? (Select two)",
      options: {
        A: ["AWS Storage Gateway","Storage Gateway connects on-premises applications to AWS storage interfaces. The network routing hub and dedicated link in this scenario require networking services."],
        B: ["Internet Gateway","An internet gateway provides internet routing for a VPC. The requested combination includes a dedicated connection from the data center."],
        C: ["AWS Direct Connect","It supplies the dedicated access link from the on-premises network to AWS and works with a Direct Connect gateway for the Transit Gateway association."],
        D: ["AWS Transit Gateway","It centralizes routing between attached VPCs and the on-premises network reached through the Direct Connect association."],
        E: ["VPC peering connection","A peering connection links two VPCs directly. It does not provide transitive routing or let a peer use another peer's Direct Connect."],
      },
      note: "AWS Direct Connect provides the dedicated link from the data center to AWS. A Direct Connect gateway can associate with a Transit Gateway, which provides central routing to the attached VPCs.",
    },
    highlights: { "pt-BR": ["conexão dedicada","data center local","ponto central de roteamento"], en: ["dedicated connection","on-premises data center","central routing hub"] },
  },
  13: {
    en: {
      prompt: "Which of the following are native Amazon VPC networking components that you create within or attach to a VPC? (Select two)",
      options: {
        A: ["AWS Storage Gateway","Storage Gateway provides storage integration and may need network access. Native VPC components manage the VPC network itself."],
        B: ["Object","An S3 object is data and metadata stored in a bucket, identified by its object key. A VPC uses networking entities such as subnets and gateways."],
        C: ["API Gateway","API Gateway manages application APIs and can integrate with VPC workloads. It is a separate service from VPC networking resources."],
        D: ["Subnet","A subnet is a range of IP addresses within the VPC and belongs to one Availability Zone."],
        E: ["Internet Gateway","An internet gateway attaches to a VPC and can serve as a route target for internet traffic."],
      },
      note: "A subnet is an IP address range inside a VPC. An internet gateway is a VPC resource that can be attached to support routing between the VPC and the internet.",
    },
    highlights: { "pt-BR": ["componentes nativos de rede do Amazon VPC","dentro de uma VPC ou associados a ela"], en: ["native Amazon VPC networking components","within or attach to a VPC"] },
  },
  14: {
    en: {
      prompt: "Which options are serverless compute offerings that let you run code or containers without provisioning or managing the underlying servers? (Select two)",
      options: {
        A: ["Amazon Elastic Compute Cloud (Amazon EC2)","The EC2 instance model gives the customer a provisioned virtual machine and control of the guest operating system."],
        B: ["AWS Fargate","Fargate supplies compute capacity for container workloads in Amazon ECS or Amazon EKS. AWS operates the underlying servers."],
        C: ["AWS Lambda","Lambda runs functions on AWS-managed servers in response to events or direct invocations."],
        D: ["Amazon Lightsail virtual private server instances","Lightsail instances are virtual servers that the customer launches and operates. Lightsail container services are a distinct offering."],
        E: ["AWS Elastic Beanstalk","Elastic Beanstalk automates platform deployment and manages resources for the environment, including EC2 instances. Fargate and Lambda offer serverless runtime capacity."],
      },
      note: "Lambda runs functions on compute infrastructure managed by AWS. Fargate provides managed serverless capacity for container workloads on supported orchestration services.",
    },
    highlights: { "pt-BR": ["computação sem servidor","código ou contêineres","servidores subjacentes"], en: ["serverless compute offerings","code or containers","underlying servers"] },
  },
  15: {
    en: {
      prompt: "Bob and Susan have accounts in one AWS organization with consolidated billing and Reserved Instance discount sharing enabled for both. Susan owns five identical zonal EC2 Reserved Instances. During a full hour she runs three matching instances and Bob runs six On-Demand instances with the same eligible attributes and in the same physical Availability Zone. Which statements are correct? (Select two)",
      options: {
        A: ["Bob does not receive any cost-benefit since he hasn't purchased any Reserved Instance (RI). If his account has even one RI, then the cost-benefit from Susan's account is also added to his account","A member account with discount sharing enabled can receive a discount on matching usage from another eligible account without purchasing its own reservation."],
        B: ["Five instance-hours receive the Reserved Instance discount, and the remaining four are billed at On-Demand rates","The five matching reservations cover three instance-hours in Susan's account and two in Bob's. Four of Bob's six hours of instance usage remain at the On-Demand rate."],
        C: ["For Susan's zonal Reserved Instance discount to apply to Bob's eligible instances, they must be in the same physical Availability Zone as the reservation","Zonal usage must match the zone along with the other reservation attributes. The common AZ ID identifies the physical zone even when its account-specific name differs."],
        D: ["AWS bills three instances as Reserved Instances (RI), and the remaining six instances as regular instances","Sharing allows two otherwise unused RI discounts to cover matching usage in Bob's account, so three covered instance-hours understates the discount."],
        E: ["Bob can receive Susan's zonal Reserved Instance discount for otherwise eligible usage in any Availability Zone in the same AWS Region","The entire Region is the scope of a regional RI. A zonal RI requires matching the specific physical zone for the discount."],
      },
      note: "With sharing enabled, three reservations cover Susan's matching usage and two cover Bob's. Four instance-hours remain at On-Demand rates. For a zonal reservation, the usage must match the physical Availability Zone. AWS uses an AZ ID to identify the same location across accounts.",
    },
    highlights: { "pt-BR": ["compartilhamento de descontos de instâncias reservadas ativo","instâncias reservadas zonais","mesma Zona de Disponibilidade física"], en: ["discount sharing enabled for both","zonal EC2 Reserved Instances","same physical Availability Zone"] },
  },
  16: {
    en: {
      prompt: "Which statements describe the Amazon S3 object storage model when using the S3 object API with general purpose buckets? (Select two)",
      options: {
        A: ["Amazon S3 stores objects that are identified by a key within a bucket","The key is the object's identifier within the bucket. With versioning, a version ID can identify an individual version of that key."],
        B: ["Amazon Simple Storage Service (Amazon S3) is a block storage service designed for a broad range of workloads","S3 supplies object storage through its object API. Amazon EBS provides persistent block volumes."],
        C: ["For these buckets, the object namespace is flat and clients can use key prefixes to organize objects","A prefix is part of the key. Several objects can share a prefix, which makes them look like files under a common folder without requiring a hierarchy of directories."],
        D: ["Amazon Simple Storage Service (Amazon S3) is a fully managed, elastic file system storage service used as database backup","The S3 object API stores objects, including objects that contain backups. Amazon EFS is a managed elastic file system. Some S3 data can also be accessed through a separate file interface."],
        E: ["You can install databases on Amazon Simple Storage Service (Amazon S3)","Applications can store exports, backups or data files in an S3 bucket. Running the database software requires a compute or managed database service."],
      },
      note: "In the general purpose bucket object API, the key identifies an object in the bucket. Shared prefixes in object keys let tools present a folder-like view while the underlying object namespace stays flat. File-oriented access and other bucket types have distinct interfaces and semantics.",
    },
    highlights: { "pt-BR": ["modelo de armazenamento de objetos","API de objetos","buckets de uso geral"], en: ["object storage model","S3 object API","general purpose buckets"] },
  },
  17: {
    en: {
      prompt: "A media company uploads audio and video files to the same Amazon S3 general purpose bucket over long distances. Which native S3 feature is designed to accelerate those uploads for clients at geographically dispersed locations?",
      options: {
        A: ["Amazon CloudFront","CloudFront delivers content to viewers and can forward supported upload requests to an S3 origin when configured. S3 Transfer Acceleration is the bucket feature designed for these long-distance transfers."],
        B: ["Amazon S3 Transfer Acceleration (S3TA)","This S3 feature accepts transfers through edge locations and optimizes the route from the edge to the bucket."],
        C: ["AWS Direct Connect","A public virtual interface over Direct Connect can reach public AWS service endpoints, including S3. Such a connection serves linked sites, while Transfer Acceleration is an S3 option for dispersed clients."],
        D: ["AWS Global Accelerator","Standard accelerators route traffic to supported endpoints such as load balancers or EC2 instances. An S3 bucket is not a standard accelerator endpoint type."],
      },
      note: "S3 Transfer Acceleration provides a transfer endpoint for eligible buckets. Clients reach a nearby edge location and the transfer continues to the bucket on an optimized path over the AWS network. The benefit varies by path and distance.",
    },
    highlights: { "pt-BR": ["longas distâncias","recurso nativo do S3","acelerar esses envios"], en: ["over long distances","native S3 feature","accelerate those uploads"] },
  },
  18: {
    en: {
      prompt: "Which AWS service can be used to set up billing alarms to monitor estimated charges on your AWS account?",
      options: {
        A: ["Amazon CloudWatch","CloudWatch alarms compare the estimated charges metric with a threshold and can send notifications."],
        B: ["AWS Cost Explorer","Cost Explorer lets you analyze usage and spending. The alarm on the estimated charges metric is configured in CloudWatch."],
        C: ["AWS CloudTrail","CloudTrail records account activity such as API calls. A billing alarm evaluates a CloudWatch metric."],
        D: ["AWS Organizations","Organizations consolidates member account charges. The management account can use a CloudWatch alarm to monitor consolidated costs."],
      },
      note: "Amazon CloudWatch can evaluate the estimated charges metric in us-east-1 and send a notification through Amazon SNS when the observed total exceeds the configured threshold. This metric reflects charges accumulated so far. AWS Budgets supports alerts based on spending forecasts.",
    },
    highlights: { "pt-BR": ["alarmes de cobrança","cobranças estimadas"], en: ["billing alarms","estimated charges"] },
  },
  19: {
    en: {
      prompt: "Which of the following are benefits of consolidated billing in AWS Organizations? (Select two)",
      options: {
        A: ["Provision Amazon EC2 Spot instances across the member AWS accounts","Spot capacity is requested through Amazon EC2. Consolidated billing combines member accounts' usage and charges."],
        B: ["Share eligible Amazon EC2 Reserved Instance discounts among member AWS accounts","The discount can apply to matching usage in another eligible account. Sharing does not transfer reservation ownership or guarantee capacity for another account."],
        C: ["Check vulnerabilities on Amazon EC2 instances across the member AWS accounts","Amazon Inspector scans instances for vulnerabilities. Its Organizations integration is separate from consolidated billing."],
        D: ["Aggregate eligible Amazon EC2 and Amazon S3 usage across member accounts to qualify for volume discounts","Combined billing aggregates eligible usage across accounts for applicable volume pricing tiers."],
        E: ["Deploy patches on Amazon EC2 instances across the member AWS accounts","Patch Manager, a Systems Manager capability, organizes patch installation on managed nodes. Consolidated billing aggregates charges."],
      },
      note: "Consolidated billing combines account usage to calculate volume discounts when the service offers pricing tiers. A Reserved Instance billing benefit can also cover matching usage in other eligible accounts, subject to sharing preferences.",
    },
    highlights: { "pt-BR": ["faturamento consolidado","AWS Organizations","Selecione duas opções"], en: ["consolidated billing","AWS Organizations","Select two"] },
  },
  20: {
    en: {
      prompt: "Which AWS services can route successful console sign-in events for the AWS account root user to email subscribers, using a rule and a notification topic without custom code? (Select two)",
      options: {
        A: ["Amazon EventBridge","An EventBridge rule can select relevant CloudTrail events and send them directly to an SNS topic."],
        B: ["AWS Step Functions","Step Functions coordinates steps in a workflow. In this case, the rule can send the event directly to the topic."],
        C: ["AWS Lambda","Lambda runs code and can be the target of a rule. This scenario supports routing directly to the topic without a custom function."],
        D: ["Amazon Simple Queue Service (Amazon SQS)","SQS queues messages for consumers to process. The topic with email subscriptions is an SNS feature."],
        E: ["Amazon Simple Notification Service (Amazon SNS)","SNS publishes the notification to the topic and delivers it to subscribers over configured channels such as email."],
      },
      note: "CloudTrail records console sign-in events. An Amazon EventBridge rule can match successful root-user sign-ins and route them to an Amazon SNS topic, which delivers notifications to email subscribers.",
    },
    highlights: { "pt-BR": ["usuário raiz","regra e um tópico de notificação","sem código personalizado"], en: ["root user","a rule and a notification topic","without custom code"] },
  },
  21: {
    en: {
      prompt: "Which of the following statements are CORRECT regarding AWS Global Accelerator? (Select two)",
      options: {
        A: ["AWS Global Accelerator provides static IP addresses that act as a fixed entry point to your applications","Applications can use stable entry addresses even when regional endpoints change."],
        B: ["AWS Global Accelerator improves performance by caching web content at edge locations","Global Accelerator optimizes the network path to the endpoint. Content caching in edge locations is a CloudFront feature."],
        C: ["AWS Global Accelerator can be used to host static websites","The accelerator routes traffic to endpoints. Static website files need a hosting service, such as Amazon S3."],
        D: ["AWS Global Accelerator cannot be configured with an Elastic Load Balancer (ELB)","Application Load Balancers and Network Load Balancers can serve as endpoints for a standard accelerator."],
        E: ["AWS Global Accelerator is a good fit for non-HTTP use cases","TCP and UDP support lets it serve workloads such as UDP-based online games and voice-over-IP services."],
      },
      note: "AWS Global Accelerator provides static IP addresses and directs TCP or UDP connections over the AWS global network to supported endpoints. Amazon CloudFront can deliver content from edge caches.",
    },
    highlights: { "pt-BR": ["afirmações sobre o AWS Global Accelerator","corretas"], en: ["statements are CORRECT","AWS Global Accelerator"] },
  },
  22: {
    en: {
      prompt: "Which of the following resource types can be added directly to AWS Shield Advanced protections? (Select two)",
      options: {
        A: ["AWS Elastic Beanstalk","An Elastic Beanstalk environment deploys and operates application resources. A supported load balancer in that environment can be protected separately."],
        B: ["Amazon CloudFront distribution","A CloudFront distribution is a resource type that Shield Advanced can protect directly."],
        C: ["Amazon Simple Storage Service (Amazon S3) bucket","An S3 bucket can be the origin of a protected CloudFront distribution. In that case, the distribution is the resource enrolled in protection."],
        D: ["Elastic IP address associated with an Amazon EC2 instance","To protect an EC2 instance with Shield Advanced, the supported resource is the Elastic IP address associated with the instance."],
        E: ["AWS Identity and Access Management (AWS IAM)","IAM manages identities and permissions. Its users, roles, and policies are not endpoints that Shield Advanced protects."],
      },
      note: "AWS Shield Advanced lets you enroll specific resource types, such as CloudFront distributions and Elastic IP addresses associated with EC2 instances. Available protections depend on resource type and traffic layer.",
    },
    highlights: { "pt-BR": ["tipos de recurso","adicionados diretamente","AWS Shield Advanced"], en: ["resource types","added directly","AWS Shield Advanced"] },
  },
  23: {
    en: {
      prompt: "According to the AWS Shared Responsibility Model, which of the following are responsibilities of the customer for AWS Identity and Access Management (AWS IAM)? (Select two)",
      options: {
        A: ["Analyze user access patterns and review AWS Identity and Access Management (AWS IAM) permissions","Customers are responsible for matching permissions to actual needs. IAM Access Analyzer can help identify unused access."],
        B: ["Configure multi-factor authentication (MFA) for the console identities that the customer administers","Customers can choose and register MFA methods for identities with console credentials and manage how the practice is applied."],
        C: ["Compliance validation for the underlying software infrastructure","AWS is responsible for infrastructure compliance controls for the IAM service. Customers validate the controls that apply to their own environments."],
        D: ["Configuration and vulnerability analysis for the underlying software infrastructure","AWS secures the infrastructure that runs IAM. Customers review identities and permission configuration under their control."],
        E: ["Manage global network security infrastructure","The global AWS network is part of the infrastructure that AWS operates and protects."],
      },
      note: "The customer manages access to its resources, including reviewing permissions, analyzing permission use, and configuring MFA for identities under its administration. AWS maintains the service infrastructure.",
    },
    highlights: { "pt-BR": ["responsabilidade compartilhada","responsabilidade do cliente","AWS IAM"], en: ["Shared Responsibility Model","responsibilities of the customer","AWS IAM"] },
  },
  24: {
    en: {
      prompt: "Which AWS multi-factor authentication (MFA) option uses a physical USB device that authenticates through the browser without requiring you to type a one-time code?",
      options: {
        A: ["Hardware TOTP token","The physical device generates a temporary code for the user to enter at sign-in. The scenario calls for a browser-integrated authenticator."],
        B: ["SMS text message-based Multi-Factor Authentication (AWS MFA)","AWS ended support for enabling SMS-based MFA for IAM users. The method used a code delivered by text message."],
        C: ["FIDO2 security key","A compatible key can connect over USB and provide phishing-resistant authentication without a typed one-time code."],
        D: ["Virtual Multi-Factor Authentication (AWS MFA) device","A virtual authenticator application generates temporary TOTP codes. This scenario calls for a USB device that authenticates through the browser."],
      },
      note: "A compatible FIDO2 security key can connect over USB and authenticate a browser session. A hardware or virtual TOTP token generates a temporary code for the user to enter.",
    },
    highlights: { "pt-BR": ["dispositivo USB físico","pelo navegador","sem exigir a digitação de um código de uso único"], en: ["physical USB device","through the browser","without requiring you to type a one-time code"] },
  },
  25: {
    en: {
      prompt: "Compared with a traditional fixed-capacity hosting contract, which capabilities are available with Amazon EC2 On-Demand Instances? (Select two)",
      options: {
        A: ["Amazon EC2 requires customers to buy peak compute capacity before deploying applications","On-Demand Instances let a team start with less capacity and adjust provisioning as demand changes. The team is still responsible for sizing."],
        B: ["Amazon EC2 can scale with changing computing requirements","The team can adjust instance count. EC2 Auto Scaling can automate the adjustment based on configured conditions."],
        C: ["With Amazon EC2, developers can launch and terminate the instances anytime they need to","Instances are launched on request and can be terminated when no longer needed. Quotas and available capacity affect new launches."],
        D: ["Amazon EC2 On-Demand Instances require a fixed monthly price for a preconfigured server","On-Demand charges depend on factors such as instance type and time in use. This option does not require a fixed monthly commitment."],
        E: ["Amazon EC2 requires customers with similar system requirements to share the same virtual machine","Instances are separate virtual machines. Physical hardware can be shared under default tenancy while each customer controls its own instances."],
      },
      note: "Amazon EC2 provides resizable virtual compute capacity. With On-Demand Instances, a team can launch and terminate instances to match usage. In EC2 Auto Scaling groups, team-defined policies can adjust the instance count automatically.",
    },
    highlights: { "pt-BR": ["hospedagem com capacidade fixa","instâncias sob demanda do Amazon EC2","Selecione duas opções"], en: ["fixed-capacity hosting contract","Amazon EC2 On-Demand Instances","Select two"] },
  },
  26: {
    en: {
      prompt: "Which AWS Cloud application design practice helps components scale independently and reduces the risk that a delay or failure in one component affects others?",
      options: {
        A: ["Build monolithic applications","A monolithic application can suit some workloads. When its functions are deployed and scaled together, there is less control over scaling each component independently."],
        B: ["Build loosely coupled components","Reducing dependencies between components helps contain failures and allows each component to scale with its own workload."],
        C: ["Use synchronous communication between components","Synchronous calls are useful when an immediate response is required. They leave the caller waiting for another component, which can propagate delays and failures."],
        D: ["Build tightly coupled components","Tight dependencies make failures more likely to propagate. They can also force several components to change together."],
      },
      note: "Loosely coupled components can evolve and scale with fewer direct dependencies. Queues and topics can decouple interactions that can be processed asynchronously.",
    },
    highlights: { "pt-BR": ["escalar de forma independente","um atraso ou falha"], en: ["scale independently","a delay or failure"] },
  },
  27: {
    en: {
      prompt: "Which of the following is a perspective of the AWS Cloud Adoption Framework (AWS CAF)?",
      options: {
        A: ["Product","Product innovation can be an adoption objective. The AWS CAF perspectives are its six listed capability groups."],
        B: ["Business","The business perspective connects cloud adoption initiatives to strategy and value creation."],
        C: ["Process","Processes can be improved through AWS CAF capabilities, including operations capabilities. Process is not a named perspective."],
        D: ["Architecture","Architecture capabilities are associated with the platform perspective. Architecture is not the name of any of the six perspectives."],
      },
      note: "AWS CAF groups transformation capabilities into six perspectives: business, people, governance, platform, security, and operations. The business perspective ties cloud adoption to outcomes the organization wants to achieve.",
    },
    highlights: { "pt-BR": ["perspectiva","AWS Cloud Adoption Framework"], en: ["perspective","AWS Cloud Adoption Framework"] },
  },
  28: {
    en: {
      prompt: "The DevOps team at a Big Data consultancy has set up Amazon EC2 instances for its flagship application in two AWS Regions, with replicated data and failover routing. Which benefit most directly follows from this design?",
      options: {
        A: ["Deploying the application across two AWS Regions improves agility","Agility is about how quickly a team can experiment with and deploy changes. The scenario describes regional redundancy to keep serving users."],
        B: ["Deploying the application across two AWS Regions improves availability","The alternate Region with replicated data and failover can keep the service available during a regional failure."],
        C: ["Deploying the application across two AWS Regions improves security","The architecture specifies a response to regional unavailability. Controls such as permissions and encryption still need to be designed for each environment."],
        D: ["Deploying the application across two AWS Regions improves scalability","EC2 Auto Scaling can adjust capacity as demand changes. The regional failover in this scenario is designed to keep the service running during an outage."],
      },
      note: "A two-Region deployment can continue serving users if one Region becomes unavailable. Application dependencies, data, and traffic routing must be prepared for the regional failover.",
    },
    highlights: { "pt-BR": ["duas Regiões","dados replicados","roteamento de failover"], en: ["two AWS Regions","replicated data","failover routing"] },
  },
  29: {
    en: {
      prompt: "Reserved Instance (RI) pricing is available for which of the following AWS services? (Select two)",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","S3 charges for storage, requests, retrieval, and other components. Storage class pricing is separate from Reserved Instance pricing."],
        B: ["AWS Identity and Access Management (AWS IAM)","IAM manages identities and permissions at no additional charge for IAM itself. Services accessed using those permissions can incur their own charges."],
        C: ["Amazon Elastic Compute Cloud (Amazon EC2)","EC2 offers Reserved Instances that apply discounts to instance usage with matching attributes."],
        D: ["Amazon CloudFront","CloudFront offers CDN pricing structures, including flat-rate plans. These plans are separate from EC2 or RDS reserved instances."],
        E: ["Amazon Relational Database Service (Amazon RDS)","RDS offers Reserved DB Instances, which apply discounts to matching usage over the commitment term."],
      },
      note: "EC2 Reserved Instances and RDS Reserved DB Instances offer discounts for eligible usage in exchange for a term commitment. Depending on the offering, payment options include No Upfront, Partial Upfront, and All Upfront.",
    },
    highlights: { "pt-BR": ["preços de instâncias reservadas (RI)","Selecione duas opções"], en: ["Reserved Instance (RI) pricing","Select two"] },
  },
  30: {
    en: {
      prompt: "Amazon Elastic Compute Cloud (Amazon EC2) Spot instances are a best-fit for which of the following scenarios?",
      options: {
        A: ["To run scheduled jobs that cannot wait if capacity is unavailable at their fixed start time","Spot capacity can be unavailable at the scheduled time. The requirement calls for a strategy with capacity available in the job window."],
        B: ["To run critical batch processes that cannot tolerate interruption","Batch processing can use Spot when it can restart or resume. This alternative excludes interruptions."],
        C: ["To install cost-effective Amazon RDS database","Amazon RDS provisions and operates the managed database. EC2 Spot purchasing is not an RDS provisioning option."],
        D: ["To run a fault-tolerant, interruptible container workload on Amazon EC2 capacity managed through Amazon ECS","ECS can run containers on EC2 Spot Instances. If the workload tolerates interruptions, tasks can be run again when capacity is available."],
      },
      note: "Spot Instances use spare EC2 capacity and can be interrupted when AWS needs it back. Interruptible workloads, such as containers that can be restarted, are candidates for this capacity.",
    },
    highlights: { "pt-BR": ["instâncias Spot","mais adequadas"], en: ["Spot instances","best-fit"] },
  },
  31: {
    en: {
      prompt: "An e-commerce company would like to receive alerts when the Amazon EC2 Reserved Instances (RI) utilization drops below a certain threshold. Which AWS service can be used to address this use-case?",
      options: {
        A: ["AWS Systems Manager","Systems Manager handles resource and node operations. The utilization budget is configured in AWS Budgets."],
        B: ["AWS Trusted Advisor","Trusted Advisor provides checks and recommendations. A custom RI utilization threshold with alerts is a budgeting feature."],
        C: ["AWS Budgets","An RI utilization budget can alert when the utilization percentage falls below the selected threshold."],
        D: ["AWS Cost Explorer","Cost Explorer displays utilization and coverage reports. AWS Budgets lets you set the threshold and send the notification."],
      },
      note: "An AWS Budgets RI utilization budget tracks how much of the commitment is used and can send a notification when utilization falls below the threshold. A coverage budget tracks how much eligible usage is covered by reservations.",
    },
    highlights: { "pt-BR": ["utilização de instâncias reservadas (RI)","cair abaixo de um limite"], en: ["Reserved Instances (RI) utilization","drops below a certain threshold"] },
  },
  32: {
    en: {
      prompt: "A firm wants to copy eligible new Amazon S3 objects automatically and asynchronously from a production bucket into versioned buckets in multiple test accounts, while retaining object metadata. Which feature should it use?",
      options: {
        A: ["Amazon S3 Replication","A replication configuration can use multiple destination buckets, including buckets in other accounts, while preserving eligible object metadata."],
        B: ["Amazon S3 Storage Classes","Storage classes offer different storage and pricing characteristics. Creating replicas depends on replication rules."],
        C: ["Amazon S3 Bucket Policy","The policy controls permissions and can authorize operations required for cross-account replication. The replication feature performs the automatic copy."],
        D: ["Amazon S3 Transfer Acceleration (Amazon S3TA)","Transfer Acceleration optimizes transfers between clients and a bucket. Replication handles asynchronous copying between buckets."],
      },
      note: "S3 Replication copies eligible objects to destination buckets and preserves metadata such as creation time and version ID. Versioning and permissions are required for replication across accounts. Batch Replication can handle objects that existed before the rules were put in place.",
    },
    highlights: { "pt-BR": ["automaticamente e de forma assíncrona","várias contas de teste","preservando os metadados"], en: ["automatically and asynchronously","multiple test accounts","retaining object metadata"] },
  },
  33: {
    en: {
      prompt: "Which AWS service provides lifecycle rules to move stored objects between storage classes or expire them automatically to manage storage costs?",
      options: {
        A: ["Amazon EC2 Instance Store","Instance Store provides temporary block storage attached to the EC2 host. The requested rules apply to objects in buckets."],
        B: ["Amazon Simple Storage Service (Amazon S3)","S3 Lifecycle offers storage class transition and object expiration rules for buckets."],
        C: ["Amazon Elastic Block Store (Amazon EBS)","Data Lifecycle Manager can automate the lifecycle of EBS snapshots. Class transitions and the expiration of stored objects in buckets are S3 features."],
        D: ["AWS Storage Gateway","Storage Gateway connects on-premises applications to AWS storage. Rules controlling the class and expiration of Amazon S3 objects are configured on the bucket."],
      },
      note: "With S3 Lifecycle, transition rules move eligible objects to another class at the configured time. Expiration rules apply when objects reach a specified age. In versioned buckets, the outcome depends on the version and the rule.",
    },
    highlights: { "pt-BR": ["regras de ciclo de vida","entre classes de armazenamento","expirá-los automaticamente"], en: ["lifecycle rules","between storage classes","expire them automatically"] },
  },
  34: {
    en: {
      prompt: "Which of the following is available across all AWS Support plans?",
      options: {
        A: ["AWS Health Dashboard – Your account health","The account dashboard shows events relevant to your resources, including with Basic Support."],
        B: ["Third-Party Software Support","Technical support for selected third-party software is an eligible paid plan benefit. Basic Support includes customer service for account and billing matters."],
        C: ["Full set of AWS Trusted Advisor best practice checks","Basic Support includes the core Trusted Advisor checks. The full set is included with the paid plans shown in the AWS comparison."],
        D: ["Enhanced Technical Support with unlimited cases and unlimited contacts","Unlimited technical cases and contacts are available with plans such as Business Support+, Enterprise Support, and Unified Operations. Basic Support provides account and billing support."],
      },
      note: "The personalized AWS Health Dashboard is included in Basic Support. It shows AWS events that affect the account's resources. Programmatic access to the AWS Health API has separate plan requirements.",
    },
    highlights: { "pt-BR": ["disponível em todos os planos do AWS Support"], en: ["available across all AWS Support plans"] },
  },
  35: {
    en: {
      prompt: "Among the options listed, which two AWS Support plans are offered to new subscribers outside AWS GovCloud (US) and include programmatic access to create, manage, and close support cases?",
      options: {
        A: ["AWS Enterprise On-Ramp Support","Enterprise On-Ramp is a legacy plan that is not in the current comparison (Basic, Business Support+, Enterprise Support, and Unified Operations) and whose end is set for January 1, 2027. It is not offered to new subscribers outside AWS GovCloud (US)."],
        B: ["AWS Business Support+","Business Support+ includes AWS Support API access for programmatic support case management when the caller has the required permissions."],
        C: ["AWS Basic Support","Basic Support includes account and billing assistance. Its features do not include programmatic case management through the AWS Support API."],
        D: ["AWS Enterprise Support","Enterprise Support includes programmatic case management through the AWS Support API."],
        E: ["AWS Developer Support","Developer Support is a legacy plan unavailable to new subscribers. It is not an API-enabled option in the current plan comparison."],
      },
      note: "Business Support+ and Enterprise Support are the eligible plans among these choices. AWS Unified Operations also offers programmatic case management. Developer Support and Business Support are legacy plans scheduled to end on January 1, 2027. AWS documents an exception for the AWS GovCloud (US) Region.",
    },
    highlights: { "pt-BR": ["oferecidos a novos assinantes fora da Região AWS GovCloud (US)","acesso programático"], en: ["offered to new subscribers outside AWS GovCloud (US)","programmatic access"] },
  },
  36: {
    en: {
      prompt: "An e-commerce company moves its servers from its own data center to Amazon EC2 and brings software that it licenses separately. Which cost does the company still manage directly?",
      options: {
        A: ["Costs for powering servers on AWS Cloud","AWS manages the power infrastructure for its data centers. The company pays for its AWS service usage."],
        B: ["AWS Data Center physical security costs","AWS operates and secures the facilities that host its infrastructure."],
        C: ["Application software license costs","The company brings its own independently licensed software, so the company's obligations under that license still apply."],
        D: ["Costs for hardware infrastructure on AWS Cloud","AWS acquires and operates its physical hardware. The company pays the applicable service charges for use of cloud capacity."],
      },
      note: "AWS operates the physical facilities and infrastructure and charges the customer for services consumed. When the customer brings separately licensed software, the customer remains responsible for the applicable licensing arrangements.",
    },
    highlights: { "pt-BR": ["licencia separadamente","continua administrando diretamente"], en: ["licenses separately","still manage directly"] },
  },
  37: {
    en: {
      prompt: "Which of the following Amazon Simple Storage Service (Amazon S3) storage classes has NO constraint of a minimum storage duration charge for objects?",
      options: {
        A: ["Amazon S3 Glacier Flexible Retrieval","This archive class has a minimum billable storage duration of 90 days."],
        B: ["Amazon S3 Standard","The class has no minimum storage duration charge. Standard storage and request pricing still applies."],
        C: ["Amazon S3 One Zone-Infrequent Access (S3 One Zone-IA)","This single-AZ infrequent-access class has a minimum billable storage duration of 30 days."],
        D: ["Amazon S3 Standard-Infrequent Access (S3 Standard-IA)","Storage in S3 Standard-IA has a 30-day minimum billing duration, even when an object is deleted sooner."],
      },
      note: "The minimum storage duration affects billing when an object is removed early. It is distinct from a retrieval fee. S3 Standard has no minimum storage duration, while the listed IA classes have a 30-day minimum and S3 Glacier Flexible Retrieval has a 90-day minimum.",
    },
    highlights: { "pt-BR": ["NÃO tem cobrança","duração mínima"], en: ["NO constraint","minimum storage duration charge"] },
  },
  38: {
    en: {
      prompt: "Which AWS service offers a built-in website endpoint to host static HTML and image files without provisioning web servers?",
      options: {
        A: ["AWS Storage Gateway","Storage Gateway connects on-premises applications to cloud storage through interfaces such as file shares and virtual tapes."],
        B: ["Amazon Elastic File System (Amazon EFS)","EFS provides an NFS file system. An application can serve content stored in EFS, while the file system itself supplies file access."],
        C: ["Amazon S3 Glacier Flexible Retrieval","This S3 storage class is designed for archival. You must restore archived objects before reading them."],
        D: ["Amazon Simple Storage Service (Amazon S3)","Amazon S3 offers a website endpoint that can serve static objects from a general purpose bucket."],
      },
      note: "A general purpose S3 bucket can serve static site content through its website endpoint. The native website endpoint supports HTTP. AWS Amplify Hosting can publish static content stored in S3 with a managed HTTPS endpoint.",
    },
    highlights: { "pt-BR": ["endpoint de site integrado","sem provisionar servidores web"], en: ["built-in website endpoint","without provisioning web servers"] },
  },
  39: {
    en: {
      prompt: "Which of the following is the MOST cost-effective Amazon Elastic Compute Cloud (Amazon EC2) instance purchasing option for short-term, spiky and critical workloads on AWS Cloud?",
      options: {
        A: ["Reserved Instance (RI)","An RI discounts eligible usage in exchange for a one- or three-year term. Short-lived demand does not justify that ongoing commitment in this scenario."],
        B: ["On-Demand Instance","The On-Demand model charges for usage without a long-term commitment or the interruption behavior associated with Spot capacity."],
        C: ["Spot Instance","Spot uses spare EC2 capacity at a discount. EC2 can interrupt Spot Instances to reclaim capacity, which conflicts with the continuity required here."],
        D: ["Dedicated Host","A Dedicated Host provides a physical server dedicated to the customer. The question has no host-level isolation or licensing requirement that would justify paying for a dedicated host."],
      },
      note: "On-Demand capacity suits short-lived, irregular demand without a term commitment. It avoids the Spot-specific risk of EC2 reclaiming unused capacity. Application resilience is still needed to handle failures and capacity constraints.",
    },
    highlights: { "pt-BR": ["cargas críticas de curta duração e com picos de demanda"], en: ["short-term, spiky and critical workloads"] },
  },
  40: {
    en: {
      prompt: "Which of the following are recommended security best practices for the AWS account root user? (Select two)",
      options: {
        A: ["Keep your AWS account root user access keys in an encrypted file on Amazon S3","AWS recommends avoiding root access keys and removing them when present. Storing a long-term root key in an encrypted file still retains that credential."],
        B: ["Share AWS account root user access keys with other administrators","Administrators can use individual identities and appropriate permissions. Sharing root access keys exposes a highly privileged credential and limits accountability."],
        C: ["Enable multi-factor authentication (MFA) for the root user when root sign-in is enabled","MFA adds a factor beyond the root password. Member accounts with root credentials removed do not sign in as root."],
        D: ["Use a separate administrative identity with temporary credentials for everyday tasks","Federation through IAM Identity Center or another identity provider can supply temporary credentials and leave root access available for root-only tasks."],
        E: ["Disable multi-factor authentication (MFA) for the AWS account root user as it can lock the entire AWS account if the multi-factor authentication (MFA) device is lost","Keep MFA enabled for root sign-in. Registering more than one MFA device and planning account recovery can reduce dependence on one device."],
      },
      note: "Protect root sign-in with MFA wherever root credentials are enabled. Prefer temporary credentials for day-to-day administration and reserve the root user for tasks that require it. AWS also recommends removing root credentials from member accounts where root access is managed centrally in AWS Organizations.",
    },
    highlights: { "pt-BR": ["boas práticas de segurança","usuário raiz"], en: ["security best practices","root user"] },
  },
  41: {
    en: {
      prompt: "Which AWS database service uses a key-value and document model in which items can have different non-key attributes in the same table?",
      options: {
        A: ["Amazon Redshift","Redshift is a SQL data warehouse. A column of type SUPER can contain semistructured data within a table used for analytics."],
        B: ["Amazon DynamoDB","DynamoDB supports key-value and document models. Once the table's primary key is defined, items can contain different non-key attributes."],
        C: ["Amazon Relational Database Service (Amazon RDS)","Amazon RDS manages relational database engines. Some support JSON in specific columns, with tables still organized according to the relational model."],
        D: ["Amazon Aurora","Aurora is a relational database engine compatible with MySQL or PostgreSQL. It supports table schemas under those relational models."],
      },
      note: "A DynamoDB table has a defined primary key. Each item can carry a different collection of non-key attributes, including maps and lists. Global Tables can replicate data across Regions when configured.",
    },
    highlights: { "pt-BR": ["modelos de chave-valor e de documentos","atributos diferentes além da chave"], en: ["key-value and document model","different non-key attributes"] },
  },
  42: {
    en: {
      prompt: "Which of the following describes an Availability Zone (AZ) in the AWS Cloud?",
      options: {
        A: ["One or more server racks in the same location","Racks are equipment within a data center. An AZ is defined in terms of data centers and isolation within a Region."],
        B: ["One or more data centers spread across multiple AWS Regions","Each AZ belongs to a single Region, which groups multiple AZs."],
        C: ["One or more server racks in multiple locations","The AZ designation applies to an isolated group of data center facilities, including their power and connectivity, rather than to a collection of racks."],
        D: ["One or more discrete data centers with redundant power, networking, and connectivity within an AWS Region","AWS defines an AZ around discrete data centers and their redundant facilities in one Region."],
      },
      note: "An Availability Zone is an isolated location within a Region. It includes one or more discrete data centers, with redundant power, networking, and connectivity. A Region brings together multiple AZs.",
    },
    highlights: { "pt-BR": ["descreve","Zona de Disponibilidade (AZ)"], en: ["describes","Availability Zone (AZ)"] },
  },
  43: {
    en: {
      prompt: "Which AWS service provides a built-in cost optimization check for unattached or underutilized Amazon EBS volumes?",
      options: {
        A: ["Amazon Inspector","Inspector identifies vulnerabilities and exposures in supported workloads. Its findings address security."],
        B: ["AWS Config","AWS Config can report whether a volume is attached by evaluating resource configuration. Here the requirement is a prebuilt cost check that also evaluates volume activity."],
        C: ["AWS Trusted Advisor","Trusted Advisor offers a cost optimization check for unattached or low-use EBS volumes. Its results identify volumes to review for potential savings."],
        D: ["Amazon CloudWatch","CloudWatch provides EBS metrics and can alert on configured thresholds. Trusted Advisor supplies the specific prebuilt cost optimization recommendation."],
      },
      note: "Trusted Advisor has a cost optimization check that flags unattached EBS volumes or volumes meeting its low-use criteria. The check results support a cost review, so a flagged volume may still be intentionally retained.",
    },
    highlights: { "pt-BR": ["verificação de otimização de custos integrada","desanexados ou subutilizados"], en: ["built-in cost optimization check","unattached or underutilized"] },
  },
  44: {
    en: {
      prompt: "An organization has two VPCs with non-overlapping CIDR blocks. Resources in the private subnets of both VPCs need direct, bidirectional IP connectivity. Which option provides this connection without an intermediate network?",
      options: {
        A: ["AWS Site-to-Site VPN","Site-to-Site VPN uses encrypted tunnels to connect a customer network or gateway to AWS. The scenario asks for direct routing between a pair of existing VPCs."],
        B: ["AWS Direct Connect","Direct Connect provides dedicated connectivity from a customer network to AWS. Both networks in this question already run in AWS."],
        C: ["VPC peering connection","A VPC peering connection can route private IP traffic directly between the VPCs. The non-overlapping address ranges meet a requirement for peering."],
        D: ["VPC Endpoint","A VPC endpoint can provide private access to a particular service, including a service exposed through PrivateLink from another VPC. The question requires network-level routing in both directions between the two VPCs."],
      },
      note: "VPC peering creates a private routing relationship between two VPCs. It can be used across AWS accounts or Regions with supported configurations. Route tables and traffic controls determine which resources can communicate.",
    },
    highlights: { "pt-BR": ["blocos CIDR que não se sobrepõem","conectividade IP direta e bidirecional"], en: ["non-overlapping CIDR blocks","bidirectional IP connectivity"] },
  },
  45: {
    en: {
      prompt: "A digital media company already has English subtitles as text and wants to translate them into Spanish. Which AWS service should translate the subtitle text?",
      options: {
        A: ["Amazon Transcribe","Transcribe converts speech into text. It can generate subtitles from audio, while the scenario starts with existing text to translate."],
        B: ["Amazon Rekognition","Rekognition analyzes images and video. It can identify visual features and detect text in images or video, while translation is the task assigned to Translate."],
        C: ["Amazon Polly","Polly synthesizes speech from text. It can speak already-translated text, while the task asks for written translation."],
        D: ["Amazon Translate","Translate takes the English subtitle text and translates it into Spanish. The media workflow can preserve timestamps while replacing subtitle text."],
      },
      note: "Amazon Translate translates written text between supported languages. In a media workflow, speech-to-text transcription and translation can be separate stages. In this case the source subtitle text already exists.",
    },
    highlights: { "pt-BR": ["legendas em inglês no formato de texto","traduzi-las para o espanhol"], en: ["English subtitles as text","translate them into Spanish"] },
  },
  46: {
    en: {
      prompt: "Which Amazon EC2 launch input can pass a bootstrap script to a new instance without rebuilding its Amazon Machine Image (AMI)?",
      options: {
        A: ["Amazon EC2 instance user data","User data is the per-instance launch input for startup scripts or configuration directives."],
        B: ["Amazon EC2 instance AMI data","An AMI provides the baseline operating system and software image. User data can vary at launch while the AMI stays the same."],
        C: ["Amazon EC2 instance hardware settings","Hardware choices such as the instance type select computing resources. The user data field supplies initialization commands."],
        D: ["Amazon EC2 instance metadata","Metadata provides information such as the running instance ID or AMI ID. User data contains the initialization input supplied at launch."],
      },
      note: "EC2 user data carries a script or initialization instructions to an individual instance at launch. A supported startup agent interprets them after the instance starts. Instance metadata exposes properties of the running instance.",
    },
    highlights: { "pt-BR": ["enviar um script de inicialização","sem reconstruir"], en: ["pass a bootstrap script","without rebuilding"] },
  },
  47: {
    en: {
      prompt: "Which Amazon Route 53 routing policy would you use to route traffic to a single resource such as a web server for your website?",
      options: {
        A: ["Latency-based routing","Latency-based routing selects the Region expected to have the lowest latency among configured regional records. The question gives one destination."],
        B: ["Weighted routing","Weighted routing distributes DNS responses across records according to assigned weights. The question does not call for traffic splitting."],
        C: ["Simple routing","A simple DNS record can point to the specified web server without extra routing behavior. Some non-alias simple records can also contain several values, depending on their type."],
        D: ["Failover routing","Failover routing is intended for a primary resource and a secondary destination that can take over when the primary is unhealthy."],
      },
      note: "Simple routing returns standard DNS records without a decision based on weights, latency, or failover. A simple record can point to one resource, which is sufficient for this scenario.",
    },
    highlights: { "pt-BR": ["política de roteamento","um único recurso"], en: ["routing policy","single resource"] },
  },
  48: {
    en: {
      prompt: "Which AWS storage service supports mounting a managed shared NFS file system directly from on-premises Linux clients connected to a VPC through AWS Direct Connect or AWS Site-to-Site VPN?",
      options: {
        A: ["Amazon Simple Storage Service (Amazon S3)","The ordinary S3 bucket interface exposes objects through APIs. For a file interface, S3 Files documents mount targets for clients in a VPC and S3 Files Endpoints for AWS compute in the same Region. Amazon EFS documents direct mounts from on-premises Linux clients."],
        B: ["Amazon Elastic File System (Amazon EFS)","Amazon EFS supports NFS access from Linux clients connected to the VPC through Direct Connect or Site-to-Site VPN."],
        C: ["Amazon Elastic Block Store (Amazon EBS)","EBS provides block-level volumes for EC2 workloads. An attached block volume does not provide the managed shared NFS interface the question asks for."],
        D: ["Amazon EC2 Instance Store","Instance store provides temporary block storage physically attached to an EC2 host."],
      },
      note: "Amazon EFS supplies a managed NFS file system that on-premises Linux clients can mount over a supported private connection to the VPC. On-premises applications can also access S3 objects through an API, which is a different storage interface.",
    },
    highlights: { "pt-BR": ["sistema de arquivos NFS compartilhado","clientes Linux locais"], en: ["shared NFS file system","on-premises Linux clients"] },
  },
  49: {
    en: {
      prompt: "A social media analytics company wants to migrate to a serverless stack on AWS. Which of the following scenarios can be handled by AWS Lambda? (Select two)",
      options: {
        A: ["AWS Lambda can host a persistent database server that accepts connections independently of function invocations","A Lambda execution environment runs functions. A persistent database that accepts connections independently of function invocations requires a database service or a separately managed host."],
        B: ["AWS Lambda can be used to execute code in response to events such as updates to DynamoDB tables","DynamoDB Streams records item changes. A Lambda event source mapping can invoke the function with records from the stream."],
        C: ["AWS Lambda can be used for preprocessing of data before it is stored in Amazon S3 buckets","A function can filter or transform incoming data and then send the resulting objects to S3."],
        D: ["You can install and operate a long-running container orchestrator on the hosts managed by AWS Lambda","Lambda can deploy a function packaged as a compatible container image. The service executes the function in a managed environment, rather than hosting a customer-managed container orchestration service."],
        E: ["AWS Lambda provides a native centralized secret store with managed rotation","Functions can store configuration in environment variables. AWS Secrets Manager provides dedicated secret storage and rotation capabilities and can integrate with Lambda."],
      },
      note: "Lambda runs function code in response to events. It can consume DynamoDB Streams records, or preprocess incoming data and write transformed results to S3 when granted the needed permissions.",
    },
    highlights: { "pt-BR": ["arquitetura sem servidor","atendidos pelo AWS Lambda"], en: ["serverless stack","handled by AWS Lambda"] },
  },
  50: {
    en: {
      prompt: "A team already manages its own EC2 instances. Which AWS service can deploy a new application revision directly to a group of those existing instances and control the rollout?",
      options: {
        A: ["AWS CloudFormation","CloudFormation creates and updates a stack from an infrastructure template. It can integrate with deployment services or bootstrap software, but a direct application rollout to an existing instance group is the role requested here."],
        B: ["AWS Elastic Beanstalk","Elastic Beanstalk can deploy application versions to EC2 instances in the environment it manages. The scenario asks to target a group of instances that the team already manages directly."],
        C: ["AWS CodeBuild","CodeBuild compiles and tests code and can produce an application artifact. The rollout to the existing instances is a separate deployment stage."],
        D: ["AWS CodeDeploy","CodeDeploy applies application revisions to instances selected by a deployment group and can coordinate how that revision rolls out to the group."],
      },
      note: "CodeDeploy can automate an application rollout to existing instances selected by a deployment group. This question is supplementary practice because CodeDeploy is outside the current CLF-C02 exam scope.",
    },
    highlights: { "pt-BR": ["revisão da aplicação","instâncias existentes","controlar a distribuição da atualização"], en: ["application revision","existing instances","control the rollout"] },
  },
  51: {
    en: {
      prompt: "Which of the following is correct regarding the Amazon Relational Database Service (Amazon RDS) service?",
      options: {
        A: ["A supported cross-Region read replica can be promoted for regional recovery, and a Multi-AZ DB instance can fail over to its standby in the same Region","These features address different failure scopes. A read replica in another Region can be promoted for recovery. A Multi-AZ standby provides automatic failover within the primary Region."],
        B: ["You can use both read replicas and multi-AZ deployment having single standby for improved read performance","Read replicas can offload reads. In a Multi-AZ DB instance with one standby, that standby provides failover and does not serve application reads."],
        C: ["You can use read replicas for disaster recovery only and multi-AZ deployment for improved read performance only","Read replicas can serve read traffic, and Multi-AZ DB instance deployment primarily addresses availability through failover."],
        D: ["You can use read replicas for improved read performance only and multi-AZ deployment for disaster recovery only","Cross-Region replicas can also contribute to disaster recovery. Multi-AZ deployment improves availability, and a Multi-AZ DB cluster supports reads from its reader instances."],
      },
      note: "A cross-Region read replica can be promoted for recovery when the database engine supports it. Replication can lag. A Multi-AZ DB instance with one standby supports automatic failover across AZs within one Region. A Multi-AZ DB cluster can also serve reads from its reader instances.",
    },
    highlights: { "pt-BR": ["correta","Amazon Relational Database Service (Amazon RDS)"], en: ["correct","Amazon Relational Database Service (Amazon RDS)"] },
  },
  52: {
    en: {
      prompt: "A financial services company must prevent public access to the objects in its Amazon S3 data lake, even if someone creates a policy or ACL that grants public access. Which option meets this requirement with the least operational effort?",
      options: {
        A: ["Use Amazon CloudWatch to ensure that all Amazon S3 resources stay private","CloudWatch monitors metrics and logs. S3 Block Public Access enforces the restriction in the storage service itself."],
        B: ["Set up a high-level advisory committee to review the privacy settings of each object uploaded into Amazon S3","A human review can support governance. A preventive S3 configuration enforces the restriction for all objects in the selected scope."],
        C: ["Use Amazon S3 Block Public Access to block public access to the data lake","With the applicable settings enabled, S3 blocks public permissions from policies or ACLs for the covered operations. An Organizations S3 policy can also apply Block Public Access to selected accounts."],
        D: ["Trigger a lambda function every time an object is uploaded on Amazon S3. The lambda function should change the object settings to make sure it stays private","An upload-triggered function reacts to the event after it occurs. Block Public Access provides preventive control and covers grants in bucket and access point policies."],
      },
      note: "Amazon S3 applies the most restrictive combination of Block Public Access settings for the bucket, access point, and account. An AWS Organizations policy can determine the account’s effective settings. Access for specific identities remains governed by the relevant permissions policies.",
    },
    highlights: { "pt-BR": ["impedir o acesso público","política ou ACL","menor esforço operacional"], en: ["prevent public access","policy or ACL","least operational effort"] },
  },
  53: {
    en: {
      prompt: "Which benefit of Cloud Computing allows AWS to offer lower pay-as-you-go prices as usage from hundreds of thousands of customers is aggregated in the cloud?",
      options: {
        A: ["Massive economies of scale","Spreading infrastructure costs across a large pool of demand lowers the provider's average cost of capacity."],
        B: ["Trade capital expense for variable expense","This describes how the customer pays for resource consumption and reduces the need to invest in capacity up front."],
        C: ["Go global in minutes","Deploying across Regions can bring an application closer to users and serve new markets quickly."],
        D: ["Increased speed and agility","Fast access to resources makes provisioning quicker and experimentation easier."],
      },
      note: "Aggregating demand from many customers lets the provider operate infrastructure at scale. This lowers per-unit costs and helps support lower pay-as-you-go prices.",
    },
    highlights: { "pt-BR": ["preços mais baixos no pagamento conforme o uso","agregar a demanda de centenas de milhares de clientes"], en: ["lower pay-as-you-go prices","usage from hundreds of thousands of customers is aggregated"] },
  },
  54: {
    en: {
      prompt: "Which AWS offering provides general-purpose serverless compute for containers orchestrated by Amazon ECS or Amazon EKS?",
      options: {
        A: ["Amazon SageMaker AI","SageMaker AI uses containers in machine learning workflows such as model training and hosting."],
        B: ["AWS Elastic Beanstalk","Elastic Beanstalk can deploy a Docker application and provision its environment. The question calls for general-purpose serverless capacity for ECS or EKS."],
        C: ["AWS Fargate","Fargate runs tasks and pods from supported orchestrators without requiring customers to manage the underlying servers."],
        D: ["Amazon Simple Notification Service (Amazon SNS)","SNS distributes notifications and messages to topic subscribers."],
      },
      note: "AWS Fargate provides compute capacity for ECS tasks and EKS pods in supported configurations. AWS provisions and maintains the infrastructure that runs those containers.",
    },
    highlights: { "pt-BR": ["computação sem servidor de uso geral","orquestrados pelo Amazon ECS ou pelo Amazon EKS"], en: ["serverless compute for containers","orchestrated by Amazon ECS or Amazon EKS"] },
  },
  55: {
    en: {
      prompt: "Which of the following security misconfigurations have a corresponding built-in AWS Trusted Advisor check? (Select two)",
      options: {
        A: ["When you share IAM user credentials with others","Trusted Advisor can flag known exposed access keys. That is different from identifying whether multiple people used the same credential."],
        B: ["When you don't tag objects in Amazon S3 buckets","Tags can help organize objects and apply policies. The bucket permission check does not require object tags."],
        C: ["When you don't enable data encryption on Amazon S3 Glacier","New S3 objects are encrypted server-side by default, including in archive storage classes. This scenario is not a built-in Trusted Advisor security check."],
        D: ["When a Region has no CloudTrail trail with management event logging enabled","The AWS CloudTrail Management Event Logging check flags Regions with no trail or without logging enabled on any trail. CloudTrail event history is separate from trail configuration."],
        E: ["When you allow public access to Amazon S3 buckets","The Amazon S3 Bucket Permissions check evaluates bucket permissions. It can flag public access identified through bucket policies or ACLs."],
      },
      note: "Security checks include evaluating S3 bucket permissions and CloudTrail management event logging. The CloudTrail check can flag a missing active trail or a log delivery error.",
    },
    highlights: { "pt-BR": ["configurações incorretas de segurança","verificação nativa correspondente","Selecione duas"], en: ["security misconfigurations","built-in AWS Trusted Advisor check","Select two"] },
  },
  56: {
    en: {
      prompt: "A financial services company knows the cost of running its on-premises infrastructure. It wants to model the expected cost of equivalent AWS services before migrating, so it can compare the two amounts. Which tool should it use to create the AWS estimate?",
      options: {
        A: ["AWS Trusted Advisor","It reviews AWS configurations and usage to identify improvements. The scenario calls for an estimate of planned services."],
        B: ["AWS Budgets","It sets thresholds and alerts for cost, usage, or commitments. Pricing Calculator lets customers choose configurations and estimate the cost of a planned architecture."],
        C: ["AWS Pricing Calculator","It calculates an AWS cost estimate from planned services, Regions, configurations, and usage. The known on-premises cost serves as the external comparison baseline."],
        D: ["AWS Cost Explorer","It analyzes historical AWS account costs and usage and provides forecasts based on available data."],
      },
      note: "AWS Pricing Calculator estimates the cost of a planned AWS configuration. The company can compare that estimate with its known on-premises cost. Migration Evaluator can support broader cost analysis and a migration business case.",
    },
    highlights: { "pt-BR": ["custo de sua infraestrutura local","estimar quanto custariam serviços equivalentes na AWS","antes de migrar"], en: ["cost of running its on-premises infrastructure","expected cost of equivalent AWS services","before migrating"] },
  },
  57: {
    en: {
      prompt: "Which option is best suited for load-balancing HTTP and HTTPS traffic when requests must be routed based on the URL path or host name?",
      options: {
        A: ["System Load Balancer","Elastic Load Balancing lists Application, Network, Gateway, and Classic Load Balancers. Application Load Balancer provides host- or path-based HTTP routing."],
        B: ["AWS Auto Scaling","It adjusts resource capacity. For EC2, an Auto Scaling group can register instances with a load balancer that performs the HTTP routing."],
        C: ["Network Load Balancer","It operates at the transport layer and can forward connections carrying HTTP or HTTPS. Routing by HTTP path or host requires application-layer features."],
        D: ["Application Load Balancer","It examines characteristics of HTTP and HTTPS requests to route them to the appropriate target group."],
      },
      note: "Application Load Balancer operates at the application layer and can select a target group based on request attributes such as the URL path and host header.",
    },
    highlights: { "pt-BR": ["tráfego HTTP e HTTPS","caminho da URL ou pelo nome do host"], en: ["HTTP and HTTPS traffic","URL path or host name"] },
  },
  58: {
    en: {
      prompt: "Which pillar of the AWS Well-Architected Framework focuses on selecting resource types and sizes to meet a workload's performance requirements efficiently?",
      options: {
        A: ["Operational Excellence","It focuses on running, monitoring, and improving workload operations."],
        B: ["Reliability","It focuses on performing the intended function correctly, withstanding failures, and recovering after disruptions."],
        C: ["Performance Efficiency","It focuses on selecting and adjusting resources to workload performance needs and monitoring whether the solution meets requirements."],
        D: ["Cost Optimization","It evaluates and reduces spending to deliver business value. The selection in this scenario focuses on meeting performance requirements."],
      },
      note: "Performance Efficiency covers selecting resources that deliver the required performance and reviewing those choices as usage and technology evolve.",
    },
    highlights: { "pt-BR": ["AWS Well-Architected Framework","tipos e tamanhos de recursos","requisitos de desempenho"], en: ["AWS Well-Architected Framework","types and sizes","performance requirements efficiently"] },
  },
  59: {
    en: {
      prompt: "What should an application on an Amazon EC2 instance use to access a DynamoDB table with temporary credentials scoped to the actions it needs?",
      options: {
        A: ["AWS Key Management Service (KMS)","AWS KMS manages cryptographic keys and their use. The application's DynamoDB API access requires a workload identity with appropriate permissions."],
        B: ["AWS IAM user access keys","IAM user access keys are long-term credentials. An instance role provides the temporary credentials required here."],
        C: ["IAM role","A role attached through an instance profile lets the application obtain temporary credentials and access the table according to the associated policies."],
        D: ["Amazon Cognito","Cognito authenticates application users and can provide federated credentials to them. The scenario calls for the EC2 workload's own identity."],
      },
      note: "An instance profile associates the EC2 instance with an IAM role. The SDK can automatically obtain temporary credentials for the role. Its policies define authorized operations and resources.",
    },
    highlights: { "pt-BR": ["instância Amazon EC2","tabela do DynamoDB","credenciais temporárias"], en: ["Amazon EC2 instance","DynamoDB table","temporary credentials"] },
  },
  60: {
    en: {
      prompt: "Which AWS tool combines interactive analysis of an account's historical costs and usage with forecasts for future periods?",
      options: {
        A: ["AWS Cost Explorer","Cost Explorer combines historical analysis with forecasts based on available account data."],
        B: ["AWS Pricing Calculator","It estimates workload costs from user-supplied services and quantities. Cost Explorer provides forecasts based on the account history."],
        C: ["AWS Cost & Usage Report (AWS CUR)","It exports detailed billing and usage data. Cost Explorer provides interactive analysis and forecasting without a customer-built solution over the export."],
        D: ["AWS Budgets","It supports forecasted cost or usage alerts against budget thresholds. Interactive account trend and forecast analysis is a Cost Explorer capability."],
      },
      note: "Cost Explorer provides charts and breakdowns of cost and usage. With sufficient history, it can forecast future periods. AWS Budgets uses forecasts for alerts tied to budget targets.",
    },
    highlights: { "pt-BR": ["análise interativa","histórico de custos e uso","previsões para períodos futuros"], en: ["interactive analysis","historical costs and usage","forecasts for future periods"] },
  },
  61: {
    en: {
      prompt: "Under the AWS Shared Responsibility Model, which task is performed by AWS for a customer workload running on Amazon EC2?",
      options: {
        A: ["Configuring protection for the workload's network communications","The customer configures protections such as traffic rules and encryption options for its communications. AWS maintains the underlying network."],
        B: ["Patching the underlying AWS networking infrastructure","Updating the network components supporting the services falls under security of the cloud, which AWS manages."],
        C: ["Patching guest OS and applications","In EC2, AWS operates the host and virtualization layer. The customer updates the guest operating system and installed applications."],
        D: ["Managing access permissions for the workload","The customer uses IAM to define permissions for identities and resources. AWS operates the IAM service infrastructure."],
      },
      note: "AWS maintains the infrastructure that runs the cloud, including its physical network. The EC2 customer protects the guest operating system, the applications it installs, and the access it grants.",
    },
    highlights: { "pt-BR": ["modelo de responsabilidade compartilhada","carga de trabalho do cliente no Amazon EC2"], en: ["AWS Shared Responsibility Model","customer workload running on Amazon EC2"] },
  },
  62: {
    en: {
      prompt: "Which AWS service will you use to provision the same AWS infrastructure across multiple AWS accounts and regions?",
      options: {
        A: ["AWS Systems Manager","It manages resource operations. CloudFormation provides the StackSets feature that deploys a declared set of resources across accounts and Regions."],
        B: ["AWS Config","It records resource configurations and evaluates them against rules. CloudFormation creates infrastructure stacks from the template."],
        C: ["AWS CloudFormation","StackSets creates and maintains stacks from a template across the selected accounts and Regions."],
        D: ["AWS CodeDeploy","It automates deployment of application revisions to supported targets. The multi-account provisioning described uses CloudFormation stacks."],
      },
      note: "An AWS CloudFormation StackSet uses a template to manage stacks in selected accounts and Regions. Stacks can be created, updated, and deleted according to the configured permissions and targets.",
    },
    highlights: { "pt-BR": ["provisionar a mesma infraestrutura","várias contas e Regiões"], en: ["provision the same AWS infrastructure","multiple AWS accounts and regions"] },
  },
  63: {
    en: {
      prompt: "Which AWS service would you use to create a logically isolated section of the AWS Cloud where you can launch AWS resources in your virtual network?",
      options: {
        A: ["Amazon Virtual Private Cloud (Amazon VPC)","It creates the isolated virtual network and lets you configure resource addressing and connectivity."],
        B: ["Virtual Private Network (VPN)","A VPN connects networks or clients through encrypted tunnels. Amazon VPC creates the virtual network in AWS."],
        C: ["Network Access Control List (Network ACL)","A network ACL controls inbound and outbound traffic for its associated subnets. It is one of the controls configured within a VPC."],
        D: ["Subnet","A subnet is an IP address range within a VPC and is situated in one Availability Zone."],
      },
      note: "A VPC is a virtual network in which you define IP ranges, subnets, and routing for the resources launched in the network.",
    },
    highlights: { "pt-BR": ["seção logicamente isolada","rede virtual definida pelo cliente"], en: ["logically isolated section","your virtual network"] },
  },
  64: {
    en: {
      prompt: "Which of the following use cases are supported by the AWS Marketplace software catalog? (Select two)",
      options: {
        A: ["Buy Amazon EC2 Standard Reserved Instances (RI)","The EC2 Reserved Instance Marketplace trades eligible Standard reservations through Amazon EC2. The AWS Marketplace catalog carries software, data, and services."],
        B: ["Download AWS's own PCI compliance reports from the AWS audit report repository","AWS Artifact provides access to AWS audit reports such as PCI compliance documents."],
        C: ["Buy software packaged in custom Amazon Machine Images (AMIs) by AWS Marketplace sellers","Customers can subscribe to software products delivered as AMIs and launch instances based on those images in their own environment."],
        D: ["Raise request for purchasing AWS Direct Connect connection","Connections are requested through AWS Direct Connect or through an eligible partner, depending on the connection type."],
        E: ["Sell Software as a Service (SaaS) solutions to AWS customers","Sellers can list SaaS offerings on AWS Marketplace and use the pricing models supported by the catalog."],
      },
      note: "AWS Marketplace offers formats including AMIs, SaaS, containers, and professional services. The EC2 Reserved Instance Marketplace is a separate offering for trading eligible Standard reservations.",
    },
    highlights: { "pt-BR": ["catálogo de software do AWS Marketplace","Selecione dois"], en: ["AWS Marketplace software catalog","Select two"] },
  },
  65: {
    en: {
      prompt: "Which AWS feature lists the root user and IAM users in an account and shows credential status fields such as password, access keys, and MFA?",
      options: {
        A: ["AWS Cost & Usage Report (AWS CUR)","CUR exports detailed usage and billing records. Per-user credential fields come from an IAM report."],
        B: ["IAM credential report","It records information such as password presence, active keys, and MFA status. It includes the root user and IAM user identities."],
        C: ["Amazon Inspector","It scans supported workloads for vulnerabilities. The user credential inventory is an IAM feature."],
        D: ["AWS Trusted Advisor","It flags security conditions such as missing MFA on the root user. The credential report lists credential status for each IAM user and the root user."],
      },
      note: "The IAM credential report shows attributes of passwords, access keys, and MFA for the root user and IAM users. It is an auditing report of credential metadata, without the secret values.",
    },
    highlights: { "pt-BR": ["usuário raiz e os usuários do IAM","estado de credenciais"], en: ["root user and IAM users","credential status fields"] },
  },
};
