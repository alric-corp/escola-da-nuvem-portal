// Oito planos SINTÉTICOS de recuperação (#165, parte C). Nenhum dado real: IDs genéricos,
// sem nome, e-mail, nota ou resposta. Só para teste e demonstração; não entra no bundle.
// O desafio de armazenamento (classes do S3) só aparece na etapa 'classes-s3'; em 'armazenamento' a lacuna é explícita.
// As referências são escritas à mão; os testes as comparam com o resolvedor real.

const gap = (code) => ({ code });

// Tema → passos literais. `null` em compare/challenge significa lacuna explícita.
const themes = {
  responsabilidade: { title: "Responsabilidade compartilhada", minutes: 25, read: "f:responsabilidade-compartilhada", compare: null, flash: "f:responsabilidade-compartilhada", challenge: "clf-responsabilidade-compartilhada",
    reason: "Separar o que é da AWS e o que é do cliente evita escolher o controle errado em cenários de segurança." },
  "sg-nacl-waf": { title: "Security Group, Network ACL e WAF", minutes: 40, read: "f:seguranca-de-redes", compare: "c:security-groups-network-acls", flash: "s:waf", challenge: null,
    reason: "Security Group e Network ACL filtram o tráfego de rede e o AWS WAF inspeciona requisições HTTP e HTTPS; comparar o nível de atuação de cada um resolve a escolha." },
  identidade: { title: "IAM, Cognito e Identity Center", minutes: 35, read: "f:identidades-e-permissoes", compare: "c:iam-cognito-identity-center", flash: "f:identidades-e-permissoes", challenge: "clf-identidades-menor-privilegio",
    reason: "Distinguir identidade de equipe, de aplicação e de usuário final define qual serviço atende cada cenário." },
  "protecao-deteccao": { title: "Proteção e detecção de ameaças", minutes: 35, read: "f:protecao-e-deteccao", compare: "c:guardduty-inspector-macie-security-hub", flash: "f:protecao-e-deteccao", challenge: "clf-central-seguranca",
    reason: "Cada serviço de detecção olha um tipo de risco diferente; o foco é associar o risco ao serviço." },
  criptografia: { title: "Criptografia e segredos", minutes: 30, read: "f:criptografia", compare: "c:kms-cloudhsm-secrets-manager", flash: "f:criptografia", challenge: "clf-criptografia-chaves-segredos",
    reason: "Chaves, módulos dedicados e segredos têm papéis distintos que costumam ser trocados nas alternativas." },
  "bancos-gerenciados": { title: "Bancos de dados gerenciados", minutes: 45, read: "f:bancos-e-cache", compare: "c:bancos-gerenciados", flash: "c:bancos-gerenciados", challenge: "clf-escolha-bancos-de-dados",
    reason: "Escolher entre modelo relacional, chave-valor, documento e grafo depende do padrão de acesso descrito no cenário." },
  "multi-az-replicas": { title: "Multi-AZ e réplicas de leitura", minutes: 30, read: "s:rds", compare: "c:disponibilidade-e-replicas-rds", flash: "c:disponibilidade-e-replicas-rds", challenge: null,
    reason: "Alta disponibilidade e escala de leitura resolvem problemas diferentes e aparecem juntas nas questões." },
  "rotas-vpc": { title: "Gateways, NAT e endpoints de VPC", minutes: 40, read: "f:vpc-e-rotas", compare: "c:nat-internet-gateway", flash: "c:gateway-interface-endpoint", challenge: null,
    reason: "Entender o caminho do tráfego de saída e de entrada permite distinguir internet gateway, NAT e endpoints." },
  "entrega-global": { title: "Entrega global e DNS", minutes: 35, read: "f:conectividade-e-dns", compare: "c:route-53-cloudfront-global-accelerator", flash: "c:route-53-cloudfront-global-accelerator", challenge: "clf-infraestrutura-global",
    reason: "Roteamento DNS, cache de borda e aceleração de rede são três respostas diferentes para latência." },
  "modelos-compra": { title: "Modelos de compra do EC2", minutes: 30, read: "f:modelos-de-compra", compare: "c:modelos-de-compra", flash: "f:modelos-de-compra", challenge: "clf-modelos-de-preco",
    reason: "Relacionar previsibilidade e tolerância a interrupção ao modelo de compra reduz erros em questões de custo." },
  "ferramentas-custos": { title: "Ferramentas de custos", minutes: 25, read: "f:ferramentas-de-custos", compare: "c:ferramentas-de-custos", flash: "f:ferramentas-de-custos", challenge: "clf-gerenciamento-financeiro",
    reason: "Cada ferramenta responde a uma pergunta diferente sobre gasto: estimar, acompanhar, alertar ou analisar." },
  "computacao-conteineres": { title: "Computação, contêineres e serverless", minutes: 45, read: "f:containers-e-serverless", compare: "c:containers-na-aws", flash: "f:containers-e-serverless", challenge: "clf-escolha-computacao",
    reason: "O nível de gerenciamento que o cliente mantém separa instâncias, contêineres e funções." },
  "elb-autoscaling": { title: "Balanceamento e Auto Scaling", minutes: 35, read: "f:elasticidade-e-resiliencia", compare: "c:escala-elasticidade-e-agilidade", flash: "s:auto-scaling", challenge: "clf-escolha-computacao",
    reason: "Elasticidade e distribuição de carga são complementares; o foco é saber qual problema cada um resolve." },
  "well-architected": { title: "Well-Architected", minutes: 35, read: "f:well-architected", compare: null, flash: "f:well-architected", challenge: "clf-pilares-well-architected",
    reason: "Associar cada pilar ao tipo de decisão que ele orienta ajuda a eliminar alternativas em questões de arquitetura." },
  "infra-global": { title: "Infraestrutura global", minutes: 20, read: "f:infraestrutura-global", compare: null, flash: "f:infraestrutura-global", challenge: "clf-infraestrutura-global",
    reason: "Regiões, zonas de disponibilidade e pontos de presença são a base para raciocinar sobre resiliência e latência." },
  armazenamento: { title: "Armazenamento: objeto, bloco e arquivo", minutes: 40, read: "f:tipos-de-armazenamento", compare: "c:armazenamento-aws", flash: "f:tipos-de-armazenamento", challenge: null,
    reason: "O formato de acesso (objeto, bloco ou arquivo) decide o serviço. O desafio publicado parte do S3 já escolhido e treina classes do S3, por isso a prática desta etapa fica como lacuna explícita." },
  "classes-s3": { title: "Classes de armazenamento do S3", minutes: 30, read: "s:s3", compare: "c:classes-do-s3", flash: "f:classes-do-s3", challenge: "clf-armazenamento-custos",
    reason: "Frequência de acesso e custo de recuperação determinam a classe; o desafio existente treina a escolha." },
  mensageria: { title: "Mensageria e eventos", minutes: 35, read: "f:integracao-e-eventos", compare: "c:mensageria-e-eventos", flash: "c:mensageria-e-eventos", challenge: "clf-integracao-aplicacoes",
    reason: "Fila, publicação/assinatura e barramento de eventos desacoplam sistemas de formas diferentes." },
  observabilidade: { title: "Monitoramento e auditoria", minutes: 35, read: "f:auditoria-e-observabilidade", compare: "c:cloudwatch-cloudtrail-config-x-ray", flash: "f:auditoria-e-observabilidade", challenge: "clf-auditoria-governanca-conformidade",
    reason: "Métricas, registro de chamadas de API e histórico de configuração respondem a perguntas diferentes." },
  "modelos-nuvem": { title: "Modelos de nuvem e de serviço", minutes: 25, read: "f:modelos-de-nuvem", compare: "c:modelos-de-servico", flash: "f:modelos-de-nuvem", challenge: "clf-implantacao-operacao",
    reason: "Nuvem pública, híbrida e on-premises, e IaaS, PaaS e SaaS, formam o vocabulário base das questões." },
  "operacao-aws": { title: "Console, CLI e SDK", minutes: 20, read: "f:operacao-da-aws", compare: null, flash: "f:operacao-da-aws", challenge: "clf-implantacao-operacao",
    reason: "Saber quando usar interface gráfica, linha de comando ou código evita trocar as formas de acesso." },
  migracao: { title: "Estratégias de migração", minutes: 30, read: "f:estrategias-de-migracao", compare: "c:estrategias-de-migracao", flash: "f:estrategias-de-migracao", challenge: "clf-adocao-migracao",
    reason: "Mapear cada estratégia ao esforço de mudança que ela exige organiza as alternativas." },
  suporte: { title: "Planos de suporte", minutes: 20, read: "f:suporte-aws", compare: null, flash: "f:suporte-aws", challenge: "clf-suporte-recursos",
    reason: "Relacionar o plano ao tempo de resposta e ao acesso a recursos de suporte resolve questões diretas." },
  marketplace: { title: "AWS Marketplace", minutes: 15, read: "s:marketplace", compare: null, flash: "s:marketplace", challenge: null,
    reason: "Saber o que o Marketplace oferece e como a cobrança é integrada à conta AWS." },
};

