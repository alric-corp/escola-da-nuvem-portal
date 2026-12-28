import { challengeSummary } from "../catalog.js";

// Resumo proposto para o catálogo (#138). O integrador registra esta entrada em catalog.js. Enquanto isso não ocorre,
// o módulo usa o próprio resumo; depois do registro, `challengeSummary` assume e o resumo abaixo fica só como referência.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const deployOperateSummary = {
  id: "clf-implantacao-operacao",
  version: 1,
  title: "Implantação e operação na AWS",
  task: "3.1",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Defina onde cada sistema de uma transportadora roda e como a equipe opera a AWS em quatro situações do dia a dia.",
  icon: ["categories", "management"],
  related: ["s:management-console", "s:cli", "s:cloudformation", "f:operacao-da-aws", "f:modelos-de-nuvem"],
};

const requirements = {
  R1: { label: "Só no datacenter", text: "O sistema do galpão roda apenas em servidores do datacenter da transportadora e não usa nenhum recurso da AWS." },
  R2: { label: "Tudo na AWS", text: "Todas as partes do site de rastreamento rodam na AWS, sem depender de servidores do datacenter." },
  R3: { label: "Nos dois ambientes, conectados", text: "A aplicação de faturamento roda na AWS e o banco de dados continua no datacenter. Os dois estão conectados e funcionam como um só sistema." },
  R4: { label: "Conferência manual, uma vez", text: "Uma pessoa confere uma única vez o estado de um recurso, olhando uma tela no navegador, sem escrever comandos nem código." },
  R5: { label: "Rotina por comandos de texto", text: "Toda noite, sem ninguém presente, um agendador executa um script de shell. Ele é uma sequência de comandos digitados em texto, sem programa escrito em linguagem de programação. A equipe quer comandos prontos para operações da AWS, sem montar nem assinar requisições HTTP." },
  R6: { label: "Chamada feita pelo código", text: "A cada entrega, o código da aplicação, escrito em uma linguagem de programação, grava o registro chamando diretamente um serviço da AWS, sem executar outro programa de linha de comando." },
  R7: { label: "Ambiente repetível por descrição", text: "A equipe cria várias vezes ambientes idênticos a partir de uma descrição declarativa dos recursos (o estado desejado, não uma sequência de passos), guardada em controle de versão e revisável." },
};

const options = [
  { id: "console", name: "AWS Management Console", icon: ["services", "management-console"] },
  { id: "cli", name: "AWS CLI", icon: ["services", "cli"] },
  { id: "sdk", name: "AWS SDK", icon: ["categories", "developer-tools"] },
  { id: "api", name: "API da AWS (chamada direta)", icon: ["categories", "developer-tools"] },
  { id: "cloudformation", name: "AWS CloudFormation", icon: ["services", "cloudformation"] },
  { id: "nuvem", name: "Nuvem", icon: ["resources", "internet"] },
  { id: "on-premises", name: "On-premises", icon: ["resources", "data-center"] },
  { id: "hibrido", name: "Híbrido", icon: ["categories", "migration"] },
];

const models = ["nuvem", "on-premises", "hibrido"];
const methods = ["console", "cli", "sdk", "api", "cloudformation"];

// Cada posição lista, para as peças da sua família, o motivo. `valid` são as peças que atendem; `invalid`, as que falham.
const slot = (id, title, description, requirement, family, valid, invalid, wrongRole) => ({
  id, title, description, requirements: [requirement],
  assessments: Object.fromEntries([
    ...Object.entries(valid).map(([option, explanation]) => [option, { fails: [], explanation }]),
    ...Object.entries(invalid).map(([option, explanation]) => [option, { fails: [requirement], explanation }]),
  ].filter(([option]) => family.includes(option))),
  wrongRole,
});

const modelRole = "Esse componente é um jeito de operar a AWS, não um modelo de implantação. A posição pede onde o sistema roda.";
const methodRole = "Esse componente é um modelo de implantação, não um meio de operar a AWS. A posição pede como a equipe age.";

