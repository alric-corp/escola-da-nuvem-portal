const guide = "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/";

export const fundamentalsGuide = {
  version: "1.3",
  releasedAt: "2026-10-29",
  reviewedAt: "2026-12-04",
  url: `${guide}cloud-practitioner-02.html`,
};

export const fundamentalDomains = [
  {
    id: "1", title: "Conceitos da nuvem", weight: 24, accent: "blue",
    tasks: [
      { id: "1.1", title: "Definir os benefícios da nuvem AWS" },
      { id: "1.2", title: "Identificar princípios de arquitetura da nuvem AWS" },
      { id: "1.3", title: "Entender benefícios e estratégias de migração para a nuvem AWS" },
      { id: "1.4", title: "Entender os conceitos de economia da nuvem" },
    ],
  },
  {
    id: "2", title: "Segurança e conformidade", weight: 30, accent: "violet",
    tasks: [
      { id: "2.1", title: "Entender o modelo de responsabilidade compartilhada" },
      { id: "2.2", title: "Entender segurança, governança e conformidade na nuvem AWS" },
      { id: "2.3", title: "Identificar recursos de gerenciamento de acesso" },
      { id: "2.4", title: "Identificar componentes e recursos de segurança" },
    ],
  },
  {
    id: "3", title: "Tecnologia e serviços da nuvem", weight: 34, accent: "teal",
    tasks: [
      { id: "3.1", title: "Definir formas de implantar e operar na nuvem AWS" },
      { id: "3.2", title: "Definir a infraestrutura global da AWS" },
      { id: "3.3", title: "Identificar serviços AWS de computação" },
      { id: "3.4", title: "Identificar serviços AWS de banco de dados" },
      { id: "3.5", title: "Identificar serviços AWS de redes" },
      { id: "3.6", title: "Identificar serviços AWS de armazenamento" },
      { id: "3.7", title: "Identificar serviços AWS de IA, machine learning e analytics" },
      { id: "3.8", title: "Identificar serviços AWS das demais categorias em escopo" },
    ],
  },
  {
    id: "4", title: "Cobrança, preços e suporte", weight: 12, accent: "slate",
    tasks: [
      { id: "4.1", title: "Comparar modelos de preços da AWS" },
      { id: "4.2", title: "Entender recursos de cobrança, orçamento e gestão de custos" },
      { id: "4.3", title: "Identificar recursos técnicos e opções do AWS Support" },
    ],
  },
].map((domain) => ({ ...domain, url: `${guide}cloud-practitioner-02-domain${domain.id}.html` }));
