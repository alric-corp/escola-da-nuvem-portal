// Experiência 01 — Elastic Load Balancing (Application Load Balancer)
// Modelo pedagógico declarativo para o CLF-C02.

import { validateExperienceModel } from "../../../aws-animations-schema.js";

function stepPreset(stepIndex) {
  if (stepIndex === 0) return { demand: "normal", targetB: "healthy" };
  if (stepIndex === 1) return { demand: "high", targetB: "healthy" };
  if (stepIndex === 2) return { demand: "high", targetB: "unhealthy" };
  return { demand: "normal", targetB: "recovering" };
}

function deriveElbVisual({ stepIndex, stepProgress, params }) {
  const { demand, targetB } = params;
  const high = demand === "high";
  const low = demand === "low";

  const baseLoad = low ? 18 : high ? 78 : 35;
  const bFailingTransition = targetB === "unhealthy" && stepIndex === 2 && stepProgress < 0.35;
  const bChecking = targetB === "recovering" && stepProgress < 0.5;
  const bHealthy = targetB === "healthy" || bFailingTransition || (targetB === "recovering" && !bChecking);

  const healthyCount = bHealthy ? 3 : 2;
  const redistributionFactor = healthyCount === 2 ? 1.32 : 1;
  const loadA = Math.min(96, Math.round(baseLoad * redistributionFactor));
  const loadC = Math.min(96, Math.round((baseLoad + 3) * redistributionFactor));
  const loadB = bHealthy ? Math.min(95, Math.round(baseLoad + 2)) : 0;

  const statusB = bFailingTransition
    ? { status: "checking", statusLabel: "Health check falhou · Ainda em rotação" }
    : bChecking
      ? { status: "checking", statusLabel: "Verificando saúde" }
      : bHealthy
        ? { status: loadB >= 75 ? "degraded" : "healthy", statusLabel: "Saudável" }
        : { status: "unhealthy", statusLabel: "Não saudável" };

  const statusHealthy = (load) => ({
    status: load >= 75 ? "degraded" : "healthy",
    statusLabel: load >= 75 ? "Saudável · Carga alta" : "Saudável",
  });

  const packets = [
    { edgeId: "users-alb", kind: "traffic", label: "HTTPS", offset: 0.05, staticAt: 0.42 },
    ...(high ? [{ edgeId: "users-alb", kind: "traffic", label: "HTTPS", offset: 0.52, staticAt: 0.78 }] : []),
    { edgeId: "alb-ec2a", kind: "traffic", label: "HTTP", offset: 0.18, staticAt: 0.62 },
    ...(bHealthy ? [{ edgeId: "alb-ec2b", kind: "traffic", label: "HTTP", offset: 0.38, staticAt: 0.58 }] : []),
    ...(!bHealthy || bFailingTransition ? [{ edgeId: "alb-ec2b", kind: "health", label: "Health check", offset: 0.25, staticAt: 0.5 }] : []),
    { edgeId: "alb-ec2c", kind: "traffic", label: "HTTP", offset: 0.64, staticAt: 0.66 },
  ];

  return {
    headline: bFailingTransition
      ? "EC2 B falha nas verificações e continua em rotação até atingir o limiar de falhas consecutivas."
      : bChecking
        ? "EC2 B continua fora de rotação enquanto o ALB verifica a recuperação."
        : !bHealthy
          ? "EC2 B está fora de rotação após falhar nas verificações; o ALB encaminha tráfego apenas a EC2 A e EC2 C."
          : high
            ? "A demanda subiu e elevou a carga das três instâncias; o ALB distribui requisições sem criar servidores."
            : "O ALB distribui requisições HTTP/HTTPS entre os destinos registrados e saudáveis do Target Group.",
    boundaries: {
      tg: { emphasized: !bHealthy },
    },
    nodes: {
      users: {
        status: "active",
        statusLabel: low ? "Demanda reduzida" : high ? "Demanda elevada" : "Demanda normal",
      },
      alb: {
        status: "healthy",
        statusLabel: `${healthyCount} de 3 destinos saudáveis`,
        emphasized: true,
      },
      ec2a: {
        ...statusHealthy(loadA),
        load: loadA,
      },
      ec2b: {
        ...statusB,
        load: loadB,
        dimmed: !bHealthy && !bChecking && !bFailingTransition,
        emphasized: !bHealthy || bFailingTransition,
      },
      ec2c: {
        ...statusHealthy(loadC),
        load: loadC,
      },
    },
    edges: {
      "users-alb": { active: true },
      "alb-ec2a": { active: true },
      "alb-ec2b": {
        active: bHealthy,
        kind: bHealthy ? "traffic" : "health",
        label: bHealthy ? "HTTP" : bChecking ? "Verificando…" : "Sem tráfego · Health check",
      },
      "alb-ec2c": { active: true },
    },
    packets,
  };
}

