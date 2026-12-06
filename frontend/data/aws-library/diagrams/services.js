import { diagram, group, link, resource, service } from "./graph.js";
import { dataDiagrams } from "./services-data.js";
import { networkDiagrams } from "./services-network.js";
import { platformDiagrams } from "./services-platform.js";

// Coordenadas: centro do ícone no grid de 8 px. Os limites derivam dos membros.
const ec2 = diagram({
  title: "Aplicação web com EC2 em duas zonas",
  summary: "Um único Application Load Balancer público recebe HTTPS em duas zonas. O balanceador encerra TLS e encaminha requisições HTTP às instâncias EC2 privadas neste exemplo.",
  groups: [
    group("region", "Região AWS", "region", ["vpc"]),
    group("vpc", "VPC da aplicação", "vpc", ["igw", "az-a", "az-b"]),
    group("az-a", "Availability Zone A", "zone", ["public-a", "private-a"]),
    group("az-b", "Availability Zone B", "zone", ["public-b", "private-b"]),
    group("public-a", "Sub-rede pública A", "public", ["alb-a"]),
    group("public-b", "Sub-rede pública B", "public", ["alb-b"]),
    group("private-a", "Sub-rede privada A", "private", ["web-a", "primary"], { pad: [40, 0, 0, 0] }),
    group("private-b", "Sub-rede privada B", "private", ["web-b", "standby"], { pad: [40, 0, 0, 0] }),
    group("asg", "Auto Scaling", "autoscaling", ["web-a", "web-b"], { overlay: true }),
  ],
  nodes: [
    resource("users", "users", "Clientes web", [96, 152], "Navegadores", 136),
    resource("igw", "internet-gateway", "Internet gateway", [520, 152], "Anexado à VPC"),
    resource("alb-a", "alb", "Nó do ALB", [360, 384], "Sub-rede A · termina TLS", 184),
    resource("alb-b", "alb", "Nó do mesmo ALB", [680, 384], "Sub-rede B · termina TLS", 184),
    resource("web-a", "instance", "Instância EC2 A", [360, 640], "Backend do catálogo", 184),
    resource("web-b", "instance", "Instância EC2 B", [680, 640], "Backend do catálogo", 184),
    service("primary", "rds", "RDS primário", [360, 832], "Leitura e gravação", 184),
    service("standby", "rds", "RDS standby", [680, 832], "Reserva · sem leitura", 184),
  ],
  edges: [
    link("users", "igw", "HTTPS", { kind: "traffic", step: 1 }),
    link("igw", "alb-a", "", { kind: "traffic", middle: 264, fromOffset: -12, step: 1 }),
    link("igw", "alb-b", "", { kind: "traffic", middle: 264, fromOffset: 12, step: 1 }),
    link("alb-a", "web-a", "HTTP", { kind: "sync", labelAt: [360, 508], step: 2 }),
    link("alb-b", "web-b", "HTTP", { kind: "sync", labelAt: [680, 508], step: 2 }),
    link("web-a", "primary", "SQL", { kind: "sync", labelAt: [360, 757], step: 3 }),
    link("web-b", "primary", "SQL · mesmo endpoint", {
      kind: "sync", fromSide: "left", toSide: "right", toOffset: -12, via: [[520, 640], [520, 820]], labelAt: [520, 757], labelWidth: 84, step: 3,
    }),
    link("primary", "standby", "Replicação síncrona", { kind: "replication", fromOffset: 12, toOffset: 12, step: 3 }),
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
  // Celular: as duas zonas continuam lado a lado, com rótulos de nó e de limite em duas linhas. As consultas da
  // zona B e a replicação seguem por corredores abaixo das zonas, onde os rótulos cabem inteiros.
  layouts: {
    narrow: {
      nodes: {
        users: [154, 56], igw: [154, 272], "alb-a": [88, 520], "alb-b": [220, 520],
        "web-a": [88, 760], "web-b": [220, 760], primary: [88, 936], standby: [220, 936],
      },
      widths: { "alb-a": 92, "alb-b": 92, "web-a": 92, "web-b": 92, primary: 92, standby: 92 },
      edges: {
        "users>igw": { labelAt: [154, 146] },
        "igw>alb-a": { fromOffset: -12, middle: 360 },
        "igw>alb-b": { fromOffset: 12, middle: 360 },
        "alb-a>web-a": { labelAt: [88, 639] },
        "alb-b>web-b": { labelAt: [220, 639] },
        "web-a>primary": { labelAt: [88, 888] },
        "web-b>primary": { fromSide: "right", toSide: "bottom", toOffset: -12, via: [[292, 760], [292, 1104], [76, 1104]], labelAt: [184, 1104] },
        "primary>standby": { fromSide: "bottom", toSide: "bottom", fromOffset: 12, via: [[100, 1060], [220, 1060]], labelAt: [160, 1060], labelWidth: 80 },
      },
      groups: {
        vpc: { pad: [0, 20, 88, 0] },
        "az-a": { titleWidth: 80 }, "az-b": { titleWidth: 80 },
        "public-a": { titleWidth: 72 }, "public-b": { titleWidth: 72 },
        "private-a": { titleWidth: 72, pad: [24, 0, 0, 0] }, "private-b": { titleWidth: 72, pad: [24, 0, 0, 0] },
      },
      spacing: 8,
      margin: 12,
    },
  },
  focus: {
    ec2: "As instâncias executam o backend e recebem conexões do balanceador por endereços privados.",
    "auto-scaling": "O grupo mantém a capacidade desejada e substitui instâncias não saudáveis nas zonas configuradas.",
  },
});

export const vpcDiagram = diagram({
  title: "VPC com saída à internet por zona",
  summary: "Os gateways NAT ficam em sub-redes públicas. Cada instância privada usa o NAT da própria zona para iniciar conexões IPv4 de saída. As instâncias privadas ficam sem entrada direta da internet.",
  groups: [
    group("region", "Região AWS", "region", ["vpc"]),
    group("vpc", "VPC · 10.0.0.0/16", "vpc", ["igw", "az-a", "az-b"]),
    group("az-a", "Availability Zone A", "zone", ["public-a", "private-a"]),
    group("az-b", "Availability Zone B", "zone", ["public-b", "private-b"]),
    group("public-a", "Pública · 10.0.1.0/24", "public", ["nat-a"]),
    group("public-b", "Pública · 10.0.2.0/24", "public", ["nat-b"]),
    group("private-a", "Privada · 10.0.11.0/24", "private", ["ec2-a"]),
    group("private-b", "Privada · 10.0.12.0/24", "private", ["ec2-b"]),
  ],
  nodes: [
    resource("internet", "internet", "Internet", [96, 152], "IPv4", 120),
    resource("igw", "internet-gateway", "Internet gateway", [520, 152], "Anexado à VPC"),
    resource("nat-a", "nat-gateway", "NAT gateway A", [360, 384], "IP elástico", 184),
    resource("nat-b", "nat-gateway", "NAT gateway B", [680, 384], "IP elástico", 184),
    resource("ec2-a", "instance", "Instância EC2 A", [360, 624], "Sem IP público", 184),
    resource("ec2-b", "instance", "Instância EC2 B", [680, 624], "Sem IP público", 184),
  ],
  edges: [
    link("ec2-a", "nat-a", "Rota ao NAT A", { kind: "traffic", labelAt: [360, 500], step: 1 }),
    link("ec2-b", "nat-b", "Rota ao NAT B", { kind: "traffic", labelAt: [680, 500], step: 1 }),
    link("nat-a", "igw", "Rota ao IGW", { kind: "traffic", middle: 264, toOffset: -12, labelAt: [440, 264], step: 2 }),
    link("nat-b", "igw", "Rota ao IGW", { kind: "traffic", middle: 264, toOffset: 12, labelAt: [600, 264], step: 2 }),
    link("igw", "internet", "Saída IPv4", { kind: "traffic", step: 2 }),
    // Etapa 3: as respostas voltam pelo NAT da zona à instância que iniciou a conexão.
    link("nat-a", "ec2-a", "Respostas", { kind: "return", fromSide: "right", toSide: "right", via: [[416, 384], [416, 624]], labelAt: [416, 540], step: 3 }),
    link("nat-b", "ec2-b", "Respostas", { kind: "return", fromSide: "right", toSide: "right", via: [[736, 384], [736, 624]], labelAt: [736, 540], step: 3 }),
    // O resumo da lição: as instâncias privadas ficam sem entrada direta da internet.
    link("internet", "ec2-a", "Sem entrada direta", { kind: "blocked", route: "vh" }),
  ],
  export: "vpc",
  // Celular: as zonas ficam empilhadas. A saída sobe pela coluna central, as respostas descem pela direita de
  // cada zona e o caminho bloqueado vem da internet pela esquerda até a instância privada.
  layouts: {
    narrow: {
      nodes: { internet: [144, 56], igw: [144, 272], "nat-a": [144, 480], "ec2-a": [144, 680], "nat-b": [144, 880], "ec2-b": [144, 1080] },
      widths: { internet: 120, "nat-a": 120, "nat-b": 120, "ec2-a": 120, "ec2-b": 120 },
      edges: {
        "igw>internet": { labelAt: [144, 146] },
        "nat-a>igw": { labelAt: [144, 358] },
        "nat-b>igw": { fromSide: "right", toSide: "right", fromOffset: -12, via: [[306, 868], [306, 272]], labelAt: [240, 272] },
        "ec2-a>nat-a": { labelAt: [144, 570] },
        "ec2-b>nat-b": { labelAt: [144, 970] },
        "nat-a>ec2-a": { fromSide: "right", toSide: "right", via: [[220, 480], [220, 680]], labelAt: [220, 600] },
        "nat-b>ec2-b": { fromSide: "right", toSide: "right", fromOffset: 12, via: [[220, 892], [220, 1080]], labelAt: [220, 1000] },
        "internet>ec2-a": { fromSide: "left", toSide: "left", via: [[12, 56], [12, 680]], labelAt: [63, 56], labelWidth: 80 },
      },
      groups: {
        vpc: { pad: [0, 16, 0, 0] },
        "public-a": { pad: [0, 64, 0, 0] }, "public-b": { pad: [0, 64, 0, 0] },
        "private-a": { pad: [0, 64, 0, 0] }, "private-b": { pad: [0, 64, 0, 0] },
      },
      spacing: 10,
      margin: 12,
    },
  },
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
});

const objects = diagram({
  title: "Objetos em um bucket regional",
  summary: "A aplicação identifica objetos pela chave no bucket. O S3 recebe operações pela API e aplica as permissões de acesso configuradas.",
  groups: [group("region", "Região AWS", "region", ["s3", "bucket", "object"])],
  nodes: [
    resource("app", "app", "Aplicação", [96, 120], "Cliente da API", 136),
    service("s3", "s3", "Amazon S3", [328, 120], "API de objetos"),
    resource("bucket", "s3-bucket", "Bucket de mídia", [560, 120], "Metadados"),
    resource("object", "s3-object", "capa.jpg", [784, 120], "Objeto", 136),
  ],
  edges: [
    link("app", "s3", "PUT / GET", { kind: "sync" }),
    link("s3", "bucket", "Acesso autorizado", { kind: "sync" }),
    link("bucket", "object", "Contém", { kind: "assoc" }),
  ],
  layouts: {
    narrow: { nodes: { app: [104, 56], s3: [104, 280], bucket: [104, 504], object: [104, 728] }, margin: 12 },
  },
});

const blocks = diagram({
  title: "Volume de blocos anexado à EC2",
  summary: "A instância e o volume EBS deste exemplo ficam na mesma AZ. O sistema operacional vê o volume como dispositivo em bloco. Snapshots permitem restaurar outros volumes.",
  groups: [
    group("region", "Região AWS", "region", ["zone", "snapshot"]),
    group("zone", "Availability Zone A", "zone", ["instance", "volume"]),
  ],
  nodes: [
    resource("instance", "instance", "Instância EC2", [120, 120], "Sistema operacional", 168),
    service("volume", "ebs", "Volume EBS", [360, 120], "Dispositivo em bloco", 168),
    resource("snapshot", "document", "Snapshot EBS", [624, 120], "Backup regional"),
  ],
  edges: [
    link("instance", "volume", "Leitura e gravação", { kind: "sync" }),
    link("volume", "snapshot", "Cria snapshot", { kind: "replication" }),
  ],
});

const files = diagram({
  title: "Arquivos compartilhados por NFS",
  summary: "As aplicações montam o mesmo EFS Regional por alvos de montagem da VPC. Cada cliente do exemplo usa o alvo da sua AZ.",
  groups: [
    group("region", "Região AWS", "region", ["vpc", "efs"]),
    group("vpc", "VPC da aplicação", "vpc", ["az-a", "az-b"]),
    group("az-a", "Availability Zone A", "zone", ["app-a", "target-a"]),
    group("az-b", "Availability Zone B", "zone", ["app-b", "target-b"]),
  ],
  nodes: [
    resource("app-a", "instance", "Instância EC2 A", [120, 120], "Cliente NFS"),
    resource("app-b", "instance", "Instância EC2 B", [120, 336], "Cliente NFS"),
    service("target-a", "efs", "Alvo de montagem A", [360, 120], "Endereço na AZ A", 168),
    service("target-b", "efs", "Alvo de montagem B", [360, 336], "Endereço na AZ B", 168),
    resource("efs", "efs-file-system", "Amazon EFS", [640, 228], "Sistema regional"),
  ],
  edges: [
    link("app-a", "target-a", "NFS", { kind: "sync" }),
    link("app-b", "target-b", "NFS", { kind: "sync" }),
    link("target-a", "efs", "", { kind: "sync", toOffset: -10, middle: 528 }),
    link("target-b", "efs", "", { kind: "sync", toOffset: 10, middle: 528 }),
  ],
});

const api = diagram({
  title: "API serverless com Lambda e DynamoDB",
  summary: "O API Gateway recebe a chamada HTTPS e invoca a função. O Lambda executa o código e acessa a tabela conforme sua função de execução.",
  groups: [group("region", "Região AWS", "region", ["api", "lambda", "ddb"])],
  nodes: [
    resource("client", "client", "Cliente", [96, 120], "App web", 136),
    service("api", "api-gateway", "API Gateway", [336, 120], "Endpoint HTTPS"),
    service("lambda", "lambda", "AWS Lambda", [568, 120], "Executa código"),
    resource("ddb", "dynamodb-table", "Tabela DynamoDB", [800, 120], "Itens persistidos"),
  ],
  edges: [
    link("client", "api", "HTTPS", { kind: "sync", fromOffset: -14, toOffset: -14, step: 1 }),
    link("api", "lambda", "Invoca", { kind: "sync", fromOffset: -14, toOffset: -14, step: 1 }),
    link("lambda", "ddb", "Consulta", { kind: "sync", step: 2 }),
    // A resposta volta pelo mesmo caminho: a função devolve o resultado ao API Gateway, que responde ao cliente.
    link("lambda", "api", "Resultado", { kind: "return", fromOffset: 14, toOffset: 14, step: 3 }),
    link("api", "client", "Resposta da API", { kind: "return", fromOffset: 14, toOffset: 14, step: 3 }),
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
  // Celular: a chamada desce e a resposta sobe pelo mesmo caminho, com os rótulos ao lado de cada linha.
  layouts: {
    narrow: {
      nodes: { client: [120, 56], api: [120, 280], lambda: [120, 504], ddb: [120, 728] },
      edges: {
        "client>api": { fromSide: "bottom", toSide: "top", fromOffset: -12, toOffset: -12, labelAt: [62, 170] },
        "api>client": { fromSide: "top", toSide: "bottom", fromOffset: 12, toOffset: 12, labelAt: [193, 170] },
        "api>lambda": { fromSide: "bottom", toSide: "top", fromOffset: -12, toOffset: -12, labelAt: [76, 412] },
        "lambda>api": { fromSide: "top", toSide: "bottom", fromOffset: 12, toOffset: 12, labelAt: [186, 412] },
      },
      groups: { region: { pad: [0, 48, 0, 0] } },
      margin: 12,
    },
  },
  focus: {
    lambda: "Neste cenário a função responde à API. O exemplo da ficha usa a chegada de uma imagem ao S3 para invocar a função.",
    "api-gateway": "O API Gateway oferece o endpoint HTTPS e encaminha a chamada pela rota configurada.",
  },
});

const fanout = diagram({
  title: "Distribuição de pedidos com SNS, SQS e Lambda",
  summary: "O tópico SNS entrega uma cópia a cada fila inscrita. O mapeamento de origem de eventos do Lambda consulta a fila de processamento e entrega lotes à função. A política de redrive do SQS move mensagens com falhas repetidas para a DLQ.",
  groups: [group("region", "Região AWS", "region", ["producer", "topic", "orders", "audit", "worker", "dlq"])],
  nodes: [
    resource("producer", "app", "API de pedidos", [104, 120], "Produtora"),
    service("topic", "sns", "Tópico SNS", [336, 120], "Distribui cópias"),
    resource("orders", "queue", "Fila de pedidos", [568, 120], "Amazon SQS"),
    resource("audit", "queue", "Fila de auditoria", [336, 344], "Amazon SQS"),
    service("worker", "lambda", "AWS Lambda", [800, 120], "Processa lotes"),
    resource("dlq", "queue", "Fila de falhas", [568, 344], "DLQ do SQS"),
  ],
  edges: [
    link("producer", "topic", "Publica", { kind: "event", step: 1 }),
    link("topic", "orders", "Cópia", { kind: "event", step: 1 }),
    link("topic", "audit", "Cópia", { kind: "event", step: 1 }),
    // O mapeamento de origem de eventos do Lambda consulta a fila (poll); as mensagens chegam à função em lotes.
    link("worker", "orders", "Consulta a fila", { kind: "poll", fromOffset: -14, toOffset: -14, step: 2 }),
    link("orders", "worker", "Lote", { kind: "async", fromOffset: 14, toOffset: 14, step: 2 }),
    link("orders", "dlq", "Redrive", { kind: "async", step: 3 }),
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
  // Celular: o percurso principal desce pela coluna da esquerda; as cópias de auditoria e a DLQ ficam à direita.
  layouts: {
    narrow: {
      nodes: { producer: [80, 56], topic: [80, 280], audit: [232, 280], orders: [80, 504], dlq: [232, 504], worker: [80, 728] },
      widths: { producer: 120, topic: 120, audit: 120, orders: 120, dlq: 120, worker: 120 },
      edges: {
        "worker>orders": { fromSide: "top", toSide: "bottom", fromOffset: 12, toOffset: 12, labelAt: [159, 636] },
        "orders>worker": { fromSide: "bottom", toSide: "top", fromOffset: -12, toOffset: -12, labelAt: [42, 636] },
      },
      margin: 12,
    },
  },
  focus: {
    sqs: "Nesta arquitetura, as filas guardam pedidos e eventos de auditoria. O exemplo da ficha abaixo usa a mesma ideia de fila para gerar relatórios e gravá-los no S3.",
    sns: "O tópico distribui cópias do evento às filas inscritas. Cada fila pode ter seu próprio consumidor.",
  },
});

const eventRouting = diagram({
  title: "Roteamento de eventos por regras",
  summary: "O EventBridge avalia o conteúdo do evento e encaminha eventos correspondentes aos destinos das regras. Uma entrega pode acionar um workflow ou colocar trabalho em uma fila.",
  groups: [group("region", "Região AWS", "region", ["source", "bus", "queue", "workflow"])],
  nodes: [
    resource("source", "app", "App de vendas", [104, 216], "Emite eventos"),
    service("bus", "eventbridge", "Amazon EventBridge", [344, 216], "Barramento e regras", 168),
    resource("queue", "queue", "Fila Amazon SQS", [688, 104], "Evento PedidoCriado", 168),
    service("workflow", "step-functions", "Step Functions", [688, 328], "Pedido cancelado", 168),
  ],
  edges: [
    link("source", "bus", "PutEvents", { kind: "event" }),
    link("bus", "queue", "Regra de criação", { kind: "event", middle: 456, labelAt: [552, 104] }),
    link("bus", "workflow", "Regra de cancelamento", { kind: "event", middle: 456, labelAt: [552, 328], labelWidth: 112 }),
  ],
});

const rds = diagram({
  title: "RDS Multi-AZ com uma instância standby",
  summary: "A aplicação usa o endpoint do RDS para acessar a instância primária. O RDS replica de forma síncrona para outra AZ e troca o destino do endpoint no failover.",
  groups: [
    group("region", "Região AWS", "region", ["vpc"]),
    group("vpc", "VPC · grupo de sub-redes do banco", "vpc", ["az-a", "az-b"]),
    group("az-a", "Availability Zone A", "zone", ["primary"]),
    group("az-b", "Availability Zone B", "zone", ["standby"]),
  ],
  nodes: [
    resource("app", "app", "Aplicação", [96, 200], "Cliente SQL", 136),
    service("primary", "rds", "RDS primário", [376, 200], "Atende consultas", 168),
    resource("standby", "rds-multi-az", "Standby Multi-AZ", [672, 200], "Sem tráfego de leitura", 168),
  ],
  edges: [link("app", "primary", "Endpoint do RDS", { kind: "sync" }), link("primary", "standby", "Replicação síncrona", { kind: "replication" })],
});

const globalTables = diagram({
  title: "DynamoDB Global Tables com réplica ativa",
  summary: "Nesta tabela global com consistência eventual multirregional, cada aplicação lê e grava na réplica local. As alterações são replicadas de forma assíncrona entre as regiões.",
  groups: [
    group("region-a", "Região AWS A", "region", ["app-a", "table-a"]),
    group("region-b", "Região AWS B", "region", ["app-b", "table-b"]),
  ],
  nodes: [
    resource("app-a", "app", "Aplicação A", [160, 104], "Região A", 200),
    resource("app-b", "app", "Aplicação B", [600, 104], "Região B", 200),
    resource("table-a", "dynamodb-table", "Réplica DynamoDB A", [160, 312], "Leitura e gravação local", 200),
    resource("table-b", "dynamodb-table", "Réplica DynamoDB B", [600, 312], "Leitura e gravação local", 200),
  ],
  edges: [
    link("app-a", "table-a", "API local", { kind: "sync" }),
    link("app-b", "table-b", "API local", { kind: "sync" }),
    link("table-a", "table-b", "Replicação assíncrona", { kind: "replication", both: true }),
  ],
});

const cdn = diagram({
  title: "CloudFront com bucket S3 privado",
  summary: "O usuário solicita o arquivo ao ponto de presença. Se o objeto estiver em cache, o CloudFront responde no edge. Em uma falta de cache, acessa o bucket privado por Origin Access Control.",
  groups: [
    group("edge-location", "Ponto de presença", "edge", ["edge"]),
    group("region", "Região AWS da origem", "region", ["origin"]),
  ],
  nodes: [
    resource("client", "client", "Navegador", [96, 128], "Leitor", 136),
    service("edge", "cloudfront", "Amazon CloudFront", [352, 128], "Cache no edge", 168),
    resource("origin", "s3-bucket", "Bucket Amazon S3", [656, 128], "Origem privada", 168),
  ],
  edges: [link("client", "edge", "HTTPS", { kind: "sync" }), link("edge", "origin", "Falta de cache · OAC", { kind: "sync" })],
});

const audit = diagram({
  title: "Trilha de auditoria de chamadas de API",
  summary: "O CloudTrail registra eventos de gerenciamento configurados na trilha e entrega arquivos de log ao bucket. A equipe consulta esses registros para investigar alterações na conta.",
  groups: [group("account", "Conta AWS", "account", ["api", "trail", "logs", "analyst"])],
  nodes: [
    resource("api", "app", "Chamadas de API", [104, 120], "Identidades AWS"),
    service("trail", "cloudtrail", "AWS CloudTrail", [336, 120], "Trilha de auditoria"),
    resource("logs", "s3-bucket", "Bucket de logs", [568, 120], "Arquivos de log"),
    resource("analyst", "users", "Auditoria", [800, 120], "Analisa os logs"),
  ],
  edges: [
    link("api", "trail", "Eventos", { kind: "event" }),
    link("trail", "logs", "Entrega", { kind: "async" }),
    link("analyst", "logs", "Consulta", { kind: "sync" }),
  ],
});

const identity = diagram({
  title: "Acesso a um bucket com função IAM",
  summary: "A aplicação na EC2 usa credenciais temporárias da função IAM para chamar o S3. A política de confiança permite o uso da função e a política de permissões limita as operações.",
  groups: [group("account", "Conta AWS", "account", ["ec2", "role", "s3"])],
  nodes: [
    resource("ec2", "instance", "Aplicação na EC2", [120, 296], "Perfil de instância", 168),
    resource("role", "iam-role", "Função IAM", [416, 96], "Permissões de leitura", 168),
    resource("s3", "s3-bucket", "Bucket S3", [712, 296], "Objetos autorizados", 168),
  ],
  edges: [
    link("ec2", "role", "Obtém credenciais", { kind: "sync", route: "vh" }),
    link("ec2", "s3", "GetObject com credenciais temporárias", { kind: "sync", labelWidth: 160 }),
  ],
});

const hybrid = diagram({
  title: "Conectividade privada com alternativa por VPN",
  summary: "O Direct Connect usa conectividade dedicada e uma interface virtual privada. Uma Site-to-Site VPN sobre a internet pode servir de caminho alternativo, conforme as rotas BGP e os gateways configurados.",
  groups: [
    group("on-premises", "Rede local", "onprem", ["local"]),
    group("region", "Região AWS", "region", ["gateway", "vpc"]),
    group("vpc", "VPC de destino", "vpc", ["app"]),
  ],
  nodes: [
    resource("local", "data-center", "Rede corporativa", [104, 248], "Roteador local"),
    service("direct", "direct-connect", "AWS Direct Connect", [352, 112], "VIF privada", 168),
    resource("vpn", "vpn-connection", "Site-to-Site VPN", [352, 384], "Túneis IPsec", 168),
    resource("gateway", "vpn-gateway", "Gateway virtual", [600, 248], "Acesso à VPC"),
    resource("app", "instance", "Aplicação", [840, 248], "Sub-rede privada"),
  ],
  edges: [
    link("local", "direct", "Link dedicado", { kind: "traffic", route: "vh" }),
    link("direct", "gateway", "BGP", { kind: "traffic", route: "vh" }),
    link("local", "vpn", "Internet", { kind: "traffic", route: "vh" }),
    link("vpn", "gateway", "IPsec", { kind: "traffic", route: "hv" }),
    link("gateway", "app", "", { kind: "traffic", both: true }),
  ],
});

const budgets = diagram({
  type: "process",
  title: "Do limite de orçamento ao aviso",
  summary: "Com base nos dados de custo, o AWS Budgets compara o gasto real ou previsto com o limite configurado. A equipe recebe o aviso e decide como agir.",
  nodes: [
    resource("bill", "document", "Dados de cobrança", [104, 96], "Custo real ou previsto", 168),
    service("budget", "budgets", "AWS Budgets", [344, 96], "Limite configurado"),
    resource("team", "users", "Equipe", [584, 96], "Recebe o aviso"),
  ],
  edges: [link("bill", "budget", "Avalia"), link("budget", "team", "Notifica", { kind: "event" })],
});

const artifact = diagram({
  type: "process",
  title: "Consulta de evidências de conformidade",
  summary: "Uma pessoa autorizada consulta o AWS Artifact e baixa um relatório aplicável para a auditoria. O relatório documenta controles da AWS. A equipe avalia seus próprios controles separadamente.",
  nodes: [
    resource("owner", "users", "Conformidade", [104, 96], "Acesso autorizado"),
    service("artifact", "artifact", "AWS Artifact", [344, 96], "Relatórios AWS"),
    resource("report", "document", "Relatório da AWS", [584, 96], "Evidência para auditoria", 168),
  ],
  edges: [link("owner", "artifact", "Consulta"), link("artifact", "report", "Disponibiliza")],
});

export const serviceDiagrams = {
  ec2, "auto-scaling": ec2, vpc: vpcDiagram,
  s3: objects, ebs: blocks, efs: files, lambda: api, "api-gateway": api,
  sqs: fanout, sns: fanout, eventbridge: eventRouting,
  rds, dynamodb: globalTables, cloudfront: cdn, cloudtrail: audit,
  iam: identity, "direct-connect": hybrid, vpn: hybrid, "site-to-site-vpn": hybrid,
  budgets, artifact,
  ...dataDiagrams, ...networkDiagrams, ...platformDiagrams,
};
