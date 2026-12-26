// Experiência 05 — Public NAT Gateway e Sub-rede Privada
// Modelo pedagógico declarativo para o CLF-C02.

import { validateExperienceModel } from "../../../aws-animations-schema.js";

function stepPreset(stepIndex) {
  const flowModes = ["outbound-blocked", "ready", "outbound-priv", "translating", "internet-reach", "response", "unsolicited"];
  return {
    natConfigured: stepIndex > 0,
    privateRoute: stepIndex > 0,
    publicRoute: true,
    outboundStarted: stepIndex >= 2,
    flowMode: flowModes[stepIndex],
  };
}

function diagnoseOutbound(params) {
  if (!params.natConfigured) {
    return {
      ok: false,
      blocker: "nat",
      reason: "Sem Public NAT Gateway configurado na sub-rede pública, a instância privada (10.0.2.25) não tem como traduzir seu IP privado para acessar a internet IPv4.",
    };
  }
  if (!params.privateRoute) {
    return {
      ok: false,
      blocker: "private-route",
      reason: "O NAT Gateway existe, mas a tabela de rotas da sub-rede privada não possui a rota 0.0.0.0/0 → NAT Gateway.",
    };
  }
  if (!params.publicRoute) {
    return {
      ok: false,
      blocker: "public-route",
      reason: "O pacote chega ao NAT Gateway na sub-rede pública, mas a tabela de rotas pública perdeu a rota 0.0.0.0/0 → Internet Gateway.",
    };
  }
  return {
    ok: true,
    blocker: null,
    reason: "Configuração completa: sub-rede privada encaminha 0.0.0.0/0 ao Public NAT Gateway, que utiliza a rota pública até o IGW com seu Elastic IP.",
  };
}

// Toda saída bloqueada volta à etapa "Sem NAT Gateway". Com o NAT ativo, a causa é a rota que falta. Sem o NAT, a rota
// da sub-rede privada pode continuar na tabela, sem destino ativo.
const orphanRouteTexts = {
  happeningOverride: "A instância privada (10.0.2.25) tenta acessar um serviço externo na internet (203.0.113.50). A rota 0.0.0.0/0 está na tabela da sub-rede privada, mas aponta para um NAT Gateway que não está ativo.",
  observationOverride: "Na tabela de rotas da sub-rede privada, confira que a linha 0.0.0.0/0 existe, mas o NAT Gateway de destino está ausente.",
  resultOverride: "A rota não basta sozinha: sem um NAT Gateway ativo no destino, o tráfego que segue por ela é descartado.",
};

const missingRouteTexts = {
  "private-route": {
    stepTitleOverride: "Falta a rota até o NAT Gateway (saída indisponível)",
    happeningOverride: "A instância privada (10.0.2.25) tenta acessar um serviço externo na internet (203.0.113.50). O NAT Gateway está ativo, mas a tabela de rotas da sub-rede privada não tem a rota 0.0.0.0/0 que leva até ele.",
    observationOverride: "Compare o NAT Gateway ativo com a tabela de rotas da sub-rede privada, em que a rota 0.0.0.0/0 está ausente.",
    resultOverride: "Estar na mesma VPC não basta. A sub-rede privada só usa o NAT Gateway quando sua tabela de rotas aponta 0.0.0.0/0 para ele. Sem essa rota, a requisição nem chega ao NAT Gateway.",
  },
  "public-route": {
    stepTitleOverride: "Falta a rota até o Internet Gateway (saída indisponível)",
    happeningOverride: "A requisição da instância privada (10.0.2.25) chega ao NAT Gateway e para ali. A tabela de rotas da sub-rede pública não tem a rota 0.0.0.0/0 que leva ao Internet Gateway.",
    observationOverride: "Siga a requisição até o NAT Gateway. Depois, veja na tabela de rotas da sub-rede pública que a rota 0.0.0.0/0 está ausente.",
    resultOverride: "O NAT Gateway também depende de uma rota. Ele só alcança a internet quando a tabela da sub-rede pública, onde ele fica, aponta 0.0.0.0/0 para o Internet Gateway.",
  },
};

