// Experiência 03 — Amazon Route 53 (Resolução DNS, Cache/TTL e Failover DNS)
// Modelo pedagógico declarativo para o CLF-C02 com duas sequências complementares.

import { validateExperienceModel } from "../../../aws-animations-schema.js";

function resolutionPreset(stepIndex) {
  switch (stepIndex) {
    case 0:
      return { cacheState: "empty", ttlSeconds: 0, mode: "step-1" };
    case 1:
      return { cacheState: "empty", ttlSeconds: 0, mode: "step-2" };
    case 2:
      return { cacheState: "empty", ttlSeconds: 0, mode: "step-3" };
    case 3:
      return { cacheState: "empty", ttlSeconds: 0, mode: "step-4" };
    case 4:
      return { cacheState: "storing", ttlSeconds: 60, mode: "step-5" };
    case 5:
      return { cacheState: "valid", ttlSeconds: 60, mode: "step-6" };
    default:
      return { cacheState: "valid", ttlSeconds: 52, mode: "step-7" };
  }
}

function deriveResolutionVisual({ stepIndex, params }) {
  const { cacheState, ttlSeconds, mode } = params;
  const warmHit = mode === "warm-hit";
  const authoritativeNeeded = !warmHit && cacheState !== "valid";

  const packets = [];
  if (warmHit) {
    packets.push(
      { edgeId: "browser-resolver", kind: "dnsQuery", label: "DNS ?", offset: 0.08, staticAt: 0.38 },
      { edgeId: "resolver-browser", kind: "dnsAnswer", label: "Cache 198.51.100.10", offset: 0.42, staticAt: 0.66 },
      { edgeId: "browser-app", kind: "traffic", label: "HTTPS direto", offset: 0.68, staticAt: 0.56 },
    );
  } else if (stepIndex === 0) {
    packets.push({ edgeId: "user-browser", kind: "traffic", label: "app.exemplo.org", offset: 0.1, staticAt: 0.55 });
  } else if (stepIndex === 1 || stepIndex === 2) {
    packets.push({ edgeId: "browser-resolver", kind: "dnsQuery", label: "A? app.exemplo.org", offset: 0.15, staticAt: 0.55 });
  } else if (stepIndex === 3) {
    packets.push({ edgeId: "resolver-r53", kind: "dnsQuery", label: "Consulta autoritativa", offset: 0.18, staticAt: 0.55 });
  } else if (stepIndex === 4) {
    packets.push({ edgeId: "r53-resolver", kind: "dnsAnswer", label: "198.51.100.10 · TTL 60s", offset: 0.2, staticAt: 0.55 });
  } else if (stepIndex === 5) {
    packets.push({ edgeId: "resolver-browser", kind: "dnsAnswer", label: "198.51.100.10", offset: 0.22, staticAt: 0.58 });
  } else {
    packets.push({ edgeId: "browser-app", kind: "traffic", label: "HTTPS → 198.51.100.10", offset: 0.14, staticAt: 0.54 });
  }

  return {
    headline: warmHit
      ? "Cache válido no resolvedor: a resposta é entregue sem consultar novamente o Route 53, e o tráfego HTTPS segue direto à aplicação."
      : stepIndex === 6
        ? "Com o IP resolvido, o navegador conecta-se diretamente à aplicação via HTTPS, sem passar pelo Route 53."
        : "O Amazon Route 53 responde consultas DNS na Hosted Zone pública; ele não intermedia pacotes HTTP/HTTPS.",
    boundaries: {
      hz: { emphasized: stepIndex === 3 || stepIndex === 4 },
      vpc: { emphasized: stepIndex === 6 || warmHit },
    },
    nodes: {
      user: { status: "active", statusLabel: "Digita domínio" },
      browser: {
        status: "active",
        statusLabel: stepIndex === 6 || warmHit ? "Conecta HTTPS direto" : "Aguarda IP",
        emphasized: stepIndex === 6 || warmHit,
      },
      resolver: {
        status: cacheState === "valid" ? "cached" : cacheState === "expired" ? "expired" : "initializing",
        statusLabel: cacheState === "valid"
          ? `Cache válido (TTL ${ttlSeconds}s)`
          : cacheState === "expired"
            ? "TTL expirado (0s)"
            : "Cache vazio",
        emphasized: stepIndex === 2 || stepIndex === 5 || warmHit || cacheState === "expired",
      },
      route53: {
        status: "healthy",
        statusLabel: warmHit ? "Não consultado (cache)" : "Hosted Zone autoritativa",
        dimmed: warmHit,
        emphasized: stepIndex === 3 || stepIndex === 4,
      },
      app: {
        status: stepIndex === 6 || warmHit ? "healthy" : "standby",
        statusLabel: stepIndex === 6 || warmHit ? "Recebe HTTPS direto" : "198.51.100.10",
        emphasized: stepIndex === 6 || warmHit,
      },
    },
    edges: {
      "user-browser": { active: stepIndex === 0 },
      "browser-resolver": { active: [1, 2].includes(stepIndex) || warmHit },
      "resolver-r53": { active: stepIndex === 3, dimmed: warmHit || (!authoritativeNeeded && stepIndex > 4) },
      "r53-resolver": { active: stepIndex === 4, dimmed: warmHit },
      "resolver-browser": { active: stepIndex === 5 || warmHit },
      "browser-app": { active: stepIndex === 6 || warmHit },
    },
    packets,
    dnsInspector: {
      domain: "app.exemplo.org",
      cacheState: cacheState === "valid" ? "Armazenado no resolvedor" : cacheState === "expired" ? "Expirado (exige nova consulta)" : "Sem registro armazenado",
      ttlLabel: cacheState === "valid" ? `${ttlSeconds} s restantes (ilustrativo)` : "0 s",
      returnedIp: cacheState === "empty" && stepIndex < 4 ? "Aguardando resolução" : "198.51.100.10 (Registro A)",
      targetLabel: stepIndex === 6 || warmHit ? "Conexão HTTPS direta à Aplicação (198.51.100.10)" : "Resolução de nome em andamento",
      note: warmHit
        ? "Enquanto o TTL estiver válido no resolvedor, ele responde localmente sem acionar o servidor autoritativo."
        : "Repare que não existe linha HTTP/HTTPS passando pelo Route 53: o serviço responde apenas ao plano DNS.",
    },
  };
}

