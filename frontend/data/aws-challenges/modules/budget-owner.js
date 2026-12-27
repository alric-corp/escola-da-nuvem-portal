import { challengeSummary } from "../catalog.js";

// Desafio CH-V3-03 (#341): Você é o responsável pelo orçamento, tarefa principal 1.4 (Domínio 1 — Conceitos da nuvem).
// Compara manutenção de data center próprio com adoção da AWS usando barras visuais e números didáticos simples:
// CAPEX × OPEX, custos fixos × variáveis, pagamento conforme o uso, dimensionamento adequado, automação,
// economias de escala, BYOL × licença incluída e cenário explícito em que a nuvem não sai mais barata.
export const budgetOwnerSummary = {
  id: "clf-responsavel-pelo-orcamento",
  version: 1,
  title: "Você é o responsável pelo orçamento",
  task: "1.4",
  secondaryTasks: [],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Compare a renovação do data center próprio da Rede BioSul com a adoção da AWS, avaliando custos, licenças, práticas de eficiência e quando a nuvem não é mais barata.",
  icon: ["services", "migration-evaluator"],
  related: [
    "f:economia-da-nuvem", "c:capacidade-propria-sob-demanda",
    "s:migration-evaluator", "s:compute-optimizer", "s:license-manager", "f:cobranca-e-custos",
  ],
};

// Valores puramente educacionais em UM (unidades monetárias fictícias), exportados para verificação nos testes.
export const budgetFigures = {
  seasonal: { localCapexAnnualized: 480, cloudPayAsYouGo: 195, avgUtilizationLocalPct: 25 },
  oversized: { beforeMonthly: 120, afterRightSizingMonthly: 55 },
  steadyArchive: { years: 2, localRemainingAnnual: 90, cloudOnDemandAnnual: 190, cloudTransition: 40, utilizationPct: 85 },
};

const archive = budgetFigures.steadyArchive;
const localArchiveTotal = archive.years * archive.localRemainingAnnual;
const cloudArchiveTotal = archive.cloudTransition + archive.years * archive.cloudOnDemandAnnual;

const conceptCards = [
  { id: "capex-fixo", name: "CAPEX na compra de ativos para capacidade fixa", icon: ["resources", "data-center"] },
  { id: "opex-variavel", name: "OPEX variável com pagamento conforme o uso", icon: ["services", "auto-scaling"] },
  { id: "economias-escala", name: "Economias de escala agregadas do provedor", icon: ["categories", "financial"] },
  { id: "dimensionamento", name: "Dimensionamento adequado (right-sizing)", icon: ["services", "compute-optimizer"] },
  { id: "automacao", name: "Automação operacional", icon: ["services", "systems-manager"] },
  { id: "licenca-incluida", name: "Licença incluída no preço do serviço", icon: ["services", "rds"] },
  { id: "byol", name: "BYOL (traga sua própria licença elegível)", icon: ["services", "license-manager"] },
];

const verdictCards = [
  { id: "manter-apos-tco", name: "Manter o arquivo local após comparar os custos do período", icon: ["services", "migration-evaluator"] },
  { id: "migrar-por-valor-declarado", name: "Migrar após comparar os custos e justificar a decisão por um benefício concreto", icon: ["categories", "migration"] },
  { id: "migrar-presumindo-desconto", name: "Migrar usando apenas a cotação mensal da AWS para decidir", icon: ["services", "ec2"] },
];

const options = [...conceptCards, ...verdictCards];

const requirements = {
  R1: { label: "R1", text: "Classificar a compra antecipada de servidores físicos dimensionados para o pico antes de conhecer a demanda real." },
  R2: { label: "R2", text: "Classificar o modelo em que a despesa operacional varia conforme as horas efetivamente consumidas na campanha." },
  R3: { label: "R3", text: "Identificar por que o preço unitário da nuvem se beneficia do poder de compra somado de centenas de milhares de clientes." },
  R4: { label: "R4", text: "Escolher a prática que ajusta tamanho e tipo de instâncias com sobra ao consumo real medido." },
  R5: { label: "R5", text: "Escolher a prática que substitui tarefas manuais repetitivas por rotinas programadas, reduzindo erros e esforço humano." },
  R6: { label: "R6", text: "Identificar o modelo adequado à oferta escolhida e à situação de quem ainda não possui uma licença de software." },
  R7: { label: "R7", text: "Escolher o modelo que reaproveita contratos de software já adquiridos cujos termos autorizam uso na nuvem." },
  R8: { label: "R8", text: "Comparar as despesas de transição e de operação no mesmo período e considerar os objetivos do negócio ao recomendar um caminho." },
};