export const elasticLoadBalancingAnimation = validateExperienceModel({
  id: "elastic-load-balancing",
  version: "1.0.0",
  title: "Elastic Load Balancing · Distribuição e Health Checks no ALB",
  teaser: "Veja como o tráfego é distribuído",
  teaserSummary: "Observe o Application Load Balancer encaminhando requisições HTTP/HTTPS, reagindo ao aumento de carga e isolando um destino não saudável.",
  service: {
    slug: "ec2",
    name: "Elastic Load Balancing (Application Load Balancer)",
    icon: ["resources", "alb"],
  },
  domain: {
    id: "3",
    title: "Tecnologia e serviços da nuvem",
  },
  tasks: ["1.2", "3.3", "3.5"],
  relatedRefs: [
    "s:ec2",
    "s:auto-scaling",
    "f:elasticidade-e-resiliencia",
    "f:computacao-na-aws",
  ],
  prediction: {
    sequenceId: "main",
    question: "B atingiu o limite de falhas seguidas nos testes de saúde. A e C seguem saudáveis. A quais destinos o ALB pode enviar novos pedidos?",
    options: ["A, B e C.", "Só A e C."],
    correct: 1,
    explanation: "Com A e C saudáveis, o ALB deixa de enviar novos pedidos a B. B continua no grupo e recebe testes de saúde.",
    events: ["fail-target"],
    observed: { targetB: "unhealthy" },
    variation: {
      question: "B voltou a passar nos testes de saúde e atingiu o número de sucessos seguidos exigido. Quem pode receber novos pedidos agora?",
      options: ["A, B e C.", "Só A e C, até alguém incluir B de novo."],
      correct: 0,
      explanation: "B já fazia parte do grupo. Assim que os testes confirmam a recuperação, o ALB volta a usar esse destino.",
      events: ["recover-target"],
      observed: { targetB: "healthy" },
    },
  },
  learningObjective: "Compreender como um Application Load Balancer distribui requisições HTTP/HTTPS entre destinos registrados e saudáveis de um Target Group e por que balancear tráfego é diferente de escalar capacidade.",
  intro: "Nesta demonstração, clientes acessam uma aplicação web por meio de um Application Load Balancer (camada 7) conectado a três instâncias EC2 em um Target Group.",
  scenario: "Uma aplicação HTTP/HTTPS recebe requisições variáveis de usuários e depende das verificações periódicas de saúde (health checks) do Target Group para decidir quais instâncias estão aptas a atender.",
  assumptions: [
    "O Application Load Balancer está implantado na VPC e encaminha requisições a um Target Group com três instâncias EC2 registradas.",
    "Os percentuais de carga e tempos de verificação são ilustrativos: o ALB não garante contagem idêntica de requisições em cada destino.",
    "No cenário principal, pelo menos um destino permanece saudável durante toda a simulação.",
    "Uma instância EC2 com status de máquina 'running' ainda pode ser marcada como não saudável pelo ALB se a aplicação HTTP falhar nas verificações.",
  ],
  participants: [
    { id: "users", name: "Usuários", role: "Clientes enviando requisições HTTPS", icon: ["resources", "users"] },
    { id: "alb", name: "Application Load Balancer", role: "Ponto único de entrada HTTP/HTTPS que encaminha tráfego aos destinos saudáveis", icon: ["resources", "alb"] },
    { id: "ec2a", name: "EC2 A (AZ A)", role: "Destino registrado no Target Group", icon: ["resources", "instance"] },
    { id: "ec2b", name: "EC2 B (AZ B)", role: "Destino sujeito a falha e recuperação de health check", icon: ["resources", "instance"] },
    { id: "ec2c", name: "EC2 C (AZ C)", role: "Destino registrado no Target Group", icon: ["resources", "instance"] },
  ],
  topology: {
    viewBox: [860, 514],
    boundaries: [
      { id: "vpc", kind: "vpc", icon: "vpc", title: "Amazon VPC", box: [224, 14, 618, 486] },
      { id: "tg", kind: "logical", title: "Target Group · Destinos EC2 registrados", box: [506, 34, 318, 452] },
    ],
    nodes: [
      { id: "users", title: "Usuários", subtitle: "Clientes HTTPS", icon: ["resources", "users"], at: [96, 236] },
      { id: "alb", title: "Application Load Balancer", subtitle: "Camada 7 (HTTP/HTTPS)", icon: ["resources", "alb"], at: [338, 236] },
      { id: "ec2a", title: "Instância EC2 A", subtitle: "AZ A · Porta 80", icon: ["resources", "instance"], at: [664, 92] },
      { id: "ec2b", title: "Instância EC2 B", subtitle: "AZ B · Porta 80", icon: ["resources", "instance"], at: [664, 236] },
      { id: "ec2c", title: "Instância EC2 C", subtitle: "AZ C · Porta 80", icon: ["resources", "instance"], at: [664, 380] },
    ],
    edges: [
      { id: "users-alb", from: "users", to: "alb", kind: "traffic", label: "HTTPS", labelAt: [212, 212], points: [[126, 236], [306, 236]] },
      { id: "alb-ec2a", from: "alb", to: "ec2a", kind: "traffic", label: "HTTP", labelAt: [534, 72], points: [[370, 220], [456, 220], [456, 92], [632, 92]] },
      { id: "alb-ec2b", from: "alb", to: "ec2b", kind: "traffic", label: "HTTP", labelAt: [534, 214], points: [[370, 236], [632, 236]] },
      { id: "alb-ec2c", from: "alb", to: "ec2c", kind: "traffic", label: "HTTP", labelAt: [534, 358], points: [[370, 252], [456, 252], [456, 380], [632, 380]] },
    ],
  },
  initialParams: {
    demand: "normal",
    targetB: "healthy",
  },
  configurationParams: ["demand", "targetB"],
  applyStepParams(stepIndex) {
    return stepPreset(stepIndex);
  },
  states: [
    { id: "normal", description: "Três destinos saudáveis recebendo demanda moderada." },
    { id: "high-load", description: "Demanda elevada distribuída entre as três instâncias existentes." },
    { id: "target-unhealthy", description: "EC2 B marcado como não saudável após falhas consecutivas de health check." },
    { id: "target-recovered", description: "EC2 B aprovado novamente nas verificações e reintegrado à distribuição." },
  ],
  steps: [
    {
      id: "normal-demand",
      shortTitle: "Demanda normal",
      title: "Demanda normal",
      durationMs: 4200,
      happening: "As requisições HTTPS chegam ao Application Load Balancer e são encaminhadas aos três destinos EC2 registrados e saudáveis no Target Group.",
      guidedObservation: "Observe as três conexões ativas entre o ALB e as instâncias EC2 A, B e C, com indicadores ilustrativos de carga equilibrados.",
      resultExplanation: "O ALB atua como ponto único de contato para os clientes e distribui as requisições entre os destinos saudáveis disponíveis, sem exigir que o cliente conheça os IPs individuais das instâncias.",
    },
    {
      id: "increased-demand",
      shortTitle: "Aumento da demanda",
      title: "Aumento da demanda",
      durationMs: 4200,
      happening: "O volume de requisições cresce e os indicadores de carga das três instâncias sobem, enquanto o ALB continua distribuindo o tráfego entre elas.",
      guidedObservation: "Repare que a quantidade de instâncias continua igual a três: os indicadores de carga sobem, mas nenhum novo servidor é criado pelo balanceador.",
      resultExplanation: "O Application Load Balancer distribui tráfego entre os destinos existentes; ele não provisiona nem encerra instâncias EC2 sozinho (papel que pertence ao EC2 Auto Scaling).",
    },
    {
      id: "target-failure",
      shortTitle: "Falha de destino",
      title: "Falha de um destino",
      durationMs: 4600,
      happening: "A aplicação na Instância EC2 B deixa de responder adequadamente aos health checks periódicos e passa ao estado não saudável após atingir o limite configurado de falhas.",
      guidedObservation: "Veja que a detecção não é instantânea: após as verificações falharem, EC2 B deixa de receber requisições de clientes e a carga sobe em EC2 A e EC2 C.",
      resultExplanation: "Mesmo que a máquina virtual EC2 continue em execução, o ALB avalia a saúde da aplicação no Target Group e envia novas requisições apenas aos destinos saudáveis restantes.",
    },
    {
      id: "target-recovery",
      shortTitle: "Recuperação",
      title: "Recuperação do destino",
      durationMs: 4400,
      happening: "A aplicação em EC2 B volta a responder; depois de ser aprovada nas verificações consecutivas exigidas, o destino retorna ao estado saudável.",
      guidedObservation: "Acompanhe a transição 'Verificando saúde' → 'Saudável' em EC2 B antes que as requisições HTTP voltem a percorrer sua conexão.",
      resultExplanation: "O Target Group exige verificações consecutivas bem-sucedidas antes de retomar o envio de tráfego, evitando oscilações prematuras em um destino instável.",
    },
  ],
  transitions: [
    { from: "normal-demand", to: "increased-demand", trigger: "next / increase-demand" },
    { from: "increased-demand", to: "target-failure", trigger: "next / fail-target" },
    { from: "target-failure", to: "target-recovery", trigger: "next / recover-target" },
  ],
  events: [
    { id: "increase-demand", label: "Aumentar demanda" },
    { id: "decrease-demand", label: "Reduzir demanda" },
    { id: "fail-target", label: "Simular falha de um destino" },
    { id: "recover-target", label: "Recuperar o destino" },
    { id: "reset-scenario", label: "Reiniciar o cenário" },
  ],
  controls: [
    { id: "inc", type: "button", event: "increase-demand", label: "Aumentar demanda", variant: "primary" },
    { id: "dec", type: "button", event: "decrease-demand", label: "Reduzir demanda" },
    { id: "fail", type: "button", event: "fail-target", label: "Simular falha de EC2 B" },
    { id: "recover", type: "button", event: "recover-target", label: "Recuperar EC2 B" },
  ],
  animations: {
    protocol: "HTTPS na entrada do ALB e HTTP para os destinos registrados no Target Group",
    healthCheckNote: "Verificações periódicas contínuas entre o ALB e cada destino registrado.",
  },
  deriveVisualState: deriveElbVisual,
  reduceEvent({ eventId, params, stepIndex }) {
    if (eventId === "reset-scenario") {
      return {
        valid: true,
        stepIndex: 0,
        stepProgress: 0,
        params: { demand: "normal", targetB: "healthy" },
        outcome: {
          tone: "info",
          title: "Cenário reiniciado",
          detail: "Demanda normal restaurada com os três destinos EC2 saudáveis no Target Group.",
          announcement: "Cenário reiniciado: três destinos EC2 saudáveis recebendo demanda normal.",
        },
      };
    }
    if (eventId === "increase-demand") {
      const nextParams = { ...params, demand: "high" };
      return {
        valid: true,
        stepIndex: params.targetB === "unhealthy" ? 2 : 1,
        stepProgress: 0.65,
        params: nextParams,
        outcome: {
          tone: "warning",
          title: "Demanda aumentada",
          detail: "Mais requisições chegam ao ALB e a carga por instância sobe. Observe que o ALB não cria novas instâncias.",
          announcement: "Demanda aumentada: carga das instâncias saudáveis subiu; o ALB continua apenas distribuindo requisições.",
        },
      };
    }
    if (eventId === "decrease-demand") {
      const nextDemand = params.demand === "high" ? "normal" : "low";
      return {
        valid: true,
        stepIndex: params.targetB === "unhealthy" ? 2 : 0,
        stepProgress: 0.6,
        params: { ...params, demand: nextDemand },
        outcome: {
          tone: "success",
          title: "Demanda reduzida",
          detail: `Volume de entrada ajustado para faixa ${nextDemand === "low" ? "baixa" : "normal"}, reduzindo a utilização dos destinos saudáveis.`,
          announcement: "Demanda reduzida nas instâncias saudáveis do Target Group.",
        },
      };
    }
    if (eventId === "fail-target") {
      return {
        valid: true,
        stepIndex: 2,
        stepProgress: 0.75,
        params: { ...params, targetB: "unhealthy" },
        outcome: {
          tone: "danger",
          title: "EC2 B marcado como não saudável",
          detail: "Após falhar nas verificações consecutivas de saúde, EC2 B deixou de receber tráfego. EC2 A e EC2 C absorvem as requisições.",
          announcement: "Falha simulada em EC2 B: o ALB redirecionou as requisições para os destinos saudáveis EC2 A e EC2 C.",
        },
      };
    }
    if (eventId === "recover-target") {
      if (params.targetB === "healthy" && stepIndex !== 2) {
        return {
          valid: true,
          stepIndex: 0,
          stepProgress: 0.6,
          params: { ...params, targetB: "healthy" },
          outcome: {
            tone: "info",
            title: "EC2 B já está saudável",
            detail: "Os três destinos registrados já estão aprovados nos health checks e recebendo requisições.",
            announcement: "EC2 B já está saudável e recebendo tráfego normalmente.",
          },
        };
      }
      return {
        valid: true,
        stepIndex: 3,
        stepProgress: 0.8,
        params: { ...params, targetB: "healthy" },
        outcome: {
          tone: "success",
          title: "EC2 B recuperado e reintegrado",
          detail: "Após responder com sucesso às verificações consecutivas exigidas, EC2 B voltou ao estado saudável e retomou o recebimento de tráfego.",
          announcement: "EC2 B recuperado: após aprovar os health checks, voltou a receber tráfego do ALB.",
        },
      };
    }
    return { valid: false, error: "Evento não suportado." };
  },
  conceptSummary: "O Application Load Balancer distribui tráfego HTTP/HTTPS entre destinos registrados e aprovados nos health checks, aumentando a disponibilidade da aplicação sem criar ou encerrar instâncias por conta própria.",
  distinctions: [
    {
      title: "Balanceamento não é escalabilidade automática",
      text: "O ALB distribui requisições entre os destinos existentes; quem adiciona ou remove instâncias EC2 conforme a demanda é o Amazon EC2 Auto Scaling.",
    },
    {
      title: "Instância em execução vs. destino saudável",
      text: "Uma instância EC2 pode estar no estado 'running' no EC2 e ainda assim ser considerada não saudável pelo ALB caso o processo web não responda ao health check esperado.",
    },
    {
      title: "Detecção por verificações consecutivas",
      text: "Os health checks seguem intervalos e limites configuráveis; nem a detecção de falha nem a recuperação ocorrem de modo instantâneo.",
    },
    {
      title: "Distribuição real de requisições",
      text: "O algoritmo de roteamento e a duração das requisições fazem com que a contagem exata de conexões por instância possa variar.",
    },
  ],
  exceptionalBehavior: {
    title: "Comportamento excepcional (fail-open)",
    text: "No cenário principal há sempre destinos saudáveis disponíveis. Porém, como exceção documentada pela AWS, se todos os destinos de um Target Group ficarem não saudáveis ao mesmo tempo, o ALB pode entrar em modo fail-open e encaminhar requisições a todos os destinos registrados na tentativa de atender parte do tráfego.",
  },
  reflectionQuestion: {
    prompt: "Se o tráfego triplicar de repente e você tiver apenas um Application Load Balancer diante de três instâncias fixas, por que a aplicação ainda pode ficar sobrecarregada?",
    answer: "Porque o ALB apenas reparte as requisições entre as três instâncias existentes. Para aumentar a quantidade de instâncias automaticamente diante da carga, é necessário combinar o ELB com o Amazon EC2 Auto Scaling.",
  },
  references: [
    {
      label: "Health checks para Target Groups do Application Load Balancer",
      url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html",
    },
    {
      label: "Como funciona o Elastic Load Balancing",
      url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html",
    },
  ],
  staticAlternative: {
    summary: "Um Application Load Balancer recebe requisições HTTPS dos usuários e as encaminha aos destinos saudáveis de um Target Group com três instâncias EC2.",
    rows: [
      ["1. Demanda normal", "Application Load Balancer", "Encaminha requisições HTTP/HTTPS entre EC2 A, B e C aprovados nos health checks.", "Três destinos saudáveis atendem com carga moderada."],
      ["2. Aumento da demanda", "Application Load Balancer", "Continua distribuindo o volume maior entre os mesmos três destinos.", "A carga por instância sobe; o ALB não cria novas instâncias."],
      ["3. Falha de um destino", "Target Group Health Checks", "Detecta falhas consecutivas em EC2 B e altera seu estado para não saudável.", "O tráfego utiliza os destinos saudáveis restantes (EC2 A e EC2 C)."],
      ["4. Recuperação", "Target Group Health Checks", "Confirma respostas consecutivas válidas de EC2 B.", "EC2 B volta ao estado saudável e retoma o atendimento."],
    ],
  },
});