const expand = (id, focus) => {
  const t = themes[id];
  return {
    topicId: id,
    title: t.title,
    reason: `${t.reason} ${focus}`,
    estimateMinutes: t.minutes,
    steps: [
      { kind: "read", ref: t.read, gap: null },
      t.compare ? { kind: "compare", ref: t.compare, gap: null } : { kind: "compare", ref: null, gap: gap("no-reference") },
      { kind: "flashcards", ref: t.flash, gap: null },
      t.challenge ? { kind: "challenge", ref: t.challenge, gap: null } : { kind: "challenge", ref: null, gap: gap("no-challenge") },
      { kind: "training", ref: "clf-c02/treino-rapido", gap: gap("no-theme-filter") },
    ],
  };
};

// Perfil sintético → focos e ordem de tópicos (ordem = prioridade pedagógica do perfil).
const profiles = [
  ["Perfil sintético de segurança e filtros de rede.", ["responsabilidade", "sg-nacl-waf", "identidade", "protecao-deteccao", "criptografia"]],
  ["Perfil sintético de bancos de dados e disponibilidade.", ["bancos-gerenciados", "multi-az-replicas", "migracao", "responsabilidade", "operacao-aws"]],
  ["Perfil sintético de redes, DNS e entrega de conteúdo.", ["rotas-vpc", "entrega-global", "identidade", "modelos-nuvem", "suporte"]],
  ["Perfil sintético de custos e modelos de compra.", ["modelos-compra", "ferramentas-custos", "marketplace", "suporte", "modelos-nuvem"]],
  ["Perfil sintético de computação e escala.", ["computacao-conteineres", "elb-autoscaling", "operacao-aws", "migracao", "criptografia"]],
  ["Perfil sintético de arquitetura e infraestrutura global.", ["infra-global", "well-architected", "responsabilidade", "operacao-aws", "marketplace"]],
  ["Perfil sintético de armazenamento.", ["armazenamento", "classes-s3", "criptografia", "migracao", "marketplace"]],
  ["Perfil sintético de integração e observabilidade.", ["mensageria", "observabilidade", "identidade", "operacao-aws", "suporte"]],
];

export const syntheticPlans = profiles.map(([focus, order], index) => ({
  schemaVersion: 1,
  certification: "clf-c02",
  planId: `plan-sint-${String(index + 1).padStart(2, "0")}`,
  revision: 1,
  topics: order.map((id) => expand(id, focus)),
}));

export const syntheticThemeIds = Object.keys(themes);
