import { boundary, link, resourceNode as resource, serviceNode as service } from "./graph.js";
import { dataDiagrams } from "./services-data.js";
import { networkDiagrams } from "./services-network.js";
import { platformDiagrams } from "./services-platform.js";

const region = (title, box) => boundary(title, "region", box, "region");
const vpc = (title, box) => boundary(title, "vpc", box, "vpc");
const zone = (title, box) => boundary(title, "zone", box);
const subnet = (title, kind, box) => boundary(title, kind, box, kind + "-subnet");

const ec2 = {
  title: "Aplicação web com EC2 em duas zonas",
  summary: "Um único Application Load Balancer público recebe HTTPS em duas zonas. O balanceador encerra TLS e encaminha requisições HTTP às instâncias EC2 privadas neste exemplo.",
  size: [1000, 625],
  groups: [
    region("Região AWS", [180, 12, 806, 597]),
    vpc("VPC da aplicação", [196, 48, 774, 545]),
    zone("Availability Zone A", [212, 150, 348, 427]),
    zone("Availability Zone B", [604, 150, 350, 427]),
    subnet("Sub-rede pública A", "public", [225, 182, 322, 119]),
    subnet("Sub-rede pública B", "public", [618, 182, 322, 119]),
    subnet("Sub-rede privada A", "private", [225, 331, 322, 232]),
    subnet("Sub-rede privada B", "private", [618, 331, 322, 232]),
    boundary("Auto Scaling", "control", [244, 365, 677, 109], "auto-scaling"),
  ],
  nodes: [
    resource("users", "users", "Clientes web", 15, 71, "Navegadores", 140),
    resource("igw", "internet-gateway", "Internet gateway", 463, 74, "Anexado à VPC", 240),
    resource("alb-a", "alb", "Nó do ALB", 286, 221, "Sub-rede A · termina TLS", 200),
    resource("alb-b", "alb", "Nó do mesmo ALB", 679, 221, "Sub-rede B · termina TLS", 200),
    resource("web-a", "instance", "Instância EC2 A", 286, 401, "Backend do catálogo", 200),
    resource("web-b", "instance", "Instância EC2 B", 679, 401, "Backend do catálogo", 200),
    service("primary", "rds", "RDS primário", 286, 495, "Leitura e gravação", 200),
    service("standby", "rds", "RDS standby", 679, 495, "Reserva · sem leitura", 200),
  ],
  edges: [
    link("users", "igw", "HTTPS", { via: [[169, 103.5], [169, 106.5]], labelAt: [315, 98] }),
    link("igw", "alb-a", "", { fromSide: "bottom", toSide: "top", via: [[583, 144], [386, 144]] }),
    link("igw", "alb-b", "", { fromSide: "bottom", toSide: "top", via: [[583, 144], [779, 144]] }),
    link("alb-a", "web-a", "HTTP", { fromSide: "bottom", toSide: "top", labelAt: [424, 319] }),
    link("alb-b", "web-b", "HTTP", { fromSide: "bottom", toSide: "top", labelAt: [817, 319] }),
    link("web-a", "primary", "SQL", { fromSide: "bottom", toSide: "top", labelAt: [408, 488] }),
    link("web-b", "primary", "SQL · mesmo endpoint", { fromSide: "left", toSide: "right", via: [[579, 433.5], [579, 499], [518, 499], [518, 510]], labelAt: [577, 426] }),
    link("primary", "standby", "Replicação síncrona", { kind: "replication", labelAt: [583, 548] }),
  ],
  lesson: {
    scenario: "Uma loja hospeda o backend do catálogo em duas zonas e mantém os dados em uma implantação RDS Multi-AZ com uma instância standby.",
    steps: [
      "O navegador abre HTTPS com o ALB público. As sub-redes públicas têm rota ao internet gateway, e cada uma abriga um nó do mesmo balanceador.",
      "O listener termina TLS e encaminha HTTP aos alvos saudáveis nas sub-redes privadas. As setas mostram caminhos possíveis. O ALB também pode distribuir tráfego entre zonas.",
      "As instâncias consultam o endpoint primário do RDS. O Auto Scaling repõe capacidade e o RDS mantém uma réplica síncrona para failover.",
    ],
    result: "O backend pode continuar operando em outra zona, e o RDS pode promover a standby após uma falha.",
    limits: [
      "O failover pode interromper conexões temporariamente. A standby desta modalidade fica reservada para failover.",
      "O exemplo termina TLS no ALB. Se o cenário exigir criptografia até o backend, configure HTTPS também no grupo de destinos.",
      "O desenho resume a topologia. Separe os controles de segurança, as rotas e as sub-redes do banco conforme os requisitos da aplicação.",
    ],
    sources: [
      { label: "Sub-redes do Application Load Balancer", url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html" },
      { label: "Listeners HTTPS", url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/create-https-listener.html" },
      { label: "RDS Multi-AZ com standby", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html" },
    ],
  },
  focus: {
    ec2: "As instâncias executam o backend e recebem conexões do balanceador por endereços privados.",
    "auto-scaling": "O grupo mantém a capacidade desejada e substitui instâncias não saudáveis nas zonas configuradas.",
  },
};

export const vpcDiagram = {
  title: "VPC com saída à internet por zona",
  summary: "Os gateways NAT ficam em sub-redes públicas. Cada instância privada usa o NAT da própria zona para iniciar conexões IPv4 de saída. As instâncias privadas ficam sem entrada direta da internet.",
  size: [920, 540],
  groups: [
    region("Região AWS", [168, 14, 735, 509]),
    vpc("VPC · 10.0.0.0/16", [184, 50, 703, 457]),
    zone("Availability Zone A", [200, 175, 323, 317]),
    zone("Availability Zone B", [547, 175, 323, 317]),
    subnet("Pública · 10.0.1.0/24", "public", [213, 208, 296, 120]),
    subnet("Pública · 10.0.2.0/24", "public", [560, 208, 296, 120]),
    subnet("Privada · 10.0.11.0/24", "private", [213, 365, 296, 113]),
    subnet("Privada · 10.0.12.0/24", "private", [560, 365, 296, 113]),
  ],
  nodes: [
    resource("internet", "internet", "Internet", 14, 88, "IPv4", 128),
    resource("igw", "internet-gateway", "Internet gateway", 441, 88, "Anexado à VPC", 196),
    resource("nat-a", "nat-gateway", "NAT gateway A", 326, 249, "IP elástico", 172),
    resource("nat-b", "nat-gateway", "NAT gateway B", 673, 249, "IP elástico", 172),
    resource("ec2-a", "instance", "Instância EC2 A", 326, 402, "Sem IP público", 172),
    resource("ec2-b", "instance", "Instância EC2 B", 673, 402, "Sem IP público", 172),
  ],
  edges: [
    link("ec2-a", "nat-a", "Rota ao NAT A", { fromSide: "top", toSide: "bottom", labelAt: [343, 352] }),
    link("ec2-b", "nat-b", "Rota ao NAT B", { fromSide: "top", toSide: "bottom", labelAt: [691, 352] }),
    link("nat-a", "igw", "Rota ao IGW", { fromSide: "top", toSide: "bottom", via: [[412, 165], [539, 165]], labelAt: [369, 158] }),
    link("nat-b", "igw", "Rota ao IGW", { fromSide: "top", toSide: "bottom", via: [[759, 165], [539, 165]], labelAt: [690, 158] }),
    link("igw", "internet", "Saída IPv4", { fromSide: "left", toSide: "right" }),
  ],
  export: "vpc",
  lesson: {
    scenario: "As instâncias privadas precisam iniciar conexões IPv4 com a internet, por exemplo para baixar atualizações.",
    steps: [
      "A tabela de rotas da sub-rede privada encaminha o tráfego de saída ao NAT gateway da mesma zona.",
      "O NAT público usa um IP elástico e encaminha o tráfego ao internet gateway pela rota da sub-rede pública.",
      "As respostas voltam pelo NAT à instância que iniciou a conexão.",
    ],
    result: "A aplicação tem saída para a internet. O exemplo da ficha mostra outro caminho, de entrada por um balanceador.",
    limits: ["O NAT público atende conexões IPv4 iniciadas dentro da VPC. Uma conexão iniciada na internet requer uma entrada própria, como a do ALB no exemplo da ficha."],
    sources: [{ label: "VPC com servidores em sub-redes privadas e NAT", url: "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-private-subnets-nat.html" }],
  },
};

const objects = {
  title: "Objetos em um bucket regional",
  summary: "A aplicação identifica objetos pela chave no bucket. O S3 recebe operações pela API e aplica as permissões de acesso configuradas.",
  size: [858, 222],
  groups: [region("Região AWS", [210, 13, 631, 194])],
  nodes: [
    resource("app", "app", "Aplicação", 15, 93, "Cliente da API", 142),
    service("s3", "s3", "Amazon S3", 254, 93, "API de objetos", 150),
    resource("bucket", "s3-bucket", "Bucket de mídia", 505, 64, "Metadados", 160),
    resource("object", "s3-object", "capa.jpg", 691, 127, "Objeto", 123),
  ],
  edges: [
    link("app", "s3", "PUT / GET"),
    link("s3", "bucket", "Acesso autorizado", { via: [[449, 125.5], [449, 96.5]], labelAt: [446, 77] }),
    link("bucket", "object", "Contém", { fromSide: "bottom", via: [[585, 159.5]], labelAt: [622, 151] }),
  ],
};

const blocks = {
  title: "Volume de blocos anexado à EC2",
  summary: "A instância e o volume EBS deste exemplo ficam na mesma AZ. O sistema operacional vê o volume como dispositivo em bloco. Snapshots permitem restaurar outros volumes.",
  size: [872, 227],
  groups: [region("Região AWS", [15, 13, 839, 199]), zone("Availability Zone A", [36, 59, 567, 135])],
  nodes: [
    resource("instance", "instance", "Instância EC2", 67, 105, "Sistema operacional", 174),
    service("volume", "ebs", "Volume EBS", 377, 105, "Dispositivo em bloco", 187),
    resource("snapshot", "document", "Snapshot EBS", 676, 105, "Backup regional", 157),
  ],
  edges: [
    link("instance", "volume", "Leitura e gravação"),
    link("volume", "snapshot", "Cria snapshot", { kind: "event" }),
  ],
};

const files = {
  title: "Arquivos compartilhados por NFS",
  summary: "As aplicações montam o mesmo EFS Regional por alvos de montagem da VPC. Cada cliente do exemplo usa o alvo da sua AZ.",
  size: [921, 375],
  groups: [
    region("Região AWS", [16, 12, 890, 348]), vpc("VPC da aplicação", [29, 52, 652, 292]),
    zone("Availability Zone A", [45, 92, 615, 112]), zone("Availability Zone B", [45, 215, 615, 112]),
  ],
  nodes: [
    resource("app-a", "instance", "Instância EC2 A", 70, 128, "Cliente NFS"),
    resource("app-b", "instance", "Instância EC2 B", 70, 251, "Cliente NFS"),
    service("target-a", "efs", "Alvo de montagem A", 430, 128, "Endereço na AZ A", 193),
    service("target-b", "efs", "Alvo de montagem B", 430, 251, "Endereço na AZ B", 193),
    resource("efs", "efs-file-system", "Amazon EFS", 714, 188, "Sistema regional", 176),
  ],
  edges: [
    link("app-a", "target-a", "NFS"),
    link("app-b", "target-b", "NFS"),
    link("target-a", "efs", "", { via: [[692, 160.5], [692, 220.5]] }),
    link("target-b", "efs", "", { via: [[692, 283.5], [692, 220.5]] }),
  ],
};

const api = {
  title: "API serverless com Lambda e DynamoDB",
  summary: "O API Gateway recebe a chamada HTTPS e invoca a função. O Lambda executa o código e acessa a tabela conforme sua função de execução.",
  size: [962, 214],
  groups: [region("Região AWS", [202, 14, 746, 185])],
  nodes: [
    resource("client", "client", "Cliente", 14, 91, "App web", 136),
    service("api", "api-gateway", "API Gateway", 227, 91, "Endpoint HTTPS", 182),
    service("lambda", "lambda", "AWS Lambda", 505, 91, "Executa código", 155),
    resource("ddb", "dynamodb-table", "Tabela DynamoDB", 760, 91, "Itens persistidos", 180),
  ],
  edges: [
    link("client", "api", "HTTPS"),
    link("api", "lambda", "Invoca"),
    link("lambda", "ddb", "Consulta"),
  ],
  lesson: {
    scenario: "Um aplicativo consulta os itens de um catálogo por uma API HTTPS.",
    steps: [
      "O cliente solicita os produtos pela rota da API. O API Gateway encaminha a invocação à função.",
      "A função aplica a lógica da consulta e lê a tabela DynamoDB usando as permissões da sua função de execução.",
      "O resultado retorna ao cliente como resposta da API.",
    ],
    result: "O aplicativo recebe os itens solicitados sem manter um servidor de aplicação dedicado.",
    limits: ["O diagrama resume a chamada e a leitura de dados. Autorização do cliente, tratamento de falhas e observabilidade precisam ser definidos no ambiente real."],
    sources: [
      { label: "API HTTP com Lambda e DynamoDB", url: "https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-dynamo-db.html" },
      { label: "Função de execução do Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html" },
    ],
  },
  focus: {
    lambda: "Neste cenário a função responde à API. O exemplo da ficha usa a chegada de uma imagem ao S3 para invocar a função.",
    "api-gateway": "O API Gateway oferece o endpoint HTTPS e encaminha a chamada pela rota configurada.",
  },
};

const fanout = {
  title: "Distribuição de pedidos com SNS, SQS e Lambda",
  summary: "O tópico SNS entrega uma cópia a cada fila inscrita. O mapeamento de origem de eventos do Lambda consulta a fila de processamento e entrega lotes à função. A política de redrive do SQS move mensagens com falhas repetidas para a DLQ.",
  size: [964, 352],
  groups: [region("Região AWS", [14, 12, 936, 325])],
  nodes: [
    resource("producer", "app", "API de pedidos", 35, 113, "Produtora", 161),
    service("topic", "sns", "Tópico SNS", 287, 113, "Distribui cópias", 167),
    resource("orders", "queue", "Fila de pedidos", 550, 69, "Amazon SQS", 177),
    resource("audit", "queue", "Fila de auditoria", 550, 181, "Amazon SQS", 177),
    service("worker", "lambda", "AWS Lambda", 791, 69, "Processa lotes", 145),
    resource("dlq", "queue", "Fila de falhas", 791, 244, "DLQ do SQS", 144),
  ],
  edges: [
    link("producer", "topic", "Publica"),
    link("topic", "orders", "Cópia", { via: [[497, 145.5], [497, 101.5]], labelAt: [518, 91] }),
    link("topic", "audit", "Cópia", { via: [[497, 145.5], [497, 213.5]], labelAt: [518, 203] }),
    link("orders", "worker", "Lote"),
    link("orders", "dlq", "Redrive", { kind: "event", fromSide: "bottom", via: [[638.5, 154], [751, 154], [751, 276.5]], labelAt: [750, 145] }),
  ],
  lesson: {
    scenario: "Uma loja distribui cada pedido a um consumidor de processamento e a outro de auditoria.",
    steps: [
      "A API publica a compra no tópico SNS. Cada fila inscrita recebe sua cópia.",
      "Um mapeamento de origem de eventos consulta a fila de pedidos e invoca o Lambda em lotes. A fila de auditoria pode ser consumida independentemente.",
      "Se uma mensagem ultrapassar o limite de recebimentos configurado na política de redrive, o SQS a encaminha à fila de falhas.",
    ],
    result: "Processamento e auditoria avançam em ritmos separados, e as mensagens com falhas repetidas ficam disponíveis para análise.",
    limits: ["Em entregas repetidas, o consumidor precisa reconhecer pedidos que já processou. O desenho omite o consumidor da fila de auditoria."],
    sources: [
      { label: "Distribuição de SNS para filas SQS", url: "https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html" },
      { label: "Origem de eventos SQS no Lambda", url: "https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html" },
    ],
  },
  focus: {
    sqs: "Nesta arquitetura, as filas guardam pedidos e eventos de auditoria. O exemplo da ficha abaixo usa a mesma ideia de fila para gerar relatórios e gravá-los no S3.",
    sns: "O tópico distribui cópias do evento às filas inscritas. Cada fila pode ter seu próprio consumidor.",
  },
};

const eventRouting = {
  title: "Roteamento de eventos por regras",
  summary: "O EventBridge avalia o conteúdo do evento e encaminha eventos correspondentes aos destinos das regras. Uma entrega pode acionar um workflow ou colocar trabalho em uma fila.",
  size: [905, 317],
  groups: [region("Região AWS", [15, 12, 873, 291])],
  nodes: [
    resource("source", "app", "App de vendas", 36, 122, "Emite eventos", 170),
    service("bus", "eventbridge", "Amazon EventBridge", 324, 122, "Barramento e regras", 207),
    resource("queue", "queue", "Fila Amazon SQS", 682, 64, "Evento PedidoCriado", 180),
    service("workflow", "step-functions", "Step Functions", 682, 202, "Pedido cancelado", 180),
  ],
  edges: [
    link("source", "bus", "PutEvents"),
    link("bus", "queue", "Regra de criação", { via: [[601, 154.5], [601, 96.5]], labelAt: [605, 85] }),
    link("bus", "workflow", "Regra de cancelamento", { via: [[601, 154.5], [601, 234.5]], labelAt: [605, 224] }),
  ],
};

const rds = {
  title: "RDS Multi-AZ com uma instância standby",
  summary: "A aplicação usa o endpoint do RDS para acessar a instância primária. O RDS replica de forma síncrona para outra AZ e troca o destino do endpoint no failover.",
  size: [942, 245],
  groups: [
    region("Região AWS", [184, 13, 742, 218]), vpc("VPC · grupo de sub-redes do banco", [197, 50, 716, 165]),
    zone("Availability Zone A", [212, 91, 273, 110]), zone("Availability Zone B", [619, 91, 278, 110]),
  ],
  nodes: [
    resource("app", "app", "Aplicação", 16, 120, "Cliente SQL", 142),
    service("primary", "rds", "RDS primário", 258, 120, "Atende consultas", 170),
    resource("standby", "rds-multi-az", "Standby Multi-AZ", 670, 120, "Sem tráfego de leitura", 192),
  ],
  edges: [link("app", "primary", "Endpoint do RDS"), link("primary", "standby", "Replicação síncrona", { kind: "replication" })],
};

const globalTables = {
  title: "DynamoDB Global Tables com réplica ativa",
  summary: "Nesta tabela global com consistência eventual multirregional, cada aplicação lê e grava na réplica local. As alterações são replicadas de forma assíncrona entre as regiões.",
  size: [932, 334],
  groups: [region("Região AWS A", [15, 12, 383, 308]), region("Região AWS B", [534, 12, 383, 308])],
  nodes: [
    resource("app-a", "app", "Aplicação A", 126, 56, "Região A"),
    resource("app-b", "app", "Aplicação B", 645, 56, "Região B"),
    resource("table-a", "dynamodb-table", "Réplica DynamoDB A", 104, 188, "Leitura e gravação local", 211),
    resource("table-b", "dynamodb-table", "Réplica DynamoDB B", 623, 188, "Leitura e gravação local", 211),
  ],
  edges: [
    link("app-a", "table-a", "API local", { fromSide: "bottom", toSide: "top", labelAt: [249, 151] }),
    link("app-b", "table-b", "API local", { fromSide: "bottom", toSide: "top", labelAt: [771, 151] }),
    link("table-a", "table-b", "Replicação assíncrona", { kind: "replication", both: true }),
  ],
};

const cdn = {
  title: "CloudFront com bucket S3 privado",
  summary: "O usuário solicita o arquivo ao ponto de presença. Se o objeto estiver em cache, o CloudFront responde no edge. Em uma falta de cache, acessa o bucket privado por Origin Access Control.",
  size: [894, 226],
  groups: [boundary("Ponto de presença", "zone", [260, 18, 298, 188]), region("Região AWS da origem", [633, 18, 244, 188])],
  nodes: [
    resource("client", "client", "Navegador", 15, 91, "Leitor", 144),
    service("edge", "cloudfront", "Amazon CloudFront", 305, 91, "Cache no edge", 205),
    resource("origin", "s3-bucket", "Bucket Amazon S3", 656, 91, "Origem privada", 190),
  ],
  edges: [link("client", "edge", "HTTPS"), link("edge", "origin", "Falta de cache · OAC")],
};

const audit = {
  title: "Trilha de auditoria de chamadas de API",
  summary: "O CloudTrail registra eventos de gerenciamento configurados na trilha e entrega arquivos de log ao bucket. A equipe consulta esses registros para investigar alterações na conta.",
  size: [945, 219],
  groups: [boundary("Conta AWS", "region", [14, 12, 916, 193])],
  nodes: [
    resource("api", "app", "Chamadas de API", 37, 89, "Identidades AWS", 186),
    service("trail", "cloudtrail", "AWS CloudTrail", 292, 89, "Trilha de auditoria", 163),
    resource("logs", "s3-bucket", "Bucket de logs", 521, 89, "Arquivos de log", 154),
    resource("analyst", "users", "Auditoria", 756, 89, "Analisa os logs", 150),
  ],
  edges: [
    link("api", "trail", "Eventos"),
    link("trail", "logs", "Entrega"),
    link("analyst", "logs", "Consulta", { fromSide: "left", toSide: "right", kind: "event" }),
  ],
};

const identity = {
  title: "Acesso a um bucket com função IAM",
  summary: "A aplicação na EC2 usa credenciais temporárias da função IAM para chamar o S3. A política de confiança permite o uso da função e a política de permissões limita as operações.",
  size: [877, 307],
  groups: [boundary("Conta AWS", "region", [14, 12, 848, 281])],
  nodes: [
    resource("ec2", "instance", "Aplicação na EC2", 42, 133, "Perfil de instância", 177),
    resource("role", "iam-role", "Função IAM", 354, 60, "Permissões de leitura", 177),
    resource("s3", "s3-bucket", "Bucket S3", 672, 133, "Objetos autorizados", 167),
  ],
  edges: [
    link("ec2", "role", "Obtém credenciais", { kind: "event", fromSide: "top", via: [[130.5, 92.5]], labelAt: [245, 85] }),
    link("ec2", "s3", "GetObject com credenciais temporárias", { labelAt: [439, 204], via: [[268, 165.5], [268, 214], [627, 214], [627, 165.5]] }),
  ],
};

const hybrid = {
  title: "Conectividade privada com alternativa por VPN",
  summary: "O Direct Connect usa conectividade dedicada e uma interface virtual privada. Uma Site-to-Site VPN sobre a internet pode servir de caminho alternativo, conforme as rotas BGP e os gateways configurados.",
  size: [969, 356],
  groups: [
    boundary("Rede local", "zone", [15, 15, 208, 321]),
    region("Região AWS", [520, 15, 432, 321]),
    vpc("VPC de destino", [703, 76, 234, 238]),
  ],
  nodes: [
    resource("local", "data-center", "Rede corporativa", 34, 138, "Roteador local", 171),
    service("direct", "direct-connect", "AWS Direct Connect", 295, 64, "VIF privada", 188),
    resource("vpn", "vpn-connection", "Site-to-Site VPN", 295, 227, "Túneis IPsec", 179),
    resource("gateway", "vpn-gateway", "Gateway virtual", 541, 138, "Acesso à VPC", 157),
    resource("app", "instance", "Aplicação", 745, 138, "Sub-rede privada", 166),
  ],
  edges: [
    link("local", "direct", "Link dedicado", { via: [[246, 170.5], [246, 96.5]], labelAt: [245, 85] }),
    link("direct", "gateway", "BGP", { via: [[505, 96.5], [505, 170.5]], labelAt: [511, 86] }),
    link("local", "vpn", "Internet", { kind: "replication", via: [[246, 170.5], [246, 259.5]], labelAt: [245, 249] }),
    link("vpn", "gateway", "IPsec", { kind: "replication", via: [[505, 259.5], [505, 170.5]], labelAt: [505, 249] }),
    link("gateway", "app", "", { both: true }),
  ],
};

const budgets = {
  type: "process",
  title: "Do limite de orçamento ao aviso",
  summary: "Com base nos dados de custo, o AWS Budgets compara o gasto real ou previsto com o limite configurado. A equipe recebe o aviso e decide como agir.",
  size: [816, 174],
  nodes: [
    resource("bill", "document", "Dados de cobrança", 17, 55, "Custo real ou previsto", 180),
    service("budget", "budgets", "AWS Budgets", 310, 55, "Limite configurado", 180),
    resource("team", "users", "Equipe", 610, 55, "Recebe o aviso", 183),
  ],
  edges: [link("bill", "budget", "Avalia"), link("budget", "team", "Notifica")],
};

const artifact = {
  type: "process",
  title: "Consulta de evidências de conformidade",
  summary: "Uma pessoa autorizada consulta o AWS Artifact e baixa um relatório aplicável para a auditoria. O relatório documenta controles da AWS. A equipe avalia seus próprios controles separadamente.",
  size: [820, 174],
  nodes: [
    resource("owner", "users", "Conformidade", 17, 55, "Acesso autorizado", 183),
    service("artifact", "artifact", "AWS Artifact", 321, 55, "Relatórios AWS", 157),
    resource("report", "document", "Relatório da AWS", 598, 55, "Evidência para auditoria", 193),
  ],
  edges: [link("owner", "artifact", "Consulta"), link("artifact", "report", "Disponibiliza")],
};

export const serviceDiagrams = {
  ec2, "auto-scaling": ec2, vpc: vpcDiagram,
  s3: objects, ebs: blocks, efs: files, lambda: api, "api-gateway": api,
  sqs: fanout, sns: fanout, eventbridge: eventRouting,
  rds, dynamodb: globalTables, cloudfront: cdn, cloudtrail: audit,
  iam: identity, "direct-connect": hybrid, vpn: hybrid, "site-to-site-vpn": hybrid,
  budgets, artifact,
  ...dataDiagrams, ...networkDiagrams, ...platformDiagrams,
};
