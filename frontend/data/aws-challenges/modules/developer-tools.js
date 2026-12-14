import { challengeSummary } from "../catalog.js";

// Estação 1 da #154. Metadados para o registro pelo integrador; o módulo também roda isolado.
export const developerToolsSummary = {
  id: "clf-ferramentas-do-desenvolvedor",
  version: 1,
  title: "Do código ao site em uso",
  task: "3.8",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Teste cada alteração, conduza a publicação e descubra onde o checkout da loja ficou lento.",
  icon: ["categories", "developer-tools"],
  related: ["s:codebuild", "s:codepipeline", "s:x-ray", "f:servicos-por-caso-de-uso"],
};

// Cada opção declara as três capacidades, mesmo quando falsas, para a matriz ficar legível no próprio módulo.
function option(id, name, icon, facts) {
  return { id, name, icon, facts: { id, managedBuild: false, releaseStages: false, requestTracing: false, ...facts } };
}

const options = [
  option("codebuild", "AWS CodeBuild", ["services", "codebuild"], { managedBuild: true }),
  option("codepipeline", "AWS CodePipeline", ["services", "codepipeline"], { releaseStages: true }),
  option("x-ray", "AWS X-Ray", ["services", "x-ray"], { requestTracing: true }),
  option("cloudwatch", "Amazon CloudWatch", ["services", "cloudwatch"], {}),
  option("cloudtrail", "AWS CloudTrail", ["services", "cloudtrail"], {}),
];

// O retorno de cada par posição × opção é próprio e só aparece depois de validar.
function requirement(label, text, feature, reasons) {
  return { label, text, checks: [[feature, "eq", true]], explain: ({ id }) => reasons[id] };
}

const requirements = {
  R1: requirement("R1", "Cada alteração enviada ao repositório é compilada e testada em um ambiente de build gerenciado, que gera o pacote da versão. A equipe não quer manter servidores de build.", "managedBuild", {
    codebuild: "O AWS CodeBuild é um serviço de build gerenciado: compila o código, roda os testes e gera o pacote pronto para implantar. A equipe não mantém servidores de build.",
    codepipeline: "O AWS CodePipeline organiza os estágios e chama uma ação para compilar e testar. Até a ação de comandos (Commands) roda na computação gerenciada do CodeBuild, o serviço de build.",
    "x-ray": "O AWS X-Ray analisa as requisições que o site já atende. Ele não compila nem testa o código antes da publicação.",
    cloudwatch: "O Amazon CloudWatch coleta métricas e registros (logs), inclusive de builds. Ele acompanha a execução, mas não compila nem testa.",
    cloudtrail: "O AWS CloudTrail registra as ações feitas na conta, como quem iniciou um build. Ele não compila nem executa testes.",
  }),
  R2: requirement("R2", "A versão aprovada percorre estágios em ordem, da origem à implantação, com uma aprovação manual antes da produção. A equipe vê em que estágio cada execução está.", "releaseStages", {
    codebuild: "O AWS CodeBuild executa um build e mostra o resultado dele. A ordem dos estágios, com a aprovação manual, fica em um serviço de pipeline.",
    codepipeline: "O AWS CodePipeline modela, mostra e automatiza as etapas de uma liberação. A ação de aprovação para a execução no estágio até alguém aprovar; se alguém rejeitar, a execução não segue.",
    "x-ray": "O AWS X-Ray mostra as requisições depois que o site está no ar. Ele não define a ordem dos estágios de uma liberação.",
    cloudwatch: "O Amazon CloudWatch pode alertar sobre uma falha durante a entrega. Ele não define os estágios nem a aprovação manual.",
    cloudtrail: "O AWS CloudTrail registra quem aprovou ou alterou algo na conta. Ele não organiza os estágios da liberação.",
  }),
  R3: requirement("R3", "Depois da publicação, parte das compras ficou lenta. A equipe quer seguir o caminho de cada compra pela interface de programação (API), pelas funções e pelo banco e ver o trecho que mais demorou.", "requestTracing", {
    codebuild: "O AWS CodeBuild atua antes da publicação, no build e nos testes. Ele não acompanha as compras dos clientes.",
    codepipeline: "O AWS CodePipeline mostra o andamento da entrega. Depois que o site está no ar, ele não acompanha as requisições.",
    "x-ray": "O AWS X-Ray coleta dados das requisições que o site atende. O mapa e os traços mostram cada trecho, com tempo e erros, e ajudam a achar o gargalo.",
    cloudwatch: "O Amazon CloudWatch mostra métricas, logs e alarmes, como a alta no tempo de resposta. O console dele mostra o mapa do X-Ray, mas quem coleta os traços de cada requisição é o X-Ray.",
    cloudtrail: "O AWS CloudTrail registra as chamadas às APIs da AWS feitas na conta. Ele não mede o tempo de cada trecho de uma compra.",
  }),
};

