import { challengeSummary } from "./catalog.js";

const classes = [
  { id: "standard", name: "S3 Standard", zones: 3, availability: 99.99, standardHours: 0, minimumDays: 0, listPrice: 0.023 },
  { id: "intelligent-tiering", name: "S3 Intelligent-Tiering", zones: 3, availability: 99.9, standardHours: 0, minimumDays: 0,
    monitors: true, listPrice: 0.023, infrequentPrice: 0.0125, archiveInstantPrice: 0.004 },
  { id: "standard-ia", name: "S3 Standard-IA", zones: 3, availability: 99.9, standardHours: 0, minimumDays: 30,
    retrievalFee: true, listPrice: 0.0125 },
  { id: "one-zone-ia", name: "S3 One Zone-IA", zones: 1, availability: 99.5, standardHours: 0, minimumDays: 30,
    retrievalFee: true, listPrice: 0.010 },
  { id: "glacier-instant-retrieval", name: "S3 Glacier Instant Retrieval", zones: 3, availability: 99.9, standardHours: 0, minimumDays: 90,
    retrievalFee: true, listPrice: 0.004 },
  { id: "glacier-flexible-retrieval", name: "S3 Glacier Flexible Retrieval", zones: 3, availability: 99.99, standardHours: 5, minimumDays: 90,
    standard: "3 a 5 horas, tipicamente", expedited: "1 a 5 minutos para objetos abaixo de 250 MB, tipicamente",
    bulk: "5 a 12 horas, tipicamente", retrievalFee: true, freeBulk: true, listPrice: 0.0036 },
  { id: "glacier-deep-archive", name: "S3 Glacier Deep Archive", zones: 3, availability: 99.99, standardHours: 12, minimumDays: 180,
    standard: "até 12 horas, tipicamente", bulk: "até 48 horas, tipicamente",
    retrievalFee: true, listPrice: 0.00099 },
];

const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 5 });
const usd = (value) => `US$ ${decimal.format(value)}`;
const standardPrice = classes[0].listPrice;
const lowestPrice = Math.min(...classes.map(({ listPrice }) => listPrice));
const minimum = (days) => days ? `${days} dias` : "Nenhuma";
const availability = (value) => `${decimal.format(value)}%`;
const readTime = ({ standard }) => standard ? `A leitura exige restauração. Na modalidade padrão, o tempo é de ${standard}.` :
  "Leitura em milissegundos, disponível diretamente.";
const earlyFee = ({ minimumDays }) => `A cobrança mínima é de ${minimumDays} dias. A exclusão antes disso cobra os dias restantes.`;
const daysCovered = ({ minimumDays }) => minimumDays ?
  `O período de guarda cobre a cobrança mínima de ${minimumDays} dias.` : "A classe não tem duração mínima de cobrança.";
const storagePrice = ({ listPrice, archiveInstantPrice }) => archiveInstantPrice ?
  `${usd(archiveInstantPrice)} por GB-mês na camada automática Archive Instant Access. Em Frequent Access, o preço é ${usd(listPrice)}.` :
  `${usd(listPrice)} por GB-mês.`;

