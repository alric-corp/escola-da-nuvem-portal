import { challengeSummary } from "../catalog.js";

// Estação 4 da #154. Metadados para o registro pelo integrador; o módulo também roda isolado.
export const frontendIotSummary = {
  id: "clf-frontend-e-iot",
  version: 1,
  title: "Do sensor ao painel",
  task: "3.8",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Conecte os sensores das geladeiras e publique o painel web da equipe a cada alteração.",
  icon: ["categories", "iot"],
  related: ["s:iot-core", "s:amplify", "f:servicos-por-caso-de-uso"],
};

// Cada opção declara as duas capacidades, mesmo quando falsas, para a matriz ficar legível no próprio módulo.
function option(id, name, icon, facts) {
  return { id, name, icon, facts: { id, deviceMessaging: false, frontendHosting: false, ...facts } };
}

const options = [
  option("amplify", "AWS Amplify", ["services", "amplify"], { frontendHosting: true }),
  option("iot-core", "AWS IoT Core", ["services", "iot-core"], { deviceMessaging: true }),
  option("s3", "Amazon S3", ["services", "s3"], {}),
  option("cloudfront", "Amazon CloudFront", ["services", "cloudfront"], {}),
  option("kinesis", "Amazon Kinesis Data Streams", ["services", "kinesis"], {}),
];

// O retorno de cada par posição × opção é próprio e só aparece depois de validar.
function requirement(label, text, feature, reasons) {
  return { label, text, checks: [[feature, "eq", true]], explain: ({ id }) => reasons[id] };
}

const requirements = {
  R1: requirement("R1", "Cada sensor se conecta com um certificado próprio e publica a temperatura pelo protocolo MQTT (Message Queuing Telemetry Transport) a cada minuto. Regras levam as leituras a outros serviços da AWS.", "deviceMessaging", {
    amplify: "O AWS Amplify publica e hospeda aplicações web. Ele não conecta sensores nem recebe mensagens MQTT.",
    "iot-core": "O AWS IoT Core conecta dispositivos à nuvem: o gateway e o agente de mensagens (message broker) aceitam MQTT, certificados X.509 autenticam cada sensor e regras levam as mensagens a serviços como DynamoDB, S3, Lambda e Kinesis.",
    s3: "Um bucket do Amazon Simple Storage Service (Amazon S3) guarda objetos. Ele não mantém conexões MQTT com os sensores.",
    cloudfront: "O Amazon CloudFront distribui conteúdo web pelos pontos de presença (edge locations). Ele não recebe a telemetria dos sensores.",
    kinesis: "O Amazon Kinesis Data Streams coleta e processa grandes fluxos de registros em tempo real. Ele não aceita conexões MQTT nem autentica cada sensor por certificado; uma regra do IoT Core pode enviar as leituras a ele.",
  }),
  R2: requirement("R2", "O painel é uma aplicação Next.js em um repositório GitHub. A cada alteração na branch principal, o serviço faz o build, publica o painel em hospedagem gerenciada e renderiza no servidor (SSR) as páginas que precisam disso.", "frontendHosting", {
    amplify: "O AWS Amplify detecta o framework, faz o build e hospeda o site. Com o repositório GitHub conectado, publica a cada push e oferece renderização no servidor (SSR).",
    "iot-core": "O AWS IoT Core troca mensagens com dispositivos. Ele não faz o build nem hospeda o painel.",
    s3: "Um site estático no Amazon S3 tem páginas com conteúdo estático e, no máximo, scripts que rodam no navegador. O S3 não se conecta ao repositório, não faz o build nem renderiza no servidor.",
    cloudfront: "O Amazon CloudFront acelera a entrega de conteúdo por uma rede de entrega de conteúdo (CDN). Ele não faz o build nem publica a partir do repositório.",
    kinesis: "O Amazon Kinesis Data Streams processa fluxos de dados. Ele não publica o painel web.",
  }),
};

const slots = [
  { id: "sensores", title: "Cada sensor", description: "R1 · Conectar e receber leituras.", requirements: ["R1"] },
  { id: "painel", title: "Painel web", description: "R2 · Publicar cada versão.", requirements: ["R2"] },
];

export const frontendIot = {
  ...(challengeSummary(frontendIotSummary.id) ?? frontendIotSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Identificar serviços de frontend web e de dispositivos da Internet das Coisas (IoT).",
  scenario: "A loja quer acompanhar a temperatura das geladeiras de bebidas das lojas físicas. Os sensores enviam as leituras para a nuvem, e a equipe de operações consulta um painel web novo, mantido pela equipe de produto.",
  assumptions: [
    ["Lojas físicas", "Cada geladeira tem um sensor de temperatura com acesso à internet."],
    ["Painel", "A equipe de produto mantém o código do painel em um repositório GitHub e não quer configurar servidores."],
    ["Montagem", "Uma peça da paleta pode ocupar mais de uma posição."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram",
    title: "Monte o caminho das leituras",
    diagramLabel: "Das geladeiras ao painel da equipe",
    paletteTitle: "Serviços AWS",
    paletteOrder: ["s3", "amplify", "kinesis", "cloudfront", "iot-core"],
    steps: [
      { slot: "sensores" },
      { title: "Leituras", description: "Prontas para uso." },
      { slot: "painel" },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Separe o que fala com os sensores do que publica páginas web.",
    "Procure quem publica direto do código, sem você montar cada etapa.",
  ],
  explanations: [
    ["Sensores e frontend", "O IoT Core cuida da conexão e das mensagens dos dispositivos. O Amplify cuida do build, da publicação e da hospedagem da aplicação web. Cada um resolve um problema e pode ser usado sem o outro."],
    ["Onde entram S3, CloudFront e Kinesis", "O S3 guarda objetos e pode servir um site estático. O CloudFront acelera a entrega de conteúdo. O Kinesis Data Streams processa fluxos de dados, inclusive leituras que uma regra do IoT Core encaminhe."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Onde fica o código", "O Amplify publica a partir de repositórios no GitHub ou no GitLab, a cada push."],
      ["Regras do IoT Core", "Uma regra pode gravar a leitura no DynamoDB, salvar um arquivo no S3, chamar uma função Lambda ou enviar a mensagem ao Kinesis."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["O que é o AWS Amplify", "https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html"],
    ["O que é o AWS IoT Core", "https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html"],
    ["Regras do AWS IoT", "https://docs.aws.amazon.com/iot/latest/developerguide/iot-rules.html"],
    ["Identidade por X.509", "https://docs.aws.amazon.com/iot/latest/developerguide/x509-client-certs.html"],
    ["O que é o Kinesis Data Streams", "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"],
    ["Sites estáticos no Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html"],
    ["O que é o Amazon CloudFront", "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html"],
  ],
};
