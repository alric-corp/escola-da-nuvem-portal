// Experiência 04 — Amazon VPC e Internet Gateway
// Modelo pedagógico declarativo para o CLF-C02.

import { validateExperienceModel } from "../../../aws-animations-schema.js";

function stepPreset(stepIndex) {
  switch (stepIndex) {
    case 0:
      return { igwAttached: false, routeConfigured: false, publicIpAssigned: false, httpsAllowed: false, testAttempted: true };
    case 1:
      return { igwAttached: true, routeConfigured: false, publicIpAssigned: false, httpsAllowed: false, testAttempted: true };
    case 2:
      return { igwAttached: true, routeConfigured: true, publicIpAssigned: false, httpsAllowed: false, testAttempted: true };
    case 3:
      return { igwAttached: true, routeConfigured: true, publicIpAssigned: true, httpsAllowed: false, testAttempted: true };
    case 4:
      return { igwAttached: true, routeConfigured: true, publicIpAssigned: true, httpsAllowed: true, testAttempted: false };
    default:
      return { igwAttached: true, routeConfigured: true, publicIpAssigned: true, httpsAllowed: true, testAttempted: true };
  }
}

function diagnoseConnectivity(params) {
  if (!params.igwAttached) {
    return {
      ok: false,
      blocker: "igw",
      reason: "A VPC não possui um Internet Gateway anexado; o tráfego externo não tem componente de entrada/saída na borda da rede.",
    };
  }
  if (!params.routeConfigured) {
    return {
      ok: false,
      blocker: "route",
      reason: "O IGW está anexado, mas a tabela de rotas da sub-rede só conhece o tráfego local (10.0.0.0/16) e não possui a rota 0.0.0.0/0 → IGW.",
    };
  }
  if (!params.publicIpAssigned) {
    return {
      ok: false,
      blocker: "ip",
      reason: "A sub-rede já possui rota para o IGW, mas a instância EC2 tem apenas IP privado (10.0.1.15) e não é alcançável diretamente pela internet pública.",
    };
  }
  if (!params.httpsAllowed) {
    return {
      ok: false,
      blocker: "sg",
      reason: "O encaminhamento chega até a sub-rede, porém o Security Group da instância não possui regra de entrada permitindo HTTPS (TCP 443).",
    };
  }
  return {
    ok: true,
    blocker: null,
    reason: "IGW anexado, rota 0.0.0.0/0 configurada, IPv4 público associado e Security Group liberando TCP 443: requisição e resposta fluem de ponta a ponta.",
  };
}

