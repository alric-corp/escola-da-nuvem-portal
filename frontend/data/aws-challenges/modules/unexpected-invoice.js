import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-08 (#346): Investigando uma fatura inesperada, tarefa principal 4.1 e secundária 4.2 (Domínio 4).
// Investiga origens de variação em uma fatura fictícia (+330 UF acima do esperado): computação, armazenamento,
// transferência para a internet, transferência entre AZs e entre Regiões, Savings Plans e Reserved Instances,
// cobrança consolidada, compartilhamento de descontos na organização e tags de alocação de custos.
export const unexpectedInvoiceSummary = {
  id: "clf-investigando-fatura-inesperada",
  version: 1,
  title: "Investigando uma fatura inesperada",
  task: "4.1",
  secondaryTasks: ["4.2"],
  domainId: "cobranca-suporte",
  domain: "Cobrança, preços e suporte",
  description: "Investigue por que a fatura fictícia do Estúdio Maré veio 330 UF acima do esperado e escolha a explicação ou ação correta para oito itens.",
  icon: ["services", "budgets"],
  related: [
    "f:cobranca-e-custos", "f:modelos-de-compra", "f:ferramentas-de-custos",
    "c:modelos-de-compra", "c:ferramentas-de-custos",
    "s:cost-explorer", "s:organizations", "s:ec2",
  ],
};

// Valores didáticos em UF (unidades fictícias de fatura), exportados para auditoria determinística nos testes.
export const invoiceBreakdown = {
  expectedTotal: 500,
  actualTotal: 830,
  variances: {
    computeRunning: 95,
    ebsAndSnapshotsStopped: 55,
    internetOut: 70,
    crossAzAndCrossRegion: 60,
    unsharedDiscountMissed: 50,
  },
  untaggedAmount: 140,
};

const options = [
  { id: "computacao-ativa", name: "Custo de computação por instâncias mantidas em execução", icon: ["services", "ec2"] },
  { id: "armazenamento-provisionado", name: "Custo de armazenamento (volumes EBS e snapshots cobrados mesmo com instância parada)", icon: ["services", "ebs"] },
  { id: "saida-internet", name: "Transferência de saída de dados da AWS para a internet", icon: ["services", "cloudfront"] },
  { id: "trafego-az-regiao", name: "Transferência de dados entre Zonas de Disponibilidade e entre Regiões", icon: ["groups", "region"] },
  { id: "savings-plans-ri", name: "Savings Plans ou Reserved Instances (compromisso de 1 ou 3 anos)", icon: ["resources", "instance"] },
  { id: "cobranca-consolidada", name: "Cobrança consolidada no AWS Organizations", icon: ["services", "organizations"] },
  { id: "compartilhamento-descontos", name: "Compartilhamento de descontos na organização (quando elegível e ativo)", icon: ["services", "cost-explorer"] },
  { id: "tags-alocacao", name: "Tags de alocação de custos aplicadas aos recursos e ativadas", icon: ["categories", "management"] },
];

const requirements = {
  R1: { label: "R1", text: "Identificar a origem do gasto gerado por servidores virtuais esquecidos ligados após um evento pontual." },
  R2: { label: "R2", text: "Identificar por que servidores parados continuaram gerando despesa mensal de discos e cópias." },
  R3: { label: "R3", text: "Identificar a cobrança causada pelo volume de dados entregue dos serviços da AWS para usuários na internet." },
  R4: { label: "R4", text: "Identificar a cobrança gerada por tráfego intenso cruzando fronteiras de Zonas de Disponibilidade e de Regiões." },
  R5: { label: "R5", text: "Escolher o mecanismo de compra que reduz o preço da capacidade previsível 24×7 mediante compromisso de 1 ou 3 anos." },
  R6: { label: "R6", text: "Reconhecer o recurso que unifica o pagamento das contas da empresa e soma consumo para faixas de volume." },
  R7: { label: "R7", text: "Explicar como aproveitar em Produção a parte não usada de um compromisso de outra conta da organização." },
  R8: { label: "R8", text: "Escolher como identificar, nas próximas faturas, qual programa e equipe geraram cada despesa." },
};

const assess = (req, answer, notes) =>
  Object.fromEntries(options.map(({ id }) => [id, { fails: id === answer ? [] : [req], explanation: notes[id] }]));

const slots = [
  {
    id: "instancias-festival",
    title: "1. +95 UF · Servidores de transcrição esquecidos em execução",
    description: "Dez instâncias Amazon EC2 sob demanda ficaram em execução por 25 dias após o festival, mesmo sem novas tarefas. O extrato associa os 95 UF extras ao tempo de uso dessas instâncias.",
    requirements: ["R1"],
    assessments: assess("R1", "computacao-ativa", {
      "computacao-ativa": "Atende: os 95 UF são pelo tempo medido em que as instâncias Amazon EC2 sob demanda ficaram em execução. Esse tempo é cobrado mesmo com a CPU ociosa.",
      "armazenamento-provisionado": "Não atende: os discos também custam, mas o salto de +95 UF veio especificamente de manter as dez instâncias em execução (running) por 25 dias extras.",
      "saida-internet": "Não atende: o item da fatura mede tempo de uso das instâncias. Saída para a internet aparece como volume de dados transferidos.",
      "trafego-az-regiao": "Não atende: o extrato atribui esta diferença ao tempo de execução do EC2. Transferência entre zonas ou Regiões teria um item próprio de uso de rede.",
      "savings-plans-ri": "Não atende: assumir compromisso de 1 ou 3 anos para máquinas temporárias de um festival de três dias seria inadequado; bastava encerrá-las ao fim do evento.",
      "cobranca-consolidada": "Não atende: consolidar a fatura reúne as contas, mas não causou o esquecimento das instâncias ligadas.",
      "compartilhamento-descontos": "Não atende: a origem dessa linha de +95 UF é a cobrança de computação por instâncias mantidas em execução.",
      "tags-alocacao": "Não atende: etiquetar os servidores mostraria quem os esqueceu, mas a natureza do custo faturado é computação em execução.",
    }),
  },
  {
    id: "discos-instancia-parada",
    title: "2. +55 UF · Instâncias paradas (stopped), mas a cobrança não zerou",
    description: "A equipe parou servidores antigos de edição achando que não pagaria mais nada, porém grandes volumes anexados do Amazon EBS e snapshots antigos continuaram aparecendo na fatura.",
    requirements: ["R2"],
    assessments: assess("R2", "armazenamento-provisionado", {
      "computacao-ativa": "Não atende: quando uma instância Amazon EC2 está parada (stopped), a cobrança das horas de computação da instância cessa; o que continuou sendo cobrado foi o armazenamento.",
      "armazenamento-provisionado": "Atende: parar uma instância EC2 interrompe a cobrança de computação dela, mas os volumes do Amazon EBS continuam provisionados (cobrados por GB-mês) e os snapshots no armazenamento persistem até serem ajustados ou excluídos.",
      "saida-internet": "Não atende: máquinas paradas não enviam dados para ouvintes na internet.",
      "trafego-az-regiao": "Não atende: este item da fatura mede o armazenamento mantido em volumes e cópias, em vez de dados movidos entre zonas ou Regiões.",
      "savings-plans-ri": "Não atende: descontos de computação não isentam a cobrança mensal de volumes EBS e snapshots mantidos sem uso.",
      "cobranca-consolidada": "Não atende: a cobrança consolidada apenas agrupa as faturas das contas.",
      "compartilhamento-descontos": "Não atende: compartilhamento de descontos de computação não explica a cobrança de volumes EBS de instâncias paradas.",
      "tags-alocacao": "Não atende: tags organizam relatórios, mas a causa financeira dos +55 UF é o armazenamento provisionado mantido ativo.",
    }),
  },
  {
    id: "downloads-ouvintes",
    title: "3. +70 UF · Episódios enviados para ouvintes fora da AWS",
    description: "O envio dos áudios brutos da produtora para dentro do Amazon S3 não teve tarifa por GB recebido, mas um podcast viralizou e gerou dezenas de terabytes baixados diretamente para a internet.",
    requirements: ["R3"],
    assessments: assess("R3", "saida-internet", {
      "computacao-ativa": "Não atende: os downloads saíram do armazenamento ou da borda em GB transferidos, não de horas extras de servidores EC2.",
      "armazenamento-provisionado": "Não atende: o tamanho guardado no bucket quase não mudou; o que disparou foi o volume de dados baixados pelos ouvintes.",
      "saida-internet": "Atende: em regra geral na AWS, a entrada de dados vinda da internet não tem tarifa de transferência, enquanto a saída de dados da AWS para a internet (Data Transfer Out) é tarifada por GB acima da faixa gratuita aplicável.",
      "trafego-az-regiao": "Não atende: aqui os dados saíram da AWS rumo aos aparelhos dos ouvintes na internet pública, não entre duas AZs ou duas Regiões da própria empresa.",
      "savings-plans-ri": "Não atende: Savings Plans e Reserved Instances dão desconto em computação elegível, não em GB de saída para a internet.",
      "cobranca-consolidada": "Não atende: consolidar contas pode somar faixas de volume, mas a origem dos +70 UF foi a transferência de saída para a internet.",
      "compartilhamento-descontos": "Não atende: compartilhamento de compromissos de computação não cobre tráfego de saída para a internet.",
      "tags-alocacao": "Não atende: tags categorizam gastos, não explicam a tarifa de transferência de saída para a internet.",
    }),
  },
  {
    id: "replicacao-entre-zonas-regioes",
    title: "4. +60 UF · Tráfego interno cruzando zonas e cópia para outra Região",
    description: "O extrato registrou cobrança de rede na comunicação entre duas Zonas de Disponibilidade da mesma Região e na cópia de acervos de São Paulo para a Virgínia do Norte.",
    requirements: ["R4"],
    assessments: assess("R4", "trafego-az-regiao", {
      "computacao-ativa": "Não atende: os 60 UF extras medem dados transferidos. O tempo de execução de instâncias aparece em outra linha.",
      "armazenamento-provisionado": "Não atende: embora a cópia remota também ocupe espaço, a surpresa investigada aqui é a tarifa de movimentação na rede entre zonas e Regiões.",
      "saida-internet": "Não atende: esse tráfego permaneceu na rede da AWS, mas cruzou limites de Zona de Disponibilidade e de Região.",
      "trafego-az-regiao": "Atende: os trajetos entre Zonas de Disponibilidade e entre Regiões podem ter tarifa por volume. A cobrança depende do serviço e do trajeto dos dados. Neste extrato, os dois trajetos geraram cobrança.",
      "savings-plans-ri": "Não atende: compromissos de computação não eliminam cobranças de transferência entre AZs ou entre Regiões.",
      "cobranca-consolidada": "Não atende: estar na mesma organização não torna gratuito o tráfego entre Zonas de Disponibilidade ou entre Regiões.",
      "compartilhamento-descontos": "Não atende: descontos compartilhados de RIs e Savings Plans não se aplicam a tráfego inter-AZ e inter-Região.",
      "tags-alocacao": "Não atende: tags ajudam a localizar qual serviço gerou o tráfego, mas o fator gerador do custo é a transferência entre AZs e Regiões.",
    }),
  },
  {
    id: "base-previsivel-anual",
    title: "5. Base fixa do catálogo rodando 24×7 na tarifa cheia On-Demand",
    description: "A base principal do catálogo tem consumo constante e previsível o ano todo e continuará ativa pelos próximos três anos, mas hoje paga preço cheio sob demanda.",
    requirements: ["R5"],
    assessments: assess("R5", "savings-plans-ri", {
      "computacao-ativa": "Não atende: já sabemos que é computação ativa; a pergunta pede como reduzir a tarifa horária dessa carga previsível de longo prazo.",
      "armazenamento-provisionado": "Não atende: o foco desta oportunidade de economia é a computação 24×7 previsível.",
      "saida-internet": "Não atende: saída para internet não reduz o preço horário das instâncias 24×7.",
      "trafego-az-regiao": "Não atende: tráfego entre zonas não é modelo de desconto para computação estável.",
      "savings-plans-ri": "Atende: para cargas de computação estáveis e previsíveis, assumir um compromisso de 1 ou 3 anos com Savings Plans (compromisso de gasto por hora) ou Reserved Instances oferece descontos expressivos frente ao preço On-Demand.",
      "cobranca-consolidada": "Não atende: só unificar o boleto não concede o desconto de compromisso de 1 ou 3 anos se toda a computação continuar On-Demand.",
      "compartilhamento-descontos": "Não atende: para compartilhar um desconto de compromisso é preciso primeiro contratar Savings Plans ou Reserved Instances para a base previsível.",
      "tags-alocacao": "Não atende: etiquetar recursos dá visibilidade, mas não reduz por si só a tarifa horária On-Demand.",
    }),
  },
  {
    id: "boleto-unico-tres-contas",
    title: "6. Três contas da empresa reunidas em uma fatura e faixa somada",
    description: "A diretoria quer confirmar qual recurso do AWS Organizations permite receber uma única fatura para Produção, Estúdio e Homologação e somar o consumo elegível para alcançar faixas de preço por volume.",
    requirements: ["R6"],
    assessments: assess("R6", "cobranca-consolidada", {
      "computacao-ativa": "Não atende: computação em execução é um item de consumo, não o recurso organizacional que unifica faturas.",
      "armazenamento-provisionado": "Não atende: armazenamento é uma categoria de gasto, não a consolidação multi-conta.",
      "saida-internet": "Não atende: saída para a internet é um item tarifado, embora suas faixas de volume possam ser combinadas quando há cobrança consolidada.",
      "trafego-az-regiao": "Não atende: tráfego entre zonas não unifica faturas.",
      "savings-plans-ri": "Não atende: Savings Plans e RIs são modelos de desconto por compromisso, não o mecanismo que gera fatura única para as contas da organização.",
      "cobranca-consolidada": "Atende: a cobrança consolidada (Consolidated Billing) do AWS Organizations emite uma fatura única pela conta de gerenciamento, facilita o acompanhamento por conta-membro e combina o uso elegível para alcançar faixas de desconto por volume.",
      "compartilhamento-descontos": "Não atende: o compartilhamento de compromissos é um benefício relacionado, mas o recurso que unifica a fatura e soma faixas de volume das três contas é a cobrança consolidada.",
      "tags-alocacao": "Não atende: tags separam custos por projeto ou equipe; quem une várias contas em uma fatura única é a cobrança consolidada.",
    }),
  },
  {
    id: "compromisso-ocioso-outra-conta",
    title: "7. +50 UF · Compromisso sobrando no Estúdio enquanto Produção pagou On-Demand",
    description: "A conta Estúdio tinha um Savings Plan subutilizado nas madrugadas, ao mesmo tempo em que a conta Produção pagava On-Demand pelo mesmo tipo de uso elegível — porque uma opção nas preferências da organização estava desativada.",
    requirements: ["R7"],
    assessments: assess("R7", "compartilhamento-descontos", {
      "computacao-ativa": "Não atende: a Produção precisava rodar, mas pagou tarifa cheia porque não aproveitou o compromisso ocioso da conta irmã.",
      "armazenamento-provisionado": "Não atende: a questão envolve aproveitamento de descontos de computação entre contas da organização.",
      "saida-internet": "Não atende: saída para a internet não explica desconto de Savings Plans restrito a uma só conta.",
      "trafego-az-regiao": "Não atende: tráfego entre zonas não controla como compromissos são aplicados entre contas.",
      "savings-plans-ri": "Não atende: o compromisso já estava comprado na conta Estúdio; faltou permitir que o benefício ocioso fosse aproveitado pelas demais contas elegíveis da organização.",
      "cobranca-consolidada": "Não atende: a fatura já era consolidada, mas o administrador havia desativado especificamente o compartilhamento de descontos nas preferências de cobrança.",
      "compartilhamento-descontos": "Atende: o desconto cobre primeiro o uso compatível da conta compradora, o Estúdio. A parte que sobra pode abater o uso compatível de Produção quando ambas as contas estão habilitadas e incluídas nas preferências de compartilhamento.",
      "tags-alocacao": "Não atende: tags não transferem descontos de Savings Plans ou Reserved Instances entre contas.",
    }),
  },
  {
    id: "linha-sem-projeto",
    title: "8. 140 UF sem projeto · Como identificar os próximos gastos",
    description: "No fechamento, o AWS Cost Explorer mostrou 140 UF de uso sem identificação. Os recursos responsáveis estavam sem a etiqueta de programa quando foram usados. A equipe quer identificar gastos futuros.",
    requirements: ["R8"],
    assessments: assess("R8", "tags-alocacao", {
      "computacao-ativa": "Não atende: esses 140 UF reúnem vários serviços; a lacuna é a falta de identificação por programa e equipe.",
      "armazenamento-provisionado": "Não atende: armazenamento não categoriza a quem pertence cada gasto.",
      "saida-internet": "Não atende: saída de dados não identifica centro de custo.",
      "trafego-az-regiao": "Não atende: tráfego entre zonas não resolve recursos sem etiqueta financeira.",
      "savings-plans-ri": "Não atende: compromissos reduzem tarifas, mas não dizem qual equipe ou podcast gerou cada despesa.",
      "cobranca-consolidada": "Não atende: quando várias equipes dividem a mesma conta, consolidar as contas não separa sozinho os 140 UF por programa.",
      "compartilhamento-descontos": "Não atende: compartilhar descontos reduz desperdício financeiro, mas não rotula gastos sem dono.",
      "tags-alocacao": "Atende: aplique etiquetas padronizadas aos recursos e ative as chaves para agrupar despesas futuras no AWS Cost Explorer. A ativação retroativa só recupera etiquetas que já existiam na época do uso. Os 140 UF deste extrato continuam sem projeto atribuído.",
    }),
  },
];

export const unexpectedInvoice = {
  ...(challengeSummary(unexpectedInvoiceSummary.id) ?? unexpectedInvoiceSummary),
  factsCheckedAt: "2026-12-27",
  taskDescription: "Tarefas 4.1 e 4.2 · Identificar origens de custos na fatura AWS e recursos de organização, descontos e alocação financeira.",
  scenario: "O Estúdio Cultural Maré esperava uma fatura mensal de 500 UF (unidades fictícias). A fatura consolidada das três contas fechou em 830 UF. Desse total, 140 UF ficaram sem identificação de programa. Examine o extrato didático e associe cada um dos oito achados à origem do custo ou ao mecanismo financeiro correspondente.",
  assumptions: [
    ["Unidades fictícias (UF)", "Todos os números estão em UF apenas para leitura didática do extrato. O exercício não exige decorar preços reais nem chama APIs de cobrança."],
    ["Três contas na organização", "As contas Produção, Estúdio e Homologação pertencem à mesma organização no AWS Organizations."],
    ["Uso único na investigação", "Cada uma das oito cartas explica exatamente um dos oito pontos levantados na reunião financeira."],
  ],
  assumptionNote: "Consulte o extrato didático se quiser comparar os valores previstos e realizados antes de validar.",
  factTable: {
    title: "Ver extrato didático da fatura (previsto: 500 UF → realizado: 830 UF)",
    caption: "Resumo educacional das variações observadas na fatura fictícia do Estúdio Maré",
    columns: ["Linha analisada", "Desvio / valor", "Pista encontrada pela engenharia"],
    rows: [
      ["Servidores do festival", "+95 UF", "O extrato cobra 25 dias de execução de 10 instâncias EC2 após o evento"],
      ["Edição antiga parada", "+55 UF", "Instâncias em «stopped», mas volumes EBS e snapshots permaneceram alocados"],
      ["Podcast viral", "+70 UF", "Dezenas de TB enviados da AWS para ouvintes na internet"],
      ["Sincronização interna", "+60 UF", "Tráfego constante entre duas AZs e cópia contínua para outra Região"],
      ["Desconto perdido entre contas", "+50 UF", "Compromisso ocioso na conta Estúdio não abateu uso On-Demand na conta Produção"],
      ["Recursos sem projeto atribuído", "140 UF dentro do total", "Os recursos estavam sem etiqueta de programa na época do uso"],
    ],
    note: "Soma dos desvios: 95 + 55 + 70 + 60 + 50 = +330 UF (de 500 UF para 830 UF). Os 140 UF não categorizados já fazem parte do total, mas estão sem centro de custo atribuído.",
  },
  layout: {
    kind: "diagram",
    choiceLabel: "Escolher origem ou ação",
    reuseNote: "Cada carta atende a um item específico, mas você pode testar e reorganizar livremente antes de validar.",
    title: "Explique cada desvio da fatura e organize a governança de custos",
    diagramLabel: "Investigação da fatura do Estúdio Maré em três trilhas",
    paletteTitle: "Origens de custo, descontos e governança financeira",
    paletteOrder: [
      "tags-alocacao", "saida-internet", "savings-plans-ri", "armazenamento-provisionado",
      "compartilhamento-descontos", "computacao-ativa", "trafego-az-regiao", "cobranca-consolidada",
    ],
    steps: [
      {
        title: "Trilha 1 · Computação e armazenamento",
        description: "O que continua cobrando quando instâncias ficam ligadas ou apenas paradas.",
        branches: [
          { slot: "instancias-festival" },
          { slot: "discos-instancia-parada" },
        ],
      },
      {
        title: "Trilha 2 · Transferência de dados na rede",
        description: "Diferencie dados que saem para a internet e dados que cruzam AZs ou Regiões.",
        branches: [
          { slot: "downloads-ouvintes" },
          { slot: "replicacao-entre-zonas-regioes" },
        ],
      },
      {
        title: "Trilha 3 · Compromissos, organização e alocação",
        description: "Aproveite descontos de longo prazo, fatura única, compartilhamento entre contas e etiquetas.",
        branches: [
          { slot: "base-previsivel-anual" },
          { slot: "boleto-unico-tres-contas" },
          { slot: "compromisso-ocioso-outra-conta" },
          { slot: "linha-sem-projeto" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Lembre os três pilares básicos de cobrança na AWS: computação (instância em running cobra tempo; em stopped para a computação), armazenamento (volumes EBS e snapshots continuam cobrando mesmo com a instância parada) e saída e transferência de dados.",
    "Em rede, compare de onde saíram os dados, para onde foram e qual serviço fez a transferência. A tarifa depende do trajeto e do serviço.",
    "Na organização, cobrança consolidada reúne faturas e soma o consumo elegível. Um desconto pode ser compartilhado se a outra conta estiver habilitada e tiver uso compatível. A alocação de despesas depende das etiquetas nos recursos.",
  ],
  explanations: [
    ["Computação × armazenamento ao parar uma instância", "Encerrar (terminate) remove a instância, enquanto parar (stop) apenas desliga a computação do EC2. Enquanto volumes do Amazon EBS e snapshots continuarem provisionados, o armazenamento segue sendo cobrado normalmente."],
    ["Transferência de dados: internet, entre AZs e entre Regiões", "A entrada pela internet em geral não tem tarifa de transferência. A saída para a internet pode gerar cobrança por volume acima da faixa gratuita aplicável. Entre zonas ou Regiões, confira a tarifa do serviço para a origem e o destino em questão."],
    ["Savings Plans, Reserved Instances e compartilhamento na organização", "Cargas previsíveis podem economizar com compromissos de 1 ou 3 anos. O desconto é aplicado primeiro ao uso compatível da conta que comprou o compromisso. O benefício restante pode atender a uso compatível de outras contas habilitadas, conforme as preferências de compartilhamento."],
    ["Tags de alocação de custos", "A equipe pode etiquetar os recursos e ativar as chaves de alocação para agrupar gastos futuros no AWS Cost Explorer. O preenchimento retroativo só inclui os valores das etiquetas que os recursos já tinham naquela época. Os gastos do extrato que foram gerados por recursos sem a etiqueta permanecem sem essa classificação."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 4 (Tarefas 4.1 e 4.2)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html"],
    ["Como funciona a definição de preço da AWS (computação, armazenamento e saída de dados)", "https://docs.aws.amazon.com/whitepapers/latest/how-aws-pricing-works/key-principles.html"],
    ["Cobrança de computação por estado da instância EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html#billing-by-instance-state"],
    ["Cobrança de instâncias EC2 paradas e volumes Amazon EBS", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html"],
    ["Encargos de transferência por trajeto e serviço", "https://docs.aws.amazon.com/cur/latest/userguide/cur-data-transfers-charges.html"],
    ["O que são Savings Plans", "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html"],
    ["Cobrança consolidada no AWS Organizations", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html"],
    ["Compartilhamento de descontos de Reserved Instances e Savings Plans", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/ri-turn-off.html"],
    ["Tags de alocação de custos na AWS", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html"],
    ["Preenchimento retroativo de tags de alocação", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-allocation-backfill.html"],
  ],
};