// Títulos e descrições curtos: a 320 px com texto a 200%, o cartão da posição tem cerca de 140 px de largura útil.
const slots = [
  { id: "build", title: "Build e testes", description: "R1 · Compilar e testar a versão.", requirements: ["R1"] },
  { id: "entrega", title: "Entrega", description: "R2 · Etapas em ordem, com aceite.", requirements: ["R2"] },
  { id: "lentidao", title: "Site lento", description: "R3 · Achar o trecho mais lento.", requirements: ["R3"] },
];

export const developerTools = {
  ...(challengeSummary(developerToolsSummary.id) ?? developerToolsSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Identificar ferramentas para desenvolver, implantar e investigar aplicações.",
  scenario: "A equipe de software da loja publica o site várias vezes por semana. Ela quer testar cada alteração, publicar com segurança e descobrir por que o checkout ficou lento depois da última versão.",
  assumptions: [
    ["Código", "O código fica em um repositório Git ligado à conta da loja. A equipe prefere serviços gerenciados."],
    ["Instrumentação", "A interface de programação (API) do checkout e as funções que ela chama já registram dados de cada requisição com OpenTelemetry."],
    ["Uso independente", "Cada ferramenta funciona sozinha. Usar as três juntas é uma escolha desta loja, não uma exigência."],
    ["Montagem", "Uma peça da paleta pode ocupar mais de uma posição."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram",
    title: "Monte a jornada da versão",
    diagramLabel: "Da alteração no código ao site em uso",
    paletteTitle: "Serviços AWS",
    paletteOrder: ["x-ray", "codebuild", "cloudtrail", "codepipeline", "cloudwatch"],
    steps: [
      { slot: "build" },
      { slot: "entrega" },
      { title: "Site no ar", description: "Clientes fazem compras." },
      { slot: "lentidao" },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Separe o que vem antes de publicar do que ocorre com o site em uso.",
    "O serviço faz uma etapa, ordena as etapas ou observa o uso do site?",
  ],
  explanations: [
    ["Executar, coordenar e observar", "O CodeBuild executa um trabalho: compilar e testar. O CodePipeline coordena a ordem dos estágios e mostra o andamento. O X-Ray observa o site em uso e mostra o caminho de cada requisição."],
    ["Uso independente", "Um projeto do CodeBuild pode rodar sem pipeline. Uma pipeline pode usar outros provedores de build e de implantação. O X-Ray rastreia o site qualquer que seja a forma de publicação."],
    ["Métricas, auditoria e traços", "O CloudWatch acompanha métricas, logs e alarmes. O CloudTrail registra quem fez cada ação na conta. O X-Ray segue uma requisição de ponta a ponta."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Arquivo buildspec", "No CodeBuild, o buildspec lista os comandos de cada fase do build, como instalar pacotes, testar e empacotar."],
      ["Aprovação manual", "A ação de aprovação para a pipeline no ponto escolhido. Se ninguém responder em sete dias, a ação falha."],
      ["SDKs do X-Ray", "Desde 25/02/2026, os kits de desenvolvimento de software (SDKs) e o daemon do X-Ray recebem só correções de segurança. A AWS recomenda usar OpenTelemetry e enviar os traços ao X-Ray, que segue disponível."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["O que é o AWS CodeBuild", "https://docs.aws.amazon.com/codebuild/latest/userguide/welcome.html"],
    ["Referência do buildspec", "https://docs.aws.amazon.com/codebuild/latest/userguide/build-spec-ref.html"],
    ["O que é o AWS CodePipeline", "https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html"],
    ["Aprovação no CodePipeline", "https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html"],
    ["Ação de comandos do CodePipeline", "https://docs.aws.amazon.com/codepipeline/latest/userguide/action-reference-Commands.html"],
    ["O que é o AWS X-Ray", "https://docs.aws.amazon.com/xray/latest/devguide/aws-xray.html"],
    ["Mapa de traços do X-Ray", "https://docs.aws.amazon.com/xray/latest/devguide/xray-console-servicemap.html"],
    ["SDKs e daemon do X-Ray", "https://docs.aws.amazon.com/xray/latest/devguide/xray-sdk-daemon-timeline.html"],
    ["O que é o Amazon CloudWatch", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html"],
    ["O que é o AWS CloudTrail", "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html"],
  ],
};
