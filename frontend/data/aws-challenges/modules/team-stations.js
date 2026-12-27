import { challengeSummary } from "../catalog.js";

// Desafio da #154 (tarefa 3.8): um ID, uma rota e uma versão, com quatro estações. O conteúdo vem do rascunho da Claude Code OP 4
// (quatro módulos, 55 pares requisito × escolha), reunido aqui. O integrador registra este resumo em catalog.js.
// Enquanto isso não ocorre, o módulo usa o próprio resumo; depois do registro, `challengeSummary` assume.
// shortcut: duplicação temporária do resumo, remover com o registro no catálogo.
export const teamStationsSummary = {
  id: "clf-ferramentas-da-equipe",
  version: 1,
  title: "Serviços das equipes da loja",
  task: "3.8",
  secondaryTasks: [],
  domainId: "tecnologia-servicos",
  domain: "Tecnologia e serviços da nuvem",
  description: "Escolha o serviço para quatro equipes da loja: entrega do software, atendimento, acesso remoto e sensores com painel.",
  icon: ["categories", "developer-tools"],
  related: [
    "s:codebuild", "s:codepipeline", "s:x-ray", "s:connect", "s:ses", "s:workspaces", "s:workspaces-applications",
    "s:workspaces-secure-browser", "s:iot-core", "s:amplify", "f:servicos-por-caso-de-uso",
  ],
};

// Cada serviço da paleta: o que ele faz (usado no retorno quando a posição é de outra estação) e as capacidades que tem.
// Toda capacidade não citada vale falso, para a matriz ficar legível.
const features = [
  "managedBuild", "releaseStages", "requestTracing", "smtpEmail", "voiceCenter", "chatCenter", "persistentDesktop",
  "appStreaming", "managedBrowser", "deviceMessaging", "frontendHosting",
];
function option(id, name, icon, does, has = []) {
  return { id, name, icon, facts: { id, does, ...Object.fromEntries(features.map((feature) => [feature, has.includes(feature)])) } };
}

// O catálogo de ícones do portal não tem os ícones do WorkSpaces Applications e do Secure Browser: os dois usam o ícone
// oficial da categoria Computação para usuário final. Ícone novo exige reserva compartilhada.
const options = [
  option("codebuild", "AWS CodeBuild", ["services", "codebuild"], "compila e testa código em um ambiente de build gerenciado", ["managedBuild"]),
  option("codepipeline", "AWS CodePipeline", ["services", "codepipeline"], "organiza os estágios de uma liberação de software", ["releaseStages"]),
  option("x-ray", "AWS X-Ray", ["services", "x-ray"], "mostra o caminho de cada requisição de uma aplicação em uso", ["requestTracing"]),
  option("cloudwatch", "Amazon CloudWatch", ["services", "cloudwatch"], "reúne métricas, logs e alarmes"),
  option("cloudtrail", "AWS CloudTrail", ["services", "cloudtrail"], "registra as ações feitas na conta"),
  option("connect", "Amazon Connect Customer", ["services", "connect"], "é a central de atendimento na nuvem, com voz e chat", ["voiceCenter", "chatCenter"]),
  option("ses", "Amazon SES", ["services", "ses"], "envia e recebe e-mails com o domínio da empresa", ["smtpEmail"]),
  option("sns", "Amazon SNS", ["services", "sns"], "entrega a mensagem de um tópico aos assinantes"),
  option("lex", "Amazon Lex", ["services", "lex"], "cria conversas automáticas por voz e texto"),
  option("direct-connect", "AWS Direct Connect", ["services", "direct-connect"], "liga a rede de um local da empresa à AWS por uma conexão dedicada"),
  option("workspaces", "Amazon WorkSpaces", ["services", "workspaces"], "entrega desktops virtuais na nuvem", ["persistentDesktop"]),
  option("workspaces-applications", "Amazon WorkSpaces Applications (AppStream 2.0)", ["categories", "end-user"], "transmite programas para o navegador ou para um cliente", ["appStreaming"]),
  option("workspaces-secure-browser", "Amazon WorkSpaces Secure Browser", ["categories", "end-user"], "entrega só um navegador hospedado e isolado", ["managedBrowser"]),
  option("client-vpn", "AWS Client VPN", ["services", "client-vpn"], "conecta o computador de uma pessoa a uma rede na AWS"),
  option("ec2", "Amazon EC2", ["services", "ec2"], "oferece servidores virtuais que a empresa administra"),
  option("amplify", "AWS Amplify", ["services", "amplify"], "faz o build e hospeda aplicações web a partir do repositório", ["frontendHosting"]),
  option("iot-core", "AWS IoT Core", ["services", "iot-core"], "conecta dispositivos à nuvem e recebe as mensagens deles", ["deviceMessaging"]),
  option("s3", "Amazon S3", ["services", "s3"], "guarda objetos e pode servir um site estático"),
  option("cloudfront", "Amazon CloudFront", ["services", "cloudfront"], "acelera a entrega de conteúdo por uma rede de entrega (CDN)"),
  option("kinesis", "Amazon Kinesis Data Streams", ["services", "kinesis"], "processa fluxos de registros em tempo real"),
];

