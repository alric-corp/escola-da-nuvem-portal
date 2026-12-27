import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-06 (#344): O dia da auditoria, tarefa 2.2 (Domínio 2 — Segurança e conformidade).
// Diferencia relatórios e acordos da AWS (AWS Artifact), evidências do ambiente do cliente (AWS CloudTrail,
// AWS Config e Amazon CloudWatch), acompanhamento contínuo de controles (AWS Audit Manager em configuração ativa)
// e escopo de conformidade por serviço, setor e Região sob responsabilidade compartilhada.
export const auditDaySummary = {
  id: "clf-dia-da-auditoria",
  version: 1,
  title: "O dia da auditoria",
  task: "2.2",
  secondaryTasks: [],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Ajude a Cooperativa Vereda no dia da auditoria, separando documentos da AWS, evidências técnicas da própria conta, acompanhamento de controles e escopo regulatório.",
  icon: ["services", "artifact"],
  related: [
    "s:cloudtrail", "s:config", "s:cloudwatch", "s:artifact",
    "f:auditoria-e-observabilidade", "f:governanca-e-conformidade", "c:cloudwatch-cloudtrail-config-x-ray",
  ],
};

const options = [
  { id: "artifact", name: "AWS Artifact", icon: ["services", "artifact"] },
  { id: "cloudtrail", name: "AWS CloudTrail", icon: ["services", "cloudtrail"] },
  { id: "config", name: "AWS Config", icon: ["services", "config"] },
  { id: "cloudwatch", name: "Amazon CloudWatch", icon: ["services", "cloudwatch"] },
  { id: "audit-manager", name: "AWS Audit Manager", icon: ["categories", "security"] },
  { id: "escopo-conformidade", name: "Conformidade por serviço, setor e Região (responsabilidade compartilhada)", icon: ["groups", "region"] },
];

const requirements = {
  R1: { label: "R1", text: "Obter atestados e relatórios de auditoria independentes sobre os controles físicos e de infraestrutura operados pela própria AWS." },
  R2: { label: "R2", text: "Consultar e gerenciar termos e acordos de conformidade celebrados entre a AWS e as contas da organização." },
  R3: { label: "R3", text: "Validar quais serviços entram no escopo regulatório do setor, em qual Região os dados devem residir e quais controles continuam sob responsabilidade do cliente." },
  R4: { label: "R4", text: "Identificar nos registros de atividade da conta quem executou uma chamada de API, quando e a partir de qual origem." },
  R5: { label: "R5", text: "Verificar, no histórico de configuração dos buckets, se a criptografia padrão usou chaves do AWS KMS conforme a regra interna." },
  R6: { label: "R6", text: "Apresentar métricas operacionais de desempenho, logs emitidos pela aplicação e histórico de disparo de alarmes." },
  R7: { label: "R7", text: "Reunir evidências de forma contínua e organizá-las por controles de um framework de auditoria para apoiar a revisão do auditor." },
};

const assess = (req, answer, notes) =>
  Object.fromEntries(options.map(({ id }) => [id, { fails: id === answer ? [] : [req], explanation: notes[id] }]));

const slots = [
  {
    id: "relatorios-provedor",
    title: "1. Certificações ISO e relatórios SOC da infraestrutura AWS",
    description: "A auditoria externa quer comprovar que os data centers e controles gerenciados pela própria AWS passaram por auditoria independente recente.",
    requirements: ["R1"],
    assessments: assess("R1", "artifact", {
      artifact: "Atende: o AWS Artifact fornece acesso sob demanda aos relatórios de segurança e conformidade da própria AWS (como SOC e ISO), auditados por terceiros independentes.",
      cloudtrail: "Não atende: o AWS CloudTrail registra chamadas de API feitas na conta do cliente; ele não guarda os certificados de auditoria dos data centers da AWS.",
      config: "Não atende: o AWS Config avalia a configuração dos recursos criados pelo cliente, não os relatórios de auditoria do provedor AWS.",
      cloudwatch: "Não atende: o Amazon CloudWatch monitora métricas e logs operacionais, não documentos de certificação da AWS.",
      "audit-manager": "Não atende: o AWS Audit Manager organiza evidências do uso que a empresa faz da AWS; os relatórios oficiais da própria AWS ficam no AWS Artifact.",
      "escopo-conformidade": "Não atende: conhecer a divisão de responsabilidades é importante, mas o local concreto para baixar o relatório SOC ou ISO da AWS é o AWS Artifact.",
    }),
  },
  {
    id: "acordos-regulatorios",
    title: "2. Consulta a acordos de conformidade aplicáveis às contas",
    description: "O jurídico da cooperativa precisa revisar e administrar acordos formais de conformidade disponibilizados pela AWS para contas sujeitas a regras específicas de proteção de dados.",
    requirements: ["R2"],
    assessments: assess("R2", "artifact", {
      artifact: "Atende: além de relatórios do provedor, o AWS Artifact permite revisar, aceitar e gerenciar acordos de conformidade (Artifact Agreements) para a conta ou para a organização.",
      cloudtrail: "Não atende: o AWS CloudTrail registra eventos de API depois que ocorrem, mas não é o portal de revisão e aceite de acordos regulatórios com a AWS.",
      config: "Não atende: o AWS Config acompanha inventário e regras técnicas de recursos, não acordos jurídicos e regulatórios com o provedor.",
      cloudwatch: "Não atende: o Amazon CloudWatch cuida de observabilidade operacional, sem relação com gestão de acordos de conformidade.",
      "audit-manager": "Não atende: o AWS Audit Manager coleta evidências técnicas para avaliações internas; acordos formais com a AWS são gerenciados no AWS Artifact.",
      "escopo-conformidade": "Não atende: este conceito orienta o planejamento arquitetural, mas a ferramenta onde o jurídico revisa e aceita acordos com a AWS é o AWS Artifact.",
    }),
  },
  {
    id: "escopo-setor-regiao",
    title: "3. Novo módulo financeiro com exigência setorial e de residência no Brasil",
    description: "Um diretor pergunta se «basta rodar na AWS» para o novo módulo cumprir automaticamente normas do setor financeiro e de residência nacional dos dados.",
    requirements: ["R3"],
    assessments: assess("R3", "escopo-conformidade", {
      artifact: "Não atende: baixar relatórios da AWS no Artifact comprova a parte do provedor, mas não escolhe a Região dos dados nem torna a aplicação da cooperativa automaticamente aderente à norma.",
      cloudtrail: "Não atende: registrar chamadas de API é apenas um dos controles técnicos do cliente; não define elegibilidade por serviço, setor ou residência regional.",
      config: "Não atende: o AWS Config verifica regras técnicas nos recursos, mas não substitui a verificação de serviços em escopo no programa setorial e da Região exigida.",
      cloudwatch: "Não atende: monitorar métricas não responde à exigência de residência regional nem à divisão de conformidade entre provedor e cliente.",
      "audit-manager": "Não atende: mesmo automatizando evidências, nenhum serviço torna uma empresa automaticamente compatível com uma regulamentação.",
      "escopo-conformidade": "Atende: a conformidade é compartilhada e específica por serviço, setor e Região. A cooperativa deve conferir quais serviços estão no escopo do programa aplicável, manter os dados na Região exigida e configurar seus próprios controles — usar a AWS nunca garante conformidade automática.",
    }),
  },
  {
    id: "autoria-mudanca",
    title: "4. Quem alterou a política de retenção na sexta-feira às 21h?",
    description: "O auditor identificou uma alteração em uma política da conta e pediu o registro original mostrando qual identidade executou a ação, o horário exato e o endereço de origem.",
    requirements: ["R4"],
    assessments: assess("R4", "cloudtrail", {
      artifact: "Não atende: o AWS Artifact traz relatórios sobre controles da AWS, não o histórico de quem executou ações na conta da cooperativa.",
      cloudtrail: "Atende: o AWS CloudTrail registra a atividade da conta e as chamadas de API feitas pelo console, CLI, SDK ou outros serviços, informando quem fez a ação, quando e de onde.",
      config: "Não atende: o AWS Config mostra como o recurso ficou antes e depois e se cumpria uma regra, mas a autoria detalhada da chamada de API vem do AWS CloudTrail.",
      cloudwatch: "Não atende: o Amazon CloudWatch foca métricas, logs operacionais e alarmes; o registro primário de governança das chamadas de API da conta é do AWS CloudTrail.",
      "audit-manager": "Não atende: o AWS Audit Manager pode consumir eventos do CloudTrail como fonte, mas a fonte original que responde quem fez a chamada de API e quando é o AWS CloudTrail.",
      "escopo-conformidade": "Não atende: o auditor pediu o registro técnico de uma chamada específica na conta, papel do AWS CloudTrail.",
    }),
  },
  {
    id: "linha-do-tempo-recursos",
    title: "5. Criptografia padrão dos buckets ao longo do trimestre",
    description: "A regra exige chaves do AWS KMS na criptografia padrão dos buckets do Amazon S3. Ela já era avaliada a cada alteração dessa configuração. A auditoria pede o histórico e os resultados dos últimos 90 dias.",
    requirements: ["R5"],
    assessments: assess("R5", "config", {
      artifact: "Não atende: o AWS Artifact não inspeciona como a cooperativa configurou seus próprios buckets.",
      cloudtrail: "Não atende: o AWS CloudTrail lista eventos de chamadas de API, mas não monta sozinho o inventário contínuo de estado do recurso nem avalia regras de configuração.",
      config: "Atende: o AWS Config guarda o histórico dos buckets monitorados e avalia esta regra quando a configuração do recurso muda. A regra verifica se a criptografia padrão usa chaves do AWS KMS. A criptografia automática com chaves do S3 fica abaixo da exigência interna.",
      cloudwatch: "Não atende: o Amazon CloudWatch acompanha desempenho e logs em tempo de execução, não a linha do tempo de configuração e conformidade dos recursos.",
      "audit-manager": "Não atende: o AWS Audit Manager usa o AWS Config como uma de suas fontes para montar dossiês de auditoria, mas o serviço que mantém o histórico de estado e avalia regras de configuração dos recursos é o AWS Config.",
      "escopo-conformidade": "Não atende: esta solicitação exige a evidência técnica do estado dos recursos da conta, fornecida pelo AWS Config.",
    }),
  },
  {
    id: "desempenho-e-alarmes",
    title: "6. Evidência de tempo de resposta, erros da aplicação e alertas de plantão",
    description: "A revisão operacional quer comprovar que o sistema monitorava a taxa de erros da aplicação e disparava alertas automáticos para o plantão quando a latência subia.",
    requirements: ["R6"],
    assessments: assess("R6", "cloudwatch", {
      artifact: "Não atende: documentos de conformidade da AWS não registram métricas nem logs da aplicação da cooperativa.",
      cloudtrail: "Não atende: o AWS CloudTrail registra ações administrativas e de API na conta AWS, não métricas de tempo de resposta da aplicação nem alarmes de latência.",
      config: "Não atende: o AWS Config acompanha mudanças na configuração dos recursos AWS, não a telemetria operacional e os logs de execução do aplicativo.",
      cloudwatch: "Atende: o Amazon CloudWatch coleta métricas e logs operacionais dos recursos e aplicações, exibe painéis de desempenho e aciona alarmes quando um indicador ultrapassa o limite.",
      "audit-manager": "Não atende: o AWS Audit Manager não monitora latência em tempo real nem dispara alarmes operacionais para a equipe de plantão.",
      "escopo-conformidade": "Não atende: aqui o auditor pede a ferramenta de monitoramento operacional e alarmes, que é o Amazon CloudWatch.",
    }),
  },
  {
    id: "acompanhamento-controles",
    title: "7. Dossiê contínuo mapeando evidências aos controles da auditoria",
    description: "Em vez de coletar capturas de tela manualmente a cada trimestre, a equipe de risco (em conta já habilitada) quer consolidar evidências automáticas do uso da AWS, associá-las aos controles de um framework e gerar um relatório de avaliação para os auditores.",
    requirements: ["R7"],
    assessments: assess("R7", "audit-manager", {
      artifact: "Não atende: o AWS Artifact entrega relatórios prontos sobre a própria AWS; ele não avalia nem empacota evidências dos controles internos operados pela cooperativa.",
      cloudtrail: "Não atende: o AWS CloudTrail gera logs brutos de atividade de API, mas não organiza frameworks de controles nem monta relatórios consolidados de avaliação para auditoria.",
      config: "Não atende: o AWS Config avalia regras técnicas de recursos e serve de insumo, porém não substitui a consolidação de uma avaliação completa mapeada a controles de auditoria.",
      cloudwatch: "Não atende: o Amazon CloudWatch monitora métricas e logs operacionais, sem estruturar dossiês de controles para auditores.",
      "audit-manager": "Atende: em configurações habilitadas para clientes elegíveis, o AWS Audit Manager coleta continuamente evidências (como dados de CloudTrail, Config e Security Hub), mapeia-as a controles de frameworks e gera relatórios para apoiar o auditor — lembrando que cabe ao auditor, e não à ferramenta, atestar a conformidade final.",
      "escopo-conformidade": "Não atende: definir escopo regional e setorial é uma decisão de governança, enquanto o pedido aqui é automatizar a coleta e organização de evidências por controle no AWS Audit Manager.",
    }),
  },
];

export const auditDay = {
  ...(challengeSummary(auditDaySummary.id) ?? auditDaySummary),
  factsCheckedAt: "2026-12-26",
  taskDescription: "Tarefa 2.2 · Reconhecer recursos de governança, relatórios de conformidade e fontes de evidência de auditoria na AWS.",
  scenario: "Chegou o dia da auditoria anual na Cooperativa Vereda, uma instituição fictícia. Auditores externos, o departamento jurídico e a revisão operacional trouxeram sete solicitações. Você precisa indicar onde buscar cada evidência ou qual critério de conformidade aplicar, diferenciando o que comprova os controles da AWS, o que comprova o ambiente do cliente e como organizar o acompanhamento contínuo.",
  assumptions: [
    ["Ambiente preparado", "Na conta e na Região auditadas, o AWS CloudTrail, o AWS Config, o Amazon CloudWatch e uma configuração já existente do AWS Audit Manager estavam ativos durante todo o trimestre."],
    ["Disponibilidade vigente", "Configurações existentes do AWS Audit Manager continuam coletando evidências e gerando relatórios de avaliação para clientes elegíveis (o serviço entrou em manutenção para novas ativações)."],
    ["Sem conformidade automática", "Usar a AWS ou ativar uma ferramenta de auditoria apoia a coleta de evidências, mas nunca torna uma empresa automaticamente compatível com leis ou normas: o cliente responde por seus controles e o auditor valida a aderência."],
    ["Escopo", "Simulação conceitual de nível Foundational (CLF-C02), sem consultas técnicas, código ou dados reais."],
  ],
  assumptionNote: "Uma mesma fonte pode atender a mais de uma solicitação da auditoria.",
  layout: {
    kind: "diagram", pieceUse: "reusable",
    choiceLabel: "Escolher fonte",
    reuseNote: "Uma mesma fonte pode atender a mais de uma solicitação da auditoria.",
    title: "Direcione cada pedido da sala de auditoria para a fonte correta",
    diagramLabel: "Sala de auditoria da Cooperativa Vereda em três mesas",
    paletteTitle: "Serviços e critérios de conformidade e auditoria",
    paletteOrder: [
      "cloudwatch", "escopo-conformidade", "cloudtrail", "audit-manager", "config", "artifact",
    ],
    steps: [
      {
        title: "Mesa 1 · Provedor AWS, acordos e escopo regulatório",
        description: "O que a AWS comprova, quais acordos se aplicam e o limite da responsabilidade compartilhada.",
        branches: [
          { slot: "relatorios-provedor" },
          { slot: "acordos-regulatorios" },
          { slot: "escopo-setor-regiao" },
        ],
      },
      {
        title: "Mesa 2 · Evidências técnicas do ambiente da cooperativa",
        description: "Chamadas de API, histórico de configuração dos recursos e telemetria operacional.",
        branches: [
          { slot: "autoria-mudanca" },
          { slot: "linha-do-tempo-recursos" },
          { slot: "desempenho-e-alarmes" },
        ],
      },
      {
        title: "Mesa 3 · Consolidação contínua por controles",
        description: "Como transformar registros técnicos dispersos em evidências organizadas para revisão.",
        branches: [
          { slot: "acompanhamento-controles" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Pergunte primeiro de quem é o controle auditado: se o documento atesta data centers da própria AWS ou acordos com ela, a fonte não é um log da conta do cliente.",
    "Nas evidências técnicas da conta, separe «quem chamou a API e quando» (atividade), «como o recurso estava configurado ao longo do tempo» (estado e regra) e «como a aplicação se comportou em métricas e alarmes» (operação).",
    "Desconfie de qualquer promessa de conformidade automática: programas regulatórios variam por serviço, setor e Região, e a empresa continua responsável por configurar seus controles.",
  ],
  explanations: [
    ["AWS Artifact × AWS Audit Manager", "O AWS Artifact entrega relatórios de auditoria da própria AWS (como ISO e SOC) e permite gerenciar acordos de conformidade com o provedor. Já o AWS Audit Manager (em contas elegíveis configuradas) reúne evidências do uso que o cliente faz da AWS e as organiza segundo controles de auditoria."],
    ["CloudTrail × Config × CloudWatch", "O AWS CloudTrail registra quem fez cada chamada de API e quando. O AWS Config mantém o histórico de configuração e avalia os recursos conforme o gatilho de cada regra, como uma mudança de configuração ou um intervalo programado. O Amazon CloudWatch acompanha métricas, logs operacionais e alarmes."],
    ["Conformidade por serviço, setor e Região", "A AWS mantém programas de conformidade específicos por setor e certificação, mas nem todo serviço está no escopo de todos os programas e leis de residência exigem escolher a Região adequada. Além disso, a conformidade é compartilhada: usar um serviço elegível não torna a carga do cliente automaticamente compatível."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 2 (Tarefa 2.2)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["O que é o AWS Artifact (relatórios e acordos)", "https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html"],
    ["Programas de conformidade da AWS e serviços em escopo", "https://aws.amazon.com/compliance/services-in-scope/"],
    ["Histórico de eventos e governança no AWS CloudTrail", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html"],
    ["Como funciona o AWS Config", "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html"],
    ["Gatilhos de avaliação das regras do AWS Config", "https://docs.aws.amazon.com/config/latest/developerguide/evaluate-config_components.html"],
    ["Regra do AWS Config para criptografia padrão do S3 com AWS KMS", "https://docs.aws.amazon.com/config/latest/developerguide/s3-default-encryption-kms.html"],
    ["Criptografia padrão dos buckets do Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html"],
    ["Monitoramento com o Amazon CloudWatch", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html"],
    ["Visão geral do AWS Audit Manager", "https://docs.aws.amazon.com/audit-manager/latest/userguide/what-is.html"],
    ["Disponibilidade vigente do AWS Audit Manager", "https://docs.aws.amazon.com/audit-manager/latest/userguide/audit-manager-availability-change.html"],
  ],
};
