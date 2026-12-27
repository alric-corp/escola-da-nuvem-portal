import { challengeSummary } from "../catalog.js";

// Proposta de catálogo para a segunda onda. O módulo funciona isoladamente nas provas.
export const auditGovernanceSummary = {
  id: "clf-auditoria-governanca-conformidade",
  version: 1,
  title: "Trilha de auditoria, governança e conformidade",
  task: "2.2",
  secondaryTasks: ["2.4"],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Associe cada pedido da auditoria à fonte de evidência adequada na AWS.",
  icon: ["categories", "security"],
  related: ["s:cloudtrail", "s:config", "s:cloudwatch", "s:artifact", "f:auditoria-e-observabilidade", "c:cloudwatch-cloudtrail-config-x-ray"],
};

const options = [
  ["config", "AWS Config"],
  ["artifact", "AWS Artifact"],
  ["cloudtrail", "AWS CloudTrail"],
  ["cloudwatch", "Amazon CloudWatch"],
].map(([id, name]) => ({ id, name, icon: ["services", id] }));

const requirements = {
  R1: { label: "Identidade e horário", text: "Consultar o evento de gerenciamento original para saber qual identidade fez a chamada de API e quando." },
  R2: { label: "Estado e avaliação", text: "Recuperar a configuração anterior do grupo de segurança e consultar a avaliação da regra interna já configurada." },
  R3: { label: "Métrica e alarme", text: "Acompanhar os erros HTTP 5xx do portal e receber um alerta se o total passar de 20 em cinco minutos." },
  R4: { label: "Relatório da AWS", text: "Obter o relatório SOC 2 da AWS para os serviços no escopo da auditoria." },
};

function assessments(requirement, answer, explanations) {
  return Object.fromEntries(options.map(({ id }) => [
    id, { fails: id === answer ? [] : [requirement], explanation: explanations[id] },
  ]));
}

const slots = [
  {
    id: "origem-alteracao",
    title: "Quem alterou o acesso?",
    description: "Identifique a chamada de API que mudou a regra de entrada do grupo de segurança. Procure a identidade e o horário no registro original.",
    requirements: ["R1"],
    assessments: assessments("R1", "cloudtrail", {
      config: "O AWS Config registra o estado do grupo de segurança ao longo do tempo. A autoria e o horário da chamada vêm do evento de gerenciamento.",
      artifact: "O AWS Artifact reúne documentos sobre controles da AWS. Esse pedido exige um registro de atividade da conta da empresa.",
      cloudtrail: "O AWS CloudTrail registra o evento de gerenciamento, incluindo o horário e a identidade que fez a chamada. A identidade pode ser uma sessão de função.",
      cloudwatch: "O CloudWatch Logs pode receber uma cópia encaminhada do evento. O registro original da chamada é gerado pelo AWS CloudTrail.",
    }),
  },
  {
    id: "estado-anterior",
    title: "Como a regra estava antes?",
    description: "Compare as regras de entrada antes e depois da alteração e consulte a avaliação da configuração pela política interna.",
    requirements: ["R2"],
    assessments: assessments("R2", "config", {
      config: "O AWS Config guarda o histórico do recurso registrado e avalia sua configuração conforme as regras habilitadas.",
      artifact: "O AWS Artifact documenta os controles da AWS. Para comparar as regras de entrada desse grupo, use o histórico de configuração da empresa.",
      cloudtrail: "O AWS CloudTrail mostra a chamada e os parâmetros registrados. Para comparar estados do recurso e consultar a avaliação da regra, use o AWS Config.",
      cloudwatch: "O Amazon CloudWatch acompanha a telemetria recebida. Esse pedido exige o estado registrado do recurso e a avaliação da política interna.",
    }),
  },
  {
    id: "alarme-erros",
    title: "Quando os erros sobem?",
    description: "Acompanhe a métrica de falhas do portal. A equipe precisa de um alerta ao ultrapassar o limiar definido.",
    requirements: ["R3"],
    assessments: assessments("R3", "cloudwatch", {
      config: "O AWS Config avalia a configuração do recurso. O alerta pedido depende de uma métrica de operação do portal ao longo do tempo.",
      artifact: "O AWS Artifact fornece documentos para a auditoria. O alerta depende da telemetria operacional do portal.",
      cloudtrail: "O AWS CloudTrail pode registrar uma chamada administrativa que alterou um alarme. A avaliação da métrica e o alerta são funções do Amazon CloudWatch.",
      cloudwatch: "O Amazon CloudWatch acompanha a métrica publicada e avalia o alarme pelo limiar e período definidos. Os logs recebidos ajudam a investigar as falhas.",
    }),
  },
  {
    id: "relatorio-aws",
    title: "Onde está o relatório SOC 2?",
    description: "Obtenha o documento sobre os controles da AWS para a auditoria de fornecedores.",
    requirements: ["R4"],
    assessments: assessments("R4", "artifact", {
      config: "O AWS Config ajuda a documentar os controles avaliados nos recursos da empresa. O relatório solicitado descreve os controles da AWS.",
      artifact: "O AWS Artifact oferece relatórios de conformidade da AWS, como SOC 2. A empresa reúne separadamente as evidências sobre seus próprios controles.",
      cloudtrail: "O AWS CloudTrail fornece evidências de atividade da conta da empresa. O pedido aqui é um relatório de conformidade do provedor.",
      cloudwatch: "O Amazon CloudWatch reúne telemetria da aplicação. O documento solicitado é um relatório de conformidade da AWS.",
    }),
  },
];

