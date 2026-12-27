import { challengeSummary } from "../catalog.js";

// Resumo proposto para o catálogo (#138). O integrador registra esta entrada em catalog.js. Enquanto isso não ocorre,
// o módulo usa o próprio resumo; depois do registro, `challengeSummary` assume e o resumo abaixo fica só como referência.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const pricingModelsSummary = {
  id: "clf-modelos-de-preco",
  version: 1,
  title: "Modelos de preço do EC2",
  task: "4.1",
  secondaryTasks: [],
  domainId: "cobranca-suporte",
  domain: "Cobrança, preços e suporte",
  description: "Escolha o modelo de compra do Amazon EC2 para seis cargas de uma empresa fictícia e separe o que a fatura cobra à parte.",
  icon: ["services", "ec2"],
  related: ["s:ec2", "f:modelos-de-compra", "f:cobranca-e-custos"],
};

// Fatos de cada modelo de compra (didáticos, sem preços). O resultado de cada posição vem dos `checks` dos requisitos;
// as explicações por opção ficam em `why`. Os fatos seguem a documentação oficial citada em `references`.
//  - commitment: "nenhum", "gasto" (Savings Plans: US$/hora por 1 ou 3 anos) ou "uso" (Reserved Instances: configuração por 1 ou 3 anos).
//  - reservesCapacity: "sim" (Capacity Reservation), "zonal" (só RI zonal) ou "nao".
//  - billedWithoutUse: o valor é cobrado mesmo sem instância em execução.
const purchase = [
  { id: "on-demand", name: "On-Demand", icon: ["services", "ec2"], facts: { interruptible: false, commitment: "nenhum", discountByCommitment: false, usesSpareCapacity: false, reservesCapacity: "nao", billedWithoutUse: false, dedicatedHardware: false, hostVisibility: false } },
  { id: "savings-plans", name: "Savings Plans", icon: ["services", "cost-explorer"], facts: { interruptible: false, commitment: "gasto", discountByCommitment: true, usesSpareCapacity: false, reservesCapacity: "nao", billedWithoutUse: true, dedicatedHardware: false, hostVisibility: false } },
  { id: "reserved-instances", name: "Reserved Instances", icon: ["resources", "instance"], facts: { interruptible: false, commitment: "uso", discountByCommitment: true, usesSpareCapacity: false, reservesCapacity: "zonal", billedWithoutUse: true, dedicatedHardware: false, hostVisibility: false } },
  { id: "spot", name: "Spot Instances", icon: ["resources", "spot"], facts: { interruptible: true, commitment: "nenhum", discountByCommitment: false, usesSpareCapacity: true, reservesCapacity: "nao", billedWithoutUse: false, dedicatedHardware: false, hostVisibility: false } },
  { id: "dedicated-hosts", name: "Dedicated Hosts", icon: ["resources", "data-center"], facts: { interruptible: false, commitment: "nenhum", discountByCommitment: false, usesSpareCapacity: false, reservesCapacity: "nao", billedWithoutUse: true, dedicatedHardware: true, hostVisibility: true } },
  { id: "dedicated-instances", name: "Dedicated Instances", icon: ["services", "ec2"], facts: { interruptible: false, commitment: "nenhum", discountByCommitment: false, usesSpareCapacity: false, reservesCapacity: "nao", billedWithoutUse: false, dedicatedHardware: true, hostVisibility: false } },
  { id: "capacity-reservations", name: "Capacity Reservations", icon: ["resources", "document"], facts: { interruptible: false, commitment: "nenhum", discountByCommitment: false, usesSpareCapacity: false, reservesCapacity: "sim", billedWithoutUse: true, dedicatedHardware: false, hostVisibility: false } },
];
const billing = [
  { id: "incluido", name: "Incluído no preço da instância", icon: ["resources", "instance"], facts: { billing: "incluido" } },
  { id: "separado", name: "Cobrado à parte", icon: ["resources", "document"], facts: { billing: "separado" } },
];
const options = [...purchase, ...billing];