const slots = [
  slot("galpao", "Sistema do galpão", "Controla a entrada e a saída das cargas e roda nos servidores da própria transportadora.", "R1", models,
    { "on-premises": "On-premises é a implantação de recursos no próprio local, com virtualização e ferramentas de gerenciamento. Aqui todo o sistema fica no datacenter, sem recurso na AWS." },
    {
      nuvem: "Na implantação em nuvem, todas as partes da aplicação rodam na nuvem. O sistema do galpão não tem nenhuma parte na AWS.",
      hibrido: "Híbrido conecta recursos na nuvem a recursos que não estão nela. O sistema do galpão não usa nenhum recurso da AWS, então não há o que conectar.",
    }, modelRole),
  slot("rastreamento", "Site de rastreamento", "Site novo, que os clientes usam para acompanhar as entregas.", "R2", models,
    { nuvem: "Em uma aplicação em nuvem, todas as partes rodam na nuvem. Ela pode ter sido criada nela ou migrada de uma infraestrutura existente." },
    {
      "on-premises": "On-premises seria rodar o site nos servidores do datacenter. A premissa diz que todas as partes rodam na AWS.",
      hibrido: "Híbrido liga a nuvem a recursos que ficam fora dela. O site de rastreamento não depende de nada no datacenter.",
    }, modelRole),
  slot("faturamento", "Sistema de faturamento", "A aplicação roda na AWS e usa um banco de dados que ficou no datacenter.", "R3", models,
    { hibrido: "A implantação híbrida conecta aplicações e infraestrutura na nuvem a recursos existentes fora dela, em geral o datacenter. É o caso de uma aplicação na AWS que usa um banco no local." },
    {
      nuvem: "Para ser só nuvem, todas as partes teriam de rodar na AWS. O banco de dados continua no datacenter.",
      "on-premises": "Para ser só on-premises, nada rodaria na AWS. A aplicação de faturamento já roda lá.",
    }, modelRole),
  slot("conferencia", "Conferência única", "Alguém da equipe de TI quer ver agora como está um recurso, uma vez, sem automatizar nada.", "R4", methods,
    { console: "O Console de Gerenciamento é uma aplicação web com acesso às telas dos serviços. Serve a operações pontuais e à inspeção visual." },
    {
      cli: "A AWS CLI opera por comandos digitados em um terminal e não oferece telas. A premissa pede ver o recurso em uma tela no navegador, sem comandos, e quem oferece isso é o Console, a aplicação web com as telas dos serviços.",
      sdk: "O SDK é usado dentro de um programa. A premissa descarta escrever código para uma conferência única.",
      api: "A chamada direta à API exige montar e assinar a requisição, o que pede código ou ferramenta própria. A premissa pede uma tela no navegador, sem comandos nem código.",
      cloudformation: "O CloudFormation cria e atualiza recursos a partir de um modelo. Conferir uma vez, olhando uma tela, não precisa dele.",
    }, methodRole),
  slot("noturna", "Rotina noturna", "Todo dia, de madrugada, a equipe precisa repetir as mesmas ações sem ninguém conectado.", "R5", methods,
    { cli: "A AWS CLI traz comandos prontos para operações da AWS e cabe em um script de shell agendado. Ela monta e assina as requisições por você, então o mesmo script repete as ações toda noite, sem tela nem programa próprio." },
    {
      console: "O Console exige uma pessoa clicando. Ele não roda sozinho de madrugada.",
      sdk: "O SDK também automatiza, mas é usado dentro de um programa escrito em uma linguagem. A premissa descreve um script de comandos de texto, sem programa.",
      api: "A chamada direta à API também automatiza, mas quem a usa monta e assina cada requisição HTTP, mesmo a partir de um script. A premissa pede comandos prontos que fazem isso pela equipe, e essa é a função da AWS CLI.",
      cloudformation: "O CloudFormation descreve o estado desejado de recursos. Ele não é um script de comandos executados em sequência.",
    }, methodRole),
  slot("gravacao", "Gravação a cada entrega", "O sistema registra cada entrega concluída, a qualquer hora, sem intervenção de uma pessoa.", "R6", methods,
    {
      sdk: "O SDK é uma biblioteca da linguagem usada pelo programa. Ele monta, assina e envia as requisições à API da AWS, e a aplicação só chama funções.",
      api: "A chamada direta à API atende à premissa, porque o código fala com o serviço sem outro programa. Em contrapartida, o próprio código precisa assinar cada requisição, trabalho que o SDK faz.",
    },
    {
      console: "O Console exige uma pessoa. Uma gravação a cada entrega não pode depender de alguém clicando.",
      cli: "A AWS CLI é outro programa, executado por comando. A premissa pede que o próprio código chame o serviço, sem esse programa no meio.",
      cloudformation: "O CloudFormation provisiona recursos a partir de um modelo. Ele não grava registros de aplicação a cada evento.",
    }, methodRole),
  slot("ambientes", "Ambientes iguais", "A equipe precisa criar de novo, quando quiser, ambientes de teste idênticos ao de produção.", "R7", methods,
    { cloudformation: "A infraestrutura como código descreve os recursos em um modelo. O CloudFormation cria, a partir dele, os mesmos recursos quantas vezes for preciso, e o modelo pode ser versionado e revisado." },
    {
      console: "Refazer cliques à mão depende de memória e de pessoas, e cada ambiente pode sair diferente. A premissa pede repetibilidade a partir de uma descrição.",
      cli: "Uma sequência de comandos descreve passos, não o estado desejado. A premissa pede uma descrição declarativa dos recursos.",
      sdk: "O SDK automatiza chamadas dentro de um programa, que descreve passos. A premissa pede uma descrição declarativa, não código imperativo.",
      api: "Chamadas diretas à API são passos, não uma descrição do estado desejado. A premissa pede o estado desejado.",
    }, methodRole),
];

