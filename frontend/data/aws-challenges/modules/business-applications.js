import { challengeSummary } from "../catalog.js";

// Estação 2 da #154. Metadados para o registro pelo integrador; o módulo também roda isolado.
export const businessApplicationsSummary = {
  id: "clf-aplicativos-de-negocios",
  version: 1,
  title: "Voz, chat e e-mail",
  task: "3.8",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Atenda as ligações e as conversas da loja e confirme cada pedido por e-mail.",
  icon: ["categories", "business"],
  related: ["s:connect", "s:ses", "f:servicos-por-caso-de-uso"],
};

// Cada opção declara as três capacidades, mesmo quando falsas, para a matriz ficar legível no próprio módulo.
function option(id, name, icon, facts) {
  return { id, name, icon, facts: { id, smtpEmail: false, voiceCenter: false, chatCenter: false, ...facts } };
}

const options = [
  option("connect", "Amazon Connect Customer", ["services", "connect"], { voiceCenter: true, chatCenter: true }),
  option("ses", "Amazon SES", ["services", "ses"], { smtpEmail: true }),
  option("sns", "Amazon SNS", ["services", "sns"], {}),
  option("lex", "Amazon Lex", ["services", "lex"], {}),
  option("direct-connect", "AWS Direct Connect", ["services", "direct-connect"], {}),
];

// O retorno de cada par posição × opção é próprio e só aparece depois de validar.
function requirement(label, text, feature, reasons) {
  return { label, text, checks: [[feature, "eq", true]], explain: ({ id }) => reasons[id] };
}

const requirements = {
  R1: requirement("R1", "O sistema de pedidos já envia e-mails pelo protocolo SMTP (Simple Mail Transfer Protocol). A loja quer trocar só o serviço de envio e mandar a cada cliente a confirmação do pedido, com o endereço do domínio da loja.", "smtpEmail", {
    connect: "O Amazon Connect Customer organiza o atendimento em canais como voz e chat. Ele não oferece a interface SMTP que o sistema de pedidos usa para mandar a confirmação.",
    ses: "O Amazon Simple Email Service (Amazon SES) envia e recebe e-mails com os endereços e domínios da própria empresa. O sistema pode usar a interface SMTP do SES ou a API.",
    sns: "O Amazon Simple Notification Service (Amazon SNS) entrega a mensagem de um tópico aos assinantes. Cada endereço precisa confirmar a assinatura, o corpo do e-mail não é ajustável e não há interface SMTP.",
    lex: "O Amazon Lex cria conversas automáticas por voz e texto. Ele não envia os e-mails do sistema de pedidos.",
    "direct-connect": "O AWS Direct Connect é uma conexão de rede dedicada entre um local da empresa e a AWS. Ele não envia e-mails.",
  }),
  R2: requirement("R2", "Quem liga para o número da loja ouve um menu de voz, escolhe o assunto e entra na fila dos agentes, que trabalham de casa pelo navegador.", "voiceCenter", {
    connect: "O Amazon Connect Customer é a central de atendimento na nuvem. Os fluxos tocam mensagens, recebem a escolha do cliente e transferem a ligação para a fila. Os agentes usam o painel de contato (CCP) no navegador.",
    ses: "O Amazon SES envia e recebe e-mails. Ele não atende ligações.",
    sns: "O Amazon SNS envia notificações, como mensagens de texto (SMS). Ele não recebe ligações nem as distribui a agentes.",
    lex: "O Amazon Lex pode conduzir a conversa por voz dentro de um fluxo de atendimento. Sozinho, ele não fornece número de telefone, filas nem agentes.",
    "direct-connect": "Apesar do nome, o AWS Direct Connect não é uma central de atendimento. Ele liga a rede de um local da empresa à AWS por uma conexão dedicada.",
  }),
  R3: requirement("R3", "Quem abre o chat do site é atendido pelos mesmos fluxos e agentes da ligação, sem uma segunda central para a equipe operar.", "chatCenter", {
    connect: "No Amazon Connect Customer, o chat reaproveita os fluxos criados para voz, e os agentes usam uma só interface para voz, chat e tarefas. Não há uma segunda central para operar.",
    ses: "O Amazon SES trata e-mails. Uma conversa ao vivo com os agentes exige a central de atendimento.",
    sns: "O Amazon SNS publica mensagens para os assinantes de um tópico. Ele não mantém uma conversa entre cliente e agente.",
    lex: "Um robô do Amazon Lex pode responder no chat por texto. Ele não passa a conversa aos agentes da ligação.",
    "direct-connect": "O AWS Direct Connect trata de conectividade de rede. Ele não oferece chat aos clientes.",
  }),
};