const requirements = {
  A1: { label: "A1", text: "Aceita um compromisso de gasto ou de uso por 1 ou 3 anos em troca de desconto.", checks: [["discountByCommitment", "eq", true]] },
  A2: { label: "A2", text: "A AWS não interrompe a instância para reaproveitar a capacidade.", checks: [["interruptible", "eq", false]] },
  B1: { label: "B1", text: "Sem compromisso de prazo, de gasto ou de uso.", checks: [["commitment", "eq", "nenhum"]] },
  B2: { label: "B2", text: "Não gera cobrança do próprio modelo quando não há instância em execução.", checks: [["billedWithoutUse", "eq", false]] },
  B3: { label: "B3", text: "A AWS não interrompe a instância para reaproveitar a capacidade.", checks: [["interruptible", "eq", false]] },
  B4: { label: "B4", text: "Sem exigência de hardware dedicado.", checks: [["dedicatedHardware", "eq", false]] },
  C1: { label: "C1", text: "Usa capacidade ociosa da AWS, com desconto sobre On-Demand.", checks: [["usesSpareCapacity", "eq", true]] },
  C2: { label: "C2", text: "A carga tolera ser interrompida, mesmo sem aviso prévio.", checks: [["interruptible", "eq", true]] },
  D1: { label: "D1", text: "Reserva capacidade na Zona de Disponibilidade.", checks: [["reservesCapacity", "eq", "sim"]] },
  D2: { label: "D2", text: "Sem prazo mínimo de 1 ou 3 anos.", checks: [["commitment", "eq", "nenhum"]] },
  D3: { label: "D3", text: "Não exige um servidor físico inteiro dedicado.", checks: [["dedicatedHardware", "eq", false]] },
  E1: { label: "E1", text: "Fornece servidor físico dedicado ao cliente.", checks: [["dedicatedHardware", "eq", true]] },
  E2: { label: "E2", text: "Mostra soquetes e núcleos físicos para licenças atreladas ao hardware.", checks: [["hostVisibility", "eq", true]] },
  F1: { label: "F1", text: "Executa em hardware dedicado a um único cliente.", checks: [["dedicatedHardware", "eq", true]] },
  F2: { label: "F2", text: "Dispensa a visibilidade e o controle do servidor físico.", checks: [["hostVisibility", "eq", false]] },
  G1: { label: "G1", text: "Faz parte do preço de computação da instância.", checks: [["billing", "eq", "incluido"]] },
  G2: { label: "G2", text: "É cobrado à parte do preço de computação.", checks: [["billing", "eq", "separado"]] },
};