export const deployOperate = {
  ...(challengeSummary("clf-implantacao-operacao") ?? deployOperateSummary),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Definir métodos de implantação e operação na nuvem AWS",
  scenario: "Uma transportadora regional mantém o sistema do galpão e o faturamento no próprio datacenter e vai lançar um site de rastreamento. A equipe de TI é pequena e precisa decidir onde cada sistema roda e como opera a AWS em quatro situações. Escolha, para cada posição, a peça que atende ao que a situação pede.",
  assumptions: [
    ["Escopo", "Use uma peça por posição. O exercício é conceitual: não há comandos, modelos executáveis nem chamadas reais, e a escolha não mede custo nem prazo."],
    ["Local de execução", "As três primeiras posições perguntam onde o sistema roda. Considere apenas o que a descrição de cada uma diz sobre os servidores do datacenter e os recursos da AWS."],
    ["Operação", "As quatro últimas posições perguntam como a equipe age. Considere quem executa a ação, com que frequência e em que forma ela é escrita."],
  ],
  layout: {
    kind: "diagram", pieceUse: "reusable", choiceLabel: "Escolher peça", reuseNote: "Uma peça pode ser usada em mais de uma posição.", title: "Monte o plano da transportadora",
    diagramLabel: "Onde cada sistema roda e como a equipe opera a AWS", paletteTitle: "Modelos de implantação e meios de operação",
    paletteOrder: ["cloudformation", "hibrido", "cli", "on-premises", "api", "console", "nuvem", "sdk"],
    steps: [
      { title: "Onde cada sistema roda", description: "Três sistemas da transportadora", branches: [{ slot: "galpao" }, { slot: "rastreamento" }, { slot: "faturamento" }] },
      { title: "Operação pontual e rotineira", description: "Uma conferência e uma rotina agendada", branches: [{ slot: "conferencia" }, { slot: "noturna" }] },
      { title: "Operação a cada entrega e a cada novo ambiente", description: "O que o código faz e o que a equipe repete", branches: [{ slot: "gravacao" }, { slot: "ambientes" }] },
    ],
  },
  options, slots, requirements,
  hints: [
    "Para os sistemas, pergunte o que está na AWS e o que está fora dela: tudo, nada ou uma parte ligada à outra.",
    "Para a operação, pergunte quem age (uma pessoa, um script ou o código da aplicação), quantas vezes e se o que se escreve é uma lista de passos ou a descrição do resultado.",
  ],
  explanations: [
    ["Nuvem, on-premises e híbrido", "Na nuvem, todas as partes da aplicação rodam nela. On-premises é a implantação no próprio local. O híbrido conecta recursos na nuvem a recursos que ficam fora dela, em geral o datacenter."],
    ["Console, CLI e código", "O Console é uma aplicação web para o trabalho manual e pontual. A AWS CLI executa comandos de texto e serve a scripts. O SDK e a API são o acesso programático: o código da aplicação chama os serviços."],
    ["SDK ou API direta", "Toda ação na AWS passa pela API. O SDK monta e assina as requisições para o programa. Sem ele, o código precisa assinar cada requisição. As duas formas atendem à gravação pelo código, e o SDK evita o trabalho de assinatura."],
    ["Operação única ou repetível", "Uma conferência única cabe no Console. O que se repete pede automação: um script de comandos para uma rotina ou infraestrutura como código para criar ambientes iguais a partir de uma descrição versionada, como no CloudFormation."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Tipos de computação em nuvem: modelos de implantação", "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html"],
    ["O que é o AWS Management Console", "https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/what-is.html"],
    ["O que é a AWS CLI", "https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html"],
    ["Guia de referência de SDKs e ferramentas da AWS", "https://docs.aws.amazon.com/sdkref/latest/guide/overview.html"],
    ["Assinatura de requisições de API da AWS (SigV4)", "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html"],
    ["O que é o AWS CloudFormation", "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html"],
  ],
};