const slots = [
  { id: "email", title: "E-mail do pedido", description: "R1 · Avisar cada compra por e-mail.", requirements: ["R1"] },
  { id: "ligacao", title: "Ligação", description: "R2 · Menu de voz, fila e agente.", requirements: ["R2"] },
  { id: "chat", title: "Chat do site", description: "R3 · Os mesmos agentes da voz.", requirements: ["R3"] },
];

export const businessApplications = {
  ...(challengeSummary(businessApplicationsSummary.id) ?? businessApplicationsSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Escolher o serviço adequado para necessidades de aplicações de negócios.",
  scenario: "Um cliente compra no site da loja e recebe a confirmação por e-mail. Depois quer mudar o endereço de entrega: primeiro liga para a loja e, mais tarde, continua pelo chat do site.",
  assumptions: [
    ["Atendimento", "Os agentes trabalham de casa, com computador, navegador e fone de ouvido. A loja não quer comprar nem manter uma central telefônica própria."],
    ["Domínio", "A loja controla o próprio domínio de internet e pode comprovar que é dona dele."],
    ["Montagem", "Uma peça da paleta pode ocupar mais de uma posição."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram",
    title: "Monte os contatos do cliente",
    diagramLabel: "Contatos de um cliente depois da compra",
    paletteTitle: "Serviços AWS",
    paletteOrder: ["sns", "connect", "direct-connect", "ses", "lex"],
    steps: [
      { title: "Compra", description: "O cliente faz um pedido no site." },
      { slot: "email" },
      { slot: "ligacao" },
      { slot: "chat" },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Separe o que o sistema envia sozinho do que exige uma pessoa.",
    "Veja se voz e chat usam os mesmos agentes.",
  ],
  explanations: [
    ["Voz, chat e e-mail", "O Amazon Connect Customer reúne canais como voz e chat nos mesmos fluxos e agentes. O Amazon SES envia o e-mail que o sistema gera, por SMTP ou pela API, com o domínio da empresa."],
    ["SES ou SNS?", "O SNS distribui uma mensagem aos assinantes de um tópico, que confirmam a assinatura; serve para avisos e alertas. O SES envia um e-mail a cada pessoa, como o aviso de um pedido."],
    ["Nomes no guia", "O guia CLF-C02 cita o Amazon Connect. Hoje a central se chama Amazon Connect Customer, e Amazon Connect passou a nomear um conjunto de soluções."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Robôs na central", "Um fluxo do Connect Customer pode usar um robô do Amazon Lex para entender o assunto antes de passar o contato à fila."],
      ["Remetente verificado", "No SES, o remetente usa um endereço ou um domínio verificado. A loja comprova que é dona do domínio antes de enviar."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["O que é o Connect Customer", "https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html"],
    ["Chat no Connect Customer", "https://docs.aws.amazon.com/connect/latest/adminguide/web-and-mobile-chat.html"],
    ["Entrada do cliente no fluxo", "https://docs.aws.amazon.com/connect/latest/adminguide/get-customer-input.html"],
    ["Painel de contato (CCP)", "https://docs.aws.amazon.com/connect/latest/adminguide/amazon-connect-contact-control-panel.html"],
    ["O que é o Amazon SES", "https://docs.aws.amazon.com/ses/latest/dg/Welcome.html"],
    ["SMTP no Amazon SES", "https://docs.aws.amazon.com/ses/latest/dg/send-email-smtp.html"],
    ["E-mail no Amazon SNS", "https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html"],
    ["O que é o Amazon Lex V2", "https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html"],
    ["O que é o Direct Connect", "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html"],
  ],
};