function deriveVpcIgwVisual({ stepIndex, params }) {
  const { igwAttached, routeConfigured, publicIpAssigned, httpsAllowed } = params;
  const diag = diagnoseConnectivity(params);
  const subnetIsPublic = igwAttached && routeConfigured;
  const flowing = diag.ok && (stepIndex === 5 || params.testAttempted);

  const packets = [];
  if (flowing) {
    packets.push(
      { edgeId: "inet-igw", kind: "traffic", label: "HTTPS 443", offset: 0.05, staticAt: 0.45 },
      { edgeId: "igw-ec2", kind: "traffic", label: "HTTPS", offset: 0.28, staticAt: 0.6 },
      { edgeId: "ec2-igw-return", kind: "response", label: "200 OK", offset: 0.52, staticAt: 0.5 },
      { edgeId: "igw-inet-return", kind: "response", label: "200 OK", offset: 0.72, staticAt: 0.5 },
    );
  } else if (diag.blocker === "igw") {
    packets.push({ edgeId: "inet-igw", kind: "blocked", label: "Sem IGW", blockedAt: 0.82 });
  } else if (diag.blocker === "route") {
    packets.push({ edgeId: "igw-ec2", kind: "blocked", label: "Sem rota", blockedAt: 0.17 });
  } else if (diag.blocker === "ip") {
    packets.push({ edgeId: "igw-ec2", kind: "blocked", label: "Sem IP público", blockedAt: 0.24 });
  } else if (diag.blocker === "sg") {
    packets.push({ edgeId: "igw-ec2", kind: "blocked", label: "SG bloqueia 443", blockedAt: 0.86 });
  }

  return {
    headline: diag.reason,
    ...(diag.blocker === "igw" && routeConfigured ? {
      happeningOverride: "O tráfego externo tenta alcançar a aplicação na instância EC2, mas a VPC não tem Internet Gateway anexado. A rota 0.0.0.0/0 existe, porém aponta para um gateway indisponível.",
      observationOverride: "Observe o bloqueio logo na borda da VPC. Na tabela de rotas, confira que a linha 0.0.0.0/0 existe, mas o Internet Gateway de destino não está anexado.",
    } : {}),
    boundaries: {
      subnet: {
        kind: subnetIsPublic ? "public" : "logical",
        icon: subnetIsPublic ? "public-subnet" : null,
        title: subnetIsPublic
          ? "Sub-rede pública · 10.0.1.0/24 (rota 0.0.0.0/0 → IGW)"
          : `Sub-rede isolada · 10.0.1.0/24 (${routeConfigured ? "rota sem gateway anexado" : "sem rota de internet"})`,
        emphasized: stepIndex === 2,
      },
    },
    nodes: {
      internet: {
        status: "active",
        statusLabel: "Cliente 203.0.113.8",
      },
      igw: {
        status: igwAttached ? "healthy" : "unconfigured",
        statusLabel: igwAttached ? "Anexado à VPC" : "Não anexado",
        dimmed: !igwAttached,
        emphasized: stepIndex === 1 || diag.blocker === "igw",
      },
      rt: {
        status: routeConfigured && igwAttached ? "healthy" : routeConfigured ? "degraded" : "unconfigured",
        statusLabel: routeConfigured && igwAttached
          ? "0.0.0.0/0 → IGW"
          : routeConfigured
            ? "Rota aponta p/ IGW ausente"
            : "Apenas rota local",
        emphasized: stepIndex === 2 || diag.blocker === "route",
      },
      sg: {
        status: httpsAllowed ? "allowed" : "blocked",
        statusLabel: httpsAllowed ? "Permite TCP 443" : "Entrada 443 bloqueada",
        emphasized: stepIndex === 4 || diag.blocker === "sg",
      },
      ec2: {
        status: flowing ? "healthy" : publicIpAssigned ? "allowed" : "unconfigured",
        statusLabel: flowing ? "Comunicação ativa" : publicIpAssigned ? "Com IP público" : "Só IP privado",
        subtitle: publicIpAssigned ? "Priv 10.0.1.15 · Púb 198.51.100.25" : "Privado 10.0.1.15 · Sem IP público",
        emphasized: stepIndex === 3 || stepIndex === 5 || diag.blocker === "ip",
      },
    },
    edges: {
      "inet-igw": {
        active: igwAttached && params.testAttempted,
        kind: !igwAttached ? "blocked" : "traffic",
      },
      "rt-igw": {
        active: igwAttached && routeConfigured,
        dimmed: !routeConfigured,
      },
      "sg-ec2": {
        active: httpsAllowed,
      },
      "igw-ec2": {
        active: flowing,
        kind: igwAttached && !diag.ok ? "blocked" : "traffic",
        dimmed: !igwAttached,
      },
      "ec2-igw-return": {
        hidden: !flowing,
        active: flowing,
      },
      "igw-inet-return": {
        hidden: !flowing,
        active: flowing,
      },
    },
    packets,
    routeTables: [
      {
        title: "Tabela de rotas da sub-rede (10.0.1.0/24)",
        routes: [
          { destination: "10.0.0.0/16", target: "local", status: "Tráfego interno da VPC" },
          routeConfigured
            ? {
                destination: "0.0.0.0/0",
                target: igwAttached ? "igw-exemplo" : "igw (não anexado)",
                active: igwAttached,
                missing: !igwAttached,
              }
            : {
                destination: "0.0.0.0/0",
                target: "não configurada",
                missing: true,
              },
        ],
      },
    ],
    packetInspector: {
      stage: flowing ? "Comunicação pública bidirecional" : "Diagnóstico de conectividade",
      sourceIp: "203.0.113.8 (cliente externo)",
      translatedIp: publicIpAssigned && igwAttached
        ? "198.51.100.25 ↔ 10.0.1.15 (mapeado no IGW)"
        : "Sem mapeamento público ativo",
      destIp: publicIpAssigned ? "198.51.100.25 (IP público da instância)" : "10.0.1.15 (privado, não roteável na internet)",
      status: flowing
        ? "✓ Requisição entregue e resposta 200 OK retornada"
        : diag.ok
          ? "Configuração pronta para testar"
          : `✕ Bloqueado (${diag.blocker.toUpperCase()})`,
      note: "A instância EC2 enxerga internamente seu endereço privado (10.0.1.15); o IGW realiza o mapeamento 1:1 com o endereço público (198.51.100.25).",
    },
  };
}