// `accepted` lista as opções válidas; `why` explica cada opção (o erro conceitual ou a razão do acerto).
// Cada posição tem os requisitos listados em `requirements`; as falhas de cada opção saem dos `checks`.
const slotSpecs = [
  {
    id: "estavel", title: "Aplicação de demanda estável", requirements: ["A1", "A2"],
    description: "Roda 24 horas por dia, com uso previsível pelos próximos 3 anos. A equipe aceita assumir um compromisso por prazo.",
    accepted: ["savings-plans", "reserved-instances"],
    why: {
      "on-demand": "On-Demand não exige compromisso, mas também não dá desconto por compromisso. Para uso estável e previsível, deixa economia potencial sem uso.",
      "savings-plans": "Compromisso de gasto por hora (US$/h) por 1 ou 3 anos em troca de desconto. É flexível entre tamanhos e famílias conforme o plano, mas não reserva capacidade.",
      "reserved-instances": "Compromisso de uso de uma configuração por 1 ou 3 anos, com desconto. Serve a uso estável. Só a RI zonal reserva capacidade.",
      spot: "Spot usa capacidade ociosa e a AWS pode interromper a instância. Não serve a uma aplicação que não pode parar.",
      "dedicated-hosts": "Dedicated Hosts atendem a licenciamento e conformidade por servidor físico. Não são um modelo de desconto por compromisso para demanda estável.",
      "dedicated-instances": "Dedicated Instances isolam o hardware. Isolamento não é desconto por compromisso.",
      "capacity-reservations": "Capacity Reservation garante capacidade, mas não dá desconto por si. O valor é cobrado como On-Demand, usada ou não.",
    },
  },
  {
    id: "produto-novo", title: "Produto novo, sem previsão de uso", requirements: ["B1", "B2", "B3", "B4"],
    description: "Lançamento de um produto sem histórico. A demanda pode ser alta, baixa ou cair a zero, e a equipe não quer assumir prazos.",
    accepted: ["on-demand"],
    why: {
      "on-demand": "Paga-se pelo uso, sem compromisso e sem cobrança do modelo quando a instância está parada. Combina com demanda desconhecida, ao custo de um preço de lista maior. Não é garantia de continuidade: em qualquer modelo, uma instância pode ser aposentada por falha irreparável do hardware.",
      "savings-plans": "O compromisso por hora vale por 1 ou 3 anos e é cobrado mesmo que a demanda caia. Sem previsão de uso, o risco é pagar por um compromisso que não se usa.",
      "reserved-instances": "RI é cobrada em todas as horas do prazo, com ou sem instância em execução. Sem previsão de uso, o compromisso pode ficar ocioso.",
      spot: "Spot pode ser interrompido pela AWS. Um produto novo em operação para clientes não deve depender disso.",
      "dedicated-hosts": "Dedicated Hosts são cobrados por host alocado e servem a licenças e conformidade. Sem essa exigência, é custo e gestão a mais.",
      "dedicated-instances": "Dedicated Instances isolam o hardware e têm custo próprio. Sem exigência de isolamento, não há motivo para escolhê-las.",
      "capacity-reservations": "Capacity Reservation é cobrada enquanto existir, usada ou não. Sem previsão de uso, pode-se pagar por capacidade ociosa.",
    },
  },
  {
    id: "tarefas-interrompiveis", title: "Processamento em lote tolerante a interrupção", requirements: ["C1", "C2"],
    description: "Converte arquivos em lotes. Se uma instância parar, a tarefa recomeça de um ponto salvo, e o prazo é flexível.",
    accepted: ["spot"],
    why: {
      "on-demand": "Funciona, mas paga o preço de lista por uma carga que tolera interrupção. Deixa de aproveitar a capacidade ociosa com desconto.",
      "savings-plans": "Compromete gasto por 1 ou 3 anos para uma carga que pode ser eventual. O desconto vem do compromisso, não da tolerância a interrupção.",
      "reserved-instances": "RI compromete uma configuração por 1 ou 3 anos. Para tarefas ocasionais e interrompíveis, o compromisso é desnecessário.",
      spot: "Spot usa capacidade ociosa com desconto sobre On-Demand e a AWS pode interromper. O aviso de dois minutos é emitido em regime de melhor esforço e pode não chegar. A carga com ponto de retomada tolera isso.",
      "dedicated-hosts": "Dedicated Hosts servem a licenças e conformidade, não a economizar em carga interrompível.",
      "dedicated-instances": "Dedicated Instances isolam o hardware e não reduzem o custo de uma carga que tolera interrupção.",
      "capacity-reservations": "Capacity Reservation garante capacidade e é cobrada mesmo sem uso. É o oposto do que uma carga flexível precisa.",
    },
  },
  {
    id: "capacidade-evento", title: "Capacidade garantida para um evento", requirements: ["D1", "D2", "D3"],
    description: "Uma campanha de 3 dias exige instâncias garantidas numa Zona de Disponibilidade. Não haverá compromisso de 1 ou 3 anos.",
    accepted: ["capacity-reservations"],
    why: {
      "on-demand": "On-Demand não garante que haverá capacidade no momento do pedido. Sem reserva, o lançamento pode falhar em um pico.",
      "savings-plans": "Savings Plans dão desconto, mas não reservam capacidade. Compromisso de gasto não é garantia de instâncias.",
      "reserved-instances": "Só a RI zonal reserva capacidade, e exige prazo de 1 ou 3 anos. Não cabe a um evento de 3 dias.",
      spot: "Spot não garante capacidade e pode ser interrompido. Não serve a um evento que exige instâncias garantidas.",
      "dedicated-hosts": "Dedicated Hosts dedicam um servidor físico, cobrado por host. A necessidade aqui é de capacidade, não de servidor dedicado.",
      "dedicated-instances": "Dedicated Instances isolam o hardware. Isolamento não é garantia de capacidade.",
      "capacity-reservations": "Capacity Reservation reserva capacidade numa Zona de Disponibilidade. A reserva de uso imediato não tem prazo mínimo e pode ser cancelada; a reserva com data futura exige um período de compromisso. É cobrada enquanto existir, usada ou não, no preço On-Demand.",
    },
  },
  {
    id: "licenca-por-soquete", title: "Licença atrelada a soquetes e núcleos", requirements: ["E1", "E2"],
    description: "Um software já licenciado pela empresa cobra por soquete e núcleo físico. A empresa precisa ver e controlar o servidor físico.",
    accepted: ["dedicated-hosts"],
    why: {
      "on-demand": "No On-Demand a instância roda em hardware compartilhado e não mostra soquetes e núcleos físicos. A licença atrelada ao hardware não é atendida.",
      "savings-plans": "Savings Plans são um compromisso de gasto e não mudam onde a instância roda.",
      "reserved-instances": "Reserved Instances são um compromisso de uso e não dão visibilidade do servidor físico.",
      spot: "Spot não oferece servidor dedicado, e a instância pode ser interrompida.",
      "dedicated-hosts": "Dedicated Hosts são servidores físicos dedicados, com visibilidade de soquetes e núcleos para usar licenças atreladas ao hardware, conforme os termos da licença.",
      "dedicated-instances": "Dedicated Instances rodam em hardware dedicado ao cliente, mas sem a visibilidade de soquetes e núcleos que a licença exige.",
      "capacity-reservations": "Capacity Reservation reserva capacidade, não dá visibilidade nem servidor físico dedicado.",
    },
  },
  {
    id: "isolamento", title: "Isolamento de hardware por conformidade", requirements: ["F1", "F2"],
    description: "Uma regra interna exige que as instâncias não dividam hardware com outras contas. Não há licença por soquete nem necessidade de controlar o servidor.",
    accepted: ["dedicated-instances"],
    why: {
      "on-demand": "No On-Demand o hardware pode ser compartilhado com instâncias de outras contas. A regra interna não é atendida.",
      "savings-plans": "Savings Plans são compromisso de gasto e não mudam o isolamento do hardware.",
      "reserved-instances": "Reserved Instances com tenancy padrão não isolam o hardware.",
      spot: "Spot usa capacidade ociosa padrão e não garante isolamento de hardware.",
      "dedicated-hosts": "Dedicated Hosts isolam, mas entregam o servidor inteiro com visibilidade e controle que a empresa não precisa. É mais gestão do que o requisito pede.",
      "dedicated-instances": "Dedicated Instances rodam em hardware dedicado a um único cliente, sem a gestão do servidor físico. Atendem ao isolamento sem a gestão de um host.",
      "capacity-reservations": "Capacity Reservation reserva capacidade, não isola hardware.",
    },
  },
];