export const auditGovernance = {
  ...(challengeSummary(auditGovernanceSummary.id) ?? auditGovernanceSummary),
  factsCheckedAt: "2026-12-12",
  taskDescription: "Escolha a fonte de evidência para cada pedido da auditoria.",
  scenario: "A rede fictícia Pátio dos Museus vende ingressos em um portal. Uma mudança nas regras de entrada do grupo de segurança motivou uma revisão. A auditoria quer reconstruir a mudança, acompanhar falhas do portal e reunir a documentação da AWS.",
  assumptions: [
    ["Conta e Região", "A mudança ocorreu na última semana, na conta e na Região consultadas."],
    ["Histórico de configuração", "A equipe já registrava o grupo de segurança antes da mudança e habilitou a regra que avalia essa configuração."],
    ["Monitoramento", "A aplicação já envia uma métrica de erros HTTP 5xx por período e seus logs operacionais."],
    ["Documentação", "A equipe tem permissão para baixar o relatório da AWS aplicável aos serviços auditados."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4"],
  layout: { kind: "cards", pieceUse: "single", title: "Associe uma fonte a cada pedido", paletteTitle: "Fontes de evidência" },
  options,
  slots,
  requirements,
  hints: [
    "Separe a chamada que causou a mudança do estado do recurso antes e depois dela.",
    "Observe de quem é o controle a comprovar e se a evidência pedida é uma medição ou um documento.",
  ],
  explanations: [
    ["Cruze as fontes", "O evento de gerenciamento ajuda a reconstruir quem fez a mudança e quando. O histórico de configuração mostra o estado observado. As métricas e os logs ajudam a verificar o impacto no portal."],
    ["Separe os controles", "O relatório do provedor descreve controles da AWS. Use registros e avaliações da própria empresa para demonstrar os controles que ela opera."],
  ],
  references: [
    ["Guia CLF-C02 · segurança e conformidade", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Histórico de eventos do AWS CloudTrail", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html"],
    ["Campos de eventos do AWS CloudTrail", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html"],
    ["Encaminhamento de eventos para o CloudWatch Logs", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/send-cloudtrail-events-to-cloudwatch-logs.html"],
    ["Recursos, histórico e regras do AWS Config", "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html"],
    ["Métricas, alarmes e logs do Amazon CloudWatch", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html"],
    ["Documentos de conformidade no AWS Artifact", "https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html"],
  ],
};
