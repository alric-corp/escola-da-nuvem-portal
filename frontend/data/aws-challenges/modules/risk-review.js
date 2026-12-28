import { challengeSummary } from "../catalog.js";

// Desafio da O6 (#236, tarefa 1.2): um ID, uma rota e uma versão. Revisão defensiva de uma conta fictícia, com oito elementos
// descritos e seis escolhas: "Adequado" e cinco princípios. Os três requisitos separam os erros: R1 (risco apontado),
// R2 (princípio certo) e R3 (sem alarme falso). O integrador registra este resumo em catalog.js.
// Enquanto isso não ocorre, o módulo usa o próprio resumo; depois do registro, `challengeSummary` assume.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const riskReviewSummary = {
  id: "clf-encontre-o-risco",
  version: 1,
  title: "Encontre o risco na Livraria Ipê",
  task: "1.2",
  secondaryTasks: ["1.4", "2.2", "2.3", "3.2", "3.6"],
  domainId: "conceitos-da-nuvem",
  domain: "Conceitos da nuvem",
  description: "Revise a conta de uma livraria fictícia: aponte o risco de cada elemento, diga o princípio e não acuse o que já está certo.",
  icon: ["categories", "security"],
  related: ["f:well-architected", "f:multi-az-e-recuperacao", "f:identidades-e-permissoes", "f:ferramentas-de-custos", "s:cloudwatch", "s:backup"],
};

// Cada escolha: nome, ícone de categoria (nenhum ícone de serviço) e o que o princípio descreve. `means` entra no retorno
// quando o princípio escolhido não é o do elemento.
const principles = [
  { id: "ponto-unico", name: "Ponto único de falha", icon: ["categories", "networking"], means: "uma peça cuja falha derruba a função inteira" },
  { id: "sem-copia", name: "Sem cópia recuperável", icon: ["categories", "storage"], means: "dados que não voltam depois de uma falha ou de uma exclusão por engano" },
  { id: "privilegio", name: "Privilégio excessivo", icon: ["categories", "management"], means: "permissões maiores do que a tarefa exige" },
  { id: "ociosa", name: "Capacidade ociosa", icon: ["categories", "financial"], means: "recursos pagos que ficam parados sem necessidade" },
  { id: "silenciosa", name: "Falha silenciosa", icon: ["categories", "support"], means: "falhas que ninguém percebe até um cliente avisar" },
];
const options = [{ id: "adequado", name: "Adequado", icon: ["categories", "business"] }, ...principles.map(({ id, name, icon }) => ({ id, name, icon }))];

const requirements = {
  R1: { label: "R1", text: "Risco apontado: um elemento que ameaça um objetivo da loja precisa receber um risco. Marcá-lo como adequado deixa o risco passar." },
  R2: { label: "R2", text: "Princípio certo: o risco escolhido descreve o problema do elemento, e não outro." },
  R3: { label: "R3", text: "Sem alarme falso: um elemento que já atende aos objetivos da loja não recebe risco. Apontar um risco inexistente tira a atenção dos riscos reais." },
};

// Cada elemento. Com risco: `principle`, o `problem` (consequência), a `defense` (alternativa defensiva) e, opcional, `extra`.
// Adequado: `fine` diz por que já atende. O retorno de cada par elemento × escolha é montado abaixo e só aparece depois de validar.
const elements = [
  {
    id: "servidores", title: "Servidores da loja", description: "Duas instâncias atrás de um balanceador, as duas na mesma zona.",
    principle: "ponto-unico",
    problem: "as duas instâncias ficam na mesma zona de disponibilidade. Se a zona falhar, as duas saem do ar juntas e a loja para de vender, mesmo com dois servidores",
    defense: "distribuir as instâncias em pelo menos duas zonas de disponibilidade, com o balanceador atendendo as duas",
    extra: "Com duas zonas, os servidores ficariam adequados. O banco de pedidos continuaria sendo um ponto único de falha.",
  },
  {
    id: "banco", title: "Banco de pedidos", description: "Uma única instância de banco de dados, sem réplica em outra zona.",
    principle: "ponto-unico",
    problem: "existe uma só instância, sem Multi-AZ. Se ela ou a zona falhar, nenhum pedido é gravado até a recuperação, e a loja não consegue vender",
    defense: "ativar o Multi-AZ, que mantém uma réplica em espera, atualizada de forma síncrona, em outra zona de disponibilidade",
  },
  {
    id: "notas", title: "Notas fiscais", description: "Bucket sem versionamento e sem cópia em outro lugar.",
    principle: "sem-copia",
    problem: "uma exclusão ou uma substituição por engano apaga a nota sem volta, e não existe outra cópia para recuperá-la",
    defense: "ativar o versionamento do bucket, que guarda as versões anteriores, e manter uma cópia em outro lugar quando a regra do negócio exigir",
  },
  {
    id: "backups", title: "Backups do banco", description: "Automáticos, guardados por 7 dias, com restauração testada todo mês.",
    fine: "o negócio aceita a janela de 7 dias, e a restauração é testada todo mês. Um backup que se sabe restaurar atende ao pedido de recuperação",
  },
  {
    id: "funcao", title: "Função dos servidores", description: "Acesso de administrador à conta inteira. A aplicação só usa o bucket e o banco.",
    principle: "privilegio",
    problem: "a aplicação tem poder sobre a conta inteira, mas usa só o bucket e o banco. Se a aplicação ou uma credencial dela for comprometida, o dano chega a qualquer recurso da conta, não só aos dados da loja",
    defense: "conceder só as permissões que a aplicação usa, que são ler e gravar no bucket e acessar o banco (privilégio mínimo)",
  },
  {
    id: "acesso", title: "Acesso da equipe", description: "IAM Identity Center com MFA e permissões por função de trabalho.",
    fine: "cada pessoa entra com verificação em duas etapas (MFA) e recebe só as permissões da própria função. O acesso já segue o privilégio mínimo",
  },
  {
    id: "relatorios", title: "Relatórios noturnos", description: "Oito instâncias grandes ligadas o dia todo para 20 minutos de trabalho por noite.",
    principle: "ociosa",
    problem: "a loja paga o dia inteiro por oito instâncias que trabalham 20 minutos por noite. Os relatórios não precisam estar prontos fora do horário, e nenhum requisito pede capacidade de reserva",
    defense: "ligar a capacidade só durante o processamento e dimensionar pelo uso medido, com ferramentas como o Compute Optimizer e o Explorador de Custos",
  },
  {
    id: "avisos", title: "Avisos de falha", description: "Nenhum alarme. A equipe só sabe da falha quando um cliente reclama.",
    principle: "silenciosa",
    problem: "a falha dura até alguém reclamar. A loja perde vendas sem saber, e a equipe só começa a investigar depois do prejuízo",
    defense: "criar alarmes nas métricas que importam para o cliente, como erros ao registrar pedidos, com aviso automático à equipe de plantão",
  },
];