export const vpcInternetGatewayAnimation = validateExperienceModel({
  id: "vpc-internet-gateway",
  version: "1.0.0",
  title: "Amazon VPC e Internet Gateway · Conectividade Pública",
  teaser: "Configure a conectividade pública",
  teaserSummary: "Monte passo a passo o acesso público a uma instância EC2 na VPC combinando Internet Gateway, rota 0.0.0.0/0, IPv4 público e Security Group.",
  service: {
    slug: "vpc",
    name: "Amazon Virtual Private Cloud (VPC)",
    icon: ["services", "vpc"],
  },
  domain: {
    id: "3",
    title: "Tecnologia e serviços da nuvem",
  },
  tasks: ["2.4", "3.5"],
  relatedRefs: [
    "s:vpc",
    "f:vpc-e-rotas",
    "f:seguranca-de-redes",
    "c:nat-internet-gateway",
    "c:security-groups-network-acls",
  ],
  prediction: {
    sequenceId: "main",
    stepId: "assign-public-ip",
    question: "A EC2 tem IPv4 público e rota para o Internet Gateway. O site aceita HTTPS e a ACL de rede permite ida e volta. O grupo de segurança não tem regra de entrada. O que ocorre no teste?",
    options: ["A conexão HTTPS passa.", "A conexão HTTPS fica bloqueada."],
    correct: 1,
    explanation: "A rota indica o caminho. Para aceitar a conexão, o grupo de segurança da EC2 também precisa permitir a entrada do cliente na porta TCP 443.",
    events: ["test-connectivity"],
    observed: { igwAttached: true, routeConfigured: true, publicIpAssigned: true, httpsAllowed: false, testAttempted: true },
    variation: {
      question: "O grupo de segurança agora permite HTTPS desse cliente. Todo o resto segue igual. O que muda no teste?",
      options: ["A conexão ainda exige um NAT Gateway.", "O cliente consegue acessar a aplicação."],
      correct: 1,
      explanation: "A regra de entrada completa as condições deste exemplo. O cliente acessa o IPv4 público da EC2 pelo Internet Gateway.",
      events: ["toggle-https"],
      observed: { igwAttached: true, routeConfigured: true, publicIpAssigned: true, httpsAllowed: true, testAttempted: true },
    },
  },
  learningObjective: "Compreender como uma Amazon VPC inicialmente isolada obtém conectividade pública quando combinamos Internet Gateway anexado, tabela de rotas, endereçamento IPv4 público e regras de Security Group.",
  intro: "Uma VPC nasce logicamente isolada. Anexar apenas um Internet Gateway não torna automaticamente públicas todas as instâncias: cada camada cumpre uma função distinta.",
  scenario: "Um usuário na internet tenta acessar via HTTPS uma aplicação hospedada em uma instância EC2 dentro de uma sub-rede da VPC.",
  assumptions: [
    "Os endereços públicos exibidos (198.51.100.25 e 203.0.113.8) pertencem aos blocos RFC 5737 reservados para documentação.",
    "A Network ACL (NACL) da sub-rede permanece na configuração padrão permissiva e o servidor HTTPS está em execução na instância.",
    "Nenhuma configuração real é executada em conta AWS; o laboratório simula os efeitos conceituais das regras.",
  ],
  participants: [
    { id: "internet", name: "Usuário na Internet", role: "Cliente externo iniciando requisição HTTPS (203.0.113.8)", icon: ["resources", "internet"] },
    { id: "igw", name: "Internet Gateway", role: "Componente gerenciado, horizontalmente escalável, que conecta a VPC à internet", icon: ["resources", "internet-gateway"] },
    { id: "rt", name: "Tabela de rotas", role: "Determina para onde os pacotes destinados fora da VPC (0.0.0.0/0) são encaminhados", icon: ["services", "vpc"] },
    { id: "sg", name: "Security Group", role: "Firewall virtual stateful na interface da instância que filtra tráfego permitido", icon: ["categories", "security"] },
    { id: "ec2", name: "Instância EC2", role: "Servidor da aplicação com IPv4 privado na sub-rede e IPv4 público/Elastic IP opcional", icon: ["resources", "instance"] },
  ],
  topology: {
    viewBox: [940, 484],
    boundaries: [
      { id: "region", kind: "region", icon: "region", title: "Região AWS", box: [204, 14, 720, 456] },
      { id: "vpc", kind: "vpc", icon: "vpc", title: "Amazon VPC · 10.0.0.0/16", box: [306, 42, 602, 412] },
      { id: "az", kind: "zone", title: "Availability Zone · us-east-1a", box: [436, 70, 456, 368] },
      { id: "subnet", kind: "logical", title: "Sub-rede · 10.0.1.0/24", box: [454, 100, 422, 318] },
    ],
    nodes: [
      { id: "internet", title: "Internet", subtitle: "Cliente 203.0.113.8", icon: ["resources", "internet"], at: [92, 232] },
      { id: "igw", title: "Internet Gateway", subtitle: "Borda da VPC", icon: ["resources", "internet-gateway"], at: [306, 232] },
      { id: "rt", title: "Tabela de rotas", subtitle: "Decide caminho", icon: ["services", "vpc"], at: [528, 146] },
      { id: "sg", title: "Security Group", subtitle: "Firewall stateful", icon: ["categories", "security"], at: [634, 306] },
      { id: "ec2", title: "Instância EC2", subtitle: "Privado 10.0.1.15", icon: ["resources", "instance"], at: [792, 232] },
    ],
    edges: [
      { id: "inet-igw", from: "internet", to: "igw", kind: "traffic", label: "HTTPS", labelAt: [198, 208], points: [[124, 232], [274, 232]] },
      { id: "rt-igw", from: "rt", to: "igw", kind: "control", label: "Rota padrão", labelAt: [390, 146], points: [[494, 146], [306, 146], [306, 198]] },
      { id: "sg-ec2", from: "sg", to: "ec2", kind: "control", label: "Regra TCP 443", labelAt: [742, 327], points: [[668, 306], [742, 306], [742, 246], [758, 246]] },
      { id: "igw-ec2", from: "igw", to: "ec2", kind: "traffic", label: "HTTPS", labelAt: [655, 211], points: [[338, 232], [758, 232]] },
      { id: "ec2-igw-return", from: "ec2", to: "igw", kind: "response", label: "Resposta HTTPS", labelAt: [500, 386], points: [[826, 246], [867, 246], [867, 408], [378, 408], [378, 246], [338, 246]] },
      { id: "igw-inet-return", from: "igw", to: "internet", kind: "response", points: [[274, 246], [124, 246]] },
    ],
  },
  initialParams: stepPreset(0),
  configurationParams: ["igwAttached", "routeConfigured", "publicIpAssigned", "httpsAllowed"],
  applyStepParams(stepIndex) {
    return stepPreset(stepIndex);
  },
  states: [
    { id: "isolated", description: "VPC isolada sem Internet Gateway." },
    { id: "igw-only", description: "IGW anexado, mas sem rota, IP público ou regra de entrada." },
    { id: "route-ready", description: "Sub-rede com rota 0.0.0.0/0 apontando para o IGW." },
    { id: "ip-ready", description: "Instância com IPv4 público associado, ainda bloqueada pelo Security Group." },
    { id: "sg-ready", description: "Security Group configurado para permitir entrada HTTPS." },
    { id: "connected", description: "Requisição e resposta fluindo entre usuário e aplicação." },
  ],
  steps: [
    {
      id: "no-igw",
      shortTitle: "Sem IGW",
      title: "VPC isolada sem Internet Gateway",
      durationMs: 4000,
      happening: "O tráfego externo tenta alcançar a aplicação na instância EC2, mas a conectividade não está disponível porque a VPC não possui Internet Gateway nem rota externa.",
      guidedObservation: "Observe o bloqueio logo na borda da VPC e confira na tabela de rotas que existe apenas o destino local (10.0.0.0/16).",
      resultExplanation: "Por padrão, toda VPC isola logicamente seus recursos; sem um gateway anexado e rotas apropriadas, nenhum pacote entra ou sai pela internet.",
    },
    {
      id: "attach-igw",
      shortTitle: "Anexar IGW",
      title: "Anexar o Internet Gateway à VPC",
      durationMs: 4000,
      happening: "O Internet Gateway é anexado conceitualmente à VPC, porém a comunicação com a instância ainda não foi estabelecida.",
      guidedObservation: "Repare que o IGW ficou ativo na borda da VPC, mas a sub-rede continua sem rota 0.0.0.0/0 na sua tabela de rotas.",
      resultExplanation: "Anexar um IGW habilita a possibilidade de conexão na VPC, mas não altera automaticamente tabelas de rotas, endereços IP nem Security Groups.",
    },
    {
      id: "configure-route",
      shortTitle: "Configurar rota",
      title: "Adicionar rota 0.0.0.0/0 → Internet Gateway",
      durationMs: 4200,
      happening: "A tabela de rotas da sub-rede recebe a regra 0.0.0.0/0 apontando para o Internet Gateway, tornando esta sub-rede pública.",
      guidedObservation: "Veja a linha 0.0.0.0/0 na tabela de rotas: é ela que torna a sub-rede pública. A requisição ainda não chega à instância, que só tem IP privado.",
      resultExplanation: "Na AWS, o que define uma sub-rede pública é justamente sua tabela de rotas encaminhar tráfego destinado à internet (0.0.0.0/0) para um Internet Gateway.",
    },
    {
      id: "assign-public-ip",
      shortTitle: "Endereçamento",
      title: "Associar IPv4 público ou Elastic IP à instância",
      durationMs: 4200,
      happening: "A instância EC2 recebe o endereço público 198.51.100.25 além de seu endereço privado 10.0.1.15 dentro da sub-rede.",
      guidedObservation: "Veja a requisição parar no Security Group, que não permite a entrada HTTPS (TCP 443). Depois, compare no inspetor de cabeçalho IP a diferença entre o IP privado usado na rede interna da VPC e o IP público usado na internet.",
      resultExplanation: "Endereços privados RFC 1918 (como 10.0.1.15) não são roteáveis na internet pública; o IGW traduz entre o IP público/Elastic IP e o IP privado da instância.",
    },
    {
      id: "configure-sg",
      shortTitle: "Security Group",
      title: "Permitir entrada HTTPS no Security Group",
      durationMs: 4000,
      happening: "Adicionamos ao Security Group uma regra de entrada permitindo tráfego TCP na porta 443 (HTTPS).",
      guidedObservation: "Diferencie os papéis: a tabela de rotas encaminha os pacotes na rede, enquanto o Security Group decide se a instância aceita a conexão.",
      resultExplanation: "Security Groups funcionam como firewall virtual stateful no nível da instância: sem regra explícita de entrada, todo tráfego externo iniciado de fora é negado.",
    },
    {
      id: "communication",
      shortTitle: "Comunicação",
      title: "Requisição entregue e resposta retornando",
      durationMs: 4500,
      happening: "Com todas as quatro condições satisfeitas, a requisição HTTPS chega à instância EC2 e a resposta retorna ao cliente externo.",
      guidedObservation: "Siga o HTTPS do cliente até a instância passando pelo IGW. A resposta também passa pelo IGW para voltar à internet.",
      resultExplanation: "A tabela de rotas e o Security Group orientam e autorizam o tráfego. O IGW faz o mapeamento IPv4 nos dois sentidos. Por ser stateful, o Security Group autoriza automaticamente a resposta da conexão permitida.",
    },
  ],
  transitions: [
    { from: "no-igw", to: "attach-igw", trigger: "next / toggle-igw" },
    { from: "attach-igw", to: "configure-route", trigger: "next / toggle-route" },
    { from: "configure-route", to: "assign-public-ip", trigger: "next / toggle-public-ip" },
    { from: "assign-public-ip", to: "configure-sg", trigger: "next / toggle-https" },
    { from: "configure-sg", to: "communication", trigger: "next / test-connectivity" },
  ],
  events: [
    { id: "toggle-igw", label: "Anexar ou remover IGW" },
    { id: "toggle-route", label: "Configurar ou remover rota" },
    { id: "toggle-public-ip", label: "Associar ou remover IPv4 público" },
    { id: "toggle-https", label: "Permitir ou bloquear entrada HTTPS" },
    { id: "test-connectivity", label: "Testar conectividade" },
    { id: "reset-scenario", label: "Reiniciar" },
  ],
  controls: [
    { id: "igw", type: "toggle", param: "igwAttached", event: "toggle-igw", inactiveLabel: "Anexar IGW", activeLabel: "IGW anexado (remover)" },
    { id: "route", type: "toggle", param: "routeConfigured", event: "toggle-route", inactiveLabel: "Configurar rota 0.0.0.0/0", activeLabel: "Rota pública ativa (remover)" },
    { id: "ip", type: "toggle", param: "publicIpAssigned", event: "toggle-public-ip", inactiveLabel: "Associar IPv4 público", activeLabel: "IPv4 público ativo (remover)" },
    { id: "sg", type: "toggle", param: "httpsAllowed", event: "toggle-https", inactiveLabel: "Permitir HTTPS no SG", activeLabel: "HTTPS permitido no SG (bloquear)" },
    { id: "test", type: "button", event: "test-connectivity", label: "Testar conectividade", variant: "primary" },
  ],
  animations: {
    documentationIps: ["203.0.113.8", "198.51.100.25"],
    privateCidr: "10.0.0.0/16",
  },
  deriveVisualState: deriveVpcIgwVisual,
  reduceEvent({ eventId, params }) {
    if (eventId === "reset-scenario") {
      return {
        valid: true,
        stepIndex: 0,
        stepProgress: 0,
        params: stepPreset(0),
        outcome: {
          tone: "info",
          title: "VPC reiniciada para o estado isolado",
          detail: "IGW, rota pública, IPv4 público e regra HTTPS foram removidos para você experimentar cada condição.",
          announcement: "Cenário reiniciado: VPC isolada sem Internet Gateway.",
        },
      };
    }

    const next = { ...params, testAttempted: true };
    if (eventId === "toggle-igw") next.igwAttached = !params.igwAttached;
    else if (eventId === "toggle-route") next.routeConfigured = !params.routeConfigured;
    else if (eventId === "toggle-public-ip") next.publicIpAssigned = !params.publicIpAssigned;
    else if (eventId === "toggle-https") next.httpsAllowed = !params.httpsAllowed;
    else if (eventId !== "test-connectivity") return { valid: false, error: "Ação desconhecida." };

    const diag = diagnoseConnectivity(next);
    const derivedStep = diag.ok
      ? 5
      : !next.igwAttached
        ? 0
        : !next.routeConfigured
          ? 1
          : !next.publicIpAssigned
            ? 2
            : 3;

    return {
      valid: true,
      stepIndex: derivedStep,
      stepProgress: 0.65,
      params: next,
      outcome: {
        tone: diag.ok ? "success" : "warning",
        title: diag.ok ? "Conectividade pública estabelecida" : "Conectividade bloqueada · Condição pendente",
        detail: diag.reason,
        announcement: diag.reason,
      },
    };
  },
  conceptSummary: "A conectividade pública de uma instância EC2 na VPC exige a cooperação entre componente de borda (Internet Gateway), roteamento (0.0.0.0/0 na tabela de rotas), endereçamento (IPv4 público/Elastic IP) e controle de segurança (Security Group e NACL).",
  distinctions: [
    {
      title: "Internet Gateway não é um firewall",
      text: "O IGW viabiliza conectividade e tradução 1:1 de endereços públicos, mas não filtra portas ou protocolos; quem controla permissões são Security Groups e NACLs.",
    },
    {
      title: "Anexar um IGW não torna toda a VPC pública",
      text: "Sub-redes cujas tabelas de rotas não apontam para o IGW continuam privadas mesmo dentro de uma VPC com Internet Gateway anexado.",
    },
    {
      title: "Roteamento × Segurança",
      text: "A tabela de rotas define o caminho dos pacotes; o Security Group controla se a instância aceita ou recusa a comunicação.",
    },
  ],
  reflectionQuestion: {
    prompt: "A instância tem IPv4 público, a aplicação responde, a NACL permite o tráfego e a sub-rede tem rota para o IGW. O que acontece com a requisição HTTPS sem a regra de entrada no Security Group?",
    answer: "O pacote é encaminhado até a sub-rede pública, mas é descartado pelo Security Group antes de alcançar a aplicação na instância EC2, pois Security Groups negam por padrão qualquer entrada não autorizada.",
  },
  references: [
    {
      label: "Conectar à internet usando um Internet Gateway (Amazon VPC)",
      url: "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html",
    },
  ],
  staticAlternative: {
    summary: "Sequência em seis etapas demonstrando todos os requisitos para uma instância EC2 em uma VPC receber requisições públicas HTTPS.",
    rows: [
      ["1. Sem IGW", "Amazon VPC", "Tráfego externo chega à borda de uma VPC isolada.", "Comunicação indisponível por ausência de gateway e rota."],
      ["2. Anexar IGW", "Internet Gateway", "IGW é anexado à VPC.", "Acesso ainda indisponível sem rota, IP público e regra de segurança."],
      ["3. Configurar rota", "Tabela de rotas", "Regra 0.0.0.0/0 → IGW adicionada à sub-rede.", "Sub-rede passa a ser classificada como pública."],
      ["4. Endereçamento", "IPv4 público / Elastic IP", "Endereço público 198.51.100.25 associado à instância (privado 10.0.1.15).", "Instância passa a ter endereço alcançável pela internet."],
      ["5. Security Group", "Security Group", "Regra de entrada TCP 443 liberada.", "Firewall stateful autoriza conexões HTTPS."],
      ["6. Comunicação", "Fluxo completo", "Via IGW, a requisição chega à aplicação e a resposta retorna ao usuário.", "O IGW mapeia o IPv4 nos dois sentidos."],
    ],
  },
});
