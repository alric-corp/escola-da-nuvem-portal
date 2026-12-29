import { challengeSummary } from "../catalog.js";

// Resumo do catálogo para o integrador copiar em catalog.js (#138). Até o registro existir, o módulo usa esta cópia.
// shortcut: cópia local do resumo enquanto catalog.js não tem a entrada; remover depois que o integrador registrar.
export const computeChoiceSummary = {
  id: "clf-escolha-computacao",
  version: 1,
  title: "Escolha de computação",
  task: "3.3",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Escolha onde cada carga da loja roda e como o site acompanha a variação de tráfego.",
  icon: ["services", "ec2"],
  related: ["s:ec2", "s:lambda", "s:ecs", "s:eks", "s:fargate", "s:auto-scaling", "f:computacao-na-aws", "f:containers-e-serverless", "f:elasticidade-e-resiliencia", "c:computacao-elastica", "c:containers-na-aws"],
};

const requirements = {
  R1: { label: "R1", text: "O sistema legado de estoque precisa de um agente instalado no sistema operacional e de ajustes feitos pela própria equipe." },
  R2: { label: "R2", text: "As miniaturas são geradas quando uma imagem chega, em execuções curtas. A equipe escreve só a função e não administra servidores." },
  R3: { label: "R3", text: "Um serviço gerenciado coordena as tarefas dos contêineres da API: quais executam, quantas réplicas e o reinício em caso de falha." },
  R4: { label: "R4", text: "A equipe não usa Kubernetes e não quer adotá-lo agora." },
  R5: { label: "R5", text: "A equipe não escolhe tipo de servidor, não aplica patches no sistema dos servidores nem dimensiona o cluster dos contêineres." },
  R6: { label: "R6", text: "As requisições da campanha são repartidas entre as instâncias saudáveis do site. A instância que falha nas verificações de integridade deixa de recebê-las." },
  R7: { label: "R7", text: "O número de instâncias sobe na campanha e baixa depois, sem intervenção manual." },
  R8: { label: "R8", text: "O relatório noturno usa a CPU de forma intensa e pouca memória. A família de instância deve ser otimizada para esse perfil." },
  R9: { label: "R9", text: "A consulta analítica mantém um grande conjunto de dados em memória. A família de instância deve ser otimizada para esse perfil." },
};

const options = [
  { id: "ec2", name: "Amazon EC2", icon: ["services", "ec2"] },
  { id: "lambda", name: "AWS Lambda", icon: ["services", "lambda"] },
  { id: "ecs", name: "Amazon ECS", icon: ["services", "ecs"] },
  { id: "eks", name: "Amazon EKS", icon: ["services", "eks"] },
  { id: "fargate", name: "AWS Fargate", icon: ["services", "fargate"] },
  { id: "elb", name: "Elastic Load Balancing", icon: ["resources", "alb"] },
  { id: "auto-scaling", name: "Amazon EC2 Auto Scaling", icon: ["services", "auto-scaling"] },
  { id: "familia-computacao", name: "Instâncias otimizadas para computação", icon: ["services", "ec2"] },
  { id: "familia-memoria", name: "Instâncias otimizadas para memória", icon: ["services", "ec2"] },
  { id: "familia-armazenamento", name: "Instâncias otimizadas para armazenamento", icon: ["services", "ec2"] },
  { id: "familia-geral", name: "Instâncias de uso geral", icon: ["services", "ec2"] },
];

const noContainerOrchestration = "Esse serviço não coordena tarefas de contêiner.";
const familyAssessments = (good, goodExplanation, requirement, other) => Object.fromEntries([
  ["familia-computacao", "familia-memoria", "familia-armazenamento", "familia-geral"].map((id) => [id, id === good ?
    { fails: [], explanation: goodExplanation } :
    { fails: [requirement], explanation: other[id] }])].flat());