// Componentes de cobrança: o que o preço de computação inclui e o que a fatura traz à parte.
const billingSpecs = [
  {
    id: "horas-instancia", title: "Horas de execução da instância", requirement: "G1",
    description: "O tempo em que a instância fica em execução, no modelo de compra escolhido.",
    accepted: "incluido",
    incluido: "As horas de execução são o preço de computação do modelo de compra escolhido.",
    separado: "As horas de execução são o próprio preço de computação, não um item à parte.",
  },
  {
    id: "volume-ebs", title: "Volume do Amazon EBS anexado", requirement: "G2",
    description: "O disco de bloco que guarda o sistema e os dados da instância.",
    accepted: "separado",
    incluido: "O preço de computação não inclui o armazenamento. O volume do EBS é cobrado por GB provisionado, à parte, mesmo com a instância parada.",
    separado: "O volume do EBS é cobrado à parte, por capacidade provisionada, e não muda com o modelo de compra da instância.",
  },
  {
    id: "saida-internet", title: "Dados enviados da AWS para a internet", requirement: "G2",
    description: "O tráfego de resposta para os usuários, medido em GB.",
    accepted: "separado",
    incluido: "A transferência de saída para a internet não está no preço de computação e tem regras próprias de cobrança, com uma franquia mensal gratuita.",
    separado: "A transferência de dados para a internet é cobrada por GB, à parte, e vale para qualquer modelo de compra.",
  },
  {
    id: "entre-azs", title: "Dados entre Zonas de Disponibilidade da mesma Região", requirement: "G2",
    description: "Instâncias em duas Zonas de Disponibilidade trocam dados pela rede privada.",
    accepted: "separado",
    incluido: "O tráfego entre Zonas de Disponibilidade é cobrado por GB em cada sentido, mesmo na rede privada. Dentro da mesma zona, com IP privado, não há cobrança.",
    separado: "Transferência entre Zonas de Disponibilidade é cobrada por GB em cada sentido. Nem todo tráfego interno é gratuito, e o tráfego dentro da mesma zona, com IP privado, não é cobrado.",
  },
];