// Cada requisito: a capacidade que decide, a necessidade em poucas palavras e o retorno das cinco opções da própria estação.
// O retorno de cada par posição × opção só aparece depois de validar. Uma opção de outra estação recebe o retorno geral.
function requirement(label, text, feature, need, reasons) {
  return {
    label, text, checks: [[feature, "eq", true]],
    explain: ({ id, does }) => reasons[id] ?? `${options.find((item) => item.id === id).name} ${does}. A necessidade desta posição é outra: ${need}.`,
  };
}

const requirements = {
  R1: requirement("R1", "Entrega: a equipe quer um projeto de build gerenciado que se executa por si, iniciado por uma pessoa ou por qualquer ferramenta, sem depender de uma pipeline de liberação. Ele compila e testa cada alteração enviada ao repositório e gera o pacote da versão. A equipe não quer manter servidores de build.", "managedBuild", "um projeto de build gerenciado, executável por si e sem pipeline, que compila, testa e gera o pacote", {
    codebuild: "O AWS CodeBuild é um serviço de build gerenciado: compila o código, roda os testes e gera o pacote pronto para implantar. A equipe não mantém servidores de build.",
    codepipeline: "O AWS CodePipeline organiza os estágios e chama uma ação para compilar e testar. A ação de comandos (Commands) até roda comandos na computação gerenciada do CodeBuild, mas só dentro de uma pipeline. O pedido é um projeto de build que se executa por si, sem pipeline, e esse é o serviço de build.",
    "x-ray": "O AWS X-Ray analisa as requisições que o site já atende. Ele não compila nem testa o código antes da publicação.",
    cloudwatch: "O Amazon CloudWatch coleta métricas e registros (logs), inclusive de builds. Ele acompanha a execução, mas não compila nem testa.",
    cloudtrail: "O AWS CloudTrail registra as ações feitas na conta, como quem iniciou um build. Ele não compila nem executa testes.",
  }),
  R2: requirement("R2", "Entrega: a versão aprovada percorre estágios em ordem, da origem à implantação, com uma aprovação manual antes da produção. A equipe vê em que estágio cada execução está.", "releaseStages", "ordenar os estágios de uma liberação, com aprovação manual", {
    codebuild: "O AWS CodeBuild executa um build e mostra o resultado dele. A ordem dos estágios, com a aprovação manual, fica em um serviço de pipeline.",
    codepipeline: "O AWS CodePipeline modela, mostra e automatiza as etapas de uma liberação. A ação de aprovação para a execução no estágio até alguém aprovar; se alguém rejeitar, a execução não segue.",
    "x-ray": "O AWS X-Ray mostra as requisições depois que o site está no ar. Ele não define a ordem dos estágios de uma liberação.",
    cloudwatch: "O Amazon CloudWatch pode alertar sobre uma falha durante a entrega. Ele não define os estágios nem a aprovação manual.",
    cloudtrail: "O AWS CloudTrail registra quem aprovou ou alterou algo na conta. Ele não organiza os estágios da liberação.",
  }),
  R3: requirement("R3", "Entrega: depois da publicação, parte das compras ficou lenta. A equipe quer o serviço de rastreamento distribuído que recebe e analisa os traços das requisições instrumentadas: seguir o caminho de cada compra coletada pela interface de programação (API), pelas funções e pelo banco e ver o trecho que mais demorou. O serviço de monitoramento da loja fica só com métricas, logs e alarmes.", "requestTracing", "receber e analisar os traços das requisições instrumentadas e achar o trecho lento", {
    codebuild: "O AWS CodeBuild atua antes da publicação, no build e nos testes. Ele não acompanha as compras dos clientes.",
    codepipeline: "O AWS CodePipeline mostra o andamento da entrega. Depois que o site está no ar, ele não acompanha as requisições.",
    "x-ray": "O AWS X-Ray recebe e analisa os traços das requisições que a aplicação instrumentada envia. O mapa e os traços mostram cada trecho, com tempo e erros, e ajudam a achar o gargalo. Com amostragem, só parte das requisições é coletada.",
    cloudwatch: "O Amazon CloudWatch mostra métricas, logs e alarmes, como a alta no tempo de resposta, e o console dele mostra o mapa do X-Ray. Com a busca de transações (Transaction Search) ativada, ele também indexa e analisa os trechos (spans) dos traços e serviria. Neste desenho a loja o usa só para métricas, logs e alarmes e quer o serviço de rastreamento, o X-Ray.",
    cloudtrail: "O AWS CloudTrail registra as chamadas às APIs da AWS feitas na conta. Ele não mede o tempo de cada trecho de uma compra.",
  }),
  R4: requirement("R4", "Atendimento: o sistema de pedidos já envia e-mails pelo protocolo SMTP (Simple Mail Transfer Protocol). A loja quer trocar só o serviço de envio e mandar a cada cliente a confirmação do pedido, com o endereço do domínio da loja.", "smtpEmail", "enviar e-mails do sistema de pedidos por SMTP, com o domínio da loja", {
    connect: "O Amazon Connect Customer organiza o atendimento em canais como voz e chat. Ele não oferece a interface SMTP que o sistema de pedidos usa para mandar a confirmação.",
    ses: "O Amazon Simple Email Service (Amazon SES) envia e recebe e-mails com os endereços e domínios da própria empresa. O sistema pode usar a interface SMTP do SES ou a API.",
    sns: "O Amazon Simple Notification Service (Amazon SNS) entrega a mensagem de um tópico aos assinantes. Cada endereço precisa confirmar a assinatura, o corpo do e-mail não é ajustável e não há interface SMTP.",
    lex: "O Amazon Lex cria conversas automáticas por voz e texto. Ele não envia os e-mails do sistema de pedidos.",
    "direct-connect": "O AWS Direct Connect é uma conexão de rede dedicada entre um local da empresa e a AWS. Ele não envia e-mails.",
  }),
  R5: requirement("R5", "Atendimento: quem liga para o número da loja ouve um menu de voz, escolhe o assunto e entra na fila dos agentes, que trabalham de casa pelo navegador.", "voiceCenter", "atender ligações com menu de voz, fila e agentes", {
    connect: "O Amazon Connect Customer é a central de atendimento na nuvem. Os fluxos tocam mensagens, recebem a escolha do cliente e transferem a ligação para a fila. Os agentes usam o painel de contato (CCP) no navegador.",
    ses: "O Amazon SES envia e recebe e-mails. Ele não atende ligações.",
    sns: "O Amazon SNS envia notificações, como mensagens de texto (SMS). Ele não recebe ligações nem as distribui a agentes.",
    lex: "O Amazon Lex pode conduzir a conversa por voz dentro de um fluxo de atendimento. Sozinho, ele não fornece número de telefone, filas nem agentes.",
    "direct-connect": "Apesar do nome, o AWS Direct Connect não é uma central de atendimento. Ele liga a rede de um local da empresa à AWS por uma conexão dedicada.",
  }),
  R6: requirement("R6", "Atendimento: quem abre o chat do site é atendido pelos mesmos fluxos e agentes da ligação, sem uma segunda central para a equipe operar.", "chatCenter", "atender o chat do site com os mesmos fluxos e agentes da voz", {
    connect: "No Amazon Connect Customer, o chat reaproveita os fluxos criados para voz, e os agentes usam uma só interface para voz, chat e tarefas. Não há uma segunda central para operar.",
    ses: "O Amazon SES trata e-mails. Uma conversa ao vivo com os agentes exige a central de atendimento.",
    sns: "O Amazon SNS publica mensagens para os assinantes de um tópico. Ele não mantém uma conversa entre cliente e agente.",
    lex: "Um robô do Amazon Lex pode responder no chat por texto. Ele não passa a conversa aos agentes da ligação.",
    "direct-connect": "O AWS Direct Connect trata de conectividade de rede. Ele não oferece chat aos clientes.",
  }),
  R7: requirement("R7", "Acesso remoto: a analista financeira usa um desktop Windows completo, só dela, que guarda programas, arquivos e ajustes de uma sessão para outra. O serviço é gerenciado pela AWS.", "persistentDesktop", "dar um desktop completo, persistente e exclusivo, gerenciado pela AWS", {
    workspaces: "O Amazon WorkSpaces cria desktops virtuais na nuvem. No WorkSpaces Personal, o desktop é persistente e de uso exclusivo: programas, arquivos e ajustes continuam lá na sessão seguinte.",
    "workspaces-applications": "O Amazon WorkSpaces Applications transmite programas que a equipe prepara em imagens ou pacotes. A pasta pessoal guarda arquivos entre sessões, mas não há um desktop persistente só dela.",
    "workspaces-secure-browser": "O Amazon WorkSpaces Secure Browser entrega só um navegador isolado. A analista precisa de um desktop Windows completo.",
    "client-vpn": "O AWS Client VPN conecta o computador da analista à rede na AWS. O trabalho e os dados ficariam no computador dela.",
    ec2: "Uma instância do Amazon Elastic Compute Cloud (Amazon EC2) com Windows exigiria que a loja cuidasse do servidor, do sistema e do acesso remoto. O pedido é um desktop gerenciado pela AWS.",
  }),
  R8: requirement("R8", "Acesso remoto: os vendedores das lojas físicas abrem um único programa Windows de vitrines pelo navegador, em notebooks de vários tipos, sem instalar o programa e sem receber um desktop inteiro. O programa deve rodar na AWS e não no notebook.", "appStreaming", "transmitir um único programa Windows para o navegador, sem desktop inteiro", {
    workspaces: "O Amazon WorkSpaces entrega um desktop inteiro. Os vendedores precisam só de um programa.",
    "workspaces-applications": "O Amazon WorkSpaces Applications é um serviço gerenciado de streaming de aplicativos: o programa roda na AWS e aparece em um navegador compatível com HTML5. Se arquivos, área de transferência e impressão chegam ao aparelho depende dos controles que a equipe configura na pilha (stack).",
    "workspaces-secure-browser": "O WorkSpaces Secure Browser executa só um navegador. Um programa Windows de desktop não roda nele.",
    "client-vpn": "Com a rede privada virtual (VPN), cada notebook ainda precisaria instalar e executar o programa.",
    ec2: "Um servidor EC2 com área de trabalho remota mostraria um desktop inteiro, e a loja teria de montar e manter o acesso.",
  }),
  R9: requirement("R9", "Acesso remoto: a empresa de entregas parceira só usa o portal web interno de pedidos. Ela recebe só um navegador isolado na AWS, sem programa cliente no computador, sem entrar na rede da loja e sem imagem de navegador para a equipe criar e manter.", "managedBrowser", "entregar só um navegador isolado, sem programa cliente, sem VPN e sem imagem para manter", {
    workspaces: "O WorkSpaces daria ao parceiro um desktop inteiro. O pedido é só um navegador para o portal.",
    "workspaces-applications": "O WorkSpaces Applications pode transmitir um navegador, mas a equipe teria de criar e manter a imagem com o Chrome. É a alternativa que a AWS indica a quem não é cliente do Secure Browser.",
    "workspaces-secure-browser": "O Amazon WorkSpaces Secure Browser é um navegador hospedado e gerenciado. As páginas chegam ao navegador do parceiro, enquanto o navegador real fica isolado na AWS, sem VPN nem programa cliente.",
    "client-vpn": "A VPN exige um programa cliente no computador e coloca o dispositivo na rede da loja.",
    ec2: "Um servidor EC2 para navegação remota exigiria que a loja cuidasse do sistema, do navegador e do acesso.",
  }),
  R10: requirement("R10", "Sensores e painel: cada sensor se conecta com um certificado próprio e publica a temperatura pelo protocolo MQTT (Message Queuing Telemetry Transport) a cada minuto. Regras levam as leituras a outros serviços da AWS.", "deviceMessaging", "conectar cada sensor por MQTT, com certificado próprio, e encaminhar as leituras por regras", {
    amplify: "O AWS Amplify publica e hospeda aplicações web. Ele não conecta sensores nem recebe mensagens MQTT.",
    "iot-core": "O AWS IoT Core conecta dispositivos à nuvem: o gateway e o agente de mensagens (message broker) aceitam MQTT, certificados X.509 autenticam cada sensor e regras levam as mensagens a serviços como DynamoDB, S3, Lambda e Kinesis.",
    s3: "Um bucket do Amazon Simple Storage Service (Amazon S3) guarda objetos. Ele não mantém conexões MQTT com os sensores.",
    cloudfront: "O Amazon CloudFront distribui conteúdo web pelos pontos de presença (edge locations). Ele não recebe a telemetria dos sensores.",
    kinesis: "O Amazon Kinesis Data Streams coleta e processa grandes fluxos de registros em tempo real. Ele não aceita conexões MQTT nem autentica cada sensor por certificado; uma regra do IoT Core pode enviar as leituras a ele.",
  }),
  R11: requirement("R11", "Sensores e painel: o painel é uma aplicação Next.js em um repositório GitHub. A cada alteração na branch principal, o serviço faz o build, publica o painel em hospedagem gerenciada e renderiza no servidor (SSR) as páginas que precisam disso.", "frontendHosting", "fazer o build e publicar o painel web a cada alteração, com renderização no servidor", {
    amplify: "O AWS Amplify detecta o framework, faz o build e hospeda o site. Com o repositório GitHub conectado, publica a cada push e oferece renderização no servidor (SSR).",
    "iot-core": "O AWS IoT Core troca mensagens com dispositivos. Ele não faz o build nem hospeda o painel.",
    s3: "Um site estático no Amazon S3 tem páginas com conteúdo estático e, no máximo, scripts que rodam no navegador. O S3 não se conecta ao repositório, não faz o build nem renderiza no servidor.",
    cloudfront: "O Amazon CloudFront acelera a entrega de conteúdo por uma rede de entrega de conteúdo (CDN). Ele não faz o build nem publica a partir do repositório.",
    kinesis: "O Amazon Kinesis Data Streams processa fluxos de dados. Ele não publica o painel web.",
  }),
};

