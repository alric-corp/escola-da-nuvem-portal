import { diagram, group, link, resource, service } from "./graph.js";

// Coordenadas: centro do ícone no grid de 8 px. Os limites derivam dos membros.
export const ec2 = diagram({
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
