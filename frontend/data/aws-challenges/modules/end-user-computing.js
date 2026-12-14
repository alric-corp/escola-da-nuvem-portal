import { challengeSummary } from "../catalog.js";

// Estação 3 da #154. Metadados para o registro pelo integrador; o módulo também roda isolado.
export const endUserComputingSummary = {
  id: "clf-computacao-para-usuario-final",
  version: 1,
  title: "Acesso remoto da equipe",
  task: "3.8",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Dê a cada grupo da loja o acesso certo: um desktop na nuvem, um só programa ou só um navegador.",
  icon: ["categories", "end-user"],
  related: ["s:workspaces", "s:workspaces-applications", "s:workspaces-secure-browser", "f:servicos-por-caso-de-uso"],
};

// Cada opção declara as três capacidades, mesmo quando falsas, para a matriz ficar legível no próprio módulo.
// O catálogo de ícones do portal não tem os ícones do WorkSpaces Applications e do Secure Browser: os dois usam o
// ícone oficial da categoria Computação para usuário final. Ícone novo exige reserva compartilhada.
function option(id, name, icon, facts) {
  return { id, name, icon, facts: { id, persistentDesktop: false, appStreaming: false, managedBrowser: false, ...facts } };
}

const options = [
  option("workspaces", "Amazon WorkSpaces", ["services", "workspaces"], { persistentDesktop: true }),
  option("workspaces-applications", "Amazon WorkSpaces Applications (AppStream 2.0)", ["categories", "end-user"], { appStreaming: true }),
  option("workspaces-secure-browser", "Amazon WorkSpaces Secure Browser", ["categories", "end-user"], { managedBrowser: true }),
  option("client-vpn", "AWS Client VPN", ["services", "client-vpn"], {}),
  option("ec2", "Amazon EC2", ["services", "ec2"], {}),
];

// O retorno de cada par posição × opção é próprio e só aparece depois de validar.
function requirement(label, text, feature, reasons) {
  return { label, text, checks: [[feature, "eq", true]], explain: ({ id }) => reasons[id] };
}

const requirements = {
  R1: requirement("R1", "A analista financeira usa um desktop Windows completo, só dela, que guarda programas, arquivos e ajustes de uma sessão para outra. O serviço é gerenciado pela AWS.", "persistentDesktop", {
    workspaces: "O Amazon WorkSpaces cria desktops virtuais na nuvem. No WorkSpaces Personal, o desktop é persistente e de uso exclusivo: programas, arquivos e ajustes continuam lá na sessão seguinte.",
    "workspaces-applications": "O Amazon WorkSpaces Applications transmite programas que a equipe prepara em imagens ou pacotes. A pasta pessoal guarda arquivos entre sessões, mas não há um desktop persistente só dela.",
    "workspaces-secure-browser": "O Amazon WorkSpaces Secure Browser entrega só um navegador isolado. A analista precisa de um desktop Windows completo.",
    "client-vpn": "O AWS Client VPN conecta o computador da analista à rede na AWS. O trabalho e os dados ficariam no computador dela.",
    ec2: "Uma instância do Amazon Elastic Compute Cloud (Amazon EC2) com Windows exigiria que a loja cuidasse do servidor, do sistema e do acesso remoto. O pedido é um desktop gerenciado pela AWS.",
  }),
  R2: requirement("R2", "Os vendedores das lojas físicas abrem um único programa Windows de vitrines pelo navegador, em notebooks de vários tipos, sem instalar o programa e sem receber um desktop inteiro.", "appStreaming", {
    workspaces: "O Amazon WorkSpaces entrega um desktop inteiro. Os vendedores precisam só de um programa.",
    "workspaces-applications": "O Amazon WorkSpaces Applications é um serviço gerenciado de streaming de aplicativos: o programa roda na AWS e aparece em um navegador compatível com HTML5; os dados não ficam no aparelho.",
    "workspaces-secure-browser": "O WorkSpaces Secure Browser executa só um navegador. Um programa Windows de desktop não roda nele.",
    "client-vpn": "Com a rede privada virtual (VPN), cada notebook ainda precisaria instalar e executar o programa.",
    ec2: "Um servidor EC2 com área de trabalho remota mostraria um desktop inteiro, e a loja teria de montar e manter o acesso.",
  }),
  R3: requirement("R3", "A empresa de entregas parceira só usa o portal web interno de pedidos. Ela recebe só um navegador isolado na AWS, sem programa cliente no computador, sem entrar na rede da loja e sem imagem de navegador para a equipe criar e manter.", "managedBrowser", {
    workspaces: "O WorkSpaces daria ao parceiro um desktop inteiro. O pedido é só um navegador para o portal.",
    "workspaces-applications": "O WorkSpaces Applications pode transmitir um navegador, mas a equipe teria de criar e manter a imagem com o Chrome. É a alternativa que a AWS indica a quem não é cliente do Secure Browser.",
    "workspaces-secure-browser": "O Amazon WorkSpaces Secure Browser é um navegador hospedado e gerenciado. As páginas chegam ao navegador do parceiro, enquanto o navegador real fica isolado na AWS, sem VPN nem programa cliente.",
    "client-vpn": "A VPN exige um programa cliente no computador e coloca o dispositivo na rede da loja.",
    ec2: "Um servidor EC2 para navegação remota exigiria que a loja cuidasse do sistema, do navegador e do acesso.",
  }),
};