function deriveNatVisual({ stepIndex, params }) {
  const { natConfigured, privateRoute, publicRoute, flowMode } = params;
  const diag = diagnoseOutbound(params);

  const highlightPrivateDefault = diag.ok && ["outbound-priv", "translating", "internet-reach"].includes(flowMode);
  const highlightPublicDefault = diag.ok && ["translating", "internet-reach"].includes(flowMode);

  const packets = [];
  let inspector;

  if (flowMode === "unsolicited") {
    packets.push(
      { edgeId: "unsolicited-igw", kind: "blocked", label: "Nova conexão", staticAt: 0.55, offset: 0.1 },
      { edgeId: "igw-nat-inbound", kind: "blocked", label: "Sem sessão · Descartado", blockedAt: 0.84 },
    );
    inspector = {
      stage: "Tentativa externa não solicitada",
      sourceIp: "203.0.113.99 (cliente externo)",
      translatedIp: "A tabela de estado do NAT não tem registro de tradução reversa para esse pacote",
      destIp: "198.51.100.42 (Elastic IP do NAT Gateway)",
      status: "✕ Bloqueado no NAT Gateway (conexão iniciada de fora)",
      note: "Diferença essencial: a resposta da Etapa 6 pertencia a uma conexão iniciada pela instância privada; já esta tentativa nova não possui sessão prévia e não chega a 10.0.2.25.",
    };
  } else if (!diag.ok) {
    if (diag.blocker === "private-route" || diag.blocker === "nat") {
      packets.push({ edgeId: "ec2-nat", kind: "blocked", label: "Sem saída IPv4", blockedAt: 0.68 });
    } else {
      packets.push(
        { edgeId: "ec2-nat", kind: "traffic", label: "10.0.2.25", staticAt: 0.55 },
        { edgeId: "nat-igw", kind: "blocked", label: "Sem rota p/ IGW", blockedAt: 0.72 },
      );
    }
    inspector = {
      stage: "Saída indisponível",
      sourceIp: "10.0.2.25 (EC2 privada)",
      translatedIp: "Tradução não concluída",
      destIp: "203.0.113.50 (serviço externo)",
      status: `✕ ${diag.reason}`,
      note: "Para o Public NAT Gateway alcançar a internet, ele precisa residir em uma sub-rede pública cuja tabela de rotas aponte 0.0.0.0/0 para o IGW.",
    };
  } else if (flowMode === "response") {
    packets.push(
      { edgeId: "ext-igw-return", kind: "response", label: "Destino: EIP", offset: 0.08, staticAt: 0.45 },
      { edgeId: "igw-nat-return", kind: "response", label: "Destino: 10.0.1.10", offset: 0.32, staticAt: 0.54 },
      { edgeId: "nat-ec2-return", kind: "response", label: "Destino: 10.0.2.25", offset: 0.62, staticAt: 0.62 },
    );
    inspector = {
      stage: "Retorno legítimo de conexão iniciada internamente",
      sourceIp: "203.0.113.50 (serviço externo)",
      translatedIp: "Destino 198.51.100.42 → 10.0.1.10 → 10.0.2.25",
      destIp: "10.0.2.25 (EC2 privada)",
      status: "✓ Resposta entregue à instância privada",
      note: "Como a conexão saiu primeiro de 10.0.2.25, o NAT Gateway mantém o registro da sessão e traduz o pacote de resposta de volta para a instância.",
    };
  } else if (flowMode === "internet-reach") {
    packets.push(
      { edgeId: "nat-igw", kind: "traffic", label: "Orig: 10.0.1.10", offset: 0.12, staticAt: 0.5 },
      { edgeId: "igw-ext", kind: "traffic", label: "Orig: 198.51.100.42", offset: 0.54, staticAt: 0.66 },
    );
    inspector = {
      stage: "Chegada ao serviço externo na internet",
      sourceIp: "198.51.100.42 (Elastic IP do NAT Gateway)",
      translatedIp: "Endereço privado 10.0.2.25 permanece oculto na internet",
      destIp: "203.0.113.50 (repositório / API externa)",
      status: "✓ Serviço externo recebe requisição com origem no Elastic IP",
      note: "Para o servidor externo na internet, toda comunicação originada pelas instâncias privadas usando este NAT apresenta o Elastic IP 198.51.100.42.",
    };
  } else if (flowMode === "translating") {
    packets.push(
      { edgeId: "ec2-nat", kind: "traffic", label: "Orig: 10.0.2.25", offset: 0.1, staticAt: 0.48 },
      { edgeId: "nat-igw", kind: "traffic", label: "Orig: 10.0.1.10", offset: 0.55, staticAt: 0.58 },
      { edgeId: "igw-ext", kind: "traffic", label: "Orig: 198.51.100.42", offset: 0.75, staticAt: 0.58 },
    );
    inspector = {
      stage: "Tradução progressiva no NAT Gateway e no IGW",
      sourceIp: "10.0.2.25 (EC2 na sub-rede privada)",
      translatedIp: "NAT (10.0.1.10) → IGW mapeia para Elastic IP 198.51.100.42",
      destIp: "203.0.113.50",
      status: "✓ Endereço de origem traduzido e sessão registrada",
      note: "O NAT Gateway reescreve a origem para seu IP na sub-rede pública (10.0.1.10) e o Internet Gateway faz o mapeamento para o Elastic IP associado (198.51.100.42).",
    };
  } else if (flowMode === "outbound-priv") {
    packets.push({ edgeId: "ec2-nat", kind: "traffic", label: "10.0.2.25 → 203.0.113.50", offset: 0.2, staticAt: 0.55 });
    inspector = {
      stage: "Requisição iniciada na sub-rede privada",
      sourceIp: "10.0.2.25 (IP privado da instância)",
      translatedIp: "Encaminhado pela rota privada 0.0.0.0/0 → NAT Gateway",
      destIp: "203.0.113.50 (destino fora do CIDR 10.0.0.0/16)",
      status: "▶ Pacote direcionado ao Public NAT Gateway",
      note: "Como 203.0.113.50 não pertence ao CIDR 10.0.0.0/16, a tabela de rotas privada aplica a rota 0.0.0.0/0 apontando ao NAT Gateway.",
    };
  } else {
    inspector = {
      stage: "Topologia pronta para saída privada",
      sourceIp: "10.0.2.25 (EC2 privada)",
      translatedIp: "Elastic IP 198.51.100.42 associado ao Public NAT Gateway",
      destIp: "203.0.113.50",
      status: "✓ NAT Gateway e rotas pública e privada configurados",
      note: "Observe as duas tabelas de rotas abaixo: a privada aponta para o NAT Gateway e a pública aponta para o Internet Gateway.",
    };
  }

  return {
    headline: flowMode === "unsolicited"
      ? "Tentativa externa não solicitada descartada no NAT Gateway: a instância privada não aceita conexões iniciadas pela internet."
      : diag.reason,
    ...(flowMode === "outbound-blocked" ? diag.blocker === "nat" && privateRoute ? orphanRouteTexts : missingRouteTexts[diag.blocker] : {}),
    boundaries: {
      "pub-sub": { emphasized: highlightPublicDefault || stepIndex === 1 },
      "priv-sub": { emphasized: highlightPrivateDefault || stepIndex === 0 },
    },
    nodes: {
      "ext-service": {
        status: flowMode === "internet-reach" || flowMode === "response" ? "healthy" : "active",
        statusLabel: flowMode === "internet-reach" ? "Recebeu de 198.51.100.42" : "API / Atualizações",
      },
      "ext-unsolicited": {
        status: flowMode === "unsolicited" ? "blocked" : "standby",
        statusLabel: flowMode === "unsolicited" ? "Conexão recusada" : "Sem sessão ativa",
        dimmed: flowMode !== "unsolicited",
        emphasized: flowMode === "unsolicited",
      },
      igw: {
        status: publicRoute ? "healthy" : "degraded",
        statusLabel: publicRoute ? "Ativo · Mapeia EIP" : "Sem rota pública",
      },
      nat: {
        status: !natConfigured ? "unconfigured" : flowMode === "unsolicited" ? "blocked" : "healthy",
        statusLabel: !natConfigured
          ? "Não configurado"
          : flowMode === "unsolicited"
            ? "Descarta entrada sem sessão"
            : "EIP 198.51.100.42",
        dimmed: !natConfigured,
        emphasized: stepIndex === 1 || stepIndex === 3 || flowMode === "unsolicited",
      },
      "ec2-priv": {
        status: flowMode === "response" ? "healthy" : !diag.ok ? "blocked" : "active",
        statusLabel: flowMode === "unsolicited"
          ? "Protegida de entrada direta"
          : flowMode === "response"
            ? "Resposta recebida"
            : !diag.ok
              ? "Sem saída p/ internet"
              : "Inicia saída HTTPS",
        emphasized: stepIndex === 2 || flowMode === "response",
      },
    },
    // O rótulo da conexão segue a tabela de rotas: sem a rota, o desenho não pode anunciá-la.
    edges: {
      "ec2-nat": {
        ...(!privateRoute ? { label: "Sem rota 0.0.0.0/0 → NAT" } : !natConfigured ? { label: "Rota 0.0.0.0/0 sem destino" } : {}),
        active: diag.ok && ["outbound-priv", "translating"].includes(flowMode),
        kind: !diag.ok && (diag.blocker === "nat" || diag.blocker === "private-route") ? "blocked" : "traffic",
      },
      "nat-igw": {
        ...(publicRoute ? {} : { label: "Sem rota 0.0.0.0/0 → IGW" }),
        active: diag.ok && ["translating", "internet-reach"].includes(flowMode),
        kind: natConfigured && privateRoute && !publicRoute ? "blocked" : "traffic",
        dimmed: !natConfigured,
      },
      "igw-ext": {
        active: diag.ok && ["translating", "internet-reach"].includes(flowMode),
        dimmed: !diag.ok,
      },
      "ext-igw-return": {
        hidden: flowMode !== "response",
        active: flowMode === "response",
        kind: "response",
      },
      "igw-nat-return": {
        hidden: flowMode !== "response",
        active: flowMode === "response",
      },
      "nat-ec2-return": {
        hidden: flowMode !== "response",
        active: flowMode === "response",
        kind: "response",
      },
      "unsolicited-igw": {
        hidden: flowMode !== "unsolicited",
        active: false,
        kind: "blocked",
      },
      "igw-nat-inbound": {
        hidden: flowMode !== "unsolicited",
        active: false,
        kind: "blocked",
      },
    },
    packets,
    routeTables: [
      {
        title: "Tabela de rotas — Sub-rede pública (10.0.1.0/24)",
        routes: [
          { destination: "10.0.0.0/16", target: "local", status: "CIDR da VPC" },
          publicRoute
            ? { destination: "0.0.0.0/0", target: "igw-exemplo", active: highlightPublicDefault, status: "Saída p/ Internet" }
            : { destination: "0.0.0.0/0", target: "ausente", missing: true },
        ],
      },
      {
        title: "Tabela de rotas — Sub-rede privada (10.0.2.0/24)",
        routes: [
          { destination: "10.0.0.0/16", target: "local", status: "CIDR da VPC" },
          privateRoute
            ? {
                destination: "0.0.0.0/0",
                target: natConfigured ? "nat-publico" : "nat (ausente)",
                active: highlightPrivateDefault,
                missing: !natConfigured,
              }
            : { destination: "0.0.0.0/0", target: "ausente", missing: true },
        ],
      },
    ],
    packetInspector: inspector,
  };
}