const slots = [
  {
    id: "legado", title: "Sistema legado de estoque",
    description: "A aplicação foi escrita para um servidor e depende de software instalado no sistema operacional.", requirements: ["R1"],
    assessments: {
      ec2: { fails: [], explanation: "O EC2 entrega um servidor virtual. A equipe controla o sistema operacional, instala o agente e faz os ajustes. Em contrapartida, administra patches, capacidade e escala." },
      lambda: { fails: ["R1"], explanation: "O Lambda executa o seu código sem servidor para administrar. A equipe não instala agentes nem ajusta o sistema operacional." },
      ecs: { fails: ["R1"], explanation: "O ECS coordena tarefas de contêiner. O legado teria de ser reempacotado em imagem, e o exercício pede o servidor onde a equipe instala o agente." },
      eks: { fails: ["R1"], explanation: "O EKS coordena contêineres com Kubernetes. Ele não entrega o controle do sistema operacional que o sistema legado exige." },
      fargate: { fails: ["R1"], explanation: "O Fargate fornece capacidade para contêineres sem a equipe administrar servidores. Por isso, a equipe não controla o sistema operacional." },
    },
    wrongRole: "Nesta posição, escolha o serviço que entrega o servidor. Famílias de instância, balanceamento e escala têm outros papéis no desafio.",
  },
  {
    id: "evento", title: "Geração de miniaturas",
    description: "Cada imagem enviada à loja dispara uma tarefa curta. Nada precisa ficar guardado no servidor entre execuções.", requirements: ["R2"],
    assessments: {
      lambda: { fails: [], explanation: "O Lambda executa a função quando o evento chega, e a AWS administra os servidores e a escala. A equipe mantém o código." },
      ec2: { fails: ["R2"], explanation: "Um servidor no EC2 pode processar os eventos. A equipe administraria o sistema operacional, a escala e instâncias que ficariam ociosas fora dos eventos." },
      ecs: { fails: ["R2"], explanation: "O ECS coordena contêineres. O exercício pede apenas uma função disparada por evento, sem empacotar e operar contêineres." },
      eks: { fails: ["R2"], explanation: "O EKS traz um cluster Kubernetes. Isso é mais do que uma função curta disparada por evento exige." },
      fargate: { fails: ["R2"], explanation: "O Fargate fornece capacidade para contêineres. A equipe ainda teria de empacotar o código e definir a tarefa, sem ganhar o modelo de função por evento." },
    },
    wrongRole: "Nesta posição, escolha o serviço que executa só a função, sem servidores para a equipe. Famílias de instância, balanceamento e escala têm outros papéis no desafio.",
  },
  {
    id: "orquestracao", title: "Orquestração dos contêineres da API",
    description: "A API de catálogo já está em contêineres e tem várias réplicas. Escolha quem coordena as tarefas. A capacidade onde elas executam é a próxima posição.", requirements: ["R3", "R4"],
    assessments: {
      ecs: { fails: [], explanation: "O ECS é o orquestrador de contêineres da AWS. Ele decide quais tarefas executam, mantém o número de réplicas e reinicia as que falham, sem exigir Kubernetes." },
      eks: { fails: ["R4"], explanation: "O EKS também orquestra contêineres, com Kubernetes gerenciado. É uma boa escolha para quem já opera Kubernetes. Aqui a equipe não usa e traria uma tecnologia nova." },
      fargate: { fails: ["R3"], explanation: noContainerOrchestration + " O Fargate fornece a capacidade em que as tarefas executam. Quem as coordena é o ECS ou o EKS." },
      ec2: { fails: ["R3"], explanation: noContainerOrchestration + " As instâncias EC2 podem ser a capacidade dos contêineres, mas alguém precisa coordenar as tarefas." },
      lambda: { fails: ["R3"], explanation: noContainerOrchestration + " O Lambda executa funções, e não coordena contêineres de uma API existente." },
    },
    wrongRole: "Esse serviço não orquestra contêineres.",
  },
  {
    id: "capacidade", title: "Capacidade de execução dos contêineres",
    description: "As tarefas da API precisam de infraestrutura para executar.", requirements: ["R5"],
    assessments: {
      fargate: { fails: [], explanation: "O Fargate fornece a capacidade sem servidor para os contêineres. A equipe define a CPU e a memória da tarefa. Não escolhe tipo de servidor nem dimensiona o cluster." },
      ec2: { fails: ["R5"], explanation: "Instâncias EC2 autogerenciadas funcionam como capacidade dos contêineres. A equipe escolhe o tipo de instância, aplica patches e dimensiona o cluster, o que conflita com R5." },
    },
    wrongRole: "Nesta posição, compare a capacidade sem servidor com instâncias EC2 autogerenciadas. Famílias de instância, balanceamento e escala têm outros papéis no desafio.",
  },
  {
    id: "balanceamento", title: "Distribuição das requisições",
    description: "Na campanha, milhares de visitantes acessam o site ao mesmo tempo. Escolha quem decide para qual instância saudável cada requisição vai. Algumas instâncias podem estar falhando nas verificações de integridade.", requirements: ["R6"],
    assessments: {
      elb: { fails: [], explanation: "O Elastic Load Balancing reparte as requisições entre alvos saudáveis, em uma ou mais Zonas de Disponibilidade, e deixa de enviar a alvos que falham nas verificações de integridade." },
      "auto-scaling": { fails: ["R6"], explanation: "O EC2 Auto Scaling muda quantas instâncias existem. Quem reparte as requisições entre elas é o Elastic Load Balancing." },
    },
    wrongRole: "Esse serviço não reparte requisições entre instâncias.",
  },
  {
    id: "ajuste", title: "Ajuste do número de instâncias",
    description: "Depois da campanha, o tráfego cai. Escolha quem aumenta e reduz a quantidade de instâncias.", requirements: ["R7"],
    assessments: {
      "auto-scaling": { fails: [], explanation: "O EC2 Auto Scaling mantém um grupo de instâncias entre um mínimo e um máximo e ajusta o número conforme as políticas. Esse ajuste dá elasticidade, e as instâncias novas entram no balanceador." },
      elb: { fails: ["R7"], explanation: "O Elastic Load Balancing envia requisições às instâncias saudáveis. Ele não cria nem remove instâncias." },
      fargate: { fails: ["R7"], explanation: "O Fargate fornece capacidade para contêineres. Ele não ajusta o grupo de instâncias EC2 do site." },
    },
    wrongRole: "Esse serviço não ajusta o número de instâncias do site.",
  },
  {
    id: "perfil-cpu", title: "Relatório noturno",
    description: "Um processamento em lote fica horas com a CPU muito usada.", requirements: ["R8"],
    assessments: familyAssessments("familia-computacao",
      "As famílias otimizadas para computação combinam mais capacidade de processamento por memória e atendem a cargas que usam muita CPU.", "R8", {
        "familia-memoria": "As famílias otimizadas para memória oferecem muita memória por CPU. Esse relatório usa pouca memória.",
        "familia-armazenamento": "As famílias otimizadas para armazenamento priorizam leitura e gravação em disco. O relatório depende de CPU.",
        "familia-geral": "As famílias de uso geral equilibram CPU e memória e rodam o relatório, mas não são otimizadas para uso intenso de CPU.",
      }),
    wrongRole: "Esse serviço não é uma família de instância.",
  },
  {
    id: "perfil-memoria", title: "Consulta analítica em memória",
    description: "Uma consulta mantém um grande conjunto de dados na memória para responder rápido.", requirements: ["R9"],
    assessments: familyAssessments("familia-memoria",
      "As famílias otimizadas para memória oferecem muita memória por CPU e atendem a cargas que processam grandes conjuntos de dados em memória.", "R9", {
        "familia-computacao": "As famílias otimizadas para computação priorizam CPU. A consulta precisa de memória.",
        "familia-armazenamento": "As famílias otimizadas para armazenamento priorizam leitura e gravação em disco. A consulta precisa de memória.",
        "familia-geral": "As famílias de uso geral equilibram CPU e memória e rodam a consulta, mas não são otimizadas para grandes volumes em memória.",
      }),
    wrongRole: "Esse serviço não é uma família de instância.",
  },
];