const requirements = {
  immediate: {
    label: "Tempo de leitura",
    text: "Leitura em milissegundos, sem restauração prévia.",
    checks: [["standardHours", "eq", 0]],
    explain: readTime,
  },
  restoration: {
    label: "Tempo de leitura",
    text: "A auditoria usa até 12 horas como limite no exercício. Compare o tempo típico documentado da restauração padrão (Standard) para pedidos pequenos.",
    checks: [["standardHours", "lte", 12]],
    explain: readTime,
  },
  zoneLoss: {
    label: "Perda de uma zona",
    text: "Os dados precisam resistir à perda física de uma zona de disponibilidade (AZ).",
    checks: [["zones", "gte", 3]],
    explain: ({ zones }) => zones === 1 ?
      "Os dados ficam em uma única zona. A perda física dessa zona pode causar perda dos dados, mesmo com a mesma durabilidade projetada." :
      "Os dados ficam em pelo menos três zonas, com resiliência à perda física de uma zona.",
  },
  availability: {
    label: "Disponibilidade",
    text: "Disponibilidade projetada de 99,99% para leitura das fotos.",
    checks: [["availability", "gte", 99.99], ["standardHours", "eq", 0]],
    explain: (facts) => `Disponibilidade projetada de ${availability(facts.availability)}${facts.standard ? " após restaurar o objeto" : ""}.`,
  },
  earlyDeletion: {
    label: "Duração mínima cobrada",
    text: "Apagar após duas semanas sem cobrança pelos dias restantes.",
    checks: [["minimumDays", "lte", 14]],
    explain: (facts, ok) => ok ? "A exclusão após duas semanas não gera cobrança pela duração mínima." : earlyFee(facts),
  },
  threeYears: {
    label: "Duração mínima cobrada",
    text: "Os relatórios serão mantidos por três anos. Esse período deve cobrir a duração mínima cobrada.",
    checks: [["minimumDays", "lte", 1095]],
    explain: (facts, ok) => ok ? daysCovered(facts) : earlyFee(facts),
  },
  tenYears: {
    label: "Retenção obrigatória",
    text: "A empresa manterá os documentos por dez anos. Compare se a guarda cobre a duração mínima cobrada.",
    checks: [["minimumDays", "lte", 3650]],
    explain: (facts, ok) => ok ? `${daysCovered(facts)} A empresa precisa aplicar a política de retenção.` : earlyFee(facts),
  },
  retrievalFee: {
    label: "Cobrança por leitura",
    text: "Sem cobrança por GB lido ou recuperado. Para classes que exigem restauração, considere a modalidade padrão.",
    checks: [["retrievalFee", "eq", false]],
    explain: ({ retrievalFee, freeBulk }) => !retrievalFee ? "Sem taxa por GB recuperado." : freeBulk ?
      "A restauração padrão cobra por GB recuperado. A modalidade em lote é gratuita e tem outro prazo." : "Há cobrança por GB recuperado.",
  },
  automaticTiering: {
    label: "Ajuste automático",
    text: "O preço de armazenamento baixa para objetos pouco usados sem criar regras de ciclo de vida.",
    checks: [["monitors", "eq", true]],
    explain: ({ monitors }) => monitors ? "Os objetos mudam automaticamente de camada conforme a frequência de acesso." :
      "A classe tem um preço de armazenamento fixo. Para mudar de classe, seria necessário prever o uso ou criar regras de ciclo de vida.",
  },
  monitoring: {
    label: "Monitoramento",
    text: "Sem taxa de monitoramento por objeto.",
    checks: [["monitors", "eq", false]],
    explain: ({ monitors }) => monitors ? "Há taxa mensal de monitoramento e automação por objeto." : "Sem taxa de monitoramento por objeto.",
  },
  belowStandard: {
    label: "Preço de armazenamento",
    text: "Preço de lista por GB-mês abaixo do S3 Standard, considerando as camadas automáticas quando existirem. Aceita cobrança por GB lido.",
    checks: [["comparisonPrice", "lt", standardPrice]],
    explain: (facts) => `${storagePrice(facts)} A referência do S3 Standard é ${usd(standardPrice)} por GB-mês.`,
  },
  lowestPrice: {
    label: "Preço de armazenamento",
    text: "Menor preço de lista por GB-mês entre as sete classes, nas condições do exercício.",
    checks: [["comparisonPrice", "eq", lowestPrice]],
    explain: (facts) => `${storagePrice(facts)} O menor preço nessa comparação é ${usd(lowestPrice)} por GB-mês.`,
  },
};

const slots = [
  { id: "fotos", title: "Fotos dos produtos", description: "A vitrine da loja é acessada várias vezes ao dia. Algumas fotos saem do site duas semanas após o envio.",
    requirements: ["immediate", "zoneLoss", "availability", "earlyDeletion", "retrievalFee"] },
  { id: "projeto", title: "Arquivos de um projeto novo", description: "A frequência de acesso ainda é desconhecida e pode mudar. Parte dos arquivos é apagada após duas semanas. Uma taxa de monitoramento é aceitável e 99,9% de disponibilidade projetada basta.",
    requirements: ["immediate", "zoneLoss", "earlyDeletion", "retrievalFee", "automaticTiering"] },
  { id: "relatorios", title: "Relatórios trimestrais", description: "A equipe abre cada relatório cerca de uma vez por trimestre e precisa vê-lo na hora.",
    requirements: ["immediate", "zoneLoss", "threeYears", "monitoring", "belowStandard"] },
  { id: "fiscais", title: "Documentos fiscais", description: "A auditoria pede restaurações pequenas em ocasiões raras, menos de uma vez por ano.",
    requirements: ["restoration", "zoneLoss", "tenYears", "monitoring", "lowestPrice"] },
];

const options = classes.map(({ id, name, ...facts }) => ({
  id, name, icon: ["resources", `s3-${id}`],
  facts: {
    monitors: false, retrievalFee: false, ...facts,
    comparisonPrice: facts.archiveInstantPrice ?? facts.listPrice,
  },
}));

const availabilityCell = ({ availability: design, standard }) => `${availability(design)}${standard ? " após restaurar" : ""}`;
function readingCell(facts) {
  if (!facts.standard) return "Milissegundos";
  return [
    `Restaurar antes. Padrão em ${facts.standard}. Em lote em ${facts.bulk}.`,
    facts.expedited && `Expressa em ${facts.expedited}.`,
  ].filter(Boolean).join(" ");
}

