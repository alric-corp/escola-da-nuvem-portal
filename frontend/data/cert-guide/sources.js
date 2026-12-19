// Guia da certificação CLF-C02 (#168): fontes oficiais. Todo fato canônico e todo módulo citam uma destas fontes
// pelo id. Cada fonte registra a data em que foi conferida; antes da integração, a data é revista nas páginas oficiais.

export const guideSources = Object.freeze([
  {
    id: "exam-guide",
    label: "Guia do exame AWS Certified Cloud Practitioner (CLF-C02)",
    url: "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
    reviewedAt: "2026-12-12",
  },
  {
    id: "certification-page",
    label: "AWS Certified Cloud Practitioner",
    url: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    reviewedAt: "2026-12-12",
  },
  {
    id: "faqs",
    label: "Perguntas frequentes da AWS Certification",
    url: "https://aws.amazon.com/certification/faqs/",
    reviewedAt: "2026-12-12",
  },
  {
    id: "before-testing",
    label: "Políticas da AWS Certification: antes da prova",
    url: "https://aws.amazon.com/certification/policies/before-testing/",
    reviewedAt: "2026-12-12",
  },
  {
    id: "after-testing",
    label: "Políticas da AWS Certification: depois da prova",
    url: "https://aws.amazon.com/certification/policies/after-testing/",
    reviewedAt: "2026-12-12",
  },
  {
    id: "recertification",
    label: "Recertificação da AWS Certification",
    url: "https://aws.amazon.com/certification/recertification/",
    reviewedAt: "2026-12-12",
  },
].map((source) => Object.freeze(source)));

export const guideSourceById = (id) => guideSources.find((source) => source.id === id);