function failoverPreset(stepIndex) {
  switch (stepIndex) {
    case 0:
      return { primaryHealthy: true, cacheExpired: true, phase: "normal" };
    case 1:
      return { primaryHealthy: false, cacheExpired: false, phase: "detecting" };
    case 2:
      return { primaryHealthy: false, cacheExpired: false, phase: "split-cache" };
    case 3:
      return { primaryHealthy: false, cacheExpired: true, phase: "secondary-all" };
    default:
      return { primaryHealthy: true, cacheExpired: true, phase: "recovered" };
  }
}

function deriveFailoverVisual({ params }) {
  const { primaryHealthy, cacheExpired, phase } = params;
  const detecting = phase === "detecting";
  const recoveringCaches = phase === "recovered";
  const returnedIp = primaryHealthy || detecting ? "198.51.100.10 (Primário)" : "203.0.113.20 (Secundário)";
  const staleClientStillHitsPrimary = !detecting && !primaryHealthy && !cacheExpired;

  const packets = [];
  if (primaryHealthy) {
    packets.push(
      { edgeId: "r53-hc-primary", kind: "health", label: "Health check OK", offset: 0.1, staticAt: 0.48 },
      { edgeId: "r53-resolver-fo", kind: "dnsAnswer", label: "198.51.100.10", offset: 0.35, staticAt: 0.55 },
      { edgeId: "fresh-primary", kind: "traffic", label: "HTTPS → Primário", offset: 0.6, staticAt: 0.62 },
    );
  } else if (detecting) {
    packets.push(
      { edgeId: "r53-hc-primary", kind: "blocked", label: "Health check falhou", blockedAt: 0.78 },
      { edgeId: "r53-hc-secondary", kind: "health", label: "Secundário OK", offset: 0.4, staticAt: 0.55 },
      { edgeId: "r53-resolver-fo", kind: "dnsAnswer", label: "198.51.100.10", offset: 0.12, staticAt: 0.52 },
      { edgeId: "fresh-primary", kind: "blocked", label: "HTTPS falha", blockedAt: 0.8 },
    );
  } else if (staleClientStillHitsPrimary) {
    packets.push(
      { edgeId: "r53-resolver-fo", kind: "dnsAnswer", label: "Novo: 203.0.113.20", offset: 0.12, staticAt: 0.52 },
      { edgeId: "fresh-secondary", kind: "traffic", label: "HTTPS → Secundário", offset: 0.42, staticAt: 0.6 },
      { edgeId: "cached-primary-stale", kind: "blocked", label: "Cache antigo → Falha", blockedAt: 0.8 },
    );
  } else {
    packets.push(
      { edgeId: "r53-resolver-fo", kind: "dnsAnswer", label: "203.0.113.20", offset: 0.15, staticAt: 0.52 },
      { edgeId: "fresh-secondary", kind: "traffic", label: "HTTPS → Secundário", offset: 0.55, staticAt: 0.64 },
    );
  }

  return {
    headline: detecting
      ? "O primário falha nos health checks. Até atingir o limiar, o DNS autoritativo ainda responde com o endereço do primário."
      : primaryHealthy
      ? "Destino primário saudável: o Route 53 responde o IP primário (198.51.100.10) nas consultas DNS."
      : staleClientStillHitsPrimary
        ? "Route 53 já responde o secundário (203.0.113.20) para novas consultas, mas clientes com cache ativo ainda podem tentar o IP antigo até o TTL expirar."
        : "Com o cache expirado, as consultas recebem o destino secundário saudável (203.0.113.20).",
    nodes: {
      "client-fresh": {
        status: "active",
        statusLabel: detecting ? "DNS ainda aponta ao primário" : primaryHealthy ? "Usa primário" : "Nova consulta → Secundário",
      },
      "client-cached": {
        status: staleClientStillHitsPrimary || detecting ? "degraded" : recoveringCaches ? "cached" : "healthy",
        statusLabel: staleClientStillHitsPrimary ? "Cache antigo ainda vigente" :
          detecting || recoveringCaches ? "Cache anterior segue válido" : "Consulta alinhada ao DNS",
        emphasized: staleClientStillHitsPrimary || recoveringCaches,
      },
      "resolver-fo": {
        status: staleClientStillHitsPrimary || detecting || recoveringCaches ? "cached" : "active",
        statusLabel: detecting || recoveringCaches ? "Resolução anterior vigente" :
          staleClientStillHitsPrimary ? "Parte em cache antigo" : "Resposta autoritativa atual",
      },
      "route53-fo": {
        status: "healthy",
        statusLabel: detecting ? "Verificações em andamento" : primaryHealthy ? "Política Failover → Primário" : "Failover ativo → Secundário",
        emphasized: true,
      },
      primary: {
        status: primaryHealthy ? "healthy" : detecting ? "checking" : "unhealthy",
        statusLabel: primaryHealthy ? "Saudável · 198.51.100.10" :
          detecting ? "Verificações falhando" : "Não saudável · 198.51.100.10",
        dimmed: !primaryHealthy && !staleClientStillHitsPrimary,
        emphasized: !primaryHealthy,
      },
      secondary: {
        status: !primaryHealthy && !detecting ? "healthy" : "standby",
        statusLabel: !primaryHealthy && !detecting ? "Ativo no failover · 203.0.113.20" : "Saudável em espera · 203.0.113.20",
        emphasized: !primaryHealthy && !detecting,
      },
    },
    edges: {
      "fresh-resolver": { active: true },
      "r53-resolver-fo": { active: true },
      "r53-hc-primary": { active: primaryHealthy, kind: primaryHealthy ? "health" : "blocked" },
      "r53-hc-secondary": { active: !primaryHealthy },
      "fresh-primary": { active: primaryHealthy, hidden: !primaryHealthy && !detecting, kind: detecting ? "blocked" : "traffic" },
      "fresh-secondary": { active: !primaryHealthy && !detecting, hidden: primaryHealthy || detecting },
      "cached-primary-stale": { hidden: !staleClientStillHitsPrimary, active: false, kind: "blocked" },
    },
    packets,
    dnsInspector: {
      domain: "app.exemplo.org (Política Failover)",
      cacheState: detecting ? "Aguardando a decisão dos health checks" : staleClientStillHitsPrimary ? "Transição: alguns clientes retêm IP antigo em cache" :
        recoveringCaches ? "Novas consultas preferem o primário. Caches ainda válidos conservam seus endereços." : "Consultas alinhadas à resposta autoritativa atual",
      ttlLabel: staleClientStillHitsPrimary || detecting || recoveringCaches ? "TTL dos caches existentes preservado" : "Renovado após expiração",
      returnedIp,
      targetLabel: detecting ? "Primário ainda publicado (198.51.100.10), com falha" : primaryHealthy ? "Destino primário (198.51.100.10)" : "Destino secundário saudável (203.0.113.20)",
      note: "O TTL não é garantia matemática exata do tempo total de failover: entram na conta o intervalo dos health checks e o respeito ao TTL por resolvedores e navegadores.",
    },
  };
}

