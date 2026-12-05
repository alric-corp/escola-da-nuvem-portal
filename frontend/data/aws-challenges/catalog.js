export const challengeCertification = "clf-c02";

export const challengeCatalog = [
  {
    id: "clf-armazenamento-custos",
    version: 1,
    title: "Armazenamento e custos",
    task: "3.6",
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
    domain: "Tecnologia e serviços da nuvem",
    description: "Monte o caminho que distribui os pedidos da loja e permite ao estoque processá-los no seu ritmo.",
    icon: ["categories", "integration"],
    related: ["s:sns", "s:sqs", "s:eventbridge", "s:step-functions", "s:lambda", "f:integracao-e-eventos", "c:mensageria-e-eventos"],
  },
];

export const challengeSummary = (id) => challengeCatalog.find((item) => item.id === id);
