import { challengeSummary } from "../catalog.js";

// Desafio CH-D3-02 (#148), tarefa 3.2. O resumo (`clf-infraestrutura-global`) é registrado em catalog.js pelo integrador.
// Mecânica: "diagram" (fluxo linear) com a resposta por lista de todo desafio. Sem ícone novo e sem `layout.kind` novo.

const requirements = {
  R1: { label: "R1", text: "As páginas e fotos do catálogo chegam com baixa latência a clientes no Brasil e em Portugal, a partir de cópias em locais próximos a eles." },
  R2: { label: "R2", text: "Se uma Zona de Disponibilidade (AZ) ficar indisponível, a loja continua recebendo pedidos sem ação manual." },
  R3: { label: "R3", text: "Cadastros e pedidos de clientes brasileiros ficam armazenados na Região de São Paulo." },
  R4: { label: "R4", text: "As cópias de segurança desses dados também ficam em território brasileiro." },
};

const card = (id, name, icon) => ({ id, name, icon });
const options = [
  card("cloudfront", "Amazon CloudFront (borda)", ["services", "cloudfront"]),
  card("s3-sp", "Bucket S3 em São Paulo, sem borda (Região)", ["services", "s3"]),
  card("route-53", "Amazon Route 53 (DNS)", ["services", "route-53"]),
  card("global-accelerator", "AWS Global Accelerator (rede global)", ["services", "global-accelerator"]),
  card("catalogo-europa", "Cópia do catálogo público em uma Região na Europa (Multi-Region)", ["groups", "region"]),
  card("uma-az", "Aplicação em uma AZ de São Paulo (AZ)", ["resources", "data-center"]),
  card("multi-az", "Aplicação em duas AZs de São Paulo (Multi-AZ)", ["services", "ec2"]),
  card("multi-region-dados", "Aplicação e dados replicados em São Paulo e na Europa (Multi-Region)", ["groups", "region"]),
  card("so-cloudfront", "Só o CloudFront na frente da aplicação (borda)", ["services", "cloudfront"]),
  card("banco-multi-az", "Banco gerenciado Multi-AZ em São Paulo, backups em São Paulo", ["services", "rds"]),
  card("banco-uma-az-backup", "Banco em uma AZ de São Paulo, com backups em São Paulo", ["services", "rds"]),
  card("banco-backup-europa", "Banco Multi-AZ em São Paulo, backups copiados para uma Região na Europa", ["services", "backup"]),
  card("replica-europa", "Banco Multi-AZ em São Paulo, com réplica de leitura na Europa", ["services", "rds"]),
  card("regiao-sp", "Região de São Paulo", ["groups", "region"]),
  card("regiao-virginia", "Região da Virgínia, nos Estados Unidos", ["groups", "region"]),
  card("pontos-presenca", "Pontos de presença (edge)", ["services", "cloudfront"]),
];

