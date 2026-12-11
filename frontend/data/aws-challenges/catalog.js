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
];

export const challengeCatalogOrdered = orderChallenges(challengeCatalog);

export const challengeSummary = (id) => challengeCatalog.find((item) => item.id === id);