// Títulos e descrições curtos: a 320 px com texto a 200%, o cartão da posição tem cerca de 140 px de largura útil.
const slots = [
  { id: "build", title: "Build e testes", description: "R1 · Compilar e testar a versão.", requirements: ["R1"] },
  { id: "entrega", title: "Etapas da entrega", description: "R2 · Etapas em ordem, com aceite.", requirements: ["R2"] },
  { id: "lentidao", title: "Site lento", description: "R3 · Achar o trecho mais lento.", requirements: ["R3"] },
  { id: "email", title: "E-mail do pedido", description: "R4 · Avisar cada compra por e-mail.", requirements: ["R4"] },
  { id: "ligacao", title: "Ligação", description: "R5 · Menu de voz, fila e agente.", requirements: ["R5"] },
  { id: "chat", title: "Chat do site", description: "R6 · Os mesmos agentes da voz.", requirements: ["R6"] },
  { id: "desktop", title: "Analista", description: "R7 · O mesmo desktop todo dia.", requirements: ["R7"] },
  { id: "programa", title: "Vendas", description: "R8 · Só um programa na web.", requirements: ["R8"] },
  { id: "navegador", title: "Parceiro", description: "R9 · Só o portal web, isolado.", requirements: ["R9"] },
  { id: "sensores", title: "Cada sensor", description: "R10 · Conectar e receber leituras.", requirements: ["R10"] },
  { id: "painel", title: "Painel web", description: "R11 · Publicar cada versão.", requirements: ["R11"] },
];