const checkedFails = (ids, option) => ids.filter((id) => !requirements[id].checks.every(([fact, , expected]) => option.facts[fact] === expected));

const purchaseSlots = slotSpecs.map(({ id, title, description, requirements: ids, accepted, why }) => ({
  id, title, description, requirements: ids,
  wrongRole: "Esta posição pede um modelo de compra. Escolha entre os modelos de compra, não os itens de fatura.",
  assessments: Object.fromEntries(purchase.map((option) => [option.id, {
    fails: checkedFails(ids, option),
    explanation: `${accepted.includes(option.id) ? "Atende" : "Não atende"}: ${why[option.id]}`,
  }])),
}));
const billingSlots = billingSpecs.map(({ id, title, description, requirement, accepted, incluido, separado }) => ({
  id, title, description, requirements: [requirement],
  wrongRole: "Esta posição pede um item de fatura: incluído no preço da instância ou cobrado à parte. Os modelos de compra não se aplicam.",
  assessments: Object.fromEntries(billing.map((option) => [option.id, {
    fails: option.id === accepted ? [] : [requirement],
    explanation: `${option.id === accepted ? "Atende" : "Não atende"}: ${option.id === "incluido" ? incluido : separado}`,
  }])),
}));

export const pricingModels = {
  ...(challengeSummary("clf-modelos-de-preco") ?? pricingModelsSummary),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Comparar modelos de preço da AWS e identificar o que a fatura cobra à parte",
  scenario: "Uma empresa fictícia de comércio eletrônico mantém uma aplicação de demanda estável, lança um produto sem previsão de uso e roda tarefas em lote que toleram interrupção. Também prepara um evento que exige capacidade garantida e usa um software licenciado por soquete. Escolha o modelo de compra do Amazon EC2 de cada carga e indique, na fatura fictícia, o que fica fora do preço de computação.",
  assumptions: [
    ["Escopo", "Só modelos de compra de computação do Amazon EC2 (On-Demand, Savings Plans, Reserved Instances, Spot, Dedicated Hosts, Dedicated Instances e Capacity Reservations). Não é recomendação de contratação."],
    ["Valores didáticos", "Os valores abaixo são fictícios, em unidades didáticas (UD), e não são preços da AWS. Preços reais variam por Região, instância e sistema operacional. Consulte a página oficial de preços."],
    ["Fatura fictícia", "Premissas iguais para os três cenários: 730 horas no mês, 1 instância, um volume do EBS de 50 UD e transferência de saída de 40 UD. Computação por hora: On-Demand 1,00 UD, compromisso de 1 ano 0,65 UD e Spot 0,35 UD, com interrupção possível."],
    ["Compromisso e capacidade", "Economia potencial, compromisso e garantia de capacidade são coisas diferentes. Savings Plans e Reserved Instances regionais dão desconto, não reservam capacidade. Capacity Reservations reservam capacidade sem desconto próprio."],
  ],
  layout: { kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher opção", reuseNote: "Uma opção pode ser usada em mais de uma posição.", title: "Associe cada carga ao modelo de compra e cada item ao tipo de cobrança", paletteTitle: "Modelos de compra e tipos de cobrança" },
  options,
  slots: [...purchaseSlots, ...billingSlots],
  requirements,
  hints: [
    "Pergunte, para cada carga: a AWS pode interromper? Há prazo de compromisso? Precisa de capacidade garantida ou de servidor físico?",
    "Desconto, garantia de capacidade e isolamento de hardware são três coisas diferentes. Um modelo pode dar uma e não as outras.",
    "Na fatura, separe o preço de computação do armazenamento e da transferência de dados.",
  ],
  explanations: [
    ["Desconto, compromisso e capacidade", "Savings Plans e Reserved Instances trocam compromisso por desconto. Savings Plans não reservam capacidade. A RI zonal reserva, a regional não. Capacity Reservations de uso imediato reservam capacidade sem prazo mínimo e são cobradas, usadas ou não. A reserva com data futura exige um período de compromisso."],
    ["Spot e interrupção", "Spot usa capacidade ociosa e a AWS pode interromper a instância. O aviso de dois minutos é emitido em regime de melhor esforço e pode não chegar, então a carga precisa tolerar a interrupção mesmo sem aviso. Os outros modelos não são retomados para reaproveitar capacidade, mas nenhum garante continuidade: uma instância pode ser aposentada por falha irreparável do hardware."],
    ["Hardware dedicado", "Dedicated Instances isolam o hardware do cliente. Dedicated Hosts dão o servidor físico inteiro, com visibilidade de soquetes e núcleos para licenças atreladas ao hardware."],
    ["Resultado da fatura fictícia", "On-Demand: 730 + 90 = 820 UD. Compromisso: 474,5 + 90 = 564,5 UD. Spot: 255,5 + 90 = 345,5 UD. O EBS e a transferência (90 UD) são iguais nos três e não mudam com o modelo de compra."],
    ["Fora do preço de computação", "Armazenamento (como o EBS) e transferência de dados são cobrados à parte. Saída para a internet e tráfego entre Zonas de Disponibilidade geram cobrança. Nem toda transferência interna é gratuita."],
  ],
  references: [
    ["Preços do Amazon EC2 sob demanda", "https://aws.amazon.com/ec2/pricing/on-demand/"],
    ["Savings Plans: perguntas frequentes", "https://aws.amazon.com/savingsplans/faq/"],
    ["Preços de Reserved Instances", "https://aws.amazon.com/ec2/pricing/reserved-instances/"],
    ["Amazon EC2 Spot Instances", "https://aws.amazon.com/ec2/spot/"],
    ["Preços de Dedicated Instances", "https://aws.amazon.com/ec2/pricing/dedicated-instances/"],
    ["Amazon EC2 Dedicated Hosts", "https://aws.amazon.com/ec2/dedicated-hosts/"],
    ["Capacity Reservations do Amazon EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html"],
    ["Conceitos de Capacity Reservations", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/cr-concepts.html"],
    ["Preços do Amazon EBS", "https://aws.amazon.com/ebs/pricing/"],
  ],
};