export const computeChoice = {
  ...(challengeSummary(computeChoiceSummary.id) ?? computeChoiceSummary),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Identificar os serviços computacionais da AWS",
  scenario: "Uma loja virtual fictícia leva partes do sistema para a AWS. Cada carga tem necessidades diferentes, e o site recebe muito mais visitantes na campanha do que no resto do mês. Escolha um serviço para cada posição.",
  assumptions: [
    ["Escopo", "O exercício é conceitual. Escolha um item por posição e compare responsabilidade, controle e gestão. Não envolve manifests, código nem configuração de infraestrutura."],
    ["Contêineres: duas camadas", "Orquestração define o que executa, quantas réplicas e como atualizar. Capacidade é a infraestrutura em que as tarefas executam. A API de catálogo precisa das duas, e a equipe não usa Kubernetes."],
    ["Tráfego variável: duas funções", "Distribuir requisições e ajustar o número de instâncias são papéis diferentes. Na campanha, o site usa instâncias EC2 com os dois mecanismos funcionando juntos."],
    ["Sistema legado", "A aplicação legada não será reescrita agora e exige acesso ao sistema operacional. A equipe aceita administrá-lo."],
    ["Capacidade dos contêineres", "Na capacidade, compare o Fargate com instâncias EC2 administradas pela própria equipe. Opções em que a AWS administra as instâncias, como ECS Managed Instances e EKS Auto Mode, ficam fora do exercício."],
    ["Custos", "O exercício não compara preços. Ele compara quem administra o quê."],
  ],
  layout: {
    kind: "diagram", pieceUse: "single", choiceLabel: "Escolher serviço", title: "Escolha a computação da loja", diagramLabel: "Cargas da loja e tráfego da campanha", paletteTitle: "Serviços e famílias de instância",
    paletteOrder: ["fargate", "elb", "ec2", "familia-memoria", "ecs", "auto-scaling", "lambda", "familia-geral", "eks", "familia-computacao", "familia-armazenamento"],
    steps: [
      { title: "Cargas da loja", description: "Duas cargas com necessidades diferentes", branches: [{ slot: "legado" }, { slot: "evento" }] },
      { title: "API de catálogo em contêineres", description: "Quem coordena as tarefas e onde elas executam", branches: [{ slot: "orquestracao" }, { slot: "capacidade" }] },
      { title: "Site na campanha", description: "O tráfego varia durante o dia", branches: [{ slot: "balanceamento" }, { slot: "ajuste" }] },
      { title: "Perfis de instância", description: "Duas cargas com perfis opostos", branches: [{ slot: "perfil-cpu" }, { slot: "perfil-memoria" }] },
    ],
  },
  options, slots, requirements,
  hints: [
    "Pergunte quem administra o quê: o sistema operacional, as tarefas dos contêineres ou apenas o código.",
    "Separe os papéis: orquestrar tarefas, fornecer capacidade, repartir requisições e ajustar o número de instâncias.",
  ],
  explanations: [
    ["Orquestração e capacidade dos contêineres", "ECS e EKS orquestram: decidem quais tarefas executam e quantas réplicas manter. Fargate e instâncias EC2 autogerenciadas são capacidade. O Fargate retira da equipe a escolha de servidores. Com instâncias EC2, a equipe escolhe o tipo, aplica patches e dimensiona."],
    ["Balanceamento e elasticidade", "O Elastic Load Balancing reparte as requisições entre alvos saudáveis. O EC2 Auto Scaling ajusta quantas instâncias existem. Os dois trabalham juntos: as instâncias que o Auto Scaling cria entram no balanceador e as encerradas saem dele."],
    ["Função ou servidor", "No Lambda, a equipe entrega o código e a AWS administra a infraestrutura. No EC2, a equipe controla o servidor e o sistema operacional, o que o sistema legado exige. O Lambda não substitui o EC2 nesse caso."],
    ["Famílias de instância", "Cada família combina CPU, memória, armazenamento e rede para um perfil de carga. Uso geral equilibra os recursos. Computação favorece CPU, memória favorece conjuntos de dados em memória e armazenamento favorece leitura e gravação em disco."],
    ["Por que ECS e não EKS aqui?", "O EKS também orquestra contêineres e combina com equipes que já operam Kubernetes. Neste cenário, a equipe não usa Kubernetes, e o ECS atende ao requisito sem essa tecnologia nova."],
  ],
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Tipos de instância do Amazon EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-types.html"],
    ["O que é o AWS Lambda", "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html"],
    ["O que é o Amazon ECS", "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html"],
    ["AWS Fargate com o Amazon ECS", "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html"],
    ["O que é o Amazon EKS", "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html"],
    ["O que é o Elastic Load Balancing", "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html"],
    ["O que é o Amazon EC2 Auto Scaling", "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html"],
  ],
};
