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
  steadyArchive: { localRemainingAnnual: 90, cloudOnDemandAnnual: 190, utilizationPct: 85 },
};

const conceptCards = [
  { id: "capex-fixo", name: "CAPEX e custo fixo antecipado em infraestrutura própria", icon: ["resources", "data-center"] },
  { id: "opex-variavel", name: "OPEX variável com pagamento conforme o uso", icon: ["services", "auto-scaling"] },
  { id: "economias-escala", name: "Economias de escala agregadas do provedor", icon: ["categories", "financial"] },
  { id: "dimensionamento", name: "Dimensionamento adequado (right-sizing)", icon: ["services", "compute-optimizer"] },
  { id: "automacao", name: "Automação operacional", icon: ["services", "systems-manager"] },
  { id: "licenca-incluida", name: "Licença incluída no preço do serviço", icon: ["services", "rds"] },
  { id: "byol", name: "BYOL (traga sua própria licença elegível)", icon: ["services", "license-manager"] },
];

const verdictCards = [
  { id: "manter-apos-tco", name: "Manter no hardware já pago após comparar o custo total", icon: ["services", "migration-evaluator"] },
  { id: "migrar-por-valor-declarado", name: "Migrar só se outro benefício compensar o gasto maior estimado", icon: ["categories", "migration"] },
  { id: "migrar-presumindo-desconto", name: "Migrar imediatamente porque a nuvem é sempre mais barata", icon: ["services", "ec2"] },
];

const options = [...conceptCards, ...verdictCards];

const requirements = {
  R1: { label: "R1", text: "Classificar a compra antecipada de servidores físicos dimensionados para o pico antes de conhecer a demanda real." },
  R2: { label: "R2", text: "Classificar o modelo em que a despesa operacional varia conforme as horas efetivamente consumidas na campanha." },
  R3: { label: "R3", text: "Identificar por que o preço unitário da nuvem se beneficia do poder de compra somado de centenas de milhares de clientes." },
  R4: { label: "R4", text: "Escolher a prática que ajusta tamanho e tipo de instâncias superdimensionadas ao consumo real medido." },
  R5: { label: "R5", text: "Escolher a prática que substitui tarefas manuais repetitivas por rotinas programadas, reduzindo erros e esforço humano." },
  R6: { label: "R6", text: "Escolher o modelo de licenciamento para quem não possui licenças prévias e quer pagar o software junto com o uso do serviço." },
  R7: { label: "R7", text: "Escolher o modelo que reaproveita contratos de software já adquiridos cujos termos autorizam uso na nuvem." },
  R8: { label: "R8", text: "Decidir com base em estimativa real de custo total, reconhecendo que carga plana em hardware já amortizado pode custar mais sob demanda na nuvem." },
};

