import { challengeSummary } from "../catalog.js";

// Resumo proposto para o catálogo (#138). O integrador registra esta entrada em catalog.js. Enquanto isso não ocorre,
// o módulo usa o próprio resumo; depois do registro, `challengeSummary` assume e o resumo abaixo fica só como referência.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const sharedResponsibilitySummary = {
  id: "clf-responsabilidade-compartilhada",
  version: 1,
  title: "Quem é responsável?",
  task: "2.1",
  secondaryTasks: [],
  domainId: "seguranca-conformidade",
  domain: "Segurança e conformidade",
  description: "Indique quem responde por cada tarefa de manutenção e segurança em EC2, RDS, Lambda e S3.",
  icon: ["categories", "security"],
  related: ["s:ec2", "s:rds", "s:lambda", "s:s3", "s:iam", "f:responsabilidade-compartilhada"],
};

const options = [
  { id: "aws", name: "AWS", icon: ["resources", "data-center"], facts: {} },
  { id: "cliente", name: "Cliente", icon: ["resources", "users"], facts: {} },
  { id: "compartilhada", name: "Compartilhada", icon: ["categories", "security"], facts: {} },
];

// Cada tarefa vira uma posição com um requisito próprio. `accepted` lista as respostas válidas.
// `why` traz o feedback de cada opção: a razão do acerto ou o erro conceitual. Nas compartilhadas, o feedback revela as duas partes.
const tasks = [
  {
    id: "ec2-fisico", code: "T01", service: "Amazon EC2", title: "Proteger o data center",
    description: "Proteger fisicamente o data center onde os servidores ficam.",
    layer: "instalações físicas", accepted: ["aws"],
    why: {
      aws: "Controle físico é herdado: a AWS protege as instalações e o ambiente. É segurança da nuvem.",
      cliente: "O cliente não opera as instalações. Esse controle é herdado da AWS (segurança da nuvem).",
      compartilhada: "Aqui há uma única camada, as instalações físicas, e ela é da AWS. Não há parte do cliente.",
    },
  },
  {
    id: "ec2-so-convidado", code: "T02", service: "Amazon EC2", title: "Atualizar o sistema operacional",
    description: "Instalar as atualizações de segurança do sistema operacional convidado das instâncias.",
    layer: "sistema operacional convidado", accepted: ["cliente"],
    why: {
      aws: "A AWS cuida do host e da virtualização, não do sistema operacional instalado na instância. No EC2 o cliente administra o sistema convidado e suas atualizações.",
      cliente: "No EC2 o sistema operacional convidado é do cliente: atualizações de segurança do sistema e dos pacotes. É segurança na nuvem.",
      compartilhada: "A tarefa cita só o sistema convidado, uma camada única que é do cliente. A AWS corrige o host, que é outra tarefa (T03).",
    },
  },
  {
    id: "ec2-correcoes", code: "T03", service: "Amazon EC2", title: "Gerenciar correções do ambiente",
    description: "Manter a infraestrutura e as instâncias protegidas contra falhas conhecidas, da infraestrutura até as aplicações.",
    layer: "infraestrutura, sistema convidado e aplicações", accepted: ["compartilhada"],
    why: {
      aws: "Falta a parte do cliente. Partes: AWS corrige a infraestrutura (host, virtualização). Cliente corrige o sistema convidado e as aplicações.",
      cliente: "Falta a parte da AWS. Partes: AWS corrige a infraestrutura (host, virtualização). Cliente corrige o sistema convidado e as aplicações.",
      compartilhada: "Compartilhada, com divisão concreta. Parte da AWS: corrigir a infraestrutura (host, virtualização). Parte do cliente: corrigir o sistema convidado e as aplicações. Cada lado age em uma camada diferente.",
    },
  },
  {
    id: "rds-so-host", code: "T04", service: "Amazon RDS", title: "Corrigir o SO do servidor do banco",
    description: "Corrigir o sistema operacional do servidor que hospeda o banco de dados (RDS padrão).",
    layer: "sistema operacional do host do banco", accepted: ["aws"],
    why: {
      aws: "No RDS padrão a AWS opera e atualiza o sistema operacional do host. É um serviço gerenciado.",
      cliente: "No RDS padrão o cliente não acessa o sistema operacional do host. Com o RDS Custom, o acesso e a divisão mudam, mas o exercício usa o RDS padrão.",
      compartilhada: "O sistema do host é uma única camada, operada pela AWS. A parte do cliente está em outras tarefas, como a janela de manutenção (T06).",
    },
  },
  {
    id: "rds-manutencao", code: "T05", service: "Amazon RDS", title: "Executar a manutenção do motor",
    description: "Aplicar na instância as correções do motor de banco de dados dentro da janela de manutenção que a equipe já configurou, com a atualização automática de versão secundária ativada.",
    layer: "manutenção do motor de banco de dados", accepted: ["aws"],
    why: {
      aws: "A AWS executa a manutenção do motor dentro da janela que a equipe já configurou (T06). Aqui o foco é quem executa.",
      cliente: "A execução da manutenção é da AWS. A parte do cliente é configurar a janela e a atualização automática (T06).",
      compartilhada: "A parte do cliente, escolher a janela e a atualização automática, já foi feita e está em T06. O que resta nesta tarefa é executar a manutenção, e isso é da AWS.",
    },
  },
  {
    id: "rds-janela", code: "T06", service: "Amazon RDS", title: "Configurar janela e atualização automática",
    description: "Definir a janela de manutenção e decidir se as atualizações menores automáticas do motor ficam ativas.",
    layer: "configuração do serviço", accepted: ["cliente"],
    why: {
      aws: "A AWS oferece o recurso, mas a escolha é do cliente. Gerenciado não significa que a AWS decide tudo.",
      cliente: "Janela e atualização menor automática são escolhas do cliente. Serviço gerenciado não elimina decisões de configuração.",
      compartilhada: "A AWS fornece a funcionalidade, mas a decisão de configurar é só do cliente. A execução da manutenção, que é da AWS, está em T05.",
    },
  },
  {
    id: "lambda-runtime", code: "T07", service: "AWS Lambda", title: "Manter o SO e a runtime atualizados",
    description: "Manter o sistema operacional e a runtime gerenciada da função atualizados (modo de atualização automático).",
    layer: "sistema operacional e runtime gerenciada", accepted: ["aws"],
    why: {
      aws: "Com runtime gerenciada no modo automático, o Lambda publica e aplica as atualizações. A responsabilidade muda com imagem de contêiner ou outro modo de atualização.",
      cliente: "No modo automático o cliente não atualiza a runtime. Com imagem de contêiner, ou no modo de atualização na mudança da função, a responsabilidade muda, mas essas não são as premissas.",
      compartilhada: "Sob as premissas (runtime gerenciada, modo automático) a camada é única e da AWS. Dependências do pacote são do cliente (T08).",
    },
  },
  {
    id: "lambda-dependencias", code: "T08", service: "AWS Lambda", title: "Corrigir uma biblioteca vulnerável",
    description: "Corrigir uma vulnerabilidade conhecida em uma biblioteca empacotada junto com o código da função.",
    layer: "dependências do pacote", accepted: ["cliente"],
    why: {
      aws: "A AWS atualiza a runtime gerenciada, não as bibliotecas que o cliente empacota. Mesmo sem servidores, o pacote é do cliente.",
      cliente: "As dependências empacotadas fazem parte do pacote do cliente. Ele atualiza a biblioteca e reimplanta a função.",
      compartilhada: "A runtime (AWS) e as dependências (cliente) são camadas distintas. Esta tarefa cita só as dependências do pacote, que são do cliente.",
    },
  },
  {
    id: "lambda-codigo-role", code: "T09", service: "AWS Lambda", title: "Código e permissões da função",
    description: "Escrever o código da função e conceder a ela só as permissões de que precisa (role de execução).",
    layer: "código e permissões", accepted: ["cliente"],
    why: {
      aws: "Serverless elimina a administração de servidores, não a responsabilidade pelo código nem pelas permissões concedidas à função.",
      cliente: "Código, configuração e permissões mínimas da role de execução são decisões do cliente. A AWS fornece o ambiente de execução.",
      compartilhada: "A AWS fornece o ambiente e o IAM como ferramenta, mas código e privilégios concedidos são do cliente. Não há parte da AWS nesta tarefa.",
    },
  },
  {
    id: "s3-infra", code: "T10", service: "Amazon S3", title: "Manter a infraestrutura de armazenamento",
    description: "Manter os discos e a infraestrutura onde os objetos são armazenados.",
    layer: "infraestrutura de armazenamento", accepted: ["aws"],
    why: {
      aws: "No S3, um serviço abstrato, a AWS opera a infraestrutura, o sistema operacional e a plataforma. O cliente usa o endpoint.",
      cliente: "O cliente não administra o armazenamento físico do S3. Ele usa o serviço pelo endpoint.",
      compartilhada: "A infraestrutura de armazenamento é uma única camada, da AWS. A parte do cliente no S3 está em acesso, dados e chaves (T11, T12).",
    },
  },
  {
    id: "s3-acesso", code: "T11", service: "Amazon S3", title: "Definir quem acessa os objetos",
    description: "Definir quem pode ler e gravar os objetos do bucket, com políticas e o bloqueio de acesso público.",
    layer: "acesso aos dados", accepted: ["cliente"],
    why: {
      aws: "A AWS disponibiliza os controles de acesso, mas a decisão de quem acessa os objetos é do cliente.",
      cliente: "Quem acessa os objetos é decisão do cliente: políticas, controles de acesso e bloqueio de acesso público. A AWS fornece os recursos.",
      compartilhada: "A AWS fornece os recursos, mas a decisão sobre o acesso é só do cliente. Ter o recurso disponível não é o mesmo que tomar a decisão.",
    },
  },
  {
    id: "s3-criptografia", code: "T12", service: "Amazon S3", title: "Criptografar os objetos em repouso",
    description: "Garantir que os objetos fiquem criptografados em repouso e escolher a chave quando houver um requisito próprio.",
    layer: "criptografia em repouso e chaves", accepted: ["cliente", "compartilhada"],
    why: {
      aws: "Falta a parte do cliente. Partes: AWS aplica criptografia de base aos objetos novos e opera o serviço. Cliente decide se mantém a chave padrão ou escolhe outra para cumprir um requisito próprio.",
      cliente: "Também válida: a documentação do S3 põe a criptografia entre as responsabilidades do cliente. Parte do cliente: escolhe o tipo e a chave. Parte da AWS: aplica SSE-S3 a todo objeto novo, uma camada de base que não pode ser desativada.",
      compartilhada: "Compartilhada, com divisão concreta. Parte da AWS: aplica por padrão criptografia de base aos objetos novos e opera o serviço. Parte do cliente: decide se mantém a chave padrão ou escolhe outra, conforme seus requisitos.",
    },
  },
];