const slots = [
  {
    id: "entrega", title: "Entrega do catálogo", description: "Leva páginas e fotos públicas aos clientes.", requirements: ["R1"],
    wrongRole: "Esta carta não responde à entrega do catálogo. Procure uma carta de entrega de conteúdo.",
    assessments: {
      cloudfront: { fails: [], explanation: "O CloudFront entrega o conteúdo do ponto de presença que atende o cliente com menor latência. Se a cópia não está lá, busca na origem e a guarda. Atende clientes no Brasil e em Portugal." },
      "s3-sp": { fails: ["R1"], explanation: "O bucket guarda o conteúdo na Região de São Paulo. Sem cópias na borda, cada cliente em Portugal acessa a Região diretamente e percorre toda a distância." },
      "route-53": { fails: ["R1"], explanation: "O Route 53 resolve nomes e direciona consultas. Ele não guarda nem entrega páginas e fotos." },
      "global-accelerator": { fails: ["R1"], explanation: "O Global Accelerator usa a rede global da AWS e IPs fixos para levar o tráfego ao destino regional. Ele melhora o caminho, mas não mantém cópias do conteúdo perto dos clientes, que é o que R1 pede." },
      "catalogo-europa": { fails: [], explanation: "Alternativa válida. O catálogo é público e não tem dado pessoal, então a cópia fora do Brasil não conflita com a política. Atende R1 para Portugal, com mais custo e gestão que a borda. Os dados dos clientes não se movem." },
    },
  },
  {
    id: "aplicacao", title: "Alcance da aplicação de pedidos", description: "Onde a aplicação que recebe os pedidos roda.", requirements: ["R2", "R3"],
    wrongRole: "Esta carta não responde ao alcance da aplicação. Procure uma carta que diga onde a aplicação roda.",
    assessments: {
      "uma-az": { fails: ["R2"], explanation: "Tudo na mesma AZ compartilha os riscos dela. Se essa AZ ficar indisponível, os pedidos param." },
      "multi-az": { fails: [], explanation: "A aplicação roda em AZs distintas da mesma Região. Se uma falhar, a outra segue atendendo, sem ação manual e sem sair do Brasil." },
      "multi-region-dados": { fails: ["R3"], explanation: "Resiste à falha de uma zona e até de uma Região, mas leva cadastros e pedidos para fora do Brasil, contra a política da loja." },
      "so-cloudfront": { fails: ["R2"], explanation: "A borda aproveita cópias em cache, mas não processa pedidos. A requisição de um pedido precisa chegar à aplicação na Região. Edge não substitui a redundância dela." },
    },
  },
  {
    id: "banco", title: "Banco de dados e backups", description: "Guarda cadastros e pedidos e suas cópias de segurança.", requirements: ["R2", "R3", "R4"],
    wrongRole: "Esta carta não responde ao banco de dados. Procure uma carta que descreva o banco e seus backups.",
    assessments: {
      "banco-multi-az": { fails: [], explanation: "O RDS mantém uma réplica síncrona em outra AZ e troca para ela se a AZ falhar. Dados e backups ficam em São Paulo." },
      "banco-uma-az-backup": { fails: ["R2"], explanation: "O backup protege os dados, mas restaurá-lo leva tempo e exige ação. Backup, sozinho, não mantém a loja no ar quando a AZ falha." },
      "banco-backup-europa": { fails: ["R4"], explanation: "Cumpre R2 e R3, mas a cópia de segurança de dados pessoais sai do Brasil, contra R4." },
      "replica-europa": { fails: ["R3"], explanation: "O banco principal continua Multi-AZ em São Paulo. A réplica de leitura copia cadastros e pedidos para a Europa, contra R3. Replicação não é backup: os backups do banco continuam em São Paulo. Replicar entre Regiões só vale quando a política permite." },
    },
  },
  {
    id: "regiao", title: "Região de armazenamento", description: "Onde os dados dos clientes ficam guardados.", requirements: ["R3", "R4"],
    wrongRole: "Esta carta não responde à localização dos dados. Procure uma carta de Região ou de borda.",
    assessments: {
      "regiao-sp": { fails: [], explanation: "A localização dos dados é uma escolha de Região. Dados e backups ficam na Região de São Paulo." },
      "regiao-virginia": { fails: ["R3", "R4"], explanation: "A Virgínia fica fora do Brasil. Escolher uma Região por preço ou por serviços não vale quando a política exige território brasileiro." },
      "pontos-presenca": { fails: ["R3"], explanation: "Pontos de presença entregam conteúdo perto do cliente. Os dados da aplicação ficam na origem, em uma Região. Edge não substitui a Região de armazenamento." },
    },
  },
];

