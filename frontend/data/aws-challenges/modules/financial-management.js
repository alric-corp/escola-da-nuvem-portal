import { challengeSummary } from "../catalog.js";

// Desafio CH-D4-02 (#156): gerenciamento financeiro, tarefa 4.2. Exercício conceitual: não usa dados reais de faturamento,
// preços ou economia prometida. O resumo vem do catálogo, registrado pelo integrador (id `clf-gerenciamento-financeiro`).
// Nomenclatura conferida em 2026-12-11: o CUR 2.0 é criado como exportação padrão no AWS Data Exports; o CUR legado continua
// existindo como exportação "legacy".

const requirements = {
  estimate: {
    label: "Estimativa antes do uso",
    text: "Estimar o custo mensal do projeto novo antes de criar qualquer recurso.",
    checks: [["estimatesBeforeUse", "eq", true]],
    explain: (facts, ok) => ok ? "Permite montar uma estimativa de custo a partir de serviços e usos informados, sem gastar nada." :
      facts.what,
  },
  observed: {
    label: "Gasto observado",
    text: "Trabalhar com o gasto que já aconteceu nos meses anteriores, não com uma estimativa.",
    checks: [["observesSpend", "eq", true]],
    explain: (facts, ok) => ok ? "Usa os custos e o uso já registrados na conta." : facts.what,
  },
  visual: {
    label: "Visualização",
    text: "Ver o histórico em gráficos, com filtros por serviço e por período, sem montar consultas.",
    checks: [["visualizes", "eq", true]],
    explain: (facts, ok) => ok ? "Oferece gráficos e filtros prontos no console." : facts.what,
  },
  alert: {
    label: "Alerta de desvio",
    text: "Receber um aviso quando o gasto real ou o previsto passar do orçamento mensal definido.",
    checks: [["alertsOnThreshold", "eq", true]],
    explain: (facts, ok) => ok ? "Compara o gasto com um limite que a equipe define e avisa quando ele é ultrapassado ou previsto." : facts.what,
  },
  noHardLimit: {
    label: "Orçamento não é bloqueio",
    text: "Aceitar que o orçamento é um alerta de acompanhamento e não impede, por si só, novas cobranças.",
    checks: [["enforcesHardLimit", "eq", false]],
    explain: (_facts, ok) => ok ? "O alerta não interrompe o uso. As informações têm atraso de atualização. Ações opcionais têm alcance limitado e precisam ser configuradas." :
      "Esta ferramenta não funciona como limite rígido.",
  },
  team: {
    label: "Custo por equipe",
    text: "Analisar os custos de cada equipe, agrupando-os pela chave de equipe que já foi aplicada aos recursos e ativada para alocação de custos.",
    checks: [["analyzesByTag", "eq", true]],
    explain: (facts, ok) => ok ? `${facts.teamHow} Recursos sem etiqueta ficam sem equipe.` : facts.what,
  },
  lineItems: {
    label: "Detalhamento por item",
    text: "Receber o detalhamento por item de cobrança (uso, tipo de recurso e custo) para análise externa, por exemplo com consultas SQL.",
    checks: [["lineItemDetail", "eq", true]],
    explain: (facts, ok) => ok ? "Entrega dados detalhados, em nível de item de linha." : facts.what,
  },
  s3: {
    label: "Entrega em bucket",
    text: "Receber os dados de forma recorrente em um bucket do Amazon S3 escolhido pela equipe.",
    checks: [["deliversToS3", "eq", true]],
    explain: (facts, ok) => ok ? "A exportação é entregue periodicamente no bucket configurado." : facts.what,
  },
  consolidate: {
    label: "Consolidação de contas",
    text: "Reunir várias contas da empresa em uma fatura única, paga pela conta de gerenciamento.",
    checks: [["consolidatesAccounts", "eq", true]],
    explain: (facts, ok) => ok ? "A cobrança consolidada agrupa as contas da organização. Ela une a fatura e não atribui custo a equipes por si só." :
      facts.what,
  },
};

