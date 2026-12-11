import { challengeSummary } from "../catalog.js";

// Resumo proposto para o catálogo (#151). O integrador copia esta entrada para catalog.js; depois disso `challengeSummary` a devolve
// e o fallback abaixo deixa de ser usado. shortcut: fallback temporário até o registro, remover quando a entrada existir no catálogo.
export const networkConnectivitySummary = {
  id: "clf-redes-conectividade",
  version: 1,
  title: "Redes e conectividade",
  task: "3.5",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Monte a rede de uma loja virtual: publicação da aplicação, dados privados, saída para a internet e conexão do escritório.",
  icon: ["services", "vpc"],
  related: ["s:vpc", "s:route-53", "s:direct-connect", "s:site-to-site-vpn", "c:nat-internet-gateway", "c:security-groups-network-acls"],
};

const requirements = {
  R1: { label: "Rede isolada", text: "A loja tem uma rede virtual logicamente isolada, com intervalo de endereços próprio, que reúne as sub-redes e os demais componentes." },
  R2: { label: "Camada web", text: "Os servidores web ficam em uma sub-rede cuja tabela de rotas envia o tráfego para a internet por um Internet Gateway." },
  R3: { label: "Dados privados", text: "O banco de dados fica em uma sub-rede cuja tabela de rotas não tem rota para um Internet Gateway." },
  R4: { label: "Internet nos dois sentidos", text: "Recursos com endereço público se comunicam com a internet nos dois sentidos: respondem aos clientes e também podem ser alcançados por eles." },
  R5: { label: "Saída sem IP público", text: "Uma carga em sub-rede privada inicia conexões com a internet sem ter endereço IP público." },
  R6: { label: "Sem entrada iniciada de fora", text: "Conexões iniciadas pela internet não chegam à carga por esse caminho." },
  R7: { label: "Caminho dos pacotes", text: "Cada sub-rede tem regras que dizem para onde enviar o tráfego conforme o destino, por exemplo para a internet ou para a saída controlada." },
  R8: { label: "Nome para endereço", text: "O nome da loja é traduzido em um endereço, com política de roteamento de DNS, sem transportar o tráfego da aplicação." },
  R9: { label: "Filtro com estado", text: "O filtro fica junto ao recurso, aplica regras de entrada e de saída e libera automaticamente a resposta ao tráfego permitido." },
  R10: { label: "Filtro sem estado", text: "O filtro fica no limite da sub-rede, avalia regras de entrada e de saída separadamente e não libera a resposta automaticamente." },
  R11: { label: "Escritório na rede privada", text: "A rede do escritório alcança os recursos privados da VPC por uma conexão privada, sem expor a aplicação à internet." },
};

const options = [
  { id: "vpc", name: "Amazon VPC", icon: ["services", "vpc"] },
  { id: "public-subnet", name: "Sub-rede pública", icon: ["groups", "public-subnet"] },
  { id: "private-subnet", name: "Sub-rede privada", icon: ["groups", "private-subnet"] },
  { id: "route-table", name: "Tabela de rotas", icon: ["services", "vpc"] },
  { id: "internet-gateway", name: "Internet Gateway", icon: ["resources", "internet-gateway"] },
  { id: "nat-gateway", name: "NAT Gateway", icon: ["resources", "nat-gateway"] },
  { id: "security-group", name: "Security Group", icon: ["services", "vpc"] },
  { id: "network-acl", name: "Network ACL", icon: ["resources", "network-acls"] },
  { id: "route-53", name: "Amazon Route 53", icon: ["services", "route-53"] },
  { id: "site-to-site-vpn", name: "AWS Site-to-Site VPN", icon: ["services", "site-to-site-vpn"] },
  { id: "direct-connect", name: "AWS Direct Connect", icon: ["services", "direct-connect"] },
];