export const globalInfrastructure = {
  ...challengeSummary("clf-infraestrutura-global"),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Definir a infraestrutura global da AWS",
  scenario: "A Loja Horizonte, fictícia, vende pela internet para clientes no Brasil e em Portugal. O catálogo tem páginas e fotos iguais para todos. Cadastros e pedidos de clientes brasileiros são dados pessoais, e a política da loja manda guardá-los, com suas cópias de segurança, em território brasileiro. A equipe quer que a queda de uma AZ não pare as vendas nem exija ação manual. Escolha a carta de cada posição.",
  assumptions: [
    ["Região de origem", "A loja já usa a Região de São Paulo, e ela atende à política de localização dos dados."],
    ["Zonas", "A Região de São Paulo tem mais de uma AZ utilizável. Considere que a AZ que falha é a que abriga os recursos de uma só zona."],
    ["Falha de Região", "A falha de uma Região inteira é risco aceito neste exercício. Não há metas de recuperação de desastres."],
    ["Conteúdo público", "Páginas e fotos do catálogo são públicas e não contêm dado pessoal."],
    ["Escopo", "A política da loja é regra interna do exercício e não é orientação jurídica. Use uma carta por posição. Cada carta já está configurada corretamente. Custo e dimensionamento não fazem parte do exercício."],
  ],
  scenarioRequirements: ["R1", "R2", "R3", "R4"],
  layout: {
    kind: "diagram", pieceUse: "single", choiceLabel: "Escolher localização", title: "Monte o mapa de localização da loja", diagramLabel: "Caminho do cliente até os dados", paletteTitle: "Cartas de localização",
    paletteOrder: [
      "regiao-virginia", "multi-region-dados", "cloudfront", "banco-uma-az-backup", "uma-az", "route-53", "pontos-presenca", "banco-multi-az",
      "catalogo-europa", "so-cloudfront", "global-accelerator", "replica-europa", "multi-az", "s3-sp", "banco-backup-europa", "regiao-sp",
    ],
    steps: [
      { title: "Clientes", description: "Brasil e Portugal" },
      { slot: "entrega" },
      { slot: "aplicacao" },
      { slot: "banco" },
      { slot: "regiao" },
    ],
  },
  options, slots, requirements,
  hints: [
    "Procure o alcance de cada carta: borda, uma AZ, várias AZs, uma Região ou várias Regiões. Confira qual alcance cada requisito pede.",
    "Mais Regiões nem sempre é melhor. Veja onde ficam os dados e as cópias de segurança.",
  ],
  explanations: [
    ["Região, AZ e borda", "Uma Região é uma área geográfica com várias AZs isoladas entre si. Cada AZ reúne um ou mais data centers. A borda são os pontos de presença que ficam perto dos clientes. Eles entregam conteúdo, mas não são onde os dados da aplicação ficam guardados."],
    ["Multi-AZ e Multi-Region", "Multi-AZ distribui componentes entre AZs de uma Região e trata a falha de uma zona. Multi-Region usa várias Regiões, por exemplo para recuperação de desastres, baixa latência ou soberania de dados. Uma não substitui a outra, e mais Regiões podem conflitar com a localização exigida dos dados."],
    ["Alta disponibilidade e recuperação de desastres", "Alta disponibilidade mantém o atendimento durante falhas de componentes, sem ação manual. Recuperação de desastres prepara a retomada da carga depois de uma interrupção grave, com metas de tempo e de perda de dados. Um backup, sozinho, protege os dados, mas não mantém a loja no ar."],
    ["O que o CloudFront faz", "O CloudFront entrega conteúdo a partir de cópias nos pontos de presença e busca na origem quando não as tem. Ele acelera a entrega. A origem, na Região, continua responsável por processar e guardar."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3 (tarefa 3.2)", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Regiões da AWS", "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html"],
    ["Zonas de Disponibilidade", "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html"],
    ["Pontos de presença", "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/points-of-presence.html"],
    ["O que é o Amazon CloudFront", "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html"],
    ["O que é o AWS Global Accelerator", "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html"],
    ["Implantações Multi-AZ do Amazon RDS", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html"],
    ["Planejamento de recuperação de desastres (REL 13)", "https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13.html"],
  ],
};

// Simulação lógica da falha de uma AZ. Função pura, sem rede, relógio ou aleatoriedade. Não altera o resultado da validação.
// A página ainda não a usa: ligar o botão "Simular falha da AZ" exige mudança em pages/aws-challenges.js (reserva da #138).
const effects = {
  entrega: {
    cloudfront: ["continua", "As páginas em cache seguem. O que não está em cache depende da origem, na Região."],
    "catalogo-europa": ["continua", "A cópia do catálogo não depende da AZ que falhou."],
    "s3-sp": ["continua", "A falha da AZ não muda esta escolha. O problema dela é a distância (R1)."],
    "route-53": ["continua", "A falha da AZ não muda esta escolha. O problema dela é que não entrega conteúdo (R1)."],
    "global-accelerator": ["continua", "A falha da AZ não muda esta escolha. O problema dela é que não mantém cópias do conteúdo (R1)."],
  },
  aplicacao: {
    "uma-az": ["interrompido", "A aplicação estava na AZ que falhou. Os pedidos param."],
    "multi-az": ["continua-reduzido", "A aplicação segue na outra AZ, com menos capacidade. A AZ restante precisa suportar a carga."],
    "multi-region-dados": ["continua-reduzido", "A aplicação segue nos outros ambientes. Isso não corrige a localização dos dados (R3)."],
    "so-cloudfront": ["interrompido", "As páginas em cache continuam, mas os pedidos param: a borda não processa pedidos."],
  },
  banco: {
    "banco-multi-az": ["continua", "O banco troca para a réplica em outra AZ, sem ação manual. A troca pode causar uma variação de latência."],
    "banco-uma-az-backup": ["interrompido", "O banco estava na AZ que falhou. Restaurar o backup exige ação manual e tempo."],
    "banco-backup-europa": ["continua", "O banco troca para a réplica em outra AZ. A cópia na Europa não influencia a falha, e conflita com R4."],
    "replica-europa": ["continua", "O banco principal troca para a outra AZ. A réplica na Europa não influencia a falha, e conflita com R3 e R4."],
  },
  regiao: {
    "regiao-sp": ["continua", "A localização dos dados não depende da AZ."],
    "regiao-virginia": ["continua", "A localização dos dados não depende da AZ. O problema dela é estar fora do Brasil (R3 e R4)."],
    "pontos-presenca": ["continua", "A localização dos dados não depende da AZ. O problema dela é não ser uma Região de armazenamento (R3)."],
  },
};

/**
 * Efeito lógico da falha de uma AZ sobre a escolha atual. `placements` é o Map posição → carta usado pela página.
 * Devolve null se faltar uma posição ou se uma carta não pertencer à posição. Senão, `rows` por posição e `r2`
 * (a loja continua recebendo pedidos: nem a aplicação nem o banco ficam interrompidos).
 */
export function simulateZoneFailure(placements) {
  const rows = [];
  for (const slot of slots) {
    const effect = effects[slot.id][placements.get(slot.id)];
    if (!effect) return null;
    rows.push({ slot: slot.id, option: placements.get(slot.id), state: effect[0], text: effect[1] });
  }
  const stopped = rows.some(({ slot, state }) => (slot === "aplicacao" || slot === "banco") && state === "interrompido");
  return { rows, r2: !stopped };
}