export const storageCosts = {
  ...challengeSummary("clf-armazenamento-custos"),
  factsCheckedAt: "2026-12-05",
  taskDescription: "Identificar serviços AWS de armazenamento",
  scenario: "Uma loja virtual fictícia vai guardar quatro conjuntos de arquivos no Amazon S3. Escolha a classe que atende aos requisitos de cada conjunto.",
  assumptions: [
    ["Região e faixa", "Leste dos EUA (Norte da Virgínia, us-east-1). Preços de lista em US$/GB-mês conferidos em 05/12/2026. Primeiros 50 TB/mês no S3 Standard e na camada Frequent Access do Intelligent-Tiering. Para as demais classes e camadas comparadas, vale a tarifa única da região."],
    ["Tamanho e camadas", "Objetos de 1 MB ou mais. O mínimo cobrado de 128 KB nas classes Standard-IA, One Zone-IA e Glacier Instant Retrieval já está coberto. O Intelligent-Tiering monitora esses objetos e usa as três camadas automáticas, com leitura em milissegundos. Os 40 KB adicionais de metadados por objeto nas duas classes de arquivo com restauração têm impacto pequeno nesta comparação."],
    ["Durabilidade, disponibilidade e perda de zona", "As sete classes têm durabilidade projetada de 99,999999999%. A disponibilidade projetada vai de 99,5% a 99,99%. Nas classes que exigem restauração, o acesso vem depois dela. A One Zone-IA armazena em uma única zona, cuja perda física pode destruir os dados."],
    ["Cobrança mínima e retenção", "Excluir antes da duração mínima gera cobrança pelos dias restantes. A regra de cobrança permite excluir. A retenção é uma obrigação da empresa. Para impedir exclusões, a empresa pode usar S3 Object Lock, fora do escopo do desafio."],
    ["Preço de lista e custo total", "O desafio compara o preço de armazenamento por GB-mês. Requisições, recuperações, transferência, monitoramento e exclusão antecipada também podem compor a fatura."],
  ],
  assumptionNote: "Para a auditoria, o exercício considera apenas o tempo típico documentado pela AWS para restaurações padrão (Standard) de pedidos pequenos. O limite comparativo é de até 12 horas. O prazo real pode variar.",
  calculator: { label: "Estimar custo total na AWS Pricing Calculator", url: "https://calculator.aws/" },
  layout: { kind: "cards", pieceUse: "reusable", title: "Atribua uma classe a cada conjunto", paletteTitle: "Classes do Amazon S3",
    reuseNote: "Uma classe pode ser usada em mais de um conjunto.",
    paletteOrder: ["standard-ia", "glacier-flexible-retrieval", "standard", "glacier-instant-retrieval", "one-zone-ia", "intelligent-tiering", "glacier-deep-archive"] },
  slots, options, requirements,
  factTable: {
    title: "Consultar características das classes",
    caption: "Classes S3 avaliadas e preços de us-east-1 (05/12/2026)",
    columns: [
      "Classe", "Zonas", "Disponibilidade projetada", "Tempo de leitura", "Duração mínima cobrada", "Taxa por GB lido",
      "Monitoramento", "US$/GB-mês",
    ],
    rows: options.map(({ name, facts }) => [
      name, facts.zones === 1 ? "1" : "3 ou mais", availabilityCell(facts), readingCell(facts), minimum(facts.minimumDays),
      facts.freeBulk ? "Sim (lote gratuito)" : facts.retrievalFee ? "Sim" : "Não", facts.monitors ? "Sim, por objeto" : "Não",
      facts.monitors ? `${decimal.format(facts.listPrice)} Frequent Access · ${decimal.format(facts.infrequentPrice)} Infrequent Access · ${decimal.format(facts.archiveInstantPrice)} Archive Instant Access` :
        decimal.format(facts.listPrice),
    ]),
    note: "Standard é a modalidade padrão de restauração. As classes que oferecem restauração em lote têm prazos e cobranças distintos.",
  },
  hints: [
    "Comece pelo tempo de leitura. Algumas classes exigem restaurar o objeto antes de abrir o arquivo.",
    "Compare os critérios de cobrança de cada conjunto: duração mínima, taxa por GB recuperado, monitoramento e preço por GB-mês.",
  ],
  explanations: [
    ["Por que duas classes atendem aos relatórios?", "Standard-IA e Glacier Instant Retrieval oferecem leitura imediata. Os três anos de guarda cobrem a duração mínima de ambas. A AWS indica economia de até 68% no armazenamento da Glacier Instant Retrieval em relação à Standard-IA com acesso trimestral. A taxa por GB recuperado difere entre elas e entra no cálculo da fatura."],
    ["O que muda para os documentos fiscais?", "A restauração padrão da Glacier Flexible Retrieval também atende ao tempo típico do exercício (3 a 5 horas). A Deep Archive atende ao requisito adicional de preço de armazenamento. Para ela, a modalidade em lote costuma levar até 48 horas. A cobrança mínima de 180 dias deixa a cargo da empresa aplicar a guarda de dez anos."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Comparação das classes do Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html"],
    ["Tempos típicos de restauração", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html"],
    ["Preços do Amazon S3", "https://aws.amazon.com/s3/pricing/"],
    ["Tarifas de arquivamento em us-east-1", "https://docs.aws.amazon.com/whitepapers/latest/amazon-emr-migration-guide/data-migration.html"],
    ["Classes de armazenamento e padrões de acesso", "https://aws.amazon.com/s3/storage-classes/"],
    ["Retenção com S3 Object Lock", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html"],
  ],
};