const slots = [
  { id: "desktop", title: "Analista", description: "R1 · O mesmo desktop todo dia.", requirements: ["R1"] },
  { id: "programa", title: "Vendas", description: "R2 · Só um programa na web.", requirements: ["R2"] },
  { id: "navegador", title: "Parceiro", description: "R3 · Só o portal web, isolado.", requirements: ["R3"] },
];

export const endUserComputing = {
  ...(challengeSummary(endUserComputingSummary.id) ?? endUserComputingSummary),
  factsCheckedAt: "2026-12-13",
  taskDescription: "Identificar serviços que levam desktops e programas aos usuários finais.",
  scenario: "A loja tem pessoas trabalhando longe do escritório: uma analista financeira em casa, vendedores nas lojas físicas e uma empresa de entregas parceira. Cada grupo precisa de um tipo de acesso, sem guardar dados da loja nos próprios dispositivos.",
  assumptions: [
    ["Conta da loja", "Todos os serviços da paleta estão disponíveis na conta da loja, que já é cliente deles."],
    ["Dispositivos", "Os dispositivos das pessoas acessam a internet. A loja não quer administrar servidores de acesso remoto."],
    ["Montagem", "Uma peça da paleta pode ocupar mais de uma posição."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram",
    title: "Monte o acesso de cada grupo",
    diagramLabel: "Do desktop completo ao navegador isolado",
    paletteTitle: "Serviços AWS",
    paletteOrder: ["client-vpn", "workspaces-secure-browser", "ec2", "workspaces", "workspaces-applications"],
    steps: [
      { slot: "desktop" },
      { slot: "programa" },
      { slot: "navegador" },
    ],
  },
  options,
  slots,
  requirements,
  hints: [
    "Compare o que cada grupo recebe: um desktop, um só programa ou só páginas web.",
    "Veja se algum dado ficaria no aparelho da pessoa.",
  ],
  explanations: [
    ["Desktop, programa ou navegador", "O WorkSpaces entrega desktops: o Personal é persistente e exclusivo, e o Pools não é persistente. O WorkSpaces Applications transmite programas de uma frota gerenciada. O Secure Browser entrega só um navegador isolado para sites e aplicações web."],
    ["Nomes e novos clientes", "O guia CLF-C02 ainda usa Amazon AppStream 2.0, hoje Amazon WorkSpaces Applications. Desde 29/10/2026, o WorkSpaces Secure Browser não aceita novos clientes; quem já usa continua normalmente."],
    ["Para novos projetos", "A AWS indica o WorkSpaces Applications com uma imagem do Chrome mantida pela empresa, que oferece o mesmo isolamento por streaming de pixels, ou um navegador corporativo seguro de parceiro."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Pasta pessoal", "No WorkSpaces Applications, os arquivos da pasta pessoal ficam em um bucket do S3 e voltam nas sessões seguintes."],
      ["Controles do navegador", "No Secure Browser, a equipe define políticas para envio de arquivos, copiar e colar e impressão no aparelho local."],
      ["Máquina virtual ou serviço de acesso?", "Uma instância EC2 é a própria máquina virtual. Os serviços de computação para usuário final levam a tela até a pessoa, sem a empresa montar esse acesso."],
    ],
  },
  references: [
    ["Guia CLF-C02 · domínio 3", "https://docs.aws.amazon.com/pt_br/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain3.html"],
    ["Guia do WorkSpaces", "https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html"],
    ["Guia do WorkSpaces Applications", "https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html"],
    ["Nome atual do AppStream 2.0", "https://aws.amazon.com/workspaces/applications/"],
    ["Frotas do WorkSpaces Applications", "https://docs.aws.amazon.com/appstream2/latest/developerguide/fleet-type.html"],
    ["Pasta pessoal (home folder)", "https://docs.aws.amazon.com/appstream2/latest/developerguide/home-folders.html"],
    ["Perguntas sobre o Secure Browser", "https://aws.amazon.com/workspaces/secure-browser/faqs/"],
    ["Secure Browser e novos clientes", "https://docs.aws.amazon.com/workspaces-web/latest/adminguide/workspaces-secure-browser-maintenance-mode.html"],
    ["O que é o Client VPN", "https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/what-is.html"],
    ["O que é o Amazon EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html"],
  ],
};
