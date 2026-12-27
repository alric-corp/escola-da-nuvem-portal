import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-01 (#339): Arquiteto por um dia, tarefa 1.2 (Domínio 1 — Conceitos da nuvem).
// Compara arquiteturas simples antes e depois em uma cooperativa fictícia e usa o objetivo de negócio
// para identificar o pilar predominante do AWS Well-Architected Framework, sem duplicar #336, #140 ou #236.
export const architectForADaySummary = {
  id: "clf-arquiteto-por-um-dia",
  version: 1,
  title: "Arquiteto por um dia",
  task: "1.2",
  secondaryTasks: [],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Compare três mudanças de desenho na Cooperativa Raiz e escolha o pilar do AWS Well-Architected ligado ao objetivo de cada parecer.",
  icon: ["services", "well-architected-tool"],
  related: ["f:well-architected", "s:well-architected-tool"],
};

const pillar = (id, name) => ({ id, name, icon: ["services", "well-architected-tool"], facts: {} });

export const architectPillarOptions = [
  pillar("excelencia-operacional", "Excelência operacional"),
  pillar("seguranca", "Segurança"),
  pillar("confiabilidade", "Confiabilidade"),
  pillar("eficiencia-desempenho", "Eficiência de desempenho"),
  pillar("otimizacao-custos", "Otimização de custos"),
  pillar("sustentabilidade", "Sustentabilidade"),
];

const designs = {
  activityLog: {
    before: "Cada sistema guarda seus registros de atividade em separado",
    after: "Um painel reúne horário, identidade e ação, com alertas para eventos fora do padrão",
    sideEffect: "Os mesmos registros ajudam equipes diferentes a investigar o que aconteceu",
  },
  reportQueue: {
    before: "Um único processador produz todos os boletins, um de cada vez",
    after: "Uma fila guarda os pedidos pendentes e vários processadores podem atendê-los",
    sideEffect: "Os pedidos podem seguir em paralelo e um processador disponível pode retomar um pedido interrompido",
  },
  sharedArchive: {
    before: "Cada área guarda sua própria cópia das fotos de inspeção",
    after: "As áreas consultam um acervo compartilhado de fotos compactadas, com os detalhes necessários preservados",
    sideEffect: "O volume armazenado e a conta de armazenamento podem cair",
  },
};

// Compare cada desenho com mais de uma finalidade, preservando as posições do diagrama.
const proposals = [
  {
    id: "lotes-coletores",
    code: "R1",
    title: "1. Registros para rever a rotina da equipe",
    design: designs.activityLog,
    objective: "Objetivo prioritário: reduzir o tempo gasto para investigar incidentes e usar o que a equipe aprendeu para melhorar o procedimento do próximo plantão.",
    accepted: ["excelencia-operacional"],
    near: "seguranca",
    why: {
      "excelencia-operacional": "Atende: reunir sinais de operação e usar o que aconteceu para melhorar a rotina do próximo plantão é Excelência operacional. O painel também ajuda a investigar acessos, mas essa é a finalidade do outro parecer.",
      seguranca: "Não atende: os registros incluem identidades, mas neste parecer a medida de sucesso é investigar incidentes com menos trabalho e melhorar o procedimento da equipe. Isso indica Excelência operacional.",
      confiabilidade: "Não atende: descobrir a causa ajuda a evitar ocorrências futuras. O objetivo aqui é melhorar como a equipe responde e aprende, foco de Excelência operacional.",
      "eficiencia-desempenho": "Não atende: a rapidez avaliada é a da investigação pela equipe, não o tempo de resposta do sistema. O objetivo é de Excelência operacional.",
      "otimizacao-custos": "Não atende: poupar tempo pode reduzir o trabalho manual, mas a cooperativa avalia o procedimento de resposta, sem uma meta de redução da fatura.",
      sustentabilidade: "Não atende: concentrar os registros facilita o trabalho da equipe. Esta posição não mede a energia ou os recursos usados pelo sistema.",
    },
  },
  {
    id: "borda-portal",
    code: "R2",
    title: "2. Registros para investigar acesso a laudos",
    design: designs.activityLog,
    objective: "Objetivo prioritário: descobrir quem consultou laudos fora das permissões previstas e apurar o alcance dessa exposição.",
    accepted: ["seguranca"],
    near: "excelencia-operacional",
    why: {
      "excelencia-operacional": "Não atende: os registros também ajudam o plantão, mas neste parecer interessa rastrear acesso indevido a dados. Essa finalidade aponta para Segurança.",
      seguranca: "Atende: registrar as identidades e as ações permite rastrear consultas indevidas e entender quais dados foram expostos. A meta é de Segurança. O painel ajuda a detectar e investigar, mas o controle de acesso continua necessário.",
      confiabilidade: "Não atende: a consulta indevida pode acontecer enquanto o serviço funciona normalmente. A prioridade é proteger os laudos, foco de Segurança.",
      "eficiencia-desempenho": "Não atende: o painel não foi adotado para que as consultas aos laudos carreguem mais rápido. O objetivo é rastrear a exposição de dados.",
      "otimizacao-custos": "Não atende: a decisão sobre o painel não foi motivada por despesas. A cooperativa precisa saber quem consultou dados sem permissão.",
      sustentabilidade: "Não atende: apurar o alcance de uma exposição não indica meta de reduzir os recursos utilizados pela carga.",
    },
  },
  {
    id: "entregas-duas-zonas",
    code: "R3",
    title: "3. Boletins quando um processador falha",
    design: designs.reportQueue,
    objective: "Objetivo prioritário: concluir cada pedido de boletim mesmo se um processador parar, sem pedir ao produtor que envie o pedido de novo.",
    accepted: ["confiabilidade"],
    near: "eficiencia-desempenho",
    why: {
      "excelencia-operacional": "Não atende: observar pedidos interrompidos pode ajudar a equipe. O objetivo declarado é que o próprio sistema conclua o boletim após uma falha, foco de Confiabilidade.",
      seguranca: "Não atende: a retomada de um pedido pendente não trata de permissões ou de proteção dos dados do boletim. A finalidade é de Confiabilidade.",
      confiabilidade: "Atende: a fila mantém o pedido pendente e outro processador disponível pode retomá-lo. A meta é entregar o boletim mesmo quando uma parte do sistema falha.",
      "eficiencia-desempenho": "Não atende: mais processadores também podem reduzir a espera na fila. Aqui, o sucesso é concluir o pedido após uma falha, independentemente de acelerar a fila.",
      "otimizacao-custos": "Não atende: manter processadores disponíveis ocupa capacidade. Nesta posição, o objetivo não é diminuir a fatura, e sim evitar que a entrega pare.",
      sustentabilidade: "Não atende: a posição avalia a continuidade de cada pedido. Economizar recursos por boletim exigiria uma meta diferente.",
    },
  },
  {
    id: "painel-cotacoes",
    code: "R4",
    title: "4. Boletins na manhã de pico",
    design: designs.reportQueue,
    objective: "Objetivo prioritário: diminuir o tempo entre pedir e receber o boletim quando muitos produtores fazem consultas na mesma manhã.",
    accepted: ["eficiencia-desempenho"],
    near: "confiabilidade",
    why: {
      "excelencia-operacional": "Não atende: o novo desenho pode facilitar a observação da fila, mas a meta é diminuir o tempo de espera percebido pelo produtor.",
      seguranca: "Não atende: processar pedidos em paralelo não atende por si só aos controles de acesso aos boletins. O objetivo é tempo de espera.",
      confiabilidade: "Não atende: o desenho também ajuda em caso de falha. Nesta manhã, o problema aparece com todos os processadores funcionando: precisa diminuir a espera no pico.",
      "eficiencia-desempenho": "Atende: usando processadores em paralelo, o sistema pode produzir mais boletins no mesmo intervalo. A finalidade principal é atender à meta de tempo quando o volume de pedidos aumenta.",
      "otimizacao-custos": "Não atende: a cooperativa compara o tempo até receber o boletim. Ajustar o custo da capacidade seria outra decisão sobre o mesmo desenho.",
      sustentabilidade: "Não atende: a medida é a espera em período de pico. Desempenho melhor não demonstra, por si só, menor impacto ambiental por boletim.",
    },
  },
  {
    id: "fechamento-contabil",
    code: "R5",
    title: "5. Acervo dentro do orçamento",
    design: designs.sharedArchive,
    objective: "Objetivo prioritário: reduzir o gasto mensal com armazenamento sem retirar do acervo as fotos que a cooperativa precisa consultar.",
    accepted: ["otimizacao-custos"],
    near: "sustentabilidade",
    why: {
      "excelencia-operacional": "Não atende: consultar um acervo compartilhado pode simplificar a rotina, mas o sucesso deste parecer é medido pelo gasto mensal.",
      seguranca: "Não atende: um acervo comum ainda precisa de controle de acesso. A finalidade declarada é diminuir a despesa de armazenamento.",
      confiabilidade: "Não atende: manter as fotos necessárias é uma condição do cenário. O que motivou a mudança foi reduzir o gasto, e não retomar o acesso após falhas.",
      "eficiencia-desempenho": "Não atende: as fotos devem continuar utilizáveis, mas a cooperativa não está escolhendo pelo tempo de abertura delas.",
      "otimizacao-custos": "Atende: reduzir cópias para pagar menos pelo armazenamento, preservando o acesso necessário, está diretamente ligado à Otimização de custos.",
      sustentabilidade: "Não atende: guardar menos dados pode diminuir a infraestrutura usada. Neste parecer, porém, a meta priorizada é a despesa mensal.",
    },
  },
  {
    id: "pegada-relatorios",
    code: "R6",
    title: "6. Espaço ocupado por inspeção",
    design: designs.sharedArchive,
    objective: "Objetivo prioritário: reduzir o espaço de armazenamento necessário por inspeção para limitar o uso de infraestrutura à medida que o acervo cresce.",
    accepted: ["sustentabilidade"],
    near: "otimizacao-custos",
    why: {
      "excelencia-operacional": "Não atende: a equipe pode economizar trabalho mantendo um único acervo. O objetivo declarado é gastar menos capacidade para guardar cada inspeção.",
      seguranca: "Não atende: compactar fotos e retirar cópias dispensáveis não determina quem pode ver as imagens. A meta é reduzir o uso de recursos.",
      confiabilidade: "Não atende: a redução de dados duplicados não busca recuperar o acervo após uma interrupção. O foco é a quantidade de armazenamento necessária.",
      "eficiencia-desempenho": "Não atende: a comparação não é sobre abrir as fotos mais rápido. A cooperativa mede o espaço ocupado por inspeção.",
      "otimizacao-custos": "Não atende: a conta pode baixar, mas mesmo se a tarifa mudar a meta continua sendo precisar de menos infraestrutura por inspeção.",
      sustentabilidade: "Atende: manter os dados necessários com menos capacidade de armazenamento reduz os recursos usados por inspeção. Essa meta se relaciona diretamente com Sustentabilidade.",
    },
  },
  {
    id: "ambientes-homologacao",
    code: "R7",
    title: "7. Dois indicadores para o mesmo acervo",
    design: designs.sharedArchive,
    objective: "Objetivos com o mesmo peso: baixar a despesa mensal de armazenamento e reduzir o espaço ocupado por inspeção, mantendo as fotos úteis para consulta.",
    accepted: ["otimizacao-custos", "sustentabilidade"],
    near: "sustentabilidade",
    why: {
      "excelencia-operacional": "Não atende: reunir as fotos simplifica a rotina, mas os dois indicadores definidos são despesa e espaço ocupado por inspeção.",
      seguranca: "Não atende: o acervo precisa continuar com acesso controlado, mas o parecer não avalia como restringir quem pode consultá-lo.",
      confiabilidade: "Não atende: preservar as fotos é uma condição. As metas medidas são reduzir a conta e a capacidade necessária, não recuperar o acervo após falha.",
      "eficiencia-desempenho": "Não atende: a consulta deve permanecer possível. O parecer não dá prioridade ao tempo de resposta da consulta.",
      "otimizacao-custos": "Atende: pagar menos por mês é uma das metas de mesmo peso. Sustentabilidade também é aceita, pois a cooperativa dá a mesma importância ao uso de menos espaço por inspeção.",
      sustentabilidade: "Atende: precisar de menos capacidade por inspeção é uma das metas de mesmo peso. Otimização de custos também é aceita, pois a redução da conta é igualmente importante.",
    },
  },
];

const requirements = Object.fromEntries(
  proposals.map(({ code, objective }) => [code, { label: code, text: objective }]),
);

const slots = proposals.map(({ id, code, title, design, accepted, why }) => ({
  id,
  title,
  description: `Antes: ${design.before}. Depois: ${design.after}.`,
  requirements: [code],
  assessments: Object.fromEntries(
    architectPillarOptions.map(({ id: optionId }) => [
      optionId,
      {
        fails: accepted.includes(optionId) ? [] : [code],
        explanation: why[optionId],
      },
    ]),
  ),
}));

export const architectNearPillars = Object.fromEntries(proposals.map(({ id, near }) => [id, near]));

export const architectForADay = {
  ...(challengeSummary(architectForADaySummary.id) ?? architectForADaySummary),
  factsCheckedAt: "2026-12-27",
  taskDescription: "Tarefa 1.2 · Identificar os princípios e pilares do AWS Well-Architected Framework a partir de objetivos de negócio.",
  scenario: "Você assumiu o papel de arquiteto por um dia na Cooperativa Raiz, uma plataforma fictícia que conecta produtores rurais, armazéns e compradores. A equipe trouxe três mudanças de desenho e pediu sete pareceres. Para cada mudança, o antes e o depois se repetem. O que muda de um parecer para outro é o objetivo de negócio.",
  assumptions: [
    ["Olhe para o objetivo", "Uma mudança técnica costuma ajudar vários pilares ao mesmo tempo. Escolha o pilar mais diretamente ligado ao objetivo prioritário declarado em cada item."],
    ["Objetivos empatados", "Quando dois objetivos têm o mesmo peso, escolha um pilar ligado diretamente a um deles."],
    ["Escopo Foundational", "Exercício conceitual de interpretação arquitetural do CLF-C02, sem configuração técnica, código ou cobrança real."],
  ],
  assumptionNote: "Um mesmo pilar pode ser escolhido em mais de uma melhoria da cooperativa.",
  factTable: {
    title: "Comparar o desenho antes e depois dos sete pareceres",
    caption: "Antes e depois dos três desenhos avaliados pela Cooperativa Raiz",
    columns: ["Parecer", "Como era antes", "Como fica depois", "Possíveis efeitos"],
    rows: proposals.map(({ title, design }) => [title, design.before, design.after, design.sideEffect]),
    note: "Compare os pareceres sobre um mesmo desenho e leia o objetivo declarado em cada posição.",
  },
  layout: {
    kind: "diagram", pieceUse: "reusable",
    choiceLabel: "Escolher pilar",
    reuseNote: "Um mesmo pilar pode ser escolhido em mais de uma melhoria da cooperativa.",
    title: "Escolha um pilar para o objetivo de cada parecer",
    diagramLabel: "Revisão arquitetural da Cooperativa Raiz em três frentes",
    paletteTitle: "Seis pilares do AWS Well-Architected",
    paletteOrder: architectPillarOptions.map(({ id }) => id),
    steps: [
      {
        title: "Revisão da Cooperativa Raiz",
        description: "Analise o antes e depois e o objetivo de negócio em cada frente.",
        branches: [
          { title: "Frente 1 · Registros de atividade", description: "Compare dois usos dos mesmos registros." },
          { slot: "lotes-coletores" },
          { slot: "borda-portal" },
          { title: "Frente 2 · Pedidos de boletins", description: "Compare o que a cooperativa espera da mesma fila em cada parecer." },
          { slot: "entregas-duas-zonas" },
          { slot: "painel-cotacoes" },
          { title: "Frente 3 · Arquivo de inspeções", description: "Compare três avaliações do mesmo acervo." },
          { slot: "fechamento-contabil" },
          { slot: "pegada-relatorios" },
          { slot: "ambientes-homologacao" },
        ],
      },
    ],
  },
  options: architectPillarOptions,
  slots,
  requirements,
  hints: [
    "Compare o objetivo de cada parecer com o texto do outro parecer sobre o mesmo desenho. O que muda na medida de sucesso?",
    "Para os boletins, pense separadamente sobre os pedidos durante a manhã de pico e o que acontece com um pedido interrompido.",
    "Para o acervo, veja se o parecer prioriza um indicador ou se pede que dois indicadores recebam o mesmo peso.",
  ],
  explanations: [
    ["Mesmo desenho, critérios diferentes", "Para classificar a decisão, pergunte qual resultado a cooperativa quer primeiro. Uma mesma prática pode servir a vários pilares."],
    ["Rotina da equipe × proteção de dados", "Usar registros para aprender com incidentes e aperfeiçoar o plantão é Excelência operacional. Usá-los para investigar consultas indevidas a laudos é Segurança."],
    ["Continuidade × tempo de resposta", "Retomar o pedido de boletim interrompido é Confiabilidade. Diminuir a espera quando muitos boletins são solicitados é Eficiência de desempenho. Outro exemplo de continuidade é o Amazon RDS Multi-AZ com uma instância principal e uma réplica em espera. A réplica pode assumir em caso de falha e não atende consultas de leitura."],
    ["Despesa × uso de infraestrutura", "Acompanhar o gasto mensal do acervo mede Otimização de custos. Guardar os detalhes úteis em menos espaço por inspeção mede Sustentabilidade. Quando as duas metas têm o mesmo peso, qualquer um desses pilares explica diretamente a decisão."],
  ],
  advanced: {
    title: "Resumo rápido dos seis pilares para o exame",
    items: [
      ["Excelência operacional", "Executar e monitorar sistemas, automatizar alterações pequenas e reversíveis e aprimorar processos continuamente."],
      ["Segurança", "Proteger informações e sistemas com identidade forte, menor privilégio, rastreabilidade, segurança em camadas e criptografia."],
      ["Confiabilidade", "Recuperar-se automaticamente de falhas, distribuir cargas entre Zonas de Disponibilidade, não adivinhar capacidade e ensaiar a recuperação."],
      ["Eficiência de desempenho", "Usar recursos e serviços de modo eficiente para cumprir as metas de tempo de resposta à medida que a demanda e a tecnologia mudam. A documentação também usa o nome Eficiência de performance."],
      ["Otimização de custos", "Evitar gastos desnecessários, pagar conforme o consumo, dimensionar corretamente e atribuir despesas às equipes."],
      ["Sustentabilidade", "Minimizar impactos ambientais da carga na nuvem maximizando utilização e reduzindo energia e dados por unidade de entrega."],
    ],
  },
  references: [
    ["Guia do exame CLF-C02 · Domínio 1 (Tarefa 1.2)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Os seis pilares do AWS Well-Architected Framework", "https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html"],
    ["Princípios de design · Excelência operacional", "https://docs.aws.amazon.com/wellarchitected/latest/framework/ops-design-principles.html"],
    ["Princípios de design · Segurança", "https://docs.aws.amazon.com/wellarchitected/latest/framework/sec-design-principles.html"],
    ["Princípios de design · Confiabilidade", "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-design-principles.html"],
    ["Amazon RDS Multi-AZ com uma réplica em espera", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html"],
    ["Princípios de design · Eficiência de performance", "https://docs.aws.amazon.com/wellarchitected/latest/framework/perf-design-principles.html"],
    ["Princípios de design · Otimização de custos", "https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-design-principles.html"],
    ["Princípios de design · Sustentabilidade", "https://docs.aws.amazon.com/wellarchitected/latest/framework/sus-design-principles.html"],
  ],
};