const requirements = Object.fromEntries(tasks.map(({ code, layer }) => [code, {
  label: code,
  text: `A resposta atribui a camada "${layer}" a quem responde por ela, nas premissas do exercício.`,
}]));

const slots = tasks.map(({ id, code, service, title, description, accepted, why }) => ({
  id, title: `${service}: ${title}`, description, requirements: [code],
  assessments: Object.fromEntries(options.map(({ id: optionId }) => [optionId, {
    fails: accepted.includes(optionId) ? [] : [code],
    explanation: why[optionId],
  }])),
}));

export const sharedResponsibility = {
  ...(challengeSummary(sharedResponsibilitySummary.id) ?? sharedResponsibilitySummary),
  factsCheckedAt: "2026-12-11",
  taskDescription: "Entender o modelo de responsabilidade compartilhada da AWS",
  scenario: "A equipe de uma loja virtual fictícia opera quatro serviços: servidores no Amazon EC2, o banco de pedidos no Amazon RDS, a função de cálculo de frete no AWS Lambda e as fotos dos produtos no Amazon S3. Chegaram doze tarefas de manutenção, segurança e configuração. Para cada uma, indique quem responde por ela naquele serviço: a AWS, o cliente ou as duas partes, cada uma em uma camada diferente.",
  assumptions: [
    ["Segurança da nuvem e na nuvem", "A AWS responde pela segurança da nuvem: a infraestrutura que executa os serviços. O cliente responde pela segurança na nuvem: o que escolhe, instala, configura e armazena, na medida em que o serviço expõe."],
    ["Camada da tarefa", "Cada tarefa cita a camada. A resposta considera quem responde pela segurança dessa camada, não quem digita o comando."],
    ["Compartilhada", "Compartilhada significa uma divisão concreta: AWS e cliente agem em camadas diferentes da mesma tarefa. Não significa que os dois fazem a mesma coisa. A divisão é mostrada na correção."],
    ["Serviços", "EC2: instâncias comuns com sistema operacional escolhido pela equipe. RDS: instância padrão, não RDS Custom. Lambda: pacote .zip com runtime gerenciada suportada (não descontinuada), no modo de atualização automático, sem imagem de contêiner. S3: bucket de uso geral, com a criptografia de base aplicada pela AWS aos objetos novos."],
    ["Escopo", "É uma simulação conceitual do CLF-C02. Não é auditoria, teste de segurança nem implementação real."],
  ],
  layout: {
    kind: "cards", pieceUse: "reusable", choiceLabel: "Escolher quem responde", reuseNote: "Uma resposta pode ser usada em mais de uma tarefa.", title: "Atribua quem responde a cada tarefa", paletteTitle: "Quem responde?",
    paletteOrder: ["cliente", "compartilhada", "aws"],
  },
  slots, options, requirements,
  hints: [
    "Identifique a camada que a tarefa cita: instalações, hardware, virtualização, sistema operacional, aplicação, configuração ou dados.",
    "Quanto mais abstrato o serviço, mais camadas a AWS opera. Mesmo assim, dados, identidade, configuração e, no Lambda, código e dependências continuam com o cliente.",
  ],
  explanations: [
    ["Por que EC2, RDS, Lambda e S3 têm divisões diferentes?", "No EC2 o cliente administra o sistema convidado e o que roda nele. No RDS padrão a AWS opera o sistema do host e executa a manutenção, e o cliente configura janela, acesso e dados. No Lambda a AWS opera o sistema e a runtime gerenciada, e o cliente cuida do código, das dependências e das permissões. No S3 a AWS opera a infraestrutura, e o cliente decide acesso, classificação e chaves."],
    ["O que significa compartilhada?", "Em um controle compartilhado, a AWS cuida da infraestrutura e o cliente cuida da sua própria camada, em contextos diferentes. Gerenciar correções é um exemplo: a AWS corrige a infraestrutura e o cliente corrige o sistema convidado e as aplicações. As duas partes não fazem a mesma coisa."],
  ],
  references: [
    ["Modelo de responsabilidade compartilhada da AWS", "https://aws.amazon.com/compliance/shared-responsibility-model/"],
    ["Guia do exame CLF-C02, domínio 2", "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain2.html"],
    ["Segurança no Amazon EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-security.html"],
    ["Segurança no Amazon RDS", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.html"],
    ["Manutenção de instâncias do Amazon RDS", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html"],
    ["Segurança no AWS Lambda", "https://docs.aws.amazon.com/lambda/latest/dg/lambda-security.html"],
    ["Atualizações de runtime do Lambda e responsabilidade", "https://docs.aws.amazon.com/lambda/latest/dg/runtime-management-shared.html"],
    ["Descontinuação de runtime do Lambda", "https://docs.aws.amazon.com/lambda/latest/dg/runtime-support-policy.html"],
    ["Segurança no Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security.html"],
    ["Criptografia padrão no Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-encryption-faq.html"],
  ],
};