const facts = (what, on) => ({
  what, estimatesBeforeUse: false, observesSpend: false, visualizes: false, alertsOnThreshold: false, enforcesHardLimit: false,
  analyzesByTag: false, lineItemDetail: false, deliversToS3: false, consolidatesAccounts: false, ...on,
});

const options = [
  { id: "pricing-calculator", name: "AWS Pricing Calculator", icon: ["categories", "financial"],
    facts: facts("Estima custos futuros. Não mostra o gasto real da conta.", { estimatesBeforeUse: true }) },
  { id: "budgets", name: "AWS Budgets", icon: ["services", "budgets"],
    facts: facts("Acompanha o gasto contra um valor planejado e avisa. Não faz gráficos de análise nem entrega detalhamento por item.",
      { observesSpend: true, alertsOnThreshold: true }) },
  { id: "cost-explorer", name: "AWS Cost Explorer", icon: ["services", "cost-explorer"],
    facts: facts("Mostra o gasto passado em gráficos com filtros e agrupamentos. Não envia alertas de orçamento nem entrega o detalhamento por item.",
      { observesSpend: true, visualizes: true, analyzesByTag: true,
        teamHow: "O Cost Explorer agrupa e filtra o custo pela chave de equipe ativada, direto no console." }) },
  { id: "data-exports", name: "AWS Data Exports (CUR 2.0)", icon: ["services", "cost-and-usage-reports"],
    facts: facts("Entrega dados detalhados de custo e uso para o seu bucket. Não é uma visualização pronta nem um alerta.",
      { observesSpend: true, lineItemDetail: true, deliversToS3: true, analyzesByTag: true,
        teamHow: "O Data Exports inclui a chave de equipe como coluna dos dados exportados. A exportação não agrega: a soma por equipe acontece numa consulta posterior, por exemplo com o Amazon Athena." }) },
  { id: "cost-allocation-tags", name: "Tags de alocação de custos", icon: ["categories", "management"],
    facts: facts("Fornecem a chave de equipe, que já foi aplicada e ativada, mas não analisam o custo. A análise acontece em outra ferramenta. Sozinhas, também não estimam, não avisam e não consolidam.", {}) },
  { id: "organizations", name: "AWS Organizations (cobrança consolidada)", icon: ["services", "organizations"],
    facts: facts("Agrupa contas em uma fatura. Não estima custos nem atribui o custo a equipes.", { consolidatesAccounts: true }) },
];