const wrongConceptRole = "Esta posição pede um conceito econômico, prática de eficiência ou modelo de licença, e não a decisão final sobre a carga estável.";
const wrongVerdictRole = "Esta posição pede a recomendação orçamentária para o arquivo já instalado, comparando custo total e benefícios.";

const assessConcept = (req, answer, notes) =>
  Object.fromEntries(conceptCards.map(({ id }) => [id, { fails: id === answer ? [] : [req], explanation: notes[id] }]));

const slots = [
  {
    id: "compra-sala-propria",
    title: "1. Compra de 40 servidores físicos para esperar o pico anual",
    description: "Para renovar a sala local, a BioSul teria de desembolsar 480 UM equivalentes por ano na compra antecipada de servidores e refrigeração para o pico, ficando com 75% das máquinas paradas fora das campanhas.",
    requirements: ["R1"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R1", "capex-fixo", {
      "capex-fixo": "Atende: a compra dos servidores e da infraestrutura física é um investimento em ativos (CAPEX). A capacidade adquirida é fixa e o investimento já foi feito mesmo nos meses de pouco uso.",
      "opex-variavel": "Não atende: no pagamento variável a cobrança acompanha o consumo; comprar 40 servidores próprios antes de usar é investimento antecipado em ativos (CAPEX).",
      "economias-escala": "Não atende: economias de escala explicam o efeito do volume sobre o preço unitário, enquanto aqui a compra é classificada como um investimento em ativos.",
      dimensionamento: "Não atende: dimensionamento adequado ajusta recursos ao uso medido; aqui o item pede classificar a natureza do investimento antecipado em hardware próprio.",
      automacao: "Não atende: automação reduz tarefas manuais, mas não define o investimento antecipado em servidores físicos.",
      "licenca-incluida": "Não atende: este item trata da compra antecipada de hardware físico do data center, não de licenciamento de software.",
      byol: "Não atende: BYOL trata de reaproveitar licenças de software, não da compra física de servidores.",
    }),
  },
  {
    id: "portal-sazonal-exames",
    title: "2. Portal de agendamento sazonal (195 UM conforme as horas usadas)",
    description: "Na AWS, o portal de exames usa poucas instâncias em meses comuns, cresce automaticamente nas campanhas de check-up e reduz depois, somando 195 UM no ano pagas apenas pelas horas ativas.",
    requirements: ["R2"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R2", "opex-variavel", {
      "capex-fixo": "Não atende: a BioSul não comprou ativos físicos antecipados; a despesa varia mês a mês conforme as horas consumidas.",
      "opex-variavel": "Atende: trocar o investimento antecipado por despesa operacional variável (OPEX variável) com pagamento conforme o uso faz a despesa de computação acompanhar a demanda. No exemplo, ela soma 195 UM no ano, contra 480 UM da comparação local.",
      "economias-escala": "Não atende: economias de escala explicam o custo unitário do provedor, mas o mecanismo que faz a conta subir na campanha e cair depois é o pagamento variável conforme o uso.",
      dimensionamento: "Não atende: escolher o tamanho de cada servidor ajuda, mas aqui o ponto central é trocar o investimento fixo antecipado pela cobrança variável por hora ativa.",
      automacao: "Não atende: o escalonamento é automático, porém a classificação financeira pedida é OPEX variável com pagamento conforme o uso.",
      "licenca-incluida": "Não atende: o foco deste item é a variação da despesa conforme a demanda sazonal, não o contrato de licença.",
      byol: "Não atende: não há reaproveitamento de licença prévia descrito nesta posição.",
    }),
  },
  {
    id: "custo-unitario-provedor",
    title: "3. Tarifa unitária de armazenamento e rede menor que negociar sozinho",
    description: "Ao cotar discos e links individualmente para um único prédio, a BioSul paga caro por unidade. Na nuvem, o provedor dilui infraestrutura global entre centenas de milhares de clientes.",
    requirements: ["R3"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R3", "economias-escala", {
      "capex-fixo": "Não atende: CAPEX descreve investimento em ativos próprios, não a redução de preço unitário obtida pelo volume global do provedor.",
      "opex-variavel": "Não atende: pagar conforme o uso evita pagar por sobra, mas o motivo de o preço unitário básico ser menor que o de uma compra isolada são as economias de escala.",
      "economias-escala": "Atende: graças às economias de escala, a AWS agrega o consumo de muitos clientes. O volume pode reduzir o custo unitário do provedor e permitir preços por uso menores que numa negociação isolada.",
      dimensionamento: "Não atende: dimensionar bem evita sobra na conta do cliente, mas não explica o poder de compra agregado do provedor.",
      automacao: "Não atende: automação reduz esforço operacional da equipe, não o preço unitário obtido pelo volume global de compras da AWS.",
      "licenca-incluida": "Não atende: licenças incluídas tratam de software comercial embutido no serviço, não da economia de escala em infraestrutura.",
      byol: "Não atende: BYOL reutiliza licenças próprias da empresa e não explica a tarifa unitária de infraestrutura do provedor.",
    }),
  },
  {
    id: "instancias-com-sobra",
    title: "4. Servidores de laudos usando apenas 10% de CPU (de 120 UM para 55 UM)",
    description: "Medições de 60 dias mostraram que instâncias grandes migradas sem ajuste ficavam com 90% de folga até nos horários de pico. Ajustar para tamanhos compatíveis reduz o gasto mensal de 120 UM para 55 UM.",
    requirements: ["R4"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R4", "dimensionamento", {
      "capex-fixo": "Não atende: as instâncias já rodam na nuvem; o desperdício veio de contratar tamanhos maiores que a necessidade medida.",
      "opex-variavel": "Não atende: pagar por hora não elimina desperdício se a instância ficar ligada o mês inteiro com tamanho exagerado. É preciso ajustar o porte ao uso real.",
      "economias-escala": "Não atende: mesmo com preço unitário competitivo, contratar o dobro ou o triplo da capacidade necessária encarece a fatura.",
      dimensionamento: "Atende: o dimensionamento adequado (right-sizing), apoiado por ferramentas como o AWS Compute Optimizer, ajusta tipo e tamanho das instâncias ao consumo medido sem comprometer o desempenho.",
      automacao: "Não atende: automatizar tarefas operacionais não corrige uma máquina que precisa ficar ligada, mas foi escolhida num tamanho quatro vezes maior que o necessário.",
      "licenca-incluida": "Não atende: o desperdício descrito vem de CPU e memória ociosas, não do modelo de licença.",
      byol: "Não atende: trazer licença própria não corrige servidores maiores que o necessário.",
    }),
  },
  {
    id: "rotina-ambientes-teste",
    title: "5. Equipe gastando horas toda sexta e segunda para desligar e recriar testes",
    description: "Dois analistas gastam quatro horas toda semana ligando, configurando e desligando ambientes de homologação manualmente — e quando alguém esquece na sexta, a conta corre o fim de semana inteiro.",
    requirements: ["R5"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R5", "automacao", {
      "capex-fixo": "Não atende: o problema aqui é trabalho manual repetitivo e esquecimento operacional na nuvem.",
      "opex-variavel": "Não atende: o modelo já cobra por uso; justamente por isso esquecer o ambiente ligado manualmente gera cobrança evitável.",
      "economias-escala": "Não atende: economias de escala do provedor não impedem erro humano ao esquecer servidores de teste ligados.",
      dimensionamento: "Não atende: o tamanho das máquinas durante o expediente está correto; o ganho vem de programar agendamentos e modelos repetíveis sem ação manual.",
      automacao: "Atende: a automação (com agendamentos, modelos de infraestrutura e AWS Systems Manager) elimina passos manuais repetitivos, evita esquecimentos de fim de semana e libera o tempo da equipe para atividades de negócio.",
      "licenca-incluida": "Não atende: licenciamento não resolve operação manual repetitiva de ligar e desligar ambientes.",
      byol: "Não atende: BYOL diz respeito a contratos de software, não a rotinas automatizadas.",
    }),
  },
  {
    id: "novo-banco-comercial",
    title: "6. Projeto novo de banco comercial sem nenhum contrato prévio de licença",
    description: "Um laboratório precisa de um banco comercial por seis meses e avalia o Amazon RDS para Oracle Standard Edition 2. Ele não tem licença prévia e prefere que o uso do software e do serviço seja cobrado em conjunto.",
    requirements: ["R6"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R6", "licenca-incluida", {
      "capex-fixo": "Não atende: comprar licenças perpétuas caras para um projeto de seis meses criaria custo antecipado desnecessário.",
      "opex-variavel": "Não atende: embora acompanhe o uso, esta posição compara especificamente as duas formas de licenciar software comercial na AWS.",
      "economias-escala": "Não atende: a decisão pedida é entre licença embutida no serviço e trazer licença própria.",
      dimensionamento: "Não atende: dimensionar CPU é importante, mas primeiro é preciso definir como licenciar o software comercial.",
      automacao: "Não atende: automação não substitui a escolha contratual da licença do banco.",
      "licenca-incluida": "Atende: no modelo de licença incluída (License Included), a cobrança do serviço inclui a licença do software. A oferta precisa ser compatível com o modelo. No Amazon RDS para Oracle, a AWS oferece essa opção para a edição Standard Edition 2.",
      byol: "Não atende: BYOL exige possuir licenças elegíveis já adquiridas e gerenciá-las; aqui a empresa não tem nenhuma licença prévia.",
    }),
  },
  {
    id: "reuso-licencas-atuais",
    title: "7. Contratos corporativos já pagos com direito de mobilidade para nuvem",
    description: "A matriz da BioSul já possui licenças ativas cujos termos permitem o uso na oferta e na edição escolhidas. A equipe quer reaproveitar essas licenças e acompanhar o consumo.",
    requirements: ["R7"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R7", "byol", {
      "capex-fixo": "Não atende: as licenças já foram compradas no passado; agora a decisão é como aproveitá-las na AWS.",
      "opex-variavel": "Não atende: esta posição pede o modelo específico de licenciamento para contratos já existentes.",
      "economias-escala": "Não atende: economias de escala não substituem a escolha entre BYOL e licença incluída.",
      dimensionamento: "Não atende: dimensionamento trata de capacidade computacional, enquanto aqui a escolha é reaproveitar licenças existentes.",
      automacao: "Não atende: acompanhar regras ajuda, mas o modelo de licenciamento pedido é BYOL.",
      "licenca-incluida": "Não atende: escolher licença incluída adicionaria à cobrança do serviço uma nova licença para um software que a BioSul já pode usar com seu contrato.",
      byol: "Atende: com BYOL (Bring Your Own License), a empresa usa as licenças elegíveis que já possui, conforme as regras do fornecedor. Onde houver integração, o AWS License Manager pode ajudar a acompanhar o uso.",
    }),
  },
  {
    id: "carga-plana-amortizada",
    title: "8. Parecer de dois anos para o arquivo interno",
    description: `Os laudos históricos ficam disponíveis o dia todo, com ${archive.utilizationPct}% de uso constante. Os servidores locais já estão pagos e podem operar por mais ${archive.years} anos. Manter a operação custa ${archive.localRemainingAnnual} UM por ano. A outra opção tem ${archive.cloudTransition} UM de transição para copiar e conferir os laudos, mais ${archive.cloudOnDemandAnnual} UM por ano sob demanda.`,
    requirements: ["R8"],
    wrongRole: wrongVerdictRole,
    assessments: {
      "manter-apos-tco": {
        fails: [],
        explanation: `Atende: em ${archive.years} anos, manter o arquivo custa ${localArchiveTotal} UM. Migrar soma ${cloudArchiveTotal} UM, incluindo a transição. Se a prioridade for o menor gasto nesse período, manter a operação local é coerente. O preço da compra já realizada não entra de novo na conta.`,
      },
      "migrar-por-valor-declarado": {
        fails: [],
        explanation: `Atende: a migração custa ${cloudArchiveTotal} UM no período, contra ${localArchiveTotal} UM para manter. A diretoria pode justificar a diferença com um benefício concreto, como liberar a sala para um novo laboratório. Esse benefício precisa justificar o custo total, incluindo a transição.`,
      },
      "migrar-presumindo-desconto": {
        fails: ["R8"],
        explanation: `Não atende: olhar só a operação mensal na AWS omite ${archive.cloudTransition} UM da transição e não compara as duas opções no mesmo prazo. Neste exemplo, pagar sob demanda não torna a nuvem mais barata. A soma de ${archive.years} anos é ${cloudArchiveTotal} UM na AWS e ${localArchiveTotal} UM na alternativa local.`,
      },
    },
  },
];