const nameOf = (id) => options.find((option) => option.id === id).name;
const meansOf = (id) => principles.find((principle) => principle.id === id).means;
const upper = (text) => text[0].toUpperCase() + text.slice(1);

function assessment(element, optionId) {
  const right = element.principle ?? "adequado";
  if (!element.principle) {
    if (optionId === "adequado") return { fails: [], explanation: `Sem alarme falso. Este elemento já atende aos objetivos da loja: ${element.fine}.` };
    return {
      fails: ["R3"],
      explanation: `Alarme falso. «${nameOf(optionId)}» descreve ${meansOf(optionId)}, mas este elemento já atende aos objetivos da loja: ${element.fine}. Apontar um risco inexistente desvia a atenção dos riscos reais.`,
    };
  }
  const closing = `O que fazer: ${element.defense}.${element.extra ? ` ${element.extra}` : ""}`;
  if (optionId === right) return { fails: [], explanation: `Risco reconhecido, com o princípio certo (${nameOf(right)}). ${upper(element.problem)}. ${closing}` };
  if (optionId === "adequado") return { fails: ["R1", "R2"], explanation: `Risco não apontado. ${upper(element.problem)}. ${closing}` };
  return {
    fails: ["R2"],
    explanation: `Risco reconhecido, diagnóstico a revisar. Há um risco aqui, mas «${nameOf(optionId)}» descreve ${meansOf(optionId)}. O problema deste elemento é «${nameOf(right)}»: ${element.problem}. ${closing}`,
  };
}

const slots = elements.map((element) => ({
  id: element.id, title: element.title, description: element.description,
  requirements: element.principle ? ["R1", "R2"] : ["R3"],
  assessments: Object.fromEntries(options.map(({ id }) => [id, assessment(element, id)])),
}));

const servers = elements.find(({ id }) => id === "servidores");
const sharedZone = `${upper(servers.problem)}. Para reduzir esse risco, ${servers.defense}.`;