export const financialManagement = {
  ...challengeSummary("clf-gerenciamento-financeiro"),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar recursos para gerenciar contas e custos na AWS",
  scenario: "A área financeira de uma loja virtual fictícia vai lançar um projeto, acompanhar os meses anteriores, controlar o orçamento, dividir os custos entre equipes e unir as contas da empresa. Para cada solicitação, escolha a ferramenta ou o recurso mais adequado.",
  assumptions: [
    ["Dados fictícios", "O exercício não usa faturamento real nem valores de preço. Ele distingue a finalidade de cada recurso."],
    ["Estimativa e gasto", "Estimativa é previsão sobre uso planejado. Gasto observado é o que a conta já registrou, com atraso de atualização."],
    ["Orçamento", "Um orçamento acompanha o gasto e avisa. Ele não bloqueia novas cobranças por si só. Ações opcionais têm alcance limitado."],
    ["Análise por equipe", "Analisar o custo de uma equipe pode acontecer na própria ferramenta ou numa consulta posterior sobre dados exportados, feita pela equipe financeira."],
    ["Tags e contas", "Tags de alocação precisam ser aplicadas aos recursos e ativadas no console de cobrança. Cobrança consolidada une contas e não distribui custos por equipe."],
    ["Mais de uma solução", "Quando mais de uma ferramenta atende ao requisito, o resultado aceita todas. Nenhuma ferramenta garante economia."],
  ],
  layout: { kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher ferramenta", reuseNote: "Uma ferramenta pode ser usada em mais de uma solicitação.", title: "Atribua uma ferramenta a cada solicitação", paletteTitle: "Ferramentas e recursos de custos",
    paletteOrder: ["budgets", "organizations", "pricing-calculator", "cost-allocation-tags", "data-exports", "cost-explorer"] },
  options,
  slots: [
    { id: "estimativa", title: "Estimar um projeto novo", description: "A equipe quer prever o custo mensal antes de lançar os recursos.", requirements: ["estimate"] },
    { id: "historico", title: "Analisar o consumo histórico", description: "A área financeira quer ver, em gráficos, como o gasto dos últimos meses variou por serviço.", requirements: ["observed", "visual"] },
    { id: "desvio", title: "Detectar desvio de orçamento", description: "A gerência quer ser avisada quando o gasto passar do planejado no mês.", requirements: ["alert", "noHardLimit"] },
    { id: "equipes", title: "Dividir custos por equipe", description: "Os recursos já têm a chave de equipe, aplicada e ativada. Falta analisar o custo de cada equipe.", requirements: ["team"] },
    { id: "detalhe", title: "Detalhar custos para auditoria", description: "A auditoria quer o detalhamento por item de cobrança, em um bucket, para consultar com SQL.", requirements: ["lineItems", "s3"] },
    { id: "contas", title: "Consolidar as contas da empresa", description: "A empresa tem várias contas e quer uma fatura única.", requirements: ["consolidate"] },
  ],
  requirements,
  hints: [
    "Separe o que é previsão, o que é gasto já ocorrido e o que é aviso. Depois, procure quem entrega detalhamento e quem une contas.",
    "Tags e cobrança consolidada tratam de assuntos diferentes: uma identifica a quem pertence o custo, a outra une as faturas.",
  ],
  explanations: [
    ["Estimar e acompanhar", "O Pricing Calculator estima custos futuros. O Cost Explorer analisa o gasto passado. O Budgets compara o gasto com um valor planejado e avisa. Um alerta de orçamento não bloqueia cobranças por si só."],
    ["Relatório detalhado e visualização", "O Cost Explorer é uma visualização. O relatório detalhado atual (CUR 2.0) é criado no AWS Data Exports, que entrega o detalhamento por item para consulta externa. O CUR legado ainda existe como exportação legada."],
    ["Custo por equipe", "As tags de alocação de custos precisam ser aplicadas e ativadas. Elas fornecem a dimensão, mas não analisam o custo. Depois de ativadas, o Cost Explorer agrupa por elas no console, e o Data Exports as entrega como coluna para uma consulta posterior agregar. Para a posição de equipes, que já tem a chave aplicada e ativada, aceitam-se essas duas ferramentas de análise."],
    ["Consolidar contas", "O AWS Organizations oferece cobrança consolidada com uma fatura para várias contas. A atribuição de custos a equipes continua dependendo de tags ou de outra forma de agrupamento."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 4", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html"],
    ["AWS Pricing Calculator", "https://docs.aws.amazon.com/pricing-calculator/latest/userguide/what-is-pricing-calculator.html"],
    ["AWS Budgets", "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html"],
    ["AWS Cost Explorer", "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html"],
    ["AWS Data Exports e CUR 2.0", "https://docs.aws.amazon.com/cur/latest/userguide/what-is-data-exports.html"],
    ["Migração do CUR para o CUR 2.0", "https://docs.aws.amazon.com/cur/latest/userguide/dataexports-migrate.html"],
    ["Processamento das exportações", "https://docs.aws.amazon.com/cur/latest/userguide/dataexports-processing.html"],
    ["Tags de alocação de custos", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html"],
    ["Ativar tags de alocação definidas pelo usuário", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html"],
    ["Cobrança consolidada do AWS Organizations", "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html"],
  ],
};