export const route53DnsFailoverAnimation = validateExperienceModel({
  id: "route-53-dns-failover",
  version: "1.0.0",
  title: "Amazon Route 53 · Resolução DNS, Cache TTL e Failover",
  teaser: "Entenda a resolução DNS",
  teaserSummary: "Explore como o Route 53 responde consultas DNS, o efeito do cache por TTL e o redirecionamento por failover DNS sem intermediar o tráfego HTTP.",
  service: {
    slug: "route-53",
    name: "Amazon Route 53",
    icon: ["services", "route-53"],
  },
  domain: {
    id: "3",
    title: "Tecnologia e serviços da nuvem",
  },
  tasks: ["1.2", "3.2", "3.5"],
  relatedRefs: [
    "s:route-53",
    "f:conectividade-e-dns",
    "f:multi-az-e-recuperacao",
    "c:route-53-cloudfront-global-accelerator",
  ],
  prediction: {
    sequenceId: "dns-resolution",
    stepId: "resolver-delivers",
    question: "O resolvedor DNS guardou uma resposta do Route 53. Chega outra consulta com o mesmo nome e tipo, dentro do prazo de validade (TTL). O que ele faz?",
    options: ["Consulta o Route 53 de novo.", "Usa a resposta em cache."],
    correct: 1,
    explanation: "Enquanto o TTL vale, o resolvedor pode reutilizar o endereço salvo. Assim, ele evita uma nova consulta ao Route 53.",
    events: ["new-query"],
    observed: { mode: "warm-hit", cacheState: "valid" },
    variation: {
      question: "O TTL expirou. Como o resolvedor atende à próxima consulta pelo mesmo registro?",
      options: ["Consulta o Route 53 de novo.", "Usa o endereço salvo até a conexão falhar."],
      correct: 0,
      explanation: "Com o prazo vencido, o resolvedor pede uma nova resposta ao Route 53. O endereço pode ser o mesmo, mas o prazo em cache recomeça.",
      events: ["expire-ttl", "new-query"],
      observed: { mode: "refreshed", cacheState: "valid" },
    },
  },
  learningObjective: "Compreender como o Amazon Route 53 resolve nomes de domínio, como resolvedores utilizam cache baseado em TTL e como políticas de failover DNS alteram respostas sem que o tráfego HTTP passe pelo Route 53.",
  intro: "Alterne entre os dois cenários abaixo para observar primeiro a resolução DNS com cache TTL e depois o failover DNS entre destino primário e secundário.",
  scenario: "Usuários acessam o domínio fictício app.exemplo.org hospedado em uma Hosted Zone pública do Amazon Route 53.",
  assumptions: [
    "O domínio app.exemplo.org e os endereços 198.51.100.10 / 203.0.113.20 são fictícios e reservados para fins didáticos.",
    "No cenário de failover, o destino secundário permanece saudável durante toda a demonstração.",
    "O tráfego HTTP/HTTPS da aplicação vai sempre do cliente diretamente ao endpoint de destino, nunca através do Route 53.",
  ],
  participants: [
    { id: "user", name: "Usuário e Navegador", role: "Iniciam o acesso ao nome de domínio e estabelecem a conexão HTTPS com o IP retornado", icon: ["resources", "client"] },
    { id: "resolver", name: "Resolvedor DNS recursivo", role: "Consulta o servidor autoritativo quando necessário e armazena respostas em cache pelo TTL", icon: ["resources", "internet"] },
    { id: "route53", name: "Amazon Route 53", role: "Serviço DNS autoritativo com Hosted Zone pública, registros e Health Checks", icon: ["services", "route-53"] },
    { id: "targets", name: "Aplicação (Primária / Secundária)", role: "Endpoints que recebem diretamente as requisições HTTP/HTTPS dos clientes", icon: ["resources", "alb"] },
  ],
  sequences: [
    {
      id: "dns-resolution",
      title: "1. Resolução DNS e cache TTL",
      topology: {
        viewBox: [940, 470],
        boundaries: [
          { id: "hz", kind: "edge", title: "Hosted Zone pública · app.exemplo.org", box: [596, 18, 326, 194] },
          { id: "vpc", kind: "vpc", icon: "vpc", title: "VPC · Aplicação de destino", box: [596, 256, 326, 194] },
        ],
        nodes: [
          { id: "user", title: "Usuário", subtitle: "Acessa domínio", icon: ["resources", "users"], at: [84, 232] },
          { id: "browser", title: "Navegador", subtitle: "Cliente HTTPS", icon: ["resources", "client"], at: [258, 232] },
          { id: "resolver", title: "Resolvedor DNS", subtitle: "Cache recursivo + TTL", icon: ["resources", "internet"], at: [464, 108] },
          { id: "route53", title: "Amazon Route 53", subtitle: "Registro A → 198.51.100.10", icon: ["services", "route-53"], at: [764, 102] },
          { id: "app", title: "Aplicação de destino", subtitle: "ALB · 198.51.100.10", icon: ["resources", "alb"], at: [764, 340] },
        ],
        edges: [
          { id: "user-browser", from: "user", to: "browser", kind: "traffic", label: "URL", labelAt: [170, 210], points: [[116, 232], [226, 232]] },
          { id: "browser-resolver", from: "browser", to: "resolver", kind: "dnsQuery", label: "Consulta DNS", labelAt: [338, 86], points: [[258, 200], [258, 108], [430, 108]] },
          { id: "resolver-r53", from: "resolver", to: "route53", kind: "dnsQuery", label: "DNS autoritativo", labelAt: [614, 72], points: [[498, 96], [730, 96]] },
          { id: "r53-resolver", from: "route53", to: "resolver", kind: "dnsAnswer", label: "IP + TTL", labelAt: [614, 146], points: [[730, 122], [498, 122]] },
          { id: "resolver-browser", from: "resolver", to: "browser", kind: "dnsAnswer", label: "Resposta DNS", labelAt: [378, 214], points: [[464, 198], [464, 232], [290, 232]] },
          { id: "browser-app", from: "browser", to: "app", kind: "traffic", label: "HTTPS direto à aplicação (sem passar pelo Route 53)", labelAt: [484, 382], points: [[258, 322], [258, 352], [730, 352]] },
        ],
      },
      initialParams: resolutionPreset(0),
      configurationParams: ["cacheState", "ttlSeconds"],
      applyStepParams(stepIndex) {
        return resolutionPreset(stepIndex);
      },
      states: [
        { id: "url-input", description: "Usuário solicita app.exemplo.org." },
        { id: "dns-request", description: "Navegador pede resolução ao resolvedor." },
        { id: "cache-check", description: "Resolvedor confere se há resposta válida em cache." },
        { id: "authoritative-query", description: "Consulta à Hosted Zone pública no Route 53." },
        { id: "authoritative-answer", description: "Route 53 responde o registro DNS e o TTL." },
        { id: "resolver-delivery", description: "Resolvedor guarda em cache e responde ao navegador." },
        { id: "http-connection", description: "Navegador abre HTTPS direto com a aplicação." },
      ],
      steps: [
        {
          id: "access-domain",
          shortTitle: "Acesso ao domínio",
          title: "Usuário acessa app.exemplo.org",
          durationMs: 3400,
          happening: "O usuário informa o nome amigável app.exemplo.org no navegador, que precisa descobrir o endereço IP correspondente antes de conectar.",
          guidedObservation: "Identifique os dois planos separados: acima fica a resolução DNS; abaixo ficará a conexão HTTP/HTTPS direta.",
          resultExplanation: "Redes TCP/IP encaminham pacotes por endereços IP; o DNS traduz nomes legíveis por humanos em endereços de rede.",
        },
        {
          id: "browser-asks-resolver",
          shortTitle: "Pedido ao resolvedor",
          title: "Navegador solicita resolução DNS",
          durationMs: 3400,
          happening: "O navegador envia uma consulta DNS ao resolvedor recursivo configurado na rede ou operadora do cliente.",
          guidedObservation: "Note o estilo pontilhado próprio para consulta DNS, distinto da linha contínua de tráfego HTTP/HTTPS.",
          resultExplanation: "O cliente não consulta diretamente a Hosted Zone autoritativa primeiro; ele recorre ao resolvedor recursivo.",
        },
        {
          id: "resolver-checks-cache",
          shortTitle: "Verificação de cache",
          title: "Resolvedor verifica seu cache local",
          durationMs: 3600,
          happening: "O resolvedor verifica se já possui uma resposta com TTL válido para app.exemplo.org; nesta primeira consulta o cache está vazio.",
          guidedObservation: "Use depois o botão 'Simular consulta com cache válido' para comparar o que muda nesta etapa.",
          resultExplanation: "Respostas em cache evitam consultas repetidas na internet e reduzem a latência percebida na resolução de nomes.",
        },
        {
          id: "query-route53",
          shortTitle: "Consulta autoritativa",
          title: "Consulta ao DNS autoritativo no Route 53",
          durationMs: 3800,
          happening: "Sem entrada válida no cache, o resolvedor consulta o servidor DNS autoritativo da Hosted Zone pública no Amazon Route 53.",
          guidedObservation: "Veja a consulta chegar ao limite da Hosted Zone pública do Route 53.",
          resultExplanation: "A Hosted Zone pública armazena os registros DNS que definem como responder às consultas de um domínio na internet.",
        },
        {
          id: "route53-responds",
          shortTitle: "Resposta do Route 53",
          title: "Route 53 retorna endereço IP e TTL",
          durationMs: 3800,
          happening: "O Route 53 lê o registro A configurado e devolve o endereço 198.51.100.10 acompanhado do TTL ilustrativo de 60 segundos.",
          guidedObservation: "Acompanhe o marcador tracejado de resposta DNS retornando ao resolvedor com o IP e o TTL.",
          resultExplanation: "O TTL (Time to Live) orienta por quanto tempo resolvedores podem reutilizar aquela resposta antes de consultar novamente o Route 53.",
        },
        {
          id: "resolver-delivers",
          shortTitle: "Entrega ao navegador",
          title: "Resolvedor armazena no cache e responde ao navegador",
          durationMs: 3600,
          happening: "O resolvedor guarda 198.51.100.10 em cache pelo TTL e entrega o endereço IP ao navegador do usuário.",
          guidedObservation: "Confira no painel do resolvedor que o cache agora consta como armazenado e válido.",
          resultExplanation: "Próximas consultas dentro da janela do TTL poderão ser respondidas diretamente pelo resolvedor.",
        },
        {
          id: "direct-https",
          shortTitle: "Conexão HTTPS direta",
          title: "Navegador conecta-se diretamente ao destino",
          durationMs: 4200,
          happening: "De posse do IP 198.51.100.10, o navegador abre a requisição HTTPS diretamente com o Application Load Balancer da aplicação.",
          guidedObservation: "Observe a trilha inferior: o tráfego HTTPS vai direto do Navegador à Aplicação, sem tocar no Amazon Route 53.",
          resultExplanation: "Route 53 é um serviço de DNS e controle de direcionamento por respostas DNS — não um proxy ou balanceador de pacotes HTTP.",
        },
      ],
      transitions: [
        { from: "access-domain", to: "browser-asks-resolver", trigger: "next" },
        { from: "browser-asks-resolver", to: "resolver-checks-cache", trigger: "next" },
        { from: "resolver-checks-cache", to: "query-route53", trigger: "next" },
        { from: "query-route53", to: "route53-responds", trigger: "next" },
        { from: "route53-responds", to: "resolver-delivers", trigger: "next" },
        { from: "resolver-delivers", to: "direct-https", trigger: "next" },
      ],
      events: [
        { id: "query-cold-cache", label: "Simular consulta sem cache" },
        { id: "query-warm-cache", label: "Simular consulta com cache válido" },
        { id: "expire-ttl", label: "Expirar o TTL didático" },
        { id: "new-query", label: "Realizar nova consulta" },
        { id: "reset-scenario", label: "Reiniciar" },
      ],
      controls: [
        { id: "cold", type: "button", event: "query-cold-cache", label: "Consulta sem cache", variant: "primary" },
        { id: "warm", type: "button", event: "query-warm-cache", label: "Consulta com cache válido" },
        { id: "expire", type: "button", event: "expire-ttl", label: "Expirar TTL didático" },
        { id: "requery", type: "button", event: "new-query", label: "Realizar nova consulta" },
      ],
      animations: {
        packetTypes: ["dnsQuery", "dnsAnswer", "traffic"],
      },
      deriveVisualState: deriveResolutionVisual,
      reduceEvent({ eventId, params }) {
        if (eventId === "reset-scenario") {
          return {
            valid: true,
            stepIndex: 0,
            stepProgress: 0,
            params: resolutionPreset(0),
            outcome: {
              tone: "info",
              title: "Resolução DNS reiniciada",
              detail: "Cache limpo para acompanhar passo a passo desde o primeiro acesso.",
              announcement: "Cenário de resolução DNS reiniciado com cache vazio.",
            },
          };
        }
        if (eventId === "query-cold-cache") {
          return {
            valid: true,
            stepIndex: 3,
            stepProgress: 0.55,
            params: { cacheState: "empty", ttlSeconds: 0, mode: "cold" },
            outcome: {
              tone: "info",
              title: "Consulta sem cache · Acionando Route 53",
              detail: "Sem resposta armazenada, o resolvedor consulta a Hosted Zone autoritativa no Amazon Route 53.",
              announcement: "Consulta sem cache: o resolvedor consulta o servidor autoritativo no Route 53.",
            },
          };
        }
        if (eventId === "query-warm-cache") {
          return {
            valid: true,
            stepIndex: 5,
            stepProgress: 0.65,
            params: { cacheState: "valid", ttlSeconds: 45, mode: "warm-hit" },
            outcome: {
              tone: "success",
              title: "Resposta imediata pelo cache (TTL válido)",
              detail: "O resolvedor devolveu 198.51.100.10 a partir do cache sem precisar consultar o Route 53, e o navegador conectou-se diretamente à aplicação.",
              announcement: "Consulta com cache válido: resposta entregue pelo resolvedor sem acionar o Route 53.",
            },
          };
        }
        if (eventId === "expire-ttl") {
          return {
            valid: true,
            stepIndex: 2,
            stepProgress: 0.5,
            params: { cacheState: "expired", ttlSeconds: 0, mode: "expired" },
            outcome: {
              tone: "warning",
              title: "TTL expirado no resolvedor",
              detail: "A entrada armazenada perdeu validade (TTL = 0 s). A próxima consulta precisará perguntar novamente ao Route 53.",
              announcement: "TTL expirado no resolvedor DNS.",
            },
          };
        }
        if (eventId === "new-query") {
          if (params.cacheState === "valid") {
            return {
              valid: true,
              stepIndex: 5,
              stepProgress: 0.65,
              params: { ...params, ttlSeconds: Math.max(15, params.ttlSeconds - 10), mode: "warm-hit" },
              outcome: {
                tone: "success",
                title: "Nova consulta atendida pelo cache",
                detail: "Como o TTL ainda estava válido, o resolvedor reutilizou o endereço em cache.",
                announcement: "Nova consulta atendida pela resposta armazenada em cache.",
              },
            };
          }
          return {
            valid: true,
            stepIndex: 4,
            stepProgress: 0.6,
            params: { cacheState: "valid", ttlSeconds: 60, mode: "refreshed" },
            outcome: {
              tone: "info",
              title: "Nova consulta autoritativa realizada",
              detail: "Com o cache vazio ou expirado, o resolvedor consultou novamente o Route 53 e renovou o registro com novo TTL.",
              announcement: "Nova consulta ao Route 53 concluiu a atualização do cache DNS.",
            },
          };
        }
        return { valid: false, error: "Ação desconhecida." };
      },
    },
    {
      id: "dns-failover",
      title: "2. Failover baseado em DNS",
      topology: {
        viewBox: [960, 500],
        boundaries: [
          { id: "r53-zone", kind: "edge", title: "Route 53 · Failover + Health Checks", box: [356, 16, 286, 178] },
          { id: "targets-vpc", kind: "vpc", icon: "vpc", title: "VPC · Endpoints da aplicação", box: [668, 40, 274, 438] },
        ],
        nodes: [
          { id: "client-fresh", title: "Novas consultas", subtitle: "Clientes DNS", icon: ["resources", "client"], at: [92, 142] },
          { id: "client-cached", title: "Cliente com cache", subtitle: "Guarda IP anterior", icon: ["resources", "users"], at: [92, 366] },
          { id: "resolver-fo", title: "Resolvedor DNS", subtitle: "Respeita TTL", icon: ["resources", "internet"], at: [272, 142] },
          { id: "route53-fo", title: "Amazon Route 53", subtitle: "Ativo-Passivo", icon: ["services", "route-53"], at: [498, 92] },
          { id: "primary", title: "Destino Primário", subtitle: "ALB · 198.51.100.10", icon: ["resources", "alb"], at: [806, 148] },
          { id: "secondary", title: "Destino Secundário", subtitle: "ALB · 203.0.113.20", icon: ["resources", "alb"], at: [806, 356] },
        ],
        edges: [
          { id: "fresh-resolver", from: "client-fresh", to: "resolver-fo", kind: "dnsQuery", label: "DNS ?", labelAt: [182, 118], points: [[124, 142], [238, 142]] },
          { id: "r53-resolver-fo", from: "route53-fo", to: "resolver-fo", kind: "dnsAnswer", label: "Resposta DNS", labelAt: [380, 74], points: [[464, 92], [272, 92], [272, 110]] },
          { id: "r53-hc-primary", from: "route53-fo", to: "primary", kind: "health", label: "Health check", labelAt: [656, 72], points: [[532, 86], [806, 86], [806, 116]] },
          { id: "r53-hc-secondary", from: "route53-fo", to: "secondary", kind: "health", label: "Health check", labelAt: [614, 214], points: [[532, 108], [652, 108], [652, 356], [772, 356]] },
          { id: "fresh-primary", from: "client-fresh", to: "primary", kind: "traffic", label: "HTTPS direto → Primário", labelAt: [464, 244], points: [[92, 232], [92, 264], [772, 264], [772, 148]] },
          { id: "fresh-secondary", from: "client-fresh", to: "secondary", kind: "traffic", label: "HTTPS direto → Secundário", labelAt: [464, 308], points: [[112, 232], [112, 330], [772, 330]] },
          { id: "cached-primary-stale", from: "client-cached", to: "primary", kind: "blocked", label: "IP antigo em cache → Primário indisponível", labelAt: [452, 474], points: [[92, 452], [92, 458], [712, 458], [712, 162], [772, 162]] },
        ],
      },
      initialParams: failoverPreset(0),
      configurationParams: ["primaryHealthy", "cacheExpired"],
      applyStepParams(stepIndex) {
        return failoverPreset(stepIndex);
      },
      states: [
        { id: "primary-active", description: "Primário saudável respondido nas consultas DNS." },
        { id: "failure-detection", description: "Health check detecta falha do destino primário." },
        { id: "dns-switched-with-cache", description: "Route 53 passa a retornar secundário; caches antigos ainda tentam primário." },
        { id: "all-on-secondary", description: "Caches expirados; consultas levam ao secundário saudável." },
        { id: "primary-restored", description: "Primário recuperado volta a ser retornado nas novas respostas DNS." },
      ],
      steps: [
        {
          id: "normal-primary",
          shortTitle: "Primário saudável",
          title: "Operação normal no destino primário",
          durationMs: 3800,
          happening: "O Health Check do Route 53 confirma que o destino primário (198.51.100.10) está saudável, e a política de failover responde esse endereço.",
          guidedObservation: "Observe que o destino secundário (203.0.113.20) permanece saudável em espera enquanto o tráfego HTTPS vai direto ao primário.",
          resultExplanation: "Na configuração ativo-passivo, o registro secundário só passa a ser respondido quando o primário é considerado não saudável.",
        },
        {
          id: "detect-failure",
          shortTitle: "Detecção de falha",
          title: "Falha do primário e detecção pelo Health Check",
          durationMs: 4000,
          happening: "O destino primário torna-se indisponível e deixa de responder às verificações periódicas do Route 53 até atingir o limite de falha.",
          guidedObservation: "Note que a detecção depende do intervalo e do número de verificações configuradas no Health Check — não é instantânea.",
          resultExplanation: "Os verificadores do Route 53 testam o endpoint independentemente antes de alterar as respostas autoritativas.",
        },
        {
          id: "switch-and-cache",
          shortTitle: "Mudança DNS e cache",
          title: "Respostas DNS mudam para o secundário, mas caches persistem",
          durationMs: 4600,
          happening: "O Route 53 passa a responder 203.0.113.20 (secundário) para novas consultas, enquanto clientes com 198.51.100.10 ainda em cache continuam tentando o primário temporariamente.",
          guidedObservation: "Compare os dois clientes à esquerda: novas consultas já conectam ao secundário, mas o cliente com cache vigente ainda falha no IP antigo.",
          resultExplanation: "Como o Route 53 não intercepta pacotes HTTP em trânsito, a transição para cada cliente depende de realizar nova consulta após o vencimento do cache.",
        },
        {
          id: "secondary-serving",
          shortTitle: "Novas consultas",
          title: "Cache expirado e atendimento pelo destino secundário",
          durationMs: 4000,
          happening: "Após o vencimento do TTL nos resolvedores, os clientes renovam a consulta DNS, recebem 203.0.113.20 e conectam-se ao secundário saudável.",
          guidedObservation: "Veja o fluxo HTTPS estabilizado diretamente para o destino secundário saudável.",
          resultExplanation: "TTLs menores aceleram a renovação em cenários de failover, embora gerem maior volume de consultas DNS.",
        },
        {
          id: "primary-recovery",
          shortTitle: "Recuperação",
          title: "Recuperação do destino primário",
          durationMs: 4000,
          happening: "O destino primário volta a passar nos Health Checks do Route 53, que retoma 198.51.100.10 nas novas respostas DNS.",
          guidedObservation: "Confirme o retorno do Health Check saudável no primário e a atualização das novas respostas.",
          resultExplanation: "Quando o primário volta ao estado saudável, a política de failover restaura automaticamente a preferência configurada.",
        },
      ],
      transitions: [
        { from: "normal-primary", to: "detect-failure", trigger: "next / fail-primary" },
        { from: "detect-failure", to: "switch-and-cache", trigger: "next" },
        { from: "switch-and-cache", to: "secondary-serving", trigger: "next / expire-failover-ttl" },
        { from: "secondary-serving", to: "primary-recovery", trigger: "next / recover-primary" },
      ],
      events: [
        { id: "fail-primary", label: "Simular falha do primário" },
        { id: "expire-failover-ttl", label: "Expirar cache/TTL pendente" },
        { id: "query-failover", label: "Realizar nova consulta DNS" },
        { id: "recover-primary", label: "Recuperar destino primário" },
        { id: "reset-scenario", label: "Reiniciar" },
      ],
      controls: [
        { id: "fail", type: "button", event: "fail-primary", label: "Simular falha do primário", variant: "primary" },
        { id: "exp-cache", type: "button", event: "expire-failover-ttl", label: "Expirar cache de clientes" },
        { id: "query", type: "button", event: "query-failover", label: "Nova consulta DNS" },
        { id: "recover", type: "button", event: "recover-primary", label: "Recuperar primário" },
      ],
      animations: {
        primaryIp: "198.51.100.10",
        secondaryIp: "203.0.113.20",
      },
      deriveVisualState: deriveFailoverVisual,
      reduceEvent({ eventId, params }) {
        if (eventId === "reset-scenario") {
          return {
            valid: true,
            stepIndex: 0,
            stepProgress: 0,
            params: failoverPreset(0),
            outcome: {
              tone: "info",
              title: "Failover reiniciado",
              detail: "Destino primário saudável atendendo normalmente.",
              announcement: "Cenário de failover DNS reiniciado com destino primário saudável.",
            },
          };
        }
        if (eventId === "fail-primary") {
          if (!params.primaryHealthy && params.phase !== "detecting") {
            return { valid: false, error: "A falha do primário já foi confirmada neste cenário." };
          }
          return {
            valid: true,
            stepIndex: 2,
            stepProgress: 0.65,
            params: { primaryHealthy: false, cacheExpired: false, phase: "split-cache" },
            outcome: {
              tone: "warning",
              title: "Falha detectada no primário · Failover DNS ativado",
              detail: "Neste atalho, o limiar de falhas já foi atingido. Novas consultas recebem 203.0.113.20. Clientes com cache válido ainda usam o IP antigo até o TTL expirar.",
              announcement: "Falha simulada no primário: Route 53 passou a responder o destino secundário para novas consultas.",
            },
          };
        }
        if (eventId === "expire-failover-ttl") {
          if (params.phase === "detecting") {
            return { valid: false, error: "Avance para Mudança DNS e cache. O roteiro demonstra o vencimento do cache depois que o Route 53 troca a resposta autoritativa." };
          }
          return {
            valid: true,
            stepIndex: params.primaryHealthy ? 0 : 3,
            stepProgress: 0.65,
            params: { ...params, cacheExpired: true, phase: params.primaryHealthy ? "normal" : "secondary-all" },
            outcome: {
              tone: "success",
              title: "Caches expirados e renovados",
              detail: params.primaryHealthy
                ? "Todos os clientes consultam e utilizam o destino primário saudável."
                : "Os clientes que tinham o IP antigo renovaram a consulta DNS e migraram para o destino secundário saudável (203.0.113.20).",
              announcement: "Cache expirado: novas consultas DNS direcionam clientes ao destino saudável atual.",
            },
          };
        }
        if (eventId === "query-failover") {
          const detecting = params.phase === "detecting";
          const targetText = detecting ? "198.51.100.10 (primário ainda publicado)" :
            params.primaryHealthy ? "198.51.100.10 (primário saudável)" : "203.0.113.20 (secundário saudável)";
          return {
            valid: true,
            stepProgress: 0.65,
            params,
            outcome: {
              tone: "info",
              title: "Nova consulta DNS respondida",
              detail: detecting
                ? `O Route 53 retornou ${targetText}. O cliente ainda pode falhar ao conectar via HTTPS.`
                : `O Route 53 retornou ${targetText}, e o cliente conectou-se diretamente via HTTPS. O TTL dos outros clientes segue vigente.`,
              announcement: `Nova consulta DNS recebeu ${targetText}.`,
            },
          };
        }
        if (eventId === "recover-primary") {
          if (params.primaryHealthy) return { valid: false, error: "O destino primário já está saudável." };
          return {
            valid: true,
            stepIndex: 4,
            stepProgress: 0.7,
            params: { ...params, primaryHealthy: true, phase: params.phase === "detecting" ? "normal" : "recovered" },
            outcome: {
              tone: "success",
              title: "Destino primário recuperado",
              detail: "O Route 53 voltou a responder 198.51.100.10 nas novas consultas. Clientes com o secundário em cache podem continuar usando esse destino até o TTL expirar.",
              announcement: "Destino primário recuperado e restaurado nas respostas do Route 53.",
            },
          };
        }
        return { valid: false, error: "Ação desconhecida." };
      },
    },
  ],
  conceptSummary: "O Amazon Route 53 direciona usuários ao responder consultas DNS com base nos registros da Hosted Zone e em Health Checks, sem intermediar o tráfego HTTP/HTTPS da aplicação e respeitando o comportamento de cache dos resolvedores.",
  distinctions: [
    {
      title: "Route 53 não é proxy de tráfego HTTP",
      text: "Diferentemente de um Load Balancer ou do CloudFront, o Route 53 participa da resolução de nomes (DNS); os dados HTTP/HTTPS trafegam direto entre cliente e destino.",
    },
    {
      title: "Cache de resolvedor × consulta autoritativa",
      text: "Quando o cache do resolvedor ainda é válido, a resposta vem da memória do resolvedor; quando está vazio ou expirado, ocorre nova consulta ao servidor autoritativo.",
    },
    {
      title: "Failover DNS não é instantâneo nem garantido só pelo TTL",
      text: "O tempo percebido pelos usuários depende das verificações de saúde consecutivas e do cache mantido por resolvedores DNS, sistemas operacionais e navegadores.",
    },
  ],
  reflectionQuestion: {
    prompt: "Por que alguns usuários ainda podem ver erro por alguns instantes logo após o Route 53 mudar a resposta DNS para o destino secundário?",
    answer: "Porque resolvedores DNS ou navegadores que consultaram o domínio pouco antes da falha ainda podem utilizar o endereço IP antigo armazenado em cache até que seu TTL expire.",
  },
  references: [
    {
      label: "Tipos de failover DNS no Amazon Route 53",
      url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-types.html",
    },
    {
      label: "Práticas recomendadas de DNS para o Amazon Route 53",
      url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/best-practices-dns.html",
    },
  ],
  staticAlternative: {
    summary: "Duas sequências complementares mostrando: (1) a resolução DNS passo a passo com cache/TTL e conexão HTTPS direta, e (2) o failover DNS com Health Checks entre destino primário e secundário.",
    rows: [
      ["Resolução · Consulta DNS", "Navegador + Resolvedor", "Verifica o cache local e, se vazio/expirado, consulta a Hosted Zone pública no Route 53.", "Route 53 retorna o IP 198.51.100.10 e o TTL."],
      ["Resolução · Cache e HTTPS", "Resolvedor + Navegador", "Resolvedor armazena pelo TTL; navegador inicia conexão HTTPS com o IP recebido.", "Tráfego da aplicação segue direto ao destino sem passar pelo Route 53."],
      ["Failover · Detecção", "Route 53 Health Checks", "Verifica periodicamente o endpoint primário e detecta indisponibilidade.", "Política de failover muda novas respostas DNS para o secundário (203.0.113.20)."],
      ["Failover · Efeito do TTL", "Resolvedores e Clientes", "Clientes com cache antigo aguardam expiração; novas consultas usam o secundário.", "Atendimento restabelecido gradualmente e revertido quando o primário recupera saúde."],
    ],
  },
});
