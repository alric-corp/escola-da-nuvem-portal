// Módulo-modelo e fixture do contrato de autoria (#138). NÃO é publicado nem registrado no catálogo.
// Para criar um desafio: copie este arquivo para frontend/data/aws-challenges/modules/<slug>.js, troque o resumo inline por
// `...challengeSummary("clf-<slug>")` (a entrada do catálogo é registrada pelo integrador), mantenha os campos e ajuste o conteúdo.
// O conteúdo abaixo é um exemplo mínimo de duas posições, com requisitos verificáveis por `checks` (sem texto livre na regra).

export const modelSummary = {
  id: "clf-modelo-exemplo",
  version: 1,
  title: "Modelo de desafio",
  task: "4.1",
  secondaryTasks: [],
  domainId: "cobranca-suporte",
  domain: "Cobrança, preços e suporte",
  description: "Escolha o modelo de compra do Amazon EC2 para duas cargas de uma loja fictícia.",
  icon: ["services", "ec2"],
  related: ["s:ec2"],
};

const requirements = {
  R1: { label: "R1", text: "A carga não pode ser interrompida pela AWS.", checks: [["interruptible", "eq", false]] },
  R2: { label: "R2", text: "A carga não exige compromisso de uso por um prazo.", checks: [["commitmentYears", "eq", 0]] },
  R3: { label: "R3", text: "A carga tolera interrupção e busca o menor preço de lista.", checks: [["interruptible", "eq", true]] },
};

const options = [
  { id: "on-demand", name: "On-Demand", icon: ["services", "ec2"], facts: { interruptible: false, commitmentYears: 0 } },
  { id: "savings-plans", name: "Savings Plans", icon: ["services", "ec2"], facts: { interruptible: false, commitmentYears: 1 } },
  { id: "spot", name: "Spot Instances", icon: ["services", "ec2"], facts: { interruptible: true, commitmentYears: 0 } },
];

export const modelDefinition = {
  ...modelSummary,
  factsCheckedAt: "2026-12-11",
  taskDescription: "Comparar modelos de preço da AWS",
  scenario: "Uma loja virtual fictícia roda duas cargas. Escolha o modelo de compra de cada uma.",
  assumptions: [["Escopo", "Considere só os modelos de compra listados. Valores de preço não fazem parte do exercício."]],
  layout: { kind: "cards", pieceUse: "single", title: "Atribua um modelo de compra a cada carga", paletteTitle: "Modelos de compra" },
  options,
  slots: [
    { id: "pedidos", title: "Processamento de pedidos", description: "Roda o dia todo, sem previsão de uso.", requirements: ["R1", "R2"] },
    { id: "relatorios", title: "Relatórios noturnos", description: "Pode ser repetido se for interrompido.", requirements: ["R3"] },
  ],
  requirements,
  hints: ["Compare se a carga pode ser interrompida e se a equipe aceita um compromisso de prazo."],
  explanations: [["Modelos de compra", "On-Demand não exige compromisso. Spot usa capacidade ociosa e pode ser interrompido."]],
  references: [["Preços do Amazon EC2", "https://aws.amazon.com/ec2/pricing/"]],
};
