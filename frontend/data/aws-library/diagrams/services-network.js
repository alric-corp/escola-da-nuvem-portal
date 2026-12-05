import { boundary, link, resourceNode as resource, serviceNode as service } from "./graph.js";

const region = (title, box) => boundary(title, "region", box, "region");
const vpc = (title, box) => boundary(title, "vpc", box, "vpc");

const route53 = {
  title: "Route 53 altera o destino em uma falha regional",
  summary: "O DNS responde com o destino secundário saudável. Depois de resolver o nome, o navegador abre a conexão HTTPS diretamente com esse destino.",
  size: [968, 433],
  groups: [region("Região primária", [734, 168, 218, 114]), region("Região secundária", [734, 300, 218, 114])],
  nodes: [
    resource("browser", "client", "Navegador", 22, 155, "loja.example", 156),
    resource("resolver", "internet", "Resolvedor DNS", 277, 73, "Consulta e cache", 192),
    service("dns", "route-53", "Amazon Route 53", 566, 73, "Zona pública · failover", 201),
    resource("primary", "alb", "ALB primário", 754, 204, "Sem saúde", 178),
    resource("secondary", "alb", "ALB secundário", 754, 336, "Saudável", 178),
  ],
  edges: [
    link("browser", "resolver", "Consulta DNS", { kind: "event", fromSide: "top", via: [[100, 105.5]] }),
    link("resolver", "dns", "Consulta à zona", { kind: "event" }),
    link("dns", "resolver", "Resposta: destino secundário", { kind: "event", fromSide: "top", toSide: "top", via: [[666.5, 48], [373, 48]] }),
    link("primary", "dns", "Saúde do alvo", { kind: "event", fromSide: "left", toSide: "bottom", via: [[666.5, 236.5]], labelAt: [613, 202] }),
    link("browser", "secondary", "HTTPS após resolução DNS", { fromSide: "bottom", via: [[100, 368.5]] }),
  ],
  lesson: {
    scenario: "Uma loja mantém o mesmo domínio para o site primário e para a aplicação de recuperação em outra Região.",
    steps: [
      "A zona pública tem dois registros alias com política de failover. Para esses ALBs, o Route 53 avalia a saúde dos alvos conforme a configuração dos registros.",
      "Quando o primário fica sem saúde e o secundário está saudável, o Route 53 retorna o secundário nas novas consultas à zona. O resolvedor repassa a resposta ao navegador.",
      "O navegador inicia uma conexão HTTPS direta com o destino retornado pelo DNS.",
    ],
    result: "O mesmo nome pode levar novos clientes ao ambiente de recuperação sem mudar a URL da loja.",
    limits: ["Respostas em cache podem continuar válidas até o TTL expirar. Conexões já abertas precisam de recuperação própria.", "O failover de DNS não replica dados nem prepara o ambiente secundário."],
    sources: [
      { label: "Failover ativo-passivo no Route 53", url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-types.html" },
      { label: "Saúde dos alvos de registros alias", url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-values-failover-alias.html" },
    ],
  },
};

const accelerator = {
  title: "Entrada anycast para um jogo global",
  summary: "O acelerador padrão recebe UDP em IPs estáticos anycast e usa a rede global da AWS para alcançar endpoints regionais.",
  size: [934, 350],
  groups: [
    boundary("Borda da rede AWS", "control", [284, 85, 261, 159]),
    region("Região A", [692, 34, 227, 119]),
    region("Região B", [692, 194, 227, 119]),
  ],
  nodes: [
    resource("player", "users", "Jogadores", 18, 144, "Cliente do jogo", 160),
    service("edge", "global-accelerator", "Global Accelerator", 303, 144, "IPs estáticos anycast", 223),
    resource("nlb-a", "app", "Endpoint NLB A", 714, 75, "Servidor de jogo A", 185),
    resource("nlb-b", "app", "Endpoint NLB B", 714, 235, "Servidor de jogo B", 185),
  ],
  edges: [
    link("player", "edge", "UDP ao IP fixo"),
    link("edge", "nlb-a", "Rede global AWS", { via: [[614, 176.5], [614, 107.5]] }),
    link("edge", "nlb-b", "Outro destino elegível", { fromSide: "bottom", via: [[414.5, 267.5]], labelAt: [557, 257] }),
  ],
  lesson: {
    scenario: "Um jogo recebe conexões UDP em duas Regiões e precisa manter estáveis os endereços conhecidos pelos jogadores.",
    steps: [
      "O cliente envia pacotes UDP a um dos IPs anycast do acelerador. O tráfego entra pela borda da rede AWS.",
      "O acelerador padrão escolhe um endpoint regional considerando saúde, localização do cliente e a configuração de tráfego.",
      "O Network Load Balancer selecionado distribui os pacotes aos servidores do jogo da sua Região.",
    ],
    result: "Os jogadores usam os mesmos IPs de entrada, enquanto os destinos regionais podem mudar.",
    limits: ["As duas setas regionais indicam destinos possíveis para conexões, sem duplicar pacotes.", "O acelerador não armazena respostas em cache nem preserva o estado de uma partida se o servidor falhar."],
    sources: [{ label: "Endpoints e IPs estáticos do Global Accelerator", url: "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html" }],
  },
};

const privateLink = {
  title: "Uma aplicação lê um segredo por um endpoint privado",
  summary: "A instância acessa a API do Secrets Manager pela interface de rede do endpoint na VPC. O caminho dispensa um internet gateway ou NAT para essa chamada.",
  size: [930, 256],
  groups: [
    region("Região AWS", [14, 12, 901, 228]),
    vpc("VPC da aplicação", [34, 53, 568, 172]),
    boundary("Sub-rede privada", "private", [49, 92, 538, 119], "private-subnet"),
  ],
  nodes: [
    resource("app", "instance", "Aplicação em EC2", 68, 131, "Sem IP público", 183),
    service("endpoint", "privatelink", "Endpoint de interface", 362, 131, "ENI com IP privado", 209),
    service("secrets", "secrets-manager", "AWS Secrets Manager", 687, 131, "API regional", 213),
  ],
  edges: [link("app", "endpoint", "HTTPS"), link("endpoint", "secrets", "AWS PrivateLink")],
  lesson: {
    scenario: "A aplicação em uma sub-rede privada precisa recuperar a senha do banco no Secrets Manager sem passar pela internet pública.",
    steps: [
      "Com DNS privado habilitado, o nome regional da API do Secrets Manager resolve para o IP privado do endpoint de interface.",
      "A instância se conecta por HTTPS à interface do endpoint. O tráfego chega ao Secrets Manager pelo AWS PrivateLink.",
      "O Secrets Manager verifica as permissões aplicáveis e devolve o segredo à aplicação autorizada.",
    ],
    result: "A aplicação usa a API gerenciada pela rede privada e mantém a senha fora do código.",
    limits: ["O endpoint oferece conectividade a um serviço específico. O security group precisa permitir a conexão, e o papel IAM da aplicação ainda deve autorizar a chamada."],
    sources: [{ label: "Usar um endpoint de VPC para o Secrets Manager", url: "https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html" }],
  },
};

const transitGateway = {
  title: "VPCs de equipes usam uma saída compartilhada ao escritório",
  summary: "Os anexos ligam cada VPC e a VPN a um roteador regional. As tabelas do Transit Gateway permitem o caminho de ida e volta ao escritório sem abrir comunicação entre as equipes.",
  size: [1115, 434],
  groups: [region("Região AWS", [14, 12, 852, 404])],
  nodes: [
    service("team-a", "vpc", "VPC de vendas", 42, 86, "10.10.0.0/16", 192),
    service("team-b", "vpc", "VPC de operações", 42, 185, "10.20.0.0/16", 192),
    service("team-c", "vpc", "VPC de suporte", 42, 284, "10.30.0.0/16", 192),
    service("hub", "transit-gateway", "AWS Transit Gateway", 389, 185, "Tabelas de rotas", 218),
    service("vpn", "site-to-site-vpn", "Site-to-Site VPN", 686, 185, "Túneis IPsec", 165),
    resource("office", "data-center", "Escritório", 938, 185, "172.16.0.0/16", 158),
  ],
  edges: [
    link("team-a", "hub", "Anexo da VPC A", { both: true, toSide: "top", via: [[498, 118.5]] }),
    link("team-b", "hub", "Anexo da VPC B", { both: true }),
    link("team-c", "hub", "Anexo da VPC C", { both: true, toSide: "bottom", via: [[498, 316.5]] }),
    link("hub", "vpn", "Anexo VPN", { both: true }),
    link("vpn", "office", "IPsec", { both: true }),
  ],
  lesson: {
    scenario: "Três equipes precisam consultar um sistema na rede do escritório. Cada equipe usa sua própria VPC e deve ficar isolada das demais.",
    steps: [
      "As tabelas das sub-redes enviam o prefixo do escritório ao Transit Gateway pelo anexo da VPC de origem.",
      "A tabela associada aos anexos das equipes tem rota ao escritório pelo anexo VPN. A VPN atravessa a internet em túneis IPsec.",
      "A tabela associada ao anexo VPN contém rotas de retorno aos prefixos das VPCs. A rede do escritório também precisa conhecer os caminhos de volta.",
    ],
    result: "As equipes acessam o sistema local pelo mesmo hub regional, sem rotas entre as VPCs das equipes.",
    limits: ["Esse desenho omite as sub-redes usadas pelos anexos e os detalhes da configuração dos túneis. Regras de segurança ainda precisam permitir o tráfego desejado.", "Os prefixos do exemplo não se sobrepõem. As tabelas de ida e retorno devem ser configuradas conforme a segmentação desejada."],
    sources: [{ label: "Anexos e roteamento no Transit Gateway", url: "https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html" }],
  },
};

const findings = {
  title: "Da detecção à triagem de exposições",
  summary: "A equipe recebe sinais de ameaças, vulnerabilidades, dados sensíveis e postura. O Security Hub correlaciona os sinais disponíveis para indicar exposições que merecem atenção.",
  type: "process",
  size: [1017, 513],
  groups: [
    boundary("Recursos monitorados", "lane", [14, 16, 226, 481]),
    boundary("Serviços que geram achados", "lane", [324, 16, 237, 481]),
  ],
  nodes: [
    resource("activity", "logs", "Atividade da conta", 31, 68, "Ex.: consultas DNS", 192),
    resource("packages", "instance", "Aplicação em EC2", 31, 180, "Pacotes instalados", 192),
    resource("objects", "s3-bucket", "Bucket S3", 31, 292, "Documentos", 192),
    resource("configuration", "app", "Recursos AWS", 31, 404, "Configurações", 192),
    service("guardduty", "guardduty", "Amazon GuardDuty", 343, 68, "Ameaças", 198),
    service("inspector", "inspector", "Amazon Inspector", 343, 180, "Vulnerabilidades", 198),
    service("macie", "macie", "Amazon Macie", 343, 292, "Dados sensíveis", 198),
    service("cspm", "security-hub", "Security Hub CSPM", 343, 404, "Controles de postura", 198),
    service("hub", "security-hub", "AWS Security Hub", 765, 180, "Correlação e triagem", 190),
  ],
  edges: [
    link("activity", "guardduty", "Sinais"),
    link("packages", "inspector", "Varredura"),
    link("objects", "macie", "Classificação"),
    link("configuration", "cspm", "Avaliação"),
    link("guardduty", "hub", "Achado de ameaça", { kind: "event", toSide: "top", via: [[860, 100.5]] }),
    link("inspector", "hub", "Achado de pacote", { kind: "event" }),
    link("macie", "hub", "Achado de dados", { kind: "event", toSide: "bottom", via: [[860, 324.5]] }),
    link("cspm", "hub", "Achado de postura", { kind: "event", toSide: "right", via: [[985, 436.5], [985, 212.5]] }),
  ],
  focus: {
    guardduty: "O GuardDuty analisa sinais de atividade, como consultas DNS do Route 53 Resolver, e gera achados de possíveis ameaças.",
    inspector: "O Inspector avalia os pacotes de instâncias EC2 compatíveis e sinaliza vulnerabilidades conhecidas para triagem.",
    macie: "O Macie classifica objetos S3 compatíveis e indica onde encontrou dados sensíveis, como identificadores pessoais.",
    "security-hub": "O Security Hub correlaciona sinais de outras ferramentas. O Security Hub CSPM, mostrado como uma fonte separada, avalia controles de postura.",
  },
  lesson: {
    scenario: "Um portal de atendimento armazena documentos no S3 e roda em EC2. A equipe precisa distinguir indícios de ameaças, pacotes vulneráveis e dados sensíveis para priorizar a investigação.",
    steps: [
      "GuardDuty analisa a atividade monitorada. Em paralelo, Inspector avalia pacotes instalados em EC2 e Macie classifica objetos S3.",
      "Security Hub CSPM avalia os controles de postura habilitados. O Security Hub usa esse contexto e os sinais compatíveis dos serviços integrados para identificar exposições.",
      "A equipe analisa os achados e prioriza ações, por exemplo, corrigir um pacote vulnerável em um recurso com exposição de rede.",
    ],
    result: "A triagem combina informações de fontes especializadas, mantendo a origem de cada tipo de achado.",
    limits: ["A cobertura depende das contas, Regiões, recursos e tipos de análise habilitados. Um achado isolado pode não ser suficiente para gerar uma exposição correlacionada.", "A investigação e a resposta ficam a cargo da equipe ou de automações configuradas à parte."],
    sources: [
      { label: "Correlação de exposições no AWS Security Hub", url: "https://docs.aws.amazon.com/securityhub/latest/userguide/exposure-findings.html" },
      { label: "Fontes de dados do Amazon GuardDuty", url: "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_data-sources.html" },
      { label: "Análise de instâncias EC2 no Amazon Inspector", url: "https://docs.aws.amazon.com/inspector/latest/user/scanning-ec2.html" },
      { label: "Descoberta de dados sensíveis com Amazon Macie", url: "https://docs.aws.amazon.com/macie/latest/user/data-classification.html" },
    ],
  },
};

const edgeProtection = {
  title: "Proteção de borda para a página de login",
  summary: "O Shield Standard atua contra DDoS de rede e transporte. Na mesma distribuição, o AWS WAF avalia requisições web com regras configuradas pela loja.",
  size: [974, 366],
  groups: [boundary("Borda da rede AWS", "control", [182, 19, 567, 329]), region("Região da aplicação", [770, 95, 188, 126])],
  nodes: [
    resource("browser", "client", "Clientes web", 16, 137, "Navegadores", 142),
    service("distribution", "cloudfront", "Amazon CloudFront", 378, 137, "Distribuição", 196),
    resource("origin", "alb", "ALB da loja", 784, 137, "Origem HTTPS", 159),
    service("shield", "shield", "AWS Shield Standard", 205, 52, "Proteção automática", 207),
    service("waf", "waf", "AWS WAF", 524, 251, "ACL web · /login", 183),
  ],
  edges: [
    link("browser", "distribution", "HTTPS"),
    link("distribution", "origin", "HTTPS permitido"),
    link("shield", "distribution", "Mitigação de DDoS", { kind: "event", toSide: "top", via: [[476, 84.5]], labelAt: [498, 75] }),
    link("waf", "distribution", "ACL web associada", { kind: "event", fromSide: "left", toSide: "bottom", via: [[476, 283.5]], labelAt: [555, 236] }),
  ],
  focus: {
    shield: "O Shield Standard protege automaticamente a distribuição contra ataques DDoS comuns de rede e transporte. O Shield Advanced acrescenta proteções para recursos elegíveis e requer assinatura.",
    waf: "A ACL web do WAF avalia as requisições HTTP e HTTPS. No exemplo, uma regra baseada em taxa pode bloquear excesso de requisições a /login.",
  },
  lesson: {
    scenario: "Durante uma promoção, a loja quer manter a disponibilidade do site e reduzir o abuso da rota de login.",
    steps: [
      "O navegador abre uma conexão HTTPS com a distribuição CloudFront. Na borda, o Shield Standard ajuda a mitigar DDoS de rede e transporte.",
      "A ACL web do AWS WAF avalia a requisição. A equipe configura uma regra baseada em taxa com filtro de escopo para a rota /login.",
      "As requisições de login permitidas seguem até a origem. Requisições bloqueadas pela regra não chegam ao balanceador por essa distribuição.",
    ],
    result: "A distribuição combina mitigação de DDoS na rede com controle de requisições na camada de aplicação.",
    limits: ["A arquitetura omite o controle de acesso à origem. Acesso direto à origem pode contornar a ACL web associada à distribuição.", "Regras baseadas em taxa devem ser ajustadas ao tráfego legítimo. A proteção pode variar conforme os recursos e as configurações utilizadas."],
    sources: [
      { label: "Proteções do AWS Shield Standard", url: "https://docs.aws.amazon.com/waf/latest/developerguide/ddos-standard-summary.html" },
      { label: "Regras baseadas em taxa do AWS WAF", url: "https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html" },
      { label: "Usar AWS WAF com CloudFront", url: "https://docs.aws.amazon.com/waf/latest/developerguide/cloudfront-features.html" },
    ],
  },
};

export const networkDiagrams = {
  "route-53": route53,
  "global-accelerator": accelerator,
  privatelink: privateLink,
  "transit-gateway": transitGateway,
  guardduty: findings,
  inspector: findings,
  macie: findings,
  "security-hub": findings,
  shield: edgeProtection,
  waf: edgeProtection,
};
