import { diagram, group, link, resource, service } from "./graph.js";

const route53 = diagram({
  title: "Route 53 altera o destino em uma falha regional",
  summary: "O DNS responde com o destino secundário saudável. Depois de resolver o nome, o navegador abre a conexão HTTPS diretamente com esse destino.",
  groups: [
    group("primary-region", "Região primária", "region", ["primary"]),
    group("secondary-region", "Região secundária", "region", ["secondary"]),
  ],
  nodes: [
    resource("browser", "client", "Navegador", [96, 184], "loja.example", 136),
    resource("resolver", "internet", "Resolvedor DNS", [336, 184], "Consulta e cache"),
    service("dns", "route-53", "Amazon Route 53", [592, 184], "Zona pública · failover", 176),
    resource("primary", "alb", "ALB primário", [872, 184], "Sem saúde"),
    resource("secondary", "alb", "ALB secundário", [872, 440], "Saudável"),
  ],
  edges: [
    link("browser", "resolver", "Consulta DNS", { kind: "sync", fromOffset: -14, toOffset: -14, step: 2 }),
    link("resolver", "dns", "Consulta à zona", { kind: "sync", step: 2 }),
    link("dns", "resolver", "Resposta: destino secundário", { kind: "return", fromSide: "top", toSide: "top", via: [[592, 72], [336, 72]], step: 2 }),
    link("resolver", "browser", "Repassa a resposta", { kind: "return", fromOffset: 14, toOffset: 14, step: 2 }),
    // O Route 53 consulta a saúde dos alvos do registro: a seta parte de quem consulta.
    link("dns", "primary", "Saúde do alvo", { kind: "poll", step: 1 }),
    link("browser", "secondary", "HTTPS após resolução DNS", { kind: "sync", route: "vh", step: 3 }),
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
});

const accelerator = diagram({
  title: "Entrada anycast para um jogo global",
  summary: "O acelerador padrão recebe UDP em IPs estáticos anycast e usa a rede global da AWS para alcançar endpoints regionais.",
  groups: [
    group("edge-network", "Borda da rede AWS", "edge", ["edge"]),
    group("region-a", "Região A", "region", ["nlb-a"]),
    group("region-b", "Região B", "region", ["nlb-b"]),
  ],
  nodes: [
    resource("player", "users", "Jogadores", [96, 232], "Cliente do jogo", 136),
    service("edge", "global-accelerator", "Global Accelerator", [352, 232], "IPs estáticos anycast", 176),
    resource("nlb-a", "app", "Endpoint NLB A", [736, 112], "Servidor de jogo A", 168),
    resource("nlb-b", "app", "Endpoint NLB B", [736, 352], "Servidor de jogo B", 168),
  ],
  edges: [
    link("player", "edge", "UDP ao IP fixo", { kind: "traffic", step: 1 }),
    link("edge", "nlb-a", "Rede global AWS", { kind: "traffic", middle: 488, labelAt: [576, 112], step: 2 }),
    link("edge", "nlb-b", "Outro destino elegível", { kind: "traffic", middle: 488, labelAt: [576, 352], labelWidth: 112, step: 2 }),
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
});

const privateLink = diagram({
  title: "Uma aplicação lê um segredo por um endpoint privado",
  summary: "A instância acessa a API do Secrets Manager pela interface de rede do endpoint na VPC. O caminho dispensa um internet gateway ou NAT para essa chamada.",
  groups: [
    group("region", "Região AWS", "region", ["vpc", "secrets"]),
    group("vpc", "VPC da aplicação", "vpc", ["subnet"]),
    group("subnet", "Sub-rede privada", "private", ["app", "endpoint"]),
  ],
  nodes: [
    resource("app", "instance", "Aplicação em EC2", [128, 136], "Sem IP público", 168),
    service("endpoint", "privatelink", "Endpoint de interface", [376, 136], "ENI com IP privado", 168),
    service("secrets", "secrets-manager", "AWS Secrets Manager", [688, 136], "API regional", 168),
  ],
  edges: [
    link("app", "endpoint", "HTTPS", { kind: "traffic", fromOffset: -14, toOffset: -14, step: 2 }),
    link("endpoint", "secrets", "AWS PrivateLink", { kind: "traffic", fromOffset: -14, toOffset: -14, step: 2 }),
    // O segredo volta à aplicação pelo mesmo endpoint de interface.
    link("secrets", "endpoint", "Devolve o segredo", { kind: "return", fromOffset: 14, toOffset: 14, step: 3 }),
    link("endpoint", "app", "", { kind: "return", fromOffset: 14, toOffset: 14, step: 3 }),
  ],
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
});

const transitGateway = diagram({
  title: "VPCs de equipes usam uma saída compartilhada ao escritório",
  summary: "Os anexos ligam cada VPC e a VPN a um roteador regional. As tabelas do Transit Gateway permitem o caminho de ida e volta ao escritório sem abrir comunicação entre as equipes.",
  groups: [group("region", "Região AWS", "region", ["team-a", "team-b", "team-c", "hub", "vpn"])],
  nodes: [
    service("team-a", "vpc", "VPC de vendas", [112, 112], "10.10.0.0/16"),
    service("team-b", "vpc", "VPC de operações", [112, 304], "10.20.0.0/16"),
    service("team-c", "vpc", "VPC de suporte", [112, 496], "10.30.0.0/16"),
    service("hub", "transit-gateway", "AWS Transit Gateway", [400, 304], "Tabelas de rotas", 168),
    service("vpn", "site-to-site-vpn", "Site-to-Site VPN", [640, 304], "Túneis IPsec"),
    resource("office", "data-center", "Escritório", [896, 304], "172.16.0.0/16"),
  ],
  edges: [
    link("team-a", "hub", "Anexo da VPC A", { kind: "traffic", both: true, route: "hv", labelAt: [256, 112], step: 1 }),
    link("team-b", "hub", "Anexo da VPC B", { kind: "traffic", both: true, step: 1 }),
    link("team-c", "hub", "Anexo da VPC C", { kind: "traffic", both: true, route: "hv", labelAt: [256, 496], step: 1 }),
    link("hub", "vpn", "Anexo VPN", { kind: "traffic", both: true, step: 2 }),
    link("vpn", "office", "IPsec", { kind: "traffic", both: true, step: 2 }),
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
});

const findings = diagram({
  title: "Da detecção à triagem de exposições",
  summary: "A equipe recebe sinais de ameaças, vulnerabilidades, dados sensíveis e postura. O Security Hub correlaciona os sinais disponíveis para indicar exposições que merecem atenção.",
  type: "process",
  groups: [
    group("sources", "Recursos monitorados", "lane", ["activity", "packages", "objects", "configuration"]),
    group("detectors", "Serviços que geram achados", "lane", ["guardduty", "inspector", "macie", "cspm"]),
  ],
  nodes: [
    resource("activity", "logs", "Atividade da conta", [112, 104], "Ex.: consultas DNS", 168),
    resource("packages", "instance", "Aplicação em EC2", [112, 264], "Pacotes instalados", 168),
    resource("objects", "s3-bucket", "Bucket S3", [112, 424], "Documentos", 168),
    resource("configuration", "app", "Recursos AWS", [112, 584], "Configurações", 168),
    service("guardduty", "guardduty", "Amazon GuardDuty", [392, 104], "Ameaças", 168),
    service("inspector", "inspector", "Amazon Inspector", [392, 264], "Vulnerabilidades", 168),
    service("macie", "macie", "Amazon Macie", [392, 424], "Dados sensíveis", 168),
    service("cspm", "security-hub", "Security Hub CSPM", [392, 584], "Controles de postura", 168),
    service("hub", "security-hub", "AWS Security Hub", [760, 344], "Correlação e triagem", 168),
  ],
  edges: [
    link("activity", "guardduty", "Sinais", { step: 1 }),
    link("packages", "inspector", "Varredura", { step: 1 }),
    link("objects", "macie", "Classificação", { step: 1 }),
    link("configuration", "cspm", "Avaliação", { step: 2 }),
    link("guardduty", "hub", "Achado de ameaça", { kind: "event", route: "hv", labelAt: [592, 104], step: 2 }),
    link("inspector", "hub", "Achado de pacote", { kind: "event", toOffset: -12, middle: 640, labelAt: [552, 264], step: 2 }),
    link("macie", "hub", "Achado de dados", { kind: "event", toOffset: 12, middle: 656, labelAt: [552, 424], step: 2 }),
    link("cspm", "hub", "Achado de postura", { kind: "event", route: "hv", labelAt: [592, 584], step: 2 }),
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
});

const edgeProtection = diagram({
  title: "Proteção de borda para a página de login",
  summary: "O Shield Standard atua contra DDoS de rede e transporte. Na mesma distribuição, o AWS WAF avalia requisições web com regras configuradas pela loja.",
  groups: [
    group("edge-network", "Borda da rede AWS", "edge", ["shield", "distribution", "waf"]),
    group("region", "Região da aplicação", "region", ["origin"]),
  ],
  nodes: [
    resource("browser", "client", "Clientes web", [96, 304], "Navegadores", 136),
    service("distribution", "cloudfront", "Amazon CloudFront", [376, 304], "Distribuição", 168),
    resource("origin", "alb", "ALB da loja", [704, 304], "Origem HTTPS"),
    service("shield", "shield", "AWS Shield Standard", [376, 96], "Proteção automática", 168),
    service("waf", "waf", "AWS WAF", [376, 504], "ACL web · /login", 168),
  ],
  edges: [
    link("browser", "distribution", "HTTPS", { kind: "sync", step: 1 }),
    link("distribution", "origin", "HTTPS permitido", { kind: "sync", fromOffset: -14, toOffset: -14, step: 3 }),
    link("distribution", "origin", "Bloqueadas pela regra", { kind: "blocked", fromOffset: 14, toOffset: 14, step: 3 }),
    link("shield", "distribution", "Mitigação de DDoS", { kind: "assoc", step: 1 }),
    link("waf", "distribution", "ACL web associada", { kind: "assoc", step: 2 }),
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
});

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