export const budgetOwner = {
  ...(challengeSummary(budgetOwnerSummary.id) ?? budgetOwnerSummary),
  factsCheckedAt: "2026-12-27",
  taskDescription: "Tarefa 1.4 · Avaliar aspectos econômicos da nuvem, modelos de custo, licenciamento e decisões baseadas em custo total.",
  scenario: "Você assumiu o orçamento de tecnologia da Rede de Laboratórios BioSul. A diretoria quer comparar a renovação do data center próprio com a migração para a AWS usando números didáticos simples em unidades monetárias fictícias (UM). Classifique cada situação econômica e dê o parecer sobre o arquivo interno para os próximos dois anos.",
  assumptions: [
    ["Valores didáticos (UM)", "Todos os valores estão em unidades monetárias fictícias (UM) apenas para raciocínio conceitual. Nenhum número representa tabela real de preços da AWS."],
    ["Três perfis na BioSul", "1) Portal sazonal (média de 25% da capacidade de pico); 2) Servidores migrados com 90% de ociosidade; 3) Arquivo interno estável a 85% de uso em hardware já pago."],
    ["Prazo do parecer", "Compare as propostas em dois anos. Considere os custos previstos de início e de operação. Mais de uma recomendação pode ser defensável."],
  ],
  assumptionNote: "Escolha um conceito ou prática nas posições 1 a 7 e uma decisão orçamentária na posição 8.",
  factTable: {
    title: "Gráfico e quadro comparativo de despesas (valores fictícios em UM)",
    caption: "Comparação educacional entre data center próprio e AWS nas três cargas da BioSul",
    columns: ["Carga avaliada", "Uso médio × pico", "Data center próprio", "AWS no cenário comparado"],
    rows: [
      ["Portal sazonal de exames", "██░░░░░░ 25% do pico", "480 UM/ano (fixo para o pico)", "195 UM/ano (ajustado ao uso)"],
      ["Servidores de laudos sem ajuste", "█░░░░░░░ 10% de CPU", "Capacidade travada", "120 UM/mês antes → 55 UM/mês após ajuste"],
      ["Arquivo interno (dois anos)", "███████░ 85% constante", `${archive.localRemainingAnnual} UM por ano de operação`, `${archive.cloudTransition} UM no início + ${archive.cloudOnDemandAnnual} UM por ano de operação`],
    ],
    note: "As barras representam uso efetivo (█) e capacidade parada (░). Leve em conta a unidade de tempo de cada linha e eventuais gastos de início.",
  },
  layout: {
    kind: "diagram",
    choiceLabel: "Escolher conceito",
    reuseNote: "Escolha um conceito ou prática nas posições 1 a 7 e uma decisão orçamentária na posição 8.",
    title: "Monte o parecer econômico e de licenciamento da Rede BioSul",
    diagramLabel: "Análise orçamentária da BioSul em três estações",
    paletteTitle: "Conceitos econômicos, práticas, licenças e decisões",
    paletteOrder: [
      "byol", "migrar-presumindo-desconto", "economias-escala", "opex-variavel", "automacao",
      "manter-apos-tco", "capex-fixo", "licenca-incluida", "dimensionamento", "migrar-por-valor-declarado",
    ],
    steps: [
      {
        title: "Estação 1 · Modelo de gasto e escala do provedor",
        description: "Compare compra antecipada para o pico (██░░░░░░), cobrança por uso e poder de compra agregado.",
        branches: [
          { slot: "compra-sala-propria" },
          { slot: "portal-sazonal-exames" },
          { slot: "custo-unitario-provedor" },
        ],
      },
      {
        title: "Estação 2 · Eficiência contínua e licenças de software",
        description: "Elimine sobras medidas (█░░░░░░░), trabalho manual repetitivo e pagamentos duplicados de licença.",
        branches: [
          { slot: "instancias-com-sobra" },
          { slot: "rotina-ambientes-teste" },
          { slot: "novo-banco-comercial" },
          { slot: "reuso-licencas-atuais" },
        ],
      },
      {
        title: "Estação 3 · Parecer para o arquivo interno",
        description: "Compare a transição e a operação de cada proposta no prazo definido.",
        branches: [
          { slot: "carga-plana-amortizada" },
        ],
      },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Na primeira estação, pergunte quando o gasto é assumido, como reage à demanda e de onde vem a diferença no preço unitário.",
    "Para os servidores e testes, observe o que muda na capacidade ou no trabalho da equipe. Para os bancos, compare o que a empresa já tem contratado.",
    "No parecer final, compare as duas propostas no mesmo período. Separe as despesas de início daquelas que se repetem.",
  ],
  explanations: [
    ["CAPEX × OPEX e custos fixos × variáveis", "CAPEX e OPEX distinguem o investimento em ativos das despesas de operação. Fixo e variável descrevem como o gasto se comporta com o uso. Uma mensalidade fixa de manutenção do data center é OPEX, assim como uma cobrança variável por horas de computação. A compra dos servidores é CAPEX."],
    ["Dimensionamento adequado e automação", "Mudar para a nuvem mantendo servidores enormes e ociosos preserva o desperdício. O dimensionamento adequado (apoiado pelo AWS Compute Optimizer) ajusta recursos ao uso medido, enquanto a automação reduz esforço operacional manual e evita recursos esquecidos ligados."],
    ["Licença incluída × BYOL", "Onde o serviço e a edição oferecem licença incluída, a cobrança do serviço inclui a licença. Com BYOL (Bring Your Own License), a empresa reaproveita licenças elegíveis conforme o contrato. O AWS License Manager pode ajudar a monitorar o uso quando houver integração."],
    ["Quando a nuvem não é mais barata", "Para decidir, compare os gastos de transição e operação no mesmo período. O arquivo tem demanda estável e roda em servidores já pagos. Neste cenário, sob demanda custa mais. O Migration Evaluator ajuda a montar o comparativo de migração e o AWS Pricing Calculator estima os custos de serviços da AWS."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 1 (Tarefa 1.4)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Seis vantagens da computação em nuvem (custos variáveis e economias de escala)", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"],
    ["Centro de Economia da Nuvem AWS", "https://aws.amazon.com/economics/"],
    ["AWS Migration Evaluator · estudo de viabilidade e custos", "https://aws.amazon.com/migration-evaluator/"],
    ["AWS Compute Optimizer · dimensionamento adequado", "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"],
    ["Opções de licenciamento do Amazon RDS para Oracle", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Oracle.Concepts.Licensing.html"],
    ["O que é o AWS License Manager (BYOL e controle de licenças)", "https://docs.aws.amazon.com/license-manager/latest/userguide/license-manager.html"],
    ["AWS Pricing Calculator · estimativa de custos", "https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html"],
  ],
};