const slots = [
  {
    id: "rede", title: "Rede da loja", description: "A rede virtual que contém tudo o que a loja usa na AWS.", requirements: ["R1"],
    assessments: {
      vpc: { fails: [], explanation: "A VPC é a rede virtual logicamente isolada. Você define o intervalo de endereços e, dentro dela, cria sub-redes, rotas e gateways." },
      "public-subnet": { fails: ["R1"], explanation: "Uma sub-rede é uma faixa de endereços dentro da VPC e fica em uma única zona de disponibilidade. Ela não é a rede inteira." },
      "private-subnet": { fails: ["R1"], explanation: "Uma sub-rede privada é uma divisão da VPC. Ela depende da VPC para existir." },
    },
    wrongRole: "Esse componente atua dentro ou ao redor de uma VPC. Ele não é a rede virtual que contém os demais.",
  },
  {
    id: "web", title: "Servidores web", description: "Recebem os clientes da loja.", requirements: ["R2"],
    assessments: {
      "public-subnet": { fails: [], explanation: "Uma sub-rede é pública quando sua tabela de rotas tem uma rota para um Internet Gateway. A rota sozinha não basta: o recurso também precisa de endereço público para falar com a internet em IPv4." },
      "private-subnet": { fails: ["R2"], explanation: "Uma sub-rede privada não tem rota para o Internet Gateway. Sem essa rota, o recurso não se comunica com a internet por ele, mesmo que tenha endereço público." },
      vpc: { fails: ["R2"], explanation: "A VPC reúne as sub-redes. O que torna uma sub-rede pública é a rota da sua própria tabela de rotas." },
    },
    wrongRole: "Esse componente não é o lugar onde os servidores ficam. A posição pede uma sub-rede.",
  },
  {
    id: "dados", title: "Banco de dados", description: "Guarda os pedidos e os clientes, sem rota direta para a internet.", requirements: ["R3"],
    assessments: {
      "private-subnet": { fails: [], explanation: "Uma sub-rede sem rota para o Internet Gateway não troca tráfego direto com a internet. Os servidores web da mesma VPC ainda podem alcançá-la, conforme as regras de filtragem." },
      "public-subnet": { fails: ["R3"], explanation: "A tabela de rotas de uma sub-rede pública tem rota para o Internet Gateway. Isso aproxima o banco da internet sem necessidade." },
      vpc: { fails: ["R3"], explanation: "A VPC não é o lugar do banco. A posição pede uma sub-rede cuja tabela de rotas não tenha rota para a internet." },
    },
    wrongRole: "Esse componente não é o lugar onde o banco de dados fica. A posição pede uma sub-rede.",
  },
  {
    id: "internet", title: "Porta para a internet", description: "Permite que a sub-rede pública troque tráfego com a internet.", requirements: ["R4"],
    assessments: {
      "internet-gateway": { fails: [], explanation: "O Internet Gateway permite a comunicação entre a VPC e a internet. Recursos com endereço público podem iniciar conexões e ser alcançados. Os filtros de rede ainda decidem o que passa." },
      "nat-gateway": { fails: ["R4"], explanation: "O NAT Gateway serve a recursos sem endereço público e só aceita conexões iniciadas de dentro da VPC. Não faz a loja ser alcançada pelos clientes." },
      "route-table": { fails: ["R4"], explanation: "A tabela de rotas aponta o destino do tráfego. Para a internet, a rota precisa de um Internet Gateway como alvo. Ela não substitui o gateway." },
      "site-to-site-vpn": { fails: ["R4"], explanation: "A conexão VPN liga a rede do escritório à VPC. Ela não é a porta dos clientes da loja na internet." },
    },
    wrongRole: "Esse componente não é a porta entre a VPC e a internet.",
  },
  {
    id: "saida", title: "Saída sem IP público", description: "A carga de relatórios, em sub-rede privada, baixa atualizações na internet.", requirements: ["R5", "R6"],
    assessments: {
      "nat-gateway": { fails: [], explanation: "O NAT Gateway traduz o endereço da carga, que continua privado. As conexões partem de dentro da VPC e os serviços externos não iniciam conexão com a carga. O NAT público fica em sub-rede pública e as rotas da sub-rede privada apontam para ele." },
      "internet-gateway": { fails: ["R5", "R6"], explanation: "Para IPv4, o Internet Gateway só atende recursos com endereço público ou Elastic IP, e aceita tráfego nos dois sentidos. Ele serve à exposição pública, não à saída sem endereço público." },
      "route-table": { fails: ["R5", "R6"], explanation: "A rota indica o alvo. Sem um NAT Gateway como alvo, não há tradução de endereço para a carga privada sair." },
      "site-to-site-vpn": { fails: ["R5", "R6"], explanation: "A VPN leva o tráfego ao escritório. Ela não é um caminho de saída para a internet pública." },
      "direct-connect": { fails: ["R5", "R6"], explanation: "O Direct Connect liga a rede do escritório à AWS. Ele não dá acesso de saída à internet para uma sub-rede privada." },
    },
    wrongRole: "Esse componente não oferece saída para a internet com endereço privado.",
  },
  {
    id: "rotas", title: "Escolha do caminho", description: "Define, por sub-rede, para onde enviar o tráfego de cada destino.", requirements: ["R7"],
    assessments: {
      "route-table": { fails: [], explanation: "Cada rota tem um destino e um alvo, como um Internet Gateway ou um NAT Gateway. O tráfego segue o alvo conforme o endereço de destino." },
      "route-53": { fails: ["R7"], explanation: "O Route 53 resolve nomes em endereços (DNS). Ele não decide o próximo salto dos pacotes dentro da VPC." },
      "security-group": { fails: ["R7"], explanation: "O Security Group permite ou nega tráfego. Ele não escolhe o caminho dos pacotes." },
      "network-acl": { fails: ["R7"], explanation: "A Network ACL permite ou nega tráfego na fronteira da sub-rede. Ela não escolhe o caminho dos pacotes." },
    },
    wrongRole: "Esse componente não define o caminho dos pacotes por destino.",
  },
  {
    id: "dns", title: "Nome da loja", description: "Os clientes digitam um nome. Alguém precisa traduzi-lo em endereço.", requirements: ["R8"],
    assessments: {
      "route-53": { fails: [], explanation: "O Route 53 é um serviço de DNS. Ele responde com o endereço do recurso e pode usar política de roteamento e verificação de saúde. O tráfego da aplicação segue depois pela rede." },
      "route-table": { fails: ["R8"], explanation: "A tabela de rotas trata endereços IP. Ela não traduz nomes de domínio." },
      "internet-gateway": { fails: ["R8"], explanation: "O Internet Gateway entrega o tráfego, mas não traduz nomes em endereços." },
      "nat-gateway": { fails: ["R8"], explanation: "O NAT Gateway traduz endereços IP de conexões. Ele não resolve nomes de domínio." },
    },
    wrongRole: "Esse componente não traduz nomes de domínio em endereços.",
  },
  {
    id: "sg", title: "Filtro junto ao recurso", description: "Libera só as portas necessárias do servidor e deixa a resposta voltar sem regra extra.", requirements: ["R9"],
    assessments: {
      "security-group": { fails: [], explanation: "O Security Group é com estado. Se uma regra permite a entrada de uma requisição, a resposta sai sem depender das regras de saída. Ele só tem regras de permissão." },
      "network-acl": { fails: ["R9"], explanation: "A Network ACL não tem estado. Uma regra de entrada não libera a resposta, que precisa de regra de saída própria. Ela atua na sub-rede, não no recurso." },
    },
    wrongRole: "Esse componente não é um filtro de tráfego com estado junto ao recurso.",
  },
  {
    id: "nacl", title: "Filtro na fronteira da sub-rede", description: "Uma camada extra, com regras numeradas de permitir e negar para a sub-rede inteira.", requirements: ["R10"],
    assessments: {
      "network-acl": { fails: [], explanation: "A Network ACL não tem estado e avalia regras de entrada e de saída na ordem numérica, com permitir e negar. Cada sub-rede tem uma Network ACL." },
      "security-group": { fails: ["R10"], explanation: "O Security Group tem estado e fica junto ao recurso. Ele não é o filtro da fronteira da sub-rede." },
    },
    wrongRole: "Esse componente não é um filtro sem estado na fronteira da sub-rede.",
  },
  {
    id: "escritorio", title: "Conexão do escritório", description: "A equipe do escritório acessa os sistemas internos da loja sem passar pela aplicação pública.", requirements: ["R11"],
    assessments: {
      "site-to-site-vpn": { fails: [], explanation: "A Site-to-Site VPN usa túneis IPsec criptografados. O tráfego segue por uma conexão de rede configurada entre o equipamento do escritório e a VPC." },
      "direct-connect": { fails: [], explanation: "O Direct Connect é um enlace de rede dedicado entre o escritório e a AWS, sem passar pelos provedores de internet. Ele não criptografa o tráfego por padrão. Criptografia exige outra opção, como uma VPN sobre ele ou MACsec." },
      "internet-gateway": { fails: ["R11"], explanation: "O Internet Gateway é a porta pública da VPC. Usá-lo para o escritório expõe os sistemas à internet." },
      "nat-gateway": { fails: ["R11"], explanation: "O NAT Gateway permite saída para a internet. Ele não liga a rede do escritório à VPC." },
      "route-53": { fails: ["R11"], explanation: "O Route 53 resolve nomes. Ele não cria uma conexão entre o escritório e a VPC." },
    },
    wrongRole: "Esse componente não liga a rede do escritório à VPC.",
  },
];