export const riskReview = {
  ...(challengeSummary(riskReviewSummary.id) ?? riskReviewSummary),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Identificar os princípios de design da Nuvem AWS e usá-los para revisar uma arquitetura.",
  scenario: "Você revisa a conta da Livraria Ipê, uma loja virtual fictícia. A equipe descreveu oito elementos, e nem todos têm um problema. Para cada um, escolha «Adequado» ou o princípio que descreve o risco. O retorno depois de validar explica a consequência do problema e a alternativa defensiva.",
  assumptions: [
    ["Objetivos da loja", "A loja precisa continuar vendendo se uma zona de disponibilidade falhar. Pedidos e notas fiscais precisam ser recuperáveis depois de uma falha ou de uma exclusão por engano."],
    ["Recuperação", "A janela de recuperação de 7 dias é a que o negócio aceita."],
    ["Aplicação", "A aplicação só lê e grava no bucket de notas e acessa o banco de pedidos."],
    ["Relatórios", "Os relatórios noturnos não precisam estar prontos fora do horário, e nenhum requisito pede capacidade de reserva."],
    ["Montagem", "Cada elemento recebe uma escolha, e a mesma escolha pode servir a vários elementos. É uma revisão fictícia: não há comandos nem recursos reais."],
  ],
  scenarioRequirements: ["R1", "R2", "R3"],
  layout: {
    kind: "diagram", pieceUse: "reusable",
    title: "Revise os oito elementos da conta",
    diagramLabel: "Conta da Livraria Ipê: caminho das compras, dados, acesso, operação e custos",
    paletteTitle: "Riscos e «Adequado»",
    reuseNote: "Cada elemento recebe uma escolha, e a mesma escolha pode servir a vários elementos. É uma revisão fictícia: não há comandos nem recursos reais.",
    paletteOrder: ["silenciosa", "adequado", "privilegio", "sem-copia", "ociosa", "ponto-unico"],
    // Uma raiz e um só nível de ramos: o título de cada grupo e as suas posições, em sequência (como na #154). Um segundo
    // nível de recuo reduzia o botão de escolha e partia as palavras a 390 px com texto a 200%.
    steps: [{
      title: "Conta da Livraria Ipê", description: "Revise os grupos em qualquer ordem.",
      branches: [
        { title: "Caminho das compras", description: "Do cliente ao pedido gravado." },
        { slot: "servidores" }, { slot: "banco" },
        { title: "Dados", description: "O que precisa voltar depois de um erro." },
        { slot: "notas" }, { slot: "backups" },
        { title: "Acesso", description: "Quem pode fazer o quê." },
        { slot: "funcao" }, { slot: "acesso" },
        { title: "Operação e custos", description: "O que a equipe vê e o que paga." },
        { slot: "relatorios" }, { slot: "avisos" },
      ],
    }],
  },
  diagramPractice: {
    prompt: "Qual ponto explica por que os dois servidores podem ficar indisponíveis juntos se uma única zona falhar?",
    route: "O cliente envia o pedido ao balanceador. Um dos servidores processa o pedido e grava no banco.",
    layout: {
      diagramLabel: "Caminho de um pedido",
      steps: [{ title: "Cliente" }, { title: "Balanceador" }, { slot: "servidores" }, { slot: "banco" }],
    },
    choices: {
      servidores: {
        correct: true,
        group: "Uma zona de disponibilidade",
        icons: [["services", "ec2"], ["services", "ec2"]],
        explanation: `${sharedZone} ${servers.extra}`,
      },
      banco: {
        correct: false,
        icons: [["services", "rds"]],
        explanation: `A instância única do banco pode interromper a gravação dos pedidos. ${sharedZone}`,
      },
    },
  },
  options,
  slots,
  requirements,
  hints: [
    "Compare o que cada elemento faz hoje com os objetivos e as premissas da loja. Se atende, escolha «Adequado». Se não atende, escolha o princípio que descreve o problema.",
    "Um elemento com a defesa já aplicada não é um risco. Não aponte risco só porque a peça é importante.",
  ],
  explanations: [
    ["Os três resultados", "«Risco não apontado» é o elemento com problema que passou como adequado. «Risco reconhecido, diagnóstico a revisar» é o risco visto com o princípio errado. «Alarme falso» é o risco apontado em um elemento que já estava certo."],
    ["Ponto único de falha", "Duas instâncias na mesma zona de disponibilidade falham juntas se a zona falhar. Distribuir em duas zonas resolve os servidores. Um banco com uma só instância, sem Multi-AZ, continua sendo um ponto único de falha."],
    ["Cópia recuperável", "O versionamento do S3 permite recuperar objetos de uma exclusão ou substituição acidental. Um backup só vale se a restauração funciona, por isso o teste mensal do banco conta a favor."],
    ["Privilégio mínimo", "Conceder apenas as permissões necessárias para executar uma tarefa limita o dano de uma credencial comprometida. Acesso da equipe por função de trabalho, com MFA, já segue esse princípio."],
    ["Custos e operações", "Pagar por capacidade parada é desperdício quando nenhum requisito a pede. Alarmes fazem a equipe saber da falha antes do cliente."],
    ["Pilares do Well-Architected", "O exercício toca em quatro pilares: confiabilidade (zonas, Multi-AZ e cópias), segurança (privilégio mínimo), otimização de custos (capacidade ociosa) e excelência operacional (alarmes)."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Multi-AZ", "No Multi-AZ, o banco mantém uma réplica síncrona em espera em outra zona. Se a instância principal falhar, a réplica assume."],
      ["Dimensionamento correto", "Ajustar o tamanho e o tempo de uso dos recursos à demanda medida reduz o gasto sem tirar a capacidade de que a carga precisa."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 1", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain1.html"],
    ["Guia CLF-C02 · domínio 2", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["AWS Well-Architected Framework", "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html"],
    ["Pilar de confiabilidade: isolamento de falhas", "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_fault_isolation_multiaz_region_system.html"],
    ["Implantações Multi-AZ do Amazon RDS", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html"],
    ["Versionamento do Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html"],
    ["O que é o AWS Backup", "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html"],
    ["Práticas recomendadas do IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html"],
    ["O que é o IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html"],
    ["O que é o AWS Compute Optimizer", "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html"],
    ["O que é o Explorador de Custos", "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html"],
    ["Alarmes do Amazon CloudWatch", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html"],
  ],
};