const wrongConceptRole = "Esta posição pede um conceito econômico, prática de eficiência ou modelo de licença, e não a decisão final sobre a carga estável.";
const wrongVerdictRole = "Esta posição pede a recomendação orçamentária para a carga estável já amortizada, comparando custo total e benefícios.";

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
      "capex-fixo": "Atende: comprar servidores e infraestrutura física antes do uso é despesa de capital (CAPEX) e cria capacidade fixa — o investimento já foi comprometido mesmo nos meses em que 75% da sala fica ociosa.",
      "opex-variavel": "Não atende: no pagamento variável a cobrança acompanha o consumo; comprar 40 servidores próprios antes de usar é investimento antecipado em ativos (CAPEX).",
      "economias-escala": "Não atende: comprar um parque pequeno próprio para uma única empresa é justamente o oposto das economias de escala do provedor.",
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
      "opex-variavel": "Atende: trocar o investimento antecipado por despesa operacional variável (OPEX variável) com pagamento conforme o uso elimina os 75% de capacidade paga e parada nos meses normais (195 UM contra 480 UM no exemplo didático).",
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
      "economias-escala": "Atende: graças às economias de escala, a AWS agrega o consumo de centenas de milhares de clientes e repassa custos unitários que uma empresa isolada raramente alcançaria sozinha.",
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
      byol: "Não atende: trazer licença própria não corrige servidores superdimensionados.",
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
    description: "Um laboratório recém-adquirido precisa subir um banco comercial por seis meses, não possui licenças compradas e não quer negociar nem auditar contratos separados com o fabricante.",
    requirements: ["R6"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R6", "licenca-incluida", {
      "capex-fixo": "Não atende: comprar licenças perpétuas caras para um projeto de seis meses criaria custo antecipado desnecessário.",
      "opex-variavel": "Não atende: embora acompanhe o uso, esta posição compara especificamente as duas formas de licenciar software comercial na AWS.",
      "economias-escala": "Não atende: a decisão pedida é entre licença embutida no serviço e trazer licença própria.",
      dimensionamento: "Não atende: dimensionar CPU é importante, mas primeiro é preciso definir como licenciar o software comercial.",
      automacao: "Não atende: automação não substitui a escolha contratual da licença do banco.",
      "licenca-incluida": "Atende: no modelo de licença incluída (License Included), a licença já vem embutida no preço de uso do serviço e a AWS cuida da conformidade dessa licença, ideal quando não há contrato prévio.",
      byol: "Não atende: BYOL exige possuir licenças elegíveis já adquiridas e gerenciá-las; aqui a empresa não tem nenhuma licença prévia.",
    }),
  },
  {
    id: "reuso-licencas-atuais",
    title: "7. Contratos corporativos já pagos com direito de mobilidade para nuvem",
    description: "A matriz da BioSul já possui licenças perpétuas ativas cujos termos do fabricante permitem uso em nuvem dedicada, e quer evitar pagar novamente pelo mesmo software, controlando o uso no AWS License Manager.",
    requirements: ["R7"],
    wrongRole: wrongConceptRole,
    assessments: assessConcept("R7", "byol", {
      "capex-fixo": "Não atende: as licenças já foram compradas no passado; agora a decisão é como aproveitá-las na AWS.",
      "opex-variavel": "Não atende: esta posição pede o modelo específico de licenciamento para contratos já existentes.",
      "economias-escala": "Não atende: economias de escala não substituem a escolha entre BYOL e licença incluída.",
      dimensionamento: "Não atende: dimensionamento trata de capacidade computacional, enquanto aqui a escolha é reaproveitar licenças existentes.",
      automacao: "Não atende: acompanhar regras ajuda, mas o modelo de licenciamento pedido é BYOL.",
      "licenca-incluida": "Não atende: escolher licença incluída faria a BioSul pagar duas vezes por um software cujo contrato elegível ela já possui.",
      byol: "Atende: com BYOL (Bring Your Own License), a empresa reaproveita licenças elegíveis já compradas conforme as regras do fornecedor e pode acompanhar os limites com o AWS License Manager.",
    }),
  },
  {
    id: "carga-plana-amortizada",
    title: "8. Arquivo interno estável (90 UM/ano locais contra 190 UM/ano sob demanda)",
    description: "Um sistema interno de laudos históricos roda 24×7 sem picos, com 85% de uso constante, em servidores comprados há um ano e com garantia paga. Manter custa 90 UM/ano de energia e operação; migrar sob demanda sem mudanças custaria 190 UM/ano.",
    requirements: ["R8"],
    wrongRole: wrongVerdictRole,
    assessments: {
      "manter-apos-tco": {
        fails: [],
        explanation: "Atende (uma das duas decisões responsáveis): a nuvem não é automaticamente mais barata em todos os cenários. Com demanda plana, alta utilização (85%) e hardware recém-pago, manter localmente até o fim do ciclo enquanto se avalia o custo total (por exemplo, com Migration Evaluator e AWS Pricing Calculator) é financeiramente sólido.",
      },
      "migrar-por-valor-declarado": {
        fails: [],
        explanation: "Atende (uma das duas decisões responsáveis): uma empresa também pode optar por migrar mesmo pagando mais (ou estudando compromissos de prazo), desde que calcule o custo total real antes e justifique a diferença por benefícios explícitos como resiliência Multi-AZ ou saída definitiva do prédio.",
      },
      "migrar-presumindo-desconto": {
        fails: ["R8"],
        explanation: "Não atende: presumir que «ir para a nuvem sempre reduz a conta» é um erro clássico. Em cargas estáveis, bem utilizadas e rodando em servidores já amortizados, migrar sob demanda sem redesenho ou compromisso pode custar mais (190 UM contra 90 UM neste cenário).",
      },
    },
  },
];

