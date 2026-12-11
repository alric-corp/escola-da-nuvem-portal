// Só metadados: este módulo não importa definições. Quem precisa das definições usa registry.js.
export const challengeCertification = "clf-c02";

// Quatro domínios oficiais do guia CLF-C02. O número do domínio é o primeiro dígito do código da tarefa.
export const challengeDomains = [
  { id: "conceitos-da-nuvem", number: 1, title: "Conceitos da nuvem" },
  { id: "seguranca-conformidade", number: 2, title: "Segurança e conformidade" },
  { id: "tecnologia-servicos", number: 3, title: "Tecnologia e serviços da nuvem" },
  { id: "cobranca-suporte", number: 4, title: "Cobrança, preços e suporte" },
];

// As 19 declarações de tarefa do guia (4 + 4 + 8 + 3).
export const challengeTasks = [
  "1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "2.3", "2.4",
  "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "4.1", "4.2", "4.3",
];

export const challengeDomain = (id) => challengeDomains.find((domain) => domain.id === id);
export const challengeTaskDomainId = (task) => challengeDomains.find(({ number }) => task?.startsWith(`${number}.`))?.id;

// Ordem determinística: os desafios V1 primeiro (na ordem em que foram publicados), depois os demais por ID.
export const compareChallenges = (a, b) => Boolean(b.legacy) - Boolean(a.legacy) ||
  (a.legacy ? 0 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export const orderChallenges = (entries) => [...entries].sort(compareChallenges);

export const challengeCatalog = [
  {
    id: "clf-armazenamento-custos",
    version: 1,
    title: "Armazenamento e custos",
    task: "3.6",
    secondaryTasks: [],
    domainId: "tecnologia-servicos",
    legacy: true,
    domain: "Tecnologia e serviços da nuvem",
    description: "Escolha classes do Amazon S3 para quatro conjuntos de arquivos de uma loja virtual.",
    icon: ["services", "s3"],
    related: ["s:s3", "s:s3-glacier", "f:classes-do-s3", "f:tipos-de-armazenamento", "c:classes-do-s3"],
  },
  {
    id: "clf-integracao-aplicacoes",
    version: 1,
    title: "Integração de aplicações",
    task: "3.8",
    secondaryTasks: [],
    domainId: "tecnologia-servicos",
    legacy: true,
    domain: "Tecnologia e serviços da nuvem",
    description: "Monte o caminho que distribui os pedidos da loja e permite ao estoque processá-los no seu ritmo.",
    icon: ["categories", "integration"],
    related: ["s:sns", "s:sqs", "s:eventbridge", "s:step-functions", "s:lambda", "f:integracao-e-eventos", "c:mensageria-e-eventos"],
  },
  {
    id: "clf-responsabilidade-compartilhada",
    version: 1,
    title: "Quem é responsável?",
    task: "2.1",
    secondaryTasks: [],
    domainId: "seguranca-conformidade",
    domain: "Segurança e conformidade",
    description: "Indique quem responde por cada tarefa de manutenção e segurança em EC2, RDS, Lambda e S3.",
    icon: ["categories","security"],
    related: ["s:ec2","s:rds","s:lambda","s:s3","s:iam","f:responsabilidade-compartilhada"],
  },
  {
    id: "clf-identidades-menor-privilegio",
    version: 1,
    title: "Identidades e menor privilégio",
    task: "2.3",
    secondaryTasks: [],
    domainId: "seguranca-conformidade",
    domain: "Segurança e conformidade",
    description: "Escolha identidades e proteções para pessoas, uma aplicação em EC2 e outra equipe, aplicando menor privilégio.",
    icon: ["services","iam"],
    related: ["s:iam","s:iam-identity-center","s:secrets-manager","s:ec2","s:systems-manager","f:identidades-e-permissoes","f:credenciais-e-federacao","c:iam-cognito-identity-center"],
  },
  {
    id: "clf-central-seguranca",
    version: 1,
    title: "Central de segurança",
    task: "2.4",
    secondaryTasks: ["2.2"],
    domainId: "seguranca-conformidade",
    domain: "Segurança e conformidade",
    description: "Escolha o serviço de proteção, detecção, avaliação ou consolidação para sete necessidades da Loja Aurora.",
    icon: ["services","security-hub"],
    related: ["s:waf","s:shield","s:guardduty","s:inspector","s:security-hub","s:firewall-manager","s:trusted-advisor","f:protecao-e-deteccao"],
  },
  {
    id: "clf-infraestrutura-global",
    version: 1,
    title: "Infraestrutura global",
    task: "3.2",
    secondaryTasks: [],
    domainId: "tecnologia-servicos",
    domain: "Tecnologia e serviços da nuvem",
    description: "Escolha o alcance e a redundância de cada parte da loja para atender clientes em dois países, resistir à falha de uma zona e manter os dados no Brasil.",
    icon: ["groups","region"],
    related: ["s:cloudfront","s:route-53","s:global-accelerator","s:rds","f:infraestrutura-global","f:multi-az-e-recuperacao","c:disponibilidade-e-recuperacao","c:route-53-cloudfront-global-accelerator","c:disponibilidade-e-replicas-rds"],
  },
  {
    id: "clf-escolha-computacao",
    version: 1,
    title: "Escolha de computação",
    task: "3.3",
    secondaryTasks: [],
    domainId: "tecnologia-servicos",
    domain: "Tecnologia e serviços da nuvem",
    description: "Escolha onde cada carga da loja roda e como o site acompanha a variação de tráfego.",
    icon: ["services","ec2"],
    related: ["s:ec2","s:lambda","s:ecs","s:eks","s:fargate","s:auto-scaling","f:computacao-na-aws","f:containers-e-serverless","c:computacao-elastica"],
  },
];

export const challengeCatalogOrdered = orderChallenges(challengeCatalog);

export const challengeSummary = (id) => challengeCatalog.find((item) => item.id === id);