export const teamStations = {
  ...(challengeSummary(teamStationsSummary.id) ?? teamStationsSummary),
  factsCheckedAt: "2026-12-14",
  taskDescription: "Identificar serviços para desenvolver e implantar aplicações, atender clientes, levar desktops e programas aos usuários e conectar dispositivos.",
  scenario: "Quatro equipes de uma loja virtual fictícia pedem ajuda ao mesmo tempo: a de software, que publica o site várias vezes por semana; a de atendimento, que fala com clientes por e-mail, telefone e chat; a de acesso remoto, que atende pessoas fora do escritório; e a de operações, que acompanha a temperatura das geladeiras das lojas físicas. Cada estação tem suas posições. Escolha o serviço de cada uma, na ordem que preferir.",
  assumptions: [
    ["Serviços", "Todos os serviços da paleta estão disponíveis na conta da loja, que já é cliente deles. A loja prefere serviços gerenciados e não quer administrar servidores."],
    ["Entrega", "O código fica em um repositório Git ligado à conta da loja. A interface de programação (API) do checkout e as funções que ela chama já registram dados de cada requisição com OpenTelemetry. Cada ferramenta funciona sozinha; usar várias juntas é uma escolha desta loja. O serviço de monitoramento da loja guarda só métricas, logs e alarmes, e a busca de transações dele não está ativada."],
    ["Atendimento", "Os agentes trabalham de casa, com computador, navegador e fone de ouvido. A loja controla o próprio domínio de internet e pode comprovar que é dona dele."],
    ["Acesso remoto", "Os dispositivos das pessoas acessam a internet. A loja não quer guardar dados dela nos dispositivos."],
    ["Sensores e painel", "Cada geladeira tem um sensor de temperatura com acesso à internet. A equipe de produto mantém o código do painel e não quer configurar servidores."],
    ["Montagem", "Uma peça da paleta pode ocupar mais de uma posição."],
  ],
  scenarioRequirements: Object.keys(requirements),
  layout: {
    kind: "diagram", pieceUse: "reusable",
    title: "Monte as soluções das quatro equipes",
    diagramLabel: "Quatro estações: entrega, atendimento, acesso remoto e sensores com painel",
    paletteTitle: "Serviços AWS",
    reuseNote: "Uma peça da paleta pode ocupar mais de uma posição.",
    paletteOrder: [
      "x-ray", "workspaces-secure-browser", "sns", "amplify", "cloudtrail", "ec2", "connect", "kinesis", "codepipeline", "client-vpn",
      "ses", "iot-core", "cloudwatch", "workspaces", "direct-connect", "s3", "codebuild", "lex", "workspaces-applications", "cloudfront",
    ],
    // Uma raiz e um só nível de ramos: o título de cada equipe e as suas posições, em sequência. Um segundo nível de recuo
    // reduzia o botão de escolha a 126 px a 390 px com texto a 200% e partia as palavras. Sem passos de topo em sequência,
    // não há setas de uma equipe para a seguinte, e as estações podem ser resolvidas em qualquer ordem.
    steps: [{
      title: "Quatro equipes da loja", description: "Resolva as estações em qualquer ordem.",
      branches: [
        { title: "Estação 1 · Entrega", description: "Da alteração no código ao site em uso." },
        { slot: "build" }, { slot: "entrega" }, { slot: "lentidao" },
        { title: "Estação 2 · Clientes", description: "Os contatos de um cliente depois da compra." },
        { slot: "email" }, { slot: "ligacao" }, { slot: "chat" },
        { title: "Estação 3 · Acesso remoto", description: "O acesso certo para cada grupo." },
        { slot: "desktop" }, { slot: "programa" }, { slot: "navegador" },
        { title: "Estação 4 · Sensores e painel", description: "Das geladeiras ao painel da equipe." },
        { slot: "sensores" }, { slot: "painel" },
      ],
    }],
  },
  options,
  slots,
  requirements,
  hints: [
    "Resolva uma estação por vez. Cada posição pede uma coisa: executar um trabalho, ordenar etapas, observar o site em uso, enviar e-mail, atender pessoas, entregar um desktop, um programa ou um navegador, conectar dispositivos ou publicar um site.",
    "Os nomes parecidos enganam. Pergunte quem faz o trabalho pedido e quem só registra, avisa ou conecta redes.",
  ],
  explanations: [
    ["Executar, coordenar e observar", "O CodeBuild executa um trabalho: compilar e testar. O CodePipeline coordena a ordem dos estágios e mostra o andamento. O X-Ray observa o site em uso e mostra o caminho de cada requisição. Cada um funciona sem os outros."],
    ["Métricas, auditoria e traços", "O CloudWatch acompanha métricas, logs e alarmes. O CloudTrail registra quem fez cada ação na conta. O X-Ray segue uma requisição de ponta a ponta."],
    ["Voz, chat e e-mail", "O Amazon Connect Customer reúne canais como voz e chat nos mesmos fluxos e agentes. O Amazon SES envia o e-mail que o sistema gera, por SMTP ou pela API, com o domínio da empresa."],
    ["SES ou SNS?", "O SNS distribui uma mensagem aos assinantes de um tópico, que confirmam a assinatura; serve para avisos e alertas. O SES envia um e-mail a cada pessoa, como o aviso de um pedido."],
    ["Nomes no guia", "O guia CLF-C02 ainda cita o Amazon Connect e o Amazon AppStream 2.0. Hoje a central se chama Amazon Connect Customer (Amazon Connect passou a nomear um conjunto de soluções) e o streaming de aplicativos se chama Amazon WorkSpaces Applications."],
    ["Desktop, programa ou navegador", "O WorkSpaces entrega desktops: o Personal é persistente e exclusivo, e o Pools não é persistente. O WorkSpaces Applications transmite programas de uma frota gerenciada. O Secure Browser entrega só um navegador isolado para sites e aplicações web."],
    ["Secure Browser e novos clientes", "Desde 29/10/2026, o WorkSpaces Secure Browser não aceita novos clientes; quem já usa continua normalmente. Este exercício supõe que ele está disponível na conta da loja."],
    ["Alternativa para novos projetos", "A AWS indica o WorkSpaces Applications com uma imagem do Chrome mantida pela empresa, que oferece o mesmo isolamento por streaming de pixels, ou um navegador corporativo seguro de parceiro. Com essa alternativa, a equipe mantém a imagem."],
    ["Sensores e frontend", "O IoT Core cuida da conexão e das mensagens dos dispositivos. O Amplify cuida do build, da publicação e da hospedagem da aplicação web. Cada um resolve um problema e pode ser usado sem o outro."],
    ["Onde entram S3, CloudFront e Kinesis", "O S3 guarda objetos e pode servir um site estático. O CloudFront acelera a entrega de conteúdo. O Kinesis Data Streams processa fluxos de dados, inclusive leituras que uma regra do IoT Core encaminhe."],
  ],
  advanced: {
    title: "Detalhes (opcional)",
    items: [
      ["Arquivo buildspec", "No CodeBuild, o buildspec lista os comandos de cada fase do build, como instalar pacotes, testar e empacotar."],
      ["Aprovação manual", "A ação de aprovação para a pipeline no ponto escolhido. Se ninguém responder em sete dias, a ação falha."],
      ["SDKs do X-Ray", "Desde 25/02/2026, os kits de desenvolvimento de software (SDKs) e o daemon do X-Ray recebem só correções de segurança. A AWS recomenda usar OpenTelemetry e enviar os traços ao X-Ray, que segue disponível."],
      ["Robôs na central", "Um fluxo do Connect Customer pode usar um robô do Amazon Lex para entender o assunto antes de passar o contato à fila."],
      ["Remetente verificado", "No SES, o remetente usa um endereço ou um domínio verificado. A loja comprova que é dona do domínio antes de enviar."],
      ["Pasta pessoal", "No WorkSpaces Applications, os arquivos da pasta pessoal ficam em um bucket do S3 e voltam nas sessões seguintes."],
      ["Controles do navegador", "No Secure Browser, a equipe define políticas para envio de arquivos, copiar e colar e impressão no aparelho local."],
      ["Regras do IoT Core", "Uma regra pode gravar a leitura no DynamoDB, salvar um arquivo no S3, chamar uma função Lambda ou enviar a mensagem ao Kinesis."],
      ["Onde fica o código do painel", "O Amplify publica a partir de repositórios no GitHub ou no GitLab, a cada push."],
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
    ["O que é o Connect Customer", "https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html"],
    ["Chat no Connect Customer", "https://docs.aws.amazon.com/connect/latest/adminguide/web-and-mobile-chat.html"],
    ["Entrada do cliente no fluxo", "https://docs.aws.amazon.com/connect/latest/adminguide/get-customer-input.html"],
    ["Painel de contato (CCP)", "https://docs.aws.amazon.com/connect/latest/adminguide/amazon-connect-contact-control-panel.html"],
    ["O que é o Amazon SES", "https://docs.aws.amazon.com/ses/latest/dg/Welcome.html"],
    ["SMTP no Amazon SES", "https://docs.aws.amazon.com/ses/latest/dg/send-email-smtp.html"],
    ["E-mail no Amazon SNS", "https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html"],
    ["O que é o Amazon Lex V2", "https://docs.aws.amazon.com/lexv2/latest/dg/what-is.html"],
    ["O que é o Direct Connect", "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html"],
    ["Guia do WorkSpaces", "https://docs.aws.amazon.com/workspaces/latest/adminguide/amazon-workspaces.html"],
    ["Guia do WorkSpaces Applications", "https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html"],
    ["Frotas do WorkSpaces Applications", "https://docs.aws.amazon.com/appstream2/latest/developerguide/fleet-type.html"],
    ["Pasta pessoal (home folder)", "https://docs.aws.amazon.com/appstream2/latest/developerguide/home-folders.html"],
    ["Perguntas sobre o Secure Browser", "https://aws.amazon.com/workspaces/secure-browser/faqs/"],
    ["Secure Browser e novos clientes", "https://docs.aws.amazon.com/workspaces-web/latest/adminguide/workspaces-secure-browser-maintenance-mode.html"],
    ["O que é o Client VPN", "https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/what-is.html"],
    ["O que é o Amazon EC2", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html"],
    ["O que é o AWS Amplify", "https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html"],
    ["O que é o AWS IoT Core", "https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html"],
    ["Regras do AWS IoT", "https://docs.aws.amazon.com/iot/latest/developerguide/iot-rules.html"],
    ["Identidade por X.509", "https://docs.aws.amazon.com/iot/latest/developerguide/x509-client-certs.html"],
    ["O que é o Kinesis Data Streams", "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"],
    ["Sites estáticos no Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html"],
    ["O que é o Amazon CloudFront", "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html"],
  ],
};