export const budgetOwner = {
  ...(challengeSummary(budgetOwnerSummary.id) ?? budgetOwnerSummary),
  factsCheckedAt: "2026-12-26",
  taskDescription: "Tarefa 1.4 · Avaliar aspectos econômicos da nuvem, modelos de custo, licenciamento e decisões baseadas em custo total.",
  scenario: "Você assumiu o orçamento de tecnologia da Rede de Laboratórios BioSul. A diretoria quer comparar a renovação do data center próprio com a migração para a AWS usando números didáticos simples em unidades monetárias fictícias (UM). Classifique cada situação econômica e dê o parecer final sobre uma carga estável em que a nuvem sob demanda custa mais caro.",
  assumptions: [
    ["Valores didáticos (UM)", "Todos os valores estão em unidades monetárias fictícias (UM) apenas para raciocínio conceitual. Nenhum número representa tabela real de preços da AWS."],
    ["Três perfis na BioSul", "1) Portal sazonal (média de 25% da capacidade de pico); 2) Servidores migrados com 90% de ociosidade; 3) Arquivo interno estável a 85% de uso em hardware já pago."],
    ["Mais de uma decisão responsável", "Na posição 8, tanto manter o hardware amortizado quanto migrar por um benefício não financeiro declarado são aceitos — o erro é migrar no escuro achando que a nuvem é sempre mais barata."],
  ],
  assumptionNote: "Escolha um conceito ou prática nas posições 1 a 7 e uma decisão orçamentária na posição 8.",
  factTable: {
    title: "Gráfico e quadro comparativo do orçamento anual (valores fictícios em UM)",
    caption: "Comparação educacional entre data center próprio e AWS nas três cargas da BioSul",
    columns: ["Carga avaliada", "Uso médio × pico", "Data center próprio", "AWS no cenário comparado"],
    rows: [
      ["Portal sazonal de exames", "██░░░░░░ 25% do pico", "480 UM/ano (fixo para o pico)", "195 UM/ano (ajustado ao uso)"],
      ["Servidores de laudos sem ajuste", "█░░░░░░░ 10% de CPU", "Capacidade travada", "120 UM/mês antes → 55 UM/mês após ajuste"],
      ["Arquivo interno 24×7 já pago", "███████░ 85% constante", "90 UM/ano (energia e manutenção restante)", "190 UM/ano (sob demanda sem compromisso)"],
    ],
    note: "Observe as barras (█ = uso efetivo, ░ = capacidade parada): a economia elástica brilha onde há ociosidade e variação, mas não garante desconto automático em carga estável com servidor já amortizado.",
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
        title: "Estação 3 · Veredito: a nuvem é sempre mais barata?",
        description: "Carga constante (███████░ 85% de uso) em servidores já pagos: 90 UM/ano locais × 190 UM/ano sob demanda.",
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
    "Na estação 1, separe quem exige empatar capital antes de saber a demanda (CAPEX), quem acompanha as horas usadas (OPEX variável) e quem reduz tarifa unitária somando milhões de cargas (economias de escala).",
    "Na estação 2, trocar uma máquina com 90% de folga por uma menor é dimensionamento; eliminar tarefas manuais de sexta e segunda é automação; sem licença prévia usa-se licença incluída, e com contrato elegível já pago usa-se BYOL.",
    "Na estação 3, olhe os números (90 UM × 190 UM): uma decisão responsável nunca assume economia automática sem comparar o custo total.",
  ],
  explanations: [
    ["CAPEX × OPEX e custos fixos × variáveis", "No data center próprio predomina o CAPEX (investimento antecipado em servidores e instalações dimensionados para o pico). Na nuvem sob demanda predomina o OPEX variável (pagamento conforme o consumo). Lembre que na nuvem também existem compromissos de valor fixo por prazo, por isso sempre avalie como o gasto se comporta."],
    ["Dimensionamento adequado e automação", "Mudar para a nuvem mantendo servidores enormes e ociosos preserva o desperdício. O dimensionamento adequado (apoiado pelo AWS Compute Optimizer) ajusta recursos ao uso medido, enquanto a automação reduz esforço operacional manual e evita recursos esquecidos ligados."],
    ["Licença incluída × BYOL", "Com licença incluída, o software é pago junto com o serviço sem gerir contratos separados. Com BYOL (Bring Your Own License), empresas que já possuem licenças elegíveis reaproveitam o investimento e acompanham regras de uso com ferramentas como o AWS License Manager."],
    ["Quando a nuvem não é mais barata", "A economia da elasticidade aparece sobretudo quando a demanda varia. Em cargas muito estáveis, de alta utilização e rodando em hardware próprio já pago, a nuvem sob demanda pode sair mais cara. Ferramentas como o Migration Evaluator e o AWS Pricing Calculator ajudam a comparar cenários reais antes de decidir."],
  ],
  references: [
    ["Guia do exame CLF-C02 · Domínio 1 (Tarefa 1.4)", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Seis vantagens da computação em nuvem (custos variáveis e economias de escala)", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"],
    ["Centro de Economia da Nuvem AWS", "https://aws.amazon.com/economics/"],
    ["AWS Migration Evaluator · estudo de viabilidade e custos", "https://aws.amazon.com/migration-evaluator/"],
    ["AWS Compute Optimizer · dimensionamento adequado", "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"],
    ["O que é o AWS License Manager (BYOL e controle de licenças)", "https://docs.aws.amazon.com/license-manager/latest/userguide/license-manager.html"],
    ["AWS Pricing Calculator · estimativa de custos", "https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html"],
  ],
};