export const vpcNatGatewayAnimation = validateExperienceModel({
  id: "vpc-nat-gateway",
  version: "1.0.0",
  title: "NAT Gateway · Saída Privada e Tradução de Endereços",
  teaser: "Observe a tradução de endereços",
  teaserSummary: "Veja uma instância em sub-rede privada acessar a internet via Public NAT Gateway e Elastic IP enquanto conexões externas não solicitadas são barradas.",
  service: {
    slug: "vpc",
    name: "Amazon VPC · Public NAT Gateway",
    icon: ["resources", "nat-gateway"],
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
  ],
  prediction: {
    sequenceId: "main",
    stepId: "configuration",
    question: "A EC2 privada pede um arquivo na internet. A rota aponta para o NAT público, que tem saída pelo Internet Gateway. Qual IP de origem o servidor externo vê?",
    options: ["O IP público do NAT.", "O IP privado da EC2."],
    correct: 0,
    explanation: "O NAT troca o IP da EC2 pelo IP privado do NAT. O Internet Gateway o traduz para o IP público do NAT. A resposta pode voltar pela mesma conexão.",
    events: ["send-outbound"],
    observed: { flowMode: "translating", privateRoute: true, outboundStarted: true },
    variation: {
      question: "Agora, sem a rota da sub-rede privada até o NAT, a EC2 tenta baixar o mesmo arquivo em uma nova conexão. O que acontece?",
      options: ["A EC2 usa o NAT por ele estar na mesma VPC.", "A saída fica bloqueada."],
      correct: 1,
      explanation: "A tabela da sub-rede privada precisa indicar o NAT como próximo salto para a internet. Sem essa rota, o pedido nem chega ao NAT.",
      events: ["toggle-private-route", "send-outbound"],
      observed: { flowMode: "outbound-blocked", privateRoute: false, outboundStarted: false },
    },
  },
  learningObjective: "Demonstrar como uma instância EC2 em sub-rede privada inicia conexões IPv4 de saída para a internet por meio de um Public NAT Gateway na sub-rede pública sem aceitar conexões de entrada não solicitadas.",
  intro: "Utilizamos um cenário didático simplificado com uma única Availability Zone para destacar as duas tabelas de rotas e a tradução de endereços IP (em produção crítica, implanta-se um NAT Gateway por AZ).",
  scenario: "Um servidor de aplicação ou banco em sub-rede privada precisa baixar atualizações de segurança na internet sem ficar exposto a conexões diretas vindas de fora.",
  assumptions: [
    "Topologia didática zonal em uma única AZ com Public NAT Gateway; arquiteturas de produção altamente disponíveis usam NAT Gateways independentes em cada AZ.",
    "Cenário focado em IPv4 e Public NAT Gateway (não aborda IPv6/Egress-only Internet Gateway nem Private NAT Gateway entre redes privadas).",
    "Os endereços públicos 198.51.100.42, 203.0.113.50 e 203.0.113.99 são blocos reservados para documentação (RFC 5737).",
  ],
  participants: [
    { id: "ec2-priv", name: "Instância EC2 privada", role: "Recurso na sub-rede privada (10.0.2.25) sem endereço IPv4 público", icon: ["resources", "instance"] },
    { id: "nat", name: "Public NAT Gateway", role: "Reside na sub-rede pública (10.0.1.10) com Elastic IP associado (198.51.100.42)", icon: ["resources", "nat-gateway"] },
    { id: "igw", name: "Internet Gateway", role: "Conecta a sub-rede pública à internet e mapeia o Elastic IP do NAT Gateway", icon: ["resources", "internet-gateway"] },
    { id: "ext-service", name: "Serviço externo", role: "Servidor de atualizações ou API externa na internet (203.0.113.50)", icon: ["resources", "internet"] },
    { id: "ext-unsolicited", name: "Cliente externo não solicitado", role: "Usuário externo tentando iniciar conexão direta não solicitada (203.0.113.99)", icon: ["resources", "client"] },
  ],
  topology: {
    viewBox: [940, 514],
    boundaries: [
      { id: "vpc", kind: "vpc", icon: "vpc", title: "Amazon VPC · 10.0.0.0/16", box: [248, 14, 676, 484] },
      { id: "az", kind: "zone", title: "Availability Zone · us-east-1a (recorte didático)", box: [364, 44, 542, 438] },
      { id: "pub-sub", kind: "public", icon: "public-subnet", title: "Sub-rede pública · 10.0.1.0/24", box: [384, 74, 502, 188] },
      { id: "priv-sub", kind: "private", icon: "private-subnet", title: "Sub-rede privada · 10.0.2.0/24", box: [384, 282, 502, 184] },
    ],
    nodes: [
      { id: "ext-service", title: "Serviço externo", subtitle: "203.0.113.50 (HTTPS)", icon: ["resources", "internet"], at: [96, 134] },
      { id: "ext-unsolicited", title: "Cliente externo", subtitle: "203.0.113.99 (não solicitado)", icon: ["resources", "client"], at: [96, 362] },
      { id: "igw", title: "Internet Gateway", subtitle: "Borda da VPC", icon: ["resources", "internet-gateway"], at: [272, 144] },
      { id: "nat", title: "Public NAT Gateway", subtitle: "10.0.1.10 · EIP 198.51.100.42", icon: ["resources", "nat-gateway"], at: [576, 136] },
      { id: "ec2-priv", title: "Instância EC2 privada", subtitle: "10.0.2.25 (só IP privado)", icon: ["resources", "instance"], at: [748, 352] },
    ],
    edges: [
      { id: "ec2-nat", from: "ec2-priv", to: "nat", kind: "traffic", label: "Rota 0.0.0.0/0 → NAT", labelAt: [678, 272], points: [[748, 318], [748, 136], [610, 136]] },
      { id: "nat-igw", from: "nat", to: "igw", kind: "traffic", label: "Rota 0.0.0.0/0 → IGW", labelAt: [432, 114], points: [[542, 136], [306, 136]] },
      { id: "igw-ext", from: "igw", to: "ext-service", kind: "traffic", label: "Orig: EIP", labelAt: [184, 112], points: [[238, 134], [130, 134]] },
      { id: "ext-igw-return", from: "ext-service", to: "igw", kind: "response", points: [[130, 153], [238, 153]] },
      { id: "igw-nat-return", from: "igw", to: "nat", kind: "response", points: [[306, 153], [542, 153]] },
      { id: "nat-ec2-return", from: "nat", to: "ec2-priv", kind: "response", points: [[610, 152], [846, 152], [846, 352], [782, 352]] },
      { id: "unsolicited-igw", from: "ext-unsolicited", to: "igw", kind: "blocked", label: "Tentativa externa", labelAt: [184, 340], points: [[130, 362], [272, 362], [272, 232]] },
      { id: "igw-nat-inbound", from: "igw", to: "nat", kind: "blocked", label: "Bloqueado sem sessão", labelAt: [426, 246], points: [[292, 232], [536, 232], [536, 224]] },
    ],
  },
  initialParams: stepPreset(0),
  configurationParams: ["natConfigured", "privateRoute", "publicRoute"],
  applyStepParams(stepIndex) {
    return stepPreset(stepIndex);
  },
  states: [
    { id: "without-nat", description: "Instância privada sem conectividade IPv4 de saída para a internet." },
    { id: "configured", description: "Public NAT Gateway com Elastic IP e tabelas de rotas configuradas." },
    { id: "outbound-request", description: "Instância privada envia requisição encaminhada pela rota privada." },
    { id: "address-translation", description: "Tradução de endereço pelo NAT Gateway e mapeamento para Elastic IP no IGW." },
    { id: "external-service", description: "Serviço externo recebe requisição com o Elastic IP do NAT Gateway." },
    { id: "return-response", description: "Resposta legítima traduzida de volta até a instância privada." },
    { id: "unsolicited-blocked", description: "Tentativa externa não solicitada descartada no NAT Gateway." },
  ],
  steps: [
    {
      id: "without-nat",
      shortTitle: "Sem saída",
      title: "Sem NAT Gateway (saída indisponível)",
      durationMs: 3800,
      happening: "A instância privada (10.0.2.25) tenta acessar um serviço externo na internet (203.0.113.50), mas não há NAT Gateway nem rota 0.0.0.0/0 na sub-rede privada.",
      guidedObservation: "Verifique a tabela de rotas da sub-rede privada: apenas o destino interno 10.0.0.0/16 → local está disponível.",
      resultExplanation: "Sem endereço público próprio nem NAT Gateway configurado, recursos em sub-redes privadas permanecem isolados da internet IPv4.",
    },
    {
      id: "configuration",
      shortTitle: "Configuração",
      title: "Public NAT Gateway, Elastic IP e tabelas de rotas",
      durationMs: 4000,
      happening: "O Public NAT Gateway é implantado na sub-rede pública com um Elastic IP (198.51.100.42) e as rotas privada (0.0.0.0/0 → NAT) e pública (0.0.0.0/0 → IGW) são ativadas.",
      guidedObservation: "Repare que o NAT Gateway fica na sub-rede pública — e não na privada — porque ele próprio precisa alcançar o Internet Gateway.",
      resultExplanation: "Um erro clássico em provas é colocar o Public NAT Gateway dentro da sub-rede privada; sem rota para o IGW, ele não alcança a internet.",
    },
    {
      id: "outbound-request",
      shortTitle: "Saída privada",
      title: "Requisição de saída iniciada pela instância privada",
      durationMs: 4000,
      happening: "A instância 10.0.2.25 inicia uma requisição HTTPS para 203.0.113.50, que é encaminhada pela tabela de rotas privada ao NAT Gateway.",
      guidedObservation: "Veja a linha 0.0.0.0/0 → nat-publico destacada na tabela de rotas privada e o IP de origem privado no inspetor.",
      resultExplanation: "Como o destino externo está fora de 10.0.0.0/16, a sub-rede privada utiliza sua rota padrão apontando ao NAT Gateway.",
    },
    {
      id: "translation",
      shortTitle: "Tradução IP",
      title: "Tradução de endereço e mapeamento para Elastic IP",
      durationMs: 4400,
      happening: "O NAT Gateway substitui a origem 10.0.2.25 pelo seu IP privado (10.0.1.10), usa a tabela de rotas pública rumo ao IGW, e o IGW mapeia a origem para o Elastic IP 198.51.100.42.",
      guidedObservation: "Acompanhe no inspetor de cabeçalho IP a transformação progressiva: 10.0.2.25 → 10.0.1.10 → 198.51.100.42.",
      resultExplanation: "O Network Address Translation registra a sessão ativa em sua tabela de estado para saber devolver a resposta futura à instância correta.",
    },
    {
      id: "internet",
      shortTitle: "Na internet",
      title: "Serviço externo recebe a requisição com Elastic IP",
      durationMs: 3800,
      happening: "A requisição chega ao serviço externo (203.0.113.50) apresentando como origem pública o Elastic IP 198.51.100.42 do NAT Gateway.",
      guidedObservation: "Confirme que o endereço privado 10.0.2.25 não é exposto na internet.",
      resultExplanation: "O serviço externo responde ao Elastic IP 198.51.100.42 sem conhecer a topologia interna da sub-rede privada.",
    },
    {
      id: "response",
      shortTitle: "Resposta",
      title: "Resposta legítima traduzida de volta",
      durationMs: 4200,
      happening: "O IGW mapeia o destino de Elastic IP para 10.0.1.10. Em seguida, o NAT Gateway restaura o destino 10.0.2.25 e entrega a resposta à instância privada.",
      guidedObservation: "Siga o retorno e compare o endereço de destino antes do IGW, entre o IGW e o NAT Gateway, e na sub-rede privada.",
      resultExplanation: "Respostas a conexões iniciadas de dentro da sub-rede privada são reconhecidas na tabela de estado do NAT Gateway e encaminhadas normalmente.",
    },
    {
      id: "unsolicited-inbound",
      shortTitle: "Entrada bloqueada",
      title: "Tentativa externa não solicitada é descartada",
      durationMs: 4400,
      happening: "Um cliente externo (203.0.113.99) tenta iniciar por conta própria uma nova conexão apontando para o Elastic IP do NAT Gateway.",
      guidedObservation: "Compare esta tentativa, bloqueada no NAT Gateway, com a resposta legítima da etapa anterior.",
      resultExplanation: "O Public NAT Gateway permite conexões iniciadas de dentro para fora (e suas respostas), mas não encaminha novas conexões iniciadas na internet para instâncias privadas.",
    },
  ],
  transitions: [
    { from: "without-nat", to: "configuration", trigger: "next / toggle-nat" },
    { from: "configuration", to: "outbound-request", trigger: "next / send-outbound" },
    { from: "outbound-request", to: "translation", trigger: "next" },
    { from: "translation", to: "internet", trigger: "next" },
    { from: "internet", to: "response", trigger: "next / observe-response" },
    { from: "response", to: "unsolicited-inbound", trigger: "next / simulate-unsolicited" },
  ],
  events: [
    { id: "toggle-nat", label: "Configurar ou remover NAT Gateway" },
    { id: "toggle-private-route", label: "Configurar ou remover rota privada" },
    { id: "toggle-public-route", label: "Configurar ou remover rota pública" },
    { id: "send-outbound", label: "Enviar requisição de saída" },
    { id: "observe-response", label: "Observar resposta" },
    { id: "simulate-unsolicited", label: "Simular conexão externa não solicitada" },
    { id: "reset-scenario", label: "Reiniciar" },
  ],
  controls: [
    { id: "nat", type: "toggle", param: "natConfigured", event: "toggle-nat", inactiveLabel: "Configurar NAT Gateway", activeLabel: "NAT Gateway ativo (remover)" },
    { id: "priv-rt", type: "toggle", param: "privateRoute", event: "toggle-private-route", inactiveLabel: "Configurar rota privada", activeLabel: "Rota privada ativa (remover)" },
    { id: "pub-rt", type: "toggle", param: "publicRoute", event: "toggle-public-route", inactiveLabel: "Configurar rota pública", activeLabel: "Rota pública ativa (remover)" },
    { id: "out", type: "button", event: "send-outbound", label: "Enviar requisição de saída", variant: "primary" },
    { id: "resp", type: "button", event: "observe-response", label: "Observar resposta" },
    { id: "unsol", type: "button", event: "simulate-unsolicited", label: "Simular entrada não solicitada" },
  ],
  animations: {
    natPrivateIp: "10.0.1.10",
    natElasticIp: "198.51.100.42",
    instancePrivateIp: "10.0.2.25",
  },
  deriveVisualState: deriveNatVisual,
  reduceEvent({ eventId, params }) {
    if (eventId === "reset-scenario") {
      return {
        valid: true,
        stepIndex: 0,
        stepProgress: 0,
        params: stepPreset(0),
        outcome: {
          tone: "info",
          title: "Cenário reiniciado",
          detail: "Sub-rede privada voltou ao estado inicial sem NAT Gateway configurado.",
          announcement: "Cenário reiniciado sem NAT Gateway.",
        },
      };
    }

    if (eventId === "simulate-unsolicited") {
      if (!params.natConfigured || !params.publicRoute) {
        return { valid: false, error: "Para testar a entrada pelo Elastic IP, configure o Public NAT Gateway e sua rota pública para o Internet Gateway." };
      }
      return {
        valid: true,
        stepIndex: 6,
        stepProgress: 0.75,
        params: { ...params, flowMode: "unsolicited" },
        outcome: {
          tone: "danger",
          title: "Conexão externa não solicitada descartada",
          detail: "O cliente externo tentou iniciar uma conexão pelo Elastic IP. Sem uma sessão correspondente, o NAT Gateway descartou o pacote.",
          announcement: "Conexão externa não solicitada descartada pelo NAT Gateway; a instância privada permaneceu inacessível diretamente.",
        },
      };
    }

    const next = { ...params };
    if (eventId === "toggle-nat") next.natConfigured = !params.natConfigured;
    else if (eventId === "toggle-private-route") next.privateRoute = !params.privateRoute;
    else if (eventId === "toggle-public-route") next.publicRoute = !params.publicRoute;

    const diag = diagnoseOutbound(next);

    if (eventId === "observe-response") {
      if (!diag.ok) {
        return {
          valid: true,
          stepIndex: 0,
          stepProgress: 0.6,
          params: { ...next, flowMode: "outbound-blocked" },
          outcome: {
            tone: "warning",
            title: "Não há resposta sem saída funcional",
            detail: diag.reason,
            announcement: diag.reason,
          },
        };
      }
      if (!params.outboundStarted) {
        return { valid: false, error: "Envie uma requisição de saída para abrir a sessão antes de observar a resposta." };
      }
      return {
        valid: true,
        stepIndex: 5,
        stepProgress: 0.65,
        params: { ...next, flowMode: "response" },
        outcome: {
          tone: "success",
          title: "Resposta legítima recebida pela instância privada",
          detail: "O retorno de 203.0.113.50 foi traduzido de 198.51.100.42 de volta para 10.0.2.25 pelo NAT Gateway.",
          announcement: "Resposta da conexão iniciada internamente traduzida de volta e entregue a 10.0.2.25.",
        },
      };
    }

    if (eventId === "send-outbound") {
      if (!diag.ok) {
        return {
          valid: true,
          stepIndex: 0,
          stepProgress: 0.6,
          params: { ...next, flowMode: "outbound-blocked" },
          outcome: {
            tone: "warning",
            title: "Requisição de saída bloqueada",
            detail: diag.reason,
            announcement: diag.reason,
          },
        };
      }
      return {
        valid: true,
        stepIndex: 3,
        stepProgress: 0.65,
        params: { ...next, outboundStarted: true, flowMode: "translating" },
        outcome: {
          tone: "success",
          title: "Saída traduzida pelo Public NAT Gateway",
          detail: "Origem 10.0.2.25 traduzida no NAT Gateway e mapeada no IGW para o Elastic IP 198.51.100.42 rumo a 203.0.113.50.",
          announcement: "Requisição de saída traduzida de 10.0.2.25 para o Elastic IP 198.51.100.42.",
        },
      };
    }

    next.outboundStarted = false;
    next.flowMode = diag.ok ? "ready" : "outbound-blocked";
    return {
      valid: true,
      stepIndex: diag.ok ? 1 : 0,
      stepProgress: 0.55,
      params: next,
      outcome: {
        tone: diag.ok ? "success" : "warning",
        title: diag.ok ? "Configuração de NAT pronta" : "Configuração de rota ou NAT incompleta",
        detail: diag.reason,
        announcement: diag.reason,
      },
    };
  },
  conceptSummary: "Um Public NAT Gateway (implantado em uma sub-rede pública com Elastic IP e rota para o IGW) permite que instâncias em sub-redes privadas iniciem conexões IPv4 de saída para a internet sem aceitar conexões de entrada não solicitadas.",
  distinctions: [
    {
      title: "NAT Gateway não substitui um firewall",
      text: "Embora impeça novas conexões de entrada não solicitadas por efeito da tradução de estado, controles explícitos de portas, protocolos e origens/destinos continuam sendo papel de Security Groups e NACLs.",
    },
    {
      title: "Public NAT Gateway × Private NAT Gateway",
      text: "O Public NAT Gateway usa Elastic IP e Internet Gateway para acessar a internet; o Private NAT Gateway traduz endereços entre VPCs ou redes privadas sem usar Internet Gateway.",
    },
    {
      title: "Alta disponibilidade em produção",
      text: "O exemplo é um Public NAT Gateway zonal em uma única AZ. Com NAT zonal em várias AZs, roteie cada sub-rede privada ao NAT da mesma zona para evitar dependência entre zonas.",
    },
  ],
  reflectionQuestion: {
    prompt: "Por que a resposta do servidor externo na Etapa 6 chega à instância privada, mas a conexão do cliente externo na Etapa 7 é bloqueada?",
    answer: "Porque na Etapa 6 o pacote é o retorno de uma sessão que a própria instância privada (10.0.2.25) abriu no NAT Gateway. Na Etapa 7, trata-se de uma conexão nova iniciada de fora sem entrada correspondente na tabela de tradução.",
  },
  references: [
    {
      label: "NAT Gateways no Guia do Usuário da Amazon VPC",
      url: "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html",
    },
  ],
  staticAlternative: {
    summary: "Demonstração em sete etapas comparando o fluxo de saída de uma instância privada via Public NAT Gateway com o descarte de tentativas externas não solicitadas.",
    rows: [
      ["1. Sem NAT", "Sub-rede privada", "Instância 10.0.2.25 tenta sair sem NAT nem rota 0.0.0.0/0.", "Conectividade IPv4 com a internet indisponível."],
      ["2. Configuração", "Public NAT + Tabelas de rotas", "NAT com Elastic IP 198.51.100.42 na sub-rede pública; rotas privada (→ NAT) e pública (→ IGW).", "Caminho de saída habilitado."],
      ["3. Requisição de saída", "Tabela de rotas privada", "Encaminha pacote de 10.0.2.25 destinado a 203.0.113.50 para o NAT Gateway.", "Pacote chega ao NAT na sub-rede pública."],
      ["4. Tradução", "Public NAT Gateway + IGW", "Origem reescrita para 10.0.1.10 e mapeada para o Elastic IP 198.51.100.42.", "Sessão registrada para retorno."],
      ["5. Internet", "Serviço externo", "Recebe requisição com origem pública 198.51.100.42.", "IP privado da instância permanece oculto."],
      ["6. Resposta", "IGW + Public NAT Gateway", "Traduz destino de volta para 10.0.2.25.", "Resposta legítima entregue à instância privada."],
      ["7. Entrada não solicitada", "Public NAT Gateway", "Cliente externo 203.0.113.99 tenta iniciar nova conexão.", "Pacote descartado por ausência de sessão iniciada internamente."],
    ],
  },
});