export const networkConnectivity = {
  ...(challengeSummary("clf-redes-conectividade") ?? networkConnectivitySummary),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar os componentes de redes da AWS e sua função",
  scenario: "Uma loja virtual fictícia precisa publicar sua aplicação, manter os dados em rede privada, permitir que uma carga sem IP público baixe atualizações da internet e conectar o escritório à AWS. Associe a cada função o componente de rede mais adequado.",
  assumptions: [
    ["Escopo", "Use um componente por posição. O exercício é conceitual: não há endereços, comandos nem configuração de firewall, e uma peça sozinha não torna a rede segura."],
    ["Tráfego IPv4", "Considere tráfego IPv4 e uma única VPC. O acesso de saída por IPv6 usa outro componente, fora deste exercício."],
    ["Conexão do escritório", "A VPN e o Direct Connect atendem à posição. A escolha real depende de prazo, banda, custo e exigências de conformidade, que o exercício não fixa."],
  ],
  layout: { kind: "cards", title: "Associe cada função a um componente de rede", paletteTitle: "Componentes de rede" },
  options, slots, requirements,
  hints: [
    "Separe três perguntas: onde o recurso fica, por onde o tráfego passa e quem decide o que pode entrar ou sair.",
    "Traduzir um nome em endereço é diferente de escolher o caminho do pacote. Sair para a internet também é diferente de ser alcançado por ela.",
  ],
  explanations: [
    ["Exposição e saída", "O Internet Gateway permite tráfego nos dois sentidos para recursos com endereço público. O NAT Gateway serve a recursos privados que só iniciam conexões. A sub-rede é pública ou privada conforme a rota da sua tabela."],
    ["Filtros de tráfego", "O Security Group tem estado e fica junto ao recurso. A Network ACL não tem estado e fica no limite da sub-rede. Usar os dois é possível, mas nenhum, sozinho, torna a rede segura."],
    ["Nomes e caminhos", "O Route 53 faz DNS e escolhe respostas por política de roteamento de DNS. As tabelas de rotas decidem o próximo salto dos pacotes dentro da VPC."],
    ["VPN e Direct Connect", "A VPN cria túneis criptografados e é configurada sobre uma conexão de rede existente. O Direct Connect é um enlace dedicado e não criptografa o tráfego por padrão."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["O que é a Amazon VPC", "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html"],
    ["Tabelas de rotas da VPC", "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html"],
    ["Internet Gateway", "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html"],
    ["NAT Gateway", "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html"],
    ["Security Groups", "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html"],
    ["Network ACLs", "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html"],
    ["O que é o Amazon Route 53", "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html"],
    ["O que é o AWS Site-to-Site VPN", "https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html"],
    ["O que é o AWS Direct Connect", "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html"],
    ["Criptografia no AWS Direct Connect", "https://docs.aws.amazon.com/directconnect/latest/UserGuide/encryption-in-transit.html"],
  ],
};
